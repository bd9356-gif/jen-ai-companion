// recipe.mycompanionapps.com/tip/<id>/picture — this tip's Facebook picture (same as /t/<code>/picture;
// ?bar=1 adds the orange answer bar). Pinterest picture: /tip/<id>/pin.
import { NextResponse } from 'next/server'
import { tipPictureUrl } from '@/lib/tip_picture'

export const dynamic = 'force-dynamic'

export async function GET(req, { params }) {
  const { id } = await params
  const bar = new URL(req.url).searchParams.get('bar') === '1'
  const url = await tipPictureUrl(id, { bar })
  if (!url) return new NextResponse('Not found', { status: 404 })
  return NextResponse.redirect(url, 302)
}
