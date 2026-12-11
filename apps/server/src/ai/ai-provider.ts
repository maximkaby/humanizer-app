import type {
  DetectionResult,
  ImageDetectionResult,
  PlagiarismResult,
  RewriteInput,
  TextResult,
} from '@humanizer/contract';

export type UploadedImage = { data: Buffer; filename: string; mimeType: string };

/**
 * What the controllers need from an AI vendor. Also the DI token: AiModule binds it
 * to ZeroGptService, so swapping vendors means binding another class.
 */
export abstract class AiProvider {
  abstract detect(text: string): Promise<DetectionResult>;
  abstract rewrite(kind: 'humanize' | 'paraphrase', input: RewriteInput): Promise<TextResult>;
  abstract checkPlagiarism(text: string): Promise<PlagiarismResult>;
  abstract detectImage(file: UploadedImage): Promise<ImageDetectionResult>;
}
