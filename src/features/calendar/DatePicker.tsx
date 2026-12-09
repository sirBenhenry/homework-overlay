import { useEffect, useRef, useState } from 'react'
import { addDays, fromIsoDate, toIsoDate, weekdayOf } from '../../shared/dates'
import type { IsoDate } from '../../shared/types'

interface DatePickerProps {
  firstShownDay: IsoDate
  today: IsoDate
  onPick: (day: IsoDate) => void
  onClose: () => void
  trigger: HTMLButtonElement | null
}

const months = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
]

const weekdays = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']

export function DatePicker({
                             firstShownDay,
                             today,
                             onPick,
                             onClose,
                             trigger,
                           }: DatePickerProps) {
  // Open on the month the user is viewing, even if today is in another month.
  const firstShown = fromIsoDate(firstShownDay)
  const [year, setYear] = useState(firstShown.getFullYear())
  const [month, setMonth] = useState(firstShown.getMonth())
  const dialogRef = useRef<HTMLElement>(null)

  const firstOfMonth = toIsoDate(new Date(year, month, 1))
  const lastShownDay = addDays(firstShownDay, 13)

  // weekdayOf counts Monday as 1. Empty cells align the first day under its weekday.
  const emptyCells = weekdayOf(firstOfMonth) - 1
  const daysInMonth = new Date(year, month + 1, 0).getDate()

  useEffect(() => {
    dialogRef.current?.focus()
  }, [])

  useEffect(() => {
    function handleOutsideClick(event: PointerEvent) {
      const target = event.target
      if (!(target instanceof Node)) return

      // The range button handles its own clicks so it can toggle the popup once.
      if (dialogRef.current?.contains(target) || trigger?.contains(target)) return
      onClose()
    }

    document.addEventListener('pointerdown', handleOutsideClick)
    return () => document.removeEventListener('pointerdown', handleOutsideClick)
  }, [onClose, trigger])

  function closeAndReturnFocus() {
    onClose()
    trigger?.focus()
  }

  return (
    <section
      ref={dialogRef}
      role="dialog"
      aria-label="Jump to date"
      tabIndex={-1}
      onKeyDown={event => {
        if (event.key === 'Escape') {
          // The app uses unhandled Escape presses to hide the entire overlay.
          event.preventDefault()
          closeAndReturnFocus()
        }
      }}
    >
      <header>
        <strong>Jump to date</strong>
        <div role="group" aria-label="Year">
          <button
            type="button"
            aria-label="Previous year"
            onClick={() => setYear(current => current - 1)}
          >
            ‹
          </button>
          <span aria-live="polite">{year}</span>
          <button
            type="button"
            aria-label="Next year"
            onClick={() => setYear(current => current + 1)}
          >
            ›
          </button>
        </div>
      </header>

      <div role="group" aria-label="Month">
        {months.map((name, index) => (
          <button
            key={name}
            type="button"
            aria-pressed={month === index}
            onClick={() => setMonth(index)}
          >
            {name}
          </button>
        ))}
      </div>

      <div role="group" aria-label="Day">
        {weekdays.map(name => (
          <span key={name} aria-hidden="true">{name}</span>
        ))}

        {Array.from({ length: emptyCells }, (_, index) => (
          <span key={`empty-${index}`} aria-hidden="true" />
        ))}

        {Array.from({ length: daysInMonth }, (_, index) => {
          const day = addDays(firstOfMonth, index)

          return (
            <button
              key={day}
              type="button"
              aria-label={day}
              aria-current={day === today ? 'date' : undefined}
              data-in-range={day >= firstShownDay && day <= lastShownDay}
              onClick={() => {
                onPick(day)
                trigger?.focus()
              }}
            >
              {index + 1}
            </button>
          )
        })}
      </div>

      <footer>
        <small>Grey = currently shown · pick a day to jump</small>
        <button type="button" onClick={closeAndReturnFocus}>Close</button>
      </footer>
    </section>
  )
}
