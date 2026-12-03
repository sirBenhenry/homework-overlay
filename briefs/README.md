# Briefs

A brief says what one branch builds: the user story, the part of the wireframe, what to deliver, and how it connects to the other parts.

Work comes in **rounds**. A round is a set of parts built at the same time, one branch each. When a round is merged, the next part of the backlog becomes the next round, even inside the same sprint.

## Current round: sprint 2, round 1

| Branch | Brief | Folder | Trello cards |
|---|---|---|---|
| `desktop` | [desktop.md](desktop.md) | `electron/` | Schnittstelle zwischen App und Computer, Daten in einer Datei speichern |
| `tasks-2` | [tasks-2.md](tasks-2.md) | `src/features/tasks/` | Aufgabe bearbeiten, Aufgabe löschen, Überfällige Aufgaben |
| `calendar-settings` | [calendar-settings.md](calendar-settings.md) | `src/features/calendar/`, `src/features/timetable/` | Kalender: Datum wählen und Tagesansicht, Fächer bearbeiten und entfernen |
| `applets` | [applets.md](applets.md) | `src/features/applets/` | Applet-Grundgerüst, Taschenrechner |

Sprint 2 has four packages, one per person: desktop, tasks, calendar and settings, applets. Each package keeps its branch name for the whole sprint, so round 2 has the same four branches again, created fresh from `main` with new briefs.

Only the briefs directly in this folder are jobs. An agent finds its brief as `briefs/<branch name>.md`.

## Archive

Finished rounds are in [`archive/`](archive/), one folder per round. They are history: they show what a part was meant to do, but nobody builds from them any more.

The branches of a finished round are deleted and kept as tags named `archive/<round>/<branch>`, so their history is still there: `git log archive/sprint-1-round-1/navbar`.

| Round | Briefs | Branches, now tags |
|---|---|---|
| Sprint 1, round 1 | [navbar](archive/sprint-1-round-1/navbar.md), [tasks](archive/sprint-1-round-1/tasks.md), [calendar](archive/sprint-1-round-1/calendar.md), [input-formatter](archive/sprint-1-round-1/input-formatter.md) | `archive/sprint-1-round-1/navbar`, `…/tasks`, `…/calendar`, `…/input-formatter` |
| Sprint 1, round 2 | [task-status](archive/sprint-1-round-2/task-status.md), [settings](archive/sprint-1-round-2/settings.md), [timetable](archive/sprint-1-round-2/timetable.md) | `archive/sprint-1-round-2/task-status`, `…/settings`, `…/timetable` |

## Starting a new round (Ben)

1. Merge every branch of the round that is finishing into `main`.
2. Move its briefs into a new archive folder named after the sprint and round, and add the archive note at the top of each:

   ```sh
   mkdir -p briefs/archive/sprint-S-round-R
   git mv briefs/<branch>.md briefs/archive/sprint-S-round-R/
   ```

   Picture links in an archived brief go three folders up: `../../../docs/wireframe/parts/...`.
3. Write the new briefs as `briefs/<new branch>.md`, and update the tables here, in `AGENTS.md` ("Find your job") and in the README.
4. Commit this on `main`, then create the new branches from it, so every branch starts with all briefs and all merged code.
5. Archive the old branches: check that each is merged into `main`, tag its last commit, then delete it.

   ```sh
   git merge-base --is-ancestor origin/<branch> main && echo merged
   git tag -a archive/sprint-S-round-R/<branch> origin/<branch> -m "Archived"
   git push origin --tags
   git push origin --delete <branch>
   ```

A new sprint starts with round 1 again: `sprint-2-round-1`.
