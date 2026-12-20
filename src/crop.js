// ImageProcessor only bypasses the GD redraw *below* the target byte count.
export const avatar = {
  name: 'avatar',
  ratio: 1,
  height: 256,
  limit: 100_000,
  zone: '.js-account-edit-avatar',
  field: 'input.js-account-edit-avatar__button[name=avatar_file][type=file]',
};
export const cover = {
  name: 'profile cover',
  ratio: 4,
  height: 500,
  limit: 4_000_000,
  zone: '.profile-cover-change-popup',
  field: 'input.js-profile-cover-upload[name=cover_file][type=file]',
};

export function fits(target, width, height, bytes) {
  return (
    height > 0 &&
    height <= target.height &&
    width === height * target.ratio &&
    bytes > 0 &&
    bytes < target.limit
  );
}

const clamp = (n, max) => Math.max(-max, Math.min(n, max));

export class Crop {
  constructor(width, height, target) {
    Object.assign(this, { width, height, target });
    this.reset();
  }

  reset() {
    Object.assign(this, { x: 0, y: 0, turn: 0, fx: 1, fy: 1, zoom: 1 });
  }

  // All lengths are in units of the crop height. Reflect in screen axes
  // after the rotation so the controls always follow what is on screen.
  get extent() {
    const { width, height, turn, target, zoom } = this;
    const [w, h] = turn % 2 ? [height, width] : [width, height];
    const scale = Math.max(target.ratio / w, 1 / h) * zoom;
    return { scale, dx: (w * scale - target.ratio) / 2, dy: (h * scale - 1) / 2 };
  }

  get outputHeight() {
    return Math.max(1, Math.min(this.target.height, Math.round(1 / this.extent.scale)));
  }

  get unchanged() {
    return !this.turn && this.fx === 1 && this.fy === 1 && this.zoom === 1;
  }

  move(x, y) {
    const { dx, dy } = this.extent;
    this.x = clamp(x, Math.max(0, dx));
    this.y = clamp(y, Math.max(0, dy));
  }

  magnify(value, x = 0, y = 0) {
    const next = Math.min(8, Math.max(1, value));
    const factor = next / this.zoom;
    this.zoom = next;
    this.move(x + (this.x - x) * factor, y + (this.y - y) * factor);
  }

  rotate(direction) {
    const old = this.extent.scale;
    this.turn = (this.turn + direction + 4) % 4;
    [this.fx, this.fy] = [this.fy, this.fx];
    const factor = (direction * this.extent.scale) / old;
    this.move(-this.y * factor, this.x * factor);
  }

  matrix(h) {
    const cos = [1, 0, -1, 0][this.turn];
    const sin = [0, 1, 0, -1][this.turn];
    const s = h * this.extent.scale;
    return [
      cos * this.fx * s,
      sin * this.fy * s,
      -sin * this.fx * s,
      cos * this.fy * s,
      (this.target.ratio / 2 + this.x) * h,
      (0.5 + this.y) * h,
    ];
  }

  draw(ctx, image) {
    const { width, height } = ctx.canvas;
    ctx.resetTransform();
    ctx.clearRect(0, 0, width, height);
    ctx.setTransform(...this.matrix(height));
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(image, -this.width / 2, -this.height / 2, this.width, this.height);
  }
}

export function context(w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw Error('canvas unavailable');
  return ctx;
}

export async function still(crop, image, check) {
  const { target } = crop;
  for (let h = crop.outputHeight; h >= 1; h = Math.floor(h * 0.86)) {
    const w = h * target.ratio;
    const ctx = context(w, h);
    crop.draw(ctx, image);
    const encode = (type, quality) =>
      new Promise((resolve, reject) =>
        ctx.canvas.toBlob(
          (blob) => {
            if (!blob) reject(Error('image encoding failed'));
            else resolve(blob);
          },
          type,
          quality,
        ),
      );
    const png = await encode('image/png');
    check();
    if (fits(target, w, h, png.size)) return png;
    // Avoid flattening transparent pixels onto black.
    if (ctx.getImageData(0, 0, w, h).data.some((v, i) => i % 4 === 3 && v !== 255)) continue;
    for (const quality of [0.97, 0.93, 0.89, 0.82, 0.75]) {
      const jpg = await encode('image/jpeg', quality);
      check();
      if (fits(target, w, h, jpg.size)) return jpg;
    }
  }
  throw Error('could not fit the image');
}
