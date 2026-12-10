/* ================= V5 PREMIUM JS — own vanilla code =================
   Casberry-style particle field, spotlight cards, morphing headline
   word, magnetic buttons, scramble chamber tags, distinct tap sounds.
   Everything degrades quietly: reduced motion = static page. */
(function () {
  'use strict';
  var RM = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var FINE = !!(window.matchMedia && window.matchMedia('(pointer: fine)').matches);
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }
  function snd(name) {
    if (window.AudioSys) { AudioSys.unlock(); if (AudioSys[name]) AudioSys[name](); }
  }

  /* ---------- Casberry-style particle field (own 2D canvas) ----------
     Silver -> electric-blue points drifting on pearl, three depth
     layers, pointer parallax, pauses offscreen / hidden tab. */
  (function particles() {
    var cv = document.getElementById('particles');
    if (!cv) return;
    var ctx = cv.getContext('2d');
    if (!ctx) return;
    var W = 0, H = 0, pts = [], raf = 0, running = false;
    var px = 0.5, py = 0.5, tx = 0.5, ty = 0.5, scrollY0 = window.scrollY || 0;

    function build() {
      var dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      W = window.innerWidth; H = window.innerHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var mobile = W < 720;
      var count = mobile ? 2500 : 6000;
      pts = new Array(count);
      for (var i = 0; i < count; i++) {
        var depth = Math.random();               /* 0 far .. 1 near */
        var blue = Math.random() < 0.42;
        pts[i] = {
          x: Math.random() * W,
          y: Math.random() * H,
          r: 0.35 + depth * 0.95,
          d: 0.25 + depth * 0.75,
          vx: (Math.random() - 0.5) * 0.10,
          vy: -(0.04 + Math.random() * 0.16) * (0.4 + depth),
          tw: Math.random() * Math.PI * 2,
          c: blue ? '22,104,255' : (Math.random() < 0.65 ? '125,150,190' : '25,182,255'),
          a: 0.03 + depth * 0.13
        };
      }
    }
    function draw(t) {
      ctx.clearRect(0, 0, W, H);
      px += (tx - px) * 0.045; py += (ty - py) * 0.045;
      var ox = (px - 0.5), oy = (py - 0.5);
      var sy = (window.scrollY || 0) - scrollY0;
      for (var i = 0; i < pts.length; i++) {
        var p = pts[i];
        p.x += p.vx; p.y += p.vy;
        if (p.y < -4) { p.y = H + 4; p.x = Math.random() * W; }
        if (p.x < -4) p.x = W + 4; else if (p.x > W + 4) p.x = -4;
        var tw = 0.72 + 0.28 * Math.sin(t * 0.0016 + p.tw);
        var dx = p.x - ox * 34 * p.d;
        var dy = p.y - oy * 26 * p.d - (sy * 0.03 * p.d % H);
        if (dy < -4) dy += H; else if (dy > H + 4) dy -= H;
        ctx.beginPath();
        ctx.arc(dx, dy, p.r, 0, 6.2832);
        ctx.fillStyle = 'rgba(' + p.c + ',' + (p.a * tw).toFixed(3) + ')';
        ctx.fill();
      }
    }
    function loop(t) {
      if (!running) return;
      draw(t || 0);
      raf = requestAnimationFrame(loop);
    }
    function start() { if (!running && !RM && !document.hidden) { running = true; raf = requestAnimationFrame(loop); } }
    function stop() { running = false; if (raf) cancelAnimationFrame(raf); }

    build();
    if (RM) { draw(0); return; }                 /* one static frame */
    window.addEventListener('pointermove', function (e) {
      tx = e.clientX / Math.max(1, W); ty = e.clientY / Math.max(1, H);
    }, { passive: true });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) stop(); else start();
    });
    /* the fixed canvas is always "on screen"; pause only when hidden.
       (IntersectionObserver kept for symmetry with the GPU panels.) */
    var resizeT = 0;
    window.addEventListener('resize', function () {
      clearTimeout(resizeT);
      resizeT = setTimeout(function () { build(); if (!running) draw(0); }, 180);
    });
    start();
    window.__V5particles = { count: function () { return pts.length; }, running: function () { return running; } };
  })();

  /* ---------- Spotlight glow cards ---------- */
  $$('.spot').forEach(function (card) {
    function move(e) {
      var r = card.getBoundingClientRect();
      card.style.setProperty('--sx', ((e.clientX - r.left) / r.width * 100) + '%');
      card.style.setProperty('--sy', ((e.clientY - r.top) / r.height * 100) + '%');
      card.classList.add('spot-on');
    }
    card.addEventListener('pointermove', move, { passive: true });
    card.addEventListener('pointerdown', move, { passive: true });
    card.addEventListener('pointerleave', function () { card.classList.remove('spot-on'); }, { passive: true });
  });

  /* ---------- Morphing headline word ---------- */
  (function morph() {
    var el = document.querySelector('.morph-word');
    if (!el || RM) return;
    var inner = el.querySelector('.mw-in');
    var words = ['websites', 'stores', 'systems', 'brands'];
    var i = 0;
    /* fixed slot = widest word, centred: never clips, never shifts layout */
    function fit() {
      var cs = getComputedStyle(el);
      var c = document.createElement('canvas').getContext('2d');
      c.font = cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
      var w = 0;
      words.forEach(function (word) { w = Math.max(w, c.measureText(word).width); });
      el.style.width = Math.ceil(w + 4) + 'px';
    }
    fit();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
    window.addEventListener('resize', fit);
    setInterval(function () {
      if (document.hidden) return;
      el.classList.add('mw-out');
      setTimeout(function () {
        i = (i + 1) % words.length;
        inner.textContent = words[i];
        el.classList.remove('mw-out');
        el.classList.add('mw-in-anim');
        setTimeout(function () { el.classList.remove('mw-in-anim'); }, 480);
      }, 210);
    }, 2600);
  })();

  /* ---------- Magnetic primary buttons (desktop pointer only) ---------- */
  if (FINE && !RM) {
    $$('.magnetic').forEach(function (btn) {
      btn.addEventListener('pointermove', function (e) {
        var r = btn.getBoundingClientRect();
        var dx = e.clientX - (r.left + r.width / 2);
        var dy = e.clientY - (r.top + r.height / 2);
        btn.style.transform = 'translate(' + (dx * 0.22).toFixed(1) + 'px,' + (dy * 0.30).toFixed(1) + 'px)';
      }, { passive: true });
      btn.addEventListener('pointerleave', function () {
        btn.style.transition = 'transform .45s cubic-bezier(.2,.9,.3,1.4)';
        btn.style.transform = '';
        setTimeout(function () { btn.style.transition = ''; }, 470);
      }, { passive: true });
    });
  }

  /* ---------- Scramble chamber tags (OriginKit style) ---------- */
  (function scramble() {
    var tags = $$('.chamber-tag[data-scramble]');
    if (!tags.length) return;
    var GLYPHS = 'ABCDEFGHKMNPRSTUVXYZ0123456789#/<>';
    function run(el) {
      var target = el.getAttribute('data-scramble');
      if (RM) { el.textContent = target; return; }
      var frame = 0, total = 26;
      var iv = setInterval(function () {
        frame++;
        var settled = Math.floor(target.length * frame / total);
        var out = target.slice(0, settled);
        for (var i = settled; i < target.length; i++) {
          out += target[i] === ' ' ? ' ' : GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        }
        el.textContent = out;
        if (frame >= total) { clearInterval(iv); el.textContent = target; }
      }, 34);
    }
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { io.unobserve(en.target); run(en.target); }
        });
      }, { threshold: 0.4 });
      tags.forEach(function (t) { io.observe(t); });
    }
    tags.forEach(function (t) {
      t.addEventListener('pointerdown', function () { snd('tagTap'); run(t); }, { passive: true });
    });
  })();

  /* ---------- Distinct tap sounds: cards / chips / panels ---------- */
  $$('.scard,.step,.ditem,.pcard,.bench,.maint').forEach(function (card) {
    card.addEventListener('pointerdown', function () { snd('cardTap'); }, { passive: true });
  });
  $$('.chip').forEach(function (chip) {
    chip.addEventListener('pointerdown', function () { snd('chipTap'); }, { passive: true });
  });
  $$('.gpu-panel').forEach(function (panel) {
    panel.addEventListener('pointerdown', function () { snd('coreTap'); }, { passive: true });
  });
})();
