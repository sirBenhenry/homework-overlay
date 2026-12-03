# Brief: settings

> [!NOTE]
> **Archived.** This is a brief from sprint 1, round 2. The part is built and merged into `main`, and the branch `settings` has no job any more. It is kept so you can see what this part was meant to do. The current briefs are in [`briefs/`](../../README.md).

| | |
|---|---|
| Sprint | 1, round 2 |
| Branch | `settings` |
| Your folder | `src/features/settings/` |
| Trello card | Einstellungen (3) |

## What you build

The Settings page and the storage behind it:

1. `useSettings()`: the user's settings, kept when the app is closed, with a way to reset them.
2. `SettingsPanel`: the Settings page of the wireframe, with a button that resets the settings.
3. `formatShortcut()`: turns a stored key combination into the text the user sees.

You do not put them into the app. Ben places `SettingsPanel` into the Settings page after the merge. Until then you look at it on the preview page.

## User story

### Einstellungen

> Als Nutzer will ich Zugang zu Einstellungen haben, die die App so anpassen, dass sie für mich passt.

Acceptance criteria:

- Alle möglichen Features können angepasst werden. **Your share:** everything the app has today that a user can adjust: the open / close shortcut, starting with the computer, the timetable (through a button that opens the timetable editor) and the abbreviations (through a place for the abbreviation editor). Reminders and languages do not exist in the app yet, so they are not on the page.
- Butten, um Einstellungen zurückzustellen. **Your share:** `Reset settings`.
- Einstellungen werden gespeichert. **Your share:** `useSettings()` keeps them in `localStorage`.

## Your part of the wireframe

The whole wireframe is in `docs/wireframe/` and you may look at all of it. Your part is the Settings page, screen 12, without the rows for reminders, language and "About".

![Your part of screen 12](../../../docs/wireframe/parts/settings-settings.png)

The exact sizes are in `docs/wireframe/source/12-settings.html`: the `<section aria-label="Overlay">` and `<section aria-label="School">`.

**The column** (screen 12)

- One column, 760 px wide, centred in the place it is put in. It starts 16 px below the top of the place (the wireframe has it at 88 px, the content area starts at 72 px). 16 px between the groups.
- If the column is taller than the place, it scrolls inside itself.

**A group**

- 1 px strong outline, 12 px radius, corners clip the content.
- Heading: 12 px × 16 px padding, 15 px, weight 600, fill `--color-fill`.
- A row: at least 56 px high, padding 0 16 px, a 1 px `--color-line` line on top, 16 px between left and right. On the left the name (15 px, weight 500) and below it a description (13 px, muted), 2 px apart. On the right the control.
- Buttons in rows: 36 px high, padding 0 14 px, 1 px strong outline, 8 px radius, 14 px, white.

**Group "Overlay"**

- Row `Open / close shortcut`, description `Key combination that shows the overlay`. On the right the shortcut in a chip (padding 6 px × 10 px, fill `--color-fill`, 1 px `--color-border` outline, 6 px radius, 14 px), 8 px from the button `Change`. The wireframe writes `[SHORTCUT]`: show the real one, for example `Ctrl + Shift + H`.
- Row `Start with computer`, description `Load the overlay in the background at login`. On the right a checkbox of 20 × 20 px and, 8 px after it, `On` or `Off` (14 px). Clicking the text also toggles the checkbox.

**Group "School"**

- Row `Timetable`, description `Subjects, rooms and lesson times`, button `Edit timetable`.

**Not in the wireframe, but yours**

- Group `Abbreviations`, after "School": the heading as above, and below it the content Ben hands in (the abbreviation editor), with 16 px padding.
- Below the last group, on the right: the button `Reset settings` (36 px high, 1 px `--color-border` outline, 8 px radius, 14 px), and its confirmation (see below).

**On this screen, but not yours**

- The header and the navigation bar (`src/app/`, already built).
- Row `Reminders` and the whole group `General` (`Language`, `About`).

## What you deliver

Everything is exported from `src/features/settings/index.ts`.

### 1. `Settings` and `DEFAULT_SETTINGS`

```ts
interface Settings {
  /** The key combination that opens and closes the overlay, in Electron's accelerator form, e.g. 'Control+Shift+H'. */
  shortcut: string
  /** Start the overlay in the background when the user logs in. */
  startWithComputer: boolean
}

const DEFAULT_SETTINGS: Settings = {
  shortcut: 'Control+Shift+H',
  startWithComputer: false,
}
```

The shortcut is stored in the form the desktop window will later hand to Electron:

- Modifiers first, in this order and with these names: `Control`, `Alt`, `Shift`, `Super`. Then exactly one key. All joined with `+`.
- At least one of `Control`, `Alt` or `Super` must be in it. `Shift` alone is not enough, because Shift with a letter is just typing.
- The key is one of: `A` to `Z`, `0` to `9`, `F1` to `F12`, `Space`.

### 2. `useSettings()`

```ts
function useSettings(): {
  settings: Settings
  updateSettings: (change: Partial<Settings>) => void
  resetSettings: () => void
}
```

- It works in any component, with no provider around the app. All components that call it see the same settings and update together, the way `useTasks()` in `src/features/tasks/useTasks.ts` does it. Look at that file.
- Settings are kept in `localStorage` under the key `homework-overlay.settings`. After a reload they are the same as before.
- Nothing stored, or unreadable data: the defaults. Stored data where only some fields are valid: the valid fields are kept and the others get their default. That way a setting added in a later sprint does not wipe the others.
- `updateSettings` changes only the fields it gets.
- `resetSettings` sets every setting back to `DEFAULT_SETTINGS`. It touches only `homework-overlay.settings`: tasks, the timetable and the abbreviations stay as they are.

### 3. `formatShortcut()`

```ts
function formatShortcut(shortcut: string): string
// 'Control+Shift+H' -> 'Ctrl + Shift + H'
// 'Alt+F4'          -> 'Alt + F4'
// 'Super+Space'     -> 'Super + Space'
```

Only `Control` is shortened (to `Ctrl`). Everything else stays as stored, joined with ` + `.

### 4. `SettingsPanel`

```tsx
<SettingsPanel
  settings={settings}
  onChange={updateSettings}
  onReset={resetSettings}
  onEditTimetable={openTimetableEditor}
  abbreviations={<AbbreviationEditor />}
/>
```

| Prop | Type | Meaning |
|---|---|---|
| `settings` | `Settings` | What the page shows. |
| `onChange` | `(change: Partial<Settings>) => void` | Called with the one setting the user changed. |
| `onReset` | `() => void` | Called when the user confirms the reset. |
| `onEditTimetable` | `() => void`, optional | Called when the user clicks `Edit timetable`. Without it the group "School" is not shown. |
| `abbreviations` | `ReactNode`, optional | Content of the group "Abbreviations". Without it the group is not shown. |

`SettingsPanel` stores nothing itself. It shows `settings` and reports through the callbacks.

Changing the shortcut:

- `Change` starts recording. The chip shows `Press keys…` and the button becomes `Cancel`.
- The next key press that makes a valid shortcut (see 1) ends the recording and calls `onChange({ shortcut })`. Take the key from `event.key`: letters as capitals, `' '` as `Space`. Pressing only modifiers, or a combination that is not valid, does nothing and the recording goes on.
- `Esc`, `Cancel` or clicking anywhere else ends the recording without a change.
- While recording, the key presses do nothing else in the app (`preventDefault`).

Start with computer:

- Toggling the checkbox calls `onChange({ startWithComputer })`. The text next to it says `On` or `Off`.

Reset:

- `Reset settings` does not reset straight away. The button is replaced, in the same place, by the question `Reset the shortcut and "Start with computer" to their defaults?` (14 px) with the buttons `Cancel` and `Reset` (dark fill, white text), 8 px apart.
- `Reset` calls `onReset` and shows the `Reset settings` button again. `Cancel` only shows the button again.
- Do not use `window.confirm` or any browser dialog.

The component fills the place it is put in (full width and height) and must not depend on the size of the window.

## Input and output

- **In:** `onEditTimetable` and `abbreviations` come from other parts. You do not have them on your branch, and you do not import from their folders. In your preview use `() => console.log('edit timetable')` and a placeholder box with the text `Abbreviation editor`.
- **Out:** `useSettings().settings`. For now only the Settings page shows them.
- After the merge Ben connects the pieces roughly like this, so keep the names and props exactly as written here:

  ```tsx
  const { settings, updateSettings, resetSettings } = useSettings()
  <SettingsPage
    content={
      <SettingsPanel
        settings={settings}
        onChange={updateSettings}
        onReset={resetSettings}
        onEditTimetable={() => setPage('calendar') /* and open the editor */}
        abbreviations={<AbbreviationEditor />}
      />
    }
  />
  ```

- **Later, not on your branch:** making the shortcut and "Start with computer" really work needs the desktop side (`electron/`). That comes later. Until then the page stores the choice, and nothing else happens. That is expected.

## Not part of this

- Reminders, language, "About".
- Registering the shortcut with the computer or adding the app to the start-up programs. Nothing in `electron/`.
- The timetable editor and the abbreviation editor themselves. You only get a callback and a place.
- Placing your component into the app. No file outside `src/features/settings/`.

## Preview and tests

Create `src/features/settings/Preview.tsx` with a default export. Show `SettingsPanel` connected to `useSettings()`, at the size of the content area, 1216 × 624 px, with the stand-ins above. Then run `npm run dev` and open `http://localhost:5173/preview.html?feature=settings`.

Write tests next to your code. At least:

- With nothing stored, `useSettings()` gives `DEFAULT_SETTINGS`. Unreadable data gives the defaults. Partly valid data keeps the valid fields.
- `updateSettings` changes one field, keeps the others and survives reading the data from `localStorage` again.
- `resetSettings` brings back the defaults and leaves `homework-overlay.tasks` alone.
- `formatShortcut` for the three examples above.
- Recording: `Change`, then Ctrl+Shift+K calls `onChange({ shortcut: 'Control+Shift+K' })`. A key without Control, Alt or Super does not. `Esc` cancels.
- The checkbox calls `onChange({ startWithComputer: true })`.
- `Reset settings` asks first. `Reset` calls `onReset`, `Cancel` does not.
- The groups "School" and "Abbreviations" appear only with their props.

## Done when

- Every acceptance criterion above is met, with the share written there.
- `npm run lint`, `npm test` and `npm run build` pass.
- On the preview page the page matches screen 12, apart from the parts marked as not yours.
- The code has comments where a reader would otherwise have to guess.
- Your human has looked at it on the preview page and agrees.
