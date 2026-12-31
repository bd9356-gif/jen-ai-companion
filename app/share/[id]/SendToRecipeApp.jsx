'use client'
// Send to Recipe App (Jan 2027) — same button as on mycompanionapps.com recipe pages. Opens the
// phone's share menu with ONLY the recipe's clean address (its permanent mycompanionapps.com page
// when it has one, otherwise this page's short link recipe.mycompanionapps.com/r/<code>) — no
// Facebook tracking codes or redirect wrappers — so recipe apps appear and import it wherever the
// page was opened. Computers: the link is copied. GA4: recipe_send_to_app (method share | copy).
import { useState } from 'react'

export default function SendToRecipeApp({ url, recipeId }) {
  const [note, setNote] = useState(null)
  const [manual, setManual] = useState(false)
  const track = (method) => {
    if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
      window.gtag('event', 'recipe_send_to_app', { method, recipe_id: recipeId, page_path: window.location.pathname })
    }
  }
  function send() {
    setNote(null); setManual(false)
    const touch = window.matchMedia?.('(pointer: coarse)').matches
    const canShare = !!navigator.share && (navigator.canShare?.({ url }) ?? true)
    if (touch && canShare) {
      navigator.share({ url }).then(() => track('share'), () => {})
      return
    }
    try {
      navigator.clipboard.writeText(url).then(() => { track('copy'); setNote('Link copied — paste it into your recipe app’s import.') }, () => setManual(true))
    } catch { setManual(true) }
  }
  return (
    <div className="text-center mb-5">
      <button type="button" onClick={send}
        className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-2.5 rounded-2xl border-2 border-orange-600 bg-white text-orange-700 text-base font-bold">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3v12" /><path d="m7 8 5-5 5 5" /><path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6" /></svg>
        Send to Recipe App
      </button>
      {note && <p className="text-[13px] text-green-700 mt-2">{note}</p>}
      {manual && <p className="text-[13px] text-gray-600 mt-2 break-all">Copy this link into your recipe app’s import:<br /><strong>{url}</strong></p>}
    </div>
  )
}
