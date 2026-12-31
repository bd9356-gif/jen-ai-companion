// POST /api/studio-login { email, next } — Chef Jen's Studio sign-in link (Jan 2027).
//
// The link is emailed ONLY when the address is the Studio owner's. The owner's address is looked up
// here on the server from his account ID (Supabase admin), so it is never written in code anyone can
// see. Any other address — including other existing accounts (Kitchen, MyRecipe) — gets no email.
// shouldCreateUser: false, so nothing is ever created. The reply is always the same, so it never
// reveals whose address is whose. Limited to 5 requests a minute per connection (cost/abuse safeguard).
// The shared sign-in system and the consumer apps' own sign-in are not changed.

import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'
import { OWNER_USER_ID } from '@/lib/studioOwner'
import { checkRateLimit } from '@/lib/rate_limit'

export const dynamic = 'force-dynamic'

const SITE = 'https://recipe.mycompanionapps.com'
// Where the link may send you back to: the Studio itself, or one of its Vercel previews.
const allowedOrigin = (o) => o === SITE || /^https:\/\/jen-ai-companion-[a-z0-9-]+\.vercel\.app$/.test(o || '')

const same = () => NextResponse.json({ ok: true }, { headers: { 'cache-control': 'no-store' } })

let ownerEmailCache = null
async function ownerEmail() {
  if (ownerEmailCache) return ownerEmailCache
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) return null
  const admin = createClient(url, key, { auth: { persistSession: false } })
  const { data, error } = await admin.auth.admin.getUserById(OWNER_USER_ID)
  if (error || !data?.user?.email) return null
  ownerEmailCache = data.user.email.toLowerCase()
  return ownerEmailCache
}

export async function POST(request) {
  const limit = await checkRateLimit(request, 'studio-login', 5)
  if (!limit.ok) return NextResponse.json({ error: 'rate' }, { status: 429 })

  const body = await request.json().catch(() => null)
  const email = String(body?.email || '').trim().toLowerCase()
  if (!email) return same()

  const owner = await ownerEmail()
  if (!owner) return NextResponse.json({ error: 'unavailable' }, { status: 503 })
  if (email !== owner) return same() // not the Studio owner: no email, same reply

  const origin = request.headers.get('origin')
  const base = allowedOrigin(origin) ? origin : SITE
  const next = String(body?.next || '')
  const nextSuffix = next.startsWith('/') && !next.startsWith('//') ? `?next=${encodeURIComponent(next)}` : ''

  const anon = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false, flowType: 'implicit' } })
  const { error } = await anon.auth.signInWithOtp({
    email: owner,
    options: { shouldCreateUser: false, emailRedirectTo: `${base}/auth/callback${nextSuffix}` },
  })
  if (error) {
    if (/rate|seconds|too many/i.test(error.message || '')) return NextResponse.json({ error: 'rate' }, { status: 429 })
    return NextResponse.json({ error: 'send' }, { status: 502 })
  }
  return same()
}
