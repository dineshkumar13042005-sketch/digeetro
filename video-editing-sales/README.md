# EDITPRO — Video Editing Master Guide PDF (Pure Frontend)

Static dark-SaaS digital product landing page (`HTML5` + `CSS3` + `Vanilla JavaScript`) integrated with the Digeetro static build (`video-editing.html` & `dist/video-editing.html`).

## Files

```text
video-editing-sales/
  public/
    index.html
    style.css
    script.js
    video-editing-guide.pdf
    images/
      pdf-cover.svg
      poster-intro.svg
      poster-preview.svg
      poster-faq.svg
    videos/
      intro.mp4
      pdf-preview.mp4
      faq-beginner.mp4
      faq-software.mp4
      faq-download.mp4
      faq-device.mp4
```

## Customize Before Going Live
1. Replace `video-editing-sales/public/video-editing-guide.pdf` with your finished Video Editing PDF guide.
2. Replace the placeholder MP4 files in `video-editing-sales/public/videos/` with your recorded videos.
3. Optional: In `video-editing-sales/public/script.js`, adjust `PRODUCT_CONFIG.priceInr` (`499`), `PRODUCT_CONFIG.whatsappNumber`, or paste a no-code hosted **Cashfree Payment Link URL** into `PRODUCT_CONFIG.cashfreePaymentLink`.
4. Run `npm run build` in the project root (`digeetro/`) to rebuild `video-editing.html` and `dist/`.
