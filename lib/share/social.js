// Sharing wording for the MyRecipe Companion website (December 28, 2026).
// Ported line for line from the iPhone app (RecipeDetailView.swift: SocialPost, OwnerAccount,
// shareRecipe, sharePicture; LibraryView.swift: FacebookTipFormatter, shareText) so captions,
// Pinterest details and links come out exactly as the app makes them. Change both together.

export const OWNER_USER_ID = '7f021ea0-eade-4a67-8dfb-fb62aa56ec0e'   // Bill's account (not a secret)
export const KITCHEN_LINK = 'https://mycompanionapps.com/'
const SITE = 'https://recipe.mycompanionapps.com'

export const isOwner = (user) => !!user?.id && String(user.id).toLowerCase() === OWNER_USER_ID

const chars = (s) => Array.from(s || '')
const trimWS = (s) => (s || '').trim()

// ── Recipes ────────────────────────────────────────────────────────────────

/** The standard caption (Dec 27 order): call to action and link first, then brand and title. */
export function caption(title, link) {
  const action = link === KITCHEN_LINK ? 'Find this recipe in Creations 👇' : 'View the full recipe 👇'
  // Studio Facebook screen (Jan 2027): a blank line between the link and the brand lines.
  return `${action}\n${link}\n\n❤️ Chef Jen’s Kitchen\nFrom imagination to a recipe!\n${title}`
}

/** Keywords from the recipe's own name, category and tags, then a few general ones (max 12). */
export function keywords(recipe) {
  const skip = new Set(['a', 'an', 'and', 'the', 'with', 'in', 'of', 'for', 'on', 'or', 'to', 'my', 'easy', 'best', 'classic', '&', '-', '–'])
  const result = []
  const add = (k) => {
    k = String(k || '').replace(/^[\s\p{P}]+|[\s\p{P}]+$/gu, '').toLowerCase()
    if (chars(k).length <= 2 || skip.has(k) || result.includes(k)) return
    result.push(k)
  }
  add(recipe.title)
  if (recipe.category) add(recipe.category)
  for (const tag of recipe.tags || []) add(tag)
  for (const word of String(recipe.title || '').split(' ')) add(word)
  for (const general of ['recipe', 'home cooking', 'dinner ideas', 'chef jen']) add(general)
  return result.slice(0, 12)
}

/** The DESCRIPTION part of the Pinterest details. */
export function pinterestDescription(recipe) {
  let description = trimWS(recipe.description)
  if (chars(description).length > 380) {
    const cut = chars(description).slice(0, 380).join('')
    const i = cut.lastIndexOf(' ')
    description = (i >= 0 ? cut.slice(0, i) : cut) + '…'
  }
  if (description && !description.endsWith('.') && !description.endsWith('…') && !description.endsWith('!')) description += '.'
  description += (description ? ' ' : '') + 'From Chef Jen’s Kitchen — from imagination to a recipe!'
  return description
}

/** Pinterest details (Dec 27): title, description, keywords and link as one block of text. */
export function pinterestDetails(recipe, link) {
  return `TITLE\n${recipe.title}\n\nDESCRIPTION\n${pinterestDescription(recipe)}\n\nKEYWORDS\n${keywords(recipe).join(', ')}\n\nURL\n${link}`
}

/** First 200 characters of the description, cut at a word (Share Picture caption). */
export function shortDescription(desc) {
  const d = trimWS(desc)
  if (!d) return null
  if (chars(d).length <= 200) return d
  const cut = chars(d).slice(0, 200).join('')
  const i = cut.lastIndexOf(' ')
  return (i >= 0 ? cut.slice(0, i) : cut) + '…'
}

/** The short recipe link used in Facebook posts: recipe.mycompanionapps.com/r/<first 8 of the id>. */
export const shortRecipeLink = (recipe) => `${SITE}/r/${String(recipe.id).toLowerCase().slice(0, 8)}`

/** Share Picture caption (everyone): title, short description, short recipe link. */
export function pictureCaption(recipe) {
  const link = shortRecipeLink(recipe)
  let c = recipe.title
  const desc = shortDescription(recipe.description)
  if (desc) c += '\n\n' + desc
  return c + '\n\n' + link
}

/** Share Full Recipe (everyone): the recipe's share page, as the app sends it. */
export const fullRecipeShare = (recipe) => ({
  title: recipe.title,
  text: `${recipe.title} — Chef Jen approves ♥`,
  url: `${SITE}/share/${recipe.id}`,
})

const day = () => Math.floor(Date.now() / 86400000)

/** The branded 4:5 picture made by mycompanionapps.com (photo + Chef Jen logo), public address. */
export const brandedPictureAddress = (id) => `https://www.mycompanionapps.com/api/og/recipe/${String(id).toLowerCase()}/tall?v=d${day()}`

/** The recipe's permanent page on mycompanionapps.com, or null if it has none. Since the Phase 1
    switch-over that page exists for every Shared recipe with a permanent address. */
export async function publishedLink(supabase, id) {
  try {
    const { data } = await supabase.from('personal_recipes').select('web_slug, sharing_enabled').eq('id', id).limit(1)
    const row = data?.[0]
    if (row?.sharing_enabled === true && row.web_slug) return `https://mycompanionapps.com/recipes/${row.web_slug}`
  } catch {}
  return null
}

/** Owner sharing (Phase 1B, Dec 31 2026) — ONE rule for a recipe's link everywhere the website
    shares it: the permanent mycompanionapps.com page when the recipe has one, otherwise the short
    recipe link (recipe.mycompanionapps.com/r/<code>). Neither forwards, so Facebook accepts both. */
export async function recipeLink(supabase, recipe) {
  return (await publishedLink(supabase, recipe.id)) || shortRecipeLink(recipe)
}

/** The Featured Recipe Collection on mycompanionapps.com. */
export const COLLECTION_LINK = 'https://mycompanionapps.com/recipes'

/** Facebook caption – Featured Collection (Studio, Jan 2027). Never claims the recipe is one of
    the featured six — it invites people to the collection. */
export function collectionCaption(title) {
  return `${title} ❤️\n\nExplore Chef Jen’s Featured Recipe Collection 👇\n${COLLECTION_LINK}\n\nFeatured recipes change regularly.\nSave your favorites before they’re gone!\n\n❤️ Chef Jen’s Kitchen\nFrom imagination to a recipe!`
}

/** The recipe's individual public link, worked out in advance (no waiting at tap time): its
    permanent mycompanionapps.com page when it has a permanent address, otherwise its short link.
    Whoever copies or shares it switches the recipe's Shared on, so either address works. */
export const preparedRecipeLink = (recipe, webSlug) =>
  webSlug ? `https://mycompanionapps.com/recipes/${webSlug}` : shortRecipeLink(recipe)

/** Pinterest description with the keywords worked in at the end (Pinterest has no keywords
    field). Kept within Pinterest's 500 characters: keywords are dropped from the end to fit. */
export function pinterestDescriptionWithKeywords(recipe) {
  const description = pinterestDescription(recipe)
  const words = keywords(recipe)
  while (words.length) {
    const text = `${description}\n\n${words.join(' · ')}`
    if (chars(text).length <= 500) return text
    words.pop()
  }
  return description
}

/** Pinterest's own "create a Pin" page, filled in where Pinterest allows (link, picture, description). */
export const pinterestCreateUrl = ({ url, media, description }) =>
  'https://www.pinterest.com/pin/create/button/?' +
  `url=${encodeURIComponent(url)}&media=${encodeURIComponent(media)}&description=${encodeURIComponent(description)}`

// ── Cooking tips (the app's Lessons: the notes table) ─────────────────────

export const tipLink = (note) => `${SITE}/t/${String(note.id).toLowerCase().slice(0, 8)}`
export const tipQuestionText = (note) => (note.question ? note.question : note.title)

/** Share as Text (the app's shareText). */
export function tipShareText(note) {
  let text = '👩‍🍳 Chef Jen Tip\n'
  text += '─────────────────\n'
  text += `${note.title}\n\n`
  if (note.content) text += `${note.content}\n\n`
  return text + '— MyRecipe Companion'
}

const isHeading = (line) => line.startsWith('#') || (line.startsWith('**') && line.endsWith('**') && chars(line).length > 4)

function clean(line) {
  let s = line.replaceAll('**', '')
  while (s.startsWith('#')) s = s.slice(1)
  for (const bullet of ['- ', '* ', '• ']) if (s.startsWith(bullet)) s = s.slice(bullet.length)
  s = s.replaceAll('*', '')
  return s.trim()
}

const dropChatOpener = (text) =>
  text.replace(/^(great|good|excellent|fantastic|wonderful|love this|what a great) question[!.]?\s*/i, '')

function sentences(t) {
  if (typeof Intl !== 'undefined' && Intl.Segmenter) {
    return Array.from(new Intl.Segmenter('en', { granularity: 'sentence' }).segment(t), (s) => s.segment.trim()).filter(Boolean)
  }
  return (t.match(/[^.!?]+[.!?]+["')\]]*\s*|[^.!?]+$/g) || []).map((s) => s.trim()).filter(Boolean)
}

/** Whole sentences up to maxChars; cuts at a word with "…" if one sentence is too long. */
function firstSentences(text, maxChars) {
  const t = trimWS(text)
  if (chars(t).length <= maxChars) return t
  let result = ''
  for (const sentence of sentences(t)) {
    if (chars(result).length + chars(sentence).length + 1 > maxChars) break
    result += (result ? ' ' : '') + sentence
  }
  if (result) return result
  const cut = chars(t).slice(0, maxChars).join('')
  const i = cut.lastIndexOf(' ')
  return (i >= 0 ? cut.slice(0, i) : cut) + '…'
}

/** Share for Facebook caption: "Chef Jen Tip of the Day", the question, one short line, link. */
export function tipFacebookCaption(note) {
  const title = tipQuestionText(note)
  const intro = []
  const sectionBodies = []
  for (const raw of String(note.content || '').split('\n')) {
    const line = raw.trim()
    if (!line) continue
    if (isHeading(line)) sectionBodies.push([])
    else if (sectionBodies.length === 0) intro.push(clean(line))
    else sectionBodies[sectionBodies.length - 1].push(clean(line))
  }
  const firstBody = (sectionBodies[0] || []).join(' ')
  const source = intro.length ? intro.join(' ') : firstBody
  const teaser = firstSentences(dropChatOpener(source), 120)
  let out = '🧑‍🍳 Chef Jen Tip of the Day'
  out += '\n' + trimWS(title)
  if (teaser) out += '\n\n' + teaser
  return out + '\n\nFull tip 👇\n' + tipLink(note)
}

/** #ChefJen #CookingQuestions #CookingTips plus up to three words from the question. */
function hashtags(question) {
  const skip = new Set(['what', 'which', 'when', 'where', 'why', 'who', 'how', 'some', 'good',
    'best', 'does', 'should', 'could', 'would', 'make', 'with', 'from', 'that', 'this', 'these',
    'have', 'your', 'about', 'into', 'there', 'their', 'they', 'them', 'like', 'more', 'much',
    'many', 'need', 'know', 'tips', 'question', 'really', 'keep', 'using', 'without', 'better',
    'great', 'help', 'just', 'than', 'then', 'will', "it's", "i'm", "can't", "don't"])
  const tags = ['#ChefJen', '#CookingQuestions', '#CookingTips']
  const seen = new Set(tags.map((t) => t.toLowerCase()))
  let added = 0
  for (const w of String(question || '').split(/[^\p{L}']+/u)) {
    if (added >= 3) break
    if (chars(w).length < 4 || skip.has(w.toLowerCase())) continue
    const tag = ('#' + w.slice(0, 1).toUpperCase() + w.slice(1).toLowerCase()).replaceAll("'", '')
    if (!seen.has(tag.toLowerCase())) { seen.add(tag.toLowerCase()); tags.push(tag); added++ }
  }
  return tags
}

/** The question, a short teaser, the link and hashtags (the Pin's description). */
export function tipPinterestDescription(note) {
  const question = tipQuestionText(note)
  const intro = []
  const firstBody = []
  let headings = 0
  for (const raw of String(note.content || '').split('\n')) {
    const line = raw.trim()
    if (!line) continue
    if (isHeading(line)) { headings++; continue }
    if (headings === 0) intro.push(clean(line))
    else if (headings === 1) firstBody.push(clean(line))
  }
  const source = intro.length ? intro.join(' ') : firstBody.join(' ')
  const teaser = firstSentences(dropChatOpener(source), 150)
  let out = trimWS(question)
  if (teaser) out += '\n\n' + teaser
  out += "\n\nSee Chef Jen's full answer: " + tipLink(note)
  return out + '\n\n' + hashtags(question).join(' ')
}

/** Pin details (Dec 27): title, description, keywords and link, one block. */
export function tipPinterestDetails(note) {
  const question = tipQuestionText(note)
  const parts = tipPinterestDescription(note).split('\n\n')
  const teaser = parts.length > 2 && !parts[1].startsWith('See Chef Jen') ? parts[1] : ''
  const description = (teaser ? teaser + ' ' : '') + 'See Chef Jen’s full answer on Chef Jen’s Kitchen.'
  const kw = hashtags(question).map((t) => t.slice(1).replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase())
  return `TITLE\n${trimWS(question)}\n\nDESCRIPTION\n${description}\n\nKEYWORDS\n${kw.join(', ')}\n\nURL\n${tipLink(note)}`
}

// ── Studio publishing screens for cooking questions (Jan 2027) ────────────

/** The Featured Cooking Questions page on mycompanionapps.com. */
export const QUESTIONS_COLLECTION_LINK = 'https://mycompanionapps.com/tips'

/** Facebook caption – Featured Collection for a cooking question. Never claims it is featured. */
export function tipCollectionCaption(note) {
  return `${trimWS(tipQuestionText(note))} ❤️\n\nExplore Chef Jen’s Featured Cooking Questions 👇\n${QUESTIONS_COLLECTION_LINK}\n\nNew questions are added regularly.\n\n❤️ Chef Jen’s Kitchen\nYour AI Cooking Companion`
}

/** Pinterest description for a cooking question, with the keywords worked in at the end
    (Pinterest has no keywords field), within Pinterest's 500 characters. No link — that's copied
    separately. */
export function tipDescriptionWithKeywords(note) {
  const details = tipPinterestDetails(note)
  const description = (details.split('\n\nDESCRIPTION\n')[1] || '').split('\n\nKEYWORDS\n')[0]
  const words = hashtags(tipQuestionText(note)).map((t) => t.slice(1).replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase())
  while (words.length) {
    const text = `${description}\n\n${words.join(' · ')}`
    if (chars(text).length <= 500) return text
    words.pop()
  }
  return description
}

/** Copy All Pinterest Details: title, description with keywords and the URL, one block. */
export const pinterestAll = (title, description, url) => `${trimWS(title)}\n\n${description}\n\n${url}`
