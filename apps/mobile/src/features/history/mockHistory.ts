import { Image } from 'react-native';

import {
  verdictFromScore,
  type DetectionMetrics,
  type DetectionResult,
  type ImageDetectionResult,
  type ImageInput,
  type PlagiarismSource,
} from '@/lib/ai';
import { mockMetrics } from '@/lib/ai/mock';

import type { HistoryItem } from './historySlice';

// Sample scans for development, so the report can be opened without running a check.
// Used only when __DEV__ is true (see historySlice).

const HOUR = 3_600_000;
const countWords = (t: string) => t.split(/\s+/).filter(Boolean).length;

type MockScan = {
  id: string;
  createdAt: number;
  /** [sentence, AI %] in text order */
  sentences: [string, number][];
  /** Overall score as the server returns it. Omit to use the word-weighted average. */
  aiScore?: number;
  /** Detailed Scores; omit to make them up near the overall score. */
  metrics?: DetectionMetrics;
  /** Omit to see the loading state: the report requests it on open. */
  analysis?: string;
};

function scan({ id, createdAt, sentences, aiScore, metrics, analysis }: MockScan): HistoryItem {
  const items = sentences.map(([text, score]) => ({ text, score, label: verdictFromScore(score) }));
  const totalWords = items.reduce((n, s) => n + countWords(s.text), 0);
  const score =
    aiScore ?? Math.round(items.reduce((n, s) => n + countWords(s.text) * s.score, 0) / totalWords);

  const detection: DetectionResult = {
    aiScore: score,
    verdict: verdictFromScore(score),
    aiWords: items.filter((s) => s.label === 'ai').reduce((n, s) => n + countWords(s.text), 0),
    totalWords,
    sentences: items,
    checkedAt: new Date(createdAt).toISOString(),
    metrics: metrics ?? mockMetrics(score, id),
    analysis,
  };

  return {
    id,
    tool: 'detector',
    input: items.map((s) => s.text).join('\n'),
    output: `${score}% AI`,
    aiScore: score,
    detection,
    createdAt,
  };
}

type MockImageScan = {
  id: string;
  createdAt: number;
  image: ImageInput;
  result: Omit<ImageDetectionResult, 'verdict' | 'checkedAt'>;
};

function imageScan({ id, createdAt, image, result }: MockImageScan): HistoryItem {
  return {
    id,
    tool: 'image',
    input: image.name,
    output: `${result.aiScore}% AI`,
    aiScore: result.aiScore,
    image,
    imageDetection: { ...result, verdict: verdictFromScore(result.aiScore), checkedAt: new Date(createdAt).toISOString() },
    createdAt,
  };
}

type MockPlagiarism = {
  id: string;
  createdAt: number;
  text: string;
  /** Overall numbers as ZeroGPT returns them: sources overlap, so they don't add up */
  matchedWords: number;
  score: number;
  /** Matched passages, in text order; turned into character ranges */
  matched: string[];
  sources: PlagiarismSource[];
};

function plagiarismCheck({ id, createdAt, text, matchedWords, score, matched, sources }: MockPlagiarism): HistoryItem {
  const matches = matched.map((part) => {
    const start = text.indexOf(part);
    return { start, end: start + part.length };
  });
  return {
    id,
    tool: 'plagiarism',
    input: text,
    output: `${score}%`,
    plagiarism: {
      score,
      totalWords: countWords(text),
      matchedWords,
      matches,
      sources,
      checkedAt: new Date(createdAt).toISOString(),
    },
    createdAt,
  };
}

// The first four sentences are the opening of Wikipedia's "Python (programming language)".
const PYTHON_TEXT =
  'Python is a high-level, general-purpose programming language. Its design philosophy emphasizes code ' +
  'readability with the use of significant indentation. Python is dynamically type-checked and ' +
  'garbage-collected. It supports multiple programming paradigms, including structured, object-oriented ' +
  'and functional programming. I started learning it last winter because my brother kept talking about it at dinner.';

const PYTHON_MATCH =
  'Python is a high-level, general-purpose programming language. Its design philosophy emphasizes code ' +
  'readability with the use of significant indentation. Python is dynamically type-checked and ' +
  'garbage-collected. It supports multiple programming paradigms, including structured, object-oriented ' +
  'and functional programming';

// A real ZeroGPT answer for PYTHON_TEXT (2026-12-10): 56 words, 41 matched, 73%, 9 sources.
// Mapped the way the server will do it: sorted by share, two spam domains dropped,
// long GitHub titles cut after their first sentence.
const PYTHON_SOURCES: PlagiarismSource[] = [
  {
    title: 'Python Developer - Naav Tech',
    url: 'https://naavtech.com/python-developer/',
    matchedWords: 41,
    percent: 73,
  },
  {
    title:
      'GitHub - shrutibalachandran/Introduction-to-Python: Python is a high-level, general-purpose programming language.',
    url: 'https://github.com/shrutibalachandran/Introduction-to-Python',
    matchedWords: 39,
    percent: 69,
  },
  {
    title: 'GitHub - saviojose0656/Introduction-to-Python: Python is a high-level, general-purpose programming language.',
    url: 'https://github.com/saviojose0656/Introduction-to-Python',
    matchedWords: 39,
    percent: 69,
  },
  {
    title: 'Python (programming language) explained',
    url: 'https://everything.explained.today/Python_(programming_language)/',
    matchedWords: 38,
    percent: 67,
  },
  {
    title: 'Python (programming language) - CodeDocs',
    url: 'https://codedocs.org/what-is/python-programming-language',
    matchedWords: 34,
    percent: 60,
  },
  {
    title: 'Python (programming language) - Wikiwand',
    url: 'https://www.wikiwand.com/en/Python_(programming_language)',
    matchedWords: 22,
    percent: 39,
  },
  {
    title: 'Python Full Tutorial',
    url: 'https://www.tutorialspoint.com/python/python_tutorial.pdf',
    matchedWords: 8,
    percent: 14,
  },
];

// A real GPT Image photo// A real GPT Image photo; its result is the actual ZeroGPT answer from 2026-12-10.
const GPT_IMAGE_SAMPLE = Image.resolveAssetSource(require('../../../assets/mock/gpt-image-sample.jpg'))?.uri ?? '';

export const MOCK_HISTORY: HistoryItem[] = [
  plagiarismCheck({
    id: 'mock-plagiarism-python',
    createdAt: Date.now() - 2 * HOUR,
    text: PYTHON_TEXT,
    matchedWords: 41,
    score: 73,
    matched: [PYTHON_MATCH],
    sources: PYTHON_SOURCES,
  }),
  // A real ZeroGPT answer too: 64 words, nothing found.
  plagiarismCheck({
    id: 'mock-plagiarism-original',
    createdAt: Date.now() - 28 * HOUR,
    text:
      'Remote work is a working arrangement in which employees do not commute to a central place of work. ' +
      'Asynchronous tools let distributed teams share progress without meeting at the same time. ' +
      'In our team we keep a short written update every Friday, and it replaced two weekly calls. ' +
      'Studies suggest that productivity in distributed teams depends more on clear goals than on office hours.',
    matchedWords: 0,
    score: 0,
    matched: [],
    sources: [],
  }),
  imageScan({
    id: 'mock-image-ai',
    createdAt: Date.now() - 3 * HOUR,
    image: { uri: GPT_IMAGE_SAMPLE, name: 'IMG_2041.jpg', mimeType: 'image/jpeg', size: 111_676, width: 1280, height: 960 },
    result: {
      aiScore: 99,
      watermark: { found: true, label: 'OpenAI GPT-Image-2 SynthID', confidence: 99.99 },
      c2pa: { found: false },
      classifier: { aiGenerated: true, confidence: 97.46 },
      sourceModel: { label: 'GPT Image', confidence: 97.77 },
      textCheck: { aiDetected: false, confidence: 0 },
      screenRecapture: { detected: false },
      metadata: { found: false },
      detectionStep: 3,
      analysis:
        'The image looks like a generated stock photo. The text on the poster and the mug is unusually crisp and ' +
        'evenly set, which is typical of recent image models. The skin is too smooth, the Apple logo on the laptop ' +
        'is slightly deformed, and the fingers on the keyboard have irregular anatomy. An invisible OpenAI ' +
        'watermark confirms the result.',
    },
  }),
  // Copied from the reference screenshots (Analysis Report, Dec 09, 2026 · 18:11)
  scan({
    id: 'mock-ai',
    createdAt: new Date(2026, 11, 9, 18, 11).getTime(),
    aiScore: 100,
    metrics: {
      writingStyle: 98,
      vocabulary: 95,
      sentenceStructure: 92,
      perplexity: 99,
      burstiness: 94,
    },
    sentences: [
      ['2.', 98],
      ['The Solution: Lazy Initialization', 98],
      ['On subsequent renders, React reuses the existing state without executing the initializer again.', 99],
      ['This technique is called Lazy Initialization.', 99],
      ['3.', 99],
      ['Two Things to Know', 99],
      ['First: The state initialization function is synchronous.', 99],
      ['The initialization function runs during rendering, on the main thread.', 99],
      ['A 100ms calculation blocks the page for 100ms.', 99],
      ["Lazy initialization doesn't move this work to a background thread.", 99],
    ],
    analysis:
      'The text exhibits a high degree of structural regularity and predictability, which are hallmarks of ' +
      'AI-generated technical documentation. By organizing the content into numbered sections like "2." and ' +
      '"3. Two Things to Know," and using a repetitive, list-based format to explain code snippets like ' +
      '"const [data, setData] = useState(() => calculateInitialValue());," the writing maintains a consistent, ' +
      'mechanical cadence. It lacks the personal asides, anecdotal digressions, or uneven paragraph lengths ' +
      'that typically characterize human-authored technical tutorials. Instead, it follows a rigid, optimized ' +
      'pattern that presents information in the most statistically expected sequence, resulting in the high ' +
      'likelihood score assigned by the detector.',
  }),
  scan({
    id: 'mock-mixed',
    createdAt: Date.now() - 26 * HOUR,
    sentences: [
      ['Remote work has changed how teams communicate.', 72],
      ['Honestly, I still miss the random chats by the coffee machine.', 18],
      ['However, asynchronous tools offer significant benefits for productivity.', 81],
      ['We tried three different apps before settling on one that stuck.', 35],
    ],
  }),
  imageScan({
    id: 'mock-image-mixed',
    createdAt: Date.now() - 30 * HOUR,
    image: { uri: 'https://picsum.photos/id/1025/1200/900', name: 'dog_portrait.png', mimeType: 'image/png', size: 2_430_000, width: 1200, height: 900 },
    result: {
      aiScore: 46,
      // ZeroGPT stopped early: a signature answered, the other checks did not run.
      c2pa: { found: true, issuer: 'Adobe' },
      metadata: { found: false },
      detectionStep: 1,
      analysis:
        'The result is uncertain. The fur and the background blur look natural, but the file has no camera data ' +
        'and the edges around the ears are unusually soft, which can come from editing or upscaling. No AI ' +
        'watermark was found, so the image may be a real photo that was heavily processed.',
    },
  }),
  scan({
    id: 'mock-human',
    createdAt: Date.now() - 50 * HOUR,
    sentences: [
      ['Went hiking with my brother on Saturday, and of course it rained the whole way up.', 6],
      ['The view at the top was zero, just fog.', 9],
      ['Still worth it for the sandwiches.', 4],
    ],
  }),
  imageScan({
    id: 'mock-image-human',
    createdAt: Date.now() - 74 * HOUR,
    // No analysis: opening this report shows the loading state.
    image: { uri: 'https://picsum.photos/id/1015/1200/900', name: 'IMG_1187.HEIC', mimeType: 'image/heic', size: 3_870_000, width: 1200, height: 900 },
    result: {
      aiScore: 8,
      watermark: { found: false },
      c2pa: { found: false },
      classifier: { aiGenerated: false, confidence: 92 },
      textCheck: { aiDetected: false, confidence: 0 },
      screenRecapture: { detected: false },
      metadata: { found: true, label: 'Apple iPhone 15 Pro' },
      detectionStep: 3,
    },
  }),
];
