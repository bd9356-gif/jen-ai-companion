// Chef Jen Cooking Tips picture address (pure, safe in the browser too). Split out of
// lib/tip_picture.js (December 28, 2026) so the website's Share to Pinterest can build the same
// address the app and the /t/<code>/pin page use. TIP_DESIGN and the hash must match the
// website's lib/tipCard/tipPost.tsx — bump both together.

export const TIP_DESIGN = 'k2'

export function tipQuestion(n) {
  const q = (n?.question || '').trim()
  return q && q.length <= 160 ? q : (n?.title || 'Chef Jen Tip').trim()
}

export function tipVersion(question) {
  const s = JSON.stringify([TIP_DESIGN, question])
  let h = 0x811c9dc5
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) }
  return (h >>> 0).toString(36)
}

/** The picture address for a tip row ({ id, question, title }). format: 'fb' (default) or 'pin'. */
export function tipPictureAddress(note, { format = 'fb', bar = false } = {}) {
  const extra = format === 'pin' ? '&f=pin' : bar ? '&bar=1' : ''
  return `https://www.mycompanionapps.com/api/og/tip/${String(note.id).toLowerCase()}?v=${tipVersion(tipQuestion(note))}${extra}`
}
