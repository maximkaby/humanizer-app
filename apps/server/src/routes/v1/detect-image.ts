import multipart from '@fastify/multipart';
import type { FastifyInstance } from 'fastify';

import { ApiError } from '../../errors';

export const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/heic']);

export async function detectImageRoutes(app: FastifyInstance) {
  await app.register(multipart, { limits: { fileSize: MAX_IMAGE_BYTES, files: 1 } });

  app.post('/v1/detect-image', async (request) => {
    if (!request.isMultipart()) throw new ApiError(400, 'bad_request', 'Send the image as multipart/form-data.');
    const file = await request.file();
    if (!file || file.fieldname !== 'file') throw new ApiError(400, 'bad_request', 'The "file" field is missing.');
    if (!IMAGE_TYPES.has(file.mimetype)) throw new ApiError(400, 'bad_request', 'Only JPEG, PNG, WebP and HEIC images are supported.');

    const data = await file.toBuffer(); // throws a 413 past the size limit
    request.log.info({ bytes: data.length, type: file.mimetype }, 'detect-image');
    return app.deps.provider.detectImage({ data, filename: file.filename, mimeType: file.mimetype });
  });
}
