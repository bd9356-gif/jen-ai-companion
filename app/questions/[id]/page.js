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
import StudioHeader from '@/components/questions/StudioHeader'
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

  const header = <StudioHeader title="Question" back="/questions" backLabel="← Question Vault"
    right={<a href="/kitchen" className="text-sm font-semibold text-gray-500">Studio</a>} />

  if (q === undefined) return <div className="min-h-screen bg-orange-50/40">{header}<p className="text-sm text-gray-500 text-center mt-8">Loading…</p></div>
  if (q === null) return <div className="min-h-screen bg-orange-50/40">{header}<p className="text-sm text-gray-500 text-center mt-8">This question isn’t in your Question Vault.</p></div>

  return (
    <div className="min-h-screen bg-orange-50/40">
      {header}
      <main className="max-w-lg mx-auto px-4 py-4 space-y-4">
        <img src={tipPictureAddress(q)} alt="" className="w-full max-w-xs mx-auto rounded-2xl shadow-sm bg-orange-100 aspect-[4/5] object-cover" />

        <div className="bg-white rounded-2xl border-2 border-gray-200 shadow-sm p-4">
          {editing ? (
            <QuestionEditor question={q.question || q.title} answer={q.content} saving={saving}
              saveLabel="Save Changes" onSave={save} onCancel={() => setEditing(false)} />
          ) : (
            <>
              <h2 className="text-lg font-bold text-gray-900 leading-snug">{q.question || q.title}</h2>
              <QuestionBadges question={q} className="mt-1.5" />
              <div className="text-base text-gray-800 leading-relaxed whitespace-pre-wrap mt-3">{q.content}</div>
              <div className="grid grid-cols-2 gap-2 mt-4">
                <button onClick={() => setEditing(true)} className="bg-white border-2 border-gray-200 text-gray-800 font-semibold rounded-xl px-3 py-2.5">✏️ Edit</button>
                <button onClick={() => setSharing(true)} className="bg-orange-600 hover:bg-orange-700 text-white font-semibold rounded-xl px-3 py-2.5">📤 Share</button>
              </div>
            </>
          )}
          {error && <p className="text-sm text-red-600 mt-2">{error}</p>}
        </div>

        <div className="bg-white rounded-2xl border-2 border-gray-200 shadow-sm px-4 py-2">
          <p className="text-xs font-bold uppercase tracking-wide text-gray-500 pt-2">Posting dates</p>
          <PostingDateEditor supabase={supabase} id={q.id} dates={dates} onChange={setDates} />
        </div>

        <div className="text-xs text-gray-500 space-y-1 px-1">
          <p>Created {new Date(q.created_at).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</p>
          <p>Public page: <a href={tipLink(q)} target="_blank" rel="noreferrer" className="text-orange-700 underline break-all">{tipLink(q)}</a></p>
        </div>
      </main>
      {sharing && <OwnerPublishing kind="question" item={q} supabase={supabase} onClose={() => setSharing(false)}
        onPostingChange={(_, d) => setDates(d)} />}
    </div>
  )
}
