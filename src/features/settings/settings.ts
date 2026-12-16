/** User preferences for the overlay and task reminders. */
export interface Settings {
  /** Keyboard shortcut used to open and close the overlay. */
  shortcut: string

  /** Start the overlay when the user logs in. */
  startWithComputer: boolean

  /**
   * Determines when task reminders are sent.
   * dayBefore: 18:00 on the previous day.
   * morning: 07:00 on the due date.
   * off: Disable all reminders.
   */
  reminders: 'dayBefore' | 'morning' | 'off'
}

/** Default preferences for new users and after resetting settings. */
export const DEFAULT_SETTINGS: Settings = {
  shortcut: 'Control+Shift+H',
  startWithComputer: false,
  reminders: 'dayBefore',
}

/** Where settings are kept. Only this key is touched by reset — tasks and the rest stay. */
export const STORAGE_KEY = 'homework-overlay.settings'

const MODIFIERS = ['Control', 'Alt', 'Shift', 'Super'] as const
const REQUIRED_MODIFIERS = new Set(['Control', 'Alt', 'Super'])

/** A single non-modifier key allowed in a shortcut. */
const KEY_RE = /^(?:[A-Z]|[0-9]|F(?:1[0-2]|[1-9])|Space)$/

/**
 * True when `value` is a shortcut in the stored form: modifiers first (Control, Alt,
 * Shift, Super — that order, each at most once), then exactly one key. At least one of
 * Control, Alt or Super must be present; Shift alone is not enough.
 */
export function isValidShortcut(value: unknown): value is string {
  if (typeof value !== 'string') return false

  const parts = value.split('+')
  if (parts.length < 2) return false

  const key = parts[parts.length - 1]!
  const modifiers = parts.slice(0, -1)
  if (!KEY_RE.test(key)) return false

  let lastIndex = -1
  const seen = new Set<string>()
  for (const mod of modifiers) {
    const index = (MODIFIERS as readonly string[]).indexOf(mod)
    if (index === -1 || seen.has(mod) || index <= lastIndex) return false
    lastIndex = index
    seen.add(mod)
  }

  return [...seen].some((mod) => REQUIRED_MODIFIERS.has(mod))
}

/**
 * Turns a stored accelerator into the text the user sees.
 * 'Control+Shift+H' -> 'Ctrl + Shift + H'
 */
export function formatShortcut(shortcut: string): string {
  return shortcut
    .split('+')
    .map((part) => (part === 'Control' ? 'Ctrl' : part))
    .join(' + ')
}

/**
 * Builds a stored shortcut from a keydown, or `null` if the combination is not valid
 * (only modifiers, no required modifier, or a key we do not support).
 */
export function shortcutFromKeyboardEvent(event: KeyboardEvent): string | null {
  const raw = event.key
  let key: string | null = null
  if (raw === ' ') key = 'Space'
  else if (/^[a-zA-Z]$/.test(raw)) key = raw.toUpperCase()
  else if (/^[0-9]$/.test(raw)) key = raw
  else if (/^F(?:1[0-2]|[1-9])$/.test(raw)) key = raw

  if (key === null) return null

  const parts: string[] = []
  if (event.ctrlKey) parts.push('Control')
  if (event.altKey) parts.push('Alt')
  if (event.shiftKey) parts.push('Shift')
  if (event.metaKey) parts.push('Super')
  parts.push(key)

  const shortcut = parts.join('+')
  return isValidShortcut(shortcut) ? shortcut : null
}

/**
 * Reads settings from stored JSON and validates each field.
 * Missing or invalid values fall back to their individual defaults.
 * This keeps settings from older app versions compatible.
 */
export function settingsFromUnknown(data: unknown): Settings {
  if (typeof data !== 'object' || data === null) {
    return { ...DEFAULT_SETTINGS }
  }

  const record = data as Record<string, unknown>

  return {
    // Only accept supported keyboard shortcuts.
    shortcut: isValidShortcut(record.shortcut)
      ? record.shortcut
      : DEFAULT_SETTINGS.shortcut,

    // Ignore invalid startup preferences.
    startWithComputer:
      typeof record.startWithComputer === 'boolean'
        ? record.startWithComputer
        : DEFAULT_SETTINGS.startWithComputer,

    // Older settings may not contain a reminder preference.
    reminders:
      record.reminders === 'dayBefore' ||
      record.reminders === 'morning' ||
      record.reminders === 'off'
        ? record.reminders
        : DEFAULT_SETTINGS.reminders,
  }
}
