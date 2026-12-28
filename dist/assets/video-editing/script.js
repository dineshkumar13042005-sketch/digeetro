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
      playBtn.textContent = video.paused ? '▶' : '❚❚';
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
      const syncMuteIcon = () => {
        muteBtn.textContent = video.muted ? '🔇' : '🔊';
      };
      muteBtn.addEventListener('click', () => {
        video.muted = !video.muted;
        syncMuteIcon();
      });
      video.addEventListener('volumechange', syncMuteIcon);
      syncMuteIcon();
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
        'Your name, email address, and mobile number are stored temporarily in browser sessionStorage solely to prepare your CapCut Creator Resource Vault PDF download (₹149) and optional WhatsApp confirmation.',
        'No payment card, CVV, or banking details are collected on this website.',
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
  // 7. Hero Pause-Stage Glimpse Preview & Unmuted Playback Toggle
  // ---------------------------------------------------------------------------
  const heroShell = $('.hero-video-shell');
  const heroVideo = $('#hero-intro-video');
  const heroGlimpseOverlay = $('#hero-glimpse-overlay');
  const heroSoundBtn = $('#hero-sound-toggle');
  const heroSoundLabel = $('#hero-sound-label');

  if (heroVideo && heroSoundBtn) {
    const GLIMPSE_SECONDS = 6.5;
    let inGlimpseMode = true;

    const syncSoundBtn = () => {
      const iconEl = $('.sound-pill-icon', heroSoundBtn);
      if (iconEl) iconEl.textContent = heroVideo.muted ? '🔇' : '🔊';
      if (heroSoundLabel) heroSoundLabel.textContent = heroVideo.muted ? 'Muted • Tap for Sound' : 'Sound On';
      heroSoundBtn.setAttribute('aria-label', heroVideo.muted ? 'Unmute video audio' : 'Mute video audio');
    };

    const enterGlimpseMode = () => {
      inGlimpseMode = true;
      heroVideo.controls = false;
      heroVideo.muted = true;
      heroVideo.loop = true;
      if (heroShell) heroShell.classList.add('is-glimpse');
      if (heroGlimpseOverlay) heroGlimpseOverlay.hidden = false;
      if (!reducedMotion) {
        heroVideo.currentTime = 0;
        heroVideo.play().catch(() => {});
      } else {
        heroVideo.pause();
      }
      syncSoundBtn();
    };

    const startFullPlayback = () => {
      inGlimpseMode = false;
      if (heroShell) heroShell.classList.remove('is-glimpse');
      if (heroGlimpseOverlay) heroGlimpseOverlay.hidden = true;
      heroVideo.controls = true;
      heroVideo.loop = false;
      heroVideo.currentTime = 0;
      heroVideo.muted = false;
      heroVideo.play().catch(() => {});
      syncSoundBtn();
    };

    heroVideo.addEventListener('timeupdate', () => {
      if (inGlimpseMode && heroVideo.currentTime >= GLIMPSE_SECONDS) {
        heroVideo.currentTime = 0;
      }
    });

    heroVideo.addEventListener('ended', () => {
      if (!inGlimpseMode) {
        enterGlimpseMode();
      }
    });

    if (heroGlimpseOverlay) {
      heroGlimpseOverlay.addEventListener('click', startFullPlayback);
    }

    heroSoundBtn.addEventListener('click', () => {
      if (inGlimpseMode) {
        startFullPlayback();
        return;
      }
      heroVideo.muted = !heroVideo.muted;
      if (!heroVideo.muted && heroVideo.paused) {
        heroVideo.play().catch(() => {});
      }
      syncSoundBtn();
    });

    heroVideo.addEventListener('volumechange', syncSoundBtn);
    if (reducedMotion) {
      heroVideo.pause();
    }
    syncSoundBtn();
  }

  // ---------------------------------------------------------------------------
  // 8. Coral Strip Sequential & Multi-Font Typewriter Effect
  // ---------------------------------------------------------------------------
  const stripStage = $('#hero-typing-stage');
  if (stripStage && !reducedMotion) {
    const stripSlots = $$('[data-strip-slot]', stripStage);
    const caretEl = document.createElement('span');
    caretEl.className = 'strip-typing-caret';
    caretEl.setAttribute('aria-hidden', 'true');

    const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

    stripSlots.forEach((slot) => {
      const span = $('.strip-live .coral-strip', slot);
      if (span) {
        slot.dataset.fullText = span.textContent.trim();
        slot.dataset.baseClass = span.className;
        span.textContent = '';
        span.style.display = 'none';
      }
    });

    async function runCoralStripTyping() {
      for (const slot of stripSlots) {
        const span = $('.strip-live .coral-strip', slot);
        const fullText = slot.dataset.fullText || '';
        const speed = Number(slot.dataset.delay) || 42;
        if (!span || !fullText) continue;

        span.style.display = 'inline';
        span.appendChild(caretEl);

        for (let i = 1; i <= fullText.length; i++) {
          span.textContent = fullText.slice(0, i);
          span.appendChild(caretEl);
          await sleep(speed);
        }
        await sleep(280);
      }

      const loopSlot = stripSlots[stripSlots.length - 1];
      const loopSpan = loopSlot ? $('.strip-live .coral-strip', loopSlot) : null;
      const loopText = loopSlot?.dataset.fullText || '';
      if (!loopSpan || !loopText) return;

      const fontVariants = ['strip-font-mono', 'strip-font-outfit', 'strip-font-playfair', 'strip-font-jakarta'];
      let fontIndex = 0;

      while (true) {
        await sleep(2200);
        for (let i = loopText.length; i >= 1; i--) {
          loopSpan.textContent = loopText.slice(0, i);
          loopSpan.appendChild(caretEl);
          await sleep(24);
        }
        loopSpan.style.display = 'none';
        fontIndex = (fontIndex + 1) % fontVariants.length;
        loopSpan.className = `coral-strip ${fontVariants[fontIndex]}`;
        await sleep(220);
        loopSpan.style.display = 'inline';
        for (let i = 1; i <= loopText.length; i++) {
          loopSpan.textContent = loopText.slice(0, i);
          loopSpan.appendChild(caretEl);
          await sleep(52);
        }
      }
    }

    runCoralStripTyping();
  }
})();
