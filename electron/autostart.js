// Starting the app with the computer on Linux: a desktop entry in the user's
// autostart folder (`~/.config/autostart/`). Electron does this by itself only on
// Windows and macOS. Runs in Electron's main process (Node). Kept free of Electron,
// with the config folder passed in, so it can be tested on a temporary folder.

import fs from 'node:fs'
import path from 'node:path'

export const AUTOSTART_FILE_NAME = 'homework-overlay.desktop'

/** `<configDir>/autostart/homework-overlay.desktop` */
export function autostartFilePath(configDir) {
  return path.join(configDir, 'autostart', AUTOSTART_FILE_NAME)
}

/**
 * One argument of an `Exec` line, quoted as the Desktop Entry Specification asks:
 * arguments with reserved characters go in double quotes, with `"`, `` ` ``, `$` and `\`
 * escaped. `%` is doubled, because `%x` is a field code.
 */
export function quoteExecArgument(argument) {
  const escapedPercent = argument.replaceAll('%', '%%')
  if (escapedPercent !== '' && !/[\s"'\\><~|&;$*?#()`]/.test(escapedPercent)) return escapedPercent
  return `"${escapedPercent.replace(/(["`$\\])/g, '\\$1')}"`
}

/** The `Exec` value for the given program and arguments. */
export function execLine(execArgs) {
  // A desktop entry value treats `\` as an escape too, so every backslash is doubled once more.
  return execArgs.map(quoteExecArgument).join(' ').replaceAll('\\', '\\\\')
}

/** The content of the desktop entry that starts `execArgs` (program first) at login. */
export function desktopEntry(execArgs) {
  return [
    '[Desktop Entry]',
    'Type=Application',
    'Name=Homework Overlay',
    'Comment=Your homework, laid over the screen',
    `Exec=${execLine(execArgs)}`,
    'Terminal=false',
    'X-GNOME-Autostart-enabled=true',
    '',
  ].join('\n')
}

/** Writes the autostart entry, creating the autostart folder if needed. */
export function writeAutostartEntry(configDir, execArgs) {
  const file = autostartFilePath(configDir)
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, desktopEntry(execArgs), 'utf8')
}

/** Deletes the autostart entry. Nothing happens if there is none. */
export function removeAutostartEntry(configDir) {
  fs.rmSync(autostartFilePath(configDir), { force: true })
}
