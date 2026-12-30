// 放幾筆示範通報,展示用:npm run seed-demo(會先清掉上次的示範資料,不動其他資料)
import { randomUUID } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
const file = join(resolve(process.env.DATA_DIR || './data'), 'animals.sqlite')
if (!existsSync(file)) { console.error('還沒有資料庫,請先啟動一次網站並打開首頁'); process.exit(1) }
const db = new DatabaseSync(file)
db.exec('PRAGMA foreign_keys = ON; BEGIN')
db.prepare("DELETE FROM users WHERE id = 'demo'").run()
const now = Date.now(), at = (h) => new Date(now - h * 36e5).toISOString()
db.prepare("INSERT INTO users VALUES ('demo', '示範帳號', 'demo@example.invalid', '不能登入', 'user', ?)").run(at(200)) // 密碼不是雜湊格式,登入不了
const rows = JSON.parse(readFileSync(new URL('../shared/demo-reports.json', import.meta.url), 'utf8'))
for (const { animal, kind, status, description, place, lat, lng, hoursAgo: h } of rows) {
  const id = randomUUID(), up = db.prepare('INSERT INTO report_updates (report_id, status, note, by_name, at) VALUES (?, ?, ?, ?, ?)')
  db.prepare('INSERT INTO reports (id, user_id, animal, kind, status, description, place, lat, lng, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)').run(id, 'demo', animal, kind, status, description, place, lat, lng, at(h))
  up.run(id, 'open', '', '示範帳號', at(h))
  if (status !== 'open') up.run(id, 'working', '已聯絡附近志工前往查看。', '示範管理員', at(h - 1))
  if (status === 'done') up.run(id, 'done', '傷勢穩定,休養後會野放。', '示範管理員', at(h - 20))
}
db.exec('COMMIT')
console.log(`放好 ${rows.length} 筆示範通報`)
