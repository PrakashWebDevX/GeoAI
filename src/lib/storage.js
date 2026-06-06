import { supabase } from './supabase'

const BUCKET = 'landmark-images'

// Ensure bucket exists (run once on app init or via Supabase dashboard)
export const BUCKET_SETUP_SQL = `
-- Run in Supabase Storage settings or SQL editor
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'landmark-images',
  'landmark-images',
  false,
  10485760, -- 10MB
  ARRAY['image/jpeg','image/png','image/webp','image/heic','image/gif']
) ON CONFLICT (id) DO NOTHING;

-- Policy: users can upload their own images
CREATE POLICY "Users upload own images"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'landmark-images' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Policy: users can read their own images
CREATE POLICY "Users read own images"
ON storage.objects FOR SELECT
USING (bucket_id = 'landmark-images' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Policy: users can delete their own images
CREATE POLICY "Users delete own images"
ON storage.objects FOR DELETE
USING (bucket_id = 'landmark-images' AND auth.uid()::text = (storage.foldername(name))[1]);
`

/**
 * Upload an image file to Supabase Storage
 * Returns { publicUrl, storagePath, error }
 */
export async function uploadImage(file, userId) {
  if (!userId) return { error: 'Not authenticated', publicUrl: null, storagePath: null }

  const ext = file.name.split('.').pop() || 'jpg'
  const timestamp = Date.now()
  const randomId = Math.random().toString(36).slice(2, 8)
  const storagePath = `${userId}/${timestamp}-${randomId}.${ext}`

  const { data, error } = await supabase.storage
    .from(BUCKET)
    .upload(storagePath, file, {
      cacheControl: '3600',
      upsert: false,
      contentType: file.type
    })

  if (error) return { error: error.message, publicUrl: null, storagePath: null }

  const { data: { publicUrl } } = supabase.storage
    .from(BUCKET)
    .getPublicUrl(storagePath)

  return { publicUrl, storagePath, error: null }
}

/**
 * Get a signed URL for a private image (expires in 1 hour)
 */
export async function getSignedUrl(storagePath, expiresIn = 3600) {
  const { data, error } = await supabase.storage
    .from(BUCKET)
    .createSignedUrl(storagePath, expiresIn)
  return { url: data?.signedUrl, error }
}

/**
 * Delete an image from storage
 */
export async function deleteImage(storagePath) {
  const { error } = await supabase.storage
    .from(BUCKET)
    .remove([storagePath])
  return { error }
}

/**
 * List user's uploaded images
 */
export async function listUserImages(userId) {
  const { data, error } = await supabase.storage
    .from(BUCKET)
    .list(userId, { sortBy: { column: 'created_at', order: 'desc' } })
  return { files: data || [], error }
}

/**
 * Convert File to base64 (for Claude API)
 */
export function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result.split(',')[1])
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

/**
 * Compress image before upload (keeps quality high, reduces file size)
 */
export async function compressImage(file, maxWidthPx = 1920, quality = 0.85) {
  // Skip compression for small files
  if (file.size < 500 * 1024) return file

  return new Promise((resolve) => {
    const img = new Image()
    const url = URL.createObjectURL(file)
    img.onload = () => {
      URL.revokeObjectURL(url)
      const canvas = document.createElement('canvas')
      let { width, height } = img
      if (width > maxWidthPx) {
        height = Math.round((height * maxWidthPx) / width)
        width = maxWidthPx
      }
      canvas.width = width
      canvas.height = height
      const ctx = canvas.getContext('2d')
      ctx.drawImage(img, 0, 0, width, height)
      canvas.toBlob(
        (blob) => resolve(new File([blob], file.name, { type: 'image/jpeg' })),
        'image/jpeg',
        quality
      )
    }
    img.src = url
  })
}
