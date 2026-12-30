export default defineNuxtConfig({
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
        { rel: 'icon', type: 'image/svg+xml', href: '/icon.svg' },
        { rel: 'apple-touch-icon', href: '/logo-app.png' },
        { rel: 'manifest', href: '/manifest.webmanifest' },
      ],
    },
  },
  features: { inlineStyles: (id?: string) => !!id && id.includes('.vue') },
  nitro: {
    compressPublicAssets: true,
    routeRules: {
      '/**': { headers: { 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'SAMEORIGIN', 'Referrer-Policy': 'strict-origin-when-cross-origin', 'Permissions-Policy': 'geolocation=(self), camera=(self)' } },
    },
  },
  $production: { sourcemap: false, devtools: { enabled: false } },
})
