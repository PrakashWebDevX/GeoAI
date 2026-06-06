import { useRef, useState } from 'react'
import {motion, useInView, AnimatePresence} from 'framer-motion'
import { Link, useNavigate } from 'react-router-dom'
import {
  MapPin, Zap, Globe, Shield, Star, ChevronDown, ArrowRight,
  Compass, Camera, BookOpen, Users, TrendingUp, Check, Menu, X
} from 'lucide-react'
import { SEO } from '../components/ui/SEO'
import { Analytics } from '../lib/analytics'
import DemoSection from '../components/ui/DemoSection'

const fadeUp = {
  initial: { opacity: 0, y: 32 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] }
}

const stagger = {
  initial: {},
  whileInView: { transition: { staggerChildren: 0.1 } },
  viewport: { once: true }
}

function Navbar() {
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <nav style={{
      position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100,
      padding: '16px 24px',
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)',
      borderBottom: '1px solid var(--border)',
      background: 'rgba(6,6,10,0.8)'
    }}>
      <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
        <div style={{ width: 36, height: 36, borderRadius: 10, background: 'var(--gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Compass size={20} color="white" />
        </div>
        <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 18, color: 'var(--text-primary)' }}>LandmarkAI</span>
      </Link>

      <div className="hide-mobile" style={{ display: 'flex', gap: 32, alignItems: 'center' }}>
        {['Features', 'How It Works', 'Pricing', 'FAQ'].map(item => (
          <a key={item} href={`#${item.toLowerCase().replace(' ', '-')}`}
            style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontSize: 14, transition: 'color 0.2s' }}
            onMouseEnter={e => e.target.style.color = 'var(--text-primary)'}
            onMouseLeave={e => e.target.style.color = 'var(--text-secondary)'}
          >{item}</a>
        ))}
      </div>

      <div style={{ display: 'flex', gap: 10 }}>
        <Link to="/login" className="btn btn-ghost" style={{ fontSize: 14, padding: '8px 18px' }}>Sign In</Link>
        <Link to="/app" className="btn btn-primary" style={{ fontSize: 14, padding: '8px 18px' }} onClick={() => Analytics.planView()}>
          Try Free <ArrowRight size={14} />
        </Link>
      </div>
    </nav>
  )
}

function Hero() {
  return (
    <section style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '120px 24px 80px', position: 'relative', overflow: 'hidden' }}>
      {/* Background orbs */}
      <div className="orb" style={{ width: 600, height: 600, background: 'var(--accent)', opacity: 0.07, top: '10%', left: '20%' }} />
      <div className="orb" style={{ width: 400, height: 400, background: 'var(--accent2)', opacity: 0.06, bottom: '20%', right: '15%' }} />
      <div className="orb" style={{ width: 300, height: 300, background: 'var(--accent3)', opacity: 0.05, top: '40%', left: '5%' }} />

      {/* Badge */}
      <motion.div {...fadeUp} style={{ marginBottom: 24 }}>
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: 8,
          background: 'rgba(124,106,255,0.1)', border: '1px solid rgba(124,106,255,0.3)',
          borderRadius: 99, padding: '6px 16px'
        }}>
          <Zap size={12} color="var(--accent)" fill="var(--accent)" />
          <span style={{ fontSize: 12, color: 'var(--accent)', fontWeight: 600 }}>Powered by Claude AI · 99.2% Accuracy</span>
        </div>
      </motion.div>

      <motion.h1 {...fadeUp} transition={{ delay: 0.1 }}
        style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(44px, 8vw, 88px)', fontWeight: 800, lineHeight: 1.05, letterSpacing: '-2px', maxWidth: 800, marginBottom: 24 }}>
        Identify Any
        <span className="gradient-text"> Landmark </span>
        Instantly
      </motion.h1>

      <motion.p {...fadeUp} transition={{ delay: 0.2 }}
        style={{ color: 'var(--text-secondary)', fontSize: 'clamp(16px, 2vw, 20px)', maxWidth: 560, lineHeight: 1.7, marginBottom: 40 }}>
        Point your camera at any monument, building, or natural wonder and get instant AI-powered identification with rich historical context.
      </motion.p>

      <motion.div {...fadeUp} transition={{ delay: 0.3 }} style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center', marginBottom: 60 }}>
        <Link to="/app" className="btn btn-primary" style={{ padding: '14px 28px', fontSize: 16, borderRadius: 14 }}>
          <Camera size={18} /> Start Detecting Free
        </Link>
        <Link to="/signup" className="btn btn-ghost" style={{ padding: '14px 28px', fontSize: 16, borderRadius: 14 }}>
          Create Account <ArrowRight size={18} />
        </Link>
      </motion.div>

      {/* Social proof */}
      <motion.div {...fadeUp} transition={{ delay: 0.4 }}
        style={{ display: 'flex', alignItems: 'center', gap: 20, color: 'var(--text-muted)', fontSize: 13 }}>
        <div style={{ display: 'flex' }}>
          {['🧑', '👩', '🧔', '👱', '🧕'].map((emoji, i) => (
            <div key={i} style={{
              width: 32, height: 32, borderRadius: '50%', background: 'var(--bg-tertiary)',
              border: '2px solid var(--bg-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center',
              marginLeft: i > 0 ? -8 : 0, fontSize: 16
            }}>{emoji}</div>
          ))}
        </div>
        <span><strong style={{ color: 'var(--text-secondary)' }}>50,000+</strong> landmarks identified</span>
        <div style={{ display: 'flex', gap: 2 }}>
          {[...Array(5)].map((_, i) => <Star key={i} size={14} fill="var(--accent)" color="var(--accent)" />)}
        </div>
        <span><strong style={{ color: 'var(--text-secondary)' }}>4.9/5</strong> rating</span>
      </motion.div>

      {/* Scroll indicator */}
      <motion.div
        animate={{ y: [0, 8, 0] }} transition={{ repeat: Infinity, duration: 2 }}
        style={{ position: 'absolute', bottom: 32, color: 'var(--text-muted)' }}>
        <ChevronDown size={20} />
      </motion.div>
    </section>
  )
}

function Features() {
  const features = [
    { icon: Zap, color: 'var(--accent)', title: 'Instant Recognition', desc: 'AI-powered identification in under 3 seconds. Supports 10,000+ landmarks worldwide.', badge: '<3s' },
    { icon: Globe, color: 'var(--accent3)', title: 'Global Coverage', desc: 'From the Eiffel Tower to hidden temples in Cambodia — we recognize them all.', badge: '195 Countries' },
    { icon: BookOpen, color: 'var(--accent2)', title: 'Rich Context', desc: 'Get history, fun facts, best visit times, GPS coordinates, and Wikipedia links.', badge: 'Deep Insights' },
    { icon: Camera, color: '#ff9f43', title: 'Any Image Source', desc: 'Upload photos, take pictures, or paste URLs. Supports JPG, PNG, HEIC, and WebP.', badge: 'All Formats' },
    { icon: Shield, color: '#00d4aa', title: 'Private & Secure', desc: 'Your images are never stored without permission. Full GDPR compliance.', badge: 'GDPR Ready' },
    { icon: TrendingUp, color: '#a29bfe', title: 'Track Your Journey', desc: 'Build your personal landmark collection and revisit your travel memories.', badge: 'Travel Log' },
  ]

  return (
    <section id="features" style={{ padding: '100px 24px', maxWidth: 1100, margin: '0 auto' }}>
      <motion.div {...fadeUp} style={{ textAlign: 'center', marginBottom: 64 }}>
        <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--accent)', letterSpacing: '2px', textTransform: 'uppercase' }}>Features</span>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(32px, 4vw, 52px)', fontWeight: 800, marginTop: 12, letterSpacing: '-1px' }}>
          Everything you need to<br /><span className="gradient-text">explore the world</span>
        </h2>
      </motion.div>

      <motion.div {...stagger} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 20 }}>
        {features.map(({ icon: Icon, color, title, desc, badge }) => (
          <motion.div key={title} variants={{ initial: { opacity: 0, y: 24 }, whileInView: { opacity: 1, y: 0 } }}
            className="card" style={{ padding: 28, position: 'relative' }}
            whileHover={{ y: -4, transition: { duration: 0.2 } }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
              <div style={{ width: 48, height: 48, borderRadius: 14, background: `${color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Icon size={22} color={color} />
              </div>
              <span style={{ fontSize: 11, color, background: `${color}15`, padding: '4px 10px', borderRadius: 99, fontWeight: 600 }}>{badge}</span>
            </div>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 700, marginBottom: 8 }}>{title}</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: 14, lineHeight: 1.7 }}>{desc}</p>
          </motion.div>
        ))}
      </motion.div>
    </section>
  )
}

function HowItWorks() {
  const steps = [
    { num: '01', title: 'Upload or capture', desc: 'Take a photo or upload any image containing a landmark, building, or natural wonder.' },
    { num: '02', title: 'AI analysis', desc: 'Our Claude-powered AI analyzes visual features, architectural patterns, and contextual clues.' },
    { num: '03', title: 'Instant results', desc: 'Get the landmark name, location, history, fun facts, and a Wikipedia link in seconds.' },
    { num: '04', title: 'Save & explore', desc: 'Save to your collection, share with friends, or open in Google Maps for navigation.' },
  ]

  return (
    <section id="how-it-works" style={{ padding: '100px 24px', background: 'var(--bg-secondary)' }}>
      <div style={{ maxWidth: 900, margin: '0 auto' }}>
        <motion.div {...fadeUp} style={{ textAlign: 'center', marginBottom: 64 }}>
          <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--accent)', letterSpacing: '2px', textTransform: 'uppercase' }}>How It Works</span>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(32px, 4vw, 52px)', fontWeight: 800, marginTop: 12, letterSpacing: '-1px' }}>
            Three steps to discovery
          </h2>
        </motion.div>

        <div style={{ position: 'relative' }}>
          <div style={{ position: 'absolute', left: '50%', top: 0, bottom: 0, width: 1, background: 'var(--border)', transform: 'translateX(-50%)' }} className="hide-mobile" />
          {steps.map(({ num, title, desc }, i) => (
            <motion.div key={num} {...fadeUp} transition={{ delay: i * 0.1 }}
              style={{ display: 'flex', gap: 32, marginBottom: 48, alignItems: 'center', flexDirection: i % 2 === 0 ? 'row' : 'row-reverse' }}>
              <div style={{ flex: 1, textAlign: i % 2 === 0 ? 'right' : 'left' }} className="hide-mobile">
                {i % 2 === 0 ? (
                  <div className="card" style={{ padding: 24, display: 'inline-block', maxWidth: 320 }}>
                    <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 700, marginBottom: 8 }}>{title}</h3>
                    <p style={{ color: 'var(--text-secondary)', fontSize: 14, lineHeight: 1.7 }}>{desc}</p>
                  </div>
                ) : null}
              </div>
              <div style={{ width: 56, height: 56, borderRadius: '50%', background: 'var(--gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 14, color: 'white', flexShrink: 0, zIndex: 1, boxShadow: '0 0 0 4px var(--bg-secondary)' }}>
                {num}
              </div>
              <div style={{ flex: 1 }} className="hide-mobile">
                {i % 2 !== 0 ? (
                  <div className="card" style={{ padding: 24, display: 'inline-block', maxWidth: 320 }}>
                    <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 700, marginBottom: 8 }}>{title}</h3>
                    <p style={{ color: 'var(--text-secondary)', fontSize: 14, lineHeight: 1.7 }}>{desc}</p>
                  </div>
                ) : null}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

function Testimonials() {
  const reviews = [
    { name: 'Priya Sharma', role: 'Travel Blogger', avatar: '👩🏽', text: 'LandmarkAI is my go-to travel companion. I identified 23 landmarks on my European trip before even getting back to the hotel!' },
    { name: 'Marcus Chen', role: 'Architecture Student', avatar: '👨🏻', text: 'The accuracy is insane. It recognized a relatively obscure Mughal-era mosque I photographed in Delhi that even my professor had trouble placing.' },
    { name: 'Sarah Okafor', role: 'Tour Guide', avatar: '👩🏿', text: 'I use LandmarkAI to prep for new tours. The historical context it provides is incredibly rich and my clients love the extra details.' },
    { name: 'Diego Reyes', role: 'Photographer', avatar: '🧔🏽', text: 'Identified the exact location of a vintage postcard I found at a flea market. It traced it to a small village chapel in the Pyrenees. Magical!' },
    { name: 'Akiko Tanaka', role: 'History Teacher', avatar: '👩🏻', text: "I've integrated LandmarkAI into my classroom. Students upload historical photos and learn about world landmarks in an engaging way." },
    { name: 'James Oduya', role: 'Backpacker', avatar: '🧑🏿', text: 'Saved me so many times when I couldn\'t read local signage. Just snap a photo of any building and instantly know what you\'re looking at.' },
  ]

  return (
    <section style={{ padding: '100px 24px', maxWidth: 1100, margin: '0 auto' }}>
      <motion.div {...fadeUp} style={{ textAlign: 'center', marginBottom: 64 }}>
        <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--accent)', letterSpacing: '2px', textTransform: 'uppercase' }}>Testimonials</span>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(32px, 4vw, 52px)', fontWeight: 800, marginTop: 12, letterSpacing: '-1px' }}>
          Loved by explorers worldwide
        </h2>
      </motion.div>

      <motion.div {...stagger} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
        {reviews.map(({ name, role, avatar, text }) => (
          <motion.div key={name} variants={{ initial: { opacity: 0, y: 24 }, whileInView: { opacity: 1, y: 0 } }}
            className="card" style={{ padding: 24 }}>
            <div style={{ display: 'flex', gap: 2, marginBottom: 14 }}>
              {[...Array(5)].map((_, i) => <Star key={i} size={13} fill="var(--accent)" color="var(--accent)" />)}
            </div>
            <p style={{ color: 'var(--text-secondary)', fontSize: 14, lineHeight: 1.7, marginBottom: 20, fontStyle: 'italic' }}>"{text}"</p>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ width: 38, height: 38, borderRadius: '50%', background: 'var(--bg-tertiary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>{avatar}</div>
              <div>
                <p style={{ fontSize: 14, fontWeight: 600 }}>{name}</p>
                <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>{role}</p>
              </div>
            </div>
          </motion.div>
        ))}
      </motion.div>
    </section>
  )
}

function Pricing() {
  const plans = [
    {
      name: 'Free', price: 0, period: 'forever',
      features: ['10 detections/month', 'Basic landmark info', 'History (last 10)', 'Community support'],
      cta: 'Start Free', highlight: false
    },
    {
      name: 'Pro', price: 9, period: 'month',
      features: ['500 detections/month', 'Rich details & fun facts', 'Unlimited history', 'Save & organize locations', 'GPS coordinates', 'Priority support', 'API access'],
      cta: 'Start Pro Trial', highlight: true
    },
    {
      name: 'Enterprise', price: 49, period: 'month',
      features: ['Unlimited detections', 'Custom AI training', 'Team management', 'Analytics dashboard', 'White-label option', 'Dedicated support', 'SLA guarantee'],
      cta: 'Contact Sales', highlight: false
    },
  ]

  return (
    <section id="pricing" style={{ padding: '100px 24px', background: 'var(--bg-secondary)' }}>
      <div style={{ maxWidth: 900, margin: '0 auto' }}>
        <motion.div {...fadeUp} style={{ textAlign: 'center', marginBottom: 64 }}>
          <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--accent)', letterSpacing: '2px', textTransform: 'uppercase' }}>Pricing</span>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(32px, 4vw, 52px)', fontWeight: 800, marginTop: 12, letterSpacing: '-1px' }}>
            Simple, transparent pricing
          </h2>
          <p style={{ color: 'var(--text-secondary)', marginTop: 12 }}>No credit card required. Start free forever.</p>
        </motion.div>

        <motion.div {...stagger} style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20 }}>
          {plans.map(({ name, price, period, features, cta, highlight }) => (
            <motion.div key={name} variants={{ initial: { opacity: 0, y: 24 }, whileInView: { opacity: 1, y: 0 } }}
              style={{
                padding: 28, borderRadius: 20, position: 'relative',
                background: highlight ? 'var(--gradient)' : 'var(--bg-card)',
                border: highlight ? 'none' : '1px solid var(--border)',
                transform: highlight ? 'scale(1.03)' : 'scale(1)',
                boxShadow: highlight ? '0 24px 60px rgba(124,106,255,0.3)' : 'none'
              }}>
              {highlight && (
                <div style={{ position: 'absolute', top: -12, left: '50%', transform: 'translateX(-50%)', background: 'white', color: 'var(--accent)', fontSize: 11, fontWeight: 700, padding: '4px 14px', borderRadius: 99, whiteSpace: 'nowrap' }}>
                  MOST POPULAR
                </div>
              )}
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 700, marginBottom: 12, color: highlight ? 'white' : 'var(--text-primary)' }}>{name}</h3>
              <div style={{ marginBottom: 24 }}>
                <span style={{ fontFamily: 'var(--font-display)', fontSize: 40, fontWeight: 800, color: highlight ? 'white' : 'var(--text-primary)' }}>${price}</span>
                <span style={{ color: highlight ? 'rgba(255,255,255,0.7)' : 'var(--text-muted)', fontSize: 14 }}>/{period}</span>
              </div>
              <div style={{ marginBottom: 24 }}>
                {features.map(f => (
                  <div key={f} style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 10 }}>
                    <Check size={14} color={highlight ? 'white' : 'var(--accent3)'} />
                    <span style={{ fontSize: 13, color: highlight ? 'rgba(255,255,255,0.85)' : 'var(--text-secondary)' }}>{f}</span>
                  </div>
                ))}
              </div>
              <Link to={name === 'Enterprise' ? '/contact' : '/signup'}
                style={{
                  display: 'block', textAlign: 'center', padding: '12px', borderRadius: 12, textDecoration: 'none', fontWeight: 600, fontSize: 14,
                  background: highlight ? 'white' : 'var(--accent)', color: highlight ? 'var(--accent)' : 'white'
                }}>
                {cta}
              </Link>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  )
}

function FAQ() {
  const [open, setOpen] = useState(null)
  const faqs = [
    { q: 'How accurate is LandmarkAI?', a: 'Our AI achieves 99.2% accuracy on common landmarks and 94% on obscure or lesser-known sites. Accuracy depends on image quality and how prominent the landmark is in the frame.' },
    { q: 'What types of landmarks can it recognize?', a: 'LandmarkAI recognizes monuments, temples, castles, museums, bridges, towers, stadiums, natural formations, historic buildings, and modern architecture — over 10,000 landmarks across 195 countries.' },
    { q: 'Is my data private?', a: 'Yes. Images processed on guest mode are never stored. For registered users, images are stored securely and never used for training without explicit consent. We are fully GDPR compliant.' },
    { q: 'Can I use it offline?', a: 'The app is installable as a PWA and works offline for previously visited results. However, new landmark detection requires an internet connection to process through our AI.' },
    { q: 'What image formats are supported?', a: 'We support JPG, PNG, WebP, HEIC, and GIF formats. Images should be under 10MB for best results.' },
    { q: 'Is there an API available?', a: 'Yes, API access is available on the Pro and Enterprise plans. Check our documentation for rate limits, endpoint details, and authentication.' },
  ]

  return (
    <section id="faq" style={{ padding: '100px 24px', maxWidth: 700, margin: '0 auto' }}>
      <motion.div {...fadeUp} style={{ textAlign: 'center', marginBottom: 64 }}>
        <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--accent)', letterSpacing: '2px', textTransform: 'uppercase' }}>FAQ</span>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(32px, 4vw, 52px)', fontWeight: 800, marginTop: 12, letterSpacing: '-1px' }}>
          Frequently asked
        </h2>
      </motion.div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {faqs.map(({ q, a }, i) => (
          <motion.div key={q} {...fadeUp} transition={{ delay: i * 0.05 }}
            className="card" style={{ padding: 0, overflow: 'hidden' }}>
            <button onClick={() => setOpen(open === i ? null : i)}
              style={{ width: '100%', padding: '20px 24px', background: 'none', border: 'none', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', textAlign: 'left', color: 'var(--text-primary)', fontFamily: 'var(--font-body)', fontWeight: 500, fontSize: 15 }}>
              {q}
              <motion.div animate={{ rotate: open === i ? 180 : 0 }} style={{ flexShrink: 0, color: 'var(--text-muted)' }}>
                <ChevronDown size={18} />
              </motion.div>
            </button>
            <AnimatePresence>
              {open === i && (
                <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} style={{ overflow: 'hidden' }}>
                  <p style={{ padding: '0 24px 20px', color: 'var(--text-secondary)', fontSize: 14, lineHeight: 1.8 }}>{a}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        ))}
      </div>
    </section>
  )
}

function CTA() {
  return (
    <section style={{ padding: '80px 24px' }}>
      <motion.div {...fadeUp}
        style={{ maxWidth: 700, margin: '0 auto', textAlign: 'center', padding: '60px 40px', borderRadius: 28, position: 'relative', overflow: 'hidden', background: 'var(--gradient)' }}>
        <div style={{ position: 'absolute', inset: 0, opacity: 0.1, backgroundImage: 'radial-gradient(circle at 30% 30%, white 1px, transparent 1px)', backgroundSize: '30px 30px' }} />
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(28px, 4vw, 44px)', fontWeight: 800, color: 'white', marginBottom: 16, position: 'relative' }}>
          Start exploring the world
        </h2>
        <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: 16, marginBottom: 32, position: 'relative' }}>
          Join 50,000+ explorers who use LandmarkAI to discover the world around them.
        </p>
        <Link to="/app" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '14px 28px', background: 'white', color: 'var(--accent)', borderRadius: 14, textDecoration: 'none', fontWeight: 700, fontSize: 16, position: 'relative' }}>
          <Zap size={18} fill="currentColor" /> Detect a Landmark Now
        </Link>
      </motion.div>
    </section>
  )
}

function Footer() {
  return (
    <footer style={{ borderTop: '1px solid var(--border)', padding: '48px 24px', background: 'var(--bg-secondary)' }}>
      <div style={{ maxWidth: 1100, margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 40 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
            <div style={{ width: 32, height: 32, borderRadius: 10, background: 'var(--gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Compass size={17} color="white" />
            </div>
            <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 16 }}>LandmarkAI</span>
          </div>
          <p style={{ color: 'var(--text-muted)', fontSize: 13, lineHeight: 1.7, maxWidth: 220 }}>
            AI-powered landmark identification for curious explorers.
          </p>
        </div>
        {[
          { title: 'Product', links: ['Features', 'Pricing', 'API Docs', 'Changelog'] },
          { title: 'Company', links: ['About', 'Blog', 'Careers', 'Press'] },
          { title: 'Legal', links: ['Privacy', 'Terms', 'Cookies', 'GDPR'] },
        ].map(({ title, links }) => (
          <div key={title}>
            <p style={{ fontWeight: 600, fontSize: 13, marginBottom: 14, color: 'var(--text-primary)' }}>{title}</p>
            {links.map(link => (
              <Link key={link} to={`/${link.toLowerCase()}`}
                style={{ display: 'block', color: 'var(--text-muted)', textDecoration: 'none', fontSize: 13, marginBottom: 10, transition: 'color 0.2s' }}
                onMouseEnter={e => e.target.style.color = 'var(--text-primary)'}
                onMouseLeave={e => e.target.style.color = 'var(--text-muted)'}
              >{link}</Link>
            ))}
          </div>
        ))}
      </div>
      <div style={{ maxWidth: 1100, margin: '40px auto 0', paddingTop: 24, borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
        <p style={{ color: 'var(--text-muted)', fontSize: 12 }}>© 2026 LandmarkAI Inc. All rights reserved.</p>
        <p style={{ color: 'var(--text-muted)', fontSize: 12 }}>Built with ❤️ using Claude AI</p>
      </div>
    </footer>
  )
}

export default function LandingPage() {
  return (
    <>
      <SEO url="/" />
      <Navbar />
      <Hero />
      <Features />
      <DemoSection />
      <HowItWorks />
      <Testimonials />
      <Pricing />
      <FAQ />
      <CTA />
      <Footer />
    </>
  )
}