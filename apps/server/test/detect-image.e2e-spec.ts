import { describe, expect, it, vi } from 'vitest';

import type { AiProvider } from '../src/ai/ai-provider';
import { createApp } from '../src/app';
import { loadConfig } from '../src/config/app-config';
import { mapImage, type ZeroGptImageData } from '../src/zerogpt/mappers/image.mapper';
import fixture from './fixtures/zerogpt/image.json';

const data = fixture.body.data as unknown as ZeroGptImageData;
const now = new Date('2026-12-11T10:00:00Z');

async function multipart(file?: { bytes: Uint8Array<ArrayBuffer>; type: string; name: string }) {
  const form = new FormData();
  if (file) form.append('file', new Blob([file.bytes], { type: file.type }), file.name);
  else form.append('note', 'no file');
  const request = new Request('http://local/', { method: 'POST', body: form });
  return { payload: Buffer.from(await request.arrayBuffer()), headers: { 'content-type': request.headers.get('content-type')! } };
}

describe('POST /v1/detect-image', () => {
  const setup = async () => {
    const detectImage = vi.fn(async () => mapImage(data, now));
    const app = await createApp({ config: loadConfig({ ZEROGPT_API_KEY: 'k' }), provider: { detectImage } as unknown as AiProvider });
    return { app, detectImage };
  };

  it('passes the uploaded image to the provider', async () => {
    const { app, detectImage } = await setup();
    const response = await app.inject({ method: 'POST', url: '/v1/detect-image', ...(await multipart({ bytes: new Uint8Array([1, 2, 3]), type: 'image/png', name: 'a.png' })) });
    expect(response.statusCode).toBe(200);
    expect(detectImage).toHaveBeenCalledWith({ data: Buffer.from([1, 2, 3]), filename: 'a.png', mimeType: 'image/png' });
  });

  it('rejects a form without a file', async () => {
    const { app, detectImage } = await setup();
    const response = await app.inject({ method: 'POST', url: '/v1/detect-image', ...(await multipart()) });
    expect(response.statusCode).toBe(400);
    expect(detectImage).not.toHaveBeenCalled();
  });

  it('rejects a file that is not an image', async () => {
    const { app } = await setup();
    const response = await app.inject({ method: 'POST', url: '/v1/detect-image', ...(await multipart({ bytes: new Uint8Array([1]), type: 'text/plain', name: 'a.txt' })) });
    expect(response.statusCode).toBe(400);
  });

  it('rejects a file over 10 MB with 413', async () => {
    const { app, detectImage } = await setup();
    const oversizedImage = new Uint8Array(10 * 1024 * 1024 + 1);
    const response = await app.inject({ method: 'POST', url: '/v1/detect-image', ...(await multipart({ bytes: oversizedImage, type: 'image/jpeg', name: 'big.jpg' })) });
    expect(response.statusCode).toBe(413);
    expect(response.json().error.code).toBe('too_large');
    expect(detectImage).not.toHaveBeenCalled();
  });

  it('rejects a JSON body', async () => {
    const { app } = await setup();
    const response = await app.inject({ method: 'POST', url: '/v1/detect-image', payload: { file: 'x' } });
    expect(response.statusCode).toBe(400);
  });
});
