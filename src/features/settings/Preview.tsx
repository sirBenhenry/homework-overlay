import { SettingsPanel, useSettings } from './index.ts'

/** Settings at the size of the content area (1216 × 624), with stand-ins for other parts. */
export default function Preview() {
  const { settings, updateSettings, resetSettings } = useSettings()

  return (
    <div style={{ width: 1216, height: 624, margin: 32 }}>
      <SettingsPanel
        settings={settings}
        onChange={updateSettings}
        onReset={resetSettings}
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
  )
}
