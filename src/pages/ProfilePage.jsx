import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { User, Mail, Upload, Search, MapPin, LogOut, Camera, Save } from 'lucide-react'
import { useAuthStore } from '../store/authStore'
import { supabase } from '../lib/supabase'
import { SEO } from '../components/ui/SEO'
import { useNavigate } from 'react-router-dom'
import AppNav from '../components/layout/AppNav'
import toast from 'react-hot-toast'

export default function ProfilePage() {
  const { user, profile, signOut, updateProfile } = useAuthStore()
  const navigate = useNavigate()
  const [editName, setEditName] = useState(profile?.name || '')
  const [history, setHistory] = useState([])
  const [uploads, setUploads] = useState([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (user) {
      fetchHistory()
      setEditName(profile?.name || '')
    }
  }, [user, profile])

  const fetchHistory = async () => {
    const [{ data: h }, { data: u }] = await Promise.all([
      supabase.from('landmark_results').select('*').eq('user_id', user.id).order('created_at', { ascending: false }).limit(20),
      supabase.from('uploads').select('*').eq('user_id', user.id).order('created_at', { ascending: false }).limit(10)
    ])
    setHistory(h || [])
    setUploads(u || [])
  }

  const handleSave = async () => {
    setLoading(true)
    const { error } = await updateProfile({ name: editName })
    if (error) toast.error('Failed to update')
    else toast.success('Profile updated!')
    setLoading(false)
  }

  const handleLogout = async () => {
    await signOut()
    navigate('/')
  }

  return (
    <>
      <SEO title="Profile" noindex />
      <AppNav />
      <div style={{ minHeight: '100vh', background: 'var(--bg-primary)', padding: '88px 24px 40px' }}>
        <div style={{ maxWidth: 800, margin: '0 auto' }}>
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}>

            {/* Profile header */}
            <div className="card" style={{ padding: 32, marginBottom: 24, display: 'flex', gap: 24, alignItems: 'center', flexWrap: 'wrap' }}>
              <div style={{ position: 'relative' }}>
                <div style={{ width: 80, height: 80, borderRadius: '50%', background: 'var(--gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 32, overflow: 'hidden' }}>
                  {profile?.avatar_url ? (
                    <img src={profile.avatar_url} alt="Avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    <User size={36} color="white" />
                  )}
                </div>
                <button style={{ position: 'absolute', bottom: 0, right: 0, width: 26, height: 26, borderRadius: '50%', background: 'var(--accent)', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Camera size={12} color="white" />
                </button>
              </div>
              <div style={{ flex: 1 }}>
                <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 700, marginBottom: 4 }}>
                  {profile?.name || 'Explorer'}
                </h1>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text-secondary)', fontSize: 14 }}>
                  <Mail size={14} />
                  <span>{user?.email}</span>
                </div>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginTop: 8, background: 'rgba(124,106,255,0.1)', border: '1px solid rgba(124,106,255,0.2)', borderRadius: 99, padding: '4px 12px' }}>
                  <span style={{ fontSize: 11, color: 'var(--accent)', fontWeight: 600 }}>{(profile?.plan || 'free').toUpperCase()} PLAN</span>
                </div>
              </div>
              <button className="btn btn-ghost" onClick={handleLogout} style={{ fontSize: 13, color: 'var(--accent2)' }}>
                <LogOut size={14} /> Sign Out
              </button>
            </div>

            {/* Stats */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 24 }}>
              {[
                { icon: Upload, label: 'Uploads', value: profile?.uploads_count || uploads.length, color: 'var(--accent)' },
                { icon: Search, label: 'Detections', value: history.length, color: 'var(--accent3)' },
                { icon: MapPin, label: 'Countries', value: new Set(history.map(h => h.country).filter(Boolean)).size, color: 'var(--accent2)' },
              ].map(({ icon: Icon, label, value, color }) => (
                <div key={label} className="card" style={{ padding: 20, textAlign: 'center' }}>
                  <Icon size={20} color={color} style={{ margin: '0 auto 8px' }} />
                  <p style={{ fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 800 }}>{value}</p>
                  <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>{label}</p>
                </div>
              ))}
            </div>

            {/* Edit profile */}
            <div className="card" style={{ padding: 24, marginBottom: 24 }}>
              <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, marginBottom: 16, fontSize: 18 }}>Edit Profile</h2>
              <div style={{ display: 'flex', gap: 12 }}>
                <input type="text" value={editName} onChange={e => setEditName(e.target.value)} placeholder="Your name"
                  style={{ flex: 1, padding: '10px 14px', background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 10, color: 'var(--text-primary)', fontFamily: 'var(--font-body)', fontSize: 14, outline: 'none' }} />
                <button className="btn btn-primary" onClick={handleSave} disabled={loading} style={{ padding: '10px 20px', fontSize: 14 }}>
                  <Save size={14} /> Save
                </button>
              </div>
            </div>

            {/* Detection history */}
            <div className="card" style={{ padding: 24 }}>
              <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, marginBottom: 16, fontSize: 18 }}>Detection History</h2>
              {history.length === 0 ? (
                <p style={{ color: 'var(--text-muted)', fontSize: 14, textAlign: 'center', padding: '40px 0' }}>
                  No landmarks detected yet. <a href="/app" style={{ color: 'var(--accent)' }}>Start exploring!</a>
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {history.map((item, i) => (
                    <motion.div key={item.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.05 }}
                      style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: i < history.length - 1 ? '1px solid var(--border)' : 'none' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <div style={{ width: 36, height: 36, borderRadius: 10, background: 'var(--bg-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <MapPin size={16} color="var(--accent)" />
                        </div>
                        <div>
                          <p style={{ fontSize: 14, fontWeight: 600, marginBottom: 2 }}>{item.landmark_name}</p>
                          <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>{item.city}, {item.country}</p>
                        </div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <p style={{ fontSize: 12, color: 'var(--accent3)' }}>{Math.round((item.confidence || 0.9) * 100)}%</p>
                        <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>{new Date(item.created_at).toLocaleDateString()}</p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </>
  )
}
