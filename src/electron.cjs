const windowStateManager = require('electron-window-state');
const contextMenu = require('electron-context-menu');
const {app, BrowserWindow, ipcMain, Tray, Menu, dialog} = require('electron');
const serve = require('electron-serve');
const path = require('path');
const spawn = require('child_process').spawn;

const linux = process.platform === 'linux';
const appRoot = app.isPackaged ? process.resourcesPath : path.resolve(__dirname, '..');
const appBin = path.join(appRoot, 'bin');

try {
    require('electron-reloader')(module);
} catch (e) {
    console.error(e);
}

const serveURL = serve({directory: "."});
const dev = !app.isPackaged;
// electron-serve loads the packaged window at app://-.
const rendererOrigin = dev ? `http://localhost:${process.env.PORT || 3000}` : 'app://-';
let mainWindow;

function createWindow() {
    let windowState = windowStateManager({
        defaultWidth: 500,
        defaultHeight: 600,
    });

    const mainWindow = new BrowserWindow({
        backgroundColor: '#121212',
        frame: false,
        autoHideMenuBar: true,
        minHeight: 600,
        minWidth: 500,
        maxHeight: 600,
        maxWidth: 500,
        webPreferences: {
            enableRemoteModule: false,
            contextIsolation: true,
            nodeIntegration: false,
            spellcheck: false,
            devTools: dev,
            preload: path.join(__dirname, "preload.cjs")
        },
        x: windowState.x,
        y: windowState.y,
        width: windowState.width,
        height: windowState.height,
    });

    windowState.manage(mainWindow);

    mainWindow.once('ready-to-show', () => {
        mainWindow.show();
        mainWindow.focus();
    });

    mainWindow.on('close', () => {
        mainWindow.hide()
    });

    return mainWindow;
}

contextMenu({
    showLookUpSelection: false,
    showSearchWithGoogle: false,
    showCopyImage: false,
    prepend: (defaultActions, params, browserWindow) => [
        {
            label: 'Make App 💻',
        },
    ],
});

function loadVite() {
    mainWindow.loadURL(rendererOrigin).catch((e) => {
        console.log('Error loading URL, retrying', e);
        setTimeout(loadVite, 200);
    });
}

function createMainWindow() {
    mainWindow = createWindow();
    if (dev) loadVite();
    else serveURL(mainWindow);
}

app.once('ready', createMainWindow);

let tray
app.whenReady().then(() => {
    tray = new Tray(path.join(appBin, 'tray@2x.png'))
    const contextMenu = Menu.buildFromTemplate([
        {
            label: 'Show', click: function () {
                mainWindow.show()
                app.dock?.show()
            }
        },
        {
            label: 'Hide', click: function () {
                mainWindow.hide()
                app.dock?.hide()
            }
        },
        {
            label: 'Quit', click: function () {
                stopNode()
                app.quit()
            }
        },
    ])
    tray.setToolTip('This is my application.')
    tray.setContextMenu(contextMenu)
    if (process.platform === 'darwin') tray.setIgnoreDoubleClickEvents(true)
})

app.on('activate', () => {
    if (!mainWindow) {
        createMainWindow();
    }
});

app.on('window-all-closed', () => {
    if (linux) {
        app.quit()
    } else if (process.platform !== 'darwin'){
        mainWindow.hide()
    }
});

ipcMain.on('hide', () => {
    if (linux) return mainWindow.minimize()
    app.dock?.hide()
    mainWindow.hide()
})

ipcMain.on('min', () => {
    mainWindow.minimize()
})

ipcMain.on('to-main', (event, count) => {
    return mainWindow.webContents.send('from-main', `next count is ${count + 1}`);
})

let kryptokrona
let running = false
let startPending = false
let restartTimer
let quitting = false
if (linux) app.on('before-quit', () => {
    quitting = true
    stopNode()
})

ipcMain.on('startNode', () => {
    startNode()
})

ipcMain.on('stopNode', () => {
    stopNode()
})

ipcMain.on('restartNode', () => {
    restartNode()
})

const startNode = () => {
    if(running === false) {
        if (linux) {
            if (quitting) return
            // A signalled daemon can still hold its data directory and ports.
            if (kryptokrona) {
                startPending = true
                return
            }
            const daemon = path.join(appBin, dev ? 'linux-x64' : '', 'kryptokronad')
            const cwd = app.getPath('userData')
            const log = path.join(cwd, 'kryptokronad.log')
            let child
            const failed = message => {
                running = false
                dialog.showErrorBox('kryptokronad stopped', message)
                mainWindow.reload()
            }
            try {
                child = spawn(daemon, [
                    '--no-console', `--enable-cors=${rendererOrigin}`, '--enable-blockexplorer',
                    '--rpc-bind-ip=127.0.0.1', '--rpc-bind-port=11898', `--log-file=${log}`
                ], {cwd, stdio: 'ignore'})
            } catch (error) {
                return failed(error.message)
            }
            kryptokrona = child
            const finished = message => {
                if (kryptokrona !== child) return
                kryptokrona = undefined
                if (startPending) {
                    startPending = false
                    return startNode()
                }
                if (running) failed(message)
            }
            child.on('error', error => {
                if (!child.pid) finished(error.message)
                else dialog.showErrorBox('kryptokronad error', error.message)
            })
            child.once('exit', () => finished(`Check the daemon log at ${log}`))
        } else {
            kryptokrona = spawn(path.join(appBin, 'kryptokrona') + ' --enable-cors=* --enable-blockexplorer --rpc-bind-ip=0.0.0.0 --rpc-bind-port=11898', {
                shell: true,
                detached: true
            })
        }
    }
    console.log('Starting node')
    running = true
}

const stopNode = () => {
    console.log('Stopping node')
    if (linux) startPending = false
    else clearTimeout(restartTimer)
    if(running === true) {
        if (linux) kryptokrona.kill('SIGINT')
        else process.kill(-kryptokrona.pid, 'SIGINT')
        running = false
    }
}

const restartNode = () => {
    console.log('Restarting node');
    stopNode()
    if (linux) return startNode()
    restartTimer = setTimeout(startNode, 15000)
}



