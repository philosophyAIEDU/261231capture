import { join } from 'node:path';
import { app, globalShortcut, session } from 'electron';
import { startCapture } from './captureFlow';
import { registerIpc } from './ipc';
import { allowPanelToClose, showPanel } from './panel';
import { platform } from './platform';
import { openSettings } from './settingsWindow';
import { failedShortcuts, startShortcuts } from './shortcuts';
import { createTray } from './tray';

// 한글 경로에서 문제가 생기지 않게 설정 폴더는 영문 이름으로 고정한다.
app.setPath('userData', join(app.getPath('appData'), 'ScreenAsk'));

function relaunch(): void {
  app.relaunch();
  app.quit();
}

function start(): void {
  platform.prepareApp();
  session.defaultSession.setPermissionRequestHandler((_contents, _permission, callback) =>
    callback(false),
  );
  // 켜 두면 맞춤법 사전을 받으려고 사용자가 모르게 Google 서버에 접속한다.
  session.defaultSession.setSpellCheckerEnabled(false);
  registerIpc(relaunch);
  createTray();
  startShortcuts((action) => void startCapture(action));
  showPanel();
  if (failedShortcuts().length > 0) openSettings();
}

// 두 번 실행하면 같은 단축키를 서로 빼앗으므로 이미 켜진 앱을 보여 준다.
if (app.requestSingleInstanceLock()) {
  app.on('second-instance', () => showPanel());
  app.on('activate', () => showPanel());
  app.on('before-quit', allowPanelToClose);
  app.on('will-quit', () => globalShortcut.unregisterAll());
  // 듣고 있기만 해도 창이 모두 닫혔을 때 앱이 꺼지지 않는다.
  app.on('window-all-closed', () => {});
  void app.whenReady().then(start);
} else {
  app.quit();
}
