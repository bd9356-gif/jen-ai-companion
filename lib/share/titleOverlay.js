// Recipe title on the branded picture (December 28, 2026) — the iPhone app's TitleOverlay
// (RecipeDetailView.swift), carried over rule for rule: bold white serif (Apple's New York in
// Safari) over a soft dark fade from the top; 1–3 lines, the largest size that fits; lines break
// only between words, stay even, and never end on a small joining word. Never cut off.

const JOINERS = new Set(['in', 'with', 'and', '&', 'on', 'of', 'a', 'the', 'for', 'or', 'to', 'au', 'de', 'en'])
const FAMILY = 'ui-serif, "New York", Georgia, "Times New Roman", serif'
const font = (size) => `bold ${size}px ${FAMILY}`

function makeMeasure(ctx) {
  return (text, size) => { ctx.font = font(size); return ctx.measureText(text).width }
}

const endsOnJoiner = (line) => {
  const last = (line.split(' ').pop() || '').toLowerCase().replace(/^[\p{P}]+|[\p{P}]+$/gu, '')
  return JOINERS.has(last) || line.endsWith(' &')
}

/** Every way to split the words into `count` lines. */
function splits(words, count) {
  if (count === 1) return [[words.join(' ')]]
  if (words.length < count) return []
  const result = []
  for (let i = 1; i <= words.length - count + 1; i++) {
    const head = words.slice(0, i).join(' ')
    for (const rest of splits(words.slice(i), count - 1)) result.push([head, ...rest])
  }
  return result
}

function bestSplit(measure, words, count, size, maxWidth) {
  let best = null
  for (const lines of splits(words, count)) {
    const widths = lines.map((l) => measure(l, size))
    const widest = Math.max(...widths)
    if (widest > maxWidth) continue
    const penalized = lines.slice(0, -1).some(endsOnJoiner)
    const score = widest - Math.min(...widths) * 0.3 + (penalized ? maxWidth : 0)
    if (!best || score < best.score) best = { score, lines, penalized }
  }
  return best && { lines: best.lines, penalized: best.penalized }
}

export function layout(measure, title, W) {
  const words = title.split(' ').filter(Boolean)
  const maxWidth = W * 0.84
  const top = W * 0.085, low = W * 0.04, step = Math.max(1, W * 0.002)
  const options = []
  for (let count = 1; count <= 3; count++) {
    let first = null, chosen = null
    for (let size = top; size >= low; size -= step) {
      const split = bestSplit(measure, words, count, size, maxWidth)
      if (split) {
        if (!first) first = { count, size, lines: split.lines }
        if (!split.penalized) { chosen = { count, size, lines: split.lines }; break }
        if (size < first.size * 0.85) { chosen = first; break }
      }
    }
    const pick = chosen || first
    if (pick) options.push(pick)
  }
  const good = options.find((o) => o.size >= top * 0.72)
  if (good) return { size: good.size, lines: good.lines }
  if (options.length) { const largest = options.reduce((a, b) => (b.size > a.size ? b : a)); return { size: largest.size, lines: largest.lines } }
  for (let size = low; size > 8; size -= 1) {
    const split = bestSplit(measure, words, Math.min(3, Math.max(1, words.length)), size, maxWidth)
    if (split) return { size, lines: split.lines }
  }
  return { size: 8, lines: [title] }
}

/** A canvas with the picture, and the title on it when showTitle is true. */
export function renderBranded(img, title, showTitle) {
  const W = img.naturalWidth || img.width, H = img.naturalHeight || img.height
  const canvas = document.createElement('canvas')
  canvas.width = W; canvas.height = H
  const ctx = canvas.getContext('2d')
  ctx.drawImage(img, 0, 0, W, H)
  if (!showTitle) return canvas

  const measure = makeMeasure(ctx)
  const { size, lines } = layout(measure, String(title || '').trim(), W)
  ctx.font = font(size)
  const m = ctx.measureText('Hg')
  const ascent = m.fontBoundingBoxAscent ?? size * 0.95
  const descent = m.fontBoundingBoxDescent ?? size * 0.25
  const lineHeight = (ascent + descent) * 1.04
  const top = H * 0.06
  const fadeHeight = top + lineHeight * lines.length + H * 0.16

  // soft dark fade from the top
  const g = ctx.createLinearGradient(0, 0, 0, fadeHeight)
  for (const s of [0, 0.25, 0.5, 0.75, 1]) g.addColorStop(s, `rgba(0,0,0,${0.62 * Math.pow(1 - s, 1.6)})`)
  ctx.fillStyle = g
  ctx.fillRect(0, 0, W, fadeHeight)

  ctx.fillStyle = '#ffffff'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'alphabetic'
  ctx.shadowColor = 'rgba(0,0,0,0.55)'
  ctx.shadowOffsetY = W * 0.003
  ctx.shadowBlur = W * 0.011
  let y = top
  for (const line of lines) {
    ctx.fillText(line, W / 2, y + ascent)
    y += lineHeight
  }
  return canvas
}
