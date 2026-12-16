import { fireEvent, render, screen, within } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { SAMPLE_TIMETABLE } from './sampleTimetable.ts'
import {
  lessonsFrom,
  removeSubject,
  renameSubject,
} from './timetableData.ts'
import { TimetableEditor } from './TimetableEditor.tsx'

/**
 * Open the editor with sample data and start editing Mathe.
 * Mock the callbacks to check when changes are saved or cancelled.
 */
function openEditor() {
  const onSave = vi.fn()
  const onCancel = vi.fn()

  render(
    <TimetableEditor
      timetable={SAMPLE_TIMETABLE}
      onSave={onSave}
      onCancel={onCancel}
    />
  )

  fireEvent.click(screen.getByRole('button', { name: 'Edit Mathe' }))

  return { onSave, onCancel }
}

// Click a button using its accessible name.
function click(name: string) {
  fireEvent.click(screen.getByRole('button', { name }))
}

// Test the timetable data independently of the user interface.
it('renames all lessons and updates their room', () => {
  const before = structuredClone(SAMPLE_TIMETABLE)

  const updated = renameSubject(SAMPLE_TIMETABLE, 'Mathe', {
    name: 'Maths',
    room: 'R400',
  })

  const maths = lessonsFrom(updated).filter(
    lesson => lesson.subject === 'Maths'
  )

  // All six lessons must receive the new name and room.
  expect(maths).toHaveLength(6)
  expect(maths.every(lesson => lesson.room === 'R400')).toBe(true)
  expect(updated.slots.flat()).not.toContain('Mathe')

  // The original timetable must remain available for cancellation.
  expect(SAMPLE_TIMETABLE).toEqual(before)
})

it('removes a subject without shifting other lessons', () => {
  const before = structuredClone(SAMPLE_TIMETABLE)
  const updated = removeSubject(SAMPLE_TIMETABLE, 'Mathe')

  expect(updated.subjects.map(subject => subject.name))
    .not.toContain('Mathe')

  expect(updated.times).toEqual(before.times)

  // Only slots containing the removed subject should become empty.
  before.slots.forEach((day, index) => {
    expect(updated.slots[index]).toEqual(
      day.map(name => name === 'Mathe' ? null : name)
    )
  })

  expect(SAMPLE_TIMETABLE).toEqual(before)
})

it('validates names and keeps the renamed subject selected', () => {
  const { onSave } = openEditor()
  const name = screen.getByLabelText('Name')

  expect(name).toHaveValue('Mathe')

  // Reject names containing only spaces.
  fireEvent.change(name, { target: { value: '  ' } })
  click('Save')
  expect(screen.getByText('Enter a name.')).toBeVisible()

  // Duplicate detection must ignore capitalisation and spaces.
  fireEvent.change(name, { target: { value: ' englisch ' } })
  click('Save')
  expect(screen.getByText('englisch exists already.')).toBeVisible()

  // Rename the subject and change its room.
  fireEvent.change(name, { target: { value: ' Maths ' } })
  fireEvent.change(screen.getByLabelText('Room (optional)'), {
    target: { value: 'R400' },
  })

  click('Save')

  expect(screen.getByRole('button', {
    name: /^Maths/,
    pressed: true,
  })).toBeVisible()

  expect(screen.getByRole('button', {
    name: 'Mon lesson 1: Maths',
  })).toHaveTextContent('R400')

  // Saving a subject only updates the draft.
  expect(onSave).not.toHaveBeenCalled()

  click('Save timetable')

  expect(onSave.mock.calls[0][0].subjects[0]).toEqual({
    name: 'Maths',
    room: 'R400',
  })
})

it('allows changing only the room', () => {
  openEditor()

  fireEvent.change(screen.getByLabelText('Room (optional)'), {
    target: { value: 'A1' },
  })

  click('Save')

  expect(screen.getByRole('button', {
    name: 'Tue lesson 3: Mathe',
  })).toHaveTextContent('A1')
})

it('asks before removal and allows cancelling the entire draft', () => {
  const before = structuredClone(SAMPLE_TIMETABLE)
  const { onCancel, onSave } = openEditor()

  click('Remove')

  expect(
    screen.getByText('Remove Mathe? It is in 6 lessons.')
  ).toBeVisible()

  // Cancelling the confirmation must keep the subject.
  const confirmation = screen.getByRole('group', {
    name: 'Confirm removal',
  })

  fireEvent.click(
    within(confirmation).getByRole('button', { name: 'Cancel' })
  )

  expect(screen.getByRole('button', {
    name: 'Mon lesson 1: Mathe',
  })).toBeVisible()

  // Request removal again and confirm it.
  click('Remove')
  click('Remove')

  expect(screen.getByRole('button', {
    name: 'Mon lesson 1: empty',
  })).toBeVisible()

  // The first remaining subject should be selected.
  expect(screen.getByRole('button', {
    name: /^Englisch/,
    pressed: true,
  })).toBeVisible()

  click('Cancel')

  expect(onCancel).toHaveBeenCalledOnce()
  expect(onSave).not.toHaveBeenCalled()
  expect(SAMPLE_TIMETABLE).toEqual(before)
})

it('handles Escape in the confirmation and subject form', () => {
  openEditor()
  click('Remove')

  // Prevent Escape from hiding the application overlay.
  expect(
    fireEvent.keyDown(
      screen.getByRole('group', { name: 'Confirm removal' }),
      { key: 'Escape' }
    )
  ).toBe(false)

  expect(
    fireEvent.keyDown(
      screen.getByLabelText('Name'),
      { key: 'Escape' }
    )
  ).toBe(false)

  expect(screen.getByRole('button', {
    name: 'Edit Mathe',
  })).toBeInTheDocument()
})
