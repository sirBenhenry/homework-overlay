# Brief: tasks-2

| | |
|---|---|
| Sprint | 2, round 1 |
| Branch | `tasks-2` |
| Your folder | `src/features/tasks/` |
| Trello cards | Aufgabe bearbeiten (3 · M), Aufgabe löschen (3 · S), Überfällige Aufgaben (3 · S) |

## What you build

The next step for the task part: the user can change a task, delete it, and sees at once which tasks are overdue.

1. `useTasks()` gets `updateTask` and `deleteTask`.
2. `TaskBoard` (the Tasks page) gets the buttons `Edit` and `Delete`, with an edit form and a confirmation.
3. `TaskList` (Home) and `TaskBoard` mark overdue tasks.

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

## Your part of the wireframe

The whole wireframe is in `docs/wireframe/` and you may look at all of it. Your part is the Tasks page, screen 08, and there the buttons `Edit` and `Delete`. The list, the tabs, the details and `Mark as done` were built in sprint 1.

![Your part of screen 08](../docs/wireframe/parts/tasks-2-tasks.png)

The exact sizes are in `docs/wireframe/source/08-tasks.html`.

**The buttons** (screen 08, at the bottom of the details panel)

- `Edit` right after `Mark as done`, 8 px apart: 44 px high, padding 0 18 px, 1 px strong outline, 8 px radius, 15 px, white.
- `Delete` on the far right, same look.
- Both are shown for open and for closed tasks.

**Not in the wireframe, but yours.** The wireframe shows no edit form, no confirmation and no overdue mark. Build them as described here, from the variables in `src/shared/base.css`:

- **Edit form.** `Edit` turns the details panel into a form, in the same panel, with the fields of the "New task" dialog on screen 02 (and `docs/wireframe/source/02-home-new-task.html`): `Title`, `Subject`, `Due`, `Time`, `Notes`, each with its label on the left. Notes is a text area of at least 4 lines. At the bottom on the right: `Cancel` (white) and `Save` (dark fill, white text), 8 px apart, where `Mark as done` was. While the form is open, `Mark as done`, `Edit` and `Delete` are hidden.
- **Delete confirmation.** `Delete` does not delete straight away. The buttons at the bottom of the panel are replaced by the question `Delete "<title>"? This cannot be undone.` (14 px) with `Cancel` (white) and `Delete` (dark fill, white text), 8 px apart. Do not use `window.confirm` or any browser dialog. This is the same pattern as `Reset settings` on the Settings page.
- **Overdue mark.** In a list row (Home and Tasks page), where the date would be: a badge `Overdue` (12 px, weight 600, white text on `--color-text`, `--radius-xs`, padding 2 px 6 px, like the `TODAY` badge in the calendar), and after it, 6 px apart, the date as today (`Mon 30.11.`). In the details, the due line ends in ` (overdue)` instead of ` (today)` or ` (tomorrow)`.

**On this screen, but not yours**

- The search button and the search field (screen 09): round 2.
- `Show in calendar`: round 2.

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

### 2. `TaskBoard`

```tsx
<TaskBoard
  tasks={tasks}
  onSetDone={setDone}
  subjects={subjects}
  onUpdate={updateTask}
  onDelete={deleteTask}
/>
```

| Prop | Type | Meaning |
|---|---|---|
| `tasks`, `onSetDone`, `today` | as before | unchanged |
| `subjects` | `string[]`, optional | The subjects offered in the edit form. Default `[]`. |
| `onUpdate` | `(id: string, change: Partial<NewTask>) => void`, optional | Called once when the user saves the edit form. Without it there is no `Edit` button. |
| `onDelete` | `(id: string) => void`, optional | Called when the user confirms the delete. Without it there is no `Delete` button. |

Also export the props type as `TaskBoardProps`, as the other parts do.

Edit form:

- It starts with the task's current values.
- `Subject` is a select: `No subject` first, then `subjects` in their order. If the task's subject is not in `subjects` (for example a subject that was removed from the timetable), it is still offered, so saving does not lose it.
- `Due` is a date field and is required. `Time` is optional, and empty means `null`.
- `Save` is disabled while the title (trimmed) is empty or there is no due day. `Save` calls `onUpdate(id, { title, subject, due, time, notes })` with the trimmed title, and shows the details again.
- `Cancel`, `Esc`, picking another task in the list, or switching between `Open` and `Closed`, all close the form without saving.

Delete:

- `Delete` (in the confirmation) calls `onDelete(id)`. The panel then shows the task that took its place in the list. If the list is now empty, it shows `No task selected.` as today.
- `Cancel` only shows the buttons again.

### 3. Overdue

- A task is overdue when it is open (`done === false`) and `due` is before `today`. A task due today is not overdue, even after its time.
- `TaskList` (Home) and the `Open` list of `TaskBoard` show the overdue mark described above. Done tasks never get it.
- Both lists already sort by due date, so overdue tasks come first. Keep it that way, and test it.
- Add a function `isOverdue(task: Task, today: IsoDate): boolean` and export it from `index.ts`. The calendar may use it later.

## Input and output

- **In:** `subjects` comes from the timetable (`useTimetable().subjects`). You do not have it on your branch, and you do not import from `src/features/timetable/`. In your preview, pass a list such as `['Mathe', 'Englisch', 'Deutsch']`.
- **Out:** the changed tasks, through `useTasks()`. Home, the calendar and the Tasks page all read from it, so a change shows up everywhere without more work.
- After the merge Ben connects it roughly like this. Keep the names and props exactly as written here:

  ```tsx
  const { tasks, addTask, setDone, updateTask, deleteTask } = useTasks()
  <TasksPage content={<TaskBoard tasks={tasks} onSetDone={setDone} subjects={subjects} onUpdate={updateTask} onDelete={deleteTask} />} />
  ```

## Not part of this

- Search, `Show in calendar`, repeating tasks: round 2.
- Changing `AddTask` or the input formatter.
- An overdue mark in the calendar.
- Undo after deleting.
- Placing anything into the app. No file outside `src/features/tasks/`.

## Preview and tests

Extend `src/features/tasks/Preview.tsx` so that it shows `TaskBoard` with `onUpdate`, `onDelete` and a subject list, connected to `useTasks()`, and `TaskList` next to it. Add a button or sample data that gives you an overdue task. Run `npm run dev` and open `http://localhost:5173/preview.html?feature=tasks`.

Write tests next to your code. At least:

- `updateTask` changes the given fields, keeps the others (`id`, `addedAt`, `done`, `typed`) and survives reading the data again. `deleteTask` removes the task and survives reading again. An unknown id does nothing.
- `Edit` → change the title and the due day → `Save` calls `onUpdate` with the new values. `Cancel` does not call it. An empty title disables `Save`.
- A subject that is not in `subjects` is still selected in the form.
- `Delete` asks first. `Delete` in the confirmation calls `onDelete`, `Cancel` does not. After deleting, the next task is shown.
- Without `onUpdate` / `onDelete` there is no `Edit` / `Delete` button.
- `isOverdue`: yesterday and open is true. Today is false. Yesterday and done is false.
- `TaskList` and `TaskBoard` show `Overdue` for an overdue task, not for a task due today, and list it first.
- Keep every existing test passing. Do not weaken one to make it pass.

## Done when

- Every acceptance criterion above is met.
- `npm run lint`, `npm test` and `npm run build` pass.
- On the preview page the buttons match screen 08, and the form, the confirmation and the overdue mark look like they belong to the same app.
- The code has comments where a reader would otherwise have to guess. This was a weak point of the task part in sprint 1 (`TaskBoard` had one comment in 200 lines), so add them to what you touch.
- Your human has looked at it on the preview page and agrees.
