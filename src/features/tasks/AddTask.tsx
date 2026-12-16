import { useState } from 'react'
import type { NewTask, ParseTaskInput, Repeat, TaskDraft } from '../../shared/types'
import styles from './AddTask.module.css'
import { RepeatFields } from './RepeatFields'

interface AddTaskProps {
  parse: ParseTaskInput
  subjects: string[]
  onAdd: (task: NewTask) => void
}

export function AddTask({ parse, subjects, onAdd }: AddTaskProps) {
  const [text, setText] = useState('')
  const [draft, setDraft] = useState<TaskDraft | null>(null)
  // The rule from the Repeat field. A draft from the parser never repeats.
  const [repeat, setRepeat] = useState<Repeat | null>(null)

  if (draft === null) {
    return (
      <form
        className={styles.quickAdd}
        onSubmit={(event) => {
          event.preventDefault()
          if (text.trim()) {
            setDraft(parse(text))
            setRepeat(null)
          }
        }}
      >
        <label>
          Add task
          <input
            placeholder="e.g. eng ex.2 tomorrow"
            value={text}
            onChange={(event) => setText(event.target.value)}
          />
        </label>
        <button type="submit">↵ Enter</button>
        <p>Short form gets turned into title, subject and due date.</p>
      </form>
    )
  }

  const title = draft.title.trim()

  return (
    <section
      className={styles.dialog}
      role="dialog"
      aria-label="New task"
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          // Tell the app frame that Esc was used here, so it keeps the overlay open.
          event.preventDefault()
          setDraft(null)
        }
      }}
    >
      <h2>New task</h2>
      <p>You typed: <span>{draft.typed}</span></p>

      <form
        onSubmit={(event) => {
          event.preventDefault()
          if (!title || !draft.due) return

          onAdd({ ...draft, title, due: draft.due, repeat })
          setText('')
          setDraft(null)
        }}
      >
        <label>
          Title
          <input
            autoFocus
            value={draft.title}
            onChange={(event) => setDraft({ ...draft, title: event.target.value })}
          />
        </label>

        <label>
          Subject
          <select
            value={draft.subject ?? ''}
            onChange={(event) => setDraft({ ...draft, subject: event.target.value || null })}
          >
            <option value="">No subject</option>
            {subjects.map((subject) => (
              <option key={subject} value={subject}>{subject}</option>
            ))}
          </select>
        </label>

        <label>
          Due
          <input
            type="date"
            value={draft.due ?? ''}
            onChange={(event) => setDraft({ ...draft, due: event.target.value || null })}
          />
        </label>

        <label>
          Time
          <span className={styles.timeField} data-empty={draft.time === null}>
    <input
      type="time"
      value={draft.time ?? ''}
      onChange={(event) => setDraft({ ...draft, time: event.target.value || null })}
    />
  </span>
        </label>

        <label className={styles.notesField}>
          Notes
          <input
            placeholder="Optional"
            value={draft.notes}
            onChange={(event) => setDraft({ ...draft, notes: event.target.value })}
          />
        </label>

        <RepeatFields value={repeat} onChange={setRepeat} />

        <div className={styles.actions}>
          <button type="button" onClick={() => setDraft(null)}>Cancel</button>
          <button type="submit" disabled={!title || !draft.due}>Save task</button>
        </div>
      </form>
    </section>
  )
}
