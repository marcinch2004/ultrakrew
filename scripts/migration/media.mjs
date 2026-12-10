import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { sizeFromBuffer } from './convert.mjs';
import { collectReferences, normalizeKey, planObjects, resolveSourceKey } from './media-names.mjs';
import { r2Request } from './media-s3.mjs';

const UPLOADS = 'migration-source/wp-content';
const CONTENT = 'src/content';
const REPORT = 'docs/media-migration-report.md';
const MAX_WIDTH = 1600;
const TYPES = {
  '.gif': 'image/gif',
  '.jpeg': 'image/jpeg',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
};

const args = new Set(process.argv.slice(2));
const upload = args.has('--upload');

if (args.has('--help')) {
  console.log('Usage: node scripts/migration/media.mjs [--upload]');
  console.log('Without --upload, writes the manifest and changes nothing else.');
  process.exit(0);
}

const env = loadEnv('.env');
const publicBase = (env.R2_PUBLIC_BASE_URL || 'https://pub-fc546896f5ae47e4be2ad1335aa2eb1d.r2.dev').replace(/\/$/, '');

function loadEnv(file) {
  const values = {};
  if (!fs.existsSync(file)) return values;
  for (const line of fs.readFileSync(file, 'utf8').split('\n')) {
    const match = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (!match) continue;
    values[match[1]] = match[2].trim().replace(/^['"]|['"]$/g, '');
  }
  return values;
}

function markdownFiles(dir) {
  const found = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) found.push(...markdownFiles(full));
    else if (entry.name.endsWith('.md')) found.push(full);
  }
  return found;
}

function entrySlug(text, file) {
  const match = text.match(/^slug:\s*["']?([^"'\n]+)["']?\s*$/m);
  return match ? match[1].trim() : path.basename(file, '.md');
}

function exists(key) {
  return fs.existsSync(path.join(UPLOADS, key));
}

function buildPlan() {
  const entries = [];
  const missing = [];
  for (const file of markdownFiles(CONTENT)) {
    const text = fs.readFileSync(file, 'utf8');
    const refs = [];
    for (const ref of collectReferences(text)) {
      const key = normalizeKey(ref.raw);
      const sourceKey = key ? resolveSourceKey(key, exists) : null;
      if (!sourceKey) {
        missing.push({ file, raw: ref.raw, key });
        continue;
      }
      refs.push({ ...ref, sourceKey });
    }
    entries.push({ file, slug: entrySlug(text, file), text, refs });
  }
  return { entries, objects: planObjects(entries), missing };
}

async function webBytes(sourceKey) {
  const input = fs.readFileSync(path.join(UPLOADS, sourceKey));
  const ext = path.extname(sourceKey).toLowerCase();
  const original = sizeFromBuffer(input);
  if (!original || original.width <= MAX_WIDTH || ext === '.svg' || ext === '.gif') {
    return { body: input, ...original, derivative: false, bytes: input.length };
  }
  let pipeline = sharp(input).rotate().resize({ width: MAX_WIDTH, withoutEnlargement: true });
  if (ext === '.png') pipeline = pipeline.png();
  else if (ext === '.webp') pipeline = pipeline.webp({ quality: 80 });
  else if (ext === '.jpg' || ext === '.jpeg') pipeline = pipeline.jpeg({ quality: 82, mozjpeg: true });
  const body = await pipeline.toBuffer();
  const size = sizeFromBuffer(body) || original;
  return { body, ...size, derivative: true, bytes: body.length };
}

function replaceReferences(text, objects) {
  const pairs = [];
  for (const object of objects) {
    for (const raw of object.raws) pairs.push([raw, object.url]);
  }
  pairs.sort((a, b) => b[0].length - a[0].length);
  let next = text;
  for (const [raw, url] of pairs) {
    const escaped = raw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    next = next.replace(new RegExp(`${escaped}(?![A-Za-z0-9._-])`, 'g'), url);
  }
  return next;
}

async function withRetry(action) {
  let last;
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      return await action();
    } catch (error) {
      last = error;
      await new Promise((resolve) => setTimeout(resolve, attempt * 500));
    }
  }
  throw last;
}

async function putIfMissing(object, prepared) {
  const credentials = {
    accountId: env.R2_ACCOUNT_ID,
    bucket: env.R2_BUCKET,
    accessKeyId: env.R2_ACCESS_KEY_ID,
    secretAccessKey: env.R2_SECRET_ACCESS_KEY,
    key: object.objectKey,
  };
  const existing = await withRetry(() => r2Request({ ...credentials, method: 'HEAD' }));
  if (existing.status === 200) {
    const length = Number(existing.headers.get('content-length') || 0);
    if (length === prepared.bytes) return 'present';
  } else if (existing.status !== 404) {
    throw new Error(`HEAD ${object.objectKey} returned ${existing.status}`);
  }
  const saved = await withRetry(async () => {
    const response = await r2Request({
      ...credentials,
      method: 'PUT',
      body: prepared.body,
      contentType: TYPES[path.extname(object.objectKey).toLowerCase()] || 'application/octet-stream',
    });
    if (!response.ok) throw new Error(`PUT ${object.objectKey} returned ${response.status}`);
    return response;
  });
  await saved.arrayBuffer().catch(() => {});
  return 'uploaded';
}

async function verifyPublic(url) {
  const response = await withRetry(() => fetch(url));
  if (response.body) await response.body.cancel();
  if (!response.ok) throw new Error(`public ${url} returned ${response.status}`);
}

function writeReport({ objects, missing, mode }) {
  const uploaded = objects.filter((object) => object.status === 'uploaded' || object.status === 'present');
  const lines = [
    '# Media migration report',
    '',
    mode === 'upload' ? 'Files were uploaded and content URLs were rewritten.' : 'Dry run. Nothing was uploaded or rewritten.',
    '',
    `Referenced files: ${objects.length + missing.length}. Ready: ${objects.length}. Missing: ${missing.length}.`,
    `Web derivatives are photographs wider than ${MAX_WIDTH}px. Smaller files and SVG files stay as they are.`,
    '',
    '## Names',
    '',
    '| Source | Object | Named by |',
    '| --- | --- | --- |',
    ...objects.map((object) => `| \`${object.sourceKey}\` | \`${object.objectKey}\` | ${object.namedBy} |`),
    '',
  ];
  if (missing.length) {
    lines.push('## Missing', '', ...missing.map((item) => `- \`${item.key || item.raw}\` in \`${item.file}\``), '');
  }
  if (mode === 'upload') {
    lines.push(`Uploaded or already present: ${uploaded.length}.`, '');
  }
  fs.writeFileSync(REPORT, lines.join('\n'));
}

const plan = buildPlan();
for (const object of plan.objects) object.url = `${publicBase}/${object.objectKey}`;

if (!upload) {
  for (const object of plan.objects) object.status = 'planned';
  writeReport({ ...plan, mode: 'dry-run' });
  const renamed = plan.objects.filter((object) => object.namedBy !== 'filename').length;
  console.log(`Planned ${plan.objects.length} files (${renamed} renamed from an opaque or generic source). Missing: ${plan.missing.length}.`);
  console.log(`Report: ${REPORT}`);
  process.exit(0);
}

for (const name of ['R2_ACCOUNT_ID', 'R2_BUCKET', 'R2_ACCESS_KEY_ID', 'R2_SECRET_ACCESS_KEY']) {
  if (!env[name]) {
    console.error(`Missing ${name} in .env`);
    process.exit(1);
  }
}

const failures = [];
for (const object of plan.objects) {
  try {
    const prepared = await webBytes(object.sourceKey);
    object.bytes = prepared.bytes;
    object.derivative = prepared.derivative;
    object.status = await putIfMissing(object, prepared);
    await verifyPublic(object.url);
    console.log(`${object.status} ${object.objectKey}`);
  } catch (error) {
    object.status = 'failed';
    failures.push(`${object.objectKey}: ${error.message}`);
    console.error(`failed ${object.objectKey}: ${error.message}`);
  }
}

if (failures.length) {
  writeReport({ ...plan, mode: 'upload' });
  console.error(`${failures.length} files failed. Content was not rewritten.`);
  process.exit(1);
}

let rewritten = 0;
for (const entry of plan.entries) {
  const next = replaceReferences(entry.text, plan.objects);
  if (next === entry.text) continue;
  fs.writeFileSync(entry.file, next);
  rewritten += 1;
}
writeReport({ ...plan, mode: 'upload' });
console.log(`Rewrote ${rewritten} content files.`);
