'use client'
import { useEffect, useRef, useState } from 'react'
import MoreThanRecipesInvite, { KitchenComingSoonBanner } from '@/components/MoreThanRecipesInvite'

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
// Bottom of the recipe (Dec 2, 2026): a small How to Import control beside the orange button.
// Tapping it opens the import steps right below, on this page, and scrolls them into view;
// tapping again closes them. (The panel that used to sit under the Ingredients was removed.)
// GA4: recipe_import_instructions_open (trigger_location bottom_import_control), only when
// opening; recipe_import_discover_click for the Discover Chef Jen’s Kitchen link inside (was MyRecipe Companion until Dec 29, 2026).
export function ShareFooter({ recipeId }) {
  const [open, setOpen] = useState(false)
  const stepsRef = useRef(null)

  const toggle = () => {
    if (!open) sendEvent('recipe_import_instructions_open', { location: 'bottom', trigger_location: 'bottom_import_control', recipe_id: recipeId })
    setOpen(!open)
  }

  useEffect(() => {
    if (open) stepsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }, [open])

  return (
    <>
      <MoreThanRecipesInvite
        sourceType="recipe_share_page"
        params={{ recipe_id: recipeId }}
        main={<DifferentRecipeLink recipeId={recipeId} />}
        beside={
          <button
            type="button"
            onClick={toggle}
            aria-expanded={open}
            aria-controls="import-recipe-steps"
            className="flex flex-col items-center justify-center gap-1 min-w-[56px] min-h-[44px] px-1 text-[12px] leading-tight font-semibold text-gray-900 hover:text-black"
          >
            <ImportIcon />
            <span className="text-center">How to<br />Import</span>
          </button>
        }
      />
      {open && (
        <div ref={stepsRef} className="mt-6 mb-2 rounded-2xl border border-gray-200 bg-gray-100 scroll-mb-4">
          <ImportSteps recipeId={recipeId} />
        </div>
      )}
    </>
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
// blue (a different recipe), and at the bottom How to Import beside the orange button.
const KITCHEN_HOME = 'https://mycompanionapps.com/'   // Chef Jen's Kitchen home page (Dec 29, 2026; was /myrecipe)

function sendEvent(name, params) {
  if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
    window.gtag('event', name, { source_page: window.location.pathname, ...params })
  }
}

// Blue: below the description, above the Ingredients. Same size and shape as the orange button,
// in white with a blue border. Goes to Chef Jen's featured recipes on mycompanionapps.com/recipes
// (Dec 2026; until then the MyRecipe Companion homepage).
// GA4: recipe_different_click (location top, destination featured_recipes).
const FEATURED_RECIPES_URL = 'https://mycompanionapps.com/recipes'

// Under the recipe's description (Dec 23, 2026): the Chef Jen's Kitchen Coming Soon banner,
// so visitors see it without scrolling through the recipe. (Looking for a Different Recipe?
// moved to the bottom, beside How to Import.)
export function KitchenComingSoonTop({ recipeId }) {
  return (
    <div className="mb-5 flex justify-center px-2">
      <KitchenComingSoonBanner sourceType="recipe_share_page" params={{ recipe_id: recipeId }} />
    </div>
  )
}

export function DifferentRecipeButton({ recipeId }) {
  return (
    <div className="mb-5 text-center px-2">
      <DifferentRecipeLink recipeId={recipeId} />
    </div>
  )
}

// Same wording, look, link and GA4 event wherever it's shown.
export function DifferentRecipeLink({ recipeId }) {
  return (
      <a
        href={FEATURED_RECIPES_URL}
        onClick={() => sendEvent('recipe_different_click', { location: 'top', destination: 'featured_recipes', recipe_id: recipeId, transport_type: 'beacon' })}
        className="inline-flex items-center justify-center max-w-full min-h-[52px] px-5 py-3 rounded-2xl bg-white hover:bg-blue-50 border-2 border-blue-600 text-blue-600 text-[17px] leading-snug font-bold shadow-sm transition-colors"
        style={{ textWrap: 'balance' }}
      >
        Looking for a Different Recipe?&nbsp;→
      </a>
  )
}

// The import steps shown when How to Import is tapped.
function ImportSteps({ recipeId }) {
  return (
    <div id="import-recipe-steps" className="p-4 text-sm text-gray-700 leading-relaxed text-left">
      <p className="font-semibold text-gray-900 mb-1">How to Import This Recipe</p>
      <p className="mb-3">Save this recipe to your favorite recipe app in three simple steps.</p>
      <ol className="space-y-2.5 mb-4">
        <li><span className="font-semibold text-gray-900">1. Copy the Recipe Link</span><br />Copy the link to this recipe.</li>
        <li><span className="font-semibold text-gray-900">2. Open Your Recipe App</span><br />Open your favorite recipe app that supports importing recipes from website links.</li>
        <li><span className="font-semibold text-gray-900">3. Import the Recipe</span><br />Paste the copied link into your app’s recipe import feature.</li>
      </ol>
      <p className="font-semibold text-gray-900">Don’t have a recipe app?</p>
      <a
        href={KITCHEN_HOME}
        onClick={() => sendEvent('recipe_import_discover_click', { location: 'import_instructions', destination: 'kitchen_homepage', recipe_id: recipeId, transport_type: 'beacon' })}
        className="font-semibold text-orange-700 hover:underline"
      >
        Discover Chef Jen’s Kitchen&nbsp;→
      </a>
      <p className="text-gray-500 mt-0.5">Your AI Cooking Companion.</p>
    </div>
  )
}
