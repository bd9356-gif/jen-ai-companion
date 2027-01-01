'use client'
// Question Vault (Chef Jen's Studio, Jan 2027) — renamed from Chef Notes. Every cooking question
// Chef Jen answered and you saved (the notes table, source Chef Jennifer: the iPhone app's and
// Talk to Chef Jen's), with its picture, answer preview, dates, Published and Featured.
// Search, posting-date filters and newest/oldest sorting. Other personal notes are not shown.
import { useEffect, useMemo, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { answerPreview, loadQuestions } from '@/lib/questions'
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
  const [showSearch, setShowSearch] = useState(false)
  const [openMonths, setOpenMonths] = useState(null) // null = newest month open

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

  // Grouped by month, like My Notebook in the iPhone app.
  const groups = useMemo(() => {
    const out = []
    for (const q of shown) {
      const month = new Date(q.created_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
      if (!out.length || out[out.length - 1].month !== month) out.push({ month, items: [] })
      out[out.length - 1].items.push(q)
    }
    return out
  }, [shown])
  const searching = !!search.trim() || filter !== 'all'
  const isOpen = (m) => searching || (openMonths ? openMonths.has(m) : m === groups[0]?.month)
  const toggle = (m) => setOpenMonths((prev) => {
    const next = new Set(prev || (groups[0] ? [groups[0].month] : []))
    next.has(m) ? next.delete(m) : next.add(m)
    return next
  })

  return (
    <div className="min-h-screen bg-white">
      <StudioHeader title="">
        <div className="flex items-center gap-3 -mt-1">
          <img src="/question-vault-notebook.png" alt="" width="64" height="64" className="w-16 h-16 shrink-0 object-contain" />
          <div className="min-w-0">
            <h1 className="text-2xl font-extrabold text-gray-900 leading-tight">Question Vault</h1>
            <p className="text-base text-gray-500 leading-snug">Cooking questions worth sharing.</p>
          </div>
        </div>
        <div className="flex items-center justify-between gap-2 mt-3">
          <select value={filter} onChange={(e) => setFilter(e.target.value)} style={{ fontSize: '16px' }} title="Filter questions"
            className={`flex-1 min-w-0 border-2 rounded-lg px-3 py-1.5 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-orange-200 ${filter !== 'all' ? 'bg-orange-50 border-orange-300 text-orange-700' : 'bg-white border-gray-200 text-gray-600'}`}>
            {FILTERS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
          <select value={sort} onChange={(e) => setSort(e.target.value)} style={{ fontSize: '16px' }} title="Sort"
            className="border-2 border-gray-200 rounded-lg px-2 py-1.5 text-sm font-semibold text-gray-600 bg-white focus:outline-none">
            <option value="newest">Newest</option>
            <option value="oldest">Oldest</option>
          </select>
          <button onClick={() => setShowSearch((v) => !v)} title="Search"
            className={`text-xl font-semibold border-2 rounded-lg px-3 py-1.5 ${showSearch || search ? 'border-orange-500 text-orange-600 bg-orange-50' : 'border-gray-300 text-gray-600'}`}>🔍</button>
          <a href="/talk" title="Talk to Chef Jen" className="text-xl font-semibold text-gray-600 border-2 border-gray-300 rounded-lg px-3 py-1.5">💬</a>
        </div>
        {(showSearch || search) && (
          <input type="text" placeholder="Search questions..." value={search} autoFocus onChange={(e) => setSearch(e.target.value)} style={{ fontSize: '16px' }}
            className="w-full border-2 border-orange-300 rounded-full px-4 py-2 focus:outline-none focus:ring-2 focus:ring-orange-200 mt-2" />
        )}
      </StudioHeader>

      <main className="max-w-2xl mx-auto px-4 py-4">
        {questions && <p className="text-xs text-gray-500 mb-2">{shown.length === questions.length ? `${questions.length} questions` : `${shown.length} of ${questions.length} questions`}</p>}
        {error && <p className="text-sm text-red-600 mb-2">{error}</p>}
        {!questions && <div className="text-center py-20 text-gray-500">Loading your questions...</div>}
        {questions && shown.length === 0 && <div className="text-center py-20 text-gray-500">No questions match.</div>}

        <div className="space-y-2">
          {groups.map((g) => (
            <div key={g.month}>
              <button onClick={() => toggle(g.month)}
                className="w-full flex items-center gap-2.5 bg-white border border-blue-200 rounded-xl px-3.5 py-3 text-left">
                <span className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center text-sm shrink-0">📅</span>
                <span className="text-base font-bold text-blue-600">{g.month}</span>
                <span className="text-sm text-gray-500">({g.items.length})</span>
                <span className="flex-1" />
                <span className="text-gray-400 text-sm">{isOpen(g.month) ? '▲' : '▼'}</span>
              </button>
              {isOpen(g.month) && (
                <div className="space-y-1.5 pt-1.5">
                  {g.items.map((q) => (
                    <div key={q.id} className="flex items-start gap-3 bg-gray-50 rounded-xl p-3">
                      <a href={`/questions/${q.id}`} className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center text-sm shrink-0">💡</a>
                      <a href={`/questions/${q.id}`} className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-gray-900 leading-snug line-clamp-2">{q.question || q.title}</p>
                        <p className="text-xs text-gray-500 mt-0.5 line-clamp-1">{answerPreview(q.content, 110)}</p>
                        <div className="flex flex-wrap items-center gap-1 mt-1">
                          <span className="text-[10px] text-gray-400 mr-1">{createdDate(q.created_at)}</span>
                          <PostingDates dates={dates[q.id]} />
                          <QuestionBadges question={q} />
                        </div>
                      </a>
                      <div className="flex flex-col items-end gap-2 shrink-0">
                        <button onClick={() => setSharing(q)}
                          className="text-xs font-semibold text-orange-700 border border-orange-200 bg-white rounded-lg px-2.5 py-1 hover:bg-orange-50">Share</button>
                        <a href={`/questions/${q.id}`} className="text-gray-400 text-sm pr-1">›</a>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </main>
      {sharing && <OwnerPublishing kind="question" item={sharing} supabase={supabase} onClose={() => setSharing(null)}
        onPostingChange={(id, d) => setDates((m) => ({ ...m, [id]: d }))} />}
    </div>
  )
}
