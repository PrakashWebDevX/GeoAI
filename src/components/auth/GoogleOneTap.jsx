import { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { Analytics } from '../../lib/analytics'
import toast from 'react-hot-toast'

/**
 * Google One Tap Login
 * Renders the Google One Tap prompt automatically.
 * Add <GoogleOneTap /> to your layout or auth pages.
 *
 * Prerequisites:
 * 1. Set VITE_GOOGLE_CLIENT_ID in .env
 * 2. Configure Google OAuth in Supabase (Auth → Providers → Google)
 * 3. Add your domain to Google Cloud Console → OAuth consent screen → Authorized domains
 */
export default function GoogleOneTap() {
  const navigate = useNavigate()
  const initialized = useRef(false)

  useEffect(() => {
    if (initialized.current) return
    initialized.current = true

    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID
    if (!clientId) return

    // Load Google Identity Services script
    const script = document.createElement('script')
    script.src = 'https://accounts.google.com/gsi/client'
    script.async = true
    script.defer = true
    script.onload = initOneTap
    document.head.appendChild(script)

    return () => {
      // Cleanup
      if (window.google?.accounts?.id) {
        window.google.accounts.id.cancel()
      }
    }
  }, [])

  const initOneTap = () => {
    if (!window.google?.accounts?.id) return

    window.google.accounts.id.initialize({
      client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID,
      callback: handleCredentialResponse,
      auto_select: false,
      cancel_on_tap_outside: true,
      context: 'signin',
      itp_support: true,
    })

    // Show One Tap prompt
    window.google.accounts.id.prompt((notification) => {
      if (notification.isNotDisplayed()) {
        console.info('One Tap not displayed:', notification.getNotDisplayedReason())
      }
    })
  }

  const handleCredentialResponse = async (response) => {
    try {
      const { data, error } = await supabase.auth.signInWithIdToken({
        provider: 'google',
        token: response.credential,
      })

      if (error) throw error

      Analytics.login('google_one_tap')
      toast.success('Welcome back!')
      navigate('/app')
    } catch (err) {
      console.error('One Tap error:', err)
      toast.error('Sign in failed. Please try again.')
    }
  }

  // Render the hidden div Google One Tap uses
  return (
    <div
      id="g_id_onload"
      data-client_id={import.meta.env.VITE_GOOGLE_CLIENT_ID}
      data-context="signin"
      data-ux_mode="popup"
      data-callback="handleGoogleOneTap"
      style={{ position: 'fixed', top: 0, right: 0, zIndex: 9999 }}
    />
  )
}
