import type { H3Event } from 'h3'

const hits = new Map<string, { n: number; until: number }>()

/** 同一個 key 在 minutes 分鐘內最多 max 次。存在記憶體裡,只適合單一執行個體 */
export function limit(key: string, max: number, minutes: number) {
  const now = Date.now()
  if (hits.size > 5000) for (const [k, v] of hits) if (v.until < now) hits.delete(k)
  const h = hits.get(key)
  if (!h || h.until < now) { hits.set(key, { n: 1, until: now + minutes * 60_000 }); return }
  if (++h.n > max) throw createError({ statusCode: 429, message: '次數太多了，請過一會兒再試' })
}
export const clientIp = (event: H3Event) => getRequestIP(event, { xForwardedFor: process.env.TRUST_PROXY === '1' }) || 'unknown'
