import { type Display, screen } from 'electron';
import { needsScreenPermission, noticeForCaptureFailure } from '../shared/captureRules';
import { NEXT_STEP_QUESTION } from '../shared/config';
import { FULL_SCREEN, fractionToPixels, isSameRect, type Rect } from '../shared/coords';
import type { ShortcutAction } from '../shared/types';
import { askForScreenAccess, captureDisplays, hideOwnWindows } from './capture';
import { panelWindow, showPanel, updatePanel } from './panel';
import { platform } from './platform';
import { type Selection, selectRegion } from './selector';

let busy = false;
let captureCount = 0;
let last: { selection: Selection; bounds: Rect } | null = null;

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
        updatePanel({
          notice: null,
          capture: {
            id: ++captureCount,
            png: cropped.toPNG(),
            size: cropped.getSize(),
            prefill: action === 'next' ? NEXT_STEP_QUESTION : null,
          },
        });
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
