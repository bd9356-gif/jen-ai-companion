// Chef Jen Cooking Tips pictures (Dec 2026 design k1: kitchen scene, question on the parchment
// card). Facebook 1080 × 1350 (orange answer bar only with bar: true); Pinterest 1000 × 1500.
// The picture itself is made on the website
// (www.mycompanionapps.com/api/og/tip/<id>, lib/tipCard/tipPost.tsx there); these helpers
// build its address with a version so an edited question gets a fresh picture.
// TIP_DESIGN and the hash must match the website's lib/tipCard/tipPost.tsx — bump both together.

import { createClient } from '@supabase/supabase-js'

import { tipPictureAddress } from '@/lib/tip_picture_url'
export { TIP_DESIGN } from '@/lib/tip_picture_url'

const supabase = createClient(
  'https://epgtahifcphwjifxmxst.supabase.co',
  process.env.SUPABASE_SERVICE_ROLE_KEY || 'sb_publishable_yMgB7J2Z2N6YhD_8llRXKQ_GjiY4qJf',
  { auth: { persistSession: false } }
)

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/** The tip's picture address, or null if there's no such tip. format: 'fb' (default) or 'pin'. */
export async function tipPictureUrl(id, { format = 'fb', bar = false } = {}) {
  if (!UUID_RE.test(id || '')) return null
  const { data } = await supabase.from('notes').select('id, question, title').eq('id', id).maybeSingle()
  if (!data) return null
  return tipPictureAddress(data, { format, bar })
}

/** The tip id for a short code (first 8 characters of the id), or null. Same lookup as /t/<code>. */
export async function tipIdForCode(code) {
  const short = String(code || '').toLowerCase()
  if (!/^[0-9a-f]{8}$/.test(short)) return null
  const { data } = await supabase
    .from('notes')
    .select('id')
    .gte('id', `${short}-0000-0000-0000-000000000000`)
    .lte('id', `${short}-ffff-ffff-ffff-ffffffffffff`)
    .order('id')
    .limit(1)
  return data?.[0]?.id || null
}
