import { z } from 'zod';
import { defaultShortcuts, isValidAccelerator } from './shortcuts';
import type { Os, Settings } from './types';

export const ShortcutActionSchema = z.enum(['region', 'screen', 'next']);
export const AiSiteSchema = z.enum(['chatgpt', 'claude', 'gemini']);
export const AcceleratorSchema = z.string().max(60).refine(isValidAccelerator);
export const QuestionSchema = z.string().min(1).max(20_000);

const fraction = z.number().min(0).max(1);
export const FractionRectSchema = z.object({
  x: fraction,
  y: fraction,
  width: fraction.gt(0),
  height: fraction.gt(0),
});

/** 설정 파일이 없거나 일부가 망가져도 나머지는 살리고 기본값으로 시작한다. */
export function parseSettings(raw: unknown, os: Os): Settings {
  const defaults = defaultShortcuts(os);
  const schema = z.object({
    shortcuts: z
      .object({
        region: AcceleratorSchema.catch(defaults.region),
        screen: AcceleratorSchema.catch(defaults.screen),
        next: AcceleratorSchema.catch(defaults.next),
      })
      .catch(defaults),
    aiSite: AiSiteSchema.catch('chatgpt'),
    privacyNoticeSeen: z.boolean().catch(false),
  });
  return schema
    .catch({ shortcuts: defaults, aiSite: 'chatgpt', privacyNoticeSeen: false })
    .parse(raw);
}
