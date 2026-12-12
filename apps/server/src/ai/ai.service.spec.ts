import { ConfigModule } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import detectFixture from '../../test/fixtures/zerogpt/detect.json';
import humanizeFixture from '../../test/fixtures/zerogpt/humanize.json';
import imageFixture from '../../test/fixtures/zerogpt/image.json';
import paraphraseFixture from '../../test/fixtures/zerogpt/paraphrase.json';
import plagiarismFixture from '../../test/fixtures/zerogpt/plagiarism.handmade.json';
import { AiService } from './ai.service';
import { computeMetrics } from './metrics';
import { ZeroGptClient } from './zerogpt.client';

// Recorded answers, typed as their JSON: the service itself reads them as `unknown`.
const detectData = detectFixture.body.data;
const imageData = imageFixture.body.data;
const plagiarismData = plagiarismFixture.data;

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
      const result = await service.detect(detectData.input_text);
      expect(zeroGpt.postJson).toHaveBeenCalledWith('/api/detect/detectText', { input_text: detectData.input_text }, 30_000);
      expect(result).toMatchObject({ aiScore: 79, verdict: 'ai', aiWords: 70, totalWords: 89, checkedAt: '2026-12-11T10:00:00.000Z' });
    });

    it('adds the four metrics, tied to the overall score', async () => {
      answer(detectData);
      const result = await service.detect(detectData.input_text);
      expect(result.metrics).toEqual(computeMetrics(detectData.input_text, 79));
    });

    it('treats a missing or broken h as no AI sentences', async () => {
      answer({ fakePercentage: 40, h: 'not a list' });
      const result = await service.detect('One sentence. Another one.');
      expect(result.sentences.map((sentence) => sentence.label)).toEqual(['human', 'human']);
      expect(result.aiScore).toBe(40);
    });

    it('reads a score sent as a numeric string', async () => {
      answer({ fakePercentage: '78.7', h: [] });
      expect((await service.detect('One sentence.')).aiScore).toBe(79);
    });

    it('answers 502 when ZeroGPT sends no score', async () => {
      answer({ h: [] });
      await expect(service.detect('One sentence.')).rejects.toMatchObject({ code: 'provider_error' });
    });

    it('labels the sentences listed in h as ai and the rest as human, without inventing scores', async () => {
      answer(detectData);
      const result = await service.detect(detectData.input_text);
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

    it('skips sources and sentences of the wrong shape', async () => {
      answer({
        ...plagiarismData,
        globalsentences: 'not a list',
        result: [null, { title: 5 }, { url: 'https://www.loc.gov/a', title: 7, wordsmatched: '3', percentmatched: 'n/a' }],
      });
      const result = await service.checkPlagiarism(text);
      expect(result.matches).toEqual([]);
      expect(result.sources).toEqual([{ title: 'https://www.loc.gov/a', url: 'https://www.loc.gov/a', matchedWords: 3, percent: 0 }]);
    });

    it('answers 502 when ZeroGPT sends no plagiarism score', async () => {
      answer({ ...plagiarismData, allpercentmatched: undefined });
      await expect(service.checkPlagiarism(text)).rejects.toMatchObject({ code: 'provider_error' });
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

    it('keeps the score when the details are missing or of the wrong type', async () => {
      answer({ result: 64, result_details: null });
      expect(await service.detectImage(image)).toEqual({
        aiScore: 64,
        verdict: 'mixed',
        hasCameraMetadata: false,
        c2pa: 'absent',
        checkedAt: '2026-12-11T10:00:00.000Z',
      });
      answer({ result: 64, result_details: { synthid: 'x', ml_model: [null], source_model: 'abc', metadata: 5, c2pa: [] } });
      const result = await service.detectImage(image);
      expect(Object.keys(result).sort()).toEqual(['aiScore', 'c2pa', 'checkedAt', 'hasCameraMetadata', 'verdict']);
    });

    it('answers 502 when ZeroGPT sends no image score', async () => {
      answer({ result_details: imageData.result_details });
      await expect(service.detectImage(image)).rejects.toMatchObject({ code: 'provider_error' });
    });

    // Seen live on 2026-12-12 with a 2 MB PNG: ZeroGPT sent ml_model: null.
    it('leaves out the classifier when ZeroGPT sends no ml_model', async () => {
      answer({ ...imageData, result_details: { ...imageData.result_details, ml_model: null } });
      const result = await service.detectImage(image);
      expect(result).not.toHaveProperty('classifier');
      expect(result.aiScore).toBe(97);
    });
  });
});
