'use client'
// Chef Jen's Studio — Social Media Publishing (simplified design, Jan 2027). Bill's account only.
//
// Share Recipe → three choices, each its own screen:
//   Facebook  — 4:5 branded picture (title on/off) · Copy Caption – Full Recipe ·
//               Copy Caption – Featured Collection · Share Picture · Download Picture
//   Pinterest — 2:3 Pinterest picture with the title · Copy Title · Copy Description with Keywords ·
//               Copy Full Recipe URL · Share Picture · Download Picture
//   General   — Share Picture · Share Full Recipe
//
// Rules: every button does one thing. Picture buttons never touch the clipboard; copy buttons never
// share. Pictures and links are prepared before their buttons turn on, so every action runs straight
// from the tap (Safari only allows copying and the share sheet then). A confirmation shows only when
// copying really worked; otherwise the text is shown to copy by hand. The screen stays open.
// Shared switches on only when the individual recipe link is copied or shared — opening a screen
// or sharing a picture never makes a private recipe public. Featured is not touched.

import { useEffect, useRef, useState } from 'react'
import ShareSheet, { ShareOption } from './ShareSheet'
import { renderBranded } from '@/lib/share/titleOverlay'
import { loadImage, canvasFile, download, copyNow, sharePictureNow, shareLinkNow } from '@/lib/share/deliver'
import { caption, collectionCaption, pinterestDescriptionWithKeywords, preparedRecipeLink } from '@/lib/share/social'

const KEY = 'ownerShareShowTitle'
const readShowTitle = () => { try { return localStorage.getItem(KEY) !== 'false' } catch { return true } }

// The branded picture from this website (same address, so the title can be drawn on it).
function usePicture(recipe, { pinterest, showTitle }) {
  const [base, setBase] = useState(null)
  const [state, setState] = useState('loading') // loading | ready | failed
  const [view, setView] = useState(null)        // { url, file }

  async function load() {
    setState('loading')
    try {
      const img = await loadImage(`/api/share-picture?kind=recipe&id=${recipe.id}${pinterest ? '&format=pin' : ''}&t=${Date.now()}`)
      if (document.fonts?.load) { try { await document.fonts.load('bold 40px ui-serif') } catch {} }
      setBase(img); setState('ready')
    } catch { setBase(null); setState('failed') }
  }
  useEffect(() => { load() }, [recipe.id, pinterest])

  useEffect(() => {
    if (!base) { setView(null); return }
    let live = true
    setView(null) // buttons wait until the new picture is ready
    canvasFile(renderBranded(base, recipe.title, showTitle), pinterest ? 'Chef-Jen-Recipe-Pinterest.jpg' : 'Chef-Jen-Recipe.jpg').then((file) => {
      if (!live) return
      setView((old) => { if (old?.url) URL.revokeObjectURL(old.url); return { url: URL.createObjectURL(file), file } })
    })
    return () => { live = false }
  }, [base, showTitle, recipe.title])

  return { state, view, reload: load }
}

function Picture({ state, view, reload }) {
  if (state === 'failed') {
    return (
      <div className="rounded-xl bg-orange-50 border border-orange-200 p-3">
        <p className="text-sm text-orange-800">⚠️ The Chef Jen picture couldn’t be loaded. Check your connection and try again.</p>
        <button onClick={reload} className="mt-2 px-3 py-1.5 rounded-lg bg-orange-600 text-white text-sm font-semibold">Try Again</button>
      </div>
    )
  }
  if (!view) return <div className="h-72 flex items-center justify-center text-sm text-gray-500">Preparing the picture…</div>
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={view.url} alt="The picture that will be shared" className="w-full rounded-xl shadow" />
}

export default function OwnerPublishing({ recipe, supabase, onClose }) {
  const [screen, setScreen] = useState('menu') // menu | facebook | pinterest | general
  const [notice, setNotice] = useState(null)
  const [manual, setManual] = useState(null)   // text to copy by hand when copying failed
  const [webSlug, setWebSlug] = useState(undefined) // undefined = still looking
  const [showTitle, setShowTitle] = useState(true)
  const shared = useRef(false)

  useEffect(() => { setShowTitle(readShowTitle()) }, [])
  // The recipe's permanent address (if any), looked up once so its link is ready before any tap.
  useEffect(() => {
    let live = true
    supabase.from('personal_recipes').select('web_slug').eq('id', recipe.id).limit(1)
      .then(({ data }) => { if (live) setWebSlug(data?.[0]?.web_slug || null) }, () => { if (live) setWebSlug(null) })
    return () => { live = false }
  }, [recipe.id])
  const link = webSlug === undefined ? null : preparedRecipeLink(recipe, webSlug)

  // Shared ON, in the background, after the individual link has been copied or shared.
  function markShared() {
    if (shared.current) return
    shared.current = true
    supabase.from('personal_recipes').update({ sharing_enabled: true }).eq('id', recipe.id).eq('sharing_enabled', false)
      .then(() => {}, () => { shared.current = false })
  }

  const go = (s) => { setNotice(null); setManual(null); setScreen(s) }

  // One action each. Called straight from the tap — nothing is awaited before the copy starts.
  function copy(text, done, { individualLink = false } = {}) {
    setManual(null)
    copyNow(text).then((ok) => {
      if (ok) { setNotice(done); if (individualLink) markShared() }
      else { setNotice(null); setManual(text); if (individualLink) markShared() }
    })
  }
  function sharePicture(file) {
    setManual(null)
    sharePictureNow(file).then((how) => {
      if (how === 'shared') setNotice('Picture shared.')
      else if (how === 'cancelled') setNotice(null)
      else if (how === 'unavailable') setNotice('This browser can’t open a share sheet for pictures — use Download Picture.')
      else setNotice('The share sheet couldn’t open. Try again, or use Download Picture.')
    })
  }
  function savePicture(file) {
    setManual(null)
    download(file)
    setNotice('Picture downloaded.')
  }

  const fb = usePicture(recipe, { pinterest: false, showTitle })
  const pin = usePicture(recipe, { pinterest: true, showTitle: true })

  function toggleTitle() {
    const next = !showTitle
    setShowTitle(next)
    try { localStorage.setItem(KEY, String(next)) } catch {}
  }

  const Manual = manual ? (
    <div className="mx-4 mb-2 rounded-lg bg-red-50 border border-red-200 p-3">
      <p className="text-xs font-semibold text-red-800 mb-2">Copying didn’t work in this browser. Select the text below and copy it yourself:</p>
      <textarea readOnly value={manual} rows={Math.min(8, manual.split('\n').length + 1)}
        onFocus={(e) => e.target.select()} className="w-full text-xs text-gray-800 border border-gray-300 rounded p-2" />
    </div>
  ) : null

  const back = <ShareOption onClick={() => go('menu')}>← Back</ShareOption>

  if (screen === 'facebook') {
    return (
      <ShareSheet title="Facebook" subtitle={recipe.title} notice={notice} onClose={onClose} wide>
        <div className="p-4">
          <Picture {...fb} />
          <label className="mt-3 flex items-center justify-between text-sm font-semibold text-gray-800">
            Show Recipe Title
            <button type="button" role="switch" aria-checked={showTitle} onClick={toggleTitle}
              className={`w-12 h-7 rounded-full p-0.5 transition-colors ${showTitle ? 'bg-orange-500' : 'bg-gray-300'}`}>
              <span className={`block w-6 h-6 rounded-full bg-white shadow transition-transform ${showTitle ? 'translate-x-5' : ''}`} />
            </button>
          </label>
        </div>
        {Manual}
        <ShareOption onClick={() => copy(caption(recipe.title, link), 'Caption copied — full recipe link.', { individualLink: true })} disabled={!link}>
          📋 Copy Caption – Full Recipe
        </ShareOption>
        <ShareOption onClick={() => copy(collectionCaption(recipe.title), 'Caption copied — Featured Collection link.')}>
          📋 Copy Caption – Featured Collection
        </ShareOption>
        <ShareOption tone="orange" onClick={() => sharePicture(fb.view.file)} disabled={!fb.view}>📤 Share Picture</ShareOption>
        <ShareOption onClick={() => savePicture(fb.view.file)} disabled={!fb.view}>⬇️ Download Picture</ShareOption>
        {back}
      </ShareSheet>
    )
  }

  if (screen === 'pinterest') {
    return (
      <ShareSheet title="Pinterest" subtitle={recipe.title} notice={notice} onClose={onClose} wide>
        <div className="p-4"><Picture {...pin} /></div>
        {Manual}
        <ShareOption onClick={() => copy(recipe.title, 'Title copied.')}>📋 Copy Title</ShareOption>
        <ShareOption onClick={() => copy(pinterestDescriptionWithKeywords(recipe), 'Description with keywords copied.')}>📋 Copy Description with Keywords</ShareOption>
        <ShareOption onClick={() => copy(link, 'Full recipe URL copied.', { individualLink: true })} disabled={!link}>📋 Copy Full Recipe URL</ShareOption>
        <ShareOption tone="red" onClick={() => sharePicture(pin.view.file)} disabled={!pin.view}>📤 Share Picture</ShareOption>
        <ShareOption onClick={() => savePicture(pin.view.file)} disabled={!pin.view}>⬇️ Download Picture</ShareOption>
        {back}
      </ShareSheet>
    )
  }

  if (screen === 'general') {
    return (
      <ShareSheet title="General Sharing" subtitle={recipe.title} notice={notice} onClose={onClose}>
        {Manual}
        <ShareOption tone="orange" onClick={() => sharePicture(fb.view.file)} disabled={!fb.view}>
          🖼️ Share Picture{fb.view ? '' : ' (preparing…)'}
        </ShareOption>
        <ShareOption onClick={() => {
          setManual(null)
          shareLinkNow({ title: recipe.title, text: `${recipe.title} — Chef Jen approves ♥`, url: link }).then((how) => {
            if (how === 'shared') { setNotice('Recipe shared.'); markShared() }
            else if (how === 'cancelled') setNotice(null)
            else copy(link, 'No share sheet here — the recipe link is copied.', { individualLink: true })
          })
        }} disabled={!link}>📄 Share Full Recipe</ShareOption>
        {back}
      </ShareSheet>
    )
  }

  return (
    <ShareSheet title="Share Recipe" subtitle={recipe.title} notice={notice} onClose={onClose}>
      <ShareOption tone="blue" onClick={() => go('facebook')}>👍 Facebook</ShareOption>
      <ShareOption tone="red" onClick={() => go('pinterest')}>📌 Pinterest</ShareOption>
      <ShareOption onClick={() => go('general')}>📤 General Sharing</ShareOption>
    </ShareSheet>
  )
}
