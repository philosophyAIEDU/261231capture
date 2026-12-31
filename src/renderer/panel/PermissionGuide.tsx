import { APP_NAME } from '../../shared/config';
import { Button } from '../common/Button';

function SettingsPicture() {
  return (
    <div aria-hidden className="rounded-xl border border-gray-300 bg-gray-50 p-3 text-xs">
      <p className="mb-2 font-semibold text-gray-600">개인정보 보호 및 보안 › 화면 기록</p>
      <div className="flex items-center justify-between rounded-lg bg-white p-2 ring-3 ring-accent">
        <span className="font-semibold">{APP_NAME}</span>
        <span className="flex h-5 w-9 justify-end rounded-full bg-green-500 p-0.5">
          <span className="size-4 rounded-full bg-white" />
        </span>
      </div>
      <p className="mt-2 text-right font-semibold text-brand">↑ 이 스위치를 켜 주세요</p>
    </div>
  );
}

export function PermissionGuide() {
  const { panel } = window.screenAsk;
  return (
    <section className="flex flex-col gap-3 text-sm leading-relaxed">
      <h2 className="text-lg font-bold text-brand">화면을 찍으려면 허락이 필요해요</h2>
      <ol className="list-decimal space-y-1 pl-5">
        <li>아래 [설정 열기]를 누르세요.</li>
        <li>목록에서 "{APP_NAME}"의 스위치를 켜세요.</li>
        <li>[앱 다시 시작]을 누르세요.</li>
      </ol>
      <SettingsPicture />
      <div className="flex gap-2">
        <Button variant="primary" className="flex-1" onClick={() => void panel.openScreenSettings()}>
          설정 열기
        </Button>
        <Button className="flex-1" onClick={() => void panel.relaunch()}>
          앱 다시 시작
        </Button>
      </div>
      <p className="rounded-lg bg-brand-soft p-3 text-[13px]">
        이미 켜져 있는데도 안 되나요? 앱을 업데이트하면 허락이 풀릴 수 있어요. 목록에서 이 앱을 골라
        [−]로 지우고, 앱을 다시 시작한 뒤 스위치를 다시 켜 주세요.
      </p>
      <Button onClick={() => void panel.closeNotice()}>안내 닫기</Button>
    </section>
  );
}
