// DEMO=1:純靜態展示版(npm run build:static),沒有伺服器,通報存在訪客的瀏覽器
const demo = process.env.DEMO === '1'
const base = process.env.NUXT_APP_BASE_URL || '/'

export default defineNuxtConfig({
  ssr: !demo,
  runtimeConfig: { public: { demo } },
  compatibilityDate: '2026-12-01',
  css: ['@fontsource/huninn/400.css', 'leaflet/dist/leaflet.css', '~/assets/main.css'],
  app: {
    head: {
      htmlAttrs: { lang: 'zh-Hant-TW' },
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
        { name: 'description', content: '看到受傷、流浪或外來種動物，拍張照、標個位置就能通報。' },
        { name: 'theme-color', content: '#ffd200' },
      ],
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: `${base}icon.svg` },
        { rel: 'apple-touch-icon', href: `${base}logo-app.png` },
        { rel: 'manifest', href: `${base}manifest.webmanifest` },
      ],
    },
  },
  features: { inlineStyles: (id?: string) => !!id && id.includes('.vue') },
  nitro: {
    compressPublicAssets: !demo,
    ...(demo ? { prerender: { routes: ['/', '/report', '/reports', '/login'] } } : {}),
    routeRules: {
      '/**': { headers: { 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'SAMEORIGIN', 'Referrer-Policy': 'strict-origin-when-cross-origin', 'Permissions-Policy': 'geolocation=(self), camera=(self)' } },
    },
  },
  $production: { sourcemap: false, devtools: { enabled: false } },
})
