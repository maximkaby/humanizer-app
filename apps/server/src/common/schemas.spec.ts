import { describe, expect, it } from 'vitest';

import { textSchema } from './schemas';

describe('textSchema', () => {
  const schema = textSchema(10);

  it('rejects whitespace-only text with 400', () => {
    expect(() => schema.parse('   ')).toThrowError(expect.objectContaining({ status: 400, code: 'bad_request' }));
  });

  it('rejects text over the limit with 413', () => {
    expect(() => schema.parse('a'.repeat(11))).toThrowError(expect.objectContaining({ status: 413, code: 'too_large' }));
  });

  it('trims the text', () => {
    expect(schema.parse(' hi ')).toBe('hi');
  });
});
