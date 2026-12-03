/* =====================================================================
   Ryan Kim — Portfolio script
   1. Starfield background        5. Mobile menu
   2. Scroll progress bar         6. Typing role line
   3. Active section in the nav   7. Fade-in on scroll
   4. Back-to-top button          8. Project + skill filters
   9. Boot-up intro              10. Hero word decode
  11. Cursor glow + spotlight    12. Contact form
   ===================================================================== */
(function () {
  'use strict';
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. STARFIELD ------------------------------------------------------ */
  var canvas = document.getElementById('starfield');
  if (canvas && canvas.getContext) {
    var ctx = canvas.getContext('2d');
    var stars = [];
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = 0, h = 0;

    function makeStars() {
      w = window.innerWidth; h = window.innerHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var count = Math.round((w * h) / 5200);
      stars = [];
      for (var i = 0; i < count; i++) {
        var purple = Math.random() < 0.18;
        stars.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: purple ? Math.random() * 1.4 + 0.8 : Math.random() * 1.1 + 0.2,
          a: Math.random() * 0.6 + 0.2,
          s: Math.random() * 0.015 + 0.003,      // twinkle speed
          v: Math.random() * 0.12 + 0.02,        // drift speed
          c: purple ? '168,85,247' : '255,255,255'
        });
      }
    }

    function draw(t) {
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < stars.length; i++) {
        var st = stars[i];
        var alpha = reduceMotion ? st.a : st.a * (0.55 + 0.45 * Math.sin(t * st.s + i));
        ctx.beginPath();
        ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(' + st.c + ',' + alpha.toFixed(3) + ')';
        ctx.fill();
        if (!reduceMotion) {
          st.y -= st.v;
          if (st.y < -2) { st.y = h + 2; st.x = Math.random() * w; }
        }
      }
      if (!reduceMotion) requestAnimationFrame(function (n) { draw(n / 16); });
    }

    makeStars();
    draw(0);
    var resizeTimer;
    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () { makeStars(); if (reduceMotion) draw(0); }, 150);
    });
  }

  /* 2 + 4. SCROLL PROGRESS & BACK-TO-TOP ------------------------------ */
  var bar = document.querySelector('.scroll-progress');
  var toTop = document.querySelector('.to-top');
  function onScroll() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var p = max > 0 ? window.scrollY / max : 0;
    if (bar) bar.style.transform = 'scaleX(' + p.toFixed(4) + ')';
    if (toTop) toTop.classList.toggle('is-visible', window.scrollY > 600);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  if (toTop) toTop.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  });

  /* 3. ACTIVE SECTION IN THE NAV ------------------------------------- */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav-links a[href^="#"]'));
  var sections = navLinks
    .map(function (a) { return document.querySelector(a.getAttribute('href')); })
    .filter(Boolean);
  function setActive() {
    var line = window.innerHeight * 0.35;
    var current = sections[0];
    sections.forEach(function (sec) { if (sec.getBoundingClientRect().top <= line) current = sec; });
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
      current = sections[sections.length - 1];
    }
    navLinks.forEach(function (a) {
      var on = current && a.getAttribute('href') === '#' + current.id;
      a.classList.toggle('is-active', on);
      if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
  }
  if (sections.length) {
    window.addEventListener('scroll', setActive, { passive: true });
    window.addEventListener('resize', setActive);
    setActive();
  }

  /* 5. MOBILE MENU ---------------------------------------------------- */
  var toggle = document.getElementById('nav-toggle');
  var menu = document.getElementById('nav-links');
  function setMenu(open) {
    if (!toggle || !menu) return;
    menu.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  if (toggle && menu) {
    toggle.addEventListener('click', function () { setMenu(toggle.getAttribute('aria-expanded') !== 'true'); });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    document.addEventListener('click', function (e) {
      if (menu.classList.contains('is-open') && !e.target.closest('.site-nav')) setMenu(false);
    });
  }

  /* 6. TYPING ROLE LINE ---------------------------------------------- */
  var typed = document.querySelector('.typed');
  if (typed) {
    var roles = (typed.getAttribute('data-roles') || '').split('|').filter(Boolean);
    if (reduceMotion || roles.length < 2) {
      typed.textContent = roles[0] || typed.textContent;
    } else {
      var ri = 0, ci = 0, deleting = false;
      (function tick() {
        var word = roles[ri];
        ci += deleting ? -1 : 1;
        typed.textContent = word.slice(0, ci);
        var delay = deleting ? 35 : 70;
        if (!deleting && ci === word.length) { deleting = true; delay = 1800; }
        else if (deleting && ci === 0) { deleting = false; ri = (ri + 1) % roles.length; delay = 300; }
        setTimeout(tick, delay);
      })();
    }
  }

  /* 7. FADE-IN ON SCROLL --------------------------------------------- */
  var reveals = document.querySelectorAll('.reveal');
  reveals.forEach(function (el) {
    var sibs = Array.prototype.filter.call(el.parentElement.children, function (c) { return c.classList.contains('reveal'); });
    if (sibs.length > 1) el.style.setProperty('--d', Math.min(sibs.indexOf(el) * 70, 420) + 'ms');
  });
  if (reduceMotion || !('IntersectionObserver' in window)) {
    reveals.forEach(function (el) { el.classList.add('is-visible'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-visible'); io.unobserve(en.target); }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  }

  /* 8. FILTERS (projects + skills) ----------------------------------- */
  function setupFilter(groupSel, itemSel, statusId, noun) {
    var buttons = document.querySelectorAll(groupSel + ' .filter-btn');
    var items = document.querySelectorAll(itemSel);
    var status = statusId ? document.getElementById(statusId) : null;
    if (!buttons.length || !items.length) return;
    function apply(filter, label) {
      var shown = 0;
      items.forEach(function (it) {
        var cats = (it.getAttribute('data-category') || '').split(/\s+/);
        var match = filter === 'all' || cats.indexOf(filter) !== -1;
        var wasHidden = it.hidden;
        it.hidden = !match;
        if (match) {
          shown++;
          it.classList.add('is-visible');
          if (wasHidden && !reduceMotion) {
            it.classList.remove('is-entering'); void it.offsetWidth; it.classList.add('is-entering');
          }
        }
      });
      if (status) {
        status.textContent = 'Showing ' + shown + ' ' + (shown === 1 ? noun : noun + 's') +
          (filter === 'all' ? '' : ' in ' + label);
      }
    }
    items.forEach(function (it) { it.addEventListener('animationend', function () { it.classList.remove('is-entering'); }); });
    buttons.forEach(function (b) {
      b.addEventListener('click', function () {
        buttons.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        apply(b.getAttribute('data-filter'), b.textContent.trim());
      });
    });
    apply('all', 'All');
  }
  setupFilter('#project-filters', '.project-card', 'project-status', 'project');
  setupFilter('#skill-filters', '.skill', null, 'skill');

  /* Footer year */
  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  /* 9. BOOT-UP INTRO --------------------------------------------------
     Plays on the first visit, for about a second. Any click or
     key skips it. Skipped entirely for reduced motion. */
  var loader = document.getElementById('loader');
  if (loader) {
    // Remembered for 12 hours, so returning visitors and new tabs skip it
    var seen = false;
    try { seen = Date.now() - Number(localStorage.getItem('introSeenAt') || 0) < 12 * 3600 * 1000; } catch (e) {}
    var finish = function () {
      if (loader.classList.contains('is-done')) return;
      loader.classList.add('is-done');
      document.removeEventListener('keydown', finish);
      try { localStorage.setItem('introSeenAt', String(Date.now())); } catch (e) {}
      document.dispatchEvent(new Event('intro:done'));
    };
    if (seen || reduceMotion) {
      loader.classList.add('is-done');
      setTimeout(function () { document.dispatchEvent(new Event('intro:done')); }, 0);
    } else {
      loader.addEventListener('click', finish);
      document.addEventListener('keydown', finish);
      setTimeout(finish, 1250);
    }
  }

  /* 10. HERO WORD DECODE ------------------------------------------- */
  var scramble = document.querySelector('.scramble');
  if (scramble && !reduceMotion) {
    var target = scramble.getAttribute('data-word') || scramble.textContent;
    var glyphs = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789<>/#$%';
    var run = function () {
      var frame = 0, total = 26;
      (function step() {
        var out = '';
        for (var i = 0; i < target.length; i++) {
          out += frame / total > i / target.length ? target[i] : glyphs[Math.floor(Math.random() * glyphs.length)];
        }
        scramble.textContent = out;
        if (frame++ < total) requestAnimationFrame(function () { setTimeout(step, 28); });
        else scramble.textContent = target;
      })();
    };
    if (loader && !loader.classList.contains('is-done')) document.addEventListener('intro:done', run, { once: true });
    else run();
  }

  /* 11. CURSOR GLOW + CARD SPOTLIGHT (mouse users only) --------------- */
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (finePointer && !reduceMotion) {
    var glow = document.createElement('div');
    glow.className = 'cursor-glow';
    glow.setAttribute('aria-hidden', 'true');
    document.body.appendChild(glow);
    var tx = -100, ty = -100, gx = -100, gy = -100;
    document.addEventListener('mousemove', function (e) {
      tx = e.clientX; ty = e.clientY;
      glow.classList.add('is-on');
      var link = e.target.closest && e.target.closest('a, button, select, input, textarea, .skill');
      glow.classList.toggle('is-link', !!link);
      var card = e.target.closest && e.target.closest('.card');
      if (card) {
        var r = card.getBoundingClientRect();
        card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        card.style.setProperty('--my', (e.clientY - r.top) + 'px');
      }
    }, { passive: true });
    document.addEventListener('mouseleave', function () { glow.classList.remove('is-on'); });
    document.addEventListener('mousedown', function () { glow.classList.add('is-down'); });
    document.addEventListener('mouseup', function () { glow.classList.remove('is-down'); });
    (function follow() {
      gx += (tx - gx) * 0.2; gy += (ty - gy) * 0.2;
      glow.style.transform = 'translate(' + gx.toFixed(1) + 'px,' + gy.toFixed(1) + 'px)';
      requestAnimationFrame(follow);
    })();
  }

  /* 12. CONTACT FORM ---------------------------------------------------
     No server needed: it opens the visitor's email app with the
     message already written, addressed to Ryan. */
  var form = document.getElementById('contact-form');
  if (form) {
    var errorBox = document.getElementById('form-error');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = form.elements.name, email = form.elements.email, msg = form.elements.message;
      var problems = [];
      [name, email, msg].forEach(function (f) { f.removeAttribute('aria-invalid'); });
      if (!name.value.trim()) { problems.push('your name'); name.setAttribute('aria-invalid', 'true'); }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) { problems.push('a valid email'); email.setAttribute('aria-invalid', 'true'); }
      if (!msg.value.trim()) { problems.push('a message'); msg.setAttribute('aria-invalid', 'true'); }
      if (problems.length) {
        errorBox.textContent = 'Please add ' + problems.join(', ').replace(/, ([^,]*)$/, ' and $1') + '.';
        errorBox.hidden = false;
        form.querySelector('[aria-invalid="true"]').focus();
        return;
      }
      errorBox.hidden = true;
      var subject = form.elements.reason.value + ' — from ' + name.value.trim();
      var body = msg.value.trim() + '\n\n— ' + name.value.trim() + '\n' + email.value.trim();
      window.location.href = 'mailto:kim.ryan10@northeastern.edu?subject=' +
        encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    });
  }

})();