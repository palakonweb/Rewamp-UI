#!/usr/bin/env node
/**
 * Sends the recorded clips in clips/ to R2.
 *
 *   npm run clips:upload            # everything in clips/
 *   npm run clips:upload -- --dry   # list what would be sent
 *
 * Reads R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET
 * and R2_CLIPS_PREFIX from the environment (the npm script loads
 * .env.local; see .env.example). Every object lands under the prefix,
 * so the clips keep to their own folder of a shared bucket.
 *
 * Uses R2's S3 API through aws4fetch rather than wrangler: these
 * credentials are an R2 access key pair, which wrangler cannot use.
 * Uploads run a few at a time and skip files R2 already holds with
 * the same bytes (compared by MD5 against the object's ETag).
 */
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

import { AwsClient } from 'aws4fetch';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const DIR = join(ROOT, 'clips');
const DRY = process.argv.includes('--dry');

const { R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET } = process.env;
const PREFIX = process.env.R2_CLIPS_PREFIX || 'rewampui/clips/';

if (!R2_ACCOUNT_ID || !R2_ACCESS_KEY_ID || !R2_SECRET_ACCESS_KEY || !R2_BUCKET) {
  console.error('Missing R2 credentials. Copy .env.example to .env.local and fill it in.');
  process.exit(1);
}

const TYPES = { '.mp4': 'video/mp4', '.jpg': 'image/jpeg' };
const CACHE = 'public, max-age=86400, stale-while-revalidate=604800';

const r2 = new AwsClient({
  accessKeyId: R2_ACCESS_KEY_ID,
  secretAccessKey: R2_SECRET_ACCESS_KEY,
  service: 's3',
  region: 'auto',
});
const base = `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com/${R2_BUCKET}/`;

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

const files = walk(DIR).filter((p) => TYPES[p.slice(p.lastIndexOf('.'))]);
let sent = 0;
let skipped = 0;
const failed = [];

async function upload(path) {
  const key = PREFIX + relative(DIR, path).split(sep).join('/');
  const body = readFileSync(path);
  const md5 = createHash('md5').update(body).digest('hex');

  const head = await r2.fetch(base + key, { method: 'HEAD' });
  if (head.ok && head.headers.get('etag')?.replaceAll('"', '') === md5) {
    skipped++;
    return;
  }
  if (DRY) {
    console.log(`  would send ${key}  ${Math.round(body.length / 1024)} KB`);
    return;
  }

  const put = await r2.fetch(base + key, {
    method: 'PUT',
    body,
    headers: {
      'content-type': TYPES[path.slice(path.lastIndexOf('.'))],
      'cache-control': CACHE,
    },
  });
  if (!put.ok) {
    failed.push(`${key}: HTTP ${put.status}`);
    return;
  }
  sent++;
  console.log(`  ✓ ${key}  ${Math.round(body.length / 1024)} KB`);
}

const queue = [...files];
await Promise.all(
  Array.from({ length: 6 }, async () => {
    while (queue.length) await upload(queue.shift());
  })
);

console.log(`\n${sent} sent, ${skipped} already current, ${failed.length} failed - ${R2_BUCKET}/${PREFIX}`);
if (failed.length) {
  for (const f of failed) console.log(`  ✗ ${f}`);
  process.exitCode = 1;
}
