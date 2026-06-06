// supabase/functions/rate-limit/index.ts
// Deploy with: supabase functions deploy rate-limit
//
// This edge function enforces server-side rate limits per user/IP.
// Call it from your frontend before making AI API requests.

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const LIMITS: Record<string, { count: number; windowMs: number }> = {
  guest:      { count: 3,   windowMs: 24 * 60 * 60 * 1000 },  // 3/day
  free:       { count: 10,  windowMs: 30 * 24 * 60 * 60 * 1000 }, // 10/month
  pro:        { count: 500, windowMs: 30 * 24 * 60 * 60 * 1000 }, // 500/month
  enterprise: { count: 999999, windowMs: 1 },
}

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    )

    // Get authenticated user
    const authHeader = req.headers.get('Authorization')
    let userId: string | null = null
    let plan = 'guest'

    if (authHeader) {
      const { data: { user } } = await supabase.auth.getUser(authHeader.replace('Bearer ', ''))
      if (user) {
        userId = user.id
        const { data: profile } = await supabase
          .from('users')
          .select('plan')
          .eq('id', user.id)
          .single()
        plan = profile?.plan || 'free'
      }
    }

    const limit = LIMITS[plan] || LIMITS.free
    const windowStart = new Date(Date.now() - limit.windowMs).toISOString()
    const identifier = userId || req.headers.get('x-forwarded-for') || 'anonymous'

    // Count recent detections
    const { count } = await supabase
      .from('analytics')
      .select('*', { count: 'exact', head: true })
      .eq('event_type', 'landmark_detected')
      .eq(userId ? 'user_id' : 'event_data->>ip', userId || identifier)
      .gte('created_at', windowStart)

    const used = count || 0
    const remaining = Math.max(0, limit.count - used)
    const allowed = remaining > 0

    if (!allowed) {
      return new Response(
        JSON.stringify({
          allowed: false,
          remaining: 0,
          limit: limit.count,
          plan,
          message: `Rate limit exceeded. Upgrade to Pro for more detections.`
        }),
        { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    return new Response(
      JSON.stringify({ allowed: true, remaining, limit: limit.count, plan }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})
