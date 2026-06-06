import { Helmet } from 'react-helmet-async'

const DEFAULT_OG_IMAGE = 'https://landmark-ai.app/og-image.jpg'
const SITE_URL = 'https://landmark-ai.app'
const SITE_NAME = 'LandmarkAI'

export function SEO({
  title,
  description = 'Identify any landmark, monument, or building instantly using AI-powered computer vision. Discover history, facts, and travel insights.',
  image = DEFAULT_OG_IMAGE,
  url,
  type = 'website',
  noindex = false,
  structuredData
}) {
  const fullTitle = title ? `${title} | ${SITE_NAME}` : `${SITE_NAME} — Identify Any Landmark Instantly`
  const canonicalUrl = url ? `${SITE_URL}${url}` : SITE_URL

  const defaultStructuredData = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: SITE_NAME,
    description,
    url: SITE_URL,
    applicationCategory: 'TravelApplication',
    operatingSystem: 'Any',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD'
    },
    creator: {
      '@type': 'Organization',
      name: 'LandmarkAI Inc.',
      url: SITE_URL
    }
  }

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={canonicalUrl} />
      {noindex && <meta name="robots" content="noindex,nofollow" />}

      {/* Open Graph */}
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={image} />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:type" content={type} />
      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:locale" content="en_US" />

      {/* Twitter Cards */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:site" content="@LandmarkAI" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={image} />

      {/* Structured Data */}
      <script type="application/ld+json">
        {JSON.stringify(structuredData || defaultStructuredData)}
      </script>
    </Helmet>
  )
}
