import test from 'node:test';
import assert from 'node:assert/strict';
import { avatar, cover, fits, Crop } from '../src/crop.js';
import { schedule } from '../src/gif.js';

for (const target of [avatar, cover]) {
  test(target.name + ' strict bytes, dimensions and ratio', () => {
    const h = target.height,
      w = h * target.ratio,
      n = target.limit;
    assert.ok(fits(target, w, h, n - 1));
    assert.ok(fits(target, w / 2, h / 2, n - 1));
    for (const [x, y, size] of [
      [w, h, n],
      [w, h, n + 1],
      [w - 1, h, n - 1],
      [w + target.ratio, h + 1, 1],
      [0, 0, 1],
    ]) {
      assert.equal(fits(target, x, y, size), false);
    }
  });
  test(target.name + ' clamping after repeated rotations, drag and zoom', () => {
    const crop = new Crop(1600, 390, target);
    for (let i = 0; i < 8; i++) {
      crop.rotate(i % 3 ? 1 : -1);
      crop.magnify(i + 1.7, 1, 0.25);
      crop.move(-999, 999);
      const { dx, dy } = crop.extent;
      assert.equal(crop.x, -dx);
      assert.equal(crop.y, dy);
    }
    crop.reset();
    assert.ok(crop.unchanged);
    assert.equal(crop.x, 0);
  });
}
test('skipped delays stay with their displayed frame without overflow', () => {
  const map = schedule(
    [3, 7, 12, 5, 65534, 9].map((delay) => ({ delay })),
    2,
  );
  assert.deepEqual(
    [...map],
    [
      [0, 10],
      [2, 17],
      [4, 65534],
      [5, 9],
    ],
  );
});

test('very short delays are preserved verbatim unless grouping for browser playback', () => {
  const frames = [{ delay: 0 }, { delay: 1 }, { delay: 3 }];
  assert.deepEqual([...schedule(frames, 1).values()], [0, 1, 3]);
  assert.deepEqual([...schedule(frames, 2).values()], [20, 3]);
});
