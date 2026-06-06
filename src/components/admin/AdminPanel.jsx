import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Users, Upload, Search, MapPin, TrendingUp, Eye, Shield, RefreshCw } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import AppNav from '../layout/AppNav'
import { SEO } from '../ui/SEO'

function StatCard({ icon: Icon, label, value, color, change }) {
  return (
    <div className="card" style={{ padding: 24 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
        <div style={{ width: 44, height: 44, borderRadius: 12, background: `${color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Icon size={20} color={color} />
        </div>
        {change && (
          <span style={{ fontSize: 12, color: 'var(--accent3)', background: 'rgba(0,212,170,0.1)', padding: '4px 8px', borderRadius: 8 }}>
            +{change}%
          </span>
        )}
      </div>
      <p style={{ fontSize: 28, fontFamily: 'var(--font-display)', fontWeight: 800, marginBottom: 4 }}>{value}</p>
      <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>{label}</p>
    </div>
  )
}

export default function AdminPanel() {
  const [stats, setStats] = useState({ users: 0, uploads: 0, searches: 0, landmarks: 0 })
  const [recentEvents, setRecentEvents] = useState([])
  const [topLandmarks, setTopLandmarks] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    setLoading(true)
    try {
      const [{ count: users }, { count: uploads }, { count: landmarks }, { data: events }, { data: top }] = await Promise.all([
        supabase.from('users').select('*', { count: 'exact', head: true }),
        supabase.from('uploads').select('*', { count: 'exact', head: true }),
        supabase.from('landmark_results').select('*', { count: 'exact', head: true }),
        supabase.from('analytics').select('*').order('created_at', { ascending: false }).limit(10),
        supabase.from('landmark_results').select('landmark_name').limit(100)
      ])

      setStats({ users: users || 0, uploads: uploads || 0, searches: uploads || 0, landmarks: landmarks || 0 })
      setRecentEvents(events || [])

      // Count top landmarks
      const counts = {}
      top?.forEach(r => { counts[r.landmark_name] = (counts[r.landmark_name] || 0) + 1 })
      setTopLandmarks(Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 5))
    } catch (e) {
      console.error(e)
    }
    setLoading(false)
  }

  return (
    <>
      <SEO title="Admin Dashboard" noindex />
      <AppNav />
      <div style={{ minHeight: '100vh', background: 'var(--bg-primary)', padding: '88px 32px 40px' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>

          {/* Header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 40 }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                <Shield size={16} color="var(--accent)" />
                <span style={{ fontSize: 12, color: 'var(--accent)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px' }}>Admin</span>
              </div>
              <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 32, fontWeight: 800 }}>Dashboard</h1>
            </div>
            <button className="btn btn-ghost" onClick={fetchStats} style={{ padding: '10px 18px', fontSize: 13 }}>
              <RefreshCw size={14} /> Refresh
            </button>
          </div>

          {/* Stats grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 20, marginBottom: 32 }}>
            <StatCard icon={Users} label="Total Users" value={loading ? '—' : stats.users.toLocaleString()} color="var(--accent)" change={12} />
            <StatCard icon={Upload} label="Total Uploads" value={loading ? '—' : stats.uploads.toLocaleString()} color="var(--accent2)" change={8} />
            <StatCard icon={Search} label="Total Searches" value={loading ? '—' : stats.searches.toLocaleString()} color="var(--accent3)" change={23} />
            <StatCard icon={MapPin} label="Landmarks Found" value={loading ? '—' : stats.landmarks.toLocaleString()} color="#ff9f43" change={15} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
            {/* Top Landmarks */}
            <div className="card" style={{ padding: 24 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20 }}>
                <TrendingUp size={16} color="var(--accent)" />
                <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700 }}>Top Detected Landmarks</h3>
              </div>
              {topLandmarks.length === 0 ? (
                <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>No data yet</p>
              ) : (
                topLandmarks.map(([name, count], i) => (
                  <div key={name} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: i < topLandmarks.length - 1 ? '1px solid var(--border)' : 'none' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span style={{ fontSize: 12, color: 'var(--text-muted)', width: 20 }}>#{i + 1}</span>
                      <span style={{ fontSize: 14 }}>{name}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ width: 60, height: 4, borderRadius: 99, background: 'var(--border)', overflow: 'hidden' }}>
                        <div style={{ height: '100%', width: `${(count / (topLandmarks[0]?.[1] || 1)) * 100}%`, background: 'var(--gradient)', borderRadius: 99 }} />
                      </div>
                      <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{count}</span>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Recent Events */}
            <div className="card" style={{ padding: 24 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20 }}>
                <Eye size={16} color="var(--accent2)" />
                <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700 }}>Recent Events</h3>
              </div>
              {recentEvents.length === 0 ? (
                <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>No events yet</p>
              ) : (
                recentEvents.map((event, i) => (
                  <div key={event.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: i < recentEvents.length - 1 ? '1px solid var(--border)' : 'none' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--accent)' }} />
                      <span style={{ fontSize: 13, fontFamily: 'monospace', color: 'var(--accent)' }}>{event.event_type}</span>
                    </div>
                    <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                      {new Date(event.created_at).toLocaleDateString()}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Simple bar chart placeholder */}
          <div className="card" style={{ padding: 24, marginTop: 24 }}>
            <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, marginBottom: 20 }}>Detection Activity (Last 7 Days)</h3>
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, height: 120 }}>
              {[65, 89, 45, 78, 92, 56, 83].map((h, i) => (
                <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                  <motion.div
                    initial={{ height: 0 }} animate={{ height: `${h}%` }}
                    transition={{ delay: i * 0.1, duration: 0.6, ease: 'easeOut' }}
                    style={{ width: '100%', background: 'var(--gradient)', borderRadius: '6px 6px 0 0', opacity: 0.8 }}
                  />
                  <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>
                    {['M', 'T', 'W', 'T', 'F', 'S', 'S'][i]}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
