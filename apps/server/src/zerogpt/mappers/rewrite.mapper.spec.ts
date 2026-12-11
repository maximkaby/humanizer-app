import { describe, expect, it } from 'vitest';

import humanizeFixture from '../../../test/fixtures/zerogpt/humanize.json';
import paraphraseFixture from '../../../test/fixtures/zerogpt/paraphrase.json';
import {
  humanizeRequest,
  mapHumanize,
  mapParaphrase,
  paraphraseRequest,
  READABILITY_TO_ZEROGPT,
  TONE_FOR_READABILITY,
} from './rewrite.mapper';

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
