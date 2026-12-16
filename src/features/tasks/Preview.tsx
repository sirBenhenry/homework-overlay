import { SAMPLE_TASKS } from '../../shared/sampleData'
import { addDays, todayIso } from '../../shared/dates'
import { TaskBoard, useTasks } from './index'
import styles from './Preview.module.css'

/** The Tasks page at its app content size, with controls to load useful demo data. */
export default function Preview() {
  const { tasks, addTask, setDone, updateTask, deleteTask } = useTasks()
  const today = todayIso()

  /** The sample due dates follow today, so the wireframe's first task stays due tomorrow. */
  function addSampleTasks() {
    const shift = (day: string) =>
      addDays(today, Math.round((Date.parse(day) - Date.parse(SAMPLE_TASKS[0].due)) / 86_400_000) + 1)

    for (const task of SAMPLE_TASKS) {
      const id = addTask({ ...task, due: shift(task.due), repeat: null }).id
      if (task.done) setDone(id, true)
    }
  }

  function addOverdueTask() {
    addTask({
      title: 'Overdue worksheet',
      subject: 'Mathe',
      due: addDays(today, -3),
      time: null,
      notes: 'Should have been done three days ago.',
      typed: 'math overdue worksheet',
      repeat: null,
    })
  }

  function addRepeatingTask() {
    addTask({
      title: 'Learn vocabulary',
      subject: 'Französisch',
      due: addDays(today, -2),
      time: '18:00',
      notes: 'Unit 4, up to page 52',
      typed: 'fr vocab every day',
      repeat: { every: 'day', until: addDays(today, 5) },
    })
  }

  function resetPreview() {
    // Preview tasks use the same local task store as the app, so make reset explicit.
    for (const task of tasks) deleteTask(task.id)
  }

  return (
    <main className={styles.page}>
      <div className={styles.toolbar} aria-label="Preview controls">
        <p>Select a task to see its details, then try Edit or Delete.</p>
        <div className={styles.tools}>
          <button type="button" onClick={addSampleTasks}>Add sample tasks</button>
          <button type="button" onClick={addOverdueTask}>Add overdue task</button>
          <button type="button" onClick={addRepeatingTask}>Add repeating task</button>
          <button type="button" onClick={resetPreview} disabled={tasks.length === 0}>Clear preview tasks</button>
        </div>
      </div>

      <div className={styles.boardPreview}>
        <TaskBoard
          tasks={tasks}
          onSetDone={setDone}
          today={today}
          subjects={['Mathe', 'Englisch', 'Deutsch', 'Französisch', 'Informatik', 'Wirtschaft', 'Sport']}
          onUpdate={updateTask}
          onDelete={deleteTask}
          onShowInCalendar={(day) => console.log('show', day)}
        />
      </div>
    </main>
  )
}
