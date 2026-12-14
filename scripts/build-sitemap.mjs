/**
 * Writes dist/sitemap.xml after the build: one <url> per built page, taken
 * from the page's own <link rel="canonical">, so the sitemap cannot list a
 * URL the page itself disowns. Pages marked noindex (the styleguide, the
 * filtered /projects views) and pages without a canonical (the 404, redirect
 * stubs) are left out. robots.txt points crawlers here.
 */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = fileURLToPath(new URL('../dist/', import.meta.url));

const htmlFiles = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return htmlFiles(path);
    return entry.name.endsWith('.html') ? [path] : [];
  });

const escapeXml = (text) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

const urls = htmlFiles(dist)
  .flatMap((file) => {
    const html = readFileSync(file, 'utf8');
    if (/<meta name="robots" content="[^"]*noindex/i.test(html)) return [];
    const canonical = /<link rel="canonical" href="([^"]+)"/i.exec(html)?.[1];
    if (canonical === undefined) return [];
    return [canonical.replaceAll('&amp;', '&')];
  })
  .sort();

if (urls.length === 0) throw new Error('build-sitemap: no indexable pages found in dist/');
if (new Set(urls).size !== urls.length) throw new Error('build-sitemap: two pages share a canonical URL');

const xml = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...urls.map((url) => `  <url><loc>${escapeXml(url)}</loc></url>`),
  '</urlset>',
  '',
].join('\n');

const out = join(dist, 'sitemap.xml');
writeFileSync(out, xml);
console.log(`build-sitemap: ${relative(process.cwd(), out)} (${urls.length} URLs)`);
