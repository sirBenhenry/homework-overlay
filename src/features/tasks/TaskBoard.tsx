import { useState } from 'react'
import styles from './TaskBoard.module.css'
import { addDays, fromIsoDate, todayIso, toIsoDate } from '../../shared/dates'
import type { IsoDate, Task } from '../../shared/types'

interface TaskBoardProps {
  tasks: Task[]
  onSetDone: (id: string, done: boolean) => void
  today?: IsoDate
}

function formatDate(date: Date, weekday: 'short' | 'long') {
  const dayName = date.toLocaleDateString('en-GB', { weekday })
  const [year, month, day] = toIsoDate(date).split('-')
  return `${dayName} ${day}.${month}.${year}`
}

function formatDueDate(task: Task, today: IsoDate) {
  let label = formatDate(fromIsoDate(task.due), 'long')
  if (task.time) label += `, ${task.time}`
  if (task.due === today) label += ' (today)'
  if (task.due === addDays(today, 1)) label += ' (tomorrow)'
  return label
}

function formatAddedDate(timestamp: string) {
  const date = new Date(timestamp)
  const time = date.toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
  })
  return `${formatDate(date, 'short')}, ${time}`
}

function formatRowDate(task: Task, today: IsoDate) {
  if (task.done) {
    if (!task.doneAt) return 'Closed'
    const [, month, day] = toIsoDate(new Date(task.doneAt)).split('-')
    return `Closed ${day}.${month}.`
  }

  if (task.due === today) return 'Today'
  if (task.due === addDays(today, 1)) return 'Tomorrow'

  const weekday = fromIsoDate(task.due).toLocaleDateString('en-GB', {
    weekday: 'short',
  })
  const [, month, day] = task.due.split('-')
  return `${weekday} ${day}.${month}.`
}

export function TaskBoard({ tasks, onSetDone, today = todayIso() }: TaskBoardProps) {
  const [showClosed, setShowClosed] = useState(false)

  const openTasks = tasks
    .filter(task => !task.done)
    .sort((a, b) =>
      a.due.localeCompare(b.due) || a.addedAt.localeCompare(b.addedAt)
    )

  const closedTasks = tasks
    .filter(task => task.done)
    .sort((a, b) => (b.doneAt ?? '').localeCompare(a.doneAt ?? ''))

  const openCount = openTasks.length
  const closedCount = closedTasks.length
  const visibleTasks = showClosed ? closedTasks : openTasks

  const [selectedId, setSelectedId] = useState<string | undefined>(
    () => visibleTasks[0]?.id
  )

  // Keep the details visible when the selected task moves to the other tab.
  const selectedTask = tasks.find(task => task.id === selectedId)

  function switchTab(closed: boolean) {
    setShowClosed(closed)
    const nextTasks = closed ? closedTasks : openTasks
    setSelectedId(nextTasks[0]?.id)
  }

  return (
    <div className={styles.board}>
      <section aria-label="Task list">
        <header>
          <h2>{showClosed ? 'Closed tasks' : 'Open tasks'}</h2>
          <span>{showClosed ? 'Last closed first' : 'Next due first'}</span>
        </header>

        <div role="group" aria-label="Show">
          <button
            type="button"
            aria-pressed={!showClosed}
            onClick={() => switchTab(false)}
          >
            Open · {openCount}
          </button>
          <button
            type="button"
            aria-pressed={showClosed}
            onClick={() => switchTab(true)}
          >
            Closed · {closedCount}
          </button>
        </div>

        {visibleTasks.length === 0 ? (
          <p>{showClosed ? 'No closed tasks.' : 'No open tasks.'}</p>
        ) : (
          <ul>
            {visibleTasks.map(task => (
              <li key={task.id} data-closed={task.done}>
                <button
                  type="button"
                  aria-label={
                    task.done
                      ? `Reopen "${task.title}"`
                      : `Mark "${task.title}" as done`
                  }
                  onClick={() => onSetDone(task.id, !task.done)}
                >
                  {task.done ? '✓' : null}
                </button>

                <button
                  type="button"
                  aria-pressed={selectedTask?.id === task.id}
                  onClick={() => setSelectedId(task.id)}
                >
    <span className={styles.rowText}>
      <span>{task.title}</span>
      {task.subject && <small>{task.subject}</small>}
    </span>
                  <span className={styles.rowDate}>{formatRowDate(task, today)}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-label="Task details">
        {selectedTask ? (
          <>
            <header>
              <div>
                {selectedTask.subject && <small>{selectedTask.subject}</small>}
                <h2>{selectedTask.title}</h2>
              </div>
              <span>{selectedTask.done ? 'Closed' : 'Open'}</span>
            </header>

            <dl>
              <dt>Subject</dt>
              <dd>{selectedTask.subject || 'No subject'}</dd>

              {selectedTask.done ? (
                <>
                  <dt>Closed on</dt>
                  <dd>
                    {selectedTask.doneAt
                      ? formatDate(new Date(selectedTask.doneAt), 'long')
                      : '–'}
                  </dd>
                </>
              ) : (
                <>
                  <dt>Due</dt>
                  <dd>{formatDueDate(selectedTask, today)}</dd>
                </>
              )}

              <dt>Added</dt>
              <dd>{formatAddedDate(selectedTask.addedAt)}</dd>

              <dt>Typed as</dt>
              <dd><code>{selectedTask.typed || '–'}</code></dd>
            </dl>

            <div>
              <strong>Notes</strong>
              <p style={{ whiteSpace: 'pre-wrap' }}>
                {selectedTask.notes || 'No notes yet.'}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onSetDone(selectedTask.id, !selectedTask.done)}
            >
              {selectedTask.done ? 'Reopen' : 'Mark as done'}
            </button>
          </>
        ) : (
          <p>No task selected.</p>
        )}
      </section>
    </div>
  )
}
