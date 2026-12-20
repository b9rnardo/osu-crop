import { avatar, cover, Crop, fits, still } from './crop.js';
import { readGif, animate } from './gif.js';
import css from './editor.css';
import html from './editor.html';
import font from '@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-400-normal.woff2';

let active, face;
let light = matchMedia('(prefers-color-scheme: light)').matches;
const forwarded = new WeakSet();
const bytes = (size) => size.toLocaleString('en-US') + ' bytes';
const dimensions = (w, h) => w + ' × ' + h;

async function inspect(file) {
  if (file.size > 10_000_000) throw Error('choose a file up to 10,000,000 bytes');
  const data = new Uint8Array(await file.arrayBuffer());
  const tag = (i) => String.fromCharCode(...data.subarray(i, i + 4));
  if (tag(0) === 'GIF8') return { type: 'image/gif', gif: readGif(data) };
  if (data[0] === 255 && data[1] === 216) return { type: 'image/jpeg' };
  if (tag(0) === '\x89PNG') {
    const view = new DataView(data.buffer);
    for (let p = 8; p + 8 <= data.length; p += view.getUint32(p) + 12) {
      if (tag(p + 4) === 'acTL') throw Error('convert animated png to gif first');
      if (tag(p + 4) === 'IDAT') break;
    }
    return { type: 'image/png' };
  }
  if (tag(0) === 'RIFF' && tag(8) === 'WEBP') {
    if (tag(12) === 'VP8X' && data[20] & 2) throw Error('convert animated webp to gif first');
    return { type: 'image/webp' };
  }
  throw Error('choose a jpeg, png, gif or static webp');
}

async function open(input, file, target) {
  active?.close();
  const host = document.createElement('div');
  host.id = 'osu-crop';
  const root = host.attachShadow({ mode: 'open' });
  root.innerHTML = html;
  const style = document.createElement('style');
  style.textContent = css;
  root.append(style);
  if (!face) {
    face = new FontFace('osu crop plex', 'url(' + font + ')');
    document.fonts.add(face);
  }
  document.body.append(host);
  const $ = (selector) => root.querySelector(selector);
  const dialog = $('dialog'),
    stage = $('.stage'),
    frame = $('.frame');
  const apply = $('#apply'),
    slider = $('#zoom'),
    status = $('#status');
  const original = $('img');
  let crop,
    result,
    drag,
    busy = false,
    frameHeight;
  const urls = new Set();
  const resize = new ResizeObserver(render);
  const session = (active = { close });

  function close() {
    if (active !== session) return;
    active = null;
    resize.disconnect();
    dialog.close();
    host.remove();
    for (const url of urls) URL.revokeObjectURL(url);
  }

  function check() {
    if (active !== session || !host.isConnected) throw Error('editor closed');
    if (
      !input.isConnected ||
      input.matches(':disabled') ||
      !input.matches(target.field) ||
      !input.closest(target.zone)
    )
      throw Error('upload unavailable — reopen the file picker');
  }

  function report(message, error = false) {
    status.classList.toggle('error', error);
    status.textContent = message;
  }

  function load(img, blob) {
    img.src = URL.createObjectURL(blob);
    urls.add(img.src);
    return img.decode().catch(() => {
      throw Error('cannot decode image');
    });
  }

  function render() {
    if (!crop || !stage.clientWidth) return;
    frameHeight = Math.floor(Math.min((stage.clientWidth * 0.91) / target.ratio, stage.clientHeight * 0.88));
    frame.style.width = frameHeight * target.ratio + 'px';
    frame.style.height = frameHeight + 'px';
    if (result) return;
    original.style.transform = 'matrix(' + crop.matrix(frameHeight) + ') translate(-50%, -50%)';
    slider.value = Math.round(crop.zoom * 100);
    $('output').value = slider.value + '%';
    $('#size').textContent = dimensions(crop.outputHeight * target.ratio, crop.outputHeight);
  }

  function edit() {
    if (result) {
      URL.revokeObjectURL(result.img.src);
      urls.delete(result.img.src);
      result = null;
    }
    frame.replaceChildren(original);
    stage.classList.remove('review');
    $('#back').hidden = true;
    $('#controls').hidden = apply.hidden = false;
    $('#label').textContent = 'crop';
    apply.textContent = 'preview';
    report('');
    render();
  }

  // The profile popup closes on outside clicks and removes its uploader.
  for (const name of ['mousedown', 'click', 'keydown', 'keyup', 'keypress']) {
    root.addEventListener(name, (e) => e.stopPropagation());
  }
  const theme = $('#theme');
  function setTheme(isLight) {
    light = isLight;
    dialog.classList.toggle('light', light);
    theme.title = light ? 'switch to dark mode' : 'switch to light mode';
    theme.setAttribute('aria-label', theme.title);
  }
  setTheme(light);
  theme.onclick = () => setTheme(!light);
  $('#target').textContent = target.name;
  $('#ratio').textContent = target.ratio + ':1';
  $('#close').onclick = $('#cancel').onclick = close;
  dialog.oncancel = (e) => {
    e.preventDefault();
    close();
  };
  dialog.showModal();

  try {
    const { type, gif } = await inspect(file);
    check();
    const source = file.type === type ? file : file.slice(0, file.size, type);
    await load(original, source);
    check();
    const { naturalWidth: w, naturalHeight: h } = original;
    if (!w || !h || w > 5000 || h > 5000) throw Error('maximum input dimensions are 5000 × 5000');
    if (gif && (gif.reader.width !== w || gif.reader.height !== h)) throw Error('invalid gif dimensions');
    crop = new Crop(w, h, target);
    $('main').hidden = false;
    $('#file').textContent = $('#file').title = file.name;
    $('#meta').textContent =
      dimensions(w, h) + ' · ' + type.slice(6) + (gif ? ' · ' + gif.frames.length + ' frames' : '');
    resize.observe(stage);
    edit();

    const change = (action) => {
      if (busy || result) return;
      action();
      render();
    };
    $('#reset').onclick = () => change(() => crop.reset());
    $('#left').onclick = () => change(() => crop.rotate(-1));
    $('#right').onclick = () => change(() => crop.rotate(1));
    $('#horizontal').onclick = () =>
      change(() => {
        crop.fx *= -1;
        crop.x *= -1;
      });
    $('#vertical').onclick = () =>
      change(() => {
        crop.fy *= -1;
        crop.y *= -1;
      });
    slider.oninput = () => change(() => crop.magnify(slider.value / 100));
    stage.onwheel = (e) => {
      e.preventDefault();
      const box = frame.getBoundingClientRect();
      change(() =>
        crop.magnify(
          crop.zoom * Math.exp(-e.deltaY * (e.deltaMode ? 0.04 : 0.0015)),
          (e.clientX - box.left - box.width / 2) / frameHeight,
          (e.clientY - box.top - box.height / 2) / frameHeight,
        ),
      );
    };
    stage.onpointerdown = (e) => {
      if (e.button || !e.isPrimary || busy || result) return;
      stage.setPointerCapture(e.pointerId);
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY };
    };
    stage.onlostpointercapture = () => {
      drag = null;
    };
    stage.onpointermove = (e) => {
      if (drag?.id !== e.pointerId) return;
      change(() =>
        crop.move(crop.x + (e.clientX - drag.x) / frameHeight, crop.y + (e.clientY - drag.y) / frameHeight),
      );
      drag.x = e.clientX;
      drag.y = e.clientY;
    };
    stage.onkeydown = (e) => {
      const move = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key];
      if (!move) return;
      e.preventDefault();
      const step = (e.shiftKey ? 10 : 1) / crop.outputHeight;
      change(() => crop.move(crop.x + move[0] * step, crop.y + move[1] * step));
    };

    async function progress(width, i) {
      report('encoding ' + width + 'px · ' + i + '/' + gif.frames.length);
      await new Promise((resolve) => setTimeout(resolve, 0));
      check();
    }

    async function preview() {
      report('preparing preview…');
      const keep = gif && crop.unchanged && fits(target, w, h, source.size);
      const blob = keep
        ? source
        : gif
          ? await animate(crop, gif, progress)
          : await still(crop, original, check);
      check();
      const img = new Image();
      img.alt = 'upload preview';
      await load(img, blob);
      check();
      const width = img.naturalWidth,
        height = img.naturalHeight;
      if (!fits(target, width, height, blob.size)) throw Error('result outside upload limits');
      const frames = gif ? (keep ? gif : readGif(new Uint8Array(await blob.arrayBuffer()))).frames : null;
      check();
      if (gif?.frames.length > 1 && frames.length < 2) throw Error('animation lost');
      result = { img, blob };
      frame.replaceChildren(img);
      stage.classList.add('review');
      $('#controls').hidden = true;
      $('#back').hidden = false;
      $('#label').textContent = 'output';
      $('#size').textContent =
        dimensions(width, height) +
        ' · ' +
        blob.type.slice(6) +
        (frames ? ' · ' + frames.length + ' frames' : '');
      const reduced = frames && frames.length < gif.frames.length;
      report(bytes(blob.size) + (reduced ? ' · fewer frames' : ''));
      apply.textContent = 'upload';
    }

    function submit({ blob, img }) {
      check();
      if (!fits(target, img.naturalWidth, img.naturalHeight, blob.size)) throw Error('invalid output');
      const transfer = new DataTransfer();
      const name = (target === cover ? 'cover.' : 'avatar.') + blob.type.slice(6);
      transfer.items.add(new File([blob], name, { type: blob.type }));
      input.files = transfer.files;
      if (input.files[0]?.size !== blob.size) throw Error('cannot attach file');
      const event = new Event('change', { bubbles: true });
      forwarded.add(event);
      close();
      input.dispatchEvent(event);
    }

    $('#back').onclick = edit;
    apply.onclick = async (event) => {
      // A fast PNG preview can finish between the two clicks of a double-click.
      if (busy || (result && event.detail > 1)) return;
      busy = true;
      const controls = root.querySelectorAll('#controls button, #zoom, #apply');
      controls.forEach((el) => {
        el.disabled = true;
      });
      try {
        check();
        if (result) submit(result);
        else await preview();
      } catch (error) {
        report(error.message, true);
      } finally {
        busy = false;
        controls.forEach((el) => {
          el.disabled = false;
        });
      }
    };
  } catch (error) {
    report(error.message, true);
  }
}

// Turbo can enter either view from any page. Delegate only the two upload
// controls and their drop zones, including inputs cloned by Blueimp.
function intercept(e) {
  if (forwarded.has(e) || !(e.target instanceof Element)) return;
  const drop = e.type === 'drop';
  for (const target of [avatar, cover]) {
    const zone = e.target.closest(target.zone);
    if (!zone) continue;
    const input = drop ? zone.querySelector(target.field) : e.target;
    if (!input?.matches(target.field)) continue;
    const files = drop ? e.dataTransfer?.files : input.files;
    if (!files?.length) return;
    const file = files[0];
    e.stopImmediatePropagation();
    e.preventDefault();
    input.value = '';
    if (!input.matches(':disabled')) open(input, file, target);
    return;
  }
}

window.addEventListener('change', intercept, true);
window.addEventListener('drop', intercept, true);
for (const name of ['turbo:before-cache', 'turbo:before-render', 'pagehide']) {
  window.addEventListener(name, () => active?.close(), true);
}
