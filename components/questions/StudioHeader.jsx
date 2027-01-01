// Page header for the Cooking Questions screens, matching the Recipe Vault header:
// ← Back on the left, the title centered, an optional control on the right, then any extra rows.
export default function StudioHeader({ title, subtitle, back = '/kitchen', right = null, children = null }) {
  return (
    <header className="bg-white border-b border-gray-100 sticky top-0 z-20">
      <div className="max-w-2xl mx-auto px-4 pt-3 pb-3">
        <div className="flex items-center gap-2">
          <a href={back} className="text-sm text-gray-500 hover:text-gray-600 shrink-0 w-14">← Back</a>
          {title ? <h1 className="text-xl font-bold text-gray-900 flex-1 text-center">{title}</h1> : <span className="flex-1" />}
          <div className="shrink-0 w-14 flex justify-end">{right}</div>
        </div>
        {subtitle && <p className="text-sm text-gray-500 text-center mt-0.5">{subtitle}</p>}
        {children}
      </div>
    </header>
  )
}
