import { SEO } from '../components/ui/SEO'
import { Link } from 'react-router-dom'
import { Compass } from 'lucide-react'

const Section = ({ title, children }) => (
  <section style={{ marginBottom: 40 }}>
    <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 700, marginBottom: 14 }}>{title}</h2>
    <div style={{ color: 'var(--text-secondary)', fontSize: 15, lineHeight: 1.8 }}>{children}</div>
  </section>
)

export default function TermsPage() {
  return (
    <>
      <SEO title="Terms of Service" url="/terms" description="LandmarkAI terms of service." />
      <div style={{ minHeight: '100vh', background: 'var(--bg-primary)', padding: '32px 24px' }}>
        <div style={{ maxWidth: 720, margin: '0 auto' }}>

          <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, textDecoration: 'none', marginBottom: 48 }}>
            <div style={{ width: 32, height: 32, borderRadius: 9, background: 'var(--gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Compass size={17} color="white" />
            </div>
            <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, color: 'var(--text-primary)' }}>LandmarkAI</span>
          </Link>

          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(32px, 5vw, 48px)', fontWeight: 800, marginBottom: 10, letterSpacing: '-1px' }}>Terms of Service</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: 14, marginBottom: 48 }}>Last updated: June 1, 2026</p>

          <Section title="1. Acceptance of Terms">
            <p>By accessing or using LandmarkAI ("the Service"), you agree to be bound by these Terms of Service. If you do not agree, please do not use the Service.</p>
          </Section>

          <Section title="2. Description of Service">
            <p>LandmarkAI provides AI-powered landmark identification through image analysis. The Service is provided "as is" and we make no guarantees about the accuracy of landmark identifications. Results should be verified independently for critical applications.</p>
          </Section>

          <Section title="3. User Accounts">
            <ul style={{ margin: '12px 0 12px 20px', display: 'flex', flexDirection: 'column', gap: 8 }}>
              <li>You must be at least 13 years old to create an account</li>
              <li>You are responsible for maintaining the security of your account credentials</li>
              <li>You must provide accurate information when creating your account</li>
              <li>One account per person — do not share accounts</li>
            </ul>
          </Section>

          <Section title="4. Acceptable Use">
            <p>You agree NOT to:</p>
            <ul style={{ margin: '12px 0 12px 20px', display: 'flex', flexDirection: 'column', gap: 8 }}>
              <li>Upload illegal, harmful, or infringing content</li>
              <li>Attempt to reverse-engineer or circumvent rate limits</li>
              <li>Use the Service for automated scraping or bulk processing without a Pro/Enterprise plan</li>
              <li>Impersonate other users or entities</li>
              <li>Upload images containing personal information of others without consent</li>
              <li>Use the Service to violate any applicable laws</li>
            </ul>
          </Section>

          <Section title="5. Content & Intellectual Property">
            <p>You retain ownership of images you upload. By uploading, you grant us a limited license to process them for landmark detection. We do not claim ownership of your images.</p>
            <p style={{ marginTop: 12 }}>The LandmarkAI service, including the interface, code, and branding, is protected by copyright and intellectual property laws. You may not copy or reproduce any part of the Service without permission.</p>
          </Section>

          <Section title="6. Subscription & Billing">
            <ul style={{ margin: '12px 0 12px 20px', display: 'flex', flexDirection: 'column', gap: 8 }}>
              <li>Free tier: 10 detections per month with no payment required</li>
              <li>Pro tier: $9/month, billed monthly, cancel anytime</li>
              <li>Enterprise tier: $49/month, contact us for custom arrangements</li>
              <li>No refunds for partial months, but you retain access until the billing period ends</li>
              <li>Prices may change with 30 days notice to existing subscribers</li>
            </ul>
          </Section>

          <Section title="7. Limitation of Liability">
            <p>To the maximum extent permitted by law, LandmarkAI shall not be liable for any indirect, incidental, special, or consequential damages arising from your use of the Service. Our total liability shall not exceed the amount you paid us in the 12 months preceding the claim.</p>
          </Section>

          <Section title="8. Termination">
            <p>We reserve the right to suspend or terminate accounts that violate these terms. You may delete your account at any time via Settings. Upon termination, your data will be deleted within 30 days.</p>
          </Section>

          <Section title="9. Changes to Terms">
            <p>We may update these terms periodically. We will notify you of significant changes via email or in-app notification. Continued use of the Service after changes constitutes acceptance.</p>
          </Section>

          <Section title="10. Contact">
            <p>Questions about these terms: <a href="mailto:legal@landmark-ai.app" style={{ color: 'var(--accent)' }}>legal@landmark-ai.app</a></p>
          </Section>

          <div style={{ paddingTop: 24, borderTop: '1px solid var(--border)', display: 'flex', gap: 20 }}>
            <Link to="/privacy" style={{ color: 'var(--text-muted)', fontSize: 13 }}>Privacy Policy</Link>
            <Link to="/" style={{ color: 'var(--text-muted)', fontSize: 13 }}>← Back to Home</Link>
          </div>
        </div>
      </div>
    </>
  )
}
