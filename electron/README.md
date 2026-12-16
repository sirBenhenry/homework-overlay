# electron/: the desktop side

Everything here runs outside the page, in Electron. It gives the page what a web page cannot do on its own: a file to save into, notifications, file dialogs, a global shortcut, a tray icon and starting with the computer. The page reaches all of it only through `desktop` in `src/shared/desktop.ts`.

| File | Runs in | What it does |
|---|---|---|
| `main.js` | main process (Node) | The window, the overlay and its shortcut, the tray icon, one app at a time, starting with the computer, and the IPC handlers behind the bridge |
| `preload.cjs` | preload of the window (sandboxed) | Puts `window.homeworkOverlay` into the page, with exactly the shape of `DesktopBridge` |
| `dataFile.js` | main process (Node) | Reads, checks and safely writes `data.json`. Free of Electron, tested in `dataFile.test.js` |
| `autostart.js` | main process (Node) | The Linux autostart entry `~/.config/autostart/homework-overlay.desktop`. Tested in `autostart.test.js` |
| `tray-icon.png`, `tray-icon@2x.png` | | The tray icon, 16 and 32 px. Electron picks the `@2x` file on screens that need it |

```
page (src/, sandboxed)                preload.cjs                       main.js
loadData / saveData  ──►  desktop  ──►  window.homeworkOverlay  ──IPC──►  data.json, Notification, dialog,
                                                                          globalShortcut, Tray, autostart
```

## The bridge

`preload.cjs` sends these messages to `main.js`. Every handler checks that the message comes from the app window's top frame and that the arguments have the right types, and ignores anything else. The page never names a path: paths come from `main.js` itself and from dialogs that the user answers.

| Bridge function | IPC channel | Notes |
|---|---|---|
| (start of the page) | `bridge:init` (sync) | The version and the whole saved data, from the main process's memory |
| `storage.read`, `storage.keys` | | Answered in the preload from its copy, no message |
| `storage.write` | `storage:write` | The copy is updated at once, the file within about 300 ms |
| `notify` | `notify` | A click on the notification shows the overlay |
| `saveTextFile` | `file:save` | "Save as" in the Documents folder. Only the file name of `suggestedName` is used |
| `openTextFile` | `file:open` | `null` if cancelled, or for files over 5 MB |
| `setShortcut` | `shortcut:set` | See [The overlay](#the-overlay) |
| `setStartWithComputer` | `autostart:set` | See [Starting with the computer](#starting-with-the-computer) |
| `hideWindow` | `window:hide` | The page calls it on Esc. Esc is not caught in the main process |

## Saved data

- Everything goes into `data.json` in the app's data folder: `%APPDATA%\homework-overlay\` on Windows, `~/.config/homework-overlay/` on Linux. It holds one JSON object, from key to string, exactly what the page passed to `storage.write`.
- The main process keeps the data in memory and answers from there, so a page that reloads (after a backup is restored) gets what it has just written.
- Writing is safe: first into `data.json.tmp`, then renamed over `data.json`. It happens at most about 300 ms after a change, and always before the app quits.
- **First start:** if there is no `data.json`, the preload copies every `localStorage` key that starts with `homework-overlay.` (the data from sprint 1) and the file is written at once. After that `localStorage` is not read again, but it is left as it is, as a backup.
  - `npm run app` and `npm start` have separate `localStorage` (one page comes from `http://localhost:5173`, the other from a file). The data is taken from whichever of the two starts first.
- **Broken file:** if `data.json` is not a JSON object of strings, it is renamed to `data.broken-<date>T<time>.json`, an empty `data.json` takes its place, and the app starts empty. A file that cannot be read at all (locked, no permission) is never overwritten: changes then stay in memory only, and the terminal says so.

## The overlay

- The page calls `setShortcut` with the shortcut from its settings when it starts and when the setting changes. Until then no shortcut is registered. If the system refuses a new shortcut (invalid, or another program has it), the old one stays and `setShortcut` resolves `false`.
- Pressing the shortcut hides the window if it is visible and has the focus. Otherwise it shows the window centred on the screen with the mouse pointer, always on top (`screen-saver` level, also over programs in full screen), in front and with the focus.
- Closing the window only hides it. The app keeps running, with the tray icon, until `Quit` in the tray menu or the system shuts down.
- Only one app runs at a time. Starting it again shows the running app's window (unless the second start has `--hidden`).

## Starting with the computer

The app starts with `--hidden`: no window, only the tray icon, and the page loads in the background so reminders work.

- **Windows:** an entry named `Homework Overlay` in the user's Run key (`app.setLoginItemSettings`).
- **Linux:** `~/.config/autostart/homework-overlay.desktop`, written or deleted by `autostart.js`.
- Run from the project (not installed), the entry starts the Electron program from `node_modules` with the project folder. Then it shows the **built** app from `dist/`, so run `npm run build` once first. Moving or deleting the project folder breaks the entry. An installer comes in sprint 3.

## Linux: where the global shortcut works

Electron registers global shortcuts on X11, with a key grab. Many Wayland desktops do not let a program register a global shortcut at all.

| Desktop | Session | Result | Checked |
|---|---|---|---|
| WSLg (Weston) on Ubuntu 26.04 in WSL 2, Electron 45 | X11 (XWayland). Electron chose it itself with no flag, and with `--ozone-platform=x11` | Works: registering an accelerator resolves `true`, an invalid one `false`; the shortcut shows the hidden window. A second press showed it again instead of hiding it, because WSLg does not give the window the keyboard focus | 2026-12-16, keys sent through XTest |
| WSLg (Weston), as above | Wayland (`--ozone-platform=wayland`) | `setShortcut` resolves `true`, but whether the key arrives could not be checked: there is no way to send keys to a Wayland session there. **Do not rely on it.** | 2026-12-16 |
| GNOME | X11 | Not checked yet. Expected to work (X11 key grab) | |
| GNOME | Wayland | Not checked yet. Expected not to work for a native Wayland window. Run through XWayland (`--ozone-platform=x11`), GNOME passes keys to an X11 key grab only while an X11 window has the focus | |
| KDE Plasma | X11 | Not checked yet. Expected to work (X11 key grab) | |
| KDE Plasma | Wayland | Not checked yet. Same as GNOME on Wayland | |

Note for checking: on Wayland `setShortcut` may resolve `true` even though the shortcut never arrives. Check by pressing it, not by the return value.

**What the user can do instead:** set a system shortcut that starts the app. Because only one app runs at a time, a second start shows the running app's window.

- GNOME: Settings → Keyboard → View and Customize Shortcuts → Custom Shortcuts → `+`. Command: the `Exec` line from `~/.config/autostart/homework-overlay.desktop` without `--hidden`, for example `/path/to/project/node_modules/electron/dist/electron /path/to/project`.
- KDE Plasma: System Settings → Keyboard → Shortcuts → Add New → Command or Script, with the same command.

The system shortcut only shows the window. To hide it, press Esc in the window.

## Tests

`dataFile.test.js` and `autostart.test.js` run with `npm test`, on a temporary folder. The rest (window, tray, shortcut, dialogs, notifications) needs a desktop: check it by hand as the brief lists.
