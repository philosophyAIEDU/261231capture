import { useEffect, useState } from 'react';
import { acceleratorFromKey, formatAccelerator, SHORTCUT_LABELS } from '../../shared/shortcuts';
import type { SettingsState, ShortcutAction } from '../../shared/types';
import { Button } from '../common/Button';

const ACTIONS: ShortcutAction[] = ['region', 'screen', 'next'];
const IN_USE = '다른 프로그램이 쓰는 단축키예요. 다른 키로 바꿔 주세요.';
const MODIFIER_KEYS = ['Control', 'Shift', 'Alt', 'Meta'];

export function SettingsPage() {
  const { settings } = window.screenAsk;
  const [state, setState] = useState<SettingsState | null>(null);
  const [recording, setRecording] = useState<ShortcutAction | null>(null);
  const [message, setMessage] = useState<{ action: ShortcutAction; text: string } | null>(null);
  const os = state?.os;

  useEffect(() => {
    const unsubscribe = settings.onState(setState);
    void settings.getState().then(setState);
    return unsubscribe;
  }, [settings]);

  useEffect(() => {
    if (!recording || !os) return;
    // 기존 단축키를 잠시 꺼야 같은 키를 눌렀을 때 캡처가 시작되지 않는다.
    void settings.setRecording(true);
    const stop = (): void => {
      setRecording(null);
      void settings.setRecording(false);
    };
    const onKey = (event: KeyboardEvent): void => {
      event.preventDefault();
      if (event.key === 'Escape') {
        stop();
        return;
      }
      if (MODIFIER_KEYS.includes(event.key)) return;
      const accelerator = acceleratorFromKey(event, os);
      if (!accelerator) {
        const keys = os === 'mac' ? '⌘, Control, Option, Shift' : 'Ctrl, Alt, Shift';
        setMessage({
          action: recording,
          text: `${keys} 중 두 개 이상과 글자·숫자·F키·Space를 함께 눌러 주세요.`,
        });
        return;
      }
      setRecording(null);
      void settings.changeShortcut(recording, accelerator).then((result) => {
        const text = {
          ok: '바꿨어요.',
          'in-use': IN_USE,
          duplicate: '이 앱의 다른 동작이 쓰고 있는 단축키예요.',
        }[result];
        setMessage({ action: recording, text });
      });
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('blur', stop);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('blur', stop);
    };
  }, [recording, os, settings]);

  if (!state) return null;

  return (
    <main className="flex h-full flex-col gap-4 bg-white p-6 text-gray-900">
      <h1 className="text-xl font-bold text-brand">단축키 설정</h1>
      <ul className="flex flex-col gap-2">
        {ACTIONS.map((action) => {
          const text =
            message?.action === action
              ? message.text
              : state.failed.includes(action)
                ? IN_USE
                : null;
          return (
            <li key={action} className="rounded-xl bg-brand-soft p-3">
              <div className="flex items-center gap-3">
                <span className="flex-1 font-semibold">{SHORTCUT_LABELS[action]}</span>
                <span className="text-sm font-semibold text-brand">
                  {recording === action
                    ? '새 단축키를 누르세요 (취소 Esc)'
                    : formatAccelerator(state.shortcuts[action], state.os)}
                </span>
                <Button
                  disabled={recording !== null}
                  onClick={(event) => {
                    // 초점이 버튼에 남으면 Space가 들어간 단축키를 누를 때 버튼이 다시 눌린다.
                    event.currentTarget.blur();
                    setMessage(null);
                    setRecording(action);
                  }}
                >
                  바꾸기
                </Button>
              </div>
              {text && (
                <p role="status" className="mt-2 text-sm">
                  {text}
                </p>
              )}
            </li>
          );
        })}
      </ul>
      <Button
        className="self-start"
        disabled={recording !== null}
        onClick={() => {
          setMessage(null);
          void settings.resetShortcuts();
        }}
      >
        처음 설정으로 되돌리기
      </Button>
    </main>
  );
}
