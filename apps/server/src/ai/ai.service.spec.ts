import { ConfigModule } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import detectFixture from '../../test/fixtures/zerogpt/detect.json';
import humanizeFixture from '../../test/fixtures/zerogpt/humanize.json';
import imageFixture from '../../test/fixtures/zerogpt/image.json';
import paraphraseFixture from '../../test/fixtures/zerogpt/paraphrase.json';
import plagiarismFixture from '../../test/fixtures/zerogpt/plagiarism.handmade.json';
import { AiService } from './ai.service';
import { ZeroGptClient } from './zerogpt.client';
import type { ZeroGptDetectData, ZeroGptImageData, ZeroGptPlagiarismData } from './zerogpt.types';

const detectData = detectFixture.body.data as ZeroGptDetectData;
const imageData = imageFixture.body.data as unknown as ZeroGptImageData;
const plagiarismData = plagiarismFixture.data as unknown as ZeroGptPlagiarismData;

describe('AiService', () => {
  let service: AiService;
  const zeroGpt = { postJson: vi.fn(), postForm: vi.fn() };
  /** The next ZeroGPT answer, as `data` of its envelope. */
  const answer = (data: unknown) => {
    zeroGpt.postJson.mockResolvedValueOnce(data);
    zeroGpt.postForm.mockResolvedValueOnce(data);
  };

  beforeEach(async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-12-11T10:00:00Z'));
    zeroGpt.postJson.mockReset();
    zeroGpt.postForm.mockReset();
    const moduleRef = await Test.createTestingModule({
      imports: [ConfigModule.forRoot({ ignoreEnvFile: true, load: [() => ({ spamDomains: ['copycat.test'] })] })],
      providers: [AiService, { provide: ZeroGptClient, useValue: zeroGpt }],
    }).compile();
    service = moduleRef.get(AiService);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('detect', () => {
    it('takes the overall score, verdict and word counts from ZeroGPT', async () => {
      answer(detectData);
      const result = await service.detect(detectData.input_text!);
      expect(zeroGpt.postJson).toHaveBeenCalledWith('/api/detect/detectText', { input_text: detectData.input_text }, 30_000);
      expect(result).toMatchObject({ aiScore: 79, verdict: 'ai', aiWords: 70, totalWords: 89, checkedAt: '2026-12-11T10:00:00.000Z' });
    });

    it('labels the sentences listed in h as ai and the rest as human, without inventing scores', async () => {
      answer(detectData);
      const result = await service.detect(detectData.input_text!);
      expect(result.sentences.map((sentence) => sentence.label)).toEqual(['ai', 'ai', 'ai', 'human', 'ai']);
      expect(result.sentences[3]!.text).toMatch(/^My grandmother/);
      expect(result.sentences.map((sentence) => sentence.text).join(' ')).toBe(detectData.input_text);
      expect(result.sentences.every((sentence) => sentence.score === undefined)).toBe(true);
    });

    it('keeps an h sentence whole even when it has an inner period', async () => {
      answer({ ...detectData, h: ['I met Dr. Smith at noon today.'], textWords: 9, aiWords: 6 });
      const result = await service.detect('I met Dr. Smith at noon today. It rained.');
      expect(result.sentences).toEqual([
        { text: 'I met Dr. Smith at noon today.', label: 'ai' },
        { text: 'It rained.', label: 'human' },
      ]);
    });

    it('ignores h sentences that are not in the text', async () => {
      answer({ ...detectData, h: ['Not here.'] });
      const result = await service.detect('One. Two.');
      expect(result.sentences).toEqual([
        { text: 'One.', label: 'human' },
        { text: 'Two.', label: 'human' },
      ]);
    });

    it('counts words itself when ZeroGPT leaves them out', async () => {
      answer({ ...detectData, h: ['One two.'], textWords: undefined, aiWords: undefined });
      const result = await service.detect('One two. Three four five.');
      expect(result.totalWords).toBe(5);
      expect(result.aiWords).toBe(2);
    });
  });

  describe('humanize and paraphrase', () => {
    it('humanizes with v11sr and the ZeroGPT readability for the level', async () => {
      answer(humanizeFixture.body.data);
      const result = await service.humanize({ text: 'Hi.', readability: 'college' });
      expect(zeroGpt.postJson).toHaveBeenCalledWith(
        '/api/transform/humanize',
        {
          string: 'Hi.',
          skipRealtime: 1,
          humanizerModel: 'v11sr',
          humanizerReadability: 'University',
          humanizerPurpose: 'General Writing',
          humanizerStrength: 'Balanced',
        },
        60_000,
      );
      expect(result).toEqual({ text: humanizeFixture.body.data.output });
    });

    it.each([
      ['highSchool', 'Simple'],
      ['college', 'Standard'],
      ['doctorate', 'Academic'],
      ['journalist', 'Formal'],
      ['marketing', 'Creative'],
    ] as const)('paraphrases %s text with the %s tone', async (readability, tone) => {
      answer(paraphraseFixture.body.data);
      const result = await service.paraphrase({ text: 'Hi.', readability });
      expect(zeroGpt.postJson).toHaveBeenCalledWith('/api/transform/paraphrase', { string: 'Hi.', skipRealtime: 1, tone }, 60_000);
      expect(result).toEqual({ text: paraphraseFixture.body.data.message });
    });

    it('treats an empty answer as a provider error', async () => {
      answer({ output: '  ' });
      await expect(service.humanize({ text: 'Hi.', readability: 'college' })).rejects.toMatchObject({ status: 502 });
      answer({});
      await expect(service.paraphrase({ text: 'Hi.', readability: 'college' })).rejects.toMatchObject({ status: 502 });
    });
  });

  describe('checkPlagiarism', () => {
    const text =
      'Four score and seven years ago our fathers brought forth on this continent, a new nation, conceived in Liberty, and dedicated to the proposition that all men are created equal. ' +
      'Now we are engaged in a great civil war. We are met on a great battle-field of that war.';

    it('takes the totals, sorts sources, drops spam domains and decodes titles', async () => {
      answer(plagiarismData);
      const result = await service.checkPlagiarism(text);
      expect(result).toMatchObject({ score: 71, totalWords: 58, matchedWords: 41, checkedAt: '2026-12-11T10:00:00.000Z' });
      expect(result.sources).toEqual([
        { title: 'Gettysburg Address & its drafts', url: 'https://www.loc.gov/gettysburg-address', matchedWords: 41, percent: 71 },
        { title: 'Gettysburg Address essay', url: 'https://example-essays.test/gettysburg', matchedWords: 11, percent: 19 },
      ]);
    });

    it('marks the matched sentences in the checked text', async () => {
      answer(plagiarismData);
      const result = await service.checkPlagiarism(text);
      expect(result.matches.map((range) => text.slice(range.start, range.end))).toEqual(plagiarismData.globalsentences);
    });

    it('merges overlapping matches and skips sentences not in the text', async () => {
      answer({ ...plagiarismData, globalsentences: ['E f.', 'Missing.', 'A b.', 'A b. C d.'] });
      const result = await service.checkPlagiarism('A b. C d. E f.');
      expect(result.matches).toEqual([
        { start: 0, end: 9 },
        { start: 10, end: 14 },
      ]);
    });

    it('matches across different whitespace and HTML entities', async () => {
      answer({ ...plagiarismData, globalsentences: ['Tom &amp; Jerry ran.', 'Then they stopped.'] });
      const result = await service.checkPlagiarism('Tom &  Jerry ran.\nThen   they stopped.');
      expect(result.matches).toEqual([
        { start: 0, end: 17 },
        { start: 18, end: 38 },
      ]);
    });
  });

  describe('detectImage', () => {
    const image = { data: Buffer.from([1, 2, 3]), filename: 'a.png', mimeType: 'image/png' };

    it('reads a recorded answer with no watermark', async () => {
      answer(imageData);
      expect(await service.detectImage(image)).toEqual({
        aiScore: 97,
        verdict: 'ai',
        classifier: { aiGenerated: true, confidence: 97.119140625 },
        sourceModel: { label: 'Seedream', confidence: 75.0552773475647 },
        hasCameraMetadata: false,
        c2pa: 'absent',
        checkedAt: '2026-12-11T10:00:00.000Z',
      });
      expect(zeroGpt.postForm).toHaveBeenCalledWith('/api/image/aiImageDetect', expect.any(FormData), 60_000);
    });

    it('reads a SynthID watermark, camera metadata and a C2PA signature', async () => {
      answer({
        ...imageData,
        result: 12,
        result_details: {
          ...imageData.result_details,
          synthid: ['OpenAI GPT-Image-2 SynthID', 99.99],
          ml_model: ['Real', 88],
          metadata: ['Camera: Apple iPhone 15', 'Make, Model'],
          c2pa: { issuer: 'OpenAI', status: 'Present' },
          source_model: null,
        },
      });
      const result = await service.detectImage(image);
      expect(result.watermark).toEqual({ label: 'OpenAI GPT-Image-2 SynthID', confidence: 99.99 });
      expect(result.classifier).toEqual({ aiGenerated: false, confidence: 88 });
      expect(result.hasCameraMetadata).toBe(true);
      expect(result.c2pa).toBe('present');
      expect(result.verdict).toBe('human');
      expect(result).not.toHaveProperty('sourceModel');
    });
  });
});
