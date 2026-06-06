import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useNavigate, Link } from 'react-router-dom'
import { Eye, EyeOff, Mail, ArrowRight, Compass } from 'lucide-react'
import { useAuthStore } from '../../store/authStore'
import { SEO } from '../ui/SEO'
import toast from 'react-hot-toast'

const GoogleIcon = () => (
  <svg width="18" height="18" viewBox="0 0 18 18">
    <path d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.716v2.259h2.908c1.702-1.567 2.684-3.875 2.684-6.615z" fill="#4285F4"/>
    <path d="M9 18c2.43 0 4.467-.806 5.956-2.184l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18z" fill="#34A853"/>
    <path d="M3.964 10.706A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.706V4.962H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.038l3.007-2.332z" fill="#FBBC05"/>
    <path d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.962L3.964 7.294C4.672 5.163 6.656 3.58 9 3.58z" fill="#EA4335"/>
  </svg>
)

export default function AuthPage({ mode = 'login' }) {
  const navigate = useNavigate()
  const { signInWithGoogle, signInWithEmail, signUpWithEmail, resetPassword, continueAsGuest } = useAuthStore()
  const [tab, setTab] = useState(mode) // login | signup | forgot
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleGoogle = async () => {
    setLoading(true)
    const { error } = await signInWithGoogle()
    if (error) toast.error(error.message)
    setLoading(false)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      if (tab === 'forgot') {
        const { error } = await resetPassword(email)
        if (error) throw error
        toast.success('Check your email for reset instructions!')
        setTab('login')
      } else if (tab === 'signup') {
        const { error } = await signUpWithEmail(email, password, name)
        if (error) throw error
        toast.success('Account created! Check your email to verify.')
        navigate('/app')
      } else {
        const { error } = await signInWithEmail(email, password)
        if (error) throw error
        navigate('/app')
      }
    } catch (err) {
      toast.error(err.message)
    }
    setLoading(false)
  }

  const handleGuest = () => {
    continueAsGuest()
    navigate('/app')
  }

  return (
    <>
      <SEO
        title={tab === 'login' ? 'Sign In' : tab === 'signup' ? 'Create Account' : 'Reset Password'}
        noindex={true}
      />
      <div style={{
        minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: 'var(--bg-primary)', padding: '24px', position: 'relative', overflow: 'hidden'
      }}>
        {/* Background orbs */}
        <div className="orb" style={{ width: 400, height: 400, background: 'var(--accent)', opacity: 0.06, top: '-10%', right: '-5%' }} />
        <div className="orb" style={{ width: 300, height: 300, background: 'var(--accent2)', opacity: 0.05, bottom: '10%', left: '-5%' }} />

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          style={{ width: '100%', maxWidth: 420, position: 'relative', zIndex: 1 }}
        >
          {/* Logo */}
          <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 40, textDecoration: 'none' }}>
            <div style={{
              width: 40, height: 40, borderRadius: 12,
              background: 'var(--gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}>
              <Compass size={22} color="white" />
            </div>
            <span style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 700, color: 'var(--text-primary)' }}>
              LandmarkAI
            </span>
          </Link>

          <div className="card" style={{ padding: 36 }}>
            {/* Tab switcher */}
            <div style={{ marginBottom: 28 }}>
              <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 700, marginBottom: 6 }}>
                {tab === 'login' ? 'Welcome back' : tab === 'signup' ? 'Create account' : 'Reset password'}
              </h1>
              <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>
                {tab === 'login' ? "Don't have an account? " : tab === 'signup' ? 'Already have an account? ' : 'Remember it? '}
                <button
                  onClick={() => setTab(tab === 'login' ? 'signup' : 'login')}
                  style={{ background: 'none', border: 'none', color: 'var(--accent)', cursor: 'pointer', fontFamily: 'var(--font-body)', fontSize: 14 }}
                >
                  {tab === 'login' ? 'Sign up' : 'Sign in'}
                </button>
              </p>
            </div>

            {/* Google */}
            {tab !== 'forgot' && (
              <>
                <button className="btn btn-ghost" onClick={handleGoogle} disabled={loading}
                  style={{ width: '100%', justifyContent: 'center', marginBottom: 20 }}>
                  <GoogleIcon />
                  Continue with Google
                </button>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
                  <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
                  <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>or</span>
                  <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
                </div>
              </>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit}>
              <AnimatePresence mode="wait">
                {tab === 'signup' && (
                  <motion.div key="name"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    style={{ marginBottom: 14 }}
                  >
                    <input
                      type="text" placeholder="Full name" value={name} onChange={e => setName(e.target.value)}
                      required
                      style={{
                        width: '100%', padding: '12px 16px', background: 'var(--bg-secondary)',
                        border: '1px solid var(--border)', borderRadius: 10, color: 'var(--text-primary)',
                        fontFamily: 'var(--font-body)', fontSize: 14, outline: 'none', transition: 'border-color 0.2s'
                      }}
                    />
                  </motion.div>
                )}
              </AnimatePresence>

              <div style={{ marginBottom: 14 }}>
                <input
                  type="email" placeholder="Email address" value={email} onChange={e => setEmail(e.target.value)}
                  required
                  style={{
                    width: '100%', padding: '12px 16px', background: 'var(--bg-secondary)',
                    border: '1px solid var(--border)', borderRadius: 10, color: 'var(--text-primary)',
                    fontFamily: 'var(--font-body)', fontSize: 14, outline: 'none'
                  }}
                />
              </div>

              {tab !== 'forgot' && (
                <div style={{ position: 'relative', marginBottom: 14 }}>
                  <input
                    type={showPassword ? 'text' : 'password'} placeholder="Password" value={password}
                    onChange={e => setPassword(e.target.value)} required
                    style={{
                      width: '100%', padding: '12px 44px 12px 16px', background: 'var(--bg-secondary)',
                      border: '1px solid var(--border)', borderRadius: 10, color: 'var(--text-primary)',
                      fontFamily: 'var(--font-body)', fontSize: 14, outline: 'none'
                    }}
                  />
                  <button type="button" onClick={() => setShowPassword(!showPassword)}
                    style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              )}

              {tab === 'login' && (
                <div style={{ textAlign: 'right', marginBottom: 20 }}>
                  <button type="button" onClick={() => setTab('forgot')}
                    style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: 13, fontFamily: 'var(--font-body)' }}>
                    Forgot password?
                  </button>
                </div>
              )}

              <button type="submit" className="btn btn-primary" disabled={loading}
                style={{ width: '100%', justifyContent: 'center', marginBottom: 14, opacity: loading ? 0.7 : 1 }}>
                {loading ? 'Please wait...' : tab === 'login' ? 'Sign In' : tab === 'signup' ? 'Create Account' : 'Send Reset Link'}
                <ArrowRight size={16} />
              </button>
            </form>

            {/* Guest mode */}
            {tab !== 'forgot' && (
              <button onClick={handleGuest}
                style={{ width: '100%', padding: '10px', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontFamily: 'var(--font-body)', fontSize: 13, textAlign: 'center' }}>
                Continue as guest →
              </button>
            )}
          </div>

          <p style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: 12, marginTop: 20 }}>
            By continuing you agree to our{' '}
            <Link to="/terms" style={{ color: 'var(--text-secondary)' }}>Terms</Link> &{' '}
            <Link to="/privacy" style={{ color: 'var(--text-secondary)' }}>Privacy Policy</Link>
          </p>
        </motion.div>
      </div>
    </>
  )
}
