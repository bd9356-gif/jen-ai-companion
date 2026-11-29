// recipe.mycompanionapps.com/t/<code>/picture — this tip's post picture (1080 × 1350), ready to
// save to Photos: open it on the phone, long-press, Save to Photos. Redirects to the picture
// on the website (www.mycompanionapps.com/api/og/tip/<id>).
import { NextResponse } from 'next/server'
import { tipIdForCode, tipPictureUrl } from '@/lib/tip_picture'

export const dynamic = 'force-dynamic'

export async function GET(_req, { params }) {
  const { code } = await params
  const url = await tipPictureUrl(await tipIdForCode(code))
  if (!url) return new NextResponse('Not found', { status: 404 })
  return NextResponse.redirect(url, 302)
}
