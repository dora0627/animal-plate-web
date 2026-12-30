// 把已註冊的帳號設成管理員:npm run make-admin -- someone@example.com
import { join, resolve } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
const email = process.argv[2]?.trim().toLowerCase()
if (!email) { console.error('用法:npm run make-admin -- 你的 Email'); process.exit(1) }
const db = new DatabaseSync(join(resolve(process.env.DATA_DIR || './data'), 'animals.sqlite'))
const r = db.prepare("UPDATE users SET role = 'admin' WHERE email = ?").run(email)
console.log(r.changes ? `${email} 已是管理員` : `找不到 ${email},請先在網站上註冊`)
process.exit(r.changes ? 0 : 1)
