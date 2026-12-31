import { type PointerEvent, useEffect, useRef, useState } from 'react';
import { MIN_SELECTION_SIZE } from '../../shared/config';
import { dragToFraction } from '../../shared/coords';

interface Point {
  x: number;
  y: number;
}
interface Drag {
  start: Point;
  end: Point;
}

const viewSize = () => ({ width: window.innerWidth, height: window.innerHeight });
const pointOf = (event: PointerEvent): Point => ({ x: event.clientX, y: event.clientY });

export function Selector() {
  const { selector } = window.screenAsk;
  const [url, setUrl] = useState('');
  const [drag, setDrag] = useState<Drag | null>(null);
  const readySent = useRef(false);

  useEffect(() => {
    void selector
      .getImage()
      .then((bytes) =>
        setUrl(URL.createObjectURL(new Blob([new Uint8Array(bytes)], { type: 'image/jpeg' }))),
      )
      .catch(() => selector.cancel());
    const onKey = (event: globalThis.KeyboardEvent): void => {
      if (event.key === 'Escape') selector.cancel();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selector]);

  // 그림이 준비되기 전에 창을 띄우면 화면이 검게 번쩍인다.
  const onImageLoad = (): void => {
    if (readySent.current) return;
    readySent.current = true;
    selector.ready();
  };

  const onPointerDown = (event: PointerEvent<HTMLDivElement>): void => {
    if (event.button === 2) selector.cancel();
    if (event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    setDrag({ start: pointOf(event), end: pointOf(event) });
  };

  const onPointerMove = (event: PointerEvent): void => {
    const end = pointOf(event);
    setDrag((current) => current && { ...current, end });
  };

  const onPointerUp = (event: PointerEvent): void => {
    if (!drag || event.button !== 0) return;
    const view = viewSize();
    const rect = dragToFraction(drag.start, pointOf(event), view);
    setDrag(null);
    const tooSmall =
      rect.width * view.width < MIN_SELECTION_SIZE ||
      rect.height * view.height < MIN_SELECTION_SIZE;
    if (!tooSmall) selector.select(rect);
  };

  const box = drag && dragToFraction(drag.start, drag.end, viewSize());

  return (
    <div
      className="relative size-full cursor-crosshair touch-none overflow-hidden select-none"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={() => setDrag(null)}
    >
      {url && (
        <img src={url} alt="" draggable={false} onLoad={onImageLoad} className="size-full" />
      )}
      {box ? (
        <div
          className="absolute shadow-[0_0_0_99999px_rgba(0,0,0,0.5)] outline-2 outline-accent"
          style={{
            left: `${box.x * 100}%`,
            top: `${box.y * 100}%`,
            width: `${box.width * 100}%`,
            height: `${box.height * 100}%`,
          }}
        />
      ) : (
        <div className="absolute inset-0 flex justify-center bg-black/50 pt-16">
          <p className="h-fit rounded-full bg-brand px-6 py-3 text-lg font-bold text-white">
            물어볼 곳을 드래그하세요 · 취소는 Esc
          </p>
        </div>
      )}
    </div>
  );
}
