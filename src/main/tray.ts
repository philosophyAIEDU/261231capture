import { join } from 'node:path';
import { app, Menu, nativeImage, Tray } from 'electron';
import { APP_NAME } from '../shared/config';
import { startCapture } from './captureFlow';
import { showPanel } from './panel';
import { platform } from './platform';
import { openSettings } from './settingsWindow';

// 변수로 붙잡아 두지 않으면 메모리 정리 때 트레이 아이콘이 사라진다.
let tray: Tray | null = null;

export function createTray(): void {
  const icon = nativeImage.createFromPath(join(app.getAppPath(), 'resources', platform.trayIcon));
  tray = new Tray(icon);
  tray.setToolTip(APP_NAME);
  tray.setContextMenu(
    Menu.buildFromTemplate([
      { label: '영역 찍기', click: () => void startCapture('region') },
      { label: '전체 화면 찍기', click: () => void startCapture('screen') },
      { label: '다음 단계 찍기', click: () => void startCapture('next') },
      { type: 'separator' },
      { label: '질문 창 열기', click: () => showPanel() },
      { label: '단축키 설정', click: openSettings },
      { type: 'separator' },
      { label: '완전히 종료', click: () => app.quit() },
    ]),
  );
  // Mac은 아이콘을 누르면 메뉴가 열리는 것이 관례다.
  if (platform.os === 'windows') tray.on('click', () => showPanel());
}
