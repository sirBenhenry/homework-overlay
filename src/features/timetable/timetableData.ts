import type { Lesson, TimeOfDay } from '../../shared/types.ts'
import { toMinutes } from './timetableModel.ts'

/*
 * The user's timetable as it is stored, and the functions that work on it.
 * Kept apart from the components so it can be tested without rendering.
 */

export interface Subject {
  /** For example 'Mathe'. Never empty, unique without regard to upper and lower case. */
  name: string
  /** For example 'R204'. Empty string if there is no room. */
  room: string
}

export interface LessonTime {
  start: TimeOfDay
  end: TimeOfDay
}

export interface TimetableData {
  /** In the order the user added them. */
  subjects: Subject[]
  /** One entry per lesson of the day, earliest first. */
  times: LessonTime[]
  /**
   * slots[day][lesson]: day 0 = Monday ... 4 = Friday, lesson = index into `times`.
   * The value is the name of a subject from `subjects`, or `null` when the slot is free.
   */
  slots: (string | null)[][]
}

/** Number of school days in the grid: Monday to Friday. */
export const DAYS = 5

const DEFAULT_TIMES: LessonTime[] = [
  { start: '08:20', end: '09:05' },
  { start: '09:10', end: '09:55' },
  { start: '10:15', end: '11:00' },
  { start: '11:05', end: '11:50' },
  { start: '11:55', end: '12:40' },
  { start: '13:15', end: '14:00' },
  { start: '14:05', end: '14:50' },
  { start: '15:05', end: '15:50' },
  { start: '15:55', end: '16:40' },
]

/** What a user starts with: no subjects, nothing placed, the nine lesson times of the wireframe. */
export const EMPTY_TIMETABLE: TimetableData = {
  subjects: [],
  times: DEFAULT_TIMES,
  slots: Array.from({ length: DAYS }, () => DEFAULT_TIMES.map(() => null)),
}

/** One `Lesson` per filled slot, ordered by weekday and then by start time. */
export function lessonsFrom(timetable: TimetableData): Lesson[] {
  const rooms = new Map(timetable.subjects.map((subject) => [subject.name, subject.room]))
  const lessons: Lesson[] = []
  timetable.slots.forEach((day, dayIndex) => {
    const ofDay: Lesson[] = []
    day.forEach((subject, lessonIndex) => {
      const time = timetable.times[lessonIndex]
      if (subject === null || time === undefined) return
      ofDay.push({
        weekday: (dayIndex + 1) as Lesson['weekday'],
        start: time.start,
        end: time.end,
        subject,
        room: rooms.get(subject) ?? '',
      })
    })
    ofDay.sort((a, b) => toMinutes(a.start) - toMinutes(b.start))
    lessons.push(...ofDay)
  })
  return lessons
}

/** 'HH:MM' with 00–23 hours and 00–59 minutes. */
export function isTimeOfDay(value: unknown): value is TimeOfDay {
  return typeof value === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(value)
}

/**
 * For each lesson: true when its times are wrong. That is when a time is missing,
 * the end is not after the start, or it starts before the previous lesson ends.
 */
export function timeProblems(times: LessonTime[]): boolean[] {
  return times.map((time, i) => {
    if (!isTimeOfDay(time.start) || !isTimeOfDay(time.end)) return true
    if (toMinutes(time.end) <= toMinutes(time.start)) return true
    const previous = times[i - 1]
    return previous !== undefined && isTimeOfDay(previous.end) && toMinutes(time.start) < toMinutes(previous.end)
  })
}

/** Name of an existing subject, compared without regard to upper and lower case. */
export function hasSubject(subjects: Subject[], name: string): boolean {
  const lower = name.toLowerCase()
  return subjects.some((subject) => subject.name.toLowerCase() === lower)
}

function isSubject(value: unknown): value is Subject {
  if (typeof value !== 'object' || value === null) return false
  const subject = value as Partial<Subject>
  return typeof subject.name === 'string' && subject.name.trim() !== '' && typeof subject.room === 'string'
}

function isLessonTime(value: unknown): value is LessonTime {
  if (typeof value !== 'object' || value === null) return false
  const time = value as Partial<LessonTime>
  return isTimeOfDay(time.start) && isTimeOfDay(time.end)
}

/** True when `value` follows every rule of `TimetableData`, for example after reading it from storage. */
export function isTimetableData(value: unknown): value is TimetableData {
  if (typeof value !== 'object' || value === null) return false
  const data = value as Partial<TimetableData>

  if (!Array.isArray(data.subjects) || !data.subjects.every(isSubject)) return false
  const names = data.subjects.map((subject) => subject.name.toLowerCase())
  if (new Set(names).size !== names.length) return false

  if (!Array.isArray(data.times) || !data.times.every(isLessonTime)) return false
  if (timeProblems(data.times).some(Boolean)) return false

  const known = new Set(data.subjects.map((subject) => subject.name))
  const times = data.times
  return (
    Array.isArray(data.slots) &&
    data.slots.length === DAYS &&
    data.slots.every(
      (day) =>
        Array.isArray(day) &&
        day.length === times.length &&
        day.every((slot) => slot === null || (typeof slot === 'string' && known.has(slot))),
    )
  )
}

function fromMinutes(minutes: number): TimeOfDay {
  return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`
}

/**
 * The times of a lesson added at the end: 5 minutes after the last lesson ends,
 * 45 minutes long. With no lessons (or no readable last end) it is 08:00–08:45.
 * Times past 23:59 are held at 23:59, which `timeProblems` then reports.
 */
export function nextLessonTime(times: LessonTime[]): LessonTime {
  const last = times.at(-1)
  const start = last && isTimeOfDay(last.end) ? toMinutes(last.end) + 5 : 8 * 60
  const latest = 23 * 60 + 59
  return { start: fromMinutes(Math.min(start, latest)), end: fromMinutes(Math.min(start + 45, latest)) }
}

/**
 * Renames a subject and updates its room.
 * Every lesson using the old name must also receive the new name.
 * The original timetable stays untouched so changes can be cancelled.
 */
export function renameSubject(
  timetable: TimetableData,
  oldName: string,
  subject: Subject
): TimetableData {
  return {
    ...timetable,

    // Replace the subject in the subject list.
    subjects: timetable.subjects.map((item) =>
      item.name === oldName ? subject : item
    ),

    // Update every matching lesson across all weekdays.
    slots: timetable.slots.map((day) =>
      day.map((name) =>
        name === oldName ? subject.name : name
      )
    ),
  }
}

/**
 * Removes a subject from the timetable and clears its lessons.
 * The original timetable stays untouched so changes can be cancelled.
 */
export function removeSubject(
  timetable: TimetableData,
  name: string
): TimetableData {
  return {
    ...timetable,

    // Keep all subjects except the one being removed.
    subjects: timetable.subjects.filter((subject) =>
      subject.name !== name
    ),

    // Clear matching slots without shifting other lessons.
    // A null value represents an empty lesson.
    slots: timetable.slots.map((day) =>
      day.map((slot) =>
        slot === name ? null : slot
      )
    ),
  }
}
