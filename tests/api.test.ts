// 啟動建置好的網站實際打 API。先跑 npm run build
import { type ChildProcess, execFileSync, spawn } from 'node:child_process'
import { existsSync, mkdtempSync, readdirSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import sharp from 'sharp'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { hashToken } from '../server/utils/password'

const PORT = 4873, BASE = `http://127.0.0.1:${PORT}`, dir = mkdtempSync(join(tmpdir(), 'animal-')), built = existsSync('.output/server/index.mjs')
let srv: ChildProcess
const call = async (method: string, path: string, body?: unknown, cookie = '', headers: Record<string, string> = {}) => {
  const form = body instanceof FormData
  const res = await fetch(BASE + path, { method, headers: { origin: BASE, cookie, ...(body && !form ? { 'content-type': 'application/json' } : {}), ...headers }, body: form ? body : body ? JSON.stringify(body) : undefined })
  return { status: res.status, cookie: res.headers.get('set-cookie')?.split(';')[0] ?? '', raw: res.headers.get('set-cookie') ?? '', data: await res.json().catch(() => null) }
}
const join_ = (name: string) => call('POST', '/api/auth/register', { name, email: `${name}@example.test`, password: 'password1' })
const report = async (over: Record<string, string> = {}, photo?: Buffer) => {
  const f = new FormData()
  for (const [k, v] of Object.entries({ animal: 'cat', kind: 'injured', lat: '23', lng: '120.2', description: '測試', place: '', ...over })) f.append(k, v)
  if (photo) f.append('photo', new Blob([new Uint8Array(photo)]), 'a.jpg')
  // 正式瀏覽器會帶 content-length;fetch 也會,因為 FormData 的長度已知
  return f
}

describe.skipIf(!built)('API', () => {
  let ann = '', bob = '', id = ''
  beforeAll(async () => {
    srv = spawn('node', ['.output/server/index.mjs'], { env: { ...process.env, PORT: String(PORT), HOST: '127.0.0.1', DATA_DIR: dir, APP_URL: BASE, RESEND_API_KEY: '' }, stdio: 'ignore' })
    for (let i = 0; i < 60; i++) { if (await fetch(`${BASE}/api/reports`).then((r) => r.ok, () => false)) break; await new Promise((r) => setTimeout(r, 150)) }
    ann = (await join_('ann')).cookie; bob = (await join_('bob')).cookie
  }, 20_000)
  afterAll(() => { srv?.kill(); rmSync(dir, { recursive: true, force: true }) })

  it('註冊與登入', async () => {
    expect((await join_('ann')).status).toBe(409)
    expect((await call('POST', '/api/auth/register', { name: 'x', email: 'x@example.test', password: 'short' })).status).toBe(400)
    expect((await call('POST', '/api/auth/login', { email: 'ann@example.test', password: 'wrong' })).status).toBe(401)
    const ok = await call('POST', '/api/auth/login', { email: 'ANN@example.test', password: 'password1' })
    expect(ok.status).toBe(200); expect(ok.raw).toMatch(/HttpOnly/i); expect(JSON.stringify(ok.data)).not.toContain('scrypt')
    expect((await call('GET', '/api/auth/me', undefined, ok.cookie)).data.user.name).toBe('ann')
    await call('POST', '/api/auth/logout', {}, ok.cookie)
    expect((await call('GET', '/api/auth/me', undefined, ok.cookie)).data.user).toBe(null)
  })
  it('擋掉別的網站送來的請求', async () => {
    expect((await call('POST', '/api/auth/login', {}, '', { origin: 'https://evil.example' })).status).toBe(403)
    expect((await call('POST', '/api/auth/login', {}, '', { origin: 'null' })).status).toBe(403)
  })
  it('通報:要登入、檢查內容、照片去除位置資訊', async () => {
    const jpg = await sharp({ create: { width: 2400, height: 1200, channels: 3, background: '#c63' } }).withExif({ IFD0: { Make: 'SecretPhone' } }).jpeg().toBuffer()
    expect((await call('POST', '/api/reports', await report())).status).toBe(401)
    expect((await call('POST', '/api/reports', await report({ lat: '' }), ann)).status).toBe(400)
    expect((await call('POST', '/api/reports', await report({ animal: 'dragon' }), ann)).status).toBe(400)
    expect((await call('POST', '/api/reports', await report({}, Buffer.from('<svg onload=alert(1)>')), ann)).status).toBe(400)
    const made = await call('POST', '/api/reports', await report({}, jpg), ann)
    expect(made.status).toBe(201); id = made.data.id
    const r = (await call('GET', `/api/reports/${id}`, undefined, ann)).data
    expect(r).toMatchObject({ mine: true, status: 'open', reporter: 'ann' }); expect(JSON.stringify(r)).not.toContain('@')
    const img = Buffer.from(await (await fetch(`${BASE}/api/photos/${r.photo}.webp`)).arrayBuffer()), meta = await sharp(img).metadata()
    expect([meta.format, meta.width, meta.exif]).toEqual(['webp', 1600, undefined])
    expect((await fetch(`${BASE}/api/photos/..%2Fanimals.sqlite`)).status).toBe(404)
  })
  it('只有管理員能改狀態;只能刪自己的通報', async () => {
    expect((await call('PATCH', `/api/reports/${id}`, { status: 'done' }, ann)).status).toBe(403)
    expect((await call('DELETE', `/api/reports/${id}`, undefined, bob)).status).toBe(403)
    execFileSync('node', ['scripts/make-admin.mjs', 'bob@example.test'], { env: { ...process.env, DATA_DIR: dir } })
    expect((await call('PATCH', `/api/reports/${id}`, { status: 'nope' }, bob)).status).toBe(400)
    expect((await call('PATCH', `/api/reports/${id}`, { status: 'working', note: '前往中' }, bob)).status).toBe(200)
    expect((await call('GET', `/api/reports/${id}`)).data.updates.at(-1)).toMatchObject({ status: 'working', note: '前往中', by: 'bob' })
    expect((await call('GET', '/api/reports?mine=1', undefined, bob)).data).toHaveLength(0)
    expect((await call('GET', '/api/reports?status=working')).data).toHaveLength(1)
    expect((await call('DELETE', `/api/reports/${id}`, undefined, ann)).status).toBe(200)
    expect(readdirSync(join(dir, 'photos'))).toHaveLength(0)
  })
  it('忘記密碼:不透露帳號存不存在,連結只能用一次,舊登入全部失效', async () => {
    const a = await call('POST', '/api/auth/forgot', { email: 'ann@example.test' }), b = await call('POST', '/api/auth/forgot', { email: 'nobody@example.test' })
    expect(a.data).toEqual(b.data)
    const db = new DatabaseSync(join(dir, 'animals.sqlite'))
    expect((db.prepare('SELECT count(*) n FROM password_resets').get() as any).n).toBe(1)
    db.prepare('UPDATE password_resets SET token_hash = ?').run(hashToken('known-token')); db.close() // 真正的 token 只在信裡
    expect((await call('POST', '/api/auth/reset', { token: 'bad', password: 'newpassword' })).status).toBe(400)
    expect((await call('POST', '/api/auth/reset', { token: 'known-token', password: 'newpassword' })).status).toBe(200)
    expect((await call('POST', '/api/auth/reset', { token: 'known-token', password: 'again12345' })).status).toBe(400)
    expect((await call('GET', '/api/auth/me', undefined, ann)).data.user).toBe(null)
    expect((await call('POST', '/api/auth/login', { email: 'ann@example.test', password: 'newpassword' })).status).toBe(200)
  })
  it('一直猜密碼會被擋下', async () => {
    const s = []
    for (let i = 0; i < 12; i++) s.push((await call('POST', '/api/auth/login', { email: 'bob@example.test', password: `guess${i}` })).status)
    expect(s.at(-1)).toBe(429)
  })
})
