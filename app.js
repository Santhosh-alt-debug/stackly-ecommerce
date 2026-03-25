/* ================================================================
   STACKLY — app.js
   - Navbar links scroll to sections on the home page
   - Login, Signup, Dashboards, and 404 are separate pages
   - All other buttons trigger the 404 page
   ================================================================ */

(function () {
  'use strict';

  /* ── SEPARATE PAGE REGISTRY ────────────────────────────── */
  const SEP = {
    login:        'pg-login',
    signup:       'pg-signup',
    'user-dash':  'pg-user-dash',
    'admin-dash': 'pg-admin-dash',
    notfound:     'pg-notfound',
  };

  const HIDE_HOME   = new Set(['login', 'signup', 'user-dash', 'admin-dash', 'notfound']);
  const HIDE_FOOTER = new Set(['user-dash', 'admin-dash', 'notfound']);

  /* Auth role state */
  const role = { login: 'user', signup: 'user' };

  /* ── HELPERS ────────────────────────────────────────────── */
  const $  = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];

  /* ── SPLASH ─────────────────────────────────────────────── */
  function splash(cb) {
    const el  = $('#splash');
    const bar = $('#sp-fill');

    bar.style.animation = 'none';
    void bar.offsetWidth; /* force reflow to restart animation */
    bar.style.animation = 'spLoad 2s cubic-bezier(.4,0,.2,1) forwards';

    el.classList.remove('out');
    $('#app').classList.remove('on');

    setTimeout(() => {
      el.classList.add('out');
      $('#app').classList.add('on');
      cb && cb();
    }, 2150);
  }

  /* ── SHOW SEPARATE PAGE ─────────────────────────────────── */
  function showSep(key) {
    $$('.page').forEach(p => p.classList.remove('active'));

    const pageId = SEP[key] || SEP['notfound'];
    const el = document.getElementById(pageId);
    if (el) el.classList.add('active');

    const home   = $('#site-home');
    const footer = $('#main-footer');
    if (home)   home.style.display   = HIDE_HOME.has(key)   ? 'none' : 'block';
    if (footer) footer.style.display = HIDE_FOOTER.has(key) ? 'none' : '';

    window.scrollTo({ top: 0, behavior: 'instant' });
    closeMob();
  }

  /* ── SHOW HOME SECTION ──────────────────────────────────── */
  function showHome(sectionId) {
    $$('.page').forEach(p => p.classList.remove('active'));

    const home   = $('#site-home');
    const footer = $('#main-footer');
    if (home)   home.style.display   = 'block';
    if (footer) footer.style.display = '';

    if (sectionId) {
      requestAnimationFrame(() => {
        const target = document.getElementById(sectionId);
        if (target) {
          const top = target.getBoundingClientRect().top + window.scrollY - 76;
          window.scrollTo({ top, behavior: 'smooth' });
        }
      });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    closeMob();
  }

  /* ── MAIN ROUTER ────────────────────────────────────────── */
  /*
    key values:
      'home'           → show home, scroll to top
      '#sec-xxx'       → show home, smooth scroll to section
      'login'          → separate login page
      'signup'         → separate signup page
      'user-dash'      → separate user dashboard
      'admin-dash'     → separate admin dashboard
      'notfound'       → separate 404 page
  */
  function go(key, push) {
    if (push !== false) {
      history.pushState({ key }, '', '#' + key.replace('#', ''));
    }

    if (key === 'home' || key === '') {
      showHome(null);
      hilite('home');
    } else if (key.startsWith('#')) {
      showHome(key.slice(1));   /* strip leading # to get element id */
      hilite(key);
    } else if (SEP[key]) {
      showSep(key);
      hilite(key);
    } else {
      showSep('notfound');
    }
  }

  function goTo404() { go('notfound'); }

  /* ── NAV HIGHLIGHT ──────────────────────────────────────── */
  function hilite(key) {
    $$('.nav-a').forEach(a => a.classList.toggle('on', a.dataset.nav === key));
  }

  /* ── LOGO CLICK → splash then home ─────────────────────── */
  function logoClick() {
    splash(() => go('home'));
  }

  /* ── MOBILE MENU ────────────────────────────────────────── */
  function toggleMob() {
    $('#burger').classList.toggle('open');
    $('#mob-menu').classList.toggle('open');
  }
  function closeMob() {
    $('#burger').classList.remove('open');
    $('#mob-menu').classList.remove('open');
  }

  /* ── NAV SCROLL SHADOW ──────────────────────────────────── */
  function initScrollShadow() {
    const nav = $('.nav');
    if (!nav) return;
    window.addEventListener('scroll', () => {
      nav.classList.toggle('scrolled', window.scrollY > 20);
    }, { passive: true });
  }

  /* ── SCROLL SPY — highlights active nav link ────────────── */
  function initScrollSpy() {
    const sections = [
      { id: 'sec-categories', key: '#sec-categories' },
      { id: 'sec-products',   key: '#sec-products'   },
      { id: 'sec-deals',      key: '#sec-deals'      },
      { id: 'sec-features',   key: '#sec-features'   },
      { id: 'sec-about',      key: '#sec-about'      },
      { id: 'sec-blog',       key: '#sec-blog'       },
      { id: 'sec-contact',    key: '#sec-contact'    },
    ];
    window.addEventListener('scroll', () => {
      if ($('.page.active')) return; /* a separate page is visible */
      let current = 'home';
      sections.forEach(({ id, key }) => {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top < window.innerHeight * 0.45) {
          current = key;
        }
      });
      hilite(current);
    }, { passive: true });
  }

  /* ── AUTH ROLE SELECTION ────────────────────────────────── */
  function setRole(form, r) {
    role[form] = r;

    ['user', 'admin'].forEach(v => {
      const tab = document.getElementById(`${form}-tab-${v}`);
      if (tab) tab.classList.toggle('on', v === r);
    });

    const btn = document.getElementById(`${form}-btn`);
    if (!btn) return;

    if (form === 'login') {
      btn.textContent = r === 'admin' ? 'Login as Admin' : 'Login as User';
    }
    if (form === 'signup') {
      btn.textContent = r === 'admin' ? 'Create Admin Account' : 'Create User Account';
    }
  }

  /* ── FILTER CHIPS ───────────────────────────────────────── */
  function initFilters() {
    $$('.fc').forEach(chip => {
      chip.addEventListener('click', function () {
        $$('.fc').forEach(c => c.classList.remove('on'));
        this.classList.add('on');
      });
    });
  }

  /* ── BIND ALL EVENTS ────────────────────────────────────── */
  function bind() {
    /* Logo — triggers splash then navigates home */
    $$('[data-logo]').forEach(el => el.addEventListener('click', logoClick));

    /* Desktop nav links */
    $$('[data-nav]').forEach(el => {
      el.addEventListener('click', () => go(el.dataset.nav));
    });

    /* Mobile nav links */
    $$('[data-mnav]').forEach(el => {
      el.addEventListener('click', () => go(el.dataset.mnav));
    });

    /* Hamburger toggle */
    const burger = $('#burger');
    if (burger) burger.addEventListener('click', toggleMob);

    /* Role tabs on login / signup */
    $$('[data-rtab]').forEach(tab => {
      tab.addEventListener('click', () => {
        const [form, r] = tab.dataset.rtab.split(':');
        setRole(form, r);
      });
    });

    /* Auth form submit buttons */
    const loginBtn  = $('#login-btn');
    const signupBtn = $('#signup-btn');
    if (loginBtn)  loginBtn.addEventListener('click',  () => go(role.login  === 'admin' ? 'admin-dash' : 'user-dash'));
    if (signupBtn) signupBtn.addEventListener('click', () => go(role.signup === 'admin' ? 'admin-dash' : 'user-dash'));

    /* Switch between login ↔ signup */
    $$('[data-sw]').forEach(el => {
      el.addEventListener('click', () => go(el.dataset.sw));
    });

    /* Any button/card that should trigger 404 */
    $$('[data-404]').forEach(el => {
      el.addEventListener('click', e => {
        e.stopPropagation();
        goTo404();
      });
    });

    /* Logout buttons — return to home */
    $$('[data-logout]').forEach(el => {
      el.addEventListener('click', () => go('home'));
    });

    /* 404 page: Go Back Home */
    const backHome = $('#back-home');
    if (backHome) backHome.addEventListener('click', () => go('home'));

    /* 404 page: Go Back (browser history) */
    const goBack = $('#go-back');
    if (goBack) goBack.addEventListener('click', () => {
      if (window.history.length > 2) {
        window.history.back();
      } else {
        go('home');
      }
    });

    /* Browser back / forward arrows */
    window.addEventListener('popstate', e => {
      const k = (e.state && e.state.key) ? e.state.key : 'home';
      go(k, false);
    });
  }

  /* ── INIT ───────────────────────────────────────────────── */
  function init() {
    bind();
    initScrollShadow();
    initScrollSpy();
    initFilters();

    splash(() => {
      const hash = location.hash.replace('#', '');
      let key = 'home';

      if (SEP[hash]) {
        key = hash;
      } else if (hash && document.getElementById(hash)) {
        key = '#' + hash;
      }

      history.replaceState({ key }, '', '#' + (key === 'home' ? 'home' : key.replace('#', '')));
      go(key, false);
    });
  }

  /* Start when DOM is ready */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();