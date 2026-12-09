# Brief: tasks-2

| | |
|---|---|
| Sprint | 2 |
| Branch | `tasks-2` |
| Your folder | `src/features/tasks/` |
| Trello cards | Aufgabe bearbeiten (3 · M), Aufgabe löschen (3 · S), Überfällige Aufgaben (3 · S), Aufgaben suchen (2 · S), Wiederholende Aufgaben (2 · L), Aufgabe im Kalender anzeigen (2 · S) |

## What you build

The rest of the task part: the user can change a task, delete it, find it, let it repeat, and jump to its day in the calendar, and sees at once which tasks are overdue.

1. `useTasks()` gets `updateTask` and `deleteTask`.
2. `TaskBoard` (the Tasks page) gets the buttons `Edit` and `Delete`, with an edit form and a confirmation.
3. `TaskList` (Home) and `TaskBoard` mark overdue tasks.
4. `TaskBoard` gets the search (screen 09).
5. Repeating tasks: a `Repeat` field in the "New task" dialog and in the edit form, and marking a repeating task as done creates the next one.
6. `TaskBoard` gets the button `Show in calendar`.

Do them in this order: 1 to 3 first.

Your folder already holds the task part from sprint 1 (`useTasks`, `AddTask`, `TaskList`, `TaskBoard`). That is existing code (AGENTS.md, commandment 5). Change in it what this brief asks for. Ask before you change anything else, for example before you restyle or restructure something that works.

You do not put anything into the app. Ben passes the new props in `src/app/App.tsx` after the merge.

## User stories

### Aufgabe bearbeiten

> Als Nutzer will ich eine Aufgabe nachträglich ändern können, damit ich Fehler korrigieren und Details ergänzen kann.

Acceptance criteria:

- Titel, Fach, Datum, Zeit und Notizen einer Aufgabe können geändert werden.
- Die Änderung ist sofort überall sichtbar (Home, Aufgaben, Kalender) und bleibt gespeichert.
- Abbrechen ändert nichts.

### Aufgabe löschen

> Als Nutzer will ich eine Aufgabe löschen können, damit falsch erfasste Aufgaben verschwinden.

Acceptance criteria:

- Eine Aufgabe kann gelöscht werden, offen oder erledigt.
- Vor dem Löschen kommt eine Rückfrage.
- Die gelöschte Aufgabe verschwindet überall und kommt nach einem Neustart nicht zurück.

### Überfällige Aufgaben

> Als Nutzer möchte ich sofort sehen, welche Aufgaben überfällig sind, damit ich nichts vergesse, das schon hätte erledigt sein sollen.

Acceptance criteria:

- Offene Aufgaben mit einem Datum vor heute sind auf Home und in der Aufgabenliste klar als überfällig markiert.
- Überfällige Aufgaben stehen zuoberst.
- Erledigte Aufgaben werden nie als überfällig angezeigt.

### Aufgaben suchen

> Als Nutzer möchte ich in meinen offenen und erledigten Aufgaben suchen können, damit ich eine bestimmte Aufgabe schnell wiederfinde.

Acceptance criteria:

- Gesucht wird in Titel, Fach und dem eingetippten Text.
- Offene und erledigte Aufgaben werden gefunden.
- Die Ergebnisse erscheinen schon während des Tippens.
- Wird nichts gefunden, steht das klar da.

### Wiederholende Aufgaben

> Als Nutzer möchte ich sich wiederholende Aufgaben einmal eintragen können, damit ich zum Beispiel jeden Tag Vokabeln lernen kann, ohne die Aufgabe jeden Tag neu zu erfassen.

Acceptance criteria (written for this sprint):

- Beim Erfassen und Bearbeiten kann man wählen: jeden Tag, jeden Schultag (Montag bis Freitag) oder jede Woche, und optional bis zu welchem Datum.
- Wird eine wiederholende Aufgabe erledigt, erscheint die nächste von selbst, mit denselben Angaben und Notizen (z.B. welche Vokabeln, bis zu welcher Seite).
- Nach dem Enddatum kommt keine neue mehr.

### Aufgabe im Kalender anzeigen

> Als Nutzer möchte ich von einer Aufgabe direkt zu ihrem Tag im Kalender springen, damit ich sehe, was an diesem Tag sonst noch ansteht.

Acceptance criteria:

- Der Knopf «Show in calendar» in den Aufgabendetails öffnet den Kalender beim Fälligkeitstag.
- Der Tag ist dort in der Tagesansicht offen.

## Your part of the wireframe

The whole wireframe is in `docs/wireframe/` and you may look at all of it. Your part is the Tasks page, screens 08 and 09: the buttons `Edit`, `Show in calendar` and `Delete`, and the search. The list, the tabs, the details and `Mark as done` were built in sprint 1.

![Your part of screen 08](../docs/wireframe/parts/tasks-2-tasks.png)

The exact sizes are in `docs/wireframe/source/08-tasks.html`.

**The buttons** (screen 08, at the bottom of the details panel)

- `Edit` right after `Mark as done`, 8 px apart: 44 px high, padding 0 18 px, 1 px strong outline, 8 px radius, 15 px, white.
- `Show in calendar` right after `Edit`, 8 px apart, same look.
- `Delete` on the far right, same look.
- All three are shown for open and for closed tasks.

**The search** (screen 09, in the head of the list panel)

![Screen 09](../docs/wireframe/screens/09-tasks-search.png)

The exact sizes are in `docs/wireframe/source/08-tasks.html` (screen 09 is the same file with the search open; its logic is in `renderVals()` at the bottom).

- A search button on the right of the list's heading, after the hint text, 8 px apart: 40 × 40 px, 1 px strong outline, 8 px radius, a magnifier icon (20 px, 1.75 stroke, inline SVG as in the source). `aria-label="Search tasks"`, `aria-pressed` while the search is open, and then a `--color-fill-active` fill.
- Clicking it opens the search field below the heading: 44 px high, 2 px strong outline, 22 px radius, padding 0 6 px 0 12 px. Inside: the text field (15 px, no border, placeholder `Search open + closed tasks`, a hidden label `Search open and closed tasks`), which gets the focus, and on the right `Close` (32 px high, padding 0 10 px, 1 px `--color-border` outline, 16 px radius, 13 px, `aria-label="Close search"`).
- While the field holds text (trimmed), the heading says `Results · 2`, the hint says `Open + closed`, the `Open` / `Closed` tabs are hidden, and the list shows the matching open tasks (in their usual order) followed by the matching closed ones (in theirs). The first result is shown in the details. With no match: `No tasks match.` (14 px, muted) instead of the list, and the details show `No task selected.`.
- While the field is empty, the list is the normal one, with the tabs.
- A task matches when its title, its subject or its typed text contains the search text, without regard to upper and lower case.
- `Close`, the search button again, or `Esc` in the field, empty the field and close it. The list then shows the tab that was chosen before.

**Not in the wireframe, but yours.** The wireframe shows no edit form, no confirmation and no overdue mark. Build them as described here, from the variables in `src/shared/base.css`:

- **Edit form.** `Edit` turns the details panel into a form, in the same panel, with the fields of the "New task" dialog on screen 02 (and `docs/wireframe/source/02-home-new-task.html`): `Title`, `Subject`, `Due`, `Time`, `Notes`, each with its label on the left. Notes is a text area of at least 4 lines. At the bottom on the right: `Cancel` (white) and `Save` (dark fill, white text), 8 px apart, where `Mark as done` was. While the form is open, `Mark as done`, `Edit` and `Delete` are hidden.
- **Delete confirmation.** `Delete` does not delete straight away. The buttons at the bottom of the panel are replaced by the question `Delete "<title>"? This cannot be undone.` (14 px) with `Cancel` (white) and `Delete` (dark fill, white text), 8 px apart. Do not use `window.confirm` or any browser dialog. This is the same pattern as `Reset settings` on the Settings page.
- **Repeat field.** In the "New task" dialog (`AddTask`) and in the edit form, after `Notes`: `Repeat`, a select with `Does not repeat` (the default), `Every day`, `Every school day (Mon–Fri)`, `Every week`. When it is not `Does not repeat`, a second field `Until` follows, a date field, optional (`aria-label="Repeat until"`). Same look as the other fields of the form.
- **Repeat in the details.** For a repeating task, the details list gets a row after `Due`: `Repeats` and `Every day`, `Every school day` or `Every week on Monday`, followed by ` until Fri 18.12.2026` if there is an end.
- **Overdue mark.** In a list row (Home and Tasks page), where the date would be: a badge `Overdue` (12 px, weight 600, white text on `--color-text`, `--radius-xs`, padding 2 px 6 px, like the `TODAY` badge in the calendar), and after it, 6 px apart, the date as today (`Mon 30.11.`). In the details, the due line ends in ` (overdue)` instead of ` (today)` or ` (tomorrow)`.

**On this screen, but not yours**

- The header and the navigation bar (`src/app/`).
- The calendar that `Show in calendar` opens: you only report the day.

## What you deliver

Everything is exported from `src/features/tasks/index.ts`. The existing exports stay as they are.

### 1. `useTasks()`

```ts
function useTasks(): {
  tasks: Task[]
  addTask: (task: NewTask) => void      // exists
  setDone: (id: string, done: boolean) => void  // exists
  updateTask: (id: string, change: Partial<NewTask>) => void  // new
  deleteTask: (id: string) => void       // new
}
```

- `updateTask` changes only the fields in `change`. It never changes `id`, `addedAt`, `done`, `doneAt` or `typed`. An unknown `id` does nothing.
- `deleteTask` removes the task for good. An unknown `id` does nothing.
- Both save at once through `saveData` (as the hook already does), and every component that uses `useTasks()` sees the change.

- `setDone(id, true)` on a repeating task also creates the next task, see "Repeating tasks" below.

### 2. `TaskBoard`

```tsx
<TaskBoard
  tasks={tasks}
  onSetDone={setDone}
  subjects={subjects}
  onUpdate={updateTask}
  onDelete={deleteTask}
  onShowInCalendar={showDayInCalendar}
/>
```

| Prop | Type | Meaning |
|---|---|---|
| `tasks`, `onSetDone`, `today` | as before | unchanged |
| `subjects` | `string[]`, optional | The subjects offered in the edit form. Default `[]`. |
| `onUpdate` | `(id: string, change: Partial<NewTask>) => void`, optional | Called once when the user saves the edit form. Without it there is no `Edit` button. |
| `onDelete` | `(id: string) => void`, optional | Called when the user confirms the delete. Without it there is no `Delete` button. |
| `onShowInCalendar` | `(day: IsoDate) => void`, optional | Called with the task's `due` when the user clicks `Show in calendar`. Without it there is no `Show in calendar` button. Ben opens the calendar at that day. |

Also export the props type as `TaskBoardProps`, as the other parts do.

Edit form:

- It starts with the task's current values.
- `Subject` is a select: `No subject` first, then `subjects` in their order. If the task's subject is not in `subjects` (for example a subject that was removed from the timetable), it is still offered, so saving does not lose it.
- `Due` is a date field and is required. `Time` is optional, and empty means `null`.
- `Repeat` and `Until` as described above, filled in from `task.repeat`.
- `Save` is disabled while the title (trimmed) is empty or there is no due day. `Save` calls `onUpdate(id, { title, subject, due, time, notes, repeat })` with the trimmed title, and shows the details again. `repeat` is `null` for `Does not repeat`.
- `Cancel`, `Esc`, picking another task in the list, or switching between `Open` and `Closed`, all close the form without saving.

Delete:

- `Delete` (in the confirmation) calls `onDelete(id)`. The panel then shows the task that took its place in the list. If the list is now empty, it shows `No task selected.` as today.
- `Cancel` only shows the buttons again.

### 3. Overdue

- A task is overdue when it is open (`done === false`) and `due` is before `today`. A task due today is not overdue, even after its time.
- `TaskList` (Home) and the `Open` list of `TaskBoard` show the overdue mark described above. Done tasks never get it.
- Both lists already sort by due date, so overdue tasks come first. Keep it that way, and test it.
- Add a function `isOverdue(task: Task, today: IsoDate): boolean` and export it from `index.ts`. The calendar may use it later.

### 4. Search

As described under "Your part of the wireframe". The search is the board's own state and is not stored. Put the matching into a pure function, `matchesSearch(task: Task, text: string): boolean`, so it can be tested without rendering.

### 5. Repeating tasks

The field is ready in `src/shared/types.ts`: `Task.repeat` and `NewTask.repeat`, of type `Repeat` (`every: 'day' | 'weekdays' | 'week'`, `until: IsoDate | null`). Tasks saved before sprint 2 do not have it: read it as `task.repeat ?? null`, and keep accepting such tasks when reading the stored list.

- `AddTask`: the `Repeat` and `Until` fields described above. `onAdd` gets `repeat` (`null` for `Does not repeat`). Change nothing else in `AddTask`.
- **Marking done creates the next task.** When `setDone(id, true)` marks a repeating task as done, `useTasks` also adds a new open task with the same `title`, `subject`, `time`, `notes`, `typed` and `repeat`, a new `id` and `addedAt`, due on the next day:
  - the first day after the old `due` that fits the rule (`day`: any day; `weekdays`: Monday to Friday; `week`: the same weekday as the old `due`),
  - and not before today: a daily task that was overdue for a week gets one next task, due today, not seven.
  - If that day is after `until`, no next task is made.
  - If an open task with the same title, subject and rule is already due that day (for example because the user reopened the task and marked it done again), no second one is made.
- Reopening a task (`setDone(id, false)`) does not remove the next one.
- Put the date rule into a pure function, `nextDue(due: IsoDate, repeat: Repeat, today: IsoDate): IsoDate | null`, and use the helpers from `src/shared/dates.ts`.

### 6. Show in calendar

`Show in calendar` calls `onShowInCalendar(task.due)`. That is all: Ben switches to the calendar page and opens it at that day (the `calendar-settings` branch gives the calendar an `initialDay` prop for this).

### Esc

In the app window, an Esc that no part uses hides the overlay. So where your part uses Esc (the "New task" dialog, the edit form, the delete confirmation, the search field), call `event.preventDefault()` on that key event. The frame then leaves the overlay open. `AddTask` already closes on Esc: add the `preventDefault()` there too.

## Input and output

- **In:** `subjects` comes from the timetable (`useTimetable().subjects`). You do not have it on your branch, and you do not import from `src/features/timetable/`. In your preview, pass a list such as `['Mathe', 'Englisch', 'Deutsch']`.
- **Out:** the changed tasks, through `useTasks()`. Home, the calendar and the Tasks page all read from it, so a change shows up everywhere without more work.
- After the merge Ben connects it roughly like this. Keep the names and props exactly as written here:

  ```tsx
  const { tasks, addTask, setDone, updateTask, deleteTask } = useTasks()
  <TasksPage content={<TaskBoard tasks={tasks} onSetDone={setDone} subjects={subjects} onUpdate={updateTask} onDelete={deleteTask} onShowInCalendar={showDayInCalendar} />} />
  ```

## Not part of this

- Changing `AddTask` beyond the `Repeat` field and Esc, or the input formatter (typing "every day" in quick-add is not part of this sprint).
- Reminders for due tasks: the `calendar-settings` branch does them.
- An overdue mark in the calendar.
- Undo after deleting.
- Placing anything into the app. No file outside `src/features/tasks/`.

## Preview and tests

Extend `src/features/tasks/Preview.tsx` so that it shows `TaskBoard` with `onUpdate`, `onDelete`, `onShowInCalendar` (`(day) => console.log('show', day)`) and a subject list, connected to `useTasks()`, and `TaskList` next to it. Add a button or sample data that gives you an overdue task. Run `npm run dev` and open `http://localhost:5173/preview.html?feature=tasks`.

Write tests next to your code. At least:

- `updateTask` changes the given fields, keeps the others (`id`, `addedAt`, `done`, `typed`) and survives reading the data again. `deleteTask` removes the task and survives reading again. An unknown id does nothing.
- `Edit` → change the title and the due day → `Save` calls `onUpdate` with the new values. `Cancel` does not call it. An empty title disables `Save`.
- A subject that is not in `subjects` is still selected in the form.
- `Delete` asks first. `Delete` in the confirmation calls `onDelete`, `Cancel` does not. After deleting, the next task is shown.
- Without `onUpdate` / `onDelete` there is no `Edit` / `Delete` button.
- `isOverdue`: yesterday and open is true. Today is false. Yesterday and done is false.
- `TaskList` and `TaskBoard` show `Overdue` for an overdue task, not for a task due today, and list it first.
- Search: `matchesSearch` finds by title, subject and typed text, in any case. Typing `eng` shows `Results · 2` with open tasks before closed ones and hides the tabs. A search with no match says `No tasks match.`. `Close` and `Esc` empty and close the field.
- `nextDue`: `day`, `weekdays` (Friday → Monday) and `week`, across a month end. An old due day gives today, not a day in the past. After `until` gives `null`.
- `setDone(id, true)` on a repeating task adds exactly one next task with the same title, subject, time, notes and rule. Reopening and marking done again adds no second one. A task without `repeat` (stored before sprint 2) adds none.
- `AddTask` and the edit form pass `repeat` (`null` for `Does not repeat`, and the rule with `until` otherwise).
- `Show in calendar` calls `onShowInCalendar` with the task's due day, and is missing without it.
- Keep every existing test passing. Do not weaken one to make it pass.

## Done when

- Every acceptance criterion above is met.
- `npm run lint`, `npm test` and `npm run build` pass.
- On the preview page the buttons match screen 08 and the search matches screen 09, and the form, the confirmation, the repeat fields and the overdue mark look like they belong to the same app.
- The code has comments where a reader would otherwise have to guess. This was a weak point of the task part in sprint 1 (`TaskBoard` had one comment in 200 lines), so add them to what you touch.
- Your human has looked at it on the preview page and agrees.
