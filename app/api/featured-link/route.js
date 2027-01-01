// POST /api/featured-link — opens Featured management (mycompanionapps.com/admin) already signed in
// (Jan 2027). Featured lives on the other website, which keeps its own sign-in, so the Studio makes
// a one-time sign-in link for the owner's account here on the server and the browser goes straight
// to it. Nothing is emailed.
//
// Only the Studio owner gets a link: the caller must send his current Studio sign-in, checked here
// with Supabase. The owner's email is looked up from his account ID, never written in code.
// The link works once and expires quickly. The admin page and the shared sign-in are unchanged.

import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'
import { OWNER_USER_ID } from '@/lib/studioOwner'
import { checkRateLimit } from '@/lib/rate_limit'

export const dynamic = 'force-dynamic'

const ADMIN_PAGE = 'https://www.mycompanionapps.com/admin'
const noStore = { 'cache-control': 'no-store' }

export async function POST(request) {
  const limit = await checkRateLimit(request, 'featured-link', 10)
  if (!limit.ok) return NextResponse.json({ error: 'rate' }, { status: 429, headers: noStore })

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) return NextResponse.json({ error: 'unavailable' }, { status: 503, headers: noStore })
  const admin = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } })

  // Who is asking: their current Studio sign-in.
  const token = (request.headers.get('authorization') || '').replace(/^Bearer\s+/i, '')
  if (!token) return NextResponse.json({ error: 'signin' }, { status: 401, headers: noStore })
  const { data: me } = await admin.auth.getUser(token)
  if (String(me?.user?.id || '').toLowerCase() !== OWNER_USER_ID) {
    return NextResponse.json({ error: 'private' }, { status: 403, headers: noStore })
  }

  const { data: owner } = await admin.auth.admin.getUserById(OWNER_USER_ID)
  const email = owner?.user?.email
  if (!email) return NextResponse.json({ error: 'unavailable' }, { status: 503, headers: noStore })

  const { data, error } = await admin.auth.admin.generateLink({
    type: 'magiclink', email, options: { redirectTo: ADMIN_PAGE },
  })
  const link = data?.properties?.action_link
  if (error || !link) return NextResponse.json({ error: 'link' }, { status: 502, headers: noStore })
  return NextResponse.json({ url: link }, { headers: noStore })
}
