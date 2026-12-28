// Share as Image for a cooking tip (December 28, 2026) — the iPhone app's ChefJenTipCard
// (LibraryView.swift) drawn in the browser: orange header with the Chef Jen logo, "Chef Jen Tip" /
// "MyRecipe Companion", the tip title, a thin rule, the tip text on cream, an orange bottom bar.
// 600 points wide at 2× (1200 pixels), rounded corners.

const ORANGE = 'rgb(217,82,0)'
const SANS = '-apple-system, system-ui, "Segoe UI", Helvetica, Arial, sans-serif'

function wrap(ctx, text, maxWidth) {
  const out = []
  for (const para of String(text || '').split('\n')) {
    if (!para.trim()) { out.push(''); continue }
    let line = ''
    for (const word of para.split(/(\s+)/)) {
      const next = line + word
      if (line && ctx.measureText(next.trimEnd()).width > maxWidth) {
        out.push(line.trimEnd())
        line = word.trimStart()
      } else line = next
    }
    out.push(line.trimEnd())
  }
  return out
}

export function renderTipCard(note, logo) {
  const S = 2, W = 600, PAD = 20, INNER = W - PAD * 2
  const measureCanvas = document.createElement('canvas').getContext('2d')
  measureCanvas.font = `bold 22px ${SANS}`
  const titleLines = wrap(measureCanvas, note.title, INNER)
  measureCanvas.font = `16px ${SANS}`
  const content = (note.content || '').trim()
  const bodyLines = content ? wrap(measureCanvas, content, INNER) : []
  const TITLE_LH = 27, BODY_LH = 19 + 6
  const headerH = PAD + 48 + PAD
  let contentH = PAD + titleLines.length * TITLE_LH
  if (bodyLines.length) contentH += 14 + 1 + 14 + bodyLines.length * BODY_LH
  contentH += PAD
  const H = headerH + contentH + 6

  const canvas = document.createElement('canvas')
  canvas.width = W * S; canvas.height = H * S
  const ctx = canvas.getContext('2d')
  ctx.scale(S, S)
  ctx.beginPath(); ctx.roundRect ? ctx.roundRect(0, 0, W, H, 16) : ctx.rect(0, 0, W, H); ctx.clip()
  ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, W, H)

  // header
  ctx.fillStyle = ORANGE; ctx.fillRect(0, 0, W, headerH)
  if (logo) {
    ctx.save(); ctx.beginPath(); ctx.arc(PAD + 24, PAD + 24, 24, 0, Math.PI * 2); ctx.clip()
    ctx.drawImage(logo, PAD, PAD, 48, 48); ctx.restore()
  }
  ctx.textBaseline = 'alphabetic'
  ctx.fillStyle = '#ffffff'; ctx.font = `bold 18px ${SANS}`
  ctx.fillText('Chef Jen Tip', PAD + 48 + 12, PAD + 22)
  ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.font = `500 12px ${SANS}`
  ctx.fillText('MyRecipe Companion', PAD + 48 + 12, PAD + 40)

  // content
  ctx.fillStyle = 'rgb(250,245,235)'; ctx.fillRect(0, headerH, W, contentH)
  let y = headerH + PAD
  ctx.fillStyle = 'rgb(38,38,38)'; ctx.font = `bold 22px ${SANS}`
  for (const l of titleLines) { ctx.fillText(l, PAD, y + 21); y += TITLE_LH }
  if (bodyLines.length) {
    y += 14
    ctx.fillStyle = 'rgba(217,82,0,0.2)'; ctx.fillRect(PAD, y, INNER, 1)
    y += 1 + 14
    ctx.fillStyle = 'rgb(64,64,64)'; ctx.font = `16px ${SANS}`
    for (const l of bodyLines) { ctx.fillText(l, PAD, y + 15); y += BODY_LH }
  }

  // bottom bar
  ctx.fillStyle = ORANGE; ctx.fillRect(0, H - 6, W, 6)
  return canvas
}
