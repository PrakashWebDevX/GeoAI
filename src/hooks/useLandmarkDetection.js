import { useState, useCallback } from 'react'
import { useAuthStore } from '../store/authStore'
import { supabase } from '../lib/supabase'
import { uploadImage, fileToBase64, compressImage } from '../lib/storage'
import { checkRateLimit, recordUsage, validateImageFile } from '../lib/rateLimiter'
import { Analytics } from '../lib/analytics'
import toast from 'react-hot-toast'

const EDGE_FUNCTION_URL = import.meta.env.VITE_SUPABASE_URL
  ? `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/detect-landmark`
  : null

// Fallback: call Claude directly from client (for development/demo)
async function detectViaClaude(imageBase64, mediaType) {
  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1024,
      system: `You are an expert landmark recognition AI. Analyze images and identify landmarks, monuments, buildings, or notable locations. Respond ONLY with valid JSON (no markdown):
{"landmark_name":"Full name","confidence":0.95,"country":"Country","city":"City","latitude":0.0,"longitude":0.0,"year_built":"1889","architect":"Name or null","description":"2-3 sentences about history and significance.","fun_fact":"One surprising fact.","best_time_to_visit":"When to visit","wiki_url":"https://en.wikipedia.org/wiki/...","category":"monument|temple|castle|museum|natural|modern|religious|bridge|tower|stadium|other","found":true}
If no landmark detected: {"found":false,"message":"Brief explanation"}`,
      messages: [{
        role: 'user',
        content: [
          { type: 'image', source: { type: 'base64', media_type: mediaType, data: imageBase64 } },
          { type: 'text', text: 'Identify the landmark in this image and provide detailed information.' }
        ]
      }]
    })
  })

  if (!response.ok) throw new Error('AI detection failed')
  const data = await response.json()
  const text = data.content?.[0]?.text || '{}'
  return JSON.parse(text.replace(/```json|```/g, '').trim())
}

export function useLandmarkDetection() {
  const { user, profile, isGuest } = useAuthStore()
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [error, setError] = useState(null)

  const plan = profile?.plan || (isGuest ? 'guest' : 'free')

  const detect = useCallback(async (file) => {
    setError(null)
    setResult(null)

    // Validate file
    const validation = validateImageFile(file)
    if (!validation.valid) {
      toast.error(validation.error)
      return null
    }

    // Check client-side rate limit
    const { allowed, remaining, limit } = checkRateLimit(plan)
    if (!allowed) {
      const msg = isGuest
        ? 'Guest limit reached (3/day). Create a free account for more detections.'
        : `Monthly limit reached (${limit}). Upgrade to Pro for 500 detections/month.`
      toast.error(msg, { duration: 5000 })
      setError(msg)
      return null
    }

    setLoading(true)
    setUploadProgress(10)

    try {
      // Compress image
      const compressed = await compressImage(file)
      setUploadProgress(25)

      // Convert to base64 for AI
      const base64 = await fileToBase64(compressed)
      setUploadProgress(40)

      Analytics.upload(file.type, file.size)

      // Upload to Supabase Storage (if logged in)
      let storageUrl = null
      let storagePath = null
      if (user) {
        const { publicUrl, storagePath: sp } = await uploadImage(compressed, user.id)
        storageUrl = publicUrl
        storagePath = sp
      }
      setUploadProgress(60)

      // Detect via edge function (prod) or direct Claude call (dev)
      let detected
      const session = await supabase.auth.getSession()
      const token = session.data.session?.access_token

      if (EDGE_FUNCTION_URL && token) {
        const res = await fetch(EDGE_FUNCTION_URL, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({ imageBase64: base64, mediaType: compressed.type })
        })
        detected = await res.json()
      } else {
        detected = await detectViaClaude(base64, compressed.type)
      }

      setUploadProgress(85)

      if (!detected.found) {
        toast.error(detected.message || 'No landmark detected in this image.')
        setLoading(false)
        setUploadProgress(0)
        return null
      }

      // Record usage
      recordUsage()
      Analytics.detect(detected.landmark_name, detected.confidence)

      // Save to database
      if (user) {
        await saveDetectionToDb(detected, file, storageUrl, storagePath)
      }

      setUploadProgress(100)
      setResult(detected)
      setLoading(false)
      setUploadProgress(0)
      return detected

    } catch (err) {
      console.error('Detection error:', err)
      const msg = 'Detection failed. Please check your connection and try again.'
      toast.error(msg)
      setError(msg)
      setLoading(false)
      setUploadProgress(0)
      return null
    }
  }, [user, profile, isGuest, plan])

  const saveToCollection = useCallback(async (landmarkResult) => {
    if (!user) {
      toast.error('Sign in to save locations')
      return false
    }
    try {
      // Find the landmark_result id
      const { data: existing } = await supabase
        .from('landmark_results')
        .select('id')
        .eq('user_id', user.id)
        .eq('landmark_name', landmarkResult.landmark_name)
        .order('created_at', { ascending: false })
        .limit(1)
        .single()

      await supabase.from('saved_locations').insert({
        user_id: user.id,
        landmark_result_id: existing?.id || null,
        landmark_name: landmarkResult.landmark_name
      })

      Analytics.save(landmarkResult.landmark_name)
      toast.success('Saved to your collection!')
      return true
    } catch (err) {
      toast.error('Failed to save')
      return false
    }
  }, [user])

  const { remaining, limit } = checkRateLimit(plan)

  return {
    detect,
    saveToCollection,
    loading,
    result,
    setResult,
    error,
    uploadProgress,
    rateLimit: { remaining, limit, plan }
  }
}

async function saveDetectionToDb(landmark, file, storageUrl, storagePath) {
  try {
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) return

    const { data: upload } = await supabase.from('uploads').insert({
      user_id: session.user.id,
      file_name: file.name,
      file_size: file.size,
      storage_path: storagePath,
      public_url: storageUrl
    }).select().single()

    await supabase.from('landmark_results').insert({
      user_id: session.user.id,
      upload_id: upload?.id,
      landmark_name: landmark.landmark_name,
      confidence: landmark.confidence,
      country: landmark.country,
      city: landmark.city,
      latitude: landmark.latitude,
      longitude: landmark.longitude,
      description: landmark.description,
      wiki_url: landmark.wiki_url,
      raw_response: landmark
    })

    // Update user's upload count
    await supabase.rpc('increment_uploads_count', { user_id: session.user.id })
      .catch(() => {}) // ignore if RPC doesn't exist yet
  } catch (e) {
    console.warn('Failed to save to DB:', e)
  }
}
