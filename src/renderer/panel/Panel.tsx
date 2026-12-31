import { type KeyboardEvent, useEffect, useRef, useState } from 'react';
import { AI_SITES, APP_NAME, DEFAULT_QUESTION } from '../../shared/config';
import { composeQuestion, isSendKey, questionAfterCapture } from '../../shared/question';
import { pasteKey } from '../../shared/shortcuts';
import type { AiSite, PanelState } from '../../shared/types';
import { Button } from '../common/Button';
import { CapturePreview } from './CapturePreview';
import { EmptyGuide } from './EmptyGuide';
import { PermissionGuide } from './PermissionGuide';

type Message = { kind: 'sent' | 'copied' | 'error'; text: string } | null;

export function Panel() {
  const { panel } = window.screenAsk;
  const [state, setState] = useState<PanelState | null>(null);
  const [goal, setGoal] = useState('');
  const [question, setQuestion] = useState('');
  const [sent, setSent] = useState(false);
  const [message, setMessage] = useState<Message>(null);
  const input = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const unsubscribe = panel.onState(setState);
    void panel.getState().then(setState);
    return unsubscribe;
  }, [panel]);

  const captureId = state?.capture?.id;
  useEffect(() => {
    if (captureId === undefined) return;
    const prefill = state?.capture?.prefill ?? null;
    setQuestion((current) => questionAfterCapture(current, sent, prefill));
    setSent(false);
    setMessage(null);
    input.current?.focus();
    // 새 캡처가 들어온 순간에만 실행해야 쓰던 질문을 지우지 않는다.
  }, [captureId]);

  if (!state) return null;
  const { os, settings, capture, notice } = state;
  const site = AI_SITES[settings.aiSite].name;
  const paste = pasteKey(os);

  const send = async (): Promise<void> => {
    if (!capture) {
      setMessage({ kind: 'error', text: '먼저 화면을 찍어 주세요.' });
      return;
    }
    try {
      await panel.sendToSite();
      setSent(true);
      setMessage({ kind: 'sent', text: `대화창에서 ${paste}를 누르세요` });
    } catch {
      setMessage({
        kind: 'error',
        text: `${site}로 보내지 못했어요. 잠시 뒤 다시 눌러 주세요.`,
      });
    }
  };

  const copyQuestion = async (): Promise<void> => {
    try {
      await panel.copyQuestion(composeQuestion(goal, question));
      setMessage({ kind: 'copied', text: `질문을 복사했어요. 대화창에서 ${paste}를 누르세요` });
    } catch {
      setMessage({ kind: 'error', text: '질문을 복사하지 못했어요. 다시 눌러 주세요.' });
    }
  };

  const startNewTask = (): void => {
    setGoal('');
    setQuestion('');
    setSent(false);
    setMessage(null);
    void panel.reset();
  };

  const onQuestionKey = (event: KeyboardEvent<HTMLTextAreaElement>): void => {
    const { key, shiftKey, nativeEvent, repeat } = event;
    if (!isSendKey({ key, shiftKey, isComposing: nativeEvent.isComposing })) return;
    event.preventDefault();
    if (!repeat) void send();
  };

  return (
    <div className="flex h-full flex-col border border-brand/40 bg-white text-gray-900">
      <header className="drag flex items-center justify-between bg-brand py-2 pr-2 pl-4 text-white">
        <h1 className="font-bold">{APP_NAME}</h1>
        <div className="no-drag flex gap-1 text-sm">
          <button
            type="button"
            className="rounded px-2 py-1 hover:bg-white/20"
            onClick={() => void panel.openSettings()}
          >
            설정
          </button>
          <button
            type="button"
            aria-label="창 닫기"
            title="창 닫기 (단축키는 계속 쓸 수 있어요)"
            className="rounded px-2.5 py-1 hover:bg-white/20"
            onClick={() => void panel.hide()}
          >
            ✕
          </button>
        </div>
      </header>

      <div className="flex items-end gap-2 border-b border-brand/10 p-3">
        <label className="flex-1 text-xs font-semibold text-brand">
          지금 하려는 일
          <input
            value={goal}
            maxLength={200}
            onChange={(event) => setGoal(event.target.value)}
            placeholder="예: 파워포인트에서 사진 배경 지우기"
            className="mt-1 h-9 w-full rounded-lg border border-gray-300 px-2.5 text-sm font-normal text-gray-900"
          />
        </label>
        <Button onClick={startNewTask}>새 작업</Button>
      </div>

      <main className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-3">
        {!settings.privacyNoticeSeen && notice !== 'permission' && (
          <section className="rounded-xl border-2 border-accent bg-accent/15 p-3 text-sm leading-relaxed">
            <p className="font-bold">보내기 전에 꼭 읽어 주세요</p>
            <p className="mt-1">
              찍은 화면은 고른 AI 서비스(ChatGPT·Claude·Gemini)로 보내져요. 학생 이름·성적·비밀번호·계좌가
              보이면 [가리기]로 검게 칠한 뒤 보내세요.
            </p>
            <Button
              variant="primary"
              className="mt-2"
              onClick={() => void panel.acceptPrivacyNotice()}
            >
              알겠어요
            </Button>
          </section>
        )}
        {notice === 'permission' ? (
          <PermissionGuide />
        ) : (
          <>
            {notice === 'capture-failed' && (
              <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">
                화면을 찍지 못했어요. 잠시 뒤 다시 찍어 주세요.
              </p>
            )}
            {capture ? (
              <CapturePreview capture={capture} os={os} />
            ) : (
              <EmptyGuide os={os} settings={settings} />
            )}
          </>
        )}
      </main>

      {notice !== 'permission' && (
        <footer className="flex flex-col gap-2 border-t border-brand/10 p-3">
          {message && (
            <div
              role={message.kind === 'error' ? 'alert' : 'status'}
              className={`rounded-xl p-3 text-sm ${message.kind === 'error' ? 'bg-red-50 text-red-800' : 'bg-accent/30'}`}
            >
              <p className="font-bold">{message.text}</p>
              {message.kind === 'sent' && (
                <p className="mt-1">
                  그림이 들어가면 [질문 복사]를 누르고, 대화창에 한 번 더 붙여넣으세요.
                </p>
              )}
            </div>
          )}
          <textarea
            ref={input}
            autoFocus
            rows={3}
            value={question}
            maxLength={4000}
            aria-label="질문"
            onChange={(event) => setQuestion(event.target.value)}
            onKeyDown={onQuestionKey}
            placeholder={`비워 두면 "${DEFAULT_QUESTION}"로 물어봐요`}
            className="w-full resize-none rounded-lg border border-gray-300 p-2.5 text-sm"
          />
          <div className="flex gap-2">
            <select
              aria-label="보낼 AI"
              value={settings.aiSite}
              onChange={(event) => void panel.setAiSite(event.target.value as AiSite)}
              className="rounded-lg border border-gray-300 bg-white px-2 text-sm"
            >
              {Object.entries(AI_SITES).map(([id, { name }]) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </select>
            <Button disabled={!capture} onClick={() => void copyQuestion()}>
              질문 복사
            </Button>
            <Button
              variant="primary"
              className="flex-1"
              disabled={!capture}
              onClick={() => void send()}
            >
              {site}로 보내기
            </Button>
          </div>
          <p className="text-xs text-gray-600">
            이름·성적·비밀번호가 보이면 [가리기]로 칠하고 보내세요.
          </p>
        </footer>
      )}
    </div>
  );
}
