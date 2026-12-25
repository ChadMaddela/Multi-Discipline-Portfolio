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

  it('serves each preview image at 1200x627', async () => {
    const images = new Set(pages.map(({ html }) => meta(html, 'og:image') ?? ''));
    for (const url of images) {
      const path = join(root, decodeURIComponent(new URL(url).pathname));
      assert.ok(existsSync(path), `${url} is not in dist/`);
      const { width, height, format } = await sharp(path).metadata();
      assert.deepEqual({ width, height, format }, { width: 1200, height: 627, format: 'jpeg' }, url);
    }
  });

  it('previews a case study with its lead image, and the hub with the default card', () => {
    const image = (path: string) => meta(readFileSync(join(root, path), 'utf8'), 'og:image');
    assert.notEqual(image('projects/rcmed/index.html'), image('index.html'));
    assert.equal(image('about/index.html'), image('index.html'));
  });
});
