/* KIMINOU KNOX — core: guards, smooth scroll, menu, cursor, preloader, sound, mode, book modal */
(function () {
  'use strict';
  document.documentElement.classList.add('js');

  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(pointer: fine)').matches;
  var hasGSAP = typeof window.gsap !== 'undefined';
  var hasST = typeof window.ScrollTrigger !== 'undefined';
  if (hasGSAP && hasST) { try { gsap.registerPlugin(ScrollTrigger); } catch (e) { hasST = false; } }

  /* ---------- View Transition helper (skips API under reduced motion) ---------- */
  var canVT = !reducedMotion && typeof document.startViewTransition === 'function';
  function vtSwap(updateFn) {
    if (canVT) {
      try { return document.startViewTransition(function () { updateFn(); }); } catch (e) { /* fall through */ }
    }
    updateFn();
    return null;
  }

  /* ---------- tiny text splitters (no paid plugins) ---------- */
  function splitChars(el) {
    var out = [];
    var nodes = Array.prototype.slice.call(el.childNodes);
    el.innerHTML = '';
    nodes.forEach(function (node) {
      if (node.nodeType === 3) {
        node.textContent.split('').forEach(function (ch) {
          var s = document.createElement('span');
          s.className = 'ch';
          s.textContent = ch === ' ' ? '\u00A0' : ch;
          s.setAttribute('aria-hidden', 'true');
          el.appendChild(s); out.push(s);
        });
      } else if (node.nodeType === 1) {
        var wrap = node.cloneNode(false);
        wrap.innerHTML = '';
        el.appendChild(wrap);
        node.textContent.split('').forEach(function (ch) {
          var s = document.createElement('span');
          s.className = 'ch';
          s.textContent = ch === ' ' ? '\u00A0' : ch;
          s.setAttribute('aria-hidden', 'true');
          wrap.appendChild(s); out.push(s);
        });
        out.push(wrap);
      }
    });
    el.setAttribute('aria-label', el.textContent);
    return out;
  }
  function splitWords(el) {
    var words = el.textContent.trim().split(/\s+/);
    el.innerHTML = words.map(function (w) {
      return '<span class="w">' + w + '</span>';
    }).join(' ');
    return el.querySelectorAll('.w');
  }

  /* ---------- smooth scroll (Lenis, guarded) ---------- */
  var lenis = null;
  if (!reducedMotion && typeof window.Lenis !== 'undefined') {
    try {
      lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
      var raf = function (t) { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    } catch (e) { lenis = null; }
  }
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (ev) {
      var id = a.getAttribute('href');
      if (id.length < 2) return;
      var target = document.querySelector(id);
      if (!target) return;
      ev.preventDefault();
      closeMenu();
      if (lenis) { lenis.scrollTo(target, { offset: 0, duration: 1.4 }); }
      else { target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' }); }
      try { target.setAttribute('tabindex', '-1'); target.focus({ preventScroll: true }); } catch (e) {}
    });
  });

  /* ---------- fullscreen menu ---------- */
  var menuBtn = document.getElementById('menuBtn');
  var menu = document.getElementById('menu');
  var menuOpen = false;
  function openMenu() {
    menuOpen = true;
    menu.classList.add('open');
    menu.setAttribute('aria-hidden', 'false');
    menuBtn.setAttribute('aria-expanded', 'true');
    menuBtn.querySelector('.menu-btn-label').textContent = 'CLOSE';
    if (lenis) lenis.stop();
    var links = menu.querySelectorAll('.menu-links a');
    if (hasGSAP && !reducedMotion) {
      gsap.fromTo(links, { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: .7, stagger: .06, delay: .25, ease: 'power3.out', overwrite: true });
    }
  }
  function closeMenu() {
    if (!menuOpen) return;
    menuOpen = false;
    menu.classList.remove('open');
    menu.setAttribute('aria-hidden', 'true');
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.querySelector('.menu-btn-label').textContent = 'MENU';
    if (lenis) lenis.start();
  }
  menuBtn.addEventListener('click', function () { menuOpen ? closeMenu() : openMenu(); });

  /* ---------- nav solid bar on scroll ---------- */
  var nav = document.getElementById('nav');
  var navTicking = false;
  function updateNav() {
    navTicking = false;
    if (window.scrollY > 48) nav.classList.add('scrolled');
    else nav.classList.remove('scrolled');
  }
  window.addEventListener('scroll', function () {
    if (!navTicking) { navTicking = true; requestAnimationFrame(updateNav); }
  }, { passive: true });
  updateNav();
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });

  /* ---------- custom cursor: velocity ribbon + purpose labels (fine pointers only) ---------- */
  if (finePointer && !reducedMotion) {
    var dot = document.querySelector('.cursor-dot');
    var ring = document.querySelector('.cursor-ring');
    var label = ring ? ring.querySelector('.cursor-label') : null;
    var setX = null, setY = null;
    if (hasGSAP && dot && ring) {
      gsap.set(ring, { xPercent: -50, yPercent: -50 }); /* keep centering when quickTo owns transform */
      setX = gsap.quickTo(ring, 'x', { duration: 0.18, ease: 'power3' });
      setY = gsap.quickTo(ring, 'y', { duration: 0.18, ease: 'power3' });
    }
    var lx = -100, ly = -100, lastT = 0, idleTimer = null, curAngle = 0;
    document.addEventListener('mousemove', function (e) {
      var now = performance.now();
      var dx = e.clientX - lx, dy = e.clientY - ly, dt = Math.max(now - lastT, 1);
      var speed = Math.sqrt(dx * dx + dy * dy) / dt * 16.7; /* px per frame-ish */
      lx = e.clientX; ly = e.clientY; lastT = now;
      if (dot) dot.style.transform = 'translate(' + e.clientX + 'px,' + e.clientY + 'px) translate(-50%,-50%)';
      if (ring) {
        if (setX) { setX(e.clientX); setY(e.clientY); }
        else { ring.style.transform = 'translate(' + e.clientX + 'px,' + e.clientY + 'px) translate(-50%,-50%)'; }
        /* velocity ribbon: stretch along motion, snap back when idle */
        var stretch = Math.min(speed / 38, 1.4);
        curAngle = Math.atan2(dy, dx) * 180 / Math.PI;
        if (speed > 6) {
          ring.classList.add('is-dash');
          applyStretch(ring, stretch, curAngle);
        }
        clearTimeout(idleTimer);
        idleTimer = setTimeout(function () {
          ring.classList.remove('is-dash');
          applyStretch(ring, 0, 0);
        }, 110);
      }
    });
    function applyStretch(el, stretch, angle) {
      /* position comes from gsap quickTo (transform); ribbon uses the independent
         CSS `scale` / `rotate` properties so the two never fight. */
      if (stretch > 0.05) {
        el.style.scale = (1 + stretch * 0.9).toFixed(3) + ' ' + (1 - Math.min(stretch * 0.35, 0.3)).toFixed(3);
        el.style.rotate = angle.toFixed(1) + 'deg';
      } else {
        el.style.scale = '';
        el.style.rotate = '';
      }
    }
    /* purpose labels */
    document.querySelectorAll('[data-cursor]').forEach(function (el) {
      el.addEventListener('mouseenter', function () {
        if (!ring || !label) return;
        label.textContent = el.getAttribute('data-cursor');
        ring.classList.add('is-labeled');
      });
      el.addEventListener('mouseleave', function () {
        if (!ring) return;
        ring.classList.remove('is-labeled');
      });
    });
    document.querySelectorAll('a, button').forEach(function (el) {
      if (el.hasAttribute('data-cursor')) return;
      el.addEventListener('mouseenter', function () { ring && ring.classList.add('is-hover'); });
      el.addEventListener('mouseleave', function () { ring && ring.classList.remove('is-hover'); });
    });
  }

  /* ---------- counters ---------- */
  var counters = document.querySelectorAll('[data-count]');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target, end = parseInt(el.getAttribute('data-count'), 10), t0 = null;
        io.unobserve(el);
        if (reducedMotion || !hasGSAP) { el.textContent = end; return; }
        var dur = 1200;
        function step(t) {
          if (!t0) t0 = t;
          var p = Math.min((t - t0) / dur, 1);
          el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
          if (p < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
      });
    }, { threshold: 0.5 });
    counters.forEach(function (c) { io.observe(c); });
  }

  /* ---------- preloader: typed content line + real progress ---------- */
  var preloader = document.getElementById('preloader');
  var preDone = false;
  function preReady() {
    if (preDone) return; preDone = true;
    window.__kkReady = true;
    try { sessionStorage.setItem('kk-loaded', '1'); } catch (e) {}
    if (preloader) {
      if (hasGSAP && !reducedMotion) {
        /* exit uses the same cover grammar as page transitions: a full wipe */
        gsap.to(preloader, { yPercent: -100, duration: 0.8, ease: 'power4.inOut',
          onComplete: function () { preloader.style.display = 'none'; } });
      } else { preloader.style.display = 'none'; }
    }
    window.dispatchEvent(new CustomEvent('kk:ready'));
  }
  function skipPreloader() {
    if (reducedMotion) return true;
    try { if (sessionStorage.getItem('kk-loaded')) return true; } catch (e) {}
    var conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    if (conn && (conn.saveData || conn.effectiveType === '2g' || conn.effectiveType === 'slow-2g')) return true;
    return false;
  }
  if (preloader && !skipPreloader()) {
    var typeEl = document.getElementById('loadType');
    var bar = document.getElementById('loadBar');
    var LINE = '36 episodes. Ten books. One court.';
    var typed = 0, progress = 0, realDone = false;
    /* type the line fast */
    var typeTimer = setInterval(function () {
      typed++;
      if (typeEl) typeEl.textContent = LINE.slice(0, typed);
      if (typed >= LINE.length) clearInterval(typeTimer);
    }, 26);
    /* real progress: fonts + LCP image + hero poster decode */
    function setBar(p) { progress = Math.max(progress, Math.min(p, 1)); if (bar) bar.style.width = (progress * 100) + '%'; }
    var jobs = [];
    if (document.fonts && document.fonts.ready) jobs.push(document.fonts.ready.then(function () { setBar(0.45); }));
    ['assets/kiminou-portrait.jpg', 'assets/img/poster-court-empty.jpg'].forEach(function (src, i) {
      jobs.push(new Promise(function (res) {
        var img = new Image();
        img.onload = img.onerror = function () { setBar(0.55 + i * 0.2); res(); };
        img.src = src;
      }));
    });
    var t0 = performance.now();
    Promise.all(jobs).then(function () { realDone = true; });
    /* tick: finish when real work is done AND min dwell passed, hard cap 1.4s */
    (function tick() {
      var elapsed = performance.now() - t0;
      if (!realDone) setBar(progress + 0.01);
      if ((realDone && elapsed > 450) || elapsed > 1400) { setBar(1); setTimeout(preReady, 120); return; }
      requestAnimationFrame(tick);
    })();
    setTimeout(preReady, 3000); /* absolute safety: never trap the user */
  } else {
    preReady();
  }

  /* ---------- sound: mode-aware bed, default muted, gesture-gated ----------
     COURT mode leans gym ambience (low bounce rhythm on a subby thump);
     CREATOR mode leans paper/keyboard room tone (soft high hiss).
     Subtle by design; all gating (gesture, aria-pressed, tab-hide, reduced-motion) stays. */
  (function () {
    var btn = document.getElementById('soundToggle');
    if (!btn || reducedMotion) { if (btn) btn.style.display = 'none'; return; }
    var ctx = null, on = false;
    var beds = null; /* {court:{gain,filter}, creator:{gain,filter}} */
    var bounceDepth = null; /* LFO depth into the court bed — gated per mode */
    var lastY = window.scrollY, lastT = performance.now();
    function build() {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      /* one shared noise buffer feeds both beds */
      var len = ctx.sampleRate * 2;
      var buf = ctx.createBuffer(1, len, ctx.sampleRate);
      var d = buf.getChannelData(0);
      for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * 0.5;
      function bed(type, freq, q) {
        var src = ctx.createBufferSource();
        src.buffer = buf; src.loop = true; src.playbackRate.value = 0.7 + Math.random() * 0.6;
        var filter = ctx.createBiquadFilter();
        filter.type = type; filter.frequency.value = freq; filter.Q.value = q;
        var gain = ctx.createGain();
        gain.gain.value = 0.0;
        src.connect(filter); filter.connect(gain); gain.connect(ctx.destination);
        src.start();
        return { src: src, filter: filter, gain: gain };
      }
      var court = bed('bandpass', 150, 0.9);    /* gym hush: low band */
      var creator = bed('highpass', 2600, 0.4); /* paper/keyboard: soft high hiss */
      /* bounce rhythm: slow LFO pumps the court bed gain, like a distant ball */
      var lfo = ctx.createOscillator();
      lfo.type = 'sine'; lfo.frequency.value = 1.15;
      var lfoDepth = ctx.createGain();
      lfoDepth.gain.value = 0.012;
      lfo.connect(lfoDepth); lfoDepth.connect(court.gain.gain);
      lfo.start();
      bounceDepth = lfoDepth;
      beds = { court: court, creator: creator };
      applySoundMode();
      return true;
    }
    function currentMode() {
      var m = document.documentElement.getAttribute('data-mode');
      return (m === 'court' || m === 'creator') ? m : 'neutral';
    }
    /* target levels: whisper-quiet bed levels per mode */
    var LEVELS = {
      court:   { court: 0.038, creator: 0.0   },
      creator: { court: 0.0,   creator: 0.028 },
      neutral: { court: 0.016, creator: 0.012 }
    };
    function applySoundMode() {
      if (!ctx || !beds) return;
      var mode = currentMode();
      var lv = LEVELS[mode] || LEVELS.neutral;
      var t = ctx.currentTime;
      try {
        beds.court.gain.gain.setTargetAtTime(on ? lv.court : 0.0, t, 0.8);
        beds.creator.gain.gain.setTargetAtTime(on ? lv.creator : 0.0, t, 0.8);
        /* bounce rhythm only belongs to the gym — silence it in CREATOR mode */
        if (bounceDepth) bounceDepth.gain.setTargetAtTime(mode === 'creator' ? 0.0 : 0.012, t, 0.8);
      } catch (e) {}
    }
    function setOn(v) {
      on = v;
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      if (!ctx && on && !build()) { btn.setAttribute('aria-pressed', 'false'); on = false; return; }
      if (!ctx) return;
      try {
        if (on) { ctx.resume(); applySoundMode(); }
        else {
          beds.court.gain.gain.linearRampToValueAtTime(0.0, ctx.currentTime + 0.4);
          beds.creator.gain.gain.linearRampToValueAtTime(0.0, ctx.currentTime + 0.4);
          setTimeout(function () { if (!on) ctx.suspend(); }, 500);
        }
      } catch (e) {}
    }
    btn.addEventListener('click', function () { setOn(!on); });
    window.addEventListener('kk:mode', function () { applySoundMode(); });
    /* scroll velocity -> filter cutoff on the active bed (never volume spikes) */
    function onScroll() {
      if (!on || !ctx || !beds) return;
      var now = performance.now();
      var v = Math.abs(window.scrollY - lastY) / Math.max(now - lastT, 1) * 16.7;
      lastY = window.scrollY; lastT = now;
      var k = Math.min(v / 30, 1);
      try {
        beds.court.filter.frequency.setTargetAtTime(120 + k * 420, ctx.currentTime, 0.08);
        beds.creator.filter.frequency.setTargetAtTime(2400 + k * 900, ctx.currentTime, 0.08);
      } catch (e) {}
    }
    var ticking = false;
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(function () { onScroll(); ticking = false; }); }
    }, { passive: true });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden && on && ctx) { try { ctx.suspend(); } catch (e) {} }
      else if (!document.hidden && on && ctx) { try { ctx.resume(); } catch (e) {} }
    });
  })();

  /* ---------- COURT / CREATOR mode ---------- */
  var TICKER_SETS = {
    court: 'BASKETBALL — DISCIPLINE — EARLY MORNINGS — DEFENSE — REPS — FOOTWORK — CONDITIONING — ',
    creator: 'AUTHOR — POET — PODCASTER — BUILDER — PUBLISHER — STORYTELLER — FOUNDER — '
  };
  var TICKER_DEFAULT = null;
  function tickerTracks() { return document.querySelectorAll('.ticker:not(.ticker-cream) .ticker-track'); }
  function setTicker(mode) {
    tickerTracks().forEach(function (track) {
      if (!TICKER_DEFAULT) TICKER_DEFAULT = track.innerHTML;
      var text = mode && TICKER_SETS[mode] ? TICKER_SETS[mode] : null;
      var apply = function () {
        if (text) {
          var half = '<span>' + text.repeat(2) + '</span>';
          track.innerHTML = half + half;
        } else {
          track.innerHTML = TICKER_DEFAULT;
        }
      };
      if (mode) { track.classList.add('swap'); setTimeout(function () { track.classList.remove('swap'); }, 60); }
      apply();
    });
  }
  function applyMode(mode, persist) {
    var btns = document.querySelectorAll('.mode-btn');
    btns.forEach(function (b) {
      var active = mode && b.getAttribute('data-set-mode') === mode;
      b.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    vtSwap(function () {
      if (mode) document.documentElement.setAttribute('data-mode', mode);
      else document.documentElement.removeAttribute('data-mode');
      setTicker(mode);
    });
    if (persist) { try { sessionStorage.setItem('kk-mode', mode || ''); } catch (e) {} }
    window.dispatchEvent(new CustomEvent('kk:mode', { detail: { mode: mode || null } }));
  }
  (function initMode() {
    var mode = null;
    try {
      var q = new URLSearchParams(window.location.search).get('mode');
      if (q === 'court' || q === 'creator') mode = q;
      else { var s = sessionStorage.getItem('kk-mode'); if (s === 'court' || s === 'creator') mode = s; }
    } catch (e) {}
    document.querySelectorAll('.mode-btn').forEach(function (b) {
      b.addEventListener('click', function () {
        var m = b.getAttribute('data-set-mode');
        var current = document.documentElement.getAttribute('data-mode');
        applyMode(current === m ? null : m, true); /* re-click clears back to neutral */
      });
    });
    if (mode) applyMode(mode, false);
  })();

  /* ---------- book modal (shared-element view transition) ---------- */
  (function () {
    var modal = document.getElementById('bookModal');
    if (!modal) return;
    var coverBox = document.getElementById('bookModalCover');
    var titleEl = document.getElementById('bookModalTitle');
    var tagEl = document.getElementById('bookModalTag');
    var noteEl = document.getElementById('bookModalNote');
    var linkEl = document.getElementById('bookModalLink');
    var lastFocus = null;
    function coverHTML(book) {
      var type = book.getAttribute('data-cover-type');
      if (type === 'real') {
        var src = book.getAttribute('data-cover-src');
        var img = book.querySelector('.book-img');
        var alt = img ? img.getAttribute('alt') : book.getAttribute('data-title');
        return '<img src="' + src + '" alt="' + (alt || '').replace(/"/g, '&quot;') + '">';
      }
      var inner = book.querySelector('.cover');
      return inner ? inner.outerHTML : '';
    }
    function cardFrame(book) {
      return book.querySelector('.book-frame') || book.querySelector('.cover');
    }
    function openBook(book) {
      lastFocus = document.activeElement;
      var frame = cardFrame(book);
      var populate = function () {
        coverBox.innerHTML = coverHTML(book);
        titleEl.textContent = book.getAttribute('data-title') || '';
        tagEl.textContent = book.getAttribute('data-tag') || '';
        noteEl.textContent = book.getAttribute('data-note') || '';
        linkEl.setAttribute('href', book.getAttribute('data-search') || '#');
        var lbl = book.getAttribute('data-link-label') || 'SEARCH FOR THIS BOOK';
        Array.prototype.forEach.call(linkEl.querySelectorAll('.link-label'), function (s) { s.textContent = lbl; });
        modal.classList.add('open');
        modal.setAttribute('aria-hidden', 'false');
        if (lenis) lenis.stop();
      };
      if (canVT && frame) {
        frame.classList.add('vt-shared');
        coverBox.classList.add('vt-shared');
        var t = null;
        try {
          t = document.startViewTransition(function () {
            /* old snapshot (frame only) is captured at call time; drop the name
               from the frame here so the new snapshot names only the modal cover */
            frame.classList.remove('vt-shared');
            populate();
          });
        } catch (e) { t = null; }
        var done = function () {
          frame.classList.remove('vt-shared');
          coverBox.classList.remove('vt-shared');
        };
        if (t && t.finished) t.finished.then(done, done); else done();
      } else { populate(); }
      var closeBtn = modal.querySelector('.book-modal-close');
      if (closeBtn) closeBtn.focus({ preventScroll: true });
    }
    function closeBook() {
      var hide = function () {
        modal.classList.remove('open');
        modal.setAttribute('aria-hidden', 'true');
        if (lenis) lenis.start();
      };
      vtSwap(hide);
      if (lastFocus && lastFocus.focus) { try { lastFocus.focus({ preventScroll: true }); } catch (e) {} }
    }
    document.querySelectorAll('.book').forEach(function (book) {
      book.setAttribute('tabindex', '0');
      book.setAttribute('role', 'button');
      book.setAttribute('aria-label', 'View details: ' + (book.getAttribute('data-title') || 'book'));
      book.addEventListener('click', function () { openBook(book); });
      book.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openBook(book); }
      });
    });
    modal.querySelectorAll('[data-close-modal]').forEach(function (el) {
      el.addEventListener('click', closeBook);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && modal.classList.contains('open')) closeBook();
    });
  })();

  /* expose for motion.js */
  window.KK = {
    reducedMotion: reducedMotion, hasGSAP: hasGSAP, hasST: hasST, finePointer: finePointer,
    lenis: lenis, splitChars: splitChars, splitWords: splitWords, vtSwap: vtSwap, canVT: canVT
  };
})();
