import { app, Menu, shell, systemPreferences } from 'electron';
import { APP_NAME } from '../../shared/config';
import type { PlatformAdapter } from './types';

// 외부 웹 링크가 아니라 시스템 설정의 '화면 기록' 화면을 여는 고정 주소다.
const SCREEN_SETTINGS_URL =
  'x-apple.systempreferences:com.apple.preference.security?Privacy_ScreenCapture';

export const macPlatform: PlatformAdapter = {
  os: 'mac',
  // 창이 사라지는 애니메이션이 캡처에 찍히지 않게 기다린다.
  hideSettleMs: 200,
  trayIcon: 'trayTemplate.png',
  // panel 종류만 전체 화면 앱 위에서 그 앱의 초점을 빼앗지 않고 뜰 수 있다.
  floatingWindowOptions: { type: 'panel', hiddenInMissionControl: true },
  prepareApp() {
    app.setActivationPolicy('accessory');
    // Mac은 메뉴에 편집 항목이 없으면 입력칸에서 ⌘+C, ⌘+V, ⌘+A가 동작하지 않는다.
    Menu.setApplicationMenu(
      Menu.buildFromTemplate([
        { label: APP_NAME, submenu: [{ role: 'close', label: '창 닫기' }] },
        { role: 'editMenu', label: '편집' },
      ]),
    );
  },
  screenAccess: () => systemPreferences.getMediaAccessStatus('screen'),
  openScreenSettings: () => shell.openExternal(SCREEN_SETTINGS_URL),
  floatAboveApps(win, layer) {
    win.setAlwaysOnTop(true, layer === 'cover' ? 'screen-saver' : 'floating');
    // 이미 accessory 앱이라 종류 변환이 필요 없다. 변환하면 창이 잠깐 사라졌다 나타난다.
    win.setVisibleOnAllWorkspaces(true, {
      visibleOnFullScreen: true,
      skipTransformProcessType: true,
    });
  },
};
