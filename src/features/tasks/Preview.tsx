import { useState } from 'react'
import { SAMPLE_SUBJECTS, SAMPLE_TASKS, SAMPLE_TODAY } from '../../shared/sampleData'
import type { ParseTaskInput } from '../../shared/types'
import { AddTask, TaskBoard, TaskList, useTasks } from './index'
import styles from './Preview.module.css'

const plainParse: ParseTaskInput = (text) => ({
  title: text.trim(),
  subject: null,
  due: null,
  time: null,
  notes: '',
  typed: text,
})

export default function Preview() {
  const { tasks, addTask } = useTasks()
  const [sampleTasks, setSampleTasks] = useState(SAMPLE_TASKS)

  function setSampleDone(id: string, done: boolean) {
    const doneAt = done ? new Date().toISOString() : null

    setSampleTasks(previous =>
      previous.map(task =>
        task.id === id && task.done !== done
          ? { ...task, done, doneAt }
          : task
      )
    )
  }

  return (
    <>
      <div className={styles.preview}>
        <TaskList tasks={tasks} />
        <AddTask
          parse={plainParse}
          subjects={SAMPLE_SUBJECTS}
          onAdd={addTask}
        />
      </div>

      <div className={styles.boardPreview}>
        <TaskBoard
          tasks={sampleTasks}
          today={SAMPLE_TODAY}
          onSetDone={setSampleDone}
        />
      </div>
    </>
  )
}
