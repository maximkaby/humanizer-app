import { describe, expect, it } from 'vitest';

import fixture from '../../../test/fixtures/zerogpt/image.json';
import { mapImage, type ZeroGptImageData } from './image.mapper';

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
