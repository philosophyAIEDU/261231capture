import type { ScreenAskApi } from '../../shared/types';

declare global {
  interface Window {
    screenAsk: ScreenAskApi;
  }
}
