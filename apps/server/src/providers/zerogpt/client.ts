import { ApiError } from '../../errors';

type Envelope = { success?: boolean; code?: number; message?: string; data?: unknown };

type Log = { warn: (obj: object, msg: string) => void };

export type ZeroGptClient = {
  postJson<T>(path: string, body: unknown, timeoutMs: number): Promise<T>;
  postForm<T>(path: string, form: FormData, timeoutMs: number): Promise<T>;
};

const UNAVAILABLE = 'The checking service is unavailable. Try again.';

/**
 * Thin fetch wrapper: ApiKey header, timeout, and the `{ success, code, message, data }`
 * envelope. Every failure becomes a 502; ZeroGPT's own message is logged, never returned
 * (it has leaked upstream credentials before).
 */
export function createZeroGptClient(options: {
  baseUrl: string;
  apiKey: string;
  fetch?: typeof fetch;
  log?: Log;
}): ZeroGptClient {
  const fetchFn = options.fetch ?? globalThis.fetch;
  const log: Log = options.log ?? { warn: () => {} };

  const fail = (path: string, reason: string, extra: object = {}): never => {
    log.warn({ path, reason, ...extra }, 'zerogpt call failed');
    throw new ApiError(502, 'provider_error', UNAVAILABLE);
  };

  async function post<T>(path: string, init: RequestInit, timeoutMs: number): Promise<T> {
    const started = Date.now();
    let res: Response;
    try {
      res = await fetchFn(options.baseUrl + path, {
        ...init,
        method: 'POST',
        headers: { ...(init.headers as Record<string, string>), ApiKey: options.apiKey },
        signal: AbortSignal.timeout(timeoutMs),
      });
    } catch (error) {
      return fail(path, (error as Error).name === 'TimeoutError' ? 'timeout' : 'network', { ms: Date.now() - started });
    }

    let envelope: Envelope;
    try {
      envelope = (await res.json()) as Envelope;
    } catch {
      return fail(path, 'not json', { status: res.status });
    }
    if (!res.ok || envelope.success !== true) {
      return fail(path, 'error answer', { status: res.status, code: envelope.code, message: envelope.message });
    }
    return envelope.data as T;
  }

  return {
    postJson: (path, body, timeoutMs) =>
      post(path, { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }, timeoutMs),
    postForm: (path, form, timeoutMs) => post(path, { body: form }, timeoutMs),
  };
}
