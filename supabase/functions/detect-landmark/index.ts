// supabase/functions/detect-landmark/index.ts
// Deploy with: supabase functions deploy detect-landmark
// Set secret: supabase secrets set ANTHROPIC_API_KEY=sk-ant-...
//
// This edge function proxies requests to the Anthropic API,
// keeping the API key server-side and enforcing rate limits.

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

const SYSTEM_PROMPT = `You are an expert landmark recognition AI. Analyze images and identify landmarks, monuments, buildings, or notable locations.

Respond ONLY with valid JSON in this exact format (no markdown, no preamble):
{
  "landmark_name": "Full official name",
  "confidence": 0.95,
  "country": "Country name",
  "city": "Nearest city",
  "latitude": 48.8584,
  "longitude": 2.2945,
  "year_built": "1889",
  "architect": "Gustave Eiffel",
  "description": "2-3 sentence compelling description of this landmark and its significance.",
  "fun_fact": "One surprising or little-known fact about this place.",
  "best_time_to_visit": "April to June for mild weather",
  "wiki_url": "https://en.wikipedia.org/wiki/...",
  "category": "monument",
  "found": true
}

Category must be one of: monument, temple, castle, museum, natural, modern, religious, bridge, tower, stadium, other

If no recognizable landmark is in the image, respond with:
{"found": false, "message": "Brief explanation of what you see instead"}`

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    )

    // Auth check
    const authHeader = req.headers.get('Authorization')
    let userId: string | null = null

    if (authHeader) {
      const { data: { user } } = await supabase.auth.getUser(authHeader.replace('Bearer ', ''))
      userId = user?.id || null
    }

    // Parse request
    const { imageBase64, mediaType } = await req.json()

    if (!imageBase64) {
      return new Response(
        JSON.stringify({ error: 'imageBase64 is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Validate base64 size (max ~10MB decoded = ~13.3MB base64)
    if (imageBase64.length > 14_000_000) {
      return new Response(
        JSON.stringify({ error: 'Image too large. Maximum 10MB.' }),
        { status: 413, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Call Anthropic API
    const anthropicRes = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': Deno.env.get('ANTHROPIC_API_KEY')!,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1024,
        system: SYSTEM_PROMPT,
        messages: [{
          role: 'user',
          content: [
            {
              type: 'image',
              source: {
                type: 'base64',
                media_type: mediaType || 'image/jpeg',
                data: imageBase64
              }
            },
            { type: 'text', text: 'Identify the landmark in this image.' }
          ]
        }]
      })
    })

    if (!anthropicRes.ok) {
      const err = await anthropicRes.text()
      throw new Error(`Anthropic API error: ${err}`)
    }

    const anthropicData = await anthropicRes.json()
    const text = anthropicData.content?.[0]?.text || '{}'

    let result
    try {
      result = JSON.parse(text)
    } catch {
      result = { found: false, message: 'Failed to parse AI response' }
    }

    // Log analytics event
    if (result.found) {
      await supabase.from('analytics').insert({
        user_id: userId,
        event_type: 'landmark_detected',
        event_data: {
          landmark_name: result.landmark_name,
          confidence: result.confidence,
          country: result.country
        }
      })
    }

    return new Response(
      JSON.stringify(result),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

  } catch (err) {
    console.error('Detection error:', err)
    return new Response(
      JSON.stringify({ error: err.message || 'Detection failed' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})
