import { describe, expect, it, vi } from 'vitest';

import { createApp } from '../src/app';
import { loadConfig } from '../src/config';
import { mapImage, type ZeroGptImageData } from '../src/providers/zerogpt/image';
import type { Provider } from '../src/providers/types';
import fixture from './fixtures/zerogpt/image.json';

const data = fixture.body.data as unknown as ZeroGptImageData;
const details = data.result_details;
const now = new Date('2026-12-11T10:00:00Z');

describe('mapImage', () => {
  it('maps a recorded answer with no watermark', () => {
    expect(mapImage(data, now)).toEqual({
      aiScore: 97,
      verdict: 'ai',
      classifier: { aiGenerated: true, confidence: 97.119140625 },
      sourceModel: { label: 'Seedream', confidence: 75.0552773475647 },
      hasCameraMetadata: false,
      c2pa: 'absent',
      checkedAt: '2026-12-11T10:00:00.000Z',
    });
  });

  it('reads a SynthID watermark, camera metadata and a C2PA signature', () => {
    const r = mapImage(
      {
        ...data,
        result: 12,
        result_details: {
          ...details,
          synthid: ['OpenAI GPT-Image-2 SynthID', 99.99],
          ml_model: ['Real', 88],
          metadata: ['Camera: Apple iPhone 15', 'Make, Model'],
          c2pa: { issuer: 'OpenAI', status: 'Present' },
          source_model: null,
        },
      },
      now,
    );
    expect(r.watermark).toEqual({ label: 'OpenAI GPT-Image-2 SynthID', confidence: 99.99 });
    expect(r.classifier).toEqual({ aiGenerated: false, confidence: 88 });
    expect(r.hasCameraMetadata).toBe(true);
    expect(r.c2pa).toBe('present');
    expect(r.verdict).toBe('human');
    expect(r).not.toHaveProperty('sourceModel');
  });
});

async function multipart(file?: { bytes: Uint8Array<ArrayBuffer>; type: string; name: string }) {
  const form = new FormData();
  if (file) form.append('file', new Blob([file.bytes], { type: file.type }), file.name);
  else form.append('note', 'no file');
  const req = new Request('http://local/', { method: 'POST', body: form });
  return { payload: Buffer.from(await req.arrayBuffer()), headers: { 'content-type': req.headers.get('content-type')! } };
}

describe('POST /v1/detect-image', () => {
  const setup = async () => {
    const detectImage = vi.fn(async () => mapImage(data, now));
    const app = await createApp({ config: loadConfig({ ZEROGPT_API_KEY: 'k' }), provider: { detectImage } as unknown as Provider });
    return { app, detectImage };
  };

  it('passes the uploaded image to the provider', async () => {
    const { app, detectImage } = await setup();
    const res = await app.inject({ method: 'POST', url: '/v1/detect-image', ...(await multipart({ bytes: new Uint8Array([1, 2, 3]), type: 'image/png', name: 'a.png' })) });
    expect(res.statusCode).toBe(200);
    expect(detectImage).toHaveBeenCalledWith({ data: Buffer.from([1, 2, 3]), filename: 'a.png', mimeType: 'image/png' });
  });

  it('rejects a form without a file', async () => {
    const { app, detectImage } = await setup();
    const res = await app.inject({ method: 'POST', url: '/v1/detect-image', ...(await multipart()) });
    expect(res.statusCode).toBe(400);
    expect(detectImage).not.toHaveBeenCalled();
  });

  it('rejects a file that is not an image', async () => {
    const { app } = await setup();
    const res = await app.inject({ method: 'POST', url: '/v1/detect-image', ...(await multipart({ bytes: new Uint8Array([1]), type: 'text/plain', name: 'a.txt' })) });
    expect(res.statusCode).toBe(400);
  });

  it('rejects a file over 10 MB with 413', async () => {
    const { app, detectImage } = await setup();
    const big = new Uint8Array(10 * 1024 * 1024 + 1);
    const res = await app.inject({ method: 'POST', url: '/v1/detect-image', ...(await multipart({ bytes: big, type: 'image/jpeg', name: 'big.jpg' })) });
    expect(res.statusCode).toBe(413);
    expect(res.json().error.code).toBe('too_large');
    expect(detectImage).not.toHaveBeenCalled();
  });

  it('rejects a JSON body', async () => {
    const { app } = await setup();
    const res = await app.inject({ method: 'POST', url: '/v1/detect-image', payload: { file: 'x' } });
    expect(res.statusCode).toBe(400);
  });
});
