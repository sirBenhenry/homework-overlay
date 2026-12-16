// Tests for electron/autostart.js, on a temporary folder. Vitest runs them in Node
// (with the project's jsdom setup around them, which does not matter here).

import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import {
  autostartFilePath,
  desktopEntry,
  execLine,
  quoteExecArgument,
  removeAutostartEntry,
  writeAutostartEntry,
} from './autostart.js'

let configDir

beforeEach(() => {
  configDir = fs.mkdtempSync(path.join(os.tmpdir(), 'homework-overlay-autostart-'))
})

afterEach(() => {
  fs.rmSync(configDir, { recursive: true, force: true })
})

const execOf = (content) => content.split('\n').find((line) => line.startsWith('Exec='))

describe('writeAutostartEntry', () => {
  it('writes homework-overlay.desktop into the autostart folder', () => {
    writeAutostartEntry(configDir, ['/usr/bin/homework-overlay', '--hidden'])
    const file = path.join(configDir, 'autostart', 'homework-overlay.desktop')
    expect(autostartFilePath(configDir)).toBe(file)
    const content = fs.readFileSync(file, 'utf8')
    expect(content.startsWith('[Desktop Entry]\n')).toBe(true)
    expect(content).toContain('\nType=Application\n')
    expect(content).toContain('\nName=Homework Overlay\n')
    expect(execOf(content)).toBe('Exec=/usr/bin/homework-overlay --hidden')
  })

  it('starts Electron with the app folder when the app is run from the project', () => {
    writeAutostartEntry(configDir, ['/home/user/homework-overlay/node_modules/electron/dist/electron', '/home/user/homework-overlay', '--hidden'])
    const content = fs.readFileSync(autostartFilePath(configDir), 'utf8')
    expect(execOf(content)).toBe(
      'Exec=/home/user/homework-overlay/node_modules/electron/dist/electron /home/user/homework-overlay --hidden',
    )
  })

  it('replaces an entry that is already there', () => {
    writeAutostartEntry(configDir, ['/old', '--hidden'])
    writeAutostartEntry(configDir, ['/new', '--hidden'])
    expect(execOf(fs.readFileSync(autostartFilePath(configDir), 'utf8'))).toBe('Exec=/new --hidden')
  })
})

describe('removeAutostartEntry', () => {
  it('deletes the entry', () => {
    writeAutostartEntry(configDir, ['/usr/bin/homework-overlay', '--hidden'])
    removeAutostartEntry(configDir)
    expect(fs.existsSync(autostartFilePath(configDir))).toBe(false)
  })

  it('does nothing when there is no entry', () => {
    expect(() => removeAutostartEntry(configDir)).not.toThrow()
  })
})

describe('Exec quoting', () => {
  it('leaves plain arguments as they are', () => {
    expect(quoteExecArgument('/usr/bin/app')).toBe('/usr/bin/app')
    expect(quoteExecArgument('--hidden')).toBe('--hidden')
  })

  it('quotes paths with spaces and escapes reserved characters', () => {
    expect(quoteExecArgument('/home/user/My Apps/app')).toBe('"/home/user/My Apps/app"')
    expect(quoteExecArgument('/a$b"c`d')).toBe('"/a\\$b\\"c\\`d"')
    expect(quoteExecArgument('')).toBe('""')
  })

  it('doubles percent signs, which would otherwise be field codes', () => {
    expect(quoteExecArgument('/opt/100%/app')).toBe('/opt/100%%/app')
  })

  it('escapes backslashes once more for the desktop entry value', () => {
    // Argument `a\b` → quoted `"a\\b"` → in the file `"a\\\\b"`.
    expect(execLine(['a\\b'])).toBe('"a\\\\\\\\b"')
  })

  it('builds the whole entry with the Exec line', () => {
    expect(execOf(desktopEntry(['/opt/Homework Overlay/app', '--hidden']))).toBe(
      'Exec="/opt/Homework Overlay/app" --hidden',
    )
  })
})
