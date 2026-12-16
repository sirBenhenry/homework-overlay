import { describe, expect, it } from 'vitest'
import { SAMPLE_TASKS, SAMPLE_TODAY } from '../../shared/sampleData'
import type { Task } from '../../shared/types'
import { isOverdue, matchesSearch, nextDue } from './index'
import { describeRepeat, sameRepeat } from './taskRules'

// SAMPLE_TODAY is Wednesday 23.09.2026.
const open: Task = { ...SAMPLE_TASKS[0], done: false, doneAt: null }

describe('isOverdue', () => {
  it('is true for an open task due yesterday', () => {
    expect(isOverdue({ ...open, due: '2026-09-22' }, SAMPLE_TODAY)).toBe(true)
  })

  it('is false for an open task due today, whatever its time', () => {
    expect(isOverdue({ ...open, due: SAMPLE_TODAY, time: '00:01' }, SAMPLE_TODAY)).toBe(false)
  })

  it('is false for a done task due yesterday', () => {
    const done = { ...open, due: '2026-09-22', done: true, doneAt: '2026-09-23T08:00:00.000Z' }
    expect(isOverdue(done, SAMPLE_TODAY)).toBe(false)
  })

  it('compares across a month and a year end', () => {
    expect(isOverdue({ ...open, due: '2026-12-31' }, '2027-01-01')).toBe(true)
    expect(isOverdue({ ...open, due: '2026-10-01' }, '2026-09-30')).toBe(false)
  })
})

describe('matchesSearch', () => {
  const task: Task = {
    ...open,
    title: 'Exercise 2',
    subject: 'Englisch',
    typed: 'eng ex.2 tomorrow',
  }

  it('finds by title, subject and typed text, in any case', () => {
    expect(matchesSearch(task, 'exERcise')).toBe(true)
    expect(matchesSearch(task, 'ENGLISCH')).toBe(true)
    expect(matchesSearch(task, 'ex.2 tom')).toBe(true)
  })

  it('ignores spaces around the text', () => {
    expect(matchesSearch(task, '  englisch ')).toBe(true)
  })

  it('does not find text that is in none of the three', () => {
    expect(matchesSearch(task, 'mathe')).toBe(false)
    expect(matchesSearch({ ...task, notes: 'mathe' }, 'mathe')).toBe(false)
  })

  it('handles a task without a subject', () => {
    expect(matchesSearch({ ...task, subject: null }, 'null')).toBe(false)
  })
})

describe('nextDue', () => {
  const daily = { every: 'day', until: null } as const
  const weekdays = { every: 'weekdays', until: null } as const
  const weekly = { every: 'week', until: null } as const

  it('gives the next day for a daily task, across a month end', () => {
    expect(nextDue('2026-09-30', daily, '2026-09-30')).toBe('2026-10-01')
  })

  it('skips the weekend for a school day task: Friday gives Monday', () => {
    // 2026-10-30 is a Friday, 2026-11-02 the Monday after it.
    expect(nextDue('2026-10-30', weekdays, '2026-10-30')).toBe('2026-11-02')
    // Thursday gives Friday.
    expect(nextDue('2026-10-29', weekdays, '2026-10-29')).toBe('2026-10-30')
  })

  it('gives the same weekday a week later for a weekly task, across a month end', () => {
    expect(nextDue('2026-09-28', weekly, '2026-09-28')).toBe('2026-10-05')
  })

  it('never gives a day in the past', () => {
    // Daily, due a week ago: one next task, due today.
    expect(nextDue('2026-09-16', daily, SAMPLE_TODAY)).toBe(SAMPLE_TODAY)
    // Weekly on Monday, due two weeks ago: the next Monday from today.
    expect(nextDue('2026-09-07', weekly, SAMPLE_TODAY)).toBe('2026-09-28')
    // School days, old due day, today is a Saturday: Monday.
    expect(nextDue('2026-09-01', weekdays, '2026-09-26')).toBe('2026-09-28')
  })

  it('gives a future day for a task that is not due yet', () => {
    expect(nextDue('2026-09-25', daily, SAMPLE_TODAY)).toBe('2026-09-26')
  })

  it('gives null after the end day, and the end day itself when it fits', () => {
    expect(nextDue('2026-09-23', { every: 'day', until: '2026-09-23' }, SAMPLE_TODAY)).toBeNull()
    expect(nextDue('2026-09-23', { every: 'day', until: '2026-09-24' }, SAMPLE_TODAY)).toBe('2026-09-24')
    // Friday with an end on Sunday: Monday would be after it.
    expect(nextDue('2026-10-30', { every: 'weekdays', until: '2026-11-01' }, '2026-10-30')).toBeNull()
  })
})

describe('describeRepeat', () => {
  it('describes each rule, with the end day when there is one', () => {
    expect(describeRepeat({ every: 'day', until: null }, SAMPLE_TODAY)).toBe('Every day')
    expect(describeRepeat({ every: 'weekdays', until: null }, SAMPLE_TODAY)).toBe('Every school day')
    expect(describeRepeat({ every: 'week', until: null }, '2026-09-28')).toBe('Every week on Monday')
    expect(describeRepeat({ every: 'day', until: '2026-12-18' }, SAMPLE_TODAY)).toBe(
      'Every day until Fri 18.12.2026'
    )
  })
})

describe('sameRepeat', () => {
  it('treats a missing rule like null and compares kind and end', () => {
    expect(sameRepeat(undefined, null)).toBe(true)
    expect(sameRepeat(null, { every: 'day', until: null })).toBe(false)
    expect(sameRepeat({ every: 'day', until: null }, { every: 'day', until: null })).toBe(true)
    expect(sameRepeat({ every: 'day', until: null }, { every: 'day', until: '2026-12-18' })).toBe(false)
  })
})
