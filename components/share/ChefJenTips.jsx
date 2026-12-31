'use client'
// Chef Jen Tips on the website (December 28, 2026): the same tips as the iPhone app's Lessons
// (the notes table — the ones with tip pages and tip pictures), newest first, each with Share.
// Read-only here: tips are still saved and deleted in the app. Share opens the Studio publishing
// screens (Facebook, Pinterest, General) with Mark as Posted / Pinned (Jan 2027).

import { useEffect, useState } from 'react'
import OwnerPublishing from './OwnerPublishing'
import PostingDates from './PostingDates'
import { loadPostingDates } from '@/lib/share/postingDates'

function TipRow({ note, onShare, dates }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="px-3 py-3">
      <div className="flex items-start gap-3">
        <button onClick={() => setOpen((o) => !o)} className="flex-1 min-w-0 text-left">
          <p className="text-sm font-semibold text-gray-900 leading-snug">{note.title}</p>
          {note.question && <p className="text-xs text-orange-700 mt-0.5 line-clamp-1">{note.question}</p>}
          <PostingDates dates={dates} className="mt-1" />
          <p className="text-xs text-amber-600 mt-1 font-medium">{open ? '▲ Hide' : '▼ Read'}</p>
        </button>
        <button onClick={() => onShare(note)}
          className="shrink-0 text-xs font-semibold text-orange-700 border border-orange-200 rounded-lg px-2.5 py-1 hover:bg-orange-50">
          Share
        </button>
      </div>
      {open && note.content && <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap mt-2">{note.content}</p>}
    </div>
  )
}

export default function ChefJenTips({ supabase, userId }) {
  const [postingDates, setPostingDates] = useState({}) // Studio posting dates (display only)
  const [tips, setTips] = useState(null)
  const [sharing, setSharing] = useState(null)

  useEffect(() => {
    if (!userId) return
    supabase.from('notes').select('id, title, question, content, created_at')
      .eq('user_id', userId).order('created_at', { ascending: false })
      .then(({ data }) => setTips(data || []))
    loadPostingDates(supabase, 'question').then(setPostingDates)
  }, [userId])

  if (!tips || tips.length === 0) return null
  return (
    <div className="mt-4 rounded-2xl border-2 border-orange-200 bg-orange-50/30 overflow-hidden shadow-sm">
      <div className="bg-orange-50 px-3 py-2.5 border-b border-orange-200">
        <div className="flex items-center gap-2">
          <span className="text-lg">💡</span>
          <span className="text-sm font-bold text-orange-900">Chef Jen Tips</span>
          <span className="text-xs font-semibold text-orange-800 bg-orange-100 px-2 py-0.5 rounded-full">{tips.length}</span>
        </div>
        <p className="text-xs text-gray-600 mt-1 ml-7">The tips saved in the app &mdash; share them from here.</p>
      </div>
      <div className="divide-y divide-gray-100 bg-white">
        {tips.map((note) => <TipRow key={note.id} note={note} onShare={setSharing} dates={postingDates[note.id]} />)}
      </div>
      {sharing && <OwnerPublishing kind="question" item={sharing} supabase={supabase} onClose={() => setSharing(null)}
        onPostingChange={(id, d) => setPostingDates((m) => ({ ...m, [id]: d }))} />}
    </div>
  )
}
