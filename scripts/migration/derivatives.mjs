import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { r2Request } from './media-s3.mjs';

const CONTENT = 'src/content';
const MANIFEST = 'src/data/image-derivatives.json';
const WIDTHS = [480, 960, 1600];
const RASTER = /\.(?:jpe?g|png|webp)(?:\?|$)/i;

const env = loadEnv('.env');
for (const name of ['R2_ACCOUNT_ID', 'R2_BUCKET', 'R2_ACCESS_KEY_ID', 'R2_SECRET_ACCESS_KEY']) {
  if (!env[name]) {
    console.error(`Missing ${name} in .env`);
    process.exit(1);
  }
}

const mediaHost = new URL(env.R2_PUBLIC_BASE_URL).host;
const urls = [...collectUrls(CONTENT)].filter((url) => {
  if (!RASTER.test(url) || !url.startsWith('https://')) return false;
  return new URL(url).host === mediaHost;
});
const manifest = {};
const previous = fs.existsSync(MANIFEST) ? JSON.parse(fs.readFileSync(MANIFEST, 'utf8')) : {};
let uploaded = 0;
let skipped = 0;
let failed = 0;
let originalBytes = 0;
let variantBytes = 0;

for (const url of urls) {
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`GET ${response.status}`);
    const input = Buffer.from(await response.arrayBuffer());
    originalBytes += input.length;
    const meta = await sharp(input).metadata();
    const width = meta.width || 0;
    if (!width) {
      skipped += 1;
      continue;
    }
    const variants = [];
    for (const target of WIDTHS) {
      if (width < target + 40) continue;
      const body = await sharp(input)
        .rotate()
        .resize({ width: target, withoutEnlargement: true })
        .webp({ quality: 80, alphaQuality: 90 })
        .toBuffer();
      if (body.length >= input.length) continue;
      const key = derivativeKey(url, target);
      const variantUrl = new URL(url);
      variantUrl.pathname = `/${key}`;
      variantUrl.search = '';
      await putWebp(key, body);
      variants.push({ width: target, url: variantUrl.toString() });
      uploaded += 1;
      variantBytes += body.length;
    }
    if (variants.length === 0) {
      skipped += 1;
      continue;
    }
    manifest[url] = { width, height: meta.height || 0, variants };
    console.log(`${variants.length} ${path.basename(new URL(url).pathname)} ${Math.round(input.length / 1024)}KB`);
  } catch (error) {
    failed += 1;
    console.error(`failed ${url.split('/').slice(-1)[0]}: ${error.message}`);
  }
}

for (const [url, item] of Object.entries(previous)) {
  if (manifest[url] || !item?.width || !item?.height || item.variants?.length) continue;
  manifest[url] = { width: item.width, height: item.height, variants: [] };
}

fs.mkdirSync(path.dirname(MANIFEST), { recursive: true });
fs.writeFileSync(MANIFEST, `${JSON.stringify(manifest, null, 2)}\n`);
console.log(
  `Variants uploaded: ${uploaded}. Unchanged: ${skipped}. Failed: ${failed}. Originals ${Math.round(originalBytes / 1024)}KB, variant bytes written ${Math.round(variantBytes / 1024)}KB.`,
);
if (failed) process.exit(1);

function collectUrls(dir) {
  const found = new Set();
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      for (const url of collectUrls(full)) found.add(url);
      continue;
    }
    if (!entry.name.endsWith('.md')) continue;
    const text = fs.readFileSync(full, 'utf8');
    for (const match of text.matchAll(/https:\/\/[^)\s"'<>]+/g)) found.add(match[0]);
  }
  return found;
}

function derivativeKey(url, width) {
  const pathname = decodeURIComponent(new URL(url).pathname).replace(/^\/+/, '');
  const extension = path.extname(pathname);
  return `${pathname.slice(0, -extension.length)}-w${width}.webp`;
}

async function putWebp(key, body) {
  const credentials = {
    accountId: env.R2_ACCOUNT_ID,
    bucket: env.R2_BUCKET,
    accessKeyId: env.R2_ACCESS_KEY_ID,
    secretAccessKey: env.R2_SECRET_ACCESS_KEY,
    key,
  };
  const existing = await r2Request({ ...credentials, method: 'HEAD' });
  if (existing.status === 200 && Number(existing.headers.get('content-length') || 0) === body.length) return;
  if (existing.status !== 200 && existing.status !== 404) {
    throw new Error(`HEAD ${existing.status}`);
  }
  const saved = await r2Request({
    ...credentials,
    method: 'PUT',
    body,
    contentType: 'image/webp',
  });
  if (!saved.ok) throw new Error(`PUT ${saved.status}`);
  await saved.arrayBuffer().catch(() => {});
}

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
