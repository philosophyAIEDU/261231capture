import { describe, expect, it } from 'vitest';
import {
  needsScreenPermission,
  noticeForCaptureFailure,
  TimeoutError,
  withTimeout,
} from '../src/shared/captureRules';
import { DEFAULT_QUESTION, NEXT_STEP_QUESTION } from '../src/shared/config';
import { composeQuestion, isSendKey, questionAfterCapture } from '../src/shared/question';
import { FractionRectSchema, parseSettings } from '../src/shared/schemas';
import { defaultShortcuts } from '../src/shared/shortcuts';

describe('화면 기록 권한', () => {
  it.each(['not-determined', 'denied', 'restricted', 'unknown'] as const)(
    'Mac에서 %s이면 찍지 않고 안내한다',
    (status) => expect(needsScreenPermission('mac', status)).toBe(true),
  );

  it('Mac에서 허용됐거나 Windows이면 바로 찍는다', () => {
    expect(needsScreenPermission('mac', 'granted')).toBe(false);
    expect(needsScreenPermission('windows', 'unknown')).toBe(false);
  });

  it('캡처에 실패하면 Mac은 권한 안내, Windows는 다시 찍기 안내를 보여 준다', () => {
    expect(noticeForCaptureFailure('mac')).toBe('permission');
    expect(noticeForCaptureFailure('windows')).toBe('capture-failed');
  });

  it('응답이 없으면 시간 제한으로 끝난다', async () => {
    await expect(withTimeout(new Promise(() => {}), 10)).rejects.toBeInstanceOf(TimeoutError);
    await expect(withTimeout(Promise.resolve('ok'), 10)).resolves.toBe('ok');
  });
});

describe('질문', () => {
  it('비워 두면 기본 질문을, 목표가 있으면 함께 보낸다', () => {
    expect(composeQuestion('', '  ')).toBe(DEFAULT_QUESTION);
    expect(composeQuestion('배경 지우기', '다음은?')).toBe(
      '지금 하려는 일: 배경 지우기\n\n다음은?',
    );
  });

  it('새로 찍어도 아직 보내지 않은 질문은 지키고, 보낸 질문은 비운다', () => {
    expect(questionAfterCapture('쓰던 질문', false, null)).toBe('쓰던 질문');
    expect(questionAfterCapture('보낸 질문', true, null)).toBe('');
    expect(questionAfterCapture(NEXT_STEP_QUESTION, false, null)).toBe('');
    expect(questionAfterCapture('쓰던 질문', false, NEXT_STEP_QUESTION)).toBe(NEXT_STEP_QUESTION);
  });

  it('한글 조합 중이거나 Shift를 누른 Enter로는 보내지 않는다', () => {
    const enter = { key: 'Enter', shiftKey: false, isComposing: false };
    expect(isSendKey(enter)).toBe(true);
    expect(isSendKey({ ...enter, isComposing: true })).toBe(false);
    expect(isSendKey({ ...enter, shiftKey: true })).toBe(false);
  });
});

describe('입력 검증', () => {
  it('망가진 설정은 그 부분만 기본값으로 되돌린다', () => {
    const defaults = defaultShortcuts('windows');
    expect(parseSettings(undefined, 'windows')).toEqual({ shortcuts: defaults, aiSite: 'chatgpt' });
    expect(
      parseSettings(
        { aiSite: 'claude', shortcuts: { region: 'Control+C', screen: 'Control+Alt+S' } },
        'windows',
      ),
    ).toEqual({ aiSite: 'claude', shortcuts: { ...defaults, screen: 'Control+Alt+S' } });
  });

  it('화면 밖이나 크기가 0인 영역은 거절한다', () => {
    const valid = { x: 0, y: 0, width: 1, height: 1 };
    expect(FractionRectSchema.safeParse(valid).success).toBe(true);
    expect(FractionRectSchema.safeParse({ ...valid, width: 0 }).success).toBe(false);
    expect(FractionRectSchema.safeParse({ ...valid, x: -0.1 }).success).toBe(false);
    expect(FractionRectSchema.safeParse({ ...valid, y: Number.NaN }).success).toBe(false);
  });
});
