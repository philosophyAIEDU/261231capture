import { describe, expect, it } from 'vitest';
import {
  buildReleaseJson,
  formatSize,
  type GitHubRelease,
} from '../scripts/update-release-json';

const base = 'https://github.com/owner/repo/releases/download/v1.2.3';
const release = (names: string[], extra: Partial<GitHubRelease> = {}): GitHubRelease => ({
  tag_name: 'v1.2.3',
  assets: names.map((name, i) => ({
    name,
    size: (i + 1) * 100 * 1024 * 1024,
    browser_download_url: `${base}/${name}`,
  })),
  ...extra,
});
const both = ['ScreenAsk-Windows-1.2.3.exe', 'ScreenAsk-Mac-1.2.3.dmg', 'build-info.json'];
const current = {
  version: '',
  windows: { url: '', size: '', requires: 'Windows 10 / 11', signed: false },
  mac: { url: '', size: '', requires: 'macOS 13 이상', signed: false },
};

describe('release.json 만들기', () => {
  it('두 설치 파일의 실제 주소와 크기, 서명 여부를 넣는다', () => {
    const result = buildReleaseJson(
      release(both),
      { windows: { signed: false }, mac: { signed: true } },
      current,
    );
    expect(result).toEqual({
      version: '1.2.3',
      windows: {
        url: `${base}/ScreenAsk-Windows-1.2.3.exe`,
        size: '100.0MB',
        requires: 'Windows 10 / 11',
        signed: false,
      },
      mac: {
        url: `${base}/ScreenAsk-Mac-1.2.3.dmg`,
        size: '200.0MB',
        requires: 'macOS 13 이상',
        signed: true,
      },
    });
  });

  it('설치 파일이 하나라도 없으면 이름을 알려 주며 실패한다', () => {
    expect(() => buildReleaseJson(release([both[0]!]), {}, current)).toThrow(
      'ScreenAsk-Mac-1.2.3.dmg',
    );
    expect(() => buildReleaseJson(release([]), {}, current)).toThrow(
      'ScreenAsk-Windows-1.2.3.exe, ScreenAsk-Mac-1.2.3.dmg',
    );
  });

  it('다른 버전의 파일은 연결하지 않는다', () => {
    expect(() =>
      buildReleaseJson(release(['ScreenAsk-Windows-1.0.0.exe', 'ScreenAsk-Mac-1.0.0.dmg']), {}, current),
    ).toThrow('설치 파일이 없어요');
  });

  it('서명 정보가 없거나 이상하면 서명 안 됨(시험용)으로 본다', () => {
    const result = buildReleaseJson(release(both), { mac: { signed: 'yes' } }, null);
    expect([result.windows.signed, result.mac.signed]).toEqual([false, false]);
    expect(result.windows.requires).toBe('Windows 10 / 11');
  });

  it('시험판, 초안, 잘못된 태그, https가 아닌 주소는 거절한다', () => {
    expect(() => buildReleaseJson(release(both, { prerelease: true }), {}, current)).toThrow('시험판');
    expect(() => buildReleaseJson(release(both, { draft: true }), {}, current)).toThrow('초안');
    expect(() => buildReleaseJson(release(both, { tag_name: '1.2.3' }), {}, current)).toThrow('형식');
    const insecure = release(both);
    insecure.assets[0]!.browser_download_url = 'http://example.com/a.exe';
    expect(() => buildReleaseJson(insecure, {}, current)).toThrow('https');
  });

  it('크기를 MB로 보여 준다', () => {
    expect(formatSize(98_765_432)).toBe('94.2MB');
  });
});
