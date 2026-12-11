import { type ArgumentsHost, Catch, type ExceptionFilter, HttpException, Logger } from '@nestjs/common';
import { HttpAdapterHost } from '@nestjs/core';

import { ApiError } from './api-error';

function byStatus(status: number, message: string): ApiError | undefined {
  if (status >= 500) return undefined;
  if (status === 404) return new ApiError(404, 'not_found', 'Route not found.');
  if (status === 413) return new ApiError(413, 'too_large', 'The request is too large.');
  if (status === 429) return new ApiError(429, 'rate_limited', 'Too many requests. Try again in a minute.');
  return new ApiError(400, 'bad_request', message);
}

/** Nest's, Fastify's and our own errors in the `{ error: { code, message } }` shape. */
export function toApiError(exception: unknown): ApiError | undefined {
  if (exception instanceof ApiError) return exception;
  if (exception instanceof HttpException) return byStatus(exception.getStatus(), exception.message);
  // Fastify errors (bad JSON, file too large…) are not HttpExceptions but carry a statusCode.
  const status = (exception as { statusCode?: unknown })?.statusCode;
  if (typeof status === 'number') return byStatus(status, (exception as Error).message);
  return undefined;
}

/** Registered as APP_FILTER in AppModule. */
@Catch()
export class ApiExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(ApiExceptionFilter.name);

  constructor(private readonly adapterHost: HttpAdapterHost) {}

  catch(exception: unknown, host: ArgumentsHost) {
    const apiError = toApiError(exception);
    if (!apiError) this.logger.error(exception instanceof Error ? (exception.stack ?? exception.message) : exception);
    const error = apiError ?? new ApiError(500, 'internal', 'Something went wrong.');
    this.adapterHost.httpAdapter.reply(host.switchToHttp().getResponse(), error.toBody(), error.getStatus());
  }
}
