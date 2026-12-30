import type { ReportUpdate } from '#shared/utils/options'

export default defineEventHandler((event) => {
  const db = useDb(), id = getRouterParam(event, 'id')!, row = db.prepare(`${REPORT_SQL} WHERE r.id = ?`).get(id)
  if (!row) throw createError({ statusCode: 404, message: '找不到這筆通報' })
  const updates = db.prepare('SELECT status, note, by_name AS "by", at FROM report_updates WHERE report_id = ? ORDER BY id').all(id).map((u) => ({ ...u }))
  return { ...toReport(row, currentUser(event)), updates: updates as unknown as ReportUpdate[] }
})
