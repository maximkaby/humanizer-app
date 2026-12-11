import { ApiError } from '../../errors';
import type { Provider } from '../types';
import type { ZeroGptClient } from './client';
import { mapDetect, type ZeroGptDetectData } from './detect';
import { humanizeRequest, mapHumanize, mapParaphrase, paraphraseRequest } from './rewrite';

const TIMEOUT_MS = 30_000;
/** Rewriting 10k characters takes much longer than the ~6 s seen for 89 words. */
const REWRITE_TIMEOUT_MS = 60_000;

const notYet = async (): Promise<never> => {
  throw new ApiError(501, 'not_implemented', 'Not available yet.');
};

export function createZeroGptProvider(client: ZeroGptClient, now: () => Date = () => new Date()): Provider {
  return {
    async detect(text) {
      const data = await client.postJson<ZeroGptDetectData>('/api/detect/detectText', { input_text: text }, TIMEOUT_MS);
      return mapDetect(data, text, now());
    },
    async rewrite(kind, input) {
      if (kind === 'humanize') {
        return mapHumanize(await client.postJson('/api/transform/humanize', humanizeRequest(input), REWRITE_TIMEOUT_MS));
      }
      return mapParaphrase(await client.postJson('/api/transform/paraphrase', paraphraseRequest(input), REWRITE_TIMEOUT_MS));
    },
    checkPlagiarism: notYet,
    detectImage: notYet,
  };
}
