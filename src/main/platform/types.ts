import type { BrowserWindow, BrowserWindowConstructorOptions } from 'electron';
import type { MediaAccessStatus } from '../../shared/captureRules';
import type { Os } from '../../shared/types';

export interface PlatformAdapter {
  os: Os;
  /** 창을 숨긴 뒤 화면에서 실제로 사라질 때까지 기다리는 시간 */
  hideSettleMs: number;
  trayIcon: string;
  floatingWindowOptions: BrowserWindowConstructorOptions;
  prepareApp(): void;
  screenAccess(): MediaAccessStatus;
  openScreenSettings(): Promise<void>;
  /** 전체 화면으로 쓰는 다른 앱 위에도 보이게 한다. */
  floatAboveApps(win: BrowserWindow, layer: 'panel' | 'cover'): void;
}
