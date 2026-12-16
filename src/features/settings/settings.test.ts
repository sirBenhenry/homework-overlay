import { expect, it } from 'vitest'
import { formatShortcut, isValidShortcut, settingsFromUnknown } from './settings.ts'

it.each([
  ['Control+Shift+H', 'Ctrl + Shift + H'],
  ['Alt+F4', 'Alt + F4'],
  ['Super+Space', 'Super + Space'],
])('formatShortcut(%j) is %j', (stored, shown) => {
  expect(formatShortcut(stored)).toBe(shown)
})

it.each([
  ['Control+Shift+H', true],
  ['Alt+F4', true],
  ['Super+Space', true],
  ['Control+A', true],
  ['Shift+H', false],
  ['H', false],
  ['Control+', false],
  ['Control+Shift+h', false],
  ['Shift+Control+H', false],
  ['Control+Control+H', false],
  ['Control+Enter', false],
  [42, false],
  [null, false],
])('isValidShortcut(%j) is %s', (value, valid) => {
  expect(isValidShortcut(value)).toBe(valid)
})

it('settingsFromUnknown keeps valid fields and defaults the rest', () => {
  // Older settings without reminders receive the default value.
  expect(settingsFromUnknown({
    shortcut: 'Alt+F1',
    startWithComputer: true,
  })).toEqual({
    shortcut: 'Alt+F1',
    startWithComputer: true,
    reminders: 'dayBefore',
  })

  expect(settingsFromUnknown({
    shortcut: 'nope',
    startWithComputer: true,
  })).toEqual({
    shortcut: 'Control+Shift+H',
    startWithComputer: true,
    reminders: 'dayBefore',
  })

  expect(settingsFromUnknown({ shortcut: 'Control+K' })).toEqual({
    shortcut: 'Control+K',
    startWithComputer: false,
    reminders: 'dayBefore',
  })

  expect(settingsFromUnknown(null)).toEqual({
    shortcut: 'Control+Shift+H',
    startWithComputer: false,
    reminders: 'dayBefore',
  })
})

// Check that supported reminder preferences are preserved.
it.each(['dayBefore', 'morning', 'off'])(
  'accepts the reminder setting %s',
  (reminders) => {
    const settings = settingsFromUnknown({ reminders })
    expect(settings.reminders).toBe(reminders)
  }
)

// Invalid stored values should fall back to the default.
it('uses the default reminder for invalid values', () => {
  const settings = settingsFromUnknown({
    reminders: 'invalid',
  })

  expect(settings.reminders).toBe('dayBefore')
})
