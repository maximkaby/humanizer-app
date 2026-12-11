import { Controller, HttpCode, Inject, Post, Req } from '@nestjs/common';
import type { FastifyRequest } from 'fastify';

import { ApiError } from '../errors';
import type { Provider } from '../providers/types';
import { AI_PROVIDER } from '../tokens';

export const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/heic']);

@Controller('v1')
export class DetectImageController {
  constructor(@Inject(AI_PROVIDER) private readonly provider: Provider) {}

  /** Multipart is parsed by @fastify/multipart, registered in createApp. */
  @Post('detect-image')
  @HttpCode(200)
  async detectImage(@Req() req: FastifyRequest) {
    if (!req.isMultipart()) throw new ApiError(400, 'bad_request', 'Send the image as multipart/form-data.');
    const file = await req.file();
    if (!file || file.fieldname !== 'file') throw new ApiError(400, 'bad_request', 'The "file" field is missing.');
    if (!IMAGE_TYPES.has(file.mimetype)) throw new ApiError(400, 'bad_request', 'Only JPEG, PNG, WebP and HEIC images are supported.');

    const data = await file.toBuffer(); // throws a 413 past the size limit
    req.log.info({ bytes: data.length, type: file.mimetype }, 'detect-image');
    return this.provider.detectImage({ data, filename: file.filename, mimeType: file.mimetype });
  }
}
