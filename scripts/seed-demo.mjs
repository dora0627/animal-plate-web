// 放幾筆示範通報,展示用:npm run seed-demo(會先清掉上次的示範資料,不動其他資料)
import { randomUUID } from 'node:crypto'
import { existsSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
const file = join(resolve(process.env.DATA_DIR || './data'), 'animals.sqlite')
if (!existsSync(file)) { console.error('還沒有資料庫,請先啟動一次網站並打開首頁'); process.exit(1) }
const db = new DatabaseSync(file)
db.exec('PRAGMA foreign_keys = ON; BEGIN')
db.prepare("DELETE FROM users WHERE id = 'demo'").run()
const now = Date.now(), at = (h) => new Date(now - h * 36e5).toISOString()
db.prepare("INSERT INTO users VALUES ('demo', '示範帳號', 'demo@example.invalid', '不能登入', 'user', ?)").run(at(200)) // 密碼不是雜湊格式,登入不了
const rows = [
  ['cat', 'injured', 'open', '橘貓後腳跛行,躲在花圃裡,會怕人。', '成功大學光復校區側門', 22.9975, 120.2168, 2],
  ['dog', 'stray', 'working', '黑色中型犬,沒有項圈,個性溫和。', '安平老街入口', 23.0011, 120.1606, 9],
  ['reptile', 'invasive', 'open', '約一公尺長的綠鬣蜥,在水溝邊曬太陽。', '林園工業區排水溝', 22.5059, 120.3857, 20],
  ['bird', 'injured', 'done', '小麻雀翅膀受傷,已送獸醫院。', '臺中公園', 24.1448, 120.6846, 46],
  ['dog', 'lost', 'open', '柴犬「麻糬」走失,紅色項圈,叫名字會回應。', '大安森林公園', 25.0297, 121.5358, 5],
  ['fish', 'invasive', 'working', '池子裡有好幾隻玻璃魚和魚虎。', '澄清湖', 22.6586, 120.3520, 70],
  ['other', 'other', 'open', '有隻松鼠卡在護欄中間。', '花蓮美崙山公園', 23.9905, 121.6150, 30],
]
for (const [animal, kind, status, description, place, lat, lng, h] of rows) {
  const id = randomUUID(), up = db.prepare('INSERT INTO report_updates (report_id, status, note, by_name, at) VALUES (?, ?, ?, ?, ?)')
  db.prepare('INSERT INTO reports (id, user_id, animal, kind, status, description, place, lat, lng, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)').run(id, 'demo', animal, kind, status, description, place, lat, lng, at(h))
  up.run(id, 'open', '', '示範帳號', at(h))
  if (status !== 'open') up.run(id, 'working', '已聯絡附近志工前往查看。', '示範管理員', at(h - 1))
  if (status === 'done') up.run(id, 'done', '傷勢穩定,休養後會野放。', '示範管理員', at(h - 20))
}
db.exec('COMMIT')
console.log(`放好 ${rows.length} 筆示範通報`)
