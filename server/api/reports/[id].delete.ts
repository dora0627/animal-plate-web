export default defineEventHandler(async (event) => {
  const me = requireUser(event), id = getRouterParam(event, 'id')!, db = useDb()
  const r = db.prepare('SELECT user_id, photo FROM reports WHERE id = ?').get(id) as { user_id: string; photo: string | null } | undefined
  if (!r) throw createError({ statusCode: 404, message: '找不到這筆通報' })
  if (r.user_id !== me.id && me.role !== 'admin') throw createError({ statusCode: 403, message: '只能刪除自己的通報' })
  db.prepare('DELETE FROM reports WHERE id = ?').run(id)
  if (r.photo) await deletePhoto(r.photo)
  return { ok: true }
})
