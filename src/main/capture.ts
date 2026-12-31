import { setTimeout as sleep } from 'node:timers/promises';
import {
  BrowserWindow,
  desktopCapturer,
  type DesktopCapturerSource,
  type Display,
  type NativeImage,
  screen,
} from 'electron';
import { withTimeout } from '../shared/captureRules';
import { CAPTURE_TIMEOUT_MS } from '../shared/config';
import { physicalLength } from '../shared/coords';
import { platform } from './platform';

/** 앱의 창을 모두 숨기고 화면에서 사라질 때까지 기다린다. 되돌릴 수 있게 숨긴 창을 돌려준다. */
export async function hideOwnWindows(): Promise<BrowserWindow[]> {
  const visible = BrowserWindow.getAllWindows().filter((win) => win.isVisible());
  if (visible.length === 0) return [];
  for (const win of visible) {
    // hide()만 하면 사라지는 애니메이션이 찍힐 수 있어 먼저 투명하게 만든다.
    win.setOpacity(0);
    win.hide();
    win.setOpacity(1);
  }
  // isVisible()은 숨기라는 요청만 반영한다. 화면에 다시 그려질 시간을 따로 줘야 한다.
  await sleep(platform.hideSettleMs);
  return visible;
}

function sourceFor(display: Display, sources: DesktopCapturerSource[]): DesktopCapturerSource {
  const matched = sources.find((source) => source.display_id === String(display.id));
  if (matched) return matched;
  // 모니터가 하나면 번호를 몰라도 확실하다. 여러 대일 때 추측하면 엉뚱한 화면을 보낼 수 있다.
  const only = sources.length === 1 && screen.getAllDisplays().length === 1 ? sources[0] : undefined;
  if (only) return only;
  throw new Error('모니터에 맞는 화면을 찾지 못함');
}

/** 모니터마다 원래 해상도 그대로 찍는다. 결과는 메모리에만 둔다. */
export async function captureDisplays(displays: Display[]): Promise<Map<number, NativeImage>> {
  const images = new Map<number, NativeImage>();
  const sourcesBySize = new Map<string, DesktopCapturerSource[]>();

  for (const display of displays) {
    // bounds는 DIP라서 실제 픽셀 크기로 바꿔야 한다. 그대로 쓰면 150% 화면의 글씨가 뭉개진다.
    const thumbnailSize = {
      width: physicalLength(display.bounds.width, display.scaleFactor),
      height: physicalLength(display.bounds.height, display.scaleFactor),
    };
    const key = `${thumbnailSize.width}x${thumbnailSize.height}`;
    let sources = sourcesBySize.get(key);
    if (!sources) {
      sources = await withTimeout(
        desktopCapturer.getSources({ types: ['screen'], thumbnailSize }),
        CAPTURE_TIMEOUT_MS,
      );
      sourcesBySize.set(key, sources);
    }
    const image = sourceFor(display, sources).thumbnail;
    if (image.isEmpty()) throw new Error('빈 화면이 찍힘');
    images.set(display.id, image);
  }
  return images;
}

// 한 번이라도 캡처를 시도해야 Mac의 화면 기록 목록에 이 앱이 나타난다.
export function askForScreenAccess(): void {
  desktopCapturer
    .getSources({ types: ['screen'], thumbnailSize: { width: 1, height: 1 } })
    .catch(() => {});
}
