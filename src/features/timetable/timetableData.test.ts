import { describe, expect, it } from 'vitest'
import { SAMPLE_LESSONS } from '../../shared/sampleData.ts'
import { SAMPLE_TIMETABLE } from './sampleTimetable.ts'
import { EMPTY_TIMETABLE, isTimetableData, lessonsFrom, nextLessonTime, timeProblems } from './timetableData.ts'

describe('lessonsFrom', () => {
  it("gives exactly SAMPLE_LESSONS for the wireframe's timetable", () => {
    expect(lessonsFrom(SAMPLE_TIMETABLE)).toEqual(SAMPLE_LESSONS)
  })

  it('gives no lessons for the empty timetable', () => {
    expect(lessonsFrom(EMPTY_TIMETABLE)).toEqual([])
  })
})

describe('EMPTY_TIMETABLE', () => {
  it('has the nine lesson times, no subjects and five empty days', () => {
    expect(EMPTY_TIMETABLE.subjects).toEqual([])
    expect(EMPTY_TIMETABLE.times).toHaveLength(9)
    expect(EMPTY_TIMETABLE.times[0]).toEqual({ start: '08:20', end: '09:05' })
    expect(EMPTY_TIMETABLE.times[8]).toEqual({ start: '15:55', end: '16:40' })
    expect(EMPTY_TIMETABLE.slots).toHaveLength(5)
    expect(EMPTY_TIMETABLE.slots.every((day) => day.length === 9 && day.every((s) => s === null))).toBe(true)
    expect(isTimetableData(EMPTY_TIMETABLE)).toBe(true)
  })
})

describe('isTimetableData', () => {
  it('accepts the wireframe timetable', () => {
    expect(isTimetableData(SAMPLE_TIMETABLE)).toBe(true)
  })

  it('refuses data that breaks the rules', () => {
    const t = SAMPLE_TIMETABLE
    expect(isTimetableData(null)).toBe(false)
    expect(isTimetableData({ ...t, slots: t.slots.slice(0, 4) })).toBe(false)
    expect(isTimetableData({ ...t, slots: t.slots.map((day) => day.slice(1)) })).toBe(false)
    expect(isTimetableData({ ...t, slots: [['Latein', ...t.slots[0].slice(1)], ...t.slots.slice(1)] })).toBe(false)
    expect(isTimetableData({ ...t, subjects: [...t.subjects, { name: 'mathe', room: '' }] })).toBe(false)
    expect(isTimetableData({ ...t, subjects: [{ name: ' ', room: '' }] })).toBe(false)
    expect(isTimetableData({ ...t, times: [{ start: '9:00', end: '10:00' }, ...t.times.slice(1)] })).toBe(false)
  })
})

describe('lesson times', () => {
  it('reports a lesson that ends before it starts or overlaps the previous one', () => {
    expect(
      timeProblems([
        { start: '08:00', end: '08:45' },
        { start: '08:40', end: '09:30' },
        { start: '10:00', end: '09:50' },
        { start: '', end: '11:00' },
      ]),
    ).toEqual([false, true, true, true])
    expect(timeProblems(EMPTY_TIMETABLE.times).some(Boolean)).toBe(false)
  })

  it('adds a lesson 5 minutes after the last one, 45 minutes long, or at 08:00', () => {
    expect(nextLessonTime(EMPTY_TIMETABLE.times)).toEqual({ start: '16:45', end: '17:30' })
    expect(nextLessonTime([])).toEqual({ start: '08:00', end: '08:45' })
  })
})
