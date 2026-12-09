import { useEffect, useRef } from 'react'
import { addDays, fromIsoDate, weekdayOf } from '../../shared/dates.ts'
import type { IsoDate, Lesson, Task } from '../../shared/types.ts'
import { EditTimetableButton } from './EditTimetableButton.tsx'
import { openTasksDue, SCALE_START, toMinutes } from './calendarModel.ts'
import styles from './Calendar.module.css'
import detail from './CalendarDetail.module.css'

interface CalendarDetailProps {
  day: IsoDate
  today: IsoDate
  /** Current time in minutes after midnight. */
  now: number
  tasks: Task[]
  lessons: Lesson[]
  onSelectDay: (day: IsoDate) => void
  onBack: () => void
  onEditTimetable?: () => void
}

const fullDate = new Intl.DateTimeFormat('en-GB', { dateStyle: 'full' })
const monthName = new Intl.DateTimeFormat('en-GB', { month: 'long' })

/** Formats a local calendar date for task cards and weekend headings. */
function shortDate(day: IsoDate, weekday: 'short' | 'long') {
  const [, month, date] = day.split('-')
  const name = fromIsoDate(day).toLocaleDateString('en-GB', { weekday })
  return `${name} ${date}.${month}.`
}

function weekendTitle(saturday: IsoDate) {
  const start = fromIsoDate(saturday)
  const end = fromIsoDate(addDays(saturday, 1))
  const endMonth = monthName.format(end)
  const endYear = end.getFullYear()

  if (start.getMonth() === end.getMonth()) {
    return `Weekend · ${start.getDate()}–${end.getDate()} ${endMonth} ${endYear}`
  }

  // Write both years when the weekend crosses into January.
  const startYear = start.getFullYear() === endYear ? '' : ` ${start.getFullYear()}`
  return `Weekend · ${start.getDate()} ${monthName.format(start)}${startYear} – ${end.getDate()} ${endMonth} ${endYear}`
}

function Schedule({ lessons, until, now }: { lessons: Lesson[]; until: number; now?: number }) {
  const end = until * 60
  // Both views start at 08:00 but the weekend uses a longer time scale.
  const position = (minutes: number) => (minutes - SCALE_START) / (end - SCALE_START) * 100
  // Include the final hour label at the bottom edge of the scale.
  const hours = Array.from({ length: until - 7 }, (_, index) => index + 8)

  return (
    <div className={detail.schedule}>
      {hours.map(hour => (
        <div key={hour} className={detail.hour} style={{ top: `${position(hour * 60)}%` }}>
          <span>{String(hour).padStart(2, '0')}:00</span>
        </div>
      ))}

      {lessons.map(lesson => {
        const start = toMinutes(lesson.start)
        const finish = toMinutes(lesson.end)
        const running = now !== undefined && now >= start && now < finish

        // Clip the block to the visible hours while keeping its actual times in the label.
        const top = Math.max(SCALE_START, start)
        const bottom = Math.min(end, finish)
        if (bottom <= top) return null

        return (
          <div
            key={lesson.start}
            className={detail.lesson}
            data-running={running}
            style={{ top: `${position(top)}%`, height: `${position(bottom) - position(top)}%` }}
          >
            <span>{lesson.subject}{lesson.room ? ` · ${lesson.room}` : ''}</span>
            <small>{lesson.start}–{lesson.end}</small>
          </div>
        )
      })}

      {now !== undefined && now >= SCALE_START && now <= end && (
        <div className={detail.now} style={{ top: `${position(now)}%` }}><span>NOW</span></div>
      )}
    </div>
  )
}

function TaskCards({ tasks, today }: { tasks: Task[]; today: IsoDate }) {
  return (
    <ul className={detail.taskCards}>
      {tasks.map(task => {
        // Relative labels use the calendar's today value, even when browsing another day.
        let label = shortDate(task.due, 'short')
        if (task.due === today) label = 'Today'
        else if (task.due === addDays(today, 1)) label = 'Tomorrow'

        return (
          <li key={task.id}>
            <div><strong>{task.title}</strong>{task.subject && <small>{task.subject}</small>}</div>
            <small>{label}{task.time ? ` · ${task.time}` : ''}</small>
          </li>
        )
      })}
    </ul>
  )
}

function DayPanels({ day, today, now, tasks, lessons }: Pick<CalendarDetailProps, 'day' | 'today' | 'now' | 'tasks' | 'lessons'>) {
  const due = openTasksDue(tasks, [day])
  // Sort the filtered copy before taking five so the task store keeps its own order.
  const coming = tasks
    .filter(task => !task.done && task.due > day)
    .sort((first, second) => first.due.localeCompare(second.due))
    .slice(0, 5)
  const dayLessons = lessons.filter(lesson => lesson.weekday === weekdayOf(day))

  return (
    <div className={detail.panels}>
      <section className={detail.panel} aria-label="Day schedule">
        <Schedule lessons={dayLessons} until={17} now={day === today ? now : undefined} />
      </section>
      <section className={detail.panel} aria-label="Tasks for this day">
        <h3>Due this day</h3>
        {due.length > 0
          ? <TaskCards tasks={due} today={today} />
          : <p className={detail.empty}>{day === today ? 'Nothing due today.' : 'Nothing due this day.'}</p>}
        <h3>Coming up</h3>
        {coming.length > 0 && <TaskCards tasks={coming} today={today} />}
      </section>
    </div>
  )
}

function WeekendPanel({ day, tasks }: { day: IsoDate; tasks: Task[] }) {
  const due = openTasksDue(tasks, [day])
  // Sunday shows Monday's deadlines only when Sunday itself has no open tasks.
  const mondayTasks = weekdayOf(day) === 7 && due.length === 0
    ? openTasksDue(tasks, [addDays(day, 1)])
    : []
  const shown = mondayTasks.length > 0 ? mondayTasks : due
  const summary = shown.length > 0
    ? shown.map(task => task.subject ? `${task.title} · ${task.subject}` : task.title).join(', ')
    : 'Nothing due'

  return (
    <section className={detail.panel} aria-label={shortDate(day, 'long')}>
      <header className={detail.weekendHeader}>
        <h3>{shortDate(day, 'long')}</h3>
        <span>No lessons</span>
      </header>
      <div className={detail.dueLine} data-empty={shown.length === 0}>
        <strong>{mondayTasks.length > 0 ? 'Due Monday' : 'Due'}</strong>
        <span title={summary}>{summary}</span>
      </div>
      <Schedule lessons={[]} until={20} />
    </section>
  )
}

export function CalendarDetail({
  day, today, now, tasks, lessons, onSelectDay, onBack, onEditTimetable,
}: CalendarDetailProps) {
  const backButton = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    // Move focus into the detail view when the opening cell is removed.
    backButton.current?.focus()
  }, [])

  const weekday = weekdayOf(day)
  const isWeekend = weekday >= 6
  // Saturday anchors the weekend even when the caller opens it on Sunday.
  const anchor = weekday === 7 ? addDays(day, -1) : day
  // Day arrows can enter a weekend from Friday or Monday. Weekend arrows move by a full week.
  const step = isWeekend ? 7 : 1
  const unit = isWeekend ? 'weekend' : 'day'
  const title = isWeekend ? weekendTitle(anchor) : fullDate.format(fromIsoDate(day))

  return (
    <div className={styles.calendar}>
      <div className={styles.toolbar}>
        <button type="button" ref={backButton} className={styles.backButton} onClick={onBack}>
          <span aria-hidden="true">← ▦</span>
          Back to weeks
        </button>
        <button type="button" className={styles.arrow} aria-label={`Previous ${unit}`} onClick={() => onSelectDay(addDays(anchor, -step))}>
          ‹
        </button>
        <button type="button" className={styles.arrow} aria-label={`Next ${unit}`} onClick={() => onSelectDay(addDays(anchor, step))}>
          ›
        </button>
        <h2 className={styles.detailTitle}>{title}</h2>
        <EditTimetableButton onEdit={onEditTimetable} />
      </div>
      {isWeekend ? (
        <div className={`${detail.panels} ${detail.weekend}`}>
          <WeekendPanel day={anchor} tasks={tasks} />
          <WeekendPanel day={addDays(anchor, 1)} tasks={tasks} />
        </div>
      ) : (
        <DayPanels day={day} today={today} now={now} tasks={tasks} lessons={lessons} />
      )}
    </div>
  )
}
