import { useEffect, useRef } from 'react'
import { addDays, toIsoDate } from '../../shared/dates.ts'
import { desktop, type DesktopNotification } from '../../shared/desktop.ts'
import { loadData, saveData } from '../../shared/storage.ts'
import type { IsoDate, Task } from '../../shared/types.ts'
import type { Settings } from './settings.ts'

/** Stores the date of the last notification across app restarts. */
const REMINDER_KEY = 'homework-overlay.reminders'

/** Check for upcoming deadlines once per minute. */
const CHECK_INTERVAL = 60_000

/**
 * Determines whether a reminder should be sent.
 * Keeping this function independent of timers and storage
 * makes it possible to test different dates and times.
 */
export function reminderFor(
  now: Date,
  tasks: Task[],
  when: Settings['reminders'],
  lastReminded: IsoDate | null
): DesktopNotification | null {
  const today = toIsoDate(now)

  // Skip disabled reminders and prevent duplicate notifications.
  if (when === 'off' || lastReminded === today) {
    return null
  }

  // Evening reminders cover tomorrow's tasks.
  // Morning reminders cover today's tasks.
  const dayBefore = when === 'dayBefore'
  const reminderHour = dayBefore ? 18 : 7

  // Allow late reminders if the app was closed or the computer
  // was asleep at the scheduled time.
  if (now.getHours() < reminderHour) {
    return null
  }

  const dueDate = dayBefore ? addDays(today, 1) : today

  // Only include unfinished tasks due on the relevant date.
  const dueTasks = tasks.filter(
    task => !task.done && task.due === dueDate
  )

  if (dueTasks.length === 0) {
    return null
  }

  // Adapt the notification title to the number of tasks.
  const count = dueTasks.length
  const taskLabel = count === 1 ? 'task' : 'tasks'
  const dayLabel = dayBefore ? 'tomorrow' : 'today'

  const title = `${count} ${taskLabel} due ${dayLabel}`

  // Show up to four tasks. For longer lists, show three
  // tasks followed by the number of remaining tasks.
  const visibleTasks = count > 4
    ? dueTasks.slice(0, 3)
    : dueTasks

  const lines = visibleTasks.map(task =>
    task.subject
      ? `${task.title} · ${task.subject}`
      : task.title
  )

  if (count > 4) {
    lines.push(`and ${count - 3} more`)
  }

  // Include notes only when a single task is due.
  // Limit the text to 120 characters including the ellipsis.
  if (count === 1) {
    const notes = dueTasks[0].notes.trim()

    if (notes) {
      const shortenedNotes = notes.length > 120
        ? `${notes.slice(0, 119)}…`
        : notes

      lines.push(shortenedNotes)
    }
  }

  return {
    title,
    body: lines.join('\n'),
  }
}

/**
 * Checks for reminders while the application is running.
 * The hook also works while the overlay is hidden.
 */
export function useReminders(
  tasks: Task[],
  when: Settings['reminders']
): void {
  const lastReminded = useRef<IsoDate | null>(null)

  useEffect(() => {
    // Restore the last reminder date after restarting the app.
    if (lastReminded.current === null) {
      lastReminded.current = loadData(REMINDER_KEY)
    }

    // No timer is needed while reminders are disabled.
    if (when === 'off') return

    function checkReminders() {
      const now = new Date()

      const notification = reminderFor(
        now,
        tasks,
        when,
        lastReminded.current
      )

      if (notification === null) return

      // Send the notification through the shared desktop bridge.
      desktop.notify(notification)

      // Remember the date in memory and in persistent storage.
      const today = toIsoDate(now)
      lastReminded.current = today
      saveData(REMINDER_KEY, today)
    }

    // Check immediately to catch reminders missed while offline.
    checkReminders()

    const timer = setInterval(checkReminders, CHECK_INTERVAL)

    // Remove the previous timer when settings or tasks change.
    return () => clearInterval(timer)
  }, [tasks, when])
}
