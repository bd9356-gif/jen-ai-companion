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
  const [showSearch, setShowSearch] = useState(false)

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
    <div className="min-h-screen bg-white">
      <StudioHeader title="📚 Question Vault">
        <div className="flex items-center justify-between gap-2 mt-2">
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

      <main className="max-w-2xl mx-auto px-4 py-3">
        {questions && <p className="text-xs text-gray-500 mb-2">{shown.length === questions.length ? `${questions.length} questions` : `${shown.length} of ${questions.length} questions`}</p>}
        {error && <p className="text-sm text-red-600 mb-2">{error}</p>}
        {!questions && <div className="text-center py-20 text-gray-500">Loading your questions...</div>}
        {questions && shown.length === 0 && <div className="text-center py-20 text-gray-500">No questions match.</div>}

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-3">
          {shown.map((q) => (
            <div key={q.id} className="relative">
              <a href={`/questions/${q.id}`}
                className="block w-full text-left bg-amber-50 border-2 border-amber-200 rounded-2xl overflow-hidden hover:border-orange-400 hover:shadow-md transition-all active:scale-95 shadow-sm">
                <div className="bg-red-600 h-1.5" />
                <div className="px-3 pt-3 pb-1">
                  <p className="font-bold text-xs text-gray-900 leading-snug line-clamp-2 min-h-[2rem]">{q.question || q.title}</p>
                  <p className="text-[11px] text-gray-600 leading-snug line-clamp-2 mt-1">{answerPreview(q.content, 90)}</p>
                  <p className="text-[10px] text-gray-400 mt-1">{createdDate(q.created_at)}</p>
                  <div className="flex flex-wrap gap-1 mt-1">
                    <PostingDates dates={dates[q.id]} />
                    <QuestionBadges question={q} />
                  </div>
                </div>
                <div className="px-3 pb-3 pt-1">
                  <div style={{ height: '88px' }} className="rounded-xl overflow-hidden bg-amber-100">
                    <img loading="lazy" decoding="async" src={tipPictureAddress(q)} alt="" className="w-full h-full object-cover object-center" />
                  </div>
                </div>
              </a>
              <button onClick={() => setSharing(q)} title="Share"
                className="absolute bottom-2 right-2 z-10 text-[11px] font-semibold rounded-md px-2 py-1 border bg-white/95 text-orange-700 border-orange-300 hover:bg-orange-50">Share</button>
            </div>
          ))}
        </div>
      </main>
      {sharing && <OwnerPublishing kind="question" item={sharing} supabase={supabase} onClose={() => setSharing(null)}
        onPostingChange={(id, d) => setDates((m) => ({ ...m, [id]: d }))} />}
    </div>
  )
}
