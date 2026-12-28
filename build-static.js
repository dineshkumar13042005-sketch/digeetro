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
  'privacy-policy.html',
  'terms-and-conditions.html',
  'refund-policy.html',
];

// Generate root & dist video-editing.html + assets/video-editing/ from single source video-editing-sales/public/
// NOTE: video-editing-sales/private/ is NEVER copied to public root or dist/.
const SALES_PUBLIC = path.join(ROOT, 'video-editing-sales', 'public');
const ROOT_VE_ASSETS = path.join(ROOT, 'assets', 'video-editing');
if (fs.existsSync(SALES_PUBLIC)) {
  fs.mkdirSync(ROOT_VE_ASSETS, { recursive: true });
  for (const file of ['style.css', 'script.js', 'video-editing-guide.pdf', 'CapCut_Creator_Resource_Vault.pdf-1.pdf']) {
    const srcFile = path.join(SALES_PUBLIC, file);
    if (fs.existsSync(srcFile)) fs.copyFileSync(srcFile, path.join(ROOT_VE_ASSETS, file));
  }
  copyRecursive(path.join(SALES_PUBLIC, 'images'), path.join(ROOT_VE_ASSETS, 'images'));
  copyRecursive(path.join(SALES_PUBLIC, 'videos'), path.join(ROOT_VE_ASSETS, 'videos'));

  const rawSalesHtml = fs.readFileSync(path.join(SALES_PUBLIC, 'index.html'), 'utf8');
  const wiredHtml = rawSalesHtml
    .replace(/href="images\//g, 'href="assets/video-editing/images/')
    .replace('href="style.css"', 'href="assets/video-editing/style.css"')
    .replace(/poster="images\//g, 'poster="assets/video-editing/images/')
    .replace(/src="images\//g, 'src="assets/video-editing/images/')
    .replace(/src="videos\//g, 'src="assets/video-editing/videos/')
    .replace(
      '<script src="script.js"></script>',
      '<script>window.EDITPRO_PDF_URL = "assets/video-editing/CapCut_Creator_Resource_Vault.pdf-1.pdf"; window.EDITPRO_DOWNLOAD_PAGE_URL = "video-editing-download.html";</script>\n  <script src="assets/video-editing/script.js"></script>'
    );
  fs.writeFileSync(path.join(ROOT, 'video-editing.html'), wiredHtml, 'utf8');
  htmlPages.push('video-editing.html');

  const downloadSrc = path.join(SALES_PUBLIC, 'download.html');
  if (fs.existsSync(downloadSrc)) {
    const rawDownloadHtml = fs.readFileSync(downloadSrc, 'utf8');
    const wiredDownloadHtml = rawDownloadHtml
      .replace(/href="images\//g, 'href="assets/video-editing/images/')
      .replace('href="style.css"', 'href="assets/video-editing/style.css"')
      .replace(/src="images\//g, 'src="assets/video-editing/images/')
      .replace(/href="CapCut_Creator_Resource_Vault\.pdf-1\.pdf"/g, 'href="assets/video-editing/CapCut_Creator_Resource_Vault.pdf-1.pdf"')
      .replace(
        '<script>',
        '<script>\n    window.EDITPRO_PDF_URL = "assets/video-editing/CapCut_Creator_Resource_Vault.pdf-1.pdf";\n    window.EDITPRO_CHECKOUT_PAGE_URL = "video-editing.html#pricing";'
      );
    fs.writeFileSync(path.join(ROOT, 'video-editing-download.html'), wiredDownloadHtml, 'utf8');
    htmlPages.push('video-editing-download.html');
  }
}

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

console.log('Build complete: all ' + htmlPages.length + ' HTML pages & assets ready in dist/');
