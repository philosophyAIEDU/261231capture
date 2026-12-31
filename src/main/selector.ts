import {
  type BrowserWindow,
  type Display,
  globalShortcut,
  ipcMain,
  type NativeImage,
  screen,
  type WebContents,
} from 'electron';
import type { FractionRect } from '../shared/coords';
import { FractionRectSchema } from '../shared/schemas';
import { platform } from './platform';
import { createWindow } from './windows';

export interface Selection {
  displayId: number;
  rect: FractionRect;
}

interface Cover {
  win: BrowserWindow;
  display: Display;
  image: NativeImage;
}

let covers: Cover[] = [];
let finish: ((selection: Selection | null) => void) | null = null;

const coverOf = (sender: WebContents): Cover | undefined =>
  covers.find(({ win }) => !win.isDestroyed() && win.webContents === sender);

function createCover(display: Display, image: NativeImage): Cover {
  const win = createWindow('selector', {
    ...display.bounds,
    frame: false,
    resizable: false,
    movable: false,
    minimizable: false,
    maximizable: false,
    fullscreenable: false,
    skipTaskbar: true,
    hasShadow: false,
    roundedCorners: false,
    thickFrame: false,
    enableLargerThanScreen: true,
    acceptFirstMouse: true,
    backgroundColor: '#000000',
    ...platform.floatingWindowOptions,
  });
  platform.floatAboveApps(win, 'cover');
  // 배율이 다른 모니터에 만들면 처음 크기가 주 모니터 배율로 계산될 수 있어 한 번 더 맞춘다.
  win.setBounds(display.bounds);
  win.on('closed', () => finish?.(null));
  win.webContents.on('render-process-gone', () => finish?.(null));
  return { win, display, image };
}

/** 찍어 둔 화면을 모니터마다 덮어 보여 주고 영역을 고르게 한다. 취소하면 null. */
export function selectRegion(
  displays: Display[],
  images: Map<number, NativeImage>,
): Promise<Selection | null> {
  return new Promise((resolve) => {
    const cancel = (): void => finish?.(null);
    finish = (selection) => {
      finish = null;
      globalShortcut.unregister('Escape');
      screen.off('display-metrics-changed', cancel);
      screen.off('display-removed', cancel);
      const closing = covers;
      covers = [];
      closing.forEach(({ win }) => win.destroy());
      resolve(selection);
    };
    for (const display of displays) {
      const image = images.get(display.id);
      if (image) covers.push(createCover(display, image));
    }
    // 초점이 다른 창이나 다른 모니터에 있어도 Esc로 빠져나올 수 있어야 한다.
    globalShortcut.register('Escape', cancel);
    screen.on('display-metrics-changed', cancel);
    screen.on('display-removed', cancel);
  });
}

export function registerSelectorIpc(): void {
  ipcMain.handle('selector:get-image', (event) => {
    const cover = coverOf(event.sender);
    if (!cover) throw new Error('허용되지 않은 요청');
    // 고르는 동안 보여 줄 그림이라 빠른 JPEG를 쓴다. 자르기는 원본에서 한다.
    return cover.image.toJPEG(92);
  });
  ipcMain.on('selector:ready', (event) => {
    const cover = coverOf(event.sender);
    if (!cover) return;
    cover.win.show();
    cover.win.setBounds(cover.display.bounds);
    const cursorDisplay = screen.getDisplayNearestPoint(screen.getCursorScreenPoint());
    if (cover.display.id === cursorDisplay.id) cover.win.focus();
  });
  ipcMain.on('selector:select', (event, raw: unknown) => {
    const cover = coverOf(event.sender);
    const rect = FractionRectSchema.safeParse(raw);
    if (cover && rect.success) finish?.({ displayId: cover.display.id, rect: rect.data });
  });
  ipcMain.on('selector:cancel', (event) => {
    if (coverOf(event.sender)) finish?.(null);
  });
}
