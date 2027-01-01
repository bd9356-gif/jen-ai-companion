'use client'
// Edit a question and its answer (Talk to Chef Jen and the Question Vault detail).
// Regenerate asks Chef Jen again with the question as it reads now and replaces the answer box.
// Nothing is saved until Save.
import { useState } from 'react'
import { askChefJen } from '@/lib/questions'

export default function QuestionEditor({ question, answer, onSave, onCancel, saving = false, saveLabel = 'Save' }) {
  const [q, setQ] = useState(question || '')
  const [a, setA] = useState(answer || '')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function regenerate() {
    if (!q.trim() || busy) return
    setBusy(true); setError('')
    try { setA(await askChefJen(q)) } catch (e) { setError(e.message || 'Please try again.') }
    setBusy(false)
  }

  return (
    <div className="space-y-3">
      <label className="block">
        <span className="text-xs font-bold uppercase tracking-wide text-gray-500">Question</span>
        <textarea value={q} onChange={(e) => setQ(e.target.value)} rows={2}
          className="mt-1 w-full rounded-xl border-2 border-gray-200 focus:border-orange-400 outline-none px-3 py-2 text-base" />
      </label>
      <label className="block">
        <span className="text-xs font-bold uppercase tracking-wide text-gray-500">Answer</span>
        <textarea value={a} onChange={(e) => setA(e.target.value)} rows={12} disabled={busy}
          className="mt-1 w-full rounded-xl border-2 border-gray-200 focus:border-orange-400 outline-none px-3 py-2 text-base leading-relaxed disabled:opacity-50" />
      </label>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <div className="flex flex-wrap gap-2">
        <button onClick={() => onSave(q, a)} disabled={saving || busy || !q.trim() || !a.trim()}
          className="flex-1 min-w-[8rem] bg-orange-600 hover:bg-orange-700 text-white font-semibold rounded-xl px-4 py-2.5 disabled:opacity-50">
          {saving ? 'Saving…' : saveLabel}
        </button>
        <button onClick={regenerate} disabled={busy || !q.trim()}
          className="bg-white border-2 border-orange-200 text-orange-700 font-semibold rounded-xl px-4 py-2.5 disabled:opacity-50">
          {busy ? 'Asking Chef Jen…' : '🔄 Regenerate Answer'}
        </button>
        <button onClick={onCancel} className="text-gray-500 font-semibold px-3 py-2.5">Cancel</button>
      </div>
    </div>
  )
}
