import assert from 'node:assert/strict';
import { statSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

test('new catalog hero artwork is optimized without cropping, mirroring or changing transparency', async () => {
  const assets = {
    girl: 'girl_1793625007701.png',
    boy: 'boy_1793625007702.png',
    heart: 'heart_1793625007701.png',
    fire: 'fire_1793625007701.png',
  };
  for (const [name, file] of Object.entries(assets)) {
    const originalPath = new URL(`../../../attached_assets/${file}`, import.meta.url);
    const optimizedPath = new URL(`../public/images/catalog-hero-${name}.webp`, import.meta.url);
    const original = sharp(fileURLToPath(originalPath));
    const optimized = sharp(fileURLToPath(optimizedPath));
    const a = await original.metadata();
    const b = await optimized.metadata();
    assert.equal(b.format, 'webp');
    assert.equal(b.width, a.width);
    assert.equal(b.height, a.height);
    assert.equal(b.hasAlpha, a.hasAlpha);
    assert.ok(statSync(optimizedPath).size < 90 * 1024);
    assert.deepEqual(await optimized.extractChannel('alpha').raw().toBuffer(), await original.extractChannel('alpha').raw().toBuffer(), `${name}: preserve exact original alpha and orientation`);
    if (name === 'girl' || name === 'boy') {
      const smaller = await sharp(fileURLToPath(new URL(`../public/images/catalog-hero-${name}-320.webp`, import.meta.url))).metadata();
      assert.equal(smaller.width, 320);
      assert.ok(Math.abs(smaller.width / smaller.height - a.width / a.height) < 0.002);
    }
  }
});
