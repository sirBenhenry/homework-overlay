import { addDays, weekdayOf } from '../../shared/dates'
import type { IsoDate, Repeat, Task } from '../../shared/types'

/*
 * Pure rules about tasks: no React, no storage. They are kept here so they can
 * be tested on their own and used by every component of the task part.
 */

/**
 * A task is overdue when it is still open and its due day is before today.
 * A task due today is never overdue, even after its time has passed.
 * IsoDate strings ('YYYY-MM-DD') sort like the days they stand for, so a plain
 * string comparison is enough.
 */
export function isOverdue(task: Task, today: IsoDate): boolean {
  return !task.done && task.due < today
}

/**
 * Whether the task matches the search text: its title, its subject or the text
 * typed into quick-add contains the text, without regard to upper and lower case.
 * Spaces around the text are ignored. An empty text matches every task.
 */
export function matchesSearch(task: Task, text: string): boolean {
  const needle = text.trim().toLocaleLowerCase()
  if (needle === '') return true

  return [task.title, task.subject ?? '', task.typed].some(field =>
    field.toLocaleLowerCase().includes(needle)
  )
}

/** Whether `day` is a day on which a task with this rule may be due. */
function fitsRule(day: IsoDate, repeat: Repeat, due: IsoDate): boolean {
  switch (repeat.every) {
    case 'day':
      return true
    case 'weekdays':
      // weekdayOf: 1 = Monday ... 7 = Sunday.
      return weekdayOf(day) <= 5
    case 'week':
      return weekdayOf(day) === weekdayOf(due)
  }
}

/**
 * The due day of the task that follows a repeating task due on `due`.
 *
 * It is the first day after `due` that fits the rule, but never a day before
 * today: a daily task that was overdue for a week gets one next task, due today,
 * not seven tasks in the past. Returns `null` when that day is after `repeat.until`.
 */
export function nextDue(due: IsoDate, repeat: Repeat, today: IsoDate): IsoDate | null {
  const dayAfter = addDays(due, 1)
  let day = dayAfter > today ? dayAfter : today

  // Every rule fits at least one day in any 7 days in a row, so this ends quickly.
  while (!fitsRule(day, repeat, due)) {
    day = addDays(day, 1)
  }

  if (repeat.until !== null && day > repeat.until) return null
  return day
}

const longWeekdays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
const shortWeekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

/**
 * The rule in words for the details panel, for example `Every day`,
 * `Every school day` or `Every week on Monday`, followed by
 * ` until Fri 18.12.2026` when the rule has an end.
 * `due` gives the weekday of a weekly rule.
 */
export function describeRepeat(repeat: Repeat, due: IsoDate): string {
  let text =
    repeat.every === 'day'
      ? 'Every day'
      : repeat.every === 'weekdays'
        ? 'Every school day'
        : `Every week on ${longWeekdays[weekdayOf(due) - 1]}`

  if (repeat.until !== null) {
    const [year, month, day] = repeat.until.split('-')
    text += ` until ${shortWeekdays[weekdayOf(repeat.until) - 1]} ${day}.${month}.${year}`
  }

  return text
}

/** Whether two rules are the same: same kind and same end. Missing rules count as `null`. */
export function sameRepeat(a: Repeat | null | undefined, b: Repeat | null | undefined): boolean {
  const left = a ?? null
  const right = b ?? null
  if (left === null || right === null) return left === right
  return left.every === right.every && left.until === right.until
}
