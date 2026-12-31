export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Size {
  width: number;
  height: number;
}

/** 모니터 안에서 선택한 영역. 왼쪽 위가 (0, 0), 오른쪽 아래가 (1, 1)인 비율이다. */
export type FractionRect = Rect;

export const FULL_SCREEN: FractionRect = { x: 0, y: 0, width: 1, height: 1 };

const clamp = (value: number, min: number, max: number): number =>
  Math.min(Math.max(value, min), max);

/** 어느 방향으로 드래그해도 같은 결과가 나오게 하고, 화면 밖으로 나간 부분은 잘라 낸다. */
export function dragToFraction(
  start: { x: number; y: number },
  end: { x: number; y: number },
  view: Size,
): FractionRect {
  const x1 = clamp(Math.min(start.x, end.x), 0, view.width);
  const y1 = clamp(Math.min(start.y, end.y), 0, view.height);
  const x2 = clamp(Math.max(start.x, end.x), 0, view.width);
  const y2 = clamp(Math.max(start.y, end.y), 0, view.height);
  return {
    x: x1 / view.width,
    y: y1 / view.height,
    width: (x2 - x1) / view.width,
    height: (y2 - y1) / view.height,
  };
}

// 배율(125%, Retina 등)을 곱해서 픽셀을 구하면 운영체제의 반올림 때문에 1~2px씩 어긋난다.
// 사용자가 본 그림과 자를 그림이 같은 그림이므로, 비율을 실제 이미지 크기에 바로 곱한다.
export function fractionToPixels(rect: FractionRect, image: Size): Rect {
  const left = clamp(Math.round(rect.x * image.width), 0, image.width - 1);
  const top = clamp(Math.round(rect.y * image.height), 0, image.height - 1);
  const right = clamp(Math.round((rect.x + rect.width) * image.width), left + 1, image.width);
  const bottom = clamp(Math.round((rect.y + rect.height) * image.height), top + 1, image.height);
  return { x: left, y: top, width: right - left, height: bottom - top };
}

/** 화면 위에 창을 놓을 때 쓰는 DIP 좌표. 왼쪽 모니터에서는 x가 음수일 수 있다. */
export function fractionToScreen(rect: FractionRect, displayBounds: Rect): Rect {
  return {
    x: displayBounds.x + rect.x * displayBounds.width,
    y: displayBounds.y + rect.y * displayBounds.height,
    width: rect.width * displayBounds.width,
    height: rect.height * displayBounds.height,
  };
}

export const isSameRect = (a: Rect, b: Rect): boolean =>
  a.x === b.x && a.y === b.y && a.width === b.width && a.height === b.height;

// 2로 잘 나누어지지 않아 아래 규칙만으로는 놓치는 실제 모니터 해상도
const UNEVEN_LENGTHS = [900, 1050, 1366, 1692, 1964, 2234];

/** 클수록 실제 모니터 해상도일 가능성이 높다. */
const likelihood = (length: number): number =>
  UNEVEN_LENGTHS.includes(length) ? Infinity : twosIn(length);

const twosIn = (value: number): number => {
  let count = 0;
  for (let rest = value; rest > 0 && rest % 2 === 0; rest /= 2) count++;
  return count;
};

/**
 * DIP 길이에서 모니터의 실제 픽셀 길이를 되찾는다.
 *
 * 운영체제는 "실제 픽셀 ÷ 배율"을 정수로 반올림해 알려 준다(1536 ÷ 1.25 = 1228.8 → 1228).
 * 배율을 그대로 다시 곱하면 1535가 되고, 캡처가 1px 줄어들면서 글씨가 전체적으로 흐려진다.
 * 그래서 반올림 전 값이 될 수 있는 수 가운데 실제 해상도일 가능성이 가장 높은 수를 고른다.
 * 해상도는 대개 2로 여러 번 나누어진다. 틀리더라도 1~2px 크기 차이일 뿐 위치는 어긋나지 않는다.
 */
export function physicalLength(dip: number, scale: number): number {
  let best = Math.round(dip * scale);
  for (let n = Math.ceil((dip - 1) * scale); n <= (dip + 1) * scale; n++) {
    if (Math.abs(n / scale - dip) < 1 && likelihood(n) > likelihood(best)) best = n;
  }
  return best;
}
