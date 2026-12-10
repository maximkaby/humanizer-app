// Contract with the future server. When the backend exists, implement AiClient
// on top of fetch and swap the export in lib/ai/index.ts. Screens stay unchanged.

export type OutputLanguage = 'auto' | 'en' | 'ru' | 'uk' | 'pl' | 'de' | 'es' | 'fr';
export const OUTPUT_LANGUAGES: OutputLanguage[] = ['auto', 'en', 'ru', 'uk', 'pl', 'de', 'es', 'fr'];

export type Tone = 'general' | 'casual' | 'formal' | 'friendly' | 'funny';
export const TONES: Tone[] = ['general', 'casual', 'formal', 'friendly', 'funny'];

export type TextResult = { text: string };

export type DetectionSentence = { text: string; label: 'ai' | 'mixed' | 'human' };
export type DetectionResult = {
  /** 0–100, probability that the text was written by AI */
  aiScore: number;
  sentences: DetectionSentence[];
};

export interface AiClient {
  humanize(input: { text: string; language: OutputLanguage }): Promise<TextResult>;
  detect(input: { text: string }): Promise<DetectionResult>;
  paraphrase(input: { text: string; tone: Tone; language: OutputLanguage }): Promise<TextResult>;
}
