// Reads and writes the app's saved data: one JSON file, `data.json`, in a folder
// the caller passes in (the app's data folder). Runs in Electron's main process (Node).
// Kept free of Electron so it can be tested on a temporary folder.

import fs from 'node:fs'
import path from 'node:path'

export const DATA_FILE_NAME = 'data.json'

/** True if `value` is a plain object whose values are all strings. */
export function isStringRecord(value) {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false
  return Object.values(value).every((entry) => typeof entry === 'string')
}

/** `data.broken-2026-12-16T09-05-00.json`, in local time. */
export function brokenFileName(date) {
  const two = (n) => String(n).padStart(2, '0')
  const day = `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`
  const time = `${two(date.getHours())}-${two(date.getMinutes())}-${two(date.getSeconds())}`
  return `data.broken-${day}T${time}.json`
}

/** A name for the broken file that is not taken yet. */
function freeBrokenPath(dir, date) {
  const base = brokenFileName(date)
  let candidate = path.join(dir, base)
  for (let n = 1; fs.existsSync(candidate); n++) {
    candidate = path.join(dir, base.replace(/\.json$/, `-${n}.json`))
  }
  return candidate
}

/** A copy of `data` with no prototype, so keys like `constructor` are plain keys. */
function toRecord(data) {
  const record = Object.create(null)
  for (const [key, value] of Object.entries(data)) record[key] = value
  return record
}

/**
 * Reads `data.json` from `dir`.
 *
 * - `status: 'missing'`: there is no file yet (first start), `data` is empty.
 * - `status: 'ok'`: the file was read, `data` holds it.
 * - `status: 'broken'`: the file was not a JSON object of strings. It has been
 *   renamed to `data.broken-<date and time>.json` (`brokenPath`), `data` is empty.
 *
 * `writable` is `false` when the file could not be read or moved aside. Then the
 * caller must not write, so a file we could not read is never overwritten.
 */
export function loadDataFile(dir, now = new Date()) {
  const file = path.join(dir, DATA_FILE_NAME)

  let text
  try {
    text = fs.readFileSync(file, 'utf8')
  } catch (error) {
    if (error?.code === 'ENOENT') return { status: 'missing', data: toRecord({}), writable: true }
    // The file is there but cannot be read (locked, no permission, ...).
    return { status: 'unreadable', data: toRecord({}), writable: false, error }
  }

  let parsed
  let valid = false
  try {
    parsed = JSON.parse(text)
    valid = isStringRecord(parsed)
  } catch {
    valid = false
  }
  if (valid) return { status: 'ok', data: toRecord(parsed), writable: true }

  const brokenPath = freeBrokenPath(dir, now)
  try {
    fs.renameSync(file, brokenPath)
  } catch (error) {
    return { status: 'broken', data: toRecord({}), writable: false, error }
  }
  // An empty file in its place at once: otherwise the next start would find no file
  // and take sprint 1's localStorage data over again.
  try {
    writeDataFile(dir, {})
  } catch {
    // Written with the next change instead.
  }
  return { status: 'broken', data: toRecord({}), writable: true, brokenPath }
}

/**
 * Writes `data` to `data.json` in `dir`, safely: first into a temporary file
 * next to it, then renamed over it, so a crash never leaves half a file.
 */
export function writeDataFile(dir, data) {
  fs.mkdirSync(dir, { recursive: true })
  const file = path.join(dir, DATA_FILE_NAME)
  const temporary = `${file}.tmp`
  fs.writeFileSync(temporary, JSON.stringify(data, null, 2), 'utf8')
  fs.renameSync(temporary, file)
}
