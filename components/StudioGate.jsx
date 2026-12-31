'use client'
// Chef Jen's Studio is a private workspace (Phase 2, Dec 31 2026): its management pages open only
// for Bill's account. Public pages stay public for everyone — shared recipes (/share, /r), cooking
// questions (/tip, /t), recipe cards (/card), sign-in, privacy and terms — and the services the
// MyRecipe iPhone app calls (/api) are never touched by this (it only wraps pages).
// Signed out: the page does what it always did (sends you to sign in).
// Signed in with another account: a short "This workspace is private" note with Sign Out.
// Nothing is deleted or changed for any account.

import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import { supabase } from '@/lib/supabase'

const OWNER_USER_ID = '7f021ea0-eade-4a67-8dfb-fb62aa56ec0e' // Bill's account (not a secret)
const PUBLIC = [/^\/$/, /^\/share\//, /^\/r\//, /^\/t\//, /^\/tip\//, /^\/card\//, /^\/login/, /^\/auth\//, /^\/privacy/, /^\/terms/, /^\/about/]

export default function StudioGate({ children }) {
  const path = usePathname() || '/'
  const isPublic = PUBLIC.some((re) => re.test(path))
  const [state, setState] = useState('checking') // checking | open | private

  useEffect(() => {
    if (isPublic) return
    let live = true
    supabase.auth.getSession().then(({ data }) => {
      if (!live) return
      const id = data?.session?.user?.id
      setState(!id || String(id).toLowerCase() === OWNER_USER_ID ? 'open' : 'private')
    })
    return () => { live = false }
  }, [isPublic, path])

  if (isPublic || state === 'open') return children
  if (state === 'checking') return null
  return (
    <div className="min-h-screen bg-[#f5f0e8] flex items-center justify-center px-4">
      <div className="max-w-sm w-full text-center">
        <h1 className="text-xl font-bold text-gray-900 mb-2">This workspace is private.</h1>
        <p className="text-sm text-gray-600 mb-6">Chef Jen’s Studio is a private publishing workspace.</p>
        <div className="grid gap-3">
          <a href="https://mycompanionapps.com/" className="flex items-center justify-center min-h-[48px] rounded-2xl bg-orange-600 text-white font-bold">Explore Chef Jen’s Kitchen&nbsp;→</a>
          <button onClick={async () => { await supabase.auth.signOut(); window.location.href = '/login' }}
            className="min-h-[48px] rounded-2xl bg-white border-2 border-gray-300 text-gray-700 font-bold">Sign Out</button>
        </div>
      </div>
    </div>
  )
}
