import { describe, expect, it } from 'vitest';
import {
  acceleratorFromKey,
  defaultShortcuts,
  formatAccelerator,
  isValidAccelerator,
  pasteKey,
} from '../src/shared/shortcuts';

const press = (code: string, keys = '') => ({
  code,
  ctrlKey: keys.includes('c'),
  altKey: keys.includes('a'),
  shiftKey: keys.includes('s'),
  metaKey: keys.includes('m'),
});

describe('단축키 문구', () => {
  it('운영체제에 맞는 키 이름을 쓴다', () => {
    const labels = (os: 'windows' | 'mac') =>
      Object.values(defaultShortcuts(os)).map((key) => formatAccelerator(key, os));
    expect(labels('windows')).toEqual(['Ctrl+Shift+Space', 'Ctrl+Shift+F11', 'Ctrl+Shift+F12']);
    expect(labels('mac')).toEqual(['⌘+Shift+Space', '⌘+Shift+1', '⌘+Shift+2']);
    expect([pasteKey('windows'), pasteKey('mac')]).toEqual(['Ctrl+V', '⌘+V']);
  });
});

describe('새 단축키 입력', () => {
  it('누른 키를 단축키로 바꾼다', () => {
    expect(acceleratorFromKey(press('KeyQ', 'cs'), 'windows')).toBe('Control+Shift+Q');
    expect(acceleratorFromKey(press('Digit3', 'ms'), 'mac')).toBe('Command+Shift+3');
    expect(acceleratorFromKey(press('F9', 'ca'), 'windows')).toBe('Control+Alt+F9');
  });

  it('다른 프로그램의 기본 단축키를 빼앗는 조합은 받지 않는다', () => {
    expect(acceleratorFromKey(press('KeyC', 'c'), 'windows')).toBeNull();
    expect(acceleratorFromKey(press('F4', 'a'), 'windows')).toBeNull();
    expect(acceleratorFromKey(press('KeyS', 'ms'), 'windows')).toBeNull();
    expect(acceleratorFromKey(press('Comma', 'cs'), 'windows')).toBeNull();
  });

  it('설정 파일의 이상한 값을 걸러 낸다', () => {
    expect(isValidAccelerator('Control+Control+A')).toBe(false);
    expect(isValidAccelerator('Evil+Shift+A')).toBe(false);
    expect(isValidAccelerator('')).toBe(false);
  });
});
