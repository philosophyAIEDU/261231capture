import type { BrowserWindow } from 'electron';
import type { SettingsState } from '../shared/types';
import { platform } from './platform';
import { getSettings } from './settingsStore';
import { failedShortcuts, resumeShortcuts } from './shortcuts';
import { createWindow } from './windows';

let win: BrowserWindow | null = null;

export const settingsWindow = (): BrowserWindow | null => win;
export const settingsState = (): SettingsState => ({
  os: platform.os,
  shortcuts: getSettings().shortcuts,
  failed: failedShortcuts(),
});

export const pushSettingsState = (): void => {
  win?.webContents.send('settings:state', settingsState());
};

export function openSettings(): void {
  if (win) {
    win.show();
    win.focus();
    return;
  }
  const created = createWindow('settings', {
    width: 520,
    height: 480,
    resizable: false,
    maximizable: false,
    fullscreenable: false,
    title: '단축키 설정',
    ...platform.floatingWindowOptions,
  });
  win = created;
  // 패널이 항상 위에 있으므로 설정 창도 같은 높이여야 가려지지 않는다.
  platform.floatAboveApps(created, 'panel');
  created.once('ready-to-show', () => {
    created.show();
    created.focus();
  });
  // 새 단축키를 입력받다가 창을 떠나도 기존 단축키가 꺼진 채 남지 않게 한다.
  created.on('blur', resumeShortcuts);
  created.on('closed', () => {
    win = null;
    resumeShortcuts();
  });
}
