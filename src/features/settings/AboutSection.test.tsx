import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { AboutSection } from './AboutSection.tsx'
import { desktop } from '../../shared/desktop.ts'
import { backupPage } from './backup.ts'

/**
 * Example backup used to simulate selecting a valid file.
 * Include an unrelated key to verify that it is ignored.
 */
const backup = JSON.stringify({
  app: 'homework-overlay',
  backupVersion: 1,
  exportedAt: '2026-12-09T13:00:00.000Z',
  data: {
    'homework-overlay.tasks': '[]',
    'homework-overlay.settings': '{"reminders":"morning"}',
    'other-application.data': 'unrelated',
  },
})

// Restore the original desktop functions after every test.
afterEach(() => {
  vi.restoreAllMocks()
})

/**
 * Open the About section and prepare user interactions.
 */
async function openAbout() {
  const user = userEvent.setup()

  render(<AboutSection />)

  await user.click(screen.getByRole('button', {
    name: 'Open',
  }))

  return user
}

describe('AboutSection', () => {
  it('shows the application name and version', async () => {
    await openAbout()

    expect(screen.getByText('Homework Overlay')).toBeVisible()

    expect(
      screen.getByText(`Version ${desktop.version}`)
    ).toBeVisible()

    expect(screen.getByText('Feedback')).toBeVisible()
    expect(screen.getByText('Your data')).toBeVisible()
  })

  it('closes the About section', async () => {
    const user = await openAbout()

    await user.click(screen.getByRole('button', {
      name: 'Close',
    }))

    expect(screen.queryByText('Homework Overlay')).toBeNull()
  })

  it('shows a success message after exporting data', async () => {
    // Simulate a successful save dialog.
    const save = vi.spyOn(desktop, 'saveTextFile')
      .mockResolvedValue(true)

    const user = await openAbout()

    await user.click(screen.getByRole('button', {
      name: 'Export data…',
    }))

    expect(save).toHaveBeenCalledOnce()
    expect(await screen.findByText('Backup saved.')).toBeVisible()
  })

  it('does not show success when export is cancelled', async () => {
    vi.spyOn(desktop, 'saveTextFile').mockResolvedValue(false)

    const user = await openAbout()

    await user.click(screen.getByRole('button', {
      name: 'Export data…',
    }))

    expect(screen.queryByText('Backup saved.')).toBeNull()
  })

  it('rejects an invalid backup file', async () => {
    vi.spyOn(desktop, 'openTextFile')
      .mockResolvedValue('invalid JSON')

    const user = await openAbout()

    await user.click(screen.getByRole('button', {
      name: 'Import data…',
    }))

    expect(
      await screen.findByText(
        'This file is not a Homework Overlay backup.'
      )
    ).toBeVisible()
  })

  it('does nothing when file selection is cancelled', async () => {
    vi.spyOn(desktop, 'openTextFile').mockResolvedValue(null)

    const user = await openAbout()

    await user.click(screen.getByRole('button', {
      name: 'Import data…',
    }))

    expect(screen.queryByRole('button', {
      name: 'Replace',
    })).toBeNull()

    expect(screen.queryByRole('status')).toBeNull()
  })

  it('asks for confirmation before replacing existing data', async () => {
    vi.spyOn(desktop, 'openTextFile').mockResolvedValue(backup)

    const write = vi.spyOn(desktop.storage, 'write')
      .mockImplementation(() => {})

    const user = await openAbout()

    await user.click(screen.getByRole('button', {
      name: 'Import data…',
    }))

    expect(
      await screen.findByText(/Replace your data with the backup/)
    ).toBeVisible()

    // Selecting a file must never immediately overwrite data.
    expect(write).not.toHaveBeenCalled()
  })

  it('keeps existing data when the import is cancelled', async () => {
    vi.spyOn(desktop, 'openTextFile').mockResolvedValue(backup)

    const write = vi.spyOn(desktop.storage, 'write')
      .mockImplementation(() => {})

    const user = await openAbout()

    await user.click(screen.getByRole('button', {
      name: 'Import data…',
    }))

    await user.click(screen.getByRole('button', {
      name: 'Cancel',
    }))

    expect(write).not.toHaveBeenCalled()

    expect(screen.queryByRole('button', {
      name: 'Replace',
    })).toBeNull()
  })

  it('restores application data and reloads after confirmation', async () => {
    vi.spyOn(desktop, 'openTextFile').mockResolvedValue(backup)

    // Prevent actual storage changes and page reloads during testing.
    const write = vi.spyOn(desktop.storage, 'write')
      .mockImplementation(() => {})

    const reload = vi.spyOn(backupPage, 'reload')
      .mockImplementation(() => {})

    const user = await openAbout()

    await user.click(screen.getByRole('button', {
      name: 'Import data…',
    }))

    await user.click(screen.getByRole('button', {
      name: 'Replace',
    }))

    // Only the two application keys should be restored.
    expect(write).toHaveBeenCalledTimes(2)

    expect(write).toHaveBeenCalledWith(
      'homework-overlay.tasks',
      '[]'
    )

    expect(write).toHaveBeenCalledWith(
      'homework-overlay.settings',
      '{"reminders":"morning"}'
    )

    expect(reload).toHaveBeenCalledOnce()
  })

  it('cancels the import confirmation with Escape', async () => {
    vi.spyOn(desktop, 'openTextFile').mockResolvedValue(backup)

    const write = vi.spyOn(desktop.storage, 'write')
      .mockImplementation(() => {})

    const user = await openAbout()

    await user.click(screen.getByRole('button', {
      name: 'Import data…',
    }))

    await user.keyboard('{Escape}')

    expect(write).not.toHaveBeenCalled()

    expect(screen.queryByRole('button', {
      name: 'Replace',
    })).toBeNull()
  })
})
