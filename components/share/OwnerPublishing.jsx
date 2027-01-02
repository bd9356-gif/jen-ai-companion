'use client'
// Chef Jen's Studio — Social Media Publishing (Jan 2027). Bill's account only.
// The same three screens for recipes (kind 'recipe') and cooking questions (kind 'question'):
//   Facebook  — branded 4:5 picture · Copy Caption – Full Recipe/Question · Copy Caption – Featured
//               Collection · Share Picture · Download Picture · Mark as Posted
//   Pinterest — 2:3 picture · Copy Title · Copy Description with Keywords · Copy Full URL ·
//               Copy All Pinterest Details · Share Picture · Download Picture · Mark as Pinned
//   General   — Share Picture · Share Full Recipe/Question
//
// Rules: every button does one thing. Picture buttons never touch the clipboard; copy buttons never
// share. Pictures and links are prepared before their buttons turn on, so each action runs straight
// from the tap (Safari only allows copying and the share sheet then). A copy button turns green
// "✓ Copied!" only when copying really worked; otherwise the text is shown to copy by hand.
// Copying or sharing never changes the posting dates — only Mark as Posted / Mark as Pinned do.
// Shared switches on only when an individual recipe link is copied or shared (recipes only —
// questions have no Shared switch). Featured is never touched.

import { useEffect, useRef, useState } from 'react'
import ShareSheet, { ShareOption } from './ShareSheet'
import { renderBranded } from '@/lib/share/titleOverlay'
import { loadImage, canvasFile, download, copyNow, sharePictureNow, shareLinkNow } from '@/lib/share/deliver'
import {
  caption, collectionCaption, pinterestDescriptionWithKeywords, preparedRecipeLink,
  tipFacebookCaption, tipCollectionCaption, tipDescriptionWithKeywords, tipLink, tipQuestionText, pinterestAll,
} from '@/lib/share/social'
import { loadPostingDates, markPosting, shortDate } from '@/lib/share/postingDates'

const KEY = 'ownerShareShowTitle'
const readShowTitle = () => { try { return localStorage.getItem(KEY) !== 'false' } catch { return true } }
// Recipe picture style (Jan 2027): 'ribbon' = the photo above the Chef Jen's Kitchen ribbon
// (the everyday choice), 'photo' = the photo with the small watermark. Remembered on this device.
const STYLE_KEY = 'ownerSharePictureStyle'
const readStyle = () => { try { return localStorage.getItem(STYLE_KEY) === 'photo' ? 'photo' : 'ribbon' } catch { return 'ribbon' } }

function StyleChoice({ value, onChange }) {
  const opt = (v, label) => (
    <button type="button" onClick={() => onChange(v)} aria-pressed={value === v}
      className={`flex-1 text-sm font-semibold rounded-lg px-3 py-2 ${value === v ? 'bg-white text-orange-700 shadow-sm' : 'text-gray-600'}`}>{label}</button>
  )
  return (
    <div className="mb-3 flex gap-1 rounded-xl bg-gray-100 p-1" role="group" aria-label="Picture style">
      {opt('ribbon', 'With Kitchen Ribbon')}{opt('photo', 'Photo Only')}
    </div>
  )
}

// The branded picture from this website (same address, so a title can be drawn on recipe pictures).
function usePicture(src, { title, showTitle, name }) {
  const [base, setBase] = useState(null)
  const [state, setState] = useState('loading') // loading | ready | failed
  const [view, setView] = useState(null)        // { url, file }

  async function load() {
    setState('loading')
    try {
      const img = await loadImage(`${src}&t=${Date.now()}`)
      if (showTitle !== null && document.fonts?.load) { try { await document.fonts.load('bold 40px ui-serif') } catch {} }
      setBase(img); setState('ready')
    } catch { setBase(null); setState('failed') }
  }
  useEffect(() => { load() }, [src])

  useEffect(() => {
    if (!base) { setView(null); return }
    let live = true
    setView(null) // buttons wait until the new picture is ready
    canvasFile(renderBranded(base, title, !!showTitle), name).then((file) => {
      if (!live) return
      setView((old) => { if (old?.url) URL.revokeObjectURL(old.url); return { url: URL.createObjectURL(file), file } })
    })
    return () => { live = false }
  }, [base, showTitle, title])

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

// A copy button that turns green "✓ Copied!" for two seconds after a successful copy.
function CopyOption({ id, copiedId, onClick, disabled, children }) {
  if (copiedId === id) {
    return (
      <button disabled className="w-full text-left text-sm font-semibold px-4 py-3 border-t border-gray-100 bg-green-600 text-white">
        ✓ Copied!
      </button>
    )
  }
  return <ShareOption onClick={onClick} disabled={disabled}>{children}</ShareOption>
}

export default function OwnerPublishing({ kind = 'recipe', item, supabase, onClose, onPostingChange }) {
  const isRecipe = kind === 'recipe'
  const noun = isRecipe ? 'Recipe' : 'Question'
  const title = isRecipe ? item.title : tipQuestionText(item)

  const [screen, setScreen] = useState('menu') // menu | facebook | pinterest | general
  const [notice, setNotice] = useState(null)
  const [manual, setManual] = useState(null)   // text to copy by hand when copying failed
  const [copiedId, setCopiedId] = useState(null)
  const copiedTimer = useRef(null)
  const [webSlug, setWebSlug] = useState(isRecipe ? undefined : null) // recipes: permanent address lookup
  const [showTitle, setShowTitle] = useState(true)
  const [style, setStyle] = useState('ribbon')
  const [dates, setDates] = useState(null)     // { facebook, pinterest }
  const [marking, setMarking] = useState(null)
  const shared = useRef(false)

  useEffect(() => { setShowTitle(readShowTitle()); setStyle(readStyle()) }, [])
  function chooseStyle(v) { setStyle(v); try { localStorage.setItem(STYLE_KEY, v) } catch {} }
  useEffect(() => {
    let live = true
    if (isRecipe) {
      supabase.from('personal_recipes').select('web_slug').eq('id', item.id).limit(1)
        .then(({ data }) => { if (live) setWebSlug(data?.[0]?.web_slug || null) }, () => { if (live) setWebSlug(null) })
    }
    loadPostingDates(supabase, kind).then((map) => { if (live) setDates(map[item.id] || {}) })
    return () => { live = false; clearTimeout(copiedTimer.current) }
  }, [item.id])

  // The individual link, ready before any tap.
  const link = isRecipe ? (webSlug === undefined ? null : preparedRecipeLink(item, webSlug)) : tipLink(item)

  // Recipes: Shared ON, in the background, after the individual link has been copied or shared.
  function markShared() {
    if (!isRecipe || shared.current) return
    shared.current = true
    supabase.from('personal_recipes').update({ sharing_enabled: true }).eq('id', item.id).eq('sharing_enabled', false)
      .then(() => {}, () => { shared.current = false })
  }

  const go = (s) => { setNotice(null); setManual(null); setCopiedId(null); setScreen(s) }

  // One action each. Called straight from the tap — nothing is awaited before the copy starts.
  function copy(id, text, { individualLink = false } = {}) {
    setManual(null); setNotice(null)
    copyNow(text).then((ok) => {
      if (individualLink) markShared()
      if (ok) {
        setCopiedId(id)
        clearTimeout(copiedTimer.current)
        copiedTimer.current = setTimeout(() => setCopiedId(null), 2000)
      } else {
        setCopiedId(null); setManual(text)
      }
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
  async function mark(field) {
    setMarking(field); setManual(null)
    const saved = await markPosting(supabase, kind, item.id, field)
    setMarking(null)
    if (!saved) { setNotice('The date couldn’t be saved. Please try again.'); return }
    setDates(saved)
    onPostingChange?.(item.id, saved)
    setNotice(field === 'facebook' ? `Marked as posted on Facebook — ${shortDate(saved.facebook)}.` : `Marked as pinned — ${shortDate(saved.pinterest)}.`)
  }

  // Pictures: recipes get the title drawn on (switchable on Facebook); question pictures already
  // carry the question, so nothing is added.
  const fbSrc = `/api/share-picture?kind=${isRecipe ? 'recipe' : 'tip'}&id=${item.id}${isRecipe && style === 'ribbon' ? '&style=ribbon' : ''}`
  const fb = usePicture(fbSrc, { title, showTitle: isRecipe ? showTitle : null, name: isRecipe ? 'Chef-Jen-Recipe.jpg' : 'Chef-Jen-Question.jpg' })
  const pin = usePicture(`${fbSrc}&format=pin`, { title, showTitle: isRecipe ? true : null, name: isRecipe ? 'Chef-Jen-Recipe-Pinterest.jpg' : 'Chef-Jen-Question-Pinterest.jpg' })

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
  const dateLine = (field) => {
    const d = dates?.[field]
    if (dates === null) return 'Loading…'
    return d ? `${field === 'facebook' ? 'Last posted' : 'Pinned'} ${shortDate(d)}` : (field === 'facebook' ? 'No posting recorded' : 'Not recorded as pinned')
  }

  if (screen === 'facebook') {
    const fullCaption = isRecipe ? (link ? caption(item.title, link) : null) : tipFacebookCaption(item)
    const featuredCaption = isRecipe ? collectionCaption() : tipCollectionCaption(item)
    return (
      <ShareSheet title="Facebook" subtitle={title} notice={notice} onClose={onClose} wide>
        <div className="p-4">
          {isRecipe && <StyleChoice value={style} onChange={chooseStyle} />}
          <Picture {...fb} />
          {isRecipe && (
            <label className="mt-3 flex items-center justify-between text-sm font-semibold text-gray-800">
              Show Recipe Title
              <button type="button" role="switch" aria-checked={showTitle} onClick={toggleTitle}
                className={`w-12 h-7 rounded-full p-0.5 transition-colors ${showTitle ? 'bg-orange-500' : 'bg-gray-300'}`}>
                <span className={`block w-6 h-6 rounded-full bg-white shadow transition-transform ${showTitle ? 'translate-x-5' : ''}`} />
              </button>
            </label>
          )}
        </div>
        {Manual}
        <CopyOption id="fb-full" copiedId={copiedId} disabled={!fullCaption}
          onClick={() => copy('fb-full', fullCaption, { individualLink: true })}>📋 Copy Caption – Full {noun}</CopyOption>
        <CopyOption id="fb-featured" copiedId={copiedId}
          onClick={() => copy('fb-featured', featuredCaption)}>📋 Copy Caption – Featured Collection</CopyOption>
        <ShareOption tone="orange" onClick={() => sharePicture(fb.view.file)} disabled={!fb.view}>📤 Share Picture</ShareOption>
        <ShareOption onClick={() => savePicture(fb.view.file)} disabled={!fb.view}>⬇️ Download Picture</ShareOption>
        <ShareOption tone="blue" onClick={() => mark('facebook')} disabled={marking === 'facebook' || dates === null}>
          ✅ Mark as Posted <span className="font-normal text-gray-500">· {dateLine('facebook')}</span>
        </ShareOption>
        {back}
      </ShareSheet>
    )
  }

  if (screen === 'pinterest') {
    const description = isRecipe ? pinterestDescriptionWithKeywords(item) : tipDescriptionWithKeywords(item)
    return (
      <ShareSheet title="Pinterest" subtitle={title} notice={notice} onClose={onClose} wide>
        <div className="p-4">{isRecipe && <StyleChoice value={style} onChange={chooseStyle} />}<Picture {...pin} /></div>
        {Manual}
        <CopyOption id="pin-title" copiedId={copiedId} onClick={() => copy('pin-title', title)}>📋 Copy Title</CopyOption>
        <CopyOption id="pin-desc" copiedId={copiedId} onClick={() => copy('pin-desc', description)}>📋 Copy Description with Keywords</CopyOption>
        <CopyOption id="pin-url" copiedId={copiedId} disabled={!link}
          onClick={() => copy('pin-url', link, { individualLink: true })}>📋 Copy Full {noun} URL</CopyOption>
        <CopyOption id="pin-all" copiedId={copiedId} disabled={!link}
          onClick={() => copy('pin-all', pinterestAll(title, description, link), { individualLink: true })}>📋 Copy All Pinterest Details</CopyOption>
        <ShareOption tone="red" onClick={() => sharePicture(pin.view.file)} disabled={!pin.view}>📤 Share Picture</ShareOption>
        <ShareOption onClick={() => savePicture(pin.view.file)} disabled={!pin.view}>⬇️ Download Picture</ShareOption>
        <ShareOption tone="red" onClick={() => mark('pinterest')} disabled={marking === 'pinterest' || dates === null}>
          ✅ Mark as Pinned <span className="font-normal text-gray-500">· {dateLine('pinterest')}</span>
        </ShareOption>
        {back}
      </ShareSheet>
    )
  }

  if (screen === 'general') {
    return (
      <ShareSheet title="General Sharing" subtitle={title} notice={notice} onClose={onClose}>
        {Manual}
        <ShareOption tone="orange" onClick={() => sharePicture(fb.view.file)} disabled={!fb.view}>
          🖼️ Share Picture{fb.view ? '' : ' (preparing…)'}
        </ShareOption>
        <ShareOption onClick={() => {
          setManual(null)
          shareLinkNow({ title, text: isRecipe ? `${item.title} — Chef Jen approves ♥` : `${title} — Chef Jen’s answer`, url: link }).then((how) => {
            if (how === 'shared') { setNotice(`${noun} shared.`); markShared() }
            else if (how === 'cancelled') setNotice(null)
            else copy('gen-link', link, { individualLink: true })
          })
        }} disabled={!link}>📄 Share Full {noun}</ShareOption>
        {back}
      </ShareSheet>
    )
  }

  return (
    <ShareSheet title={isRecipe ? 'Share Recipe' : 'Share Cooking Question'} subtitle={title} notice={notice} onClose={onClose}>
      <ShareOption tone="blue" onClick={() => go('facebook')}>👍 Facebook <span className="font-normal text-gray-500">· {dateLine('facebook')}</span></ShareOption>
      <ShareOption tone="red" onClick={() => go('pinterest')}>📌 Pinterest <span className="font-normal text-gray-500">· {dateLine('pinterest')}</span></ShareOption>
      <ShareOption onClick={() => go('general')}>📤 General Sharing</ShareOption>
    </ShareSheet>
  )
}
