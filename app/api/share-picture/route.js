// GET /api/share-picture?kind=recipe&id=<recipe id>[&format=pin][&style=ribbon]
// GET /api/share-picture?kind=tip&id=<tip id>[&format=pin]
//
// The branded pictures made by mycompanionapps.com (recipe: food photo + Chef Jen logo, 4:5;
// tip: Facebook 1080 × 1350 or Pinterest 1000 × 1500), handed out from this website's own
// address so the browser can add the recipe title on top (website sharing, December 28, 2026).
// Only those picture addresses are fetched. If the branded picture can't be made (the website
// falls back to the plain photo, without the logo), this answers 404 — like the app, a picture
// without the logo is never offered as the branded one. Nothing is stored.

import { tipPictureUrl } from '@/lib/tip_picture'

export const dynamic = 'force-dynamic'

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/
const missing = () => new Response('Not found', { status: 404, headers: { 'cache-control': 'no-store' } })

export async function GET(req) {
  const q = new URL(req.url).searchParams
  const id = (q.get('id') || '').toLowerCase()
  if (!UUID.test(id)) return missing()

  let source, mustPath
  if (q.get('kind') === 'recipe') {
    // format=pin → the 2:3 Pinterest picture (Studio Pinterest screen, Jan 2027); otherwise 4:5 Facebook.
    // style=ribbon → the photo above the Chef Jen's Kitchen ribbon (Studio marketing pictures, Jan 2027).
    source = `https://www.mycompanionapps.com/api/og/recipe/${id}/tall?v=d${Math.floor(Date.now() / 86400000)}${q.get('format') === 'pin' ? '&f=pin' : ''}${q.get('style') === 'ribbon' ? '&s=ribbon' : ''}`
    mustPath = `/api/og/recipe/${id}/`
  } else if (q.get('kind') === 'tip') {
    source = await tipPictureUrl(id, { format: q.get('format') === 'pin' ? 'pin' : 'fb' })
    mustPath = `/api/og/tip/${id}`
  } else return missing()
  if (!source) return missing()

  try {
    const res = await fetch(source, { cache: 'no-store', redirect: 'follow' })
    const type = res.headers.get('content-type') || ''
    if (!res.ok || !type.startsWith('image/') || !new URL(res.url).pathname.startsWith(mustPath)) return missing()
    return new Response(await res.arrayBuffer(), { headers: { 'content-type': type, 'cache-control': 'no-store' } })
  } catch {
    return missing()
  }
}
