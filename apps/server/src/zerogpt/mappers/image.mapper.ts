import { verdictFromScore, type ImageDetectionResult } from '@humanizer/contract';

type LabelScore = [string, number];

/** `data` of `POST /api/image/aiImageDetect`, as recorded on 2026-12-11. */
export type ZeroGptImageData = {
  result: number;
  result_details: {
    /** `["No SynthID detected", 0]` when there is none */
    synthid?: LabelScore | null;
    ml_model: LabelScore;
    source_model?: { label: string; confidence: number } | null;
    /** `[label, explanation]`; older answers had a plain string */
    metadata?: [string, string] | string | null;
    c2pa?: { issuer: string | null; status: string } | null;
  };
};

const NO_METADATA = 'No Information Detected';

/** Only facts ZeroGPT returns; analysis comes from a separate call. */
export function mapImage(data: ZeroGptImageData, now: Date): ImageDetectionResult {
  const d = data.result_details;
  const aiScore = Math.round(data.result);
  const metadataLabel = Array.isArray(d.metadata) ? d.metadata[0] : d.metadata;
  const [synthLabel, synthConfidence] = d.synthid ?? ['', 0];

  return {
    aiScore,
    verdict: verdictFromScore(aiScore),
    ...(synthConfidence > 0 && synthLabel ? { watermark: { label: synthLabel, confidence: synthConfidence } } : {}),
    classifier: { aiGenerated: d.ml_model[0] === 'AI Generated', confidence: d.ml_model[1] },
    ...(d.source_model?.label ? { sourceModel: { label: d.source_model.label, confidence: d.source_model.confidence } } : {}),
    hasCameraMetadata: !!metadataLabel && metadataLabel !== NO_METADATA,
    c2pa: !d.c2pa?.status || d.c2pa.status.toLowerCase() === 'absent' ? 'absent' : 'present',
    checkedAt: now.toISOString(),
  };
}
