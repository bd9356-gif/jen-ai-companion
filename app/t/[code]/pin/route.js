// recipe.mycompanionapps.com/t/<code>/pin — this tip's Pinterest picture (1000 × 1500), ready to
// save. When pinning, link the Pin to the tip itself: recipe.mycompanionapps.com/t/<code>.
import { NextResponse } from 'next/server'
import { tipIdForCode, tipPictureUrl } from '@/lib/tip_picture'

export const dynamic = 'force-dynamic'

export async function GET(_req, { params }) {
  const { code } = await params
  const url = await tipPictureUrl(await tipIdForCode(code), { format: 'pin' })
  if (!url) return new NextResponse('Not found', { status: 404 })
  return NextResponse.redirect(url, 302)
}
