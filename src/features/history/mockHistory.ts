import type { DetailedScoreValues } from '@/features/detector/detailedScores';
import { verdictFromScore, type DetectionResult } from '@/lib/ai';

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

export const MOCK_HISTORY: HistoryItem[] = [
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
  scan({
    id: 'mock-human',
    createdAt: Date.now() - 50 * HOUR,
    sentences: [
      ['Went hiking with my brother on Saturday, and of course it rained the whole way up.', 6],
      ['The view at the top was zero, just fog.', 9],
      ['Still worth it for the sandwiches.', 4],
    ],
  }),
];
