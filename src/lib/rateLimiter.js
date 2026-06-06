// Client-side rate limiter (supplement with server-side for production)
const LIMITS = {
  guest: { detections: 3, window: 24 * 60 * 60 * 1000 },      // 3/day
  free: { detections: 10, window: 30 * 24 * 60 * 60 * 1000 }, // 10/month
  pro: { detections: 500, window: 30 * 24 * 60 * 60 * 1000 }, // 500/month
  enterprise: { detections: Infinity, window: 1 }
}

const STORAGE_KEY = 'landmark_usage'

function getUsage() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}')
  } catch {
    return {}
  }
}

function saveUsage(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
}

export function checkRateLimit(plan = 'guest') {
  const limit = LIMITS[plan] || LIMITS.guest
  if (limit.detections === Infinity) return { allowed: true, remaining: Infinity }

  const usage = getUsage()
  const now = Date.now()
  const windowStart = now - limit.window

  // Filter to current window
  const recentUses = (usage.detections || []).filter(ts => ts > windowStart)

  const remaining = limit.detections - recentUses.length
  return {
    allowed: remaining > 0,
    remaining,
    limit: limit.detections,
    resetAt: recentUses.length > 0 ? new Date(recentUses[0] + limit.window) : null
  }
}

export function recordUsage() {
  const usage = getUsage()
  const now = Date.now()
  // Keep last 1000 entries max
  const detections = [...(usage.detections || []), now].slice(-1000)
  saveUsage({ ...usage, detections })
}

export function getRemainingDetections(plan = 'guest') {
  const { remaining, limit } = checkRateLimit(plan)
  return { remaining: Math.max(0, remaining), limit }
}

// Input sanitization
export function sanitizeInput(str, maxLength = 500) {
  if (typeof str !== 'string') return ''
  return str
    .trim()
    .slice(0, maxLength)
    .replace(/[<>]/g, '') // basic XSS prevention
}

export function validateImageFile(file) {
  const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/gif']
  const MAX_SIZE = 10 * 1024 * 1024 // 10MB

  if (!file) return { valid: false, error: 'No file selected' }
  if (!ALLOWED_TYPES.includes(file.type)) return { valid: false, error: 'Unsupported file type. Use JPG, PNG, WebP, or HEIC.' }
  if (file.size > MAX_SIZE) return { valid: false, error: 'File too large. Maximum size is 10MB.' }

  return { valid: true }
}
