import sharp from 'sharp';
import { readdir, stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = fileURLToPath(new URL('../public/images/', import.meta.url));
let before = 0;
let after = 0;
let count = 0;
const smallWidths = { 'catalog-teachers': 384, 'course-teachers': 768, 'teacher-panels': 480 };

async function optimize(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const source = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      await optimize(source);
      continue;
    }
    if (!entry.name.endsWith('.png')) continue;
    const metadata = await sharp(source).metadata();
    const target = source.replace(/\.png$/, '.webp');
    // Keep the full original dimensions and alpha; never crop or mirror artwork.
    const options = { quality: 84, alphaQuality: 100, effort: 5, lossless: metadata.width <= 128 };
    await sharp(source).webp(options).toFile(target);
    const width = smallWidths[path.basename(directory)];
    if (width) {
      await sharp(source).resize({ width, withoutEnlargement: true })
        .webp(options).toFile(source.replace(/\.png$/, `-${width}.webp`));
    }
    before += (await stat(source)).size;
    after += (await stat(target)).size;
    count++;
    console.log(`${path.relative(root, source)}: ${Math.round((await stat(source)).size / 1024)} → ${Math.round((await stat(target)).size / 1024)} KB`);
  }
}

await optimize(root);
console.log(JSON.stringify({ count, originalBytes: before, webpBytes: after, reductionPercent: Math.round((1 - after / before) * 100) }));
