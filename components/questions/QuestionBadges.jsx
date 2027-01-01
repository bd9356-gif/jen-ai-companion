// Published (on mycompanionapps.com) and Featured labels for a question.
import { isFeatured, isPublished } from '@/lib/questions'

export default function QuestionBadges({ question, className = '' }) {
  const pub = isPublished(question), feat = isFeatured(question)
  if (!pub && !feat) return null
  return (
    <div className={`flex flex-wrap gap-1 ${className}`}>
      {pub && <span className="text-[10px] font-semibold rounded px-1.5 py-0.5 bg-green-50 border border-green-200 text-green-800">✓ Published</span>}
      {feat && <span className="text-[10px] font-semibold rounded px-1.5 py-0.5 bg-amber-50 border border-amber-200 text-amber-800">⭐ Featured</span>}
    </div>
  )
}
