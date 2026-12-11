import { imageSizes, responsiveImage } from './images.mjs';

/** Turn imported Markdown HTML into the sections the public layouts expect. */

const BLOCK = /<(h[2-5]|p|ul|ol|blockquote|figure|div)\b[^>]*>[\s\S]*?<\/\1>/gi;

/** The first image is the route map. Dates and logo rows are page fields, not body copy. */
export function presentHome(html) {
  const parts = parseBlocks(html);
  const mapAt = parts.findIndex(isImage);
  if (mapAt === -1) return null;

  const map = parts[mapAt];
  const banner = isImage(parts[mapAt + 1]) ? parts[mapAt + 1] : null;
  const rest = parts.slice(mapAt + (banner ? 2 : 1));

  return {
    route: illustration(map),
    story: `${banner ? bannerFigure(banner) : ''}${pinEditionPoster(renderStory(rest))}`,
  };
}

export function presentTeam(html) {
  const parts = parseBlocks(html);
  const title = parts.find((part) => part.type === 'h2');
  const body = title ? parts.slice(parts.indexOf(title) + 1) : parts;
  const members = [];
  let current = null;
  const loose = [];

  for (const part of body) {
    if (isImage(part)) {
      if (current) members.push(current);
      current = { image: part, rest: [] };
    } else if (current) {
      current.rest.push(part);
    } else {
      loose.push(part.html);
    }
  }
  if (current) members.push(current);
  if (members.length === 0) return null;

  const cards = members.map((member) => memberCard(member)).join('');
  return `${title ? title.html : ''}${loose.join('\n')}<ul class="team-list">${cards}</ul>`;
}

export function presentSupport(html) {
  const parts = parseBlocks(html);
  const headings = parts
    .map((part, index) => (part.type === 'h3' || part.type === 'h4' ? index : -1))
    .filter((index) => index >= 0);
  if (headings.length === 0) return null;

  const title = parts.find((part) => part.type === 'h2');
  const split = headings[1] ?? parts.length;
  const account = parts.slice(0, split).filter((part) => part !== title);
  const contact = parts.slice(split);
  return {
    title: title ? title.html : '',
    account: renderFlow(account, Number.POSITIVE_INFINITY),
    contact: renderFlow(contact, Number.POSITIVE_INFINITY),
  };
}

/** Group photo runs and make single pictures open in the lightbox. */
export function presentProse(html, label = '', lead = '') {
  const parts = parseBlocks(html);
  const rendered = parts.length === 0 ? html : renderFlow(parts, 3, label);
  return markLead(rendered, lead);
}

const PL = { ą: 'a', ć: 'c', ę: 'e', ł: 'l', ń: 'n', ó: 'o', ś: 's', ź: 'z', ż: 'z' };

/** Legal pages keep their contents in the layout, built from the headings. */
export function presentLegal(html, depth = 2) {
  const used = new Set();
  const headings = [];
  const body = html.replace(/<h([23])\b([^>]*)>([\s\S]*?)<\/h\1>/gi, (full, level, attrs, inner) => {
    const text = textOf(inner);
    if (!text) return full;
    let id = slugify(text);
    const base = id;
    let n = 2;
    while (used.has(id)) id = `${base}-${n++}`;
    used.add(id);
    headings.push({ level: Number(level), id, text });
    const rest = attrs.replace(/\s(?:id|class)="[^"]*"/gi, '');
    return `<h${level}${rest} id="${escapeAttr(id)}">${inner}</h${level}>`;
  });
  return { html: body, toc: legalToc(headings, depth) };
}

function legalToc(headings, depth) {
  const items = ['<p><a href="#tresc">Do góry</a></p>'];
  if (depth >= 3) {
    let index = 0;
    while (index < headings.length) {
      const heading = headings[index];
      if (heading.level !== 2) {
        items.push(tocLink(heading));
        index += 1;
        continue;
      }
      const children = [];
      let next = index + 1;
      while (next < headings.length && headings[next].level === 3) children.push(headings[next++]);
      if (children.length > 0) {
        items.push(`<p class="toc-label">${escapeHtml(heading.text)}</p>`);
        items.push(...children.map(tocLink));
      } else items.push(tocLink(heading));
      index = next;
    }
  } else {
    items.push(...headings.filter((heading) => heading.level === 2).map(tocLink));
  }
  return items.join('\n');
}

function tocLink(heading) {
  return `<p><a href="#${escapeAttr(heading.id)}">${escapeHtml(heading.text)}</a></p>`;
}

function slugify(text) {
  const ascii = [...text.toLowerCase()].map((char) => PL[char] ?? char).join('');
  const slug = ascii
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  return slug || 'sekcja';
}

function markLead(html, lead) {
  const wanted = comparable(lead || '');
  if (!wanted) return html;
  return html.replace(/<p>([\s\S]*?)<\/p>/, (full, inner) => {
    if (comparable(inner) !== wanted) return full;
    return `<p class="dek">${inner}</p>`;
  });
}

function comparable(text) {
  return textOf(text)
    .replace(/[“”„«»"]/g, '"')
    .replace(/[‘’']/g, "'");
}

function parseBlocks(html) {
  const parts = [];
  const expression = new RegExp(BLOCK.source, 'gi');
  let match;
  let cursor = 0;
  while ((match = expression.exec(html))) {
    const gap = html.slice(cursor, match.index).trim();
    if (gap) parts.push(blockFrom(gap));
    parts.push(blockFrom(match[0]));
    cursor = match.index + match[0].length;
  }
  const tail = html.slice(cursor).trim();
  if (tail) parts.push(blockFrom(tail));
  return parts;
}

function blockFrom(html) {
  const match = html.match(/^<(h[2-5]|p|ul|ol|blockquote|figure|div)\b/i);
  return { type: match ? match[1].toLowerCase() : 'raw', html };
}

/** The edition heading, its short note, and the poster share one left edge. */
function pinEditionPoster(html) {
  return html.replace(
    /(<h3\b[^>]*>[\s\S]*?<\/h3>)(\s*(?:<p\b[^>]*>[\s\S]*?<\/p>\s*)*)(<figure class="content-figure">[\s\S]*?<\/figure>)/,
    (_, heading, copy, figure) => {
      const sized = figure.replace(/sizes="[^"]*"/, `sizes="${escapeAttr(imageSizes.poster)}"`);
      return `<div class="edition-poster"><div class="edition-poster-copy">${heading}${copy}</div>${sized}</div>`;
    },
  );
}

function renderStory(parts) {
  const sections = [];
  let current = [];
  const flush = () => {
    if (current.length === 0) return;
    const inner = renderFlow(current, 3);
    const headed = current.some((part) => part.type === 'h2');
    sections.push(headed ? `<section class="story">${inner}</section>` : inner);
    current = [];
  };
  for (const part of parts) {
    if (part.type === 'h2' && current.length > 0) flush();
    current.push(part);
  }
  flush();
  return sections.join('\n');
}

function renderFlow(parts, minGroup, fallbackLabel = '') {
  let html = '';
  let images = [];
  let heading = fallbackLabel;
  const flush = () => {
    if (images.length === 0) return;
    const alts = altsFor(images, heading);
    html +=
      images.length >= minGroup
        ? photoGallery(images, alts)
        : images.map((part, index) => contentFigure(part, alts[index])).join('\n');
    images = [];
  };
  for (const part of parts) {
    if (isImage(part)) {
      images.push(part);
      continue;
    }
    flush();
    if (/^h[2-5]$/.test(part.type)) heading = textOf(part.html);
    html += part.html;
  }
  flush();
  return html;
}

function illustration(part) {
  const image = imageTag(part.html, imageSizes.hero);
  return `<figure class="main-illustration">${image}</figure>`;
}

function bannerFigure(part) {
  const image = imageTag(part.html, imageSizes.hero, 'high');
  return `<figure class="section-banner">${image}</figure>`;
}

function contentFigure(part, alt) {
  const { src } = imageAttrs(part.html);
  if (!src) return part.html;
  const image = renderImg({ src, alt, loading: 'lazy', sizes: imageSizes.figure });
  return `<figure class="content-figure"><a${linkAttrs(src)}>${image}</a></figure>`;
}

function photoGallery(parts, alts) {
  const items = parts
    .map((part, index) => {
      const { src } = imageAttrs(part.html);
      if (!src) return '';
      const image = renderImg({ src, alt: alts[index], loading: 'lazy', sizes: imageSizes.gallery });
      return `<li><a${linkAttrs(src)}>${image}</a></li>`;
    })
    .join('');
  return `<ul class="photo-gallery">${items}</ul>`;
}

function memberCard(member) {
  const captions = [];
  const rest = [];
  let seenHeading = false;
  for (const part of member.rest) {
    if (!seenHeading && part.type === 'p') captions.push(textOf(part.html));
    else {
      if (/^h[2-5]$/.test(part.type)) seenHeading = true;
      rest.push(part.html);
    }
  }
  const name = textOf(rest.find((html) => /^<h[2-5]\b/i.test(html)) ?? '');
  const { src, alt } = imageAttrs(member.image.html);
  const caption = captions
    .filter(Boolean)
    .map((line) => `<figcaption>${escapeHtml(line)}</figcaption>`)
    .join('');
  const image = renderImg({
    src,
    alt: usableAlt(alt, src) || name,
    loading: 'lazy',
    sizes: imageSizes.team,
  });
  return `<li class="team-member"><figure>${image}${caption}</figure><div>${rest.join('\n')}</div></li>`;
}

function imageTag(html, sizes, priority) {
  const { src, alt } = imageAttrs(html);
  if (!src) return html;
  return renderImg({ src, alt: usableAlt(alt, src) || 'Zdjęcie', sizes, priority });
}

function linkAttrs(src) {
  const picture = responsiveImage(src);
  const href = picture.full || src;
  const width = picture.full ? picture.fullWidth : picture.width;
  const height = picture.full ? picture.fullHeight : picture.height;
  const size = width && height ? ` data-pswp-width="${width}" data-pswp-height="${height}"` : '';
  return ` href="${escapeAttr(href)}"${size}`;
}

function renderImg({ src, alt, loading, sizes, priority }) {
  const responsive = responsiveImage(src, sizes);
  const attrs = [
    `src="${escapeAttr(src)}"`,
    responsive.srcset ? `srcset="${escapeAttr(responsive.srcset)}"` : '',
    responsive.srcset && responsive.sizes ? `sizes="${escapeAttr(responsive.sizes)}"` : '',
    `alt="${escapeAttr(alt)}"`,
    responsive.width ? `width="${responsive.width}"` : '',
    responsive.height ? `height="${responsive.height}"` : '',
    loading ? `loading="${loading}"` : '',
    priority ? `fetchpriority="${priority}"` : '',
    !priority && loading === 'lazy' ? 'fetchpriority="low"' : '',
    loading === 'lazy' ? 'decoding="async"' : '',
  ].filter(Boolean);
  return `<img ${attrs.join(' ')}>`;
}

function altsFor(parts, context) {
  const missing = parts.filter((part) => {
    const { src, alt } = imageAttrs(part.html);
    return !usableAlt(alt, src);
  }).length;
  let count = 0;
  return parts.map((part) => {
    const { src, alt } = imageAttrs(part.html);
    const usable = usableAlt(alt, src);
    if (usable) return usable;
    count += 1;
    if (context && missing > 1) return `${context}, zdjęcie ${count}`;
    if (context) return context;
    if (missing > 1) return `Zdjęcie ${count}`;
    return 'Zdjęcie';
  });
}

function usableAlt(alt, src) {
  const text = alt.trim();
  if (!text) return '';
  const stem = fileStem(src);
  if (text.toLowerCase() === stem.toLowerCase()) return '';
  if (/\d+px$/i.test(text) && !text.includes(' ')) return '';
  return text;
}

function fileStem(src) {
  const name = decodeURIComponent(src.split('?')[0].split('/').pop() || '');
  return name.replace(/\.[a-z0-9]+$/i, '');
}

function isImage(part) {
  if (!part) return false;
  if (!/<img\b/i.test(part.html)) return false;
  const withoutImage = part.html.replace(/<img\b[^>]*>/gi, '');
  return textOf(withoutImage) === '';
}

function imageAttrs(html) {
  const tag = html.match(/<img\b[^>]*>/i)?.[0] ?? '';
  return {
    src: attr(tag, 'src') ?? '',
    alt: attr(tag, 'alt') ?? '',
  };
}

function attr(tag, name) {
  const match = tag.match(new RegExp(`\\b${name}\\s*=\\s*("|\')([\\s\\S]*?)\\1`, 'i'));
  return match?.[2];
}

function textOf(html) {
  return html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function escapeHtml(value) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeAttr(value) {
  return escapeHtml(value).replace(/"/g, '&quot;');
}
