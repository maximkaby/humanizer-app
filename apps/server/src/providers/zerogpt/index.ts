import { ApiError } from '../../errors';
import type { Provider } from '../types';
import type { ZeroGptClient } from './client';
import { mapDetect, type ZeroGptDetectData } from './detect';

const TIMEOUT_MS = 30_000;

const notYet = async (): Promise<never> => {
  throw new ApiError(501, 'not_implemented', 'Not available yet.');
};

export function createZeroGptProvider(client: ZeroGptClient, now: () => Date = () => new Date()): Provider {
  return {
    async detect(text) {
      const data = await client.postJson<ZeroGptDetectData>('/api/detect/detectText', { input_text: text }, TIMEOUT_MS);
      return mapDetect(data, text, now());
    },
    rewrite: notYet,
    checkPlagiarism: notYet,
    detectImage: notYet,
  };
}
