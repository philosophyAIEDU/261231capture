import { clipboard, ClipboardItem, shell } from 'electron';
import { AI_SITES } from '../shared/config';
import type { AiSite } from '../shared/types';

/** 이미지를 클립보드에 넣고 사이트를 연다. 붙여넣기는 사용자가 직접 한다. */
export async function sendToSite(png: Uint8Array, site: AiSite): Promise<void> {
  const blob = new Blob([new Uint8Array(png)], { type: 'image/png' });
  await clipboard.write([new ClipboardItem({ 'image/png': blob })]);
  await shell.openExternal(AI_SITES[site].url);
}

export const copyText = (text: string): Promise<void> => clipboard.writeText(text);
