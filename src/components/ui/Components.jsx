import { useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X } from 'lucide-react'

// ─── Skeleton loader ──────────────────────────────────────────────────────────
export function Skeleton({ width = '100%', height = 20, radius = 8, style = {} }) {
  return (
    <div className="skeleton" style={{ width, height, borderRadius: radius, ...style }} />
  )
}

export function SkeletonCard() {
  return (
    <div className="card" style={{ padding: 20 }}>
      <div style={{ display: 'flex', gap: 12, marginBottom: 16, alignItems: 'center' }}>
        <Skeleton width={44} height={44} radius={12} />
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
          <Skeleton width="60%" height={14} />
          <Skeleton width="40%" height={11} />
        </div>
      </div>
      <Skeleton height={13} style={{ marginBottom: 8 }} />
      <Skeleton height={13} width="90%" style={{ marginBottom: 8 }} />
      <Skeleton height={13} width="70%" style={{ marginBottom: 16 }} />
      <div style={{ display: 'flex', gap: 8 }}>
        <Skeleton height={34} radius={10} style={{ flex: 1 }} />
        <Skeleton height={34} radius={10} style={{ flex: 1 }} />
      </div>
    </div>
  )
}

export function SkeletonText({ lines = 3 }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton key={i} width={i === lines - 1 ? '65%' : '100%'} height={13} />
      ))}
    </div>
  )
}

// ─── Modal ────────────────────────────────────────────────────────────────────
export function Modal({ open, onClose, title, children, maxWidth = 520 }) {
  const overlayRef = useRef()

  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden'
      const handleEsc = (e) => { if (e.key === 'Escape') onClose() }
      window.addEventListener('keydown', handleEsc)
      return () => {
        document.body.style.overflow = ''
        window.removeEventListener('keydown', handleEsc)
      }
    }
  }, [open, onClose])

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          ref={overlayRef}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={(e) => { if (e.target === overlayRef.current) onClose() }}
          style={{
            position: 'fixed', inset: 0, zIndex: 1000,
            background: 'rgba(0,0,0,0.7)',
            backdropFilter: 'blur(6px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            padding: 24
          }}>
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 8 }}
            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
            style={{
              width: '100%', maxWidth, maxHeight: 'calc(100vh - 80px)',
              background: 'var(--bg-tertiary)',
              border: '1px solid var(--border)',
              borderRadius: 20,
              overflow: 'hidden',
              display: 'flex', flexDirection: 'column'
            }}>
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px 24px', borderBottom: '1px solid var(--border)' }}>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 700 }}>{title}</h2>
              <button onClick={onClose}
                style={{ width: 32, height: 32, borderRadius: 9, background: 'var(--bg-card)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'var(--text-secondary)' }}>
                <X size={15} />
              </button>
            </div>
            {/* Body */}
            <div style={{ padding: 24, overflowY: 'auto', flex: 1 }}>
              {children}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

// ─── Badge ────────────────────────────────────────────────────────────────────
export function Badge({ children, color = 'var(--accent)', size = 'sm' }) {
  const pad = size === 'sm' ? '3px 10px' : '5px 14px'
  const fs = size === 'sm' ? 11 : 13
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 5,
      background: `${color}18`,
      border: `1px solid ${color}35`,
      borderRadius: 99, padding: pad,
      fontSize: fs, fontWeight: 600, color,
      whiteSpace: 'nowrap'
    }}>
      {children}
    </span>
  )
}

// ─── Progress bar ─────────────────────────────────────────────────────────────
export function ProgressBar({ value, max = 100, color = 'var(--accent)', height = 6, animated = true, label }) {
  const pct = Math.min(100, Math.round((value / max) * 100))
  return (
    <div>
      {label && (
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
          <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{label}</span>
          <span style={{ fontSize: 12, color, fontWeight: 600 }}>{pct}%</span>
        </div>
      )}
      <div style={{ height, background: 'var(--border)', borderRadius: 99, overflow: 'hidden' }}>
        <motion.div
          initial={animated ? { width: 0 } : { width: `${pct}%` }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          style={{ height: '100%', background: color, borderRadius: 99 }}
        />
      </div>
    </div>
  )
}

// ─── Tooltip ─────────────────────────────────────────────────────────────────
export function Tooltip({ children, text, placement = 'top' }) {
  return (
    <div style={{ position: 'relative', display: 'inline-flex' }}
      onMouseEnter={e => {
        const tip = e.currentTarget.querySelector('.tip')
        if (tip) tip.style.opacity = '1'
      }}
      onMouseLeave={e => {
        const tip = e.currentTarget.querySelector('.tip')
        if (tip) tip.style.opacity = '0'
      }}>
      {children}
      <div className="tip" style={{
        position: 'absolute',
        bottom: placement === 'top' ? 'calc(100% + 6px)' : 'auto',
        top: placement === 'bottom' ? 'calc(100% + 6px)' : 'auto',
        left: '50%', transform: 'translateX(-50%)',
        background: 'var(--bg-tertiary)', border: '1px solid var(--border)',
        borderRadius: 8, padding: '5px 10px',
        fontSize: 12, color: 'var(--text-secondary)',
        whiteSpace: 'nowrap', pointerEvents: 'none',
        opacity: 0, transition: 'opacity 0.15s', zIndex: 50
      }}>
        {text}
      </div>
    </div>
  )
}

// ─── Empty state ──────────────────────────────────────────────────────────────
export function EmptyState({ emoji = '📭', title, desc, action }) {
  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
      style={{ textAlign: 'center', padding: '64px 24px' }}>
      <div style={{ fontSize: 52, marginBottom: 16 }}>{emoji}</div>
      <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 700, marginBottom: 8 }}>{title}</h3>
      {desc && <p style={{ color: 'var(--text-secondary)', fontSize: 14, lineHeight: 1.7, marginBottom: action ? 24 : 0 }}>{desc}</p>}
      {action}
    </motion.div>
  )
}

// ─── Divider ─────────────────────────────────────────────────────────────────
export function Divider({ label }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
      <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
      {label && <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{label}</span>}
      <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
    </div>
  )
}

// ─── Loading spinner ─────────────────────────────────────────────────────────
export function Spinner({ size = 24, color = 'var(--accent)' }) {
  return (
    <div style={{
      width: size, height: size, borderRadius: '50%',
      border: `2px solid var(--border)`,
      borderTopColor: color,
      animation: 'spin 0.7s linear infinite',
      flexShrink: 0
    }} />
  )
}

// ─── Stat card ────────────────────────────────────────────────────────────────
export function StatCard({ label, value, delta, icon: Icon, color = 'var(--accent)' }) {
  const positive = delta > 0
  return (
    <div className="card" style={{ padding: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
        {Icon && (
          <div style={{ width: 40, height: 40, borderRadius: 11, background: `${color}14`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Icon size={18} color={color} />
          </div>
        )}
        {delta !== undefined && (
          <Badge color={positive ? 'var(--accent3)' : 'var(--accent2)'}>
            {positive ? '+' : ''}{delta}%
          </Badge>
        )}
      </div>
      <p style={{ fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 800, marginBottom: 4 }}>{value}</p>
      <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>{label}</p>
    </div>
  )
}
