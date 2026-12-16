import { describe, expect, it, vi } from 'vitest'
import { createBackup, parseBackup } from './backup.ts'

/**
 * Use a fixed timestamp so the tests produce predictable results.
 */
const NOW = new Date('2026-12-09T13:00:00.000Z')

// Example backup containing stored application data.
const validBackup = {
  app: 'homework-overlay',
  backupVersion: 1,
  exportedAt: NOW.toISOString(),
  data: {
    'homework-overlay.tasks': '[{"title":"Exercise 2"}]',
    'homework-overlay.settings': '{"reminders":"morning"}',
    'homework-overlay.timetable': '{"subjects":[]}',
  },
}

describe('createBackup', () => {
  it('creates a backup with the correct application information', () => {
    const result = createBackup(() => null, [], NOW)
    const backup = JSON.parse(result)

    expect(backup.app).toBe('homework-overlay')
    expect(backup.backupVersion).toBe(1)
    expect(backup.exportedAt).toBe(NOW.toISOString())
    expect(backup.data).toEqual({})
  })

  it('includes only Homework Overlay storage keys', () => {
    const storage: Record<string, string> = {
      'homework-overlay.tasks': '[]',
      'homework-overlay.settings': '{}',
      'homework-overlay.applets': '{}',
      'other-application.data': 'unrelated',
    }

    const read = (key: string) => storage[key] ?? null

    const result = createBackup(read, Object.keys(storage), NOW)
    const backup = JSON.parse(result)

    // Unrelated application data must never be exported.
    expect(backup.data).toEqual({
      'homework-overlay.tasks': '[]',
      'homework-overlay.settings': '{}',
      'homework-overlay.applets': '{}',
    })
  })

  it('skips missing storage entries', () => {
    const read = vi.fn(() => null)

    const result = createBackup(
      read,
      ['homework-overlay.tasks'],
      NOW
    )

    expect(JSON.parse(result).data).toEqual({})
  })

  it('preserves the original stored values', () => {
    const value = JSON.stringify([
      { title: 'Französisch üben', done: false },
    ])

    const result = createBackup(
      () => value,
      ['homework-overlay.tasks'],
      NOW
    )

    const backup = JSON.parse(result)

    expect(backup.data['homework-overlay.tasks']).toBe(value)
  })
})

describe('parseBackup', () => {
  it('accepts a valid backup', () => {
    const result = parseBackup(JSON.stringify(validBackup))

    expect(result).toEqual(validBackup)
  })

  it('rejects invalid JSON', () => {
    expect(parseBackup('{broken json')).toBeNull()
  })

  it('rejects backups from another application', () => {
    const invalid = {
      ...validBackup,
      app: 'other-application',
    }

    expect(parseBackup(JSON.stringify(invalid))).toBeNull()
  })

  it('rejects unsupported backup versions', () => {
    const invalid = {
      ...validBackup,
      backupVersion: 99,
    }

    expect(parseBackup(JSON.stringify(invalid))).toBeNull()
  })

  it('rejects invalid export dates', () => {
    const invalid = {
      ...validBackup,
      exportedAt: 'invalid-date',
    }

    expect(parseBackup(JSON.stringify(invalid))).toBeNull()
  })

  // Backup data must be an object containing string values.
  it('rejects non-string storage values', () => {
    const invalid = {
      ...validBackup,
      data: {
        'homework-overlay.tasks': 123,
      },
    }

    expect(parseBackup(JSON.stringify(invalid))).toBeNull()
  })

  it('rejects arrays as backup data', () => {
    const invalid = {
      ...validBackup,
      data: [],
    }

    expect(parseBackup(JSON.stringify(invalid))).toBeNull()
  })

  it('rejects missing backup data', () => {
    const invalid = {
      app: 'homework-overlay',
      backupVersion: 1,
      exportedAt: NOW.toISOString(),
    }

    expect(parseBackup(JSON.stringify(invalid))).toBeNull()
  })

  // A backup created by the app must also pass its own validation.
  it('successfully reads an exported backup', () => {
    const exported = createBackup(
      () => '[]',
      ['homework-overlay.tasks'],
      NOW
    )

    const imported = parseBackup(exported)

    expect(imported?.data['homework-overlay.tasks']).toBe('[]')
    expect(imported?.backupVersion).toBe(1)
  })
})
