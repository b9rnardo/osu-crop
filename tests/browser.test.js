import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { GifWriter, GifReader } from 'omggif';
import { mkdirSync, existsSync } from 'node:fs';

let browser;
before(async () => {
  const installed = existsSync('/Applications/Google Chrome.app') && !existsSync(chromium.executablePath());
  browser = await chromium.launch(process.env.CHROME || installed ? { channel: 'chrome' } : {});
});
after(() => browser?.close());

const avatar = '[name=avatar_file]',
  cover = '[name=cover_file]';
const base = 'https://crop.invalid';
async function fixture(t) {
  const page = await browser.newPage({ colorScheme: 'dark', viewport: { width: 1152, height: 810 } });
  const posts = [],
    errors = [];
  page.setDefaultTimeout(6000);
  page.on('pageerror', (e) => errors.push(e.message));
  t.after(async () => {
    await page.close();
    assert.deepEqual(errors, []);
  });
  await page.route('**/*', async (route) => {
    const req = route.request();
    if (req.url() === base + '/')
      return route.fulfill({
        contentType: 'text/html',
        body: '<!doctype html><body style="background:#242128">',
      });
    if (req.method() !== 'POST' || !req.url().startsWith(base + '/home/account/')) return route.abort();
    const form = await new Response(req.postDataBuffer(), { headers: req.headers() }).formData();
    const [[field, file]] = form;
    posts.push({
      path: new URL(req.url()).pathname,
      field,
      file,
      buffer: Buffer.from(await file.arrayBuffer()),
    });
    await route.fulfill({ json: {} });
  });
  await page.addInitScript({ path: 'osu-crop.user.js' });
  await page.goto(base);
  for (const path of [
    'jquery/dist/jquery.js',
    'blueimp-file-upload/js/vendor/jquery.ui.widget.js',
    'blueimp-file-upload/js/jquery.fileupload.js',
  ]) {
    await page.addScriptTag({ path: 'node_modules/' + path });
  }
  await page.evaluate(() => {
    document.body.innerHTML = `
      <div class="js-account-edit-avatar"><input type=file name=avatar_file class="js-account-edit-avatar__button fileupload"></div>
      <div class="profile-page-cover-editor-button"><div class="profile-cover-change-popup">
      <label><input type=file class="js-profile-cover-upload fileupload" name=cover_file></label>
      <div class="profile-cover-change-popup__drop-overlay">drop</div></div></div>
      <input type=file name=unrelated>`;
    let start;
    $(document).on('mousedown', (e) => {
      start = e.target;
    });
    $(document).on('click', () => {
      if (!start?.closest('.profile-page-cover-editor-button')) $('.profile-cover-change-popup').remove();
    });
    for (const key of ['avatar', 'cover']) {
      $('input[name=' + key + '_file]').fileupload({
        url: '/home/account/' + key,
        dataType: 'json',
        dropZone: $(key === 'cover' ? '.profile-cover-change-popup' : '.js-account-edit-avatar'),
      });
    }
  });
  async function upload() {
    const expected = posts.length + 1;
    const response = page.waitForResponse((r) => r.request().method() === 'POST');
    await page.locator('#apply').click();
    await response;
    await page.waitForTimeout(60);
    assert.equal(posts.length, expected);
    return posts.at(-1);
  }
  return { page, posts, upload };
}

async function preview(page) {
  await page.locator('#apply').click();
  await page.waitForFunction(
    () => {
      const el = document.querySelector('#osu-crop').shadowRoot;
      return el.querySelector('#apply').textContent === 'upload' || el.querySelector('.error');
    },
    null,
    { timeout: 25000 },
  );
  assert.equal(await page.locator('#apply').innerText(), 'upload', await page.locator('#status').innerText());
}

async function picture(page, width, height, mode = 'blocks', mimeType = 'image/png') {
  const data = await page.evaluate(
    ({ width, height, mode, mimeType }) => {
      const c = document.createElement('canvas');
      c.width = width;
      c.height = height;
      const ctx = c.getContext('2d');
      if (mode === 'noise') {
        const img = ctx.createImageData(width, height);
        let n = 2;
        for (let i = 0; i < img.data.length; i++) {
          n = Math.imul(n, 1664525) + 1013904223;
          img.data[i] = i % 4 === 3 ? 255 : n >>> 24;
        }
        ctx.putImageData(img, 0, 0);
      } else if (mode === 'scene') {
        const sky = ctx.createLinearGradient(0, 0, 0, height);
        ['#343873', '#a374b8', '#ffaf8b', '#ffdda0'].forEach((color, i) => sky.addColorStop(i / 3, color));
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, width, height);
        ctx.fillStyle = '#fff6ca';
        ctx.beginPath();
        ctx.arc(width / 2, height * 0.43, height * 0.133, 0, Math.PI * 2);
        ctx.fill();
        for (let i = 0; i < 5; i++) {
          ctx.fillStyle = ['#be7790', '#895785', '#553f76', '#362e5e', '#171938'][i];
          ctx.beginPath();
          ctx.moveTo(0, height);
          for (let x = 0; x < width; x++)
            ctx.lineTo(
              x,
              height *
                (0.49 +
                  0.097 * i +
                  0.063 * Math.sin(x / 99 + i * 2) +
                  0.032 * Math.cos(x / 32 + i) +
                  0.009 * Math.sin(x / 5)),
            );
          ctx.lineTo(width, height);
          ctx.fill();
        }
      } else {
        ctx.fillStyle = 'red';
        ctx.fillRect(0, 0, width / 2, height);
        ctx.fillStyle = 'blue';
        ctx.fillRect(width / 2, 0, width / 2, height);
      }
      return c.toDataURL(mimeType).split(',')[1];
    },
    { width, height, mode, mimeType },
  );
  return { name: 'mountains.' + mimeType.slice(6), mimeType, buffer: Buffer.from(data, 'base64') };
}

function animation(width, height, draw, loop = 3) {
  const buf = Buffer.alloc(12_000_000);
  const writer = new GifWriter(buf, width, height, { loop, palette: [0xff0000, 0x0000ff, 0x00ff00, 0] });
  draw(writer);
  return { name: 'test.gif', mimeType: 'image/gif', buffer: buf.subarray(0, writer.end()) };
}
const solid = (n, index) => new Uint8Array(n).fill(index);
function pixels(reader, i) {
  const buf = Buffer.alloc(reader.width * reader.height * 4);
  reader.decodeAndBlitFrameRGBA(i, buf);
  return (x, y) =>
    buf
      .readUInt32BE((reader.width * y + x) * 4)
      .toString(16)
      .padStart(8, '0');
}

test('PNG selection, cancel, reset, rotate, re-edit and Blueimp replacement', async (t) => {
  const { page, posts, upload } = await fixture(t);
  const file = await picture(page, 600, 300);
  await page.setInputFiles('[name=unrelated]', file);
  assert.equal(await page.locator('dialog').count(), 0);
  await page.setInputFiles(avatar, file);
  await page.locator('#left').click();
  await page.keyboard.press('Escape');
  await page.locator('dialog').waitFor({ state: 'detached' });
  assert.equal(await page.inputValue(avatar), '');
  await page.setInputFiles(avatar, file);
  await page.locator('#horizontal').click();
  await page.locator('#reset').click();
  await page.locator('#right').click();
  await preview(page);
  await page.locator('#back').click();
  await page.locator('#vertical').click();
  await preview(page);
  assert.equal(posts.length, 0);
  const post = await upload();
  assert.equal(post.path, '/home/account/avatar');
  assert.equal(post.field, 'avatar_file');
  assert.equal(post.file.type, 'image/png');
  assert.ok(post.file.size < 100000);
  const sample = await page.evaluate(async (data) => {
    const img = await createImageBitmap(await (await fetch('data:image/png;base64,' + data)).blob());
    const c = document.createElement('canvas').getContext('2d');
    c.drawImage(img, 0, 0);
    return [img.width, img.height, ...c.getImageData(30, 30, 1, 1).data];
  }, post.buffer.toString('base64'));
  assert.deepEqual(sample, [256, 256, 0, 0, 255, 255]);
  await page.setInputFiles(avatar, file);
  await page.locator('#cancel').click();
  assert.equal(posts.length, 1);
});

test('cover drop, zoom + drag, real multipart field, strict 4:1', async (t) => {
  const { page, upload, posts } = await fixture(t);
  const file = await picture(page, 2400, 640, 'scene', 'image/jpeg');
  await page.evaluate((data) => {
    const dt = new DataTransfer();
    dt.items.add(
      new File([Uint8Array.from(atob(data), (s) => s.charCodeAt(0))], 'banner.jpg', { type: 'image/jpeg' }),
    );
    document
      .querySelector('.profile-cover-change-popup__drop-overlay')
      .dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: dt }));
  }, file.buffer.toString('base64'));
  await page.locator('#zoom').waitFor();
  const stage = page.locator('.stage');
  await stage.hover();
  await page.mouse.wheel(0, -130);
  await page.waitForFunction(
    () => document.querySelector('#osu-crop').shadowRoot.querySelector('#zoom').value > 100,
  );
  await page.mouse.down();
  await page.mouse.move(370, 300);
  await page.mouse.up();
  await page.locator('#reset').click();
  await preview(page);
  assert.equal(posts.length, 0);
  const post = await upload();
  assert.equal(post.path, '/home/account/cover');
  assert.equal(post.field, 'cover_file');
  assert.ok(post.file.size < 4000000);
  assert.deepEqual([post.buffer.readUInt32BE(16), post.buffer.readUInt32BE(20)], [2000, 500]);
});

test('transparent GIF patches, restores previous/background, rotation, delays and loop', async (t) => {
  const { page, upload } = await fixture(t);
  const file = animation(6, 4, (w) => {
    w.addFrame(0, 0, 6, 4, solid(24, 0), { delay: 4, transparent: 3 });
    w.addFrame(1, 0, 1, 2, Uint8Array.of(1, 3), { delay: 9, transparent: 3, disposal: 3 });
    w.addFrame(2, 0, 1, 1, [2], { delay: 21, disposal: 2 });
    w.addFrame(3, 0, 1, 1, [1], { delay: 7 });
  });
  await page.setInputFiles(avatar, file);
  await page.locator('#right').click();
  await page.locator('#horizontal').click();
  await preview(page);
  const post = await upload();
  assert.equal(post.file.type, 'image/gif');
  const r = new GifReader(post.buffer);
  assert.deepEqual([r.width, r.height, r.numFrames(), r.loopCount()], [4, 4, 4, 3]);
  assert.deepEqual(
    [0, 1, 2, 3].map((i) => r.frameInfo(i).delay),
    [4, 9, 21, 7],
  );
  assert.equal(pixels(r, 1)(0, 0), '0000ffff');
  assert.equal(pixels(r, 1)(1, 0), 'ff0000ff');
  assert.equal(pixels(r, 2)(0, 0), 'ff0000ff');
  assert.equal(pixels(r, 2)(0, 1), '00ff00ff');
  assert.equal(pixels(r, 3)(0, 1), '00000000');
  assert.equal(pixels(r, 3)(0, 2), '0000ffff');
});

for (const [field, limit, ratio] of [
  [avatar, 100000, 1],
  [cover, 4000000, 4],
]) {
  test(field + ' original GIF below limit and re-encode at exact threshold', async (t) => {
    const { page, upload } = await fixture(t);
    const file = animation(
      64 * ratio,
      64,
      (w) => {
        w.addFrame(0, 0, 64 * ratio, 64, solid(4096 * ratio, 2), { delay: 5 });
        w.addFrame(5, 3, 1, 1, [1], { delay: 16 });
      },
      0,
    );
    const raw = file.buffer;
    for (const size of [limit - 1, limit]) {
      file.buffer = Buffer.concat([raw, Buffer.alloc(size - raw.length)]);
      await page.setInputFiles(field, file);
      await preview(page);
      const post = await upload();
      if (size < limit) assert.ok(post.buffer.equals(file.buffer));
      assert.ok(post.buffer.length < limit);
      const r = new GifReader(post.buffer);
      assert.equal(r.loopCount(), 0);
      assert.equal(r.numFrames(), 2);
      assert.equal(r.width, r.height * ratio);
      assert.equal(pixels(r, 1)(5, 3), '0000ffff');
    }
  });
}

test('noisy GIF adapts below 100000 bytes with total duration preserved', async (t) => {
  const { page, upload } = await fixture(t);
  const file = animation(
    288,
    256,
    (w) => {
      let seed = 5;
      for (let i = 0; i < 24; i++) {
        const data = Uint8Array.from({ length: 288 * 256 }, () => {
          seed = Math.imul(seed, 1664525) + 1013904223;
          return seed >>> 30;
        });
        w.addFrame(0, 0, 288, 256, data, { delay: i + 2 });
      }
    },
    null,
  );
  assert.ok(file.buffer.length > 100000);
  await page.setInputFiles(avatar, file);
  await preview(page);
  const { buffer } = await upload();
  const r = new GifReader(buffer);
  t.diagnostic([file.buffer.length, buffer.length, r.width, r.numFrames()].join(' / '));
  assert.ok(buffer.length < 100000 && r.width === r.height && r.numFrames() > 1);
  assert.equal(r.numFrames(), 24);
  assert.equal(r.loopCount(), null);
  assert.equal(
    Array.from({ length: r.numFrames() }, (_, i) => r.frameInfo(i).delay).reduce((a, b) => a + b),
    324,
  );
});

test('invalid, oversize, disabled, detached and Turbo never submit', async (t) => {
  const { page, posts } = await fixture(t);
  await page.setInputFiles(avatar, {
    name: 'broken.gif',
    mimeType: 'image/gif',
    buffer: Buffer.from('GIF89a'),
  });
  await page.locator('#status.error').waitFor();
  await page.locator('#cancel').click();
  await page.setInputFiles(avatar, {
    name: 'large.png',
    mimeType: 'image/png',
    buffer: Buffer.alloc(10000001),
  });
  await page.locator('#status.error').waitFor();
  await page.locator('#cancel').click();
  const file = await picture(page, 5001, 1);
  await page.setInputFiles(avatar, file);
  await page.locator('#status.error').waitFor();
  await page.locator('#close').click();
  await page.locator(cover).evaluate((e) => {
    e.disabled = true;
  });
  await page.setInputFiles(cover, file);
  assert.equal(await page.locator('dialog').count(), 0);
  await page.setInputFiles(avatar, await picture(page, 320, 240));
  await preview(page);
  await page.locator(avatar).evaluate((e) => e.remove());
  await page.locator('#apply').click();
  await page.locator('#status.error').waitFor();
  await page.evaluate(() => document.dispatchEvent(new Event('turbo:before-cache', { bubbles: true })));
  assert.equal(await page.locator('dialog').count(), 0);
  assert.equal(posts.length, 0);
});

test('noisy PNG uses JPEG under limit', async (t) => {
  const { page, upload } = await fixture(t);
  await page.setInputFiles(avatar, await picture(page, 256, 256, 'noise'));
  await preview(page);
  const post = await upload();
  assert.equal(post.file.type, 'image/jpeg');
  assert.ok(post.file.size < 100000);
});

test('visual fixtures, responsive and theme', async (t) => {
  const { page } = await fixture(t);
  mkdirSync('test-results', { recursive: true });
  for (const [field, name, width, height] of [
    [avatar, 'avatar', 1152, 810],
    [cover, 'cover', 1152, 810],
    [avatar, 'mobile', 375, 740],
    [cover, 'small', 320, 568],
  ]) {
    await page.setViewportSize({ width, height });
    await page.setInputFiles(field, await picture(page, 1600, 900, 'scene'));
    await page.locator('#apply').waitFor();
    if (name === 'cover') await page.locator('#theme').click();
    const dark = name === 'avatar';
    assert.equal(await page.locator('#theme .sun').isVisible(), dark);
    assert.equal(await page.locator('#theme .moon').isVisible(), !dark);
    assert.equal(await page.locator('#theme').getAttribute('aria-label'), dark ? 'switch to light mode' : 'switch to dark mode');
    assert.equal(await page.locator('#status').textContent(), '');
    assert.doesNotMatch(await page.locator('dialog').innerText(), /review before|under [\d,]+ bytes|drag to move/i);
    await page.evaluate(() => document.fonts.ready);
    await page.locator('.stage').hover();
    await page.locator('dialog').evaluate((dialog) => dialog.focus());
    await page.waitForTimeout(80);
    assert.ok(await page.locator('dialog').evaluate((d) => d.scrollWidth <= d.clientWidth));
    assert.ok(await page.locator('dialog').evaluate((d) => d.scrollHeight <= d.clientHeight));
    await page.screenshot({ path: 'test-results/' + name + '.png' });
    if (width === 1152) {
      await page.locator('dialog').screenshot({ path: 'test-results/editor-' + name + '.png' });
    }
    await page.locator('#cancel').click();
  }
});

test('large animated banner, cancellation during processing, independent Chrome decoding', async (t) => {
  const { page, posts, upload } = await fixture(t);
  const width = 2048,
    height = 540;
  const buffer = Buffer.alloc(10_000_000);
  const palette = Array.from({ length: 256 }, (_, i) => i * 0x010101);
  const writer = new GifWriter(buffer, width, height, { palette, loop: 0 });
  let seed = 7;
  for (let i = 0; i < 4; i++) {
    const data = new Uint8Array(width * height);
    for (let j = 0; j < data.length; j++) {
      seed = Math.imul(seed, 1664525) + 1013904223;
      data[j] = seed >>> 24;
    }
    writer.addFrame(0, 0, width, height, data, { delay: 6 + i });
  }
  const file = { name: 'large.gif', mimeType: 'image/gif', buffer: buffer.subarray(0, writer.end()) };
  assert.ok(file.buffer.length > 4000000);
  await page.setInputFiles(cover, file);
  await page.locator('#apply').waitFor();
  await page.evaluate(() => {
    const root = document.querySelector('#osu-crop').shadowRoot;
    root.querySelector('#apply').click();
    root.querySelector('#cancel').click();
  });
  await page.setInputFiles(cover, file);
  await page.locator('#horizontal').click();
  await preview(page);
  const decoded = await page.locator('.frame img').evaluate(async (el) => {
    const blob = await (await fetch(el.src)).blob();
    const decoder = new ImageDecoder({ type: blob.type, data: await blob.arrayBuffer() });
    await decoder.tracks.ready;
    const durations = [];
    for (let i = 0; i < decoder.tracks.selectedTrack.frameCount; i++) {
      const { image } = await decoder.decode({ frameIndex: i });
      durations.push(image.duration);
      image.close();
    }
    decoder.close();
    return { width: el.naturalWidth, height: el.naturalHeight, durations };
  });
  assert.deepEqual(decoded.durations, [60000, 70000, 80000, 90000]);
  assert.equal(decoded.width, decoded.height * 4);
  assert.ok(decoded.height <= 500);
  assert.equal(posts.length, 0);
  const post = await upload();
  assert.equal(post.field, 'cover_file');
  assert.equal(post.file.type, 'image/gif');
  assert.ok(post.file.size < 4000000);
  t.diagnostic([file.buffer.length, post.file.size, decoded.width, decoded.height].join(' / '));
});

test('avatar drop, keyboard pan and GIF preview align with uploaded pixels', async (t) => {
  const { page, upload } = await fixture(t);
  const file = animation(8, 4, (w) => {
    w.addFrame(
      0,
      0,
      8,
      4,
      Uint8Array.from({ length: 32 }, (_, i) => (i % 8 < 4 ? 0 : 1)),
      { delay: 4 },
    );
    w.addFrame(1, 0, 1, 1, [2], { delay: 7 });
  });
  await page.evaluate((data) => {
    const transfer = new DataTransfer();
    transfer.items.add(new File([new Uint8Array(data)], 'avatar.gif', { type: '' }));
    document.querySelector('.js-account-edit-avatar').dispatchEvent(
      new DragEvent('drop', {
        dataTransfer: transfer,
        bubbles: true,
        cancelable: true,
      }),
    );
  }, Array.from(file.buffer));
  await page.locator('.stage').press('ArrowRight');
  await preview(page);
  const post = await upload();
  const r = new GifReader(post.buffer);
  assert.equal(pixels(r, 0)(2, 0), 'ff0000ff');
  assert.equal(pixels(r, 0)(3, 0), '0000ffff');
  assert.equal(pixels(r, 1)(0, 0), '00ff00ff');
});

test('a second preview click cannot confirm upload and transparent PNG retains alpha', async (t) => {
  const { page, posts } = await fixture(t);
  const encoded = await page.evaluate(() => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 256;
    const ctx = canvas.getContext('2d');
    const img = ctx.createImageData(256, 256);
    for (let pos = 0; pos < img.data.length; pos += 65536) {
      crypto.getRandomValues(img.data.subarray(pos, pos + 65536));
    }
    ctx.putImageData(img, 0, 0);
    return canvas.toDataURL().split(',')[1];
  });
  const buffer = Buffer.from(encoded, 'base64');
  assert.ok(buffer.length > 100000);
  await page.setInputFiles(avatar, { name: 'alpha.png', mimeType: 'image/png', buffer });
  await preview(page);
  await page.locator('#apply').dispatchEvent('click', { detail: 2 });
  const result = await page.locator('.frame img').evaluate(async (el) => {
    const blob = await (await fetch(el.src)).blob();
    const ctx = document.createElement('canvas').getContext('2d');
    ctx.drawImage(el, 0, 0);
    const alpha = ctx.getImageData(0, 0, 20, 20).data.some((v, i) => i % 4 === 3 && v > 0 && v < 255);
    return { type: blob.type, size: blob.size, alpha };
  });
  assert.equal(result.type, 'image/png');
  assert.ok(result.size < 100000 && result.alpha);
  await page.locator('#cancel').click();
  assert.equal(posts.length, 0);
});
