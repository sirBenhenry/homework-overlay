# Brief: desktop

| | |
|---|---|
| Sprint | 2, round 1 |
| Branch | `desktop` |
| Your folder | `electron/` (this sprint only, see below) |
| Trello cards | Schnittstelle zwischen App und Computer (3 · M), Daten in einer Datei speichern (3 · M) |

## What you build

The desktop side of the app: the part that runs in Electron, outside the page, and gives the page what a web page cannot do on its own.

1. A **preload script** that puts the desktop bridge on `window.homeworkOverlay`, with exactly the shape of `DesktopBridge` in `src/shared/desktop.ts`.
2. **Saved data in a file**: everything the app saves goes into one file in the user's data folder, instead of the window's `localStorage`.
3. **Notifications and file dialogs** behind the bridge, so that other parts can use them in round 2.

Unlike every other branch, you do not build a React component. Your part is ready as soon as `npm run app` uses it.

**Your folder is `electron/`.** AGENTS.md marks `electron/` as "nobody without asking". In sprint 2 it is yours: you may change `electron/main.js` and add files to `electron/`. Do not change anything in `src/`, `scripts/` or `package.json`. If you need to, ask.

## User stories

### Schnittstelle zwischen App und Computer

> Als Entwickler will ich eine Schnittstelle zwischen der App und dem Computer, damit die App Dinge tun kann, die eine Webseite nicht kann.

Acceptance criteria (written for this round):

- Im App-Fenster gibt es `window.homeworkOverlay` mit genau den Funktionen aus `src/shared/desktop.ts`.
- Die Seite bekommt weiterhin keinen Zugriff auf Node oder das Dateisystem (`contextIsolation`, `sandbox` bleiben an).
- Benachrichtigungen und Datei-Dialoge (speichern, öffnen) funktionieren unter Windows und Linux.

### Daten in einer Datei speichern

> Als Nutzer will ich, dass meine Daten in einer Datei auf meinem Computer gespeichert werden, damit sie nicht verloren gehen.

Acceptance criteria:

- Aufgaben, Stundenplan, Einstellungen und Abkürzungen werden in einer Datei im Datenordner der App gespeichert.
- Daten aus Sprint 1 (im `localStorage` des Fensters) gehen beim ersten Start nicht verloren.
- Eine kaputte Datei führt nicht dazu, dass die Daten still überschrieben werden.

## How it fits together

Ben has prepared the page side before this round:

- `src/shared/desktop.ts` defines `DesktopBridge`: the functions the page may call. It also has `browserStandIn`, which the preview page and the tests use, and `desktop`, which is `window.homeworkOverlay` when it exists and the stand-in otherwise.
- `src/shared/storage.ts` has `loadData(key)` and `saveData(key, value)`. Every part already saves through these two functions, so they all move into your file the moment `window.homeworkOverlay` exists. You change nothing in the parts.

Read both files first. **The interface is fixed:** other branches code against it right now. If something in it cannot work, stop and ask. Do not change its shape on your own.

```
page (src/, sandboxed)                preload (yours)                   main process (yours)
loadData / saveData  ──►  desktop  ──►  window.homeworkOverlay  ──IPC──►  data file, Notification, dialog
```

## What you deliver

### 1. The preload script

- A new file, `electron/preload.cjs`. It must be CommonJS (`.cjs`), because the package is an ES module and a sandboxed preload cannot load ES modules. In a sandboxed preload, `require('electron')` gives only `contextBridge` and `ipcRenderer`, and nothing from Node. That is intended.
- It uses `contextBridge.exposeInMainWorld('homeworkOverlay', bridge)`, where `bridge` has every field and function of `DesktopBridge`.
- `main.js` adds the preload to the window's `webPreferences`. `contextIsolation: true`, `nodeIntegration: false` and `sandbox: true` stay as they are.
- `kind` is `'desktop'`, and `version` is `app.getVersion()` from the main process.
- Every IPC handler in the main process checks the types of what it gets, for example that a key is a string, and ignores anything else. The page must not be able to name a path on the computer: paths come only from the main process and from dialogs that the user answers.

### 2. Saved data in a file

- The file is `data.json` in `app.getPath('userData')`. On Linux that is `~/.config/homework-overlay/`, on Windows `%APPDATA%\homework-overlay\`.
- Content: one JSON object, from key to string, exactly what the page passed to `storage.write`, for example `{ "homework-overlay.tasks": "[...]" }`. You do not look inside the strings.
- **Reading is synchronous** (`storage.read` returns a value, not a promise). The parts read their data once, when their module loads. So the preload asks the main process once, at start, for the whole file (`ipcRenderer.sendSync`) and keeps it in memory. `read` answers from that copy.
- **Writing:** `write` updates the copy in memory straight away, then sends the change to the main process (`ipcRenderer.send`). The main process writes the file:
  - safely: first into a temporary file next to it, then rename it over `data.json`, so a crash never leaves half a file;
  - quickly: not more than about 300 ms after a change, and always before the app quits.
- **First start (moving from sprint 1):** if `data.json` does not exist yet, the preload copies every `localStorage` key that starts with `homework-overlay.` into the data, and it is written to the file. After that `localStorage` is not read again. Leave the old `localStorage` data where it is: it is the backup if something goes wrong.
- **Broken file:** if `data.json` exists but is not a valid JSON object of strings, rename it to `data.broken-<date and time>.json` and start with empty data. Never overwrite a file you could not read.

### 3. Notifications and file dialogs

- `notify({ title, body })` shows a system notification with Electron's `Notification`. Clicking it brings the app window to the front.
- `saveTextFile({ suggestedName, content })` opens the system "save as" dialog, with `suggestedName` in the user's Documents folder. If the user picks a place, it writes `content` there (UTF-8) and resolves `true`. If they cancel, it resolves `false`.
- `openTextFile()` opens the system "open" dialog for one file. It resolves the file's text, or `null` if the user cancels. Refuse files larger than 5 MB (resolve `null`), so a wrong pick cannot freeze the app.

### 4. Not yet: shortcut and autostart

`setShortcut` and `setStartWithComputer` belong to round 2 (cards "Overlay per Tastenkürzel" and "Im Hintergrund laufen"). In this round they exist on the bridge but do nothing. `setShortcut` resolves `true`, `setStartWithComputer` resolves. Add a comment that says so.

## Not part of this

- The global shortcut, showing and hiding the overlay, the tray icon and starting with the computer: round 2.
- Anything in `src/`: the page side is ready. If you think it needs to change, ask.
- An installer (sprint 3).
- New dependencies. Electron can do all of this by itself.

## Tests and checking

The code in `electron/` runs in Node, not in the page, and `npm run build` does not type-check it. So:

- Put the file logic (reading `data.json`, checking it, renaming a broken file, writing safely) into its own module, for example `electron/dataFile.js`, with the folder passed in as an argument. Test it with Vitest in `electron/dataFile.test.js`, on a temporary folder: a missing file, a valid file, a broken file (it is renamed and you get empty data), and a write followed by a read.
- Add comments that say which process each file runs in, as `main.js` does.
- **Check it by hand, on Linux and on Windows**, and tell your human what you saw:
  1. With data from sprint 1 in the window, start `npm run app` on your branch: the tasks and the timetable are still there, and `data.json` exists.
  2. Add a task and close the app. `data.json` contains it. Start again: it is there.
  3. Write rubbish into `data.json` and start: the app starts empty, and `data.broken-….json` is next to it.
  4. In the window's developer tools (Ctrl + Shift + I), run `homeworkOverlay.notify({ title: 'Test', body: 'Hello' })` and `await homeworkOverlay.openTextFile()`.
- `npm start` (the built app) must work too, not only `npm run app`.

## Done when

- Every acceptance criterion above is met, on Linux and on Windows.
- `window.homeworkOverlay` has exactly the shape of `DesktopBridge`.
- `npm run lint`, `npm test` and `npm run build` pass.
- The by-hand checks above work, and your human has watched them.
