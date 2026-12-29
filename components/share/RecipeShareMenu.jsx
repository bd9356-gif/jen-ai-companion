'use client'
// Share for a recipe in Recipe Vaults (December 28, 2026) — the iPhone app's options.
//   Everyone: Share Picture (branded picture + caption), Share Full Recipe, Share to Facebook
//   (caption copied + Facebook's share window with the recipe link — the Mac has no Facebook in
//   its share menu).
//   Bill's account only (as in the app): Share Picture opens the Picture Preview (title on/off),
//   Copy Post – Kitchen Link, Copy Post – Full Recipe Link, Copy Post – Recipe Page Link (Dec 29),
//   Share to Pinterest, Copy Pinterest Details.
// Wording and links come from lib/share/social.js (same as the app). Nothing is stored.

import { useEffect, useRef, useState } from 'react'
import ShareSheet, { ShareOption } from './ShareSheet'
import OwnerPicturePreview from './OwnerPicturePreview'
import {
  isOwner, caption, KITCHEN_LINK, pinterestDetails, pinterestDescription, pictureCaption,
  fullRecipeShare, brandedPictureAddress, publishedLink, pinterestCreateUrl, shortRecipeLink,
} from '@/lib/share/social'
import { copyText, sharePicture, shareText, openWindow } from '@/lib/share/deliver'

const COPIED = 'Post copied — paste it into Facebook or Pinterest.'
const NOT_PUBLISHED = 'This recipe isn’t published on the website yet. Use Kitchen Link.'

async function plainPictureFile(recipe) {
  // the branded picture (logo); otherwise the recipe photo — as the app does for everyone
  for (const src of [`/api/share-picture?kind=recipe&id=${recipe.id}`, recipe.photo_url]) {
    if (!src || (!src.startsWith('/') && !src.startsWith('http'))) continue
    try {
      const res = await fetch(src, { cache: 'no-store' })
      const type = res.headers.get('content-type') || ''
      if (res.ok && type.startsWith('image/')) return new File([await res.blob()], 'Chef-Jen-Recipe.jpg', { type })
    } catch {}
  }
  return null
}

export default function RecipeShareMenu({ recipe, user, supabase, onClose }) {
  const owner = isOwner(user)
  const [notice, setNotice] = useState(null)
  const [preview, setPreview] = useState(false)
  const [link, setLink] = useState(undefined)          // undefined = still looking; null = not published
  const pictureRef = useRef(null)                      // prepared so the share sheet opens on the tap
  const [pictureState, setPictureState] = useState('loading')

  useEffect(() => {
    let live = true
    publishedLink(supabase, recipe.id).then((l) => { if (live) setLink(l) })
    if (!owner) plainPictureFile(recipe).then((f) => { if (live) { pictureRef.current = f; setPictureState(f ? 'ready' : 'none') } })
    return () => { live = false }
  }, [recipe.id])

  const say = (msg) => setNotice(msg)

  async function onSharePicture() {
    if (owner) { setPreview(true); return }
    const text = pictureCaption(recipe)
    const file = pictureRef.current || await plainPictureFile(recipe)
    await copyText(text)
    if (!file) { say('The picture couldn’t be loaded. The caption is copied.'); return }
    const how = await sharePicture(file, text)
    say(how === 'downloaded' ? 'Picture saved to Downloads. Caption copied — paste it into your post.' : 'Caption copied — paste it into your post.')
  }

  async function onShareFullRecipe() {
    const how = await shareText(fullRecipeShare(recipe))
    if (how === 'copied') say('Recipe link copied.')
  }

  async function copyKitchenPost() { await copyText(caption(recipe.title, KITCHEN_LINK)); say(COPIED) }
  async function copyFullPost() {
    const l = link === undefined ? await publishedLink(supabase, recipe.id) : link
    if (!l) { say(NOT_PUBLISHED); return }
    await copyText(caption(recipe.title, l)); say(COPIED)
  }
  // Copy Post – Recipe Page Link (Dec 29, 2026): the caption with the short recipe page link
  // (recipe.mycompanionapps.com/r/<code>), which opens the full recipe with its How to Import steps.
  async function copyRecipePagePost() { await copyText(caption(recipe.title, shortRecipeLink(recipe))); say(COPIED) }
  // Pinterest (website, Dec 28 2026): the recipe's page on mycompanionapps.com when published;
  // otherwise its full recipe page here (recipe.mycompanionapps.com/r/<code>), so every Pin leads
  // to the whole recipe. (The app still uses the Kitchen link when not published.)
  const pinterestLink = () => link || shortRecipeLink(recipe)
  async function copyPinterest() {
    await copyText(pinterestDetails(recipe, pinterestLink()))
    say('Pinterest details copied — title, description, keywords and link.')
  }
  async function toFacebook() {
    // Bill: his post caption with the full recipe link (or Kitchen link); everyone else: the
    // Share Picture caption. Facebook's window shows the link with its preview picture.
    const l = link === undefined ? await publishedLink(supabase, recipe.id) : link
    const text = owner ? caption(recipe.title, l || KITCHEN_LINK) : pictureCaption(recipe)
    await copyText(text)
    openWindow(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(owner && l ? l : shortRecipeLink(recipe))}`)
    say('Caption copied — paste it into your post.')
  }
  function toPinterest() {
    openWindow(pinterestCreateUrl({
      url: pinterestLink(),
      media: brandedPictureAddress(recipe.id),
      description: `${recipe.title} — ${pinterestDescription(recipe)}`,
    }))
    say('Pinterest opened in a new window — check the Pin, then publish it there.')
  }

  if (preview) {
    return <OwnerPicturePreview recipe={recipe} link={link} onClose={onClose} onBack={() => setPreview(false)}
      actions={{ copyKitchenPost, copyFullPost, copyRecipePagePost, copyPinterest, toPinterest, toFacebook }} notice={notice} setNotice={setNotice} />
  }

  return (
    <ShareSheet title="Share Recipe" subtitle={recipe.title} notice={notice} onClose={onClose}>
      <ShareOption tone="orange" onClick={onSharePicture} disabled={!owner && pictureState === 'loading'}>
        🖼️ Share Picture{!owner && pictureState === 'loading' ? ' (preparing…)' : ''}
      </ShareOption>
      <ShareOption onClick={onShareFullRecipe}>📄 Share Full Recipe</ShareOption>
      <ShareOption tone="blue" onClick={toFacebook}>👍 Share to Facebook</ShareOption>
      {owner && (
        <>
          <ShareOption onClick={copyKitchenPost}>📋 Copy Post – Kitchen Link</ShareOption>
          <ShareOption onClick={copyFullPost} disabled={link === undefined}>📋 Copy Post – Full Recipe Link</ShareOption>
          <ShareOption onClick={copyRecipePagePost}>📋 Copy Post – Recipe Page Link</ShareOption>
          <ShareOption tone="red" onClick={toPinterest} disabled={link === undefined}>📌 Share to Pinterest</ShareOption>
          <ShareOption onClick={copyPinterest} disabled={link === undefined}>📝 Copy Pinterest Details</ShareOption>
        </>
      )}
    </ShareSheet>
  )
}
