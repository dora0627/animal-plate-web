import { randomUUID } from 'node:crypto'
import { unlink } from 'node:fs/promises'
import { join } from 'node:path'
import sharp from 'sharp'

export const PHOTO_MAX = 10 * 1024 * 1024

/** 重新編碼成 WebP(大圖與縮圖)。這樣也會去掉照片裡的 GPS、手機型號等資訊 */
export async function savePhoto(data: Buffer) {
  const id = randomUUID()
  try {
    const img = sharp(data, { limitInputPixels: 60_000_000 }).rotate()
    const { format } = await img.metadata()
    if (!['jpeg', 'png', 'webp', 'heif'].includes(format || '')) throw new Error('format')
    await img.clone().resize(1600, 1600, { fit: 'inside', withoutEnlargement: true }).webp({ quality: 80 }).toFile(join(photoDir(), `${id}.webp`))
    await img.clone().resize(480, 480, { fit: 'cover' }).webp({ quality: 75 }).toFile(join(photoDir(), `${id}-s.webp`))
  } catch {
    await deletePhoto(id)
    throw fail('這張照片讀不出來，請換 JPG、PNG 或 WebP')
  }
  return id
}

export async function deletePhoto(id: string) {
  for (const f of [`${id}.webp`, `${id}-s.webp`]) await unlink(join(photoDir(), f)).catch(() => {})
}
