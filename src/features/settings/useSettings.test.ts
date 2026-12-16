import { act, renderHook } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { DEFAULT_SETTINGS, STORAGE_KEY } from './settings.ts'

async function openSettings() {
  // Reload the feature while keeping the same localStorage.
  vi.resetModules()
  const { useSettings } = await import('./index.ts')
  return renderHook(() => useSettings())
}

it('gives DEFAULT_SETTINGS when nothing is stored', async () => {
  const { result } = await openSettings()
  expect(result.current.settings).toEqual(DEFAULT_SETTINGS)
})

it.each([
  ['invalid JSON', '{broken'],
  ['a non-object', '"hello"'],
])('gives the defaults when storage contains %s', async (_case, stored) => {
  localStorage.setItem(STORAGE_KEY, stored)
  const { result } = await openSettings()
  expect(result.current.settings).toEqual(DEFAULT_SETTINGS)
})

it('keeps valid fields and defaults the others when storage is partly valid', async () => {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({ shortcut: 'not-a-shortcut', startWithComputer: true, future: 'x' }),
  )
  const { result } = await openSettings()
  expect(result.current.settings).toEqual({
    shortcut: DEFAULT_SETTINGS.shortcut,
    startWithComputer: true,
    reminders: 'dayBefore',
  })
})

it('updateSettings changes one field, keeps the others and survives a reload', async () => {
  const first = await openSettings()

  act(() => {
    first.result.current.updateSettings({ startWithComputer: true })
  })

  expect(first.result.current.settings).toEqual({
    shortcut: DEFAULT_SETTINGS.shortcut,
    startWithComputer: true,
    reminders: 'dayBefore',
  })
  first.unmount()

  const reopened = await openSettings()
  expect(reopened.result.current.settings).toEqual({
    shortcut: DEFAULT_SETTINGS.shortcut,
    startWithComputer: true,
    reminders: 'dayBefore',
  })
})

it('resetSettings brings back the defaults and leaves tasks alone', async () => {
  localStorage.setItem('homework-overlay.tasks', JSON.stringify([{ id: 'keep-me' }]))
  const { result } = await openSettings()

  act(() => {
    result.current.updateSettings({ shortcut: 'Alt+F12', startWithComputer: true })
  })
  expect(result.current.settings).toEqual({
    shortcut: 'Alt+F12',
    startWithComputer: true,
    reminders: 'dayBefore',
  })

  act(() => {
    result.current.resetSettings()
  })

  expect(result.current.settings).toEqual(DEFAULT_SETTINGS)
  expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!)).toEqual(DEFAULT_SETTINGS)
  expect(localStorage.getItem('homework-overlay.tasks')).toBe(
    JSON.stringify([{ id: 'keep-me' }]),
  )
})

it('updates every consumer when one changes a setting', async () => {
  vi.resetModules()
  const { useSettings } = await import('./index.ts')
  const left = renderHook(() => useSettings())
  const right = renderHook(() => useSettings())

  act(() => {
    left.result.current.updateSettings({ shortcut: 'Control+K' })
  })

  expect(left.result.current.settings.shortcut).toBe('Control+K')
  expect(right.result.current.settings.shortcut).toBe('Control+K')
})

it('saves reminder preferences and restores the default on reset', async () => {
  const first = await openSettings()

  // Change the reminder preference.
  act(() => {
    first.result.current.updateSettings({
      reminders: 'morning',
    })
  })

  expect(first.result.current.settings.reminders).toBe('morning')

  first.unmount()

  // Simulate restarting the application.
  const reopened = await openSettings()

  expect(reopened.result.current.settings.reminders).toBe('morning')

  // Reset must also restore the reminder preference.
  act(() => {
    reopened.result.current.resetSettings()
  })

  expect(reopened.result.current.settings.reminders).toBe('dayBefore')
})
