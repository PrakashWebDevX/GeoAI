import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Zap, MapPin, BookOpen, Star, ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'

const DEMO_LANDMARKS = [
  {
    image: '🗼',
    name: 'Eiffel Tower',
    city: 'Paris', country: 'France',
    confidence: 0.99,
    year: 1889,
    category: 'monument',
    description: 'The iron lattice tower on the Champ de Mars has become the global cultural icon of France and one of the most recognisable structures in the world.',
    fun_fact: 'The tower grows about 15cm taller in summer due to thermal expansion of the iron.',
    best_time_to_visit: 'April–June for mild weather and shorter queues',
    wiki_url: 'https://en.wikipedia.org/wiki/Eiffel_Tower',
  },
  {
    image: '🏛️',
    name: 'Colosseum',
    city: 'Rome', country: 'Italy',
    confidence: 0.97,
    year: 80,
    category: 'monument',
    description: 'The Flavian Amphitheatre is an elliptical amphitheatre in the centre of Rome, the largest ancient amphitheatre ever built, and still the largest standing amphitheatre in the world.',
    fun_fact: 'It could hold between 50,000 and 80,000 spectators and hosted gladiatorial contests.',
    best_time_to_visit: 'Early morning in spring or autumn to avoid crowds',
    wiki_url: 'https://en.wikipedia.org/wiki/Colosseum',
  },
  {
    image: '🕌',
    name: 'Taj Mahal',
    city: 'Agra', country: 'India',
    confidence: 0.98,
    year: 1653,
    category: 'monument',
    description: 'An ivory-white marble mausoleum on the right bank of the river Yamuna, commissioned in 1631 by the Mughal emperor Shah Jahan to house the tomb of his favourite wife.',
    fun_fact: 'Over 20,000 artisans worked for 22 years to complete this UNESCO World Heritage Site.',
    best_time_to_visit: 'November to February for cooler weather and clear skies',
    wiki_url: 'https://en.wikipedia.org/wiki/Taj_Mahal',
  },
]

export default function DemoSection() {
  const [active, setActive] = useState(0)
  const [analyzing, setAnalyzing] = useState(false)
  const [showResult, setShowResult] = useState(true)

  const landmark = DEMO_LANDMARKS[active]
  const confidence_pct = Math.round(landmark.confidence * 100)

  const switchLandmark = (idx) => {
    if (idx === active) return
    setShowResult(false)
    setAnalyzing(true)
    setTimeout(() => {
      setActive(idx)
      setAnalyzing(false)
    }, 800)
    setTimeout(() => setShowResult(true), 900)
  }

  return (
    <section id="demo" style={{ padding: '80px 24px', background: 'var(--bg-secondary)' }}>
      <div style={{ maxWidth: 900, margin: '0 auto' }}>
        <motion.div
          initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          style={{ textAlign: 'center', marginBottom: 48 }}>
          <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--accent)', letterSpacing: '2px', textTransform: 'uppercase' }}>Live Demo</span>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(28px, 4vw, 48px)', fontWeight: 800, marginTop: 10, letterSpacing: '-1px' }}>
            See it in action
          </h2>
          <p style={{ color: 'var(--text-secondary)', marginTop: 10, fontSize: 15 }}>
            Click any landmark below to see a live detection result
          </p>
        </motion.div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, alignItems: 'start' }}>

          {/* Left — image selector */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {DEMO_LANDMARKS.map((lm, i) => (
              <motion.div key={lm.name}
                className="card"
                onClick={() => switchLandmark(i)}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                style={{
                  padding: 16, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 14,
                  borderColor: active === i ? 'var(--accent)' : 'var(--border)',
                  background: active === i ? 'rgba(124,106,255,0.06)' : 'var(--bg-card)',
                  boxShadow: active === i ? '0 0 0 1px var(--accent), 0 0 20px rgba(124,106,255,0.1)' : 'none',
                  transition: 'all 0.2s'
                }}>
                <div style={{ fontSize: 36, flexShrink: 0 }}>{lm.image}</div>
                <div style={{ flex: 1 }}>
                  <p style={{ fontWeight: 600, fontSize: 15, marginBottom: 3, color: active === i ? 'var(--text-primary)' : 'var(--text-secondary)' }}>{lm.name}</p>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: 'var(--text-muted)', fontSize: 12 }}>
                    <MapPin size={10} />
                    <span>{lm.city}, {lm.country}</span>
                  </div>
                </div>
                {active === i && (
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--accent)', flexShrink: 0 }} />
                )}
              </motion.div>
            ))}

            <Link to="/app"
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '12px', borderRadius: 12, background: 'var(--gradient)', color: 'white', textDecoration: 'none', fontWeight: 600, fontSize: 14, marginTop: 4 }}>
              <Zap size={15} fill="currentColor" /> Try with your own photo <ArrowRight size={14} />
            </Link>
          </div>

          {/* Right — result panel */}
          <div style={{ position: 'relative' }}>
            {/* Fake "image" */}
            <div style={{
              height: 200, borderRadius: 16, background: 'var(--bg-tertiary)', border: '1px solid var(--border)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80, marginBottom: 14,
              position: 'relative', overflow: 'hidden'
            }}>
              <AnimatePresence mode="wait">
                <motion.div key={active} initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 1.1, opacity: 0 }}>
                  {landmark.image}
                </motion.div>
              </AnimatePresence>

              {/* Scanning overlay */}
              <AnimatePresence>
                {analyzing && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                    style={{ position: 'absolute', inset: 0, background: 'rgba(124,106,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 10 }}>
                    <div style={{ width: 36, height: 36, borderRadius: '50%', border: '3px solid var(--border)', borderTopColor: 'var(--accent)', animation: 'spin 0.8s linear infinite' }} />
                    <p style={{ fontSize: 13, color: 'var(--accent)', fontWeight: 500 }}>Analyzing...</p>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Corner brackets */}
              {[['top:8px','left:8px','borderTop','borderLeft'],['top:8px','right:8px','borderTop','borderRight'],['bottom:8px','left:8px','borderBottom','borderLeft'],['bottom:8px','right:8px','borderBottom','borderRight']].map((pos, i) => (
                <div key={i} style={{ position: 'absolute', [pos[0].split(':')[0]]: pos[0].split(':')[1], [pos[1].split(':')[0]]: pos[1].split(':')[1], width: 20, height: 20, [pos[2]]: '2px solid var(--accent)', [pos[3]]: '2px solid var(--accent)' }} />
              ))}
            </div>

            {/* Result */}
            <AnimatePresence mode="wait">
              {showResult && !analyzing && (
                <motion.div key={landmark.name} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}
                  className="card" style={{ padding: 20 }}>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                    <div>
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 5, background: 'rgba(0,212,170,0.1)', border: '1px solid rgba(0,212,170,0.25)', borderRadius: 99, padding: '3px 10px', marginBottom: 8 }}>
                        <div style={{ width: 5, height: 5, borderRadius: '50%', background: 'var(--accent3)' }} />
                        <span style={{ fontSize: 11, color: 'var(--accent3)', fontWeight: 600 }}>{confidence_pct}% confident</span>
                      </div>
                      <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 700, marginBottom: 4 }}>{landmark.name}</h3>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 5, color: 'var(--text-muted)', fontSize: 13 }}>
                        <MapPin size={12} color="var(--accent)" />
                        <span>{landmark.city}, {landmark.country} · {landmark.year < 0 ? `${Math.abs(landmark.year)} BC` : landmark.year}</span>
                      </div>
                    </div>
                    <span style={{ fontSize: 10, background: 'rgba(124,106,255,0.1)', color: 'var(--accent)', padding: '3px 8px', borderRadius: 99, fontWeight: 700, textTransform: 'uppercase', flexShrink: 0 }}>
                      {landmark.category}
                    </span>
                  </div>

                  <p style={{ color: 'var(--text-secondary)', fontSize: 13, lineHeight: 1.7, marginBottom: 12 }}>
                    {landmark.description}
                  </p>

                  <div style={{ background: 'rgba(124,106,255,0.06)', border: '1px solid rgba(124,106,255,0.15)', borderRadius: 10, padding: '10px 14px', marginBottom: 12 }}>
                    <p style={{ fontSize: 11, color: 'var(--accent)', fontWeight: 600, marginBottom: 3 }}>✨ FUN FACT</p>
                    <p style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.6 }}>{landmark.fun_fact}</p>
                  </div>

                  <div style={{ display: 'flex', gap: 8 }}>
                    <a href={landmark.wiki_url} target="_blank" rel="noopener noreferrer"
                      className="btn btn-ghost" style={{ flex: 1, justifyContent: 'center', fontSize: 12, padding: '8px', textDecoration: 'none', color: 'var(--text-primary)' }}>
                      <BookOpen size={13} /> Wikipedia
                    </a>
                    <Link to="/app" className="btn btn-primary" style={{ flex: 1, justifyContent: 'center', fontSize: 12, padding: '8px', textDecoration: 'none' }}>
                      <Zap size={13} /> Try Free
                    </Link>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  )
}
