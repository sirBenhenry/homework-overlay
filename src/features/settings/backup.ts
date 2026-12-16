import { desktop } from '../../shared/desktop.ts'
import { todayIso } from '../../shared/dates.ts'
/**
 * Structure of a Homework Overlay backup file.
 * The version allows future changes to the backup format.
 */
/**
 * Keep page reload accessible to automated tests.
 * Tests can replace this function without reloading the test environment.
 */
export const backupPage = {
  reload: () => window.location.reload(),
}
export interface Backup {
  app: 'homework-overlay'
  backupVersion: 1
  exportedAt: string
  data: Record<string, string>
}

/**
 * Collect all saved application data into a single JSON file.
 * Only include keys belonging to Homework Overlay.
 */
export function createBackup(
  read: (key: string) => string | null,
  keys: string[],
  now: Date
): string {
  const data: Record<string, string> = {}

  for (const key of keys) {
    // Ignore unrelated data stored by other applications.
    if (!key.startsWith('homework-overlay.')) continue

    const value = read(key)

    // Skip entries that no longer exist.
    if (value !== null) {
      data[key] = value
    }
  }

  const backup: Backup = {
    app: 'homework-overlay',
    backupVersion: 1,
    exportedAt: now.toISOString(),
    data,
  }

  // Indentation makes the exported file easier to inspect.
  return JSON.stringify(backup, null, 2)
}

/**
 * Validate an imported backup before allowing data restoration.
 * Invalid files return null so the interface can display an error.
 */
export function parseBackup(text: string): Backup | null {
  try {
    const parsed: unknown = JSON.parse(text)

    // A backup must be a JSON object.
    if (
      typeof parsed !== 'object' ||
      parsed === null ||
      Array.isArray(parsed)
    ) {
      return null
    }

    const backup = parsed as Record<string, unknown>

    // Check the application identifier and supported format version.
    if (
      backup.app !== 'homework-overlay' ||
      backup.backupVersion !== 1
    ) {
      return null
    }

    // The export date is needed for the import confirmation.
    if (
      typeof backup.exportedAt !== 'string' ||
      Number.isNaN(Date.parse(backup.exportedAt))
    ) {
      return null
    }

    // Stored data must be an object containing string values.
    if (
      typeof backup.data !== 'object' ||
      backup.data === null ||
      Array.isArray(backup.data)
    ) {
      return null
    }

    const values = Object.values(backup.data)

    if (!values.every(value => typeof value === 'string')) {
      return null
    }

    // All required fields have been validated.
    return {
      app: 'homework-overlay',
      backupVersion: 1,
      exportedAt: backup.exportedAt,
      data: backup.data as Record<string, string>,
    }
  } catch {
    // Invalid JSON must never crash the application.
    return null
  }
}

/**
 * Collect all application data and open the desktop save dialog.
 * Return true when the backup was saved successfully.
 */
export async function exportBackup(): Promise<boolean> {
  const keys = desktop.storage.keys()

  // Read all application data through the desktop bridge.
  const content = createBackup(
    (key) => desktop.storage.read(key),
    keys,
    new Date()
  )

  // Include the current local date in the suggested file name.
  return desktop.saveTextFile({
    suggestedName: `homework-overlay-backup-${todayIso()}.json`,
    content,
  })
}

/**
 * Open a backup file and validate its contents.
 * Keep cancellation separate from an invalid backup file.
 */
export async function importBackup(): Promise<
  Backup | 'invalid' | null
> {
  const content = await desktop.openTextFile()

  // The user closed the file dialog without selecting a file.
  if (content === null) {
    return null
  }

  const backup = parseBackup(content)

  if (backup === null) {
    return 'invalid'
  }

  // The interface must ask for confirmation before restoring.
  return backup
}

/**
 * Restore a previously validated and confirmed backup.
 * Only replace application data included in the backup.
 */
export function restoreBackup(backup: Backup): void {
  for (const [key, value] of Object.entries(backup.data)) {
    // Ignore unrelated storage keys from imported files.
    if (!key.startsWith('homework-overlay.')) continue

    desktop.storage.write(key, value)
  }

  // Reload the application so every feature reads its restored data.
  backupPage.reload()
}
