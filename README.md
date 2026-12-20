# osu! crop

**English** · [Português](./README.pt-BR.md)

Crop your avatar or profile cover right on osu! and preview the exact file before uploading. Version 4.0.1 supports animated GIFs, keyboard controls, and light and dark themes.

**[Install or update osu! crop](https://raw.githubusercontent.com/b9rnardo/osu-crop/main/osu-crop.user.js)** · [Open avatar settings](https://osu.ppy.sh/home/account/edit#avatar)

| Avatar · 1:1 | Profile cover · 4:1 |
| --- | --- |
| ![Square avatar crop in dark mode](./docs/avatar.png) | ![Wide profile cover crop in light mode](./docs/cover.png) |

## Install

1. Install [Tampermonkey](https://www.tampermonkey.net/) in your browser.
2. Open the [userscript](https://raw.githubusercontent.com/b9rnardo/osu-crop/main/osu-crop.user.js) and confirm the installation or update in Tampermonkey.
3. Reload osu! and choose an image to open the editor.

If your browser displays the source, copy the entire file into the Tampermonkey editor and save it. Keep only one copy enabled. The script bundles its font and GIF libraries.

## Crop and upload

- **Avatar** — choose a file or drop it on the avatar section in [account settings](https://osu.ppy.sh/home/account/edit#avatar).
- **Profile cover** — click the pencil on your profile cover, then choose a custom image or drop one on the open panel. Custom uploads require [active osu!supporter](https://github.com/ppy/osu-web/blob/6775bf17636a5268f0658c67d5908105563d3953/app/Http/Controllers/AccountController.php#L87-L103).

Drag to reposition the image. Zoom with the slider or scroll wheel. With the crop area focused, use the arrow keys for fine adjustments or hold Shift to move ten pixels at a time. The toolbar rotates in 90° steps, flips on either axis, and resets the crop.

Choose **preview** to check the output dimensions, file size, and animation. Choose **edit** to make changes or **upload** to hand the file to osu!'s own uploader. Press **Esc** or **cancel** to discard the edit, even during encoding.

All image processing runs in your browser. The script listens across osu.ppy.sh so it can follow in-site navigation. It only intercepts the [avatar](https://github.com/ppy/osu-web/blob/6775bf17636a5268f0658c67d5908105563d3953/resources/js/core/account-edit-avatar.ts) and [profile cover](https://github.com/ppy/osu-web/blob/6775bf17636a5268f0658c67d5908105563d3953/resources/js/profile-page/cover-uploader.tsx) upload controls.

## Image limits and GIFs

osu! accepts GIF, JPEG, and PNG. The editor follows the [server's initial limits](https://github.com/ppy/osu-web/blob/6775bf17636a5268f0658c67d5908105563d3953/app/Libraries/ImageProcessor.php#L13-L49) of 10,000,000 bytes and 5000 × 5000 pixels. It also converts static WebP locally. Convert animated WebP and APNG to GIF before editing.

To keep GIFs animated, the output must meet all three conditions below. Smaller images work if they keep the exact aspect ratio.

| Destination | Ratio | Maximum dimensions | Maximum bytes without redrawing |
| --- | --- | --- | ---: |
| [Avatar](https://github.com/ppy/osu-web/blob/6775bf17636a5268f0658c67d5908105563d3953/app/Libraries/User/AvatarHelper.php#L27) | 1:1 | 256 × 256 | 99,999 |
| [Profile cover](https://github.com/ppy/osu-web/blob/6775bf17636a5268f0658c67d5908105563d3953/app/Libraries/User/Cover.php#L15-L16) | 4:1 | 2000 × 500 | 3,999,999 |

The [server checks file size with a strict less-than comparison](https://github.com/ppy/osu-web/blob/6775bf17636a5268f0658c67d5908105563d3953/app/Libraries/ImageProcessor.php#L100-L183). At exactly 100,000 or 4,000,000 bytes it can redraw a GIF as a still image. The [supporter wiki](https://osu.ppy.sh/wiki/en/osu%21supporter#profile-cover) suggests 2400 × 640 for covers. The editor follows the [site's upload instructions](https://github.com/ppy/osu-web/blob/6775bf17636a5268f0658c67d5908105563d3953/resources/lang/en/users.php#L262) and [server configuration](https://github.com/ppy/osu-web/blob/6775bf17636a5268f0658c67d5908105563d3953/app/Models/User.php#L2170-L2181).

An unedited GIF that fits passes through byte for byte. For edited GIFs, the encoder reconstructs partial frames, preserves looping and timing, and tries smaller palettes and dimensions before grouping frames. Grouped frames combine playback time. Very short delays can vary by browser. The editor caps GIF input at 3,000 frames and blocks upload if it cannot fit the result.

## Development

Use Node.js 22 or compatible. Edit [src](./src) and run `npm run build` to regenerate [osu-crop.user.js](./osu-crop.user.js). Commit the generated file alongside source changes so the install link stays current.

```sh
npm ci
npx playwright install chromium
npm test
```

With Google Chrome installed, you can skip the Chromium download and run `CHROME=1 npm test`. The [browser tests](./tests/browser.test.js) rebuild the script, exercise Blueimp File Upload on simulated pages, inspect multipart uploads, and save screenshots in `test-results/`. The [unit tests](./tests/core.test.js) cover geometry, byte limits, and frame timing. Tests use mocked HTTP responses and never sign in to osu!.

The [build](./build.js) includes license notices for [omggif](https://github.com/deanm/omggif), [gifenc](https://github.com/mattdesl/gifenc), and [IBM Plex Mono](https://github.com/IBM/plex).
