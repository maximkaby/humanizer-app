import { createHttpAiClient } from './http';
import { mockAiClient } from './mock';
import type { AiClient } from './types';

// The single place where the implementation is chosen: our server when
// EXPO_PUBLIC_API_URL is set (apps/mobile/.env.local), the mock otherwise.
const apiUrl = process.env.EXPO_PUBLIC_API_URL;
export const ai: AiClient = apiUrl ? createHttpAiClient(apiUrl) : mockAiClient;

export { AiHttpError } from './http';
export * from './types';
