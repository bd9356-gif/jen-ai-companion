// Chef Jen's Studio — Cooking Questions (Jan 2027). The Question Vault is the `notes` table rows with
// source 'Chef Jennifer' — the same place the MyRecipe iPhone app's Chef Jennifer saves questions,
// and the rows behind the public question pages (/tip, /t), tip pictures and Featured Questions.
// Other personal notes (any other source) are never shown or changed here.
// Questions are created in Talk to Chef Jen (app/talk) and managed in the Question Vault
// (app/questions). Saving once creates the record; every later edit updates that same record.

export const QUESTION_SOURCE = 'Chef Jennifer'
const COLUMNS = 'id, title, question, content, created_at, published, web_slug, web_featured_rank'

/** Title the way the iPhone app saves it: the first 60 characters of the question. */
export const questionTitle = (question) => String(question || '').trim().slice(0, 60)

/** Chef Jen's answers can end with a "🎯 Practice this: …" line (a Create Recipe shortcut in the
    classroom). Studio questions are for publishing, so that line is left out. */
export const cleanAnswer = (text) => String(text || '').replace(/\n*\s*🎯\s*Practice this:[^\n]*\s*$/u, '').trim()

export async function loadQuestions(supabase, userId) {
  const { data, error } = await supabase.from('notes').select(COLUMNS)
    .eq('user_id', userId).eq('source', QUESTION_SOURCE).order('created_at', { ascending: false })
  if (error) throw error
  return data || []
}

export async function loadQuestion(supabase, userId, id) {
  const { data, error } = await supabase.from('notes').select(COLUMNS)
    .eq('user_id', userId).eq('source', QUESTION_SOURCE).eq('id', id).maybeSingle()
  if (error) throw error
  return data
}

/** Creates the question (no id) or updates the same record (id). Returns the saved row. */
export async function saveQuestion(supabase, userId, { id, question, answer }) {
  const fields = { question: String(question || '').trim(), title: questionTitle(question), content: String(answer || '').trim() }
  if (id) {
    const { data, error } = await supabase.from('notes').update(fields)
      .eq('id', id).eq('user_id', userId).eq('source', QUESTION_SOURCE).select(COLUMNS).single()
    if (error) throw error
    return data
  }
  const { data, error } = await supabase.from('notes')
    .insert({ ...fields, user_id: userId, source: QUESTION_SOURCE }).select(COLUMNS).single()
  if (error) throw error
  return data
}

/** Asks Chef Jen (same AI service and prompts as the iPhone app and the classroom). */
export async function askChefJen(question) {
  const res = await fetch('/api/chef', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages: [{ role: 'user', content: String(question).trim() }], library: null }),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok || !data?.reply) throw new Error(data?.error || 'No answer came back. Please try again.')
  return cleanAnswer(data.reply)
}

export const isPublished = (q) => q?.published === true && !!q?.web_slug
export const isFeatured = (q) => q?.web_featured_rank != null

/** A short plain-text preview of the answer. */
export function answerPreview(content, max = 140) {
  const text = String(content || '').replace(/\*\*/g, '').replace(/^#+\s*/gm, '').replace(/^[-•*]\s+/gm, '').replace(/\s+/g, ' ').trim()
  return text.length > max ? text.slice(0, max - 1).trimEnd() + '…' : text
}
