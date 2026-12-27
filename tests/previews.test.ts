/**
 * Link previews (LinkedIn, Slack, X): every page with a canonical URL carries
 * Open Graph tags whose image exists in dist/ at 1200x627, as a JPEG. Reads
 * the built site in dist/.
 */
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import sharp from 'sharp';

import { decode, dist, skip } from './dist-helpers.ts';

const root = fileURLToPath(dist);
const SITE = 'https://chadmaddela.github.io';
const htmlFiles = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return htmlFiles(path);
    return entry.name.endsWith('.html') ? [path] : [];
  });
const meta = (html: string, key: string): string | undefined => {
  const value = new RegExp(`<meta (?:property|name)="${key}" content="([^"]*)"`).exec(html)?.[1];
  return value === undefined ? undefined : decode(value);
};

describe('link previews', { skip }, () => {
  const pages = skip
    ? []
    : htmlFiles(root)
        .map((file) => ({ file, html: readFileSync(file, 'utf8') }))
        .filter(({ html }) => html.includes('<link rel="canonical"'));

  it('gives every page a title, URL, image and large card', () => {
    assert.ok(pages.length > 10);
    for (const { file, html } of pages) {
      const canonical = /<link rel="canonical" href="([^"]+)"/.exec(html)?.[1];
      assert.equal(meta(html, 'og:url'), canonical, `${file}: og:url`);
      assert.ok(meta(html, 'og:title'), `${file}: og:title`);
      assert.match(meta(html, 'og:image') ?? '', new RegExp(`^${SITE}/_astro/[^"]+\\.jpg$`), `${file}: og:image`);
      assert.ok(meta(html, 'og:image:alt'), `${file}: og:image:alt`);
      assert.equal(meta(html, 'twitter:card'), 'summary_large_image', `${file}: twitter:card`);
      const description = meta(html, 'description');
      if (description !== undefined) assert.equal(meta(html, 'og:description'), description, `${file}: og:description`);
    }
  });

  it('serves each preview image as a JPEG at 1200:627, its size as declared', async () => {
    const seen = new Set<string>();
    for (const { html } of pages) {
      const url = meta(html, 'og:image') ?? '';
      if (seen.has(url)) continue;
      seen.add(url);
      const path = join(root, decodeURIComponent(new URL(url).pathname));
      assert.ok(existsSync(path), `${url} is not in dist/`);
      const { width = 0, height = 0, format } = await sharp(path).metadata();
      assert.equal(format, 'jpeg', url);
      assert.equal(String(width), meta(html, 'og:image:width'), `${url} width`);
      assert.equal(String(height), meta(html, 'og:image:height'), `${url} height`);
      assert.ok(Math.abs(width / height - 1200 / 627) < 0.02, `${url}: ${width}x${height} is not 1200:627`);
      assert.ok(width >= 400, `${url}: ${width}px is too narrow for a preview`);
    }
    assert.ok([...seen].some((url) => /default\./.test(url)), 'the default card is used somewhere');
  });

  it('previews a case study with its lead image, and the hub with the default card', () => {
    const image = (path: string) => meta(readFileSync(join(root, path), 'utf8'), 'og:image');
    assert.notEqual(image('projects/rcmed/index.html'), image('index.html'));
    assert.equal(image('about/index.html'), image('index.html'));
  });
});
