const OPAQUE_WORD = /^(unnamed|img|dsc|screenshot|image|obraz|photo|zdjecie|scaled|copy)$/;

/** A short ASCII slug. Polish letters are folded, and the result is capped. */
export function slugify(value) {
  const slug = String(value || '')
    .replace(/ł/gi, 'l')
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/&/g, ' i ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .split('-')
    .filter((part) => !CREDIT.has(part))
    .join('-');
  if (slug.length <= 50) return slug;
  const cut = slug.slice(0, 50);
  const dash = cut.lastIndexOf('-');
  return (dash > 20 ? cut.slice(0, dash) : cut).replace(/-+$/g, '');
}

const CREDIT = new Set(['fot', 'facebook', 'photo', 'img', 'image', 'obraz']);

/** True when a file stem is a camera id, a Facebook id, or another name that does not describe the picture. */
export function isOpaqueStem(stem) {
  const value = slugify(stem);
  if (!value) return true;
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(value)) return true;
  if (/^[0-9a-f]{16,}$/.test(value)) return true;
  if (OPAQUE_WORD.test(value)) return true;
  const letters = value.replace(/[^a-z]/g, '');
  const digits = value.replace(/\D/g, '');
  if (letters.length < 3) return true;
  if (digits.length >= 8 && digits.length > letters.length) return true;
  return false;
}

/** Remove size suffixes and a leading or trailing copy number from a file stem. */
export function cleanFileStem(filename) {
  const base = filename.replace(/\.[^.]+$/, '');
  return tidyStem(base);
}

/** Drop a trailing copy number and a WordPress size suffix from an already slugged label. */
export function tidyStem(value) {
  let stem = slugify(value);
  stem = stem.replace(/^\d+-/, '').replace(/-\d+$/, '');
  stem = stem.replace(/-\d+x\d+$/, '').replace(/-scaled$/, '').replace(/-\d+px$/, '');
  return stem.replace(/^-+|-+$/g, '');
}

/**
 * Pick the object name. Alt text wins, then a readable file name, then a short caption.
 * The fallback is the section or the role, so the file is still tied to the entry.
 */
export function chooseStem({ alt, filename, caption, section, role }) {
  const fromAlt = tidyStem(alt);
  if (fromAlt && !isOpaqueStem(fromAlt)) return { stem: fromAlt, namedBy: 'alt' };
  const fromFile = cleanFileStem(filename || '');
  if (fromFile && !isOpaqueStem(fromFile)) return { stem: fromFile, namedBy: 'filename' };
  const fromCaption = tidyStem(caption);
  if (fromCaption && !isOpaqueStem(fromCaption) && fromCaption.length >= 3) {
    return { stem: fromCaption, namedBy: 'caption' };
  }
  const fromSection = slugify(section);
  if (fromSection) return { stem: fromSection, namedBy: 'section' };
  return { stem: role === 'featured' ? 'glowne' : 'galeria', namedBy: 'entry' };
}

/** First free `folder/stem.ext`, then `folder/stem-2.ext`. */
export function allocateKey(used, folder, stem, ext) {
  let candidate = stem || 'zdjecie';
  let n = 2;
  while (used.has(`${folder}/${candidate}${ext}`)) {
    candidate = `${stem}-${n}`;
    n += 1;
  }
  const key = `${folder}/${candidate}${ext}`;
  used.add(key);
  return `uploads/${key}`;
}

/** Local media path, or null when the reference is already an external URL. */
export function normalizeKey(raw) {
  let value = String(raw || '').trim().replace(/^["']|["']$/g, '');
  if (!value || value.startsWith('https://') || value.startsWith('http://')) {
    const site = value.match(/^https?:\/\/(?:www\.)?ultrakrew\.pl\/wp-content\/(uploads\/[^?#]+)/i);
    if (!site) return null;
    value = site[1];
  }
  value = value.replace(/^\/media\//, '').replace(/^\/+/, '').split('?')[0];
  if (!value.startsWith('uploads/') || value.includes('..')) return null;
  return value;
}

/** The referenced file, or the full-size original when the reference is a WordPress size variant. */
export function resolveSourceKey(key, exists) {
  const candidates = [key];
  const sized = key.match(/^(.*)-\d+x\d+(\.[^.]+)$/i);
  if (sized) candidates.push(`${sized[1]}${sized[2]}`);
  const scaled = key.match(/^(.*)-scaled(\.[^.]+)$/i);
  if (scaled) candidates.push(`${scaled[1]}${scaled[2]}`);
  return candidates.find((candidate) => exists(candidate)) || null;
}

function unquote(value) {
  const trimmed = value.trim();
  if ((trimmed.startsWith('"') && trimmed.endsWith('"')) || (trimmed.startsWith("'") && trimmed.endsWith("'"))) {
    return trimmed.slice(1, -1);
  }
  return trimmed;
}

function captionAfter(lines, index) {
  for (let i = index + 1; i < lines.length; i += 1) {
    const line = lines[i].trim();
    if (!line) continue;
    if (line.startsWith('!') || line.startsWith('#') || line.startsWith('<') || line.startsWith('|')) return '';
    if (line.length > 70 || /https?:\/\//.test(line)) return '';
    return line.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
  }
  return '';
}

/** Image references in one Markdown entry. External R2 URLs are ignored. */
export function collectReferences(text) {
  const end = text.indexOf('\n---\n', 4);
  if (!text.startsWith('---\n') || end === -1) return [];
  const frontmatter = text.slice(4, end);
  const body = text.slice(end + 5);
  const refs = [];
  const featuredAlt = unquote((frontmatter.match(/^featuredImageAlt:\s*(.+)$/m) || [])[1] || '');
  const featured = frontmatter.match(/^featuredImage:\s*(\S+)/m);
  if (featured && normalizeKey(featured[1])) {
    refs.push({ raw: featured[1], role: 'featured', alt: featuredAlt, caption: '', section: '' });
  }
  const lines = frontmatter.split('\n');
  for (let i = 0; i < lines.length; i += 1) {
    const image = lines[i].match(/^\s*- image:\s*(\S+)/);
    if (!image || !normalizeKey(image[1])) continue;
    let alt = '';
    let caption = '';
    for (let j = i + 1; j < lines.length; j += 1) {
      if (/^\s*- image:/.test(lines[j]) || /^[A-Za-z]/.test(lines[j])) break;
      const altLine = lines[j].match(/^\s+alt:\s*(.*)$/);
      const captionLine = lines[j].match(/^\s+caption:\s*(.*)$/);
      if (altLine) alt = unquote(altLine[1]);
      if (captionLine) caption = unquote(captionLine[1]);
    }
    refs.push({ raw: image[1], role: 'gallery', alt, caption, section: '' });
  }
  let section = '';
  const bodyLines = body.split('\n');
  for (let i = 0; i < bodyLines.length; i += 1) {
    const line = bodyLines[i];
    const heading = line.match(/^#{1,6}\s+(.+)/) || line.match(/<h[1-6][^>]*>([\s\S]*?)<\/h[1-6]>/i);
    if (heading) {
      section = heading[1].replace(/<[^>]+>/g, '').trim();
      continue;
    }
    const markdownImage = line.match(/!\[([^\]]*)\]\(([^)\s]+)\)/);
    if (markdownImage && normalizeKey(markdownImage[2])) {
      refs.push({
        raw: markdownImage[2],
        role: 'body',
        alt: markdownImage[1],
        caption: captionAfter(bodyLines, i),
        section,
      });
    }
    for (const match of line.matchAll(/\bsrc="([^"]+)"/g)) {
      if (normalizeKey(match[1])) {
        refs.push({ raw: match[1], role: 'html', alt: '', caption: '', section });
      }
    }
  }
  return refs;
}

/**
 * One R2 object per source file. A file used by a single entry lives under that entry's slug.
 * A file used by several entries lives under `wspolne`.
 */
export function planObjects(entries) {
  const groups = new Map();
  for (const entry of entries) {
    for (const ref of entry.refs) {
      const key = ref.sourceKey;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push({ ...ref, slug: entry.slug });
    }
  }
  const used = new Set();
  const objects = [];
  for (const [sourceKey, refs] of groups) {
    const slugs = [...new Set(refs.map((ref) => ref.slug))];
    const folder = slugs.length === 1 ? slugs[0] : 'wspolne';
    const ranked = [...refs].sort((a, b) => rank(b) - rank(a));
    const choice = chooseStem({
      alt: ranked.find((ref) => ref.alt)?.alt,
      filename: sourceKey.split('/').pop(),
      caption: ranked.find((ref) => ref.caption)?.caption,
      section: ranked.find((ref) => ref.section)?.section,
      role: ranked[0].role,
    });
    const ext = (sourceKey.match(/\.[^.]+$/) || [''])[0].toLowerCase();
    objects.push({
      sourceKey,
      objectKey: allocateKey(used, folder, choice.stem, ext),
      namedBy: choice.namedBy,
      slugs,
      raws: [...new Set(refs.map((ref) => ref.raw))],
    });
  }
  return objects;
}

function rank(ref) {
  if (slugify(ref.alt) && !isOpaqueStem(slugify(ref.alt))) return 3;
  if (!isOpaqueStem(cleanFileStem(ref.sourceKey?.split('/').pop() || ''))) return 2;
  if (slugify(ref.caption)) return 1;
  return 0;
}
