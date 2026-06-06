import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MapPin, Compass, Search, ArrowRight, Star, Globe } from 'lucide-react'
import { SEO } from '../components/ui/SEO'
import AppNav from '../components/layout/AppNav'
import { Link } from 'react-router-dom'

const LANDMARKS = [
  { name: 'Eiffel Tower', city: 'Paris', country: 'France', category: 'monument', emoji: '🗼', year: 1889, rating: 4.9, fact: 'Receives 7 million visitors yearly' },
  { name: 'Colosseum', city: 'Rome', country: 'Italy', category: 'monument', emoji: '🏛️', year: 70, rating: 4.8, fact: 'Could hold 80,000 spectators' },
  { name: 'Taj Mahal', city: 'Agra', country: 'India', category: 'monument', emoji: '🕌', year: 1653, rating: 4.9, fact: 'Built by 20,000 artisans over 22 years' },
  { name: 'Great Wall of China', city: 'Beijing', country: 'China', category: 'monument', emoji: '🏯', year: 221, rating: 4.7, fact: 'Stretches over 13,170 miles' },
  { name: 'Machu Picchu', city: 'Cusco Region', country: 'Peru', category: 'monument', emoji: '🏔️', year: 1450, rating: 4.9, fact: 'Lost for 400 years, rediscovered in 1911' },
  { name: 'Sagrada Família', city: 'Barcelona', country: 'Spain', category: 'religious', emoji: '⛪', year: 1882, rating: 4.8, fact: 'Still under construction after 140+ years' },
  { name: 'Sydney Opera House', city: 'Sydney', country: 'Australia', category: 'modern', emoji: '🎭', year: 1973, rating: 4.8, fact: 'Roof made of over 1 million tiles' },
  { name: 'Angkor Wat', city: 'Siem Reap', country: 'Cambodia', category: 'temple', emoji: '🛕', year: 1150, rating: 4.9, fact: 'Largest religious monument in the world' },
  { name: 'Petra', city: 'Ma\'an', country: 'Jordan', category: 'monument', emoji: '🪨', year: -312, rating: 4.8, fact: 'The Rose City carved into pink sandstone' },
  { name: 'Acropolis of Athens', city: 'Athens', country: 'Greece', category: 'monument', emoji: '🏛️', year: -447, rating: 4.8, fact: 'Home to the Parthenon temple' },
  { name: 'Christ the Redeemer', city: 'Rio de Janeiro', country: 'Brazil', category: 'monument', emoji: '✝️', year: 1931, rating: 4.7, fact: '30 metres tall, 28 metres arm span' },
  { name: 'Burj Khalifa', city: 'Dubai', country: 'UAE', category: 'modern', emoji: '🏙️', year: 2010, rating: 4.7, fact: 'Tallest building at 828m' },
  { name: 'Big Ben', city: 'London', country: 'UK', category: 'monument', emoji: '🕰️', year: 1859, rating: 4.6, fact: 'The bell weighs 13.7 tonnes' },
  { name: 'Hagia Sophia', city: 'Istanbul', country: 'Turkey', category: 'religious', emoji: '🕌', year: 537, rating: 4.9, fact: 'Served as church, mosque, and museum' },
  { name: 'Stonehenge', city: 'Wiltshire', country: 'UK', category: 'monument', emoji: '🪨', year: -3000, rating: 4.5, fact: 'Builders transported stones 200 miles' },
  { name: 'Mont Saint-Michel', city: 'Normandy', country: 'France', category: 'religious', emoji: '⛪', year: 708, rating: 4.8, fact: 'Becomes an island during high tide' },
  { name: 'Chichen Itza', city: 'Yucatán', country: 'Mexico', category: 'monument', emoji: '🏯', year: 600, rating: 4.7, fact: 'The pyramid has 365 steps — one per day' },
  { name: 'Tower Bridge', city: 'London', country: 'UK', category: 'bridge', emoji: '🌉', year: 1894, rating: 4.7, fact: 'Opens up to 1000 times per year' },
]

const CATEGORIES = ['all', 'monument', 'religious', 'modern', 'temple', 'bridge']
const REGIONS = ['all', 'Europe', 'Asia', 'Americas', 'Africa', 'Middle East', 'Oceania']

const REGION_MAP = {
  'France': 'Europe', 'Italy': 'Europe', 'Spain': 'Europe', 'Greece': 'Europe',
  'UK': 'Europe', 'Turkey': 'Europe',
  'India': 'Asia', 'China': 'Asia', 'Cambodia': 'Asia', 'Japan': 'Asia',
  'Peru': 'Americas', 'Brazil': 'Americas', 'Mexico': 'Americas',
  'Jordan': 'Middle East', 'UAE': 'Middle East',
  'Australia': 'Oceania',
}

export default function ExplorePage() {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('all')
  const [region, setRegion] = useState('all')
  const [selected, setSelected] = useState(null)

  const filtered = LANDMARKS.filter(l => {
    const matchSearch = !search || l.name.toLowerCase().includes(search.toLowerCase()) || l.country.toLowerCase().includes(search.toLowerCase())
    const matchCat = category === 'all' || l.category === category
    const matchRegion = region === 'all' || REGION_MAP[l.country] === region
    return matchSearch && matchCat && matchRegion
  })

  return (
    <>
      <SEO title="Explore Landmarks" url="/explore" description="Browse and discover famous landmarks, monuments, and wonders of the world." />
      <AppNav />
      <div style={{ minHeight: '100vh', background: 'var(--bg-primary)', paddingTop: 80 }}>
        <div style={{ maxWidth: 1100, margin: '0 auto', padding: '32px 24px' }}>

          {/* Header */}
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: 36 }}>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 36, fontWeight: 800, marginBottom: 6 }}>
              Explore the World
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: 15 }}>
              Browse famous landmarks and discover what to detect next
            </p>
          </motion.div>

          {/* Search + filters */}
          <div style={{ display: 'flex', gap: 10, marginBottom: 28, flexWrap: 'wrap' }}>
            <div style={{ flex: 1, minWidth: 200, position: 'relative' }}>
              <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input type="text" value={search} onChange={e => setSearch(e.target.value)}
                placeholder="Search landmarks or countries..."
                style={{ width: '100%', padding: '10px 12px 10px 36px', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 10, color: 'var(--text-primary)', fontFamily: 'var(--font-body)', fontSize: 14, outline: 'none' }} />
            </div>

            {/* Category pills */}
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {CATEGORIES.map(c => (
                <button key={c} onClick={() => setCategory(c)}
                  style={{ padding: '8px 14px', borderRadius: 99, fontSize: 13, fontWeight: 500, cursor: 'pointer', fontFamily: 'var(--font-body)', border: '1px solid', transition: 'all 0.15s',
                    background: category === c ? 'var(--accent)' : 'var(--bg-card)',
                    borderColor: category === c ? 'var(--accent)' : 'var(--border)',
                    color: category === c ? 'white' : 'var(--text-secondary)'
                  }}>
                  {c === 'all' ? 'All' : c.charAt(0).toUpperCase() + c.slice(1)}
                </button>
              ))}
            </div>

            <select value={region} onChange={e => setRegion(e.target.value)}
              style={{ padding: '9px 12px', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 10, color: 'var(--text-secondary)', fontFamily: 'var(--font-body)', fontSize: 13, cursor: 'pointer', outline: 'none' }}>
              {REGIONS.map(r => <option key={r} value={r}>{r === 'all' ? 'All Regions' : r}</option>)}
            </select>
          </div>

          {/* Grid */}
          <motion.div layout style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 14 }}>
            <AnimatePresence>
              {filtered.map((landmark, i) => (
                <motion.div key={landmark.name}
                  layout initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                  transition={{ delay: i * 0.03 }}
                  className="card"
                  style={{ padding: 20, cursor: 'pointer', position: 'relative' }}
                  onClick={() => setSelected(selected?.name === landmark.name ? null : landmark)}
                  whileHover={{ y: -3, transition: { duration: 0.15 } }}>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                    <div style={{ fontSize: 36 }}>{landmark.emoji}</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                      <Star size={11} fill="var(--accent)" color="var(--accent)" />
                      <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{landmark.rating}</span>
                    </div>
                  </div>

                  <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 15, fontWeight: 700, marginBottom: 4, lineHeight: 1.3 }}>
                    {landmark.name}
                  </h3>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: 'var(--text-muted)', fontSize: 12, marginBottom: 10 }}>
                    <MapPin size={10} />
                    <span>{landmark.city}, {landmark.country}</span>
                  </div>

                  <AnimatePresence>
                    {selected?.name === landmark.name && (
                      <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
                        <p style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: 12, paddingTop: 8, borderTop: '1px solid var(--border)' }}>
                          ✨ {landmark.fact}
                        </p>
                        <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>Built: {landmark.year < 0 ? `${Math.abs(landmark.year)} BC` : landmark.year}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 }}>
                    <span style={{ fontSize: 10, fontWeight: 600, textTransform: 'uppercase', color: 'var(--accent)', background: 'rgba(124,106,255,0.08)', padding: '3px 8px', borderRadius: 99 }}>
                      {landmark.category}
                    </span>
                    <Link to="/app" onClick={e => e.stopPropagation()}
                      style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 11, color: 'var(--text-muted)', textDecoration: 'none' }}
                      onMouseEnter={e => e.currentTarget.style.color = 'var(--accent)'}
                      onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}>
                      Detect <ArrowRight size={10} />
                    </Link>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>

          {filtered.length === 0 && (
            <div style={{ textAlign: 'center', padding: '60px 0' }}>
              <div style={{ fontSize: 40, marginBottom: 12 }}>🔍</div>
              <p style={{ color: 'var(--text-muted)' }}>No landmarks found. Try a different search.</p>
            </div>
          )}
        </div>
      </div>
    </>
  )
}
