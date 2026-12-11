import { verdictFromScore, type DetectionResult, type DetectionSentence } from '@humanizer/contract';

import { countWords, splitSentences } from '../../common/text';

/** `data` of `POST /api/detect/detectText`, as recorded on 2026-12-11. */
export type ZeroGptDetectData = {
  fakePercentage: number;
  /** AI sentences, verbatim from the input */
  h: string[];
  /** Came back empty in every recorded call */
  sentences?: string[];
  textWords?: number;
  aiWords?: number;
  feedback?: string;
  input_text?: string;
};

/**
 * ZeroGPT lists only the AI sentences (`h`). We find them in the text and split
 * everything between them into human sentences, so the AI ones stay whole even
 * when our own splitter would cut them differently.
 */
export function mapDetect(data: ZeroGptDetectData, text: string, now: Date): DetectionResult {
  const aiRanges = data.h
    .map((aiSentence) => aiSentence.trim())
    .filter(Boolean)
    .map((aiSentence) => {
      const start = text.indexOf(aiSentence);
      return { start, end: start + aiSentence.length };
    })
    .filter((range) => range.start >= 0)
    .sort((first, second) => first.start - second.start);

  const sentences: DetectionSentence[] = [];
  const pushHuman = (part: string) => {
    for (const sentence of splitSentences(part)) sentences.push({ text: sentence, label: 'human' });
  };
  let cursor = 0;
  for (const range of aiRanges) {
    if (range.start < cursor) continue; // overlaps the previous match
    pushHuman(text.slice(cursor, range.start));
    sentences.push({ text: text.slice(range.start, range.end), label: 'ai' });
    cursor = range.end;
  }
  pushHuman(text.slice(cursor));

  const aiScore = Math.round(data.fakePercentage);
  const aiWords =
    data.aiWords ??
    sentences
      .filter((sentence) => sentence.label === 'ai')
      .reduce((total, sentence) => total + countWords(sentence.text), 0);
  return {
    aiScore,
    verdict: verdictFromScore(aiScore),
    aiWords,
    totalWords: data.textWords ?? countWords(text),
    sentences,
    checkedAt: now.toISOString(),
  };
}
