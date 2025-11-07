// electron-preload.js
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  startRec: (coverLetter) => ipcRenderer.invoke('start-rec', coverLetter),
  startFiltr: (coverLetter) => ipcRenderer.invoke('start-filtr', coverLetter),
  getConfig: () => ipcRenderer.invoke('get-config'),
  saveConfig: (config) => ipcRenderer.invoke('save-config', config),
  selectFile: () => ipcRenderer.invoke('select-file'),
  
  // Слушатели событий
  onSettingsOpen: (callback) => ipcRenderer.on('open-settings', callback)
});