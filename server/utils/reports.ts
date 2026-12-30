import type { Me, Report } from '#shared/utils/options'

export const REPORT_SQL = `SELECT r.id, r.animal, r.kind, r.status, r.description, r.place, r.lat, r.lng, r.photo, r.created_at AS createdAt, r.user_id AS userId, u.name AS reporter
  FROM reports r JOIN users u ON u.id = r.user_id`

export function toReport(row: Record<string, unknown>, me: Me | null): Report {
  const { userId, ...r } = row
  return { ...r, mine: userId === me?.id } as unknown as Report
}
