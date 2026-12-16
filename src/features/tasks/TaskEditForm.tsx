import { useState } from 'react'
import type { NewTask, Repeat, Task } from '../../shared/types'
import { RepeatFields } from './RepeatFields'
import styles from './TaskBoard.module.css'

interface TaskEditFormProps {
  /** The task to change. The form starts with its current values. */
  task: Task
  /** The subjects offered in the `Subject` select. */
  subjects: string[]
  /** Called once with the changed fields when the user clicks `Save`. */
  onSave: (change: Partial<NewTask>) => void
  /** Called on `Cancel` or Esc. Nothing is saved. */
  onCancel: () => void
}

/**
 * The edit form that replaces the task details on the Tasks page.
 * It has the fields of the "New task" dialog, each with its label on the left.
 * Its values live only here until `Save`, so `Cancel` changes nothing.
 */
export function TaskEditForm({ task, subjects, onSave, onCancel }: TaskEditFormProps) {
  const [title, setTitle] = useState(task.title)
  const [subject, setSubject] = useState(task.subject)
  const [due, setDue] = useState(task.due)
  const [time, setTime] = useState(task.time)
  const [notes, setNotes] = useState(task.notes)
  const [repeat, setRepeat] = useState<Repeat | null>(task.repeat ?? null)

  // A subject that is no longer in the list (for example removed from the
  // timetable) is still offered, so saving the form does not lose it.
  const subjectOptions =
    task.subject !== null && !subjects.includes(task.subject)
      ? [...subjects, task.subject]
      : subjects

  const trimmedTitle = title.trim()
  const canSave = trimmedTitle !== '' && due !== ''

  return (
    <form
      className={styles.editForm}
      aria-label="Edit task"
      onSubmit={(event) => {
        event.preventDefault()
        if (!canSave) return
        onSave({ title: trimmedTitle, subject, due, time, notes, repeat })
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          // Tell the app frame that Esc was used here, so it keeps the overlay open.
          event.preventDefault()
          onCancel()
        }
      }}
    >
      <h2>Edit task</h2>

      <label>
        Title
        <input autoFocus value={title} onChange={(event) => setTitle(event.target.value)} />
      </label>

      <label>
        Subject
        <select
          value={subject ?? ''}
          onChange={(event) => setSubject(event.target.value || null)}
        >
          <option value="">No subject</option>
          {subjectOptions.map((name) => (
            <option key={name} value={name}>{name}</option>
          ))}
        </select>
      </label>

      <label>
        Due
        <input
          type="date"
          required
          value={due}
          onChange={(event) => setDue(event.target.value)}
        />
      </label>

      <label>
        Time
        <input
          type="time"
          value={time ?? ''}
          // An empty time field means the task has no time.
          onChange={(event) => setTime(event.target.value || null)}
        />
      </label>

      <label className={styles.notesField}>
        Notes
        <textarea
          rows={4}
          placeholder="Optional"
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
        />
      </label>

      <RepeatFields value={repeat} onChange={setRepeat} />

      <div className={styles.actions}>
        <button type="button" className={styles.formEnd} onClick={onCancel}>Cancel</button>
        <button type="submit" className={styles.primary} disabled={!canSave}>Save</button>
      </div>
    </form>
  )
}
