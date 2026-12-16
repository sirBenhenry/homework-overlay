import { renderHook, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { desktop } from '../../shared/desktop.ts'
import { DEFAULT_SETTINGS } from './settings.ts'
import { useApplySettings } from './useApplySettings.ts'

// Restore the original desktop functions after each test.
afterEach(() => {
  vi.restoreAllMocks()
})

/**
 * Simulate the desktop bridge without changing
 * actual operating system settings.
 */
function mockDesktop() {
  const shortcut = vi.spyOn(desktop, 'setShortcut')
    .mockResolvedValue(true)

  const startup = vi.spyOn(desktop, 'setStartWithComputer')
    .mockResolvedValue(undefined)

  return { shortcut, startup }
}

describe('useApplySettings', () => {
  it('applies both settings on startup', async () => {
    const { shortcut, startup } = mockDesktop()

    renderHook(() => useApplySettings(DEFAULT_SETTINGS))

    await waitFor(() => {
      expect(shortcut).toHaveBeenCalledWith('Control+Shift+H')
      expect(startup).toHaveBeenCalledWith(false)
    })
  })

  it('registers a new shortcut when it changes', async () => {
    const { shortcut, startup } = mockDesktop()

    const { rerender } = renderHook(
      (settings) => useApplySettings(settings),
      { initialProps: DEFAULT_SETTINGS }
    )

    rerender({
      ...DEFAULT_SETTINGS,
      shortcut: 'Alt+F12',
    })

    await waitFor(() => {
      expect(shortcut).toHaveBeenLastCalledWith('Alt+F12')
    })

    expect(shortcut).toHaveBeenCalledTimes(2)
    expect(startup).toHaveBeenCalledTimes(1)
  })

  it('updates the startup preference when it changes', async () => {
    const { shortcut, startup } = mockDesktop()

    const { rerender } = renderHook(
      (settings) => useApplySettings(settings),
      { initialProps: DEFAULT_SETTINGS }
    )

    rerender({
      ...DEFAULT_SETTINGS,
      startWithComputer: true,
    })

    await waitFor(() => {
      expect(startup).toHaveBeenLastCalledWith(true)
    })

    expect(startup).toHaveBeenCalledTimes(2)
    expect(shortcut).toHaveBeenCalledTimes(1)
  })

  it('does not repeat calls when settings stay the same', () => {
    const { shortcut, startup } = mockDesktop()

    const { rerender } = renderHook(
      (settings) => useApplySettings(settings),
      { initialProps: DEFAULT_SETTINGS }
    )

    // A new object with identical values should not trigger updates.
    rerender({ ...DEFAULT_SETTINGS })

    expect(shortcut).toHaveBeenCalledTimes(1)
    expect(startup).toHaveBeenCalledTimes(1)
  })

  it('ignores changes to reminder preferences', () => {
    const { shortcut, startup } = mockDesktop()

    const { rerender } = renderHook(
      (settings) => useApplySettings(settings),
      { initialProps: DEFAULT_SETTINGS }
    )

    rerender({
      ...DEFAULT_SETTINGS,
      reminders: 'morning',
    })

    expect(shortcut).toHaveBeenCalledTimes(1)
    expect(startup).toHaveBeenCalledTimes(1)
  })

  it('reports a refused keyboard shortcut', async () => {
    const { shortcut } = mockDesktop()

    // Simulate a shortcut already used by another application.
    shortcut.mockResolvedValue(false)

    const { result } = renderHook(
      () => useApplySettings(DEFAULT_SETTINGS)
    )

    await waitFor(() => {
      expect(result.current.shortcutRefused).toBe(true)
    })
  })

  it('clears the warning after accepting a new shortcut', async () => {
    const { shortcut } = mockDesktop()

    shortcut.mockResolvedValueOnce(false)

    const { result, rerender } = renderHook(
      (settings) => useApplySettings(settings),
      { initialProps: DEFAULT_SETTINGS }
    )

    await waitFor(() => {
      expect(result.current.shortcutRefused).toBe(true)
    })

    // The next registration succeeds.
    rerender({
      ...DEFAULT_SETTINGS,
      shortcut: 'Control+Alt+K',
    })

    await waitFor(() => {
      expect(result.current.shortcutRefused).toBe(false)
    })
  })
})
