'use client'
// Question detail (Question Vault, Jan 2027): picture, question, Chef Jen's answer, Edit
// (with Regenerate), Share (the publishing screens), Published / Featured, the created date and
// the posting dates with manual entry, correction and Clear. Edits update this same record.
// The picture is made automatically from the question text (custom pictures come later).
import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { loadQuestion, saveQuestion } from '@/lib/questions'
import { tipPictureAddress } from '@/lib/tip_picture_url'
import { tipLink } from '@/lib/share/social'
import { loadPostingDates } from '@/lib/share/postingDates'
import PostingDates from '@/components/share/PostingDates'
import QuestionBadges from '@/components/questions/QuestionBadges'
import QuestionEditor from '@/components/questions/QuestionEditor'
import PostingDateEditor from '@/components/questions/PostingDateEditor'
import OwnerPublishing from '@/components/share/OwnerPublishing'
import useStudioUser from '@/components/questions/useStudioUser'

export default function QuestionDetail() {
  const { id } = useParams()
  const user = useStudioUser()
  const [q, setQ] = useState(undefined)
  const [dates, setDates] = useState({})
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [sharing, setSharing] = useState(false)

  useEffect(() => {
    if (!user || !id) return
    loadQuestion(supabase, user.id, id).then((row) => setQ(row || null)).catch(() => setQ(null))
    loadPostingDates(supabase, 'question').then((m) => setDates(m[id] || {}))
  }, [user, id])

  async function save(question, answer) {
    setSaving(true); setError('')
    try { setQ(await saveQuestion(supabase, user.id, { id, question, answer })); setEditing(false) }
    catch (e) { setError('Could not save. ' + (e.message || '')) }
    setSaving(false)
  }

  // Header and hero match the Recipe Vault detail view.
  const header = (
    <header className="bg-white border-b border-gray-100 sticky top-0 z-10">
      <div className="max-w-2xl mx-auto px-4 py-3 flex items-center justify-between">
        <a href="/questions" className="text-sm text-gray-500 hover:text-gray-600">← Back</a>
        {q && !editing && (
          <div className="flex gap-1.5">
            <button onClick={() => setEditing(true)} className="text-sm font-semibold text-gray-700 border border-gray-200 rounded-lg px-2.5 py-1 hover:bg-gray-50">Edit</button>
            <button onClick={() => setSharing(true)} className="text-sm font-semibold text-orange-700 border border-orange-300 rounded-lg px-2.5 py-1 hover:bg-orange-50">Share</button>
          </div>
        )}
      </div>
    </header>
  )

  if (q === undefined) return <div className="min-h-screen bg-white">{header}<div className="text-center py-20 text-gray-500">Loading...</div></div>
  if (q === null) return <div className="min-h-screen bg-white">{header}<div className="text-center py-20 text-gray-500">This question isn’t in your Question Vault.</div></div>

  return (
    <div className="min-h-screen bg-white">
      {header}
      <div className="relative w-full max-w-2xl mx-auto h-40 sm:h-52 md:h-64">
        <img src={tipPictureAddress(q)} alt="" className="w-full h-full object-cover object-center" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent pointer-events-none" />
        <div className="absolute bottom-0 left-0 right-0 pointer-events-none">
          <div className="max-w-2xl mx-auto px-4 pb-3 sm:pb-4">
            <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-white leading-tight drop-shadow-lg line-clamp-3">{q.question || q.title}</h1>
            <PostingDates dates={dates} light className="mt-1" />
          </div>
        </div>
      </div>

      <main className="max-w-2xl mx-auto px-4 py-5 space-y-5">
        {editing ? (
          <QuestionEditor question={q.question || q.title} answer={q.content} saving={saving}
            saveLabel="Save Changes" onSave={save} onCancel={() => setEditing(false)} />
        ) : (
          <div>
            <QuestionBadges question={q} className="mb-3" />
            <p className="text-xs font-bold text-orange-700 uppercase tracking-wide mb-2">👩‍🍳 Chef Jen’s Answer</p>
            <div className="text-base text-gray-800 leading-relaxed whitespace-pre-wrap">{q.content}</div>
          </div>
        )}
        {error && <p className="text-sm text-red-600">{error}</p>}

        <div className="bg-orange-50 border border-orange-100 rounded-2xl p-4">
          <p className="text-xs font-bold text-orange-700 uppercase tracking-wide">📅 Posting Dates</p>
          <PostingDateEditor supabase={supabase} id={q.id} dates={dates} onChange={setDates} />
        </div>

        <div className="text-xs text-gray-500 space-y-1 px-1 pb-6">
          <p>Created {new Date(q.created_at).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</p>
          <p>Public page: <a href={tipLink(q)} target="_blank" rel="noreferrer" className="text-orange-700 underline break-all">{tipLink(q)}</a></p>
        </div>
      </main>
      {sharing && <OwnerPublishing kind="question" item={q} supabase={supabase} onClose={() => setSharing(false)}
        onPostingChange={(_, d) => setDates(d)} />}
    </div>
  )
}
