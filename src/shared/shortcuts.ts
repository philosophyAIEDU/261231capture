import type { Os, ShortcutAction, Shortcuts } from './types';

export const SHORTCUT_LABELS: Record<ShortcutAction, string> = {
  region: '영역 찍기',
  screen: '전체 화면 찍기',
  next: '다음 단계',
};

export function defaultShortcuts(os: Os): Shortcuts {
  return os === 'mac'
    ? { region: 'Command+Shift+Space', screen: 'Command+Shift+1', next: 'Command+Shift+2' }
    : { region: 'Control+Shift+Space', screen: 'Control+Shift+F11', next: 'Control+Shift+F12' };
}

const MODIFIERS = ['Command', 'Control', 'Alt', 'Shift'];
const KEY_PATTERN = /^([A-Z0-9]|F([1-9]|1[0-9]|2[0-4])|Space)$/;

// 조합 키가 하나뿐이면 Ctrl+C, Alt+F4처럼 모든 프로그램이 쓰는 단축키를 빼앗을 수 있다.
export function isValidAccelerator(accelerator: string): boolean {
  const parts = accelerator.split('+');
  const key = parts.pop() ?? '';
  return (
    KEY_PATTERN.test(key) &&
    parts.length >= 2 &&
    new Set(parts).size === parts.length &&
    parts.every((part) => MODIFIERS.includes(part))
  );
}

export interface KeyPress {
  code: string;
  ctrlKey: boolean;
  altKey: boolean;
  shiftKey: boolean;
  metaKey: boolean;
}

/** 단축키로 쓸 수 없는 조합이면 null. 한글 입력 상태에서도 되도록 글자가 아닌 자판 위치를 본다. */
export function acceleratorFromKey(press: KeyPress, os: Os): string | null {
  // Windows 키 조합은 운영체제가 먼저 가져가므로 받지 않는다.
  if (press.metaKey && os !== 'mac') return null;
  const key = press.code.replace(/^Key|^Digit/, '');
  const parts = [
    press.metaKey && 'Command',
    press.ctrlKey && 'Control',
    press.altKey && 'Alt',
    press.shiftKey && 'Shift',
    key,
  ].filter((part) => part !== false);
  const accelerator = parts.join('+');
  return isValidAccelerator(accelerator) ? accelerator : null;
}

export function formatAccelerator(accelerator: string, os: Os): string {
  const names: Record<string, string> =
    os === 'mac' ? { Command: '⌘', Control: 'Control', Alt: 'Option' } : { Control: 'Ctrl' };
  return accelerator
    .split('+')
    .map((part) => names[part] ?? part)
    .join('+');
}

export const pasteKey = (os: Os): string => (os === 'mac' ? '⌘+V' : 'Ctrl+V');
