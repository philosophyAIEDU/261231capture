import { type Display, type NativeImage, nativeImage, screen } from 'electron';
import { needsScreenPermission, noticeForCaptureFailure } from '../shared/captureRules';
import { NEXT_STEP_QUESTION } from '../shared/config';
import {
  type FractionRect,
  FULL_SCREEN,
  fractionToPixels,
  isSameRect,
  type Rect,
} from '../shared/coords';
import { blackOut } from '../shared/mask';
import type { ShortcutAction } from '../shared/types';
import { askForScreenAccess, captureDisplays, hideOwnWindows } from './capture';
import { panelWindow, showPanel, updatePanel } from './panel';
import { platform } from './platform';
import { type Selection, selectRegion } from './selector';

let busy = false;
let captureCount = 0;
let last: { selection: Selection; bounds: Rect } | null = null;
// 가리기를 되돌릴 수 있도록 원본은 메모리에만 두고, 밖으로는 가린 그림만 내보낸다.
let current: { image: NativeImage; masks: FractionRect[]; id: number; prefill: string | null } | null =
  null;

function publishCurrent(): void {
  if (!current) return;
  const { image, masks, id, prefill } = current;
  const size = image.getSize();
  let png: Uint8Array;
  if (masks.length === 0) {
    png = image.toPNG();
  } else {
    // toBitmap()은 복사본을 주므로 원본 그림은 그대로 남는다.
    const bitmap = image.toBitmap();
    for (const mask of masks) blackOut(bitmap, size, fractionToPixels(mask, size));
    png = nativeImage.createFromBitmap(bitmap, { ...size, scaleFactor: 1 }).toPNG();
  }
  updatePanel({ capture: { id, png, size, masks: masks.length, prefill } });
}

export function addMask(rect: FractionRect): void {
  if (!current) return;
  current.masks.push(rect);
  // 가린 뒤에 다시 그리는 것이므로 질문칸을 다시 채우지 않는다.
  current.prefill = null;
  publishCurrent();
}

export function undoMask(): void {
  if (!current || current.masks.length === 0) return;
  current.masks.pop();
  current.prefill = null;
  publishCurrent();
}

const cursorDisplay = (): Display => screen.getDisplayNearestPoint(screen.getCursorScreenPoint());

/** 모니터를 뺐거나 해상도가 바뀌었으면 같은 영역이 아니므로 다시 고르게 한다. */
function previousSelection(): Selection | null {
  const saved = last;
  if (!saved) return null;
  const display = screen.getAllDisplays().find(({ id }) => id === saved.selection.displayId);
  return display && isSameRect(display.bounds, saved.bounds) ? saved.selection : null;
}

export function showPermissionGuide(): void {
  askForScreenAccess();
  updatePanel({ notice: 'permission' });
  showPanel();
}

export function forgetCapture(): void {
  last = null;
  current = null;
  updatePanel({ capture: null, notice: null });
}

export async function startCapture(action: ShortcutAction): Promise<void> {
  if (busy) return;
  if (needsScreenPermission(platform.os, platform.screenAccess())) {
    showPermissionGuide();
    return;
  }
  busy = true;
  try {
    const fixed: Selection | null =
      action === 'screen'
        ? { displayId: cursorDisplay().id, rect: FULL_SCREEN }
        : action === 'next'
          ? previousSelection()
          : null;
    const displays = screen.getAllDisplays().filter(({ id }) => !fixed || id === fixed.displayId);

    const hidden = await hideOwnWindows();
    let selection: Selection | null = null;
    try {
      const images = await captureDisplays(displays);
      selection = fixed ?? (await selectRegion(displays, images));
      const image = selection && images.get(selection.displayId);
      const display = displays.find(({ id }) => id === selection?.displayId);
      if (selection && image && display) {
        const cropped = image.crop(fractionToPixels(selection.rect, image.getSize()));
        last = { selection, bounds: display.bounds };
        current = {
          image: cropped,
          masks: [],
          id: ++captureCount,
          prefill: action === 'next' ? NEXT_STEP_QUESTION : null,
        };
        updatePanel({ notice: null });
        publishCurrent();
        showPanel(display);
      }
    } finally {
      // 취소했거나 실패해도 원래 떠 있던 창은 되돌려 놓는다.
      for (const win of hidden) {
        if (!win.isDestroyed() && (win !== panelWindow() || !selection)) win.showInactive();
      }
    }
  } catch (error) {
    console.error('캡처 실패', error);
    updatePanel({ notice: noticeForCaptureFailure(platform.os) });
    showPanel();
  } finally {
    busy = false;
  }
}
