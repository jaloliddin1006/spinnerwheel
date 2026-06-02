import Database from 'better-sqlite3'
import path from 'path'
import { fileURLToPath } from 'url'
import fs from 'fs'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const DB_PATH = process.env.DB_PATH || path.join(__dirname, '../../data/users.db')

fs.mkdirSync(path.dirname(DB_PATH), { recursive: true })

const db = new Database(DB_PATH)

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY,
    first_name TEXT NOT NULL DEFAULT '',
    last_name  TEXT NOT NULL DEFAULT '',
    username   TEXT NOT NULL DEFAULT '',
    language_code TEXT NOT NULL DEFAULT '',
    created_at INTEGER NOT NULL DEFAULT (unixepoch()),
    last_seen  INTEGER NOT NULL DEFAULT (unixepoch())
  )
`)

export const upsertUser = (user) =>
  db.prepare(`
    INSERT INTO users (id, first_name, last_name, username, language_code)
    VALUES (@id, @first_name, @last_name, @username, @language_code)
    ON CONFLICT(id) DO UPDATE SET
      first_name    = excluded.first_name,
      last_name     = excluded.last_name,
      username      = excluded.username,
      language_code = excluded.language_code,
      last_seen     = unixepoch()
  `).run(user)

export const getUserCount = () =>
  db.prepare('SELECT COUNT(*) as n FROM users').get().n

export const getAllUserIds = () =>
  db.prepare('SELECT id FROM users').all().map(r => r.id)

export default db
