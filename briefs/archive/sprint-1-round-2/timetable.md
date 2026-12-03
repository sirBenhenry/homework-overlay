# Brief: timetable

> [!NOTE]
> **Archived.** This is a brief from sprint 1, round 2. The part is built and merged into `main`, and the branch `timetable` has no job any more. It is kept so you can see what this part was meant to do. The current briefs are in [`briefs/`](../../README.md).

| | |
|---|---|
| Sprint | 1, round 2 |
| Branch | `timetable` |
| Your folder | `src/features/timetable/` |
| Trello card | stundenplan hinzufügen (3) |

## What you build

Entering the timetable, and the storage behind it:

1. `useTimetable()`: the user's timetable, kept when the app is closed, handed out as the lessons and subjects the other parts already understand.
2. `TimetableEditor`: the "Edit timetable" screen of the wireframe, where the user adds subjects, places them in the week and sets the lesson times.

Your folder already holds the "Today" panel on Home (`Timetable`, built by Ben). That code is existing code: leave it as it is, and ask your human if you think it needs a change. Ben places the editor into the app and hands your lessons to the "Today" panel and the calendar after the merge. Until then you look at the editor on the preview page.

## User story

### stundenplan hinzufügen

> Als Nutzer möchte ich die Möglichkeit haben, meinen Stundenplan schnell und einfach hinzufügen können, damit ich ihn jederzeit im Overlay ansehen kann und meine Hausaufgaben automatisch den richtigen Fächern zugeordnet werden.

Acceptance criteria:

- Der Stundenplan kann jederzeit im Overlay angezeigt werden. **Your share:** `useTimetable().lessons` is stored and handed out as `Lesson[]`. The "Today" panel and the calendar already show `Lesson[]`; Ben connects them.
- Hausaufgaben werden automatisch dem entsprechenden Fach zugeordnet. **Your share:** `useTimetable().subjects`, the subject names in the user's order. Ben hands them to the add-task box and to the input formatter, which already assigns a subject from the typed text.
- Der Nutzer kann seinen Stundenplan einfach und schnell hinzufügen. **Your share:** the editor: pick a subject, click the slots.

## Your part of the wireframe

The whole wireframe is in `docs/wireframe/` and you may look at all of it. Your part is the whole content area of screen 06.

![Your part of screen 06](../../../docs/wireframe/parts/timetable-edit-timetable.png)

The exact sizes are in `docs/wireframe/source/06-calendar-edit-timetable.html`, inside `<main>`. The script at the bottom shows how picking a subject and clicking a slot works: read it.

**The top line** (screen 06)

- On the left the heading `Edit timetable` (20 px, weight 600) and, 16 px after it on the same baseline, the hint `1. Pick a subject on the right · 2. Click slots to place it · click it again to clear` (14 px, muted).
- On the right two buttons, 8 px apart, 40 px high, padding 0 16 px, 8 px radius, 14 px: `Cancel` (white, 1 px strong outline) and `Save timetable` (dark fill, white text, weight 500).
- 12 px below the top line the two panels begin. They take the remaining height.

**The two panels**

- The week grid on the left takes the remaining width. The subjects panel on the right is 260 px wide. 24 px between them.

**The week grid** (`<section aria-label="Week grid">`)

- Panel: 1 px strong outline, 12 px radius, padding 16 px, 6 px between its lines. If there are more lessons than fit, the rows scroll inside the panel and the day names stay.
- First line, 24 px high, 13 px, weight 600, muted: `Lesson` in a column of 110 px, then `Mon` to `Fri`, each centred in an equal share of the rest, 6 px apart.
- One row per lesson, 48 px high, 6 px between its cells:
  - Left, 110 px: `1. lesson` (12 px, weight 600, normal text colour) above the time `08:20–09:05` (12 px, muted, digits of equal width).
  - Five slot buttons, 48 px high, 8 px radius. A filled slot: fill `--color-fill`, 1 px strong outline, the subject (13 px, weight 600) above the room (11 px, muted). An empty slot: white, 1 px dashed `--color-border` outline, a `+`.
  - The label of a slot for screen readers: `Mon lesson 1: Mathe`, or `Mon lesson 4: empty`.

**The subjects panel** (`<aside aria-label="Subjects">`)

- Panel: 1 px strong outline, 12 px radius, padding 16 px, 6 px between its lines. If it is taller than the place, it scrolls inside itself.
- Heading `Subjects` (16 px, weight 600, 4 px space below).
- One button per subject, 40 px high, padding 0 12 px, 8 px radius: the name on the left (14 px, weight 500), the room on the right (12 px, muted). The picked subject has the fill `--color-fill-active` and a 2 px strong outline, the others are white with a 1 px `--color-border` outline. Each has `aria-pressed`.
- No subjects yet: `No subjects yet.` (14 px, muted) in place of the buttons.
- `+ Add subject`: 40 px high, 4 px space above, white, 1 px dashed strong outline, 8 px radius, 14 px.
- A 1 px `--color-border` line with 8 px space above and 4 px below.
- Heading `Lesson times` (16 px, weight 600) and the button `Edit lesson times` (40 px high, white, 1 px strong outline, 8 px radius, 14 px).

**On this screen, but not yours**

- The header and the navigation bar (`src/app/`, already built).
- The `Edit timetable` buttons that open the editor: one in the calendar (screen 03) and one on the Settings page (screen 12, built on `settings`). Ben connects them after the merge.

## What you deliver

Everything is exported from `src/features/timetable/index.ts`, next to the `Timetable` panel that is already there. `Lesson` and `TimeOfDay` come from `src/shared/types.ts`.

### 1. The data

```ts
interface Subject {
  name: string // e.g. 'Mathe'. Never empty, unique without regard to upper and lower case.
  room: string // e.g. 'R204'. Empty string if there is no room.
}

interface LessonTime {
  start: TimeOfDay // '08:20'
  end: TimeOfDay   // '09:05'
}

interface TimetableData {
  subjects: Subject[]             // in the order the user added them
  times: LessonTime[]             // one entry per lesson of the day, earliest first
  slots: (string | null)[][]      // slots[day][lesson]: day 0 = Monday ... 4 = Friday,
                                  // lesson = index into `times`, value = a subject name or null
}
```

- `slots` always has 5 entries, and each of them has exactly as many entries as `times`.
- A slot holds the name of a subject from `subjects`, or `null` when it is free.

`EMPTY_TIMETABLE` is what a user starts with: no subjects, no lessons placed, and these nine lesson times, the ones from the wireframe:

`08:20–09:05`, `09:10–09:55`, `10:15–11:00`, `11:05–11:50`, `11:55–12:40`, `13:15–14:00`, `14:05–14:50`, `15:05–15:50`, `15:55–16:40`

### 2. `lessonsFrom()`

```ts
function lessonsFrom(timetable: TimetableData): Lesson[]
```

- One `Lesson` per filled slot: `weekday` is day + 1, `start` and `end` come from `times`, `subject` is the name, `room` the subject's room.
- Two lessons in a row with the same subject stay two entries. The calendar merges them itself, and the "Today" panel shows them separately, as in the wireframe.
- Ordered by weekday, then by start time.
- Test it with the wireframe's timetable: entered in your data shape, it must give exactly `SAMPLE_LESSONS` from `src/shared/sampleData.ts`.

### 3. `useTimetable()`

```ts
function useTimetable(): {
  timetable: TimetableData
  lessons: Lesson[]      // lessonsFrom(timetable)
  subjects: string[]     // the subject names, in the user's order
  saveTimetable: (timetable: TimetableData) => void
}
```

- It works in any component, with no provider around the app. All components that call it see the same timetable and update together, the way `useTasks()` in `src/features/tasks/useTasks.ts` does it. Look at that file.
- `lessons` and `subjects` stay the same arrays until the timetable changes, so components that get them do not render again for nothing.
- The timetable is kept in `localStorage` under the key `homework-overlay.timetable`. After a reload it is the same as before.
- Nothing stored, or data that cannot be read or does not fit the rules in 1: `EMPTY_TIMETABLE`, and the app does not crash.

### 4. `TimetableEditor`

```tsx
<TimetableEditor timetable={timetable} onSave={saveTimetable} onCancel={closeEditor} />
```

| Prop | Type | Meaning |
|---|---|---|
| `timetable` | `TimetableData` | What the editor starts with. |
| `onSave` | `(timetable: TimetableData) => void` | Called once with the changed timetable when the user clicks `Save timetable`. |
| `onCancel` | `() => void` | Called when the user clicks `Cancel`. |

The editor works on its own copy. Nothing is stored until `Save timetable`. `Cancel` throws the changes away. The editor stores nothing itself.

Placing subjects:

- The first subject is picked when the editor opens. Clicking a subject picks it.
- Clicking a slot that does not hold the picked subject puts the picked subject there, also over another subject. Clicking a slot that holds the picked subject clears it. This is what the wireframe's script does.
- With no subject picked (there are none yet), clicking a slot does nothing.

Adding a subject:

- `+ Add subject` is replaced, in the same place, by a small form: `Name` and `Room (optional)`, each a 36 px field with a 1 px strong outline and 8 px radius, and the buttons `Add` (dark) and `Cancel`.
- Spaces at the ends are removed. The name must not be empty and must not be the name of another subject (upper and lower case do not count). Otherwise a short message in muted 13 px text says why, and nothing is added.
- `Add` (or Enter) adds the subject at the end of the list, picks it and shows the `+ Add subject` button again. `Cancel` or Esc only shows the button again.

Editing the lesson times:

- `Edit lesson times` switches the grid's left column into edit mode, and the button reads `Done`.
- In edit mode each row shows two time fields (`<input type="time">`, start and end) in place of the text, and a small `×` button that removes the lesson. Below the last row a button `+ Add lesson`, as wide as the left column.
- `+ Add lesson` adds a lesson at the end. It starts 5 minutes after the end of the last lesson and lasts 45 minutes. With no lessons left, it is `08:00–08:45`.
- Removing a lesson also removes everything placed in that row, on all five days. The rows below move up, and their numbers follow.
- A lesson whose end is not after its start, or that starts before the previous one ends, gets a strong outline in a darker colour on its fields, and `Save timetable` is disabled until it is fixed.
- `Done` leaves edit mode. The time fields are not a separate save: they are part of the editor's copy like everything else.

The component fills the place it is put in (full width and height) and must not depend on the size of the window.

## Input and output

- **In:** `timetable` from `useTimetable()` in your own folder.
- **Out:** `lessons` (`Lesson[]`) for the "Today" panel and the calendar, and `subjects` (`string[]`) for the add-task box and the input formatter.
- After the merge Ben connects the pieces roughly like this, so keep the names and props exactly as written here:

  ```tsx
  const { timetable, lessons, subjects, saveTimetable } = useTimetable()
  <Timetable lessons={lessons} />
  <Calendar tasks={tasks} lessons={lessons} />
  <AddTask parse={parse} subjects={subjects} onAdd={addTask} />
  <TimetableEditor timetable={timetable} onSave={saveTimetable} onCancel={closeEditor} />
  ```

- **Subject names and abbreviations:** the input formatter assigns a subject when a typed abbreviation stands for it. The built-in ones stand for `Englisch`, `Mathe`, `Deutsch`, `Französisch`, `Informatik` and `Wirtschaft`. A subject with another name gets an abbreviation when the user adds one in the abbreviation editor. Nothing for you to build here, but it is why subject names matter.

## Not part of this

- Renaming or removing a subject, and changing its room after adding it. Not in the wireframe. Tell your human if you think the editor is not usable without it.
- Saturday and Sunday, and timetables that change every week (A/B weeks).
- The `Edit timetable` buttons in the calendar and in the settings, and showing the editor in the app.
- Any change to the `Timetable` panel, the calendar or the task parts.
- Placing your component into the app. No file outside `src/features/timetable/`.

## Preview and tests

Extend `src/features/timetable/Preview.tsx` so it also shows `TimetableEditor` at the size of the content area, 1216 × 624 px. Give it two starting points to switch between: `EMPTY_TIMETABLE` and the wireframe's timetable. Show what `onSave` received below it, or connect it to `useTimetable()` and show the `Timetable` panel with the saved lessons next to it. Keep what the preview already shows. Then run `npm run dev` and open `http://localhost:5173/preview.html?feature=timetable`.

Write tests next to your code. At least:

- `lessonsFrom` on the wireframe's timetable gives exactly `SAMPLE_LESSONS`.
- `useTimetable()` starts with `EMPTY_TIMETABLE`, keeps a saved timetable after reading `localStorage` again, and falls back to `EMPTY_TIMETABLE` for unreadable data or `slots` of the wrong size.
- Picking a subject and clicking a slot places it. Clicking it again clears it. Clicking a slot with another subject replaces it.
- Adding a subject: it appears, is picked, and an empty name or a name that exists already is refused.
- Removing a lesson removes its row on all days. A lesson that ends before it starts disables `Save timetable`.
- `Save timetable` calls `onSave` once with the changes. `Cancel` calls `onCancel` and not `onSave`.

## Done when

- Every acceptance criterion above is met, with the share written there.
- `npm run lint`, `npm test` and `npm run build` pass.
- On the preview page the editor matches screen 06.
- The code has comments where a reader would otherwise have to guess.
- Your human has looked at it on the preview page and agrees.
