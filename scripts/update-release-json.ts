// 공개된 GitHub 릴리스의 파일 주소·크기와 서명 여부로 site/public/release.json을 다시 쓴다.
// GitHub Actions(update-site.yml)에서 실행한다:
//   node scripts/update-release-json.ts <릴리스 정보 JSON> <build-info.json>
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

export interface ReleaseAsset {
  name: string;
  size: number;
  browser_download_url: string;
}

export interface GitHubRelease {
  tag_name: string;
  draft?: boolean;
  prerelease?: boolean;
  assets: ReleaseAsset[];
}

interface PlatformEntry {
  url: string;
  size: string;
  requires: string;
  signed: boolean;
}

export interface SiteRelease {
  version: string;
  windows: PlatformEntry;
  mac: PlatformEntry;
}

const DEFAULT_REQUIRES = {
  windows: 'Windows 10 / 11',
  mac: 'macOS 13 이상 · Apple Silicon · Intel 겸용',
};

export const installerNames = (version: string) => ({
  windows: `ScreenAsk-Windows-${version}.exe`,
  mac: `ScreenAsk-Mac-${version}.dmg`,
});

/** 사람이 읽기 쉬운 크기. 설치 파일은 수십~수백 MB라 MB 한 자리까지만 쓴다. */
export function formatSize(bytes: number): string {
  return `${(bytes / 1024 / 1024).toFixed(1)}MB`;
}

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

function signedOf(buildInfo: unknown, os: 'windows' | 'mac'): boolean {
  const entry = isObject(buildInfo) ? buildInfo[os] : undefined;
  return isObject(entry) && entry['signed'] === true;
}

function requiresOf(current: unknown, os: 'windows' | 'mac'): string {
  const entry = isObject(current) ? current[os] : undefined;
  const value = isObject(entry) ? entry['requires'] : undefined;
  return typeof value === 'string' && value !== '' ? value : DEFAULT_REQUIRES[os];
}

/**
 * 두 설치 파일이 모두 있어야만 새 정보를 만든다. 하나라도 없으면 버튼이 한쪽만 켜지거나
 * 엉뚱한 파일로 연결되므로, 이유를 적어 실패시킨다.
 */
export function buildReleaseJson(
  release: GitHubRelease,
  buildInfo: unknown,
  current: unknown,
): SiteRelease {
  if (release.draft) throw new Error('아직 공개하지 않은 초안 릴리스예요.');
  if (release.prerelease) throw new Error('시험판(prerelease)은 다운로드 버튼에 연결하지 않아요.');
  const match = /^v(\d+\.\d+\.\d+)$/.exec(release.tag_name);
  if (!match?.[1]) throw new Error(`태그 이름 "${release.tag_name}"이 v1.0.0 형식이 아니에요.`);
  const version = match[1];
  const names = installerNames(version);

  const entry = (os: 'windows' | 'mac'): PlatformEntry | string => {
    const asset = release.assets.find((item) => item.name === names[os]);
    if (!asset) return names[os];
    const url = new URL(asset.browser_download_url);
    if (url.protocol !== 'https:') throw new Error(`${names[os]}의 주소가 https가 아니에요.`);
    return {
      url: url.href,
      size: formatSize(asset.size),
      requires: requiresOf(current, os),
      signed: signedOf(buildInfo, os),
    };
  };

  const windows = entry('windows');
  const mac = entry('mac');
  const missing = [windows, mac].filter((item): item is string => typeof item === 'string');
  if (typeof windows === 'string' || typeof mac === 'string') {
    throw new Error(`릴리스에 설치 파일이 없어요: ${missing.join(', ')}`);
  }
  return { version, windows, mac };
}

const SITE_RELEASE = 'site/public/release.json';

function main(): void {
  const [releasePath, buildInfoPath] = process.argv.slice(2);
  if (!releasePath || !buildInfoPath) {
    throw new Error('사용법: node scripts/update-release-json.ts <릴리스 JSON> <build-info.json>');
  }
  const release = JSON.parse(readFileSync(releasePath, 'utf8')) as GitHubRelease;
  const buildInfo: unknown = JSON.parse(readFileSync(buildInfoPath, 'utf8'));
  const current: unknown = JSON.parse(readFileSync(SITE_RELEASE, 'utf8'));
  const next = buildReleaseJson(release, buildInfo, current);
  writeFileSync(SITE_RELEASE, `${JSON.stringify(next, null, 2)}\n`);
  console.log(`다운로드 버튼을 ${next.version} 버전으로 연결했어요.`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    main();
  } catch (error) {
    console.error(`::error::${error instanceof Error ? error.message : String(error)}`);
    process.exit(1);
  }
}
