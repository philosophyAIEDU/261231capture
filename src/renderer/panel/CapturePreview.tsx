import { useEffect, useState } from 'react';
import type { CaptureView, Os } from '../../shared/types';
import { Button } from '../common/Button';

export function CapturePreview({ capture, os }: { capture: CaptureView; os: Os }) {
  const { panel } = window.screenAsk;
  const [url, setUrl] = useState('');

  // 상태를 새로 받을 때마다 배열이 새로 만들어지므로 캡처 번호가 바뀔 때만 그림을 다시 만든다.
  useEffect(() => {
    const next = URL.createObjectURL(
      new Blob([new Uint8Array(capture.png)], { type: 'image/png' }),
    );
    setUrl(next);
    return () => URL.revokeObjectURL(next);
  }, [capture.id]);

  return (
    <section className="flex flex-col gap-2">
      <div className="flex justify-center rounded-xl border border-brand/20 bg-brand-soft p-2">
        {url && <img src={url} alt="찍은 화면 미리보기" className="max-h-56 max-w-full" />}
      </div>
      <div className="flex items-center justify-between">
        <Button onClick={() => void panel.capture('region')}>다시 찍기</Button>
        {os === 'mac' && (
          <button
            type="button"
            className="text-xs text-gray-600 underline"
            onClick={() => void panel.showPermissionGuide()}
          >
            화면이 제대로 안 찍혔나요?
          </button>
        )}
      </div>
    </section>
  );
}
