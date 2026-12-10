import { mockAiClient } from './mock';
import type { AiClient } from './types';

// Единственное место, где выбирается реализация. Потом: export const ai = httpAiClient;
export const ai: AiClient = mockAiClient;

export * from './types';
