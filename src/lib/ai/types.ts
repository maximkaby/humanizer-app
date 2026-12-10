// Контракт с будущим сервером. Когда появится бэкенд — реализуй AiClient
// поверх fetch и подмени экспорт в lib/ai/index.ts. Экраны трогать не придётся.

export type OutputLanguage = 'auto' | 'en' | 'ru' | 'uk' | 'pl' | 'de' | 'es' | 'fr';
export const OUTPUT_LANGUAGES: OutputLanguage[] = ['auto', 'en', 'ru', 'uk', 'pl', 'de', 'es', 'fr'];

export type Tone = 'general' | 'casual' | 'formal' | 'friendly' | 'funny';
export const TONES: Tone[] = ['general', 'casual', 'formal', 'friendly', 'funny'];

export type EmailType = 'businessRequest' | 'personalMessage' | 'complaint' | 'thankYou' | 'followUp';
export const EMAIL_TYPES: EmailType[] = [
  'businessRequest',
  'personalMessage',
  'complaint',
  'thankYou',
  'followUp',
];

export type TextResult = { text: string };

export type DetectionSentence = { text: string; label: 'ai' | 'mixed' | 'human' };
export type DetectionResult = {
  /** 0–100, вероятность, что текст написан ИИ */
  aiScore: number;
  sentences: DetectionSentence[];
};

export interface AiClient {
  humanize(input: { text: string; language: OutputLanguage }): Promise<TextResult>;
  detect(input: { text: string }): Promise<DetectionResult>;
  fixGrammar(input: { text: string }): Promise<TextResult>;
  paraphrase(input: { text: string; tone: Tone; language: OutputLanguage }): Promise<TextResult>;
  writeEmail(input: {
    points: string;
    tone: Tone;
    type: EmailType;
    language: OutputLanguage;
  }): Promise<TextResult>;
}
