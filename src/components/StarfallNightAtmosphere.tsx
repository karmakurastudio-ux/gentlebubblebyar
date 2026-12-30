import React from 'react';
import { DreamPreset } from '../data/palette';

export type AtmosphereTabMode =
  | 'soaps'
  | 'bath-bombs'
  | 'fruit-duos'
  | 'category-2'
  | 'medieval'
  | 'renaissance'
  | 'baroque'
  | 'romanticism'
  | 'enlightenment';

interface StarfallNightAtmosphereProps {
  preset: DreamPreset;
  catalogMode?: AtmosphereTabMode;
}

const SUNLIGHT_MOTES: ReadonlyArray<{
  left: string;
  top: string;
  size: number;
  delay: string;
  duration: string;
  warm: boolean;
}> = [
  { left: '8%', top: '16%', size: 8, delay: '0s', duration: '6.2s', warm: true },
  { left: '19%', top: '34%', size: 6, delay: '1.3s', duration: '7.4s', warm: false },
  { left: '29%', top: '12%', size: 9, delay: '2.1s', duration: '6.8s', warm: true },
  { left: '44%', top: '24%', size: 6, delay: '0.7s', duration: '7.8s', warm: true },
  { left: '58%', top: '14%', size: 8, delay: '1.8s', duration: '6.5s', warm: false },
  { left: '72%', top: '28%', size: 9, delay: '0.4s', duration: '7.1s', warm: true },
  { left: '85%', top: '18%', size: 7, delay: '2.5s', duration: '6.6s', warm: true },
  { left: '92%', top: '42%', size: 6, delay: '1.1s', duration: '7.6s', warm: false },
  { left: '14%', top: '68%', size: 7, delay: '1.9s', duration: '7.2s', warm: true },
  { left: '38%', top: '78%', size: 6, delay: '0.9s', duration: '6.9s', warm: false },
  { left: '66%', top: '72%', size: 8, delay: '2.3s', duration: '7.5s', warm: true },
  { left: '88%', top: '76%', size: 7, delay: '0.2s', duration: '6.4s', warm: true },
];

interface ThemeAtmospherePalette {
  wash: string;
  leftFrondA: string;
  leftFrondB: string;
  rightFrondA: string;
  rightFrondB: string;
  stem: string;
  bottomMist: string;
  veil: string;
  moteWarm: string;
  moteCool: string;
}

const THEME_ATMOSPHERES: Record<DreamPreset['id'], ThemeAtmospherePalette> = {
  'emerald-jungle': {
    wash: 'radial-gradient(circle at 14% 8%, rgba(126, 198, 118, 0.44) 0%, transparent 44%), radial-gradient(circle at 88% 12%, rgba(232, 200, 134, 0.42) 0%, transparent 44%), radial-gradient(circle at 50% 96%, rgba(162, 118, 76, 0.26) 0%, transparent 50%), linear-gradient(165deg, #E8F4E2 0%, #F7F4E8 46%, #EDE2CF 100%)',
    leftFrondA: '#558C52',
    leftFrondB: '#7EB36E',
    rightFrondA: '#649B5D',
    rightFrondB: '#A67E51',
    stem: '#7E5A38',
    bottomMist: 'linear-gradient(0deg, rgba(154, 116, 76, 0.16) 0%, rgba(102, 158, 92, 0.08) 48%, transparent 100%)',
    veil: 'radial-gradient(ellipse 84% 78% at 50% 44%, rgba(255, 252, 245, 0.72) 0%, rgba(250, 246, 236, 0.36) 72%, rgba(244, 239, 224, 0.14) 100%)',
    moteWarm: 'radial-gradient(circle, rgba(255,250,218,0.95) 0%, rgba(244,212,128,0.38) 48%, rgba(255,250,218,0) 74%)',
    moteCool: 'radial-gradient(circle, rgba(226,255,214,0.92) 0%, rgba(146,208,128,0.34) 48%, rgba(226,255,214,0) 74%)',
  },
  'morning-mist': {
    wash: 'radial-gradient(circle at 18% 10%, rgba(156, 206, 202, 0.38) 0%, transparent 46%), radial-gradient(circle at 84% 16%, rgba(208, 228, 224, 0.48) 0%, transparent 48%), linear-gradient(168deg, #E8F2F1 0%, #F4F8F7 50%, #E7EFEF 100%)',
    leftFrondA: '#649694',
    leftFrondB: '#8BB9B4',
    rightFrondA: '#709F9D',
    rightFrondB: '#A4BEBA',
    stem: '#5C7E80',
    bottomMist: 'linear-gradient(0deg, rgba(114, 158, 158, 0.14) 0%, transparent 100%)',
    veil: 'radial-gradient(ellipse 84% 78% at 50% 44%, rgba(255, 255, 255, 0.72) 0%, rgba(242, 248, 248, 0.36) 72%, rgba(232, 242, 242, 0.14) 100%)',
    moteWarm: 'radial-gradient(circle, rgba(255,255,255,0.95) 0%, rgba(186,226,224,0.38) 48%, rgba(255,255,255,0) 74%)',
    moteCool: 'radial-gradient(circle, rgba(224,248,246,0.92) 0%, rgba(140,198,196,0.32) 48%, rgba(224,248,246,0) 74%)',
  },
  'rosewood-dusk': {
    wash: 'radial-gradient(circle at 16% 12%, rgba(154, 86, 114, 0.32) 0%, transparent 46%), radial-gradient(circle at 86% 18%, rgba(196, 134, 124, 0.24) 0%, transparent 48%), linear-gradient(180deg, #1E1620 0%, #271C28 52%, #2C2026 100%)',
    leftFrondA: '#5A3A4E',
    leftFrondB: '#7A4D62',
    rightFrondA: '#684155',
    rightFrondB: '#8C5B66',
    stem: '#A87982',
    bottomMist: 'linear-gradient(0deg, rgba(64, 38, 48, 0.56) 0%, transparent 100%)',
    veil: 'radial-gradient(ellipse 78% 72% at 50% 44%, rgba(35, 26, 36, 0.42) 0%, rgba(35, 26, 36, 0.14) 100%)',
    moteWarm: 'radial-gradient(circle, rgba(255,232,228,0.88) 0%, rgba(236,160,171,0.28) 48%, rgba(236,160,171,0) 74%)',
    moteCool: 'radial-gradient(circle, rgba(255,244,218,0.82) 0%, rgba(230,194,142,0.24) 48%, rgba(230,194,142,0) 74%)',
  },
  'warm-sandstone': {
    wash: 'radial-gradient(circle at 16% 10%, rgba(234, 198, 146, 0.42) 0%, transparent 46%), radial-gradient(circle at 86% 14%, rgba(212, 162, 114, 0.34) 0%, transparent 46%), linear-gradient(166deg, #F8EFE1 0%, #FBF5EC 50%, #F1E3CF 100%)',
    leftFrondA: '#B88954',
    leftFrondB: '#D2A876',
    rightFrondA: '#A97848',
    rightFrondB: '#C89B6C',
    stem: '#8C5E36',
    bottomMist: 'linear-gradient(0deg, rgba(176, 126, 82, 0.16) 0%, transparent 100%)',
    veil: 'radial-gradient(ellipse 84% 78% at 50% 44%, rgba(255, 252, 246, 0.72) 0%, rgba(250, 242, 230, 0.38) 72%, rgba(242, 230, 212, 0.14) 100%)',
    moteWarm: 'radial-gradient(circle, rgba(255,248,224,0.95) 0%, rgba(232,188,122,0.38) 48%, rgba(255,248,224,0) 74%)',
    moteCool: 'radial-gradient(circle, rgba(255,242,216,0.9) 0%, rgba(212,168,116,0.3) 48%, rgba(255,242,216,0) 74%)',
  },
};

export const StarfallNightAtmosphere: React.FC<StarfallNightAtmosphereProps> = React.memo(({
  preset,
}) => {
  const palette = THEME_ATMOSPHERES[preset.id] ?? THEME_ATMOSPHERES['emerald-jungle'];

  return (
    <div
      aria-hidden="true"
      data-testid="jungle-atmosphere"
      data-theme-preset={preset.id}
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    >
      {/* 1. Cohesive Theme Gradient Wash */}
      <div
        className="absolute inset-0 transition-opacity duration-500"
        style={{ background: palette.wash }}
      />

      {/* 2. Top-Left Botanical Canopy Foliage Silhouette */}
      <svg
        viewBox="0 0 360 220"
        width="360"
        height="220"
        className="absolute -top-6 -left-8 w-[240px] sm:w-[340px] lg:w-[420px] h-auto opacity-55 dark:opacity-35"
        fill="none"
      >
        <path
          d="M-12 0 C65 18, 128 62, 178 134 C118 118, 56 122, -12 162 Z"
          fill={palette.leftFrondA}
          fillOpacity="0.38"
        />
        <path
          d="M12 -10 C98 4, 186 22, 256 78 C186 78, 112 72, 34 94 C64 46, 48 16, 12 -10 Z"
          fill={palette.leftFrondB}
          fillOpacity="0.34"
        />
        <path
          d="M-8 14 C48 48, 86 92, 116 144"
          stroke={palette.stem}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeOpacity="0.45"
        />
        <path
          d="M78 0 C134 14, 188 34, 240 62"
          stroke={palette.stem}
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeOpacity="0.38"
        />
      </svg>

      {/* 3. Top-Right Botanical Branch Framing */}
      <svg
        viewBox="0 0 360 220"
        width="360"
        height="220"
        className="absolute -top-6 -right-8 w-[240px] sm:w-[340px] lg:w-[420px] h-auto opacity-50 dark:opacity-32 scale-x-[-1]"
        fill="none"
      >
        <path
          d="M-12 0 C65 18, 128 62, 178 134 C118 118, 56 122, -12 162 Z"
          fill={palette.rightFrondA}
          fillOpacity="0.36"
        />
        <path
          d="M20 -8 C108 10, 198 30, 272 86 C198 84, 122 76, 42 98 C72 52, 54 18, 20 -8 Z"
          fill={palette.rightFrondB}
          fillOpacity="0.26"
        />
        <path
          d="M-6 12 C56 50, 96 98, 126 148"
          stroke={palette.stem}
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeOpacity="0.42"
        />
      </svg>

      {/* 4. Bottom Botanical Mist */}
      <div
        className="absolute inset-x-0 bottom-0 h-44"
        style={{ background: palette.bottomMist }}
      />

      {/* 5. Translucent Readability Veil Keeping Macro Soap Photography Crisp */}
      <div
        className="absolute inset-0"
        style={{ background: palette.veil }}
      />

      {/* 6. Pure GPU-Composited Sparkling Sunlight Motes */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {SUNLIGHT_MOTES.map((mote, idx) => (
          <span
            key={idx}
            className="jungle-mote absolute rounded-full"
            style={{
              left: mote.left,
              top: mote.top,
              width: `${mote.size}px`,
              height: `${mote.size}px`,
              animationDelay: mote.delay,
              animationDuration: mote.duration,
              background: mote.warm ? palette.moteWarm : palette.moteCool,
            }}
          />
        ))}
      </div>
    </div>
  );
});

StarfallNightAtmosphere.displayName = 'StarfallNightAtmosphere';
