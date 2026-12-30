export default defineNuxtPlugin(async () => {
  if (import.meta.server) useMe().value = (await useRequestFetch()<{ user: any }>('/api/auth/me').catch(() => ({ user: null }))).user
})
