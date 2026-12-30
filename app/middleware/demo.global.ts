// 展示版沒有真的帳號,不需要的頁面都導到選身分的地方
export default defineNuxtRouteMiddleware((to) => {
  if (useDemo() && ['/register', '/forgot', '/reset'].includes(to.path)) return navigateTo('/login')
})
