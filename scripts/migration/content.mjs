import fs from 'node:fs';
import path from 'node:path';
import {
  cleanLegalHtml,
  enviraOrder,
  homepageFacts,
  htmlToMarkdown,
  importState,
  isHomepageScaffold,
  readImageSize,
  stamp,
} from './convert.mjs';
import { parseWxr } from './wxr.mjs';

const SOURCE = 'migration-source/wordpress-export.xml/ultrakrew.WordPress.2026-12-09.xml';
const UPLOADS = 'migration-source/wp-content';
const REPORT = 'docs/content-migration-report.md';
const LEGAL = new Set(['statut', 'regulamin', 'aplikacja']);
const LAYOUTS = {
  homepage: 'home',
  'nasz-team': 'team',
  wsparcie: 'support',
  regulamin: 'legal',
  statut: 'legal',
  aplikacja: 'legal',
};
const HOME = {
  title: 'Ultrakrew',
  excerpt: 'Strona stowarzyszenia Ultrakrew. Promujemy oddawanie krwi i aktywność fizyczną.',
  edition: '550 kilometrów dla ratowania życia, 04-10 stycznia 2027',
  bankAccount: '61 1140 2004 0000 3102 7724 0348',
  counters: { bloodLitres: 26694, people: 170000, kilometres: 5500 },
};

const args = new Set(process.argv.slice(2));
const dryRun = args.has('--dry-run');
const force = args.has('--force');

if (args.has('--help')) {
  console.log('Usage: node scripts/migration/content.mjs [--dry-run] [--force]');
  process.exit(0);
}

if (!fs.existsSync(SOURCE)) {
  console.error(`Missing the 9 December export: ${SOURCE}`);
  process.exit(1);
}

const items = parseWxr(fs.readFileSync(SOURCE, 'utf8'));
const attachments = new Map();
const envira = new Map();

for (const item of items) {
  if (item.type === 'attachment') {
    const file = item.meta.get('_wp_attached_file') || '';
    attachments.set(item.id, {
      file,
      alt: (item.meta.get('_wp_attachment_image_alt') || '').replace(/\s+/g, ' ').trim(),
    });
  }
  if (item.type === 'envira') {
    envira.set(item.id, enviraOrder(item.meta.get('_eg_in_gallery') || ''));
  }
}

const publishedPosts = items.filter((item) => item.type === 'post' && item.status === 'publish');
const publishedPages = items.filter((item) => item.type === 'page' && item.status === 'publish');
const notes = {
  missing: new Set(),
  localhost: 0,
  emoji: 0,
  featuredDuplicates: 0,
  enviraSkipped: [],
  enviraExpanded: 0,
};

const postResults = publishedPosts.map((item) => convertEntry(item, 'posts', notes));
const pageResults = publishedPages.map((item) => convertEntry(item, 'pages', notes));
const excluded = items
  .filter((item) => isExcluded(item))
  .map((item) => ({
    id: item.id,
    type: item.type,
    title: item.title,
    status: item.status,
    slug: item.slug,
  }));

const kept = keptFiles(new Set([...postResults, ...pageResults].map((result) => result.file).filter(Boolean)));
const linkNote = dryRun ? 'not created during dry-run' : ensureUploadsLink();
const report = renderReport({ postResults, pageResults, excluded, kept, notes, linkNote, dryRun });

if (!dryRun) {
  for (const result of [...postResults, ...pageResults]) {
    if (result.action !== 'write') continue;
    fs.mkdirSync(path.dirname(result.file), { recursive: true });
    fs.writeFileSync(result.file, result.content);
  }
  fs.writeFileSync(REPORT, report);
}

console.log(report);

const postCount = postResults.length;
const pageCount = pageResults.length;
if (postCount !== 34 || pageCount !== 9) {
  console.error(`Expected 34 published posts and 9 published pages, found ${postCount} and ${pageCount}.`);
  process.exit(1);
}
const unaccounted = [...postResults, ...pageResults].filter((result) => !result.result);
if (unaccounted.length) {
  console.error('A published entry has no report line.');
  process.exit(1);
}

function convertEntry(item, collection, sharedNotes) {
  const file =
    item.slug === 'blog' && collection === 'pages' ? '' : `src/content/${collection}/${item.slug}.md`;
  if (!file) {
    return {
      id: item.id,
      slug: item.slug,
      title: item.title,
      file: '',
      action: 'report',
      result:
        'accounted: /blog/ stays the archive. The WordPress page is the placeholder sentence and a post query, so no content file is written.',
    };
  }
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(item.slug)) {
    return {
      id: item.id,
      slug: item.slug,
      title: item.title,
      file,
      action: 'report',
      result: 'accounted: slug is not a safe filename, so nothing was written.',
    };
  }

  const entryNotes = {
    missing: new Set(),
    localhost: 0,
    emoji: 0,
    featuredDuplicates: 0,
    enviraSkipped: [],
    enviraExpanded: 0,
  };
  const ctx = {
    attachments,
    envira,
    exists: (key) => fs.existsSync(path.join(UPLOADS, key)),
    size: (key) => readImageSize(path.join(UPLOADS, key)),
    featuredId: item.meta.get('_thumbnail_id') || '',
    inlineGalleries: item.slug === 'homepage',
    gallery: [],
    notes: entryNotes,
  };
  const built = buildFile(item, ctx);
  mergeNotes(sharedNotes, entryNotes);

  const existing = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null;
  const decision = decide(existing, file, force);
  return {
    id: item.id,
    slug: item.slug,
    title: item.title,
    file,
    action: decision === 'write' ? 'write' : 'skip',
    content: built,
    result:
      decision === 'write'
        ? dryRun
          ? 'would write'
          : 'written'
        : 'skipped: the file was edited by hand. Pass --force to overwrite it.',
  };
}

function buildFile(item, ctx) {
  const legal = LEGAL.has(item.slug);
  const converted = legal ? { markdown: cleanLegalHtml(item.content, ctx), gallery: [] } : htmlToMarkdown(item.content, ctx);
  const facts = item.slug === 'homepage' ? homepageFacts(item.content) : null;
  const featured = featuredImage(ctx);
  const fields = [];
  const title = item.slug === 'homepage' ? HOME.title : decodeText(item.title);
  fields.push(['title', title]);
  fields.push(['slug', item.slug]);
  fields.push(['date', item.date]);
  const excerpt = item.slug === 'homepage' ? HOME.excerpt : plainExcerpt(item.excerpt);
  if (excerpt) fields.push(['excerpt', excerpt]);
  if (item.author) fields.push(['author', item.author]);
  const categories = unique(item.categories.filter((cat) => cat.domain === 'category').map((cat) => cat.nicename));
  const tags = unique(item.categories.filter((cat) => cat.domain === 'post_tag').map((cat) => cat.nicename));
  if (categories.length) fields.push(['categories', categories]);
  if (tags.length) fields.push(['tags', tags]);
  if (featured) {
    fields.push(['featuredImage', featured.image]);
    if (featured.alt) fields.push(['featuredImageAlt', featured.alt]);
  }
  if (ctx.gallery.length) fields.push(['gallery', ctx.gallery]);
  const layout = LAYOUTS[item.slug];
  if (layout) fields.push(['layout', layout]);
  if (facts) {
    fields.push(['edition', facts.edition || HOME.edition]);
    fields.push(['counters', facts.counters || HOME.counters]);
    fields.push(['bankAccount', facts.bankAccount || HOME.bankAccount]);
  }
  if (item.slug === 'wsparcie') {
    const bank = item.content.match(/61\s+1140\s+2004\s+0000\s+3102\s+7724\s+0348/);
    if (bank) fields.push(['bankAccount', bank[0].replace(/\s+/g, ' ')]);
  }
  fields.push(['sourceId', item.id]);
  const frontmatter = fields.map(([key, value]) => yamlField(key, value)).join('\n');
  return stamp(`---\n${frontmatter}\n---\n\n${converted.markdown.trim()}\n`);
}

function featuredImage(ctx) {
  const id = ctx.featuredId;
  if (!id) return null;
  const attachment = ctx.attachments.get(id);
  if (!attachment?.file) {
    ctx.notes.missing.add(`featured attachment ${id}`);
    return null;
  }
  const key = `uploads/${attachment.file.replace(/^\/+/, '')}`;
  if (!ctx.exists(key)) {
    ctx.notes.missing.add(key);
    return null;
  }
  return { image: key, alt: attachment.alt || '' };
}

function decide(existing, file, overwrite) {
  if (overwrite || existing == null) return 'write';
  if (file.endsWith('/homepage.md') && isHomepageScaffold(existing)) return 'write';
  return importState(existing) === 'clean' ? 'write' : 'skip';
}

function isExcluded(item) {
  if (item.type === 'attachment') return item.status === 'pending';
  if (item.type !== 'post' && item.type !== 'page') return false;
  return item.status === 'private' || item.status === 'draft';
}

function keptFiles(written) {
  const found = [];
  for (const collection of ['posts', 'pages']) {
    const dir = `src/content/${collection}`;
    if (!fs.existsSync(dir)) continue;
    for (const name of fs.readdirSync(dir)) {
      if (!name.endsWith('.md')) continue;
      const file = `${dir}/${name}`;
      if (!written.has(file)) found.push(file);
    }
  }
  return found.sort();
}

function ensureUploadsLink() {
  const link = path.resolve('media/uploads');
  const target = path.resolve('migration-source/wp-content/uploads');
  if (!fs.existsSync(target)) return 'WordPress uploads directory is missing, so no local link was created.';
  if (fs.existsSync(link)) return 'media/uploads already exists.';
  fs.mkdirSync(path.dirname(link), { recursive: true });
  fs.symlinkSync(path.relative(path.dirname(link), target), link, 'dir');
  return 'Linked media/uploads to migration-source/wp-content/uploads for local preview.';
}

function renderReport({ postResults, pageResults, excluded, kept, notes, linkNote, dryRun }) {
  const lines = [
    '# Content migration report',
    '',
    `Source: \`${SOURCE}\`.`,
    dryRun ? 'Dry run: no files were written.' : 'Files were written.',
    '',
    `Published posts accounted: ${postResults.length} of 34.`,
    `Published pages accounted: ${pageResults.length} of 9.`,
    '',
    '## Posts',
    '',
    '| ID | Slug | Result |',
    '| --- | --- | --- |',
    ...postResults.map((result) => `| ${result.id} | ${result.slug} | ${result.result} |`),
    '',
    '## Pages',
    '',
    '| ID | Slug | Result |',
    '| --- | --- | --- |',
    ...pageResults.map((result) => `| ${result.id} | ${result.slug} | ${result.result} |`),
    '',
    '## Excluded',
    '',
    '| ID | Type | Status | Title |',
    '| --- | --- | --- | --- |',
    ...excluded.map((item) => `| ${item.id} | ${item.type} | ${item.status} | ${escapeCell(item.title)} |`),
    '',
    '## Left in place',
    '',
    ...(kept.length ? kept.map((file) => `- \`${file}\``) : ['- None.']),
    '',
    '## Media',
    '',
    `- ${linkNote}`,
    `- Localhost image URLs rewritten: ${notes.localhost}.`,
    `- Facebook emoji images replaced with their character: ${notes.emoji}.`,
    `- Body images removed because the layout already shows that featured image: ${notes.featuredDuplicates}.`,
    `- Envira photo gallery 961 expanded to ${notes.enviraExpanded} images.`,
    `- Older Envira galleries left out: ${notes.enviraSkipped.length ? [...new Set(notes.enviraSkipped)].join(', ') : 'none in the converted bodies'}.`,
    `- Missing files: ${notes.missing.size}.`,
    ...[...notes.missing].sort().map((file) => `  - \`${file}\``),
    '',
  ];
  return `${lines.join('\n')}\n`;
}

function yamlField(key, value) {
  if (key === 'date' || key === 'sourceId' || key === 'layout' || key === 'slug' || key === 'author') {
    return `${key}: ${value}`;
  }
  if (Array.isArray(value) && value.every((item) => typeof item === 'string')) {
    return `${key}:\n${value.map((item) => `  - ${yamlScalar(item)}`).join('\n')}`;
  }
  if (key === 'gallery') {
    const rows = value.map((image) => {
      const lines = [`  - image: ${yamlScalar(image.image)}`];
      if (image.alt) lines.push(`    alt: ${yamlScalar(image.alt)}`);
      if (image.caption) lines.push(`    caption: ${yamlScalar(image.caption)}`);
      if (image.width && image.height) {
        lines.push(`    width: ${image.width}`);
        lines.push(`    height: ${image.height}`);
      }
      return lines.join('\n');
    });
    return `gallery:\n${rows.join('\n')}`;
  }
  if (key === 'counters') {
    return [
      'counters:',
      `  bloodLitres: ${value.bloodLitres}`,
      `  people: ${value.people}`,
      `  kilometres: ${value.kilometres}`,
    ].join('\n');
  }
  return `${key}: ${yamlScalar(value)}`;
}

function yamlScalar(value) {
  const text = String(value).replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
  if (text === '') return '""';
  if (/^(?:true|false|null|yes|no|~|on|off)$/i.test(text)) return JSON.stringify(text);
  if (/[\n:#&*!|>%@`"'{}\[\],]|^\s|\s$|^\?|^-?\d/.test(text) || text.includes(': ')) return JSON.stringify(text);
  return text;
}

function plainExcerpt(html) {
  return decodeText(html.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
}

function decodeText(value) {
  return value
    .replace(/&nbsp;/g, ' ')
    .replace(/&#(\d+);/g, (_match, code) => String.fromCodePoint(Number(code)))
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
}

function unique(values) {
  return [...new Set(values.filter(Boolean))];
}

function mergeNotes(target, extra) {
  for (const file of extra.missing) target.missing.add(file);
  target.localhost += extra.localhost;
  target.emoji += extra.emoji;
  target.featuredDuplicates += extra.featuredDuplicates;
  target.enviraExpanded += extra.enviraExpanded;
  target.enviraSkipped.push(...extra.enviraSkipped);
}

function escapeCell(value) {
  return value.replace(/\|/g, '\\|').replace(/\n/g, ' ');
}
