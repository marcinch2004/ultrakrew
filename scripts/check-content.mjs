import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve('src/content');
const errors = [];

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (entry.name.endsWith('.md')) check(full);
  }
}

function check(file) {
  const raw = fs.readFileSync(file, 'utf8');
  const frontmatter = raw.match(/^---\n([\s\S]*?)\n---/);
  if (!frontmatter) {
    errors.push(`${file}: missing frontmatter`);
    return;
  }
  const slug = frontmatter[1].match(/^slug:\s*["']?([^"'\n]+)["']?\s*$/m);
  const basename = path.basename(file, '.md');
  if (!slug) {
    errors.push(`${file}: slug is required and must match the file name`);
    return;
  }
  if (slug[1] !== basename) {
    errors.push(`${file}: slug "${slug[1]}" does not match file name "${basename}"`);
  }
}

const homepage = path.join(root, 'pages/homepage.md');
if (!fs.existsSync(homepage) || !/^layout:\s*home\s*$/m.test(fs.readFileSync(homepage, 'utf8'))) {
  errors.push('src/content/pages/homepage.md must exist and use layout: home');
}

walk(root);

if (errors.length > 0) {
  console.error(errors.join('\n'));
  process.exit(1);
}

console.log('Content filenames match their slugs.');
