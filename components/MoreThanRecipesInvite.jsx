'use client'

// One invitation after a shared recipe or Chef Jen tip (Dec 2026): what the visitor came for
// comes first; then the Chef Jen's Kitchen Coming Soon banner (two lines, the whole banner one
// link to mycompanionapps.com, same tab). Same design and wording on recipe and tip pages, and
// the same as the banner on mycompanionapps.com/recipes and /tips. (Until Dec 2026 this was a
// "Visit MyRecipe Companion →" button to the MyRecipe product page.)
// GA4: kitchen_homepage_click with cta_location more_than_recipes_footer and the page type
// (source_type) plus the recipe or tip id.

const KITCHEN_HOME_URL = 'https://mycompanionapps.com'

// The Coming Soon banner on its own (Dec 23, 2026: shared recipe pages show it right under the
// recipe's description). Same wording, look, link and GA4 event as in the footer.
export function KitchenComingSoonBanner({ sourceType, params = {} }) {
  function handleClick() {
    if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
      window.gtag('event', 'kitchen_homepage_click', {
        cta_location: 'more_than_recipes_footer',
        source_type: sourceType,
        source_page: window.location.pathname,
        page_location: window.location.href,
        destination_url: KITCHEN_HOME_URL,
        transport_type: 'beacon',
        ...params,
      })
    }
  }

  // Same wording and look as the Coming Soon banner on mycompanionapps.com/recipes and /tips.
  return (
    <a
      href={KITCHEN_HOME_URL}
      onClick={handleClick}
      className="block max-w-[440px] w-full rounded-2xl border-[1.5px] border-[#E8590C] bg-[#FFF8EF] px-5 py-3 text-center no-underline shadow-sm"
    >
      {/* Launched (Jan 2027): was "Coming Soon — Chef Jen's Kitchen / Come explore the future of home cooking". */}
      <span className="block text-[17px] leading-snug font-extrabold text-[#C8401A]">
        <span className="whitespace-nowrap">Chef Jen&rsquo;s Kitchen</span>
      </span>
      <span className="block text-[14px] leading-snug text-gray-700 mt-0.5">
        Just imagine what you and Chef Jen could create together.
      </span>
      <span className="block text-[15px] leading-snug font-bold text-[#C8401A] mt-1.5">
        Discover Chef Jen&rsquo;s Kitchen&nbsp;→
      </span>
    </a>
  )
}

// `beside` (optional): a small secondary control shown next to the banner (shared recipe pages
// put How to Import there). Without it the banner is centered on its own.
// `main` (optional): shown in place of the Coming Soon banner (Dec 23, 2026: shared recipe pages
// put Looking for a Different Recipe? here, since the banner moved up under the description).
export default function MoreThanRecipesInvite({ sourceType, params = {}, beside = null, main = null }) {
  const banner = main ?? <KitchenComingSoonBanner sourceType={sourceType} params={params} />

  return (
    <footer className="mt-10 pt-8 border-t border-gray-200 text-center px-2">
      {beside ? (
        // Shared recipe pages: on a phone the small control sits just above the banner; on wider
        // screens it's on the left, the banner on the right.
        <div className="flex flex-col items-center gap-y-4 sm:grid sm:grid-cols-[auto_minmax(0,1fr)] sm:items-center sm:gap-x-5 max-w-[560px] mx-auto">
          <div className="flex justify-center">{beside}</div>
          <div className="w-full flex justify-center">{banner}</div>
        </div>
      ) : (
        <div className="flex justify-center">{banner}</div>
      )}
    </footer>
  )
}
