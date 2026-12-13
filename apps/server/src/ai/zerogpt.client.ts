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
  private readonly logResponses: boolean;

  constructor(config: ConfigService<AppConfig, true>) {
    this.baseUrl = config.get('zerogptBaseUrl', { infer: true });
    this.apiKey = config.get('zerogptApiKey', { infer: true });
    this.logResponses = config.get('logZeroGptResponses', { infer: true }) ?? false;
  }

  postJson<T>(path: string, body: unknown, timeoutMilliseconds: number): Promise<T> {
    return this.post(path, { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }, timeoutMilliseconds);
  }

  postForm<T>(path: string, form: FormData, timeoutMilliseconds: number): Promise<T> {
    return this.post(path, { body: form }, timeoutMilliseconds);
  }

  private async post<T>(path: string, init: RequestInit, timeoutMilliseconds: number): Promise<T> {
    const started = Date.now();
    let response: Response;
    try {
      response = await fetch(this.baseUrl + path, {
        ...init,
        method: 'POST',
        headers: { ...(init.headers as Record<string, string>), ApiKey: this.apiKey },
        signal: AbortSignal.timeout(timeoutMilliseconds),
      });
    } catch (error) {
      return this.fail(path, (error as Error).name === 'TimeoutError' ? 'timeout' : 'network', { elapsedMilliseconds: Date.now() - started });
    }

    let envelope: Envelope;
    try {
      envelope = (await response.json()) as Envelope;
    } catch {
      return this.fail(path, 'not json', { status: response.status });
    }
    if (!response.ok || envelope.success !== true) {
      return this.fail(path, 'error answer', { status: response.status, code: envelope.code, message: envelope.message });
    }
    if (this.logResponses) this.logger.log({ msg: 'zerogpt answer', path, data: envelope.data });
    return envelope.data as T;
  }

  private fail(path: string, reason: string, extra: object): never {
    this.logger.warn({ msg: 'zerogpt call failed', path, reason, ...extra });
    throw new ApiError(502, 'provider_error', UNAVAILABLE);
  }
}
