// Getting text and pictures out of the browser (December 28, 2026): the share sheet where the
// browser has one (iPhone, iPad, Safari on the Mac), otherwise copy or download.

/** Copies text. Returns true when it worked. */
export async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true } catch {}
  try {
    const ta = document.createElement('textarea')
    ta.value = text
    ta.setAttribute('readonly', '')
    ta.style.position = 'fixed'; ta.style.opacity = '0'
    document.body.appendChild(ta); ta.select()
    const ok = document.execCommand('copy')
    ta.remove()
    return ok
  } catch { return false }
}

/** Saves a file to the computer's Downloads. */
export function download(file) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(file)
  a.download = file.name
  document.body.appendChild(a); a.click(); a.remove()
  setTimeout(() => URL.revokeObjectURL(a.href), 5000)
}

/** Share sheet with the picture (and optional text); downloads it where there's no share sheet.
    Returns 'shared' | 'cancelled' | 'downloaded'. */
export async function sharePicture(file, text) {
  const data = text ? { files: [file], text } : { files: [file] }
  if (typeof navigator !== 'undefined' && navigator.canShare?.(data)) {
    try { await navigator.share(data); return 'shared' } catch (e) { if (e?.name === 'AbortError') return 'cancelled' }
  }
  download(file)
  return 'downloaded'
}

/** Share sheet with text and a link; copies them where there's no share sheet.
    Returns 'shared' | 'cancelled' | 'copied'. */
export async function shareText({ title, text, url }) {
  if (typeof navigator !== 'undefined' && navigator.share) {
    try { await navigator.share({ title, text, ...(url ? { url } : {}) }); return 'shared' }
    catch (e) { if (e?.name === 'AbortError') return 'cancelled' }
  }
  await copyText(url ? `${text}\n${url}` : text)
  return 'copied'
}

/** Opens a page (Pinterest, Facebook) in a new window. */
export const openWindow = (url) => window.open(url, '_blank', 'noopener,noreferrer,width=760,height=720')

/** Loads a picture from this website (same origin, so it can be drawn on). */
export function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('picture'))
    img.src = src
  })
}

/** A canvas as a JPEG file. */
export const canvasFile = (canvas, name) => new Promise((resolve, reject) =>
  canvas.toBlob((b) => (b ? resolve(new File([b], name, { type: 'image/jpeg' })) : reject(new Error('picture'))), 'image/jpeg', 0.88))

// ── Studio publishing (Jan 2027): actions that run straight from the tap ─────────────────────
// Safari only allows copying and the share sheet immediately after a tap, so these never wait
// for anything first. The text and the picture must already be prepared.

/** Copies text right now. Tries the classic copy first (works in Safari inside a tap), then the
    newer clipboard call. Resolves to true only when the text was really copied. */
export function copyNow(text) {
  let ok = false
  try {
    const ta = document.createElement('textarea')
    ta.value = text
    ta.setAttribute('readonly', '')
    ta.style.position = 'fixed'; ta.style.top = '0'; ta.style.left = '0'; ta.style.opacity = '0'
    document.body.appendChild(ta)
    ta.focus(); ta.select(); ta.setSelectionRange(0, text.length)
    ok = document.execCommand('copy')
    ta.remove()
  } catch {}
  if (ok) return Promise.resolve(true)
  try { return navigator.clipboard.writeText(text).then(() => true, () => false) } catch { return Promise.resolve(false) }
}

/** Opens the share sheet with one picture, right now. Never touches the clipboard.
    Resolves to 'shared' | 'cancelled' | 'unavailable' | 'failed'. */
export function sharePictureNow(file) {
  const data = { files: [file] }
  if (typeof navigator === 'undefined' || !navigator.canShare?.(data)) return Promise.resolve('unavailable')
  return navigator.share(data).then(() => 'shared', (e) => (e?.name === 'AbortError' ? 'cancelled' : 'failed'))
}

/** Opens the share sheet with a link and a short line, right now.
    Resolves to 'shared' | 'cancelled' | 'unavailable' | 'failed'. */
export function shareLinkNow({ title, text, url }) {
  if (typeof navigator === 'undefined' || !navigator.share) return Promise.resolve('unavailable')
  return navigator.share({ title, text, url }).then(() => 'shared', (e) => (e?.name === 'AbortError' ? 'cancelled' : 'failed'))
}
