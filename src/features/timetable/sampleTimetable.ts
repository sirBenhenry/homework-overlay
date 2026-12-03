import { EMPTY_TIMETABLE, type TimetableData } from './timetableData.ts'

/*
 * The wireframe's timetable (screen 06) in the shape of TimetableData,
 * for the preview and the tests. Not exported from index.ts: the app does not ship it.
 */

const SUBJECTS: [string, string][] = [
  ['Mathe', 'R204'],
  ['Englisch', 'R112'],
  ['Deutsch', 'R108'],
  ['Französisch', 'R110'],
  ['Informatik', 'Lab 3'],
  ['Wirtschaft', 'R301'],
  ['Sport', 'Halle'],
]

// One row per weekday (Monday first), one entry per lesson. '' = free.
const WEEK: string[][] = [
  ['Mathe', 'Deutsch', 'Englisch', '', '', 'Informatik', 'Informatik', '', ''],
  ['Englisch', 'Französisch', 'Mathe', 'Mathe', '', 'Deutsch', 'Sport', '', ''],
  ['Mathe', 'Mathe', 'Englisch', 'Informatik', '', 'Deutsch', 'Wirtschaft', '', ''],
  ['Informatik', 'Informatik', 'Französisch', 'Deutsch', '', '', '', '', ''],
  ['Wirtschaft', 'Englisch', 'Mathe', '', '', 'Sport', 'Sport', '', ''],
]

export const SAMPLE_TIMETABLE: TimetableData = {
  subjects: SUBJECTS.map(([name, room]) => ({ name, room })),
  times: EMPTY_TIMETABLE.times,
  slots: WEEK.map((day) => day.map((subject) => subject || null)),
}
