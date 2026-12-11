import { mockAiClient } from './mock';
import type { AiClient } from './types';

// The single place where the implementation is chosen. Later: export const ai = httpAiClient;
export const ai: AiClient = mockAiClient;

export * from './types';
export { verdictFromScore } from './verdict';
