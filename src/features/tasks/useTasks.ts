import { useSyncExternalStore } from 'react'
import type { NewTask, Repeat, Task } from '../../shared/types'
import { loadData, saveData } from '../../shared/storage'
import { todayIso } from '../../shared/dates'
import { nextDue, sameRepeat } from './taskRules'

const storageKey = 'homework-overlay.tasks'

/** A valid repeat rule. Tasks saved before sprint 2 have none, so `undefined` and `null` are accepted too. */
function isRepeat(value: unknown): value is Repeat | null | undefined {
  if (value === undefined || value === null) return true
  if (typeof value !== 'object') return false

  const repeat = value as Partial<Repeat>
  return (
    (repeat.every === 'day' || repeat.every === 'weekdays' || repeat.every === 'week') &&
    (repeat.until === null || typeof repeat.until === 'string')
  )
}

function isTask(value: unknown): value is Task {
  if (typeof value !== 'object' || value === null) return false

  const task = value as Partial<Task>
  return (
    typeof task.id === 'string' &&
    typeof task.title === 'string' &&
    (task.subject === null || typeof task.subject === 'string') &&
    typeof task.due === 'string' &&
    (task.time === null || typeof task.time === 'string') &&
    typeof task.notes === 'string' &&
    typeof task.typed === 'string' &&
    typeof task.addedAt === 'string' &&
    typeof task.done === 'boolean' &&
    (task.doneAt === undefined || task.doneAt === null || typeof task.doneAt === 'string') &&
    isRepeat(task.repeat)
  )
}

/**
 * Tasks stored before `doneAt` existed do not have it. They get `null`, so the
 * rest of the app always sees a complete `Task`.
 */
function withDoneAt(task: Task): Task {
  return task.doneAt === undefined ? { ...task, doneAt: null } : task
}

function readTasks(): Task[] {
  try {
    const stored = loadData(storageKey)
    if (stored === null) return []

    const data: unknown = JSON.parse(stored)
    return Array.isArray(data) && data.every(isTask) ? data.map(withDoneAt) : []
  } catch {
    // Start with an empty list if storage is inaccessible or the JSON is invalid.
    return []
  }
}

let currentTasks: Task[] = readTasks()
const listeners = new Set<() => void>()

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

function addTask(input: NewTask): Task {
  const task: Task = {
    ...input,
    id: crypto.randomUUID(),
    addedAt: new Date().toISOString(),
    done: false,
    doneAt: null,
  }

  // A new array lets React detect the change in every subscribed component.
  const nextTasks = [...currentTasks, task]
  saveData(storageKey, JSON.stringify(nextTasks))
  currentTasks = nextTasks
  for (const listener of listeners) {
    listener()
  }

  return task
}

/**
 * Saves the new list and tells every component that uses `useTasks()`.
 * The list must be a new array, so React sees the change.
 */
function commit(nextTasks: Task[]): void {
  saveData(storageKey, JSON.stringify(nextTasks))
  currentTasks = nextTasks
  for (const listener of listeners) {
    listener()
  }
}

/**
 * The task that follows `task` when a repeating task is marked as done, or
 * `null` when none is due: the task does not repeat, the next day would be after
 * the rule's end, or an open task with the same title, subject and rule is
 * already due that day (for example because the user reopened the task and
 * marked it as done again).
 */
function followingTask(task: Task, tasks: Task[]): Task | null {
  const repeat = task.repeat ?? null
  if (repeat === null) return null

  const due = nextDue(task.due, repeat, todayIso())
  if (due === null) return null

  const alreadyThere = tasks.some(other =>
    !other.done &&
    other.due === due &&
    other.title === task.title &&
    other.subject === task.subject &&
    sameRepeat(other.repeat, repeat)
  )
  if (alreadyThere) return null

  return {
    id: crypto.randomUUID(),
    title: task.title,
    subject: task.subject,
    due,
    time: task.time,
    notes: task.notes,
    typed: task.typed,
    addedAt: new Date().toISOString(),
    done: false,
    doneAt: null,
    repeat,
  }
}

/**
 * Marks a task as done or open again. Marking a repeating task as done also adds
 * the next task of its rule (see `followingTask`). Reopening never removes it.
 */
function setDone(id: string, done: boolean): void {
  const index = currentTasks.findIndex(task => task.id === id)
  if (index === -1 || currentTasks[index].done === done) return

  const nextTasks = [...currentTasks]
  nextTasks[index] = {
    ...currentTasks[index],
    done,
    doneAt: done ? new Date().toISOString() : null,
  }

  if (done) {
    const following = followingTask(currentTasks[index], currentTasks)
    if (following !== null) nextTasks.push(following)
  }

  commit(nextTasks)
}

/**
 * Changes the given fields of a task. Only the fields of a `NewTask` except
 * `typed` can change: `id`, `addedAt`, `done`, `doneAt` and `typed` always stay.
 * An unknown `id` does nothing.
 */
function updateTask(id: string, change: Partial<NewTask>): void {
  const index = currentTasks.findIndex(task => task.id === id)
  if (index === -1) return

  // Pick the editable fields one by one, so a change object that carries more
  // (for example a whole task) cannot overwrite the protected ones.
  const editable: Partial<NewTask> = {}
  if (change.title !== undefined) editable.title = change.title
  if (change.subject !== undefined) editable.subject = change.subject
  if (change.due !== undefined) editable.due = change.due
  if (change.time !== undefined) editable.time = change.time
  if (change.notes !== undefined) editable.notes = change.notes
  if (change.repeat !== undefined) editable.repeat = change.repeat

  const nextTasks = [...currentTasks]
  nextTasks[index] = { ...currentTasks[index], ...editable }
  commit(nextTasks)
}

/** Removes a task for good. An unknown `id` does nothing. */
function deleteTask(id: string): void {
  if (!currentTasks.some(task => task.id === id)) return
  commit(currentTasks.filter(task => task.id !== id))
}

/**
 * All tasks and the functions that change them. Every component that calls it
 * shares the same list, so a change in one shows up in all of them at once.
 */
export function useTasks() {
  const tasks = useSyncExternalStore(subscribe, () => currentTasks)
  return { tasks, addTask, setDone, updateTask, deleteTask }
}
