export default defineNuxtRouteMiddleware((to) => {
  if (!useMe().value) return navigateTo({ path: '/login', query: { redirect: to.fullPath } })
})
