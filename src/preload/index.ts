import { contextBridge, ipcRenderer } from 'electron';
import type { PanelState, ScreenAskApi, SettingsState } from '../shared/types';

function subscribe<T>(channel: string, listener: (value: T) => void): () => void {
  const handler = (_event: Electron.IpcRendererEvent, value: T): void => listener(value);
  ipcRenderer.on(channel, handler);
  return () => ipcRenderer.removeListener(channel, handler);
}

// 어떤 창이 어떤 기능을 쓸 수 있는지는 메인 프로세스가 보낸 창을 확인해 다시 검사한다.
const api: ScreenAskApi = {
  panel: {
    getState: () => ipcRenderer.invoke('panel:get-state'),
    onState: (listener) => subscribe<PanelState>('panel:state', listener),
    capture: (action) => ipcRenderer.invoke('panel:capture', action),
    reset: () => ipcRenderer.invoke('panel:reset'),
    setAiSite: (site) => ipcRenderer.invoke('panel:set-ai-site', site),
    addMask: (rect) => ipcRenderer.invoke('panel:add-mask', rect),
    undoMask: () => ipcRenderer.invoke('panel:undo-mask'),
    acceptPrivacyNotice: () => ipcRenderer.invoke('panel:accept-privacy-notice'),
    sendToSite: () => ipcRenderer.invoke('panel:send-to-site'),
    copyQuestion: (text) => ipcRenderer.invoke('panel:copy-question', text),
    openScreenSettings: () => ipcRenderer.invoke('panel:open-screen-settings'),
    showPermissionGuide: () => ipcRenderer.invoke('panel:show-permission-guide'),
    closeNotice: () => ipcRenderer.invoke('panel:close-notice'),
    relaunch: () => ipcRenderer.invoke('panel:relaunch'),
    openSettings: () => ipcRenderer.invoke('panel:open-settings'),
    hide: () => ipcRenderer.invoke('panel:hide'),
  },
  selector: {
    getImage: () => ipcRenderer.invoke('selector:get-image'),
    ready: () => ipcRenderer.send('selector:ready'),
    select: (rect) => ipcRenderer.send('selector:select', rect),
    cancel: () => ipcRenderer.send('selector:cancel'),
  },
  settings: {
    getState: () => ipcRenderer.invoke('settings:get-state'),
    onState: (listener) => subscribe<SettingsState>('settings:state', listener),
    setRecording: (recording) => ipcRenderer.invoke('settings:set-recording', recording),
    changeShortcut: (action, accelerator) =>
      ipcRenderer.invoke('settings:change-shortcut', action, accelerator),
    resetShortcuts: () => ipcRenderer.invoke('settings:reset-shortcuts'),
  },
};

contextBridge.exposeInMainWorld('screenAsk', api);
