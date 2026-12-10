/** Turn imported Markdown HTML into the sections the public layouts expect. */

const BLOCK = /<(h[2-5]|p|ul|ol|blockquote|figure|div)\b[^>]*>[\s\S]*?<\/\1>/gi;

export function presentHome(html) {
  const parts = parseBlocks(html);
  let index = 0;
  const dates = [];
  while (index < parts.length && dates.length < 2 && isDate(parts[index])) {
    dates.push(parts[index]);
    index += 1;
  }
  if (dates.length < 2) return null;

  const map = isImage(parts[index]) ? parts[index++] : null;
  const banner = isImage(parts[index]) ? parts[index++] : null;
  const rest = parts.slice(index);
  const partnerAt = rest.findIndex((part) => part.type === 'h4' && /partnerzy|patronat/i.test(textOf(part.html)));
  const storyParts = partnerAt === -1 ? rest : rest.slice(0, partnerAt);
  const partnerParts = partnerAt === -1 ? [] : rest.slice(partnerAt);

  return {
    route: `${eventDates(dates)}${map ? illustration(map) : ''}`,
    story: `${banner ? bannerFigure(banner) : ''}${renderStory(storyParts)}`,
    partners: renderPartners(partnerParts),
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
    .map((part, index) => (part.type === 'h4' ? index : -1))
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
export function presentProse(html) {
  const parts = parseBlocks(html);
  if (parts.length === 0) return html;
  return renderFlow(parts, 3);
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

function renderPartners(parts) {
  if (parts.length === 0) return '';
  let html = '';
  let images = [];
  const flush = () => {
    if (images.length === 0) return;
    html += logoGrid(images);
    images = [];
  };
  for (const part of parts) {
    if (isImage(part)) {
      images.push(part);
    } else {
      flush();
      html += part.html;
    }
  }
  flush();
  return html;
}

function renderFlow(parts, minGroup) {
  let html = '';
  let images = [];
  const flush = () => {
    if (images.length === 0) return;
    html += images.length >= minGroup ? photoGallery(images) : images.map(contentFigure).join('\n');
    images = [];
  };
  for (const part of parts) {
    if (isImage(part)) images.push(part);
    else {
      flush();
      html += part.html;
    }
  }
  flush();
  return html;
}

function eventDates(parts) {
  const kinds = ['start', 'finish'];
  const items = parts
    .map((part, index) => {
      const text = textOf(part.html);
      const match = text.match(/^(\d{2}\.\d{2})\s+(.+)$/);
      const day = match?.[1] ?? text;
      const label = match?.[2] ?? '';
      return `<p class="event-date event-date--${kinds[index] ?? 'finish'}"><span class="event-day">${escapeHtml(day)}</span><span class="event-label">${escapeHtml(label)}</span></p>`;
    })
    .join('');
  return `<div class="event-dates">${items}</div>`;
}

function illustration(part) {
  const image = imageTag(part.html);
  return `<figure class="main-illustration">${image}</figure>`;
}

function bannerFigure(part) {
  const image = imageTag(part.html);
  return `<figure class="section-banner">${image}</figure>`;
}

function contentFigure(part) {
  const { src, alt } = imageAttrs(part.html);
  if (!src) return part.html;
  return `<figure class="content-figure"><a href="${escapeAttr(src)}"><img src="${escapeAttr(src)}" alt="${escapeAttr(alt)}" loading="lazy"></a></figure>`;
}

function photoGallery(parts) {
  const items = parts
    .map((part) => {
      const { src, alt } = imageAttrs(part.html);
      if (!src) return '';
      return `<li><a href="${escapeAttr(src)}"><img src="${escapeAttr(src)}" alt="${escapeAttr(alt)}" loading="lazy"></a></li>`;
    })
    .join('');
  return `<ul class="photo-gallery">${items}</ul>`;
}

function logoGrid(parts) {
  const items = parts
    .map((part) => {
      const { src, alt } = imageAttrs(part.html);
      if (!src) return '';
      return `<li><img src="${escapeAttr(src)}" alt="${escapeAttr(alt)}" loading="lazy"></li>`;
    })
    .join('');
  return `<ul class="logo-grid">${items}</ul>`;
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
  return `<li class="team-member"><figure><img src="${escapeAttr(src ?? '')}" alt="${escapeAttr(alt || name)}" loading="lazy">${caption}</figure><div>${rest.join('\n')}</div></li>`;
}

function imageTag(html) {
  const { src, alt } = imageAttrs(html);
  if (!src) return html;
  return `<img src="${escapeAttr(src)}" alt="${escapeAttr(alt)}">`;
}

function isDate(part) {
  return part?.type === 'p' && !isImage(part) && /^\d{2}\.\d{2}\s+\S/.test(textOf(part.html));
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
