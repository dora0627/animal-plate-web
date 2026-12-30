// 會改資料的請求只接受自己網站送來的
export default defineEventHandler((event) => {
  if (['GET', 'HEAD', 'OPTIONS'].includes(event.method)) return
  const origin = getHeader(event, 'origin'), app = process.env.APP_URL
  const ok = origin
    ? URL.canParse(origin) && (new URL(origin).host === getHeader(event, 'host') || (!!app && new URL(origin).origin === new URL(app).origin))
    : !['cross-site', 'same-site'].includes(getHeader(event, 'sec-fetch-site') || '')
  if (!ok) throw createError({ statusCode: 403, message: '來源不正確' })
})
