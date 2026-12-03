import { useSyncExternalStore } from 'react'
import type { Lesson } from '../../shared/types.ts'
import { EMPTY_TIMETABLE, isTimetableData, lessonsFrom, type TimetableData } from './timetableData.ts'
import { loadData, saveData } from '../../shared/storage.ts'

const storageKey = 'homework-overlay.timetable'

/** The timetable together with what is worked out from it, so those arrays change only with it. */
interface Snapshot {
  timetable: TimetableData
  lessons: Lesson[]
  subjects: string[]
}

function snapshotOf(timetable: TimetableData): Snapshot {
  return {
    timetable,
    lessons: lessonsFrom(timetable),
    subjects: timetable.subjects.map((subject) => subject.name),
  }
}

function readTimetable(): TimetableData {
  try {
    const stored = loadData(storageKey)
    if (stored === null) return EMPTY_TIMETABLE
    const data: unknown = JSON.parse(stored)
    return isTimetableData(data) ? data : EMPTY_TIMETABLE
  } catch {
    // Storage is inaccessible or the JSON is invalid: start with the empty timetable.
    return EMPTY_TIMETABLE
  }
}

// One shared copy for the whole app, so every component that calls the hook
// sees the same timetable without a provider (the same way as useTasks()).
let current: Snapshot = snapshotOf(readTimetable())
const listeners = new Set<() => void>()

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

function saveTimetable(timetable: TimetableData): void {
  saveData(storageKey, JSON.stringify(timetable))
  current = snapshotOf(timetable)
  for (const listener of listeners) {
    listener()
  }
}

/** The user's timetable, kept in the saved data, and the lessons and subject names worked out from it. */
export function useTimetable() {
  const snapshot = useSyncExternalStore(subscribe, () => current)
  return { ...snapshot, saveTimetable }
}
