import type { H3Event } from 'h3'
import type { Me } from '#shared/utils/options'

const COOKIE = 'session', DAYS = 30

export function startSession(event: H3Event, userId: string) {
  const token = newToken(), db = useDb(), now = Date.now()
  db.prepare('DELETE FROM sessions WHERE expires_at < ?').run(now)
  db.prepare('INSERT INTO sessions VALUES (?, ?, ?)').run(hashToken(token), userId, now + DAYS * 864e5)
  setCookie(event, COOKIE, token, { httpOnly: true, sameSite: 'lax', path: '/', maxAge: DAYS * 86400, secure: (process.env.APP_URL || '').startsWith('https:') })
}

export function endSession(event: H3Event) {
  const token = getCookie(event, COOKIE)
  if (token) useDb().prepare('DELETE FROM sessions WHERE token_hash = ?').run(hashToken(token))
  deleteCookie(event, COOKIE, { path: '/' })
}

export function currentUser(event: H3Event): Me | null {
  const token = getCookie(event, COOKIE)
  if (!token) return null
  const u = useDb().prepare('SELECT u.id, u.name, u.email, u.role FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = ? AND s.expires_at > ?').get(hashToken(token), Date.now())
  return u ? ({ ...u } as unknown as Me) : null
}

export function requireUser(event: H3Event) {
  const u = currentUser(event)
  if (!u) throw createError({ statusCode: 401, message: '請先登入' })
  return u
}
export function requireAdmin(event: H3Event) {
  const u = requireUser(event)
  if (u.role !== 'admin') throw createError({ statusCode: 403, message: '只有管理員可以更新處理狀態' })
  return u
}
