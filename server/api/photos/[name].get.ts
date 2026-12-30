import { createReadStream } from 'node:fs'
import { stat } from 'node:fs/promises'
import { join } from 'node:path'

export default defineEventHandler(async (event) => {
  const name = getRouterParam(event, 'name') || ''
  if (!/^[0-9a-f-]{36}(-s)?\.webp$/.test(name)) throw createError({ statusCode: 404 })
  const path = join(photoDir(), name), s = await stat(path).catch(() => null)
  if (!s) throw createError({ statusCode: 404 })
  setHeaders(event, { 'Content-Type': 'image/webp', 'Content-Length': s.size, 'Cache-Control': 'public, max-age=31536000, immutable' })
  return sendStream(event, createReadStream(path))
})
