import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it, vi } from 'vitest'
import { SAMPLE_LESSONS, SAMPLE_TASKS, SAMPLE_TODAY } from '../../shared/sampleData.ts'
import { Calendar, type CalendarProps } from './index.ts'

function renderCalendar(props: Partial<CalendarProps> = {}) {
  return render(
    <Calendar tasks={SAMPLE_TASKS} lessons={SAMPLE_LESSONS} today={SAMPLE_TODAY} now="11:10" {...props} />,
  )
}

function click(name: string) {
  fireEvent.click(screen.getByRole('button', { name }))
}

it('opens a weekday with its lessons and open tasks', () => {
  renderCalendar()
  click('Open Thu 24.09.')

  const schedule = within(screen.getByRole('region', { name: 'Day schedule' }))
  expect(schedule.getByText('08:00')).toBeInTheDocument()
  expect(schedule.getByText('17:00')).toBeInTheDocument()
  expect(schedule.getAllByText(/ · /).length).toBeGreaterThan(0)

  const tasks = within(screen.getByRole('region', { name: 'Tasks for this day' }))
  expect(tasks.getByText('Exercise 2')).toBeInTheDocument()
  expect(tasks.getByText('Worksheet fractions')).toBeInTheDocument()

  click('Previous day')
  expect(tasks.getByText('Nothing due today.')).toBeInTheDocument()
})

it('opens the weekend from Friday and returns to the previously shown weeks', () => {
  renderCalendar()
  click('Next week')
  click('Open Fri 02.10.')
  click('Next day')

  expect(screen.getByRole('heading', { name: 'Weekend · 3–4 October 2026' })).toBeInTheDocument()
  click('Back to weeks')
  expect(screen.getByRole('button', { name: 'Jump to a date' })).toHaveTextContent('28 Sep – 11 Oct 2026')
})

it('opens the previous weekend from Monday', () => {
  renderCalendar({ initialDay: '2026-09-28' })
  expect(screen.getByRole('heading', { name: 'Monday, 28 September 2026' })).toBeInTheDocument()
  click('Previous day')
  expect(screen.getByRole('heading', { name: 'Weekend · 26–27 September 2026' })).toBeInTheDocument()
})

it('shows only the five earliest open tasks after the selected day', () => {
  const laterTasks = [30, 29, 28, 27, 26, 25].map(date => ({
    ...SAMPLE_TASKS[0],
    id: String(date),
    title: `Task ${date}`,
    due: `2026-09-${date}`,
  }))
  renderCalendar({ initialDay: '2026-09-24', tasks: laterTasks })

  const list = within(screen.getByRole('region', { name: 'Tasks for this day' }))
  expect(list.getAllByRole('listitem').map(item => within(item).getByText(/Task /).textContent))
    .toEqual(['Task 25', 'Task 26', 'Task 27', 'Task 28', 'Task 29'])
})

it('opens both weekend days from Sunday and shows Monday tasks when Sunday is free', () => {
  renderCalendar({ initialDay: '2026-09-27' })
  const saturday = within(screen.getByRole('region', { name: 'Saturday 26.09.' }))
  const sunday = within(screen.getByRole('region', { name: 'Sunday 27.09.' }))
  expect(saturday.getByText('Nothing due')).toBeInTheDocument()
  expect(sunday.getByText('Due Monday')).toBeInTheDocument()
  expect(sunday.getByText('Read chapter 3 · Deutsch')).toBeInTheDocument()
})

it('offers Edit timetable when a callback is provided', () => {
  const onEditTimetable = vi.fn()
  renderCalendar({ onEditTimetable })
  click('Edit timetable')
  click('Open Thu 24.09.')
  click('Edit timetable')
  expect(onEditTimetable).toHaveBeenCalledTimes(2)
})

it('hides Edit timetable if there is no callback', () => {
  renderCalendar()
  expect(screen.queryByRole('button', { name: 'Edit timetable' })).toBeNull()
})

it('returns to the same weeks after today moves to a new week', () => {
  const props = { tasks: SAMPLE_TASKS, lessons: SAMPLE_LESSONS, now: '11:10' }
  const { rerender } = render(<Calendar {...props} today="2026-09-27" />)
  click('Open Fri 25.09.')

  // Simulate the calendar clock crossing from Sunday into Monday.
  rerender(<Calendar {...props} today="2026-09-28" />)
  click('Back to weeks')

  expect(screen.getByRole('button', { name: 'Jump to a date' })).toHaveTextContent('21 Sep – 4 Oct 2026')
})

it('moves focus into details and back to the original cell after browsing', async () => {
  const user = userEvent.setup()
  renderCalendar()
  screen.getByRole('button', { name: 'Open Fri 25.09.' }).focus()
  await user.keyboard('{Enter}')

  expect(screen.getByRole('button', { name: 'Back to weeks' })).toHaveFocus()
  await user.click(screen.getByRole('button', { name: 'Next day' }))
  await user.click(screen.getByRole('button', { name: 'Back to weeks' }))

  expect(screen.getByRole('button', { name: 'Open Fri 25.09.' })).toHaveFocus()
})
