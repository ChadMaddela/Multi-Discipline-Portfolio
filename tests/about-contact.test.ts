/**
 * /about and /contact (Phase 6), read from the built pages in dist/.
 */
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { describe, it } from 'node:test';

import { credentials } from '../src/content/credentials.ts';
import { domains } from '../src/content/domains.ts';
import { education } from '../src/content/education.ts';
import { experience } from '../src/content/experience.ts';
import { profile } from '../src/content/profile.ts';
import { contactMailto, contactSubject } from '../src/lib/contact.ts';
import { CV_SLUGS, cvFileName } from '../src/lib/cv.ts';
import { CREDENTIAL_GROUPS } from '../src/lib/domains.ts';
import { selectTimeline } from '../src/lib/select.ts';
import { isTodo } from '../src/lib/todo.ts';
import { assertSharedGuards, decode, dist, h1s, loadPage, skip } from './dist-helpers.ts';

const owner = profile[0];
assert.ok(owner);
const amp = (url: string) => url.replaceAll('&', '&amp;');
/** A credential group as the page selects it: content order, unresolved entries left out. */
const groupOf = (group: string) =>
  credentials.filter((credential) => credential.group === group && !('unresolved' in credential && credential.unresolved));

describe('/about', { skip }, () => {
  it('has one h1, the plain name, and passes the shared guards', async () => {
    const { html } = await loadPage('about');
    assert.deepEqual(h1s(html), [owner.name.plain]);
    assertSharedGuards(html);
  });

  it('shows no bio until Chad approves one', async () => {
    const { main } = await loadPage('about');
    assert.equal(main.includes('data-bio'), owner.bio !== undefined && !isTodo(owner.bio));
  });

  it('shows the portrait as the only described image: self-hosted, sized, loaded first', async () => {
    const { main } = await loadPage('about');
    // The engagement logos are captioned with their names, so their alt is empty.
    const images = (main.match(/<img\b[^>]*>/g) ?? []).filter((img) => !/\balt(=""|(?=[\s>]))/.test(img));
    if (!owner.portrait) {
      assert.equal(images.length, 0);
      return;
    }
    assert.equal(images.length, 1);
    const [img = ''] = images;
    assert.strictEqual(main.match(/<img\b[^>]*>/g)?.[0], img, 'the portrait is the first image');
    assert.match(main, /data-portrait/);
    assert.equal(decode(/\balt="([^"]*)"/.exec(img)?.[1] ?? ''), owner.portrait.alt);
    assert.match(img, /\bsrc="\/_astro\//);
    assert.match(img, /\bwidth="\d+"[^>]*\bheight="\d+"|\bheight="\d+"[^>]*\bwidth="\d+"/);
    assert.match(img, /\bloading="eager"/);
    assert.match(img, /\bfetchpriority="high"/);
  });

  it('lists every shown role on the timeline, newest first, whatever its domain', async () => {
    const { main } = await loadPage('about');
    const ids = [...main.matchAll(/data-timeline-role="([^"]+)"/g)].map((m) => m[1]);
    assert.deepEqual(ids, selectTimeline(experience).map((role) => role.id));
    assert.ok(ids.length >= 5);
  });

  it('renders no role bullets (they stay on the domain pages)', async () => {
    const { main } = await loadPage('about');
    assert.doesNotMatch(main, /data-bullet/);
  });

  it('groups the credentials by domain, never one flat list, in the order of the groups', async () => {
    const { main } = await loadPage('about');
    const expected = CREDENTIAL_GROUPS.filter((group) => groupOf(group).length > 0);
    const rendered = [...main.matchAll(/data-credential-group="([^"]+)"/g)].map((m) => m[1]);
    assert.deepEqual(rendered, expected);
    assert.ok(rendered.length > 1);
    for (const group of expected) {
      const section = new RegExp(`<section[^>]*data-credential-group="${group}"[\\s\\S]*?</section>`).exec(main)?.[0] ?? '';
      const label = domains.find((domain) => domain.id === group)?.label ?? 'Professional';
      assert.ok(decode(section).includes(label), `${group} label`);
      for (const credential of groupOf(group)) {
        const series = 'series' in credential ? credential.series : undefined;
        const shown = series ? credential.title.slice(series.length + 2) : credential.title;
        assert.ok(decode(section).includes(shown), `${group}: ${credential.id}`);
      }
    }
  });

  it('lists the degrees', async () => {
    const { text } = await loadPage('about');
    for (const entry of education) assert.ok(text.includes(entry.degree), entry.degree);
  });

  it('offers all four CVs: preview, PDF and Word', async () => {
    const { main } = await loadPage('about');
    for (const slug of CV_SLUGS) {
      const row = new RegExp(`<li[^>]*data-cv-row="${slug}"[\\s\\S]*?</li>`).exec(main)?.[0] ?? '';
      const links = [...row.matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
      assert.deepEqual(links, [
        `/cv/${slug}/`,
        `/cv/${cvFileName(slug, owner.name.full, 'pdf')}`,
        `/cv/${cvFileName(slug, owner.name.full, 'docx')}`,
      ]);
    }
  });
});

describe('/contact', { skip }, () => {
  it('has one h1 and passes the shared guards', async () => {
    const { html } = await loadPage('contact');
    assert.deepEqual(h1s(html), ['Contact']);
    assertSharedGuards(html);
  });

  const intents = Array.isArray(owner.intents) ? owner.intents : [];
  const subjects = intents.map((intent) => contactSubject(domains.find((domain) => domain.id === intent.domain)?.label ?? ''));
  /** The relay URL once Chad has deployed it (D11); until then the page offers email links. */
  const endpoint = typeof owner.contactEndpoint === 'string' ? owner.contactEndpoint : undefined;
  const cspOf = (html: string) => /http-equiv="content-security-policy" content="([^"]+)"/.exec(html)?.[1] ?? '';

  it('without the relay: routes each hub intent to an email with its own subject, in hub order', { skip: Boolean(endpoint) }, async () => {
    const { main } = await loadPage('contact');
    assert.doesNotMatch(main, /<form\b/);
    const ids = [...main.matchAll(/data-contact-route="([^"]+)"/g)].map((m) => m[1]);
    assert.deepEqual(ids, intents.map((intent) => intent.domain));
    for (const [index, intent] of intents.entries()) {
      const label = domains.find((domain) => domain.id === intent.domain)?.label ?? '';
      const row = new RegExp(`<li[^>]*data-contact-route="${intent.domain}"[\\s\\S]*?</li>`).exec(main)?.[0] ?? '';
      assert.ok(row.includes(`href="${amp(contactMailto(owner.email, label))}"`), `${intent.domain} mailto`);
      assert.ok(decode(row).includes(intent.label));
      assert.ok(decode(row).includes(`Subject: ${subjects[index]}`));
    }
  });

  it('with the relay: a POST form to it, the subjects in hub order, a free subject, a honeypot', { skip: !endpoint }, async () => {
    const { main } = await loadPage('contact');
    const form = /<form\b[^>]*>/.exec(main)?.[0] ?? '';
    assert.match(form, new RegExp(`action="${endpoint}"`));
    assert.match(form, /method="post"/);
    const names = [...main.matchAll(/<(?:input|select|textarea)\b[^>]*\bname="([^"]+)"/g)].map((m) => m[1]);
    assert.deepEqual(names, ['name', 'email', 'subject', 'subject_custom', 'message', 'website']);
    const options = [...main.matchAll(/<option value="([^"]+)"/g)].map((m) => decode(m[1] ?? ''));
    assert.deepEqual(options, subjects);
    assert.match(main, /<input[^>]*name="email"[^>]*required/);
    assert.match(main, /<textarea[^>]*name="message"[^>]*required/);
    assert.doesNotMatch(main, /data-contact-route=/);
  });

  it('lets only /contact post or connect to the relay, and only with the relay set', async () => {
    const pages = readdirSync(dist, { recursive: true, encoding: 'utf8' }).filter((file) => file.endsWith('index.html'));
    assert.ok(pages.length > 20);
    for (const file of pages) {
      const csp = cspOf(readFileSync(new URL(file.replaceAll('\\', '/'), dist), 'utf8'));
      const isContact = file.replaceAll('\\', '/') === 'contact/index.html';
      const relay = /script\.google/.test(csp);
      assert.equal(relay, isContact && Boolean(endpoint), file);
      if (csp) assert.doesNotMatch(csp, /'none' [^;]/, `${file}: 'none' combined with sources`);
    }
  });

  it('links nowhere but the owner’s address and profiles (no form service)', async () => {
    const { main } = await loadPage('contact');
    const external = [...main.matchAll(/href="([^"]+)"/g)].map((m) => m[1] ?? '').filter((url) => !url.startsWith('/'));
    for (const url of external) {
      assert.ok(
        url.startsWith(`mailto:${owner.email}`) || owner.socials.some((social) => social.url === url),
        `unexpected link: ${url}`,
      );
    }
  });
  it('shows the address and profiles directly, never a phone number', async () => {
    const { main, text } = await loadPage('contact');
    assert.ok(text.includes(owner.email));
    for (const social of owner.socials) assert.ok(main.includes(`href="${social.url}"`), social.platform);
    assert.doesNotMatch(text, /\+63|\b09\d{9}\b/);
  });
});
