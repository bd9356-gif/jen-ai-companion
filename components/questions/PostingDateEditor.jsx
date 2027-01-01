'use client'
// The two posting dates for one question, with manual entry, correction and Clear.
// Mark as Posted / Mark as Pinned in the publishing screens still set today's date.
import { useState } from 'react'
import { setPostingDate, shortDate } from '@/lib/share/postingDates'

function Row({ label, emoji, value, onSet }) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(value || '')
  const [busy, setBusy] = useState(false)
  async function save(v) { setBusy(true); const ok = await onSet(v || null); setBusy(false); if (ok) setEditing(false) }
  return (
    <div className="py-2.5">
      <div className="flex items-center justify-between gap-2">
        <div className="text-sm"><span className="mr-1">{emoji}</span><span className="font-semibold text-gray-800">{label}</span>
          <span className="text-gray-600 ml-2">{value ? shortDate(value) : 'Not yet'}</span></div>
        {!editing && <button onClick={() => { setDraft(value || ''); setEditing(true) }}
          className="text-xs font-semibold text-orange-700 border border-orange-200 rounded-lg px-2.5 py-1">{value ? 'Change' : 'Add date'}</button>}
      </div>
      {editing && (
        <div className="flex flex-wrap items-center gap-2 mt-2">
          <input type="date" value={draft} onChange={(e) => setDraft(e.target.value)}
            className="border-2 border-gray-200 rounded-lg px-2 py-1 text-base" />
          <button onClick={() => save(draft)} disabled={busy || !draft} className="text-sm font-semibold bg-orange-600 text-white rounded-lg px-3 py-1.5 disabled:opacity-50">Save</button>
          {value && <button onClick={() => save(null)} disabled={busy} className="text-sm font-semibold text-red-600 px-2 py-1.5">Clear</button>}
          <button onClick={() => setEditing(false)} className="text-sm text-gray-500 px-2 py-1.5">Cancel</button>
        </div>
      )}
    </div>
  )
}

export default function PostingDateEditor({ supabase, type = 'question', id, dates, onChange }) {
  const set = (field) => async (v) => {
    const saved = await setPostingDate(supabase, type, id, field, v)
    if (saved) onChange?.(saved)
    return !!saved
  }
  return (
    <div className="divide-y divide-gray-100">
      <Row label="Facebook" emoji="📘" value={dates?.facebook} onSet={set('facebook')} />
      <Row label="Pinterest" emoji="📌" value={dates?.pinterest} onSet={set('pinterest')} />
    </div>
  )
}
