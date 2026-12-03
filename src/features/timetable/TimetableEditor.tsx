import { type FormEvent, type KeyboardEvent, useState } from 'react'
import {
  hasSubject,
  nextLessonTime,
  timeProblems,
  type LessonTime,
  type Subject,
  type TimetableData,
} from './timetableData.ts'
import styles from './TimetableEditor.module.css'

export interface TimetableEditorProps {
  /** What the editor starts with. */
  timetable: TimetableData
  /** Called once with the changed timetable when the user clicks `Save timetable`. */
  onSave: (timetable: TimetableData) => void
  /** Called when the user clicks `Cancel`. */
  onCancel: () => void
}

const DAY_NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']

/**
 * The "Edit timetable" screen: pick a subject, click slots to place or clear it,
 * add subjects and change the lesson times. Works on its own copy; nothing leaves
 * the editor until `Save timetable`.
 */
export function TimetableEditor({ timetable, onSave, onCancel }: TimetableEditorProps) {
  const [draft, setDraft] = useState<TimetableData>(timetable)
  // The subject that a click on a slot places. The first one when the editor opens.
  const [picked, setPicked] = useState<string | null>(timetable.subjects[0]?.name ?? null)
  const [editingTimes, setEditingTimes] = useState(false)

  const problems = timeProblems(draft.times)
  const canSave = !problems.some(Boolean)
  const rooms = new Map(draft.subjects.map((subject) => [subject.name, subject.room]))

  // Picked subject goes in; a slot that already holds it is cleared.
  function toggleSlot(day: number, lesson: number) {
    if (picked === null) return
    setDraft((d) => ({
      ...d,
      slots: d.slots.map((slots, i) =>
        i === day ? slots.map((slot, j) => (j === lesson ? (slot === picked ? null : picked) : slot)) : slots,
      ),
    }))
  }

  function addSubject(subject: Subject) {
    setDraft((d) => ({ ...d, subjects: [...d.subjects, subject] }))
    setPicked(subject.name)
  }

  function setTime(lesson: number, field: keyof LessonTime, value: string) {
    setDraft((d) => ({ ...d, times: d.times.map((time, i) => (i === lesson ? { ...time, [field]: value } : time)) }))
  }

  function addLesson() {
    setDraft((d) => ({
      ...d,
      times: [...d.times, nextLessonTime(d.times)],
      slots: d.slots.map((slots) => [...slots, null]),
    }))
  }

  // Removes the lesson and whatever is placed in its row on all five days.
  function removeLesson(lesson: number) {
    setDraft((d) => ({
      ...d,
      times: d.times.filter((_, i) => i !== lesson),
      slots: d.slots.map((slots) => slots.filter((_, i) => i !== lesson)),
    }))
  }

  return (
    <div className={styles.editor}>
      <div className={styles.topLine}>
        <div className={styles.title}>
          <h2>Edit timetable</h2>
          <span className={styles.hint}>
            1. Pick a subject on the right · 2. Click slots to place it · click it again to clear
          </span>
        </div>
        <div className={styles.actions}>
          <button type="button" className={styles.button} onClick={onCancel}>
            Cancel
          </button>
          <button type="button" className={styles.primary} disabled={!canSave} onClick={() => onSave(draft)}>
            Save timetable
          </button>
        </div>
      </div>

      <div className={styles.panels}>
        <section
          aria-label="Week grid"
          className={`${styles.grid} ${editingTimes ? styles.editingTimes : ''}`}
        >
          <div className={styles.dayNames}>
            <span className={styles.lessonColumn}>Lesson</span>
            {DAY_NAMES.map((name) => (
              <span key={name} className={styles.dayName}>
                {name}
              </span>
            ))}
          </div>

          {/* Only the rows scroll, so the day names stay in view. */}
          <div className={styles.rows}>
            {draft.times.map((time, lesson) => (
              // Rows have no id of their own; the index is right because removing a row renumbers the rest.
              <div key={lesson} className={styles.row}>
                {editingTimes ? (
                  <TimeFields
                    number={lesson + 1}
                    time={time}
                    invalid={problems[lesson]}
                    onChange={(field, value) => setTime(lesson, field, value)}
                    onRemove={() => removeLesson(lesson)}
                  />
                ) : (
                  <span className={`${styles.lessonColumn} ${styles.lessonLabel}`}>
                    <span className={styles.lessonNumber}>{lesson + 1}. lesson</span>
                    {time.start}–{time.end}
                  </span>
                )}
                {draft.slots.map((slots, day) => {
                  const subject = slots[lesson]
                  return (
                    <button
                      key={day}
                      type="button"
                      className={subject === null ? styles.emptySlot : styles.slot}
                      aria-label={`${DAY_NAMES[day]} lesson ${lesson + 1}: ${subject ?? 'empty'}`}
                      onClick={() => toggleSlot(day, lesson)}
                    >
                      {subject === null ? (
                        '+'
                      ) : (
                        <>
                          <span className={styles.slotSubject}>{subject}</span>
                          <span className={styles.slotRoom}>{rooms.get(subject)}</span>
                        </>
                      )}
                    </button>
                  )
                })}
              </div>
            ))}
            {editingTimes && (
              <button type="button" className={`${styles.lessonColumn} ${styles.addLesson}`} onClick={addLesson}>
                + Add lesson
              </button>
            )}
          </div>
        </section>

        <aside aria-label="Subjects" className={styles.subjects}>
          <h3 className={styles.subjectsHeading}>Subjects</h3>
          {draft.subjects.length === 0 && <p className={styles.noSubjects}>No subjects yet.</p>}
          {draft.subjects.map((subject) => (
            <button
              key={subject.name}
              type="button"
              className={subject.name === picked ? styles.pickedSubject : styles.subject}
              aria-pressed={subject.name === picked}
              onClick={() => setPicked(subject.name)}
            >
              <span className={styles.subjectName}>{subject.name}</span>
              <span className={styles.subjectRoom}>{subject.room}</span>
            </button>
          ))}
          <AddSubject subjects={draft.subjects} onAdd={addSubject} />

          <div className={styles.divider} />
          <h3 className={styles.timesHeading}>Lesson times</h3>
          <button type="button" className={styles.button} onClick={() => setEditingTimes((on) => !on)}>
            {editingTimes ? 'Done' : 'Edit lesson times'}
          </button>
        </aside>
      </div>
    </div>
  )
}

interface TimeFieldsProps {
  /** 1 for the first lesson. */
  number: number
  time: LessonTime
  invalid: boolean
  onChange: (field: keyof LessonTime, value: string) => void
  onRemove: () => void
}

/** The left column of a row while the lesson times are edited. */
function TimeFields({ number, time, invalid, onChange, onRemove }: TimeFieldsProps) {
  const fieldClass = `${styles.timeField} ${invalid ? styles.invalid : ''}`
  return (
    <span className={`${styles.lessonColumn} ${styles.timeFields}`}>
      <input
        type="time"
        className={fieldClass}
        aria-label={`Start of lesson ${number}`}
        aria-invalid={invalid}
        value={time.start}
        onChange={(e) => onChange('start', e.target.value)}
      />
      <span aria-hidden="true">–</span>
      <input
        type="time"
        className={fieldClass}
        aria-label={`End of lesson ${number}`}
        aria-invalid={invalid}
        value={time.end}
        onChange={(e) => onChange('end', e.target.value)}
      />
      <button type="button" className={styles.remove} aria-label={`Remove lesson ${number}`} onClick={onRemove}>
        ×
      </button>
    </span>
  )
}

interface AddSubjectProps {
  subjects: Subject[]
  onAdd: (subject: Subject) => void
}

/** The `+ Add subject` button, which turns into a small form in the same place. */
function AddSubject({ subjects, onAdd }: AddSubjectProps) {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [room, setRoom] = useState('')
  const [error, setError] = useState<string | null>(null)

  function close() {
    setOpen(false)
    setName('')
    setRoom('')
    setError(null)
  }

  function submit(event: FormEvent) {
    event.preventDefault()
    const trimmed = name.trim()
    if (trimmed === '') {
      setError('Enter a name.')
      return
    }
    if (hasSubject(subjects, trimmed)) {
      setError(`${trimmed} exists already.`)
      return
    }
    onAdd({ name: trimmed, room: room.trim() })
    close()
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === 'Escape') close()
  }

  if (!open) {
    return (
      <button type="button" className={styles.addSubject} onClick={() => setOpen(true)}>
        + Add subject
      </button>
    )
  }

  return (
    <form className={styles.addForm} aria-label="Add subject" onSubmit={submit} onKeyDown={onKeyDown}>
      <input
        className={styles.field}
        aria-label="Name"
        placeholder="Name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        autoFocus
      />
      <input
        className={styles.field}
        aria-label="Room (optional)"
        placeholder="Room (optional)"
        value={room}
        onChange={(e) => setRoom(e.target.value)}
      />
      {error && <p className={styles.error}>{error}</p>}
      <div className={styles.formButtons}>
        <button type="submit" className={styles.primary}>
          Add
        </button>
        <button type="button" className={styles.button} onClick={close}>
          Cancel
        </button>
      </div>
    </form>
  )
}
