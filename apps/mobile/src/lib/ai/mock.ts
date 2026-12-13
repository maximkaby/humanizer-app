import type { AiClient, DetectionMetrics, DetectionSentence, PlagiarismSource, Readability, TextRange, Tone } from './types';
import { verdictFromScore } from '@humanizer/contract';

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

/**
 * Made-up Detailed Scores near the overall score (±8, stable per seed), so the report's
 * bars differ without the server. The real ones come from /v1/detect.
 */
export function mockMetrics(aiScore: number, seed: string): DetectionMetrics {
  const near = (key: keyof DetectionMetrics) =>
    Math.max(0, Math.min(100, aiScore + (hashScore(`${key}:${seed}`) % 17) - 8));
  return {
    writingStyle: near('writingStyle'),
    vocabulary: near('vocabulary'),
    sentenceStructure: near('sentenceStructure'),
    perplexity: near('perplexity'),
    burstiness: near('burstiness'),
  };
}

type Swap = [RegExp, string];

const PLAIN: Swap[] = [
  [/\butiliz(e|es|ed|ing)\b/gi, 'us$1'],
  [/\bfurthermore,?\s*/gi, 'also '],
  [/\bhowever,?\s*/gi, 'but '],
  [/\bsignificant\b/gi, 'big'],
  [/\bfundamentally\s+/gi, ''],
  [/\bit is important to note that\s*/gi, ''],
];
const FORMAL: Swap[] = [
  [/\bfundamentally\b/gi, 'profoundly'],
  [/\bwide range\b/gi, 'broad spectrum'],
  [/\bnow\b/gi, 'currently'],
  [/\bbig\b/gi, 'substantial'],
];
const SCHOLARLY: Swap[] = [
  [/\bway\b/gi, 'manner'],
  [/\bshift\b/gi, 'transition'],
  [/\bpresents\b/gi, 'poses'],
  [/\buse\b/gi, 'employ'],
  [/\bshows?\b/gi, 'demonstrates'],
];
const PUNCHY: Swap[] = [
  [/\b(important|good|useful)\b/gi, 'powerful'],
  [/\b(easy|simple)\b/gi, 'effortless'],
];

const applySwaps = (text: string, swaps: Swap[]) => swaps.reduce((t, [re, to]) => t.replace(re, to), text);

/** Fake rewrite whose output visibly depends on the level, so the UI can be checked. */
function rewriteForLevel(sentences: string[], readability: Readability): string {
  const plain = sentences.map((s) => applySwaps(s, PLAIN));
  let out: string[];
  switch (readability) {
    case 'highSchool':
      // Shorter sentences: split at ", and" and "; "
      out = plain.flatMap((s) => s.split(/,\s+and\s+|;\s+/)).map(endWithPeriod);
      break;
    case 'journalist':
      out = plain.map(endWithPeriod);
      break;
    case 'university':
      out = sentences.map((s) => applySwaps(s, FORMAL));
      break;
    case 'doctorate':
      out = sentences.map((s) => applySwaps(applySwaps(s, FORMAL), SCHOLARLY));
      break;
    case 'marketing':
      out = plain.map((s) => applySwaps(s, PUNCHY));
      if (out.length) out[out.length - 1] = out[out.length - 1].replace(/[.!?…]*$/, '!');
      break;
  }
  return out.map(capitalize).join(' ');
}

// Made-up pages for the plagiarism stub.
const MOCK_SOURCES = [
  { title: 'Remote work - Wikipedia', url: 'https://en.wikipedia.org/wiki/Remote_work' },
  { title: 'The Future of Work After the Pandemic', url: 'https://www.researchgate.net/publication/future-of-work' },
  { title: 'How Asynchronous Teams Communicate', url: 'https://medium.com/@teamwork/async-communication' },
  { title: 'Productivity and Distributed Teams', url: 'https://www.britannica.com/topic/productivity' },
];

// The fake rewrite only knows levels; the closest one for each tone.
const LEVEL_FOR_TONE: Record<Tone, Readability> = {
  standard: 'university',
  academic: 'doctorate',
  fluent: 'journalist',
  formal: 'university',
  simple: 'highSchool',
  creative: 'marketing',
  engineer: 'doctorate',
  doctor: 'doctorate',
  lawyer: 'doctorate',
  teenager: 'highSchool',
};

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const endWithPeriod = (s: string) => (/[.!?…]$/.test(s) ? s : `${s}.`);

export const mockAiClient: AiClient = {
  async humanize({ text, readability }) {
    await delay(1200);
    return { text: rewriteForLevel(splitSentences(text), readability) };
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
      metrics: mockMetrics(aiScore, text),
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
    // Paraphrase also reorders sentences, so it differs from Humanize
    return { text: rewriteForLevel(splitSentences(text).reverse(), LEVEL_FOR_TONE[tone]) };
  },

  // Shaped like the real ZeroGPT answer for a GPT Image photo (2026-12-12, image-synthid.json):
  // result 99, SynthID 99.99, ml_model AI 97.46, source GPT Image 97.77, no EXIF, no C2PA.
  // The same file always gets the same score.
  async detectImage({ name, size }) {
    await delay(1600);
    const aiScore = hashScore(`${name}:${size ?? 0}`);
    const verdict = verdictFromScore(aiScore);
    const ai = verdict === 'ai';
    return {
      aiScore,
      verdict,
      watermark: ai && aiScore >= 90 ? { found: true, label: 'OpenAI GPT-Image-2 SynthID', confidence: 99.99 } : { found: false },
      c2pa: { found: false },
      classifier: { aiGenerated: verdict !== 'human', confidence: verdict === 'human' ? 100 - aiScore : aiScore },
      sourceModel: ai ? { label: 'GPT Image', confidence: 97.77 } : undefined,
      textCheck: { aiDetected: false, confidence: 0 },
      screenRecapture: { detected: false },
      metadata: verdict === 'human' ? { found: true, label: 'Apple iPhone 15 Pro' } : { found: false },
      detectionStep: 3,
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

  // Some sentences are "found" online, the same way every time. Like ZeroGPT, a sentence
  // shows up on several sources, so the total counts each matched word once.
  async checkPlagiarism({ text }) {
    await delay(2500);
    const totalWords = countWords(text);
    const matched = splitSentences(text).filter((s) => hashScore(`plagiarism:${s}`) >= 75);
    const matches: TextRange[] = [];
    let from = 0;
    for (const sentence of matched) {
      const start = text.indexOf(sentence, from);
      if (start < 0) continue;
      matches.push({ start, end: start + sentence.length });
      from = start + sentence.length;
    }
    const matchedWords = matched.reduce((n, s) => n + countWords(s), 0);

    const sources: PlagiarismSource[] = matched.length
      ? MOCK_SOURCES.slice(0, 1 + (hashScore(text) % MOCK_SOURCES.length)).map((source, i) => {
          // Each next source covers a bit less of the matched text
          const covered = matched.slice(0, Math.max(1, matched.length - i));
          const words = covered.reduce((n, s) => n + countWords(s), 0);
          return {
            ...source,
            matchedWords: words,
            percent: Math.round((100 * words) / totalWords),
          };
        })
      : [];

    return {
      score: totalWords ? Math.round((100 * matchedWords) / totalWords) : 0,
      totalWords,
      matchedWords,
      matches,
      sources,
      checkedAt: new Date().toISOString(),
    };
  },
};
