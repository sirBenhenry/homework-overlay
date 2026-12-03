import { useSyncExternalStore } from 'react'
import {
  DEFAULT_SETTINGS,
  type Settings,
  STORAGE_KEY,
  settingsFromUnknown,
} from './settings.ts'
import { loadData, saveData } from '../../shared/storage.ts'

function readStored(): Settings {
  try {
    const raw = loadData(STORAGE_KEY)
    if (raw === null) return { ...DEFAULT_SETTINGS }

    return settingsFromUnknown(JSON.parse(raw) as unknown)
  } catch {
    // Storage blocked or JSON invalid — treat as nothing stored.
    return { ...DEFAULT_SETTINGS }
  }
}

let currentSettings: Settings = readStored()
const listeners = new Set<() => void>()

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

function writeSettings(next: Settings) {
  try {
    saveData(STORAGE_KEY, JSON.stringify(next))
  } catch {
    // Storage full or blocked: keep the in-memory value so the UI still updates.
  }
  currentSettings = next
  for (const listener of listeners) {
    listener()
  }
}

function updateSettings(change: Partial<Settings>) {
  writeSettings({ ...currentSettings, ...change })
}

function resetSettings() {
  // Only this storage key — tasks, timetable and abbreviations stay as they are.
  writeSettings({ ...DEFAULT_SETTINGS })
}

/**
 * The user's settings, shared by every caller without a provider. Kept in
 * the saved data under `homework-overlay.settings`.
 */
export function useSettings(): {
  settings: Settings
  updateSettings: (change: Partial<Settings>) => void
  resetSettings: () => void
} {
  const settings = useSyncExternalStore(subscribe, () => currentSettings)
  return { settings, updateSettings, resetSettings }
}
