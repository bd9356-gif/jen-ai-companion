'use client'
// The Studio home's Featured tile (Jan 2027): opens Featured management on mycompanionapps.com
// already signed in, using a one-time link from /api/featured-link. If that can't be made, it
// simply opens the admin page as before (which asks you to sign in).
import { useState } from 'react'
import { supabase } from '@/lib/supabase'

const ADMIN_PAGE = 'https://www.mycompanionapps.com/admin'

export default function FeaturedTile({ className, children }) {
  const [busy, setBusy] = useState(false)
  async function open(e) {
    e.preventDefault()
    if (busy) return
    setBusy(true)
    try {
      const { data } = await supabase.auth.getSession()
      const token = data?.session?.access_token
      const res = await fetch('/api/featured-link', { method: 'POST', headers: token ? { Authorization: `Bearer ${token}` } : {} })
      const body = await res.json().catch(() => ({}))
      window.location.href = res.ok && body?.url ? body.url : ADMIN_PAGE
    } catch {
      window.location.href = ADMIN_PAGE
    }
  }
  return (
    <a href={ADMIN_PAGE} onClick={open} className={className} aria-busy={busy}>
      {children}
      {busy && <span className="sr-only">Opening…</span>}
    </a>
  )
}
