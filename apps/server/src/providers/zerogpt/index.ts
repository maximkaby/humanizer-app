import type { Provider } from '../types';
import type { ZeroGptClient } from './client';
import { mapDetect, type ZeroGptDetectData } from './detect';
import { mapImage, type ZeroGptImageData } from './image';
import { mapPlagiarism, type ZeroGptPlagiarismData } from './plagiarism';
import { humanizeRequest, mapHumanize, mapParaphrase, paraphraseRequest } from './rewrite';

const TIMEOUT_MS = 30_000;
/** Rewriting 10k characters takes much longer than the ~6 s seen for 89 words. */
const REWRITE_TIMEOUT_MS = 60_000;
/** Copyscape behind ZeroGPT: 37 s with matches; upstream failures arrive after ~58 s. */
const PLAGIARISM_TIMEOUT_MS = 90_000;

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
    async checkPlagiarism(text) {
      const data = await client.postJson<ZeroGptPlagiarismData>(
        '/api/detect/textPlagiarism',
        { input_text: text },
        PLAGIARISM_TIMEOUT_MS,
      );
      return mapPlagiarism(data, text, now());
    },
    async detectImage(file) {
      const form = new FormData();
      form.append('file', new Blob([new Uint8Array(file.data)], { type: file.mimeType }), file.filename);
      const data = await client.postForm<ZeroGptImageData>('/api/image/aiImageDetect', form, TIMEOUT_MS);
      return mapImage(data, now());
    },
  };
}
