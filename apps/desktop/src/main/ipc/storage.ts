import { ipcMain } from 'electron';
import Store from 'electron-store';

const store = new Store();

export const storageHandlers = () => {
  // Generic storage handlers
  ipcMain.handle('storage:set', async (_, { key, value }) => {
    store.set(key, value);
    return { success: true };
  });

  ipcMain.handle('storage:get', async (_, key: string) => {
    return store.get(key);
  });

  ipcMain.handle('storage:delete', async (_, key: string) => {
    store.delete(key);
    return { success: true };
  });

  ipcMain.handle('storage:clear', async () => {
    store.clear();
    return { success: true };
  });
};
