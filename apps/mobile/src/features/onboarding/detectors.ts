import type { ImageSource } from 'expo-image';

type Detector = { name: string; logo: ImageSource };

// Before release: keep only the detectors our texts really pass (HUM-26) and whose logo we may use
export const DETECTORS: Detector[] = [
  { name: 'Turnitin', logo: require('@/assets/images/detectors/turnitin.png') },
  { name: 'GPTZero', logo: require('@/assets/images/detectors/gptzero.png') },
  { name: 'Originality.ai', logo: require('@/assets/images/detectors/originality.png') },
  { name: 'Copyleaks', logo: require('@/assets/images/detectors/copyleaks.png') },
  { name: 'Writer', logo: require('@/assets/images/detectors/writer.png') },
  { name: 'Crossplag', logo: require('@/assets/images/detectors/crossplag.png') },
];
