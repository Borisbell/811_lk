import assert from 'node:assert/strict';
import { readdirSync, statSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { optimizedImage, photoSources } from '../src/components/lectarium/imageSources.ts';

const images = new URL('../public/images/', import.meta.url);
const widths = { 'catalog-teachers': 384, 'course-teachers': 768, 'teacher-panels': 480 };

test('all 24 teacher portraits have lightweight WebP derivatives preserving full dimensions and exact transparency', async () => {
  let count = 0;
  for (const [folder, smallWidth] of Object.entries(widths)) {
    for (const file of readdirSync(new URL(`${folder}/`, images)).filter((name) => name.endsWith('.png'))) {
      const source = new URL(`${folder}/${file}`, images);
      const full = new URL(`${folder}/${file.replace('.png', '.webp')}`, images);
      const small = new URL(`${folder}/${file.replace('.png', `-${smallWidth}.webp`)}`, images);
      const original = sharp(fileURLToPath(source));
      const optimized = sharp(fileURLToPath(full));
      const a = await original.metadata();
      const b = await optimized.metadata();
      const c = await sharp(fileURLToPath(small)).metadata();
      assert.equal(b.format, 'webp');
      assert.equal(b.width, a.width);
      assert.equal(b.height, a.height);
      assert.equal(b.hasAlpha, a.hasAlpha);
      assert.equal(c.width, smallWidth);
      assert.ok(Math.abs(c.width / c.height - a.width / a.height) < 0.002);
      assert.ok(statSync(full).size < statSync(source).size * 0.25, file);
      assert.ok(statSync(full).size < 110 * 1024, file);
      assert.deepEqual(await optimized.extractChannel('alpha').raw().toBuffer(), await original.extractChannel('alpha').raw().toBuffer(), `${file}: original alpha must remain unchanged`);
      count++;
    }
  }
  assert.equal(count, 24);
});

test('responsive sources stay within the artifact base path and use correct width descriptors', () => {
  assert.deepEqual(photoSources('/lectarium-flow/images/catalog-teachers/maths-nadezhny-ege.png', '400px'), {
    src: '/lectarium-flow/images/catalog-teachers/maths-nadezhny-ege.webp',
    srcSet: '/lectarium-flow/images/catalog-teachers/maths-nadezhny-ege-384.webp 384w, /lectarium-flow/images/catalog-teachers/maths-nadezhny-ege.webp 653w',
    sizes: '400px',
  });
  assert.equal(optimizedImage('/lectarium-flow/images/course-consultation-loupe.png'), '/lectarium-flow/images/course-consultation-loupe.webp');
  assert.deepEqual(photoSources('/lectarium-flow/images/course-petr-top100.webp', '400px'), { src: '/lectarium-flow/images/course-petr-top100.webp' });
});
