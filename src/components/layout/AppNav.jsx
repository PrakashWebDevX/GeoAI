import { useState, useRef, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Compass, Sun, Moon, User, LogOut, Settings, Shield, ChevronDown, Menu, X, MapPin, BookOpen, Home } from 'lucide-react'
import { useAuthStore } from '../../store/authStore'
import { useThemeStore } from '../../store/themeStore'
import { getRemainingDetections } from '../../lib/rateLimiter'

export default function AppNav() {
  const { user, profile, isGuest, signOut } = useAuthStore()
  const { theme, toggle } = useThemeStore()
  const navigate = useNavigate()
  const location = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const menuRef = useRef()
  const plan = profile?.plan || (isGuest ? 'guest' : 'free')
  const { remaining, limit } = getRemainingDetections(plan)

  useEffect(() => {
    const handler = (e) => { if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false) }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const handleSignOut = async () => {
    await signOut()
    navigate('/')
  }

  const navLinks = [
    { to: '/app', icon: Home, label: 'Detect' },
    { to: '/saved', icon: MapPin, label: 'Saved' },
    { to: '/explore', icon: BookOpen, label: 'Explore' },
  ]

  const isActive = (path) => location.pathname === path

  return (
    <>
      <nav style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100,
        height: 60,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 20px',
        backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)',
        borderBottom: '1px solid var(--border)',
        background: 'rgba(6,6,10,0.85)'
      }}>
        {/* Logo */}
        <Link to="/app" style={{ display: 'flex', alignItems: 'center', gap: 8, textDecoration: 'none', flexShrink: 0 }}>
          <div style={{ width: 32, height: 32, borderRadius: 9, background: 'var(--gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Compass size={17} color="white" />
          </div>
          <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 16, color: 'var(--text-primary)' }}>LandmarkAI</span>
        </Link>

        {/* Center nav links — desktop */}
        <div style={{ display: 'flex', gap: 4, position: 'absolute', left: '50%', transform: 'translateX(-50%)' }} className="hide-mobile">
          {navLinks.map(({ to, icon: Icon, label }) => (
            <Link key={to} to={to}
              style={{
                display: 'flex', alignItems: 'center', gap: 6, padding: '6px 14px',
                borderRadius: 9, textDecoration: 'none', fontSize: 14, fontWeight: 500,
                color: isActive(to) ? 'var(--text-primary)' : 'var(--text-secondary)',
                background: isActive(to) ? 'var(--bg-card)' : 'transparent',
                border: isActive(to) ? '1px solid var(--border)' : '1px solid transparent',
                transition: 'all 0.15s'
              }}>
              <Icon size={14} />
              {label}
            </Link>
          ))}
        </div>

        {/* Right side */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {/* Usage badge */}
          {limit !== Infinity && (
            <div className="hide-mobile" style={{
              display: 'flex', alignItems: 'center', gap: 6,
              background: remaining <= 2 ? 'rgba(255,106,142,0.1)' : 'var(--bg-card)',
              border: `1px solid ${remaining <= 2 ? 'rgba(255,106,142,0.3)' : 'var(--border)'}`,
              borderRadius: 8, padding: '4px 10px', fontSize: 12
            }}>
              <div style={{ width: 5, height: 5, borderRadius: '50%', background: remaining <= 2 ? 'var(--accent2)' : 'var(--accent3)' }} />
              <span style={{ color: 'var(--text-secondary)' }}>
                {remaining === Infinity ? '∞' : remaining}/{limit}
              </span>
            </div>
          )}

          {/* Theme toggle */}
          <button onClick={toggle}
            style={{ width: 34, height: 34, borderRadius: 9, background: 'var(--bg-card)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'var(--text-secondary)' }}>
            {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
          </button>

          {/* User menu */}
          <div style={{ position: 'relative' }} ref={menuRef}>
            <button onClick={() => setMenuOpen(!menuOpen)}
              style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '5px 10px 5px 6px', borderRadius: 10, background: 'var(--bg-card)', border: '1px solid var(--border)', cursor: 'pointer' }}>
              <div style={{ width: 26, height: 26, borderRadius: '50%', background: 'var(--gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', flexShrink: 0 }}>
                {profile?.avatar_url
                  ? <img src={profile.avatar_url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  : <User size={13} color="white" />
                }
              </div>
              <span className="hide-mobile" style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-primary)', maxWidth: 80, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {isGuest ? 'Guest' : (profile?.name || user?.email?.split('@')[0] || 'Account')}
              </span>
              <ChevronDown size={12} color="var(--text-muted)" style={{ transition: 'transform 0.2s', transform: menuOpen ? 'rotate(180deg)' : 'rotate(0)' }} />
            </button>

            <AnimatePresence>
              {menuOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -8, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.96 }}
                  transition={{ duration: 0.15 }}
                  style={{
                    position: 'absolute', top: 'calc(100% + 8px)', right: 0, width: 200,
                    background: 'var(--bg-tertiary)', border: '1px solid var(--border)',
                    borderRadius: 14, overflow: 'hidden', boxShadow: 'var(--shadow-lg)', zIndex: 200
                  }}>

                  {/* User info */}
                  <div style={{ padding: '14px 16px', borderBottom: '1px solid var(--border)' }}>
                    <p style={{ fontSize: 13, fontWeight: 600, marginBottom: 2, color: 'var(--text-primary)' }}>
                      {isGuest ? 'Guest User' : (profile?.name || 'Explorer')}
                    </p>
                    <p style={{ fontSize: 11, color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {isGuest ? 'Sign in to save history' : user?.email}
                    </p>
                    <div style={{ marginTop: 8, display: 'inline-flex', alignItems: 'center', gap: 4, background: 'rgba(124,106,255,0.1)', border: '1px solid rgba(124,106,255,0.2)', borderRadius: 99, padding: '2px 8px' }}>
                      <span style={{ fontSize: 10, fontWeight: 700, color: 'var(--accent)' }}>{plan.toUpperCase()}</span>
                    </div>
                  </div>

                  {/* Menu items */}
                  {[
                    ...(user ? [{ icon: User, label: 'Profile', to: '/profile' }, { icon: Settings, label: 'Settings', to: '/settings' }] : []),
                    ...(user?.email?.includes('admin') ? [{ icon: Shield, label: 'Admin Panel', to: '/admin' }] : []),
                  ].map(({ icon: Icon, label, to }) => (
                    <Link key={to} to={to} onClick={() => setMenuOpen(false)}
                      style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 16px', textDecoration: 'none', color: 'var(--text-secondary)', fontSize: 13, transition: 'background 0.15s' }}
                      onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-card)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                      <Icon size={14} />
                      {label}
                    </Link>
                  ))}

                  {isGuest ? (
                    <Link to="/login" onClick={() => setMenuOpen(false)}
                      style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 16px', textDecoration: 'none', color: 'var(--accent)', fontSize: 13, fontWeight: 600, borderTop: '1px solid var(--border)' }}>
                      Sign In / Create Account
                    </Link>
                  ) : (
                    <button onClick={handleSignOut}
                      style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 10, padding: '10px 16px', background: 'none', border: 'none', color: 'var(--accent2)', fontSize: 13, cursor: 'pointer', borderTop: '1px solid var(--border)', fontFamily: 'var(--font-body)' }}>
                      <LogOut size={14} />
                      Sign Out
                    </button>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Mobile hamburger */}
          <button onClick={() => setMobileOpen(!mobileOpen)}
            className="show-mobile"
            style={{ width: 34, height: 34, borderRadius: 9, background: 'var(--bg-card)', border: '1px solid var(--border)', display: 'none', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'var(--text-secondary)' }}>
            {mobileOpen ? <X size={16} /> : <Menu size={16} />}
          </button>
        </div>
      </nav>

      {/* Mobile nav drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, x: '100%' }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: '100%' }}
            style={{
              position: 'fixed', top: 60, right: 0, bottom: 0, width: 260, zIndex: 99,
              background: 'var(--bg-secondary)', borderLeft: '1px solid var(--border)',
              padding: 20, display: 'flex', flexDirection: 'column', gap: 8
            }}>
            {navLinks.map(({ to, icon: Icon, label }) => (
              <Link key={to} to={to} onClick={() => setMobileOpen(false)}
                style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 16px', borderRadius: 10, textDecoration: 'none', fontSize: 15, fontWeight: 500, color: isActive(to) ? 'var(--accent)' : 'var(--text-primary)', background: isActive(to) ? 'var(--bg-card)' : 'transparent' }}>
                <Icon size={16} />
                {label}
              </Link>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
