import { build } from 'esbuild';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(path, 'utf8');
const { version } = JSON.parse(read('package.json'));
const header = `// ==UserScript==
// @name         osu! crop
// @namespace    https://osu.ppy.sh/
// @version      ${version}
// @description  Crop and preview osu! avatars and profile covers, including animated GIFs.
// @match        https://osu.ppy.sh/*
// @run-at       document-start
// @noframes
// @grant        none
// ==/UserScript==`;

const notices = [
  read('node_modules/omggif/omggif.js').split('// omggif is')[0],
  read('node_modules/gifenc/LICENSE.md'),
  read('node_modules/@fontsource/ibm-plex-mono/LICENSE'),
].join('\n');

// The pinned reader otherwise logs incomplete pixel streams and carries the
// preceding graphic control extension into frames without one.
function strictReader(source) {
  const replace = (before, after) => {
    if (!source.includes(before)) throw Error('Review omggif changes');
    source = source.replace(before, after);
  };
  replace('disposal: disposal});', 'disposal: disposal}); delay = disposal = 0; transparent_index = null;');
  replace(
    'var chase_code =',
    'if (code > next_code || (code === next_code && prev_code === null)) throw Error("Invalid GIF dictionary"); var chase_code =',
  );
  for (const kind of ['shorter', 'longer']) {
    replace(
      `console.log("Warning, gif stream ${kind} than expected.");`,
      'throw Error("Invalid GIF pixels");',
    );
  }
  return source;
}

await build({
  entryPoints: ['src/main.js'],
  outfile: 'osu-crop.user.js',
  bundle: true,
  target: 'es2022',
  charset: 'utf8',
  banner: { js: header },
  footer: { js: `/*\n${notices}\n*/` },
  loader: { '.html': 'text', '.css': 'text', '.woff2': 'dataurl' },
  plugins: [
    {
      name: 'strict-gif',
      setup(builder) {
        builder.onLoad({ filter: /omggif\.js$/ }, ({ path }) => ({ contents: strictReader(read(path)) }));
      },
    },
  ],
});
