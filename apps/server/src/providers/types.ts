import type {
  DetectionResult,
  ImageDetectionResult,
  PlagiarismResult,
  RewriteInput,
  TextResult,
} from '@humanizer/contract';

export type UploadedImage = { data: Buffer; filename: string; mimeType: string };

/** What the routes need from an AI provider. One implementation per vendor. */
export interface Provider {
  detect(text: string): Promise<DetectionResult>;
  rewrite(kind: 'humanize' | 'paraphrase', input: RewriteInput): Promise<TextResult>;
  checkPlagiarism(text: string): Promise<PlagiarismResult>;
  detectImage(file: UploadedImage): Promise<ImageDetectionResult>;
}
