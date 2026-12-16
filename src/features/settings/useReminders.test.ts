import { describe, expect, it } from 'vitest'
import type { Task } from '../../shared/types.ts'
import { reminderFor } from './useReminders.ts'

/**
 * Create a sample task for testing reminders.
 * Individual tests can override any property.
 */
function createTask(overrides: Partial<Task> = {}): Task {
  return {
    id: '1',
    title: 'Exercise 2',
    subject: 'Englisch',
    due: '2026-09-24',
    time: null,
    notes: '',
    typed: 'eng ex.2 tomorrow',
    addedAt: '2026-09-23T09:00:00.000Z',
    done: false,
    doneAt: null,
    ...overrides,
  }
}

describe('reminderFor', () => {
  // Check the exact time at which evening reminders become available.
  it('does not send a reminder before 18:00', () => {
    const now = new Date(2026, 8, 23, 17, 59)

    const result = reminderFor(
      now, [createTask()], 'dayBefore', null
    )

    expect(result).toBeNull()
  })

  it('sends a reminder at 18:00 for tomorrow', () => {
    const now = new Date(2026, 8, 23, 18, 0)

    const result = reminderFor(
      now, [createTask()], 'dayBefore', null
    )

    expect(result).toEqual({
      title: '1 task due tomorrow',
      body: 'Exercise 2 · Englisch',
    })
  })

  // A reminder can still be sent after the scheduled time.
  it('catches up on a missed reminder at 21:00', () => {
    const now = new Date(2026, 8, 23, 21, 0)

    const result = reminderFor(
      now, [createTask()], 'dayBefore', null
    )

    expect(result?.title).toBe('1 task due tomorrow')
  })

  it('does not send a morning reminder before 07:00', () => {
    const now = new Date(2026, 8, 24, 6, 59)

    const result = reminderFor(
      now, [createTask()], 'morning', null
    )

    expect(result).toBeNull()
  })

  it('sends a morning reminder at 07:00', () => {
    const now = new Date(2026, 8, 24, 7, 0)

    const result = reminderFor(
      now, [createTask()], 'morning', null
    )

    expect(result?.title).toBe('1 task due today')
  })

  // Only one notification is allowed per calendar day.
  it('prevents duplicate reminders on the same day', () => {
    const now = new Date(2026, 8, 23, 20, 0)

    const result = reminderFor(
      now, [createTask()], 'dayBefore', '2026-09-23'
    )

    expect(result).toBeNull()
  })

  it('does not send reminders when disabled', () => {
    const now = new Date(2026, 8, 23, 19, 0)

    expect(
      reminderFor(now, [createTask()], 'off', null)
    ).toBeNull()
  })

  it('ignores completed tasks', () => {
    const now = new Date(2026, 8, 23, 18, 0)

    const completedTask = createTask({
      done: true,
      doneAt: '2026-09-23T12:00:00.000Z',
    })

    expect(
      reminderFor(now, [completedTask], 'dayBefore', null)
    ).toBeNull()
  })

  it('does not send a reminder when nothing is due', () => {
    const now = new Date(2026, 8, 23, 18, 0)
    const task = createTask({ due: '2026-09-28' })

    expect(
      reminderFor(now, [task], 'dayBefore', null)
    ).toBeNull()
  })

  // A single task includes its notes in the notification.
  it('includes notes for a single task', () => {
    const now = new Date(2026, 8, 23, 18, 0)
    const task = createTask({ notes: 'Complete page 42' })

    const result = reminderFor(now, [task], 'dayBefore', null)

    expect(result?.body).toBe(
      'Exercise 2 · Englisch\nComplete page 42'
    )
  })

  it('shortens notes to 120 characters', () => {
    const now = new Date(2026, 8, 23, 18, 0)
    const task = createTask({ notes: 'A'.repeat(150) })

    const result = reminderFor(now, [task], 'dayBefore', null)

    expect(result?.body).toBe(
      `Exercise 2 · Englisch\n${'A'.repeat(119)}…`
    )
  })

  it('shows only the title when a subject is missing', () => {
    const now = new Date(2026, 8, 23, 18, 0)
    const task = createTask({ subject: null })

    const result = reminderFor(now, [task], 'dayBefore', null)

    expect(result?.body).toBe('Exercise 2')
  })

  it('lists three tasks without their notes', () => {
    const now = new Date(2026, 8, 23, 18, 0)

    const tasks = [
      createTask({ id: '1', title: 'Task 1', notes: 'Note' }),
      createTask({ id: '2', title: 'Task 2' }),
      createTask({ id: '3', title: 'Task 3' }),
    ]

    const result = reminderFor(now, tasks, 'dayBefore', null)

    expect(result).toEqual({
      title: '3 tasks due tomorrow',
      body: 'Task 1 · Englisch\nTask 2 · Englisch\nTask 3 · Englisch',
    })
  })

  // Longer lists should not make the notification too large.
  it('summarises notifications with more than four tasks', () => {
    const now = new Date(2026, 8, 23, 18, 0)

    const tasks = Array.from({ length: 5 }, (_, index) =>
      createTask({
        id: String(index + 1),
        title: `Task ${index + 1}`,
      })
    )

    const result = reminderFor(now, tasks, 'dayBefore', null)

    expect(result).toEqual({
      title: '5 tasks due tomorrow',
      body: 'Task 1 · Englisch\nTask 2 · Englisch\nTask 3 · Englisch\nand 2 more',
    })
  })
})
