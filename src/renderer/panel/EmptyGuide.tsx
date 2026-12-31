import { formatAccelerator, SHORTCUT_LABELS } from '../../shared/shortcuts';
import type { PanelState, ShortcutAction } from '../../shared/types';
import { Button } from '../common/Button';

const ACTIONS: ShortcutAction[] = ['region', 'screen', 'next'];

export function EmptyGuide({ os, settings }: Pick<PanelState, 'os' | 'settings'>) {
  return (
    <section className="flex flex-col gap-3 text-sm">
      <h2 className="text-lg font-bold text-brand">화면을 찍고 바로 물어보세요</h2>
      <p>단축키를 누르고, 궁금한 곳을 드래그하세요.</p>
      <dl className="divide-y divide-brand/10 rounded-xl bg-brand-soft px-3">
        {ACTIONS.map((action) => (
          <div key={action} className="flex items-center justify-between py-2.5">
            <dt>{SHORTCUT_LABELS[action]}</dt>
            <dd className="font-semibold text-brand">
              {formatAccelerator(settings.shortcuts[action], os)}
            </dd>
          </div>
        ))}
      </dl>
      <div className="flex gap-2">
        <Button
          variant="primary"
          className="flex-1"
          onClick={() => void window.screenAsk.panel.capture('region')}
        >
          영역 찍기
        </Button>
        <Button
          className="flex-1"
          onClick={() => void window.screenAsk.panel.capture('screen')}
        >
          전체 화면 찍기
        </Button>
      </div>
      <p className="text-gray-600">이 창을 닫아도 단축키는 계속 쓸 수 있어요.</p>
    </section>
  );
}
