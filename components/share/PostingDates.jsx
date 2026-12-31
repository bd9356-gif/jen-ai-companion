// The last Facebook post and the Pinterest pin date, as two small labels (Studio, Jan 2027).
// Shows only what's recorded. Final placement comes with each screen's redesign.
import { shortDate } from '@/lib/share/postingDates'

export default function PostingDates({ dates, className = '', light = false }) {
  if (!dates?.facebook && !dates?.pinterest) return null
  const chip = light
    ? 'bg-black/40 text-white'
    : 'bg-white border border-gray-200 text-gray-700'
  return (
    <div className={`flex flex-wrap gap-1 ${className}`}>
      {dates.facebook && <span className={`text-[10px] font-semibold rounded px-1.5 py-0.5 ${chip}`}>📘 Posted {shortDate(dates.facebook)}</span>}
      {dates.pinterest && <span className={`text-[10px] font-semibold rounded px-1.5 py-0.5 ${chip}`}>📌 Pinned {shortDate(dates.pinterest)}</span>}
    </div>
  )
}
