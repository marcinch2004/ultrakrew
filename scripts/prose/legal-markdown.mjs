/** Turn WordPress legal HTML into Markdown the editor can style. Words stay. */

const VOID = new Set(['br', 'hr', 'img', 'wbr']);

const DROP_HEADING = [/^Regulamin i polityka prywatności aplikacji/i];

export function convertLegalDocument(source, { tocDepth } = {}) {
  const match = source.match(/^---\n([\s\S]*?\n)---\n([\s\S]*)$/);
  if (!match) throw new Error('Legal file is missing front matter');
  let frontmatter = match[1];
  if (tocDepth && !/^tocDepth:/m.test(frontmatter)) {
    frontmatter = `${frontmatter.trimEnd()}\ntocDepth: ${tocDepth}\n`;
  }
  const body = legalHtmlToMarkdown(match[2]);
  return `---\n${frontmatter}---\n\n${body.trim()}\n`;
}

export function legalHtmlToMarkdown(html) {
  const root = parseHtml(html);
  return renderBlocks(root.children).trim();
}

/** Visible words, without list numbers, table of contents, or the dropped title. */
export function legalPlainText(source) {
  const body = source.replace(/^---\n[\s\S]*?\n---\n/, '');
  if (body.includes('wp-block-')) return plainFromHtml(body);
  return plainFromMarkdown(body);
}

function plainFromHtml(html) {
  const root = parseHtml(html);
  const parts = [];
  const walk = (nodes) => {
    for (const node of nodes) {
      if (node.type === 'text') continue;
      if (node.tag === 'div' && hasClass(node, 'toc-container')) continue;
      if (node.tag === 'div') {
        walk(node.children);
        continue;
      }
      if (/^h[2-4]$/.test(node.tag) || node.tag === 'p') {
        if (isBackToTop(node)) continue;
        const text = repairSection(collapse(textOf(node)));
        if (!text || DROP_HEADING.some((pattern) => pattern.test(text))) continue;
        if (node.tag === 'p') {
          const list = numberedLines(inlinePieces(node.children));
          parts.push(list ? list.map((item) => item.text).join('\n') : text);
        } else parts.push(text);
        continue;
      }
      if (node.tag === 'ol' || node.tag === 'ul') {
        parts.push(listPlain(node));
        continue;
      }
      if (node.tag === 'hr') continue;
      walk(node.children || []);
    }
  };
  walk(root.children);
  return normalizePlain(parts.join('\n'));
}

function listPlain(node) {
  return node.children
    .filter((child) => child.tag === 'li')
    .map((item) => {
      const chunks = [];
      const inline = [];
      const flush = () => {
        const text = collapse(textOfNodes(inline));
        inline.length = 0;
        if (text) chunks.push(text);
      };
      for (const child of item.children) {
        if (child.tag === 'ol' || child.tag === 'ul') {
          flush();
          chunks.push(listPlain(child));
        } else if (child.tag === 'p') {
          flush();
          chunks.push(collapse(textOf(child)));
        } else inline.push(child);
      }
      flush();
      return chunks.join('\n');
    })
    .join('\n');
}

function plainFromMarkdown(markdown) {
  const text = markdown
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\*\*/g, '')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^\s*(?:[-*]|\d+\.)\s+/gm, '')
    .replace(/^---$/gm, '');
  return normalizePlain(text);
}

function normalizePlain(text) {
  return text
    .replace(/\u00a0/g, ' ')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/\n{2,}/g, '\n')
    .trim();
}

function parseHtml(html) {
  const root = { type: 'element', tag: 'root', attrs: {}, children: [] };
  const stack = [root];
  const expression = /<!--[\s\S]*?-->|<\/([a-zA-Z0-9]+)\s*>|<([a-zA-Z0-9]+)([^>]*)>|([^<]+)/g;
  let match;
  while ((match = expression.exec(html))) {
    if (match[0].startsWith('<!--')) continue;
    if (match[1]) {
      const tag = match[1].toLowerCase();
      while (stack.length > 1 && stack.at(-1).tag !== tag) stack.pop();
      if (stack.length > 1) stack.pop();
      continue;
    }
    if (match[2]) {
      const tag = match[2].toLowerCase();
      const node = { type: 'element', tag, attrs: parseAttrs(match[3]), children: [] };
      stack.at(-1).children.push(node);
      const selfClosing = VOID.has(tag) || /\/\s*$/.test(match[3]);
      if (!selfClosing) stack.push(node);
      continue;
    }
    stack.at(-1).children.push({ type: 'text', value: decode(match[4]) });
  }
  return root;
}

function parseAttrs(raw) {
  const attrs = {};
  const expression = /([a-zA-Z_:][-a-zA-Z0-9_:.]*)\s*=\s*("([^"]*)"|'([^']*)')/g;
  let match;
  while ((match = expression.exec(raw))) attrs[match[1].toLowerCase()] = match[3] ?? match[4] ?? '';
  return attrs;
}

function decode(text) {
  return text
    .replace(/&nbsp;/gi, ' ')
    .replace(/&sect;/gi, '§')
    .replace(/&quot;/gi, '"')
    .replace(/&#0?39;|&apos;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&#x([0-9a-f]+);/gi, (_, code) => String.fromCodePoint(parseInt(code, 16)))
    .replace(/&amp;/gi, '&');
}

function renderBlocks(nodes) {
  const blocks = [];
  for (const node of nodes) {
    const block = renderBlock(node);
    if (block.trim()) blocks.push(block.trim());
  }
  return blocks.join('\n\n');
}

function renderBlock(node) {
  if (node.type === 'text') return node.value.trim() ? escapeText(collapse(node.value)) : '';
  if (node.tag === 'div') {
    if (hasClass(node, 'toc-container')) return '';
    return renderBlocks(node.children);
  }
  if (node.tag === 'h2' || node.tag === 'h3' || node.tag === 'h4') return renderHeading(node);
  if (node.tag === 'p') return renderParagraph(node);
  if (node.tag === 'ol' || node.tag === 'ul') return renderList(node, 0);
  if (node.tag === 'hr') return '---';
  return renderBlocks(node.children || []);
}

function renderHeading(node) {
  const text = repairSection(collapse(textOf(node)));
  if (!text || DROP_HEADING.some((pattern) => pattern.test(text))) return '';
  if (/^Statut przyjęto/i.test(text)) return text;
  const level = Number(node.tag[1]);
  return `${'#'.repeat(level)} ${text}`;
}

function renderParagraph(node) {
  if (isBackToTop(node)) return '';
  const text = repairSection(collapse(textOf(node)));
  if (!text) return '';
  if (/^§\s*\d/.test(text)) return `### ${text}`;
  const pieces = inlinePieces(node.children);
  const list = numberedLines(pieces);
  if (list) return list.map((item, index) => `${index + 1}. ${item.text}`).join('\n');
  return escapeInline(pieces).replace(/\s*\n\s*/g, ' ').replace(/[ \t]{2,}/g, ' ').trim();
}

function renderList(node, depth) {
  const ordered = node.tag === 'ol';
  const start = Number(node.attrs.start) || 1;
  const items = node.children.filter((child) => child.tag === 'li');
  return items
    .map((item, index) => {
      const marker = ordered ? `${start + index}. ` : '- ';
      const pad = '   '.repeat(depth);
      const body = renderListItem(item, depth);
      const lines = body.split('\n');
      return lines
        .map((line, lineIndex) => {
          if (!line) return '';
          if (lineIndex === 0) return `${pad}${marker}${line}`;
          if (line.startsWith(' ')) return line;
          return `${pad}   ${line}`;
        })
        .join('\n');
    })
    .join('\n');
}

function renderListItem(item, depth) {
  const parts = [];
  const inline = [];
  const flush = () => {
    const pieces = inline.splice(0, inline.length);
    const text = escapeInline(inlinePieces(pieces)).replace(/\s*\n\s*/g, ' ').replace(/[ \t]{2,}/g, ' ').trim();
    if (text) parts.push(text);
  };
  for (const child of item.children) {
    if (child.type === 'text' && !child.value.trim()) continue;
    if (child.tag === 'ol' || child.tag === 'ul') {
      flush();
      parts.push(renderList(child, depth + 1));
    } else if (child.tag === 'p') {
      flush();
      const paragraph = renderParagraph(child);
      if (paragraph) parts.push(paragraph);
    } else inline.push(child);
  }
  flush();
  return parts.join('\n\n');
}

function numberedLines(pieces) {
  const lines = escapeInline(pieces)
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
  if (lines.length < 2) return null;
  const items = [];
  for (const line of lines) {
    const parsed = parseNumbered(line, items.length + 1);
    if (parsed) items.push(parsed);
    else if (items.length) items[items.length - 1].text += ` ${line}`;
    else return null;
  }
  return items.length >= 2 ? items : null;
}

function parseNumbered(line, expected) {
  const dotted = line.match(/^(\d+)\.\s*(.+)$/);
  const spaced = line.match(/^(\d+)\s+(.+)$/);
  const match = dotted || spaced;
  if (!match || Number(match[1]) !== expected) return null;
  return { n: Number(match[1]), text: match[2].trim() };
}

function inlinePieces(nodes) {
  const pieces = [];
  const walk = (list, strong) => {
    for (const node of list) {
      if (node.type === 'text') {
        if (node.value) pieces.push({ text: node.value, strong });
        continue;
      }
      if (node.tag === 'br') {
        pieces.push({ break: true });
        continue;
      }
      if (node.tag === 'a') {
        const href = node.attrs.href || '';
        const label = collapse(textOf(node));
        if (label && href) pieces.push({ link: { label, href }, strong });
        else walk(node.children, strong);
        continue;
      }
      if (node.tag === 'strong' || node.tag === 'b') {
        walk(node.children, true);
        continue;
      }
      walk(node.children || [], strong);
    }
  };
  walk(nodes, false);
  return pieces;
}

function escapeInline(pieces) {
  let out = '';
  let strong = false;
  const setStrong = (next) => {
    if (next === strong) return;
    out += '**';
    strong = next;
  };
  for (const piece of pieces) {
    if (piece.break) {
      setStrong(false);
      out += '\n';
      continue;
    }
    setStrong(Boolean(piece.strong));
    if (piece.link) out += `[${escapeText(piece.link.label)}](${piece.link.href})`;
    else out += escapeText(piece.text);
  }
  setStrong(false);
  return out;
}

function escapeText(text) {
  return text.replace(/\\/g, '\\\\').replace(/[*[\]]/g, '\\$&');
}

function textOf(node) {
  return textOfNodes(node.children || []);
}

function textOfNodes(nodes) {
  return nodes
    .map((node) => (node.type === 'text' ? node.value : node.tag === 'br' ? '\n' : textOfNodes(node.children || [])))
    .join('');
}

function isBackToTop(node) {
  return /wróć do góry/i.test(collapse(textOf(node)));
}

export function repairSection(text) {
  return text.replace(/^&(?:amp;)?\s+(?=\d)/, '§ ');
}

function collapse(text) {
  return text.replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
}

function hasClass(node, name) {
  return ` ${node.attrs.class || ''} `.includes(` ${name} `);
}
