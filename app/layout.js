import { Geist, Geist_Mono, Caveat } from "next/font/google";
import Script from "next/script";
import StudioGate from "@/components/StudioGate";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Handwriting font for /cards heritage features — the dated cook log
// entries on each Recipe Card. Pulled in app-wide (not just on the
// cards route) because recipes flow between Vault and Cards and we
// want the option to use it elsewhere later (e.g. Origin rendering
// on the detail view). Exposed as a CSS variable so we can
// apply it via Tailwind's `font-[var(--font-caveat)]` arbitrary value.
const caveat = Caveat({
  variable: "--font-caveat",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata = {
  verification: { other: { "p:domain_verify": "1849040e58f1fd56cee76fc2e7b37f08" } },
  metadataBase: new URL("https://recipe.mycompanionapps.com"),
  // Chef Jen's Studio (Phase 2, Dec 31 2026) — the private publishing workspace. Shared recipe and
  // tip pages set their own titles.
  title: "Chef Jen’s Studio",
  description:
    "Chef Jen’s private workspace for recipes, cooking questions and publishing.",
  applicationName: "Chef Jen’s Studio",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "Studio",
    statusBarStyle: "default",
  },
  formatDetection: {
    telephone: false,
  },
  icons: {
    icon: [
      { url: "/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: "/apple-touch-icon.png",
  },
  // Open Graph + Twitter Card metadata. Drives the preview image,
  // title, and description that appear when the URL is shared on
  // iMessage, WhatsApp, Twitter/X, LinkedIn, Slack, Facebook, etc.
  // The banner image is the brand banner (icon + name + tagline,
  // pre-composed) — every shared link instantly markets the app.
  openGraph: {
    type: "website",
    siteName: "MyRecipe Companion",
    title: "MyRecipe Companion",
    description: "Where your cooking life and your learning journey meet.",
    images: [
      {
        url: "/banner.jpg",
        width: 1200,
        height: 630,
        alt: "MyRecipe Companion — where your cooking life and your learning journey meet.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "MyRecipe Companion",
    description: "Where your cooking life and your learning journey meet.",
    images: ["/banner.jpg"],
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#ffffff",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} ${caveat.variable} antialiased`}>
      <head>
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="p:domain_verify" content="1849040e58f1fd56cee76fc2e7b37f08" />
        <script dangerouslySetInnerHTML={{ __html: `
          window.addEventListener('resize', function() {
            document.body.style.minHeight = window.innerHeight + 'px';
          });
        `}} />
      </head>
      <body style={{overflowX: 'hidden', width: '100%'}}>
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            // Google Analytics (GA4 G-YWGNHS7MP7). Analytics cleanup, December 29, 2026:
            // recipe.mycompanionapps.com is a private publishing system, so only its PUBLIC pages
            // are counted — recipe share pages (/share, /r), tip pages (/tip, /t) and recipe cards
            // (/card) — and only on the real address (never Vercel preview addresses). Every other
            // page (Recipe Vault, My Studio, Chef Jennifer, MyKitchen, Sign In, the home page…) is
            // not counted. A browser marked "this is me" (mycompanionapps.com/api/internal?set=on,
            // cookie mca_internal) sends traffic_type=internal, removed by the GA4 data filter.
            // window['ga-disable-…'] is Google's own switch; it's set before every page change.
            (function () {
              var ID = 'G-YWGNHS7MP7';
              var REAL = location.hostname === 'recipe.mycompanionapps.com';
              var PUBLIC = /^\\/(share|r|tip|t|card)\\//;
              var internal = /(?:^|;\\s*)mca_internal=1(?:;|$)/.test(document.cookie);
              window.dataLayer = window.dataLayer || [];
              window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
              // From home (mca_home cookie, set by proxy.js from the home IP): not loaded or sent at all (Jan 2027).
              function home() { return /(?:^|;\\s*)mca_home=1(?:;|$)/.test(document.cookie); }
              function counted(path) { return REAL && PUBLIC.test(path) && !home(); }
              function pathOf(url) { try { return new URL(String(url), location.href).pathname; } catch (e) { return location.pathname; } }
              var loaded = false;
              function update() {
                var ok = counted(location.pathname);
                window['ga-disable-' + ID] = !ok;
                if (ok && !loaded) {
                  loaded = true;
                  var s = document.createElement('script');
                  s.async = true;
                  s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
                  document.head.appendChild(s);
                  // marked browsers: traffic_type on every event, as Google documents (Dec 30, 2026)
                if (internal) gtag('set', { traffic_type: 'internal' });
                gtag('js', new Date());
                  gtag('config', ID, internal ? { traffic_type: 'internal' } : {});
                }
              }
              ['pushState', 'replaceState'].forEach(function (k) {
                var orig = history[k];
                history[k] = function (state, unused, url) {
                  if (url != null) window['ga-disable-' + ID] = !counted(pathOf(url));
                  var result = orig.apply(this, arguments);
                  update();
                  return result;
                };
              });
              window.addEventListener('popstate', function () { update(); }, true);
              update();
            })();
          `}
        </Script>
        <StudioGate>{children}</StudioGate>
        <script dangerouslySetInnerHTML={{__html: `if(window.location.search.includes('openExternal=1')){var c=window.location.href.replace('?openExternal=1','').replace('&openExternal=1','');window.open(c,'_blank');}`}} /></body>
    </html>
  );
}
