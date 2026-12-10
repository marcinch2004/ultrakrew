import { createHash } from 'node:crypto';
import fs from 'node:fs';

const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);
const DROP_CLASSES = new Set(['title-container', 'box-container', 'num']);

export function rewriteUrl(raw) {
  if (!raw) return '';
  const value = decodeEntities(raw).trim();
  if (!value || value.startsWith('#') || value.startsWith('mailto:') || value.startsWith('tel:')) return value;

  const internal = value.match(/^https?:\/\/(?:www\.)?ultrakrew\.pl([^?#]*)/i);
  if (internal) {
    let path = internal[1] || '/';
    if (path === '') path = '/';
    if (path === '/homepage' || path === '/homepage/') return '/';
    if (!path.endsWith('/')) path += '/';
    return path;
  }

  try {
    const url = new URL(value);
    const host = url.hostname.replace(/^www\./, '');
    if (host === 'facebook.com' || host === 'fb.com' || host.endsWith('.facebook.com')) {
      url.search = '';
      url.hash = '';
      return url.toString();
    }
    for (const key of [...url.searchParams.keys()]) {
      if (key === 'fbclid' || key.startsWith('utm_')) url.searchParams.delete(key);
    }
    return url.toString();
  } catch {
    return value;
  }
}

export function enviraOrder(serialized) {
  const pairs = [];
  const re = /i:(\d+);i:(\d+);/g;
  let match;
  while ((match = re.exec(serialized))) pairs.push([Number(match[1]), match[2]]);
  pairs.sort((a, b) => a[0] - b[0]);
  return pairs.map((pair) => pair[1]);
}

export function homepageFacts(html) {
  const headings = [...html.matchAll(/<h5\b[^>]*>([\s\S]*?)<\/h5>/gi)].map((match) =>
    decodeEntities(match[1].replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim(),
  );
  const edition = headings.find((heading) => heading.includes('kilometrów')) || '';
  const values = [...html.matchAll(/data-val="(\d+)"/g)].map((match) => Number(match[1]));
  const bank = html.match(/61\s+1140\s+2004\s+0000\s+3102\s+7724\s+0348/);
  return {
    edition,
    bankAccount: bank ? bank[0].replace(/\s+/g, ' ') : '',
    counters:
      values.length >= 3
        ? { bloodLitres: values[0], people: values[1], kilometres: values[2] }
        : null,
  };
}

export function htmlToMarkdown(html, ctx) {
  const tree = parseHtml(html);
  ctx.gallery = [];
  const markdown = tidy(renderChildren(tree, ctx));
  return { markdown, gallery: ctx.gallery };
}

export function cleanLegalHtml(html, ctx) {
  let out = html.replace(/<!--[\s\S]*?-->/g, '');
  out = out.replace(/<script\b[\s\S]*?<\/script>/gi, '');
  out = out.replace(/\s(href|src)=("([^"]*)"|'([^']*)')/gi, (_match, attr, _quoted, double, single) => {
    const raw = double ?? single ?? '';
    const next = attr.toLowerCase() === 'src' ? publicImageUrl(raw, '', ctx) : rewriteUrl(raw);
    return ` ${attr}="${escapeHtml(next || raw)}"`;
  });
  return `${out.trim()}\n`;
}

export function stamp(content) {
  const without = content.replace(/^sourceHash:.*\n/m, '');
  const hash = createHash('sha256').update(without).digest('hex');
  const end = without.indexOf('\n---\n', 4);
  if (!without.startsWith('---\n') || end === -1) throw new Error('Frontmatter is missing.');
  return `${without.slice(0, end)}\nsourceHash: ${hash}${without.slice(end)}`;
}

export function importState(content) {
  const match = content.match(/^sourceHash:\s*([a-f0-9]+)\s*$/m);
  if (!match) return 'unmarked';
  const without = content.replace(/^sourceHash:.*\n/m, '');
  const actual = createHash('sha256').update(without).digest('hex');
  return actual === match[1] ? 'clean' : 'edited';
}

export function isHomepageScaffold(content) {
  return content.includes(
    'Pełna treść strony głównej zostanie przywrócona z dotychczasowej witryny w następnym etapie prac.',
  );
}

export function readImageSize(file) {
  try {
    return sizeFromBuffer(fs.readFileSync(file));
  } catch {
    return null;
  }
}

export function sizeFromBuffer(buf) {
  if (buf.length >= 24 && buf[0] === 0x89 && buf.toString('ascii', 1, 4) === 'PNG') {
    return positive(buf.readUInt32BE(16), buf.readUInt32BE(20));
  }
  if (buf.length >= 10 && buf.toString('ascii', 0, 3) === 'GIF') {
    return positive(buf.readUInt16LE(6), buf.readUInt16LE(8));
  }
  if (buf.length >= 30 && buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') {
    const format = buf.toString('ascii', 12, 16);
    if (format === 'VP8X') return positive(1 + buf.readUIntLE(24, 3), 1 + buf.readUIntLE(27, 3));
    if (format === 'VP8 ') {
      const start = buf.indexOf(Buffer.from([0x9d, 0x01, 0x2a]));
      if (start !== -1 && start + 7 < buf.length) {
        return positive(buf.readUInt16LE(start + 3) & 0x3fff, buf.readUInt16LE(start + 5) & 0x3fff);
      }
    }
  }
  if (buf.length > 4 && buf[0] === 0xff && buf[1] === 0xd8) {
    let offset = 2;
    while (offset + 9 < buf.length) {
      if (buf[offset] !== 0xff) {
        offset += 1;
        continue;
      }
      const marker = buf[offset + 1];
      if (marker === 0x00 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd9)) {
        offset += 2;
        continue;
      }
      const length = buf.readUInt16BE(offset + 2);
      const sof = marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker);
      if (sof) return positive(buf.readUInt16BE(offset + 7), buf.readUInt16BE(offset + 5));
      if (length < 2) break;
      offset += 2 + length;
    }
  }
  const head = buf.subarray(0, Math.min(buf.length, 8192)).toString('utf8');
  if (head.includes('<svg')) {
    const width = head.match(/\bwidth="([\d.]+)(?:px)?"/i);
    const height = head.match(/\bheight="([\d.]+)(?:px)?"/i);
    if (width && height) return positive(Math.round(Number(width[1])), Math.round(Number(height[1])));
    const box = head.match(/viewBox="\s*[\d.+-]+\s+[\d.+-]+\s+([\d.]+)\s+([\d.]+)\s*"/i);
    if (box) return positive(Math.round(Number(box[1])), Math.round(Number(box[2])));
  }
  return null;
}

function positive(width, height) {
  if (!Number.isFinite(width) || !Number.isFinite(height) || width < 1 || height < 1) return null;
  return { width, height };
}

function parseHtml(html) {
  const root = { tag: '#root', children: [] };
  const stack = [root];
  const re = /<!--[\s\S]*?-->|<\/([A-Za-z0-9:-]+)\s*>|<([A-Za-z0-9:-]+)(\s[^<>]*?)?\s*(\/)?>|([^<]+)/g;
  let match;
  while ((match = re.exec(html))) {
    if (match[0].startsWith('<!--')) continue;
    if (match[1]) {
      const name = match[1].toLowerCase();
      while (stack.length > 1 && stack.at(-1).tag !== name) stack.pop();
      if (stack.length > 1) stack.pop();
      continue;
    }
    if (match[2]) {
      const tag = match[2].toLowerCase();
      const node = { tag, attrs: attributes(match[3] || ''), children: [] };
      stack.at(-1).children.push(node);
      if (!match[4] && !VOID.has(tag)) stack.push(node);
      continue;
    }
    if (match[5]) stack.at(-1).children.push({ type: 'text', value: match[5] });
  }
  return root;
}

function attributes(source) {
  const attrs = {};
  const re = /([:@\w-]+)(?:=(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g;
  let match;
  while ((match = re.exec(source))) attrs[match[1].toLowerCase()] = decodeEntities(match[2] ?? match[3] ?? match[4] ?? '');
  return attrs;
}

function renderChildren(node, ctx) {
  return (node.children || []).map((child) => render(child, ctx)).join('');
}

function render(node, ctx) {
  if (node.type === 'text') {
    const trimmed = decodeEntities(node.value).replace(/\u00a0/g, ' ').trim();
    const shortcode = trimmed.match(/^\[envira-gallery id=['"](\d+)['"]\]$/);
    if (shortcode) return renderEnvira(shortcode[1], ctx);
    return trimmed ? `\n\n${trimmed}\n\n` : '';
  }
  if (dropped(node)) return '';
  const tag = node.tag;
  if (/^h[1-6]$/.test(tag)) return renderHeading(node, ctx);
  if (tag === 'p') {
    const text = renderInline(node.children, ctx).trim();
    return text ? `\n\n${text}\n\n` : '';
  }
  if (tag === 'br') return ' ';
  if (tag === 'hr') return '\n\n---\n\n';
  if (tag === 'ul' || tag === 'ol') return renderList(node, ctx);
  if (tag === 'figure') return renderFigure(node, ctx);
  if (tag === 'img') return renderImage(node, ctx);
  if (tag === 'a' || tag === 'strong' || tag === 'b' || tag === 'em' || tag === 'i') {
    return renderInline([node], ctx);
  }
  return renderChildren(node, ctx);
}

function renderText(value, ctx) {
  const decoded = decodeEntities(value).replace(/\u00a0/g, ' ');
  const shortcode = decoded.trim().match(/^\[envira-gallery id=['"](\d+)['"]\]$/);
  if (shortcode) return renderEnvira(shortcode[1], ctx);
  return decoded.replace(/[ \t\n\r]+/g, ' ');
}

function renderHeading(node, ctx) {
  const level = Number(node.tag[1]);
  const text = renderInline(node.children, ctx).trim();
  if (!text) return '';
  const id = node.attrs.id;
  if (id) return `\n\n<h${level} id="${escapeHtml(id)}">${escapeHtml(plainText(node))}</h${level}>\n\n`;
  return `\n\n${'#'.repeat(level)} ${text}\n\n`;
}

function renderList(node, ctx) {
  const ordered = node.tag === 'ol';
  let index = Number(node.attrs.start || 1);
  const items = [];
  for (const child of node.children || []) {
    if (child.tag !== 'li') continue;
    const body = listItem(child, ctx);
    if (!body) continue;
    const marker = ordered ? `${index}. ` : '- ';
    index += 1;
    const pad = ' '.repeat(marker.length);
    const lines = body.split('\n');
    items.push(lines.map((line, lineIndex) => (lineIndex === 0 ? marker + line : line ? pad + line : '')).join('\n'));
  }
  return items.length ? `\n\n${items.join('\n')}\n\n` : '';
}

function listItem(node, ctx) {
  const parts = [];
  for (const child of node.children || []) {
    if (child.type === 'text') {
      const text = decodeEntities(child.value).replace(/\s+/g, ' ').trim();
      if (text) parts.push(text);
      continue;
    }
    if (child.tag === 'ul' || child.tag === 'ol') {
      parts.push(render(child, ctx).trim());
      continue;
    }
    if (child.tag === 'p') {
      const text = renderInline(child.children, ctx).trim();
      if (text) parts.push(text);
      continue;
    }
    const rendered = render(child, ctx).trim();
    if (rendered) parts.push(rendered);
  }
  return parts.join('\n');
}

function renderFigure(node, ctx) {
  if (hasClass(node, 'wp-block-gallery')) {
    if (ctx.inlineGalleries) return renderChildren(node, ctx);
    for (const image of galleryImages(node, ctx)) ctx.gallery.push(image);
    return '';
  }
  const captionNode = (node.children || []).find((child) => child.tag === 'figcaption');
  const caption = captionNode ? plainText(captionNode).replace(/\s+/g, ' ').trim() : '';
  const body = (node.children || [])
    .filter((child) => child.tag !== 'figcaption')
    .map((child) => render(child, ctx))
    .join('');
  if (!body.trim()) return '';
  return caption ? `${body}\n\n${caption}\n\n` : body;
}

function galleryImages(node, ctx) {
  const images = [];
  const walk = (current) => {
    if (current.tag === 'figure' && hasClass(current, 'wp-block-image')) {
      const img = (current.children || []).find((child) => child.tag === 'img');
      const captionNode = (current.children || []).find((child) => child.tag === 'figcaption');
      const caption = captionNode ? plainText(captionNode).replace(/\s+/g, ' ').trim() : '';
      const record = img ? imageRecord(img, caption, ctx, true) : null;
      if (record) images.push(record);
      return;
    }
    for (const child of current.children || []) {
      if (!child.type) walk(child);
    }
  };
  walk(node);
  return images;
}

function renderImage(node, ctx) {
  const src = node.attrs.src || '';
  if (!src && !imageId(node)) return '';
  if (/fbcdn\.net|emoji\.php/i.test(src)) {
    ctx.notes.emoji += 1;
    return node.attrs.alt || '';
  }
  const id = imageId(node);
  if (ctx.featuredId && id === ctx.featuredId) {
    if (src.includes('localhost')) ctx.notes.localhost += 1;
    ctx.notes.featuredDuplicates += 1;
    return '';
  }
  const record = imageRecord(node, '', ctx, false);
  if (!record) return '';
  const alt = escapeAlt(record.alt);
  return `\n\n![${alt}](${record.publicUrl})\n\n`;
}

function renderInline(nodes, ctx) {
  let out = '';
  for (const node of nodes || []) {
    if (node.type === 'text') {
      out += renderText(node.value, ctx);
      continue;
    }
    if (dropped(node)) continue;
    const tag = node.tag;
    if (tag === 'br') {
      out += ' ';
      continue;
    }
    if (tag === 'strong' || tag === 'b') {
      const text = renderInline(node.children, ctx).trim();
      if (text) out += `**${text}**`;
      continue;
    }
    if (tag === 'em' || tag === 'i') {
      const text = renderInline(node.children, ctx).trim();
      if (text) out += `*${text}*`;
      continue;
    }
    if (tag === 'a') {
      out += renderLink(node, ctx);
      continue;
    }
    if (tag === 'img') {
      out += renderImage(node, ctx);
      continue;
    }
    out += renderInline(node.children, ctx);
  }
  return out.replace(/[ \t]{2,}/g, ' ');
}

function renderLink(node, ctx) {
  const href = rewriteUrl(node.attrs.href || '');
  const text = renderInline(node.children, ctx).trim();
  if (!href && !text) return '';
  if (!href) return text;
  if (!text) return `[${href}](${href})`;
  return `[${text.replace(/[\[\]]/g, '')}](${href})`;
}

function renderEnvira(id, ctx) {
  if (id !== '961') {
    ctx.notes.enviraSkipped.push(id);
    return '';
  }
  const ids = ctx.envira.get(id) || [];
  ctx.notes.enviraExpanded += ids.length;
  return ids
    .map((attachmentId) => {
      const record = recordFromAttachment(attachmentId, '', ctx);
      if (!record) return '';
      return `\n\n![${escapeAlt(record.alt)}](${record.publicUrl})\n\n`;
    })
    .join('');
}

function imageRecord(node, caption, ctx, keepFeatured) {
  const id = imageId(node);
  if (!keepFeatured && ctx.featuredId && id === ctx.featuredId) return null;
  return recordFromAttachment(id, caption, ctx, node.attrs.src || '', node.attrs.alt || '');
}

function recordFromAttachment(id, caption, ctx, src = '', alt = '') {
  if (!id && !src) return null;
  const attachment = id ? ctx.attachments.get(id) : undefined;
  const resolved = resolveUploads(src, attachment, ctx.exists);
  if (src.includes('localhost')) ctx.notes.localhost += 1;
  if (!resolved.key) {
    ctx.notes.missing.add(src || `attachment ${id || '?'}`);
    return null;
  }
  if (resolved.missing) ctx.notes.missing.add(resolved.key);
  const size = resolved.missing ? null : ctx.size(resolved.key);
  return {
    image: resolved.key,
    alt: (alt || attachment?.alt || '').replace(/\s+/g, ' ').trim(),
    caption: caption.replace(/\s+/g, ' ').trim(),
    publicUrl: `/media/${resolved.key}`,
    width: size?.width,
    height: size?.height,
  };
}

export function resolveUploads(src, attachment, exists) {
  let key = '';
  if (attachment?.file) {
    const attached = `uploads/${attachment.file.replace(/^\/+/, '')}`;
    if (exists(attached)) key = attached;
  }
  const fromUrl = uploadsKey(src);
  if (!key && fromUrl) {
    const full = fromUrl.replace(/-\d+x\d+(?=\.[A-Za-z0-9]+$)/, '');
    if (full !== fromUrl && exists(full)) key = full;
    else key = fromUrl;
  }
  return { key, missing: !key || !exists(key) };
}

function publicImageUrl(src, id, ctx) {
  const record = recordFromAttachment(id, '', ctx, src, '');
  return record?.publicUrl || rewriteUrl(src);
}

function uploadsKey(src) {
  if (!src) return '';
  let value = src;
  try {
    value = decodeURIComponent(src);
  } catch {
    value = src;
  }
  const match = value.match(/wp-content\/(uploads\/[^?\s"']+)/i);
  return match ? match[1] : '';
}

function imageId(node) {
  const match = (node.attrs.class || '').match(/wp-image-(\d+)/);
  return match ? match[1] : '';
}

function dropped(node) {
  return [...DROP_CLASSES].some((name) => hasClass(node, name));
}

function hasClass(node, name) {
  return (node.attrs?.class || '').split(/\s+/).includes(name);
}

function plainText(node) {
  if (node.type === 'text') return decodeEntities(node.value).replace(/\u00a0/g, ' ');
  return (node.children || []).map(plainText).join('');
}

function tidy(markdown) {
  return `${markdown.replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim()}\n`;
}

function escapeAlt(text) {
  return text.replace(/\s+/g, ' ').trim().replace(/[\[\]]/g, '');
}

function escapeHtml(text) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function decodeEntities(value) {
  return value
    .replace(/&nbsp;/g, ' ')
    .replace(/&#(\d+);/g, (_match, code) => String.fromCodePoint(Number(code)))
    .replace(/&#x([0-9a-f]+);/gi, (_match, code) => String.fromCodePoint(parseInt(code, 16)))
    .replace(/&quot;/g, '"')
    .replace(/&apos;|&#0*39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
}
