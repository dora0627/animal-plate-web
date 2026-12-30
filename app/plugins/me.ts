export default defineNuxtPlugin(async () => {
  if (import.meta.client && useDemo()) return (await import('~/utils/demo-api')).installDemoApi(useMe())
  if (import.meta.server) useMe().value = (await useRequestFetch()<{ user: any }>('/api/auth/me').catch(() => ({ user: null }))).user
})
