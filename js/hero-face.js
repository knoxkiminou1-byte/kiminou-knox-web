/* KIMINOU KNOX — hero particle character.
   Thousands of 2D-canvas particles fly in and build his chest-up pixel
   portrait (Megamind-style), exactly like his picture — super big on the hero,
   words over / beside it. The character waves hi, freezes at the peak — then
   the audience can touch it: tap cycles explode / vortex / wave, drag spins
   it in 3D. No instruction pill anywhere; the toy invites touch by being
   touchable. 2D canvas by design: keeps the site's single-WebGL-context
   rule intact. */
(function () {
  'use strict';
  var stage = document.getElementById('faceStage');
  var canvas = document.getElementById('faceCanvas');
  var still = document.getElementById('faceStill');
  var replayBtn = document.getElementById('faceReplay');
  if (!stage || !canvas) return;
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ctx = canvas.getContext('2d');
  var P = [];            // particles
  var W = 0, H = 0, DPR = 1, CX = 0, CY = 0, UNIT = 0, CELL = 1;
  var phase = 'idle';    // idle | assemble | wave | freeze | play
  var phaseT = 0, running = false, started = false, visible = true;
  var playT = 0;                 // time since 'play' began (arm lowers after the freeze)
  var figW = 1, figS = 1;        // figure width / height on stage, set by build()
  var rx = 0, ry = 0, trx = 0, try_ = 0;   // rotation, current + target
  var effect = 'idle', effectT = 0;         // idle | explode | vortex | wavefx | reform
  var cycle = ['explode', 'vortex', 'wavefx'], cycleI = 0;
  var floatT = 0;


  function size() {
    var r = stage.getBoundingClientRect();
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = Math.max(1, Math.round(r.width)); H = Math.max(1, Math.round(r.height));
    canvas.width = Math.round(W * DPR); canvas.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    CX = W / 2; CY = H / 2; UNIT = Math.min(W, H);
  }

  function build(src) {
    var coarse = (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) || W < 480;
    var SW = coarse ? 80 : 112;
    var SH = Math.max(1, Math.round(SW * src.height / src.width)); // keep source aspect: bust crop
    var off = document.createElement('canvas');
    off.width = SW; off.height = SH;
    var octx = off.getContext('2d', { willReadFrequently: true });
    octx.imageSmoothingEnabled = true; // minification filters: highlights blend instead of speckling
    octx.drawImage(src, 0, 0, SW, SH);
    var data;
    try { data = octx.getImageData(0, 0, SW, SH).data; }
    catch (e) { return false; }
    var S = H * 0.94, half = S / 2;      // fit the full figure by height
    var figW_ = S * (SW / SH);           // figure width on stage
    CELL = figW_ / SW;
    figW = figW_; figS = S;
    P = [];
    for (var y = 0; y < SH; y++) {
      for (var x = 0; x < SW; x++) {
        var i = (y * SW + x) * 4;
        if (data[i + 3] < 128) continue;
        var tx = (x / (SW - 1) - 0.5) * figW_;
        var ty = (y / (SH - 1) - 0.5) * S;
        // normalized bust coords (0..1) for joint math
        var nx = x / (SW - 1), ny = y / (SH - 1);
        // genuine wave: segment the character's right arm (viewer's left)
        // upper = sleeve, fore = forearm + hand; joints below in normalized bust space
        // (regions include the dark pixel-art outline so no edge columns are left behind)
        var arm = (nx >= 0.075 && nx <= 0.315 && ny >= 0.440 && ny < 0.650) ? 1
                : (nx >= 0.085 && nx <= 0.270 && ny >= 0.640) ? 2 : 0;
        // scattered start: random shell (sized to the tall stage)
        var th = Math.random() * Math.PI * 2, ph = Math.acos(2 * Math.random() - 1);
        var R = H * (0.55 + Math.random() * 0.6);
        P.push({
          tx: tx, ty: ty, nx: nx, ny: ny, arm: arm,
          ax: tx, ay: ty, // posed target (wave); defaults to the portrait target
          x: R * Math.sin(ph) * Math.cos(th), y: R * Math.sin(ph) * Math.sin(th), z: R * Math.cos(ph),
          vx: 0, vy: 0, vz: 0,
          delay: (y / SH) * 0.6 + Math.random() * 0.15, // build head-first, down to the boots
          c: 'rgb(' + data[i] + ',' + data[i + 1] + ',' + data[i + 2] + ')',
          s: 0.85 + Math.random() * 0.35
        });
      }
    }
    return P.length > 200;
  }

  function easeIO(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

  // Genuine wave: two-joint arm animation (shoulder raise + elbow oscillation).
  // Joints in normalized bust coords (y down). Shoulder S, elbow E.
  var SH_J = { x: 0.183, y: 0.500 }, EL_J = { x: 0.163, y: 0.621 };
  var RAISE = 120 * Math.PI / 180, WAVAMP = 22 * Math.PI / 180;
  function waveAngles() {
    // returns {A, B}: shoulder raise A, elbow wave B (radians)
    var A = 0, B = 0;
    if (phase === 'wave') {
      var t = phaseT;
      if (t < 0.6) A = RAISE * easeIO(t / 0.6);                    // raise the arm
      else if (t < 1.9) { A = RAISE; B = Math.sin((t - 0.6) * Math.PI * 5) * WAVAMP; } // wave hi
      else { A = RAISE; B = Math.sin(1.3 * Math.PI * 5) * WAVAMP * Math.max(0, 1 - (t - 1.9) / 0.4); }
    } else if (phase === 'freeze') { A = RAISE; B = 0; }           // hold the high wave
    else if (phase === 'play' && playT < 1.2) { A = RAISE * (1 - easeIO(playT / 1.2)); } // arm settles
    else if (effect === 'wavefx') {
      var e = effectT;
      if (e < 0.4) A = RAISE * easeIO(e / 0.4);
      else if (e < 1.6) { A = RAISE; B = Math.sin((e - 0.4) * Math.PI * 5) * WAVAMP; }
      else A = RAISE * (1 - easeIO(Math.min(1, (e - 1.6) / 0.6)));
    }
    return { A: A, B: B };
  }
  function poseArm(A, B) {
    // rotate arm particles around shoulder (and elbow for forearm+hand), write posed targets
    var cA = Math.cos(A), sA = Math.sin(A), cB = Math.cos(B), sB = Math.sin(B);
    var Epx = (EL_J.x - SH_J.x) * cA - (EL_J.y - SH_J.y) * sA + SH_J.x;
    var Epy = (EL_J.x - SH_J.x) * sA + (EL_J.y - SH_J.y) * cA + SH_J.y;
    for (var i = 0; i < P.length; i++) {
      var p = P[i];
      if (!p.arm) continue;
      var px = p.nx - SH_J.x, py = p.ny - SH_J.y;
      var qx = px * cA - py * sA + SH_J.x, qy = px * sA + py * cA + SH_J.y;
      if (p.arm === 2) {
        var fx = qx - Epx, fy = qy - Epy;
        qx = fx * cB - fy * sB + Epx; qy = fx * sB + fy * cB + Epy;
      }
      p.ax = (qx - 0.5) * figW; p.ay = (qy - 0.5) * figS;
    }
  }

  var cosY = 1, sinY = 0, cosX = 1, sinX = 0; // set once per frame in draw()
  function rot(px, py, pz, out) {
    // rotate around center: ry then rx (trig precomputed per frame)
    var x1 = px * cosY + pz * sinY, z1 = -px * sinY + pz * cosY;
    var y1 = py * cosX - z1 * sinX, z2 = py * sinX + z1 * cosX;
    var f = 900, sc = f / (f + z2 + 300);
    out.x = CX + x1 * sc; out.y = CY + y1 * sc; out.s = sc;
  }
  var tmp = { x: 0, y: 0, s: 1 };

  function draw(now) {
    ctx.clearRect(0, 0, W, H);
    cosY = Math.cos(ry); sinY = Math.sin(ry); cosX = Math.cos(rx); sinX = Math.sin(rx);
    for (var i = 0; i < P.length; i++) {
      var p = P[i];
      tmp.x = 0;
      rot(p.x, p.y, p.z, tmp);
      var sz = Math.max(0.6, CELL * p.s * tmp.s);
      ctx.fillStyle = p.c;
      ctx.fillRect(tmp.x - sz / 2, tmp.y - sz / 2, sz, sz);
    }
  }

  function stepAssemble(dt) {
    phaseT += dt;
    var done = true;
    for (var i = 0; i < P.length; i++) {
      var p = P[i];
      var lt = (phaseT - p.delay) / 2.4;
      if (lt < 1) done = false;
      var k = easeIO(Math.min(Math.max(lt, 0), 1));
      // start pos stored implicitly: lerp from scattered (kept in x,y,z initial) — we morph x,y,z toward tx,ty,0
      p.x += (p.tx - p.x) * Math.min(1, dt * 3 * k + (k >= 1 ? 1 : 0));
      p.y += (p.ty - p.y) * Math.min(1, dt * 3 * k + (k >= 1 ? 1 : 0));
      p.z += (0 - p.z) * Math.min(1, dt * 3 * k + (k >= 1 ? 1 : 0));
      if (k >= 1) { p.x = p.tx; p.y = p.ty; p.z = 0; }
    }
    if (done || phaseT > 3.6) { phase = 'wave'; phaseT = 0; }
  }

  function physics(dt) {
    // gentle idle float + springs toward targets; effects override velocities
    floatT += dt;
    var waving = (phase === 'wave' || phase === 'freeze' || effect === 'wavefx' ||
                  (phase === 'play' && playT < 1.2));
    var wa = waving ? waveAngles() : null;
    if (wa && (wa.A !== 0 || wa.B !== 0)) poseArm(wa.A, wa.B);
    var k = 0.055, d = 0.90;
    for (var i = 0; i < P.length; i++) {
      var p = P[i];
      if (effect === 'explode') {
        p.vy += H * 0.008 * dt; // gentle downward drift, not a freefall
        p.vx *= 0.95; p.vy *= 0.95; p.vz *= 0.95; // hard brake: bloom hangs, then reforms
      } else if (effect === 'vortex') {
        // gather-and-spin: particles spiral inward while rotating, then release
        var dx = p.x - 0, dy = p.y - 0;
        var dist = Math.sqrt(dx * dx + dy * dy) + 1;
        var tang = H * 0.4 * dt, inward = 1.2 * dt;
        p.vx += (-dy / dist) * tang - dx * inward;
        p.vy += (dx / dist) * tang - dy * inward;
        p.vx *= 0.94; p.vy *= 0.94;
      } else if (wa && p.arm && (wa.A !== 0 || wa.B !== 0)) {
        // genuine wave: arm particles track the joint-posed targets tightly
        p.vx += (p.ax - p.x) * 0.22; p.vy += (p.ay - p.y) * 0.22; p.vz += (0 - p.z) * 0.22;
        p.vx *= 0.62; p.vy *= 0.62; p.vz *= 0.62;
      } else {
        var bx = p.tx, by = p.ty + Math.sin(floatT * 1.6 + p.tx * 0.02) * H * 0.004;
        p.vx += (bx - p.x) * k; p.vy += (by - p.y) * k; p.vz += (0 - p.z) * k;
        p.vx *= d; p.vy *= d; p.vz *= d;
      }
      p.x += p.vx * 60 * dt; p.y += p.vy * 60 * dt; p.z += p.vz * 60 * dt;
    }
    if (effect === 'explode' && effectT > 1.35) { effect = 'idle'; }
    if (effect === 'vortex' && effectT > 1.7) { effect = 'idle'; }
    if (effect === 'wavefx' && effectT > 2.2) { effect = 'idle'; }
  }

  function trigger() {
    if (phase !== 'play') return;
    if (reduced) { // gentle pulse only
      trx = 0.14; try_ = -0.14;
      setTimeout(function () { trx = 0; try_ = 0; }, 600);
      return;
    }
    var fx = cycle[cycleI % cycle.length]; cycleI++;
    effect = fx; effectT = 0;
    if (fx === 'explode') {
      // contained burst: fast bloom that stalls inside the frame, then springs home
      for (var i = 0; i < P.length; i++) {
        var p = P[i];
        var dx = p.x, dy = p.y, dz = p.z;
        var dist = Math.sqrt(dx * dx + dy * dy + dz * dz) + 1;
        var sp = H * (0.008 + Math.random() * 0.014); // px/frame: bloom, not escape
        p.vx = dx / dist * sp; p.vy = dy / dist * sp - H * 0.008; p.vz = dz / dist * sp;
      }
    } else if (fx === 'vortex') { }
    else { }
  }

  // pointer: drag rotates, tap triggers
  var pdown = null;
  stage.addEventListener('pointerdown', function (e) {
    pdown = { x: e.clientX, y: e.clientY, t: performance.now(), moved: false };
    stage.setPointerCapture && stage.setPointerCapture(e.pointerId);
  });
  stage.addEventListener('pointermove', function (e) {
    if (!pdown) return;
    var dx = e.clientX - pdown.x, dy = e.clientY - pdown.y;
    if (Math.abs(dx) + Math.abs(dy) > 8) pdown.moved = true;
    if (pdown.moved && phase === 'play') {
      try_ = Math.max(-0.9, Math.min(0.9, try_ + dx * 0.004));
      trx = Math.max(-0.9, Math.min(0.9, trx + dy * 0.004));
      pdown.x = e.clientX; pdown.y = e.clientY;
    }
  });
  function pend(e) {
    if (!pdown) return;
    var quick = performance.now() - pdown.t < 350;
    if (!pdown.moved && quick) trigger();
    pdown = null;
  }
  stage.addEventListener('pointerup', pend);
  stage.addEventListener('pointercancel', function () { pdown = null; });

  if (replayBtn) replayBtn.addEventListener('click', function (e) {
    e.stopPropagation(); startIntro();
  });

  var last = 0;
  function frame(now) {
    if (!running) return;
    requestAnimationFrame(frame);
    if (!visible) { last = now; return; }
    var dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    // ease rotation toward target
    rx += (trx - rx) * Math.min(1, dt * 8);
    ry += (try_ - ry) * Math.min(1, dt * 8);
    if (!reduced) {
      if (phase === 'assemble') stepAssemble(dt);
      else if (phase === 'wave') {
        phaseT += dt; physics(dt); // joint wave runs on the physics loop
        if (phaseT > 2.3) { phase = 'freeze'; phaseT = 0; }
      }
      else if (phase === 'freeze') {
        phaseT += dt; physics(dt); // hold the high-wave pose
        if (phaseT > 0.8) {
          phase = 'play'; effect = 'idle'; playT = 0;

          if (replayBtn) replayBtn.hidden = false;
        }
      }
      else if (phase === 'play') { effectT += dt; playT += dt; physics(dt); }
    } else {
      if (phase === 'play') physics(dt * 0.3);
    }
    draw(now);
  }

  function startIntro() {
    // reset to scattered, replay the sequence
    for (var i = 0; i < P.length; i++) {
      var p = P[i];
      var th = Math.random() * Math.PI * 2, ph = Math.acos(2 * Math.random() - 1);
      var R = H * (0.55 + Math.random() * 0.6);
      p.x = R * Math.sin(ph) * Math.cos(th); p.y = R * Math.sin(ph) * Math.sin(th); p.z = R * Math.cos(ph);
      p.vx = p.vy = p.vz = 0;
    }
    rx = ry = trx = try_ = 0; effect = 'idle'; cycleI = 0;
    phase = reduced ? 'play' : 'assemble'; phaseT = 0;
    playT = reduced ? 99 : 0; // reduced: portrait holds still, no arm raise
    if (replayBtn) replayBtn.hidden = true;

    if (reduced) {
      for (var j = 0; j < P.length; j++) { P[j].x = P[j].tx; P[j].y = P[j].ty; P[j].z = 0; }
      if (replayBtn) replayBtn.hidden = false;
    }
  }

  function boot() {
    if (started) return; started = true;
    size();
    var img = new Image();
    img.onload = function () {
      if (!build(img)) { if (still) still.hidden = false; canvas.style.display = 'none'; return; }
      window.addEventListener('resize', size);
      startIntro();
      running = true;
      requestAnimationFrame(function (n) { last = n; frame(n); });
    };
    img.onerror = function () { if (still) still.hidden = false; canvas.style.display = 'none'; };
    img.src = 'assets/lab/avatar-bust.png';
  }

  // pause offscreen
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      es.forEach(function (en) { visible = en.isIntersecting; });
    }, { threshold: 0.05 }).observe(stage);
  }

  var readyFired = !!window.__kkReady;
  if (readyFired) boot();
  else window.addEventListener('kk:ready', function () { readyFired = true; boot(); });
  setTimeout(function () { if (!readyFired) boot(); }, 4000); // never wait forever
})();
