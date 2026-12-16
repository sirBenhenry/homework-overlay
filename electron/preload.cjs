// The desktop bridge: puts `window.homeworkOverlay` into the page, with exactly the
// shape of `DesktopBridge` in src/shared/desktop.ts.
// Runs in the preload of the app window: sandboxed, before the page's own scripts.
// It must be CommonJS, and `require('electron')` gives only `contextBridge` and
// `ipcRenderer` here, nothing from Node. That is intended: the page gets functions
// to call, never Node or the file system.

const { contextBridge, ipcRenderer } = require('electron')

// Where sprint 1 kept the data: in the window's localStorage, under these keys.
const LEGACY_PREFIX = 'homework-overlay.'

// Reading must be synchronous, so the whole data is asked for once, now, and kept here.
const init = ipcRenderer.sendSync('bridge:init') ?? {}
const data = new Map(Object.entries(init.data ?? {}))

if (init.status === 'missing') {
  // First start with a data file: take over what sprint 1 saved in localStorage.
  // localStorage itself is left as it is, as a backup.
  const legacy = {}
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i)
      if (key === null || !key.startsWith(LEGACY_PREFIX)) continue
      const value = localStorage.getItem(key)
      if (value !== null) legacy[key] = value
    }
  } catch {
    // localStorage not available: there is nothing to take over.
  }
  for (const [key, value] of Object.entries(legacy)) data.set(key, value)
  ipcRenderer.send('storage:migrate', legacy)
}

const bridge = {
  kind: 'desktop',
  version: typeof init.version === 'string' ? init.version : '',

  storage: {
    read(key) {
      const value = data.get(String(key))
      return value === undefined ? null : value
    },
    write(key, value) {
      if (typeof key !== 'string' || typeof value !== 'string') return
      data.set(key, value)
      ipcRenderer.send('storage:write', key, value)
    },
    keys() {
      return [...data.keys()]
    },
  },

  setShortcut(accelerator) {
    return ipcRenderer.invoke('shortcut:set', accelerator)
  },

  async setStartWithComputer(enabled) {
    await ipcRenderer.invoke('autostart:set', enabled)
  },

  hideWindow() {
    ipcRenderer.send('window:hide')
  },

  notify(notification) {
    ipcRenderer.send('notify', { title: notification?.title, body: notification?.body })
  },

  saveTextFile(options) {
    return ipcRenderer.invoke('file:save', { suggestedName: options?.suggestedName, content: options?.content })
  },

  openTextFile() {
    return ipcRenderer.invoke('file:open')
  },
}

contextBridge.exposeInMainWorld('homeworkOverlay', bridge)
