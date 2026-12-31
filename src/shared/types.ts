import type { AI_SITES } from './config';
import type { Size } from './coords';

export type Os = 'windows' | 'mac';
export type AiSite = keyof typeof AI_SITES;
export type ShortcutAction = 'region' | 'screen' | 'next';
export type Shortcuts = Record<ShortcutAction, string>;

export interface Settings {
  shortcuts: Shortcuts;
  aiSite: AiSite;
  /** 찍은 화면이 AI 서비스로 간다는 첫 실행 안내를 확인했는지 */
  privacyNoticeSeen: boolean;
}

export interface CaptureView {
  id: number;
  png: Uint8Array;
  size: Size;
  /** 가린 곳의 수. 그림이 바뀔 때마다 미리보기를 다시 그리는 데 쓴다. */
  masks: number;
  /** 캡처와 함께 질문칸에 채울 말. 없으면 사용자가 쓰던 내용을 건드리지 않는다. */
  prefill: string | null;
}

export type PanelNotice = 'permission' | 'capture-failed' | null;

export interface PanelState {
  os: Os;
  settings: Settings;
  capture: CaptureView | null;
  notice: PanelNotice;
}

export interface SettingsState {
  os: Os;
  shortcuts: Shortcuts;
  /** 다른 프로그램이 이미 쓰고 있어 등록하지 못한 단축키 */
  failed: ShortcutAction[];
}

export type ChangeShortcutResult = 'ok' | 'in-use' | 'duplicate';

export interface PanelApi {
  getState(): Promise<PanelState>;
  onState(listener: (state: PanelState) => void): () => void;
  capture(action: ShortcutAction): Promise<void>;
  reset(): Promise<void>;
  setAiSite(site: AiSite): Promise<void>;
  addMask(rect: { x: number; y: number; width: number; height: number }): Promise<void>;
  undoMask(): Promise<void>;
  acceptPrivacyNotice(): Promise<void>;
  sendToSite(): Promise<void>;
  copyQuestion(text: string): Promise<void>;
  openScreenSettings(): Promise<void>;
  showPermissionGuide(): Promise<void>;
  closeNotice(): Promise<void>;
  relaunch(): Promise<void>;
  openSettings(): Promise<void>;
  hide(): Promise<void>;
}

export interface SelectorApi {
  getImage(): Promise<Uint8Array>;
  ready(): void;
  select(rect: { x: number; y: number; width: number; height: number }): void;
  cancel(): void;
}

export interface SettingsApi {
  getState(): Promise<SettingsState>;
  onState(listener: (state: SettingsState) => void): () => void;
  setRecording(recording: boolean): Promise<void>;
  changeShortcut(action: ShortcutAction, accelerator: string): Promise<ChangeShortcutResult>;
  resetShortcuts(): Promise<void>;
}

export interface ScreenAskApi {
  panel: PanelApi;
  selector: SelectorApi;
  settings: SettingsApi;
}
