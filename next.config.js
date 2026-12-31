/** @type {import('next').NextConfig} */
const nextConfig = {
  // Next 16 dropped the `eslint` config key — `next lint` is gone.
  // Run lint separately (or skip during build like before) — no flag
  // needed here.
  typescript: { ignoreBuildErrors: true },
  images: { unoptimized: true },
  // Apple Universal Links: the apple-app-site-association file MUST be
  // served as application/json (not text/plain or octet-stream). Apple
  // is mostly lenient but some validators fail on the wrong content
  // type. The file lives at public/.well-known/apple-app-site-association
  // with no extension; this header config makes Next serve it correctly.
  // Chef Jen's Studio (Phase 2 Step 1, Dec 31 2026): consumer features hidden from the interface.
  // Their pages forward to the Studio home; the code and data are kept (temporary redirects, so
  // any of them can come back). Public pages, /api, /secret, /chef, /playbook, /import, /print,
  // /profile and /recipes are not touched.
  async redirects() {
    const hidden = ['/cards', '/meal-plan', '/shopping-list', '/videos', '/guides', '/browse', '/education',
      '/study', '/weeklyplan', '/pricing', '/paywall', '/shortcut', '/notes', '/skills', '/chef-notes',
      '/chef-recipes', '/picks', '/admin/featured', '/admin/library']
    return hidden.flatMap((p) => [
      { source: p, destination: '/kitchen', permanent: false },
      { source: `${p}/:rest*`, destination: '/kitchen', permanent: false },
    ])
  },
  async headers() {
    return [
      {
        source: '/.well-known/apple-app-site-association',
        headers: [
          { key: 'Content-Type', value: 'application/json' },
          { key: 'Cache-Control', value: 'public, max-age=3600' },
        ],
      },
    ]
  },
}
module.exports = nextConfig
