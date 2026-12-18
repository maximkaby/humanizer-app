import { createTransform } from 'redux-persist';

import { restoreHistoryImage } from './historyImages';
import type { HistoryItem } from './historySlice';
import { MOCK_HISTORY } from './mockHistory';

/** Dev samples are never saved: dropped on save, added back on load. Image paths are refreshed on load. */
export const historyTransform = createTransform<HistoryItem[], HistoryItem[]>(
  (items) => items.filter((item) => !item.id.startsWith('mock-')),
  (items) => {
    const restored = items.map((item) => (item.image ? { ...item, image: restoreHistoryImage(item.image) } : item));
    return __DEV__ ? [...restored, ...MOCK_HISTORY] : restored;
  },
  { whitelist: ['items'] },
);
