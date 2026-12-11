import { describe, expect, it, vi } from 'vitest';

import { createApp } from '../src/app';
import { loadConfig } from '../src/config';
import {
  humanizeRequest,
  mapHumanize,
  mapParaphrase,
  paraphraseRequest,
  READABILITY_TO_ZEROGPT,
  TONE_FOR_READABILITY,
} from '../src/providers/zerogpt/rewrite';
import type { Provider } from '../src/providers/types';
import humanizeFixture from './fixtures/zerogpt/humanize.json';
import paraphraseFixture from './fixtures/zerogpt/paraphrase.json';

describe('humanize request', () => {
  it('sends the v11sr model, the mapped readability and no websocket', () => {
    expect(humanizeRequest({ text: 'Hi.', readability: 'college' })).toEqual({
      string: 'Hi.',
      skipRealtime: 1,
      humanizerModel: 'v11sr',
      humanizerReadability: 'University',
      humanizerPurpose: 'General Writing',
      humanizerStrength: 'Balanced',
    });
  });

  it('maps every writing level', () => {
    expect(READABILITY_TO_ZEROGPT).toEqual({
      highSchool: 'High School',
      college: 'University',
      doctorate: 'Doctorate',
      journalist: 'Journalist',
      marketing: 'Marketing',
    });
  });
});

describe('paraphrase request', () => {
  it('sends a tone chosen from the writing level', () => {
    expect(paraphraseRequest({ text: 'Hi.', readability: 'doctorate' })).toEqual({
      string: 'Hi.',
      skipRealtime: 1,
      tone: 'Academic',
    });
    expect(TONE_FOR_READABILITY).toEqual({
      highSchool: 'Simple',
      college: 'Standard',
      doctorate: 'Academic',
      journalist: 'Formal',
      marketing: 'Creative',
    });
  });
});

describe('rewrite mappers', () => {
  it('takes the humanized text from output', () => {
    expect(mapHumanize(humanizeFixture.body.data)).toEqual({ text: humanizeFixture.body.data.output });
  });

  it('takes the paraphrased text from message', () => {
    expect(mapParaphrase(paraphraseFixture.body.data)).toEqual({ text: paraphraseFixture.body.data.message });
  });

  it('treats an empty answer as a provider error', () => {
    expect(() => mapHumanize({ output: '  ' })).toThrowError(expect.objectContaining({ status: 502 }));
    expect(() => mapParaphrase({})).toThrowError(expect.objectContaining({ status: 502 }));
  });
});

describe.each(['humanize', 'paraphrase'] as const)('POST /v1/%s', (kind) => {
  const setup = async () => {
    const rewrite = vi.fn(async () => ({ text: 'done' }));
    const app = await createApp({ config: loadConfig({ ZEROGPT_API_KEY: 'k' }), provider: { rewrite } as unknown as Provider });
    return { app, rewrite };
  };

  it('passes the trimmed text and level to the provider', async () => {
    const { app, rewrite } = await setup();
    const res = await app.inject({ method: 'POST', url: `/v1/${kind}`, payload: { text: ' Hi. ', readability: 'marketing' } });
    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({ text: 'done' });
    expect(rewrite).toHaveBeenCalledWith(kind, { text: 'Hi.', readability: 'marketing' });
  });

  it('rejects an unknown writing level', async () => {
    const { app, rewrite } = await setup();
    const res = await app.inject({ method: 'POST', url: `/v1/${kind}`, payload: { text: 'Hi.', readability: 'phd' } });
    expect(res.statusCode).toBe(400);
    expect(rewrite).not.toHaveBeenCalled();
  });
});
