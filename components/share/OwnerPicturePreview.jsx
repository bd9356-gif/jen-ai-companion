'use client'
// Picture Preview (Bill's account) — the branded picture (food photo + Chef Jen logo) with the
// recipe title added on top, Show Recipe Title on/off (remembered, on by default, like the app).
// Phase 1B (Dec 31 2026): opened from Facebook (Picture + Full Recipe Link / Picture + Collection
// Link — with a ready-to-paste caption) or General Sharing (Share Picture, no caption).
// Facebook ignores text handed to it by apps, so the caption is copied for pasting.
// Share stays off unless the branded picture loaded, so a picture without the logo can't be posted.

import { useEffect, useState } from 'react'
import ShareSheet, { ShareOption } from './ShareSheet'
import { renderBranded } from '@/lib/share/titleOverlay'
import { loadImage, canvasFile, sharePicture, download, copyText, openWindow } from '@/lib/share/deliver'

const KEY = 'ownerShareShowTitle'
const readShowTitle = () => { try { return localStorage.getItem(KEY) !== 'false' } catch { return true } }

export default function OwnerPicturePreview({ recipe, title = 'Picture Preview', caption = null, onClose, onBack, notice, setNotice }) {
  const [base, setBase] = useState(null)
  const [state, setState] = useState('loading')       // loading | ready | failed
  const [showTitle, setShowTitle] = useState(true)
  const [view, setView] = useState(null)              // { url, file }

  async function load() {
    setState('loading')
    try {
      const img = await loadImage(`/api/share-picture?kind=recipe&id=${recipe.id}&t=${Date.now()}`)
      if (document.fonts?.load) { try { await document.fonts.load('bold 40px ui-serif') } catch {} }
      setBase(img); setState('ready')
    } catch { setBase(null); setState('failed') }
  }
  useEffect(() => { setShowTitle(readShowTitle()); load() }, [recipe.id])

  useEffect(() => {
    if (!base) { setView(null); return }
    let live = true
    const canvas = renderBranded(base, recipe.title, showTitle)
    canvasFile(canvas, 'Chef-Jen-Recipe.jpg').then((file) => {
      if (!live) return
      setView((old) => { if (old?.url) URL.revokeObjectURL(old.url); return { url: URL.createObjectURL(file), file } })
    })
    return () => { live = false }
  }, [base, showTitle, recipe.title])

  function toggle() {
    const next = !showTitle
    setShowTitle(next)
    try { localStorage.setItem(KEY, String(next)) } catch {}
  }

  // Facebook modes: copy the caption first (on the tap, so the clipboard allows it).
  async function copyCaption() {
    if (!caption) return false
    await copyText(await caption())
    return true
  }
  async function share() {
    if (!view?.file) return
    const copied = await copyCaption()
    const how = await sharePicture(view.file)
    if (how === 'downloaded') setNotice(copied ? 'Picture saved to Downloads. Caption copied — paste it into your post.' : 'Picture saved to Downloads.')
    else if (copied) setNotice('Caption copied — paste it into your Facebook post.')
  }
  async function save() {
    if (!view?.file) return
    const copied = await copyCaption()
    download(view.file)
    setNotice(copied ? 'Picture saved to Downloads. Caption copied — paste it into your post.' : 'Picture saved to Downloads.')
  }

  return (
    <ShareSheet title={title} subtitle={recipe.title} notice={notice} onClose={onClose} wide>
      <div className="p-4 border-t-0">
        {state === 'loading' && <div className="h-72 flex items-center justify-center text-sm text-gray-500">Preparing the picture…</div>}
        {state === 'failed' && (
          <div className="rounded-xl bg-orange-50 border border-orange-200 p-3">
            <p className="text-sm text-orange-800">⚠️ The Chef Jen picture couldn’t be loaded, so the logo is missing. Check your connection and try again.</p>
            <button onClick={load} className="mt-2 px-3 py-1.5 rounded-lg bg-orange-600 text-white text-sm font-semibold">Try Again</button>
          </div>
        )}
        {state === 'ready' && view && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={view.url} alt={recipe.title} className="w-full rounded-xl shadow" />
        )}
        <label className="mt-3 flex items-center justify-between text-sm font-semibold text-gray-800">
          Show Recipe Title
          <button type="button" role="switch" aria-checked={showTitle} onClick={toggle}
            className={`w-12 h-7 rounded-full p-0.5 transition-colors ${showTitle ? 'bg-orange-500' : 'bg-gray-300'}`}>
            <span className={`block w-6 h-6 rounded-full bg-white shadow transition-transform ${showTitle ? 'translate-x-5' : ''}`} />
          </button>
        </label>
      </div>
      {caption && (
        <ShareOption onClick={async () => { await copyCaption(); setNotice('Caption copied — paste it into your Facebook post.') }}>📋 Copy Caption</ShareOption>
      )}
      <ShareOption tone="orange" onClick={share} disabled={!view?.file}>📤 Share Picture{caption ? ' + Copy Caption' : ''}</ShareOption>
      <ShareOption onClick={save} disabled={!view?.file}>⬇️ Download Picture{caption ? ' + Copy Caption' : ''}</ShareOption>
      {caption && (
        <ShareOption tone="blue" onClick={() => openWindow('https://www.facebook.com/')}>👍 Open Facebook</ShareOption>
      )}
      <ShareOption onClick={onBack}>← Back to Share options</ShareOption>
    </ShareSheet>
  )
}
