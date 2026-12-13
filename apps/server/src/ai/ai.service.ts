import {
  type DetectionResult,
  type DetectionSentence,
  type HumanizeInput,
  type ImageDetectionResult,
  type ParaphraseInput,
  type PlagiarismResult,
  type PlagiarismSource,
  type TextResult,
  verdictFromScore,
} from '@humanizer/contract';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import { ApiError } from '../common/api-error';
import {
  countWords,
  decodeEntities,
  findSentenceRanges,
  isUrlOnDomains,
  readLabelScore,
  readNumber,
  readObject,
  readObjects,
  readString,
  readStrings,
  splitSentences,
  toNumber,
} from '../common/utils';
import type { AppConfig } from '../config/app-config';
import { computeMetrics } from './metrics';
import { ZeroGptClient } from './zerogpt.client';
import {
  PURPOSE_TO_ZEROGPT,
  READABILITY_TO_ZEROGPT,
  STRENGTH_TO_ZEROGPT,
  TONE_TO_ZEROGPT,
  ZEROGPT_PATHS,
  ZEROGPT_TIMEOUTS,
} from './zerogpt.constants';
import type {
  ZeroGptDetectData,
  ZeroGptHumanizeData,
  ZeroGptImageData,
  ZeroGptParaphraseData,
  ZeroGptPlagiarismData,
} from './zerogpt.types';

export type UploadedImage = { data: Buffer; filename: string; mimeType: string };

const NO_CAMERA_METADATA = 'No Information Detected';

/** Calls ZeroGPT and answers in the app's contract (`@humanizer/contract`). */
@Injectable()
export class AiService {
  private readonly spamDomains: string[];

  constructor(
    private readonly zeroGpt: ZeroGptClient,
    config: ConfigService<AppConfig, true>,
  ) {
    this.spamDomains = config.get('spamDomains', { infer: true });
  }

  /**
   * ZeroGPT lists only the AI sentences (`h`). We find them in the text and split
   * everything between them into human sentences, so the AI ones stay whole even
   * when our own splitter would cut them differently. No per-sentence scores exist.
   */
  async detect(text: string): Promise<DetectionResult> {
    const data = await this.zeroGpt.postJson<ZeroGptDetectData>(
      ZEROGPT_PATHS.detect,
      { input_text: text },
      ZEROGPT_TIMEOUTS.default,
    );

    const aiRanges = readStrings(data.h)
      .map((aiSentence) => aiSentence.trim())
      .filter(Boolean)
      .map((aiSentence) => {
        const start = text.indexOf(aiSentence);
        return { start, end: start + aiSentence.length };
      })
      .filter((range) => range.start >= 0)
      .sort((first, second) => first.start - second.start);

    const humanSentences = (part: string): DetectionSentence[] =>
      splitSentences(part).map((sentence) => ({ text: sentence, label: 'human' }));

    // Walk the AI ranges in order; the text between them becomes human sentences.
    const walked = aiRanges.reduce(
      (state, range) =>
        range.start < state.cursor // overlaps the previous match
          ? state
          : {
              sentences: [
                ...state.sentences,
                ...humanSentences(text.slice(state.cursor, range.start)),
                { text: text.slice(range.start, range.end), label: 'ai' as const },
              ],
              cursor: range.end,
            },
      { sentences: [] as DetectionSentence[], cursor: 0 },
    );
    const sentences = [...walked.sentences, ...humanSentences(text.slice(walked.cursor))];

    const aiScore = Math.round(this.requiredScore(data.fakePercentage));
    const aiWords =
      readNumber(data.aiWords) ??
      sentences
        .filter((sentence) => sentence.label === 'ai')
        .reduce((total, sentence) => total + countWords(sentence.text), 0);
    return {
      aiScore,
      verdict: verdictFromScore(aiScore),
      aiWords,
      totalWords: readNumber(data.textWords) ?? countWords(text),
      sentences,
      checkedAt: new Date().toISOString(),
      metrics: computeMetrics(text, aiScore),
    };
  }

  /** v11sr is Undetectable's strongest model for English. */
  async humanize({ text, readability, purpose, strength }: HumanizeInput): Promise<TextResult> {
    const data = await this.zeroGpt.postJson<ZeroGptHumanizeData>(
      ZEROGPT_PATHS.humanize,
      {
        string: text,
        skipRealtime: 1,
        humanizerModel: 'v11sr',
        humanizerReadability: READABILITY_TO_ZEROGPT[readability],
        humanizerPurpose: PURPOSE_TO_ZEROGPT[purpose],
        humanizerStrength: STRENGTH_TO_ZEROGPT[strength],
      },
      ZEROGPT_TIMEOUTS.rewrite,
    );
    return this.nonEmptyText(data.output);
  }

  async paraphrase({ text, tone }: ParaphraseInput): Promise<TextResult> {
    const data = await this.zeroGpt.postJson<ZeroGptParaphraseData>(
      ZEROGPT_PATHS.paraphrase,
      { string: text, skipRealtime: 1, tone: TONE_TO_ZEROGPT[tone] },
      ZEROGPT_TIMEOUTS.rewrite,
    );
    return this.nonEmptyText(data.message);
  }

  async checkPlagiarism(text: string): Promise<PlagiarismResult> {
    const data = await this.zeroGpt.postJson<ZeroGptPlagiarismData>(
      ZEROGPT_PATHS.plagiarism,
      { input_text: text },
      ZEROGPT_TIMEOUTS.plagiarism,
    );

    const sources: PlagiarismSource[] = readObjects(data.result)
      .flatMap((source) => {
        const url = readString(source.url);
        if (!url || isUrlOnDomains(url, this.spamDomains)) return [];
        return [
          {
            title: decodeEntities(readString(source.title)?.trim() || url),
            url,
            matchedWords: toNumber(source.wordsmatched),
            percent: toNumber(source.percentmatched),
          },
        ];
      })
      .sort((first, second) => second.percent - first.percent);

    return {
      score: this.requiredScore(data.allpercentmatched),
      totalWords: toNumber(data.querywords),
      matchedWords: toNumber(data.allwordsmatched),
      matches: findSentenceRanges(readStrings(data.globalsentences), text),
      sources,
      checkedAt: new Date().toISOString(),
    };
  }

  /**
   * Only facts ZeroGPT returns; the In-Depth Analysis is a separate call. A check whose field is
   * missing, null or of another type is left out: ZeroGPT did not run it (it stops early once a
   * signature or watermark answers) or sent it broken.
   */
  async detectImage(image: UploadedImage): Promise<ImageDetectionResult> {
    const form = new FormData();
    form.append('file', new Blob([new Uint8Array(image.data)], { type: image.mimeType }), image.filename);
    const data = await this.zeroGpt.postForm<ZeroGptImageData>(ZEROGPT_PATHS.image, form, ZEROGPT_TIMEOUTS.image);

    const aiScore = Math.round(this.requiredScore(data.result));
    const details = readObject(data.result_details);
    const synthId = readLabelScore(details.synthid);
    const classifier = readLabelScore(details.ml_model);
    const sourceModel = readObject(details.source_model);
    const sourceLabel = readString(sourceModel.label);
    const sourceConfidence = readNumber(sourceModel.confidence);
    const ocr = readLabelScore(details.ocr);
    const screenWarning = readObjects(details.warnings).find((warning) => warning.type === 'screen_recapture');
    const metadataLabel = readString(Array.isArray(details.metadata) ? details.metadata[0] : details.metadata);
    const c2pa = Array.isArray(details.c2pa) ? undefined : details.c2pa;
    const c2paStatus = readString(readObject(c2pa).status);
    const c2paIssuer = readString(readObject(c2pa).issuer);
    const detectionStep = readNumber(details.detection_step);

    return {
      aiScore,
      verdict: verdictFromScore(aiScore),
      ...(synthId && {
        watermark:
          synthId.confidence > 0 && synthId.label
            ? { found: true, label: synthId.label, confidence: synthId.confidence }
            : { found: false },
      }),
      ...(c2paStatus && {
        c2pa:
          c2paStatus.toLowerCase() === 'absent' ? { found: false } : { found: true, ...(c2paIssuer && { issuer: c2paIssuer }) },
      }),
      ...(classifier && {
        classifier: { aiGenerated: classifier.label === 'AI Generated', confidence: classifier.confidence },
      }),
      ...(sourceLabel && sourceConfidence !== undefined && { sourceModel: { label: sourceLabel, confidence: sourceConfidence } }),
      ...(ocr && { textCheck: { aiDetected: ocr.confidence > 0, confidence: ocr.confidence } }),
      ...(screenWarning && { screenRecapture: { detected: readObject(screenWarning.metrics).is_screen === true } }),
      ...(metadataLabel && {
        metadata: metadataLabel === NO_CAMERA_METADATA ? { found: false } : { found: true, label: metadataLabel },
      }),
      ...(detectionStep !== undefined && { detectionStep }),
      checkedAt: new Date().toISOString(),
    };
  }

  /** The main number of an answer: without it there is nothing to show, so it is a provider error. */
  private requiredScore(value: unknown): number {
    const score = readNumber(value);
    if (score === undefined) {
      throw new ApiError(502, 'provider_error', 'The checking service returned no result. Try again.');
    }
    return score;
  }

  private nonEmptyText(value: unknown): TextResult {
    if (typeof value !== 'string' || !value.trim()) {
      throw new ApiError(502, 'provider_error', 'The checking service returned no text. Try again.');
    }
    return { text: value };
  }
}
