export default defineEventHandler(async (event) => {
  limit(`reset:${clientIp(event)}`, 20, 60)
  const b = (await readBody(event)) ?? {}, password = cleanPassword(b.password), token = hashToken(text(b.token, 100))
  const hash = await hashPassword(password), db = useDb()
  // 連結只能用一次:先刪掉,刪得到才算數
  const r = db.prepare('DELETE FROM password_resets WHERE token_hash = ? AND expires_at > ? RETURNING user_id').get(token, Date.now()) as { user_id: string } | undefined
  if (!r) throw fail('這個連結已經失效，請重新申請')
  transaction(() => {
    db.prepare('UPDATE users SET password = ? WHERE id = ?').run(hash, r.user_id)
    db.prepare('DELETE FROM sessions WHERE user_id = ?').run(r.user_id) // 其他裝置全部登出
  })
  return { ok: true }
})
