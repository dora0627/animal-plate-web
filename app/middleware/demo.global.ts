// 展示版沒有真的帳號,不需要的頁面都導到選身分的地方(靜態空間會在網址後面加 /)
export default defineNuxtRouteMiddleware((to) => {
  if (useDemo() && ['/register', '/forgot', '/reset'].includes(to.path.replace(/\/+$/, ''))) return navigateTo('/login')
})
