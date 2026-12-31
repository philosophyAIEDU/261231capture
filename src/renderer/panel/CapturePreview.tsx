import { type PointerEvent, useEffect, useRef, useState } from 'react';
import { MIN_SELECTION_SIZE } from '../../shared/config';
import { dragToFraction } from '../../shared/coords';
import type { CaptureView, Os } from '../../shared/types';
import { Button } from '../common/Button';

interface Point {
  x: number;
  y: number;
}

export function CapturePreview({ capture, os }: { capture: CaptureView; os: Os }) {
  const { panel } = window.screenAsk;
  const [url, setUrl] = useState('');
  const [masking, setMasking] = useState(false);
  const [drag, setDrag] = useState<{ start: Point; end: Point } | null>(null);
  const area = useRef<HTMLDivElement>(null);

  // 상태를 새로 받을 때마다 배열이 새로 만들어지므로 그림이 실제로 바뀔 때만 다시 만든다.
  useEffect(() => {
    const next = URL.createObjectURL(
      new Blob([new Uint8Array(capture.png)], { type: 'image/png' }),
    );
    setUrl(next);
    return () => URL.revokeObjectURL(next);
  }, [capture.id, capture.masks]);

  // 새로 찍으면 가리기를 끝낸다.
  useEffect(() => setMasking(false), [capture.id]);

  const pointOf = (event: PointerEvent): Point => {
    const box = area.current?.getBoundingClientRect();
    return { x: event.clientX - (box?.left ?? 0), y: event.clientY - (box?.top ?? 0) };
  };

  const finishDrag = (event: PointerEvent): void => {
    const box = area.current?.getBoundingClientRect();
    if (!drag || !box) return;
    const view = { width: box.width, height: box.height };
    const rect = dragToFraction(drag.start, pointOf(event), view);
    setDrag(null);
    // 미리보기는 줄여서 보여 주므로 작은 드래그도 실제로는 꽤 넓을 수 있다. 아주 작은 것만 무시한다.
    if (rect.width * view.width >= MIN_SELECTION_SIZE / 2 && rect.height * view.height >= MIN_SELECTION_SIZE / 2) {
      void panel.addMask(rect);
    }
  };

  const box = drag && area.current && dragToFraction(drag.start, drag.end, {
    width: area.current.clientWidth,
    height: area.current.clientHeight,
  });

  return (
    <section className="flex flex-col gap-2">
      <div className="flex justify-center rounded-xl border border-brand/20 bg-brand-soft p-2">
        <div
          ref={area}
          className={`relative touch-none select-none ${masking ? 'cursor-crosshair ring-3 ring-accent' : ''}`}
          onPointerDown={(event) => {
            if (!masking || event.button !== 0) return;
            event.currentTarget.setPointerCapture(event.pointerId);
            setDrag({ start: pointOf(event), end: pointOf(event) });
          }}
          onPointerMove={(event) => {
            const end = pointOf(event);
            setDrag((current) => current && { ...current, end });
          }}
          onPointerUp={finishDrag}
          onPointerCancel={() => setDrag(null)}
        >
          {url && (
            <img
              src={url}
              alt="찍은 화면 미리보기"
              draggable={false}
              className="block max-h-56 max-w-full"
            />
          )}
          {box && (
            <div
              className="absolute bg-black/80 outline-2 outline-accent"
              style={{
                left: `${box.x * 100}%`,
                top: `${box.y * 100}%`,
                width: `${box.width * 100}%`,
                height: `${box.height * 100}%`,
              }}
            />
          )}
        </div>
      </div>
      {masking && (
        <p role="status" className="rounded-lg bg-accent/30 p-2 text-sm font-semibold">
          가릴 곳을 그림 위에서 드래그하세요. 검게 칠한 그림만 보내져요.
        </p>
      )}
      <div className="flex flex-wrap items-center gap-2">
        <Button onClick={() => void panel.capture('region')}>다시 찍기</Button>
        <Button
          variant={masking ? 'primary' : 'secondary'}
          aria-pressed={masking}
          onClick={() => setMasking((value) => !value)}
        >
          {masking ? '가리기 끝' : '가리기'}
        </Button>
        {capture.masks > 0 && (
          <Button onClick={() => void panel.undoMask()}>방금 가린 것 되돌리기</Button>
        )}
        {os === 'mac' && (
          <button
            type="button"
            className="ml-auto text-xs text-gray-600 underline"
            onClick={() => void panel.showPermissionGuide()}
          >
            화면이 제대로 안 찍혔나요?
          </button>
        )}
      </div>
    </section>
  );
}
