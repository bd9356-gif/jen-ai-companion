// Studio posting dates (Jan 2027): the last Facebook post and the Pinterest pin date for each recipe
// and cooking question. Private to the Studio (table studio_posting_dates — supabase/023). They are
// set only by Mark as Posted / Mark as Pinned (copying or sharing never changes them) and are
// informational only. Shared and Featured are never touched.

/** Today's date where you are, as 2027-01-03. */
export function today() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

/** "Jan 3" (this year) or "Jan 3, 2026". */
export function shortDate(iso) {
  if (!iso) return ''
  const [y, m, d] = String(iso).slice(0, 10).split('-').map(Number)
  const date = new Date(y, m - 1, d)
  const sameYear = y === new Date().getFullYear()
  return date.toLocaleDateString('en-US', sameYear ? { month: 'short', day: 'numeric' } : { month: 'short', day: 'numeric', year: 'numeric' })
}

/** { [content id]: { facebook, pinterest } } for one content type ('recipe' | 'question'). */
export async function loadPostingDates(supabase, type) {
  try {
    const { data, error } = await supabase.from('studio_posting_dates')
      .select('content_id, facebook_last_posted, pinterest_pinned').eq('content_type', type)
    if (error) return {}
    const map = {}
    for (const r of data || []) map[r.content_id] = { facebook: r.facebook_last_posted, pinterest: r.pinterest_pinned }
    return map
  } catch { return {} }
}

/** Mark as Posted (field 'facebook') or Mark as Pinned (field 'pinterest') with today's date.
    Resolves to the saved { facebook, pinterest }, or null if it couldn't be saved. */
export async function markPosting(supabase, type, id, field) {
  const column = field === 'facebook' ? 'facebook_last_posted' : 'pinterest_pinned'
  const { data, error } = await supabase.from('studio_posting_dates')
    .upsert({ content_type: type, content_id: id, [column]: today(), updated_at: new Date().toISOString() }, { onConflict: 'content_type,content_id' })
    .select('facebook_last_posted, pinterest_pinned').single()
  if (error || !data) return null
  return { facebook: data.facebook_last_posted, pinterest: data.pinterest_pinned }
}

/** Manual entry, correction or clearing (Question Vault / Recipe Vault detail): sets one date
    ('YYYY-MM-DD') or clears it (null). Resolves to the saved { facebook, pinterest }, or null. */
export async function setPostingDate(supabase, type, id, field, value) {
  const column = field === 'facebook' ? 'facebook_last_posted' : 'pinterest_pinned'
  const { data, error } = await supabase.from('studio_posting_dates')
    .upsert({ content_type: type, content_id: id, [column]: value || null, updated_at: new Date().toISOString() }, { onConflict: 'content_type,content_id' })
    .select('facebook_last_posted, pinterest_pinned').single()
  if (error || !data) return null
  return { facebook: data.facebook_last_posted, pinterest: data.pinterest_pinned }
}
