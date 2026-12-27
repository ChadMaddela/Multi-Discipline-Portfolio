/**
 * Renders card.html to src/assets/og/default.png with a local Chrome.
 * Run by hand after changing the card (`node scripts/og/make-card.mjs`); the
 * PNG is committed, so CI never needs a browser. Set CHROME to override the
 * browser path.
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import sharp from 'sharp';

const here = dirname(fileURLToPath(import.meta.url));
const chrome = process.env['CHROME'] ?? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const shot = join(mkdtempSync(join(tmpdir(), 'og-')), 'card.png');
const out = resolve(here, '../../src/assets/og/default.png');

execFileSync(chrome, [
  '--headless=new',
  '--disable-gpu',
  '--hide-scrollbars',
  '--allow-file-access-from-files',
  '--force-device-scale-factor=1',
  '--window-size=1200,627',
  '--virtual-time-budget=3000',
  `--user-data-dir=${dirname(shot)}`,
  `--screenshot=${shot}`,
  pathToFileURL(join(here, 'card.html')).href,
]);

mkdirSync(dirname(out), { recursive: true });
// Re-encode: drops anything Chrome wrote besides pixels.
await sharp(shot).resize(1200, 627).png({ compressionLevel: 9 }).toFile(out);
console.log(`wrote ${out}`);
