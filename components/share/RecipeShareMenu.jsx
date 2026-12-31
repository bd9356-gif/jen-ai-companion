'use client'
// Share for a recipe in Recipe Vaults.
//   Everyone (unchanged, as in the iPhone app): Share Picture (branded picture + caption),
//   Share Full Recipe, Share to Facebook (caption copied + Facebook's share window — the Mac has
//   no Facebook in its share menu).
//   Bill's account (simplified, Phase 1B — Dec 31 2026):
//     Facebook — Picture + Full Recipe Link · Picture + Collection Link
//     Pinterest — Share Pinterest Picture · Copy Title · Copy Description with Keywords · Copy Recipe URL
//     General Sharing — Share Picture · Share Full Recipe
//   Every recipe link comes from one rule, recipeLink() in lib/share/social.js.
// Wording and links come from lib/share/social.js. Nothing is stored.

import { useEffect, useRef, useState } from 'react'
import ShareSheet, { ShareOption } from './ShareSheet'
import OwnerPicturePreview from './OwnerPicturePreview'
import {
  isOwner, caption, pictureCaption, fullRecipeShare, brandedPictureAddress,
  pinterestCreateUrl, shortRecipeLink, recipeLink, collectionCaption, pinterestDescriptionWithKeywords,
} from '@/lib/share/social'
import { copyText, sharePicture, shareText, openWindow } from '@/lib/share/deliver'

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

function Section({ children }) {
  return <p className="px-4 pt-3 pb-1 text-[11px] font-bold uppercase tracking-wide text-gray-400 border-t border-gray-100 first:border-t-0">{children}</p>
}

export default function RecipeShareMenu({ recipe, user, supabase, onClose }) {
  const owner = isOwner(user)
  const [notice, setNotice] = useState(null)
  const [preview, setPreview] = useState(null)         // Bill: null | 'full' | 'collection' | 'general'
  const [link, setLink] = useState(undefined)          // the recipe's link (one rule); undefined = still looking
  const pictureRef = useRef(null)                      // prepared so the share sheet opens on the tap
  const [pictureState, setPictureState] = useState('loading')

  useEffect(() => {
    let live = true
    if (owner) recipeLink(supabase, recipe).then((l) => { if (live) setLink(l) })
    if (!owner) plainPictureFile(recipe).then((f) => { if (live) { pictureRef.current = f; setPictureState(f ? 'ready' : 'none') } })
    return () => { live = false }
  }, [recipe.id])

  const say = (msg) => setNotice(msg)

  // Sharing a recipe switches its Shared on (Phase 1 switch-over), so the link it sends works.
  // Only the recipe's owner can do this (database rules); nothing happens if it's already on.
  const shared = useRef(false)
  async function markShared() {
    if (shared.current) return
    shared.current = true
    try { await supabase.from('personal_recipes').update({ sharing_enabled: true }).eq('id', recipe.id).eq('sharing_enabled', false) } catch {}
  }
  const act = (fn) => async (...args) => { await markShared(); return fn(...args) }
  const ownerLink = async () => link || await recipeLink(supabase, recipe)

  // ── Everyone ──
  async function onSharePicture() {
    if (owner) { setPreview('general'); return }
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

  async function toFacebook() {
    // Customers: the Share Picture caption and Facebook's share window with the short recipe link.
    await copyText(pictureCaption(recipe))
    openWindow(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shortRecipeLink(recipe))}`)
    say('Caption copied — paste it into your post.')
  }

  // ── Bill: Pinterest ──
  async function toPinterest() {
    openWindow(pinterestCreateUrl({
      url: await ownerLink(),
      media: brandedPictureAddress(recipe.id),
      description: pinterestDescriptionWithKeywords(recipe),
    }))
    say('Pinterest opened in a new window — check the Pin, then publish it there.')
  }
  async function copyTitle() { await copyText(recipe.title); say('Title copied.') }
  async function copyDescription() { await copyText(pinterestDescriptionWithKeywords(recipe)); say('Description with keywords copied.') }
  async function copyUrl() { await copyText(await ownerLink()); say('Recipe URL copied.') }

  if (owner && preview) {
    const facebook = preview === 'full' || preview === 'collection'
    return <OwnerPicturePreview recipe={recipe} onClose={onClose} onBack={() => { setPreview(null); setNotice(null) }}
      title={preview === 'full' ? 'Picture + Full Recipe Link' : preview === 'collection' ? 'Picture + Collection Link' : 'Share Picture'}
      caption={facebook ? async () => preview === 'full' ? caption(recipe.title, await ownerLink()) : collectionCaption(recipe.title) : null}
      notice={notice} setNotice={setNotice} />
  }

  if (owner) {
    return (
      <ShareSheet title="Share Recipe" subtitle={recipe.title} notice={notice} onClose={onClose}>
        <Section>Facebook</Section>
        <ShareOption tone="blue" onClick={act(() => { setNotice(null); setPreview('full') })}>🖼️ Picture + Full Recipe Link</ShareOption>
        <ShareOption tone="blue" onClick={act(() => { setNotice(null); setPreview('collection') })}>🖼️ Picture + Collection Link</ShareOption>
        <Section>Pinterest</Section>
        <ShareOption tone="red" onClick={act(toPinterest)}>🖼️ Share Pinterest Picture</ShareOption>
        <ShareOption onClick={copyTitle}>📋 Copy Title</ShareOption>
        <ShareOption onClick={copyDescription}>📋 Copy Description with Keywords</ShareOption>
        <ShareOption onClick={act(copyUrl)}>📋 Copy Recipe URL</ShareOption>
        <Section>General Sharing</Section>
        <ShareOption tone="orange" onClick={act(onSharePicture)}>🖼️ Share Picture</ShareOption>
        <ShareOption onClick={act(onShareFullRecipe)}>📄 Share Full Recipe</ShareOption>
      </ShareSheet>
    )
  }

  return (
    <ShareSheet title="Share Recipe" subtitle={recipe.title} notice={notice} onClose={onClose}>
      <ShareOption tone="orange" onClick={act(onSharePicture)} disabled={pictureState === 'loading'}>
        🖼️ Share Picture{pictureState === 'loading' ? ' (preparing…)' : ''}
      </ShareOption>
      <ShareOption onClick={act(onShareFullRecipe)}>📄 Share Full Recipe</ShareOption>
      <ShareOption tone="blue" onClick={act(toFacebook)}>👍 Share to Facebook</ShareOption>
    </ShareSheet>
  )
}
