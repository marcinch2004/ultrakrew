/** Read the fields the importer needs from a WordPress WXR export. */

export function parseWxr(xml) {
  const items = [];
  const parts = xml.split('<item>');
  for (const part of parts.slice(1)) {
    const end = part.indexOf('</item>');
    if (end === -1) continue;
    items.push(parseItem(part.slice(0, end)));
  }
  return items;
}

function parseItem(raw) {
  const categories = [];
  const categoryRe = /<category\b([^>]*)>(?:<!\[CDATA\[([\s\S]*?)\]\]>|([^<]*))<\/category>/g;
  let match;
  while ((match = categoryRe.exec(raw))) {
    const attrs = attributes(match[1]);
    categories.push({
      domain: attrs.domain || '',
      nicename: attrs.nicename || '',
      name: decodeCdata(match[2] ?? match[3] ?? ''),
    });
  }

  const meta = new Map();
  const metaRe =
    /<wp:postmeta>\s*<wp:meta_key>([\s\S]*?)<\/wp:meta_key>\s*<wp:meta_value>([\s\S]*?)<\/wp:meta_value>\s*<\/wp:postmeta>/g;
  while ((match = metaRe.exec(raw))) {
    const key = decodeCdata(match[1]).trim();
    if (!meta.has(key)) meta.set(key, decodeCdata(match[2]));
  }

  return {
    id: tag(raw, 'wp:post_id').trim(),
    title: decodeBasic(tag(raw, 'title')),
    slug: tag(raw, 'wp:post_name').trim(),
    date: tag(raw, 'wp:post_date').trim().slice(0, 10),
    status: tag(raw, 'wp:status').trim(),
    type: tag(raw, 'wp:post_type').trim(),
    author: tag(raw, 'dc:creator').trim(),
    excerpt: tag(raw, 'excerpt:encoded'),
    content: tag(raw, 'content:encoded'),
    attachmentUrl: tag(raw, 'wp:attachment_url').trim(),
    categories,
    meta,
  };
}

function tag(raw, name) {
  const open = `<${name}`;
  const start = raw.indexOf(open);
  if (start === -1) return '';
  const gt = raw.indexOf('>', start);
  const close = `</${name}>`;
  const end = raw.indexOf(close, gt + 1);
  if (gt === -1 || end === -1) return '';
  return decodeCdata(raw.slice(gt + 1, end)).trim();
}

export function decodeCdata(value) {
  if (!value) return '';
  if (!value.includes('<![CDATA[')) return decodeBasic(value);
  let out = '';
  const re = /<!\[CDATA\[([\s\S]*?)\]\]>/g;
  let match;
  while ((match = re.exec(value))) out += match[1];
  return out;
}

function decodeBasic(value) {
  return value
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, '&');
}

function attributes(source) {
  const attrs = {};
  const re = /([:\w-]+)="([^"]*)"/g;
  let match;
  while ((match = re.exec(source))) attrs[match[1]] = match[2];
  return attrs;
}
