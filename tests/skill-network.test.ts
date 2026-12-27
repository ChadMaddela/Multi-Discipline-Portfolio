/**
 * The hub's skill network (2026-12-28). Its labels must come from content
 * already on the site, never typed in; it is decorative, and it shows its
 * full resting state without JavaScript.
 */
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { credentials } from '../src/content/credentials.ts';
import { domains } from '../src/content/domains.ts';
import { profile } from '../src/content/profile.ts';
import { projects } from '../src/content/projects.ts';
import { research } from '../src/content/research.ts';
import { teaching } from '../src/content/teaching.ts';
import { fields, HEIGHT, quiet, skills, WIDTH } from '../src/content/skill-network.ts';
import { DOMAIN_SLUGS } from '../src/lib/domains.ts';
import { decode, loadPage, skip } from './dist-helpers.ts';

const words = (text: string) => text.toLowerCase().match(/[a-z0-9]+/g) ?? [];
const approved = new Set(words(JSON.stringify([profile, projects, credentials, domains, research, teaching])));

describe('skill network content', () => {
  it('uses only words already in the content layer', () => {
    for (const label of [...skills.map((skill) => skill.label), ...fields.map((field) => field.label), quiet.label]) {
      for (const word of words(label)) assert.ok(approved.has(word), `"${word}" (in "${label}") is not in the site's content`);
    }
  });

  it('has the four focus fields, with engineering as the quiet node', () => {
    assert.deepEqual(
      fields.map((field) => field.domain),
      ['security', 'development', 'teaching', 'research'],
    );
    assert.equal(quiet.domain, 'engineering');
    assert.deepEqual([...fields.map((field) => field.domain), quiet.domain].sort(), [...DOMAIN_SLUGS].sort());
  });

  it('links every skill to a field it has, inside the drawing', () => {
    const known = new Set([...fields.map((field) => field.domain), quiet.domain]);
    for (const skill of skills) {
      assert.ok(skill.fields.length > 0, skill.label);
      for (const domain of skill.fields) assert.ok(known.has(domain), `${skill.label}: ${domain}`);
      assert.ok(skill.x >= 0 && skill.x < WIDTH && skill.y >= 0 && skill.y < HEIGHT, `${skill.label} is outside the drawing`);
    }
  });
});

describe('skill network on the hub', { skip }, () => {
  it('is decorative, shown from xl up, and complete without JavaScript', async () => {
    const { html } = await loadPage('.');
    const figure = /<div class="skill-net[^"]*"[^>]*data-skill-network[\s\S]*?<\/svg>/.exec(html)?.[0];
    assert.ok(figure, 'no skill network on the hub');
    assert.match(figure, /class="skill-net hidden xl:flex"/);
    assert.match(figure, /<svg[^>]*aria-hidden="true"/);
    const text = decode(figure);
    for (const label of [...skills.map((skill) => skill.label), ...fields.map((field) => field.label), quiet.label]) {
      assert.ok(text.includes(label), `${label} is not drawn`);
    }
  });

  it('has a pause button, hidden until the script can run it', async () => {
    const { html } = await loadPage('.');
    const button = /<button[^>]*data-skill-network-pause[^>]*>/.exec(html)?.[0];
    assert.ok(button);
    assert.match(button, /\bhidden\b/);
    assert.match(button, /aria-label="Pause the network animation"/);
  });
});
