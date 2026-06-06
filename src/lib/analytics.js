import { supabase } from './supabase'

const GA_ID = import.meta.env.VITE_GA_MEASUREMENT_ID

// Google Analytics 4
export const gtag = (...args) => {
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag(...args)
  }
}

export const trackEvent = (eventName, params = {}) => {
  gtag('event', eventName, params)
  logToSupabase(eventName, params)
}

const logToSupabase = async (eventType, eventData) => {
  try {
    const { data: { session } } = await supabase.auth.getSession()
    await supabase.from('analytics').insert({
      user_id: session?.user?.id || null,
      event_type: eventType,
      event_data: eventData,
      session_id: getSessionId(),
      user_agent: navigator.userAgent
    })
  } catch (e) { /* silent fail */ }
}

const getSessionId = () => {
  let sid = sessionStorage.getItem('sid')
  if (!sid) {
    sid = Math.random().toString(36).substr(2, 9)
    sessionStorage.setItem('sid', sid)
  }
  return sid
}

export const Analytics = {
  pageView: (path) => {
    gtag('config', GA_ID, { page_path: path })
  },
  upload: (fileType, fileSize) => trackEvent('file_upload', { file_type: fileType, file_size: fileSize }),
  detect: (landmarkName, confidence) => trackEvent('landmark_detected', { landmark_name: landmarkName, confidence }),
  search: (query) => trackEvent('search', { query }),
  share: (landmarkName) => trackEvent('share', { landmark_name: landmarkName }),
  save: (landmarkName) => trackEvent('save_location', { landmark_name: landmarkName }),
  signUp: (method) => trackEvent('sign_up', { method }),
  login: (method) => trackEvent('login', { method }),
  planView: () => trackEvent('pricing_view'),
}
