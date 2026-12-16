import { fireEvent, render, screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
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

  fireEvent.click(taskList().getByText('Exercise 1', { exact: true }))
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

/* Sprint 2: edit, delete, overdue, search, repeat and show in calendar. */

const SUBJECTS = ['Mathe', 'Englisch', 'Deutsch']

/** The board with all sprint 2 callbacks, so every button is there. */
function renderFullBoard(tasks: Task[] = SAMPLE_TASKS, subjects: string[] = SUBJECTS) {
  const props = {
    onSetDone: vi.fn(),
    onUpdate: vi.fn(),
    onDelete: vi.fn(),
    onShowInCalendar: vi.fn(),
  }
  const view = render(
    <TaskBoard tasks={tasks} today={SAMPLE_TODAY} subjects={subjects} {...props} />
  )
  return { ...props, ...view }
}

describe('Edit', () => {
  it('saves the changed title and due day once and shows the details again', () => {
    const { onUpdate } = renderFullBoard()

    fireEvent.click(taskDetails().getByRole('button', { name: 'Edit' }))
    const form = within(taskDetails().getByRole('form', { name: 'Edit task' }))

    // The form starts with the task's values.
    expect(form.getByLabelText('Title')).toHaveValue('Exercise 2')
    expect(form.getByLabelText('Subject')).toHaveValue('Englisch')
    expect(form.getByLabelText('Due')).toHaveValue('2026-09-24')
    expect(form.getByLabelText('Repeat')).toHaveValue('')
    // While the form is open, the other buttons are hidden.
    expect(taskDetails().queryByRole('button', { name: 'Mark as done' })).toBeNull()
    expect(taskDetails().queryByRole('button', { name: 'Delete' })).toBeNull()

    fireEvent.change(form.getByLabelText('Title'), { target: { value: '  Exercise 3  ' } })
    fireEvent.change(form.getByLabelText('Due'), { target: { value: '2026-09-25' } })
    fireEvent.change(form.getByLabelText('Time'), { target: { value: '10:15' } })
    fireEvent.change(form.getByLabelText('Notes'), { target: { value: 'Page 12' } })
    fireEvent.click(form.getByRole('button', { name: 'Save' }))

    expect(onUpdate).toHaveBeenCalledTimes(1)
    expect(onUpdate).toHaveBeenCalledWith('t1', {
      title: 'Exercise 3',
      subject: 'Englisch',
      due: '2026-09-25',
      time: '10:15',
      notes: 'Page 12',
      repeat: null,
    })
    expect(taskDetails().queryByRole('form')).toBeNull()
    expect(taskDetails().getByRole('button', { name: 'Edit' })).toBeVisible()
  })

  it.each(['Cancel', 'Escape'])('changes nothing on %s', (action) => {
    const { onUpdate } = renderFullBoard()

    fireEvent.click(taskDetails().getByRole('button', { name: 'Edit' }))
    const form = within(taskDetails().getByRole('form', { name: 'Edit task' }))
    const title = form.getByLabelText('Title')
    fireEvent.change(title, { target: { value: 'Something else' } })

    if (action === 'Cancel') {
      fireEvent.click(form.getByRole('button', { name: 'Cancel' }))
    } else {
      // preventDefault() lets the app frame know the Esc was used.
      expect(fireEvent.keyDown(title, { key: 'Escape' })).toBe(false)
    }

    expect(onUpdate).not.toHaveBeenCalled()
    expect(taskDetails().getByRole('heading', { name: 'Exercise 2' })).toBeVisible()
  })

  it('closes without saving when another task is picked or the tab changes', () => {
    const { onUpdate } = renderFullBoard()

    fireEvent.click(taskDetails().getByRole('button', { name: 'Edit' }))
    fireEvent.click(taskList().getByRole('button', { name: /^Worksheet fractions/ }))
    expect(taskDetails().queryByRole('form')).toBeNull()

    fireEvent.click(taskDetails().getByRole('button', { name: 'Edit' }))
    fireEvent.click(taskList().getByRole('button', { name: 'Closed · 2' }))
    expect(taskDetails().queryByRole('form')).toBeNull()
    expect(onUpdate).not.toHaveBeenCalled()
  })

  it('disables Save while the title is empty or there is no due day', () => {
    renderFullBoard()
    fireEvent.click(taskDetails().getByRole('button', { name: 'Edit' }))
    const form = within(taskDetails().getByRole('form', { name: 'Edit task' }))
    const save = form.getByRole('button', { name: 'Save' })

    fireEvent.change(form.getByLabelText('Title'), { target: { value: '   ' } })
    expect(save).toBeDisabled()

    fireEvent.change(form.getByLabelText('Title'), { target: { value: 'Exercise 2' } })
    expect(save).toBeEnabled()

    fireEvent.change(form.getByLabelText('Due'), { target: { value: '' } })
    expect(save).toBeDisabled()
  })

  it('keeps a subject that is not in the list selected, and offers No subject first', () => {
    const { onUpdate } = renderFullBoard(SAMPLE_TASKS, ['Mathe'])
    fireEvent.click(taskDetails().getByRole('button', { name: 'Edit' }))
    const form = within(taskDetails().getByRole('form', { name: 'Edit task' }))
    const subject = form.getByLabelText('Subject')

    expect(subject).toHaveValue('Englisch')
    expect(within(subject).getAllByRole('option').map(option => option.textContent)).toEqual([
      'No subject',
      'Mathe',
      'Englisch',
    ])

    fireEvent.click(form.getByRole('button', { name: 'Save' }))
    expect(onUpdate).toHaveBeenCalledWith('t1', expect.objectContaining({ subject: 'Englisch' }))
  })

  it('passes null for an empty time and no subject', () => {
    const task = { ...SAMPLE_TASKS[0], time: '08:20' }
    const { onUpdate } = renderFullBoard([task])
    fireEvent.click(taskDetails().getByRole('button', { name: 'Edit' }))
    const form = within(taskDetails().getByRole('form', { name: 'Edit task' }))

    fireEvent.change(form.getByLabelText('Time'), { target: { value: '' } })
    fireEvent.change(form.getByLabelText('Subject'), { target: { value: '' } })
    fireEvent.click(form.getByRole('button', { name: 'Save' }))

    expect(onUpdate).toHaveBeenCalledWith('t1', expect.objectContaining({ time: null, subject: null }))
  })

  it('fills the repeat fields from the task and passes the changed rule', () => {
    const task: Task = { ...SAMPLE_TASKS[0], repeat: { every: 'week', until: '2026-12-18' } }
    const { onUpdate } = renderFullBoard([task])
    fireEvent.click(taskDetails().getByRole('button', { name: 'Edit' }))
    const form = within(taskDetails().getByRole('form', { name: 'Edit task' }))

    expect(form.getByLabelText('Repeat')).toHaveValue('week')
    expect(form.getByLabelText('Repeat until')).toHaveValue('2026-12-18')

    fireEvent.change(form.getByLabelText('Repeat'), { target: { value: 'weekdays' } })
    fireEvent.change(form.getByLabelText('Repeat until'), { target: { value: '' } })
    fireEvent.click(form.getByRole('button', { name: 'Save' }))

    expect(onUpdate).toHaveBeenCalledWith('t1', expect.objectContaining({
      repeat: { every: 'weekdays', until: null },
    }))
  })

  it('passes repeat null after choosing Does not repeat', () => {
    const task: Task = { ...SAMPLE_TASKS[0], repeat: { every: 'day', until: null } }
    const { onUpdate } = renderFullBoard([task])
    fireEvent.click(taskDetails().getByRole('button', { name: 'Edit' }))
    const form = within(taskDetails().getByRole('form', { name: 'Edit task' }))

    fireEvent.change(form.getByLabelText('Repeat'), { target: { value: '' } })
    expect(form.queryByLabelText('Repeat until')).toBeNull()
    fireEvent.click(form.getByRole('button', { name: 'Save' }))

    expect(onUpdate).toHaveBeenCalledWith('t1', expect.objectContaining({ repeat: null }))
  })
})

describe('Delete', () => {
  it('asks first, and Cancel only shows the buttons again', () => {
    const { onDelete } = renderFullBoard()

    fireEvent.click(taskDetails().getByRole('button', { name: 'Delete' }))
    expect(taskDetails().getByText('Delete "Exercise 2"? This cannot be undone.')).toBeVisible()
    expect(onDelete).not.toHaveBeenCalled()
    expect(taskDetails().queryByRole('button', { name: 'Mark as done' })).toBeNull()

    fireEvent.click(taskDetails().getByRole('button', { name: 'Cancel' }))
    expect(onDelete).not.toHaveBeenCalled()
    expect(taskDetails().getByRole('button', { name: 'Mark as done' })).toBeVisible()
  })

  it('closes the question on Esc without deleting', () => {
    const { onDelete } = renderFullBoard()

    fireEvent.click(taskDetails().getByRole('button', { name: 'Delete' }))
    const cancel = taskDetails().getByRole('button', { name: 'Cancel' })
    expect(fireEvent.keyDown(cancel, { key: 'Escape' })).toBe(false)

    expect(onDelete).not.toHaveBeenCalled()
    expect(taskDetails().queryByText(/This cannot be undone/)).toBeNull()
  })

  it('deletes after confirming and shows the task that took its place', () => {
    const { onDelete, rerender } = renderFullBoard()

    fireEvent.click(taskDetails().getByRole('button', { name: 'Delete' }))
    fireEvent.click(taskDetails().getByRole('button', { name: 'Delete' }))
    expect(onDelete).toHaveBeenCalledWith('t1')

    // The parent removes the task after the callback.
    rerender(
      <TaskBoard
        tasks={SAMPLE_TASKS.filter(task => task.id !== 't1')}
        today={SAMPLE_TODAY}
        onSetDone={vi.fn()}
        onDelete={onDelete}
      />
    )
    expect(taskDetails().getByRole('heading', { name: 'Worksheet fractions' })).toBeVisible()
  })

  it('shows No task selected after deleting the last task', () => {
    const task = SAMPLE_TASKS[0]
    const { onDelete, rerender } = renderFullBoard([task])

    fireEvent.click(taskDetails().getByRole('button', { name: 'Delete' }))
    fireEvent.click(taskDetails().getByRole('button', { name: 'Delete' }))
    rerender(<TaskBoard tasks={[]} today={SAMPLE_TODAY} onSetDone={vi.fn()} onDelete={onDelete} />)

    expect(taskDetails().getByText('No task selected.')).toBeVisible()
  })

  it('can delete a closed task too', () => {
    const { onDelete } = renderFullBoard()
    fireEvent.click(taskList().getByRole('button', { name: 'Closed · 2' }))

    fireEvent.click(taskDetails().getByRole('button', { name: 'Delete' }))
    fireEvent.click(taskDetails().getByRole('button', { name: 'Delete' }))
    expect(onDelete).toHaveBeenCalledWith('c1')
  })
})

describe('optional buttons', () => {
  it('has no Edit, Show in calendar or Delete without their callbacks', () => {
    render(<TaskBoard tasks={SAMPLE_TASKS} today={SAMPLE_TODAY} onSetDone={vi.fn()} />)

    expect(taskDetails().getByRole('button', { name: 'Mark as done' })).toBeVisible()
    expect(taskDetails().queryByRole('button', { name: 'Edit' })).toBeNull()
    expect(taskDetails().queryByRole('button', { name: 'Show in calendar' })).toBeNull()
    expect(taskDetails().queryByRole('button', { name: 'Delete' })).toBeNull()
  })

  it('shows all three buttons after Mark as done, for open and closed tasks', () => {
    renderFullBoard()
    const names = () =>
      taskDetails().getAllByRole('button').map(button => button.textContent)

    expect(names()).toEqual(['Mark as done', 'Edit', 'Show in calendar', 'Delete'])
    fireEvent.click(taskList().getByRole('button', { name: 'Closed · 2' }))
    expect(names()).toEqual(['Reopen', 'Edit', 'Show in calendar', 'Delete'])
  })

  it('reports the due day on Show in calendar', () => {
    const { onShowInCalendar } = renderFullBoard()

    fireEvent.click(taskDetails().getByRole('button', { name: 'Show in calendar' }))
    expect(onShowInCalendar).toHaveBeenCalledWith('2026-09-24')

    fireEvent.click(taskList().getByRole('button', { name: 'Closed · 2' }))
    fireEvent.click(taskDetails().getByRole('button', { name: 'Show in calendar' }))
    expect(onShowInCalendar).toHaveBeenLastCalledWith('2026-09-22')
  })
})

describe('overdue', () => {
  const base = SAMPLE_TASKS[0]
  const tasks: Task[] = [
    { ...base, id: 'today', title: 'Due today', due: SAMPLE_TODAY },
    { ...base, id: 'late', title: 'Overdue task', due: '2026-09-21' },
    { ...base, id: 'done', title: 'Done late', due: '2026-09-20', done: true, doneAt: '2026-09-22T08:00:00.000Z' },
  ]

  it('marks an overdue open task, lists it first and says so in the details', () => {
    render(<TaskBoard tasks={tasks} today={SAMPLE_TODAY} onSetDone={vi.fn()} />)

    expectRowOrder(['Overdue task', 'Due today'])
    const rows = taskList().getAllByRole('listitem')
    expect(within(rows[0]).getByText('Overdue')).toBeInTheDocument()
    expect(within(rows[0]).getByText('Mon 21.09.')).toBeInTheDocument()
    expect(within(rows[1]).queryByText('Overdue')).toBeNull()

    expect(taskDetails().getByText('Monday 21.09.2026 (overdue)')).toBeVisible()

    fireEvent.click(taskList().getByRole('button', { name: /^Due today/ }))
    expect(taskDetails().getByText('Wednesday 23.09.2026 (today)')).toBeVisible()
  })

  it('never marks a closed task', () => {
    render(<TaskBoard tasks={tasks} today={SAMPLE_TODAY} onSetDone={vi.fn()} />)
    fireEvent.click(taskList().getByRole('button', { name: 'Closed · 1' }))

    expect(taskList().queryByText('Overdue')).toBeNull()
  })
})

describe('repeat in the details', () => {
  it('shows the rule after Due, with its end', () => {
    const task: Task = { ...SAMPLE_TASKS[0], repeat: { every: 'week', until: '2026-12-18' } }
    render(<TaskBoard tasks={[task]} today={SAMPLE_TODAY} onSetDone={vi.fn()} />)

    const terms = taskDetails().getAllByRole('term').map(term => term.textContent)
    expect(terms.slice(0, 3)).toEqual(['Subject', 'Due', 'Repeats'])
    expect(taskDetails().getByText('Every week on Thursday until Fri 18.12.2026')).toBeVisible()
  })

  it('has no Repeats row for a task that does not repeat', () => {
    render(<TaskBoard tasks={SAMPLE_TASKS} today={SAMPLE_TODAY} onSetDone={vi.fn()} />)
    expect(taskDetails().queryByText('Repeats')).toBeNull()
  })
})

describe('search', () => {
  function openSearch() {
    fireEvent.click(taskList().getByRole('button', { name: 'Search tasks' }))
    return taskList().getByRole('textbox', { name: 'Search open and closed tasks' })
  }

  it('opens a focused field and marks the button as pressed', () => {
    renderFullBoard()
    expect(taskList().getByRole('button', { name: 'Search tasks' })).toHaveAttribute('aria-pressed', 'false')

    const field = openSearch()
    expect(field).toHaveFocus()
    expect(field).toHaveAttribute('placeholder', 'Search open + closed tasks')
    expect(taskList().getByRole('button', { name: 'Search tasks' })).toHaveAttribute('aria-pressed', 'true')
    // An empty field keeps the normal list with its tabs.
    expect(taskList().getByRole('heading', { name: 'Open tasks' })).toBeVisible()
    expect(taskList().getByRole('group', { name: 'Show' })).toBeVisible()
  })

  it('shows open results before closed ones and hides the tabs', () => {
    renderFullBoard()
    fireEvent.change(openSearch(), { target: { value: 'eng' } })

    expect(taskList().getByRole('heading', { name: 'Results · 2' })).toBeVisible()
    expect(taskList().getByText('Open + closed')).toBeVisible()
    expect(taskList().queryByRole('group', { name: 'Show' })).toBeNull()
    expectRowOrder(['Exercise 2', 'Exercise 1'])
    // The first result is shown in the details.
    expect(taskDetails().getByRole('heading', { name: 'Exercise 2' })).toBeVisible()
  })

  it('shows the first result in the details while typing', () => {
    renderFullBoard()
    fireEvent.change(openSearch(), { target: { value: 'ESSAY' } })

    expectRowOrder(['Essay outline'])
    expect(taskDetails().getByRole('heading', { name: 'Essay outline' })).toBeVisible()
  })

  it('says so when nothing matches', () => {
    renderFullBoard()
    fireEvent.change(openSearch(), { target: { value: 'physics' } })

    expect(taskList().getByRole('heading', { name: 'Results · 0' })).toBeVisible()
    expect(taskList().getByText('No tasks match.')).toBeVisible()
    expect(taskList().queryByRole('listitem')).toBeNull()
    expect(taskDetails().getByText('No task selected.')).toBeVisible()
  })

  it.each(['Close', 'Escape', 'search button'])(
    'empties and closes the field on %s and goes back to the chosen tab',
    (action) => {
      renderFullBoard()
      fireEvent.click(taskList().getByRole('button', { name: 'Closed · 2' }))
      const field = openSearch()
      fireEvent.change(field, { target: { value: 'eng' } })

      if (action === 'Close') {
        fireEvent.click(taskList().getByRole('button', { name: 'Close search' }))
      } else if (action === 'Escape') {
        expect(fireEvent.keyDown(field, { key: 'Escape' })).toBe(false)
      } else {
        fireEvent.click(taskList().getByRole('button', { name: 'Search tasks' }))
      }

      expect(taskList().queryByRole('textbox')).toBeNull()
      expect(taskList().getByRole('heading', { name: 'Closed tasks' })).toBeVisible()
      expect(taskList().getByRole('button', { name: 'Closed · 2', pressed: true })).toBeVisible()

      // Opening it again starts empty.
      expect(openSearch()).toHaveValue('')
    }
  )
})
