import { type BrowserWindow, type Display, screen } from 'electron';
import type { CaptureView, PanelNotice, PanelState } from '../shared/types';
import { platform } from './platform';
import { getSettings } from './settingsStore';
import { createWindow } from './windows';

const WIDTH = 400;
const HEIGHT = 680;
const MARGIN = 16;

let win: BrowserWindow | null = null;
let quitting = false;
let placedDisplayId: number | null = null;
let capture: CaptureView | null = null;
let notice: PanelNotice = null;

export const panelWindow = (): BrowserWindow | null => win;
export const allowPanelToClose = (): void => {
  quitting = true;
};
export const panelState = (): PanelState => ({
  os: platform.os,
  settings: getSettings(),
  capture,
  notice,
});

export function updatePanel(change: { capture?: CaptureView | null; notice?: PanelNotice }): void {
  if (change.capture !== undefined) capture = change.capture;
  if (change.notice !== undefined) notice = change.notice;
  win?.webContents.send('panel:state', panelState());
}

function create(): BrowserWindow {
  const created = createWindow('panel', {
    width: WIDTH,
    height: HEIGHT,
    minWidth: 360,
    minHeight: 420,
    frame: false,
    maximizable: false,
    fullscreenable: false,
    skipTaskbar: true,
    acceptFirstMouse: true,
    title: '[필로소피 AI 교육] 캡처 도구',
    ...platform.floatingWindowOptions,
  });
  platform.floatAboveApps(created, 'panel');
  created.on('close', (event) => {
    if (quitting) return;
    // 닫아도 단축키와 쓰던 질문이 살아 있도록 숨기기만 한다.
    event.preventDefault();
    created.hide();
  });
  created.on('closed', () => {
    win = null;
  });
  // 화면이 죽으면 빈 창만 남으므로 다시 불러온다.
  created.webContents.on('render-process-gone', () => {
    if (!quitting) created.webContents.reload();
  });
  return created;
}

export function showPanel(on?: Display): void {
  win ??= create();
  const display = on ?? screen.getDisplayNearestPoint(screen.getCursorScreenPoint());
  // 같은 모니터에서는 사용자가 옮겨 둔 자리를 지킨다.
  if (placedDisplayId === null || (on && placedDisplayId !== display.id)) {
    const area = display.workArea;
    const height = Math.min(HEIGHT, area.height - MARGIN * 2);
    win.setBounds({
      x: area.x + area.width - WIDTH - MARGIN,
      y: area.y + MARGIN,
      width: WIDTH,
      height,
    });
    placedDisplayId = display.id;
  }
  win.show();
  win.focus();
  win.webContents.focus();
}
