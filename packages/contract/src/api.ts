// Request bodies and the error body of the `/v1/*` server.

export type ApiErrorCode =
  | 'bad_request'
  | 'unauthorized'
  | 'out_of_words'
  | 'too_large'
  | 'rate_limited'
  | 'not_found'
  | 'internal'
  | 'not_implemented'
  | 'provider_error';

/** Every non-2xx response has this body. */
export type ApiErrorBody = { error: { code: ApiErrorCode; message: string } };

/** `POST /v1/detect` */
export type DetectRequest = { text: string };

/** `POST /v1/plagiarism` */
export type PlagiarismRequest = { text: string };
