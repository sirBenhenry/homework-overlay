import { act, renderHook } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { SAMPLE_LESSONS } from '../../shared/sampleData.ts'
import { SAMPLE_TIMETABLE } from './sampleTimetable.ts'
import { EMPTY_TIMETABLE } from './timetableData.ts'

const KEY = 'homework-overlay.timetable'

/** A fresh copy of the module, so it reads localStorage again as after an app start. */
async function load() {
  vi.resetModules()
  return (await import('./useTimetable.ts')).useTimetable
}

beforeEach(() => {
  localStorage.clear()
})

describe('useTimetable', () => {
  it('starts with EMPTY_TIMETABLE when nothing is stored', async () => {
    const useTimetable = await load()
    const { result } = renderHook(() => useTimetable())
    expect(result.current.timetable).toEqual(EMPTY_TIMETABLE)
    expect(result.current.lessons).toEqual([])
    expect(result.current.subjects).toEqual([])
  })

  it('keeps a saved timetable after reading localStorage again', async () => {
    const first = await load()
    const { result } = renderHook(() => first())
    act(() => result.current.saveTimetable(SAMPLE_TIMETABLE))
    expect(result.current.lessons).toEqual(SAMPLE_LESSONS)

    const second = await load()
    const { result: reloaded } = renderHook(() => second())
    expect(reloaded.current.timetable).toEqual(SAMPLE_TIMETABLE)
    expect(reloaded.current.subjects).toEqual(['Mathe', 'Englisch', 'Deutsch', 'Französisch', 'Informatik', 'Wirtschaft', 'Sport'])
  })

  it('falls back to EMPTY_TIMETABLE for unreadable data', async () => {
    localStorage.setItem(KEY, '{not json')
    const useTimetable = await load()
    const { result } = renderHook(() => useTimetable())
    expect(result.current.timetable).toEqual(EMPTY_TIMETABLE)
  })

  it('falls back to EMPTY_TIMETABLE for slots of the wrong size', async () => {
    localStorage.setItem(KEY, JSON.stringify({ ...SAMPLE_TIMETABLE, slots: SAMPLE_TIMETABLE.slots.slice(0, 3) }))
    const useTimetable = await load()
    const { result } = renderHook(() => useTimetable())
    expect(result.current.timetable).toEqual(EMPTY_TIMETABLE)
  })

  it('updates every component that uses it, and keeps the arrays until the timetable changes', async () => {
    const useTimetable = await load()
    const a = renderHook(() => useTimetable())
    const b = renderHook(() => useTimetable())
    const lessonsBefore = b.result.current.lessons

    b.rerender()
    expect(b.result.current.lessons).toBe(lessonsBefore)

    act(() => a.result.current.saveTimetable(SAMPLE_TIMETABLE))
    expect(b.result.current.lessons).toEqual(SAMPLE_LESSONS)
    const subjectsAfter = b.result.current.subjects
    b.rerender()
    expect(b.result.current.subjects).toBe(subjectsAfter)
  })
})
