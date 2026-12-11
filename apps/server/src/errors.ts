import type { ApiErrorBody, ApiErrorCode } from '@humanizer/contract';
import type { FastifyError, FastifyReply, FastifyRequest } from 'fastify';

/** An error the client is meant to see. Anything else becomes a generic 500. */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: ApiErrorCode,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }

  /** Fastify and its plugins read `statusCode`. */
  get statusCode() {
    return this.status;
  }

  toBody(): ApiErrorBody {
    return { error: { code: this.code, message: this.message } };
  }
}

/** Fastify's own errors (bad JSON, body too large, wrong content type…) in our format. */
function fromFastifyError(error: FastifyError): ApiError | undefined {
  const status = error.statusCode;
  if (!status || status >= 500) return undefined;
  if (status === 413) return new ApiError(413, 'too_large', 'The request is too large.');
  if (status === 429) return new ApiError(429, 'rate_limited', 'Too many requests. Try again in a minute.');
  return new ApiError(400, 'bad_request', error.message);
}

export function errorHandler(error: FastifyError | ApiError, request: FastifyRequest, reply: FastifyReply) {
  const apiError = error instanceof ApiError ? error : fromFastifyError(error);
  if (apiError) {
    return reply.status(apiError.status).send(apiError.toBody());
  }
  request.log.error({ err: error }, 'unhandled error');
  return reply.status(500).send(new ApiError(500, 'internal', 'Something went wrong.').toBody());
}
