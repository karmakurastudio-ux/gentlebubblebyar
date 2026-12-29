import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import { extractAssetStem, getResponsiveMacroMedia } from './responsiveMedia';

describe('responsiveMedia AVIF/WebP resolver', () => {
  it('resolves Vite dev and production hashed soap image paths to AVIF and WebP srcsets', () => {
    const devMedia = getResponsiveMacroMedia(
      '/src/assets/images/tall_coconut_pearl_1794830255446.jpg',
    );
    assert.ok(devMedia);
    assert.equal(devMedia.stem, 'tall_coconut_pearl_1794830255446');
    assert.match(devMedia.avifSrcSet, /480w\.avif 480w.*960w\.avif 960w/);
    assert.match(devMedia.webpSrcSet, /480w\.webp 480w.*960w\.webp 960w/);

    const prodMedia = getResponsiveMacroMedia(
      '/assets/tall_espresso_noir_1794830230537-Dk91Lx2A.jpg?v=2',
    );
    assert.ok(prodMedia);
    assert.equal(prodMedia.stem, 'tall_espresso_noir_1794830230537');
  });

  it('returns null for data URIs or non-macro images without optimized assets', () => {
    assert.equal(extractAssetStem('data:image/png;base64,abc'), null);
    assert.equal(getResponsiveMacroMedia('/unknown-photo.jpg'), null);
  });

  it('verifies generated AVIF and WebP files exist on disk for top hero soaps', () => {
    const publicDir = path.resolve(process.cwd(), 'public', 'optimized-media');
    for (const stem of [
      'tall_coconut_pearl_1794830255446',
      'tall_espresso_noir_1794830230537',
      'duo_alphonso_mango_bright_1795424502037',
    ]) {
      assert.ok(fs.existsSync(path.join(publicDir, `${stem}-480w.avif`)));
      assert.ok(fs.existsSync(path.join(publicDir, `${stem}-960w.avif`)));
      assert.ok(fs.existsSync(path.join(publicDir, `${stem}-480w.webp`)));
      assert.ok(fs.existsSync(path.join(publicDir, `${stem}-960w.webp`)));
    }
  });
});
