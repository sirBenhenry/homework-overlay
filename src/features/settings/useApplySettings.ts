import { useEffect, useState } from 'react'
import { desktop } from '../../shared/desktop.ts'
import type { Settings } from './settings.ts'

/**
 * Apply desktop-related settings when the application starts
 * and whenever the user changes them.
 */
export function useApplySettings(settings: Settings) {
  // Remember whether the operating system refused the shortcut.
  const [shortcutRefused, setShortcutRefused] = useState(false)

  useEffect(() => {
    let active = true

    /**
     * Register the selected keyboard shortcut.
     * Another application may already be using it.
     */
    async function applyShortcut() {
      try {
        const accepted = await desktop.setShortcut(settings.shortcut)

        // Ignore outdated responses after a newer shortcut was selected.
        if (active) {
          setShortcutRefused(!accepted)
        }
      } catch (error) {
        if (active) {
          console.error('Could not register shortcut:', error)
        }
      }
    }

    void applyShortcut()

    // Prevent previous requests from updating the current state.
    return () => {
      active = false
    }
  }, [settings.shortcut])

  useEffect(() => {
    /**
     * Update the operating system's startup preference.
     * Other setting changes should not trigger this operation.
     */
    async function applyStartup() {
      try {
        await desktop.setStartWithComputer(
          settings.startWithComputer
        )
      } catch (error) {
        console.error('Could not update startup settings:', error)
      }
    }

    void applyStartup()
  }, [settings.startWithComputer])

  // The settings panel uses this value to display a warning.
  return { shortcutRefused }
}
