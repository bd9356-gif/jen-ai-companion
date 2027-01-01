'use client'
// Question Vault (Chef Jen's Studio, Jan 2027) — renamed from Chef Notes. Every cooking question
// Chef Jen answered and you saved (the notes table, source Chef Jennifer: the iPhone app's and
// Talk to Chef Jen's), with its picture, answer preview, dates, Published and Featured.
// Search, posting-date filters and newest/oldest sorting. Other personal notes are not shown.
import { useEffect, useMemo, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { answerPreview, loadQuestions } from '@/lib/questions'
import { tipPictureAddress } from '@/lib/tip_picture_url'
import { loadPostingDates } from '@/lib/share/postingDates'
import StudioHeader from '@/components/questions/StudioHeader'
import QuestionBadges from '@/components/questions/QuestionBadges'
import PostingDates from '@/components/share/PostingDates'
import OwnerPublishing from '@/components/share/OwnerPublishing'
import useStudioUser from '@/components/questions/useStudioUser'

const FILTERS = [
  ['all', 'All'],
  ['fb-none', 'Not posted on Facebook'],
  ['fb-yes', 'Posted on Facebook'],
  ['pin-none', 'Not pinned on Pinterest'],
  ['pin-yes', 'Pinned on Pinterest'],
]

const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’']/g, "'")
const createdDate = (ts) => ts ? new Date(ts).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : ''

export default function QuestionVault() {
  const user = useStudioUser()
  const [questions, setQuestions] = useState(null)
  const [dates, setDates] = useState({})
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')
  const [sort, setSort] = useState('newest')
  const [sharing, setSharing] = useState(null)

  useEffect(() => {
    if (!user) return
    loadQuestions(supabase, user.id).then(setQuestions).catch((e) => { setError(e.message || 'Could not load.'); setQuestions([]) })
    loadPostingDates(supabase, 'question').then(setDates)
  }, [user])

  const shown = useMemo(() => {
    if (!questions) return []
    const words = norm(search).split(/\s+/).filter(Boolean)
    let list = questions.filter((q) => {
      const d = dates[q.id] || {}
      if (filter === 'fb-none' && d.facebook) return false
      if (filter === 'fb-yes' && !d.facebook) return false
      if (filter === 'pin-none' && d.pinterest) return false
      if (filter === 'pin-yes' && !d.pinterest) return false
      if (!words.length) return true
      const hay = norm(`${q.question} ${q.title} ${q.content}`)
      return words.every((w) => hay.includes(w))
    })
    if (sort === 'oldest') list = [...list].reverse()
    return list
  }, [questions, dates, search, filter, sort])

  return (
    <div className="min-h-screen bg-orange-50/40">
      <StudioHeader title="Question Vault" subtitle="Your cooking questions — edit, share and track posting."
        right={<a href="/talk" className="text-sm font-semibold bg-orange-600 text-white rounded-full px-3 py-1.5">💬 Talk to Chef Jen</a>} />
      <main className="max-w-lg mx-auto px-4 py-4">
        <div className="space-y-2">
          <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search questions and answers"
            className="w-full rounded-xl border-2 border-gray-200 focus:border-orange-400 outline-none bg-white px-3 py-2 text-base" />
          <div className="flex gap-2">
            <select value={filter} onChange={(e) => setFilter(e.target.value)}
              className="flex-1 min-w-0 rounded-xl border-2 border-gray-200 bg-white px-2 py-2 text-sm">
              {FILTERS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
            <select value={sort} onChange={(e) => setSort(e.target.value)}
              className="rounded-xl border-2 border-gray-200 bg-white px-2 py-2 text-sm">
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
            </select>
          </div>
          {questions && <p className="text-xs text-gray-500">{shown.length === questions.length ? `${questions.length} questions` : `${shown.length} of ${questions.length} questions`}</p>}
        </div>

        {error && <p className="text-sm text-red-600 mt-3">{error}</p>}
        {!questions && <p className="text-sm text-gray-500 mt-6 text-center">Loading…</p>}
        {questions && shown.length === 0 && <p className="text-sm text-gray-500 mt-6 text-center">No questions match.</p>}

        <div className="mt-3 space-y-2">
          {shown.map((q) => (
            <div key={q.id} className="bg-white rounded-xl border-2 border-gray-200 hover:border-orange-300 overflow-hidden">
              <div className="flex gap-3 p-2.5">
                <a href={`/questions/${q.id}`} className="shrink-0">
                  <img src={tipPictureAddress(q)} alt="" loading="lazy" className="w-16 h-20 object-cover rounded-lg bg-orange-100" />
                </a>
                <a href={`/questions/${q.id}`} className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-gray-900 leading-snug line-clamp-2">{q.question || q.title}</p>
                  <p className="text-xs text-gray-600 mt-0.5 line-clamp-2">{answerPreview(q.content)}</p>
                  <p className="text-[11px] text-gray-400 mt-1">Created {createdDate(q.created_at)}</p>
                  <div className="flex flex-wrap gap-1 mt-1">
                    <PostingDates dates={dates[q.id]} />
                    <QuestionBadges question={q} />
                  </div>
                </a>
                <button onClick={() => setSharing(q)}
                  className="self-start shrink-0 text-xs font-semibold text-orange-700 border border-orange-200 rounded-lg px-2.5 py-1 hover:bg-orange-50">Share</button>
              </div>
            </div>
          ))}
        </div>
      </main>
      {sharing && <OwnerPublishing kind="question" item={sharing} supabase={supabase} onClose={() => setSharing(null)}
        onPostingChange={(id, d) => setDates((m) => ({ ...m, [id]: d }))} />}
    </div>
  )
}
