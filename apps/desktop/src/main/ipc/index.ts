import { ipcMain } from 'electron';
import { authHandlers } from './auth';
import { patientHandlers } from './patients';
import { storageHandlers } from './storage';

export const setupIpcHandlers = () => {
  console.log('Setting up IPC handlers...');

  // Setup all handlers
  authHandlers();
  patientHandlers();
  storageHandlers();

  // Health check
  ipcMain.handle('ping', () => {
    return 'pong';
  });
};
