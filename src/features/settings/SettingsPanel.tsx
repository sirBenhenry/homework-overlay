import { type MouseEvent, type ReactNode, useEffect, useState } from 'react'
import { formatShortcut, shortcutFromKeyboardEvent, type Settings } from './settings.ts'
import styles from './SettingsPanel.module.css'
import { AboutSection } from './AboutSection.tsx'

export interface SettingsPanelProps {
  settings: Settings
  onChange: (change: Partial<Settings>) => void
  onReset: () => void
  /** Show the timetable editor button when a callback is provided. */
  onEditTimetable?: () => void
  /** Without this node the "Abbreviations" group is not shown. */
  abbreviations?: ReactNode
  /** Indicates whether the operating system rejected the shortcut. */
  shortcutRefused?: boolean
}

/**
 * The Settings page body: overlay options, optional school / abbreviations groups,
 * and a reset that asks before it runs. Stores nothing itself — only shows `settings`
 * and reports through the callbacks.
 */
export function SettingsPanel({
                                settings,
                                onChange,
                                onReset,
                                onEditTimetable,
                                abbreviations,
                                shortcutRefused = false,
                              }: SettingsPanelProps) {
  const [recording, setRecording] = useState(false)
  const [confirmingReset, setConfirmingReset] = useState(false)

  useEffect(() => {
    if (!recording) return

    function onKeyDown(event: KeyboardEvent) {
      // While recording, key presses must not trigger anything else in the app.
      event.preventDefault()
      event.stopPropagation()

      if (event.key === 'Escape') {
        setRecording(false)
        return
      }

      const shortcut = shortcutFromKeyboardEvent(event)
      if (shortcut === null) return

      onChange({ shortcut })
      setRecording(false)
    }

    // Any click outside Cancel ends recording without a change.
    function onPointerDown() {
      setRecording(false)
    }

    window.addEventListener('keydown', onKeyDown, true)
    window.addEventListener('pointerdown', onPointerDown, true)
    return () => {
      window.removeEventListener('keydown', onKeyDown, true)
      window.removeEventListener('pointerdown', onPointerDown, true)
    }
  }, [recording, onChange])

  function startRecording(event: MouseEvent) {
    // Keep the click that opened recording from also cancelling it via pointerdown.
    event.stopPropagation()
    setConfirmingReset(false)
    setRecording(true)
  }

  function cancelRecording(event: MouseEvent) {
    event.stopPropagation()
    setRecording(false)
  }

  function confirmReset() {
    onReset()
    setConfirmingReset(false)
  }

  return (
    <div className={styles.panel}>
      <div className={styles.column}>
        <section className={styles.group} aria-label="Overlay">
          <h2 className={styles.groupHeading}>Overlay</h2>

          {/* Explain why the selected shortcut could not be registered. */}
          {shortcutRefused && (
            <p className={styles.shortcutWarning} role="alert">
              This key combination is used by another program.
              Pick another one.
            </p>
          )}
          <div className={styles.row}>
            <span className={styles.rowText}>
              <span className={styles.rowName}>Open / close shortcut</span>
              <span className={styles.rowDescription}>Key combination that shows the overlay</span>
            </span>
            <span className={styles.rowControl}>
              <span className={styles.chip}>
                {recording ? 'Press keys…' : formatShortcut(settings.shortcut)}
              </span>
              {recording ? (
                <button type="button" className={styles.button} onClick={cancelRecording}>
                  Cancel
                </button>
              ) : (
                <button type="button" className={styles.button} onClick={startRecording}>
                  Change
                </button>
              )}
            </span>
          </div>

          <div className={styles.row}>
            <span className={styles.rowText}>
              <span className={styles.rowName}>Start with computer</span>
              <span className={styles.rowDescription}>
                Load the overlay in the background at login
              </span>
            </span>
            <label className={styles.checkboxLabel}>
              <input
                className={styles.checkbox}
                type="checkbox"
                checked={settings.startWithComputer}
                onChange={(event) => onChange({ startWithComputer: event.target.checked })}
              />
              {settings.startWithComputer ? 'On' : 'Off'}
            </label>
          </div>
        </section>

        {/* Reminder settings are always available. */}
        <section className={styles.group} aria-label="School">
          <h2 className={styles.groupHeading}>School</h2>

          {/* Only show the timetable row when the editor is available. */}
          {onEditTimetable !== undefined && (
            <div className={styles.row}>
              <span className={styles.rowText}>
                <span className={styles.rowName}>Timetable</span>
                <span className={styles.rowDescription}>
                  Subjects, rooms and lesson times
                </span>
              </span>

              <button
                type="button"
                className={styles.button}
                onClick={onEditTimetable}
              >
                Edit timetable
              </button>
            </div>
          )}

          {/* Let the user choose when task reminders are sent. */}
          <div className={styles.row}>
            <span className={styles.rowText}>
              <span className={styles.rowName}>Reminders</span>
              <span className={styles.rowDescription}>
                When to remind about tasks due
              </span>
            </span>

            <select
              className={styles.reminderSelect}
              aria-label="Reminder time"
              value={settings.reminders}
              onChange={(event) => {
                // The dropdown only contains supported reminder options.
                const reminders = event.target.value as Settings['reminders']
                onChange({ reminders })
              }}
            >
              <option value="dayBefore">Day before, 18:00</option>
              <option value="morning">Morning of, 07:00</option>
              <option value="off">Off</option>
            </select>
          </div>
        </section>
        {/* Application information, feedback and data backups. */}
        <AboutSection />
        {abbreviations !== undefined && (
          <section className={styles.group} aria-label="Abbreviations">
            <h2 className={styles.groupHeading}>Abbreviations</h2>
            <div className={styles.abbreviationsBody}>{abbreviations}</div>
          </section>
        )}

        <div
          className={styles.resetRow}
          onKeyDown={(event) => {
            // Cancel the reset without hiding the entire overlay.
            if (event.key === 'Escape' && confirmingReset) {
              event.preventDefault()
              setConfirmingReset(false)
            }
          }}
        >
          {confirmingReset ? (
            <>
              <p className={styles.resetQuestion}>
                Reset the shortcut, &quot;Start with computer&quot; and reminders to their defaults?
              </p>
              <button
                type="button"
                className={styles.button}
                autoFocus
                onClick={() => setConfirmingReset(false)}
              >
                Cancel
              </button>
              <button type="button" className={styles.resetConfirm} onClick={confirmReset}>
                Reset
              </button>
            </>
          ) : (
            <button
              type="button"
              className={styles.resetOutline}
              onClick={() => {
                setRecording(false)
                setConfirmingReset(true)
              }}
            >
              Reset settings
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
