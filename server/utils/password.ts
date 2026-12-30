import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto'

const N = 2 ** 15, R = 8, P = 1, LEN = 32
const derive = (password: string, salt: Buffer, n = N) => new Promise<Buffer>((ok, fail) =>
  scrypt(password.normalize('NFKC'), salt, LEN, { N: n, r: R, p: P, maxmem: 256 * n * R }, (e, k) => (e ? fail(e) : ok(k))))

export async function hashPassword(password: string) {
  const salt = randomBytes(16)
  return `scrypt$${N}$${salt.toString('base64')}$${(await derive(password, salt)).toString('base64')}`
}

export async function verifyPassword(password: string, stored: string) {
  const [kind, n, salt, key] = stored.split('$')
  if (kind !== 'scrypt' || !n || !salt || !key) return false
  return timingSafeEqual(await derive(password, Buffer.from(salt, 'base64'), +n), Buffer.from(key, 'base64'))
}

export const newToken = () => randomBytes(32).toString('base64url')
export const hashToken = (t: string) => createHash('sha256').update(t).digest('hex')
