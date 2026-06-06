import { useState } from 'react'
import { motion } from 'framer-motion'
import { Sun, Moon, Monitor, Bell, Lock, Trash2, Download, ChevronRight, AlertTriangle } from 'lucide-react'
import { SEO } from '../components/ui/SEO'
import AppNav from '../components/layout/AppNav'
import { useAuthStore } from '../store/authStore'
import { useThemeStore } from '../store/themeStore'
import { supabase } from '../lib/supabase'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'

function Section({ title, children }) {
  return (
    <div style={{ marginBottom: 28 }}>
      <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 16, fontWeight: 700, marginBottom: 14, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px', fontSize: 12 }}>
        {title}
      </h2>
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {children}
      </div>
    </div>
  )
}

function SettingRow({ icon: Icon, label, desc, children, danger }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 20px', borderBottom: '1px solid var(--border)', gap: 16, last: { borderBottom: 'none' } }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        {Icon && <Icon size={16} color={danger ? 'var(--accent2)' : 'var(--text-muted)'} />}
        <div>
          <p style={{ fontSize: 14, fontWeight: 500, color: danger ? 'var(--accent2)' : 'var(--text-primary)' }}>{label}</p>
          {desc && <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{desc}</p>}
        </div>
      </div>
      <div style={{ flexShrink: 0 }}>{children}</div>
    </div>
  )
}

function Toggle({ checked, onChange }) {
  return (
    <div onClick={onChange}
      style={{ width: 44, height: 24, borderRadius: 99, background: checked ? 'var(--accent)' : 'var(--border)', cursor: 'pointer', position: 'relative', transition: 'background 0.2s', flexShrink: 0 }}>
      <div style={{ position: 'absolute', top: 3, left: checked ? 23 : 3, width: 18, height: 18, borderRadius: '50%', background: 'white', transition: 'left 0.2s', boxShadow: '0 1px 4px rgba(0,0,0,0.3)' }} />
    </div>
  )
}

export default function SettingsPage() {
  const { user, profile, signOut } = useAuthStore()
  const { theme, setTheme } = useThemeStore()
  const navigate = useNavigate()

  const [prefs, setPrefs] = useState({
    emailNotifications: true,
    analyticsOptIn: true,
    autoSave: false,
    highQuality: true,
  })

  const setPref = (key, val) => setPrefs(p => ({ ...p, [key]: val }))

  const handleDeleteAccount = async () => {
    if (!window.confirm('Are you sure? This will permanently delete your account and all data. This cannot be undone.')) return
    try {
      await supabase.from('users').delete().eq('id', user.id)
      await signOut()
      toast.success('Account deleted')
      navigate('/')
    } catch (e) {
      toast.error('Failed to delete account')
    }
  }

  const handleExportData = async () => {
    const [{ data: landmarks }, { data: uploads }] = await Promise.all([
      supabase.from('landmark_results').select('*').eq('user_id', user.id),
      supabase.from('uploads').select('*').eq('user_id', user.id),
    ])
    const data = { landmarks, uploads, exported_at: new Date().toISOString() }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a'); a.href = url; a.download = 'landmarkai-data.json'; a.click()
    toast.success('Data exported!')
  }

  const themeOptions = [
    { value: 'dark', icon: Moon, label: 'Dark' },
    { value: 'light', icon: Sun, label: 'Light' },
    { value: 'system', icon: Monitor, label: 'System' },
  ]

  return (
    <>
      <SEO title="Settings" noindex />
      <AppNav />
      <div style={{ minHeight: '100vh', background: 'var(--bg-primary)', paddingTop: 80 }}>
        <div style={{ maxWidth: 680, margin: '0 auto', padding: '32px 24px' }}>

          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 32, fontWeight: 800, marginBottom: 32 }}>Settings</h1>

            {/* Appearance */}
            <Section title="Appearance">
              <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)' }}>
                <p style={{ fontSize: 14, fontWeight: 500, marginBottom: 12 }}>Theme</p>
                <div style={{ display: 'flex', gap: 8 }}>
                  {themeOptions.map(({ value, icon: Icon, label }) => (
                    <button key={value} onClick={() => setTheme(value)}
                      style={{ flex: 1, padding: '10px 8px', borderRadius: 10, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, cursor: 'pointer', fontFamily: 'var(--font-body)', fontSize: 12, transition: 'all 0.15s',
                        background: theme === value ? 'var(--accent)' : 'var(--bg-secondary)',
                        border: `1px solid ${theme === value ? 'var(--accent)' : 'var(--border)'}`,
                        color: theme === value ? 'white' : 'var(--text-secondary)'
                      }}>
                      <Icon size={16} />
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            </Section>

            {/* Notifications */}
            <Section title="Notifications">
              <SettingRow icon={Bell} label="Email notifications" desc="Receive updates about new features and tips">
                <Toggle checked={prefs.emailNotifications} onChange={() => setPref('emailNotifications', !prefs.emailNotifications)} />
              </SettingRow>
              <SettingRow icon={Bell} label="Detection alerts" desc="Get notified when a detection is complete" style={{ borderBottom: 'none' }}>
                <Toggle checked={true} onChange={() => {}} />
              </SettingRow>
            </Section>

            {/* Detection Preferences */}
            <Section title="Detection">
              <SettingRow label="Auto-save results" desc="Automatically save detected landmarks to your collection">
                <Toggle checked={prefs.autoSave} onChange={() => setPref('autoSave', !prefs.autoSave)} />
              </SettingRow>
              <SettingRow label="High quality analysis" desc="More detailed results, slightly slower detection">
                <Toggle checked={prefs.highQuality} onChange={() => setPref('highQuality', !prefs.highQuality)} />
              </SettingRow>
            </Section>

            {/* Privacy */}
            <Section title="Privacy & Data">
              <SettingRow icon={Lock} label="Analytics opt-in" desc="Help us improve by sharing usage data (anonymized)">
                <Toggle checked={prefs.analyticsOptIn} onChange={() => setPref('analyticsOptIn', !prefs.analyticsOptIn)} />
              </SettingRow>
              {user && (
                <>
                  <SettingRow icon={Download} label="Export my data" desc="Download all your detections and saved locations">
                    <button className="btn btn-ghost" onClick={handleExportData} style={{ fontSize: 12, padding: '7px 14px' }}>
                      Export JSON
                    </button>
                  </SettingRow>
                  <SettingRow icon={Trash2} label="Delete account" desc="Permanently delete your account and all data" danger>
                    <button onClick={handleDeleteAccount}
                      style={{ padding: '7px 14px', borderRadius: 9, fontSize: 12, background: 'rgba(255,106,142,0.1)', border: '1px solid rgba(255,106,142,0.3)', color: 'var(--accent2)', cursor: 'pointer', fontFamily: 'var(--font-body)' }}>
                      Delete
                    </button>
                  </SettingRow>
                </>
              )}
            </Section>

            {/* Plan */}
            <Section title="Plan">
              <div style={{ padding: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                  <div>
                    <p style={{ fontSize: 14, fontWeight: 600, marginBottom: 3 }}>
                      {(profile?.plan || 'free').charAt(0).toUpperCase() + (profile?.plan || 'free').slice(1)} Plan
                    </p>
                    <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                      {profile?.plan === 'pro' ? '500 detections/month' : profile?.plan === 'enterprise' ? 'Unlimited' : '10 detections/month'}
                    </p>
                  </div>
                  {profile?.plan !== 'enterprise' && (
                    <button className="btn btn-primary" style={{ fontSize: 13, padding: '8px 18px' }}
                      onClick={() => navigate('/#pricing')}>
                      Upgrade
                    </button>
                  )}
                </div>
              </div>
            </Section>

            {/* App info */}
            <div style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: 12, marginTop: 16 }}>
              <p>LandmarkAI v1.0.0 • Built with Claude AI</p>
              <p style={{ marginTop: 4 }}>
                <a href="/privacy" style={{ color: 'var(--text-muted)' }}>Privacy</a>{' · '}
                <a href="/terms" style={{ color: 'var(--text-muted)' }}>Terms</a>{' · '}
                <a href="mailto:support@landmark-ai.app" style={{ color: 'var(--text-muted)' }}>Support</a>
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </>
  )
}
