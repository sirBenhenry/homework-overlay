import { useState } from 'react'
import { SAMPLE_LESSONS, SAMPLE_NOW, SAMPLE_TODAY } from '../../shared/sampleData.ts'
import { EMPTY_TIMETABLE, lessonsFrom, Timetable, TimetableEditor, type TimetableData } from './index.ts'
import { SAMPLE_TIMETABLE } from './sampleTimetable.ts'

const STARTS = { empty: EMPTY_TIMETABLE, wireframe: SAMPLE_TIMETABLE }
type Start = keyof typeof STARTS

/**
 * 1. The "Today" panel with the wireframe's data, in the 596 × 624 place of screen 01.
 * 2. The timetable editor in the 1216 × 624 content area of screen 06, with two
 *    starting points, and below it what the editor last reported.
 */
export default function Preview() {
  const [start, setStart] = useState<Start>('wireframe')
  // Changes on every switch, so the editor starts over even with the same starting point.
  const [round, setRound] = useState(0)
  const [result, setResult] = useState<string>('Nothing yet.')

  function restart(next: Start) {
    setStart(next)
    setRound((r) => r + 1)
    setResult('Nothing yet.')
  }

  function onSave(timetable: TimetableData) {
    const lessons = lessonsFrom(timetable)
    setResult(
      `onSave: ${timetable.subjects.length} subjects, ${timetable.times.length} lesson times, ${lessons.length} lessons\n` +
        lessons.map((l) => `  day ${l.weekday}  ${l.start}–${l.end}  ${l.subject} ${l.room}`).join('\n'),
    )
  }

  return (
    <div style={{ margin: 32, display: 'flex', flexDirection: 'column', gap: 32 }}>
      <div style={{ width: 596, height: 624 }}>
        <Timetable lessons={SAMPLE_LESSONS} today={SAMPLE_TODAY} now={SAMPLE_NOW} onOpenCalendar={() => {}} />
      </div>

      <div style={{ display: 'flex', gap: 8 }}>
        Start with:
        <button type="button" onClick={() => restart('empty')} aria-pressed={start === 'empty'}>
          EMPTY_TIMETABLE
        </button>
        <button type="button" onClick={() => restart('wireframe')} aria-pressed={start === 'wireframe'}>
          Wireframe timetable
        </button>
      </div>

      <div style={{ width: 1216, height: 624 }}>
        <TimetableEditor
          key={round}
          timetable={STARTS[start]}
          onSave={onSave}
          onCancel={() => setResult('onCancel')}
        />
      </div>

      <pre style={{ margin: 0 }}>{result}</pre>
    </div>
  )
}
