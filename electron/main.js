// The desktop side of the app: opens the window that shows the React app, and does
// for the page what a web page cannot do itself (see preload.cjs for the bridge).
// Runs in Electron's main process (Node), not in the page.

import { app, BrowserWindow, dialog, ipcMain, Notification } from 'electron'
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { isStringRecord, loadDataFile, writeDataFile } from './dataFile.js'

// Set by `npm run app`: the address of the Vite dev server.
// Without it the window shows the built app from dist/.
const devServerUrl = process.env.VITE_DEV_SERVER_URL

const here = path.dirname(fileURLToPath(import.meta.url))

/** @type {BrowserWindow | null} */
let mainWindow = null

// ---------------------------------------------------------------------------
// Saved data: kept in memory here, written to data.json in the app's data folder.

const dataDir = app.getPath('userData')
const loaded = loadDataFile(dataDir)
/** Key → string, exactly what the page passed to `storage.write`. */
const data = loaded.data
/** What the next page start is told: 'missing' makes the preload take over sprint 1's localStorage. */
let dataStatus = loaded.status === 'missing' ? 'missing' : 'ok'
/** False if data.json could not be read or moved aside: then it is never overwritten. */
const canWrite = loaded.writable

if (loaded.status === 'broken') {
  console.warn(`data.json could not be read. It was renamed to ${loaded.brokenPath ?? '(rename failed)'}; starting empty.`)
}
if (!canWrite) {
  console.error(`data.json in ${dataDir} cannot be read or moved aside. Changes are kept in memory only.`, loaded.error)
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
// The window.

/** Shows the window, brings it to the front and gives it the focus. */
function showWindow() {
  if (!mainWindow) return
  if (mainWindow.isMinimized()) mainWindow.restore()
  mainWindow.show()
  mainWindow.focus()
}

function createWindow() {
  mainWindow = new BrowserWindow({
    // The size of the page area, as in the wireframe.
    width: 1280,
    height: 800,
    useContentSize: true,
    autoHideMenuBar: true,
    title: 'Homework Overlay',
    webPreferences: {
      // The page is a normal web page: it gets no access to Node or the file system.
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      // Puts the desktop bridge on window.homeworkOverlay.
      preload: path.join(here, 'preload.cjs'),
    },
  })

  if (devServerUrl) {
    mainWindow.loadURL(devServerUrl)
  } else {
    mainWindow.loadFile(path.join(here, '../dist/index.html'))
  }

  mainWindow.on('closed', () => {
    mainWindow = null
  })
}

// ---------------------------------------------------------------------------
// What the page may ask for (see preload.cjs). Every handler checks that the
// message comes from the app window's page and that its arguments have the right
// types, and ignores anything else. The page never names a path on the computer.

/** True if the message comes from the top frame of the app window. */
function isFromApp(event) {
  return mainWindow !== null && event.sender === mainWindow.webContents && !event.senderFrame?.parent
}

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
  shown.on('click', () => showWindow())
  shown.on('close', () => shownNotifications.delete(shown))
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

// Not built yet: the overlay shortcut, starting with the computer and hiding the window.
ipcMain.handle('shortcut:set', (event) => isFromApp(event))
ipcMain.handle('autostart:set', () => undefined)
ipcMain.on('window:hide', () => {})

// ---------------------------------------------------------------------------
// The app.

app.whenReady().then(createWindow)

app.on('before-quit', flushData)

app.on('window-all-closed', () => {
  app.quit()
})
