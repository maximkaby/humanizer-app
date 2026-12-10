// Contract with the future server. When the backend exists, implement AiClient
// on top of fetch and swap the export in lib/ai/index.ts. Screens stay unchanged.

export type OutputLanguage = 'auto' | 'en' | 'ru' | 'uk' | 'pl' | 'de' | 'es' | 'fr';
export const OUTPUT_LANGUAGES: OutputLanguage[] = ['auto', 'en', 'ru', 'uk', 'pl', 'de', 'es', 'fr'];

export type Tone = 'general' | 'casual' | 'formal' | 'friendly' | 'funny';
export const TONES: Tone[] = ['general', 'casual', 'formal', 'friendly', 'funny'];

export type TextResult = { text: string };

/** Detector verdict zone. Thresholds live in verdict.ts. */
export type DetectionLabel = 'ai' | 'mixed' | 'human';

export type DetectionSentence = {
  text: string;
  label: DetectionLabel;
  /**
   * 0–100, AI probability for this sentence. Optional: the ZeroGPT app shows it,
   * but the API may only return labels. The UI must not invent it when missing.
   */
  score?: number;
};

/** Shape of `POST /v1/detect` (docs/PLAN.md, part 1), in camelCase. */
export type DetectionResult = {
  /** 0–100, probability that the whole text was written by AI */
  aiScore: number;
  verdict: DetectionLabel;
  /** Words inside sentences labelled `ai` */
  aiWords: number;
  totalWords: number;
  sentences: DetectionSentence[];
  /** ISO 8601 time of the check */
  checkedAt: string;
  /** "In-Depth Analysis" paragraph. Comes from a separate `analyze` call, so it may be missing. */
  analysis?: string;
};

/** Shape of `POST /v1/analysis`. */
export type AnalysisResult = { summary: string };

export interface AiClient {
  humanize(input: { text: string; language: OutputLanguage }): Promise<TextResult>;
  detect(input: { text: string }): Promise<DetectionResult>;
  /** In-Depth Analysis for a finished detection. */
  analyze(input: {
    text: string;
    aiScore: number;
    sentences: DetectionSentence[];
  }): Promise<AnalysisResult>;
  paraphrase(input: { text: string; tone: Tone; language: OutputLanguage }): Promise<TextResult>;
}
