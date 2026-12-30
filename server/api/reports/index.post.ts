import { randomUUID } from 'node:crypto'

export default defineEventHandler(async (event) => {
  const me = requireUser(event)
  limit(`report:${me.id}`, 20, 60)
  const size = Number(getHeader(event, 'content-length'))
  if (!(size > 0)) throw fail('缺少內容', 411)
  if (size > PHOTO_MAX + 20_000) throw fail('照片太大了（上限 10 MB）', 413)
  const parts = (await readMultipartFormData(event)) ?? []
  const field = (n: string) => parts.find((p) => p.name === n)?.data.toString('utf8')
  const animal = field('animal'), kind = field('kind'), lat = Number(field('lat') || NaN), lng = Number(field('lng') || NaN)
  const description = text(field('description'), DESCRIPTION_MAX), place = text(field('place'), PLACE_MAX)
  if (!isAnimal(animal)) throw fail('請選擇動物種類')
  if (!isKind(kind)) throw fail('請選擇狀況')
  if (!inTaiwan(lat, lng)) throw fail('位置要在台灣範圍內')
  const file = parts.find((p) => p.name === 'photo')
  const photo = file?.data.length ? await savePhoto(file.data) : null
  const id = randomUUID(), at = new Date().toISOString(), db = useDb()
  try {
    transaction(() => {
      db.prepare("INSERT INTO reports (id, user_id, animal, kind, status, description, place, lat, lng, photo, created_at) VALUES (?, ?, ?, ?, 'open', ?, ?, ?, ?, ?, ?)").run(id, me.id, animal, kind, description, place, lat, lng, photo, at)
      db.prepare("INSERT INTO report_updates (report_id, status, note, by_name, at) VALUES (?, 'open', '', ?, ?)").run(id, me.name, at)
    })
  } catch (e) {
    if (photo) await deletePhoto(photo)
    throw e
  }
  setResponseStatus(event, 201)
  return { id }
})
