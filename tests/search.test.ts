/**
 * Search-engine surface: the sitemap, robots.txt, and the hub's schema.org
 * data. Reads the built site in dist/.
 */
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import { profile } from '../src/content/profile.ts';
import { decode, dist, skip } from './dist-helpers.ts';

const root = fileURLToPath(dist);
const htmlFiles = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return htmlFiles(path);
    return entry.name.endsWith('.html') ? [path] : [];
  });

describe('search engines', { skip }, () => {
  const sitemap = skip ? '' : readFileSync(join(root, 'sitemap.xml'), 'utf8');
  const listed = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);

  it('lists every indexable page in the sitemap, and no noindex page', () => {
    assert.ok(listed.includes('https://chadmaddela.github.io/'));
    for (const file of htmlFiles(root)) {
      const html = readFileSync(file, 'utf8');
      const canonical = /<link rel="canonical" href="([^"]+)"/.exec(html)?.[1];
      if (canonical === undefined) continue;
      const noindex = /<meta name="robots" content="[^"]*noindex/.test(html);
      assert.equal(listed.includes(canonical), !noindex, `${file}: sitemap listing should be ${!noindex}`);
    }
    for (const url of listed) assert.match(url ?? '', /^https:\/\/chadmaddela\.github\.io\//);
  });

  it('points robots.txt at the sitemap', () => {
    const robots = readFileSync(join(root, 'robots.txt'), 'utf8');
    assert.match(robots, /^Sitemap: https:\/\/chadmaddela\.github\.io\/sitemap\.xml$/m);
    assert.doesNotMatch(robots, /^Disallow: \/\s*$/m);
  });

  it('gives the hub its search description, in the head only', () => {
    const html = readFileSync(join(root, 'index.html'), 'utf8');
    const expected = profile[0]?.searchDescription;
    assert.ok(expected);
    const meta = /<meta name="description" content="([^"]*)"/.exec(html)?.[1];
    assert.equal(decode(meta ?? ''), expected);
    const main = /<main\b[\s\S]*<\/main>/.exec(html)?.[0] ?? '';
    assert.ok(!decode(main).includes(expected), 'the search description must not be shown on the page');
  });

  it('carries the Google Search Console verification tag on the hub', () => {
    const html = readFileSync(join(root, 'index.html'), 'utf8');
    assert.match(html, /<meta name="google-site-verification" content="C2OuQse58mbE0FOTXJ6LLm365sxitIKE3KUUZ5SVAKA"/);
  });

  it('gives About, Contact and Projects their descriptions, in the head only', () => {
    const descriptions = profile[0]?.pageDescriptions;
    assert.ok(descriptions);
    for (const [page, expected] of Object.entries(descriptions)) {
      const html = readFileSync(join(root, page, 'index.html'), 'utf8');
      const meta = /<meta name="description" content="([^"]*)"/.exec(html)?.[1];
      assert.equal(decode(meta ?? ''), expected, `/${page}/ meta description`);
      const og = /<meta property="og:description" content="([^"]*)"/.exec(html)?.[1];
      assert.equal(decode(og ?? ''), expected, `/${page}/ og:description`);
    }
  });

  it('describes Chad on the hub as a schema.org Person, from the profile only', () => {
    const html = readFileSync(join(root, 'index.html'), 'utf8');
    const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
    assert.equal(blocks.length, 1);
    const graph = (JSON.parse(blocks[0]?.[1] ?? '') as { '@graph': Record<string, unknown>[] })['@graph'];
    const person = graph.find((node) => node['@type'] === 'Person');
    assert.ok(person);
    const p = profile[0];
    assert.ok(p);
    assert.equal(person['name'], p.name.plain);
    assert.deepEqual(person['alternateName'], [...new Set([p.name.full, p.authorName])]);
    assert.deepEqual(person['sameAs'], p.socials.map((s) => s.url));
    assert.deepEqual(person['jobTitle'], p.intents.map((i) => i.label));
    // No contact details: no email, phone or work address in the data block.
    assert.doesNotMatch(blocks[0]?.[1] ?? '', /"email"|"telephone"|gmail\.com|tel:|accenture\.com/i);
  });
});
