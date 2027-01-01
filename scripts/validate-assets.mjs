import { access, readdir, readFile, stat } from 'node:fs/promises';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { extname, join } from 'node:path';

const execFileAsync = promisify(execFile);
const root = process.cwd();
const errors = [];
let checkedFiles = 0;

async function exists(relPath) {
  try {
    await access(join(root, relPath));
    return true;
  } catch {
    return false;
  }
}

async function listFilesRecursive(relDir) {
  const full = join(root, relDir);
  if (!(await exists(relDir))) return [];
  const entries = await readdir(full, { withFileTypes: true });
  const results = [];
  for (const entry of entries) {
    const childRel = join(relDir, entry.name);
    if (entry.isDirectory()) {
      results.push(...(await listFilesRecursive(childRel)));
    } else if (entry.isFile()) {
      results.push(childRel);
    }
  }
  return results;
}

function validateHeaderAndChunkIntegrity(relPath, buf) {
  const ext = extname(relPath).toLowerCase();
  if (buf.length < 128) {
    errors.push(`${relPath}: suspiciously tiny raster file (${buf.length} bytes)`);
    return;
  }
  if (ext === '.webp') {
    const riff = buf.toString('ascii', 0, 4);
    const webp = buf.toString('ascii', 8, 12);
    if (riff !== 'RIFF' || webp !== 'WEBP') {
      errors.push(`${relPath}: invalid WebP RIFF header`);
      return;
    }
    const declaredSize = buf.readUInt32LE(4) + 8;
    if (buf.length < declaredSize) {
      errors.push(`${relPath}: truncated WebP container (${buf.length} bytes vs declared ${declaredSize} bytes)`);
    }
  } else if (ext === '.png') {
    const sig = buf.subarray(0, 8).toString('hex');
    if (sig !== '89504e470d0a1a0a') {
      errors.push(`${relPath}: invalid PNG signature`);
    }
  } else if (ext === '.jpg' || ext === '.jpeg') {
    if (buf[0] !== 0xff || buf[1] !== 0xd8 || buf[buf.length - 2] !== 0xff || buf[buf.length - 1] !== 0xd9) {
      errors.push(`${relPath}: truncated or invalid JPEG markers`);
    }
  }
}

let ffprobeAvailable = false;
try {
  await execFileAsync('ffprobe', ['-version']);
  ffprobeAvailable = true;
} catch {
  ffprobeAvailable = false;
}

async function checkDecodeWithFfprobe(relPath) {
  if (!ffprobeAvailable) return;
  try {
    const { stdout } = await execFileAsync('ffprobe', [
      '-v',
      'error',
      '-select_streams',
      'v:0',
      '-show_entries',
      'stream=width,height',
      '-of',
      'csv=p=0',
      join(root, relPath),
    ]);
    const [wRaw, hRaw] = stdout.trim().split(',');
    const w = Number(wRaw);
    const h = Number(hRaw);
    if (!Number.isFinite(w) || !Number.isFinite(h) || w <= 0 || h <= 0) {
      errors.push(`${relPath}: ffprobe reported invalid dimensions '${stdout.trim()}'`);
    }
  } catch (err) {
    errors.push(`${relPath}: ffprobe decode failed (${err instanceof Error ? err.message : String(err)})`);
  }
}

// 1. Ensure removed broken legacy assets stay removed
if (await exists('public/assets/animals/animal-atlas.webp')) {
  errors.push('public/assets/animals/animal-atlas.webp must not exist (corrupt sprite sheet removed).');
}
if (await exists('public/assets/aistudio')) {
  errors.push('public/assets/aistudio should not exist in production public assets.');
}

// 2. Verify all animal assets referenced in code and manifest exist and decode cleanly
const lexiconSource = await readFile(join(root, 'src', 'data', 'preA1Lexicon.ts'), 'utf8');
const animalMapMatch = lexiconSource.match(/export const ANIMAL_ASSET_MAP:[\s\S]*?= \{([\s\S]*?)\n\};/);
if (!animalMapMatch) {
  errors.push('ANIMAL_ASSET_MAP not found in src/data/preA1Lexicon.ts.');
} else {
  const mappedPaths = [...animalMapMatch[1].matchAll(/'(\/assets\/animals\/[^']+)'/g)].map((m) =>
    m[1].replace(/^\//, 'public/'),
  );
  if (mappedPaths.length !== 24) {
    errors.push(`Expected 24 animal assets in ANIMAL_ASSET_MAP, found ${mappedPaths.length}`);
  }
  for (const relPath of mappedPaths) {
    if (!(await exists(relPath))) {
      errors.push(`Missing mapped animal asset: ${relPath}`);
    }
  }
}

const manifestPath = 'docs/assets/animal-illustrations-v1.json';
if (await exists(manifestPath)) {
  const manifest = JSON.parse(await readFile(join(root, manifestPath), 'utf8'));
  const items = Array.isArray(manifest.items) ? manifest.items : [];
  if (items.length !== 24) {
    errors.push(`${manifestPath}: expected 24 manifest items, found ${items.length}`);
  }
  for (const item of items) {
    const relPath = `public/assets/animals/${item.file}`;
    if (!(await exists(relPath))) {
      errors.push(`${manifestPath}: referenced file missing on disk -> ${relPath}`);
    }
  }
}

// 3. Verify every raster image in public/assets, src/assets/images, and public root icons
const rasterFiles = [
  ...(await listFilesRecursive('public/assets')),
  ...(await listFilesRecursive('src/assets/images')),
  'public/pwa-192x192.png',
  'public/pwa-512x512.png',
  'public/apple-touch-icon.png',
].filter((rel) => /\.(webp|png|jpe?g)$/i.test(rel));

for (const relPath of rasterFiles) {
  if (!(await exists(relPath))) {
    errors.push(`Missing required image asset: ${relPath}`);
    continue;
  }
  const info = await stat(join(root, relPath));
  if (info.size === 0) {
    errors.push(`${relPath}: empty 0-byte file`);
    continue;
  }
  const buf = await readFile(join(root, relPath));
  validateHeaderAndChunkIntegrity(relPath, buf);
  await checkDecodeWithFfprobe(relPath);
  checkedFiles += 1;
}

if (errors.length > 0) {
  console.error('\nAsset validation failed:');
  for (const error of errors) console.error(`- ${error}`);
  process.exitCode = 1;
} else {
  console.log(
    `Validated ${checkedFiles} image assets successfully (header + chunk integrity${ffprobeAvailable ? ' + ffprobe decode' : ''}).`,
  );
}
