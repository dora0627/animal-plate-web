import type { Me } from '#shared/utils/options'
export const useDemo = () => useRuntimeConfig().public.demo
export const useMe = () => useState<Me | null>('me', () => null)
/** 伺服器回的中文錯誤訊息;連不上時給一般說明 */
export const errorText = (e: any) => e?.data?.message || (e?.statusCode ? '出了點問題，請再試一次' : '連不上伺服器，請檢查網路後再試')
// 展示版的照片直接存成 data: 網址
export const photoUrl = (id: string, small = false) => id.startsWith('data:') ? id : `/api/photos/${id}${small ? '-s' : ''}.webp`
const clock = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Taipei', month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
/** 台灣時間「12/30 23:15」。自己組字串:各環境的中文時間格式不一樣,伺服器和瀏覽器會對不上 */
export function when(iso: string) {
  const p = Object.fromEntries(clock.formatToParts(new Date(iso)).map((x) => [x.type, x.value]))
  return `${+p.month!}/${+p.day!} ${p.hour}:${p.minute}`
}
export const safeRedirect = (v: unknown) => (typeof v === 'string' && /^\/(?![/\\])/.test(v) ? v : '/')
