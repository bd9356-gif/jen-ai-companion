'use client'
// Safety net (Phase 1 switch-over): GA4 event recipe_unavailable_view when an old link opens a
// recipe that isn't Shared. recipe_ref = the recipe's short code (first 8 of its id, as in /r/<code>),
// so Bill can find it in /admin, switch Shared on, and the same link works again.
import { useEffect } from 'react'

export default function UnavailableEvent({ recipeRef }) {
  useEffect(() => {
    if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
      window.gtag('event', 'recipe_unavailable_view', { recipe_ref: recipeRef || '', page_path: window.location.pathname })
    }
  }, [recipeRef])
  return null
}
