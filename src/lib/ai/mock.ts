import type { AiClient, DetectionSentence } from './types';

// Заглушка: отвечает фейковыми данными с задержкой, как настоящий сервер.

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

  async fixGrammar({ text }) {
    await delay(900);
    const fixed = splitSentences(text)
      .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
      .map((s) => (/[.!?…]$/.test(s) ? s : `${s}.`))
      .join(' ')
      .replace(/\s{2,}/g, ' ');
    return { text: fixed };
  },

  async paraphrase({ text, tone }) {
    await delay(1100);
    return { text: `[${tone}] ${splitSentences(text).reverse().join(' ')}` };
  },

  async writeEmail({ points, type, tone }) {
    await delay(1300);
    return {
      text: `Subject: ${type}\n\nHello,\n\n${points.trim()}\n\nBest regards,\n— (${tone})`,
    };
  },
};
