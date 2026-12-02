import { useState } from 'react'
import type { IsoDate, Task } from '../../shared/types'

interface TaskBoardProps {
  tasks: Task[]
  onSetDone: (id: string, done: boolean) => void
  today?: IsoDate
}

export function TaskBoard({ tasks, onSetDone }: TaskBoardProps) {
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

  return (
    <section aria-label="Task list">
      <header>
        <h2>{showClosed ? 'Closed tasks' : 'Open tasks'}</h2>
        <span>{showClosed ? 'Last closed first' : 'Next due first'}</span>
      </header>

      <div role="group" aria-label="Show">
        <button
          type="button"
          aria-pressed={!showClosed}
          onClick={() => setShowClosed(false)}
        >
          Open · {openCount}
        </button>
        <button
          type="button"
          aria-pressed={showClosed}
          onClick={() => setShowClosed(true)}
        >
          Closed · {closedCount}
        </button>
      </div>
      {visibleTasks.length === 0 ? (
        <p>{showClosed ? 'No closed tasks.' : 'No open tasks.'}</p>
      ) : (
        <ul>
          {visibleTasks.map(task => (
            <li key={task.id}>
              <button
                type="button"
                aria-label={
                  task.done
                    ? `Reopen "${task.title}"`
                    : `Mark "${task.title}" as done`
                }
                onClick={() => onSetDone(task.id, !task.done)}
              >
                {task.done ? '✓' : '○'}
              </button>
              <span>{task.title}</span>
              {task.subject && <small> {task.subject}</small>}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
