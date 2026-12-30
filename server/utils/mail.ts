/** 寄重設密碼信。沒設定 RESEND_API_KEY 時,只有開發模式會把連結印出來 */
export async function sendResetMail(to: string, link: string) {
  const key = process.env.RESEND_API_KEY
  if (!key) {
    if (import.meta.dev) console.info(`[重設密碼] ${to} → ${link}`)
    else console.error('[重設密碼] 沒有設定 RESEND_API_KEY,信沒有寄出')
    return
  }
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: process.env.EMAIL_FROM, to, subject: '重設你的密碼',
      text: `有人要求重設你在動物通報平台的密碼。\n\n點這個連結設定新密碼（30 分鐘內有效）:\n${link}\n\n如果不是你本人，不用理會這封信。`,
    }),
  })
  if (!res.ok) console.error('[重設密碼] 寄信失敗', res.status)
}
