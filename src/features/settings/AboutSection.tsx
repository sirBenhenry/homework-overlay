import { useState } from 'react'
import { desktop } from '../../shared/desktop.ts'
import {
  exportBackup,
  importBackup,
  restoreBackup,
  type Backup,
} from './backup.ts'
import styles from './SettingsPanel.module.css'

/**
 * Display application information and provide access
 * to the backup and restore functions.
 */
export function AboutSection() {
  const [open, setOpen] = useState(false)
  const [message, setMessage] = useState('')
  const [pendingBackup, setPendingBackup] = useState<Backup | null>(null)
  const [busy, setBusy] = useState(false)

  /**
   * Close the section and discard any pending confirmation.
   * Opening it again starts with a clean interface.
   */
  function toggleAbout() {
    setOpen(!open)
    setMessage('')
    setPendingBackup(null)
  }

  /**
   * Export the current application data.
   * Only show a success message after the file was saved.
   */
  async function handleExport() {
    setMessage('')
    setBusy(true)

    try {
      const saved = await exportBackup()

      if (saved) {
        setMessage('Backup saved.')
      }
    } catch {
      setMessage('Could not save the backup.')
    } finally {
      setBusy(false)
    }
  }

  /**
   * Read and validate the selected backup.
   * Wait for confirmation before replacing existing data.
   */
  async function handleImport() {
    setMessage('')
    setBusy(true)

    try {
      const backup = await importBackup()

      // The user cancelled the file selection.
      if (backup === null) return

      if (backup === 'invalid') {
        setMessage('This file is not a Homework Overlay backup.')
        return
      }

      setPendingBackup(backup)
    } catch {
      setMessage('Could not open the backup.')
    } finally {
      setBusy(false)
    }
  }

  // Restore data only after the user explicitly confirms.
  function confirmImport() {
    if (pendingBackup === null) return

    try {
      restoreBackup(pendingBackup)
    } catch {
      setMessage('Could not restore the backup.')
      setPendingBackup(null)
    }
  }

  // Display the backup date in Swiss date format.
  function formatBackupDate(timestamp: string) {
    const date = new Date(timestamp)

    return `${date.getDate()}.${date.getMonth() + 1}.${date.getFullYear()}`
  }

  return (
    <section className={styles.group} aria-label="General">
      <h2 className={styles.groupHeading}>General</h2>

      <div className={styles.row}>
        <span className={styles.rowText}>
          <span className={styles.rowName}>About</span>
          <span className={styles.rowDescription}>
            Version, feedback, data export
          </span>
        </span>

        <button
          type="button"
          className={styles.button}
          aria-expanded={open}
          disabled={busy}
          onClick={toggleAbout}
        >
          {open ? 'Close' : 'Open'}
        </button>
      </div>

      {open && (
        <div className={styles.aboutBody}>
          {/* Read the application version from the desktop bridge. */}
          <div className={styles.aboutBlock}>
            <strong>Homework Overlay</strong>
            <span className={styles.version}>
              Version {desktop.version}
            </span>
          </div>

          {/* Feedback instructions must also work offline. */}
          <div className={styles.aboutBlock}>
            <strong>Feedback</strong>
            <p>
              Found a bug or have an idea? Tell the team who made
              the app, and say which version you have.
            </p>
          </div>

          <div className={styles.aboutBlock}>
            <strong>Your data</strong>

            <p className={styles.rowDescription}>
              Saves your tasks, timetable, abbreviations, settings
              and applets into one file, and brings them back from it.
            </p>

            {/* Replace the file buttons with a confirmation
                when a valid backup has been selected. */}
            {pendingBackup ? (
              <div
                className={styles.importConfirmation}
                role="group"
                aria-label="Confirm import"
                onKeyDown={(event) => {
                  if (event.key === 'Escape') {
                    // Keep the overlay open when cancelling the import.
                    event.preventDefault()
                    setPendingBackup(null)
                  }
                }}
              >
                <p>
                  Replace your data with the backup from{' '}
                  {formatBackupDate(pendingBackup.exportedAt)}?
                  {' '}What you entered since then is lost.
                </p>

                <div className={styles.backupButtons}>
                  <button
                    type="button"
                    className={styles.button}
                    autoFocus
                    onClick={() => setPendingBackup(null)}
                  >
                    Cancel
                  </button>

                  <button
                    type="button"
                    className={styles.resetConfirm}
                    onClick={confirmImport}
                  >
                    Replace
                  </button>
                </div>
              </div>
            ) : (
              <div className={styles.backupButtons}>
                <button
                  type="button"
                  className={styles.button}
                  disabled={busy}
                  onClick={handleExport}
                >
                  Export data…
                </button>

                <button
                  type="button"
                  className={styles.button}
                  disabled={busy}
                  onClick={handleImport}
                >
                  Import data…
                </button>
              </div>
            )}

            {/* Announce backup results to assistive technologies. */}
            {message && (
              <p className={styles.backupMessage} role="status">
                {message}
              </p>
            )}
          </div>
        </div>
      )}
    </section>
  )
}
