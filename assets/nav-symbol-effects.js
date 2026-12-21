/**
 * Digeetro Animated Trophy & Page-Symbol Navigation Effects
 * Triggers crisp celebratory vector trophy + page-matched symbols
 * when clicking or arriving on Home, Services, Work, Portfolio, About, Why Digeetro, and Contact.
 */
(function () {
  'use strict';

  const STORAGE_KEY = 'digeetro_nav_fx_arrival';
  const STYLE_ID = 'digeetro-nav-fx-styles';
  const OVERLAY_ID = 'digeetro-nav-fx-stage';

  // Route metadata & custom celebratory symbol pairs
  const ROUTE_META = {
    home: { label: 'Home', symbol: 'crown', accent: '#5C24E5' },
    services: { label: 'Services', symbol: 'rocket', accent: '#7C3AED' },
    work: { label: 'Work', symbol: 'bolt', accent: '#E02888' },
    portfolio: { label: 'Portfolio', symbol: 'crown', accent: '#D97706' },
    about: { label: 'About', symbol: 'heart', accent: '#EC4899' },
    'why-digeetro': { label: 'Why Digeetro', symbol: 'diamond', accent: '#00B4D8' },
    contact: { label: 'Contact', symbol: 'plane', accent: '#FF6A3D' },
    'video-editing': { label: 'Video Editing PDF', symbol: 'clapper', accent: '#EF4444' },
  };

  // Rich crisp inline vector SVGs referencing persistent shared gradient defs (zero ID collisions)
  const SVG_DEFS = `
    <svg id="dg-navfx-defs" width="0" height="0" aria-hidden="true" style="position:absolute;width:0;height:0;overflow:hidden;pointer-events:none;">
      <defs>
        <linearGradient id="dgTrophyGold" x1="10" y1="6" x2="54" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#FDE047"/>
          <stop offset="45%" stop-color="#F59E0B"/>
          <stop offset="100%" stop-color="#B45309"/>
        </linearGradient>
        <linearGradient id="dgTrophyCupHi" x1="20" y1="10" x2="36" y2="34" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#FEF9C3" stop-opacity="0.9"/>
          <stop offset="100%" stop-color="#F59E0B" stop-opacity="0"/>
        </linearGradient>
        <linearGradient id="dgCrownG" x1="6" y1="8" x2="42" y2="38" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#FDE047"/>
          <stop offset="55%" stop-color="#F59E0B"/>
          <stop offset="100%" stop-color="#D97706"/>
        </linearGradient>
        <linearGradient id="dgRocketG" x1="12" y1="6" x2="38" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#A855F7"/>
          <stop offset="50%" stop-color="#E02888"/>
          <stop offset="100%" stop-color="#FF6A3D"/>
        </linearGradient>
        <linearGradient id="dgBoltG" x1="12" y1="4" x2="36" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#FEF08A"/>
          <stop offset="50%" stop-color="#F59E0B"/>
          <stop offset="100%" stop-color="#E02888"/>
        </linearGradient>
        <linearGradient id="dgHeartG" x1="8" y1="10" x2="40" y2="42" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#F472B6"/>
          <stop offset="50%" stop-color="#E02888"/>
          <stop offset="100%" stop-color="#9333EA"/>
        </linearGradient>
        <linearGradient id="dgDiamondG" x1="6" y1="8" x2="42" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#67E8F9"/>
          <stop offset="50%" stop-color="#38BDF8"/>
          <stop offset="100%" stop-color="#6366F1"/>
        </linearGradient>
        <linearGradient id="dgPlaneG" x1="6" y1="10" x2="42" y2="38" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#FF6A3D"/>
          <stop offset="55%" stop-color="#E02888"/>
          <stop offset="100%" stop-color="#5C24E5"/>
        </linearGradient>
      </defs>
    </svg>`;

  const SVG_ICONS = {
    trophy: `
      <svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <path d="M18 14H10C8.9 14 8 14.9 8 16V21C8 27.1 12.6 31.8 18.6 32.3" stroke="url(#dgTrophyGold)" stroke-width="4" stroke-linecap="round"/>
        <path d="M46 14H54C55.1 14 56 14.9 56 16V21C56 27.1 51.4 31.8 45.4 32.3" stroke="url(#dgTrophyGold)" stroke-width="4" stroke-linecap="round"/>
        <path d="M17 10H47V25C47 34.4 40.3 41 32 41C23.7 41 17 34.4 17 25V10Z" fill="url(#dgTrophyGold)" stroke="#92400E" stroke-width="1.5"/>
        <path d="M21 12H33V24C33 30 29 35 24 37C21.5 34.2 21 29.8 21 25V12Z" fill="url(#dgTrophyCupHi)"/>
        <rect x="28" y="40" width="8" height="9" rx="1.5" fill="url(#dgTrophyGold)"/>
        <path d="M20 49H44C45.7 49 47 50.3 47 52V55H17V52C17 50.3 18.3 49 20 49Z" fill="#78350F" stroke="#FBBF24" stroke-width="1.5"/>
        <path d="M32 18L34.2 22.5L39.2 23.2L35.6 26.7L36.5 31.6L32 29.2L27.5 31.6L28.4 26.7L24.8 23.2L29.8 22.5L32 18Z" fill="#FFFBEB"/>
      </svg>`,
    crown: `
      <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
        <path d="M7 34L4 14L15 23L24 9L33 23L44 14L41 34H7Z" fill="url(#dgCrownG)" stroke="#92400E" stroke-width="1.6" stroke-linejoin="round"/>
        <rect x="8" y="36" width="32" height="5" rx="2.5" fill="#B45309"/>
        <circle cx="24" cy="9" r="2.6" fill="#FEF08A"/>
        <circle cx="4" cy="14" r="2.2" fill="#FEF08A"/>
        <circle cx="44" cy="14" r="2.2" fill="#FEF08A"/>
      </svg>`,
    rocket: `
      <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
        <path d="M29 6C21 8 15 15 14 25L23 34C33 33 40 27 42 19C43 13 39 7 29 6Z" fill="url(#dgRocketG)" stroke="#4C1D95" stroke-width="1.5"/>
        <circle cx="29" cy="19" r="4.5" fill="#FFF" stroke="#5C24E5" stroke-width="1.8"/>
        <path d="M14 24L7 26L12 31L14 24Z" fill="#FF6A3D"/>
        <path d="M24 34L22 41L17 36L24 34Z" fill="#FF6A3D"/>
        <path d="M11 33C8 36 7 40 9 41C10 43 14 42 17 39" fill="#FDE047"/>
      </svg>`,
    bolt: `
      <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
        <path d="M27 4L10 26H23L20 44L38 21H25L27 4Z" fill="url(#dgBoltG)" stroke="#92400E" stroke-width="1.5" stroke-linejoin="round"/>
      </svg>`,
    heart: `
      <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
        <path d="M24 41C24 41 6 30 6 17.5C6 11.7 10.6 7 16.3 7C19.7 7 22.6 8.7 24 11.2C25.4 8.7 28.3 7 31.7 7C37.4 7 42 11.7 42 17.5C42 30 24 41 24 41Z" fill="url(#dgHeartG)"/>
      </svg>`,
    diamond: `
      <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
        <path d="M13 8H35L44 19L24 42L4 19L13 8Z" fill="url(#dgDiamondG)" stroke="#0E7490" stroke-width="1.4" stroke-linejoin="round"/>
        <path d="M4 19H44M13 8L18 19L24 42L30 19L35 8" stroke="#E0F2FE" stroke-width="1.4" stroke-opacity="0.8"/>
      </svg>`,
    plane: `
      <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
        <path d="M43 7L5 22L19 28L25 42L43 7Z" fill="url(#dgPlaneG)"/>
        <path d="M43 7L19 28L22 36" stroke="#FFFBEB" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>`,
    clapper: `
      <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
        <rect x="6" y="16" width="36" height="24" rx="4" fill="#18181B" stroke="#EF4444" stroke-width="2"/>
        <path d="M6 16L40 8L42 15L8 23L6 16Z" fill="#EF4444"/>
        <path d="M20 23L31 28.5L20 34V23Z" fill="#FDE047"/>
      </svg>`,
    star: `
      <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
        <path d="M16 2L19.9 10.6L29 11.7L22.2 18L24 27L16 22.5L8 27L9.8 18L3 11.7L12.1 10.6L16 2Z" fill="#FDE047" stroke="#D97706" stroke-width="1.2"/>
      </svg>`,
    sparkle: `
      <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
        <path d="M16 2C16.8 10.6 21.4 15.2 30 16C21.4 16.8 16.8 21.4 16 30C15.2 21.4 10.6 16.8 2 16C10.6 15.2 15.2 10.6 16 2Z" fill="#E02888"/>
      </svg>`,
    medal: `
      <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
        <path d="M10 3H15L18 11H12L10 3Z" fill="#5C24E5"/>
        <path d="M22 3H17L14 11H20L22 3Z" fill="#E02888"/>
        <circle cx="16" cy="20" r="9" fill="#FBBF24" stroke="#B45309" stroke-width="1.5"/>
        <circle cx="16" cy="20" r="5" fill="#FEF08A"/>
      </svg>`,
  };

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      #${OVERLAY_ID} {
        position: fixed;
        inset: 0;
        pointer-events: none;
        z-index: 99999;
        overflow: hidden;
      }

      .dg-navfx-burst {
        position: fixed;
        transform: translate(-50%, -50%);
        pointer-events: none;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 8px;
        will-change: transform, opacity;
      }

      .dg-navfx-medallion {
        position: relative;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        padding: 10px 16px;
        border-radius: 9999px;
        background: rgba(255, 255, 255, 0.96);
        border: 2px solid rgba(245, 158, 11, 0.65);
        box-shadow:
          0 16px 38px -8px rgba(92, 36, 229, 0.34),
          0 10px 24px -6px rgba(245, 158, 11, 0.38);
        backdrop-filter: blur(12px);
        -webkit-backdrop-filter: blur(12px);
        animation: dgMedallionPop 460ms cubic-bezier(0.22, 1.35, 0.36, 1) forwards;
      }

      .dg-navfx-trophy {
        width: 34px;
        height: 34px;
        display: inline-flex;
        animation: dgTrophyWobble 480ms ease-out forwards;
        filter: drop-shadow(0 4px 8px rgba(245, 158, 11, 0.45));
      }

      .dg-navfx-secondary {
        width: 26px;
        height: 26px;
        display: inline-flex;
        animation: dgSymbolPop 480ms cubic-bezier(0.22, 1.35, 0.36, 1) 55ms both;
      }

      .dg-navfx-label {
        font-family: 'Outfit', system-ui, sans-serif;
        font-size: 13px;
        font-weight: 800;
        color: #111827;
        letter-spacing: -0.01em;
        white-space: nowrap;
      }

      .dg-navfx-particle {
        position: fixed;
        width: 22px;
        height: 22px;
        margin-left: -11px;
        margin-top: -11px;
        pointer-events: none;
        will-change: transform, opacity;
        animation: dgParticleFly var(--dur, 520ms) cubic-bezier(0.16, 1, 0.3, 1) forwards;
      }

      .dg-nav-hover-badge {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 0;
        height: 18px;
        opacity: 0;
        overflow: hidden;
        margin-left: 0;
        vertical-align: middle;
        transform: translateY(3px) scale(0.5);
        transition: width 200ms ease, margin-left 200ms ease, opacity 200ms ease, transform 240ms cubic-bezier(0.22, 1.4, 0.36, 1);
        pointer-events: none;
      }

      .dg-nav-hover-badge svg {
        width: 16px;
        height: 16px;
        flex: none;
      }

      a:hover > .dg-nav-hover-badge,
      a:focus-visible > .dg-nav-hover-badge,
      a[aria-current="page"] > .dg-nav-hover-badge,
      .dg-nav-arrived > .dg-nav-hover-badge {
        width: 18px;
        margin-left: 5px;
        opacity: 1;
        transform: translateY(-1px) scale(1);
      }

      a.dg-nav-arrived > .dg-nav-hover-badge {
        animation: dgArrivalBounce 850ms cubic-bezier(0.22, 1.4, 0.36, 1) 1;
      }

      @keyframes dgMedallionPop {
        0% { opacity: 0; transform: translateY(14px) scale(0.35); }
        55% { opacity: 1; transform: translateY(-6px) scale(1.1); }
        100% { opacity: 1; transform: translateY(-12px) scale(1); }
      }

      @keyframes dgTrophyWobble {
        0% { transform: scale(0.5) rotate(-18deg); }
        50% { transform: scale(1.18) rotate(10deg); }
        75% { transform: scale(0.96) rotate(-5deg); }
        100% { transform: scale(1) rotate(0deg); }
      }

      @keyframes dgSymbolPop {
        0% { opacity: 0; transform: scale(0.3) rotate(15deg); }
        65% { opacity: 1; transform: scale(1.18) rotate(-8deg); }
        100% { opacity: 1; transform: scale(1) rotate(0deg); }
      }

      @keyframes dgParticleFly {
        0% {
          opacity: 0;
          transform: translate3d(0, 0, 0) scale(0.35) rotate(0deg);
        }
        20% {
          opacity: 1;
        }
        100% {
          opacity: 0;
          transform: translate3d(var(--tx, 0px), var(--ty, -60px), 0) scale(var(--sc, 0.9)) rotate(var(--rot, 140deg));
        }
      }

      @keyframes dgArrivalBounce {
        0% { transform: scale(0.4) rotate(-20deg); }
        45% { transform: translateY(-4px) scale(1.35) rotate(10deg); }
        75% { transform: translateY(1px) scale(0.92) rotate(-4deg); }
        100% { transform: translateY(-1px) scale(1) rotate(0deg); }
      }

      @media (prefers-reduced-motion: reduce) {
        .dg-navfx-medallion,
        .dg-navfx-trophy,
        .dg-navfx-secondary,
        .dg-navfx-particle,
        a.dg-nav-arrived > .dg-nav-hover-badge {
          animation: none !important;
        }
      }
    `;
    document.head.appendChild(style);
  }

  function normalizeRoute(pathOrHref) {
    if (!pathOrHref) return null;
    try {
      const url = new URL(pathOrHref, window.location.href);
      if (url.origin !== window.location.origin) return null;
      let clean = url.pathname
        .replace(/\/+$/, '')
        .split('/')
        .pop()
        .replace(/\.html$/i, '')
        .toLowerCase();
      if (!clean || clean === 'index') clean = 'home';
      return ROUTE_META[clean] ? clean : null;
    } catch {
      return null;
    }
  }

  function getDefsRoot() {
    if (!document.getElementById('dg-navfx-defs')) {
      document.body.insertAdjacentHTML('beforeend', SVG_DEFS);
    }
  }

  function getStage() {
    getDefsRoot();
    let stage = document.getElementById(OVERLAY_ID);
    if (!stage) {
      stage = document.createElement('div');
      stage.id = OVERLAY_ID;
      stage.setAttribute('aria-hidden', 'true');
      document.body.appendChild(stage);
    }
    return stage;
  }

  function clearOverlay() {
    const stage = document.getElementById(OVERLAY_ID);
    if (stage) stage.innerHTML = '';
  }

  function spawnCelebration(x, y, routeKey) {
    const meta = ROUTE_META[routeKey] || ROUTE_META.home;
    const stage = getStage();
    stage.innerHTML = '';

    // Keep celebratory medallion safely inside viewport bounds
    const padX = 110;
    const padY = 64;
    const cx = Math.min(Math.max(x, padX), Math.max(padX, window.innerWidth - padX));
    const cy = Math.min(Math.max(y, padY), Math.max(padY, window.innerHeight - padY));

    const burst = document.createElement('div');
    burst.className = 'dg-navfx-burst';
    burst.style.left = `${cx}px`;
    burst.style.top = `${cy}px`;

    const medallion = document.createElement('div');
    medallion.className = 'dg-navfx-medallion';
    medallion.style.borderColor = meta.accent;

    const trophyWrap = document.createElement('span');
    trophyWrap.className = 'dg-navfx-trophy';
    trophyWrap.innerHTML = SVG_ICONS.trophy;

    const symWrap = document.createElement('span');
    symWrap.className = 'dg-navfx-secondary';
    symWrap.innerHTML = SVG_ICONS[meta.symbol] || SVG_ICONS.star;

    const labelEl = document.createElement('span');
    labelEl.className = 'dg-navfx-label';
    labelEl.textContent = meta.label;

    medallion.append(trophyWrap, symWrap, labelEl);
    burst.appendChild(medallion);
    stage.appendChild(burst);

    // Flying radial particles: trophies, stars, sparkles, medals & matched symbol
    const particleKinds = ['trophy', meta.symbol, 'star', 'sparkle', 'medal', 'trophy', 'star', meta.symbol, 'sparkle', 'medal'];
    particleKinds.forEach((kind, i) => {
      const p = document.createElement('span');
      p.className = 'dg-navfx-particle';
      p.style.left = `${cx}px`;
      p.style.top = `${cy}px`;
      const angle = (i / particleKinds.length) * Math.PI * 2 + (Math.random() - 0.5) * 0.35;
      const dist = 54 + Math.random() * 52;
      const tx = Math.cos(angle) * dist;
      const ty = Math.sin(angle) * dist - 14;
      const rot = (Math.random() > 0.5 ? 1 : -1) * (60 + Math.round(Math.random() * 140));
      p.style.setProperty('--tx', `${tx.toFixed(1)}px`);
      p.style.setProperty('--ty', `${ty.toFixed(1)}px`);
      p.style.setProperty('--rot', `${rot}deg`);
      p.style.setProperty('--sc', `${(0.72 + Math.random() * 0.45).toFixed(2)}`);
      p.style.setProperty('--dur', `${440 + Math.round(Math.random() * 140)}ms`);
      p.innerHTML = SVG_ICONS[kind] || SVG_ICONS.star;
      stage.appendChild(p);
    });
  }

  // Decorate desktop <header> nav links with crisp animated Trophy/Page badge & aria-current="page"
  function enhanceNavbarLinks() {
    getDefsRoot();
    const currentRoute = normalizeRoute(window.location.href) || 'home';
    const arrivalRaw = sessionStorage.getItem(STORAGE_KEY);
    let arrivalRoute = null;
    if (arrivalRaw) {
      try {
        const parsed = JSON.parse(arrivalRaw);
        if (parsed && Date.now() - parsed.ts < 3500) arrivalRoute = parsed.route;
      } catch {}
    }

    document.querySelectorAll('header nav a[href]').forEach((link) => {
      const routeKey = normalizeRoute(link.getAttribute('href'));
      if (!routeKey) return;

      if (routeKey === currentRoute) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }

      if (!link.querySelector('.dg-nav-hover-badge')) {
        const meta = ROUTE_META[routeKey];
        const badge = document.createElement('span');
        badge.className = 'dg-nav-hover-badge';
        badge.setAttribute('aria-hidden', 'true');
        badge.innerHTML = routeKey === currentRoute ? SVG_ICONS.trophy : (SVG_ICONS[meta.symbol] || SVG_ICONS.trophy);
        link.appendChild(badge);
      }

      if (arrivalRoute && routeKey === arrivalRoute && routeKey === currentRoute) {
        sessionStorage.removeItem(STORAGE_KEY);
        link.classList.add('dg-nav-arrived');
        setTimeout(() => link.classList.remove('dg-nav-arrived'), 1200);
      }
    });
  }

  function init() {
    injectStyles();
    enhanceNavbarLinks();

    // React + Babel renders inside #root asynchronously after load
    const rootEl = document.getElementById('root') || document.body;
    const observer = new MutationObserver(() => enhanceNavbarLinks());
    observer.observe(rootEl, { childList: true, subtree: true });

    let navigating = false;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    window.addEventListener('pageshow', () => {
      navigating = false;
      clearOverlay();
      enhanceNavbarLinks();
    });

    document.addEventListener(
      'click',
      (e) => {
        if (e.defaultPrevented || navigating) return;
        if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

        const link = e.target.closest('a[href]');
        if (!link) return;
        if (link.hasAttribute('download')) return;
        const targetAttr = (link.getAttribute('target') || '').trim().toLowerCase();
        if (targetAttr && targetAttr !== '_self') return;

        const rawHref = link.getAttribute('href') || '';
        if (!rawHref || rawHref.startsWith('#') || rawHref.startsWith('tel:') || rawHref.startsWith('mailto:')) return;

        const routeKey = normalizeRoute(rawHref);
        if (!routeKey) return;

        // Avoid breaking same-page in-place clicks with full reload if hash or current exact URL without forcing delay unnecessarily
        const destUrl = new URL(rawHref, window.location.href);
        if (destUrl.hash && destUrl.pathname === window.location.pathname) return;

        if (reducedMotion) return;

        e.preventDefault();
        navigating = true;

        const rect = link.getBoundingClientRect();
        const clickX = e.clientX || rect.left + rect.width / 2;
        const clickY = e.clientY || rect.top + rect.height / 2;

        try {
          sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ route: routeKey, ts: Date.now() }));
        } catch {}

        spawnCelebration(clickX, clickY, routeKey);

        const currentRoute = normalizeRoute(window.location.href) || 'home';
        const samePage = routeKey === currentRoute;

        setTimeout(() => {
          if (samePage) {
            clearOverlay();
            navigating = false;
            window.scrollTo({ top: 0, behavior: 'smooth' });
          } else {
            window.location.assign(destUrl.href);
          }
        }, 430);
      },
      true
    );
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
