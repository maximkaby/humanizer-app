// App-side half of the AI contract. The shared shapes live in @humanizer/contract;
// what stays here is the client interface and the picked-file input, which only
// make sense inside the app.
import type {
  DetectionResult,
  HumanizeInput,
  ImageDetectionResult,
  ParaphraseInput,
  PlagiarismResult,
  TextResult,
} from '@humanizer/contract';

export * from '@humanizer/contract';

/** A picked image, as the Visual tab sends it. */
export type ImageInput = {
  uri: string;
  name: string;
  mimeType?: string;
  /** Bytes */
  size?: number;
  width?: number;
  height?: number;
};

export interface AiClient {
  humanize(input: HumanizeInput): Promise<TextResult>;
  detect(input: { text: string }): Promise<DetectionResult>;
  paraphrase(input: ParaphraseInput): Promise<TextResult>;
  detectImage(input: ImageInput): Promise<ImageDetectionResult>;
  checkPlagiarism(input: { text: string }): Promise<PlagiarismResult>;
}
