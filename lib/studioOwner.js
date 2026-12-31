// Chef Jen's Studio owner (Jan 2027). The Studio is Bill's private business system: his signed-in
// account ID — not Apple, RevenueCat or any consumer plan — decides access, and his account is never
// held to consumer limits (recipes, imports, AI photos, recipe helpers, Chef Jennifer). Other
// accounts keep exactly the plan they have. Server cost safeguards (per-minute rate limits on the
// AI services) still apply to everyone.

export const OWNER_USER_ID = '7f021ea0-eade-4a67-8dfb-fb62aa56ec0e' // Bill's account (not a secret)

export const isStudioOwner = (userId) => String(userId || '').toLowerCase() === OWNER_USER_ID

/** The plan to apply: always 'pro' for the Studio owner; otherwise the account's active plan. */
export function tierFor(userId, subData) {
  if (isStudioOwner(userId)) return 'pro'
  return (subData?.tier && subData?.expires_at && new Date(subData.expires_at) > new Date()) ? subData.tier : 'free'
}
