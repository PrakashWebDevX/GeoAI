# LandmarkAI — Complete Deployment Guide

## Architecture Overview

```
┌─────────────────────────────────────────────────────────┐
│                     LandmarkAI Stack                      │
├─────────────────┬──────────────────┬────────────────────┤
│   Frontend      │    Auth & DB      │     AI Layer       │
│   Vercel        │    Supabase       │   Claude API       │
│   React + PWA   │   PostgreSQL      │  (Anthropic)       │
└─────────────────┴──────────────────┴────────────────────┘
```

---

## Folder Structure

```
landmark-ai/
├── public/
│   ├── robots.txt          # SEO crawler rules
│   ├── sitemap.xml         # SEO sitemap
│   ├── favicon.svg         # App icon
│   └── icons/              # PWA icons (generate with PWA asset generator)
├── src/
│   ├── components/
│   │   ├── auth/
│   │   │   ├── AuthPage.jsx        # Login/Signup/Forgot Password
│   │   │   └── ProtectedRoute.jsx  # Route guards
│   │   ├── admin/
│   │   │   └── AdminPanel.jsx      # Admin dashboard
│   │   └── ui/
│   │       └── SEO.jsx             # React Helmet SEO wrapper
│   ├── pages/
│   │   ├── LandingPage.jsx         # Full marketing page
│   │   ├── AppPage.jsx             # Core detection app
│   │   └── ProfilePage.jsx         # User profile & history
│   ├── store/
│   │   └── authStore.js            # Zustand auth state
│   ├── lib/
│   │   ├── supabase.js             # Supabase client + DB schema
│   │   └── analytics.js            # GA4 + Supabase analytics
│   ├── styles/
│   │   └── global.css              # Design tokens & global styles
│   ├── App.jsx                     # Router + providers
│   └── main.jsx                    # Entry point
├── .env.example                    # Environment template
├── vite.config.js                  # Vite + PWA config
└── package.json
```

---

## Step 1: Supabase Setup

### 1.1 Create Project
1. Go to https://supabase.com and create a new project
2. Choose a strong database password and save it
3. Wait for project to initialize (~2 minutes)

### 1.2 Run Database Schema
1. Go to **SQL Editor** in Supabase dashboard
2. Copy the entire schema from `src/lib/supabase.js` (the `DATABASE_SCHEMA` constant)
3. Run it — this creates all tables, RLS policies, and the user auto-creation trigger

### 1.3 Configure Google OAuth
1. Go to **Authentication → Providers → Google**
2. Enable Google provider
3. Add your Google OAuth credentials:
   - Get from: https://console.cloud.google.com/
   - Create OAuth 2.0 Client ID (Web Application)
   - Authorized redirect URI: `https://your-project.supabase.co/auth/v1/callback`
4. Copy Client ID & Secret into Supabase

### 1.4 Get API Keys
From **Settings → API**:
- `VITE_SUPABASE_URL` = Project URL
- `VITE_SUPABASE_ANON_KEY` = anon/public key

---

## Step 2: Generate PWA Icons

Install the asset generator:
```bash
npm install -g @vite-pwa/assets-generator
```

Create a 512x512 source icon at `public/icons/icon.svg`, then:
```bash
pwa-assets-generator --preset minimal public/icons/icon.svg
```

This generates all required icon sizes.

---

## Step 3: Environment Variables

Create `.env.local` in project root:
```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
VITE_GA_MEASUREMENT_ID=G-XXXXXXXXXX
VITE_APP_URL=https://landmark-ai.app
```

**Security note**: These variables are prefixed with `VITE_` and are bundled into the frontend. The Supabase anon key is safe to expose (it's protected by RLS policies). Never expose your Supabase service role key.

---

## Step 4: Deploy to Vercel

### 4.1 Install Vercel CLI
```bash
npm install -g vercel
```

### 4.2 Deploy
```bash
# From project root
vercel

# Follow prompts:
# - Link to existing project or create new
# - Framework: Vite
# - Build command: npm run build
# - Output directory: dist
```

### 4.3 Add Environment Variables
```bash
vercel env add VITE_SUPABASE_URL production
vercel env add VITE_SUPABASE_ANON_KEY production
vercel env add VITE_GA_MEASUREMENT_ID production
```

Or add them via Vercel dashboard: **Project → Settings → Environment Variables**

### 4.4 Configure Vercel for SPA routing
Create `vercel.json` in project root:
```json
{
  "rewrites": [{ "source": "/((?!api/).*)", "destination": "/index.html" }],
  "headers": [
    {
      "source": "/sw.js",
      "headers": [{ "key": "Cache-Control", "value": "public, max-age=0, must-revalidate" }]
    },
    {
      "source": "/(.*)",
      "headers": [
        { "key": "X-Content-Type-Options", "value": "nosniff" },
        { "key": "X-Frame-Options", "value": "DENY" },
        { "key": "X-XSS-Protection", "value": "1; mode=block" }
      ]
    }
  ]
}
```

### 4.5 Custom Domain
1. In Vercel dashboard → **Domains**
2. Add your domain (e.g., `landmark-ai.app`)
3. Update DNS records as instructed
4. SSL is automatic

---

## Step 5: Google Analytics 4 Setup

1. Go to https://analytics.google.com
2. Create a new GA4 property
3. Get your Measurement ID (G-XXXXXXXXXX)
4. Add to environment variables
5. Create custom events in GA4 for:
   - `file_upload`
   - `landmark_detected`
   - `sign_up`
   - `login`
   - `save_location`
   - `share`

---

## Step 6: Supabase Auth Settings

In **Authentication → URL Configuration**:
- Site URL: `https://landmark-ai.app`
- Redirect URLs: `https://landmark-ai.app/app`, `https://landmark-ai.app/reset-password`

---

## Security Checklist

- [x] Row Level Security (RLS) enabled on all tables
- [x] API keys in environment variables (never hardcoded)
- [x] Input validation on all forms
- [x] File type and size validation for uploads
- [x] Auth tokens via Supabase JWT (auto-managed)
- [x] CORS configured in Supabase dashboard
- [x] Rate limiting: add to Supabase Edge Functions if needed
- [x] Security headers via Vercel config
- [x] GDPR: users can delete their data (cascade deletes set up)

---

## Performance Optimization

The build is already optimized with:
- **Code splitting**: Each page is a separate chunk
- **Tree shaking**: Unused code removed
- **Gzip compression**: Vercel applies automatically
- **PWA caching**: Workbox caches assets aggressively
- **Lazy loading**: Pages load on demand
- **Bundle analysis**: Run `npx vite-bundle-visualizer` after build

---

## Database Schema Reference

| Table | Purpose |
|-------|---------|
| `users` | User profiles (extends Supabase auth) |
| `uploads` | Tracks image uploads with metadata |
| `landmark_results` | AI detection results with full data |
| `search_history` | User search/query history |
| `saved_locations` | User's bookmarked landmarks |
| `analytics` | Custom event tracking |

---

## Admin Access

The admin panel at `/admin` requires an authenticated user. To grant admin privileges:

```sql
-- In Supabase SQL editor:
UPDATE auth.users SET raw_app_meta_data = '{"role": "admin"}' WHERE email = 'your@email.com';
```

Then update `ProtectedRoute.jsx` to check for the admin role.

---

## Scaling Considerations

- **Image storage**: Add Supabase Storage for user-uploaded images
- **Rate limiting**: Add Supabase Edge Function middleware
- **CDN**: Vercel Edge Network handles this automatically
- **Database**: Supabase auto-scales; upgrade plan as needed
- **AI costs**: Monitor Anthropic API usage at console.anthropic.com

---

## Local Development

```bash
# Clone and install
git clone <repo>
npm install

# Copy env file
cp .env.example .env.local
# Fill in your credentials

# Start dev server
npm run dev
# Open http://localhost:5173
```

---

## License

MIT License — free for personal and commercial use.

Built with ❤️ using React, Vite, Supabase, Framer Motion, and Claude AI.
