import { fireEvent, render, screen, within } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { SAMPLE_TASKS, SAMPLE_TODAY } from '../../shared/sampleData'
import type { Task } from '../../shared/types'
import { TaskBoard } from './TaskBoard'

function taskList() {
  return within(screen.getByRole('region', { name: 'Task list' }))
}

function taskDetails() {
  return within(screen.getByRole('region', { name: 'Task details' }))
}

function expectRowOrder(titles: string[]) {
  const rows = taskList().getAllByRole('listitem')
  expect(rows).toHaveLength(titles.length)

  titles.forEach((title, index) => {
    expect(within(rows[index]).getByText(title)).toBeInTheDocument()
  })
}

it('reports the task ID and new status when a circle is clicked', () => {
  const onSetDone = vi.fn()
  render(<TaskBoard tasks={SAMPLE_TASKS} onSetDone={onSetDone} />)

  fireEvent.click(taskList().getByRole('button', {
    name: 'Mark "Exercise 2" as done',
  }))
  fireEvent.click(taskList().getByRole('button', { name: 'Closed · 2' }))
  fireEvent.click(taskList().getByRole('button', {
    name: 'Reopen "Essay outline"',
  }))

  expect(onSetDone.mock.calls).toEqual([
    ['t1', true],
    ['c1', false],
  ])
})

it('shows both counts and sorts open and closed tasks', () => {
  const base = SAMPLE_TASKS[0]
  const tasks: Task[] = [
    { ...base, id: 'later', title: 'Later due', due: '2026-09-28' },
    {
      ...base, id: 'newer', title: 'Added second', due: SAMPLE_TODAY,
      addedAt: '2026-09-22T12:00:00.000Z',
    },
    { ...base, id: 'legacy', title: 'Legacy task', done: true, doneAt: null },
    {
      ...base, id: 'older', title: 'Added first', due: SAMPLE_TODAY,
      addedAt: '2026-09-21T12:00:00.000Z',
    },
    {
      ...base, id: 'first', title: 'Closed earlier', done: true,
      doneAt: '2026-09-21T12:00:00.000Z',
    },
    {
      ...base, id: 'last', title: 'Closed later', done: true,
      doneAt: '2026-09-22T12:00:00.000Z',
    },
  ]

  render(<TaskBoard tasks={tasks} today={SAMPLE_TODAY} onSetDone={vi.fn()} />)

  expect(taskList().getByRole('button', {
    name: 'Open · 3', pressed: true,
  })).toBeInTheDocument()
  expectRowOrder(['Added first', 'Added second', 'Later due'])

  fireEvent.click(taskList().getByRole('button', { name: 'Closed · 3' }))

  expect(taskList().getByRole('button', {
    name: 'Closed · 3', pressed: true,
  })).toBeInTheDocument()
  expectRowOrder(['Closed later', 'Closed earlier', 'Legacy task'])
})

it('selects the first task on tab changes and shows details for the chosen row', () => {
  render(
    <TaskBoard tasks={SAMPLE_TASKS} today={SAMPLE_TODAY} onSetDone={vi.fn()} />
  )

  expect(taskDetails().getByRole('heading', { name: 'Exercise 2' })).toBeVisible()
  expect(taskDetails().getByText('Thursday 24.09.2026 (tomorrow)')).toBeVisible()

  fireEvent.click(taskList().getByRole('button', { name: /^Worksheet fractions/ }))

  expect(taskDetails().getByRole('heading', {
    name: 'Worksheet fractions',
  })).toBeVisible()
  expect(taskDetails().getByText('Due')).toBeVisible()
  expect(taskDetails().getByText('Friday 25.09.2026')).toBeVisible()

  fireEvent.click(taskList().getByRole('button', { name: 'Closed · 2' }))

  expect(taskDetails().getByRole('heading', { name: 'Essay outline' })).toBeVisible()
  expect(taskDetails().getByText('Closed on')).toBeVisible()
  expect(taskDetails().queryByText('Due')).toBeNull()

  fireEvent.click(taskList().getByRole('button', { name: /^Exercise 1\b/ }))
  expect(taskDetails().getByRole('heading', { name: 'Exercise 1' })).toBeVisible()
})

it('keeps the selected task visible so it can be reopened from the details', () => {
  const task = SAMPLE_TASKS[0]
  const onSetDone = vi.fn()
  const { rerender } = render(
    <TaskBoard tasks={[task]} today={SAMPLE_TODAY} onSetDone={onSetDone} />
  )

  fireEvent.click(taskDetails().getByRole('button', { name: 'Mark as done' }))
  expect(onSetDone).toHaveBeenNthCalledWith(1, task.id, true)

  // The parent supplies the updated tasks after receiving the callback.
  const closedTask = { ...task, done: true, doneAt: '2026-09-23T12:00:00.000Z' }
  rerender(
    <TaskBoard tasks={[closedTask]} today={SAMPLE_TODAY} onSetDone={onSetDone} />
  )

  expect(taskList().getByText('No open tasks.')).toBeVisible()
  expect(taskDetails().getByRole('heading', { name: task.title })).toBeVisible()
  expect(taskDetails().getByText('Closed on')).toBeVisible()

  fireEvent.click(taskDetails().getByRole('button', { name: 'Reopen' }))
  expect(onSetDone).toHaveBeenNthCalledWith(2, task.id, false)

  rerender(
    <TaskBoard tasks={[task]} today={SAMPLE_TODAY} onSetDone={onSetDone} />
  )

  expect(taskList().getByRole('button', {
    name: /^Exercise 2/, pressed: true,
  })).toBeVisible()
  expect(taskDetails().getByRole('button', { name: 'Mark as done' })).toBeVisible()
})
