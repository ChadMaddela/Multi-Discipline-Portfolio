/**
 * Writes a CV model (src/lib/cv-model.ts) as a Word document (DOCX), with no
 * dependency: the parts are plain WordprocessingML, zipped by ./zip.mjs.
 *
 * Built for applicant tracking systems as much as for people: one column of
 * ordinary paragraphs (no tables, text boxes or columns), real Word bullets,
 * section headings as Heading 1, right-aligned locations and dates by a
 * right tab stop. Harvard look: Times New Roman 10pt, A4, 0.6-inch margins,
 * bold organisation, italic title, capitalised headings over a hairline rule.
 */
import { writeZip } from './zip.mjs';

/** A4 and 0.6-inch margins, in twentieths of a point. */
const PAGE_WIDTH = 11906;
const PAGE_HEIGHT = 16838;
const MARGIN = 864;
const RIGHT_TAB = PAGE_WIDTH - 2 * MARGIN;
const FONT = 'Times New Roman';

const escapeXml = (text) =>
  String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');

const W_NS =
  'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"';

/** Builds document.xml for one model; collects hyperlink relationships as it goes. */
function documentXml(model) {
  const links = [];
  const linkId = (url) => {
    let index = links.indexOf(url);
    if (index === -1) index = links.push(url) - 1;
    return `rIdLink${index + 1}`;
  };

  const run = (text, { bold = false, italic = false } = {}) => {
    const props = `${bold ? '<w:b/>' : ''}${italic ? '<w:i/>' : ''}`;
    return `<w:r>${props ? `<w:rPr>${props}</w:rPr>` : ''}<w:t xml:space="preserve">${escapeXml(text)}</w:t></w:r>`;
  };
  const span = (s) => {
    const r = run(s.text, s);
    return s.href ? `<w:hyperlink r:id="${linkId(s.href)}" w:history="1">${r}</w:hyperlink>` : r;
  };
  const rich = (spans) => spans.map(span).join('');
  const tab = '<w:r><w:tab/></w:r>';
  const paragraph = (style, content) => `<w:p><w:pPr><w:pStyle w:val="${style}"/></w:pPr>${content}</w:p>`;
  /** Left content, then a right-aligned value on the same line. */
  const tabbed = (style, left, right) => paragraph(style, `${left}${right ? `${tab}${run(right)}` : ''}`);

  const blockXml = (block, index, blocks) => {
    switch (block.kind) {
      case 'entry': {
        // A clear gap between one entry and the next, as on the page (cv.css).
        const style = blocks[index - 1]?.kind === 'entry' ? 'CvEntryHeadNext' : 'CvEntryHead';
        let out = tabbed(style, run(block.heading, { bold: true }), block.headingRight);
        if (block.subheading || block.subheadingRight) {
          out += tabbed('CvEntrySub', block.subheading ? run(block.subheading, { italic: true }) : '', block.subheadingRight);
        }
        for (const item of block.bullets?.items ?? []) out += paragraph('ListBullet', run(item));
        for (const line of block.lines ?? []) out += paragraph('CvBody', rich(line));
        return out;
      }
      case 'rows':
        return block.rows
          .map((row, rowIndex) => {
            let out = tabbed(block.spaced && rowIndex > 0 ? 'CvRowNext' : 'CvRow', rich(row.left), row.right);
            if (row.items) out += paragraph('CvBody', run(row.items.join('; ')));
            if (row.note) out += paragraph('CvBody', rich(row.note));
            return out;
          })
          .join('');
      case 'run':
        return paragraph('CvBody', run(block.items.map((item) => item.text).join('; ')));
      case 'references':
        return block.items
          .map((item, itemIndex) => {
            const authors = item.authors
              .map((author, index) => `${index > 0 ? run(', ') : ''}${run(author.name, { bold: author.own })}`)
              .join('');
            const venue = `${run(item.venue, { italic: true })}${item.doi ? run(`, doi: ${item.doi}`) : ''}`;
            return (
              paragraph(itemIndex > 0 ? 'CvEntryHeadNext' : 'CvEntryHead', run(item.title, { bold: true })) +
              tabbed('CvEntrySub', venue, item.status) +
              paragraph('CvBody', authors)
            );
          })
          .join('');
      case 'pairs':
        return block.rows.map((row) => paragraph('CvBody', `${run(`${row.label}: `, { bold: true })}${run(row.value)}`)).join('');
      case 'text':
        return paragraph('CvBody', run(block.text));
      default:
        throw new Error(`unknown CV block: ${block.kind}`);
    }
  };

  const header = [
    paragraph('Title', run(model.name)),
    model.headline ? paragraph('CvHeadline', run(model.headline)) : '',
    paragraph('CvContact', run(model.location)),
    paragraph('CvContact', model.contact.map((s, index) => `${index > 0 ? run(' · ') : ''}${span(s)}`).join('')),
  ].join('');

  const sections = model.sections
    .map((section) => paragraph('Heading1', run(section.heading)) + section.blocks.map(blockXml).join(''))
    .join('');

  const sectPr = `<w:sectPr><w:pgSz w:w="${PAGE_WIDTH}" w:h="${PAGE_HEIGHT}"/><w:pgMar w:top="${MARGIN}" w:right="${MARGIN}" w:bottom="${MARGIN}" w:left="${MARGIN}" w:header="720" w:footer="540" w:gutter="0"/></w:sectPr>`;
  const xml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<w:document ${W_NS}><w:body>${header}${sections}${sectPr}</w:body></w:document>`;
  return { xml, links };
}

const style = (id, name, { pPr = '', rPr = '', basedOn = 'Normal', type = 'paragraph', extra = '' } = {}) =>
  `<w:style w:type="${type}" w:styleId="${id}"><w:name w:val="${name}"/>${basedOn ? `<w:basedOn w:val="${basedOn}"/>` : ''}${extra}<w:qFormat/>${pPr ? `<w:pPr>${pPr}</w:pPr>` : ''}${rPr ? `<w:rPr>${rPr}</w:rPr>` : ''}</w:style>`;
const rightTab = `<w:tabs><w:tab w:val="right" w:pos="${RIGHT_TAB}"/></w:tabs>`;

/** Styles; body text 10pt, or 9.5pt on a compact CV (IT), as on the page (cv.css). */
const stylesXml = (compact) => `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles ${W_NS}><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="${FONT}" w:hAnsi="${FONT}" w:eastAsia="${FONT}" w:cs="${FONT}"/><w:sz w:val="${compact ? 19 : 20}"/><w:szCs w:val="${compact ? 19 : 20}"/><w:lang w:val="en-US"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="0" w:line="240" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>${[
  style('Normal', 'Normal', { basedOn: '', extra: '<w:uiPriority w:val="0"/>' }),
  style('Title', 'Title', { pPr: '<w:jc w:val="center"/>', rPr: '<w:b/><w:sz w:val="36"/><w:szCs w:val="36"/>' }),
  style('CvHeadline', 'CV Headline', { pPr: '<w:spacing w:before="20"/><w:jc w:val="center"/>', rPr: '<w:i/><w:sz w:val="22"/><w:szCs w:val="22"/>' }),
  style('CvContact', 'CV Contact', { pPr: '<w:spacing w:before="40"/><w:jc w:val="center"/>', rPr: '<w:sz w:val="19"/><w:szCs w:val="19"/>' }),
  style('Heading1', 'heading 1', {
    pPr: '<w:keepNext/><w:pBdr><w:bottom w:val="single" w:sz="4" w:space="1" w:color="000000"/></w:pBdr><w:spacing w:before="140" w:after="40"/><w:outlineLvl w:val="0"/>',
    rPr: '<w:b/><w:caps/><w:spacing w:val="16"/>',
  }),
  style('CvEntryHead', 'CV Entry', { pPr: `<w:keepNext/>${rightTab}<w:spacing w:before="60"/>` }),
  style('CvEntryHeadNext', 'CV Entry (next)', { basedOn: 'CvEntryHead', pPr: `<w:keepNext/>${rightTab}<w:spacing w:before="180"/>` }),
  style('CvEntrySub', 'CV Entry Title', { pPr: `<w:keepNext/>${rightTab}` }),
  style('CvRow', 'CV Row', { pPr: `${rightTab}<w:spacing w:before="40"/>` }),
  style('CvRowNext', 'CV Row (next)', { basedOn: 'CvRow', pPr: `${rightTab}<w:spacing w:before="180"/>` }),
  style('CvBody', 'CV Body', { pPr: '<w:spacing w:before="20"/>' }),
  style('ListBullet', 'List Bullet', {
    pPr: '<w:numPr><w:ilvl w:val="0"/><w:numId w:val="1"/></w:numPr><w:spacing w:before="10"/><w:ind w:left="300" w:hanging="220"/>',
  }),
  style('Hyperlink', 'Hyperlink', { type: 'character', basedOn: '' }),
].join('')}</w:styles>`;

const NUMBERING = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:numbering ${W_NS}><w:abstractNum w:abstractNumId="0"><w:multiLevelType w:val="singleLevel"/><w:lvl w:ilvl="0"><w:start w:val="1"/><w:numFmt w:val="bullet"/><w:lvlText w:val="•"/><w:lvlJc w:val="left"/><w:pPr><w:ind w:left="300" w:hanging="220"/></w:pPr><w:rPr><w:rFonts w:ascii="${FONT}" w:hAnsi="${FONT}"/></w:rPr></w:lvl></w:abstractNum><w:num w:numId="1"><w:abstractNumId w:val="0"/></w:num></w:numbering>`;

const CONTENT_TYPES = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/><Override PartName="/word/numbering.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.numbering+xml"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/><Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/></Types>`;

const ROOT_RELS = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/><Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties" Target="docProps/app.xml"/></Relationships>`;

const APP = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties"><Application>Microsoft Office Word</Application></Properties>`;

/** @param {import('../../src/lib/cv-model.ts').CvModel} model @param {{ author: string }} meta */
export function writeCvDocx(model, meta) {
  const { xml, links } = documentXml(model);
  const documentRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rIdStyles" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/><Relationship Id="rIdNumbering" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/numbering" Target="numbering.xml"/>${links
    .map(
      (url, index) =>
        `<Relationship Id="rIdLink${index + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink" Target="${escapeXml(url)}" TargetMode="External"/>`,
    )
    .join('')}</Relationships>`;
  const core = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><dc:title>${escapeXml(model.title)}</dc:title><dc:creator>${escapeXml(meta.author)}</dc:creator><dc:language>en-US</dc:language></cp:coreProperties>`;

  return writeZip([
    { name: '[Content_Types].xml', data: CONTENT_TYPES },
    { name: '_rels/.rels', data: ROOT_RELS },
    { name: 'docProps/core.xml', data: core },
    { name: 'docProps/app.xml', data: APP },
    { name: 'word/document.xml', data: xml },
    { name: 'word/_rels/document.xml.rels', data: documentRels },
    { name: 'word/styles.xml', data: stylesXml(model.compact) },
    { name: 'word/numbering.xml', data: NUMBERING },
  ]);
}

/** Visible text of a DOCX's document.xml: paragraphs on their own lines, tabs as tabs. */
export function docxText(documentXml) {
  return documentXml
    .replace(/^[\s\S]*?<w:body>/, '')
    .replace(/<w:tab\/>/g, '\t')
    .replace(/<\/w:p>/g, '\n')
    .replace(/<[^>]+>/g, '')
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&quot;', '"')
    .replaceAll('&amp;', '&');
}
