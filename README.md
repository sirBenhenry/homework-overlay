<div align="center">

<img src=".github/readme/banner.svg" alt="homework-overlay: your homework, laid over the screen" width="100%">

<br><br>

<img src="https://img.shields.io/badge/Electron-45-1f1f1f?style=for-the-badge&logo=electron&logoColor=white" alt="Electron 45">
<img src="https://img.shields.io/badge/React-19-1f1f1f?style=for-the-badge&logo=react&logoColor=white" alt="React 19">
<img src="https://img.shields.io/badge/TypeScript-7-1f1f1f?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript 7">
<img src="https://img.shields.io/badge/Vite-8-1f1f1f?style=for-the-badge&logo=vite&logoColor=white" alt="Vite 8">
<img src="https://img.shields.io/badge/Vitest-5-1f1f1f?style=for-the-badge&logo=vitest&logoColor=white" alt="Vitest 5">

<br><br>

<table>
  <tr>
    <td width="33%"><img src="docs/wireframe/screens/01-home.png" alt="Home screen"></td>
    <td width="33%"><img src="docs/wireframe/screens/03-calendar-2-weeks.png" alt="Two-week calendar"></td>
    <td width="33%"><img src="docs/wireframe/screens/08-tasks.png" alt="Task list"></td>
  </tr>
  <tr>
    <td align="center"><sub><b>Home</b></sub></td>
    <td align="center"><sub><b>Calendar</b></sub></td>
    <td align="center"><sub><b>Tasks</b></sub></td>
  </tr>
</table>

</div>

## Sprint 1, round 2

Round 1 is built and merged, so the rest of the sprint backlog is split into a second round. Three parts, built at the same time. One branch, one folder and one brief each.

<table>
  <tr>
    <td width="33%" valign="top">
      <img src="docs/wireframe/parts/task-status-tasks.png" alt="The task-status part of the wireframe">
      <br>
      <b><code>task-status</code></b>
      <br>
      <sub>Mark tasks as done and reopen them, the Tasks page</sub>
      <br>
      <sub><a href="briefs/task-status.md">Brief</a> &nbsp;·&nbsp; <code>src/features/tasks/</code></sub>
    </td>
    <td width="33%" valign="top">
      <img src="docs/wireframe/parts/settings-settings.png" alt="The settings part of the wireframe">
      <br>
      <b><code>settings</code></b>
      <br>
      <sub>Settings page, saved settings, reset</sub>
      <br>
      <sub><a href="briefs/settings.md">Brief</a> &nbsp;·&nbsp; <code>src/features/settings/</code></sub>
    </td>
    <td width="33%" valign="top">
      <img src="docs/wireframe/parts/timetable-edit-timetable.png" alt="The timetable part of the wireframe">
      <br>
      <b><code>timetable</code></b>
      <br>
      <sub>Enter the timetable: subjects, slots, lesson times</sub>
      <br>
      <sub><a href="briefs/timetable.md">Brief</a> &nbsp;·&nbsp; <code>src/features/timetable/</code></sub>
    </td>
  </tr>
</table>

Round 1 (frame, tasks, calendar, input formatter) is finished and merged. Its briefs are in the [archive](briefs/README.md#archive).

## Getting started

```sh
git clone https://github.com/sirBenhenry/homework-overlay.git
cd homework-overlay
git switch <your branch>   # task-status, settings or timetable
npm install
npm run app                # first run downloads Electron, about 100 MB
```

Then read your brief and start your agent in this folder. It finds its job from the branch name.

## How it fits together

<img src=".github/readme/how-it-fits.svg" alt="Three branches, one folder each. Your agent commits, you push and open a pull request, Ben merges into main and places the parts into the app." width="100%">

> [!IMPORTANT]
> Something unclear or missing in your brief? Ask Ben. Do not let your agent guess.

## Handing in your part: a pull request into `main`

**1. Check it.** Your agent goes through "Done when" in your brief and runs `npm run lint`, `npm test` and `npm run build`. You look at your part on the preview page and read the whole diff:

```sh
git diff main...HEAD
```

**2. Push your branch.**

```sh
git push -u origin <your branch>   # later pushes: just git push
```

**3. Open the pull request.** On the [repo page](https://github.com/sirBenhenry/homework-overlay), click **Compare & pull request** in the yellow bar that appears after your push. No bar? Go to **Pull requests → New pull request** and pick:

| base | compare |
|---|---|
| `main` | your branch |

**4. Fill it in.** Give it a short title like `Add the two-week calendar`. The description is a template with three questions: what changed, how it was checked (paste what lint, test and build printed), and anything the reviewer should know. Tick the three boxes at the bottom only if they are true.

**5. Click Create pull request.** Ben reviews it. Do not merge it yourself.

**6. Changes asked for?** Let your agent fix them on the same branch, then `git push`. The pull request updates by itself, so do not open a new one.

## Commands

| | |
|---|---|
| `npm run app` | Open the app in its desktop window |
| `npm run dev` | Dev server only, for the preview page at `localhost:5173/preview.html` |
| `npm test` | Run all tests |
| `npm run lint` | Check the code |
| `npm run build` | Type-check and build |

## Definition of done

A card moves to Done when it meets all acceptance criteria, was tested, matches the wireframe and has comments or documentation.

<br>

<div align="center">

**[Team guide](docs/guide.md)** &nbsp;·&nbsp; **[Briefs](briefs/README.md)** &nbsp;·&nbsp; **[Wireframe](docs/wireframe/README.md)** &nbsp;·&nbsp; **[Rules for agents](AGENTS.md)**

<sub>The team guide has the full workflow, the commandments, the folders, shared code, the preview page, tests and stored data.</sub>

</div>
