const OPTIMIZED_MACRO_STEMS = new Set<string>([
  'bright_half_navy_olive_1796177570257',
  'bright_half_peach_mint_1796177569468',
  'bright_half_purple_burgundy_1796177569493',
  'bright_half_turquoise_amber_1796177571009',
  'bright_half_yellow_pink_1796177568959',
  'case_bright_marble_loofah_1794827149643',
  'case_checkered_occasions_loofah_1794827151713',
  'case_dark_marble_loofah_1794827151204',
  'duo_alphonso_mango_bright_1795424502037',
  'duo_deadsea_seaweed_choco_1795424501050',
  'duo_garnet_strawberry_dark_1795424502200',
  'duo_holiday_mango_strawberry_reserve_1795424502675',
  'tall_anchan_sky_1794830258394',
  'tall_avocado_leaf_1794830256762',
  'tall_blue_spirulina_1794830261694',
  'tall_cacao_oat_1794830232343',
  'tall_chai_quartz_1794830234609',
  'tall_champagne_opal_1794830287907',
  'tall_christmas_pine_1794830280305',
  'tall_coconut_pearl_1794830255446',
  'tall_coronation_yolk_1794830281766',
  'tall_coronation_yolk_1794830306488',
  'tall_espresso_noir_1794830230537',
  'tall_halloween_orange_1794830279980',
  'tall_honey_sable_1794830257574',
  'tall_loy_krathong_1794830283622',
  'tall_lunar_mandarin_1794830283892',
  'tall_matcha_sesame_1794830234318',
  'tall_moonmilk_pearl_1794830260492',
  'tall_oatmeal_honey_1794830287666',
  'tall_oolong_carbon_1794830236153',
  'tall_pink_pomegranate_1794830258922',
  'tall_piroctone_aqua_1794830264522',
  'tall_pomegranate_ruby_1794830231208',
  'tall_sambuca_anise_1794830233667',
  'tall_songkran_jasmine_1794830282978',
  'tall_squalane_barrier_1794830263629',
  'tall_stardust_violet_1794830286498',
  'tall_sulfur_salicylic_1794830238291',
  'tall_tiffany_mint_1794830261306',
  'tall_valentine_rose_1794830285499',
  'tall_vetiver_obsidian_1794830238317',
  'tall_volcanic_scrub_1794830237283',
]);

export interface ResponsiveMediaSources {
  stem: string;
  avifSrcSet: string;
  webpSrcSet: string;
  sizes: string;
}

export const DEFAULT_CARD_SIZES =
  '(max-width: 639px) 92vw, (max-width: 1023px) 46vw, (max-width: 1439px) 31vw, 440px';

/**
 * Extracts the unhashed asset stem from Vite dev or production URLs, e.g.:
 * - /src/assets/images/tall_coconut_pearl_1794830255446.jpg
 * - /assets/tall_coconut_pearl_1794830255446-B7xK9pQ2.jpg
 */
export function extractAssetStem(src: string): string | null {
  if (!src || src.startsWith('data:')) return null;
  const cleanPath = src.split(/[?#]/)[0];
  const fileName = cleanPath.split('/').pop() ?? '';
  if (!fileName) return null;

  const withoutExt = fileName.replace(/\.(jpe?g|png|webp|avif)$/i, '');
  if (OPTIMIZED_MACRO_STEMS.has(withoutExt)) {
    return withoutExt;
  }

  // Strip Vite production hash suffix (`-Ab12Cd34` or `_Ab12Cd34`)
  const unhashed = withoutExt.replace(/-[A-Za-z0-9_-]{6,16}$/, '');
  if (OPTIMIZED_MACRO_STEMS.has(unhashed)) {
    return unhashed;
  }

  return null;
}

export function getResponsiveMacroMedia(
  src: string,
  sizes: string = DEFAULT_CARD_SIZES,
): ResponsiveMediaSources | null {
  const stem = extractAssetStem(src);
  if (!stem) return null;

  return {
    stem,
    avifSrcSet: `/optimized-media/${stem}-480w.avif 480w, /optimized-media/${stem}-960w.avif 960w`,
    webpSrcSet: `/optimized-media/${stem}-480w.webp 480w, /optimized-media/${stem}-960w.webp 960w`,
    sizes,
  };
}
