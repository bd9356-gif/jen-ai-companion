// recipe.mycompanionapps.com/t/<code>/picture — this tip's Facebook picture (1080 × 1350), ready to
// save to Photos: open it on the phone, long-press, Save to Photos. Add ?bar=1 for the orange
// "Chef Jen's answer is in the comments" bar. Pinterest picture: /t/<code>/pin.
// Redirects to the picture on the website (www.mycompanionapps.com/api/og/tip/<id>).
import { NextResponse } from 'next/server'
import { tipIdForCode, tipPictureUrl } from '@/lib/tip_picture'

export const dynamic = 'force-dynamic'

export async function GET(req, { params }) {
  const { code } = await params
  const bar = new URL(req.url).searchParams.get('bar') === '1'
  const url = await tipPictureUrl(await tipIdForCode(code), { bar })
  if (!url) return new NextResponse('Not found', { status: 404 })
  return NextResponse.redirect(url, 302)
}
