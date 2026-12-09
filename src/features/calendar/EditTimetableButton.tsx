import styles from './Calendar.module.css'

export function EditTimetableButton({ onEdit }: { onEdit?: () => void }) {
  // The app supplies the editor callback. The calendar can also run on its own.
  if (!onEdit) return null

  return (
    <button type="button" className={styles.editTimetable} onClick={onEdit}>
      <span aria-hidden="true">✎</span>
      Edit timetable
    </button>
  )
}
