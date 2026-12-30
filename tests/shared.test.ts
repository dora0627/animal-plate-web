import { describe, expect, it } from 'vitest'
import { hashPassword, verifyPassword } from '../server/utils/password'
import { inTaiwan, isAnimal, isStatus } from '../shared/utils/options'
import { SHELTERS } from '../shared/utils/shelters'

describe('收容所資料', () => {
  it('座標都在台灣,名稱、座標、地址都不重複', () => {
    for (const s of SHELTERS) expect(inTaiwan(s.lat, s.lng), s.name).toBe(true)
    for (const k of ['name', 'address'] as const) { const v = SHELTERS.map((s) => s[k]).filter(Boolean); expect(new Set(v).size).toBe(v.length) }
    expect(new Set(SHELTERS.map((s) => `${s.lat},${s.lng}`)).size).toBe(SHELTERS.length)
  })
})
describe('輸入檢查', () => {
  it('不接受清單以外的值', () => { expect(isAnimal('cat')).toBe(true); expect(isAnimal('toString')).toBe(false); expect(isStatus(['open'])).toBe(false) })
  it('位置要在台灣', () => { expect(inTaiwan(NaN, 121)).toBe(false); expect(inTaiwan(24.44, 118.32)).toBe(true); expect(inTaiwan(35, 139)).toBe(false) })
})
it('密碼存成加鹽雜湊', async () => {
  const a = await hashPassword('正確的密碼123'), b = await hashPassword('正確的密碼123')
  expect(a).not.toBe(b); expect(a).not.toContain('正確'); expect(await verifyPassword('正確的密碼123', a)).toBe(true); expect(await verifyPassword('錯的', a)).toBe(false); expect(await verifyPassword('x', '不能登入')).toBe(false)
})
