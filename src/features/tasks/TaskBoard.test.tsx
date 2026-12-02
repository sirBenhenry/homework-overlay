import { fireEvent, render, screen } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { SAMPLE_TASKS } from '../../shared/sampleData'
import { TaskBoard } from './TaskBoard'

it('reports the task ID and new status when a circle is clicked', () => {
  const onSetDone = vi.fn()
  render(<TaskBoard tasks={SAMPLE_TASKS} onSetDone={onSetDone} />)

  fireEvent.click(screen.getByRole('button', { name: 'Mark "Exercise 2" as done' }))
  fireEvent.click(screen.getByRole('button', { name: 'Closed · 2' }))
  fireEvent.click(screen.getByRole('button', { name: 'Reopen "Essay outline"' }))

  expect(onSetDone.mock.calls).toEqual([
    ['t1', true],
    ['c1', false],
  ])
})
