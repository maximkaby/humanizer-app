import { describe, expect, it } from 'vitest';

import { verdictFromScore } from './verdict';

describe('verdictFromScore', () => {
  it('splits scores into human, mixed and ai zones at 30 and 70', () => {
    expect(verdictFromScore(29)).toBe('human');
    expect(verdictFromScore(30)).toBe('mixed');
    expect(verdictFromScore(69)).toBe('mixed');
    expect(verdictFromScore(70)).toBe('ai');
  });
});
