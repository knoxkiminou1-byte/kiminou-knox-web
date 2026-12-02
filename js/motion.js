/* KIMINOU KNOX — motion: scroll cinema, canvas, parallax, choreography */
(function () {
  'use strict';
  var KK = window.KK || {};
  var reduced = KK.reducedMotion;
  var hasGSAP = KK.hasGSAP && KK.hasST;

  /* If libraries failed or reduced motion: settle everything readable. */
  function settleStatic() {
    document.querySelectorAll('.scribble').forEach(function (s) { s.classList.add('drawn'); });
  }
  if (!hasGSAP || reduced) { settleStatic(); }

  /* ---------- scroll-choreographed background ---------- */
  var wash = document.querySelector('.bg-wash');
  var themes = { cream: '#F2EFE6', ink: '#101400' };
  /* Force path via ?wash=timeline|gsap|io|off (for verification of the no-support state). */
  var washParam = null;
  try {
    var wp = new URLSearchParams(window.location.search).get('wash');
    if (wp === 'timeline' || wp === 'gsap' || wp === 'io' || wp === 'off') washParam = wp;
  } catch (e) {}
  function washSupportsScrollTimeline() {
    return !!(window.CSS && CSS.supports && CSS.supports('animation-timeline: scroll()'));
  }
  /* Off-main-thread wash: CSS scroll-timeline keyframes built from real section geometry.
     Fallback ladder: GSAP ScrollTrigger scrub (smooth interpolated color) →
     IntersectionObserver painter (hard snaps) → static per-section paint. */
  var washMode = 'static';
  if (!reduced && wash && washParam !== 'off') {
    if (washParam === 'timeline' || (washParam !== 'gsap' && washParam !== 'io' && washSupportsScrollTimeline())) washMode = 'timeline';
    else if (washParam === 'gsap' || (washParam !== 'io' && hasGSAP)) washMode = 'gsap';
    else if ('IntersectionObserver' in window) washMode = 'io';
  }
  function buildWashStops() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    if (max <= 0) return [];
    var secs = Array.prototype.slice.call(document.querySelectorAll('[data-theme]'));
    var stops = [];
    secs.forEach(function (s) {
      var top = s.getBoundingClientRect().top + window.scrollY;
      var pct = Math.min(Math.max((top + s.offsetHeight / 2) / max, 0), 1);
      var color = themes[s.getAttribute('data-theme')] || themes.cream;
      stops.push({ pct: pct, color: color });
    });
    stops.sort(function (a, b) { return a.pct - b.pct; });
    return stops;
  }
  var washStyleEl = null;
  function buildWashKeyframes() {
    if (!wash || washMode !== 'timeline') return;
    var stops = buildWashStops();
    if (!stops.length) return;
    var first = stops[0].color, last = stops[stops.length - 1].color;
    var css = '@keyframes kkWash{0%{background:' + first + '}';
    stops.forEach(function (st) { css += (st.pct * 100).toFixed(2) + '%{background:' + st.color + '}'; });
    css += '100%{background:' + last + '}}';
    if (!washStyleEl) { washStyleEl = document.createElement('style'); document.head.appendChild(washStyleEl); }
    washStyleEl.textContent = css;
    wash.style.transition = 'none';
    wash.style.animation = 'kkWash linear both';
    try { wash.style.animationTimeline = 'scroll()'; } catch (e) {}
  }
  /* GSAP fallback: smooth color interpolation scrubbed across full scroll */
  var gsapWashStops = [], gsapWashST = null;
  function washColorAt(p) {
    if (!gsapWashStops.length) return themes.cream;
    var a = gsapWashStops[0], b = gsapWashStops[gsapWashStops.length - 1];
    for (var i = 0; i < gsapWashStops.length - 1; i++) {
      if (p >= gsapWashStops[i].pct && p <= gsapWashStops[i + 1].pct) { a = gsapWashStops[i]; b = gsapWashStops[i + 1]; break; }
    }
    var span = (b.pct - a.pct) || 1;
    var t = Math.min(Math.max((p - a.pct) / span, 0), 1);
    try { return gsap.utils.interpolate(a.color, b.color, t); } catch (e) { return t < 0.5 ? a.color : b.color; }
  }
  function buildGSAPWash() {
    if (!wash || washMode !== 'gsap' || !hasGSAP) return;
    wash.style.transition = 'none';
    wash.style.animation = 'none';
    gsapWashStops = buildWashStops();
    if (gsapWashST) { try { gsapWashST.kill(); } catch (e) {} }
    gsapWashST = ScrollTrigger.create({
      trigger: document.body, start: 0, end: 'max', scrub: true,
      onUpdate: function (self) { if (wash) wash.style.background = washColorAt(self.progress); }
    });
  }
  function paintTheme(name) { if (wash && themes[name]) wash.style.background = themes[name]; }
  if (washMode === 'timeline') {
    buildWashKeyframes();
    window.addEventListener('load', buildWashKeyframes);
    var washRT = null;
    window.addEventListener('resize', function () { clearTimeout(washRT); washRT = setTimeout(buildWashKeyframes, 250); });
    /* GSAP pins are the only main-thread scroll work left; wash rides the compositor */
  } else if (washMode === 'gsap') {
    buildGSAPWash();
    window.addEventListener('load', buildGSAPWash);
    var gwashRT = null;
    window.addEventListener('resize', function () { clearTimeout(gwashRT); gwashRT = setTimeout(buildGSAPWash, 250); });
  } else if (washMode === 'io') {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) paintTheme(en.target.getAttribute('data-theme'));
      });
    }, { rootMargin: '-45% 0px -45% 0px' });
    document.querySelectorAll('[data-theme]').forEach(function (s) { io.observe(s); });
  } else {
    /* reduced motion / no-JS / no-motion fallback: paint each section's own background */
    document.querySelectorAll('section[data-theme="ink"], footer[data-theme="ink"], .ticker[data-theme="ink"]').forEach(function (s) {
      if (s.classList.contains('ticker')) return;
      s.style.background = themes.ink; s.style.color = '#F2EFE6';
    });
    if (wash) wash.style.display = 'none';
  }

  /* ---------- video manager ---------- */
  (function () {
    var vids = Array.prototype.slice.call(document.querySelectorAll('video[data-video]'));
    if (!vids.length) return;
    function safePlay(v) {
      try { var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); } catch (e) {}
    }
    function setToggle(v, playing) {
      var card = v.closest('.reel-card');
      var btn = card ? card.querySelector('.reel-toggle') : null;
      if (btn) btn.setAttribute('aria-pressed', playing ? 'true' : 'false');
    }
    vids.forEach(function (v) {
      /* failure fallback: hide the video, the poster/fallback image shows */
      v.addEventListener('error', function () { v.style.display = 'none'; });
      var srcs = v.querySelectorAll('source');
      Array.prototype.forEach.call(srcs, function (s) {
        s.addEventListener('error', function () { v.style.display = 'none'; });
      });
      var toggle = v.closest('.reel-card') ? v.closest('.reel-card').querySelector('.reel-toggle') : null;
      if (toggle) {
        toggle.addEventListener('click', function () {
          if (v.paused) { safePlay(v); setToggle(v, true); }
          else { v.pause(); setToggle(v, false); }
        });
      }
    });
    if (reduced) return; /* posters stay; nothing autoplays */
    if (!('IntersectionObserver' in window)) {
      /* no observer: play ambient game video, leave reel videos paused for the user */
      vids.forEach(function (v) { if (v.classList.contains('game-video')) safePlay(v); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var v = en.target;
        var isAmbient = v.classList.contains('game-video');
        if (en.isIntersecting && en.intersectionRatio >= 0.2) {
          if (isAmbient) { safePlay(v); }
          /* reel videos only play on user toggle — never autoplay on scroll */
        } else if (!en.isIntersecting) {
          if (!v.paused) { v.pause(); setToggle(v, false); }
        }
      });
    }, { threshold: [0, 0.2, 0.5] });
    vids.forEach(function (v) { io.observe(v); });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) vids.forEach(function (v) { if (!v.paused) { v.pause(); setToggle(v, false); } });
    });
  })();


  /* ---------- hero "Knox": scroll-velocity slant ----------
     Anton ships as a static 400 (no variable font-stretch axis available from
     Google Fonts), so the velocity-reactive slant is rendered as a lerped skew —
     the same visual read as a slant axis, without a font-file swap. */
  (function () {
    if (reduced) return;
    var knox = document.querySelector('.hero-knox em');
    if (!knox) return;
    var lastY = window.scrollY, cur = 0, rafOn = false;
    function frame() {
      rafOn = false;
      var y = window.scrollY;
      var v = (y - lastY); lastY = y;
      var target = Math.max(-7, Math.min(7, -v * 0.06));
      cur += (target - cur) * 0.12;
      if (Math.abs(cur) > 0.05) knox.style.transform = 'skewX(' + cur.toFixed(2) + 'deg)';
      else if (knox.style.transform) knox.style.transform = '';
    }
    window.addEventListener('scroll', function () {
      if (!rafOn) { rafOn = true; requestAnimationFrame(frame); }
    }, { passive: true });
  })();

  /* ---------- scrapbook displacement: ONE global canvas ----------
     One fixed full-screen canvas, one WebGL context, one render loop.
     Effect tax: only the figures flagged data-hero (3 cinematic moments)
     get displacement planes — everything else renders as clean stills.
     The canvas is transparent unless a hero plane is actively rippling;
     while a plane draws, its DOM image hides (no double render), and the
     caption overlay stays above the canvas via z-index. IntersectionObserver
     watches the 3 hero figures; plane positions come from getBoundingClientRect()
     each drawn frame. Kill switch: context creation failure or context loss
     removes the canvas silently — DOM stills remain. Fine pointers only, never
     under reduced motion, never in the first mobile viewport. No libraries. */
  (function () {
    if (reduced) return;
    if (!KK.finePointer || !('IntersectionObserver' in window)) return;
    var heroes = Array.prototype.slice.call(document.querySelectorAll('.collage figure[data-hero]'));
    if (!heroes.length) return;
    var canvas = document.createElement('canvas');
    canvas.id = 'kk-disp';
    canvas.setAttribute('aria-hidden', 'true');
    var gl = null;
    try { gl = canvas.getContext('webgl2', { antialias: false, alpha: true }) || canvas.getContext('webgl', { antialias: false, alpha: true }); } catch (e) {}
    if (!gl) return; /* kill switch: no WebGL, no displacement, DOM stills only */
    document.body.appendChild(canvas);
    var DPR = Math.min(window.devicePixelRatio || 1, 1.5);
    function sizeCanvas() {
      var w = Math.max(1, Math.floor(window.innerWidth * DPR));
      var h = Math.max(1, Math.floor(window.innerHeight * DPR));
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); }
    }
    sizeCanvas();
    window.addEventListener('resize', sizeCanvas);

    var VS = 'attribute vec2 p;uniform vec4 uRect;uniform vec2 uRes;varying vec2 vUv;' +
      'void main(){vUv=vec2(p.x,1.0-p.y);' +
      'vec2 px=vec2(uRect.x+p.x*uRect.z,uRect.y+(1.0-p.y)*uRect.w);' +
      'gl_Position=vec4(px.x/uRes.x*2.0-1.0,1.0-px.y/uRes.y*2.0,0.,1.);}';
    var FS = 'precision mediump float;varying vec2 vUv;uniform sampler2D uTex;uniform float uVel;uniform float uTime;' +
      'void main(){' +
      'float d=uVel*0.0016;' +
      'float rip=sin(vUv.y*36.0+uTime*2.2)*0.0012*min(abs(uVel)*0.4,1.0);' +
      'vec2 off=vec2(d+rip,0.0);' +
      'float r=texture2D(uTex,vUv+off).r;' +
      'float g=texture2D(uTex,vUv).g;' +
      'float b=texture2D(uTex,vUv-off).b;' +
      'gl_FragColor=vec4(r,g,b,1.0);}';
    function sh(type, src) {
      var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
    }
    var prog = null;
    var vs = sh(gl.VERTEX_SHADER, VS), fs = sh(gl.FRAGMENT_SHADER, FS);
    if (vs && fs) {
      prog = gl.createProgram();
      gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) prog = null;
    }
    if (!prog) { canvas.parentNode.removeChild(canvas); return; } /* kill switch */
    gl.useProgram(prog);
    var buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    var uRect = gl.getUniformLocation(prog, 'uRect');
    var uRes = gl.getUniformLocation(prog, 'uRes');
    var uVel = gl.getUniformLocation(prog, 'uVel');
    var uTime = gl.getUniformLocation(prog, 'uTime');
    gl.uniform1i(gl.getUniformLocation(prog, 'uTex'), 0);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

    var planes = heroes.map(function (fig) {
      var img = fig.querySelector('img');
      var tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      var p = { fig: fig, img: img, tex: tex, ready: false, visible: false, drawing: false };
      function upload() {
        try {
          gl.bindTexture(gl.TEXTURE_2D, tex);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
          p.ready = true;
        } catch (e) {}
      }
      if (img && img.complete && img.naturalWidth) upload();
      else if (img) img.addEventListener('load', upload, { once: true });
      return p;
    });
    function showImg(p) { if (p.drawing) { p.drawing = false; if (p.img) p.img.style.visibility = ''; } }
    function hideImg(p) { if (!p.drawing) { p.drawing = true; if (p.img) p.img.style.visibility = 'hidden'; } }

    var heroIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        for (var i = 0; i < planes.length; i++) {
          if (planes[i].fig === en.target) { planes[i].visible = en.isIntersecting; break; }
        }
      });
      kick();
    }, { rootMargin: '160px' });
    planes.forEach(function (p) { heroIO.observe(p.fig); });

    var running = false, vel = 0, lastSY = window.scrollY, t0 = performance.now();
    function kill() {
      running = false;
      planes.forEach(showImg);
      try { if (canvas.parentNode) canvas.parentNode.removeChild(canvas); } catch (e) {}
      window.removeEventListener('scroll', kick);
    }
    canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); kill(); }, false);
    function kick() { if (!running) { running = true; requestAnimationFrame(loop); } }
    window.addEventListener('scroll', kick, { passive: true });

    function loop(now) {
      var y = window.scrollY;
      var v = (y - lastSY); lastSY = y;
      vel += ((Math.max(-60, Math.min(60, v * 2))) - vel) * 0.1;
      var t = (now - t0) / 1000;
      var drawn = 0;
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      if (Math.abs(vel) > 3) {
        for (var i = 0; i < planes.length; i++) {
          var p = planes[i];
          if (!p.visible || !p.ready || !p.img) { showImg(p); continue; }
          var r = p.img.getBoundingClientRect();
          if (r.bottom < -60 || r.top > window.innerHeight + 60 || r.width < 2 || r.height < 2) { showImg(p); continue; }
          gl.useProgram(prog);
          gl.activeTexture(gl.TEXTURE0);
          gl.bindTexture(gl.TEXTURE_2D, p.tex);
          gl.uniform4f(uRect, r.left * DPR, r.top * DPR, r.width * DPR, r.height * DPR);
          gl.uniform2f(uRes, canvas.width, canvas.height);
          gl.uniform1f(uVel, vel);
          gl.uniform1f(uTime, t);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
          hideImg(p);
          drawn++;
        }
      } else {
        planes.forEach(showImg);
      }
      if (drawn > 0 || Math.abs(vel) > 0.4) { requestAnimationFrame(loop); }
      else { running = false; planes.forEach(showImg); }
    }
    kick(); /* one kick so first-visible planes paint even before any scroll */
  })();


  if (!hasGSAP || reduced) return; /* the rest is enhancement */

  /* ---------- headline char reveals ---------- */
  document.querySelectorAll('[data-split]').forEach(function (el) {
    if (el.closest('.hero')) return; /* hero title runs its own staged intro after the preloader — never split twice */
    var chars = KK.splitChars(el);
    gsap.set(chars, { yPercent: 115 });
    gsap.to(chars, {
      yPercent: 0, duration: 0.9, ease: 'power4.out', stagger: 0.018,
      scrollTrigger: { trigger: el, start: 'top 88%' }
    });
  });
  /* wrap split lines for mask effect */
  document.querySelectorAll('[data-split]').forEach(function (el) {
    el.style.overflow = 'hidden';
    el.querySelectorAll('.ch').forEach(function (c) { c.style.display = 'inline-block'; });
  });

  /* ---------- manifesto word scrub ---------- */
  document.querySelectorAll('[data-words]').forEach(function (el) {
    var words = KK.splitWords(el);
    gsap.to(words, {
      opacity: 1, stagger: 0.06, ease: 'none',
      scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 45%', scrub: 0.6 }
    });
  });

  /* ---------- parallax ---------- */
  document.querySelectorAll('[data-speed]').forEach(function (el) {
    var sp = parseFloat(el.getAttribute('data-speed')) || 0;
    gsap.to(el, {
      y: function () { return sp * window.innerHeight; },
      ease: 'none',
      scrollTrigger: { trigger: el.closest('section') || el, start: 'top bottom', end: 'bottom top', scrub: 1 }
    });
  });
  /* game media drift (video + fallback move together) */
  var gameMedia = document.querySelector('.game-media');
  if (gameMedia) {
    gsap.fromTo(gameMedia, { yPercent: -8 }, { yPercent: 8, ease: 'none',
      scrollTrigger: { trigger: '.game', start: 'top bottom', end: 'bottom top', scrub: 1 } });
  }

  /* ---------- scribble draw ---------- */
  document.querySelectorAll('.scribble').forEach(function (s) {
    ScrollTrigger.create({
      trigger: s, start: 'top 90%',
      onEnter: function () { s.classList.add('drawn'); }
    });
  });

  /* ---------- hero intro (after preloader) ---------- */
  var heroChars = [];
  document.querySelectorAll('.hero [data-split]').forEach(function (el) {
    heroChars = heroChars.concat(KK.splitChars(el));
  });
  gsap.set(heroChars, { yPercent: 115 });
  gsap.set('.polaroid', { scale: 0, rotation: '+=12' });
  gsap.set(['.hero-card', '.scroll-cue', '.hero .eyebrow'], { opacity: 0, y: 24 });
  window.addEventListener('kk:ready', function () {
    var tl = gsap.timeline({ defaults: { ease: 'power4.out' } });
    tl.to('.hero .eyebrow', { opacity: 1, y: 0, duration: .8 })
      .to(heroChars, { yPercent: 0, duration: 1.1, stagger: 0.03 }, '-=0.5')
      .to('.polaroid', { scale: 1, rotation: '-=12', duration: 1, stagger: 0.12, ease: 'back.out(1.6)' }, '-=0.7')
      .to(['.hero-card', '.scroll-cue'], { opacity: 1, y: 0, duration: .8, stagger: .1 }, '-=0.6');
    document.querySelector('.scribble-hero').classList.add('drawn');
  });

  /* ---------- magnetic buttons (fine pointers) ---------- */
  if (window.matchMedia('(pointer: fine)').matches) {
    document.querySelectorAll('.roll-btn').forEach(function (btn) {
      btn.addEventListener('mousemove', function (e) {
        var r = btn.getBoundingClientRect();
        gsap.to(btn, { x: (e.clientX - r.left - r.width / 2) * 0.25,
                       y: (e.clientY - r.top - r.height / 2) * 0.35, duration: 0.4 });
      });
      btn.addEventListener('mouseleave', function () {
        gsap.to(btn, { x: 0, y: 0, duration: 0.6, ease: 'elastic.out(1,0.4)' });
      });
    });
  }

  /* ---------- hero flow-field canvas (wind trails, gold on cream) ---------- */
  (function () {
    var canvas = document.getElementById('flow');
    if (!canvas) return;
    try {
      var ctx = canvas.getContext('2d');
      var W, H, parts = [];
      var N = window.innerWidth < 700 ? 42 : 110;
      function size() {
        var r = canvas.parentElement.getBoundingClientRect();
        W = canvas.width = r.width; H = canvas.height = r.height;
      }
      size(); window.addEventListener('resize', size);
      function flow(x, y, t) {
        return Math.sin(x * 0.004 + t * 0.0006) + Math.cos(y * 0.005 - t * 0.0004);
      }
      function spawn() {
        return { x: Math.random() * W, y: Math.random() * H,
                 px: 0, py: 0, life: 0, max: 120 + Math.random() * 160,
                 w: 0.6 + Math.random() * 1.4 };
      }
      for (var i = 0; i < N; i++) { var p = spawn(); p.life = Math.random() * p.max; parts.push(p); }
      var t0 = performance.now();
      (function draw(now) {
        var t = now - t0;
        ctx.clearRect(0, 0, W, H);
        for (var j = 0; j < parts.length; j++) {
          var q = parts[j];
          q.px = q.x; q.py = q.y;
          var a = flow(q.x, q.y, t) * Math.PI;
          q.x += Math.cos(a) * 1.1; q.y += Math.sin(a) * 1.1;
          q.life++;
          if (q.life > q.max || q.x < -20 || q.x > W + 20 || q.y < -20 || q.y > H + 20) {
            parts[j] = spawn(); continue;
          }
          var fade = Math.sin((q.life / q.max) * Math.PI);
          ctx.strokeStyle = 'rgba(190,140,0,' + (0.24 * fade).toFixed(3) + ')';
          ctx.lineWidth = q.w;
          ctx.beginPath(); ctx.moveTo(q.px, q.py); ctx.lineTo(q.x, q.y); ctx.stroke();
        }
        requestAnimationFrame(draw);
      })(t0);
    } catch (e) { /* canvas is decoration; never break the page */ }
  })();


  /* refresh triggers once assets settle */
  window.addEventListener('load', function () { try { ScrollTrigger.refresh(); } catch (e) {} });
})();
