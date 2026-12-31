import type { Os, PanelNotice } from './types';

export type MediaAccessStatus = 'not-determined' | 'granted' | 'denied' | 'restricted' | 'unknown';

/** Mac은 허용하지 않으면 바탕화면만 찍히므로, 찍기 전에 막고 안내해야 한다. */
export const needsScreenPermission = (os: Os, status: MediaAccessStatus): boolean =>
  os === 'mac' && status !== 'granted';

// Mac에서는 업데이트 뒤 권한이 풀리면 상태가 '허용'으로 나와도 캡처가 멈추거나 비어 있을 수 있다.
// 그래서 Mac의 캡처 실패는 모두 권한 안내로 보낸다.
export const noticeForCaptureFailure = (os: Os): Exclude<PanelNotice, null> =>
  os === 'mac' ? 'permission' : 'capture-failed';

export class TimeoutError extends Error {}

export async function withTimeout<T>(work: Promise<T>, ms: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new TimeoutError(`${ms}ms 안에 끝나지 않음`)), ms);
  });
  try {
    return await Promise.race([work, timeout]);
  } finally {
    clearTimeout(timer);
  }
}
