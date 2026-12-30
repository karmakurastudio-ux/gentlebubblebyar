import React from 'react';
import { DreamPresetId } from '../data/palette';

interface TropicalWildlifeLayerProps {
  presetId: DreamPresetId;
}

const PARROT_PALETTES: Record<
  DreamPresetId,
  { wing: string; chest: string; tail: string; beak: string; leaf: string }
> = {
  'emerald-jungle': {
    wing: '#2F7D4E',
    chest: '#F1C55D',
    tail: '#1E5B3B',
    beak: '#A56332',
    leaf: '#6FA364',
  },
  'morning-mist': {
    wing: '#367A80',
    chest: '#DCEEEB',
    tail: '#22595E',
    beak: '#9A6D49',
    leaf: '#76ABA6',
  },
  'rosewood-dusk': {
    wing: '#D98696',
    chest: '#F6DFC2',
    tail: '#8E495C',
    beak: '#D6A366',
    leaf: '#8E5A6C',
  },
  'warm-sandstone': {
    wing: '#B06A33',
    chest: '#F5D594',
    tail: '#7D4720',
    beak: '#6E4528',
    leaf: '#92A86A',
  },
};

/**
 * Non-blocking animated tropical birds & emerald/gold parrots that softly glide
 * along outer screen edges and perch along subtle botanical frames without ever
 * covering text, buttons, or prices. Strictly pointer-events: none and
 * respects prefers-reduced-motion via CSS.
 */
export const TropicalWildlifeLayer: React.FC<TropicalWildlifeLayerProps> = React.memo(({
  presetId,
}) => {
  const colors = PARROT_PALETTES[presetId] ?? PARROT_PALETTES['emerald-jungle'];

  return (
    <div
      aria-hidden="true"
      data-testid="tropical-wildlife-layer"
      className="pointer-events-none fixed inset-0 z-[5] overflow-hidden select-none"
    >
      {/* Gliding Tropical Parrot across upper sky edge (never blocks header or main content) */}
      <div className="tropical-bird-glide-top hidden md:block absolute top-[62px] left-0 w-12 h-9 opacity-85">
        <svg viewBox="0 0 96 72" width="48" height="36" fill="none" className="w-full h-full">
          <path d="M8 42 C18 38, 30 40, 38 46 C26 50, 14 48, 8 42 Z" fill={colors.tail} />
          <ellipse cx="50" cy="40" rx="18" ry="11" fill={colors.chest} />
          <g className="tropical-wing-flap">
            <path d="M36 36 C44 12, 62 12, 66 35 C56 39, 44 40, 36 36 Z" fill={colors.wing} />
          </g>
          <circle cx="67" cy="31" r="8" fill={colors.wing} />
          <path d="M74 29 C79 30, 82 33, 79 36 C76 35, 74 34, 73 33 Z" fill={colors.beak} />
          <circle cx="69.5" cy="29.5" r="1.6" fill="#FFFDF8" />
          <circle cx="70" cy="29.5" r="0.85" fill="#1D221C" />
        </svg>
      </div>

      {/* Gentle Second Sunbird Gliding along outer right margin */}
      <div className="tropical-bird-glide-side hidden xl:block absolute top-[34%] right-3 w-11 h-8 opacity-75">
        <svg viewBox="0 0 88 64" width="44" height="32" fill="none" className="w-full h-full scale-x-[-1]">
          <path d="M10 38 C19 33, 28 34, 34 40 C24 44, 15 43, 10 38 Z" fill={colors.tail} />
          <ellipse cx="46" cy="36" rx="15" ry="9.5" fill={colors.chest} />
          <g className="tropical-wing-flap-slow">
            <path d="M35 33 C42 15, 56 16, 60 32 C51 35, 42 36, 35 33 Z" fill={colors.wing} />
          </g>
          <circle cx="60" cy="28" r="7" fill={colors.wing} />
          <path d="M66 26.5 L75 29 L66 30.8 Z" fill={colors.beak} />
          <circle cx="62" cy="27" r="1.3" fill="#FFFDF8" />
          <circle cx="62.4" cy="27" r="0.7" fill="#1D221C" />
        </svg>
      </div>

      {/* Perched Tropical Parrot resting peacefully on bottom-left botanical twig */}
      <div className="tropical-parrot-perch hidden lg:block fixed bottom-12 left-3 w-16 h-16 opacity-80">
        <svg viewBox="0 0 110 110" width="64" height="64" fill="none" className="w-full h-full">
          {/* Leafy corner perch twig */}
          <path
            d="M4 88 C28 84, 58 81, 96 74"
            stroke="#7A5A3A"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <path d="M74 78 C84 68, 98 68, 104 75 C95 82, 83 84, 74 78 Z" fill={colors.leaf} fillOpacity="0.82" />
          {/* Long parrot tail */}
          <path d="M40 72 C32 88, 24 98, 20 106 C30 98, 42 88, 48 74 Z" fill={colors.tail} />
          {/* Body */}
          <ellipse cx="52" cy="60" rx="14" ry="19" transform="rotate(14 52 60)" fill={colors.chest} />
          {/* Folded Emerald Wing */}
          <path
            d="M42 52 C47 44, 58 46, 61 58 C58 69, 48 74, 41 69 C39 62, 39 56, 42 52 Z"
            fill={colors.wing}
          />
          {/* Head & Curved Parrot Beak */}
          <circle cx="59" cy="39" r="10.5" fill={colors.wing} />
          <path d="M68 35 C75 36, 78 41, 74 46 C71 43, 69 42, 67 42 Z" fill={colors.beak} />
          <circle cx="62" cy="37" r="2" fill="#FFFDF8" />
          <circle cx="62.5" cy="37" r="1" fill="#1D221C" />
        </svg>
      </div>
    </div>
  );
});

TropicalWildlifeLayer.displayName = 'TropicalWildlifeLayer';

/**
 * Compact decorative perched bird for section frame corners (e.g. Guestbook header corner).
 */
export const CornerPerchedBird: React.FC<{ accentHex: string; className?: string }> = React.memo(
  ({ accentHex, className = '' }) => (
    <span
      aria-hidden="true"
      className={`pointer-events-none select-none inline-flex items-center justify-center tropical-parrot-perch ${className}`}
    >
      <svg viewBox="0 0 72 56" width="38" height="30" fill="none" className="w-full h-full">
        <path d="M6 48 C24 46, 46 44, 66 40" stroke="#856241" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M12 37 C20 34, 27 36, 32 40 C23 44, 15 43, 12 37 Z" fill={accentHex} fillOpacity="0.85" />
        <ellipse cx="40" cy="34" rx="13" ry="10" fill="#F2C86B" />
        <path d="M30 31 C36 22, 48 23, 52 31 C45 35, 36 35, 30 31 Z" fill={accentHex} />
        <circle cx="51" cy="24" r="6.8" fill={accentHex} />
        <path d="M57 22.5 C62 23.5, 64 26.5, 61 28.5 C59 27, 57.5 26.5, 56.5 26.5 Z" fill="#A56332" />
        <circle cx="53" cy="23" r="1.4" fill="#FFFDF8" />
        <circle cx="53.3" cy="23" r="0.7" fill="#1E241C" />
      </svg>
    </span>
  ),
);

CornerPerchedBird.displayName = 'CornerPerchedBird';
