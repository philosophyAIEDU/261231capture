import { describe, expect, it } from 'vitest';
import {
  dragToFraction,
  FULL_SCREEN,
  fractionToPixels,
  fractionToScreen,
  physicalLength,
} from '../src/shared/coords';

const view = { width: 1000, height: 500 };

describe('드래그한 영역', () => {
  const expected = { x: 0.1, y: 0.2, width: 0.4, height: 0.6 };

  it('어느 방향으로 끌어도 같은 영역이 된다', () => {
    expect(dragToFraction({ x: 100, y: 100 }, { x: 500, y: 400 }, view)).toEqual(expected);
    expect(dragToFraction({ x: 500, y: 400 }, { x: 100, y: 100 }, view)).toEqual(expected);
  });

  it('화면 밖으로 나간 부분은 잘라 낸다', () => {
    expect(dragToFraction({ x: 500, y: 250 }, { x: 1300, y: -80 }, view)).toEqual({
      x: 0.5,
      y: 0,
      width: 0.5,
      height: 0.5,
    });
  });
});

describe('이미지에서 자를 위치', () => {
  it.each([1, 1.25, 1.5, 2])('배율 %d에서 실제 픽셀과 일치한다', (scale) => {
    const image = { width: 1536 * scale, height: 864 * scale };
    const rect = { x: 0.25, y: 0.5, width: 0.5, height: 0.25 };
    expect(fractionToPixels(rect, image)).toEqual({
      x: 384 * scale,
      y: 432 * scale,
      width: 768 * scale,
      height: 216 * scale,
    });
  });

  it('전체 화면은 이미지 전체이고, 아주 작아도 1픽셀은 남는다', () => {
    const image = { width: 1367, height: 767 };
    expect(fractionToPixels(FULL_SCREEN, image)).toEqual({ x: 0, y: 0, ...image });
    expect(fractionToPixels({ x: 1, y: 1, width: 0.00001, height: 0.00001 }, image)).toEqual({
      x: 1366,
      y: 766,
      width: 1,
      height: 1,
    });
  });
});

it('왼쪽 모니터의 음수 좌표를 그대로 지킨다', () => {
  expect(
    fractionToScreen(
      { x: 0.5, y: 0.25, width: 0.25, height: 0.5 },
      { x: -1920, y: -200, width: 1920, height: 1080 },
    ),
  ).toEqual({ x: -960, y: 70, width: 480, height: 540 });
});

describe('모니터의 실제 픽셀 크기', () => {
  const sides = [768, 864, 900, 1050, 1080, 1200, 1366, 1440, 1504, 1536, 1600, 1920, 1692, 1964, 2160, 2234, 2256];
  const longSides = [2560, 2880, 3000, 3440, 3840];

  // 운영체제마다 버림과 올림이 달라 두 경우를 모두 되찾아야 한다.
  it.each([1, 1.25, 1.5, 1.75, 2])('배율 %d에서 흔한 해상도를 정확히 되찾는다', (scale) => {
    for (const side of [...sides, ...longSides]) {
      expect(physicalLength(Math.floor(side / scale), scale)).toBe(side);
      expect(physicalLength(Math.ceil(side / scale), scale)).toBe(side);
    }
  });
});
