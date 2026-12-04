// Chef Jen Cooking Tips pictures (Dec 2026 design k1: kitchen scene, question on the parchment
// card). Facebook 1080 × 1350 (orange answer bar only with bar: true); Pinterest 1000 × 1500.
// The picture itself is made on the website
// (www.mycompanionapps.com/api/og/tip/<id>, lib/tipCard/tipPost.tsx there); these helpers
// build its address with a version so an edited question gets a fresh picture.
// TIP_DESIGN and the hash must match the website's lib/tipCard/tipPost.tsx — bump both together.

import { createClient } from '@supabase/supabase-js'

export const TIP_DESIGN = 'k1'

const supabase = createClient(
  'https://epgtahifcphwjifxmxst.supabase.co',
  process.env.SUPABASE_SERVICE_ROLE_KEY || 'sb_publishable_yMgB7J2Z2N6YhD_8llRXKQ_GjiY4qJf',
  { auth: { persistSession: false } }
)

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

function tipQuestion(n) {
  const q = (n.question || '').trim()
  return q && q.length <= 160 ? q : (n.title || 'Chef Jen Tip').trim()
}

function tipVersion(question) {
  const s = JSON.stringify([TIP_DESIGN, question])
  let h = 0x811c9dc5
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) }
  return (h >>> 0).toString(36)
}

/** The tip's picture address, or null if there's no such tip. format: 'fb' (default) or 'pin'. */
export async function tipPictureUrl(id, { format = 'fb', bar = false } = {}) {
  if (!UUID_RE.test(id || '')) return null
  const { data } = await supabase.from('notes').select('id, question, title').eq('id', id).maybeSingle()
  if (!data) return null
  const extra = format === 'pin' ? '&f=pin' : bar ? '&bar=1' : ''
  return `https://www.mycompanionapps.com/api/og/tip/${data.id}?v=${tipVersion(tipQuestion(data))}${extra}`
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
