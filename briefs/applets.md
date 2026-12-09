# Brief: applets

| | |
|---|---|
| Sprint | 2 |
| Branch | `applets` |
| Your folder | `src/features/applets/` (new) |
| Trello cards | Applet-Grundgerüst (2 · M), Taschenrechner (2 · S), Notenrechner (2 · M), Sticky Notes (2 · M), Skizzen-Whiteboard (2 · M) |

## What you build

The Applets page: small tools that are always at hand in the overlay.

1. **The frame for applets:** the page with a tile per applet, opening an applet in place, and the way back. Adding an applet must be easy.
2. **The calculator**, the first applet.
3. **The grade calculator.**
4. **Sticky notes.**
5. **The whiteboard.**

Do them in this order. If time runs out, the whiteboard is the one to leave out: tell your human early.

The folder is new, so everything in it is yours.

You do not put anything into the app. Ben places `Applets` into the Applets page after the merge.

## User stories

### Applet-Grundgerüst

> Als Schüler will ich auf der Applets-Seite kleine Hilfsmittel finden und öffnen können, damit ich sie während der Hausaufgaben schnell zur Hand habe.

Acceptance criteria (written for this sprint):

- Die Applets-Seite zeigt eine Kachel pro Applet (Screen 10).
- Eine Kachel öffnet das Applet auf derselben Seite, mit einem Knopf zurück zur Übersicht (Screen 11).
- Ein neues Applet hinzufügen heisst: einen Ordner anlegen und einen Eintrag in einer Liste ergänzen. Nichts sonst muss sich ändern.

### Taschenrechner

> Als Schüler möchte ich im Overlay einen Taschenrechner öffnen können, damit ich für eine schnelle Rechnung kein anderes Programm öffnen muss.

Acceptance criteria:

- Grundrechenarten, Komma, Vorzeichen und Löschen, wie im Wireframe (Screen 11).
- Bedienbar mit Maus und Tastatur (Ziffern, + − × ÷, Enter, Esc).
- Erscheint als Kachel auf der Applets-Seite.

### Notenrechner

> Als lernender Schüler möchte ich beim Hinzufügen von Noten meinen aktuellen Notenschnitt und meine Pluspunkte sehen, damit ich immer weiss, ob ich das Semester bestehen werde.

Acceptance criteria (written for this sprint):

- Der Notenrechner berechnet den Schnitt pro Fach (mit Gewichtung) und den Gesamtschnitt korrekt.
- Er berechnet die Pluspunkte korrekt und zeigt, ob man nach diesen Regeln besteht.
- Man kann zwischen «Gymnasium» und «Andere Schule» wechseln.
- Die Noten bleiben gespeichert.

### Sticky Notes

> Als Nutzer dieser App möchte ich ein Sticky-Notes-Applet, damit ich Gedanken, die ich festhalten will, möglichst schnell aufschreiben kann.

Acceptance criteria:

- Ein neues Sticky Note ist schnell erstellt.
- Es speichert automatisch, auch beim Schliessen.
- Man kann alte Notes durchsuchen.
- Einfache Formatierung: fett und Aufzählungen.

### Skizzen-Whiteboard

> Als Nutzer möchte ich für kurze Notizen und Skizzen mein Overlay verwenden können, damit ich keine externe App brauche.

Acceptance criteria:

- Das Whiteboard wird gespeichert.
- Es hat einfache Funktionen: Stift, Farben, Strichdicke, Radierer, Rückgängig, Löschen.
- Man erreicht es schnell, um kurze Notizen und Skizzen zu machen.

## Your part of the wireframe

The whole wireframe is in `docs/wireframe/` and you may look at all of it. Your parts are screens 10 and 11, apart from the header and the navigation.

### Screen 10: all applets

![Your part of screen 10](../docs/wireframe/parts/applets-applets.png)

The exact sizes are in `docs/wireframe/source/10-applets.html`.

- A column 880 px wide, centred, starting 24 px below the top of the place (the wireframe has it at 96 px, the content area starts at 72 px). 16 px gaps.
- Heading `All applets` (17 px, weight 600).
- A grid of 5 equal columns, 16 px gaps. A tile is 150 px high, with a 2 px strong outline and 16 px radius (`--radius-l`). It holds the applet's icon (44 px, line icon, 1.5 stroke) and, 12 px below, its name (15 px, weight 500), centred. The whole tile is a button, with a visible focus ring.
- The dashed `[future applet]` tile is a note in the wireframe. **Do not build it.**
- The tiles, in this order: `Calculator`, `Grade calculator`, `Sticky notes`, `Whiteboard`.

### Screen 11: an open applet (the calculator)

![Your part of screen 11](../docs/wireframe/parts/applets-applet-calculator.png)

The exact sizes are in `docs/wireframe/source/11-applet-calculator.html`.

**The frame around an applet** (the same for every applet):

- `‹ All applets` at the top left of the place (40 px high, padding 0 14 px, 1 px strong outline, 8 px radius, 14 px). It goes back to the tiles. `Esc` does the same, unless the applet uses `Esc` itself (the calculator does, see below).
- **Esc and the overlay:** in the app window, an Esc that no part uses hides the overlay. So whenever your code uses Esc (going back to the tiles, clearing the calculator, closing a note or a confirmation), call `event.preventDefault()` on that key event. On the tiles, leave Esc alone.
- The applet's name centred at the top (17 px, weight 600), and the applet below it, centred.
- If an applet is taller than the place, the place scrolls.

**The calculator:**

- 340 px wide. A 2 px strong outline, 16 px radius, 16 px padding, 12 px gaps.
- The display: 76 px high, `--color-fill`, 10 px radius, padding 8 px × 14 px, right-aligned. On top the pending calculation, for example `12 +` (13 px, muted, at least 18 px high even when empty). Below it the number (32 px, weight 500, tabular figures), in an `<output aria-live="polite">`.
- The keys in 4 columns, 8 px gaps, 60 px high, 1 px strong outline, 10 px radius, 20 px:
  - `C ± % ÷` / `7 8 9 ×` / `4 5 6 −` / `1 2 3 +` / `0` (two columns wide) `.` `=`
  - Operator keys (`C ± % ÷ × − +`) have a `--color-fill-active` fill. `=` is dark with white text. Digits are white.
  - Every key has an `aria-label`: `Clear`, `Change sign`, `Percent`, `Divide`, `Multiply`, `Subtract`, `Add`, `Decimal point`, `Equals`, and the digits.

### The other applets (not in the wireframe)

The wireframe shows only the calculator. Build the others in the same frame, with the same look: outlines, radii, buttons and sizes as on screens 10 and 11, all from the variables in `src/shared/base.css`. Each is at most 880 px wide and centred, like the column of tiles, except the whiteboard, which takes the whole width.

**Grade calculator** (`Grade calculator`)

- On top, a select `School` with `Gymnasium` (default) and `Other school`.
- Left, 300 px: the list of subjects, each row with its name and its subject grade on the right. Below it, `+ Add subject` (a name field, `Add`, `Cancel`; a name is required and unique without regard to case). Clicking a subject picks it.
- Right: the picked subject: its name, `Rename` and `Remove` (asks first: `Remove Mathe and its 4 grades?`). Below, its grades as rows: the grade, its weight (`×1`, `×0.5`, `×2`) and a `Remove` button. Then a line to add a grade: `Grade` (a number field), `Weight` (a number field, default 1), `Add`.
- At the bottom, over the whole width, the summary: `Average 4.75`, `Plus points +2.5`, and `Passes` or `Does not pass` (weight 600). With no grades: `Add grades to see your average.`
- **Grades** are Swiss: from 1 to 6, 6 is best, 4 is sufficient. A grade may have up to two decimals (`4.75`). A weight is from 0.1 to 10. Anything else is refused with a short message under the field, `A grade is between 1 and 6.`.
- **The subject grade** is the weighted average of its grades, rounded to the nearest half (4.24 → 4, 4.25 → 4.5, 4.75 → 5). A subject without grades has none and is left out of everything below.
- **The average** is the plain average of the subject grades, shown with two decimals.
- **Plus points**, from the subject grades:
  - `Gymnasium`: a subject above 4 adds its distance from 4 (5.5 → +1.5). A subject below 4 takes away **twice** its distance (3.5 → −1). It passes when the average is at least 4, the plus points are at least 0, and at most 3 subjects are below 4.
  - `Other school`: above 4 adds and below 4 takes away its distance once (3.5 → −0.5). It passes when the plus points are at least 0.
- Keep the data under `homework-overlay.applet.grades`: the school and the subjects with their grades.

**Sticky notes** (`Sticky notes`)

- On top: `+ New note` (dark fill, white text) and a search field (`Search notes`). Below, the notes as cards in a grid of 4 columns, 16 px gaps, 160 px high, `--color-fill` background, 1 px strong outline, 12 px radius, 12 px padding. A card shows the start of the note (formatted, 14 px, cut off at the bottom) and, at the bottom, when it was last changed (`Today 11:10`, `Mon 30.11.`; 12 px, muted). Newest change first.
- `+ New note` creates an empty note and opens it at once, with the cursor in it.
- Clicking a card opens the note: a large text field (the whole width, at least 360 px high, 15 px), with `Bold` and `List` buttons above it and, on the right, `Delete` and `Done`. `Done` or `Esc` goes back to the cards. `Delete` asks first, in place, `Delete this note?` with `Cancel` and `Delete`.
- **Formatting** is written as text: `**word**` is bold, and a line that starts with `- ` is a list item. `Bold` puts `**` around the selected text, `List` puts `- ` at the start of the selected lines. In the cards it is shown formatted: build the elements in React (`<strong>`, `<ul>` / `<li>`), never with `dangerouslySetInnerHTML`.
- **Saving** happens by itself: every change is saved within half a second, and at once when the note, the applet or the page is closed. An empty note is removed when it is closed.
- The search shows only the notes whose text contains the search text, without regard to case. With no match: `No notes match.`
- Keep the data under `homework-overlay.applet.sticky-notes`: a list of `{ id, text, changedAt }`.

**Whiteboard** (`Whiteboard`)

- A toolbar on top: `Pen` and `Eraser` (the chosen one has a `--color-fill-active` fill), five pen colours as round buttons of 28 px (black, red, blue, green, orange, each with an `aria-label` such as `Red`; these drawing colours are the one exception to "no colours by hand"), three widths `Thin` `Medium` `Thick` (2, 4 and 8 px), then `Undo` and `Clear` on the right. `Clear` asks first, in place: `Clear the whole board?` with `Cancel` and `Clear`.
- Below, the board: a `<canvas>` with a white background, a 1 px strong outline and a 12 px radius, as wide as the place allows (at most 1152 px) and 480 px high. Its drawing size stays 1152 × 480, whatever its size on screen, so a saved board always fits.
- Drawing with the mouse, a pen or a finger (pointer events). `Undo` takes back the last stroke, up to 20 strokes back. Undo is not kept after closing.
- The board is saved after every stroke, as a PNG (`canvas.toDataURL('image/png')`), under `homework-overlay.applet.whiteboard`, and shown again when the whiteboard opens.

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
- One subfolder per applet: `calculator/`, `grades/`, `sticky-notes/` and `whiteboard/` in `src/features/applets/`, each with its component, its styles and its tests.
- An applet that keeps data uses `loadData` / `saveData` from `src/shared/storage.ts`, with a key that starts with `homework-overlay.applet.` (see each applet). The calculator keeps nothing. Stored data that cannot be read gives an empty applet, never a crash.
- Write how to add an applet in a short `src/features/applets/README.md` (the Trello card asks for it).

### 3. The calculator

It works exactly like the one in the wireframe. The logic is in `docs/wireframe/source/11-applet-calculator.html`, in `renderVals()`. Rebuild it in TypeScript, as a pure function that can be tested without rendering, for example `press(state, key) → state`:

- Digits are appended. A leading `0` is replaced. `.` adds a decimal point once. After a result, a digit starts a new number.
- `+ − × ÷` remember the operator. Pressing another operator first works out what is pending, so `2 + 3 ×` shows `5`.
- `=` works out the pending calculation. Without one it does nothing.
- `C` clears everything. `±` changes the sign of the number shown, and `%` divides it by 100.
- Results are rounded to 12 significant digits, so `0.1 + 0.2` shows `0.3`. Division by zero, or anything else that is not a finite number, shows `Error`. The next digit starts again.

Keyboard, while the calculator is open: `0`–`9`, `.` and `,` (decimal point), `+ - * /`, `Enter` and `=` (equals), `Escape` (clear), `%`. The key on the screen briefly looks pressed. Keys typed while the focus is in a text field elsewhere are ignored. When the calculator closes, the keyboard is released again.

### 4. The other applets

As described under "The other applets". Put their logic into pure functions next to them, so it can be tested without rendering, at least:

- `grades/gradeMath.ts`: `subjectGrade(grades)`, `average(subjectGrades)`, `plusPoints(subjectGrades, school)`, `passes(subjectGrades, school)`.
- `sticky-notes/format.ts`: the toggle for `Bold` and `List`, and turning the text into parts to show.

## Input and output

- **In:** nothing.
- **Out:** nothing. The applets are on their own.
- After the merge Ben places it like this. Keep the name exactly as written here:

  ```tsx
  <AppletsPage content={<Applets />} />
  ```

## Not part of this

- PhotoMath, or any other applet not named here.
- A scientific calculator, a history of results, or copying to the clipboard.
- Several whiteboards, text on the whiteboard, or saving it as a file.
- Getting the subjects of the grade calculator from the timetable: the applets get no props, the user types them.
- Icons from a package or the internet. Draw each icon as inline SVG (44 px, 1.5 stroke), like the calculator icon in the wireframe source. Do not import `src/app/icons.tsx`, which belongs to the frame.
- Packages for drawing, notes or formatting. If you think you need one, ask.
- Placing anything into the app. No file outside `src/features/applets/`.

## Preview and tests

Create `src/features/applets/Preview.tsx` with a default export. Show `Applets` at the size of the content area, 1216 × 624 px. Run `npm run dev` and open `http://localhost:5173/preview.html?feature=applets`.

Write tests next to your code. At least:

- The calculator logic: `12 + 7 =` gives `19`, `2 + 3 × 4 =` gives `20` (worked out from left to right, as in the wireframe), `0.1 + 0.2 =` gives `0.3`, `5 ÷ 0 =` gives `Error`, `.` twice gives one decimal point, `±` and `%`, `C`.
- The pending line shows `12 +` after `12 +`.
- The keyboard: typing `7*6` and `Enter` shows `42`. `Escape` clears.
- The page shows one tile per entry in `APPLETS`. Clicking `Calculator` opens it, and `‹ All applets` goes back.
- Grades: subject grade rounding (4.24, 4.25, 4.75), weights, the average, plus points for `Gymnasium` (twice below 4) and `Other school` (once), and when each passes, including 4 subjects below 4 on `Gymnasium`. A grade of 0 or 7 is refused. The grades are still there after reading the data again.
- Sticky notes: `+ New note` opens an empty note. Typing saves it. Search finds it, in any case. `Bold` and `List` change the text as described, and the card shows bold and a list. An empty note disappears when closed. `Delete` asks first.
- Whiteboard: the tools, colours and widths can be chosen. `Clear` asks first. After a stroke the board is saved under its key. (Drawing itself can be checked by hand; jsdom has no real canvas, so give the tests a mocked one.)

## Done when

- Every acceptance criterion above is met.
- `npm run lint`, `npm test` and `npm run build` pass.
- On the preview page the page matches screens 10 and 11, without the `[future applet]` tile, and the other three applets look like they belong to the same app.
- The code has comments where a reader would otherwise have to guess.
- Your human has looked at it on the preview page and agrees.
