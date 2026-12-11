import { Controller, HttpCode, Post, Req } from '@nestjs/common';
import type { FastifyRequest } from 'fastify';

import { ApiError } from '../common/api-error';
import { AiProvider } from '../ai/ai-provider';

export const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/heic']);

@Controller('v1')
export class DetectImageController {
  constructor(private readonly ai: AiProvider) {}

  /** Multipart is parsed by @fastify/multipart, registered in createApp. */
  @Post('detect-image')
  @HttpCode(200)
  async detectImage(@Req() request: FastifyRequest) {
    if (!request.isMultipart()) throw new ApiError(400, 'bad_request', 'Send the image as multipart/form-data.');
    const file = await request.file();
    if (!file || file.fieldname !== 'file') throw new ApiError(400, 'bad_request', 'The "file" field is missing.');
    if (!IMAGE_TYPES.has(file.mimetype)) throw new ApiError(400, 'bad_request', 'Only JPEG, PNG, WebP and HEIC images are supported.');

    const data = await file.toBuffer(); // throws a 413 past the size limit
    request.log.info({ bytes: data.length, type: file.mimetype }, 'detect-image');
    return this.ai.detectImage({ data, filename: file.filename, mimeType: file.mimetype });
  }
}
