# Brief: task-status

> [!NOTE]
> **Archived.** This is a brief from sprint 1, round 2. The part is built and merged into `main`, and the branch `task-status` has no job any more. It is kept so you can see what this part was meant to do. The current briefs are in [`briefs/`](../../README.md).

| | |
|---|---|
| Sprint | 1, round 2 |
| Branch | `task-status` |
| Your folder | `src/features/tasks/` |
| Trello cards | Aufgabe erledigen (S), Aufgaben unerledigen (S) |

## What you build

Marking tasks as done and opening them again, and the Tasks page where this happens:

1. `setDone` in the task storage: marks a task as done or as open again.
2. `TaskBoard`: the Tasks page of the wireframe, with the list of open and closed tasks on the left and the details of one task on the right.
3. A small addition to `TaskList`: the `All tasks` link on Home.

Your folder already holds the task storage, the add-task box and the task list from round 1. That code is existing code: add to it what this brief asks for, and ask your human before you change anything else in it. Ben places `TaskBoard` into the Tasks page after the merge. Until then you look at it on the preview page.

## User stories

### Aufgabe erledigen

> Als Nutzer möchte ich die Möglichkeit haben, meine bereits erstellten Aufgaben, erledigen zu können, damit ich eine klare Übersicht darüber habe, was noch zu erledigen ist und was nicht. Somit verhindert man, eine Aufgabe aus Versehen zwei Mal zu erledigen.

Acceptance criteria:

- Die erledigte Aufgabe darf nicht gelöscht werden, damit noch die Möglichkeit besteht, diese zu unerledigen. **Your share:** `setDone` only changes `done` and `doneAt`. A done task stays in the storage and appears under "Closed".
- Es muss klar ersichtlich sein, was schon erledigt wurde. **Your share:** the Open and Closed tabs, the filled circle with a check, the `Closed` badge and the `Closed on` line. The Home list and the calendar already show open tasks only.
- Es braucht einen Knopf oder Haken, denn man anklicken kann, um eine Aufgabe zu erledigen. **Your share:** the circle in each row and the `Mark as done` button.

### Aufgaben unerledigen

> Als Nutzer möchte ich die Möglichkeit haben, meine schon erledigten Aufgaben erneut als unerledigt zu markieren, damit beim Falle, dass ich eine alte Aufgabe wiederholen muss oder ähnliches ich sie nicht neu erstellen muss.

Acceptance criteria:

- Erledigte Aufgaben können jederzeit wieder als unerledigt markiert werden. **Your share:** the circle and the `Reopen` button for closed tasks.
- Die Aufgabe kann erneut bearbeitet und abgeschlossen werden. **Your share:** a reopened task is an open task like any other: it is back on Home, in the calendar and under "Open", and can be marked as done again. Changing its title, date or notes (the `Edit` button) is not in this sprint.
- Beim Zurücksetzen wird die Aufgabe nicht dupliziert, sondern wieder aktiviert. **Your share:** `setDone` keeps the same task with the same `id` in the same place in the list.

## Your part of the wireframe

The whole wireframe is in `docs/wireframe/` and you may look at all of it. Your part is the Tasks page, screen 08, without its search and without three of its buttons.

![Your part of screen 08](../../../docs/wireframe/parts/task-status-tasks.png)

The exact sizes are in `docs/wireframe/source/08-tasks.html`: `<section aria-label="Task list">` and `<section aria-label="Task details">`. The script at the bottom of that file shows how the wireframe switches between open and closed tasks: read it, it answers most questions about the closed state.

**The layout** (screen 08, the content area of 1216 × 624 px)

- Two panels side by side: the list 440 px wide, the details take the rest, 24 px apart. Both are as high as the place they are put in.

**The list panel**

- Panel: 1 px strong outline, 12 px radius, padding 16 px, 8 px between its lines. If there are more rows than fit, the rows scroll inside the panel and the top part stays.
- Top line, with 4 px padding at the sides and below: on the left the heading (17 px, weight 600), on the right a hint (13 px, muted).
  - Open tab: `Open tasks` and `Next due first`.
  - Closed tab: `Closed tasks` and `Last closed first`.
  - The search button next to the hint is left out in this sprint.
- The tabs: a group with the label `Show`, two buttons of equal width, 36 px high, 14 px text, 1 px strong outline around both, 8 px radius, a line between them. Text: `Open · 5` and `Closed · 5`, with the real counts. The chosen one has a dark fill (`--color-text`) and white text, the other is white. Each has `aria-pressed`.
- A row: 10 px × 12 px padding, 8 px radius, 12 px between its parts.
  - Left: the circle, 18 px, 2 px strong outline. Open task: white and empty. Closed task: dark fill with a white `✓` (11 px).
  - Middle: the title (15 px, weight 500) and below it the subject (13 px, muted). No subject: only the title.
  - Right: the date (13 px, never wraps). Open task: `Today`, `Tomorrow`, or weekday and date like `Fri 25.09.`, in normal text colour. Closed task: `Closed 22.09.` (the day it was marked as done), muted.
  - The selected row has the fill `--color-fill-active` and a 2 px strong outline. The others are white with a 1 px `--color-border` outline.

**The details panel**

- Panel: 1 px strong outline, 12 px radius, padding 24 px × 28 px, 20 px between its parts.
- Top: the subject (13 px, muted) above the title (28 px, weight 600). On the right a badge `Open` or `Closed`: 4 px × 10 px padding, 1 px strong outline, fully round, 13 px.
- A list of label and value, labels 120 px wide and muted, 10 px between lines and 16 px between label and value, 15 px:
  - `Subject`: the subject, or `No subject`.
  - Open task: `Due` with weekday and full date, `Thursday 24.09.2026`. Add ` (today)` or ` (tomorrow)` when it is. If the task has a time, it follows the date: `Thursday 24.09.2026, 14:00 (tomorrow)`.
  - Closed task: `Closed on` with the day it was marked as done, `Tuesday 22.09.2026`, in place of `Due`.
  - `Added`: `Wed 23.09.2026, 11:08`, in local time.
  - `Typed as`: what the user typed, in a monospace font (`ui-monospace, monospace`) at 14 px. If nothing was typed: `–`.
- `Notes`: the label (14 px, weight 600), below it a box that takes the remaining height: 1 px dashed `--color-border` outline, 8 px radius, padding 12 px × 14 px, 15 px. It shows the notes with their line breaks, or `No notes yet.` muted. It cannot be edited.
- At the bottom one button, 44 px high, padding 0 18 px, dark fill, white 15 px text in weight 500, 8 px radius: `Mark as done` for an open task, `Reopen` for a closed one.

**On this screen, but not yours**

- The header and the navigation bar (`src/app/`, already built).
- The search button and the search field (screen 09).
- The buttons `Edit`, `Show in calendar` and `Delete`.

**Elsewhere in the wireframe**

- The `All tasks` link in the "Upcoming tasks" box on Home (screen 01) is yours, see 3 below.

## What you deliver

Everything is exported from `src/features/tasks/index.ts`. `Task` and `IsoDate` come from `src/shared/types.ts`. `Task` now has a field `doneAt`: when the task was marked as done, as an ISO timestamp, and `null` while it is open. Tasks stored before that field existed get `null` when they are read. This is already on `main`.

### 1. `setDone` in `useTasks()`

```ts
function useTasks(): {
  tasks: Task[]
  addTask: (task: NewTask) => Task // unchanged
  setDone: (id: string, done: boolean) => void
}
```

- `setDone(id, true)` sets `done: true` and `doneAt` to the current time.
- `setDone(id, false)` sets `done: false` and `doneAt: null`.
- Nothing else of the task changes. It keeps its `id` and its place in the list. Nothing is removed and nothing is copied.
- If the task is already in that state, nothing changes (a done task keeps its first `doneAt`). If there is no task with that `id`, nothing happens.
- The change is stored in `localStorage` like `addTask` does it, and every component that uses `useTasks()` updates.

### 2. `TaskBoard`

```tsx
<TaskBoard tasks={tasks} onSetDone={setDone} today={today} />
```

| Prop | Type | Meaning |
|---|---|---|
| `tasks` | `Task[]` | All tasks, open and done. |
| `onSetDone` | `(id: string, done: boolean) => void` | Called when the user marks a task as done (`true`) or reopens it (`false`). |
| `today` | `IsoDate`, optional | The current day. Without it the real current day is used. |

The list:

- The Open tab shows the open tasks, next due first. Tasks due on the same day: the one added earlier comes first. This is the order `TaskList` already uses.
- The Closed tab shows the done tasks, the one marked as done last comes first (by `doneAt`). Done tasks without `doneAt` come at the end.
- The Open tab is chosen when the page opens.
- With no task in the tab: `No open tasks.` or `No closed tasks.` (14 px, muted) in place of the rows.

Each row has two buttons, side by side. A button inside a button is not allowed in HTML, so the wireframe's single row button becomes:

- **The circle** is its own button. Clicking it calls `onSetDone(id, true)` for an open task and `onSetDone(id, false)` for a closed one. Its label for screen readers is `Mark "Exercise 2" as done` or `Reopen "Exercise 2"`.
- **The rest of the row** is a button that selects the task and shows it in the details panel. It has `aria-pressed`.

Selection:

- When the page opens and when the user switches tabs, the first row of the tab is selected. If the tab is empty, nothing is selected.
- When the selected task is marked as done or reopened, it stays selected and its details stay visible, so the user sees it change to `Closed` (or `Open`) and can undo it at once. It moves to the other tab, so no row in the current tab is highlighted until the user picks one.
- With nothing selected, the details panel shows `No task selected.` (15 px, muted, centred).

The details:

- `Mark as done` calls `onSetDone(id, true)`, `Reopen` calls `onSetDone(id, false)`.
- `TaskBoard` stores nothing itself. It shows `tasks` and reports through `onSetDone`. Once Ben connects it to `useTasks()`, a click changes the tasks and `TaskBoard` shows the new state.

### 3. `onShowAll` for `TaskList`

```tsx
<TaskList tasks={tasks} today={today} onShowAll={onShowAll} />
```

| Prop | Type | Meaning |
|---|---|---|
| `onShowAll` | `() => void`, optional | Called when the user clicks `All tasks`. Without it the link is not shown. |

- `All tasks` sits on the right of the heading, as on screen 01: 14 px, underlined, in normal text colour. It is a button that looks like a link, because there is no web navigation in the app.
- Everything else about `TaskList` stays as it is.

### Both components

Each component fills the place it is put in (full width and height) and must not depend on the size of the window.

## Input and output

- **In:** `tasks` and `setDone` come from `useTasks()` in your own folder.
- **Out:** `setDone` changes the stored tasks. The Home list (`TaskList`) and the calendar already show open tasks only, so a task marked as done leaves them at once, and comes back when it is reopened. You do not need to change the calendar.
- After the merge Ben connects the pieces roughly like this, so keep the names and props exactly as written here:

  ```tsx
  const { tasks, addTask, setDone } = useTasks()
  <TasksPage content={<TaskBoard tasks={tasks} onSetDone={setDone} />} />
  <TaskList tasks={tasks} onShowAll={() => setPage('tasks')} />
  ```

## Not part of this

- Search (screen 09), `Edit`, `Show in calendar`, `Delete`.
- Changing a task's text, date or notes.
- Any change to the calendar, the input formatter or the frame.
- Placing your components into the app. No file outside `src/features/tasks/`.

## Preview and tests

Extend `src/features/tasks/Preview.tsx` so it also shows `TaskBoard` at the size of the content area, 1216 × 624 px, with `SAMPLE_TASKS` and `SAMPLE_TODAY` from `src/shared/sampleData.ts` kept in React state, so that clicking really moves tasks between the tabs. Keep what the preview already shows. Then run `npm run dev` and open `http://localhost:5173/preview.html?feature=tasks`.

Write tests next to your code. At least:

- `setDone(id, true)` sets `done` and `doneAt`, keeps the `id`, the other fields and the order, and survives reading the data from `localStorage` again.
- `setDone(id, false)` sets `done: false` and `doneAt: null` and does not duplicate the task.
- `setDone` with an unknown `id`, or with the state the task already has, changes nothing.
- `TaskBoard` shows the right counts, the open tasks next due first and the closed tasks last closed first.
- Clicking the circle and clicking `Mark as done` / `Reopen` call `onSetDone` with the right `id` and value.
- Clicking a row shows that task in the details, with `Due` for an open task and `Closed on` for a closed one.
- `TaskList` shows `All tasks` only with `onShowAll`, and clicking it calls it.

## Done when

- Every acceptance criterion above is met.
- `npm run lint`, `npm test` and `npm run build` pass.
- On the preview page the Tasks page matches screen 08, apart from the parts marked as not yours.
- The code has comments where a reader would otherwise have to guess.
- Your human has looked at it on the preview page and agrees.
