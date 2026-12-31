'use client'
// Chef Jen's Studio — sign in (Jan 2027). Email link only, for the Studio owner's existing account.
//
// • No Apple, Google or Microsoft buttons (those stay in Chef Jen's Kitchen and the MyRecipe app,
//   which have their own sign-in screens — the shared sign-in system itself is unchanged).
// • shouldCreateUser: false — this page never creates an account. An address that isn't already an
//   account gets no email and nothing is created.
// • The owner's email address is not written anywhere in this page. Every request gets the same
//   reply ("If this address can sign in to the Studio, a link is on its way"), so the page never
//   reveals which addresses have accounts.
// • After signing in, every Studio page checks the account ID (components/StudioGate.jsx), and the
//   database only hands an account its own recipes.

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

// Some apps' built-in browsers (Facebook, Pinterest, Instagram…) lose the sign-in when the email
// link opens in the real browser — warn before sending.
function detectInAppBrowser() {
  if (typeof navigator === 'undefined') return null
  const ua = navigator.userAgent || ''
  if (/Pinterest/i.test(ua)) return 'Pinterest'
  if (/Instagram/i.test(ua)) return 'Instagram'
  if (/FBAN|FBAV|FB_IAB/i.test(ua)) return 'Facebook'
  if (/iPhone|iPad|iPod/i.test(ua) && !/Safari\//i.test(ua)) return 'an in-app browser'
  if (/Android.*;\s*wv\)/i.test(ua)) return 'an in-app browser'
  return null
}

// Keep ?next= so the link lands back on the page you were trying to open.
function nextSuffix() {
  if (typeof window === 'undefined') return ''
  try {
    const raw = new URLSearchParams(window.location.search).get('next')
    if (!raw || !raw.startsWith('/') || raw.startsWith('//')) return ''
    return `?next=${encodeURIComponent(raw)}`
  } catch { return '' }
}

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)
  const [problem, setProblem] = useState('')
  const [inAppBrowser, setInAppBrowser] = useState(null)

  useEffect(() => {
    setInAppBrowser(detectInAppBrowser())
    // Already signed in? Go straight to the Studio.
    supabase.auth.getSession().then(({ data }) => {
      if (data?.session) window.location.href = '/kitchen'
    })
  }, [])

  async function sendLink(e) {
    e.preventDefault()
    setProblem('')
    const address = email.trim()
    if (!address) return
    setSending(true)
    const { error } = await supabase.auth.signInWithOtp({
      email: address,
      options: {
        shouldCreateUser: false, // never create an account from the Studio
        emailRedirectTo: `${window.location.origin}/auth/callback${nextSuffix()}`,
      },
    })
    setSending(false)
    // "Signups not allowed" (an address without an account) gets the same reply as success, so
    // the page doesn't reveal which addresses have accounts. Only real trouble is shown.
    if (error && !/signup|not allowed|not found/i.test(error.message || '')) {
      setProblem(/rate|too many|seconds/i.test(error.message || '')
        ? 'Please wait a minute before asking for another link.'
        : 'The link couldn’t be sent. Please try again.')
      return
    }
    setSent(true)
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="bg-white border-b border-stone-200">
        <div className="max-w-2xl mx-auto px-4 py-4 flex flex-col items-center gap-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/icon-192-transparent.png" alt="" width="96" height="96" className="w-24 h-24 shrink-0" />
          <span className="text-stone-900 text-2xl font-bold tracking-tight whitespace-nowrap">Chef Jen’s Studio</span>
        </div>
      </header>

      <main className="flex-1 flex items-start justify-center px-4 pt-6 pb-8">
        <div className="w-full max-w-sm">
          {inAppBrowser && (
            <div className="mb-5 bg-amber-50 border-2 border-amber-300 rounded-2xl px-4 py-3 text-sm text-amber-900">
              <p className="font-bold mb-1">📱 You’re inside {inAppBrowser}</p>
              <p className="leading-snug">Open this page in Safari (or your usual browser) before signing in, so the email link works.</p>
            </div>
          )}

          <div className="text-center mb-5">
            <h1 className="text-2xl font-bold text-stone-900">Welcome back</h1>
            <p className="text-stone-500 mt-1">Sign in to your Studio</p>
          </div>

          {sent ? (
            <div className="bg-white border border-stone-200 rounded-2xl p-5 text-center shadow-sm">
              <p className="text-3xl mb-2">📬</p>
              <p className="font-bold text-stone-900 mb-1">Check your email</p>
              <p className="text-sm text-stone-600 leading-relaxed">If this address can sign in to the Studio, a sign-in link is on its way. Open it on this device.</p>
              <button onClick={() => { setSent(false); setEmail('') }} className="mt-4 text-sm font-semibold text-orange-700 hover:underline">Use a different address</button>
            </div>
          ) : (
            <form onSubmit={sendLink}>
              <label htmlFor="studio-email" className="block text-xs font-bold uppercase tracking-wide text-stone-500 text-center mb-2">Email address</label>
              <input id="studio-email" type="email" autoComplete="email" inputMode="email" required
                value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com"
                className="w-full px-4 py-3.5 text-base border-2 border-stone-200 rounded-xl bg-white focus:outline-none focus:border-orange-400" />
              <button type="submit" disabled={sending || !email.trim()}
                className="w-full mt-3 px-4 py-3.5 rounded-xl bg-orange-600 text-white text-base font-semibold shadow-sm hover:bg-orange-700 disabled:opacity-50">
                {sending ? 'Sending…' : 'Email me a sign-in link'}
              </button>
              <p className="text-center text-xs text-stone-500 mt-2">No password — we email you a one-time link to click.</p>
              {problem && <p className="mt-3 px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700 text-center">{problem}</p>}
            </form>
          )}

          <p className="text-center text-xs text-stone-400 mt-6">Chef Jen’s Studio is a private workspace.</p>
        </div>
      </main>
    </div>
  )
}
