# Wireframe

The wireframe decides how every part of the app looks. It shows the app window at 1280 × 800.

Everyone has the whole wireframe and may use all of it. Which part of it you build is described in your brief, under "Your part of the wireframe".

| Path | What it is |
|---|---|
| `wireflow.html` | The original file with all 12 screens. Open it in a browser. |
| `screens/` | One picture per screen. |
| `source/` | The markup of each screen. The `style` attributes hold the exact sizes, spacing and colours. |
| `parts/` | Screens with one branch's part marked, named `<branch>-<screen>.png`. The briefs show them, the archived ones too. |

## The screens

| # | Screen | Built |
|---|---|---|
| 01 | Home | Sprint 1, round 1: frame (`navbar`), "Upcoming tasks" and "Add task" (`tasks`), "Today" panel (Ben). Round 2: the `All tasks` link (`task-status`). |
| 02 | Home after typing a task and pressing Enter | Sprint 1, round 1: the "New task" dialog (`tasks`), the values in it (`input-formatter`). |
| 03 | Calendar, 2 weeks + weekend | Sprint 1: `calendar`. Sprint 2, round 1: jump to date and `Edit timetable` (`calendar-settings`). |
| 04 | Calendar, jump to date | Sprint 2, round 1: `calendar-settings`. |
| 05 | Calendar, day view | Sprint 2, round 1: `calendar-settings`. |
| 06 | Calendar, edit timetable | Sprint 1, round 2: `timetable`. |
| 07 | Calendar, weekend view | Sprint 2, round 1: `calendar-settings`. |
| 08 | Tasks | Sprint 1, round 2: list, tabs, details, mark as done and reopen (`task-status`). Sprint 2, round 1: `Edit` and `Delete` (`tasks-2`). Search and `Show in calendar` come in round 2. |
| 09 | Tasks, search open | Not built yet. |
| 10 | Applets | Sprint 2, round 1: `applets`. |
| 11 | Applet: calculator | Sprint 2, round 1: `applets`. |
| 12 | Settings | Sprint 1, round 2: Overlay group and Timetable row (`settings`). Reminders, Language and About are not built yet. |

Screens 04 and 09 are screens 03 and 08 in another state (date picker open, search for "eng"). Their source files only point to 03 and 08.

## The frame

Every screen has the same frame:

- **Header** at the top, 56 px high: page title, the hint `[SHORTCUT] opens / closes the overlay`, and the clock on the right.
- **Content area**: 32 px from the left and right edge, starts 72 px from the top, ends 104 px above the bottom. At 1280 × 800 that is 1216 × 624 px.
- **Navigation bar**: centred, 16 px above the bottom edge, with Calendar, Tasks, Home, Applets, Settings.

## Reading the source files

The source files come from a design tool. They are a description of the look, not code to copy: rebuild what they show in React, with CSS modules and the variables from `src/shared/base.css`.

- `{{name}}` is a value filled in by the script at the bottom of the file.
- `<sc-for list="{{rows}}" as="r">` repeats its content once per entry. `<sc-if value="{{open}}">` shows its content only when the value is true.
- `sc-camel-view-box` means `viewBox`, `sc-camel-on-click` means `onClick`, and so on.
- The script at the bottom holds the example data and shows how positions are calculated, for example where a lesson sits on the hour scale. The same example data is in `src/shared/sampleData.ts`.
- The font is IBM Plex Sans. The project already includes it.
