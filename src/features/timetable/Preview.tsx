import { useState } from 'react'
import { SAMPLE_NOW, SAMPLE_TODAY } from '../../shared/sampleData.ts'
import {
  EMPTY_TIMETABLE,
  lessonsFrom,
  Timetable,
  TimetableEditor,
  type TimetableData,
} from './index.ts'
import { SAMPLE_TIMETABLE } from './sampleTimetable.ts'

const STARTS = {
  empty: EMPTY_TIMETABLE,
  wireframe: SAMPLE_TIMETABLE,
}

type Start = keyof typeof STARTS

/**
 * Preview the timetable and its editor using sample data.
 * All changes are stored in memory during the preview.
 */
export default function Preview() {
  const [start, setStart] = useState<Start>('wireframe')
  const [round, setRound] = useState(0)
  const [saved, setSaved] = useState<TimetableData>(SAMPLE_TIMETABLE)
  const [result, setResult] = useState('Nothing yet.')

  // Reset the editor when switching between sample timetables.
  function restart(next: Start) {
    setStart(next)
    setSaved(STARTS[next])
    setRound((current) => current + 1)
    setResult('Nothing yet.')
  }

  // Update the timetable preview with the newly saved changes.
  function onSave(timetable: TimetableData) {
    setSaved(timetable)

    const lessons = lessonsFrom(timetable)

    setResult(
      `onSave: ${timetable.subjects.length} subjects, ` +
      `${timetable.times.length} lesson times, ` +
      `${lessons.length} lessons\n` +
      lessons.map((lesson) =>
        `  day ${lesson.weekday}  ${lesson.start}–${lesson.end}  ` +
        `${lesson.subject} ${lesson.room}`
      ).join('\n')
    )
  }

  // Recreate the editor with the last saved timetable.
  // This discards all unsaved changes.
  function onCancel() {
    setRound((current) => current + 1)
    setResult('onCancel')
  }

  return (
    <div style={{
      margin: 32,
      display: 'flex',
      flexDirection: 'column',
      gap: 32,
    }}>
      {/* Show the currently saved timetable. */}
      <div style={{ width: 596, height: 624 }}>
        <Timetable
          lessons={lessonsFrom(saved)}
          today={SAMPLE_TODAY}
          now={SAMPLE_NOW}
          onOpenCalendar={() => {}}
        />
      </div>

      {/* Switch between an empty and a populated timetable. */}
      <div style={{ display: 'flex', gap: 8 }}>
        Start with:
        <button
          type="button"
          onClick={() => restart('empty')}
          aria-pressed={start === 'empty'}
        >
          EMPTY_TIMETABLE
        </button>

        <button
          type="button"
          onClick={() => restart('wireframe')}
          aria-pressed={start === 'wireframe'}
        >
          Wireframe timetable
        </button>
      </div>

      {/* Changing the key resets the editor's internal draft. */}
      <div style={{ width: 1216, height: 624 }}>
        <TimetableEditor
          key={round}
          timetable={saved}
          onSave={onSave}
          onCancel={onCancel}
        />
      </div>

      {/* Display the latest editor action for manual testing. */}
      <pre style={{ margin: 0 }}>{result}</pre>
    </div>
  )
}
