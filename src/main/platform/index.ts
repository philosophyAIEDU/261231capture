import { macPlatform } from './mac';
import type { PlatformAdapter } from './types';
import { windowsPlatform } from './windows';

export const platform: PlatformAdapter =
  process.platform === 'darwin' ? macPlatform : windowsPlatform;
