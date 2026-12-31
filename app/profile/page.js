'use client'
// Chef Jen's Studio — Profile (Jan 2027): who is signed in, and Sign Out. The Studio runs
// independently of consumer subscriptions, so there's no plan, renewal date or upgrade here, and no
// account deletion (the Studio account holds the whole recipe collection).
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

export default function ProfilePage() {
  const [user, setUser] = useState(null)
  const [signingOut, setSigningOut] = useState(false)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) { window.location.href = '/login'; return }
      setUser(session.user)
    })
  }, [])

  async function signOut() {
    setSigningOut(true)
    await supabase.auth.signOut()
    window.location.href = '/login'
  }

  const name = user?.user_metadata?.full_name || user?.user_metadata?.name || 'Studio Owner'
  const initials = name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase()

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center gap-3">
          <button onClick={() => window.location.href = '/kitchen'} className="text-sm text-gray-400 hover:text-gray-600">← Back</button>
          <h1 className="text-lg font-bold text-gray-900">Profile</h1>
        </div>
      </header>
      <main className="max-w-2xl mx-auto px-4 py-6 space-y-4">
        <div className="bg-white rounded-2xl p-6 flex flex-col items-center text-center shadow-sm">
          <div className="w-20 h-20 rounded-full bg-orange-100 flex items-center justify-center mb-4">
            {user?.user_metadata?.avatar_url
              // eslint-disable-next-line @next/next/no-img-element
              ? <img src={user.user_metadata.avatar_url} alt="" className="w-20 h-20 rounded-full object-cover" />
              : <span className="text-2xl font-bold text-orange-600">{user ? initials : ''}</span>}
          </div>
          <p className="text-lg font-bold text-gray-900">{user ? name : ''}</p>
          <p className="text-sm text-gray-500 mt-0.5">{user?.email}</p>
          <p className="text-xs text-gray-400 mt-3">Chef Jen’s Studio — owner</p>
        </div>
        <button onClick={signOut} disabled={signingOut || !user}
          className="w-full py-3 rounded-2xl bg-white border border-gray-200 text-sm font-semibold text-gray-700 shadow-sm hover:bg-gray-50 disabled:opacity-50">
          {signingOut ? 'Signing out…' : 'Sign Out'}
        </button>
      </main>
    </div>
  )
}
