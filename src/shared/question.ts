import { DEFAULT_QUESTION, NEXT_STEP_QUESTION } from './config';

export function composeQuestion(goal: string, question: string): string {
  const asked = question.trim() || DEFAULT_QUESTION;
  return goal.trim() ? `지금 하려는 일: ${goal.trim()}\n\n${asked}` : asked;
}

/** 새 캡처가 들어왔을 때 질문칸에 남길 글. 이미 보냈거나 자동으로 채운 말은 지운다. */
export function questionAfterCapture(
  current: string,
  alreadySent: boolean,
  prefill: string | null,
): string {
  if (prefill !== null) return prefill;
  return alreadySent || current === NEXT_STEP_QUESTION ? '' : current;
}

/** 한글 조합 중의 Enter는 글자를 확정하는 키라서 보내기로 처리하면 마지막 글자가 깨진다. */
export const isSendKey = (event: {
  key: string;
  shiftKey: boolean;
  isComposing: boolean;
}): boolean => event.key === 'Enter' && !event.shiftKey && !event.isComposing;
