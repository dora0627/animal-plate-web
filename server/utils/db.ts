import { mkdirSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { DatabaseSync } from 'node:sqlite'

export const dataDir = () => resolve(process.env.DATA_DIR || './data')
export const photoDir = () => join(dataDir(), 'photos')

let db: DatabaseSync | undefined

export function useDb() {
  if (db) return db
  mkdirSync(photoDir(), { recursive: true })
  db = new DatabaseSync(join(dataDir(), 'animals.sqlite'))
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;
    PRAGMA busy_timeout = 3000;
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL UNIQUE, password TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')), created_at TEXT NOT NULL
    );
    -- token 只存雜湊：資料庫外流也不能拿來登入或重設密碼
    CREATE TABLE IF NOT EXISTS sessions (
      token_hash TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, expires_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS password_resets (
      token_hash TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, expires_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS reports (
      id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      animal TEXT NOT NULL, kind TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'open',
      description TEXT NOT NULL, place TEXT NOT NULL, lat REAL NOT NULL, lng REAL NOT NULL, photo TEXT, created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS reports_created ON reports (created_at DESC);
    CREATE INDEX IF NOT EXISTS reports_user ON reports (user_id);
    CREATE TABLE IF NOT EXISTS report_updates (
      id INTEGER PRIMARY KEY, report_id TEXT NOT NULL REFERENCES reports(id) ON DELETE CASCADE,
      status TEXT NOT NULL, note TEXT NOT NULL, by_name TEXT NOT NULL, at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS updates_report ON report_updates (report_id);
  `)
  return db
}

export function transaction<T>(fn: () => T): T {
  const d = useDb()
  d.exec('BEGIN IMMEDIATE')
  try {
    const r = fn()
    d.exec('COMMIT')
    return r
  } catch (e) {
    d.exec('ROLLBACK')
    throw e
  }
}
