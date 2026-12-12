import type { ApiErrorBody, ApiErrorCode } from '@humanizer/contract';
import { File } from 'expo-file-system';

import { mockAiClient } from './mock';
import type { AiClient, ImageInput } from './types';

/** A non-2xx answer from our server, or no answer at all (`status` 0). */
export class AiHttpError extends Error {
  constructor(
    readonly status: number,
    readonly code: ApiErrorCode | 'network',
    message: string,
  ) {
    super(message);
    this.name = 'AiHttpError';
  }
}

/** Longer than the server's slowest provider call (plagiarism, 90 s). */
const TIMEOUT_MILLISECONDS = 100_000;

/** `AiClient` over our `/v1/*` server. Answers are already in the contract's shape. */
export function createHttpAiClient(baseUrl: string): AiClient {
  const root = baseUrl.replace(/\/+$/, '');

  async function request<T>(path: string, body: unknown): Promise<T> {
    const isForm = body instanceof FormData;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MILLISECONDS);
    let response: Response;
    try {
      response = await fetch(root + path, {
        method: 'POST',
        headers: isForm ? undefined : { 'Content-Type': 'application/json' },
        body: isForm ? body : JSON.stringify(body),
        signal: controller.signal,
      });
    } catch (error) {
      throw new AiHttpError(0, 'network', (error as Error).message);
    } finally {
      clearTimeout(timer);
    }

    const json = (await response.json().catch(() => null)) as T | ApiErrorBody | null;
    if (!response.ok) {
      const error = (json as ApiErrorBody | null)?.error;
      throw new AiHttpError(response.status, error?.code ?? 'internal', error?.message ?? `HTTP ${response.status}`);
    }
    return json as T;
  }

  function imageForm(image: ImageInput): FormData {
    const form = new FormData();
    // The global fetch is expo/fetch (Expo SDK 58), which can't upload React Native's
    // { uri, name, type } object. An expo-file-system File gives it the bytes, name and type.
    form.append('file', new File(image.uri));
    return form;
  }

  return {
    detect: (input) => request('/v1/detect', input),
    humanize: (input) => request('/v1/humanize', input),
    paraphrase: (input) => request('/v1/paraphrase', input),
    checkPlagiarism: (input) => request('/v1/plagiarism', input),
    detectImage: (image) => request('/v1/detect-image', imageForm(image)),
    // In-Depth Analysis needs an LLM the server doesn't have yet (it answers 501).
    analyze: mockAiClient.analyze,
    analyzeImage: mockAiClient.analyzeImage,
  };
}
