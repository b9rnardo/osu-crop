import { GifReader, GifWriter } from 'omggif';
import gifenc from 'gifenc';
import { context } from './crop.js';

const { quantize, applyPalette } = gifenc;

export function readGif(bytes) {
  const reader = new GifReader(bytes);
  const { width, height } = reader;
  if (width > 5000 || height > 5000) throw Error('maximum input dimensions are 5000 × 5000');
  const count = reader.numFrames();
  if (!count || !width || !height || count > 3000) throw Error('invalid gif or over 3000 frames');
  const frames = Array.from({ length: count }, (_, i) => reader.frameInfo(i));
  for (const f of frames) {
    const codeSize = bytes[f.data_offset];
    if (
      !f.width ||
      !f.height ||
      f.x + f.width > width ||
      f.y + f.height > height ||
      f.palette_offset == null ||
      codeSize < 1 ||
      codeSize > 8 ||
      f.disposal > 3
    ) {
      throw Error('invalid gif frame');
    }
  }
  const first = frames[0];
  const opaque =
    first.width === width &&
    first.height === height &&
    first.transparent_index == null &&
    frames.every((f) => f.disposal !== 2) &&
    first.disposal !== 3;
  return { reader, frames, opaque };
}

// GIF delays are centiseconds. When frames must be skipped, transfer their
// time to the retained frame. Do not wrap the unsigned 16-bit delay field.
export function schedule(frames, stride) {
  const groups = new Map();
  let last = 0;
  for (let i = 0; i < frames.length; i++) {
    // Browsers commonly display 0–1 cs as 100 ms. Keep raw values for
    // ungrouped frames and account for that playback time when grouping.
    const raw = frames[i].delay;
    const delay = stride > 1 && raw < 2 ? 10 : raw;
    const previous = groups.get(last);
    if (i % stride === 0 || previous + delay > 65535) {
      last = i;
      groups.set(i, delay);
    } else {
      groups.set(last, previous + delay);
    }
  }
  return groups;
}

// Keep exact RGB entries when they already fit. Reserve a distinct index
// for transparency, including when the artwork contains opaque black.
function indexed(rgba, budget) {
  const exact = new Map();
  let alpha = false;
  let pixels = new Uint8Array(rgba.length / 4);
  for (let i = 0; i < pixels.length; i++) {
    const p = i * 4;
    if (rgba[p + 3] < 128) {
      alpha = true;
    } else if (exact.size <= budget) {
      const rgb = (rgba[p] << 16) | (rgba[p + 1] << 8) | rgba[p + 2];
      if (!exact.has(rgb)) exact.set(rgb, exact.size);
      pixels[i] = exact.get(rgb);
    }
  }
  let palette = Array.from(exact.keys());
  if (palette.length + Number(alpha) > budget) {
    // Avoid the quadratic cost of clustering tens of thousands of bins
    // in photographs. Keep extra precision for simpler gradients.
    const bins = new Set();
    for (let p = 0; p < rgba.length && bins.size <= 4096; p += 4) {
      bins.add(((rgba[p] >> 3) << 11) | ((rgba[p + 1] >> 2) << 5) | (rgba[p + 2] >> 3));
    }
    const format = bins.size > 4096 ? 'rgb444' : 'rgb565';
    const colors = quantize(rgba, budget - Number(alpha), { format });
    pixels = applyPalette(rgba, colors);
    palette = colors.map(([r, g, b]) => (r << 16) | (g << 8) | b);
  }
  let transparent;
  if (alpha) {
    transparent = palette.length;
    palette.push(0);
    for (let i = 0; i < pixels.length; i++) {
      if (rgba[4 * i + 3] < 128) pixels[i] = transparent;
    }
  }
  while (palette.length < 2 || palette.length & (palette.length - 1)) palette.push(0);
  return { palette, pixels, transparent };
}

function difference(ctx, current, previous) {
  const { width, height, data } = current;
  if (!previous) return { x: 0, y: 0, ...currentRect(current) };
  const a = new Uint32Array(data.buffer);
  const b = new Uint32Array(previous.data.buffer);
  let x = width,
    y = height,
    right = -1,
    bottom = -1;
  for (let i = 0; i < a.length; i++) {
    if (a[i] === b[i]) continue;
    const col = i % width,
      row = Math.floor(i / width);
    x = Math.min(x, col);
    y = Math.min(y, row);
    right = Math.max(right, col);
    bottom = row;
  }
  if (right < 0) return { x: 0, y: 0, width: 1, height: 1, data: data.slice(0, 4) };
  return { x, y, ...currentRect(ctx.getImageData(x, y, right - x + 1, bottom - y + 1)) };
}

// ImageData properties live on the prototype.
function currentRect({ width, height, data }) {
  return { width, height, data };
}

async function attempt(gif, crop, source, output, height, colors, stride, progress) {
  const { reader, frames, opaque } = gif;
  const width = height * crop.target.ratio;
  const dst = context(width, height);
  const screen = source.createImageData(reader.width, reader.height);
  const delays = schedule(frames, stride);
  let writer, previous;
  let tick = performance.now();
  for (const [i, f] of frames.entries()) {
    const saved = f.disposal === 3 ? screen.data.slice() : null;
    reader.decodeAndBlitFrameRGBA(i, screen.data);
    if (delays.has(i)) {
      source.putImageData(screen, 0, 0);
      crop.draw(dst, source.canvas);
      const current = dst.getImageData(0, 0, width, height);
      const rect = difference(dst, current, previous);
      const { palette, pixels, transparent } = indexed(rect.data, colors);
      const first = !writer;
      writer ??= new GifWriter(output, width, height, { loop: reader.loopCount(), palette });
      const size = writer.addFrame(rect.x, rect.y, rect.width, rect.height, pixels, {
        delay: delays.get(i),
        disposal: opaque ? 1 : 2,
        transparent,
        palette: first ? undefined : palette,
      });
      if (size + 1 >= output.length) return null;
      if (opaque) previous = current;
    }
    // Apply disposal even to skipped frames. The next patch may depend on it.
    if (saved) screen.data.set(saved);
    if (f.disposal === 2) {
      for (let y = f.y; y < f.y + f.height; y++) {
        const p = (reader.width * y + f.x) * 4;
        screen.data.fill(0, p, p + f.width * 4);
      }
    }
    if (performance.now() - tick > 32) {
      await progress(width, i + 1);
      tick = performance.now();
    }
  }
  return new Blob([output.subarray(0, writer.end())], { type: 'image/gif' });
}

export async function animate(crop, gif, progress) {
  const source = context(crop.width, crop.height);
  const output = new Uint8Array(crop.target.limit);
  const plans = [
    [1, 256],
    [1, 128],
    [0.85, 128],
    [0.72, 96],
    [0.6, 64],
    [0.48, 48],
    [0.38, 32],
    [0.32, 32],
    [0.28, 24],
  ];
  // Always try to retain all frames first. Keep at least two for animations.
  for (let stride = 2; stride < gif.frames.length; stride *= 2) {
    plans.push([0.38, 32, stride], [0.28, 24, stride]);
  }
  for (const [scale, colors, stride = 1] of plans) {
    const height = Math.max(1, Math.round(crop.outputHeight * scale));
    await progress(height * crop.target.ratio, 0);
    const result = await attempt(gif, crop, source, output, height, colors, stride, progress);
    if (result) return result;
  }
  throw Error('gif too large — try a shorter animation');
}
