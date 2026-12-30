let dummy: Promise<string> | undefined

export default defineEventHandler(async (event) => {
  const b = (await readBody(event)) ?? {}
  const email = text(b.email, 254).toLowerCase(), password = typeof b.password === 'string' ? b.password.slice(0, 200) : ''
  limit(`login:${clientIp(event)}`, 30, 15)
  limit(`login:${email}`, 10, 15)
  const u = useDb().prepare('SELECT id, name, email, role, password FROM users WHERE email = ?').get(email) as { id: string; name: string; email: string; role: string; password: string } | undefined
  // 帳號不存在時也花一樣的時間,不讓人用回應快慢猜哪些 Email 有註冊
  const ok = await verifyPassword(password, u?.password ?? await (dummy ??= hashPassword('-')))
  if (!u || !ok) throw fail('Email 或密碼不正確', 401)
  startSession(event, u.id)
  return { id: u.id, name: u.name, email: u.email, role: u.role }
})
