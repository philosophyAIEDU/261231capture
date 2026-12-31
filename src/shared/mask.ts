import type { Rect, Size } from './coords';

/**
 * 비트맵의 한 영역을 불투명한 검은색으로 덮어쓴다.
 * 흐림 처리는 되돌릴 수 있어서 쓰지 않는다. 원래 픽셀 값을 남기지 않고 바꾼다.
 * 네 칸(색 3 + 투명도 1)을 모두 0,0,0,255로 바꾸므로 BGRA와 RGBA 어느 순서든 결과가 같다.
 */
export function blackOut(bitmap: Uint8Array, size: Size, rect: Rect): void {
  const right = Math.min(rect.x + rect.width, size.width);
  const bottom = Math.min(rect.y + rect.height, size.height);
  for (let y = Math.max(rect.y, 0); y < bottom; y++) {
    for (let x = Math.max(rect.x, 0); x < right; x++) {
      const i = (y * size.width + x) * 4;
      bitmap[i] = 0;
      bitmap[i + 1] = 0;
      bitmap[i + 2] = 0;
      bitmap[i + 3] = 255;
    }
  }
}
