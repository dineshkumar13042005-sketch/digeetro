(function () {
  'use strict';

  // Pure Frontend Editable Configuration
  const PRODUCT_CONFIG = {
    title: 'CapCut Creator Resource Vault PDF',
    priceInr: 149, // Edit price anytime
    pdfUrl: window.EDITPRO_PDF_URL || 'CapCut_Creator_Resource_Vault.pdf-1.pdf',
    downloadPageUrl: window.EDITPRO_DOWNLOAD_PAGE_URL || 'download.html',
    whatsappNumber: '917550180727',
    // Optional: Paste a hosted Cashfree Payment Form / Link URL here to open hosted checkout on Buy Now
    // Example: 'https://payments.cashfree.com/forms/your-form-id'
    cashfreePaymentLink: '',
  };

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  // ---------------------------------------------------------------------------
  // 1. Mobile Navigation Drawer
  // ---------------------------------------------------------------------------
  const menuToggle = $('#mobile-menu-toggle');
  const mobileDrawer = $('#mobile-nav-drawer');

  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener('click', () => {
      const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', String(!expanded));
      mobileDrawer.hidden = expanded;
    });

    $$('a', mobileDrawer).forEach((link) => {
      link.addEventListener('click', () => {
        menuToggle.setAttribute('aria-expanded', 'false');
        mobileDrawer.hidden = true;
      });
    });
  }

  // ---------------------------------------------------------------------------
  // 2. Scroll Reveal & Hash Navigation
  // ---------------------------------------------------------------------------
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const revealEls = $$('.reveal');

  if (reducedMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  } else {
    const revealVisibleInView = () => {
      revealEls.forEach((el) => {
        if (!el.classList.contains('is-visible') && el.getBoundingClientRect().top <= window.innerHeight + 260) {
          el.classList.add('is-visible');
        }
      });
    };
    const revealSectionTree = (targetId) => {
      if (!targetId) return;
      const target = document.getElementById(targetId.replace(/^#/, ''));
      if (!target) return;
      if (target.classList.contains('reveal')) target.classList.add('is-visible');
      $$('.reveal', target).forEach((el) => el.classList.add('is-visible'));
    };

    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.01, rootMargin: '250px 0px 250px 0px' }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
    revealVisibleInView();
    if (window.location.hash) revealSectionTree(window.location.hash);

    $$('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener('click', () => revealSectionTree(anchor.getAttribute('href')));
    });
    window.addEventListener('hashchange', () => revealSectionTree(window.location.hash));
    window.addEventListener('scroll', revealVisibleInView, { passive: true });
  }

  // Fallback lazy loading for browsers lacking native video[loading="lazy"]
  if (!Object.hasOwn(HTMLMediaElement.prototype, 'loading') && 'IntersectionObserver' in window) {
    const lazyVideos = $$('video[loading="lazy"]');
    const mediaObs = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const v = entry.target;
          if (v.dataset.poster) {
            v.poster = v.dataset.poster;
            delete v.dataset.poster;
          }
          if (v.dataset.preload) {
            v.preload = v.dataset.preload;
            delete v.dataset.preload;
          }
          v.load();
          obs.unobserve(v);
        });
      },
      { rootMargin: '200px 0px' }
    );
    lazyVideos.forEach((v) => {
      if (v.hasAttribute('poster')) {
        v.dataset.poster = v.getAttribute('poster');
        v.removeAttribute('poster');
      }
      v.dataset.preload = v.getAttribute('preload') || 'none';
      v.preload = 'none';
      mediaObs.observe(v);
    });
  }

  // ---------------------------------------------------------------------------
  // 3. Custom Video Player Controls & Placeholder Handling
  // ---------------------------------------------------------------------------
  function formatTime(sec) {
    if (!Number.isFinite(sec) || sec < 0) return '0:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${String(s).padStart(2, '0')}`;
  }

  $$('[data-video-player]').forEach((shell) => {
    const video = $('video', shell);
    const placeholder = $('.video-placeholder-overlay', shell);
    const playBtn = $('.ctrl-play', shell);
    const muteBtn = $('.ctrl-mute', shell);
    const seekInput = $('.ctrl-seek', shell);
    const timeLabel = $('.ctrl-time', shell);
    const fsBtn = $('.ctrl-fullscreen', shell);
    const sourceEl = $('source', video);

    if (!video) return;

    const showPlaceholder = () => {
      shell.classList.remove('is-loading');
      if (placeholder) placeholder.hidden = false;
    };

    video.addEventListener('loadstart', () => shell.classList.add('is-loading'));
    video.addEventListener('canplay', () => {
      shell.classList.remove('is-loading');
      if (placeholder) placeholder.hidden = true;
    });
    video.addEventListener('error', showPlaceholder);
    if (sourceEl) sourceEl.addEventListener('error', showPlaceholder);

    if (playBtn) {
      playBtn.addEventListener('click', () => {
        if (video.paused) {
          video.play().catch(showPlaceholder);
        } else {
          video.pause();
        }
      });
      video.addEventListener('play', () => {
        playBtn.textContent = '❚❚';
      });
      video.addEventListener('pause', () => {
        playBtn.textContent = '▶';
      });
    }

    if (muteBtn) {
      muteBtn.addEventListener('click', () => {
        video.muted = !video.muted;
        muteBtn.textContent = video.muted ? '🔇' : '🔊';
      });
    }

    if (seekInput && timeLabel) {
      video.addEventListener('loadedmetadata', () => {
        timeLabel.textContent = `0:00 / ${formatTime(video.duration)}`;
      });
      video.addEventListener('timeupdate', () => {
        if (!video.duration) return;
        seekInput.value = String((video.currentTime / video.duration) * 100);
        timeLabel.textContent = `${formatTime(video.currentTime)} / ${formatTime(video.duration)}`;
      });
      seekInput.addEventListener('input', () => {
        if (!video.duration) return;
        video.currentTime = (Number(seekInput.value) / 100) * video.duration;
      });
    }

    if (fsBtn) {
      fsBtn.addEventListener('click', () => {
        if (video.requestFullscreen) video.requestFullscreen().catch(() => {});
      });
    }
  });

  // ---------------------------------------------------------------------------
  // 4. Accessible Post-Interaction Validation & Live Announcer
  // ---------------------------------------------------------------------------
  const announcer = document.createElement('div');
  announcer.setAttribute('aria-live', 'polite');
  announcer.className = 'visually-hidden';
  document.body.appendChild(announcer);

  const supportsUserInvalid = CSS.supports('selector(:user-invalid)');
  const dirtyControls = new WeakSet();
  let announceTimer;

  function linkError(el, show) {
    const errorId = el.dataset.error;
    if (!errorId) return;
    const ids = (el.getAttribute('aria-describedby') || '')
      .split(/\s+/)
      .filter((id) => id && id !== errorId);
    if (show) ids.push(errorId);
    if (ids.length) el.setAttribute('aria-describedby', ids.join(' '));
    else el.removeAttribute('aria-describedby');
  }

  function syncFieldState(el, announce = false) {
    if (!el.matches?.('input')) return;
    const invalid = supportsUserInvalid
      ? el.matches(':user-invalid')
      : el.classList.contains('user-invalid-fallback');

    el.setAttribute('aria-invalid', invalid ? 'true' : 'false');
    linkError(el, invalid);

    if (invalid && announce) {
      const errorEl = document.getElementById(el.dataset.error);
      if (errorEl) {
        clearTimeout(announceTimer);
        announceTimer = setTimeout(() => {
          announcer.textContent = errorEl.textContent.trim();
        }, 450);
      }
    }
  }

  const purchaseForm = $('#purchase-form');
  if (purchaseForm) {
    const inputs = $$('input', purchaseForm);
    inputs.forEach((input) => input.setAttribute('aria-invalid', 'false'));

    inputs.forEach((input) => {
      input.addEventListener('blur', () => {
        dirtyControls.add(input);
        if (!supportsUserInvalid) {
          const valid = input.validity.valid;
          input.classList.toggle('user-invalid-fallback', !valid);
          input.classList.toggle('user-valid-fallback', valid);
        }
        syncFieldState(input, true);
      });

      input.addEventListener('input', () => {
        if (input.name === 'phone') {
          input.value = input.value.replace(/\D/g, '').slice(0, 10);
        }
        if (!supportsUserInvalid && dirtyControls.has(input)) {
          const valid = input.validity.valid;
          input.classList.toggle('user-invalid-fallback', !valid);
          input.classList.toggle('user-valid-fallback', valid);
        }
        syncFieldState(input, false);
      });
    });
  }

  // ---------------------------------------------------------------------------
  // 5. Pure Frontend Checkout Flow (₹149 Payment Confirmation -> Download Page)
  // ---------------------------------------------------------------------------
  const priceEl = $('#product-price');
  const titleEl = $('#product-title');
  const buyBtn = $('#buy-now-btn');
  const buyBtnText = $('#buy-btn-text');
  const statusBox = $('#checkout-status');
  const confirmBox = $('#payment-confirm-box');
  const confirmCustomerLine = $('#confirm-customer-line');
  const confirmNameEl = $('#confirm-summary-name');
  const confirmPhoneEl = $('#confirm-summary-phone');
  const cashfreePayBtn = $('#cashfree-pay-btn');
  const confirmPayGoBtn = $('#confirm-pay-go-btn');
  const editDetailsBtn = $('#edit-details-btn');
  const whatsappLink = $('#whatsapp-confirm-link');

  if (priceEl) priceEl.textContent = String(PRODUCT_CONFIG.priceInr);
  if (titleEl) titleEl.textContent = PRODUCT_CONFIG.title;
  if (buyBtnText) buyBtnText.textContent = `Pay ₹${PRODUCT_CONFIG.priceInr} & Continue`;

  let pendingOrder = null;

  if (purchaseForm && buyBtn) {
    purchaseForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (statusBox) {
        statusBox.hidden = true;
        statusBox.textContent = '';
      }

      const inputs = $$('input', purchaseForm);
      let firstInvalid = null;

      inputs.forEach((input) => {
        if (!supportsUserInvalid) {
          const valid = input.validity.valid;
          input.classList.toggle('user-invalid-fallback', !valid);
          input.classList.toggle('user-valid-fallback', valid);
        }
        if (!input.validity.valid && !firstInvalid) {
          firstInvalid = input;
        }
        syncFieldState(input, false);
      });

      if (firstInvalid) {
        firstInvalid.focus();
        syncFieldState(firstInvalid, true);
        return;
      }

      const customerName = $('#customer-name').value.trim();
      const customerEmail = $('#customer-email').value.trim();
      const customerPhone = $('#customer-phone').value.trim();

      pendingOrder = {
        name: customerName,
        email: customerEmail,
        phone: customerPhone,
        amount: PRODUCT_CONFIG.priceInr,
        paid: false,
      };

      try {
        sessionStorage.setItem('digeetro_ve_order', JSON.stringify(pendingOrder));
      } catch {}

      if (PRODUCT_CONFIG.cashfreePaymentLink) {
        if (cashfreePayBtn) {
          cashfreePayBtn.href = PRODUCT_CONFIG.cashfreePaymentLink;
          cashfreePayBtn.hidden = false;
        }
        window.open(PRODUCT_CONFIG.cashfreePaymentLink, '_blank', 'noopener,noreferrer');
      }

      const waMessage = `Hi Digeetro! I want to pay ₹${PRODUCT_CONFIG.priceInr} for the ${PRODUCT_CONFIG.title}.\nName: ${customerName}\nEmail: ${customerEmail}\nPhone: ${customerPhone}`;
      if (whatsappLink) {
        whatsappLink.href = `https://wa.me/${PRODUCT_CONFIG.whatsappNumber}?text=${encodeURIComponent(waMessage)}`;
      }
      if (confirmNameEl) confirmNameEl.textContent = customerName;
      if (confirmPhoneEl) confirmPhoneEl.textContent = customerPhone;
      if (confirmCustomerLine) {
        confirmCustomerLine.textContent = `Hi ${customerName}, complete your ₹${PRODUCT_CONFIG.priceInr} payment and click confirm below to unlock your download page for CapCut_Creator_Resource_Vault.pdf-1.pdf.`;
      }

      purchaseForm.hidden = true;
      if (confirmBox) confirmBox.hidden = false;
    });
  }

  if (editDetailsBtn && purchaseForm && confirmBox) {
    editDetailsBtn.addEventListener('click', () => {
      confirmBox.hidden = true;
      purchaseForm.hidden = false;
    });
  }

  if (confirmPayGoBtn) {
    confirmPayGoBtn.addEventListener('click', () => {
      if (!pendingOrder) {
        try {
          const raw = sessionStorage.getItem('digeetro_ve_order');
          if (raw) pendingOrder = JSON.parse(raw);
        } catch {}
      }
      const confirmedOrder = Object.assign(
        { name: 'Creator', email: '', phone: '', amount: PRODUCT_CONFIG.priceInr },
        pendingOrder || {},
        { paid: true, autoDownloaded: false, confirmedAt: Date.now() }
      );
      try {
        sessionStorage.setItem('digeetro_ve_order', JSON.stringify(confirmedOrder));
      } catch {}
      window.location.assign(PRODUCT_CONFIG.downloadPageUrl);
    });
  }

  // ---------------------------------------------------------------------------
  // 6. Footer Info / Policy Dialogs
  // ---------------------------------------------------------------------------
  const POLICY_CONTENT = {
    about: {
      title: 'About EDITPRO',
      paragraphs: [
        'EDITPRO is Digeetro Digital Solutions’ structured video editing education edition created to bridge creative theory and modern editing workflows across desktop and mobile apps.',
      ],
    },
    contact: {
      title: 'Contact & Support',
      paragraphs: [
        'Studio Location: Keeranatham, Coimbatore, Tamil Nadu.',
        'Phone / WhatsApp Support: +91 7550180727',
      ],
    },
    privacy: {
      title: 'Privacy Policy',
      paragraphs: [
        'Your name, email address, and mobile number are used only to prepare your digital order and WhatsApp support confirmation.',
        'No payment card or banking details are collected on this page.',
      ],
    },
    terms: {
      title: 'Terms and Conditions',
      paragraphs: [
        'Purchase grants a single-user personal license for the Video Editing Master Guide PDF. Redistribution or reselling is prohibited.',
      ],
    },
    refund: {
      title: 'Refund Policy',
      paragraphs: [
        'Because this is an instant-delivery digital PDF product, purchases are generally final once downloaded. Support is available at +91 7550180727.',
      ],
    },
  };

  const infoDialog = $('#info-dialog');
  const infoTitle = $('#info-dialog-title');
  const infoBody = $('#info-dialog-body');
  const infoClose = $('#info-dialog-close');

  if (infoDialog && infoTitle && infoBody) {
    $$('[data-policy]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-policy');
        const entry = POLICY_CONTENT[key];
        if (!entry) return;
        infoTitle.textContent = entry.title;
        infoBody.innerHTML = '';
        entry.paragraphs.forEach((txt) => {
          const p = document.createElement('p');
          p.textContent = txt;
          infoBody.appendChild(p);
        });
        infoDialog.showModal();
      });
    });

    if (infoClose) {
      infoClose.addEventListener('click', () => infoDialog.close());
    }

    if (!('closedBy' in HTMLDialogElement.prototype)) {
      infoDialog.addEventListener('click', (e) => {
        const r = infoDialog.getBoundingClientRect();
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) {
          infoDialog.close();
        }
      });
    }
  }

  // ---------------------------------------------------------------------------
  // 7. Realistic Cinema VFX Canvas (Orbital Sparks, Embers & Card Specular Rim)
  // ---------------------------------------------------------------------------
  const heroSection = $('#hero');
  const heroCanvas = $('#vfx-hero-canvas');
  const orbStage = $('#hero-orb-stage');
  const supportsFinePointer = window.matchMedia('(pointer: fine)').matches;

  if (!reducedMotion && supportsFinePointer) {
    $$('.hero-float-card, .module-card').forEach((card) => {
      card.addEventListener(
        'pointermove',
        (ev) => {
          const rect = card.getBoundingClientRect();
          card.style.setProperty('--mx', `${ev.clientX - rect.left}px`);
          card.style.setProperty('--my', `${ev.clientY - rect.top}px`);
        },
        { passive: true }
      );
    });
  }

  if (heroCanvas && heroSection && !reducedMotion) {
    const ctx = heroCanvas.getContext('2d');
    if (ctx) {
      let width = 0;
      let height = 0;
      let dpr = 1;
      let heroVisible = true;
      let rafId = 0;
      let targetParallaxX = 0;
      let targetParallaxY = 0;
      let curParallaxX = 0;
      let curParallaxY = 0;

      const embers = Array.from({ length: 44 }, (_, i) => ({
        x: Math.random(),
        y: Math.random(),
        r: (i % 7 === 0 ? 3.4 : 0.9 + Math.random() * 1.9),
        vy: 0.00018 + Math.random() * 0.00038,
        vx: (Math.random() - 0.5) * 0.00015,
        alpha: 0.25 + Math.random() * 0.55,
        phase: Math.random() * Math.PI * 2,
        blur: i % 7 === 0,
      }));

      const orbitSparks = Array.from({ length: 14 }, (_, idx) => ({
        angle: (idx / 14) * Math.PI * 2,
        speed: (idx % 2 === 0 ? 0.0038 : -0.0029) * (0.85 + Math.random() * 0.35),
        tilt: idx % 2 === 0 ? -0.28 : 0.32,
        rxFactor: idx % 2 === 0 ? 1.04 : 0.94,
        ryFactor: idx % 2 === 0 ? 0.34 : 0.28,
        size: 1.4 + Math.random() * 2.2,
      }));

      const resizeCanvas = () => {
        const rect = heroSection.getBoundingClientRect();
        width = Math.max(320, Math.round(rect.width));
        height = Math.max(400, Math.round(rect.height));
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        heroCanvas.width = Math.round(width * dpr);
        heroCanvas.height = Math.round(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      };

      const getOrbCenter = () => {
        if (!orbStage) return { cx: width * 0.5, cy: height * 0.56, radius: 165 };
        const heroRect = heroSection.getBoundingClientRect();
        const orbRect = orbStage.getBoundingClientRect();
        return {
          cx: orbRect.left - heroRect.left + orbRect.width * 0.5,
          cy: orbRect.top - heroRect.top + orbRect.height * 0.5,
          radius: Math.min(200, orbRect.width * 0.45),
        };
      };

      const renderFrame = (time) => {
        if (!heroVisible || document.hidden) {
          rafId = 0;
          return;
        }

        curParallaxX += (targetParallaxX - curParallaxX) * 0.08;
        curParallaxY += (targetParallaxY - curParallaxY) * 0.08;

        if (orbStage) {
          orbStage.style.setProperty('--orb-tx', `${curParallaxX.toFixed(2)}px`);
          orbStage.style.setProperty('--orb-ty', `${curParallaxY.toFixed(2)}px`);
        }

        ctx.clearRect(0, 0, width, height);

        // 1. Floating atmospheric crimson embers & depth bokeh
        for (const p of embers) {
          p.y -= p.vy;
          p.x += p.vx + Math.sin(time * 0.0008 + p.phase) * 0.00008;
          if (p.y < -0.04) {
            p.y = 1.04;
            p.x = Math.random();
          }
          if (p.x < -0.04) p.x = 1.04;
          if (p.x > 1.04) p.x = -0.04;

          const px = p.x * width + curParallaxX * (p.blur ? 1.4 : 0.6);
          const py = p.y * height + curParallaxY * (p.blur ? 1.2 : 0.5);
          const flicker = 0.72 + 0.28 * Math.sin(time * 0.003 + p.phase);
          const a = p.alpha * flicker;

          if (p.blur) {
            const grad = ctx.createRadialGradient(px, py, 0, px, py, p.r * 4.5);
            grad.addColorStop(0, `rgba(255, 160, 160, ${a * 0.6})`);
            grad.addColorStop(0.45, `rgba(239, 68, 68, ${a * 0.35})`);
            grad.addColorStop(1, 'rgba(239, 68, 68, 0)');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(px, py, p.r * 4.5, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.fillStyle = `rgba(252, 165, 165, ${a})`;
            ctx.beginPath();
            ctx.arc(px, py, p.r, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        // 2. Elliptical 3D VFX orbital sparks around centerpiece orb
        const { cx, cy, radius } = getOrbCenter();
        for (const s of orbitSparks) {
          s.angle += s.speed;
          const lx = Math.cos(s.angle) * radius * s.rxFactor;
          const ly = Math.sin(s.angle) * radius * s.ryFactor;
          const cosT = Math.cos(s.tilt);
          const sinT = Math.sin(s.tilt);
          const rx = lx * cosT - ly * sinT;
          const ry = lx * sinT + ly * cosT;
          const sx = cx + curParallaxX * 0.9 + rx;
          const sy = cy + curParallaxY * 0.9 + ry;
          const depthAlpha = 0.35 + ((Math.sin(s.angle) + 1) * 0.32);

          const sparkGlow = ctx.createRadialGradient(sx, sy, 0, sx, sy, s.size * 3.8);
          sparkGlow.addColorStop(0, `rgba(255, 235, 235, ${depthAlpha})`);
          sparkGlow.addColorStop(0.4, `rgba(239, 68, 68, ${depthAlpha * 0.75})`);
          sparkGlow.addColorStop(1, 'rgba(239, 68, 68, 0)');
          ctx.fillStyle = sparkGlow;
          ctx.beginPath();
          ctx.arc(sx, sy, s.size * 3.8, 0, Math.PI * 2);
          ctx.fill();
        }

        rafId = window.requestAnimationFrame(renderFrame);
      };

      const startLoop = () => {
        if (!rafId && heroVisible && !document.hidden) {
          rafId = window.requestAnimationFrame(renderFrame);
        }
      };

      resizeCanvas();
      startLoop();

      window.addEventListener('resize', resizeCanvas, { passive: true });
      document.addEventListener('visibilitychange', startLoop);

      if (supportsFinePointer) {
        heroSection.addEventListener(
          'pointermove',
          (ev) => {
            const rect = heroSection.getBoundingClientRect();
            const nx = (ev.clientX - rect.left) / rect.width - 0.5;
            const ny = (ev.clientY - rect.top) / rect.height - 0.5;
            targetParallaxX = nx * 16;
            targetParallaxY = ny * 12;
          },
          { passive: true }
        );
        heroSection.addEventListener('pointerleave', () => {
          targetParallaxX = 0;
          targetParallaxY = 0;
        });
      }

      if ('IntersectionObserver' in window) {
        const heroVisObs = new IntersectionObserver(
          (entries) => {
            heroVisible = Boolean(entries[0]?.isIntersecting);
            if (heroVisible) startLoop();
          },
          { threshold: 0.02 }
        );
        heroVisObs.observe(heroSection);
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 8. Multi-Font Typewriter Animation for Hero Creative Resources Copy
  // ---------------------------------------------------------------------------
  const typingStage = $('#hero-typing-stage');
  if (typingStage && !reducedMotion) {
    const slots = $$('[data-type-slot]', typingStage);
    const discoverItems = $$('[data-discover-item]', typingStage);
    const fontBadge = $('#active-typing-font');
    const loopBox = $('#hero-loop-tagline');
    const loopLive = $('.type-loop-live', loopBox);
    const caretEl = document.createElement('span');
    caretEl.className = 'typing-caret';
    caretEl.setAttribute('aria-hidden', 'true');

    const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

    slots.forEach((slot) => {
      const live = $('.type-live', slot);
      if (live) {
        slot.dataset.fullText = live.textContent.trim();
        live.textContent = '';
      }
    });

    if (loopLive) loopLive.textContent = '';
    discoverItems.forEach((item) => item.classList.add('is-typing-pending'));

    async function runMultiFontTyping() {
      // 1. Sequentially type narrative paragraphs using distinct font families
      for (const slot of slots) {
        const live = $('.type-live', slot);
        const fullText = slot.dataset.fullText || '';
        const fontName = slot.dataset.fontName || 'Space Grotesk';
        const speed = Number(slot.dataset.delay) || 11;
        if (!live || !fullText) continue;

        if (fontBadge) fontBadge.textContent = `Font: ${fontName}`;
        live.appendChild(caretEl);

        for (let i = 1; i <= fullText.length; i++) {
          live.textContent = fullText.slice(0, i);
          live.appendChild(caretEl);
          await sleep(speed);
        }
        await sleep(110);
      }

      if (caretEl.parentNode) caretEl.remove();

      // 2. Stagger-reveal "What You'll Discover" multi-font items
      for (const item of discoverItems) {
        item.classList.remove('is-typing-pending');
        await sleep(75);
      }

      // 3. Continuous multi-font kinetic typing loop on closing tagline
      if (!loopBox || !loopLive) return;
      const taglineText = 'Start creating something amazing today!';
      const fontCycles = [
        { cls: 'font-style-caveat', name: 'Caveat' },
        { cls: 'font-style-playfair', name: 'Playfair Display' },
        { cls: 'font-style-mono', name: 'JetBrains Mono' },
        { cls: 'font-style-serif', name: 'Instrument Serif' },
        { cls: 'font-style-grotesk', name: 'Space Grotesk' },
      ];
      let cycleIdx = 0;

      while (true) {
        const current = fontCycles[cycleIdx % fontCycles.length];
        loopBox.className = `type-slot-loop ${current.cls}`;
        if (fontBadge) fontBadge.textContent = `Font: ${current.name}`;

        for (let i = 0; i <= taglineText.length; i++) {
          loopLive.textContent = taglineText.slice(0, i);
          await sleep(34);
        }
        await sleep(1500);
        for (let i = taglineText.length; i >= 0; i--) {
          loopLive.textContent = taglineText.slice(0, i);
          await sleep(16);
        }
        await sleep(180);
        cycleIdx++;
      }
    }

    runMultiFontTyping();
  }
})();
