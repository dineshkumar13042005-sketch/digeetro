const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const DIST = path.join(ROOT, 'dist');

function copyRecursive(src, dest) {
  if (!fs.existsSync(src)) return;
  const stat = fs.statSync(src);
  if (stat.isDirectory()) {
    fs.mkdirSync(dest, { recursive: true });
    for (const entry of fs.readdirSync(src)) {
      copyRecursive(path.join(src, entry), path.join(dest, entry));
    }
  } else {
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(src, dest);
  }
}

// Clean old dist (removes stale single-page Vite build files)
fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });

// Copy all standalone HTML pages
const htmlPages = [
  'index.html',
  'services.html',
  'work.html',
  'portfolio.html',
  'about.html',
  'why-digeetro.html',
  'contact.html',
];

for (const page of htmlPages) {
  const src = path.join(ROOT, page);
  if (fs.existsSync(src)) {
    fs.copyFileSync(src, path.join(DIST, page));
    console.log('Copied page:', page);
  }
}

// Copy static directories & root media files
copyRecursive(path.join(ROOT, 'assets'), path.join(DIST, 'assets'));
copyRecursive(path.join(ROOT, 'images'), path.join(DIST, 'images'));

for (const rootAsset of ['mascot.png', 'digeetro-logo.jpg', 'digeetro.pdf']) {
  const src = path.join(ROOT, rootAsset);
  if (fs.existsSync(src)) {
    fs.copyFileSync(src, path.join(DIST, rootAsset));
  }
}

console.log('Build complete: all 7 HTML pages & assets ready in dist/');
