# Brief: calendar-settings

| | |
|---|---|
| Sprint | 2 |
| Branch | `calendar-settings` |
| Your folders | `src/features/calendar/`, `src/features/timetable/`, `src/features/settings/` |
| Trello cards | Kalender: Datum wählen und Tagesansicht (2 · L), Fächer bearbeiten und entfernen (3 · S), Notifications (3 · M), Daten sichern und wiederherstellen (2 · S), Über die App (2 · S) |

## What you build

1. The rest of the calendar: jumping to a date, the day view, the weekend view, the `Edit timetable` button, and opening the calendar at a given day.
2. Subjects in the timetable editor can be renamed, given another room, or removed.
3. Reminders: a system notification about tasks that are due, and the `Reminders` setting.
4. The `About` group on the Settings page, with the version, feedback, and saving and restoring all data (backup).
5. The settings `Open / close shortcut` and `Start with computer` really reach the computer.

Do them in this order. 1 and 2 first.

All three folders already hold code from sprint 1 (`Calendar`, `Timetable`, `TimetableEditor`, `useTimetable`, `SettingsPanel`, `useSettings`). That is existing code (AGENTS.md, commandment 5). Change in it what this brief asks for. Ask before you change anything else.

You do not put anything into the app. Ben passes the new props in `src/app/App.tsx` after the merge.

## User stories

### Kalender: Datum wählen und Tagesansicht

> Als Nutzer will ich im Kalender zu einem beliebigen Datum springen und einen einzelnen Tag genauer ansehen können, damit ich weiter vorausplanen kann.

Acceptance criteria (written for this sprint):

- Über den Datumsbereich kann man ein Jahr, einen Monat und einen Tag wählen. Der Kalender springt in die Woche dieses Tages (Screen 04).
- Ein Klick auf einen Tag öffnet die Tagesansicht mit Lektionen, fälligen und kommenden Aufgaben (Screen 05).
- Ein Klick auf das Wochenende öffnet die Wochenendansicht (Screen 07).
- Der Knopf «Edit timetable» öffnet den Stundenplan-Editor (Screens 03, 05).
- Der Kalender kann direkt bei einem bestimmten Tag geöffnet werden (für «Show in calendar» auf der Aufgabenseite).

### Fächer bearbeiten und entfernen

> Als Nutzer möchte ich ein Fach umbenennen, seinen Raum ändern oder es entfernen können, damit ich Fehler korrigieren kann und mein Stundenplan nach einem Semesterwechsel stimmt.

Acceptance criteria:

- Name und Raum eines Fachs können im Stundenplan-Editor geändert werden.
- Ein umbenanntes Fach ändert sich überall im Stundenplan.
- Ein entferntes Fach verschwindet aus allen Lektionen, nach einer Rückfrage.
- Bestehende Aufgaben behalten ihren Fachnamen.

### Notifications

> Als Nutzer möchte ich an anstehende Fristen erinnert werden, indem ich eine Pop-up-Benachrichtigung erhalte.

Acceptance criteria (written for this sprint):

- Die Benachrichtigung kommt früh genug, damit man reagieren kann: am Vorabend um 18:00 oder am Morgen um 07:00, wie in den Einstellungen gewählt, oder gar nicht.
- Die Aufgaben (Titel, Fach, bei einer einzelnen Aufgabe auch die Notizen) stehen in der Benachrichtigung.
- Lief die App zur Erinnerungszeit nicht, kommt die Erinnerung, sobald sie läuft, am selben Tag.

### Daten sichern und wiederherstellen

> Als Nutzer möchte ich meine Aufgaben, meinen Stundenplan und meine Einstellungen in eine Datei exportieren und wieder importieren können, damit ich nichts verliere, wenn ich den Computer wechsle.

Acceptance criteria:

- Alle Daten können in eine Datei exportiert werden.
- Ein Import stellt alles wieder her.
- Vor dem Überschreiben bestehender Daten fragt die App nach.

### Über die App

> Als Nutzer möchte ich in den Einstellungen sehen, welche Version ich habe, und von dort meine Daten sichern können, damit ich bei Problemen weiss, was ich melden muss.

Acceptance criteria:

- Die Gruppe «About» zeigt Name und Versionsnummer der App.
- Von hier aus können die Daten exportiert und importiert werden (Story «Daten sichern und wiederherstellen»).
- Es steht, wie man Feedback gibt, ohne Link ins Internet.

## Your part of the wireframe

The whole wireframe is in `docs/wireframe/` and you may look at all of it. Your parts are on screens 03, 04, 05, 07 and 12. The two-week grid and most of the Settings page were built in sprint 1.

### Screen 03: the week view, what is new

![Your part of screen 03](../docs/wireframe/parts/calendar-settings-calendar-2-weeks.png)

- The range text (`21 Sep – 4 Oct 2026`) becomes a button: 40 px high, padding 0 12 px, 1 px strong outline, 8 px radius, 20 px, weight 600, with a ▾ chevron (16 px) 12 px after the text. `aria-label="Jump to a date"`, `aria-expanded` while the popup is open.
- `Edit timetable` on the far right of the toolbar: 40 px high, padding 0 16 px, 2 px strong outline, 8 px radius, 15 px, weight 600, a pencil icon of 16 px, 8 px before the text.
- Every weekday cell opens the day view of that day. Every weekend cell opens the weekend view. Make the whole cell clickable (a button or a click with keyboard support: Enter and Space), with a visible focus ring.

### Screen 04: jump to date

![Your part of screen 04](../docs/wireframe/parts/calendar-settings-jump-to-date.png)

The exact sizes are in `docs/wireframe/source/03-calendar-2-weeks.html`, in `<section role="dialog" aria-label="Jump to date">`.

- A popup of 400 px, below the range button (48 px from the top of the calendar, 96 px from the left), 2 px strong outline, 12 px radius, 16 px padding, 12 px gaps, and a shadow.
- Top: `Jump to date` (15 px, weight 600) on the left. On the right, `‹` year `›` (32 × 32 px buttons, `Previous year` / `Next year`, 1 px `--color-border` outline, 6 px radius).
- 12 month buttons in 6 columns (32 px high, 6 px gaps). The chosen month has a dark fill and white text.
- A line, then `Mo Tu We Th Fr Sa Su` (12 px, weight 600, muted), then the days of the chosen month in 7 columns, Monday first (32 px high, 4 px gaps).
- Days that the calendar shows right now have a `--color-fill-active` fill. Today has a 2 px strong outline.
- Bottom: `Grey = currently shown · pick a day to jump` (12 px, muted) and `Close` (32 px high).
- It opens on the month and year of the first shown day. Picking a day closes the popup and shows the two weeks that start with the Monday of that day's week. `Close`, `Esc` and a click outside close it without a change.

### Screen 05: the day view

![Your part of screen 05](../docs/wireframe/parts/calendar-settings-calendar-day.png)

The exact sizes are in `docs/wireframe/source/05-calendar-day.html`.

- Toolbar, left: `Back to weeks` (40 px high, 2 px strong outline, a ← arrow and a calendar icon), `‹` `›` (40 × 40 px, `Previous day` / `Next day`), and the title, for example `Wednesday, 23 September 2026` (20 px, weight 600). Right: `Edit timetable` as on screen 03.
- Below, two panels next to each other, 24 px apart. Both have a 1 px strong outline, 12 px radius and 16 px × 20 px padding:
  - **Left, `Day schedule`:** hour lines from 08:00 to 17:00 (labels 48 px wide, 12 px, muted; 1 px `--color-line` lines). The lessons of that weekday as blocks from their start to their end (from 64 px on the left, `--color-fill`, 8 px radius, 14 px): `Mathe · R204` on the left, `08:20–09:05` on the right (13 px, muted). If the day is today: the running lesson has a 2 px strong outline, and the `NOW` marker (as in the week view, a 2 px dashed line) is at the current time.
  - **Right, `Tasks for this day`, 340 px wide:** `Due this day` (16 px, weight 600), then the open tasks due that day as cards. If there are none, a dashed box says `Nothing due today.` for today and `Nothing due this day.` for other days. Then `Coming up`: the next 5 open tasks due after that day, earliest first, as cards. A card has a 1 px `--color-border` outline, 8 px radius, 8 px × 12 px padding, the title (15 px, weight 500), the subject below it (13 px, muted), and on the right the date as in `TaskList` (`Tomorrow`, `Fri 25.09.`, counted from today). If a task has a time, it goes after the date. The cards are not buttons.
- `‹` / `›` go one day back or forward. From a Friday, `›` opens the weekend view. From a Monday, `‹` opens the weekend before.

### Screen 07: the weekend view

![Your part of screen 07](../docs/wireframe/parts/calendar-settings-calendar-weekend.png)

The exact sizes are in `docs/wireframe/source/07-calendar-weekend.html`.

- Toolbar as in the day view, with `Previous weekend` / `Next weekend` and the title `Weekend · 26–27 September 2026`. Over the end of a month: `Weekend · 31 October – 1 November 2026`.
- Two panels of equal width, Saturday and Sunday, 24 px apart, each with: the day (`Saturday 26.09.`, 17 px, weight 600) and on the right the chip `No lessons` (12 px, muted, 1 px dashed `--color-border`, 6 px radius). Then a due line, 36 px high, 8 px radius. Then hour lines from 08:00 to 20:00.
- The due line: `Due` (weight 600) and the open tasks due that day (titles with their subjects, `Read chapter 3 · Deutsch`, several joined with `, ` and cut off with `…` when too long), with a 1 px strong outline. If none are due: `Due Nothing due` with a dashed `--color-border` outline.
- **Sunday also looks ahead:** if nothing is due on Sunday but something is due on Monday, Sunday's line says `Due Monday` and the Monday tasks (as in the wireframe). If something is due on both, Sunday shows its own tasks.
- `‹` / `›` go one weekend back or forward.

`Back to weeks` in the day and weekend view shows the two weeks that were shown before. If there were none (the calendar was opened at a day), it shows the two weeks that start with the week of that day.

### Subjects in the timetable editor (not in the wireframe)

Screen 06 shows the subject list on the right of the editor, but no way to change a subject. Build it like this, in the look of the existing `+ Add subject` form:

- Every subject row gets a small `Edit` button on the right (13 px, muted, appears on hover and on keyboard focus, and is always visible on the picked subject). `aria-label="Edit Mathe"`.
- `Edit` turns the row into the same fields as `+ Add subject` (name, room), filled in, with `Save`, `Remove` and `Cancel`.
- Name: required, and unique without regard to upper and lower case, except for the subject itself. The same rules and messages as when adding.
- `Save` changes the subject in the draft. A new name replaces the old one in every slot. If it was the picked subject, it stays picked.
- `Remove` asks first, in the same place: `Remove Mathe? It is in 6 lessons.` (or `It is in no lesson.`) with `Cancel` and `Remove`. `Remove` takes the subject out of the list and empties every slot that held it. The picked subject becomes the first one in the list, or none.
- Everything happens in the draft: only `Save timetable` keeps it, and `Cancel` (top right) throws it away, as with all other changes in the editor.
- Tasks are not touched. A task keeps the subject name it had.

### Screen 12: Settings, what is new

![Screen 12](../docs/wireframe/screens/12-settings.png)

The exact sizes are in `docs/wireframe/source/12-settings.html`. The Overlay group and the Timetable row exist. New:

- **`Reminders`** in the `School` group, after `Timetable`: `When to remind about tasks due`, and on the right a select (36 px high, padding 0 10 px, 1 px strong outline, 8 px radius, 14 px, `aria-label="Reminder time"`) with `Day before, 18:00` (the default), `Morning of, 07:00` and `Off`. The `School` group is now always shown; only its `Timetable` row still depends on `onEditTimetable`.
- **`General`** group after `School`, with the row `About`: `Version, feedback, data export`, and `Open` on the right (36 px high, like `Change`).
- **Not this sprint:** the `Language` row. Leave it out.

**Not in the wireframe, but yours:**

- **The About group open.** `Open` turns into `Close`, and below the row, in the same group, with the row's padding:
  - `Homework Overlay` (15 px, weight 600) and `Version 0.0.0` (14 px, muted; the number is `desktop.version`, which says `preview` on the preview page).
  - `Feedback`: the text `Found a bug or have an idea? Tell the team who made the app, and say which version you have.` (14 px). No link, no e-mail address.
  - `Your data`: `Saves your tasks, timetable, abbreviations, settings and applets into one file, and brings them back from it.` (13 px, muted), then the buttons `Export data…` and `Import data…` (like `Change`), 8 px apart.
- **Messages** after the buttons, 13 px: `Backup saved.` after a save, `This file is not a Homework Overlay backup.` after a wrong file.
- **Import confirmation.** Before anything is overwritten, the buttons are replaced by the question `Replace your data with the backup from 9.12.2026? What you entered since then is lost.` with `Cancel` and `Replace` (dark fill, white text), the same pattern as `Reset settings`.
- **Shortcut refused.** If the computer refuses the shortcut, a line under the shortcut row (13 px): `This key combination is used by another program. Pick another one.`

**On these screens, but not yours**

- The header and the navigation bar (`src/app/`), including the shortcut hint in the header.
- Clicking a task card to open it on the Tasks page. The cards are not links.
- The `Language` row (sprint 3).

## What you deliver

### 1. `Calendar`

```tsx
<Calendar
  tasks={tasks}
  lessons={lessons}
  onEditTimetable={openTimetableEditor}
  initialDay="2026-09-23"
/>
```

| Prop | Type | Meaning |
|---|---|---|
| `tasks`, `lessons`, `today`, `now` | as before | unchanged |
| `onEditTimetable` | `() => void`, optional | Called when the user clicks `Edit timetable`. Without it the button is not shown. |
| `initialDay` | `IsoDate`, optional | When the calendar first appears, it opens at this day: the day view for a weekday, the weekend view for a Saturday or Sunday. Without it, the two weeks from today's week, as now. It is read only when the calendar appears. To open another day later, Ben gives the calendar a new `key`. |

The calendar stores nothing itself. Which view and which day it shows is its own state, and it is lost when the page changes. That is fine.

### 2. `TimetableEditor`

The props stay the same. Only the subject list changes, as described above.

Put the rename and remove logic into `timetableData.ts`, next to the other functions there, so it can be tested without rendering:

```ts
function renameSubject(timetable: TimetableData, oldName: string, subject: Subject): TimetableData
function removeSubject(timetable: TimetableData, name: string): TimetableData
```

### 3. Settings: the new field

`Settings` in `settings.ts` gets `reminders: 'dayBefore' | 'morning' | 'off'`, default `'dayBefore'`. `settingsFromUnknown` reads it like the other fields, so stored settings without it get the default. `Reset settings` resets it too; change its question to `Reset the shortcut, "Start with computer" and reminders to their defaults?`.

`SettingsPanel` gets one new prop, and shows the Reminders row and the About group as described above:

| Prop | Type | Meaning |
|---|---|---|
| `settings`, `onChange`, `onReset`, `onEditTimetable`, `abbreviations` | as before | unchanged. A new reminder choice comes through `onChange({ reminders })`. |
| `shortcutRefused` | `boolean`, optional | When `true`, the line `This key combination is used by another program…` is shown under the shortcut row. |

### 4. `useApplySettings`

```ts
function useApplySettings(settings: Settings): { shortcutRefused: boolean }
```

Ben calls it once, in `App`. It passes the settings on to the computer through `desktop` from `src/shared/desktop.ts`:

- when it first runs, and whenever `settings.shortcut` changes: `desktop.setShortcut(settings.shortcut)`. `shortcutRefused` is `true` while the last call resolved `false`.
- when it first runs, and whenever `settings.startWithComputer` changes: `desktop.setStartWithComputer(settings.startWithComputer)`.

The desktop side is built at the same time by the `desktop` branch. On your branch, and on the preview page, `desktop` is the stand-in, which logs the calls: that is how you check them.

### 5. `useReminders`

```ts
function useReminders(tasks: Task[], when: Settings['reminders']): void
```

Ben calls it once, in `App`, with all tasks. The page keeps running while the overlay is hidden, so the reminders come from here, through `desktop.notify`.

- `'dayBefore'`: at 18:00, one notification about the open tasks due **tomorrow**.
- `'morning'`: at 07:00, one notification about the open tasks due **today**.
- `'off'`: none. No tasks due: no notification.
- Check once a minute (a timer). If the app was not running, or the computer was asleep, at the reminder time, remind at the next check on the same day, until midnight. Never twice for the same day: keep the day of the last reminder through `loadData` / `saveData` under `homework-overlay.reminders`.
- The text: title `1 task due tomorrow`, `3 tasks due tomorrow`, `2 tasks due today`. Body: one line per task, `Exercise 2 · Englisch` (only the title when there is no subject). For a single task, its notes follow on the next line (at most 120 characters, cut with `…`). More than 4 tasks: the first 3 and `and 2 more`.
- Put the decision into a pure function that the hook calls every minute, so it can be tested without timers:

  ```ts
  function reminderFor(now: Date, tasks: Task[], when: Settings['reminders'], lastReminded: IsoDate | null): DesktopNotification | null
  ```

### 6. Backup

Put it into `backup.ts`, using `desktop.storage` from `src/shared/desktop.ts` (it has `keys()`, `read` and `write`):

- **Export** collects every key from `desktop.storage.keys()` that starts with `homework-overlay.`, with its string, into one JSON file:

  ```json
  { "app": "homework-overlay", "backupVersion": 1, "exportedAt": "2026-12-09T13:00:00.000Z", "data": { "homework-overlay.tasks": "[...]" } }
  ```

  and hands it to `desktop.saveTextFile({ suggestedName: 'homework-overlay-backup-2026-12-09.json', content })`, with today's date (`todayIso()`).
- **Import** calls `desktop.openTextFile()`. `null` means the user cancelled: nothing happens. A file that is not valid JSON of the shape above (wrong `app`, `data` not an object of strings) is refused with the message. A valid one is confirmed first (see above, with the date of `exportedAt`). `Replace` writes every key of `data` that starts with `homework-overlay.` through `desktop.storage.write`, and then reloads the page (`window.location.reload()`), so every part reads its data again. Keys that are not in the backup stay as they are.
- Pure functions for the tests: `createBackup(read: (key: string) => string | null, keys: string[], now: Date): string` and `parseBackup(text: string): Backup | null`.

### Esc

In the app window, an Esc that no part uses hides the overlay. So wherever your parts use Esc (the jump-to-date popup, the timetable editor, recording a shortcut, the confirmations), call `event.preventDefault()` on that key event. The frame then leaves the overlay open. The timetable editor and the shortcut recording already use Esc: add it there too.

## Input and output

- **In:** `tasks` and `lessons` as before. `onEditTimetable` comes from Ben, so in your preview use `() => console.log('edit timetable')`.
- **Out:** the changed timetable, through `onSave` as before. Subjects in the add-task box follow by themselves, because they come from `useTimetable()`.
- After the merge Ben connects it roughly like this. Keep the names and props exactly as written here:

  ```tsx
  <CalendarPage content={<Calendar key={calendarDay} tasks={tasks} lessons={lessons} onEditTimetable={openEditor} initialDay={calendarDay} />} />

  const { settings, updateSettings, resetSettings } = useSettings()
  const { shortcutRefused } = useApplySettings(settings)
  useReminders(tasks, settings.reminders)
  <SettingsPanel settings={settings} onChange={updateSettings} onReset={resetSettings} onEditTimetable={…} abbreviations={…} shortcutRefused={shortcutRefused} />
  ```

  Export `useApplySettings` and `useReminders` from `src/features/settings/index.ts`. `tasks` come from `useTasks()` in the tasks folder: do not import it. In your preview, use the sample tasks from `src/shared/sampleData.ts`.

## Not part of this

- `Show in calendar` on the Tasks page: that is the tasks branch. You only provide `initialDay`.
- The shortcut itself, the tray and the autostart: the `desktop` branch builds them behind `desktop`. You only call them.
- The `Language` row and anything else on the Settings page not named here (sprint 3).
- The hint `[SHORTCUT] opens / closes the overlay` in the header: Ben does it.
- Changing tasks from the calendar, or dragging lessons.
- Lessons on Saturday or Sunday (the timetable has only Monday to Friday).
- Placing anything into the app. No file outside your three folders.

## Preview and tests

Extend `src/features/calendar/Preview.tsx`: the calendar with the sample tasks and lessons from `src/shared/sampleData.ts`, a fixed `today` and `now` like the wireframe (Wednesday 23.09.2026, 11:10), and `onEditTimetable`. Add a second calendar, or a switch, with `initialDay` set to a Saturday. Extend the timetable preview so you can try renaming and removing. Extend the settings preview with the new rows, the About group and a button that triggers a reminder now. Open `?feature=calendar`, `?feature=timetable` and `?feature=settings`.

Write tests next to your code. At least:

- Jump to date: open it, pick a month and a day, and the calendar shows the two weeks from that week. `Esc` closes it without a change. Next and previous year change the year.
- Clicking a weekday opens its day view, with its lessons, the tasks due that day and up to 5 coming tasks. A day with nothing due says so.
- `Next day` from Friday opens the weekend view. `Previous day` from Monday opens the weekend before. `Back to weeks` returns to the weeks shown before.
- Weekend view: the due lines, including Sunday's `Due Monday`.
- `initialDay` on a weekday opens the day view, and on a Sunday the weekend view.
- `Edit timetable` calls `onEditTimetable`, and is missing without it.
- `renameSubject` renames in `subjects` and in every slot. `removeSubject` removes it and empties its slots. Neither changes the timetable it was given.
- In the editor: rename a subject (the grid shows the new name). A duplicate name is refused. `Remove` asks first and empties the slots. `Cancel` of the editor keeps the old timetable.
- Settings: stored settings without `reminders` read as `'dayBefore'`. The select changes it through `onChange`. Reset resets it.
- `useApplySettings` calls `setShortcut` and `setStartWithComputer` at first and on a change, and not again when nothing changed. A refused shortcut gives `shortcutRefused: true` and the panel shows the line.
- `reminderFor`: day before at 18:00 and at 21:00 (catch-up) gives the tasks due tomorrow. At 17:59 nothing. Not twice on the same day. Done tasks are left out. `'off'` gives nothing. The texts for 1 task with notes, 3 tasks, and more than 4.
- Backup: `createBackup` takes only `homework-overlay.` keys. `parseBackup` refuses a wrong file and accepts a good one. Import asks first, `Cancel` writes nothing, `Replace` writes the keys and reloads (replace `window.location.reload` with a spy in the test).
- About shows the version from `desktop.version`.
- Keep every existing test passing.

## Done when

- Every acceptance criterion above is met.
- `npm run lint`, `npm test` and `npm run build` pass.
- On the preview page the calendar matches screens 03, 04, 05 and 07, and the Settings page matches screen 12, apart from the parts marked as not yours.
- The code has comments where a reader would otherwise have to guess.
- Your human has looked at it on the preview page and agrees.
