'use client'
// Share for a cooking tip (December 28, 2026) — the iPhone app's options for a Lesson:
// Share as Text, Share as Image, Share for Facebook, plus Share to Pinterest (Pinterest's own
// "create a Pin" page, filled in) and Copy Pinterest Details. Wording from lib/share/social.js
// (same as the app). Nothing is stored.

import { useEffect, useRef, useState } from 'react'
import ShareSheet, { ShareOption } from './ShareSheet'
import { tipShareText, tipFacebookCaption, tipPinterestDetails, tipPinterestDescription, tipLink, pinterestCreateUrl } from '@/lib/share/social'
import { tipPictureAddress } from '@/lib/tip_picture_url'
import { renderTipCard } from '@/lib/share/tipCard'
import { copyText, sharePicture, shareText, openWindow, loadImage, canvasFile } from '@/lib/share/deliver'

export default function TipShareMenu({ note, onClose }) {
  const [notice, setNotice] = useState(null)
  const cardRef = useRef(null)          // Share as Image picture, prepared so the share sheet opens on the tap
  const [cardReady, setCardReady] = useState(false)

  useEffect(() => {
    let live = true
    loadImage('/brand/chef-logo.png').catch(() => null)
      .then((logo) => canvasFile(renderTipCard(note, logo), 'Chef-Jen-Tip.jpg'))
      .then((file) => { if (live) { cardRef.current = file; setCardReady(true) } })
      .catch(() => {})
    return () => { live = false }
  }, [note.id])

  async function asText() {
    const how = await shareText({ title: note.title, text: tipShareText(note) })
    if (how === 'copied') setNotice('Tip copied.')
  }
  async function asImage() {
    if (!cardRef.current) return
    const how = await sharePicture(cardRef.current)
    if (how === 'downloaded') setNotice('Picture saved to Downloads.')
  }
  async function forFacebook() {
    await copyText(tipFacebookCaption(note))
    openWindow(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(tipLink(note))}`)
    setNotice('Caption copied — paste it into your post.')
  }
  function toPinterest() {
    openWindow(pinterestCreateUrl({ url: tipLink(note), media: tipPictureAddress(note, { format: 'pin' }), description: tipPinterestDescription(note) }))
    setNotice('Pinterest opened in a new window — check the Pin, then publish it there.')
  }
  async function copyPinterest() {
    await copyText(tipPinterestDetails(note))
    setNotice('Pin details copied — title, description, keywords and link.')
  }

  return (
    <ShareSheet title="Share Chef Jen Tip" subtitle={note.question || note.title} notice={notice} onClose={onClose}>
      <ShareOption onClick={asText}>📄 Share as Text</ShareOption>
      <ShareOption onClick={asImage} disabled={!cardReady}>🖼️ Share as Image{cardReady ? '' : ' (preparing…)'}</ShareOption>
      <ShareOption tone="blue" onClick={forFacebook}>👍 Share for Facebook</ShareOption>
      <ShareOption tone="red" onClick={toPinterest}>📌 Share to Pinterest</ShareOption>
      <ShareOption onClick={copyPinterest}>📝 Copy Pinterest Details</ShareOption>
    </ShareSheet>
  )
}
