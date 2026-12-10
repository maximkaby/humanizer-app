import { Image } from 'react-native';

import type { DetailedScoreValues } from '@/features/detector/detailedScores';
import { verdictFromScore, type DetectionResult, type ImageDetectionResult, type ImageInput } from '@/lib/ai';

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
  detailedScores?: DetailedScoreValues;
  /** Omit to see the loading state: the report requests it on open. */
  analysis?: string;
};

function scan({ id, createdAt, sentences, aiScore, detailedScores, analysis }: MockScan): HistoryItem {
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
    analysis,
  };

  return {
    id,
    tool: 'detector',
    input: items.map((s) => s.text).join('\n'),
    output: `${score}% AI`,
    aiScore: score,
    detection,
    detailedScores,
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

// A real GPT Image photo; its result is the actual ZeroGPT answer from 2026-12-10.
const GPT_IMAGE_SAMPLE = Image.resolveAssetSource(require('../../../assets/mock/gpt-image-sample.jpg'))?.uri ?? '';

export const MOCK_HISTORY: HistoryItem[] = [
  imageScan({
    id: 'mock-image-ai',
    createdAt: Date.now() - 3 * HOUR,
    image: { uri: GPT_IMAGE_SAMPLE, name: 'IMG_2041.jpg', mimeType: 'image/jpeg', size: 111_676, width: 1280, height: 960 },
    result: {
      aiScore: 99,
      watermark: { label: 'OpenAI GPT-Image-2 SynthID', confidence: 99.99 },
      classifier: { aiGenerated: true, confidence: 97.46 },
      sourceModel: { label: 'GPT Image', confidence: 96.59 },
      hasCameraMetadata: false,
      c2pa: 'absent',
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
    detailedScores: {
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
      classifier: { aiGenerated: true, confidence: 46 },
      hasCameraMetadata: false,
      c2pa: 'absent',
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
      classifier: { aiGenerated: false, confidence: 92 },
      hasCameraMetadata: true,
      c2pa: 'absent',
    },
  }),
];
