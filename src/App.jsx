import { lazy, Suspense, useEffect } from 'react'
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import { HelmetProvider } from 'react-helmet-async'
import { Toaster } from 'react-hot-toast'
import { useAuthStore } from './store/authStore'
import { useThemeStore } from './store/themeStore'
import { Analytics } from './lib/analytics'
import { ProtectedRoute, GuestRoute } from './components/auth/ProtectedRoute'
import './styles/global.css'

// Lazy pages
const LandingPage  = lazy(() => import('./pages/LandingPage'))
const AppPage      = lazy(() => import('./pages/AppPage'))
const AuthPage     = lazy(() => import('./components/auth/AuthPage'))
const ProfilePage  = lazy(() => import('./pages/ProfilePage'))
const AdminPanel   = lazy(() => import('./components/admin/AdminPanel'))
const SavedPage    = lazy(() => import('./pages/SavedPage'))
const ExplorePage  = lazy(() => import('./pages/ExplorePage'))
const SettingsPage = lazy(() => import('./pages/SettingsPage'))
const PrivacyPage  = lazy(() => import('./pages/PrivacyPage'))
const TermsPage    = lazy(() => import('./pages/TermsPage'))

const LoadingScreen = () => (
  <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-primary)' }}>
    <div style={{ textAlign: 'center' }}>
      <div style={{ width: 44, height: 44, borderRadius: '50%', border: '3px solid var(--border)', borderTopColor: 'var(--accent)', animation: 'spin 0.7s linear infinite', margin: '0 auto 14px' }} />
      <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>Loading...</p>
    </div>
  </div>
)

function PageTracker() {
  const location = useLocation()
  useEffect(() => { Analytics.pageView(location.pathname) }, [location])
  return null
}

const NotFound = () => (
  <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-primary)', flexDirection: 'column', gap: 16, textAlign: 'center', padding: 24 }}>
    <div style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(64px, 15vw, 120px)', fontWeight: 800, background: 'var(--gradient)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', lineHeight: 1 }}>
      404
    </div>
    <p style={{ color: 'var(--text-secondary)', fontSize: 18, fontFamily: 'var(--font-display)', fontWeight: 600 }}>Page not found</p>
    <p style={{ color: 'var(--text-muted)', fontSize: 14, maxWidth: 320 }}>The page you're looking for doesn't exist or has been moved.</p>
    <a href="/" className="btn btn-primary" style={{ textDecoration: 'none', marginTop: 8 }}>← Go Home</a>
  </div>
)

function AppContent() {
  const { initialize } = useAuthStore()
  const { theme } = useThemeStore()

  useEffect(() => {
    initialize()
    document.documentElement.setAttribute('data-theme', theme)

    // GA4
    const gaId = import.meta.env.VITE_GA_MEASUREMENT_ID
    if (gaId && !document.querySelector(`script[src*="gtag"]`)) {
      const s = document.createElement('script')
      s.src = `https://www.googletagmanager.com/gtag/js?id=${gaId}`
      s.async = true
      document.head.appendChild(s)
      window.dataLayer = window.dataLayer || []
      window.gtag = function() { window.dataLayer.push(arguments) }
      window.gtag('js', new Date())
      window.gtag('config', gaId, { anonymize_ip: true })
    }
  }, [])

  return (
    <>
      <PageTracker />
      <Suspense fallback={<LoadingScreen />}>
        <Routes>
          {/* Public pages */}
          <Route path="/"                element={<LandingPage />} />
          <Route path="/privacy"         element={<PrivacyPage />} />
          <Route path="/terms"           element={<TermsPage />} />

          {/* Auth */}
          <Route path="/login"           element={<GuestRoute><AuthPage mode="login" /></GuestRoute>} />
          <Route path="/signup"          element={<GuestRoute><AuthPage mode="signup" /></GuestRoute>} />
          <Route path="/forgot-password" element={<AuthPage mode="forgot" />} />

          {/* Protected app */}
          <Route path="/app"     element={<ProtectedRoute><AppPage /></ProtectedRoute>} />
          <Route path="/explore" element={<ProtectedRoute><ExplorePage /></ProtectedRoute>} />
          <Route path="/saved"   element={<ProtectedRoute><SavedPage /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
          <Route path="/settings"element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />
          <Route path="/admin"   element={<ProtectedRoute adminOnly><AdminPanel /></ProtectedRoute>} />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </>
  )
}

export default function App() {
  return (
    <HelmetProvider>
      <BrowserRouter>
        <AppContent />
        <Toaster
          position="top-right"
          gutter={12}
          toastOptions={{
            duration: 4000,
            style: {
              background: 'var(--bg-tertiary)',
              color: 'var(--text-primary)',
              border: '1px solid var(--border)',
              fontFamily: 'var(--font-body)',
              fontSize: 14,
              borderRadius: 12,
              padding: '12px 16px',
              maxWidth: 380
            },
            success: { iconTheme: { primary: '#00d4aa', secondary: 'var(--bg-primary)' } },
            error:   { iconTheme: { primary: '#ff6a8e', secondary: 'var(--bg-primary)' } },
            loading: { iconTheme: { primary: '#7c6aff', secondary: 'var(--bg-primary)' } }
          }}
        />
      </BrowserRouter>
    </HelmetProvider>
  )
}
