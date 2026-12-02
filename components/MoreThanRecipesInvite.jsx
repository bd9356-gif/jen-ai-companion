'use client'

// One invitation after a shared recipe or Chef Jen tip (Nov 2026): what the visitor came for
// comes first; then one button (Visit MyRecipe Companion →) with one
// supporting line beneath it, one destination — the MyRecipe Companion
// product page (same tab). Same design and wording on recipe and tip pages.
// GA4: myrecipe_homepage_click with cta_location more_than_recipes_footer and the page type
// (source_type) plus the recipe or tip id, so recipe → product and tip → product can be compared.
// Shared recipe pages also show the same button near the top (Dec 2026), below the description
// and above the Ingredients: placement="top" sends cta_location above_ingredients, so top and
// bottom clicks can be compared. One click sends one event.

const MYRECIPE_HOME_URL = 'https://mycompanionapps.com/myrecipe'

export default function MoreThanRecipesInvite({ sourceType, params = {}, placement = 'footer' }) {
  const top = placement === 'top'
  function handleClick() {
    if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
      window.gtag('event', 'myrecipe_homepage_click', {
        source_type: sourceType,
        source_page: window.location.pathname,
        page_location: window.location.href,
        destination_url: MYRECIPE_HOME_URL,
        transport_type: 'beacon',
        ...params,
        cta_location: top ? 'above_ingredients' : 'more_than_recipes_footer',
      })
    }
  }

  const Wrapper = top ? 'div' : 'footer'
  return (
    <Wrapper className={top ? 'mb-5 text-center px-2' : 'mt-10 pt-8 border-t border-gray-200 text-center px-2'}>
      {/* Button first, then the one supporting line (Nov 2026). The label may wrap to two
          balanced lines on a phone; "for You →" always stays together. */}
      <a
        href={MYRECIPE_HOME_URL}
        onClick={handleClick}
        className="inline-flex items-center justify-center max-w-full min-h-[52px] px-5 py-3 rounded-2xl bg-orange-600 hover:bg-orange-700 text-white text-[17px] leading-snug font-bold shadow-md transition-colors"
        style={{ textWrap: 'balance' }}
      >
        Visit MyRecipe Companion&nbsp;→
      </a>
      <p className="text-[16px] text-gray-600 leading-relaxed mt-4 max-w-md mx-auto">
        Your AI Kitchen Assistant
      </p>
    </Wrapper>
  )
}
