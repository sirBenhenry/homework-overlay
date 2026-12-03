# Brief: applets

| | |
|---|---|
| Sprint | 2, round 1 |
| Branch | `applets` |
| Your folder | `src/features/applets/` (new) |
| Trello cards | Applet-Grundgerüst (2 · M), Taschenrechner (2 · S) |

## What you build

The Applets page: small tools that are always at hand in the overlay. In this round:

1. **The frame for applets:** the page with a tile per applet, opening an applet in place, and the way back. It must be easy to add an applet in round 2 (grade calculator, sticky notes, whiteboard).
2. **The calculator**, the first applet.

The folder is new, so everything in it is yours.

You do not put anything into the app. Ben places `Applets` into the Applets page after the merge.

## User stories

### Applet-Grundgerüst

> Als Schüler will ich auf der Applets-Seite kleine Hilfsmittel finden und öffnen können, damit ich sie während der Hausaufgaben schnell zur Hand habe.

Acceptance criteria (written for this round):

- Die Applets-Seite zeigt eine Kachel pro Applet (Screen 10).
- Eine Kachel öffnet das Applet auf derselben Seite, mit einem Knopf zurück zur Übersicht (Screen 11).
- Ein neues Applet hinzufügen heisst: einen Ordner anlegen und einen Eintrag in einer Liste ergänzen. Nichts sonst muss sich ändern.

### Taschenrechner

> Als Schüler möchte ich im Overlay einen Taschenrechner öffnen können, damit ich für eine schnelle Rechnung kein anderes Programm öffnen muss.

Acceptance criteria:

- Grundrechenarten, Komma, Vorzeichen und Löschen, wie im Wireframe (Screen 11).
- Bedienbar mit Maus und Tastatur (Ziffern, + − × ÷, Enter, Esc).
- Erscheint als Kachel auf der Applets-Seite.

## Your part of the wireframe

The whole wireframe is in `docs/wireframe/` and you may look at all of it. Your parts are screens 10 and 11, apart from the header and the navigation.

### Screen 10: all applets

![Your part of screen 10](../docs/wireframe/parts/applets-applets.png)

The exact sizes are in `docs/wireframe/source/10-applets.html`.

- A column 880 px wide, centred, starting 24 px below the top of the place (the wireframe has it at 96 px, the content area starts at 72 px). 16 px gaps.
- Heading `All applets` (17 px, weight 600).
- A grid of 5 equal columns, 16 px gaps. A tile is 150 px high, with a 2 px strong outline and 16 px radius (`--radius-l`). It holds the applet's icon (44 px, line icon, 1.5 stroke) and, 12 px below, its name (15 px, weight 500), centred. The whole tile is a button, with a visible focus ring.
- The dashed `[future applet]` tile is a note in the wireframe. **Do not build it.**

### Screen 11: an open applet (the calculator)

![Your part of screen 11](../docs/wireframe/parts/applets-applet-calculator.png)

The exact sizes are in `docs/wireframe/source/11-applet-calculator.html`.

**The frame around an applet** (the same for every applet):

- `‹ All applets` at the top left of the place (40 px high, padding 0 14 px, 1 px strong outline, 8 px radius, 14 px). It goes back to the tiles. `Esc` does the same, unless the applet uses `Esc` itself (the calculator does, see below).
- The applet's name centred at the top (17 px, weight 600), and the applet below it, centred.
- If an applet is taller than the place, the place scrolls.

**The calculator:**

- 340 px wide. A 2 px strong outline, 16 px radius, 16 px padding, 12 px gaps.
- The display: 76 px high, `--color-fill`, 10 px radius, padding 8 px × 14 px, right-aligned. On top the pending calculation, for example `12 +` (13 px, muted, at least 18 px high even when empty). Below it the number (32 px, weight 500, tabular figures), in an `<output aria-live="polite">`.
- The keys in 4 columns, 8 px gaps, 60 px high, 1 px strong outline, 10 px radius, 20 px:
  - `C ± % ÷` / `7 8 9 ×` / `4 5 6 −` / `1 2 3 +` / `0` (two columns wide) `.` `=`
  - Operator keys (`C ± % ÷ × − +`) have a `--color-fill-active` fill. `=` is dark with white text. Digits are white.
  - Every key has an `aria-label`: `Clear`, `Change sign`, `Percent`, `Divide`, `Multiply`, `Subtract`, `Add`, `Decimal point`, `Equals`, and the digits.

## What you deliver

Everything is exported from `src/features/applets/index.ts`.

### 1. `Applets`

```tsx
<Applets />
```

No props. It fills the place it is put in and shows the tiles. The open applet is its own state: when the user leaves the page and comes back, the tiles show again. That is fine.

### 2. The list of applets

```ts
interface Applet {
  /** Stable id, for example 'calculator'. */
  id: string
  /** Shown on the tile and above the open applet, for example 'Calculator'. */
  name: string
  /** The tile's icon, 44 × 44 px. */
  icon: ReactNode
  /** The applet itself. It gets no props, and it stores its own data if it needs any. */
  Component: ComponentType
}

const APPLETS: Applet[]
```

- `APPLETS` lives in `src/features/applets/applets.tsx`. The tiles appear in its order.
- One subfolder per applet: `src/features/applets/calculator/` holds the calculator, its styles and its tests. The applets of round 2 get their own subfolders the same way.
- An applet that needs to keep data (in round 2, for example sticky notes) uses `loadData` / `saveData` from `src/shared/storage.ts`, with a key that starts with `homework-overlay.applet.`. The calculator keeps nothing.

### 3. The calculator

It works exactly like the one in the wireframe. The logic is in `docs/wireframe/source/11-applet-calculator.html`, in `renderVals()`. Rebuild it in TypeScript, as a pure function that can be tested without rendering, for example `press(state, key) → state`:

- Digits are appended. A leading `0` is replaced. `.` adds a decimal point once. After a result, a digit starts a new number.
- `+ − × ÷` remember the operator. Pressing another operator first works out what is pending, so `2 + 3 ×` shows `5`.
- `=` works out the pending calculation. Without one it does nothing.
- `C` clears everything. `±` changes the sign of the number shown, and `%` divides it by 100.
- Results are rounded to 12 significant digits, so `0.1 + 0.2` shows `0.3`. Division by zero, or anything else that is not a finite number, shows `Error`. The next digit starts again.

Keyboard, while the calculator is open: `0`–`9`, `.` and `,` (decimal point), `+ - * /`, `Enter` and `=` (equals), `Escape` (clear), `%`. The key on the screen briefly looks pressed. Keys typed while the focus is in a text field elsewhere are ignored. When the calculator closes, the keyboard is released again.

## Input and output

- **In:** nothing.
- **Out:** nothing. The applets are on their own.
- After the merge Ben places it like this. Keep the name exactly as written here:

  ```tsx
  <AppletsPage content={<Applets />} />
  ```

## Not part of this

- The grade calculator, sticky notes and whiteboard: round 2. The frame must make them easy to add, but do not start them.
- A scientific calculator, a history of results, or copying to the clipboard.
- Icons from a package or the internet. Draw the calculator icon as inline SVG, like the one in the wireframe source. Do not import `src/app/icons.tsx`, which belongs to the frame.
- Placing anything into the app. No file outside `src/features/applets/`.

## Preview and tests

Create `src/features/applets/Preview.tsx` with a default export. Show `Applets` at the size of the content area, 1216 × 624 px. Run `npm run dev` and open `http://localhost:5173/preview.html?feature=applets`.

Write tests next to your code. At least:

- The calculator logic: `12 + 7 =` gives `19`, `2 + 3 × 4 =` gives `20` (worked out from left to right, as in the wireframe), `0.1 + 0.2 =` gives `0.3`, `5 ÷ 0 =` gives `Error`, `.` twice gives one decimal point, `±` and `%`, `C`.
- The pending line shows `12 +` after `12 +`.
- The keyboard: typing `7*6` and `Enter` shows `42`. `Escape` clears.
- The page shows one tile per entry in `APPLETS`. Clicking `Calculator` opens it, and `‹ All applets` goes back.

## Done when

- Every acceptance criterion above is met.
- `npm run lint`, `npm test` and `npm run build` pass.
- On the preview page the page matches screens 10 and 11, without the `[future applet]` tile.
- The code has comments where a reader would otherwise have to guess.
- Your human has looked at it on the preview page and agrees.
