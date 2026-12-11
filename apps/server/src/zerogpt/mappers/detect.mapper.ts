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
  const found = data.h
    .map((s) => s.trim())
    .filter(Boolean)
    .map((s) => ({ start: text.indexOf(s), end: text.indexOf(s) + s.length }))
    .filter((r) => r.start >= 0)
    .sort((a, b) => a.start - b.start);

  const sentences: DetectionSentence[] = [];
  let cursor = 0;
  for (const r of found) {
    if (r.start < cursor) continue; // overlaps the previous match
    for (const s of splitSentences(text.slice(cursor, r.start))) sentences.push({ text: s, label: 'human' });
    sentences.push({ text: text.slice(r.start, r.end), label: 'ai' });
    cursor = r.end;
  }
  for (const s of splitSentences(text.slice(cursor))) sentences.push({ text: s, label: 'human' });

  const aiScore = Math.round(data.fakePercentage);
  const aiWords = data.aiWords ?? sentences.filter((s) => s.label === 'ai').reduce((n, s) => n + countWords(s.text), 0);
  return {
    aiScore,
    verdict: verdictFromScore(aiScore),
    aiWords,
    totalWords: data.textWords ?? countWords(text),
    sentences,
    checkedAt: now.toISOString(),
  };
}
