// recipe.mycompanionapps.com/tip/<id>/pin — this tip's Pinterest picture (same as /t/<code>/pin).
import { NextResponse } from 'next/server'
import { tipPictureUrl } from '@/lib/tip_picture'

export const dynamic = 'force-dynamic'

export async function GET(_req, { params }) {
  const { id } = await params
  const url = await tipPictureUrl(id, { format: 'pin' })
  if (!url) return new NextResponse('Not found', { status: 404 })
  return NextResponse.redirect(url, 302)
}
