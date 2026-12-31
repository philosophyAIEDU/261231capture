import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { app } from 'electron';
import { parseSettings } from '../shared/schemas';
import type { Settings } from '../shared/types';
import { platform } from './platform';

const filePath = (): string => join(app.getPath('userData'), 'settings.json');

function load(): Settings {
  try {
    return parseSettings(JSON.parse(readFileSync(filePath(), 'utf8')), platform.os);
  } catch {
    return parseSettings(undefined, platform.os);
  }
}

let current: Settings | null = null;

export const getSettings = (): Settings => (current ??= load());

export function updateSettings(change: Partial<Settings>): void {
  current = { ...getSettings(), ...change };
  try {
    mkdirSync(dirname(filePath()), { recursive: true });
    // 쓰는 도중 꺼져도 기존 설정이 깨지지 않게 새 파일을 다 쓴 뒤 바꿔 놓는다.
    writeFileSync(`${filePath()}.tmp`, JSON.stringify(current, null, 2));
    renameSync(`${filePath()}.tmp`, filePath());
  } catch (error) {
    console.error('설정을 저장하지 못했습니다. 이번 실행 동안만 적용됩니다.', error);
  }
}
