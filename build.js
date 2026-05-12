const esbuild = require('esbuild');
const fs = require('fs');
const path = require('path');

const EXTENSION_DIR = __dirname;
const SRC_DIR = path.join(EXTENSION_DIR, 'src');
const DIST_DIR = path.join(EXTENSION_DIR, 'build');

const files = [
  'background.ts',
  'filter.ts',
  'extractor.ts',
  'ui.ts',
  'contentScript.ts',
  'popup.tsx'
];

const assets = [
  { src: 'styles.css', dest: 'styles.css' },
  { src: 'manifest.json', dest: 'manifest.json' },
  { src: 'popup.html', dest: 'popup.html' }
];

const ensureDir = (dir) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
};

const copyFile = (src, dest) => {
  const srcPath = path.join(EXTENSION_DIR, src);
  const destPath = path.join(DIST_DIR, dest);
  if (fs.existsSync(srcPath)) {
    fs.copyFileSync(srcPath, destPath);
    console.log(`✓ ${dest}`);
  }
};

const copyDir = (src, dest) => {
  const srcPath = path.join(EXTENSION_DIR, src);
  const destPath = path.join(DIST_DIR, dest);
  ensureDir(destPath);
  if (fs.existsSync(srcPath)) {
    fs.readdirSync(srcPath).forEach(file => {
      fs.copyFileSync(path.join(srcPath, file), path.join(destPath, file));
    });
    console.log(`✓ ${dest}/`);
  }
};

const build = async () => {
  ensureDir(DIST_DIR);
  console.log('Building extension...');

  for (const file of files) {
    const outfile = file.replace(/\.tsx?$/, '.js');

    const isPopup = file === 'popup.tsx';
    await esbuild.build({
      entryPoints: [path.join(SRC_DIR, file)],
      bundle: true,
      outfile: path.join(DIST_DIR, outfile),
      format: 'iife',
      platform: 'browser',
      target: 'chrome90',
      minify: true,
      sourcemap: false,
      jsx: isPopup ? 'automatic' : undefined,
      loader: isPopup ? { '.tsx': 'tsx' } : undefined,
      define: isPopup ? { 'process.env.NODE_ENV': '"production"' } : undefined,
    });
    console.log(`✓ ${outfile}`);
  }

  for (const asset of assets) {
    copyFile(asset.src, asset.dest);
  }

  copyDir('icons', 'icons');

  console.log('Build complete -> ext/');
};

build().catch(err => {
  console.error(err);
  process.exit(1);
});