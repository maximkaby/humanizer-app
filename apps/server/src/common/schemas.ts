import { z } from 'zod';

import { ApiError } from './api-error';

/** User text: trimmed, not empty, at most `maxChars` characters. */
export function textSchema(maxChars: number) {
  return z.string().transform((value) => {
    const text = value.trim();
    if (!text) throw new ApiError(400, 'bad_request', 'Text is empty.');
    if (text.length > maxChars) throw new ApiError(413, 'too_large', `Text is longer than ${maxChars} characters.`);
    return text;
  });
}

/** Parses a request body; a schema mismatch becomes a 400. */
export function parseBody<T extends z.ZodType>(schema: T, body: unknown): z.output<T> {
  const result = schema.safeParse(body);
  if (!result.success) {
    const issue = result.error.issues[0];
    const where = issue?.path.join('.') || 'body';
    throw new ApiError(400, 'bad_request', `Invalid ${where}: ${issue?.message ?? 'bad value'}`);
  }
  return result.data;
}
