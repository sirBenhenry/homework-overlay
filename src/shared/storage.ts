import { desktop } from './desktop.ts'

/**
 * Where the app keeps its saved data. Every part reads and writes through these
 * two functions and never calls `localStorage` directly.
 *
 * In the app window the desktop side decides where the data really lives
 * (a file in the user's data folder). On the preview page and in tests it is
 * `localStorage`. See `desktop.ts`.
 */

/** The string saved under `key`, or `null` if there is none or it cannot be read. */
export function loadData(key: string): string | null {
  return desktop.storage.read(key)
}

/** Saves `value` under `key`, replacing what was there. */
export function saveData(key: string, value: string): void {
  desktop.storage.write(key, value)
}
