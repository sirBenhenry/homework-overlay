import { useState } from 'react'
import { Calendar } from '../features/calendar/index.ts'
import { AbbreviationEditor, parseTaskInput, useAbbreviations } from '../features/input-formatter/index.ts'
import { SettingsPanel, useSettings } from '../features/settings/index.ts'
import { AddTask, TaskBoard, TaskList, useTasks } from '../features/tasks/index.ts'
import { Timetable, TimetableEditor, useTimetable } from '../features/timetable/index.ts'
import { todayIso } from '../shared/dates.ts'
import type { ParseTaskInput } from '../shared/types.ts'
import styles from './App.module.css'
import {
  AppletsPage,
  CalendarPage,
  SettingsPage,
  TasksPage,
} from './ContentPage.tsx'
import { Header } from './Header.tsx'
import { HomePage } from './HomePage.tsx'
import { NavBar } from './NavBar.tsx'
import { DEFAULT_PAGE, PAGES, type PageId } from './pages.ts'

function pageTitle(page: PageId): string {
  const info = PAGES.find((entry) => entry.id === page)
  return info?.title ?? 'Home'
}

/**
 * App frame: header, bottom navigation and pages with named places.
 * Parts are handed into the places here. The add-task box turns typed text
 * into a draft with the input formatter and saves to the task storage; the
 * Home list, the task board and the calendar show what is stored. The
 * timetable storage hands its lessons to the "Today" panel and the calendar,
 * and its subjects to the add-task box and the input formatter. The Settings
 * page shows the stored settings and the abbreviation editor; its "Edit
 * timetable" button shows the timetable editor in place of the settings.
 */
export default function App() {
  const [page, setPage] = useState<PageId>(DEFAULT_PAGE)
  // The timetable editor is open in place of the settings. The calendar has no
  // "Edit timetable" button yet, so Settings is the only way in.
  const [editingTimetable, setEditingTimetable] = useState(false)
  const { tasks, addTask, setDone } = useTasks()
  const { abbreviations } = useAbbreviations()
  const { settings, updateSettings, resetSettings } = useSettings()
  const { timetable, lessons, subjects, saveTimetable } = useTimetable()

  // Leaving the page closes the editor without saving, like Cancel.
  function navigate(next: PageId) {
    setEditingTimetable(false)
    setPage(next)
  }

  // Only the subjects of the user's timetable are offered. An abbreviation for
  // a subject that is not in the timetable assigns no subject.
  const parse: ParseTaskInput = (text) => parseTaskInput(text, { today: todayIso(), subjects, abbreviations })

  return (
    <div className={styles.app}>
      <Header title={pageTitle(page)} />

      <main className={styles.content}>
        {page === 'home' && (
          <HomePage
            timetable={<Timetable lessons={lessons} onOpenCalendar={() => navigate('calendar')} />}
            upcomingTasks={<TaskList tasks={tasks} onShowAll={() => navigate('tasks')} />}
            addTask={<AddTask parse={parse} subjects={subjects} onAdd={addTask} />}
          />
        )}
        {page === 'calendar' && <CalendarPage content={<Calendar tasks={tasks} lessons={lessons} />} />}
        {page === 'tasks' && <TasksPage content={<TaskBoard tasks={tasks} onSetDone={setDone} />} />}
        {page === 'applets' && <AppletsPage />}
        {page === 'settings' && (
          <SettingsPage
            content={
              editingTimetable ? (
                <TimetableEditor
                  timetable={timetable}
                  onSave={(changed) => {
                    saveTimetable(changed)
                    setEditingTimetable(false)
                  }}
                  onCancel={() => setEditingTimetable(false)}
                />
              ) : (
                <SettingsPanel
                  settings={settings}
                  onChange={updateSettings}
                  onReset={resetSettings}
                  onEditTimetable={() => setEditingTimetable(true)}
                  abbreviations={<AbbreviationEditor embedded />}
                />
              )
            }
          />
        )}
      </main>

      <NavBar current={page} onNavigate={navigate} />
    </div>
  )
}
