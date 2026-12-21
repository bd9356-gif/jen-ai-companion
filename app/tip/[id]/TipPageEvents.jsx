'use client'
import { useEffect } from 'react'
import MoreThanRecipesInvite from '@/components/MoreThanRecipesInvite'

function track(name, params) {
  if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
    window.gtag('event', name, {
      page_location: window.location.href,
      page_path: window.location.pathname,
      transport_type: 'beacon',
      ...params,
    })
  }
}

export function TipShareView({ tipId, tipTitle }) {
  useEffect(() => { track('tip_share_view', { tip_id: tipId, tip_title: tipTitle }) }, [tipId, tipTitle])
  return null
}

// Footer after the tip (Nov 2026): the same single invitation as the shared-recipe page —
// More Than Recipes, one button to the MyRecipe Companion product page. Replaces the earlier
// three links (more tips, dinner idea, Facebook group). GA4: myrecipe_homepage_click.
export function TipFooter({ tipId }) {
  return <MoreThanRecipesInvite sourceType="tip_share_page" params={{ tip_id: tipId }} />
}

// Blue (Dec 2026): below the question, above Chef Jen's answer. Same size and shape as the
// shared recipe page's "Looking for a Different Recipe?" button. Goes to the Featured Questions
// page on mycompanionapps.com/tips. GA4: tip_more_answers_click (location top).
const FEATURED_QUESTIONS_URL = 'https://mycompanionapps.com/tips'

export function MoreAnswersButton({ tipId }) {
  return (
    <div className="mb-5 text-center px-2">
      <a
        href={FEATURED_QUESTIONS_URL}
        onClick={() => track('tip_more_answers_click', { location: 'top', destination: 'featured_questions', tip_id: tipId })}
        className="inline-flex items-center justify-center max-w-full min-h-[52px] px-5 py-3 rounded-2xl bg-white hover:bg-blue-50 border-2 border-blue-600 text-blue-600 text-[17px] leading-snug font-bold shadow-sm transition-colors"
        style={{ textWrap: 'balance' }}
      >
        Looking for More Cooking Answers?&nbsp;→
      </a>
    </div>
  )
}
