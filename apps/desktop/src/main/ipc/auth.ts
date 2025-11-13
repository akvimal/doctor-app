import { ipcMain } from 'electron';
import Store from 'electron-store';

const store = new Store();

export const authHandlers = () => {
  // Save auth token
  ipcMain.handle('auth:saveToken', async (_, token: string) => {
    store.set('authToken', token);
    return { success: true };
  });

  // Get auth token
  ipcMain.handle('auth:getToken', async () => {
    return store.get('authToken');
  });

  // Clear auth token
  ipcMain.handle('auth:clearToken', async () => {
    store.delete('authToken');
    return { success: true };
  });

  // Save tenant context
  ipcMain.handle('auth:saveTenant', async (_, tenant: any) => {
    store.set('tenant', tenant);
    return { success: true };
  });

  // Get tenant context
  ipcMain.handle('auth:getTenant', async () => {
    return store.get('tenant');
  });

  // Clear tenant context
  ipcMain.handle('auth:clearTenant', async () => {
    store.delete('tenant');
    return { success: true };
  });
};
