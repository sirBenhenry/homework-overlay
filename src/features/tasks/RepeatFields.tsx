import type { Repeat } from '../../shared/types'

interface RepeatFieldsProps {
  /** The current rule. `null`: the task does not repeat. */
  value: Repeat | null
  onChange: (value: Repeat | null) => void
}

/**
 * The `Repeat` select and, for a repeating task, the optional `Until` date.
 * Used by the "New task" dialog and the edit form on the Tasks page.
 *
 * It renders two plain `<label>`s and no styles of its own, so it takes the look
 * and the grid of the form it is placed in.
 */
export function RepeatFields({ value, onChange }: RepeatFieldsProps) {
  return (
    <>
      <label>
        Repeat
        <select
          value={value?.every ?? ''}
          onChange={(event) => {
            const every = event.target.value as Repeat['every'] | ''
            // Going back to "Does not repeat" drops the end day as well.
            onChange(every === '' ? null : { every, until: value?.until ?? null })
          }}
        >
          <option value="">Does not repeat</option>
          <option value="day">Every day</option>
          <option value="weekdays">Every school day (Mon–Fri)</option>
          <option value="week">Every week</option>
        </select>
      </label>

      {value !== null && (
        <label>
          Until
          <input
            type="date"
            aria-label="Repeat until"
            value={value.until ?? ''}
            onChange={(event) => onChange({ ...value, until: event.target.value || null })}
          />
        </label>
      )}
    </>
  )
}
