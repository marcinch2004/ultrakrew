import fs from 'node:fs';
import path from 'node:path';

const envPath = path.resolve('.env');
const configPath = path.resolve('public/admin/config.yml');

function readEnv(file) {
  const values = {};
  if (!fs.existsSync(file)) return values;
  for (const line of fs.readFileSync(file, 'utf8').split('\n')) {
    const match = line.match(/^([A-Z0-9_]+)='(.*)'$/);
    if (match) values[match[1]] = match[2].replace(/'\\''/g, "'");
  }
  return values;
}

const env = readEnv(envPath);
const account = env.R2_ACCOUNT_ID ?? '';
const bucket = env.R2_BUCKET ?? '';
const accessKey = env.R2_ACCESS_KEY_ID ?? '';
const publicUrl = (env.R2_PUBLIC_BASE_URL ?? '').replace(/\/$/, '');
const jurisdiction = env.R2_JURISDICTION === 'eu' ? 'eu' : 'default';

const errors = [];
if (!/^[a-f0-9]{32}$/i.test(account)) errors.push('R2_ACCOUNT_ID must be 32 hex characters');
if (!bucket) errors.push('R2_BUCKET is missing');
// Cloudflare issues 32-hex Access Key IDs. Sveltia docs say 64; accept both.
if (!/^[a-f0-9]{32}$/i.test(accessKey) && !/^[a-f0-9]{64}$/i.test(accessKey)) {
  errors.push('R2_ACCESS_KEY_ID must be 32 or 64 hex characters');
}
if (!/^https:\/\//.test(publicUrl)) errors.push('R2_PUBLIC_BASE_URL must be an https URL');
if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}

const block = `media_libraries:
  default: false
  cloudflare_r2:
    label: Fotografie
    default: true
    access_key_id: '${accessKey}'
    bucket: ${bucket}
    account_id: '${account}'
    public_url: ${publicUrl}
    prefix: uploads/
    jurisdiction: ${jurisdiction}
`;

let yaml = fs.readFileSync(configPath, 'utf8');
if (/secret_access_key/i.test(yaml)) {
  console.error('Refusing to write: config.yml must not contain an R2 secret.');
  process.exit(1);
}

yaml = yaml.replace(/\nmedia_libraries:\n(?:[ \t].*\n)*/g, '\n');
if (!yaml.includes('public_folder: /media')) {
  console.error('public/admin/config.yml is missing public_folder: /media');
  process.exit(1);
}
yaml = yaml.replace(/(public_folder: \/media\n)/, `$1\n${block}`);
fs.writeFileSync(configPath, yaml);
console.log('  wrote public/admin/config.yml media_libraries.cloudflare_r2');
