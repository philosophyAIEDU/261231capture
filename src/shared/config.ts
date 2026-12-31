export const APP_NAME = '[필로소피 AI 교육] 캡처 도구';

export const DEFAULT_QUESTION = '지금 화면에서 다음에 무엇을 해야 하나요?';
export const NEXT_STEP_QUESTION = '여기까지 했어요. 다음은?';

export const AI_SITES = {
  chatgpt: { name: 'ChatGPT', url: 'https://chatgpt.com/' },
  claude: { name: 'Claude', url: 'https://claude.ai/new' },
  gemini: { name: 'Gemini', url: 'https://gemini.google.com/app' },
} as const;

export const CAPTURE_TIMEOUT_MS = 8000;

/** 이보다 작은 드래그(DIP)는 잘못 누른 것으로 본다. */
export const MIN_SELECTION_SIZE = 8;
