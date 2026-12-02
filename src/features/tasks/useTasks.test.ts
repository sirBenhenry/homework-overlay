import { act, renderHook } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import type { NewTask, Task } from '../../shared/types'
import { useTasks } from './index'

afterEach(() => {
  vi.useRealTimers()
})

it('adds an open task with an ID and the current timestamp', () => {
  const now = '2026-09-23T08:00:00.000Z'
  vi.useFakeTimers()
  vi.setSystemTime(new Date(now))

  const input: NewTask = {
    title: 'Exercise 2',
    subject: 'Englisch',
    due: '2026-09-24',
    time: null,
    notes: '',
    typed: 'eng ex.2 tomorrow',
  }

  const { result } = renderHook(() => useTasks())
  let saved: Task | undefined

  act(() => {
    saved = result.current.addTask(input)
  })

  expect(saved).toEqual({
    ...input,
    id: expect.stringMatching(/\S/),
    addedAt: now,
    done: false,
    doneAt: null,
  })
  expect(result.current.tasks).toEqual([saved])
})

it('restores the same tasks in the same order after reopening', async () => {
  async function openTasks() {
    // Reload the feature while keeping the same localStorage.
    vi.resetModules()
    const { useTasks: useFreshTasks } = await import('./index')
    return renderHook(() => useFreshTasks())
  }

  const first = await openTasks()

  act(() => {
    for (const title of ['Worksheet fractions', 'Exercise 2']) {
      first.result.current.addTask({
        title,
        subject: null,
        due: '2026-09-25',
        time: null,
        notes: '',
        typed: title,
      })
    }
  })

  const beforeClosing = [...first.result.current.tasks]
  expect(beforeClosing).toHaveLength(2)
  first.unmount()

  expect(localStorage.getItem('homework-overlay.tasks')).not.toBeNull()

  const reopened = await openTasks()
  expect(reopened.result.current.tasks).toEqual(beforeClosing)
})

it.each([
  ['invalid JSON', '{broken'],
  ['a task with missing fields', '[{"title":"Exercise 2"}]'],
])('starts with an empty list when storage contains %s', async (_case, stored) => {
  localStorage.setItem('homework-overlay.tasks', stored)

  vi.resetModules()
  const { useTasks: useFreshTasks } = await import('./index')
  const { result } = renderHook(() => useFreshTasks())

  expect(result.current.tasks).toEqual([])
})

it('updates both consumers when one adds a task', async () => {
  vi.resetModules()
  const { useTasks: useFreshTasks } = await import('./index')

  const entry = renderHook(() => useFreshTasks())
  const calendar = renderHook(() => useFreshTasks())

  expect(calendar.result.current.tasks).toEqual([])

  let saved: Task | undefined
  act(() => {
    saved = entry.result.current.addTask({
      title: 'Read chapter 3',
      subject: 'Deutsch',
      due: '2026-09-28',
      time: null,
      notes: '',
      typed: 'Read chapter 3',
    })
  })

  expect(entry.result.current.tasks).toEqual([saved])
  expect(calendar.result.current.tasks).toEqual([saved])
})

it('reads tasks stored before doneAt existed and gives them doneAt null', async () => {
  const stored = {
    id: 'old-1',
    title: 'Exercise 1',
    subject: 'Englisch',
    due: '2026-09-21',
    time: null,
    notes: '',
    typed: 'eng ex.1 monday',
    addedAt: '2026-09-17T08:05:00.000Z',
    done: false,
  }
  localStorage.setItem('homework-overlay.tasks', JSON.stringify([stored]))

  vi.resetModules()
  const { useTasks: useFreshTasks } = await import('./index')
  const { result } = renderHook(() => useFreshTasks())

  expect(result.current.tasks).toEqual([{ ...stored, doneAt: null }])
})

it('marks a task as done and reopens the same task', async () => {
  vi.resetModules()
  const { useTasks } = await import('./useTasks')
  const { result } = renderHook(() => useTasks())

  let task: Task
  act(() => {
    task = result.current.addTask({
      title: 'Exercise 2',
      subject: 'Englisch',
      due: '2026-09-24',
      time: null,
      notes: '',
      typed: 'eng ex.2 tomorrow',
    })
  })

  vi.useFakeTimers()
  const now = '2026-09-23T12:00:00.000Z'
  vi.setSystemTime(new Date(now))

  act(() => result.current.setDone(task.id, true))
  expect(result.current.tasks).toEqual([
    { ...task!, done: true, doneAt: now },
  ])

  act(() => result.current.setDone(task.id, false))
  expect(result.current.tasks).toEqual([task!])
})

it('restores the completion timestamp and task order after a restart', async () => {
  const { SAMPLE_TASKS } = await import('../../shared/sampleData')
  const original = SAMPLE_TASKS.slice(0, 2)
  localStorage.setItem('homework-overlay.tasks', JSON.stringify(original))

  vi.resetModules()
  const { useTasks } = await import('./useTasks')
  const first = renderHook(useTasks)

  vi.useFakeTimers()
  const closedAt = '2026-09-23T12:00:00.000Z'
  vi.setSystemTime(new Date(closedAt))
  act(() => first.result.current.setDone(original[0].id, true))

  // A second click later must preserve the first completion time.
  vi.setSystemTime(new Date('2026-09-24T09:00:00.000Z'))
  act(() => first.result.current.setDone(original[0].id, true))
  act(() => first.result.current.setDone('unknown-id', true))
  first.unmount()

  vi.resetModules()
  const { useTasks: useRestoredTasks } = await import('./useTasks')
  const restored = renderHook(useRestoredTasks)

  expect(restored.result.current.tasks).toEqual([
    { ...original[0], done: true, doneAt: closedAt },
    original[1],
  ])
})
