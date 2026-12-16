import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ReactNode } from 'react'
import { expect, it, vi } from 'vitest'
import { DEFAULT_SETTINGS, type Settings } from './settings.ts'
import { SettingsPanel } from './SettingsPanel.tsx'

function renderPanel(
  overrides: Partial<{
    settings: Settings
    onChange: (change: Partial<Settings>) => void
    onReset: () => void
    onEditTimetable: () => void
    abbreviations: ReactNode
  }> = {},
) {
  const onChange = overrides.onChange ?? vi.fn()
  const onReset = overrides.onReset ?? vi.fn()
  const props = {
    settings: overrides.settings ?? DEFAULT_SETTINGS,
    onChange,
    onReset,
    ...(overrides.onEditTimetable !== undefined
      ? { onEditTimetable: overrides.onEditTimetable }
      : {}),
    ...(overrides.abbreviations !== undefined ? { abbreviations: overrides.abbreviations } : {}),
  }
  const user = userEvent.setup()
  render(<SettingsPanel {...props} />)
  return { user, onChange, onReset }
}

it('shows the formatted shortcut and Off when startWithComputer is false', () => {
  renderPanel()
  expect(screen.getByText('Ctrl + Shift + H')).toBeInTheDocument()
  expect(screen.getByRole('checkbox')).not.toBeChecked()
  expect(screen.getByText('Off', { selector: 'label' })).toBeInTheDocument()
})

it('records Ctrl+Shift+K after Change and calls onChange with the stored form', async () => {
  const { user, onChange } = renderPanel()

  await user.click(screen.getByRole('button', { name: 'Change' }))
  expect(screen.getByText('Press keys…')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Cancel' })).toBeInTheDocument()

  await user.keyboard('{Control>}{Shift>}k{/Shift}{/Control}')

  expect(onChange).toHaveBeenCalledWith({ shortcut: 'Control+Shift+K' })
  expect(screen.getByRole('button', { name: 'Change' })).toBeInTheDocument()
})

it('does not accept a key without Control, Alt or Super while recording', async () => {
  const { user, onChange } = renderPanel()

  await user.click(screen.getByRole('button', { name: 'Change' }))
  await user.keyboard('k')

  expect(onChange).not.toHaveBeenCalled()
  expect(screen.getByText('Press keys…')).toBeInTheDocument()
})

it('cancels recording on Escape without calling onChange', async () => {
  const { user, onChange } = renderPanel()

  await user.click(screen.getByRole('button', { name: 'Change' }))
  await user.keyboard('{Escape}')

  expect(onChange).not.toHaveBeenCalled()
  expect(screen.getByRole('button', { name: 'Change' })).toBeInTheDocument()
})

it('toggles start with computer through the checkbox', async () => {
  const { user, onChange } = renderPanel()

  await user.click(screen.getByRole('checkbox'))

  expect(onChange).toHaveBeenCalledWith({ startWithComputer: true })
})

it('asks before reset; Reset calls onReset and Cancel does not', async () => {
  const { user, onReset } = renderPanel()

  await user.click(screen.getByRole('button', { name: 'Reset settings' }))
  expect(
    screen.getByText('Reset the shortcut, "Start with computer" and reminders to their defaults?'),
  ).toBeInTheDocument()

  await user.click(screen.getByRole('button', { name: 'Cancel' }))
  expect(onReset).not.toHaveBeenCalled()
  expect(screen.getByRole('button', { name: 'Reset settings' })).toBeInTheDocument()

  await user.click(screen.getByRole('button', { name: 'Reset settings' }))
  await user.click(screen.getByRole('button', { name: 'Reset' }))
  expect(onReset).toHaveBeenCalledTimes(1)
  expect(screen.getByRole('button', { name: 'Reset settings' })).toBeInTheDocument()
})

it('always shows School and conditionally shows optional features', () => {
  const { unmount } = render(
    <SettingsPanel
      settings={DEFAULT_SETTINGS}
      onChange={vi.fn()}
      onReset={vi.fn()}
    />
  )

  // Reminders must be available without a timetable editor.
  expect(screen.getByRole('region', {
    name: 'School',
  })).toBeInTheDocument()

  expect(screen.getByRole('combobox', {
    name: 'Reminder time',
  })).toBeInTheDocument()

  expect(screen.queryByRole('button', {
    name: 'Edit timetable',
  })).toBeNull()

  expect(screen.queryByRole('region', {
    name: 'Abbreviations',
  })).toBeNull()

  unmount()

  // Optional features appear when their props are provided.
  render(
    <SettingsPanel
      settings={DEFAULT_SETTINGS}
      onChange={vi.fn()}
      onReset={vi.fn()}
      onEditTimetable={vi.fn()}
      abbreviations={<span>Abbreviation editor</span>}
    />
  )

  expect(screen.getByRole('region', {
    name: 'School',
  })).toBeInTheDocument()

  expect(screen.getByRole('button', {
    name: 'Edit timetable',
  })).toBeInTheDocument()

  expect(screen.getByRole('region', {
    name: 'Abbreviations',
  })).toBeInTheDocument()

  expect(screen.getByText('Abbreviation editor')).toBeInTheDocument()
})

it('changes reminder preferences through the dropdown', async () => {
  const { user, onChange } = renderPanel()

  const select = screen.getByRole('combobox', {
    name: 'Reminder time',
  })

  // Evening reminders are enabled by default.
  expect(select).toHaveValue('dayBefore')

  await user.selectOptions(select, 'morning')

  expect(onChange).toHaveBeenCalledWith({
    reminders: 'morning',
  })

  await user.selectOptions(select, 'off')

  expect(onChange).toHaveBeenCalledWith({
    reminders: 'off',
  })
})

it('shows a warning when the shortcut is refused', () => {
  // Simulate the operating system rejecting the shortcut.
  render(
    <SettingsPanel
      settings={DEFAULT_SETTINGS}
      onChange={vi.fn()}
      onReset={vi.fn()}
      shortcutRefused={true}
    />
  )

  expect(screen.getByRole('alert')).toHaveTextContent(
    'This key combination is used by another program. Pick another one.'
  )
})
