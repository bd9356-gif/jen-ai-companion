import { NextResponse } from 'next/server'
import { HOME_COOKIE, isHomeIp, visitorIp } from '@/lib/homeIp'

// Home visits are not counted in Google Analytics (Jan 2027). For every page, the server checks the
// visitor's real IP against the home addresses in the Vercel setting OWNER_HOME_IPS (lib/homeIp).
// From home it sets the cookie mca_home=1 for mycompanionapps.com and its subdomains, and the
// analytics script in app/layout then does not load Google Analytics at all. Away from home the
// cookie is removed. With OWNER_HOME_IPS not set, nothing changes. Pages only: no effect on /api,
// pictures or the apps.
export function proxy(request) {
  const res = NextResponse.next()
  const home = isHomeIp(visitorIp(request.headers))
  if (home === null) return res
  const domain = /(^|\.)mycompanionapps\.com$/.test(request.nextUrl.hostname) ? '.mycompanionapps.com' : undefined
  const opts = { path: '/', domain, sameSite: 'lax', secure: true }
  if (home) res.cookies.set(HOME_COOKIE, '1', { ...opts, maxAge: 3600 })
  else if (request.cookies.get(HOME_COOKIE)) res.cookies.set(HOME_COOKIE, '', { ...opts, maxAge: 0 })
  return res
}

export const config = {
  matcher: ['/((?!api/|_next/|favicon|.*\\.(?:png|jpe?g|gif|webp|svg|ico|mp4|mov|txt|xml|json|webmanifest|js|css)$).*)'],
}
