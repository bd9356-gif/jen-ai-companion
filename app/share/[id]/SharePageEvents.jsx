'use client'
import { useEffect, useRef, useState } from 'react'
import MoreThanRecipesInvite from '@/components/MoreThanRecipesInvite'

export function RecipeShareView({ recipeId, recipeTitle }) {
  useEffect(() => {
    if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
      window.gtag('event', 'recipe_share_view', {
        recipe_id: recipeId,
        recipe_title: recipeTitle,
        page_location: window.location.href,
        page_path: window.location.pathname,
      })
    }
  }, [recipeId, recipeTitle])
  return null
}

export function LearnMoreButton({ recipeId, recipeTitle }) {
  const destinationUrl = 'https://mycompanionapps.com/recipes'

  function handleClick() {
    if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
      window.gtag('event', 'learn_more_click', {
        page_location: window.location.href,
        page_path: window.location.pathname,
        page_title: document.title,
        recipe_id: recipeId,
        recipe_title: recipeTitle,
        destination_url: destinationUrl,
      })
    }
  }

  return (
    <a
      href={destinationUrl}
      onClick={handleClick}
      className="inline-flex items-center gap-1.5 text-sm font-bold text-white bg-orange-600 px-4 py-1.5 rounded-full hover:bg-orange-700 transition-colors shadow-sm"
    >
      👩‍🍳 See More Recipes →
    </a>
  )
}

// Footer after the recipe (Nov 2026): one invitation — More Than Recipes, one button to the
// MyRecipe Companion product page. Replaces the earlier dinner-idea link, Facebook group
// invitation and Recipe Import Tip. GA4: myrecipe_homepage_click (more_than_recipes_footer).
// Beside the orange button: a small How to Import control (Dec 2, 2026) that opens the one
// How to Import This Recipe panel after the Ingredients and scrolls to it.
export function ShareFooter({ recipeId }) {
  return (
    <MoreThanRecipesInvite
      sourceType="recipe_share_page"
      params={{ recipe_id: recipeId }}
      beside={<BottomImportControl />}
    />
  )
}

function BottomImportControl() {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event('recipe-import:open'))}
      aria-label="How to Import this recipe"
      className="flex flex-col items-center justify-center gap-1 min-w-[56px] min-h-[44px] px-1 text-[12px] leading-tight font-semibold text-gray-900 hover:text-black"
    >
      <ImportIcon />
      <span className="text-center">How to<br />Import</span>
    </button>
  )
}

function ImportIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0 text-gray-700">
      <path d="M12 3v12" /><path d="m7 10 5 5 5-5" /><path d="M5 21h14" />
    </svg>
  )
}

// Shared recipe page choices (Dec 2, 2026). The recipe stays first; visitors get three choices:
// blue (a different recipe), black (how to import this one) and the orange footer (unchanged).
const MYRECIPE_HOME_URL = 'https://mycompanionapps.com/myrecipe'

function sendEvent(name, params) {
  if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
    window.gtag('event', name, { source_page: window.location.pathname, ...params })
  }
}

// Blue: below the description, above the Ingredients. Same size and shape as the orange button,
// in white with a blue border. Goes to the MyRecipe Companion homepage (not the collection).
// GA4: recipe_different_click (location top, destination myrecipe_homepage).
export function DifferentRecipeButton({ recipeId }) {
  return (
    <div className="mb-5 text-center px-2">
      <a
        href={MYRECIPE_HOME_URL}
        onClick={() => sendEvent('recipe_different_click', { location: 'top', destination: 'myrecipe_homepage', recipe_id: recipeId, transport_type: 'beacon' })}
        className="inline-flex items-center justify-center max-w-full min-h-[52px] px-5 py-3 rounded-2xl bg-white hover:bg-blue-50 border-2 border-blue-600 text-blue-600 text-[17px] leading-snug font-bold shadow-sm transition-colors"
        style={{ textWrap: 'balance' }}
      >
        Looking for a Different Recipe?&nbsp;→
      </a>
    </div>
  )
}

// Black: a small panel after the Ingredients, collapsed until tapped; opens right on the page.
// The bottom How to Import control opens this same panel and scrolls to it (if it's already
// open, it only scrolls). GA4: recipe_import_instructions_open, only when it opens, with
// trigger_location after_ingredients or bottom_import_control; recipe_import_discover_click
// for the Discover MyRecipe Companion link inside it.
export function ImportRecipePanel({ recipeId }) {
  const [open, setOpen] = useState(false)
  const openRef = useRef(false)
  const panelRef = useRef(null)
  const scrollAfterOpen = useRef(false)

  const setPanel = (next) => { openRef.current = next; setOpen(next) }
  const sendOpen = (trigger) => sendEvent('recipe_import_instructions_open', { location: 'after_ingredients', trigger_location: trigger, recipe_id: recipeId })

  const toggle = () => {
    if (!openRef.current) sendOpen('after_ingredients')
    setPanel(!openRef.current)
  }

  useEffect(() => {
    const onOpen = () => {
      if (!openRef.current) {
        sendOpen('bottom_import_control')
        scrollAfterOpen.current = true
        setPanel(true)
      } else {
        panelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }
    }
    window.addEventListener('recipe-import:open', onOpen)
    return () => window.removeEventListener('recipe-import:open', onOpen)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [recipeId])

  // Scroll once the steps are on the page, so the whole panel lands in view.
  useEffect(() => {
    if (open && scrollAfterOpen.current) {
      scrollAfterOpen.current = false
      panelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }, [open])

  return (
    <div ref={panelRef} className="mb-4 rounded-2xl border border-gray-200 bg-gray-100 text-gray-900 scroll-mt-4">
      <button
        type="button"
        onClick={toggle}
        aria-expanded={open}
        aria-controls="import-recipe-steps"
        className="w-full flex items-center gap-2 px-4 py-3 text-left text-sm font-semibold"
      >
        <ImportIcon />
        <span className="flex-1">How to Import This Recipe</span>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={`shrink-0 text-gray-600 transition-transform ${open ? 'rotate-180' : ''}`}>
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>
      {open && (
        <div id="import-recipe-steps" className="px-4 pb-4 text-sm text-gray-700 leading-relaxed">
          <p className="mb-3">Save this recipe to your favorite recipe app in three simple steps.</p>
          <ol className="space-y-2.5 mb-4">
            <li><span className="font-semibold text-gray-900">1. Copy the Recipe Link</span><br />Copy the link to this recipe.</li>
            <li><span className="font-semibold text-gray-900">2. Open Your Recipe App</span><br />Open your favorite recipe app that supports importing recipes from website links.</li>
            <li><span className="font-semibold text-gray-900">3. Import the Recipe</span><br />Paste the copied link into your app’s recipe import feature.</li>
          </ol>
          <p className="font-semibold text-gray-900">Don’t have a recipe app?</p>
          <a
            href={MYRECIPE_HOME_URL}
            onClick={() => sendEvent('recipe_import_discover_click', { location: 'import_instructions', destination: 'myrecipe_homepage', recipe_id: recipeId, transport_type: 'beacon' })}
            className="font-semibold text-orange-700 hover:underline"
          >
            Discover MyRecipe Companion&nbsp;→
          </a>
          <p className="text-gray-500 mt-0.5">More Than Recipes.</p>
        </div>
      )}
    </div>
  )
}
