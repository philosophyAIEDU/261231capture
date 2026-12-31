// 테스트에서 download.js를 타입과 함께 쓰기 위한 선언
export type Device = 'windows' | 'mac' | 'mobile' | 'other';
export interface PlatformRelease {
  ready: boolean;
  url: string;
  size: string;
  requires: string;
  signed: boolean;
}
export interface Release {
  version: string;
  windows: PlatformRelease;
  mac: PlatformRelease;
}
export function detectDevice(info?: {
  userAgent?: string;
  platform?: string;
  maxTouchPoints?: number;
}): Device;
export function isHttpsUrl(value: unknown): boolean;
export function parseRelease(raw: unknown): Release;
export function describe(version: string, item: PlatformRelease): string;
