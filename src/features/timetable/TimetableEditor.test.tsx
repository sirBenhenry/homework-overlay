import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { SAMPLE_TIMETABLE } from './sampleTimetable.ts'
import { EMPTY_TIMETABLE, type TimetableData } from './timetableData.ts'
import { TimetableEditor } from './index.ts'

function renderEditor(timetable: TimetableData = SAMPLE_TIMETABLE) {
  const onSave = vi.fn()
  const onCancel = vi.fn()
  render(<TimetableEditor timetable={timetable} onSave={onSave} onCancel={onCancel} />)
  return { onSave, onCancel, user: userEvent.setup() }
}

const slot = (name: RegExp | string) => screen.getByRole('button', { name })
const subject = (name: string) => within(screen.getByRole('complementary', { name: 'Subjects' })).getByRole('button', { name: new RegExp(`^${name}`) })

describe('TimetableEditor', () => {
  it('shows the timetable it is given, with the first subject picked', () => {
    renderEditor()
    expect(slot('Mon lesson 1: Mathe')).toBeInTheDocument()
    expect(slot('Mon lesson 4: empty')).toBeInTheDocument()
    expect(subject('Mathe')).toHaveAttribute('aria-pressed', 'true')
    expect(subject('Englisch')).toHaveAttribute('aria-pressed', 'false')
  })

  it('places the picked subject, clears it on a second click, and replaces another subject', async () => {
    const { user } = renderEditor()
    await user.click(slot('Mon lesson 4: empty'))
    expect(slot('Mon lesson 4: Mathe')).toBeInTheDocument()
    await user.click(slot('Mon lesson 4: Mathe'))
    expect(slot('Mon lesson 4: empty')).toBeInTheDocument()

    await user.click(subject('Sport'))
    expect(subject('Sport')).toHaveAttribute('aria-pressed', 'true')
    await user.click(slot('Mon lesson 2: Deutsch'))
    expect(slot('Mon lesson 2: Sport')).toBeInTheDocument()
  })

  it('does nothing on a slot click when there are no subjects', async () => {
    const { user } = renderEditor(EMPTY_TIMETABLE)
    expect(screen.getByText('No subjects yet.')).toBeInTheDocument()
    await user.click(slot('Mon lesson 1: empty'))
    expect(slot('Mon lesson 1: empty')).toBeInTheDocument()
  })

  it('adds a subject, picks it, and refuses an empty or existing name', async () => {
    const { user } = renderEditor()
    await user.click(screen.getByRole('button', { name: '+ Add subject' }))
    await user.click(screen.getByRole('button', { name: 'Add' }))
    expect(screen.getByText('Enter a name.')).toBeInTheDocument()

    await user.type(screen.getByLabelText('Name'), '  mathe  {Enter}')
    expect(screen.getByText('mathe exists already.')).toBeInTheDocument()

    await user.clear(screen.getByLabelText('Name'))
    await user.type(screen.getByLabelText('Name'), ' Latein ')
    await user.type(screen.getByLabelText('Room (optional)'), 'R007{Enter}')
    expect(subject('Latein')).toHaveAttribute('aria-pressed', 'true')
    expect(within(subject('Latein')).getByText('R007')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '+ Add subject' })).toBeInTheDocument()

    await user.click(slot('Mon lesson 5: empty'))
    expect(slot('Mon lesson 5: Latein')).toBeInTheDocument()
  })

  it('closes the add form with Esc or Cancel without adding', async () => {
    const { user } = renderEditor(EMPTY_TIMETABLE)
    await user.click(screen.getByRole('button', { name: '+ Add subject' }))
    await user.type(screen.getByLabelText('Name'), 'Latein{Escape}')
    expect(screen.queryByLabelText('Name')).not.toBeInTheDocument()
    expect(screen.getByText('No subjects yet.')).toBeInTheDocument()
  })

  it('removes a lesson with its row on all days, and renumbers the rest', async () => {
    const { user, onSave } = renderEditor()
    await user.click(screen.getByRole('button', { name: 'Edit lesson times' }))
    await user.click(screen.getByRole('button', { name: 'Remove lesson 1' }))
    await user.click(screen.getByRole('button', { name: 'Done' }))

    // The old lesson 2 (Mon Deutsch, Tue Französisch) is now lesson 1.
    expect(slot('Mon lesson 1: Deutsch')).toBeInTheDocument()
    expect(slot('Tue lesson 1: Französisch')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /lesson 9:/ })).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Save timetable' }))
    const saved: TimetableData = onSave.mock.calls[0][0]
    expect(saved.times).toHaveLength(8)
    expect(saved.slots.every((day) => day.length === 8)).toBe(true)
  })

  it('adds a lesson 5 minutes after the last one', async () => {
    const { user } = renderEditor()
    await user.click(screen.getByRole('button', { name: 'Edit lesson times' }))
    await user.click(screen.getByRole('button', { name: '+ Add lesson' }))
    expect(screen.getByLabelText('Start of lesson 10')).toHaveValue('16:45')
    expect(screen.getByLabelText('End of lesson 10')).toHaveValue('17:30')
    expect(slot('Fri lesson 10: empty')).toBeInTheDocument()
  })

  it('disables Save timetable while a lesson ends before it starts', async () => {
    const { user } = renderEditor()
    await user.click(screen.getByRole('button', { name: 'Edit lesson times' }))
    const end = screen.getByLabelText('End of lesson 1')
    fireEvent.change(end, { target: { value: '08:00' } })
    expect(end).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByRole('button', { name: 'Save timetable' })).toBeDisabled()

    fireEvent.change(end, { target: { value: '09:05' } })
    expect(end).toHaveAttribute('aria-invalid', 'false')
    expect(screen.getByRole('button', { name: 'Save timetable' })).toBeEnabled()
  })

  it('calls onSave once with the changes', async () => {
    const { user, onSave, onCancel } = renderEditor()
    await user.click(slot('Mon lesson 4: empty'))
    await user.click(screen.getByRole('button', { name: 'Save timetable' }))
    expect(onSave).toHaveBeenCalledOnce()
    expect(onSave.mock.calls[0][0].slots[0][3]).toBe('Mathe')
    expect(onCancel).not.toHaveBeenCalled()
  })

  it('calls onCancel and not onSave, and leaves the given timetable as it was', async () => {
    const before = structuredClone(SAMPLE_TIMETABLE)
    const { user, onSave, onCancel } = renderEditor()
    await user.click(slot('Mon lesson 4: empty'))
    await user.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(onCancel).toHaveBeenCalledOnce()
    expect(onSave).not.toHaveBeenCalled()
    expect(SAMPLE_TIMETABLE).toEqual(before)
  })
})
