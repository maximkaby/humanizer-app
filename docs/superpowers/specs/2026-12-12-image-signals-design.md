# Image report: signals as ZeroGPT sent them

Date: 2026-12-12. Linear: HUM-12. Mockup (approved): https://claude.ai/artifact/KuQzjzpmsKNMzJvWPbUtWq

## Intent

The image report showed things ZeroGPT never said: "camera data: yes" for any metadata label,
C2PA as a grey "yes" with no signer, "watermark: no" for a check ZeroGPT never ran, and no row
at all when `ml_model` came back null. The report must show what the answer holds, and say so
when a check did not run.

## Decisions

- **The user's:** one "Signals" list of up to seven rows (watermark, C2PA, detector, generator,
  text in the image, screen photo, camera data), each an AI sign (red), a photo sign (green) or
  not found (grey "No"). A check ZeroGPT sent nothing for gets no row (changed 2026-12-12 from a
  grey "not checked" row). A note under the list; when ZeroGPT stopped early, the note says at
  which step.
- **Mine — the server sends facts, the app picks colours.** A field ZeroGPT did not send (or
  sent as null or of the wrong type) is left out of our answer = "not checked". A check that ran
  and found nothing is `{ found: false }`.

## Contract (`ImageDetectionResult`)

```ts
watermark?: { found: boolean; label?: string; confidence?: number } // synthid
c2pa?: { found: boolean; issuer?: string }                           // c2pa.status, c2pa.issuer
classifier?: { aiGenerated: boolean; confidence: number }            // ml_model
sourceModel?: ImageSignal                                            // source_model
textCheck?: { aiDetected: boolean; confidence: number }              // ocr
screenRecapture?: { detected: boolean }                              // warnings[type=screen_recapture].metrics.is_screen
metadata?: { found: boolean; label?: string }                        // metadata[0]; "No Information Detected" = not found
detectionStep?: number                                               // detection_step (3 = all checks ran)
```

`hasCameraMetadata` and the `c2pa: 'present' | 'absent'` string go away.

## Display rules (app)

- C2PA found: "Signed by {issuer}"; red when the issuer is an AI company (OpenAI, Midjourney,
  Stability, Black Forest Labs, Adobe Firefly), otherwise grey "Yes".
- Metadata found: ZeroGPT's label as is, grey "Yes" (we have never seen a real camera label, so
  no green until we do). Not found: "No camera data in the file".
- Text check / screen photo: found = red / grey "Yes"; not found = grey "No".
- `detectionStep` below 3: the note reads "ZeroGPT stopped at step N of 3: …".

## Not doing

Heatmap, raw ZeroGPT labels translated, guessing the meaning of C2PA status values we have
not seen (anything but "Absent" counts as found).
