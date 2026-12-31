import { app, Menu } from 'electron';
import type { PlatformAdapter } from './types';

export const windowsPlatform: PlatformAdapter = {
  os: 'windows',
  // hide() 직후에는 화면 합성기(DWM)가 이전 장면을 몇 프레임 더 보여 준다.
  // 바로 찍으면 우리 창이 흐릿하게 남으므로 넉넉히 기다린다.
  hideSettleMs: 150,
  trayIcon: 'tray.png',
  floatingWindowOptions: {},
  prepareApp() {
    app.setAppUserModelId('kr.screenask.app');
    Menu.setApplicationMenu(null);
  },
  screenAccess: () => 'granted',
  openScreenSettings: async () => {},
  floatAboveApps(win, layer) {
    // pop-up-menu 이상이어야 작업 표시줄까지 덮는다.
    win.setAlwaysOnTop(true, layer === 'cover' ? 'screen-saver' : 'floating');
  },
};
