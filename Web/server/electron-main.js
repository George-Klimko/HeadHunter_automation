// electron-main.js
import { app, BrowserWindow, Menu, ipcMain, dialog } from 'electron';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { App } from './App.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

let mainWindow;
let appInstance;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: join(__dirname, 'electron-preload.js')
    },
    icon: join(__dirname, 'icon.png'),
    title: 'HH Autoresponder'
  });

  mainWindow.loadFile('electron-index.html');
  
  // Открываем DevTools в режиме разработки
  if (process.argv.includes('--dev')) {
    mainWindow.webContents.openDevTools();
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

// Создаем меню приложения
function createMenu() {
  const template = [
    {
      label: 'Файл',
      submenu: [
        {
          label: 'Выход',
          accelerator: 'Ctrl+Q',
          click() {
            app.quit();
          }
        }
      ]
    },
    {
      label: 'Настройки',
      submenu: [
        {
          label: 'Конфигурация',
          click() {
            mainWindow.webContents.send('open-settings');
          }
        }
      ]
    }
  ];

  const menu = Menu.buildFromTemplate(template);
  Menu.setApplicationMenu(menu);
}

app.whenReady().then(() => {
  createWindow();
  createMenu();
  
  appInstance = new App();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

// IPC обработчики
ipcMain.handle('start-rec', async (event, coverLetter) => {
  try {
    await appInstance.startRec(coverLetter);
    return { success: true, message: 'Отклик по рекомендациям запущен' };
  } catch (error) {
    return { success: false, message: `Ошибка: ${error.message}` };
  }
});

ipcMain.handle('start-filtr', async (event, coverLetter) => {
  try {
    await appInstance.startFiltr(coverLetter);
    return { success: true, message: 'Отклик по фильтрам запущен' };
  } catch (error) {
    return { success: false, message: `Ошибка: ${error.message}` };
  }
});

ipcMain.handle('get-config', async () => {
  try {
    const config = await appInstance.browserManager?.getConfig();
    return config;
  } catch (error) {
    return null;
  }
});

ipcMain.handle('save-config', async (event, newConfig) => {
  try {
    // Сохраняем конфиг в файл
    const fs = await import('fs-extra');
    await fs.writeJson('./config.json', newConfig, { spaces: 2 });
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('select-file', async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ['openFile'],
    filters: [
      { name: 'Text Files', extensions: ['txt'] }
    ]
  });

  // В electron-main.js добавляем новые IPC обработчики:

ipcMain.handle('stop-app', async () => {
  try {
    if (appInstance) {
      await appInstance.stop();
      return { success: true, message: 'Приложение остановлено' };
    } else {
      return { success: false, message: 'Экземпляр приложения не найден' };
    }
  } catch (error) {
    return { success: false, message: `Ошибка остановки: ${error.message}` };
  }
});

ipcMain.handle('get-app-status', async () => {
  try {
    if (appInstance) {
      return appInstance.getStatus();
    } else {
      return { isRunning: false, processes: [] };
    }
  } catch (error) {
    return { isRunning: false, processes: [], error: error.message };
  }
});

// Добавляем периодическую проверку статуса
function startStatusPolling() {
  setInterval(async () => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      const status = appInstance ? appInstance.getStatus() : { isRunning: false };
      mainWindow.webContents.send('app-status-update', status);
    }
  }, 1000);
}

// Вызываем в app.whenReady():
app.whenReady().then(() => {
  createWindow();
  createMenu();
  appInstance = new App();
  startStatusPolling();
});
  
  return result;
});