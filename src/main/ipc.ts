import { type BrowserWindow, ipcMain } from 'electron';
import { z } from 'zod';
import {
  AcceleratorSchema,
  AiSiteSchema,
  FractionRectSchema,
  QuestionSchema,
  ShortcutActionSchema,
} from '../shared/schemas';
import {
  addMask,
  forgetCapture,
  showPermissionGuide,
  startCapture,
  undoMask,
} from './captureFlow';
import { copyText, sendToSite } from './handoff';
import { panelState, panelWindow, updatePanel } from './panel';
import { platform } from './platform';
import { registerSelectorIpc } from './selector';
import { getSettings, updateSettings } from './settingsStore';
import { openSettings, pushSettingsState, settingsState, settingsWindow } from './settingsWindow';
import { changeShortcut, pauseShortcuts, resetShortcuts, resumeShortcuts } from './shortcuts';

type Handler = (...args: unknown[]) => unknown;

function handleFrom(owner: () => BrowserWindow | null, channel: string, handler: Handler): void {
  ipcMain.handle(channel, (event, ...args: unknown[]) => {
    const contents = owner()?.webContents;
    if (!contents || event.sender !== contents || event.senderFrame !== contents.mainFrame) {
      throw new Error('허용되지 않은 요청');
    }
    return handler(...args);
  });
}

export function registerIpc(relaunch: () => void): void {
  const panel = (channel: string, handler: Handler): void =>
    handleFrom(panelWindow, `panel:${channel}`, handler);
  const settings = (channel: string, handler: Handler): void =>
    handleFrom(settingsWindow, `settings:${channel}`, handler);

  panel('get-state', panelState);
  panel('capture', (action) => startCapture(ShortcutActionSchema.parse(action)));
  panel('reset', forgetCapture);
  panel('set-ai-site', (site) => {
    updateSettings({ aiSite: AiSiteSchema.parse(site) });
    updatePanel({});
  });
  panel('add-mask', (rect) => addMask(FractionRectSchema.parse(rect)));
  panel('undo-mask', undoMask);
  panel('accept-privacy-notice', () => {
    updateSettings({ privacyNoticeSeen: true });
    updatePanel({});
  });
  panel('send-to-site', async () => {
    const { capture } = panelState();
    if (!capture) throw new Error('보낼 캡처가 없음');
    await sendToSite(capture.png, getSettings().aiSite);
  });
  panel('copy-question', (text) => copyText(QuestionSchema.parse(text)));
  panel('open-screen-settings', () => platform.openScreenSettings());
  panel('show-permission-guide', showPermissionGuide);
  panel('close-notice', () => updatePanel({ notice: null }));
  panel('relaunch', relaunch);
  panel('open-settings', openSettings);
  panel('hide', () => panelWindow()?.hide());

  // 단축키가 바뀌면 패널의 안내 문구도 함께 바꾼다.
  const refresh = (): void => {
    pushSettingsState();
    updatePanel({});
  };
  settings('get-state', settingsState);
  settings('set-recording', (recording) => {
    if (z.boolean().parse(recording)) pauseShortcuts();
    else resumeShortcuts();
  });
  settings('change-shortcut', (action, accelerator) => {
    const result = changeShortcut(
      ShortcutActionSchema.parse(action),
      AcceleratorSchema.parse(accelerator),
    );
    refresh();
    return result;
  });
  settings('reset-shortcuts', () => {
    resetShortcuts();
    refresh();
  });

  registerSelectorIpc();
}
