export default defineEventHandler(async (event) => {
  const email = cleanEmail(((await readBody(event)) ?? {}).email)
  limit(`forgot:${clientIp(event)}`, 10, 60)
  limit(`forgot:${email}`, 3, 60)
  const db = useDb(), u = db.prepare('SELECT id FROM users WHERE email = ?').get(email) as { id: string } | undefined
  if (u) {
    const token = newToken()
    db.prepare('DELETE FROM password_resets WHERE user_id = ? OR expires_at < ?').run(u.id, Date.now())
    db.prepare('INSERT INTO password_resets VALUES (?, ?, ?)').run(hashToken(token), u.id, Date.now() + 30 * 60_000)
    const base = (process.env.APP_URL || 'http://localhost:3000').replace(/\/+$/, '')
    event.waitUntil(sendResetMail(email, `${base}/reset?token=${token}`).catch((e) => console.error('[重設密碼]', e.message)))
  }
  return { ok: true } // 不管有沒有這個帳號,回應都一樣
})
