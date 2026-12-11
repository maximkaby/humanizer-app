import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import { ApiError } from '../common/api-error';
import type { AppConfig } from '../config/app-config';

type Envelope = { success?: boolean; code?: number; message?: string; data?: unknown };

const UNAVAILABLE = 'The checking service is unavailable. Try again.';

/**
 * Thin fetch wrapper: ApiKey header, timeout, and the `{ success, code, message, data }`
 * envelope. Every failure becomes a 502; ZeroGPT's own message is logged, never returned
 * (it has leaked upstream credentials before).
 */
@Injectable()
export class ZeroGptClient {
  private readonly logger = new Logger(ZeroGptClient.name);
  private readonly baseUrl: string;
  private readonly apiKey: string;

  constructor(config: ConfigService<AppConfig, true>) {
    this.baseUrl = config.get('zerogptBaseUrl', { infer: true });
    this.apiKey = config.get('zerogptApiKey', { infer: true });
  }

  postJson<T>(path: string, body: unknown, timeoutMs: number): Promise<T> {
    return this.post(path, { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }, timeoutMs);
  }

  postForm<T>(path: string, form: FormData, timeoutMs: number): Promise<T> {
    return this.post(path, { body: form }, timeoutMs);
  }

  private async post<T>(path: string, init: RequestInit, timeoutMs: number): Promise<T> {
    const started = Date.now();
    let res: Response;
    try {
      res = await fetch(this.baseUrl + path, {
        ...init,
        method: 'POST',
        headers: { ...(init.headers as Record<string, string>), ApiKey: this.apiKey },
        signal: AbortSignal.timeout(timeoutMs),
      });
    } catch (error) {
      return this.fail(path, (error as Error).name === 'TimeoutError' ? 'timeout' : 'network', { ms: Date.now() - started });
    }

    let envelope: Envelope;
    try {
      envelope = (await res.json()) as Envelope;
    } catch {
      return this.fail(path, 'not json', { status: res.status });
    }
    if (!res.ok || envelope.success !== true) {
      return this.fail(path, 'error answer', { status: res.status, code: envelope.code, message: envelope.message });
    }
    return envelope.data as T;
  }

  private fail(path: string, reason: string, extra: object): never {
    this.logger.warn({ msg: 'zerogpt call failed', path, reason, ...extra });
    throw new ApiError(502, 'provider_error', UNAVAILABLE);
  }
}
