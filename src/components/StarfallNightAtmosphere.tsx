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

/**
 * Lightweight, zero-TBT sunlit tropical jungle backdrop with greenish & earthy brown hues,
 * layered vector canopy foliage framing, pure GPU-composited CSS sparkling light motes,
 * and a translucent warm-cream content veil so macro soap photography stays crisp.
 * Zero JavaScript animation loops on the main thread; respects prefers-reduced-motion.
 */
export const StarfallNightAtmosphere: React.FC<StarfallNightAtmosphereProps> = React.memo(({
  preset,
}) => {
  const isTwilight = preset.mode === 'twilight';

  return (
    <div
      aria-hidden="true"
      data-testid="jungle-atmosphere"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    >
      {/* 1. Joyful Sunlit Greenish & Earthy-Brown Jungle Gradient Wash */}
      <div
        className="absolute inset-0 transition-opacity duration-500"
        style={{
          background: isTwilight
            ? 'radial-gradient(circle at 16% 12%, rgba(86, 128, 92, 0.34) 0%, transparent 45%), radial-gradient(circle at 86% 18%, rgba(145, 114, 76, 0.28) 0%, transparent 48%), linear-gradient(180deg, #1E2720 0%, #242E24 52%, #29231B 100%)'
            : 'radial-gradient(circle at 14% 8%, rgba(164, 212, 128, 0.42) 0%, transparent 42%), radial-gradient(circle at 88% 12%, rgba(239, 213, 152, 0.44) 0%, transparent 44%), radial-gradient(circle at 50% 96%, rgba(176, 134, 92, 0.26) 0%, transparent 50%), linear-gradient(165deg, #EEF6E5 0%, #F7F4E8 46%, #EFE6D5 100%)',
        }}
      />

      {/* 2. Top-Left Sunlit Canopy Foliage Silhouette */}
      <svg
        viewBox="0 0 360 220"
        width="360"
        height="220"
        className="absolute -top-6 -left-8 w-[240px] sm:w-[340px] lg:w-[420px] h-auto opacity-55 dark:opacity-30"
        fill="none"
      >
        <path
          d="M-12 0 C65 18, 128 62, 178 134 C118 118, 56 122, -12 162 Z"
          fill={isTwilight ? '#395A42' : '#7BA86A'}
          fillOpacity="0.38"
        />
        <path
          d="M12 -10 C98 4, 186 22, 256 78 C186 78, 112 72, 34 94 C64 46, 48 16, 12 -10 Z"
          fill={isTwilight ? '#4F7755' : '#96BF7A'}
          fillOpacity="0.34"
        />
        <path
          d="M-8 14 C48 48, 86 92, 116 144"
          stroke={isTwilight ? '#8D7452' : '#8C6B48'}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeOpacity="0.45"
        />
        <path
          d="M78 0 C134 14, 188 34, 240 62"
          stroke={isTwilight ? '#8D7452' : '#8C6B48'}
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeOpacity="0.38"
        />
      </svg>

      {/* 3. Top-Right Earthy Branch & Botanical Frond Framing */}
      <svg
        viewBox="0 0 360 220"
        width="360"
        height="220"
        className="absolute -top-6 -right-8 w-[240px] sm:w-[340px] lg:w-[420px] h-auto opacity-50 dark:opacity-28 scale-x-[-1]"
        fill="none"
      >
        <path
          d="M-12 0 C65 18, 128 62, 178 134 C118 118, 56 122, -12 162 Z"
          fill={isTwilight ? '#4B6E4F' : '#84B16E'}
          fillOpacity="0.36"
        />
        <path
          d="M20 -8 C108 10, 198 30, 272 86 C198 84, 122 76, 42 98 C72 52, 54 18, 20 -8 Z"
          fill={isTwilight ? '#6E5A3E' : '#B48D60'}
          fillOpacity="0.24"
        />
        <path
          d="M-6 12 C56 50, 96 98, 126 148"
          stroke={isTwilight ? '#9B7D56' : '#8C6B48'}
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeOpacity="0.42"
        />
      </svg>

      {/* 4. Bottom Earthy Terracotta-Bark & Moss Mist Framing */}
      <div
        className="absolute inset-x-0 bottom-0 h-44"
        style={{
          background: isTwilight
            ? 'linear-gradient(0deg, rgba(46, 36, 26, 0.52) 0%, transparent 100%)'
            : 'linear-gradient(0deg, rgba(164, 130, 92, 0.16) 0%, rgba(132, 172, 106, 0.08) 48%, transparent 100%)',
        }}
      />

      {/* 5. Translucent Warm-Cream Readability Veil Keeping Macro Soap Photography Crisp */}
      <div
        className="absolute inset-0"
        style={{
          background: isTwilight
            ? 'radial-gradient(ellipse 78% 72% at 50% 44%, rgba(28, 34, 29, 0.42) 0%, rgba(28, 34, 29, 0.14) 100%)'
            : 'radial-gradient(ellipse 84% 78% at 50% 44%, rgba(255, 251, 243, 0.72) 0%, rgba(250, 246, 236, 0.36) 72%, rgba(244, 239, 224, 0.14) 100%)',
        }}
      />

      {/* 6. Pure GPU-Composited Sparkling Sunlight Motes (Zero JS RAF Loop) */}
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
              background: isTwilight
                ? 'radial-gradient(circle, rgba(255,244,208,0.85) 0%, rgba(230,197,137,0) 72%)'
                : mote.warm
                  ? 'radial-gradient(circle, rgba(255,250,220,0.95) 0%, rgba(244,214,132,0.38) 48%, rgba(255,250,220,0) 74%)'
                  : 'radial-gradient(circle, rgba(236,255,222,0.92) 0%, rgba(168,214,138,0.32) 48%, rgba(236,255,222,0) 74%)',
            }}
          />
        ))}
      </div>
    </div>
  );
});

StarfallNightAtmosphere.displayName = 'StarfallNightAtmosphere';
