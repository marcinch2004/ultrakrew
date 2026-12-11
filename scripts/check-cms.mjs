import fs from 'node:fs';
import path from 'node:path';

const configPath = path.resolve('public/admin/config.yml');
const yaml = fs.readFileSync(configPath, 'utf8');
const errors = [];

function hasField(name) {
  return new RegExp(`name:\\s*${name}(?![A-Za-z])`).test(yaml);
}

const schemaFields = [
  'title',
  'date',
  'slug',
  'excerpt',
  'featuredImage',
  'featuredImageAlt',
  'gallery',
  'image',
  'alt',
  'caption',
  'categories',
  'tags',
  'seoTitle',
  'seoDescription',
  'draft',
  'author',
  'layout',
  'edition',
  'openingBlood',
  'route',
  'start',
  'finish',
  'partners',
  'patrons',
  'counters',
  'bloodLitres',
  'people',
  'kilometres',
  'bankAccount',
  'lead',
  'tocDepth',
  'body',
];

for (const name of schemaFields) {
  if (!hasField(name)) {
    errors.push(`public/admin/config.yml is missing field "${name}" from the content schema`);
  }
}

const requiredSnippets = [
  ['backend github', /name:\s*github/],
  ['posts collection', /name:\s*posts/],
  ['pages collection', /name:\s*pages/],
  ['Polish app title', /app_title:\s*CMS — Ultrakrew/],
  ['local media folder', /media_folder:\s*\/media/],
  ['local public folder', /public_folder:\s*\/media/],
  ['omit empty optional fields', /omit_empty_optional_fields:\s*true/],
  ['Polish title label', /label:\s*Tytuł/],
  ['Polish slug label', /label:\s*Adres \(slug\)/],
  ['Polish gallery label', /label:\s*Galeria/],
];

for (const [label, pattern] of requiredSnippets) {
  if (!pattern.test(yaml)) {
    errors.push(`public/admin/config.yml is missing ${label}`);
  }
}

if (!yaml.includes('base_url:') || !yaml.includes('# Phase 4')) {
  errors.push('public/admin/config.yml must keep the Phase 4 base_url placeholder commented out');
}

if (/secret_access_key/i.test(yaml)) {
  errors.push('public/admin/config.yml must not contain an R2 secret');
}

if (!/media_libraries:[\s\S]*cloudflare_r2:/.test(yaml)) {
  errors.push('public/admin/config.yml is missing media_libraries.cloudflare_r2');
} else {
  if (!/media_libraries:\n\s+default:\s+false/.test(yaml)) {
    errors.push('public/admin/config.yml should disable git media so uploads go to R2');
  }
  for (const key of ['access_key_id', 'bucket', 'account_id', 'public_url', 'jurisdiction']) {
    if (!new RegExp(`${key}:\\s+\\S`).test(yaml)) {
      errors.push(`public/admin/config.yml cloudflare_r2 is missing ${key}`);
    }
  }
}

if (errors.length > 0) {
  console.error(errors.join('\n'));
  process.exit(1);
}

console.log('CMS config fields match the content-collection schema.');
