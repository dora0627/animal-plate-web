import { randomUUID } from 'node:crypto'

export default defineEventHandler(async (event) => {
  limit(`register:${clientIp(event)}`, 10, 60)
  const b = (await readBody(event)) ?? {}
  const name = text(b.name, 20), email = cleanEmail(b.email), password = cleanPassword(b.password)
  if (!name) throw fail('請填暱稱')
  const db = useDb()
  const taken = () => fail('這個 Email 已經註冊過了，請直接登入', 409)
  if (db.prepare('SELECT 1 FROM users WHERE email = ?').get(email)) throw taken()
  const id = randomUUID(), hash = await hashPassword(password)
  const r = db.prepare('INSERT OR IGNORE INTO users (id, name, email, password, created_at) VALUES (?, ?, ?, ?, ?)').run(id, name, email, hash, new Date().toISOString())
  if (!r.changes) throw taken()
  startSession(event, id)
  return { id, name, email, role: 'user' }
})
