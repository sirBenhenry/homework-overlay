import { SettingsPanel, useSettings, useApplySettings } from './index.ts'
import { reminderFor } from './useReminders.ts'
import { desktop } from '../../shared/desktop.ts'
import { SAMPLE_TASKS } from '../../shared/sampleData.ts'

/**
 * Preview the settings panel with sample data.
 * The desktop stand-in logs notifications in the browser console.
 */
export default function Preview() {
  const { settings, updateSettings, resetSettings } = useSettings()
  // Apply desktop preferences and track rejected shortcuts.
  const { shortcutRefused } = useApplySettings(settings)

  /**
   * Simulate a scheduled reminder using the sample tasks.
   * Fixed dates allow testing without waiting for the actual time.
   */
  function testReminder() {
    // Exercise 2 is due on 24 September 2026.
    const simulatedTime = settings.reminders === 'morning'
      ? new Date(2026, 8, 24, 7, 0)
      : new Date(2026, 8, 23, 18, 0)

    // Keep manual tests independent of the last real reminder.
    const notification = reminderFor(
      simulatedTime,
      SAMPLE_TASKS,
      settings.reminders,
      null
    )

    if (notification) {
      desktop.notify(notification)
    } else {
      console.info('Reminders are disabled or no tasks are due.')
    }
  }

  return (
    <div style={{ margin: 32 }}>
      {/* Adapt the preview width when browser developer tools are open. */}
      <div style={{ width: '100%', maxWidth: 1216, height: 624 }}>
        <SettingsPanel
          settings={settings}
          onChange={updateSettings}
          onReset={resetSettings}
          shortcutRefused={shortcutRefused}
          onEditTimetable={() => console.log('edit timetable')}
          abbreviations={
            <div
              style={{
                padding: 24,
                border: '1px dashed var(--color-border)',
                borderRadius: 8,
                color: 'var(--color-text-muted)',
                textAlign: 'center',
              }}
            >
              Abbreviation editor
            </div>
          }
        />
      </div>

      {/* Preview-only button for manually testing notifications. */}
      <button
        type="button"
        onClick={testReminder}
        style={{ marginTop: 16 }}
      >
        Test reminder
      </button>
    </div>
  )
}
