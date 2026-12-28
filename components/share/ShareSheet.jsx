'use client'
// The pop-up used by website sharing (December 28, 2026): a title, a list of options, a short
// notice line ("Post copied — …"), and Cancel. Tap outside to close.

export function ShareOption({ onClick, children, tone = 'gray', disabled = false }) {
  const tones = {
    gray: 'text-gray-800 hover:bg-gray-50',
    orange: 'text-orange-700 hover:bg-orange-50',
    red: 'text-red-700 hover:bg-red-50',
    blue: 'text-blue-700 hover:bg-blue-50',
  }
  return (
    <button onClick={onClick} disabled={disabled}
      className={`w-full text-left text-sm font-semibold px-4 py-3 border-t border-gray-100 first:border-t-0 disabled:opacity-40 ${tones[tone]}`}>
      {children}
    </button>
  )
}

export default function ShareSheet({ title, subtitle, notice, onClose, children, wide = false }) {
  return (
    <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/40 p-0 sm:p-4" onClick={onClose}>
      <div className={`w-full ${wide ? 'sm:max-w-md' : 'sm:max-w-sm'} bg-white rounded-t-2xl sm:rounded-2xl shadow-xl max-h-[92vh] overflow-y-auto`}
        onClick={(e) => e.stopPropagation()} role="dialog" aria-label={title}>
        <div className="px-4 pt-4 pb-2 text-center">
          <p className="text-sm font-bold text-gray-900">{title}</p>
          {subtitle && <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">{subtitle}</p>}
        </div>
        {notice && (
          <div className="mx-4 mb-2 rounded-lg bg-green-50 border border-green-200 px-3 py-2 text-xs font-semibold text-green-800 text-center">{notice}</div>
        )}
        <div className="border-t border-gray-100">{children}</div>
        <button onClick={onClose} className="w-full text-sm font-bold text-gray-500 px-4 py-3 border-t-4 border-gray-100 hover:bg-gray-50">Cancel</button>
      </div>
    </div>
  )
}
