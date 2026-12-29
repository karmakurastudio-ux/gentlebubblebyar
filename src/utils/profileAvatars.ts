export interface FeminineAvatarStyle {
  id: string;
  nameEn: string;
  nameTh: string;
  subtitleEn: string;
  subtitleTh: string;
  bgGradient: [string, string];
  ringColor: string;
  accentColor: string;
  svgDataUri: string;
}

function encodeSvg(svg: string): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg.replace(/\s+/g, ' ').trim())}`;
}

function buildBotanicalPortraitSvg(opts: {
  bg1: string;
  bg2: string;
  halo: string;
  petal: string;
  leaf: string;
  hair: string;
  skin: string;
  lip: string;
  gold: string;
}): string {
  return encodeSvg(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${opts.bg1}"/>
          <stop offset="100%" stop-color="${opts.bg2}"/>
        </linearGradient>
      </defs>
      <circle cx="60" cy="60" r="60" fill="url(#bg)"/>
      <circle cx="60" cy="60" r="53" fill="none" stroke="${opts.gold}" stroke-opacity="0.45" stroke-width="1.4"/>
      <circle cx="60" cy="54" r="34" fill="${opts.halo}" fill-opacity="0.55"/>
      <!-- Soft botanical leaves -->
      <path d="M22 82 C18 62, 28 46, 40 42 C34 58, 32 70, 34 86 Z" fill="${opts.leaf}" fill-opacity="0.72"/>
      <path d="M98 82 C102 62, 92 46, 80 42 C86 58, 88 70, 86 86 Z" fill="${opts.leaf}" fill-opacity="0.72"/>
      <!-- Floral blossoms -->
      <circle cx="30" cy="40" r="8" fill="${opts.petal}" fill-opacity="0.88"/>
      <circle cx="30" cy="40" r="3" fill="${opts.gold}"/>
      <circle cx="90" cy="44" r="7" fill="${opts.petal}" fill-opacity="0.85"/>
      <circle cx="90" cy="44" r="2.6" fill="${opts.gold}"/>
      <!-- Flowing silhouette hair -->
      <path d="M34 58 C34 32, 46 22, 60 22 C74 22, 86 32, 86 58 C88 78, 82 96, 74 104 L46 104 C38 96, 32 78, 34 58 Z" fill="${opts.hair}"/>
      <!-- Graceful shoulders & neck -->
      <path d="M32 114 C36 92, 46 86, 60 86 C74 86, 84 92, 88 114 Z" fill="${opts.petal}"/>
      <rect x="53" y="72" width="14" height="18" rx="7" fill="${opts.skin}"/>
      <!-- Soft editorial face -->
      <ellipse cx="60" cy="57" rx="18" ry="22" fill="${opts.skin}"/>
      <!-- Gentle bangs -->
      <path d="M41 52 C44 36, 56 32, 74 36 C78 39, 80 46, 79 53 C72 44, 58 41, 41 52 Z" fill="${opts.hair}"/>
      <!-- Serene closed smiling eyes -->
      <path d="M49 58 Q53 55 57 58" fill="none" stroke="${opts.hair}" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M63 58 Q67 55 71 58" fill="none" stroke="${opts.hair}" stroke-width="1.8" stroke-linecap="round"/>
      <!-- Warm rose blush -->
      <ellipse cx="48" cy="64" rx="4.5" ry="2.4" fill="${opts.lip}" fill-opacity="0.28"/>
      <ellipse cx="72" cy="64" rx="4.5" ry="2.4" fill="${opts.lip}" fill-opacity="0.28"/>
      <!-- Soft joyful smile -->
      <path d="M55 68 Q60 72 65 68" fill="none" stroke="${opts.lip}" stroke-width="2" stroke-linecap="round"/>
      <!-- Hairpin flower accent -->
      <circle cx="77" cy="42" r="5" fill="${opts.gold}"/>
      <circle cx="77" cy="42" r="2.1" fill="#FFFDF8"/>
    </svg>
  `);
}

export const FEMININE_AVATAR_STYLES: readonly FeminineAvatarStyle[] = [
  {
    id: 'rose-petal-muse',
    nameEn: 'Rose Petal Muse',
    nameTh: 'กลีบกุหลาบละมุน',
    subtitleEn: 'Soft blush & warm gold',
    subtitleTh: 'โทนชมพูโรสและทองอ่อน',
    bgGradient: ['#FBECE7', '#EFCAC0'],
    ringColor: '#C58A7E',
    accentColor: '#B86E65',
    svgDataUri: buildBotanicalPortraitSvg({
      bg1: '#FDF2EE',
      bg2: '#EFCAC0',
      halo: '#FFFDF8',
      petal: '#E5989B',
      leaf: '#7C9A76',
      hair: '#4A332D',
      skin: '#F8DEC9',
      lip: '#C86D73',
      gold: '#D8AD64',
    }),
  },
  {
    id: 'emerald-canopy-grace',
    nameEn: 'Emerald Canopy',
    nameTh: 'พฤกษาสีมรกต',
    subtitleEn: 'Sunlit sage & earthy amber',
    subtitleTh: 'ใบไม้มรกตและอำพันอบอุ่น',
    bgGradient: ['#EAF3E1', '#C8DDB6'],
    ringColor: '#6E915B',
    accentColor: '#4E7041',
    svgDataUri: buildBotanicalPortraitSvg({
      bg1: '#EFF6E6',
      bg2: '#C7DCBA',
      halo: '#FFFDF4',
      petal: '#F3C677',
      leaf: '#4E7D54',
      hair: '#3E2D24',
      skin: '#F5D5BC',
      lip: '#C46C62',
      gold: '#D4A24A',
    }),
  },
  {
    id: 'sunlit-jasmine',
    nameEn: 'Sunlit Jasmine',
    nameTh: 'มะลิแสงอรุณ',
    subtitleEn: 'Ivory silk & honey dew',
    subtitleTh: 'สีงาช้างและน้ำผึ้งทอง',
    bgGradient: ['#FBF6E8', '#EBD9B5'],
    ringColor: '#C59A55',
    accentColor: '#A97B35',
    svgDataUri: buildBotanicalPortraitSvg({
      bg1: '#FCF7EA',
      bg2: '#E8D3AA',
      halo: '#FFFFFF',
      petal: '#FFF8EB',
      leaf: '#6C8F65',
      hair: '#362721',
      skin: '#F2CFAF',
      lip: '#BE645C',
      gold: '#D4A14B',
    }),
  },
  {
    id: 'pearl-orchid',
    nameEn: 'Pearl Orchid',
    nameTh: 'กล้วยไม้ไข่มุก',
    subtitleEn: 'Soft lilac & porcelain glow',
    subtitleTh: 'ม่วงลาเวนเดอร์และพอร์ซเลน',
    bgGradient: ['#F4EEF8', '#DFCFE9'],
    ringColor: '#9E7BB5',
    accentColor: '#7F5C99',
    svgDataUri: buildBotanicalPortraitSvg({
      bg1: '#F7F1FA',
      bg2: '#DECBE8',
      halo: '#FFFFFF',
      petal: '#D6A6DF',
      leaf: '#6E917E',
      hair: '#3D2F45',
      skin: '#F9E1D2',
      lip: '#B8627F',
      gold: '#DFB975',
    }),
  },
  {
    id: 'terracotta-bloom',
    nameEn: 'Terracotta Bloom',
    nameTh: 'ดอกไม้ดินเผาอบอุ่น',
    subtitleEn: 'Warm peach & cocoa silk',
    subtitleTh: 'พีชอุ่นและโกโก้ละมุน',
    bgGradient: ['#F9EDE4', '#E7C3AA'],
    ringColor: '#BC7D5A',
    accentColor: '#9C5E3E',
    svgDataUri: buildBotanicalPortraitSvg({
      bg1: '#FBF0E7',
      bg2: '#E6BEA3',
      halo: '#FFF9F2',
      petal: '#E39A76',
      leaf: '#678559',
      hair: '#3A2319',
      skin: '#E4B28C',
      lip: '#B3554B',
      gold: '#E0B462',
    }),
  },
  {
    id: 'morning-lotus',
    nameEn: 'Morning Lotus',
    nameTh: 'บัวสายยามเช้า',
    subtitleEn: 'Dewy celadon & sakura pink',
    subtitleTh: 'เขียวหยกอ่อนและชมพูบัว',
    bgGradient: ['#E8F4F0', '#C6E1D9'],
    ringColor: '#5F9387',
    accentColor: '#42766A',
    svgDataUri: buildBotanicalPortraitSvg({
      bg1: '#EDF7F4',
      bg2: '#C4DFD6',
      halo: '#FFFFFF',
      petal: '#F2B2BE',
      leaf: '#4E8272',
      hair: '#2E262B',
      skin: '#F6DAC4',
      lip: '#C76577',
      gold: '#DFB66A',
    }),
  },
];

export function getFeminineAvatarById(avatarId?: string | null): FeminineAvatarStyle {
  return (
    FEMININE_AVATAR_STYLES.find((style) => style.id === avatarId) ?? FEMININE_AVATAR_STYLES[0]
  );
}
