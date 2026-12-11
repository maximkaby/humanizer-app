import {
  type DetectionResult,
  type DetectionSentence,
  type ImageDetectionResult,
  type PlagiarismResult,
  type PlagiarismSource,
  type RewriteInput,
  type TextRange,
  type TextResult,
  verdictFromScore,
} from '@humanizer/contract';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import { ApiError } from '../common/api-error';
import { decodeEntities } from '../common/html';
import { countWords, splitSentences } from '../common/text';
import type { AppConfig } from '../config/app-config';
import { ZeroGptClient } from './zerogpt.client';
import { READABILITY_TO_ZEROGPT, TONE_FOR_READABILITY, ZEROGPT_PATHS, ZEROGPT_TIMEOUTS } from './zerogpt.constants';
import type {
  ZeroGptDetectData,
  ZeroGptHumanizeData,
  ZeroGptImageData,
  ZeroGptParaphraseData,
  ZeroGptPlagiarismData,
} from './zerogpt.types';

export type UploadedImage = { data: Buffer; filename: string; mimeType: string };

const NO_CAMERA_METADATA = 'No Information Detected';

const toNumber = (value: number | string | undefined) => (Number.isFinite(Number(value)) ? Number(value) : 0);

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

    const aiRanges = data.h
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

    const aiScore = Math.round(data.fakePercentage);
    const aiWords =
      data.aiWords ??
      sentences
        .filter((sentence) => sentence.label === 'ai')
        .reduce((total, sentence) => total + countWords(sentence.text), 0);
    return {
      aiScore,
      verdict: verdictFromScore(aiScore),
      aiWords,
      totalWords: data.textWords ?? countWords(text),
      sentences,
      checkedAt: new Date().toISOString(),
    };
  }

  /** v11sr is Undetectable's strongest model for English. */
  async humanize({ text, readability }: RewriteInput): Promise<TextResult> {
    const data = await this.zeroGpt.postJson<ZeroGptHumanizeData>(
      ZEROGPT_PATHS.humanize,
      {
        string: text,
        skipRealtime: 1,
        humanizerModel: 'v11sr',
        humanizerReadability: READABILITY_TO_ZEROGPT[readability],
        humanizerPurpose: 'General Writing',
        humanizerStrength: 'Balanced',
      },
      ZEROGPT_TIMEOUTS.rewrite,
    );
    return this.nonEmptyText(data.output);
  }

  async paraphrase({ text, readability }: RewriteInput): Promise<TextResult> {
    const data = await this.zeroGpt.postJson<ZeroGptParaphraseData>(
      ZEROGPT_PATHS.paraphrase,
      { string: text, skipRealtime: 1, tone: TONE_FOR_READABILITY[readability] },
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

    const sources: PlagiarismSource[] = (data.result ?? [])
      .filter((source) => !this.isSpam(source.url))
      .map((source) => ({
        title: decodeEntities(source.title?.trim() || source.url),
        url: source.url,
        matchedWords: toNumber(source.wordsmatched),
        percent: toNumber(source.percentmatched),
      }))
      .sort((first, second) => second.percent - first.percent);

    return {
      score: toNumber(data.allpercentmatched),
      totalWords: toNumber(data.querywords),
      matchedWords: toNumber(data.allwordsmatched),
      matches: this.findSentences(data.globalsentences ?? [], text),
      sources,
      checkedAt: new Date().toISOString(),
    };
  }

  /** Only facts ZeroGPT returns; the In-Depth Analysis is a separate call. */
  async detectImage(image: UploadedImage): Promise<ImageDetectionResult> {
    const form = new FormData();
    form.append('file', new Blob([new Uint8Array(image.data)], { type: image.mimeType }), image.filename);
    const data = await this.zeroGpt.postForm<ZeroGptImageData>(ZEROGPT_PATHS.image, form, ZEROGPT_TIMEOUTS.image);

    const details = data.result_details;
    const aiScore = Math.round(data.result);
    const metadataLabel = Array.isArray(details.metadata) ? details.metadata[0] : details.metadata;
    const [synthIdLabel, synthIdConfidence] = details.synthid ?? ['', 0];

    return {
      aiScore,
      verdict: verdictFromScore(aiScore),
      ...(synthIdConfidence > 0 && synthIdLabel
        ? { watermark: { label: synthIdLabel, confidence: synthIdConfidence } }
        : {}),
      classifier: { aiGenerated: details.ml_model[0] === 'AI Generated', confidence: details.ml_model[1] },
      ...(details.source_model?.label
        ? { sourceModel: { label: details.source_model.label, confidence: details.source_model.confidence } }
        : {}),
      hasCameraMetadata: !!metadataLabel && metadataLabel !== NO_CAMERA_METADATA,
      c2pa: !details.c2pa?.status || details.c2pa.status.toLowerCase() === 'absent' ? 'absent' : 'present',
      checkedAt: new Date().toISOString(),
    };
  }

  private nonEmptyText(value: unknown): TextResult {
    if (typeof value !== 'string' || !value.trim()) {
      throw new ApiError(502, 'provider_error', 'The checking service returned no text. Try again.');
    }
    return { text: value };
  }

  /** Subdomains of a spam domain count as spam; an unparsable URL is dropped too. */
  private isSpam(url: string): boolean {
    let host: string;
    try {
      host = new URL(url).hostname.toLowerCase();
    } catch {
      return true;
    }
    return this.spamDomains.some((domain) => host === domain || host.endsWith(`.${domain}`));
  }

  /**
   * Finds each sentence in the text, ignoring whitespace differences and HTML entities.
   * Returns sorted ranges with overlapping ones merged; sentences not found are skipped.
   */
  private findSentences(sentences: string[], text: string): TextRange[] {
    return sentences
      .map((sentence) => decodeEntities(sentence).trim().split(/\s+/).filter(Boolean))
      .filter((words) => words.length > 0)
      .map((words) => new RegExp(words.map((word) => word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('\\s+')).exec(text))
      .filter((match): match is RegExpExecArray => match !== null)
      .map((match): TextRange => ({ start: match.index, end: match.index + match[0].length }))
      .sort((first, second) => first.start - second.start)
      .reduce<TextRange[]>((merged, range) => {
        const last = merged.at(-1);
        return last && range.start <= last.end
          ? [...merged.slice(0, -1), { start: last.start, end: Math.max(last.end, range.end) }]
          : [...merged, range];
      }, []);
  }
}
