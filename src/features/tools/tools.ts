import type { Href } from 'expo-router';

import type { IconName } from '@/components/ui/icon';
import { Colors } from '@/constants/theme';
import type { TranslationKey } from '@/lib/i18n';

export type ToolId = 'humanizer' | 'detector' | 'solver' | 'grammar' | 'paraphraser' | 'emailWriter';

export type Tool = {
  id: ToolId;
  href: Href;
  title: TranslationKey;
  description: TranslationKey;
  /** Иконка или текстовый значок (как «Абв» у грамматики) */
  icon: { kind: 'symbol'; name: IconName } | { kind: 'text'; text: string };
  color: string;
  background: string;
  badge?: { label: TranslationKey; color: string };
  highlighted?: boolean;
};

// Порядок здесь = порядок карточек на главной.
export const TOOLS: Tool[] = [
  {
    id: 'humanizer',
    href: '/humanizer',
    title: 'tools.humanizer.title',
    description: 'tools.humanizer.description',
    icon: { kind: 'symbol', name: 'humanizer' },
    color: Colors.blue,
    background: Colors.blueSoft,
  },
  {
    id: 'detector',
    href: '/detector',
    title: 'tools.detector.title',
    description: 'tools.detector.description',
    icon: { kind: 'symbol', name: 'search' },
    color: Colors.orange,
    background: Colors.orangeSoft,
  },
  {
    id: 'solver',
    href: '/solve',
    title: 'tools.solver.title',
    description: 'tools.solver.description',
    icon: { kind: 'symbol', name: 'scan' },
    color: Colors.green,
    background: Colors.greenSoft,
    badge: { label: 'common.free', color: Colors.green },
    highlighted: true,
  },
  {
    id: 'grammar',
    href: '/grammar',
    title: 'tools.grammar.title',
    description: 'tools.grammar.description',
    icon: { kind: 'text', text: 'Абв' },
    color: Colors.red,
    background: Colors.redSoft,
    badge: { label: 'common.new', color: Colors.accent },
  },
  {
    id: 'paraphraser',
    href: '/paraphraser',
    title: 'tools.paraphraser.title',
    description: 'tools.paraphraser.description',
    icon: { kind: 'symbol', name: 'paraphrase' },
    color: Colors.purple,
    background: Colors.purpleSoft,
  },
  {
    id: 'emailWriter',
    href: '/email-writer',
    title: 'tools.emailWriter.title',
    description: 'tools.emailWriter.description',
    icon: { kind: 'symbol', name: 'mail' },
    color: Colors.text,
    background: Colors.surfaceRaised,
  },
];

export const getTool = (id: ToolId) => TOOLS.find((t) => t.id === id)!;
