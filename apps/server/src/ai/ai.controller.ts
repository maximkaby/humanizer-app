import {
  type HumanizeInput,
  type ParaphraseInput,
  PLAGIARISM_MIN_WORDS,
  PURPOSES,
  READABILITY_LEVELS,
  STRENGTHS,
  TONES,
} from '@humanizer/contract';
import { Body, Controller, HttpCode, Post, Req } from '@nestjs/common';
import type { FastifyRequest } from 'fastify';
import { z } from 'zod';

import { ApiError } from '../common/api-error';
import { bodyPipe } from '../common/body.pipe';
import { textSchema } from '../common/schemas';
import { countWords } from '../common/utils';
import { AiService } from './ai.service';

export const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/heic']);

const TextBody = bodyPipe((config) => z.object({ text: textSchema(config.get('maxTextCharacters', { infer: true })) }));
const HumanizeBody = bodyPipe((config) =>
  z.object({
    text: textSchema(config.get('maxTextCharacters', { infer: true })),
    readability: z.enum(READABILITY_LEVELS),
    purpose: z.enum(PURPOSES),
    strength: z.enum(STRENGTHS),
  }),
);
const ParaphraseBody = bodyPipe((config) =>
  z.object({ text: textSchema(config.get('maxTextCharacters', { infer: true })), tone: z.enum(TONES) }),
);

/** The `/v1/*` routes the app calls (the prefix is set in createApp). */
@Controller()
export class AiController {
  constructor(private readonly ai: AiService) {}

  @Post('detect')
  @HttpCode(200)
  detect(@Body(TextBody) { text }: { text: string }, @Req() request: FastifyRequest) {
    request.log.info({ characters: text.length }, 'detect');
    return this.ai.detect(text);
  }

  @Post('humanize')
  @HttpCode(200)
  humanize(@Body(HumanizeBody) input: HumanizeInput, @Req() request: FastifyRequest) {
    const { text, ...options } = input;
    request.log.info({ characters: text.length, ...options }, 'humanize');
    return this.ai.humanize(input);
  }

  @Post('paraphrase')
  @HttpCode(200)
  paraphrase(@Body(ParaphraseBody) input: ParaphraseInput, @Req() request: FastifyRequest) {
    request.log.info({ characters: input.text.length, tone: input.tone }, 'paraphrase');
    return this.ai.paraphrase(input);
  }

  @Post('plagiarism')
  @HttpCode(200)
  checkPlagiarism(@Body(TextBody) { text }: { text: string }, @Req() request: FastifyRequest) {
    // ZeroGPT rejects short texts but still bills the call, so check first.
    if (countWords(text) < PLAGIARISM_MIN_WORDS) {
      throw new ApiError(400, 'bad_request', `The text needs at least ${PLAGIARISM_MIN_WORDS} words.`);
    }
    request.log.info({ characters: text.length }, 'plagiarism');
    return this.ai.checkPlagiarism(text);
  }

  /** Multipart is parsed by @fastify/multipart, registered in createApp. */
  @Post('detect-image')
  @HttpCode(200)
  async detectImage(@Req() request: FastifyRequest) {
    if (!request.isMultipart()) throw new ApiError(400, 'bad_request', 'Send the image as multipart/form-data.');
    const file = await request.file();
    if (!file || file.fieldname !== 'file') throw new ApiError(400, 'bad_request', 'The "file" field is missing.');
    if (!IMAGE_TYPES.has(file.mimetype)) {
      throw new ApiError(400, 'bad_request', 'Only JPEG, PNG, WebP and HEIC images are supported.');
    }
    const data = await file.toBuffer(); // throws a 413 past the size limit
    request.log.info({ bytes: data.length, type: file.mimetype }, 'detect-image');
    return this.ai.detectImage({ data, filename: file.filename, mimeType: file.mimetype });
  }

  /** In-Depth Analysis needs an LLM that is not chosen yet; the app keeps its mock until then. */
  @Post(['analysis', 'analysis-image'])
  analysis() {
    throw new ApiError(501, 'not_implemented', 'Analysis is not available yet.');
  }
}
