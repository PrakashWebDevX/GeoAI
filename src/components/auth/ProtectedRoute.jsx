import { Navigate } from 'react-router-dom'
import { useAuthStore } from '../../store/authStore'

export function ProtectedRoute({ children, adminOnly = false }) {
  const { user, isGuest, loading } = useAuthStore()

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-primary)' }}>
        <div style={{ width: 40, height: 40, borderRadius: '50%', border: '3px solid var(--border)', borderTopColor: 'var(--accent)', animation: 'spin 0.8s linear infinite' }} />
      </div>
    )
  }

  if (adminOnly && !user) return <Navigate to="/login" replace />
  if (!user && !isGuest) return <Navigate to="/login" replace />

  return children
}

export function GuestRoute({ children }) {
  const { user, isGuest } = useAuthStore()
  if (user || isGuest) return <Navigate to="/app" replace />
  return children
}
