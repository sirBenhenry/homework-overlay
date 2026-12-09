import { describe, expect, it, vi } from 'vitest'
import { browserStandIn, desktop } from './desktop.ts'
import { loadData, saveData } from './storage.ts'

describe('desktop', () => {
  it('uses the browser stand-in when there is no desktop side', () => {
    expect(window.homeworkOverlay).toBeUndefined()
    expect(desktop).toBe(browserStandIn)
    expect(desktop.kind).toBe('browser')
  })

  it('stand-in: logs instead of reaching the computer', async () => {
    const info = vi.spyOn(console, 'info').mockImplementation(() => {})
    await expect(browserStandIn.setShortcut('Control+Shift+H')).resolves.toBe(true)
    await expect(browserStandIn.openTextFile()).resolves.toBeNull()
    browserStandIn.notify({ title: 'Due tomorrow', body: 'Exercise 2' })
    browserStandIn.hideWindow()
    expect(info).toHaveBeenCalledTimes(4)
    info.mockRestore()
  })
})

describe('storage', () => {
  it('gives null for a key that was never saved', () => {
    expect(loadData('homework-overlay.nothing')).toBeNull()
  })

  it('reads back what was saved, through localStorage in the browser', () => {
    saveData('homework-overlay.example', '{"a":1}')
    expect(loadData('homework-overlay.example')).toBe('{"a":1}')
    expect(localStorage.getItem('homework-overlay.example')).toBe('{"a":1}')
  })
})

describe('storage keys', () => {
  it('lists only the app\'s own keys on the preview page', () => {
    localStorage.setItem('homework-overlay.tasks', '[]')
    localStorage.setItem('someone-else', 'x')
    expect(browserStandIn.storage.keys()).toContain('homework-overlay.tasks')
    expect(browserStandIn.storage.keys()).not.toContain('someone-else')
  })
})
