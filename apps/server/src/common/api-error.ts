import type { ApiErrorBody, ApiErrorCode } from '@humanizer/contract';
import { HttpException } from '@nestjs/common';

/** An error the client is meant to see, with our `{ error: { code, message } }` body. */
export class ApiError extends HttpException {
  constructor(
    status: number,
    readonly code: ApiErrorCode,
    message: string,
  ) {
    super({ error: { code, message } } satisfies ApiErrorBody, status);
    this.name = 'ApiError';
    this.message = message;
  }

  toBody(): ApiErrorBody {
    return { error: { code: this.code, message: this.message } };
  }
}
