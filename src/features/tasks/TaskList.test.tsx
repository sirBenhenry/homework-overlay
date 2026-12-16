import { fireEvent, render, screen, within } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { SAMPLE_TASKS, SAMPLE_TODAY } from '../../shared/sampleData'
import { TaskList } from './index'

it('shows open tasks ordered by due date and then by creation time', () => {
  const tasks = SAMPLE_TASKS.map((task) =>
    task.id === 't4' || task.id === 't5'
      ? { ...task, due: SAMPLE_TODAY }
      : task
  )

  render(<TaskList tasks={tasks} today={SAMPLE_TODAY} />)

  const rows = screen.getAllByRole('listitem')
  const expected = [
    ['Project draft', 'Informatik', 'Today'],
    ['Vocab test prep', 'Französisch', 'Today'],
    ['Exercise 2', 'Englisch', 'Tomorrow'],
    ['Worksheet fractions', 'Mathe', 'Fri 25.09.'],
    ['Read chapter 3', 'Deutsch', 'Mon 28.09.'],
  ]

  expect(rows).toHaveLength(expected.length)
  rows.forEach((row, index) => {
    const [title, subject, due] = expected[index]
    const item = within(row)
    expect(item.getByText(title)).toBeInTheDocument()
    expect(item.getByText(subject)).toBeInTheDocument()
    expect(item.getByText(due)).toBeInTheDocument()
  })

  expect(screen.queryByText('Essay outline')).not.toBeInTheDocument()
  expect(screen.queryByText('Exercise 1')).not.toBeInTheDocument()
})

it('shows the empty message when all tasks are done', () => {
  const completed = SAMPLE_TASKS.filter((task) => task.done)

  render(<TaskList tasks={completed} today={SAMPLE_TODAY} />)

  expect(screen.getByText('No open tasks.')).toBeInTheDocument()
  expect(screen.queryByRole('listitem')).not.toBeInTheDocument()
})

it('shows All tasks only when onShowAll is provided and calls it on click', () => {
  const onShowAll = vi.fn()
  const { rerender } = render(<TaskList tasks={[]} />)

  expect(screen.queryByRole('button', { name: 'All tasks' })).toBeNull()

  rerender(<TaskList tasks={[]} onShowAll={onShowAll} />)
  fireEvent.click(screen.getByRole('button', { name: 'All tasks' }))

  expect(onShowAll).toHaveBeenCalledTimes(1)
})

it('marks an overdue task, lists it first, and does not mark a task due today', () => {
  const base = SAMPLE_TASKS[0]
  const tasks = [
    { ...base, id: 'today', title: 'Due today', due: SAMPLE_TODAY },
    { ...base, id: 'late', title: 'Overdue task', due: '2026-09-21' },
    { ...base, id: 'done', title: 'Done late', due: '2026-09-20', done: true, doneAt: '2026-09-22T08:00:00.000Z' },
  ]

  render(<TaskList tasks={tasks} today={SAMPLE_TODAY} />)

  const rows = screen.getAllByRole('listitem')
  expect(rows).toHaveLength(2)

  const overdue = within(rows[0])
  expect(overdue.getByText('Overdue task')).toBeInTheDocument()
  expect(overdue.getByText('Overdue')).toBeInTheDocument()
  // The date stays, written as for any other day.
  expect(overdue.getByText('Mon 21.09.')).toBeInTheDocument()

  const today = within(rows[1])
  expect(today.getByText('Today')).toBeInTheDocument()
  expect(today.queryByText('Overdue')).toBeNull()
})
