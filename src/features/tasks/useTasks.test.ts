import { act, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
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

/* Sprint 2: editing, deleting and repeating tasks. */

/** A fresh copy of the hook, reading whatever is in localStorage now, as after a restart. */
async function freshTasks() {
  vi.resetModules()
  const { useTasks: useFreshTasks } = await import('./useTasks')
  return renderHook(() => useFreshTasks())
}

const exercise: NewTask = {
  title: 'Exercise 2',
  subject: 'Englisch',
  due: '2026-09-24',
  time: null,
  notes: '',
  typed: 'eng ex.2 tomorrow',
}

it('updates only the given fields, keeps the others and survives a restart', async () => {
  const first = await freshTasks()
  let task!: Task
  act(() => {
    task = first.result.current.addTask(exercise)
  })

  act(() =>
    first.result.current.updateTask(task.id, {
      title: 'Exercise 3',
      due: '2026-09-25',
      time: '08:20',
      notes: 'Page 12',
    })
  )

  const expected: Task = {
    ...task,
    title: 'Exercise 3',
    due: '2026-09-25',
    time: '08:20',
    notes: 'Page 12',
  }
  expect(first.result.current.tasks).toEqual([expected])
  first.unmount()

  const restarted = await freshTasks()
  expect(restarted.result.current.tasks).toEqual([expected])
})

it('never changes id, addedAt, done, doneAt or typed through updateTask', async () => {
  const { result } = await freshTasks()
  let task!: Task
  act(() => {
    task = result.current.addTask(exercise)
  })

  // Someone passes more than a Partial<NewTask>: the protected fields must stay.
  const sneaky = {
    title: 'Changed',
    typed: 'changed',
    id: 'other',
    addedAt: 'x',
    done: true,
    doneAt: 'y',
  } as Partial<NewTask>
  act(() => result.current.updateTask(task.id, sneaky))

  expect(result.current.tasks).toEqual([{ ...task, title: 'Changed' }])
})

it('can change and remove the subject, the time and the rule', async () => {
  const { result } = await freshTasks()
  let task!: Task
  act(() => {
    task = result.current.addTask({ ...exercise, time: '08:20', repeat: { every: 'day', until: null } })
  })

  act(() => result.current.updateTask(task.id, { subject: null, time: null, repeat: null }))

  expect(result.current.tasks[0]).toMatchObject({ subject: null, time: null, repeat: null })
})

it('deletes a task for good, open or done', async () => {
  const first = await freshTasks()
  let open!: Task
  let done!: Task
  let kept!: Task
  act(() => {
    open = first.result.current.addTask(exercise)
    done = first.result.current.addTask({ ...exercise, title: 'Exercise 1' })
    kept = first.result.current.addTask({ ...exercise, title: 'Exercise 3' })
  })
  act(() => first.result.current.setDone(done.id, true))

  act(() => first.result.current.deleteTask(open.id))
  act(() => first.result.current.deleteTask(done.id))
  expect(first.result.current.tasks).toEqual([kept])
  first.unmount()

  const restarted = await freshTasks()
  expect(restarted.result.current.tasks).toEqual([kept])
})

it('does nothing for an unknown id', async () => {
  const { result } = await freshTasks()
  act(() => {
    result.current.addTask(exercise)
  })
  const before = result.current.tasks

  act(() => result.current.updateTask('unknown', { title: 'Changed' }))
  act(() => result.current.deleteTask('unknown'))

  // The very same array: nothing was saved and no component had to re-render.
  expect(result.current.tasks).toBe(before)
})

it('shows updates and deletes in every component that uses the hook', async () => {
  vi.resetModules()
  const { useTasks: useFreshTasks } = await import('./useTasks')
  const board = renderHook(() => useFreshTasks())
  const home = renderHook(() => useFreshTasks())

  let task!: Task
  act(() => {
    task = board.result.current.addTask(exercise)
  })
  act(() => board.result.current.updateTask(task.id, { title: 'Exercise 3' }))
  expect(home.result.current.tasks[0].title).toBe('Exercise 3')

  act(() => board.result.current.deleteTask(task.id))
  expect(home.result.current.tasks).toEqual([])
})

describe('repeating tasks', () => {
  const vocab: NewTask = {
    title: 'Learn vocabulary',
    subject: 'Französisch',
    due: '2026-09-23',
    time: '18:00',
    notes: 'Unit 4, up to page 52',
    typed: 'fr vocab',
    repeat: { every: 'day', until: null },
  }

  function at(timestamp: string) {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(timestamp))
  }

  it('adds exactly one next task with the same details when a repeating task is done', async () => {
    // Wednesday 23.09.2026, local noon.
    at('2026-09-23T12:00:00')
    const { result } = await freshTasks()
    let task!: Task
    act(() => {
      task = result.current.addTask(vocab)
    })

    act(() => result.current.setDone(task.id, true))

    expect(result.current.tasks).toHaveLength(2)
    const next = result.current.tasks[1]
    expect(next).toEqual({
      ...vocab,
      id: expect.any(String),
      due: '2026-09-24',
      addedAt: new Date().toISOString(),
      done: false,
      doneAt: null,
    })
    expect(next.id).not.toBe(task.id)
  })

  it('makes no second next task when the task is reopened and done again', async () => {
    at('2026-09-23T12:00:00')
    const { result } = await freshTasks()
    let task!: Task
    act(() => {
      task = result.current.addTask(vocab)
    })

    act(() => result.current.setDone(task.id, true))
    act(() => result.current.setDone(task.id, false))
    // Reopening keeps the next task.
    expect(result.current.tasks).toHaveLength(2)

    act(() => result.current.setDone(task.id, true))
    expect(result.current.tasks).toHaveLength(2)
  })

  it('makes one next task due today for a task that was overdue for a week', async () => {
    at('2026-09-23T12:00:00')
    const { result } = await freshTasks()
    let task!: Task
    act(() => {
      task = result.current.addTask({ ...vocab, due: '2026-09-16' })
    })

    act(() => result.current.setDone(task.id, true))

    expect(result.current.tasks).toHaveLength(2)
    expect(result.current.tasks[1].due).toBe('2026-09-23')
  })

  it('makes no next task after the end day', async () => {
    at('2026-09-23T12:00:00')
    const { result } = await freshTasks()
    let task!: Task
    act(() => {
      task = result.current.addTask({ ...vocab, repeat: { every: 'day', until: '2026-09-23' } })
    })

    act(() => result.current.setDone(task.id, true))

    expect(result.current.tasks).toHaveLength(1)
  })

  it('makes no next task for a task stored before sprint 2, without repeat', async () => {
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
      doneAt: null,
    }
    localStorage.setItem('homework-overlay.tasks', JSON.stringify([stored]))
    const { result } = await freshTasks()
    expect(result.current.tasks).toEqual([stored])

    act(() => result.current.setDone('old-1', true))

    expect(result.current.tasks).toHaveLength(1)
  })

  it('keeps the rule and the next task after a restart', async () => {
    at('2026-09-23T12:00:00')
    const first = await freshTasks()
    act(() => {
      const task = first.result.current.addTask(vocab)
      first.result.current.setDone(task.id, true)
    })
    const before = first.result.current.tasks
    first.unmount()

    const restarted = await freshTasks()
    expect(restarted.result.current.tasks).toEqual(before)
  })

  it('rejects a stored list with a broken rule', async () => {
    const broken = [{ ...vocab, id: 'x', addedAt: 'x', done: false, doneAt: null, repeat: { every: 'year' } }]
    localStorage.setItem('homework-overlay.tasks', JSON.stringify(broken))
    const { result } = await freshTasks()
    expect(result.current.tasks).toEqual([])
  })
})
