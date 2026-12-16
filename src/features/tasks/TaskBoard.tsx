import { useState } from 'react'
import styles from './TaskBoard.module.css'
import { addDays, fromIsoDate, todayIso, toIsoDate } from '../../shared/dates'
import type { IsoDate, NewTask, Task } from '../../shared/types'
import { describeRepeat, isOverdue, matchesSearch } from './taskRules'
import { TaskEditForm } from './TaskEditForm'

export interface TaskBoardProps {
  tasks: Task[]
  onSetDone: (id: string, done: boolean) => void
  /** The day that counts as today. Defaults to the real today; tests and previews fix it. */
  today?: IsoDate
  /** The subjects offered in the edit form. */
  subjects?: string[]
  /** Called once when the user saves the edit form. Without it there is no `Edit` button. */
  onUpdate?: (id: string, change: Partial<NewTask>) => void
  /** Called when the user confirms the delete. Without it there is no `Delete` button. */
  onDelete?: (id: string) => void
  /** Called with the task's due day. Without it there is no `Show in calendar` button. */
  onShowInCalendar?: (day: IsoDate) => void
}

/** What the details panel shows for the selected task. */
type PanelMode = 'details' | 'edit' | 'confirmDelete'

/** `Thursday 24.09.2026` (long) or `Thu 24.09.2026` (short). */
function formatDate(date: Date, weekday: 'short' | 'long') {
  const dayName = date.toLocaleDateString('en-GB', { weekday })
  const [year, month, day] = toIsoDate(date).split('-')
  return `${dayName} ${day}.${month}.${year}`
}

/** The due line in the details, for example `Thursday 24.09.2026, 08:20 (tomorrow)`. */
function formatDueDate(task: Task, today: IsoDate) {
  let label = formatDate(fromIsoDate(task.due), 'long')
  if (task.time) label += `, ${task.time}`
  if (isOverdue(task, today)) label += ' (overdue)'
  else if (task.due === today) label += ' (today)'
  else if (task.due === addDays(today, 1)) label += ' (tomorrow)'
  return label
}

/** When the task was added, for example `Wed 23.09.2026, 11:08`. */
function formatAddedDate(timestamp: string) {
  const date = new Date(timestamp)
  const time = date.toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
  })
  return `${formatDate(date, 'short')}, ${time}`
}

/** The short date on the right of a list row: `Today`, `Tomorrow`, `Fri 25.09.` or `Closed 22.09.`. */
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

/** The magnifier of the search button, as in the wireframe (screen 09). */
function SearchIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="6" />
      <path d="M20 20l-4.5-4.5" />
    </svg>
  )
}

/**
 * The Tasks page: the list of open or closed tasks on the left, with a search,
 * and the details of the selected task on the right, where it can be marked as
 * done, edited, shown in the calendar or deleted.
 */
export function TaskBoard({
  tasks,
  onSetDone,
  today = todayIso(),
  subjects = [],
  onUpdate,
  onDelete,
  onShowInCalendar,
}: TaskBoardProps) {
  const [showClosed, setShowClosed] = useState(false)
  // The search is the board's own state and is never stored.
  const [searchOpen, setSearchOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [panelMode, setPanelMode] = useState<PanelMode>('details')

  // Open tasks: next due first. Sorting by due day also puts overdue tasks on top.
  const openTasks = tasks
    .filter(task => !task.done)
    .sort((a, b) =>
      a.due.localeCompare(b.due) || a.addedAt.localeCompare(b.addedAt)
    )

  // Closed tasks: last closed first.
  const closedTasks = tasks
    .filter(task => task.done)
    .sort((a, b) => (b.doneAt ?? '').localeCompare(a.doneAt ?? ''))

  /**
   * The rows the list shows for a tab and a search text. While the text is not
   * empty, the tabs do not count: matching open tasks come first, then matching
   * closed ones, each in their usual order.
   */
  function listFor(closed: boolean, text: string): Task[] {
    if (text.trim() !== '') {
      return [
        ...openTasks.filter(task => matchesSearch(task, text)),
        ...closedTasks.filter(task => matchesSearch(task, text)),
      ]
    }
    return closed ? closedTasks : openTasks
  }

  const searching = query.trim() !== ''
  const visibleTasks = listFor(showClosed, query)

  const [selectedId, setSelectedId] = useState<string | undefined>(
    () => visibleTasks[0]?.id
  )

  // Keep the details visible when the selected task moves to the other tab.
  const selectedTask = tasks.find(task => task.id === selectedId)

  /** Selects a task and shows its details. An open edit form or delete question closes without saving. */
  function select(id: string | undefined) {
    setSelectedId(id)
    setPanelMode('details')
  }

  function switchTab(closed: boolean) {
    setShowClosed(closed)
    select(listFor(closed, query)[0]?.id)
  }

  /** Every change of the search text shows the first result in the details. */
  function changeQuery(text: string) {
    setQuery(text)
    select(listFor(showClosed, text)[0]?.id)
  }

  /** Empties and closes the search. The list goes back to the tab chosen before. */
  function closeSearch() {
    setSearchOpen(false)
    // With an empty field the list never changed, so the selection can stay.
    if (searching) changeQuery('')
    else setQuery('')
  }

  function saveEdit(task: Task, change: Partial<NewTask>) {
    onUpdate?.(task.id, change)
    setPanelMode('details')
  }

  /** Deletes the task and shows the one that took its place in the list (or the one before, if it was the last). */
  function confirmDelete(task: Task) {
    const index = visibleTasks.findIndex(other => other.id === task.id)
    const rest = visibleTasks.filter(other => other.id !== task.id)
    const next = index === -1 ? rest[0] : rest[Math.min(index, rest.length - 1)]

    onDelete?.(task.id)
    select(next?.id)
  }

  /** The list heading and its hint, for the search results or the chosen tab. */
  const listTitle = searching
    ? `Results · ${visibleTasks.length}`
    : showClosed ? 'Closed tasks' : 'Open tasks'
  const listHint = searching
    ? 'Open + closed'
    : showClosed ? 'Last closed first' : 'Next due first'

  return (
    <div className={styles.board}>
      <section aria-label="Task list">
        <header>
          <h2>{listTitle}</h2>
          <div className={styles.headTools}>
            <span>{listHint}</span>
            <button
              type="button"
              className={styles.searchButton}
              aria-label="Search tasks"
              aria-pressed={searchOpen}
              onClick={() => (searchOpen ? closeSearch() : setSearchOpen(true))}
            >
              <SearchIcon />
            </button>
          </div>
        </header>

        {searchOpen && (
          <div className={styles.search}>
            <label htmlFor="task-search" className={styles.visuallyHidden}>
              Search open and closed tasks
            </label>
            <input
              id="task-search"
              type="text"
              autoFocus
              placeholder="Search open + closed tasks"
              value={query}
              onChange={(event) => changeQuery(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Escape') {
                  // Tell the app frame that Esc was used here, so it keeps the overlay open.
                  event.preventDefault()
                  closeSearch()
                }
              }}
            />
            <button type="button" aria-label="Close search" onClick={closeSearch}>
              Close
            </button>
          </div>
        )}

        {/* While a search text is typed, the results cover both tabs, so the tabs are hidden. */}
        {!searching && (
          <div role="group" aria-label="Show">
            <button
              type="button"
              aria-pressed={!showClosed}
              onClick={() => switchTab(false)}
            >
              Open · {openTasks.length}
            </button>
            <button
              type="button"
              aria-pressed={showClosed}
              onClick={() => switchTab(true)}
            >
              Closed · {closedTasks.length}
            </button>
          </div>
        )}

        {visibleTasks.length === 0 ? (
          searching ? (
            <p className={styles.noMatch}>No tasks match.</p>
          ) : (
            <p>{showClosed ? 'No closed tasks.' : 'No open tasks.'}</p>
          )
        ) : (
          <ul>
            {visibleTasks.map(task => (
              <li key={task.id} data-closed={task.done}>
                {/* The circle marks the task as done, or reopens a closed one. */}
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

                {/* The rest of the row selects the task. Picking it again keeps an open form. */}
                <button
                  type="button"
                  aria-pressed={selectedTask?.id === task.id}
                  onClick={() => {
                    if (task.id !== selectedId) select(task.id)
                  }}
                >
                  <span className={styles.rowText}>
                    <span>{task.title}</span>
                    {task.subject && <small>{task.subject}</small>}
                  </span>
                  <span className={styles.rowDate}>
                    {/* Overdue: a badge, then the date as usual. Closed tasks are never overdue. */}
                    {isOverdue(task, today) && (
                      <strong className={styles.overdue}>Overdue</strong>
                    )}
                    <span>{formatRowDate(task, today)}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-label="Task details">
        {!selectedTask ? (
          <p>No task selected.</p>
        ) : panelMode === 'edit' && onUpdate ? (
          // `key` gives every task a fresh form that starts with its own values.
          <TaskEditForm
            key={selectedTask.id}
            task={selectedTask}
            subjects={subjects}
            onSave={(change) => saveEdit(selectedTask, change)}
            onCancel={() => setPanelMode('details')}
          />
        ) : (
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

              {/* Tasks stored before sprint 2 have no `repeat` at all. */}
              {selectedTask.repeat && (
                <>
                  <dt>Repeats</dt>
                  <dd>{describeRepeat(selectedTask.repeat, selectedTask.due)}</dd>
                </>
              )}

              <dt>Added</dt>
              <dd>{formatAddedDate(selectedTask.addedAt)}</dd>

              <dt>Typed as</dt>
              <dd><code>{selectedTask.typed || '–'}</code></dd>
            </dl>

            <div className={styles.notes}>
              <strong>Notes</strong>
              <p style={{ whiteSpace: 'pre-wrap' }}>
                {selectedTask.notes || 'No notes yet.'}
              </p>
            </div>

            {panelMode === 'confirmDelete' && onDelete ? (
              // The delete question replaces the buttons. Nothing is deleted before `Delete` here.
              <div
                className={styles.actions}
                onKeyDown={(event) => {
                  if (event.key === 'Escape') {
                    // Tell the app frame that Esc was used here, so it keeps the overlay open.
                    event.preventDefault()
                    setPanelMode('details')
                  }
                }}
              >
                <p className={styles.question}>
                  Delete "{selectedTask.title}"? This cannot be undone.
                </p>
                <button
                  type="button"
                  className={styles.formEnd}
                  autoFocus
                  onClick={() => setPanelMode('details')}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className={styles.primary}
                  onClick={() => confirmDelete(selectedTask)}
                >
                  Delete
                </button>
              </div>
            ) : (
              <div className={styles.actions}>
                <button
                  type="button"
                  className={styles.primary}
                  onClick={() => onSetDone(selectedTask.id, !selectedTask.done)}
                >
                  {selectedTask.done ? 'Reopen' : 'Mark as done'}
                </button>

                {/* Each of these buttons is only there when the app passes its callback. */}
                {onUpdate && (
                  <button type="button" onClick={() => setPanelMode('edit')}>
                    Edit
                  </button>
                )}
                {onShowInCalendar && (
                  <button type="button" onClick={() => onShowInCalendar(selectedTask.due)}>
                    Show in calendar
                  </button>
                )}
                {onDelete && (
                  <button
                    type="button"
                    className={styles.delete}
                    onClick={() => setPanelMode('confirmDelete')}
                  >
                    Delete
                  </button>
                )}
              </div>
            )}
          </>
        )}
      </section>
    </div>
  )
}
