// 純靜態展示版的「假後端」:把送往 /api 的 fetch 攔下來,改讀寫瀏覽器的 localStorage。規則跟 server/api 一致
import type { Ref } from 'vue'
import type { Me, Report, ReportUpdate, Status } from '#shared/utils/options'
import seed from '#shared/demo-reports.json'

type Stored = Omit<Report, 'mine'> & { owner: string; updates: ReportUpdate[] }
interface Data { me: Me | null; reports: Stored[] }
const KEY = 'animal-plate-demo-1'
const USERS: Record<string, Me> = {
  user: { id: 'user', name: '熱心民眾', email: '', role: 'user' },
  admin: { id: 'admin', name: '示範管理員', email: '', role: 'admin' },
}

function fresh(): Data {
  const at = (h: number) => new Date(Date.now() - h * 36e5).toISOString()
  const reports = seed.map(({ hoursAgo: h, ...r }, i) => {
    const updates: ReportUpdate[] = [{ status: 'open', note: '', by: '示範帳號', at: at(h) }]
    if (r.status !== 'open') updates.push({ status: 'working', note: '已聯絡附近志工前往查看。', by: '示範管理員', at: at(h - 1) })
    if (r.status === 'done') updates.push({ status: 'done', note: '傷勢穩定，休養後會野放。', by: '示範管理員', at: at(h - 20) })
    return { ...r, id: `demo-${i + 1}`, photo: null, createdAt: at(h), reporter: '示範帳號', owner: 'demo', updates } as Stored
  })
  return { me: null, reports }
}
function load(): Data {
  try { const d = JSON.parse(localStorage.getItem(KEY) || 'null'); if (d?.reports) return d } catch { /* 壞掉就重來 */ }
  return fresh()
}
export const clearDemo = () => localStorage.removeItem(KEY)

class DemoError extends Error { constructor(message: string, public statusCode = 400) { super(message) } }
const fail = (message: string, statusCode = 400) => new DemoError(message, statusCode)

/** 縮到 800px 存成 data: 網址,localStorage 只有約 5 MB */
async function toDataUrl(file: Blob) {
  const img = await createImageBitmap(file).catch(() => { throw fail('這張照片讀不出來，請換 JPG、PNG 或 WebP') })
  const k = Math.min(1, 800 / Math.max(img.width, img.height))
  const c = Object.assign(document.createElement('canvas'), { width: Math.round(img.width * k), height: Math.round(img.height * k) })
  c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height)
  return c.toDataURL('image/jpeg', 0.75)
}

async function handle(path: string, method: string, q: Record<string, string>, body: any) {
  const data = load(), me = data.me
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(data)) } catch { throw fail('瀏覽器的空間滿了，請刪掉幾筆有照片的通報') } }
  const view = ({ owner, updates, ...r }: Stored): Report => ({ ...r, mine: owner === me?.id })
  const signedIn = () => { if (!me) throw fail('請先登入', 401); return me }

  if (path === '/api/auth/me') return { user: me }
  if (path === '/api/auth/login') { data.me = USERS[body.role] ?? USERS.user!; save(); return data.me }
  if (path === '/api/auth/logout') { data.me = null; save(); return { ok: true } }
  if (path === '/api/reports' && method === 'GET') {
    return data.reports.filter((r) => (!q.status || r.status === q.status) && (!q.kind || r.kind === q.kind) && (q.mine !== '1' || r.owner === me?.id))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt)).map(view)
  }
  if (path === '/api/reports' && method === 'POST') {
    const who = signedIn(), f = body as FormData, get = (k: string) => String(f.get(k) ?? '').trim(), animal = get('animal'), kind = get('kind'), lat = Number(get('lat') || NaN), lng = Number(get('lng') || NaN)
    if (!isAnimal(animal) || !isKind(kind)) throw fail('請選擇動物種類和狀況')
    if (!inTaiwan(lat, lng)) throw fail('位置要在台灣範圍內')
    const photo = f.get('photo'), at = new Date().toISOString(), id = `my-${Date.now().toString(36)}`
    data.reports.push({ id, animal, kind, status: 'open', description: get('description').slice(0, DESCRIPTION_MAX), place: get('place').slice(0, PLACE_MAX), lat, lng, photo: photo instanceof Blob ? await toDataUrl(photo) : null, createdAt: at, reporter: who.name, owner: who.id, updates: [{ status: 'open', note: '', by: who.name, at }] })
    save()
    return { id }
  }
  const i = data.reports.findIndex((r) => path === `/api/reports/${r.id}`), r = data.reports[i]
  if (!r) throw fail('找不到這筆通報', 404)
  if (method === 'GET') return { ...view(r), updates: r.updates }
  const who = signedIn()
  if (method === 'PATCH') {
    if (who.role !== 'admin') throw fail('只有管理員可以更新處理狀態', 403)
    r.status = body.status as Status
    r.updates.push({ status: r.status, note: String(body.note ?? '').trim().slice(0, 300), by: who.name, at: new Date().toISOString() })
  } else {
    if (who.role !== 'admin' && r.owner !== who.id) throw fail('只能刪除自己的通報', 403)
    data.reports.splice(i, 1)
  }
  save()
  return { ok: true }
}

export function installDemoApi(me: Ref<Me | null>) {
  me.value = load().me
  const real = window.fetch.bind(window), base = `${useRuntimeConfig().app.baseURL.replace(/\/+$/, '')}/api/`
  window.fetch = async (input, init) => {
    const url = new URL(input instanceof Request ? input.url : String(input), location.href)
    if (url.origin !== location.origin || !url.pathname.startsWith(base)) return real(input, init)
    const method = (init?.method ?? (input instanceof Request ? input.method : 'GET')).toUpperCase(), raw = init?.body
    const reply = (data: unknown, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json' } })
    try {
      return reply(await handle(`/api/${url.pathname.slice(base.length)}`, method, Object.fromEntries(url.searchParams), raw instanceof FormData ? raw : typeof raw === 'string' ? JSON.parse(raw) : {}))
    } catch (e) {
      if (e instanceof DemoError) return reply({ statusCode: e.statusCode, message: e.message }, e.statusCode)
      throw e
    }
  }
}
