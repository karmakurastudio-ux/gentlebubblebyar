import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const PUBLIC_DIR = path.join(ROOT, 'public');

test('all required Google, Bing, social preview, icon, and AI/LLM SEO files exist in public/', () => {
  const requiredFiles = [
    'favicon.ico',
    'favicon.svg',
    'favicon-16x16.png',
    'favicon-32x32.png',
    'favicon-48x48.png',
    'favicon-96x96.png',
    'apple-touch-icon.png',
    'icon-192.png',
    'icon-512.png',
    'mstile-150x150.png',
    'og-preview.jpg',
    'twitter-preview.jpg',
    'site.webmanifest',
    'browserconfig.xml',
    'robots.txt',
    'sitemap-index.xml',
    'sitemap.xml',
    'image-sitemap.xml',
    'llms.txt',
    'llms-full.txt',
    'ai-summary.json',
    'feed.xml',
    'humans.txt',
    '.well-known/security.txt',
    'gb74a9c2e8f1403b9d6e2a5c8f104d7b.txt',
    'ads.txt',
  ];

  for (const rel of requiredFiles) {
    const full = path.join(PUBLIC_DIR, rel);
    assert.equal(fs.existsSync(full), true, `Missing required public SEO asset: ${rel}`);
    assert.ok(fs.statSync(full).size > 0, `Public SEO asset is empty: ${rel}`);
  }
});

test('robots.txt allows Google, Bing, social previews, and AI bots and declares all sitemaps', () => {
  const robots = fs.readFileSync(path.join(PUBLIC_DIR, 'robots.txt'), 'utf-8');
  for (const token of [
    'Googlebot',
    'Googlebot-Image',
    'Bingbot',
    'OAI-SearchBot',
    'GPTBot',
    'PerplexityBot',
    'ClaudeBot',
    'Google-Extended',
    'Sitemap: https://gentlebubblebyar.com/sitemap-index.xml',
    'Sitemap: https://gentlebubblebyar.com/sitemap.xml',
    'Sitemap: https://gentlebubblebyar.com/image-sitemap.xml',
    'Disallow: /api/',
  ]) {
    assert.ok(robots.includes(token), `robots.txt missing directive: ${token}`);
  }
});

test('site.webmanifest and ai-summary.json are valid JSON with verified icon paths', () => {
  const manifest = JSON.parse(
    fs.readFileSync(path.join(PUBLIC_DIR, 'site.webmanifest'), 'utf-8'),
  ) as { icons: Array<{ src: string }> };
  assert.ok(Array.isArray(manifest.icons) && manifest.icons.length >= 4);
  for (const icon of manifest.icons) {
    const rel = icon.src.replace(/^\//, '');
    assert.equal(fs.existsSync(path.join(PUBLIC_DIR, rel)), true, `Manifest icon missing: ${rel}`);
  }

  const aiSummary = JSON.parse(
    fs.readFileSync(path.join(PUBLIC_DIR, 'ai-summary.json'), 'utf-8'),
  ) as { icon: string; ogPreview: string; collections: Array<{ heroImage: string }> };
  assert.equal(aiSummary.icon, 'https://gentlebubblebyar.com/icon-512.png');
  assert.equal(aiSummary.ogPreview, 'https://gentlebubblebyar.com/og-preview.jpg');
  for (const col of aiSummary.collections) {
    const rel = col.heroImage.replace(/^https:\/\/gentlebubblebyar\.com\//, '');
    assert.equal(
      fs.existsSync(path.join(PUBLIC_DIR, rel)),
      true,
      `ai-summary heroImage missing in public/: ${rel}`,
    );
  }
});

test('index.html has valid Schema.org JSON-LD (Organization + Product), concise title/meta, complete icons, and visible initial HTML copy inside #root', () => {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf-8');
  assert.ok(html.includes('name="bingbot"'), 'index.html missing bingbot meta');
  assert.ok(html.includes('rel="manifest" href="/site.webmanifest"'), 'index.html missing webmanifest');
  assert.ok(html.includes('href="/favicon.ico"'), 'index.html missing favicon.ico');
  assert.ok(html.includes('href="/favicon.svg"'), 'index.html missing favicon.svg');
  assert.ok(html.includes('href="/favicon-16x16.png"'), 'index.html missing favicon-16x16.png');
  assert.ok(html.includes('href="/favicon-48x48.png"'), 'index.html missing favicon-48x48.png');
  assert.ok(html.includes('href="/icon-192.png"'), 'index.html missing icon-192.png');
  assert.ok(html.includes('href="/icon-512.png"'), 'index.html missing icon-512.png');
  assert.ok(html.includes('href="/apple-touch-icon.png"'), 'index.html missing apple-touch-icon');
  assert.ok(html.includes('https://gentlebubblebyar.com/og-preview.jpg'), 'index.html missing og-preview.jpg');
  assert.ok(html.includes('https://gentlebubblebyar.com/twitter-preview.jpg'), 'index.html missing twitter-preview.jpg');
  assert.ok(html.includes('hreflang="th"') && html.includes('hreflang="en"'), 'index.html missing hreflang');

  // Verify concise, non-truncated <title> and <meta name="description">
  const titleMatch = html.match(/<title>([^<]+)<\/title>/);
  assert.ok(titleMatch, 'Missing <title> tag');
  const decodedTitle = titleMatch[1].replace(/&amp;/g, '&').trim();
  assert.ok(decodedTitle.includes('GentleBubble by AR'), 'Title must include brand name');
  assert.ok(decodedTitle.length >= 30 && decodedTitle.length <= 65, `Title length out of optimal range (30-65): ${decodedTitle.length}`);

  const descMatch = html.match(/<meta\s+name="description"\s+content="([^"]+)"/s);
  assert.ok(descMatch, 'Missing meta description');
  const decodedDesc = descMatch[1].replace(/&amp;/g, '&').trim();
  assert.ok(decodedDesc.length >= 115 && decodedDesc.length <= 165, `Meta description length out of optimal range (115-165): ${decodedDesc.length}`);
  assert.ok(decodedDesc.includes('24K gold botanical scrub soaps'), 'Description should mention 24K gold botanical scrub soaps');
  assert.ok(decodedDesc.includes('whipped butter bars'), 'Description should mention whipped butter bars');
  assert.ok(decodedDesc.includes('mineral & vitamin bath bombs'), 'Description should mention mineral & vitamin bath bombs');
  assert.ok(!html.includes('50/50'), 'index.html must not contain internal 50/50 build-spec phrasing');

  // Verify visible initial HTML inside #root (not empty div + noscript only)
  const rootMatch = html.match(/<div id="root">([\s\S]*?)<\/div>\s*<script type="module"/);
  assert.ok(rootMatch, 'Missing pre-rendered initial HTML content inside <div id="root">');
  const rootHtml = rootMatch[1];
  assert.ok(rootHtml.includes('<h1'), 'Initial #root HTML must contain a visible <h1> heading');
  assert.ok(rootHtml.includes('GentleBubble by AR'), 'Initial #root HTML must include real brand name');
  assert.ok(rootHtml.includes('24K Gold Botanical Soaps'), 'Initial #root HTML must include 24K gold botanical soaps');
  assert.ok(rootHtml.includes('Whipped Butter'), 'Initial #root HTML must include whipped butter bars');
  assert.ok(rootHtml.includes('Mineral &amp; Vitamin Bath Bomb'), 'Initial #root HTML must include mineral & vitamin bath bombs');
  assert.ok(!rootHtml.includes('display:none') && !rootHtml.includes('display: none'), 'Initial #root HTML must stay visible, not hidden');

  const ldMatch = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  assert.ok(ldMatch, 'Missing JSON-LD script block in index.html');
  const ld = JSON.parse(ldMatch[1]) as { '@graph': Array<Record<string, unknown>> };
  const types = new Set(ld['@graph'].map((n) => String(n['@type'])));
  for (const requiredType of [
    'Organization',
    'Store',
    'WebSite',
    'BreadcrumbList',
    'MerchantReturnPolicy',
    'OfferShippingDetails',
    'Product',
    'ItemList',
    'FAQPage',
  ]) {
    assert.ok(types.has(requiredType), `JSON-LD missing @type: ${requiredType}`);
  }
  // Ensure no unverified hardcoded aggregateRating or deprecated SearchAction
  assert.ok(!ldMatch[1].includes('"aggregateRating"'), 'JSON-LD must not contain unverified hardcoded aggregateRating');
  assert.ok(!ldMatch[1].includes('"SearchAction"'), 'JSON-LD should not contain broken category SearchAction');
});

test('every image referenced in sitemap.xml, image-sitemap.xml, feed.xml, and SeoHeadSync.tsx exists in public/', () => {
  const filesToScan = [
    path.join(PUBLIC_DIR, 'sitemap.xml'),
    path.join(PUBLIC_DIR, 'image-sitemap.xml'),
    path.join(PUBLIC_DIR, 'feed.xml'),
    path.join(ROOT, 'src/components/SeoHeadSync.tsx'),
  ];

  const regex = /(?:https:\/\/gentlebubblebyar\.com)?(\/(?:gallery-photos\/[a-zA-Z0-9_.-]+\.jpg|og-preview\.jpg|twitter-preview\.jpg|icon-512\.png))/g;
  const checked = new Set<string>();

  for (const filePath of filesToScan) {
    const text = fs.readFileSync(filePath, 'utf-8');
    let match: RegExpExecArray | null;
    while ((match = regex.exec(text)) !== null) {
      const rel = match[1].replace(/^\//, '');
      checked.add(rel);
      assert.equal(
        fs.existsSync(path.join(PUBLIC_DIR, rel)),
        true,
        `Broken image ref "${rel}" in ${path.basename(filePath)}`,
      );
    }
  }
  assert.ok(checked.size >= 20, `Expected >=20 verified SEO image references, got ${checked.size}`);
});
