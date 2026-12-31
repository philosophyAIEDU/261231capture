import { describe, expect, it } from 'vitest';
import { describe as describeItem, detectDevice, parseRelease } from '../site/public/download.js';

const UA = {
  windows: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131 Safari/537.36',
  mac: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/18.1 Safari/605.1.15',
  iphone: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148',
  android: 'Mozilla/5.0 (Linux; Android 15; SM-S921N) AppleWebKit/537.36 Chrome/131 Mobile Safari/537.36',
  linux: 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/131 Safari/537.36',
};

describe('기기 감지', () => {
  it('Windows와 Mac을 구별한다', () => {
    expect(detectDevice({ userAgent: UA.windows, platform: 'Win32' })).toBe('windows');
    expect(detectDevice({ userAgent: UA.mac, platform: 'MacIntel', maxTouchPoints: 0 })).toBe('mac');
    expect(detectDevice({ userAgent: UA.linux, platform: 'Linux x86_64' })).toBe('other');
  });

  it('휴대폰과 Mac처럼 보이는 iPad는 모바일로 본다', () => {
    expect(detectDevice({ userAgent: UA.iphone })).toBe('mobile');
    expect(detectDevice({ userAgent: UA.android })).toBe('mobile');
    expect(detectDevice({ userAgent: UA.mac, platform: 'MacIntel', maxTouchPoints: 5 })).toBe('mobile');
    expect(detectDevice({ userAgent: UA.mac, platform: 'MacIntel', maxTouchPoints: 1 })).toBe('mobile');
  });
});

describe('다운로드 정보', () => {
  it('처음 상태(주소 없음)는 두 버튼 모두 준비 중이다', () => {
    const release = parseRelease({
      version: '',
      windows: { url: '', size: '', requires: 'Windows 10 / 11', signed: false },
      mac: { url: '', size: '', requires: 'macOS 13 이상', signed: false },
    });
    expect([release.windows.ready, release.mac.ready]).toEqual([false, false]);
    expect(describeItem(release.version, release.windows)).toBe('준비 중이에요 · Windows 10 / 11');
  });

  it('https 주소만 받아들인다', () => {
    const release = parseRelease({
      version: '1.0.0',
      windows: { url: 'http://example.com/a.exe', size: '90MB' },
      mac: { url: 'javascript:alert(1)' },
    });
    expect([release.windows.ready, release.mac.ready]).toEqual([false, false]);
  });

  it('주소가 있으면 버전·크기·지원 운영체제를 한 줄로 보여 준다', () => {
    const release = parseRelease({
      version: '1.0.0',
      windows: { url: 'https://github.com/a/b/x.exe', size: '90.1MB', requires: 'Windows 10 / 11', signed: true },
    });
    expect(release.windows).toMatchObject({ ready: true, signed: true });
    expect(describeItem(release.version, release.windows)).toBe('버전 1.0.0 · 90.1MB · Windows 10 / 11');
  });

  it('파일이 망가져도 멈추지 않고 준비 중으로 둔다', () => {
    expect(parseRelease('엉망').mac.ready).toBe(false);
    expect(parseRelease(null).windows).toEqual({ ready: false, url: '', size: '', requires: '', signed: false });
  });
});
