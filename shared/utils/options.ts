export const ANIMALS = { dog: '狗', cat: '貓', bird: '鳥', reptile: '蛇、蜥蜴、龜', fish: '魚、水生', other: '其他動物' } as const
export const KINDS = { injured: '受傷待援', stray: '流浪動物', lost: '走失協尋', invasive: '外來入侵種', other: '其他狀況' } as const
export const STATUSES = { open: '待處理', working: '處理中', done: '已完成' } as const
export type Animal = keyof typeof ANIMALS
export type Kind = keyof typeof KINDS
export type Status = keyof typeof STATUSES

export interface Report {
  id: string; animal: Animal; kind: Kind; status: Status; description: string; place: string
  lat: number; lng: number; photo: string | null; createdAt: string; reporter: string; mine: boolean
}
export interface ReportUpdate { status: Status; note: string; by: string; at: string }
export interface Me { id: string; name: string; email: string; role: 'user' | 'admin' }

/** 台灣本島與離島的範圍,通報位置要在裡面 */
export const inTaiwan = (lat: number, lng: number) => lat >= 21.5 && lat <= 26.5 && lng >= 118 && lng <= 122.6
export const DESCRIPTION_MAX = 500
export const PLACE_MAX = 80
export const PASSWORD_MIN = 8

const own = (o: object, k: unknown) => typeof k === 'string' && Object.hasOwn(o, k)
export const isAnimal = (v: unknown): v is Animal => own(ANIMALS, v)
export const isKind = (v: unknown): v is Kind => own(KINDS, v)
export const isStatus = (v: unknown): v is Status => own(STATUSES, v)
