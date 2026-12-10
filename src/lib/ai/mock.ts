import type { AiClient, DetectionSentence } from './types';

// Stub: answers with fake data after a delay, like a real server.

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function splitSentences(text: string): string[] {
  return text
    .split(/(?<=[.!?…])\s+|\n+/)
    .map((s) => s.trim())
    .filter(Boolean);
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
    const labels: DetectionSentence['label'][] = ['ai', 'ai', 'mixed', 'ai', 'human'];
    const sentences = splitSentences(text).map((s, i) => ({
      text: s,
      label: labels[i % labels.length],
    }));
    const aiCount = sentences.filter((s) => s.label === 'ai').length;
    const aiScore = sentences.length ? Math.round((aiCount / sentences.length) * 100) : 0;
    return { aiScore, sentences };
  },

  async paraphrase({ text, tone }) {
    await delay(1100);
    return { text: `[${tone}] ${splitSentences(text).reverse().join(' ')}` };
  },
};
