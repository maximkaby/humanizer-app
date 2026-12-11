import type { TranslationKey } from '@/lib/i18n';

import type { HistoryItem, HistoryTool } from './historySlice';

/** History filter chips, one per tab. Audio has no checks yet, so it always shows the empty state. */
export type HistoryFilter = 'all' | 'text' | 'visual' | 'audio' | 'humanize' | 'plagiarism';

export const HISTORY_FILTERS: HistoryFilter[] = ['all', 'text', 'visual', 'audio', 'humanize', 'plagiarism'];

const FILTER_TOOLS: Record<Exclude<HistoryFilter, 'all'>, HistoryTool[]> = {
  text: ['detector'],
  visual: ['image'],
  audio: [],
  humanize: ['humanizer', 'paraphraser'],
  plagiarism: ['plagiarism'],
};

export const FILTER_LABELS: Record<HistoryFilter, TranslationKey> = {
  all: 'history.filter.all',
  text: 'tabs.text',
  visual: 'tabs.visual',
  audio: 'tabs.audio',
  humanize: 'tabs.humanize',
  plagiarism: 'tabs.plagiarism',
};

export function matchesFilter(item: HistoryItem, filter: HistoryFilter): boolean {
  return filter === 'all' || FILTER_TOOLS[filter].includes(item.tool);
}
