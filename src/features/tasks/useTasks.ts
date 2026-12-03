import { useSyncExternalStore } from 'react'
import type { NewTask, Task } from '../../shared/types'
import { loadData, saveData } from '../../shared/storage'

const storageKey = 'homework-overlay.tasks'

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
    (task.doneAt === undefined || task.doneAt === null || typeof task.doneAt === 'string')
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

function setDone(id: string, done: boolean): void {
  const index = currentTasks.findIndex(task => task.id === id)
  if (index === -1 || currentTasks[index].done === done) return

  const nextTasks = [...currentTasks]
  nextTasks[index] = {
    ...currentTasks[index],
    done,
    doneAt: done ? new Date().toISOString() : null,
  }

  saveData(storageKey, JSON.stringify(nextTasks))
  currentTasks = nextTasks
  for (const listener of listeners) {
    listener()
  }
}

export function useTasks() {
  const tasks = useSyncExternalStore(subscribe, () => currentTasks)
  return { tasks, addTask, setDone }
}
