// "Is this visit from Bill's home?" (Jan 2027). Google Analytics is skipped for visits from the home
// internet connection, decided here on the website's own server, which always sees the visitor's real
// IP (Apple's privacy settings only hide it from trackers like Google). The home addresses live in
// the Vercel setting OWNER_HOME_IPS, never in the code: a comma-separated list of IPv4 addresses
// (73.12.34.56) and/or ranges (2601:1c2:4a00:5f30::/64, 73.12.34.0/24).

function v4(ip) {
  const p = String(ip).split('.')
  if (p.length !== 4) return null
  let n = 0n
  for (const x of p) { if (!/^\d{1,3}$/.test(x) || +x > 255) return null; n = (n << 8n) + BigInt(+x) }
  return n
}

function v6(ip) {
  let s = String(ip).toLowerCase().replace(/^\[|\]$/g, '').split('%')[0]
  const m = s.match(/^(.*:)(\d+\.\d+\.\d+\.\d+)$/) // ::ffff:1.2.3.4
  if (m) { const n = v4(m[2]); if (n == null) return null; s = m[1] + (n >> 16n).toString(16) + ':' + (n & 0xffffn).toString(16) }
  const halves = s.split('::')
  if (halves.length > 2) return null
  const head = halves[0] ? halves[0].split(':') : []
  const tail = halves.length === 2 && halves[1] ? halves[1].split(':') : []
  const fill = 8 - head.length - tail.length
  if (halves.length === 1 ? head.length !== 8 : fill < 0) return null
  const groups = [...head, ...Array(halves.length === 2 ? fill : 0).fill('0'), ...tail]
  let n = 0n
  for (const g of groups) { if (!/^[0-9a-f]{1,4}$/.test(g)) return null; n = (n << 16n) + BigInt(parseInt(g, 16)) }
  return n
}

function parse(ip) {
  const a = v4(ip)
  if (a != null) return { bits: 32, n: a }
  const b = v6(ip)
  if (b != null) {
    // An IPv4 address written the IPv6 way (::ffff:1.2.3.4) counts as that IPv4 address.
    if (b >> 32n === 0xffffn) return { bits: 32, n: b & 0xffffffffn }
    return { bits: 128, n: b }
  }
  return null
}

function matches(ip, rule) {
  const [addr, lenText] = String(rule).trim().split('/')
  const a = parse(ip), r = parse(addr)
  if (!a || !r || a.bits !== r.bits) return false
  const len = lenText == null || lenText === '' ? a.bits : Number(lenText)
  if (!Number.isInteger(len) || len < 0 || len > a.bits) return false
  const shift = BigInt(a.bits - len)
  return (a.n >> shift) === (r.n >> shift)
}

/** The visitor's IP as Vercel reports it. */
export function visitorIp(headers) {
  const real = headers.get('x-real-ip')
  if (real) return real.trim()
  return (headers.get('x-forwarded-for') || '').split(',')[0].trim()
}

/** null when OWNER_HOME_IPS isn't set; otherwise true/false. */
export function isHomeIp(ip) {
  const list = (process.env.OWNER_HOME_IPS || '').split(',').map((s) => s.trim()).filter(Boolean)
  if (!list.length) return null
  return !!ip && list.some((rule) => matches(ip, rule))
}

export const HOME_COOKIE = 'mca_home'
