'use client'
// Talk to Chef Jen (Chef Jen's Studio, Jan 2027): create a cooking question for your audience.
// Ask → Chef Jen's answer (same AI service and prompts as the iPhone app) → edit or regenerate →
// Save to Question Vault (the notes table, like the iPhone app) → Share with the publishing screens.
// Saving once creates the record; later saves update that same record (no duplicates).
import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import { askChefJen, saveQuestion } from '@/lib/questions'
import StudioHeader from '@/components/questions/StudioHeader'
import QuestionEditor from '@/components/questions/QuestionEditor'
import OwnerPublishing from '@/components/share/OwnerPublishing'
import useStudioUser from '@/components/questions/useStudioUser'

export default function TalkToChefJen() {
  const user = useStudioUser()
  const [input, setInput] = useState('')
  const [question, setQuestion] = useState('')
  const [answer, setAnswer] = useState('')
  const [saved, setSaved] = useState(null) // the saved notes row
  const [editing, setEditing] = useState(false)
  const [busy, setBusy] = useState(false)   // asking Chef Jen
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [sharing, setSharing] = useState(null)

  const changed = !!saved && (saved.question !== question.trim() || saved.content !== answer.trim())

  async function ask(text) {
    const q = String(text || '').trim()
    if (!q || busy) return
    setBusy(true); setError('')
    try {
      const a = await askChefJen(q)
      setQuestion(q); setAnswer(a); setInput('')
    } catch (e) { setError(e.message || 'Something went wrong. Please try again.') }
    setBusy(false)
  }

  async function save(q = question, a = answer) {
    if (!user) return null
    setSaving(true); setError('')
    try {
      const row = await saveQuestion(supabase, user.id, { id: saved?.id, question: q, answer: a })
      setSaved(row); setQuestion(row.question); setAnswer(row.content); setEditing(false)
      return row
    } catch (e) { setError('Could not save. ' + (e.message || '')); return null }
    finally { setSaving(false) }
  }

  async function share() {
    const row = !saved || changed ? await save() : saved
    if (row) setSharing(row)
  }

  function newQuestion() {
    if (answer && !saved && !window.confirm('This question isn’t saved. Start a new one anyway?')) return
    if (changed && !window.confirm('Your changes aren’t saved. Start a new question anyway?')) return
    setQuestion(''); setAnswer(''); setSaved(null); setEditing(false); setError(''); setInput('')
  }

  return (
    <div className="min-h-screen bg-orange-50/40">
      <StudioHeader title="Talk to Chef Jen" subtitle="Create a cooking question for your audience." />
      <main className="max-w-lg mx-auto px-4 py-4 space-y-4">
        {!answer && (
          <form onSubmit={(e) => { e.preventDefault(); ask(input) }} className="space-y-3">
            <textarea value={input} onChange={(e) => setInput(e.target.value)} rows={3} disabled={busy}
              placeholder="What's your cooking question?"
              onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); ask(input) } }}
              className="w-full rounded-2xl border-2 border-orange-200 focus:border-orange-400 outline-none bg-white px-4 py-3 text-base shadow-sm disabled:opacity-60" />
            <button type="submit" disabled={busy || !input.trim()}
              className="w-full bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-xl px-4 py-3 disabled:opacity-50">
              {busy ? 'Chef Jen is answering…' : 'Ask Chef Jen'}
            </button>
          </form>
        )}

        {error && <p className="text-sm text-red-600">{error}</p>}

        {answer && (
          <div className="bg-white rounded-2xl border-2 border-gray-200 shadow-sm p-4">
            {editing ? (
              <QuestionEditor question={question} answer={answer} saving={saving}
                saveLabel={saved ? 'Save Changes' : 'Save to Question Vault'}
                onSave={(q, a) => save(q, a)} onCancel={() => setEditing(false)} />
            ) : (
              <>
                <p className="text-xs font-bold uppercase tracking-wide text-orange-600">Question</p>
                <h2 className="text-lg font-bold text-gray-900 leading-snug mt-0.5">{question}</h2>
                <p className="text-xs font-bold uppercase tracking-wide text-orange-600 mt-4">Chef Jen’s answer</p>
                <div className={`text-base text-gray-800 leading-relaxed whitespace-pre-wrap mt-1 ${busy ? 'opacity-40' : ''}`}>{answer}</div>

                <div className="mt-4 space-y-2">
                  <button onClick={() => save()} disabled={saving || busy || (saved && !changed)}
                    className={`w-full font-bold rounded-xl px-4 py-3 ${saved && !changed ? 'bg-green-50 text-green-700 border-2 border-green-200' : 'bg-orange-600 hover:bg-orange-700 text-white'} disabled:cursor-default`}>
                    {saving ? 'Saving…' : saved && !changed ? '✓ Saved in Question Vault' : saved ? 'Save Changes' : 'Save to Question Vault'}
                  </button>
                  <div className="grid grid-cols-3 gap-2">
                    <button onClick={() => setEditing(true)} disabled={busy}
                      className="bg-white border-2 border-gray-200 text-gray-800 font-semibold rounded-xl px-2 py-2.5 text-sm">✏️ Edit</button>
                    <button onClick={() => ask(question)} disabled={busy}
                      className="bg-white border-2 border-gray-200 text-gray-800 font-semibold rounded-xl px-2 py-2.5 text-sm disabled:opacity-50">{busy ? '…' : '🔄 Regenerate'}</button>
                    <button onClick={share} disabled={busy || saving}
                      className="bg-white border-2 border-orange-200 text-orange-700 font-semibold rounded-xl px-2 py-2.5 text-sm disabled:opacity-50">📤 Share</button>
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <button onClick={newQuestion} className="text-sm font-semibold text-orange-700">＋ New Question</button>
                    {saved && <a href={`/questions/${saved.id}`} className="text-sm font-semibold text-gray-600">Open in Question Vault ›</a>}
                  </div>
                  {!saved && <p className="text-xs text-gray-500">Share saves the question to your Question Vault first.</p>}
                </div>
              </>
            )}
          </div>
        )}
        {!answer && <a href="/questions" className="block text-center text-sm font-semibold text-gray-600">Open Question Vault ›</a>}
      </main>
      {sharing && <OwnerPublishing kind="question" item={sharing} supabase={supabase} onClose={() => setSharing(null)} />}
    </div>
  )
}
