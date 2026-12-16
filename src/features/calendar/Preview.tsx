import { useState } from 'react'
import { SAMPLE_LESSONS, SAMPLE_NOW, SAMPLE_TASKS, SAMPLE_TODAY } from '../../shared/sampleData.ts'
import { Calendar } from './index.ts'

/** The calendar with the wireframe's data, in the 1216 × 624 content area of screen 03. */
export default function Preview() {
  const [weekendStart, setWeekendStart] = useState(false)

  return (
    <div style={{ margin: 32 }}>
      <button type="button" onClick={() => setWeekendStart(current => !current)}>
        {weekendStart ? 'Preview week grid' : 'Preview direct weekend opening'}
      </button>
      <div style={{ width: 1216, height: 624, marginTop: 16 }}>
        {/* Remount to demonstrate initialDay as an opening date. */}
        <Calendar
          key={weekendStart ? 'weekend' : 'weeks'}
          tasks={SAMPLE_TASKS}
          lessons={SAMPLE_LESSONS}
          today={SAMPLE_TODAY}
          now={SAMPLE_NOW}
          initialDay={weekendStart ? '2026-09-26' : undefined}
          onEditTimetable={() => console.log('edit timetable')}
        />
      </div>
    </div>
  )
}
