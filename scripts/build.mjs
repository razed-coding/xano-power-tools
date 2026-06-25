import * as esbuild from 'esbuild';
import { cpSync, mkdirSync, readFileSync, writeFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const watch = process.argv.includes('--watch');

function copyStaticAssets() {
  mkdirSync(join(dist, 'styles'), { recursive: true });
  mkdirSync(join(dist, 'icons'), { recursive: true });

  const manifest = JSON.parse(readFileSync(join(root, 'manifest.json'), 'utf8'));

  // Content scripts cannot use ES modules — the bundled IIFE replaces source modules.
  for (const entry of manifest.content_scripts) {
    entry.js = ['content.js'];
    delete entry.type;
  }

  manifest.version = manifest.version || '1.0.1';
  writeFileSync(join(dist, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
  cpSync(join(root, 'styles/xpt.css'), join(dist, 'styles/xpt.css'));
  cpSync(join(root, 'icons'), join(dist, 'icons'), { recursive: true });
}

const buildOptions = {
  entryPoints: [join(root, 'content.js')],
  bundle: true,
  format: 'iife',
  outfile: join(dist, 'content.js'),
  target: 'chrome110',
  platform: 'browser',
  logLevel: 'info',
  loader: {
    '.css': 'text',
  },
};

async function build() {
  mkdirSync(dist, { recursive: true });
  await esbuild.build(buildOptions);
  copyStaticAssets();
  console.log('✓ Built to dist/ — load that folder in chrome://extensions');
}

if (watch) {
  mkdirSync(dist, { recursive: true });
  copyStaticAssets();
  const ctx = await esbuild.context(buildOptions);
  await ctx.watch();
  console.log('Watching for changes…');
} else {
  await build();
}
