import { SEO } from '../components/ui/SEO'
import { Link } from 'react-router-dom'
import { Compass } from 'lucide-react'

const Section = ({ title, children }) => (
  <section style={{ marginBottom: 40 }}>
    <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 700, marginBottom: 14, color: 'var(--text-primary)' }}>{title}</h2>
    <div style={{ color: 'var(--text-secondary)', fontSize: 15, lineHeight: 1.8 }}>{children}</div>
  </section>
)

export default function PrivacyPage() {
  return (
    <>
      <SEO title="Privacy Policy" url="/privacy" description="LandmarkAI privacy policy — how we handle your data." />
      <div style={{ minHeight: '100vh', background: 'var(--bg-primary)', padding: '32px 24px' }}>
        <div style={{ maxWidth: 720, margin: '0 auto' }}>

          {/* Nav */}
          <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, textDecoration: 'none', marginBottom: 48 }}>
            <div style={{ width: 32, height: 32, borderRadius: 9, background: 'var(--gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Compass size={17} color="white" />
            </div>
            <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, color: 'var(--text-primary)' }}>LandmarkAI</span>
          </Link>

          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(32px, 5vw, 48px)', fontWeight: 800, marginBottom: 10, letterSpacing: '-1px' }}>Privacy Policy</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: 14, marginBottom: 48 }}>Last updated: June 1, 2026</p>

          <Section title="1. Information We Collect">
            <p>We collect the following types of information:</p>
            <ul style={{ margin: '12px 0 12px 20px', display: 'flex', flexDirection: 'column', gap: 8 }}>
              <li><strong style={{ color: 'var(--text-primary)' }}>Account information:</strong> Name, email address, and profile picture when you create an account via email or Google OAuth.</li>
              <li><strong style={{ color: 'var(--text-primary)' }}>Uploaded images:</strong> Photos you upload for landmark detection. These are processed by our AI and may be stored in your account history.</li>
              <li><strong style={{ color: 'var(--text-primary)' }}>Detection results:</strong> Landmark names, coordinates, and metadata from AI analysis.</li>
              <li><strong style={{ color: 'var(--text-primary)' }}>Usage data:</strong> Anonymous analytics about features used, pages visited, and session duration.</li>
            </ul>
            <p>Guest users: images are processed for detection only and are never stored on our servers.</p>
          </Section>

          <Section title="2. How We Use Your Information">
            <p>We use your information to:</p>
            <ul style={{ margin: '12px 0 12px 20px', display: 'flex', flexDirection: 'column', gap: 8 }}>
              <li>Provide and improve the landmark detection service</li>
              <li>Maintain your detection history and saved locations</li>
              <li>Send service-related emails (account verification, password resets)</li>
              <li>Analyze usage patterns to improve performance and features</li>
              <li>Enforce rate limits and prevent abuse</li>
            </ul>
            <p>We <strong style={{ color: 'var(--text-primary)' }}>never</strong> sell your personal data to third parties. We do not use your images to train AI models without explicit consent.</p>
          </Section>

          <Section title="3. Data Storage & Security">
            <p>Your data is stored securely using Supabase (PostgreSQL) with row-level security policies. Images are stored in encrypted Supabase Storage buckets. We implement:</p>
            <ul style={{ margin: '12px 0 12px 20px', display: 'flex', flexDirection: 'column', gap: 8 }}>
              <li>Encryption in transit (TLS 1.3) and at rest (AES-256)</li>
              <li>Row-level security ensuring users can only access their own data</li>
              <li>Regular security audits and dependency updates</li>
              <li>JWT-based authentication with automatic token rotation</li>
            </ul>
          </Section>

          <Section title="4. Third-Party Services">
            <p>We use the following third-party services:</p>
            <ul style={{ margin: '12px 0 12px 20px', display: 'flex', flexDirection: 'column', gap: 8 }}>
              <li><strong style={{ color: 'var(--text-primary)' }}>Supabase:</strong> Database, authentication, and file storage. <a href="https://supabase.com/privacy" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent)' }}>Privacy Policy</a></li>
              <li><strong style={{ color: 'var(--text-primary)' }}>Anthropic (Claude API):</strong> AI image analysis. Images are sent to Anthropic's API for processing. <a href="https://www.anthropic.com/privacy" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent)' }}>Privacy Policy</a></li>
              <li><strong style={{ color: 'var(--text-primary)' }}>Google Analytics 4:</strong> Anonymous usage analytics. You can opt out in Settings.</li>
              <li><strong style={{ color: 'var(--text-primary)' }}>Google OAuth:</strong> Optional sign-in method. <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent)' }}>Privacy Policy</a></li>
              <li><strong style={{ color: 'var(--text-primary)' }}>Vercel:</strong> Hosting and CDN. <a href="https://vercel.com/legal/privacy-policy" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent)' }}>Privacy Policy</a></li>
            </ul>
          </Section>

          <Section title="5. Your Rights (GDPR)">
            <p>If you are located in the European Economic Area, you have the following rights:</p>
            <ul style={{ margin: '12px 0 12px 20px', display: 'flex', flexDirection: 'column', gap: 8 }}>
              <li><strong style={{ color: 'var(--text-primary)' }}>Access:</strong> Request a copy of your personal data</li>
              <li><strong style={{ color: 'var(--text-primary)' }}>Rectification:</strong> Correct inaccurate personal data</li>
              <li><strong style={{ color: 'var(--text-primary)' }}>Erasure:</strong> Delete your account and all associated data via Settings → Delete Account</li>
              <li><strong style={{ color: 'var(--text-primary)' }}>Portability:</strong> Export your data as JSON via Settings → Export Data</li>
              <li><strong style={{ color: 'var(--text-primary)' }}>Objection:</strong> Opt out of analytics tracking via Settings → Privacy</li>
            </ul>
            <p>To exercise these rights, use the Settings page or contact us at <a href="mailto:privacy@landmark-ai.app" style={{ color: 'var(--accent)' }}>privacy@landmark-ai.app</a>.</p>
          </Section>

          <Section title="6. Cookies">
            <p>We use essential cookies only: authentication session tokens stored by Supabase. We do not use advertising or tracking cookies. Google Analytics uses anonymized, cookieless measurement when possible.</p>
          </Section>

          <Section title="7. Data Retention">
            <p>We retain your data as long as your account is active. When you delete your account, all associated data (profile, detection history, uploaded images, saved locations) is permanently deleted within 30 days.</p>
          </Section>

          <Section title="8. Contact Us">
            <p>For privacy-related questions, contact us at:</p>
            <p style={{ marginTop: 10 }}>
              <strong style={{ color: 'var(--text-primary)' }}>LandmarkAI Inc.</strong><br />
              Email: <a href="mailto:privacy@landmark-ai.app" style={{ color: 'var(--accent)' }}>privacy@landmark-ai.app</a>
            </p>
          </Section>

          <div style={{ paddingTop: 24, borderTop: '1px solid var(--border)', display: 'flex', gap: 20 }}>
            <Link to="/terms" style={{ color: 'var(--text-muted)', fontSize: 13 }}>Terms of Service</Link>
            <Link to="/" style={{ color: 'var(--text-muted)', fontSize: 13 }}>← Back to Home</Link>
          </div>
        </div>
      </div>
    </>
  )
}
