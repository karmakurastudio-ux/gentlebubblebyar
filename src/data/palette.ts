import { HarpScaleKey, MusicTuneStyle, SeasonKey } from '../utils/harpAudio';

export type ThemeMode = 'day' | 'twilight';
export type SoapLineKey = 'bright' | 'dark' | 'holiday';

export type DreamPresetId =
  | 'emerald-jungle'
  | 'morning-mist'
  | 'rosewood-dusk'
  | 'warm-sandstone';

export interface DreamPreset {
  id: DreamPresetId;
  mode: ThemeMode;
  label: string;
  labelTh: string;
  poeticWhisper: string;
  poeticWhisperTh: string;
  swatchPrimary: string;
  swatchSecondary: string;
  canvasHex: string;
  surfaceHex: string;
  surfaceCardHex: string;
  borderHex: string;
  inkHex: string;
  mutedHex: string;
  accentHex: string;
  accentTextHex: string;
  accentSoft: string;
  heroBgHex: string;
  starColor: string;
  trailColor: string;
  harpScale: HarpScaleKey;
  recommendedMusic: MusicTuneStyle;
  seasonAudioKey: SeasonKey;
  spotlightSoapId: string;
}

const LEGACY_PRESET_MAP: Record<string, DreamPresetId> = {
  'midnight-reverie': 'emerald-jungle',
  'astral-amber': 'morning-mist',
  'eclipse-noir': 'rosewood-dusk',
  'moonmilk-velvet': 'warm-sandstone',
};

export const DREAM_PRESETS: DreamPreset[] = [
  {
    id: 'emerald-jungle',
    mode: 'day',
    label: 'Emerald Jungle',
    labelTh: 'ป่ามรกตและดินอุ่น',
    poeticWhisper: 'Bright sunlit canopy green paired with warm earth-brown & cream porcelain.',
    poeticWhisperTh: 'เขียวใบไม้มรกตสว่างสดใส ผสานโทนน้ำตาลดินอุ่นและครีมนุ่มสบายตา',
    swatchPrimary: '#2F6B48',
    swatchSecondary: '#8B5E34',
    canvasHex: '#F7F5EC',
    surfaceHex: '#EFEAD9',
    surfaceCardHex: '#FFFDF8',
    borderHex: 'rgba(126, 92, 54, 0.24)',
    inkHex: '#212B1E',
    mutedHex: '#56614F',
    accentHex: '#2E6A47',
    accentTextHex: '#FFFFFF',
    accentSoft: 'rgba(46, 106, 71, 0.13)',
    heroBgHex: '#F2F4E8',
    starColor: '#C59A4B',
    trailColor: 'rgba(46, 106, 71, 0.32)',
    harpScale: 'mint',
    recommendedMusic: 'kalimba',
    seasonAudioKey: 'spring',
    spotlightSoapId: 'bright-coconut-pearl',
  },
  {
    id: 'morning-mist',
    mode: 'day',
    label: 'Morning Mist',
    labelTh: 'หมอกเช้าใบเซจ',
    poeticWhisper: 'Cool dew-kissed sage mist with serene mineral teal accents.',
    poeticWhisperTh: 'ความสดชื่นของหมอกยามเช้า สีเขียวเซจและแร่ธาตุธรรมชาติ',
    swatchPrimary: '#2F6E72',
    swatchSecondary: '#9CB8AE',
    canvasHex: '#F3F7F6',
    surfaceHex: '#E6EFEF',
    surfaceCardHex: '#FFFFFF',
    borderHex: 'rgba(65, 114, 116, 0.22)',
    inkHex: '#1B2D2E',
    mutedHex: '#4F6769',
    accentHex: '#2B686D',
    accentTextHex: '#FFFFFF',
    accentSoft: 'rgba(43, 104, 109, 0.13)',
    heroBgHex: '#EAF2F1',
    starColor: '#6EA8AC',
    trailColor: 'rgba(43, 104, 109, 0.3)',
    harpScale: 'cobalt',
    recommendedMusic: 'ukulele',
    seasonAudioKey: 'summer',
    spotlightSoapId: 'bright-anchan-sable',
  },
  {
    id: 'rosewood-dusk',
    mode: 'twilight',
    label: 'Rosewood Dusk',
    labelTh: 'สนธยาโรสวูด',
    poeticWhisper: 'Velvet rosewood twilight warmed by 24K rose-gold shimmer.',
    poeticWhisperTh: 'ความอบอุ่นของไม้โรสวูดยามค่ำ ประดับประกายโรสโกลด์ 24K',
    swatchPrimary: '#E89DA7',
    swatchSecondary: '#3E2C3B',
    canvasHex: '#231A24',
    surfaceHex: '#2F2330',
    surfaceCardHex: '#3A2C3B',
    borderHex: 'rgba(244, 210, 218, 0.2)',
    inkHex: '#FBF4F6',
    mutedHex: '#D7C2CA',
    accentHex: '#ECA0AB',
    accentTextHex: '#251217',
    accentSoft: 'rgba(236, 160, 171, 0.18)',
    heroBgHex: '#2A1F2B',
    starColor: '#F5CED5',
    trailColor: 'rgba(236, 160, 171, 0.38)',
    harpScale: 'rose',
    recommendedMusic: 'kalimba',
    seasonAudioKey: 'autumn',
    spotlightSoapId: 'dark-pomegranate-ruby',
  },
  {
    id: 'warm-sandstone',
    mode: 'day',
    label: 'Warm Sandstone',
    labelTh: 'หินทรายอุ่นแดด',
    poeticWhisper: 'Sun-baked travertine sandstone, toasted amber & whipped butter cream.',
    poeticWhisperTh: 'โทนหินทรายและอำพันอบอุ่น เรียบหรูกลมกลืนกับเนื้อสบู่ครีมบัตเตอร์',
    swatchPrimary: '#A5632D',
    swatchSecondary: '#DFC5A4',
    canvasHex: '#FAF4EB',
    surfaceHex: '#F2E7D8',
    surfaceCardHex: '#FFFDF9',
    borderHex: 'rgba(165, 99, 45, 0.24)',
    inkHex: '#2B2017',
    mutedHex: '#685647',
    accentHex: '#824919',
    accentTextHex: '#FFFFFF',
    accentSoft: 'rgba(130, 73, 25, 0.14)',
    heroBgHex: '#F5EBDC',
    starColor: '#B57B32',
    trailColor: 'rgba(130, 73, 25, 0.32)',
    harpScale: 'marigold',
    recommendedMusic: 'steelpan',
    seasonAudioKey: 'winter',
    spotlightSoapId: 'dark-espresso-noir',
  },
];

export function resolveDreamPresetId(raw: string | null | undefined): DreamPresetId {
  if (!raw) return 'emerald-jungle';
  if (DREAM_PRESETS.some((p) => p.id === raw)) {
    return raw as DreamPresetId;
  }
  return LEGACY_PRESET_MAP[raw] ?? 'emerald-jungle';
}

export function getDreamPreset(id: DreamPresetId | string): DreamPreset {
  const resolved = resolveDreamPresetId(id);
  return DREAM_PRESETS.find((p) => p.id === resolved) ?? DREAM_PRESETS[0];
}
