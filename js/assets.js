/* KIMINOU KNOX — instruments: four original interactive assets.
   DOM / canvas-2D / inline SVG only. No new WebGL contexts.
   Each asset ships a useful static state with no JavaScript,
   and settles into a readable end state under reduced motion. */
(function () {
  'use strict';
  var KK = window.KK || {};
  var reduced = KK.reducedMotion;
  var finePointer = KK.finePointer;

  /* ============ 1 · PUZZLE-PIECE HERO (canvas 2D) ============
     6x4 tiles share one source image. Fast scrolling scatters
     them with spring physics; tap/click bursts them; the button
     toggles SCATTER/REFORM for keyboard and touch users. */
  (function () {
    var stage = document.getElementById('puzzleStage');
    var btn = document.getElementById('puzzleBtn');
    if (!stage) return;
    var img = stage.querySelector('.puzzle-fallback');
    if (!img || reduced) return; /* static image stays */
    if (btn) btn.style.display = ''; /* visible once interactive */

    var COLS = 6, ROWS = 4;
    var canvas, ctx, off, tiles = [];
    var cw = 0, ch = 0, dw = 0, dh = 0, dpr = 1;
    var running = false, inView = false, lastScatter = 0, displaced = false;

    function init() {
      if (canvas) return;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas = document.createElement('canvas');
      canvas.className = 'puzzle-canvas';
      canvas.setAttribute('role', 'img');
      canvas.setAttribute('aria-label', 'Interactive artwork: a basketball whose seams unwind into book pages. Scroll fast or tap to scatter the pieces; they always reform.');
      stage.appendChild(canvas);
      ctx = canvas.getContext('2d');
      off = document.createElement('canvas');
      off.width = img.naturalWidth; off.height = img.naturalHeight;
      off.getContext('2d').drawImage(img, 0, 0);
      img.style.display = 'none';
      size();
      buildTiles();
      drawStatic();
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (en) {
          inView = en[0].isIntersecting;
        }, { rootMargin: '120px' }).observe(stage);
      } else { inView = true; }
      bind();
    }

    function size() {
      var r = stage.getBoundingClientRect();
      cw = Math.max(1, Math.round(r.width)); ch = Math.max(1, Math.round(r.width * 10 / 16));
      canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      dw = cw / COLS; dh = ch / ROWS;
    }

    function buildTiles() {
      tiles = [];
      var tw = off.width / COLS, th = off.height / ROWS;
      for (var r = 0; r < ROWS; r++) {
        for (var c = 0; c < COLS; c++) {
          tiles.push({
            sx: c * tw, sy: r * th, tw: tw, th: th, c: c, r: r,
            x: 0, y: 0, vx: 0, vy: 0, rot: 0, vr: 0,
            cx: (c + 0.5) / COLS - 0.5, cy: (r + 0.5) / ROWS - 0.5
          });
        }
      }
    }

    function drawStatic() {
      ctx.fillStyle = '#0c0f00'; ctx.fillRect(0, 0, cw, ch);
      ctx.drawImage(off, 0, 0, cw, ch);
    }

    function scatter(power) {
      var now = performance.now();
      if (now - lastScatter < 110) return;
      lastScatter = now;
      displaced = true;
      updateBtn();
      for (var i = 0; i < tiles.length; i++) {
        var t = tiles[i];
        var ang = Math.atan2(t.cy, t.cx) + (Math.random() - 0.5) * 1.4;
        var sp = power * (0.4 + Math.random() * 0.9);
        t.vx += Math.cos(ang) * sp;
        t.vy += Math.sin(ang) * sp;
        t.vr += (Math.random() - 0.5) * 0.22 * (power / 10);
      }
      kick();
    }

    function reform() {
      for (var i = 0; i < tiles.length; i++) {
        var t = tiles[i];
        t.vx *= 0.25; t.vy *= 0.25; t.vr *= 0.25;
      }
      kick();
    }

    function updateBtn() {
      if (btn) btn.querySelectorAll('span').forEach(function (s) { s.textContent = displaced ? 'REFORM' : 'SCATTER'; });
    }

    function frame() {
      var settled = true;
      ctx.fillStyle = '#0c0f00'; ctx.fillRect(0, 0, cw, ch);
      for (var i = 0; i < tiles.length; i++) {
        var t = tiles[i];
        t.vx = (t.vx - t.x * 0.045) * 0.90;
        t.vy = (t.vy - t.y * 0.045) * 0.90;
        t.vr = (t.vr - t.rot * 0.045) * 0.90;
        t.x += t.vx; t.y += t.vy; t.rot += t.vr;
        if (Math.abs(t.x) > 0.4 || Math.abs(t.vx) > 0.15 || Math.abs(t.rot) > 0.004) { settled = false; }
        else if (t.x !== 0 || t.y !== 0 || t.rot !== 0) { t.x = t.y = t.vx = t.vy = t.rot = t.vr = 0; }
        ctx.save();
        ctx.translate((t.c + 0.5) * dw + t.x, (t.r + 0.5) * dh + t.y);
        ctx.rotate(t.rot);
        ctx.drawImage(off, t.sx, t.sy, t.tw, t.th, -dw / 2, -dh / 2, dw, dh);
        if (Math.abs(t.x) + Math.abs(t.y) > 5) {
          ctx.strokeStyle = 'rgba(255,196,0,0.55)'; ctx.lineWidth = 2;
          ctx.strokeRect(-dw / 2, -dh / 2, dw, dh);
        }
        ctx.restore();
      }
      if (settled) {
        displaced = false; updateBtn(); drawStatic(); running = false; return;
      }
      requestAnimationFrame(frame);
    }

    function kick() { if (!running) { running = true; requestAnimationFrame(frame); } }

    function bind() {
      var lastY = window.scrollY;
      window.addEventListener('scroll', function () {
        if (!inView) { lastY = window.scrollY; return; }
        var y = window.scrollY, v = y - lastY;
        lastY = y;
        var av = Math.abs(v);
        if (av > 26) scatter(Math.min(6 + av * 0.1, 17));
      }, { passive: true });
      stage.addEventListener('click', function () { scatter(16); });
      if (btn) btn.addEventListener('click', function (e) {
        e.stopPropagation();
        if (displaced) reform(); else scatter(17);
      });
      var rt = null;
      window.addEventListener('resize', function () {
        clearTimeout(rt);
        rt = setTimeout(function () { size(); if (!running) drawStatic(); }, 250);
      });
    }

    if (img.complete && img.naturalWidth) init();
    else img.addEventListener('load', init, { once: true });
  })();

  /* ============ 2 · PARALLAX DEPTH (3 original layers) ============
     Fine pointers: layers follow the pointer (max ~12px on the
     foreground). Coarse pointers: scroll progress shifts layers. */
  (function () {
    var stage = document.getElementById('depthStage');
    if (!stage || reduced) return;
    var layers = stage.querySelectorAll('.depth-layer');
    if (!layers.length) return;
    var max = [4, 8, 12];
    var tx = 0, ty = 0, cx = 0, cy = 0, running = false;

    function apply() {
      for (var i = 0; i < layers.length; i++) {
        layers[i].style.transform =
          'translate3d(' + (cx * max[i]).toFixed(2) + 'px,' + (cy * max[i]).toFixed(2) + 'px,0) scale(1.07)';
      }
    }
    function loop() {
      cx += (tx - cx) * 0.085; cy += (ty - cy) * 0.085;
      apply();
      if (Math.abs(tx - cx) > 0.0008 || Math.abs(ty - cy) > 0.0008) requestAnimationFrame(loop);
      else running = false;
    }
    function kick() { if (!running) { running = true; requestAnimationFrame(loop); } }

    if (finePointer) {
      stage.addEventListener('pointermove', function (e) {
        var r = stage.getBoundingClientRect();
        tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
        ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
        kick();
      });
      stage.addEventListener('pointerleave', function () { tx = 0; ty = 0; kick(); });
    } else {
      var inView = false;
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (en) { inView = en[0].isIntersecting; }).observe(stage);
      } else { inView = true; }
      window.addEventListener('scroll', function () {
        if (!inView) return;
        var r = stage.getBoundingClientRect();
        var p = (r.top + r.height / 2 - window.innerHeight / 2) / window.innerHeight;
        tx = 0; ty = Math.max(-1, Math.min(1, -p * 2)) * 0.85;
        kick();
      }, { passive: true });
    }
  })();

  /* ============ 3 · INTERACTIVE BOOK FAN ============
     Spines are derived from the real .book catalog elements —
     no duplicated records. Selecting a spine activates the
     matching original .book element, opening the existing modal. */
  (function () {
    var fan = document.getElementById('bookFan');
    if (!fan) return;
    var books = Array.prototype.slice.call(document.querySelectorAll('.book'));
    if (!books.length) return;
    var prev = document.getElementById('fanPrev');
    var next = document.getElementById('fanNext');
    var caption = document.getElementById('fanCaption');
    var N = books.length, active = 0;
    var spines = [];

    books.forEach(function (book, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'spine';
      var title = book.getAttribute('data-title') || ('Book ' + (i + 1));
      b.setAttribute('aria-label', 'Open book details: ' + title);
      var ang = N === 1 ? 0 : (i - (N - 1) / 2) * (108 / (N - 1));
      b.style.setProperty('--a', ang.toFixed(1));
      b.style.zIndex = String(10 + i);

      var coverWrap = document.createElement('span');
      coverWrap.className = 'spine-cover';
      if (book.getAttribute('data-cover-type') === 'real') {
        var im = document.createElement('img');
        im.src = book.getAttribute('data-cover-src') || '';
        im.alt = '';
        im.loading = 'lazy'; im.decoding = 'async';
        coverWrap.appendChild(im);
      } else {
        var card = book.querySelector('.cover');
        if (card) coverWrap.innerHTML = card.outerHTML;
      }
      var t = document.createElement('span');
      t.className = 'spine-title';
      t.textContent = title;
      b.appendChild(coverWrap);
      b.appendChild(t);

      b.addEventListener('click', function () {
        setActive(i);
        book.click(); /* reuse the catalog's own modal path */
      });
      b.addEventListener('mouseenter', function () { if (!reduced) setActive(i); });
      b.addEventListener('focus', function () { setActive(i); });
      fan.appendChild(b);
      spines.push(b);
    });

    function pad(n) { return ('0' + n).slice(-2); }
    function setActive(i) {
      active = ((i % N) + N) % N;
      spines.forEach(function (s, j) {
        var on = j === active;
        s.classList.toggle('active', on);
        if (on) s.setAttribute('aria-current', 'true');
        else s.removeAttribute('aria-current');
      });
      if (caption) caption.textContent = pad(active + 1) + ' / ' + pad(N) + ' — ' +
        (books[active].getAttribute('data-title') || '').toUpperCase();
    }
    function step(d) {
      setActive(active + d);
      try { spines[active].focus({ preventScroll: true }); } catch (e) {}
    }

    /* fan-out on first scroll into view; static arc under reduced motion */
    function fanOut() { fan.classList.add('fanned'); }
    if (reduced) { fanOut(); }
    else if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (en) {
        if (en[0].isIntersecting) { fanOut(); io.disconnect(); }
      }, { threshold: 0.25 });
      io.observe(fan);
    } else { fanOut(); }

    /* hover widens the fan (fine pointers only, never the only control) */
    if (finePointer && !reduced) {
      fan.addEventListener('mouseenter', function () { fan.classList.add('fanned-wide'); });
      fan.addEventListener('mouseleave', function () { fan.classList.remove('fanned-wide'); });
    }

    if (prev) prev.addEventListener('click', function () { step(-1); });
    if (next) next.addEventListener('click', function () { step(1); });
    fan.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
    });

    setActive(0);
  })();

  /* ============ 4 · ANIMATED COURT/BOOK SVG ============
     Fully drawn by default (no-JS, reduced motion). With JS the
     draw-in plays on scroll into view; the replay button reruns it. */
  (function () {
    var svg = document.getElementById('courtSvg');
    var replay = document.getElementById('courtReplay');
    if (!svg) return;
    if (reduced) { svg.classList.add('drawn'); if (replay) replay.style.display = 'none'; return; }

    function draw() {
      svg.classList.remove('drawn');
      void svg.getBoundingClientRect(); /* reflow so the animation restarts */
      svg.classList.add('drawn');
    }
    svg.classList.remove('drawn');
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (en) {
        if (en[0].isIntersecting) { draw(); io.disconnect(); }
      }, { threshold: 0.3 });
      io.observe(svg);
    } else { draw(); }
    if (replay) replay.addEventListener('click', draw);
  })();
})();
