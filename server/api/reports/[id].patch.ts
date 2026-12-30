export default defineEventHandler(async (event) => {
  const me = requireAdmin(event), id = getRouterParam(event, 'id')!, b = (await readBody(event)) ?? {}, note = text(b.note, 300)
  if (!isStatus(b.status)) throw fail('狀態不正確')
  const db = useDb()
  transaction(() => {
    if (!db.prepare('UPDATE reports SET status = ? WHERE id = ?').run(b.status, id).changes) throw createError({ statusCode: 404, message: '找不到這筆通報' })
    db.prepare('INSERT INTO report_updates (report_id, status, note, by_name, at) VALUES (?, ?, ?, ?, ?)').run(id, b.status, note, me.name, new Date().toISOString())
  })
  return { ok: true }
})
