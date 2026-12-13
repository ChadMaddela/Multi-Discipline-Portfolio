/**
 * A small PDF reader for the CV checks (no dependency). It understands what
 * Chrome's PDF writer (Skia) emits: plain indirect objects, Flate streams,
 * pages with their resources, fonts with a ToUnicode CMap, and text shown
 * with Tj / TJ / ' / ". Enough to answer, for one PDF:
 *
 *   pages    how many pages
 *   text     the text a reader or a copy-paste would get, page by page
 *   uris     every link target (/URI annotations)
 *   images   whether any image XObject is embedded
 *   fonts    each font's subtype and base name
 *   raw      every object, streams inflated, as latin1 (for string scans)
 *
 * It is a checker, not a general parser: anything it cannot read is
 * reported as missing text, which makes the checks fail, never pass.
 */
import { inflateSync } from 'node:zlib';

const OBJECT = /(\d+)\s+(\d+)\s+obj\b([\s\S]*?)\bendobj/g;

/** Body of a balanced << … >> starting at `start` (which must be at "<<"). */
function balancedDict(source, start) {
  let depth = 0;
  for (let i = start; i < source.length - 1; i += 1) {
    if (source[i] === '<' && source[i + 1] === '<') {
      depth += 1;
      i += 1;
    } else if (source[i] === '>' && source[i + 1] === '>') {
      depth -= 1;
      i += 1;
      if (depth === 0) return source.slice(start, i + 1);
    }
  }
  return undefined;
}

function parseObjects(buffer) {
  const source = buffer.toString('latin1');
  const objects = new Map();
  for (const match of source.matchAll(OBJECT)) {
    const body = match[3];
    const streamAt = body.search(/\bstream\r?\n/);
    const dict = streamAt === -1 ? body : body.slice(0, streamAt);
    let stream;
    if (streamAt !== -1) {
      const begin = streamAt + body.slice(streamAt).match(/^stream\r?\n/)[0].length;
      const end = body.lastIndexOf('endstream');
      let data = Buffer.from(body.slice(begin, end), 'latin1');
      if (/\/FlateDecode/.test(dict)) {
        try {
          data = inflateSync(data);
        } catch {
          // Trailing EOL bytes: trim and retry.
          data = inflateSync(data.subarray(0, data.length - 1));
        }
      }
      stream = data;
    }
    objects.set(Number(match[1]), { dict, stream });
  }
  return objects;
}

/** Value of `/Key` in a dict body: an indirect ref ("12 0 R") or an inline << … >>. */
function entry(objects, dict, key) {
  const at = dict.search(new RegExp(`/${key}\\b`));
  if (at === -1) return undefined;
  const rest = dict.slice(at + key.length + 1).trimStart();
  const ref = /^(\d+)\s+\d+\s+R/.exec(rest);
  if (ref) return objects.get(Number(ref[1]))?.dict;
  if (rest.startsWith('<<')) return balancedDict(rest, 0);
  return undefined;
}

const refs = (text) => [...text.matchAll(/(\d+)\s+\d+\s+R/g)].map((m) => Number(m[1]));

/** ToUnicode CMap → Map(code hex → string), with the code width in bytes. */
function parseCMap(stream) {
  const text = stream.toString('latin1');
  const map = new Map();
  let width = 1;
  const hexToString = (hex) => {
    let out = '';
    for (let i = 0; i + 4 <= hex.length; i += 4) out += String.fromCharCode(parseInt(hex.slice(i, i + 4), 16));
    return out;
  };
  for (const block of text.matchAll(/beginbfchar([\s\S]*?)endbfchar/g)) {
    for (const pair of block[1].matchAll(/<([0-9a-fA-F]+)>\s*<([0-9a-fA-F]*)>/g)) {
      width = pair[1].length / 2;
      map.set(pair[1].toLowerCase(), hexToString(pair[2]));
    }
  }
  for (const block of text.matchAll(/beginbfrange([\s\S]*?)endbfrange/g)) {
    for (const range of block[1].matchAll(/<([0-9a-fA-F]+)>\s*<([0-9a-fA-F]+)>\s*(<[0-9a-fA-F]*>|\[[^\]]*\])/g)) {
      width = range[1].length / 2;
      const lo = parseInt(range[1], 16);
      const hi = parseInt(range[2], 16);
      const targets = range[3].startsWith('[') ? [...range[3].matchAll(/<([0-9a-fA-F]*)>/g)].map((m) => m[1]) : undefined;
      for (let code = lo; code <= hi; code += 1) {
        const key = code.toString(16).padStart(range[1].length, '0');
        if (targets) map.set(key, hexToString(targets[code - lo] ?? ''));
        else {
          const base = range[3].slice(1, -1);
          const start = parseInt(base.slice(-4) || '0', 16) + (code - lo);
          map.set(key, hexToString(base.slice(0, -4) + start.toString(16).padStart(4, '0')));
        }
      }
    }
  }
  return { map, width };
}

/** Bytes of a PDF string token: <hex> or (literal). */
function stringBytes(token) {
  if (token.startsWith('<')) {
    const hex = token.slice(1, -1).replace(/\s+/g, '');
    return Buffer.from(hex.length % 2 ? `${hex}0` : hex, 'hex');
  }
  const bytes = [];
  const body = token.slice(1, -1);
  for (let i = 0; i < body.length; i += 1) {
    const ch = body[i];
    if (ch !== '\\') {
      bytes.push(ch.charCodeAt(0) & 0xff);
      continue;
    }
    const next = body[++i];
    const escapes = { n: 10, r: 13, t: 9, b: 8, f: 12, '(': 40, ')': 41, '\\': 92 };
    if (next in escapes) bytes.push(escapes[next]);
    else if (/[0-7]/.test(next)) {
      const octal = /^[0-7]{1,3}/.exec(body.slice(i))[0];
      bytes.push(parseInt(octal, 8) & 0xff);
      i += octal.length - 1;
    }
  }
  return Buffer.from(bytes);
}

const TOKEN = /<[0-9a-fA-F\s]*>|\((?:\\.|[^\\)])*\)|\[|\]|\/[^\s/<>[\]()]+|[-+]?\d*\.?\d+|[A-Za-z'"*]+/g;

/** Text of one content stream, decoded through the page's fonts. */
function contentText(stream, fonts) {
  const source = stream.toString('latin1');
  let font;
  let out = '';
  let operands = [];
  const show = (token) => {
    const cmap = font && fonts.get(font);
    const bytes = stringBytes(token);
    if (!cmap) return;
    for (let i = 0; i + cmap.width <= bytes.length; i += cmap.width) {
      out += cmap.map.get(bytes.subarray(i, i + cmap.width).toString('hex')) ?? '';
    }
  };
  let array;
  for (const [token] of source.matchAll(TOKEN)) {
    if (token === '[') {
      array = [];
      continue;
    }
    if (token === ']') {
      operands.push(array);
      array = undefined;
      continue;
    }
    if (array) {
      array.push(token);
      continue;
    }
    if (/^[A-Za-z'"*]+$/.test(token) && !/^(true|false|null)$/.test(token)) {
      switch (token) {
        case 'Tf':
          font = operands[0]?.slice(1);
          break;
        case 'Tj':
          show(operands.at(-1));
          break;
        case "'":
        case '"':
          out += '\n';
          show(operands.at(-1));
          break;
        case 'TJ':
          for (const part of operands.at(-1) ?? []) {
            if (/^[<(]/.test(part)) show(part);
            else if (Number(part) < -200) out += ' ';
          }
          break;
        case 'Td':
        case 'TD':
          // A new line; a move along the line is a glyph's own advance.
          if (Number(operands[1]) !== 0) out += '\n';
          break;
        case 'T*':
        case 'BT':
          out += '\n';
          break;
        case 'Tm':
          out += '\n';
          break;
        default:
      }
      operands = [];
      continue;
    }
    operands.push(token);
  }
  return out;
}

export function readPdf(buffer) {
  const objects = parseObjects(buffer);
  const raw = [...objects.values()]
    .map(({ dict, stream }) => `${dict}\n${stream ? stream.toString('latin1') : ''}`)
    .join('\n');
  const cmaps = new Map();
  const fontsByObject = new Map();
  for (const [number, { dict }] of objects) {
    if (!/\/Type\s*\/Font\b/.test(dict)) continue;
    const subtype = /\/Subtype\s*\/(\w+)/.exec(dict)?.[1];
    const baseFont = /\/BaseFont\s*\/([^\s/>]+)/.exec(dict)?.[1];
    const toUnicode = /\/ToUnicode\s+(\d+)\s+\d+\s+R/.exec(dict);
    const stream = toUnicode && objects.get(Number(toUnicode[1]))?.stream;
    fontsByObject.set(number, { subtype, baseFont, hasToUnicode: Boolean(stream) });
    if (stream) cmaps.set(number, parseCMap(stream));
  }
  const pages = [...objects.values()].filter(({ dict }) => /\/Type\s*\/Page\b(?!s)/.test(dict));
  const pageText = pages.map(({ dict }) => {
    const resources = entry(objects, dict, 'Resources') ?? '';
    const fontDict = entry(objects, resources, 'Font') ?? '';
    const fonts = new Map();
    for (const match of fontDict.matchAll(/\/([^\s/<>]+)\s+(\d+)\s+\d+\s+R/g)) {
      const cmap = cmaps.get(Number(match[2]));
      if (cmap) fonts.set(match[1], cmap);
    }
    const contents = /\/Contents\s*(\[[^\]]*\]|\d+\s+\d+\s+R)/.exec(dict)?.[1] ?? '';
    return refs(contents)
      .map((ref) => objects.get(ref)?.stream)
      .filter(Boolean)
      .map((stream) => contentText(stream, fonts))
      .join('\n');
  });
  return {
    pages: pages.length,
    text: pageText.join('\n\f\n'),
    pageText,
    uris: [...raw.matchAll(/\/URI\s*\(((?:\\.|[^\\)])*)\)/g)].map((m) => m[1].replace(/\\(.)/g, '$1')),
    images: /\/Subtype\s*\/Image\b/.test(raw),
    fonts: [...fontsByObject.values()],
    raw,
  };
}
