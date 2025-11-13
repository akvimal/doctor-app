import { contextBridge, ipcRenderer } from 'electron';

// Expose protected APIs to renderer process
contextBridge.exposeInMainWorld('electron', {
  // Auth APIs
  auth: {
    saveToken: (token: string) => ipcRenderer.invoke('auth:saveToken', token),
    getToken: () => ipcRenderer.invoke('auth:getToken'),
    clearToken: () => ipcRenderer.invoke('auth:clearToken'),
    saveTenant: (tenant: any) => ipcRenderer.invoke('auth:saveTenant', tenant),
    getTenant: () => ipcRenderer.invoke('auth:getTenant'),
    clearTenant: () => ipcRenderer.invoke('auth:clearTenant'),
  },

  // Patient APIs
  patients: {
    getAll: (params: any) => ipcRenderer.invoke('patient:getAll', params),
    getOne: (id: string) => ipcRenderer.invoke('patient:getOne', id),
    create: (data: any) => ipcRenderer.invoke('patient:create', data),
    update: (id: string, data: any) => ipcRenderer.invoke('patient:update', { id, data }),
    delete: (id: string) => ipcRenderer.invoke('patient:delete', id),
  },

  // Storage APIs
  storage: {
    set: (key: string, value: any) => ipcRenderer.invoke('storage:set', { key, value }),
    get: (key: string) => ipcRenderer.invoke('storage:get', key),
    delete: (key: string) => ipcRenderer.invoke('storage:delete', key),
    clear: () => ipcRenderer.invoke('storage:clear'),
  },

  // Utility APIs
  ping: () => ipcRenderer.invoke('ping'),
});

// Type definitions for TypeScript
export interface ElectronAPI {
  auth: {
    saveToken: (token: string) => Promise<{ success: boolean }>;
    getToken: () => Promise<string | null>;
    clearToken: () => Promise<{ success: boolean }>;
    saveTenant: (tenant: any) => Promise<{ success: boolean }>;
    getTenant: () => Promise<any>;
    clearTenant: () => Promise<{ success: boolean }>;
  };
  patients: {
    getAll: (params: any) => Promise<any>;
    getOne: (id: string) => Promise<any>;
    create: (data: any) => Promise<any>;
    update: (id: string, data: any) => Promise<any>;
    delete: (id: string) => Promise<any>;
  };
  storage: {
    set: (key: string, value: any) => Promise<{ success: boolean }>;
    get: (key: string) => Promise<any>;
    delete: (key: string) => Promise<{ success: boolean }>;
    clear: () => Promise<{ success: boolean }>;
  };
  ping: () => Promise<string>;
}

declare global {
  interface Window {
    electron: ElectronAPI;
  }
}
