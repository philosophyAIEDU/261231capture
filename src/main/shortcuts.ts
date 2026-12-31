import { globalShortcut } from 'electron';
import { defaultShortcuts } from '../shared/shortcuts';
import type { ChangeShortcutResult, ShortcutAction } from '../shared/types';
import { platform } from './platform';
import { getSettings, updateSettings } from './settingsStore';

const ACTIONS: ShortcutAction[] = ['region', 'screen', 'next'];

let run: (action: ShortcutAction) => void = () => {};
let failed: ShortcutAction[] = [];
let registered: string[] = [];

export const failedShortcuts = (): ShortcutAction[] => failed;

function tryRegister(accelerator: string, callback: () => void): boolean {
  try {
    return globalShortcut.register(accelerator, callback);
  } catch {
    return false;
  }
}

export function pauseShortcuts(): void {
  registered.forEach((accelerator) => globalShortcut.unregister(accelerator));
  registered = [];
}

export function resumeShortcuts(): void {
  pauseShortcuts();
  const { shortcuts } = getSettings();
  failed = ACTIONS.filter((action) => {
    if (!tryRegister(shortcuts[action], () => run(action))) return true;
    registered.push(shortcuts[action]);
    return false;
  });
}

export function startShortcuts(onPress: (action: ShortcutAction) => void): void {
  run = onPress;
  resumeShortcuts();
}

export function changeShortcut(action: ShortcutAction, accelerator: string): ChangeShortcutResult {
  const { shortcuts } = getSettings();
  if (ACTIONS.some((other) => other !== action && shortcuts[other] === accelerator)) {
    resumeShortcuts();
    return 'duplicate';
  }
  pauseShortcuts();
  const available = tryRegister(accelerator, () => {});
  if (available) {
    globalShortcut.unregister(accelerator);
    updateSettings({ shortcuts: { ...shortcuts, [action]: accelerator } });
  }
  resumeShortcuts();
  return available ? 'ok' : 'in-use';
}

export function resetShortcuts(): void {
  updateSettings({ shortcuts: defaultShortcuts(platform.os) });
  resumeShortcuts();
}
