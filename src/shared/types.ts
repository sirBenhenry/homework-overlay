/*
 * The data that travels between the parts of the app.
 * Every part reads these types and nobody changes them alone:
 * a change here changes what the other parts receive. Ask Ben first.
 */

/** A calendar day without a time, written 'YYYY-MM-DD' in the user's local time. Example: '2026-09-24'. */
export type IsoDate = string

/** A time of day in 24-hour form, written 'HH:MM'. Example: '08:20'. */
export type TimeOfDay = string

/** One homework task as it is stored. */
export interface Task {
  /** Unique and never changes. */
  id: string
  /** What to do, for example 'Exercise 2'. Never empty. */
  title: string
  /** Subject name, for example 'Englisch'. `null` when the task has no subject. */
  subject: string | null
  /** The day the task is due. */
  due: IsoDate
  /** Optional time on the due day. */
  time: TimeOfDay | null
  /** Free text. Empty string when there are no notes. */
  notes: string
  /** What the user typed into quick-add, for example 'eng ex.2 tomorrow'. Empty string if nothing was typed. */
  typed: string
  /** When the task was created, as an ISO 8601 timestamp (`new Date().toISOString()`). */
  addedAt: string
  /** `false` while the task is open. */
  done: boolean
  /** When the task was marked as done, as an ISO 8601 timestamp. `null` while the task is open. */
  doneAt: string | null
  /**
   * How the task repeats. `null` or missing: it does not repeat.
   * Missing in tasks saved before sprint 2, so read it as `task.repeat ?? null`.
   */
  repeat?: Repeat | null
}

/**
 * The rule of a repeating task. When the user marks the task as done, the task part
 * creates the next one: a new task with the same title, subject, time, notes and rule,
 * due on the next day the rule gives after the old due day.
 */
export interface Repeat {
  /** `'day'`: every day. `'weekdays'`: Monday to Friday. `'week'`: on the same weekday every week. */
  every: 'day' | 'weekdays' | 'week'
  /** The last day a task may be due. `null`: no end. */
  until: IsoDate | null
}

/**
 * What the input formatter makes out of typed text.
 * Anything it could not work out is `null`, and the user fills it in.
 */
export interface TaskDraft {
  title: string
  subject: string | null
  due: IsoDate | null
  time: TimeOfDay | null
  notes: string
  /** The text exactly as the user typed it. */
  typed: string
}

/** A task the user confirmed in the "New task" dialog, before it is stored. */
export type NewTask = Pick<Task, 'title' | 'subject' | 'due' | 'time' | 'notes' | 'typed' | 'repeat'>

/** Turns typed text into a draft. The input formatter provides the real one. */
export type ParseTaskInput = (text: string) => TaskDraft

/** One lesson in the weekly timetable. */
export interface Lesson {
  /** 1 = Monday ... 5 = Friday. */
  weekday: 1 | 2 | 3 | 4 | 5
  start: TimeOfDay
  end: TimeOfDay
  subject: string
  room: string
}
