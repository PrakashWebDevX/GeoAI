import { useState, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Upload, Camera, MapPin, Globe, BookOpen, Share2, X,
  Zap, History, Heart, AlertCircle, ChevronRight, Sparkles
} from 'lucide-react'
import { SEO } from '../components/ui/SEO'
import AppNav from '../components/layout/AppNav'
import { Spinner, ProgressBar, Badge, EmptyState } from '../components/ui/Components'
import { useLandmarkDetection } from '../hooks/useLandmarkDetection'
import { validateImageFile } from '../lib/rateLimiter'
import { useAuthStore } from '../store/authStore'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'

const CATEGORY_EMOJI = {
  monument: '🏛️', temple: '🛕', castle: '🏯', museum: '🖼️',
  natural: '🌿', modern: '🏙️', religious: '⛪', bridge: '🌉',
  tower: '🗼', stadium: '🏟️', other: '📍'
}

function UploadZone({ onFile, dragActive, setDragActive, image, onClear }) {
  const fileRef = useRef()

  const handleDrop = useCallback((e) => {
    e.preventDefault()
    setDragActive(false)
    const file = e.dataTransfer.files[0]
    if (file) {
      const v = validateImageFile(file)
      if (!v.valid) { toast.error(v.error); return }
      onFile(file)
    }
  }, [onFile, setDragActive])

  return (
    <div
      className={`upload-zone ${dragActive ? 'active' : ''}`}
      onDragOver={e => { e.preventDefault(); setDragActive(true) }}
      onDragLeave={() => setDragActive(false)}
      onDrop={handleDrop}
      onClick={() => !image && fileRef.current?.click()}
      style={{ position: 'relative', overflow: 'hidden', minHeight: image ? 'auto' : 300, borderRadius: 20 }}>

      <input
        ref={fileRef} type="file" accept="image/*,image/heic"
        style={{ display: 'none' }}
        onChange={e => {
          const file = e.target.files[0]
          if (!file) return
          const v = validateImageFile(file)
          if (!v.valid) { toast.error(v.error); return }
          onFile(file)
          e.target.value = ''
        }}
      />

      {image ? (
        <div style={{ position: 'relative' }}>
          <img src={image} alt="Uploaded landmark" style={{ width: '100%', borderRadius: 18, display: 'block', maxHeight: 420, objectFit: 'cover' }} />
          <button
            onClick={e => { e.stopPropagation(); onClear() }}
            style={{ position: 'absolute', top: 12, right: 12, width: 32, height: 32, borderRadius: '50%', background: 'rgba(0,0,0,0.65)', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', backdropFilter: 'blur(4px)' }}>
            <X size={15} />
          </button>
          <div style={{ position: 'absolute', bottom: 12, left: 12, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(6px)', borderRadius: 8, padding: '4px 10px', fontSize: 12, color: 'rgba(255,255,255,0.8)' }}>
            Click detect to identify →
          </div>
        </div>
      ) : (
        <div style={{ padding: '52px 40px', textAlign: 'center' }}>
          <motion.div
            animate={{ y: [0, -10, 0] }}
            transition={{ repeat: Infinity, duration: 3.5, ease: 'easeInOut' }}
            style={{ width: 80, height: 80, borderRadius: 22, background: 'rgba(124,106,255,0.1)', border: '1px solid rgba(124,106,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
            <Upload size={34} color="var(--accent)" />
          </motion.div>
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 700, marginBottom: 8 }}>Drop your photo here</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginBottom: 20, lineHeight: 1.6 }}>
            Supports JPG, PNG, WebP, HEIC · Max 10MB
          </p>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap' }}>
            <button
              className="btn btn-primary"
              onClick={e => { e.stopPropagation(); fileRef.current?.click() }}
              style={{ fontSize: 14, padding: '10px 20px' }}>
              <Upload size={15} /> Choose File
            </button>
            <button
              className="btn btn-ghost"
              style={{ fontSize: 14, padding: '10px 20px' }}
              onClick={e => {
                e.stopPropagation()
                // Camera capture
                if (fileRef.current) {
                  fileRef.current.setAttribute('capture', 'environment')
                  fileRef.current.click()
                  setTimeout(() => fileRef.current?.removeAttribute('capture'), 1000)
                }
              }}>
              <Camera size={15} /> Camera
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

function ResultPanel({ result, onSave, onShare, saved }) {
  const confidencePct = Math.round((result.confidence || 0.9) * 100)
  const emoji = CATEGORY_EMOJI[result.category] || '📍'

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>

      {/* Main card */}
      <div className="card" style={{ padding: 24, position: 'relative', overflow: 'hidden' }}>
        {/* BG glow */}
        <div style={{ position: 'absolute', top: -40, right: -40, width: 180, height: 180, borderRadius: '50%', background: 'var(--accent)', opacity: 0.04, pointerEvents: 'none' }} />

        {/* Top row */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
          <Badge color="var(--accent3)">
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'currentColor', display: 'inline-block' }} />
            {confidencePct}% confident
          </Badge>
          <span style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)', background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 8, padding: '3px 9px' }}>
            {emoji} {result.category}
          </span>
        </div>

        {/* Name */}
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(20px, 3vw, 26px)', fontWeight: 800, marginBottom: 8, lineHeight: 1.15, letterSpacing: '-0.5px' }}>
          {result.landmark_name}
        </h2>

        {/* Location */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text-secondary)', marginBottom: 6, fontSize: 14 }}>
          <MapPin size={13} color="var(--accent)" />
          <span>{result.city && result.country ? `${result.city}, ${result.country}` : result.country || result.city}</span>
        </div>

        {/* Meta */}
        <div style={{ display: 'flex', gap: 12, marginBottom: 18, flexWrap: 'wrap' }}>
          {result.year_built && (
            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
              🏗 Built {result.year_built}
            </span>
          )}
          {result.architect && (
            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
              👤 {result.architect}
            </span>
          )}
        </div>

        {/* Description */}
        <p style={{ color: 'var(--text-secondary)', fontSize: 14, lineHeight: 1.75, marginBottom: 18 }}>
          {result.description}
        </p>

        {/* Fun fact */}
        {result.fun_fact && (
          <div style={{ background: 'rgba(124,106,255,0.07)', border: '1px solid rgba(124,106,255,0.18)', borderRadius: 12, padding: '12px 16px', marginBottom: 18 }}>
            <p style={{ fontSize: 11, fontWeight: 700, color: 'var(--accent)', marginBottom: 5, display: 'flex', alignItems: 'center', gap: 5 }}>
              <Sparkles size={11} /> FUN FACT
            </p>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.65 }}>{result.fun_fact}</p>
          </div>
        )}

        {/* Best time */}
        {result.best_time_to_visit && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20, padding: '10px 14px', background: 'var(--bg-secondary)', borderRadius: 10 }}>
            <Globe size={14} color="var(--accent3)" />
            <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
              <strong style={{ color: 'var(--text-primary)' }}>Best time:</strong> {result.best_time_to_visit}
            </span>
          </div>
        )}

        {/* Confidence bar */}
        <div style={{ marginBottom: 20 }}>
          <ProgressBar
            value={confidencePct}
            label="AI Confidence"
            color={confidencePct >= 90 ? 'var(--accent3)' : confidencePct >= 70 ? 'var(--accent)' : 'var(--accent2)'}
          />
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            className="btn btn-ghost"
            onClick={onSave}
            style={{ flex: 1, justifyContent: 'center', fontSize: 13, color: saved ? 'var(--accent2)' : undefined }}>
            <Heart size={14} fill={saved ? 'currentColor' : 'none'} />
            {saved ? 'Saved!' : 'Save'}
          </button>
          <button className="btn btn-ghost" onClick={onShare} style={{ flex: 1, justifyContent: 'center', fontSize: 13 }}>
            <Share2 size={14} /> Share
          </button>
          {result.wiki_url && (
            <a href={result.wiki_url} target="_blank" rel="noopener noreferrer"
              className="btn btn-ghost"
              style={{ flex: 1, justifyContent: 'center', fontSize: 13, textDecoration: 'none', color: 'var(--text-primary)' }}>
              <BookOpen size={14} /> Wiki
            </a>
          )}
        </div>
      </div>

      {/* Map link */}
      {result.latitude && result.longitude && (
        <a href={`https://maps.google.com/?q=${result.latitude},${result.longitude}&z=15`}
          target="_blank" rel="noopener noreferrer"
          className="card"
          style={{ padding: '14px 18px', display: 'flex', alignItems: 'center', gap: 14, textDecoration: 'none', color: 'var(--text-primary)' }}>
          <div style={{ width: 40, height: 40, borderRadius: 11, background: 'var(--gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <MapPin size={19} color="white" />
          </div>
          <div style={{ flex: 1 }}>
            <p style={{ fontSize: 13, fontWeight: 600, marginBottom: 2 }}>View on Google Maps</p>
            <p style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'monospace' }}>
              {result.latitude.toFixed(5)}°, {result.longitude.toFixed(5)}°
            </p>
          </div>
          <ChevronRight size={15} color="var(--text-muted)" />
        </a>
      )}
    </motion.div>
  )
}

export default function AppPage() {
  const { user, isGuest } = useAuthStore()
  const { detect, saveToCollection, loading, result, setResult, uploadProgress, rateLimit } = useLandmarkDetection()

  const [image, setImage] = useState(null)
  const [imageFile, setImageFile] = useState(null)
  const [dragActive, setDragActive] = useState(false)
  const [saved, setSaved] = useState(false)
  const [history, setHistory] = useState([])

  const handleFile = (file) => {
    const url = URL.createObjectURL(file)
    setImage(url)
    setImageFile(file)
    setResult(null)
    setSaved(false)
  }

  const handleClear = () => {
    if (image) URL.revokeObjectURL(image)
    setImage(null)
    setImageFile(null)
    setResult(null)
    setSaved(false)
  }

  const handleDetect = async () => {
    if (!imageFile) return
    const detected = await detect(imageFile)
    if (detected) {
      setHistory(prev => [{ ...detected, image, ts: Date.now() }, ...prev.slice(0, 9)])
    }
  }

  const handleSave = async () => {
    if (!result) return
    const ok = await saveToCollection(result)
    if (ok) setSaved(true)
  }

  const handleShare = () => {
    if (!result) return
    const text = `I just identified ${result.landmark_name} (${result.city}, ${result.country}) using LandmarkAI! 🌍 Try it free: https://landmark-ai.app`
    if (navigator.share) {
      navigator.share({ title: result.landmark_name, text })
    } else {
      navigator.clipboard.writeText(text)
      toast.success('Copied to clipboard!')
    }
  }

  const limitPct = rateLimit.limit === Infinity ? 100 : Math.round(((rateLimit.limit - rateLimit.remaining) / rateLimit.limit) * 100)

  return (
    <>
      <SEO title="Detect Landmark" url="/app" />
      <AppNav />

      <div style={{ minHeight: '100vh', background: 'var(--bg-primary)', paddingTop: 60 }}>
        <div style={{ maxWidth: 960, margin: '0 auto', padding: '32px 20px' }}>

          {/* Page header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 28, flexWrap: 'wrap', gap: 16 }}>
            <div>
              <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 800, marginBottom: 4 }}>
                Landmark Detector
              </h1>
              <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>
                Upload a photo to identify any monument, building, or wonder
              </p>
            </div>

            {/* Usage meter */}
            {rateLimit.limit !== Infinity && (
              <div className="card" style={{ padding: '12px 16px', minWidth: 180 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Detections used</span>
                  <span style={{ fontSize: 12, fontWeight: 600, color: rateLimit.remaining <= 2 ? 'var(--accent2)' : 'var(--accent3)' }}>
                    {rateLimit.limit - rateLimit.remaining}/{rateLimit.limit}
                  </span>
                </div>
                <ProgressBar
                  value={limitPct}
                  color={rateLimit.remaining <= 2 ? 'var(--accent2)' : 'var(--accent)'}
                  height={4}
                  animated={false}
                />
                {rateLimit.remaining <= 2 && (
                  <Link to="/#pricing" style={{ fontSize: 11, color: 'var(--accent)', textDecoration: 'none', display: 'block', marginTop: 6 }}>
                    Upgrade for more →
                  </Link>
                )}
              </div>
            )}
          </div>

          {/* Guest banner */}
          {isGuest && (
            <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
              style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', background: 'rgba(124,106,255,0.07)', border: '1px solid rgba(124,106,255,0.2)', borderRadius: 12, marginBottom: 20, flexWrap: 'wrap' }}>
              <AlertCircle size={15} color="var(--accent)" />
              <span style={{ fontSize: 13, color: 'var(--text-secondary)', flex: 1 }}>
                Guest mode — 3 detections/day. <strong style={{ color: 'var(--text-primary)' }}>Sign up free</strong> for 10/month + history.
              </span>
              <Link to="/signup" className="btn btn-primary" style={{ fontSize: 12, padding: '7px 16px', textDecoration: 'none' }}>
                Create account
              </Link>
            </motion.div>
          )}

          {/* Main layout */}
          <div style={{ display: 'grid', gridTemplateColumns: result ? '1fr 1fr' : '1fr', gap: 24, transition: 'grid-template-columns 0.4s' }}>

            {/* Left: upload + detect */}
            <motion.div layout style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <UploadZone
                onFile={handleFile}
                dragActive={dragActive}
                setDragActive={setDragActive}
                image={image}
                onClear={handleClear}
              />

              {/* Progress bar during detection */}
              <AnimatePresence>
                {loading && uploadProgress > 0 && uploadProgress < 100 && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    <ProgressBar
                      value={uploadProgress}
                      label={uploadProgress < 40 ? 'Compressing image...' : uploadProgress < 70 ? 'Uploading...' : 'AI analyzing...'}
                      color="var(--accent)"
                      animated={false}
                    />
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Detect button */}
              <AnimatePresence>
                {image && (
                  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                    <button
                      className="btn btn-primary"
                      onClick={handleDetect}
                      disabled={loading}
                      style={{ width: '100%', justifyContent: 'center', padding: '15px', fontSize: 16, borderRadius: 14, opacity: loading ? 0.75 : 1 }}>
                      {loading
                        ? <><Spinner size={18} color="white" /> Analyzing...</>
                        : <><Zap size={18} fill="currentColor" /> Identify Landmark</>
                      }
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Tips / examples when empty */}
              {!image && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
                  {[
                    { emoji: '🗼', name: 'Eiffel Tower', loc: 'Paris, France' },
                    { emoji: '🏛️', name: 'Colosseum', loc: 'Rome, Italy' },
                    { emoji: '🕌', name: 'Taj Mahal', loc: 'Agra, India' },
                  ].map(({ emoji, name, loc }) => (
                    <div key={name} className="card" style={{ padding: '14px', textAlign: 'center', cursor: 'default' }}>
                      <div style={{ fontSize: 28, marginBottom: 6 }}>{emoji}</div>
                      <p style={{ fontSize: 12, fontWeight: 600, marginBottom: 2 }}>{name}</p>
                      <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>{loc}</p>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>

            {/* Right: result */}
            <AnimatePresence mode="wait">
              {result && (
                <ResultPanel
                  key={result.landmark_name}
                  result={result}
                  onSave={handleSave}
                  onShare={handleShare}
                  saved={saved}
                />
              )}
            </AnimatePresence>
          </div>

          {/* History strip */}
          {history.length > 0 && !result && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ marginTop: 40 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 16 }}>
                  <History size={15} style={{ verticalAlign: 'middle', marginRight: 6 }} />
                  Recent Detections
                </h2>
                <Link to="/saved" style={{ fontSize: 13, color: 'var(--accent)', textDecoration: 'none' }}>View all →</Link>
              </div>
              <div style={{ display: 'flex', gap: 10, overflowX: 'auto', paddingBottom: 4 }}>
                {history.map((h, i) => (
                  <motion.div key={h.ts} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.05 }}
                    onClick={() => { setResult(h); setImage(h.image) }}
                    className="card"
                    style={{ padding: '12px 16px', cursor: 'pointer', flexShrink: 0, minWidth: 160 }}>
                    <p style={{ fontSize: 13, fontWeight: 600, marginBottom: 4 }}>{CATEGORY_EMOJI[h.category] || '📍'} {h.landmark_name}</p>
                    <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>{h.country}</p>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </>
  )
}
