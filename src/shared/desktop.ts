/**
 * The connection between the page and the desktop side of the app (Electron).
 *
 * Code in `src/` runs inside the page and cannot reach the computer. The desktop
 * side offers a small set of functions instead: a preload script puts an object
 * of this shape on `window.homeworkOverlay` before the page starts.
 *
 * On the preview page and in tests there is no desktop side. There `desktop`
 * is a stand-in that keeps data in `localStorage` and only logs the rest, so
 * every part can still be built and tested in the browser.
 *
 * Parts use `desktop` from this file and never `window.homeworkOverlay` directly.
 */

/** A system notification. */
export interface DesktopNotification {
  title: string
  body: string
}

export interface DesktopBridge {
  /** `'desktop'` in the app window, `'browser'` on the preview page and in tests. */
  kind: 'desktop' | 'browser'

  /** The app's version, as in `package.json`. */
  version: string

  /**
   * The app's saved data: one string per key, for example the tasks as JSON under
   * `homework-overlay.tasks`. Reading is synchronous, because the parts read their
   * data once when the app starts. Use `loadData` / `saveData` from `storage.ts`.
   */
  storage: {
    read(key: string): string | null
    write(key: string, value: string): void
    /** Every key that has saved data, for the backup. In the browser only keys that start with `homework-overlay.`. */
    keys(): string[]
  }

  /**
   * Registers the key combination (Electron accelerator, e.g. `'Control+Shift+H'`)
   * that shows and hides the overlay, and drops the previous one.
   * Resolves `false` if the system refused it, for example because another program uses it.
   */
  setShortcut(accelerator: string): Promise<boolean>

  /** Starts the app in the background when the user logs in, or stops doing so. */
  setStartWithComputer(enabled: boolean): Promise<void>

  /**
   * Hides the overlay. The app keeps running in the background, and the shortcut
   * shows it again. The frame calls this when the user presses Esc and no part used it.
   */
  hideWindow(): void

  /** Shows a system notification. */
  notify(notification: DesktopNotification): void

  /**
   * Asks the user where to save, then writes `content` there.
   * Resolves `false` if the user cancelled.
   */
  saveTextFile(options: { suggestedName: string; content: string }): Promise<boolean>

  /** Asks the user for a file and reads it as text. Resolves `null` if the user cancelled. */
  openTextFile(): Promise<string | null>
}

declare global {
  interface Window {
    /** Set by the preload script in the app window. Missing on the preview page and in tests. */
    homeworkOverlay?: DesktopBridge
  }
}

/** Used where there is no desktop side: the preview page and tests. */
export const browserStandIn: DesktopBridge = {
  kind: 'browser',
  version: 'preview',
  storage: {
    read(key) {
      try {
        return localStorage.getItem(key)
      } catch {
        // Storage blocked: behave as if nothing was saved.
        return null
      }
    },
    write(key, value) {
      try {
        localStorage.setItem(key, value)
      } catch {
        // Storage full or blocked: the part keeps its data in memory.
      }
    },
    keys() {
      try {
        // The preview page shares localStorage with anything else on localhost.
        return Object.keys(localStorage).filter((key) => key.startsWith('homework-overlay.'))
      } catch {
        return []
      }
    },
  },
  async setShortcut(accelerator) {
    console.info(`[desktop stand-in] shortcut ${accelerator}`)
    return true
  },
  async setStartWithComputer(enabled) {
    console.info(`[desktop stand-in] start with computer: ${enabled ? 'on' : 'off'}`)
  },
  hideWindow() {
    console.info('[desktop stand-in] hide the overlay')
  },
  notify(notification) {
    console.info(`[desktop stand-in] notification: ${notification.title} – ${notification.body}`)
  },
  async saveTextFile(options) {
    console.info(`[desktop stand-in] save ${options.suggestedName} (${options.content.length} characters)`)
    return true
  },
  async openTextFile() {
    console.info('[desktop stand-in] open a file: there is no file picker on the preview page')
    return null
  },
}

/** The desktop side in the app window, the stand-in everywhere else. */
export const desktop: DesktopBridge = (typeof window !== 'undefined' && window.homeworkOverlay) || browserStandIn
