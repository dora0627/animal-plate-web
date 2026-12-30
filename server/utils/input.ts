export const fail = (message: string, statusCode = 400) => createError({ statusCode, message })
export const text = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '')

export function cleanEmail(v: unknown) {
  const e = text(v, 254).toLowerCase()
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) throw fail('Email 格式不正確')
  return e
}
export function cleanPassword(v: unknown) {
  if (typeof v !== 'string' || v.length < PASSWORD_MIN) throw fail(`密碼至少要 ${PASSWORD_MIN} 個字`)
  if (v.length > 200) throw fail('密碼太長了')
  return v
}
