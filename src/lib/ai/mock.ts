import type { AiClient, DetectionSentence } from './types';
import { verdictFromScore } from './verdict';

// Stub: answers with fake data after a delay, like a real server.

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function splitSentences(text: string): string[] {
  return text
    .split(/(?<=[.!?…])\s+|\n+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

const countWords = (text: string) => text.split(/\s+/).filter(Boolean).length;

/** Stable pseudo-random 0–100 from a string, so the same text gives the same report. */
function hashScore(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  // Skew towards high values: most texts people check are AI-written.
  const r = (h >>> 0) / 0xffffffff;
  return Math.round(100 * Math.sqrt(r));
}

export const mockAiClient: AiClient = {
  async humanize({ text }) {
    await delay(1200);
    return {
      text: splitSentences(text)
        .map((s) => s.replace(/\bhowever\b/gi, 'but').replace(/\butilize\b/gi, 'use'))
        .join(' '),
    };
  },

  async detect({ text }) {
    await delay(1000);
    const sentences: DetectionSentence[] = splitSentences(text).map((s) => {
      const score = hashScore(s);
      return { text: s, label: verdictFromScore(score), score };
    });

    let totalWords = 0;
    let aiWords = 0;
    let weighted = 0;
    for (const s of sentences) {
      const words = countWords(s.text);
      totalWords += words;
      weighted += words * (s.score ?? 0);
      if (s.label === 'ai') aiWords += words;
    }
    const aiScore = totalWords ? Math.round(weighted / totalWords) : 0;

    return {
      aiScore,
      verdict: verdictFromScore(aiScore),
      aiWords,
      totalWords,
      sentences,
      checkedAt: new Date().toISOString(),
    };
  },

  async analyze({ aiScore, sentences }) {
    await delay(1500);
    const ai = sentences.filter((s) => s.label === 'ai').length;
    const verdict = verdictFromScore(aiScore);
    const lead =
      verdict === 'ai'
        ? 'The text shows strong signs of AI generation.'
        : verdict === 'mixed'
          ? 'The text shows some signs of AI generation, but the model is not confident.'
          : 'The text reads as human-written.';
    return {
      summary:
        `${lead} ${ai} of ${sentences.length} sentences follow predictable patterns: ` +
        'even sentence length, uniform rhythm and common transitional phrases. ' +
        'Human writing usually varies more in structure and word choice.',
    };
  },

  async paraphrase({ text, tone }) {
    await delay(1100);
    return { text: `[${tone}] ${splitSentences(text).reverse().join(' ')}` };
  },

  // Shaped like the real ZeroGPT answer for a GPT Image photo (2026-12-10):
  // result 99, SynthID 99.99, ml_model AI 97.46, source GPT Image 96.59, no EXIF, no C2PA.
  // The same file always gets the same score.
  async detectImage({ name, size }) {
    await delay(1600);
    const aiScore = hashScore(`${name}:${size ?? 0}`);
    const verdict = verdictFromScore(aiScore);
    const ai = verdict === 'ai';
    return {
      aiScore,
      verdict,
      watermark: ai && aiScore >= 90 ? { label: 'OpenAI GPT-Image-2 SynthID', confidence: 99.99 } : undefined,
      classifier: { aiGenerated: verdict !== 'human', confidence: verdict === 'human' ? 100 - aiScore : aiScore },
      sourceModel: ai ? { label: 'GPT Image', confidence: 96.59 } : undefined,
      hasCameraMetadata: verdict === 'human',
      c2pa: 'absent',
      checkedAt: new Date().toISOString(),
    };
  },

  async analyzeImage({ result }) {
    await delay(1800);
    if (result.verdict === 'human') {
      return {
        summary:
          'The image looks like an ordinary camera photo. Lighting, noise and lens blur are uneven in a natural way, ' +
          'small details such as hands and text hold together, and the file keeps its camera data.',
      };
    }
    const watermark = result.watermark ? ` An invisible ${result.watermark.label} watermark confirms the result.` : '';
    return {
      summary:
        'The image looks like a generated stock photo. Text in the scene is unusually crisp and evenly set, ' +
        'which is typical of recent image models. The skin is too smooth, logos are slightly deformed and ' +
        `the anatomy of the fingers is irregular.${watermark}`,
    };
  },
};
