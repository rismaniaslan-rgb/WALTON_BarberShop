/* =============================================================
   PROJECT WALTON — script.js
   Single-screen · no dependencies · GitHub Pages ready
   ============================================================= */

(function () {
  'use strict';

  /* -------------------------------------------------------------
     01 · CONFIG
     ------------------------------------------------------------- */
  const STORAGE_KEY = 'walton-lang';
  const DEFAULT_LANG = 'fa';
  const FALLBACK_PHONE = '+989395001666';

  const $  = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));


  /* -------------------------------------------------------------
     02 · I18N DICTIONARY
     ------------------------------------------------------------- */
  const I18N = {
    fa: {
      'loader.welcome': 'Welcome to WALTON',
      'brand.tagline':            'هنر آراستگی',
      'action.map':               'مسیریابی به والتون',
      'action.map.hint':          'باز کردن در گوگل مپ',
      'action.phone.hint.mobile': 'برای تماس ضربه بزنید',
      'action.phone.hint.desktop':'برای کپی کلیک کنید',
      'tg.label':                 'تلگرام',
      'social.whatsapp':      'واتس‌اپ',
'social.whatsapp.hint': 'پیام مستقیم',
'social.instagram':     'اینستاگرام',
'social.instagram.hint':'نمونه‌کارها',
'aria.whatsapp':        'پیام در واتس‌اپ به والتون',
'aria.instagram':       'مشاهدهٔ پیج اینستاگرام والتون',
      'aria.photo':               'نمایش تصویر',
      'tg.hint':                  'پیام بدهید — سریع پاسخ می‌دهیم',
      'alt.shop':                 'فضای باربرشاپ والتون',
      'aria.map':                 'مسیریابی به والتون در گوگل مپ',
      'aria.phone':               'تماس تلفنی با والتون',
      'aria.telegram':            'ارسال پیام در تلگرام به Aydindalili',
      'aria.media':               'تصویر باربرشاپ والتون',
      'toast.copiedFull':         'شماره کپی شد: +98 939 500 1666',
      'toast.copyFail':           'شماره: +98 939 500 1666'
    },
    en: {
      'loader.welcome': 'Welcome to WALTON',
      'brand.tagline':            'The art of grooming',
      'action.map':               'Navigate to WALTON',
      'action.map.hint':          'Open in Google Maps',
      'action.phone.hint.mobile': 'Tap to dial',
      'action.phone.hint.desktop':'Click to copy',
      'tg.label':                 'Telegram',
      'social.whatsapp':      'WhatsApp',
'social.whatsapp.hint': 'Direct message',
'social.instagram':     'Instagram',
'social.instagram.hint':'Our work',
'aria.whatsapp':        'Message WALTON on WhatsApp',
'aria.instagram':       'View WALTON on Instagram',
      'aria.photo':               'Show photo',
      'tg.hint':                  'Message us — we reply fast',
      'alt.shop':                 'WALTON barber shop interior',
      'aria.map':                 'Navigate to WALTON in Google Maps',
      'aria.phone':               'Call WALTON',
      'aria.telegram':            'Message @Aydindalili on Telegram',
      'aria.media':               'WALTON barber shop image',
      'toast.copiedFull':         'Copied: +98 939 500 1666',
      'toast.copyFail':           'Number: +98 939 500 1666'
    }
  };

  function getLang() {
    try {
      const v = localStorage.getItem(STORAGE_KEY);
      return v === 'en' ? 'en' : DEFAULT_LANG;
    } catch (e) { return DEFAULT_LANG; }
  }

  function setLang(lang) {
    try { localStorage.setItem(STORAGE_KEY, lang); } catch (e) {}
  }

  function getDict() {
    return I18N[getLang()] || I18N[DEFAULT_LANG];
  }


  /* -------------------------------------------------------------
     03 · LANGUAGE SWITCH
     ------------------------------------------------------------- */
  function applyLang(lang) {
    const dict = I18N[lang] || I18N[DEFAULT_LANG];
    const html = document.documentElement;

    html.setAttribute('lang', lang);
    html.setAttribute('dir', lang === 'fa' ? 'rtl' : 'ltr');
    html.setAttribute('data-lang', lang);

    document.title = lang === 'fa'
      ? 'والتون | هنر آراستگی'
      : 'WALTON — The Art of Grooming';

    $$('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      if (dict[key] != null) el.textContent = dict[key];
    });

    $$('[data-i18n-alt]').forEach(el => {
      const key = el.getAttribute('data-i18n-alt');
      if (dict[key] != null) el.setAttribute('alt', dict[key]);
    });

    $$('[data-i18n-aria]').forEach(el => {
      const key = el.getAttribute('data-i18n-aria');
      if (dict[key] != null) el.setAttribute('aria-label', dict[key]);
    });

    $$('.lang-switch__btn').forEach(btn => {
      btn.setAttribute(
        'aria-pressed',
        btn.getAttribute('data-set-lang') === lang ? 'true' : 'false'
      );
    });

    updatePhoneHint();
    
    document.dispatchEvent(new CustomEvent('walton:langchange'));
  }

  function initLangSwitch() {
    $$('.lang-switch__btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const lang = btn.getAttribute('data-set-lang');
        setLang(lang);
        applyLang(lang);
      });
    });
  }


  /* -------------------------------------------------------------
     04 · PHONE — dial on mobile, copy on desktop
     ------------------------------------------------------------- */
  function isTouchDevice() {
    /* (hover: none) + (pointer: coarse) → phones & tablets */
    return matchMedia('(hover: none) and (pointer: coarse)').matches;
  }

  function updatePhoneHint() {
    const hint = document.querySelector('[data-phone-hint]');
    if (!hint) return;
    const dict = getDict();
    hint.textContent = isTouchDevice()
      ? dict['action.phone.hint.mobile']
      : dict['action.phone.hint.desktop'];
  }

  function initPhone() {
    const phone = $('.action--phone');
    if (!phone) return;

    /* On touch devices, let the tel: link work naturally. */
    if (isTouchDevice()) return;

    /* On desktop, intercept and copy the number instead. */
    phone.addEventListener('click', async (e) => {
      e.preventDefault();
      const number = phone.getAttribute('data-phone') || FALLBACK_PHONE;
      const ok = await copyText(number);
      const dict = getDict();
      showToast(ok ? dict['toast.copiedFull'] : dict['toast.copyFail']);
    });
  }

  /* -------------------------------------------------------------
   GALLERY SLIDESHOW — crossfade every 6s + clickable dots
   ------------------------------------------------------------- */
function initGallery() {
  const media = $('.media');
  if (!media) return;

  const slides = $$('.media__img', media);
  const dots   = $$('.media__dot', media);
  if (slides.length < 2) return;

  const INTERVAL = 6000;
  let index = 0;
  let timer = null;
  const reduce = prefersReducedMotion();

  function updateAria() {
    const dict = getDict();
    const label = dict['aria.photo'] || 'Photo';
    dots.forEach((d, n) => d.setAttribute('aria-label', label + ' ' + (n + 1)));
  }

  function markMissing(img) {
    img.classList.add('is-missing');
    if (slides.every(s => s.classList.contains('is-missing'))) {
      media.classList.add('media--empty');
    }
  }

  slides.forEach(img => {
    if (img.complete && img.naturalWidth === 0) markMissing(img);
    img.addEventListener('error', () => {
      markMissing(img);
      if (img.classList.contains('is-active')) showNext();
    }, { once: true });
  });

  function setActive(i, restart) {
    index = (i + slides.length) % slides.length;
    slides.forEach((img, n) => img.classList.toggle('is-active', n === index));
    dots.forEach((d, n) => {
      const active = n === index;
      d.classList.toggle('is-active', active);
      d.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    if (restart) restartTimer();
  }

  function showNext() {
    let next = (index + 1) % slides.length;
    let guard = 0;
    while (slides[next].classList.contains('is-missing') && guard < slides.length) {
      next = (next + 1) % slides.length;
      guard++;
    }
    if (guard >= slides.length) return;
    setActive(next, false);
  }

  function startTimer() {
    clearInterval(timer);
    if (reduce) return;
    timer = setInterval(showNext, INTERVAL);
  }
  function restartTimer() { startTimer(); }

  function jumpTo(n) {
    if (slides[n].classList.contains('is-missing')) return;
    setActive(n, true);
  }

  dots.forEach((d, n) => d.addEventListener('click', () => jumpTo(n)));

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) clearInterval(timer);
    else startTimer();
  });

  document.addEventListener('walton:langchange', updateAria);

  const firstValid = slides.findIndex(img => !img.classList.contains('is-missing'));
  if (firstValid >= 0) setActive(firstValid, true);
  updateAria();
}

  /* -------------------------------------------------------------
     05 · CLIPBOARD + TOAST
     ------------------------------------------------------------- */
  async function copyText(text) {
    /* Modern API (works on HTTPS / localhost) */
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (e) { /* fall through */ }

    /* Legacy fallback for HTTP */
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;top:0;left:-9999px;opacity:0;';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch (e) {
      return false;
    }
  }

  let toastTimer = null;
  function showToast(message) {
    const toast = $('#toast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('is-visible');
    }, 2600);
  }


  /* -------------------------------------------------------------
     06 · INIT
     ------------------------------------------------------------- */
  function init() {
  /* Wordmark letters must be wrapped BEFORE the loader finishes */
  wrapWordmarkLetters();

  applyLang(getLang());
  initLangSwitch();
  initPhone();
  initShare();
  initGallery();
  initSaveContact();
  initCursorGlow();
  initMagnetic();
  initFavicon();
  window.addEventListener('resize', updatePhoneHint, { passive: true });

  /* Loader runs async and calls initTelegramTyping() at the end */
  runLoader();
}


/* -------------------------------------------------------------
   INTERACTIONS
   ------------------------------------------------------------- */
function prefersReducedMotion() {
  return matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function isHoverDevice() {
  return matchMedia('(hover: hover) and (pointer: fine)').matches;
}

/* Cursor glow — a soft gold light that follows the pointer */
function initCursorGlow() {
  if (prefersReducedMotion() || !isHoverDevice()) return;

  const glow = $('.glow');
  if (!glow) return;

  let raf = null;
  let x = window.innerWidth / 2;
  let y = window.innerHeight / 2;

  function onMove(e) {
    x = e.clientX;
    y = e.clientY;
    glow.classList.add('is-visible');
    if (raf) return;
    raf = requestAnimationFrame(() => {
      glow.style.setProperty('--x', x + 'px');
      glow.style.setProperty('--y', y + 'px');
      raf = null;
    });
  }

  document.addEventListener('mousemove', onMove, { passive: true });
}

/* Magnetic pull — cards lean slightly toward the pointer */
function initMagnetic() {
  if (prefersReducedMotion() || !isHoverDevice()) return;

    const els = $$('.action, .tg, .social');
  const STRENGTH = 0.08; // 0.05 subtle · 0.15 obvious

  els.forEach(el => {
    let raf = null;
    let rect = null;

    function onMove(e) {
      if (!rect) rect = el.getBoundingClientRect();
      const dx = e.clientX - rect.left - rect.width / 2;
      const dy = e.clientY - rect.top - rect.height / 2;

      if (raf) return;
      raf = requestAnimationFrame(() => {
        el.style.setProperty('--mx', (dx * STRENGTH) + 'px');
        el.style.setProperty('--my', (dy * STRENGTH) + 'px');
        raf = null;
      });
    }

    function onLeave() {
      el.style.setProperty('--mx', '0px');
      el.style.setProperty('--my', '0px');
      rect = null;
    }

    el.addEventListener('mousemove', onMove, { passive: true });
    el.addEventListener('mouseleave', onLeave);
  });
}
/* -------------------------------------------------------------
   SHARE — native share on mobile, copy-link fallback on desktop
   ------------------------------------------------------------- */
function initShare() {
  const btn = $('[data-share]');
  if (!btn) return;

  btn.addEventListener('click', async () => {
    const dict = getDict();
    const data = {
      title: 'WALTON',
      text:  dict['share.text'],
      url:   window.location.href
    };

    if (navigator.share) {
      try {
        await navigator.share(data);
        return;
      } catch (e) {
        if (e.name === 'AbortError') return; /* user cancelled */
      }
    }

    /* Fallback: copy the URL */
    const ok = await copyText(data.url);
    showToast(ok ? dict['toast.linkCopied'] : dict['toast.linkCopyFail']);
  });
}


/* -------------------------------------------------------------
   SAVE TO CONTACTS — vCard generated client-side, downloaded
   ------------------------------------------------------------- */
function initSaveContact() {
  const btn = $('[data-save-contact]');
  if (!btn) return;

  btn.addEventListener('click', () => {
    const vcard = [
      'BEGIN:VCARD',
      'VERSION:3.0',
      'FN:WALTON Barber Shop',
      'N:Barber Shop;WALTON;;;',
      'ORG:WALTON',
      'TEL;TYPE=CELL:+989395001666',
      'URL:https://t.me/Aydindalili',
      'ADR;TYPE=WORK:;;Tabriz;Tabriz;;;Iran',
      'GEO:38.077469794761676,46.374945390637244',
      'END:VCARD'
    ].join('\r\n');

    const blob = new Blob([vcard], { type: 'text/vcard;charset=utf-8' });
    const url  = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = 'walton.vcf';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    showToast(getDict()['toast.contactSaved']);
  });
}



/* -------------------------------------------------------------
   WORDMARK — wrap letters for staggered reveal
   ------------------------------------------------------------- */
function wrapWordmarkLetters() {
  const el = $('.brand__name');
  if (!el || el.dataset.wrapped === '1') return;

  const text = el.textContent.trim();
  el.textContent = '';

  text.split('').forEach(ch => {
    const span = document.createElement('span');
    span.className = 'letter';
    span.setAttribute('aria-hidden', 'true'); /* screen reader reads via sr text below */
    span.textContent = ch;
    el.appendChild(span);
  });

  /* One real accessible label so the wordmark still reads as one word */
  const sr = document.createElement('span');
  sr.className = 'visually-hidden';
  sr.style.cssText =
    'position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0;';
  sr.textContent = text;
  el.appendChild(sr);

  el.dataset.wrapped = '1';
}

/* -------------------------------------------------------------
   FAVICON — invert the black logo to white for dark tabs
   (A favicon is a raw image, so we render an inverted copy
    to a canvas and hand the browser that data URL instead.)
   ------------------------------------------------------------- */
function initFavicon() {
  const img = new Image();

  img.onload = () => {
    try {
      const size = 64;
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');

      /* Contain-fit the logo inside the square, centered */
      const scale = Math.min(size / img.naturalWidth, size / img.naturalHeight);
      const w = img.naturalWidth  * scale;
      const h = img.naturalHeight * scale;
      const x = (size - w) / 2;
      const y = (size - h) / 2;

      /* Invert — use ctx.filter if supported, else invert pixels by hand */
      const canFilter = typeof ctx.filter !== 'undefined';
      if (canFilter) {
        ctx.filter = 'invert(1) brightness(1.05)';
        ctx.drawImage(img, x, y, w, h);
      } else {
        ctx.drawImage(img, x, y, w, h);
        const data = ctx.getImageData(0, 0, size, size);
        const p = data.data;
        for (let i = 0; i < p.length; i += 4) {
          p[i]     = 255 - p[i];     /* R */
          p[i + 1] = 255 - p[i + 1]; /* G */
          p[i + 2] = 255 - p[i + 2]; /* B */
          /* alpha untouched → transparency preserved */
        }
        ctx.putImageData(data, 0, 0);
      }

      /* Swap the favicon link href to the white data URL */
      const dataUrl = canvas.toDataURL('image/png');
      let link = document.querySelector('link[rel="icon"]');
      if (!link) {
        link = document.createElement('link');
        link.rel = 'icon';
        document.head.appendChild(link);
      }
      link.type = 'image/png';
      link.href = dataUrl;
    } catch (e) {
      /* If canvas access fails for any reason, keep the original favicon */
    }
  };

  img.onerror = () => {}; /* keep original favicon */
  img.src = 'images/Walton Logo-Photoroom.png';
}

/* Telegram handle types itself out once on first load */
function initTelegramTyping() {
  if (prefersReducedMotion()) return;

  const el = $('.tg__name');
  if (!el) return;

  const final = el.textContent.trim();
  if (final.length < 3) return;

  el.textContent = '';

  setTimeout(() => {
    let i = 0;
    const tick = setInterval(() => {
      el.textContent = final.slice(0, ++i);
      if (i >= final.length) clearInterval(tick);
    }, 90);
  }, 1400);
}
/* -------------------------------------------------------------
   LOADER — welcome screen with FLIP logo flight
   ------------------------------------------------------------- */
function wait(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/* -------------------------------------------------------------
   LOADER PARTICLES — converging "circles become lines"
   ------------------------------------------------------------- */
function runParticles() {
  return new Promise(resolve => {
    const container = $('#loaderParticles');
    if (!container) { resolve(); return; }

    /* Fewer particles on phones, more on desktop */
    const count = window.innerWidth < 768 ? 16 : 24;
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight / 2;
    const corner = Math.sqrt(cx * cx + cy * cy);
    const maxR = corner * 1.05; /* just past the viewport diagonal */

    let maxTime = 0;

    for (let i = 0; i < count; i++) {
      const angle  = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.5;
      const startR = maxR * (1 + Math.random() * 0.4);       /* 100–140% of diagonal → all off-screen */
      const sx = Math.cos(angle) * startR;
      const sy = Math.sin(angle) * startR;
      const rot = angle * 180 / Math.PI;                     /* degrees */
      const size  = 5 + Math.random() * 4;
      const dur   = 900 + Math.random() * 300;
      const delay = Math.random() * 200;

      maxTime = Math.max(maxTime, delay + dur);

      const p = document.createElement('span');
      p.className = 'loader__particle';
      p.style.setProperty('--sx', sx + 'px');
      p.style.setProperty('--sy', sy + 'px');
      p.style.setProperty('--rot', rot + 'deg');
      p.style.setProperty('--size', size + 'px');
      p.style.setProperty('--dur', dur + 'ms');
      p.style.setProperty('--delay', delay + 'ms');
      container.appendChild(p);
    }

    /* Resolve once the last particle has finished */
    setTimeout(() => {
      container.innerHTML = '';
      resolve();
    }, maxTime + 150);
  });
}

async function runLoader() {
  const loader     = $('#loader');
  const loaderLogo = loader && loader.querySelector('.loader__logo');

  /* Reduced motion — bypass the whole intro */
  if (prefersReducedMotion() || !loader) {
    if (loader) loader.classList.add('is-hidden');
    document.body.classList.add('is-loaded');
    initTelegramTyping();
    return;
  }

  try {
    /* 1 · Wait for the logo image to finish loading (so we know it will appear) */
    if (loaderLogo && !loaderLogo.complete) {
      await new Promise(resolve => {
        const t = setTimeout(resolve, 1500);
        loaderLogo.addEventListener('load',  () => { clearTimeout(t); resolve(); }, { once: true });
        loaderLogo.addEventListener('error', () => { clearTimeout(t); resolve(); }, { once: true });
      });
    }

    /* 2 · Particles fly in and converge on the logo's final position */
    const hasLogo = loaderLogo && !loaderLogo.classList.contains('is-empty');
    if (hasLogo) {
      await runParticles();
    } else {
      await wait(500);
    }

    /* 3 · Now reveal the logo + welcome text (with the scale-in) */
    loader.classList.add('is-ready');

    /* 4 · Hold so the user reads the welcome */
    await wait(1400);

    /* 5 · Fade the whole loader out */
    loader.classList.add('is-leaving');
    await wait(700);

    /* 6 · Loader gone → page entrance */
    loader.classList.add('is-hidden');
    document.body.classList.add('is-loaded');

    /* 7 · Telegram typing */
    initTelegramTyping();

  } catch (err) {
    console.error('Loader failed:', err);
    if (loader) loader.classList.add('is-hidden');
    document.body.classList.add('is-loaded');
    initTelegramTyping();
  }
}

  /* -------------------------------------------------------------
     BOOT — IIFE closes here so every function shares one scope
     ------------------------------------------------------------- */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();