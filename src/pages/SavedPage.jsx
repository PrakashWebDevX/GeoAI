import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MapPin, Heart, Trash2, ExternalLink, Search, Filter, Globe, Calendar, SortAsc } from 'lucide-react'
import { useAuthStore } from '../store/authStore'
import { supabase } from '../lib/supabase'
import { SEO } from '../components/ui/SEO'
import AppNav from '../components/layout/AppNav'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'

const CATEGORY_COLORS = {
  monument: '#7c6aff', temple: '#ff9f43', castle: '#a29bfe',
  museum: '#00d4aa', natural: '#55efc4', modern: '#74b9ff',
  religious: '#fd79a8', bridge: '#fdcb6e', tower: '#e17055',
  stadium: '#6c5ce7', other: '#b2bec3'
}

function EmptyState() {
  return (
    <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}
      style={{ textAlign: 'center', padding: '80px 24px' }}>
      <div style={{ fontSize: 64, marginBottom: 16 }}>🗺️</div>
      <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 700, marginBottom: 8 }}>
        No saved locations yet
      </h2>
      <p style={{ color: 'var(--text-secondary)', fontSize: 15, marginBottom: 28 }}>
        Start identifying landmarks and save the ones you love to your personal collection.
      </p>
      <Link to="/app" className="btn btn-primary" style={{ textDecoration: 'none' }}>
        <MapPin size={16} /> Detect a Landmark
      </Link>
    </motion.div>
  )
}

function LandmarkCard({ item, onDelete }) {
  const [deleting, setDeleting] = useState(false)
  const catColor = CATEGORY_COLORS[item.category] || CATEGORY_COLORS.other

  const handleDelete = async () => {
    setDeleting(true)
    onDelete(item.id)
  }

  return (
    <motion.div layout initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
      className="card" style={{ padding: 0, overflow: 'hidden' }}
      whileHover={{ y: -3, transition: { duration: 0.2 } }}>

      {/* Color bar */}
      <div style={{ height: 3, background: `linear-gradient(90deg, ${catColor}, ${catColor}88)` }} />

      <div style={{ padding: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
          <div>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 16, fontWeight: 700, marginBottom: 4, lineHeight: 1.3 }}>
              {item.landmark_name}
            </h3>
            <div style={{ display: 'flex', alignItems: 'center', gap: 5, color: 'var(--text-muted)', fontSize: 12 }}>
              <MapPin size={11} />
              <span>{item.city}{item.city && item.country ? ', ' : ''}{item.country}</span>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            {item.wiki_url && (
              <a href={item.wiki_url} target="_blank" rel="noopener noreferrer"
                style={{ width: 30, height: 30, borderRadius: 8, background: 'var(--bg-secondary)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
                <ExternalLink size={13} />
              </a>
            )}
            <button onClick={handleDelete}
              style={{ width: 30, height: 30, borderRadius: 8, background: 'rgba(255,106,142,0.08)', border: '1px solid rgba(255,106,142,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'var(--accent2)' }}>
              <Trash2 size={13} />
            </button>
          </div>
        </div>

        {item.description && (
          <p style={{ color: 'var(--text-secondary)', fontSize: 13, lineHeight: 1.6, marginBottom: 14, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
            {item.description}
          </p>
        )}

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 5, background: `${catColor}15`, borderRadius: 99, padding: '3px 10px' }}>
            <span style={{ fontSize: 11, fontWeight: 600, color: catColor, textTransform: 'uppercase' }}>
              {item.category || 'landmark'}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 5, color: 'var(--text-muted)', fontSize: 11 }}>
            <Calendar size={10} />
            <span>{new Date(item.saved_at || item.created_at).toLocaleDateString()}</span>
          </div>
        </div>

        {item.confidence && (
          <div style={{ marginTop: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
              <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>AI Confidence</span>
              <span style={{ fontSize: 11, color: 'var(--accent3)', fontWeight: 600 }}>{Math.round(item.confidence * 100)}%</span>
            </div>
            <div style={{ height: 3, background: 'var(--border)', borderRadius: 99, overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${item.confidence * 100}%`, background: 'var(--gradient)', borderRadius: 99 }} />
            </div>
          </div>
        )}
      </div>
    </motion.div>
  )
}

export default function SavedPage() {
  const { user, isGuest } = useAuthStore()
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')
  const [sortBy, setSortBy] = useState('newest')

  useEffect(() => {
    if (user) fetchSaved()
    else {
      // Load from localStorage for guests
      const local = JSON.parse(localStorage.getItem('saved_landmarks') || '[]')
      setItems(local)
      setLoading(false)
    }
  }, [user])

  const fetchSaved = async () => {
    const { data } = await supabase
      .from('saved_locations')
      .select('*, landmark_results(*)')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })

    if (data) {
      setItems(data.map(d => ({
        id: d.id,
        landmark_name: d.landmark_name,
        notes: d.notes,
        saved_at: d.created_at,
        ...d.landmark_results
      })))
    }
    setLoading(false)
  }

  const handleDelete = async (id) => {
    if (user) {
      await supabase.from('saved_locations').delete().eq('id', id)
    } else {
      const local = JSON.parse(localStorage.getItem('saved_landmarks') || '[]')
      localStorage.setItem('saved_landmarks', JSON.stringify(local.filter(l => l.id !== id)))
    }
    setItems(prev => prev.filter(i => i.id !== id))
    toast.success('Removed from collection')
  }

  const categories = ['all', ...new Set(items.map(i => i.category).filter(Boolean))]

  const filtered = items
    .filter(i => filter === 'all' || i.category === filter)
    .filter(i => !search || i.landmark_name?.toLowerCase().includes(search.toLowerCase()) || i.country?.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => {
      if (sortBy === 'newest') return new Date(b.saved_at || b.created_at) - new Date(a.saved_at || a.created_at)
      if (sortBy === 'oldest') return new Date(a.saved_at || a.created_at) - new Date(b.saved_at || b.created_at)
      if (sortBy === 'name') return a.landmark_name?.localeCompare(b.landmark_name)
      return 0
    })

  const countries = new Set(items.map(i => i.country).filter(Boolean))

  return (
    <>
      <SEO title="Saved Locations" noindex />
      <AppNav />
      <div style={{ minHeight: '100vh', background: 'var(--bg-primary)', paddingTop: 80 }}>
        <div style={{ maxWidth: 1100, margin: '0 auto', padding: '32px 24px' }}>

          {/* Header */}
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: 32 }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
              <div>
                <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 32, fontWeight: 800, marginBottom: 6 }}>
                  Saved Locations
                </h1>
                <p style={{ color: 'var(--text-secondary)', fontSize: 15 }}>
                  Your personal landmark collection • {items.length} {items.length === 1 ? 'place' : 'places'} across {countries.size} {countries.size === 1 ? 'country' : 'countries'}
                </p>
              </div>

              {/* Stats row */}
              <div style={{ display: 'flex', gap: 12 }}>
                {[
                  { label: 'Landmarks', value: items.length, icon: Heart },
                  { label: 'Countries', value: countries.size, icon: Globe },
                ].map(({ label, value, icon: Icon }) => (
                  <div key={label} className="card" style={{ padding: '10px 16px', textAlign: 'center', minWidth: 80 }}>
                    <p style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 800 }}>{value}</p>
                    <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>{label}</p>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>

          {loading ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
              {[...Array(6)].map((_, i) => (
                <div key={i} className="skeleton" style={{ height: 200, borderRadius: 16 }} />
              ))}
            </div>
          ) : items.length === 0 ? (
            <EmptyState />
          ) : (
            <>
              {/* Search + filters */}
              <div style={{ display: 'flex', gap: 12, marginBottom: 24, flexWrap: 'wrap' }}>
                <div style={{ flex: 1, minWidth: 200, position: 'relative' }}>
                  <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  <input
                    type="text" value={search} onChange={e => setSearch(e.target.value)}
                    placeholder="Search by name or country..."
                    style={{ width: '100%', padding: '9px 12px 9px 36px', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 10, color: 'var(--text-primary)', fontFamily: 'var(--font-body)', fontSize: 14, outline: 'none' }}
                  />
                </div>

                <div style={{ display: 'flex', gap: 8 }}>
                  <select value={filter} onChange={e => setFilter(e.target.value)}
                    style={{ padding: '9px 12px', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 10, color: 'var(--text-secondary)', fontFamily: 'var(--font-body)', fontSize: 13, cursor: 'pointer', outline: 'none' }}>
                    {categories.map(c => <option key={c} value={c}>{c === 'all' ? 'All Categories' : c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
                  </select>

                  <select value={sortBy} onChange={e => setSortBy(e.target.value)}
                    style={{ padding: '9px 12px', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 10, color: 'var(--text-secondary)', fontFamily: 'var(--font-body)', fontSize: 13, cursor: 'pointer', outline: 'none' }}>
                    <option value="newest">Newest First</option>
                    <option value="oldest">Oldest First</option>
                    <option value="name">A–Z</option>
                  </select>
                </div>
              </div>

              {/* Results count */}
              {search && (
                <p style={{ color: 'var(--text-muted)', fontSize: 13, marginBottom: 16 }}>
                  {filtered.length} result{filtered.length !== 1 ? 's' : ''} for "{search}"
                </p>
              )}

              {/* Grid */}
              <motion.div layout style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
                <AnimatePresence>
                  {filtered.map(item => (
                    <LandmarkCard key={item.id} item={item} onDelete={handleDelete} />
                  ))}
                </AnimatePresence>
              </motion.div>

              {filtered.length === 0 && search && (
                <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-muted)' }}>
                  <p style={{ fontSize: 32, marginBottom: 12 }}>🔍</p>
                  <p>No landmarks matching "{search}"</p>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </>
  )
}
