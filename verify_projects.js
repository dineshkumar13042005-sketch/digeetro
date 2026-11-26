const puppeteer = require('puppeteer');

(async () => {
  const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });

  const networkResponses = [];
  page.on('response', res => {
    const url = res.url();
    if (url.includes('/images/')) {
      networkResponses.push({
        url,
        status: res.status(),
        contentType: res.headers()['content-type']
      });
    }
  });

  await page.goto('http://localhost:5173/', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 600));

  const projectsData = await page.evaluate(() => {
    const cards = Array.from(document.querySelectorAll('#work a'));
    return cards.map(c => {
      const img = c.querySelector('img');
      const title = c.querySelector('.font-bold');
      const cat = c.querySelector('.text-neutral-300');
      return {
        title: title ? title.textContent.trim() : null,
        category: cat ? cat.textContent.trim() : null,
        imgSrc: img ? img.src : null,
        naturalWidth: img ? img.naturalWidth : null,
        complete: img ? img.complete : null
      };
    }).filter(item => item.title && item.imgSrc);
  });

  console.log('Project Images Network Responses:', networkResponses);
  console.log('Project Cards Data:', projectsData);

  // Scroll to work section and take screenshot
  const workEl = await page.$('#work');
  if (workEl) {
    await workEl.scrollIntoView();
    await new Promise(r => setTimeout(r, 400));
    await page.screenshot({ path: 'verified_projects_work.png' });
    console.log('Captured verified_projects_work.png');
  }

  await browser.close();
  console.log('Verification finished!');
})();
