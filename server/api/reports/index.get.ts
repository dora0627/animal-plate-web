export default defineEventHandler((event) => {
  const q = getQuery(event), me = currentUser(event), where: string[] = [], args: string[] = []
  if (isStatus(q.status)) { where.push('r.status = ?'); args.push(q.status) }
  if (isKind(q.kind)) { where.push('r.kind = ?'); args.push(q.kind) }
  if (q.mine === '1') {
    if (!me) throw createError({ statusCode: 401, message: '請先登入' })
    where.push('r.user_id = ?'); args.push(me.id)
  }
  const rows = useDb().prepare(`${REPORT_SQL} ${where.length ? `WHERE ${where.join(' AND ')}` : ''} ORDER BY r.created_at DESC LIMIT 300`).all(...args)
  return rows.map((r) => toReport(r, me))
})
