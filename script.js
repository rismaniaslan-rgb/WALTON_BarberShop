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
      'brand.tagline':            'هنر آراستگی، با امضای والتون',
      'action.map':               'مسیریابی به فروشگاه',
      'action.map.hint':          'باز کردن در گوگل مپ',
      'action.phone.hint.mobile': 'برای تماس ضربه بزنید',
      'action.phone.hint.desktop':'برای کپی کلیک کنید',
      'tg.label':                 'تلگرام',
      'tg.hint':                  'پیام بدهید — سریع پاسخ می‌دهیم',
      'alt.shop':                 'فضای باربرشاپ والتون',
      'aria.map':                 'مسیریابی به فروشگاه در گوگل مپ',
      'aria.phone':               'تماس تلفنی با والتون',
      'aria.telegram':            'ارسال پیام در تلگرام به Aydindalili',
      'aria.media':               'تصویر باربرشاپ والتون',
      'toast.copiedFull':         'شماره کپی شد: +98 939 500 1666',
      'toast.copyFail':           'شماره: +98 939 500 1666'
    },
    en: {
      'brand.tagline':            'The art of grooming',
      'action.map':               'Navigate to the shop',
      'action.map.hint':          'Open in Google Maps',
      'action.phone.hint.mobile': 'Tap to dial',
      'action.phone.hint.desktop':'Click to copy',
      'tg.label':                 'Telegram',
      'tg.hint':                  'Message us — we reply fast',
      'alt.shop':                 'WALTON barber shop interior',
      'aria.map':                 'Navigate to the shop in Google Maps',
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
    applyLang(getLang());
    initLangSwitch();
    initPhone();

    /* Recompute the phone hint if the input device changes
       (e.g., tablet with keyboard attached/detached). */
    window.addEventListener('resize', updatePhoneHint, { passive: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();