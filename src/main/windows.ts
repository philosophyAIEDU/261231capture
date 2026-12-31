import { join } from 'node:path';
import { BrowserWindow, type BrowserWindowConstructorOptions } from 'electron';

export type Page = 'panel' | 'selector' | 'settings';

export function createWindow(page: Page, options: BrowserWindowConstructorOptions): BrowserWindow {
  const win = new BrowserWindow({
    show: false,
    ...options,
    webPreferences: {
      preload: join(import.meta.dirname, '../preload/index.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webviewTag: false,
      spellcheck: false,
    },
  });
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  win.webContents.on('will-navigate', (event) => event.preventDefault());

  const devServer = process.env['ELECTRON_RENDERER_URL'];
  const loading = devServer
    ? win.loadURL(`${devServer}/${page}/index.html`)
    : win.loadFile(join(import.meta.dirname, `../renderer/${page}/index.html`));
  // 여는 도중 창을 닫으면 실패로 끝나는데, 이때는 알릴 대상이 없다.
  loading.catch((error: unknown) => {
    if (!win.isDestroyed()) console.error(`${page} 창을 열지 못했습니다.`, error);
  });
  return win;
}
