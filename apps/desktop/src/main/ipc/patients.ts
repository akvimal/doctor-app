import { ipcMain } from 'electron';

export const patientHandlers = () => {
  // Placeholder for patient-specific IPC handlers
  // These will call the API service through axios

  ipcMain.handle('patient:getAll', async (_, params) => {
    // This would call the API
    // For now, return mock data
    return {
      data: [],
      meta: { total: 0, page: 1, limit: 20 },
    };
  });

  ipcMain.handle('patient:getOne', async (_, id: string) => {
    return null;
  });

  ipcMain.handle('patient:create', async (_, data: any) => {
    return { success: true, data };
  });

  ipcMain.handle('patient:update', async (_, { id, data }) => {
    return { success: true, data };
  });

  ipcMain.handle('patient:delete', async (_, id: string) => {
    return { success: true };
  });
};
