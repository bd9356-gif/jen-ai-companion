// Page header for the Cooking Questions screens: Back to Studio, a title and a subtitle.
export default function StudioHeader({ title, subtitle, back = '/kitchen', backLabel = '← Back to Studio', right = null }) {
  return (
    <div className="bg-white border-b border-gray-200 sticky top-0 z-20">
      <div className="max-w-lg mx-auto px-4 py-3">
        <div className="flex items-center justify-between gap-3">
          <a href={back} className="text-sm font-semibold text-orange-600 hover:text-orange-700">{backLabel}</a>
          {right}
        </div>
        <h1 className="text-xl font-bold text-gray-900 mt-2 leading-tight">{title}</h1>
        {subtitle && <p className="text-sm text-gray-500 mt-0.5">{subtitle}</p>}
      </div>
    </div>
  )
}
