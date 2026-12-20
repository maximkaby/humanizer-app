import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import type { ColorValue } from 'react-native';

import { Colors } from '@/constants/theme';

// One icon map for the whole app: SF Symbols on iOS, Material Symbols on Android/web.
const ICONS = {
  text: { ios: 'doc.text', android: 'description' },
  visual: { ios: 'photo', android: 'image' },
  audio: { ios: 'music.note', android: 'music_note' },
  plagiarism: { ios: 'doc.text.magnifyingglass', android: 'plagiarism' },
  pdf: { ios: 'doc', android: 'picture_as_pdf' },
  scan: { ios: 'viewfinder', android: 'crop_free' },
  history: { ios: 'clock', android: 'history' },
  humanizer: { ios: 'person.wave.2', android: 'record_voice_over' },
  search: { ios: 'magnifyingglass', android: 'search' },
  paraphrase: { ios: 'arrow.triangle.2.circlepath', android: 'sync' },
  mail: { ios: 'envelope', android: 'mail' },
  lightbulb: { ios: 'lightbulb', android: 'lightbulb' },
  laptop: { ios: 'laptopcomputer', android: 'laptop' },
  chevronRight: { ios: 'chevron.right', android: 'chevron_right' },
  chevronDown: { ios: 'chevron.down', android: 'expand_more' },
  gift: { ios: 'gift', android: 'card_giftcard' },
  settings: { ios: 'gearshape', android: 'settings' },
  mic: { ios: 'mic.fill', android: 'mic' },
  docScan: { ios: 'doc.viewfinder', android: 'document_scanner' },
  upload: { ios: 'square.and.arrow.up', android: 'upload' },
  paste: { ios: 'doc.on.clipboard', android: 'content_paste' },
  copy: { ios: 'doc.on.doc', android: 'content_copy' },
  globe: { ios: 'globe', android: 'language' },
  link: { ios: 'link', android: 'link' },
  sparkles: { ios: 'sparkles', android: 'auto_awesome' },
  external: { ios: 'arrow.up.right', android: 'arrow_outward' },
  check: { ios: 'checkmark', android: 'check' },
  warning: { ios: 'exclamationmark.circle', android: 'error' },
  close: { ios: 'xmark', android: 'close' },
  person: { ios: 'person.crop.circle', android: 'person' },
  trash: { ios: 'trash', android: 'delete' },
  download: { ios: 'arrow.down.doc', android: 'download' },
  folder: { ios: 'folder', android: 'folder' },
  watermark: { ios: 'checkmark.shield', android: 'verified_user' },
  cpu: { ios: 'cpu', android: 'memory' },
  camera: { ios: 'camera', android: 'photo_camera' },
  seal: { ios: 'checkmark.seal', android: 'verified' },
  lettering: { ios: 'textformat', android: 'title' },
  display: { ios: 'display', android: 'desktop_windows' },
} as const satisfies Record<string, Extract<SymbolViewProps['name'], object>>;

export type IconName = keyof typeof ICONS;

type Props = {
  name: IconName;
  size?: number;
  color?: ColorValue;
};

export function Icon({ name, size = 20, color = Colors.text }: Props) {
  const symbol = ICONS[name];
  return (
    <SymbolView
      name={{ ios: symbol.ios, android: symbol.android, web: symbol.android }}
      size={size}
      tintColor={color}
    />
  );
}
