// Tests for electron/dataFile.js, on a temporary folder. Vitest runs them in Node
// (with the project's jsdom setup around them, which does not matter here).

import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { brokenFileName, DATA_FILE_NAME, isStringRecord, loadDataFile, writeDataFile } from './dataFile.js'

let dir

beforeEach(() => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'homework-overlay-test-'))
})

afterEach(() => {
  fs.rmSync(dir, { recursive: true, force: true })
})

const dataPath = () => path.join(dir, DATA_FILE_NAME)

describe('loadDataFile', () => {
  it('reports a missing file with empty data', () => {
    const result = loadDataFile(dir)
    expect(result.status).toBe('missing')
    expect(result.writable).toBe(true)
    expect(Object.keys(result.data)).toEqual([])
  })

  it('reads a valid file', () => {
    fs.writeFileSync(dataPath(), JSON.stringify({ 'homework-overlay.tasks': '[]', constructor: 'x' }))
    const result = loadDataFile(dir)
    expect(result.status).toBe('ok')
    expect(result.data['homework-overlay.tasks']).toBe('[]')
    expect(result.data.constructor).toBe('x')
  })

  it('renames a file that is not JSON and starts empty', () => {
    fs.writeFileSync(dataPath(), 'rubbish {')
    const result = loadDataFile(dir, new Date(2026, 11, 16, 9, 5, 7))
    expect(result.status).toBe('broken')
    expect(result.writable).toBe(true)
    expect(Object.keys(result.data)).toEqual([])
    const broken = path.join(dir, 'data.broken-2026-12-16T09-05-07.json')
    expect(result.brokenPath).toBe(broken)
    expect(fs.readFileSync(broken, 'utf8')).toBe('rubbish {')
  })

  it('puts an empty file in place of a broken one, so the next start is not a first start', () => {
    fs.writeFileSync(dataPath(), 'rubbish {')
    loadDataFile(dir)
    expect(JSON.parse(fs.readFileSync(dataPath(), 'utf8'))).toEqual({})
    expect(loadDataFile(dir).status).toBe('ok')
  })

  it('treats JSON that is not an object of strings as broken', () => {
    for (const content of ['[]', 'null', '"text"', '{"a": 1}', '{"a": {"b": "c"}}']) {
      fs.writeFileSync(dataPath(), content)
      const result = loadDataFile(dir)
      expect(result.status, content).toBe('broken')
      expect(result.brokenPath).toBeDefined()
    }
    // Five broken files, none overwritten by another.
    expect(fs.readdirSync(dir).filter((name) => name.startsWith('data.broken-'))).toHaveLength(5)
  })

  it('never overwrites a file it could not read', () => {
    // A folder in the place of data.json cannot be read as a file.
    fs.mkdirSync(dataPath())
    const result = loadDataFile(dir)
    expect(result.writable).toBe(false)
    expect(fs.statSync(dataPath()).isDirectory()).toBe(true)
  })
})

describe('writeDataFile', () => {
  it('writes data that loadDataFile reads back', () => {
    writeDataFile(dir, { 'homework-overlay.tasks': '[{"id":"1"}]', 'homework-overlay.settings': '{}' })
    const result = loadDataFile(dir)
    expect(result.status).toBe('ok')
    expect({ ...result.data }).toEqual({ 'homework-overlay.tasks': '[{"id":"1"}]', 'homework-overlay.settings': '{}' })
  })

  it('replaces the previous file and leaves no temporary file', () => {
    writeDataFile(dir, { a: '1' })
    writeDataFile(dir, { a: '2' })
    expect(JSON.parse(fs.readFileSync(dataPath(), 'utf8'))).toEqual({ a: '2' })
    expect(fs.readdirSync(dir)).toEqual([DATA_FILE_NAME])
  })

  it('creates the folder if it does not exist', () => {
    const nested = path.join(dir, 'new', 'folder')
    writeDataFile(nested, { a: '1' })
    expect(loadDataFile(nested).status).toBe('ok')
  })
})

describe('helpers', () => {
  it('accepts only objects of strings', () => {
    expect(isStringRecord({})).toBe(true)
    expect(isStringRecord({ a: 'b' })).toBe(true)
    expect(isStringRecord({ a: 1 })).toBe(false)
    expect(isStringRecord([])).toBe(false)
    expect(isStringRecord(null)).toBe(false)
  })

  it('names the broken file after the local date and time', () => {
    expect(brokenFileName(new Date(2026, 0, 2, 3, 4, 5))).toBe('data.broken-2026-01-02T03-04-05.json')
  })
})
