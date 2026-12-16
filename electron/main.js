// The desktop side of the app: opens the window that shows the React app, and does
// for the page what a web page cannot do itself (see preload.cjs for the bridge).
// Runs in Electron's main process (Node), not in the page.

import { app, BrowserWindow, dialog, globalShortcut, ipcMain, Menu, nativeImage, Notification, screen, Tray } from 'electron'
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { removeAutostartEntry, writeAutostartEntry } from './autostart.js'
import { isStringRecord, loadDataFile, writeDataFile } from './dataFile.js'

// Set by `npm run app`: the address of the Vite dev server.
// Without it the window shows the built app from dist/.
const devServerUrl = process.env.VITE_DEV_SERVER_URL

const here = path.dirname(fileURLToPath(import.meta.url))

/** Started with `--hidden` (at login): no window, only the tray icon. */
const startHidden = process.argv.includes('--hidden')

/** @type {BrowserWindow | null} */
let mainWindow = null
/** @type {Tray | null} Kept here so it is not garbage-collected. */
let tray = null
/** Set once the app really quits: until then, closing the window only hides it. */
let isQuitting = false

// ---------------------------------------------------------------------------
// Saved data: kept in memory here, written to data.json in the app's data folder.
// Loaded in start() only, so a second start of the app never touches the file.

const dataDir = app.getPath('userData')
/** Key → string, exactly what the page passed to `storage.write`. */
let data = Object.create(null)
/** What the next page start is told: 'missing' makes the preload take over sprint 1's localStorage. */
let dataStatus = 'ok'
/** False if data.json could not be read or moved aside: then it is never overwritten. */
let canWrite = false

function loadData() {
  const loaded = loadDataFile(dataDir)
  data = loaded.data
  dataStatus = loaded.status === 'missing' ? 'missing' : 'ok'
  canWrite = loaded.writable
  if (loaded.status === 'broken') {
    console.warn(`data.json could not be read. It was renamed to ${loaded.brokenPath ?? '(rename failed)'}; starting empty.`)
  }
  if (!canWrite) {
    console.error(`data.json in ${dataDir} cannot be read or moved aside. Changes are kept in memory only.`, loaded.error)
  }
}

const WRITE_DELAY_MS = 300
let writeTimer = null

function flushData() {
  if (writeTimer) {
    clearTimeout(writeTimer)
    writeTimer = null
  }
  if (!canWrite) return
  try {
    writeDataFile(dataDir, data)
  } catch (error) {
    console.error('Could not write data.json.', error)
  }
}

/** Writes at most WRITE_DELAY_MS after the first change that is not written yet. */
function scheduleWrite() {
  if (writeTimer) return
  writeTimer = setTimeout(flushData, WRITE_DELAY_MS)
}

// ---------------------------------------------------------------------------
// The window and the overlay.

function createWindow() {
  mainWindow = new BrowserWindow({
    // The size of the page area, as in the wireframe.
    width: 1280,
    height: 800,
    useContentSize: true,
    autoHideMenuBar: true,
    title: 'Homework Overlay',
    // Shown by showOverlay(), or not at all when started with --hidden.
    show: false,
    webPreferences: {
      // The page is a normal web page: it gets no access to Node or the file system.
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      // Puts the desktop bridge on window.homeworkOverlay.
      preload: path.join(here, 'preload.cjs'),
      // The page keeps running while hidden, so its reminders come on time.
      backgroundThrottling: false,
    },
  })

  if (devServerUrl) {
    mainWindow.loadURL(devServerUrl)
  } else {
    mainWindow.loadFile(path.join(here, '../dist/index.html'))
  }

  mainWindow.once('ready-to-show', () => {
    if (!startHidden) showOverlay()
  })

  // Closing the window hides it: the app keeps running in the background.
  mainWindow.on('close', (event) => {
    if (isQuitting) return
    event.preventDefault()
    mainWindow?.hide()
  })

  // Windows shuts down or the user logs out: quit for real, and save first.
  mainWindow.on('session-end', () => {
    isQuitting = true
    flushData()
  })

  mainWindow.on('closed', () => {
    mainWindow = null
  })
}

/**
 * Shows the overlay: centred on the screen with the mouse pointer, over every
 * other window (also over programs in full screen), in front and with the focus.
 */
function showOverlay() {
  if (!mainWindow) createWindow()
  const window = mainWindow
  if (!window) return

  const { workArea } = screen.getDisplayNearestPoint(screen.getCursorScreenPoint())
  const { width, height } = window.getBounds()
  window.setBounds({
    x: Math.round(workArea.x + Math.max(0, (workArea.width - width) / 2)),
    y: Math.round(workArea.y + Math.max(0, (workArea.height - height) / 2)),
    width,
    height,
  })

  window.setAlwaysOnTop(true, 'screen-saver')
  if (process.platform !== 'win32') {
    window.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true })
  }
  if (window.isMinimized()) window.restore()
  window.show()
  window.focus()
}

function hideOverlay() {
  mainWindow?.hide()
}

/** What the shortcut does: hide the overlay if it is in front, show it otherwise. */
function toggleOverlay() {
  if (mainWindow?.isVisible() && mainWindow.isFocused()) {
    hideOverlay()
  } else {
    showOverlay()
  }
}

// ---------------------------------------------------------------------------
// The global shortcut. The page tells us which one (from its settings);
// until it does, none is registered.

/** @type {string | null} */
let currentShortcut = null

function tryRegister(accelerator) {
  try {
    return globalShortcut.register(accelerator, toggleOverlay)
  } catch {
    // Not a valid accelerator.
    return false
  }
}

/** Registers `accelerator` instead of the current shortcut. Keeps the old one if the system refuses. */
function setShortcut(accelerator) {
  if (accelerator === currentShortcut) return true
  const previous = currentShortcut
  if (previous) globalShortcut.unregister(previous)
  if (accelerator !== '' && tryRegister(accelerator)) {
    currentShortcut = accelerator
    return true
  }
  if (previous) tryRegister(previous)
  return false
}

// ---------------------------------------------------------------------------
// Starting with the computer, with --hidden.

function setStartWithComputer(enabled) {
  // Run from the project (not installed), the Electron program needs the app folder.
  const appArgs = app.isPackaged ? [] : [app.getAppPath()]
  if (process.platform === 'linux') {
    // Electron does not do this on Linux: a desktop entry in ~/.config/autostart/.
    const configDir = app.getPath('appData')
    if (enabled) {
      writeAutostartEntry(configDir, [process.execPath, ...appArgs, '--hidden'])
    } else {
      removeAutostartEntry(configDir)
    }
  } else {
    // Windows: an entry in the user's Run key. Its own name, because run from the
    // project every Electron app would otherwise share `electron.app.Electron`.
    app.setLoginItemSettings({
      openAtLogin: enabled,
      name: 'Homework Overlay',
      path: process.execPath,
      args: [...appArgs, '--hidden'],
    })
  }
}

// ---------------------------------------------------------------------------
// The tray icon: shows that the app runs, and is the way to really quit it.

function createTray() {
  // Electron takes tray-icon@2x.png by itself on screens that need it.
  tray = new Tray(nativeImage.createFromPath(path.join(here, 'tray-icon.png')))
  tray.setToolTip('Homework Overlay')
  tray.setContextMenu(
    Menu.buildFromTemplate([
      { label: 'Open Homework Overlay', click: () => showOverlay() },
      { type: 'separator' },
      { label: 'Quit', click: () => app.quit() },
    ]),
  )
  // Works on Windows; on many Linux desktops a click opens the menu instead.
  tray.on('click', () => showOverlay())
}

// ---------------------------------------------------------------------------
// What the page may ask for (see preload.cjs). Every handler checks that the
// message comes from the app window's page and that its arguments have the right
// types, and ignores anything else. The page never names a path on the computer.

/** True if the message comes from the top frame of the app window. */
function isFromApp(event) {
  return mainWindow !== null && event.sender === mainWindow.webContents && !event.senderFrame?.parent
}

function registerIpcHandlers() {
  ipcMain.on('bridge:init', (event) => {
    if (!isFromApp(event)) {
      event.returnValue = null
      return
    }
    event.returnValue = { version: app.getVersion(), status: dataStatus, data: { ...data } }
  })

  ipcMain.on('storage:migrate', (event, legacy) => {
    if (!isFromApp(event) || dataStatus !== 'missing' || !isStringRecord(legacy)) return
    for (const [key, value] of Object.entries(legacy)) {
      if (key.startsWith('homework-overlay.') && !(key in data)) data[key] = value
    }
    dataStatus = 'ok'
    // Written at once, even if there was nothing to take over: localStorage is not read again.
    flushData()
  })

  ipcMain.on('storage:write', (event, key, value) => {
    if (!isFromApp(event) || typeof key !== 'string' || typeof value !== 'string') return
    data[key] = value
    dataStatus = 'ok'
    scheduleWrite()
  })

  // Kept until closed, so a notification is not garbage-collected while it is shown.
  const shownNotifications = new Set()

  ipcMain.on('notify', (event, notification) => {
    if (!isFromApp(event) || typeof notification !== 'object' || notification === null) return
    const { title, body } = notification
    if (typeof title !== 'string' || typeof body !== 'string') return
    if (!Notification.isSupported()) return
    const shown = new Notification({ title, body })
    shownNotifications.add(shown)
    shown.on('click', () => showOverlay())
    shown.on('close', () => shownNotifications.delete(shown))
    shown.on('failed', (_event, error) => {
      console.error('The notification could not be shown.', error)
      shownNotifications.delete(shown)
    })
    shown.show()
  })

  const MAX_OPEN_FILE_BYTES = 5 * 1024 * 1024

  ipcMain.handle('file:save', async (event, options) => {
    if (!isFromApp(event) || typeof options !== 'object' || options === null) return false
    const { suggestedName, content } = options
    if (typeof suggestedName !== 'string' || typeof content !== 'string') return false
    // Only a file name, never a folder: the user picks where it goes.
    const name = path.basename(suggestedName.replaceAll('\\', '/')) || 'homework-overlay.txt'
    const result = await dialog.showSaveDialog(mainWindow, {
      defaultPath: path.join(app.getPath('documents'), name),
    })
    if (result.canceled || !result.filePath) return false
    try {
      await fs.writeFile(result.filePath, content, 'utf8')
      return true
    } catch (error) {
      console.error('Could not save the file.', error)
      return false
    }
  })

  ipcMain.handle('file:open', async (event) => {
    if (!isFromApp(event)) return null
    const result = await dialog.showOpenDialog(mainWindow, { properties: ['openFile'] })
    const [filePath] = result.filePaths
    if (result.canceled || !filePath) return null
    try {
      const stats = await fs.stat(filePath)
      // A wrong pick (a video, a disk image) must not freeze the app.
      if (!stats.isFile() || stats.size > MAX_OPEN_FILE_BYTES) return null
      return await fs.readFile(filePath, 'utf8')
    } catch (error) {
      console.error('Could not read the file.', error)
      return null
    }
  })

  ipcMain.handle('shortcut:set', (event, accelerator) => {
    if (!isFromApp(event) || typeof accelerator !== 'string') return false
    return setShortcut(accelerator)
  })

  ipcMain.handle('autostart:set', (event, enabled) => {
    if (!isFromApp(event) || typeof enabled !== 'boolean') return
    try {
      setStartWithComputer(enabled)
    } catch (error) {
      console.error('Could not change starting with the computer.', error)
    }
  })

  // Esc is not caught here: the page calls this when no part used the key.
  ipcMain.on('window:hide', (event) => {
    if (isFromApp(event)) hideOverlay()
  })
}

// ---------------------------------------------------------------------------
// The app. Only one runs at a time: a second start shows the running one's window.

function start() {
  loadData()
  registerIpcHandlers()

  app.on('second-instance', (_event, argv) => {
    // A second start at login (--hidden) leaves the running app as it is.
    if (!argv.includes('--hidden')) showOverlay()
  })

  app.whenReady().then(() => {
    createTray()
    createWindow()
  })

  app.on('before-quit', () => {
    isQuitting = true
    flushData()
  })

  app.on('will-quit', () => {
    globalShortcut.unregisterAll()
    flushData()
  })

  // The window is only hidden, so this happens only while quitting. Stay in the tray otherwise.
  app.on('window-all-closed', () => {})

  // Stopped from outside (Ctrl+C in the terminal, system shutdown on Linux): quit properly, so the data is saved.
  for (const signal of ['SIGINT', 'SIGTERM']) {
    process.on(signal, () => app.quit())
  }
}

if (app.requestSingleInstanceLock()) {
  start()
} else {
  app.quit()
}
