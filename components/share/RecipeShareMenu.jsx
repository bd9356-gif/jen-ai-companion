'use client'
// Share for a recipe in Recipe Vaults.
//   Everyone (unchanged, as in the iPhone app): Share Picture (branded picture + caption),
//   Share Full Recipe, Share to Facebook (caption copied + Facebook's share window — the Mac has
//   no Facebook in its share menu).
//   Bill's account: Social Media Publishing (components/share/OwnerPublishing.jsx, Jan 2027) —
//     Facebook, Pinterest and General Sharing screens; every button does one thing.
// Wording and links come from lib/share/social.js. Nothing is stored.

import { useEffect, useRef, useState } from 'react'
import ShareSheet, { ShareOption } from './ShareSheet'
import OwnerPublishing from './OwnerPublishing'
import { isOwner, pictureCaption, fullRecipeShare, shortRecipeLink } from '@/lib/share/social'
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

export default function RecipeShareMenu({ recipe, user, supabase, onClose, onPostingChange }) {
  const owner = isOwner(user)
  const [notice, setNotice] = useState(null)
  const pictureRef = useRef(null)                      // prepared so the share sheet opens on the tap
  const [pictureState, setPictureState] = useState('loading')

  useEffect(() => {
    let live = true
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
  // The action starts straight from the tap (Safari only allows the share sheet then); Shared is
  // switched on alongside it, not before it.
  const act = (fn) => (...args) => { const result = fn(...args); markShared(); return result }

  // ── Everyone ──
  async function onSharePicture() {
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

  // Bill: Social Media Publishing — Facebook, Pinterest and General Sharing screens (Jan 2027).
  if (owner) return <OwnerPublishing kind="recipe" item={recipe} supabase={supabase} onClose={onClose} onPostingChange={onPostingChange} />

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
