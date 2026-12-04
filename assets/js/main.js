/* ============================================================
   GC WINDSOR — site behavior (vanilla, no deps)
   Markup is server-rendered by scripts/build.js; this file wires
   interaction only. window.GCW is injected by build.js.
   The ?edit=1 visual-editor bridge lives at the bottom.
   ============================================================ */
(function () {
  'use strict';
  var GCW = window.GCW || {};
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function $(s, r) { return (r || document).querySelector(s); }
  function $all(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  var ICONS = {
    bag: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>',
    menu: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><path d="M3 6h18M3 12h18M3 18h18"/></svg>',
    x: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>',
    arw: '<svg class="arw" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg>',
    chevL: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"><path d="M15 18 9 12l6-6"/></svg>',
    chevR: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"><path d="M9 18l6-6-6-6"/></svg>',
    instagram: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>',
    facebook: '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M14 9h3V6h-3c-1.7 0-3 1.3-3 3v2H9v3h2v6h3v-6h2.5l.5-3H14V9.5c0-.3.2-.5.5-.5H14Z"/></svg>',
    x2: '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M17.5 3h3l-6.6 7.5L21.7 21h-6l-4.3-5.6L6.4 21H3.3l7-8L2.6 3h6.1l3.9 5.1L17.5 3Zm-1 16h1.6L8 4.6H6.3L16.5 19Z"/></svg>',
    tiktok: '<svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor"><path d="M16 3c.3 2 1.5 3.5 3.5 3.8V10c-1.4 0-2.6-.4-3.6-1.1v5.7c0 3-2.2 5.4-5.2 5.4S5.5 17.6 5.5 14.7c0-2.7 2-4.9 4.7-5.2v3.1c-1 .2-1.7 1-1.7 2.1 0 1.2 1 2.2 2.2 2.2s2.2-1 2.2-2.4V3H16Z"/></svg>'
  };

  /* ---- fill icon slots left by the renderer ---- */
  function fillIcons() {
    $all('.arw-slot').forEach(function (s) { s.outerHTML = ICONS.arw; });
    var cart = $('[data-cart]'); if (cart) cart.innerHTML = ICONS.bag;
    var burger = $('.nav__burger'); if (burger) burger.innerHTML = ICONS.menu;
    $all('.social [data-icon]').forEach(function (a) {
      var k = a.getAttribute('data-icon');
      a.innerHTML = ICONS[k === 'x' ? 'x2' : k] || '';
    });
  }

  /* ---- nav: solid on scroll + mobile overlay ---- */
  function initNav() {
    var host = $('[data-nav]');
    if (!host) return;
    var menu = el('div', 'menu');
    menu.innerHTML = '<button class="menu__close" aria-label="Close">' + ICONS.x + '</button>' +
      $all('.nav__link', host).map(function (a) {
        return '<a class="menu__link" href="' + a.getAttribute('href') + '">' + a.textContent.trim() + '</a>';
      }).join('');
    document.body.appendChild(menu);
    var burger = $('.nav__burger', host);
    if (burger) burger.addEventListener('click', function () { menu.classList.add('is-open'); document.body.style.overflow = 'hidden'; });
    $('.menu__close', menu).addEventListener('click', function () { menu.classList.remove('is-open'); document.body.style.overflow = ''; });

    function onScroll() { host.classList.toggle('is-solid', window.scrollY > 40); }
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ============================================================
     THE CUSTOMIZER: press and hold on the photo (December 2026).

     Jeffrey, 3 Dec 2026: "apply the same UI features we created for the
     Emmanuel swapper to my GC Windsor swapper". The options now live on the
     photograph, the way Emmanuel's Build your look works: press and hold the
     knot or the tie and its choices bloom round the finger. The knot opens in
     two steps, Solid and Two-tone first; slide onto one and its colors sprout
     out of it, starting where the finger is. The tie's colors open at once.
     When a second knot or tie design goes on sale, the first step becomes the
     designs instead, with no code change. Slide round to a color: it grows and
     pushes its neighbours along the ring, each smaller than the last, and the
     photo wears it at once. Let go to keep it; let go well away from the ring
     to leave it as it was; slide back to the middle and the colors fold back
     into their group. A quick tap only shows the dots and a short tip.

     The swatch rows, the design tabs and the drag-across-the-photo scrub are
     gone (press and hold took the photo over). Keyboard and screen reader
     users get a button on each piece (the dots, always shown while one has
     focus) that opens the same ring as a menu: arrows move, Enter chooses,
     Escape steps back and then closes.

     The photo is still the base plus one knot layer and one tie layer, all
     sharing the 7010 x 4674 frame. Which piece is under a finger comes from
     those layers' own transparency, read once at a small size; the same grid
     places the dots. Every circle in a ring runs on springs (place, size,
     fade); reduced motion places them at once.
     ============================================================ */
  function initCustomizer() {
    var root = $('[data-customizer]');
    if (!root || !GCW.customizer || !window.Uint8Array || !window.Promise) return;
    var cfg = GCW.customizer;
    var W = cfg.rings || {};
    var types = cfg.types || [];
    if (!types.length) return;

    var typeById = {};
    types.forEach(function (t) { typeById[t.id] = t; });
    function partKeyOf(typeKey) { return typeKey.replace(/s$/, ''); }   /* 'knots' -> 'knot' */
    function firstAvailable(t) { for (var i = 0; i < t.designs.length; i++) if (t.designs[i].status === 'available') return t.designs[i]; return t.designs[0]; }
    function designById(t, id) { for (var i = 0; i < t.designs.length; i++) if (t.designs[i].id === id) return t.designs[i]; return null; }
    function colorById(d, id) { if (!d || !d.colors) return null; for (var i = 0; i < d.colors.length; i++) if (d.colors[i].id === id) return d.colors[i]; return null; }
    function swatchBg(cols) {
      if (!cols || !cols.length) return '#333';
      if (cols.length === 1) return cols[0];
      return 'linear-gradient(135deg, ' + cols[0] + ' 0 50%, ' + cols[1] + ' 50% 100%)';
    }

    /* state per type: the design and color the model wears (always an available design) */
    var state = {};
    types.forEach(function (t) {
      var avail = firstAvailable(t);
      var defId = t.id === 'knots' ? cfg.defaultKnotColor : cfg.defaultTieColor;
      var col = colorById(avail, defId) || (avail.colors && avail.colors[0]) || null;
      state[t.id] = { appDesignId: avail.id, appColorId: col ? col.id : null };
    });
    function wearing(typeKey) {
      var t = typeById[typeKey], st = state[typeKey], d = designById(t, st.appDesignId);
      return { t: t, d: d, c: colorById(d, st.appColorId) };
    }

    /* The layers come at the width this screen needs (they are 7010 px wide at
       the source): 800, 1200 or the full 1600. */
    var frameW = Math.min(1600, (root.getBoundingClientRect().width || 1200) * (window.devicePixelRatio || 1));
    var WIDTH = frameW <= 800 ? 800 : frameW <= 1200 ? 1200 : 1600;
    /* local copies (assets/media/.../w1600.webp, see scripts/media.js), a layer
       uploaded through the CMS (Vercel's resizer, w=1600; 828 and 1280 are its
       nearest allowed sizes) or a Cloudinary fallback */
    function size(src) {
      return src ? src.replace(/\/w1600\.webp$/, '/w' + WIDTH + '.webp').replace(/w_1600/, 'w_' + WIDTH)
        .replace(/^(\/_vercel\/image\?.*[?&]w=)1600(?=&|$)/, '$1' + (WIDTH === 800 ? 828 : WIDTH === 1200 ? 1280 : 1600)) : src;
    }

    /* ---- stage: base + two <img> per part + the dots ---- */
    var stage = $('[data-cz-stage]', root);
    stage.innerHTML =
      '<div class="cz__frame" data-cz-frame>' +
        '<img class="cz__base" data-cz-base alt="" src="' + (cfg.base || '') + '">' +
        '<img class="cz__layer" data-cz-tie-a alt="" crossorigin="anonymous"><img class="cz__layer" data-cz-tie-b alt="" crossorigin="anonymous">' +
        '<img class="cz__layer" data-cz-knot-a alt="" crossorigin="anonymous"><img class="cz__layer" data-cz-knot-b alt="" crossorigin="anonymous">' +
        '<div class="cz__spots" data-cz-spots></div>' +
      '</div>';
    var frame = $('[data-cz-frame]', stage);
    var spotsEl = $('[data-cz-spots]', stage);
    var live = $('[data-cz-live]', root);

    var PART = {
      knot: { a: '[data-cz-knot-a]', b: '[data-cz-knot-b]' },
      tie:  { a: '[data-cz-tie-a]',  b: '[data-cz-tie-b]' }
    };
    function resetLayer(el) {
      el.classList.remove('is-on', 'is-fade');
      el.style.transition = ''; el.style.opacity = ''; el.style.zIndex = '';
    }

    /* ---- the layer images, decoded once and kept ---- */
    var IMG = {};
    function image(src) {
      if (IMG[src]) return IMG[src];
      IMG[src] = new Promise(function (ok, no) {
        var im = new Image();
        im.crossOrigin = 'anonymous';
        im.decoding = 'async';
        im.onload = function () { var go = function () { ok(im); }; if (im.decode) im.decode().then(go, go); else go(); };
        im.onerror = no;
        im.src = src;
      });
      IMG[src].then(function (im) { IMG[src].im = im; }, function () { /* a missing layer is just not drawn */ });
      return IMG[src];
    }
    function ready(src) { return !!(IMG[src] && IMG[src].im); }
    function srcOf(typeKey, s) {
      var t = typeById[typeKey], st = s || state[typeKey], d = designById(t, st.appDesignId), c = colorById(d, st.appColorId);
      return c ? size(c.img) : null;
    }

    /* Show a layer at once, with no fade: the hidden one of the pair takes the
       new picture and swaps in only once it is decoded, so the old color never
       blinks out. A choice made with a fade (the first paint, a keyboard
       choice) crossfades the same pair. */
    function paint(partKey, src, fade) {
      var P = PART[partKey], a = $(P.a, stage), b = $(P.b, stage);
      if (!src) { resetLayer(a); resetLayer(b); return; }
      var on = a.classList.contains('is-on') ? a : (b.classList.contains('is-on') ? b : null);
      if (on && on.getAttribute('src') === src) return;
      var next = on === a ? b : a;
      next.setAttribute('src', src);
      var go = function () {
        if (next.getAttribute('src') !== src) return;   /* a newer choice came in */
        if (fade && on && !reduceMotion) {
          next.style.transition = 'none'; next.style.opacity = '0'; next.style.zIndex = '2';
          on.style.zIndex = '1';
          next.classList.add('is-on');
          void next.offsetWidth;
          next.style.transition = ''; next.style.opacity = '1';
          setTimeout(function () { if (next.getAttribute('src') === src) { next.style.opacity = ''; next.style.zIndex = ''; resetLayer(on); } }, 320);
          return;
        }
        next.style.transition = 'none';
        if (on) { on.style.transition = 'none'; }
        next.classList.add('is-on');
        if (on) { resetLayer(on); on.style.transition = 'none'; }
        requestAnimationFrame(function () { next.style.transition = ''; if (on) { on.style.transition = ''; } });
      };
      if (next.decode) next.decode().then(go, go); else go();
    }
    function applyStage(fade) {
      types.forEach(function (t) { paint(partKeyOf(t.id), srcOf(t.id), fade); });
      updatePanel();
    }

    /* ---- the panel: what he wears, the shop link, the count ---- */
    function updatePanel() {
      var k = wearing('knots'), t = wearing('ties');
      var cb = $('[data-cz-combo]', root), cnt = $('[data-cz-count]', root);
      var said = (k.d ? k.d.label : '') + ' · ' + (k.c ? k.c.name : '') + ' knot, ' +
        (t.d ? t.d.label : '') + ' · ' + (t.c ? t.c.name : '') + ' tie';
      if (cb) cb.textContent = said;
      if (cnt) cnt.innerHTML = '<em>' + (availColorCount(k.t) * availColorCount(t.t)) + '</em> combinations available today. More designs coming.';
      var cta = $('[data-cz-cta]', root);
      if (cta && cfg.products) {
        var ks = state.knots.appColorId, ts = state.ties.appColorId;
        var exact = cfg.products.filter(function (p) { return p.knot === ks && p.tie === ts; })[0];
        var near = cfg.products.filter(function (p) { return p.knot === ks; })[0];
        var hit = exact || near;
        cta.setAttribute('href', hit ? '/product/' + hit.slug : '/shop');
      }
    }
    function availColorCount(t) {
      var n = 0;
      t.designs.forEach(function (d) { if (d.status === 'available') n += (d.colors ? d.colors.length : 0); });
      return n;
    }
    function announce(text) { if (live) { live.textContent = ''; setTimeout(function () { live.textContent = text; }, 30); } }

    /* ---------- which piece is where ----------
       Each layer's coverage on a small grid (a 39th of the source), read once
       per picture. The tie is drawn first and the knot over it. */
    var GW = 180, GH = 120, PIECE = { 1: 'knots', 2: 'ties' }, G_OF = { knots: 1, ties: 2 };
    var grid = null, ALPHA = {};
    function alphaOf(src) {
      if (ALPHA[src]) return ALPHA[src];
      if (!grid) { grid = document.createElement('canvas'); grid.width = GW; grid.height = GH; }
      var x = grid.getContext('2d', { willReadFrequently: true });
      x.clearRect(0, 0, GW, GH);
      try {
        x.drawImage(IMG[src].im, 0, 0, GW, GH);
        var d = x.getImageData(0, 0, GW, GH).data, a = new Uint8Array(GW * GH);
        for (var i = 0; i < a.length; i++) a[i] = d[i * 4 + 3];
        ALPHA[src] = a;
      } catch (err) { ALPHA[src] = new Uint8Array(GW * GH); }
      return ALPHA[src];
    }
    /* a chamfer distance pass: for every cell, the nearest piece and how far it is */
    function nearest(ids) {
      var n = GW * GH, d = new Float32Array(n), lab = new Uint8Array(n), x, y, i, BIG = 1e6;
      for (i = 0; i < n; i++) { if (ids[i]) { d[i] = 0; lab[i] = ids[i]; } else { d[i] = BIG; } }
      function relax(i, j, w) { if (d[j] + w < d[i]) { d[i] = d[j] + w; lab[i] = lab[j]; } }
      for (y = 0; y < GH; y++) for (x = 0; x < GW; x++) {
        i = y * GW + x;
        if (x > 0) relax(i, i - 1, 1);
        if (y > 0) { relax(i, i - GW, 1); if (x > 0) relax(i, i - GW - 1, 1.4); if (x < GW - 1) relax(i, i - GW + 1, 1.4); }
      }
      for (y = GH - 1; y >= 0; y--) for (x = GW - 1; x >= 0; x--) {
        i = y * GW + x;
        if (x < GW - 1) relax(i, i + 1, 1);
        if (y < GH - 1) { relax(i, i + GW, 1); if (x < GW - 1) relax(i, i + GW + 1, 1.4); if (x > 0) relax(i, i + GW - 1, 1.4); }
      }
      return { d: d, lab: lab };
    }
    /* where a piece's dot goes: its point farthest from anything else, so it sits well inside it */
    function anchors(ids) {
      var out = {};
      [1, 2].forEach(function (g) {
        var only = new Uint8Array(GW * GH), i;
        for (i = 0; i < only.length; i++) only[i] = ids[i] === g ? 0 : 1;
        var r = nearest(only), best = -1, bi = -1;
        for (i = 0; i < only.length; i++) if (!only[i] && r.d[i] > best) { best = r.d[i]; bi = i; }
        if (bi > -1) out[g] = [((bi % GW) + 0.5) / GW, (Math.floor(bi / GW) + 0.5) / GH];
      });
      return out;
    }
    var cur = null;
    function record() {
      var ids = new Uint8Array(GW * GH);
      ['ties', 'knots'].forEach(function (k) {
        var src = srcOf(k);
        if (!src || !ready(src)) return;
        var a = alphaOf(src), g = G_OF[k];
        for (var i = 0; i < ids.length; i++) if (a[i] > 110) ids[i] = g;
      });
      cur = { ids: ids, near: nearest(ids), at: anchors(ids) };
    }

    /* the first paint: the layers decoded, then the grid, the dots and the panel */
    function render() {
      var srcs = types.map(function (t) { return srcOf(t.id); }).filter(Boolean);
      Promise.all(srcs.map(function (s) { return image(s).catch(function () { return null; }); })).then(function () {
        applyStage(false);
        record();
        root.classList.add('is-live');
        spots();
      });
    }

    /* ---------- the buttons on the photo ---------- */
    function spotLabel(typeKey) {
      var w = wearing(typeKey);
      return (typeKey === 'knots' ? (W.knot || 'Knot') : (W.tie || 'Tie')) + ': ' + (w.c ? w.c.name : '');
    }
    function spots() {
      if (!spotsEl || !cur) return;
      var had = document.activeElement && document.activeElement._t && spotsEl.contains(document.activeElement) ? document.activeElement._t : null;
      spotsEl.innerHTML = '';
      ['knots', 'ties'].forEach(function (k) {
        var p = cur.at[G_OF[k]];
        if (!p) return;
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'cz__spot';
        b.style.left = (p[0] * 100).toFixed(2) + '%';
        b.style.top = (p[1] * 100).toFixed(2) + '%';
        b.setAttribute('aria-haspopup', 'menu');
        b.setAttribute('aria-label', spotLabel(k));
        b._t = k;
        spotsEl.appendChild(b);
        if (had === k) b.focus({ preventScroll: true });
      });
    }

    /* ---------- which piece is under a point ----------
       Look round the point a little (a tie is thin under a finger), and if
       nothing is there, take the nearest piece when it is close: on a phone
       the knot is only a fingertip wide. */
    function pick(clientX, clientY) {
      if (!cur) return null;
      var r = frame.getBoundingClientRect();
      var fx = (clientX - r.left) / r.width, fy = (clientY - r.top) / r.height;
      if (fx < 0 || fx > 1 || fy < 0 || fy > 1) return null;
      var x0 = fx * GW, y0 = fy * GH, rad = Math.max(1.5, 12 * GW / r.width);
      var score = { 1: 0, 2: 0 }, WEIGHT = { 1: 1.4, 2: 2 };
      for (var dy = -rad; dy <= rad; dy += rad / 3) {
        for (var dx = -rad; dx <= rad; dx += rad / 3) {
          if (dx * dx + dy * dy > rad * rad) continue;
          var x = Math.round(x0 + dx), y = Math.round(y0 + dy);
          if (x < 0 || y < 0 || x >= GW || y >= GH) continue;
          var g = cur.ids[y * GW + x];
          if (g) score[g] += WEIGHT[g] * (dx || dy ? 1 : 3);
        }
      }
      if (score[1] || score[2]) return score[1] >= score[2] ? PIECE[1] : PIECE[2];
      var cx = Math.min(GW - 1, Math.floor(x0)), cy = Math.min(GH - 1, Math.floor(y0)), ci = cy * GW + cx;
      var reach = Math.max(30, 0.1 * r.height) * GW / r.width;   /* in grid cells */
      return cur.near.lab[ci] && cur.near.d[ci] <= reach ? PIECE[cur.near.lab[ci]] : null;
    }

    /* ---------- the choices in a ring ---------- */
    function colorOpt(t, d, c) {
      var st = state[t.id];
      return { kind: 'swatch', type: t.id, design: d.id, key: c.id, label: c.name, fill: swatchBg(c.colors), img: size(c.img),
               current: st.appDesignId === d.id && st.appColorId === c.id };
    }
    /* a group: its colors, or the one color it stands for */
    function category(key, label, fill, items) {
      var c = { kind: 'cat', key: key, label: label, fill: fill, items: items || [], direct: null };
      if (c.items.length === 1) { c.direct = c.items[0]; c.items = []; }
      c.current = !!(c.direct && c.direct.current) || c.items.some(function (o) { return o.current; });
      return c;
    }
    /* the fill shown on a group: the color he wears from it, else its first */
    function face(items) { var o = items.filter(function (x) { return x.current; })[0] || items[0]; return o ? o.fill : ''; }
    function options(typeKey) {
      var t = typeById[typeKey], cats = [], flat = null;
      var title = typeKey === 'knots' ? (W.knot || 'Knot') : (W.tie || 'Tie');
      var avail = t.designs.filter(function (d) { return d.status === 'available' && d.colors && d.colors.length; });
      if (avail.length > 1) {
        /* more than one design on sale: the designs come first */
        avail.forEach(function (d) {
          var items = d.colors.map(function (c) { return colorOpt(t, d, c); });
          cats.push(category(d.id, d.label, face(items), items));
        });
      } else if (avail.length === 1) {
        /* one design: its solid colors and its two-tone ones */
        var d = avail[0], solid = [], two = [];
        d.colors.forEach(function (c) { ((c.colors || []).length > 1 ? two : solid).push(colorOpt(t, d, c)); });
        if (solid.length && two.length) {
          cats.push(category('solid', W.solid || 'Solid', face(solid), solid));
          cats.push(category('two', W.twoTone || 'Two-tone', face(two), two));
        } else { flat = solid.concat(two); }
      }
      if (!flat && cats.length === 1 && cats[0].items.length) { flat = cats[0].items; cats = []; }
      var all = flat ? flat.slice() : [];
      cats.forEach(function (c) { if (c.direct) all.push(c.direct); all = all.concat(c.items); });
      return { title: title, t: typeKey, cats: cats, flat: flat || null, all: all };
    }
    /* the layers of every choice in a ring start loading as it opens */
    function warm(list) { list.forEach(function (o) { if (o.img) image(o.img).catch(function () {}); }); }
    var warmedAll = false;
    function warmAll() {
      if (warmedAll) return;
      warmedAll = true;
      types.forEach(function (t) { warm(options(t.id).all); });
    }

    /* ---------- the rings ---------- */
    var ring = null;
    var small = window.matchMedia('(max-width: 719px)');
    function dims() {
      var s = small.matches;
      return { B: s ? 58 : 64, cat: s ? 46 : 50, mid: s ? 50 : 54, max: s ? 58 : 64, min: s ? 20 : 22, even: s ? 34 : 36,
               gap: s ? 8 : 9, Rc: s ? 62 : 68, Ri: s ? 82 : 92, back: s ? 30 : 34 };
    }
    var TAU = Math.PI * 2;
    function adiff(a, b) { var d = (a - b) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; }
    function cdist(i, j, n) { var d = Math.abs(i - j) % n; return Math.min(d, n - d); }

    /* springs: stiffness, damping. Places settle with a little give, sizes pop */
    var SPR = { p: [540, 34], s: [640, 27], a: [420, 41] };
    function spring(v) { return { x: v, v: 0, to: v }; }
    function stepS(s, k, dt) {
      var f = k[0] * (s.to - s.x) - k[1] * s.v;
      s.v += f * dt; s.x += s.v * dt;
      if (Math.abs(s.to - s.x) < 0.02 && Math.abs(s.v) < 0.02) { s.x = s.to; s.v = 0; return false; }
      return true;
    }
    var looping = false, lastT = 0;
    function kick() { if (!looping) { looping = true; lastT = performance.now(); requestAnimationFrame(tick); } }
    function tick(now) {
      if (!ring) { looping = false; return; }
      var dt = Math.min(0.034, Math.max(0.001, (now - lastT) / 1000)), busy = false;
      lastT = now;
      ring.nodes.forEach(function (n) {
        if (n.pend && now >= n.at) { set(n, n.pend); n.pend = null; }
        if (n.pend) busy = true;
        if (stepS(n.x, SPR.p, dt)) busy = true;
        if (stepS(n.y, SPR.p, dt)) busy = true;
        if (stepS(n.s, SPR.s, dt)) busy = true;
        if (stepS(n.a, SPR.a, dt)) busy = true;
        draw(n);
      });
      if (busy) requestAnimationFrame(tick); else looping = false;
    }
    function draw(n) {
      var a = Math.max(0, Math.min(1, n.a.x));
      n.el.style.transform = 'translate(' + n.x.x.toFixed(2) + 'px,' + n.y.x.toFixed(2) + 'px) scale(' + Math.max(0.01, n.s.x).toFixed(4) + ')';
      n.el.style.opacity = a.toFixed(3);
      /* a faded circle can't be pressed or read out, but stays focusable for the keyboard */
      var gone = a < 0.3;
      if (n.gone !== gone) { n.gone = gone; n.el.style.pointerEvents = gone ? 'none' : ''; if (gone) n.el.setAttribute('aria-hidden', 'true'); else n.el.removeAttribute('aria-hidden'); }
    }
    function set(n, t) {
      if (t.x != null) n.x.to = t.x;
      if (t.y != null) n.y.to = t.y;
      if (t.s != null) n.s.to = t.s;
      if (t.a != null) n.a.to = t.a;
      if (reduceMotion) { [n.x, n.y, n.s, n.a].forEach(function (s) { s.x = s.to; s.v = 0; }); draw(n); }
    }
    /* send a circle somewhere: x, y from the middle, d its size in px, a its fade, after delay ms */
    function aim(n, x, y, d, a, delay) {
      var t = { x: x, y: y, s: d == null ? null : d / ring.D.B, a: a };
      if (delay > 0 && !reduceMotion) { n.pend = t; n.at = performance.now() + delay; } else { n.pend = null; set(n, t); }
      kick();
    }

    function circle(o) {
      var cls = 'cz-ring__o cz-ring__o--' + o.kind + (o.current ? ' is-current' : '');
      var b = el('button', cls);
      b.type = 'button';
      b.tabIndex = -1;
      if (o.kind === 'cat' && !o.direct) { b.setAttribute('role', 'menuitem'); b.setAttribute('aria-haspopup', 'true'); }
      else { b.setAttribute('role', 'menuitemradio'); b.setAttribute('aria-checked', String(!!(o.direct ? o.direct.current : o.current))); }
      b.setAttribute('aria-label', o.label);
      b.style.background = o.fill || '';
      if (o.kind === 'cat') b.appendChild(el('span', 'cz-ring__cl')).textContent = o.label;
      var n = { o: o, el: b, x: spring(0), y: spring(0), s: spring(0.2), a: spring(0), pend: null, at: 0 };
      o.el = b; o.node = n;
      draw(n);
      return n;
    }
    function add(n) { ring.nodes.push(n); ring.layer.appendChild(n.el); }

    function catSpot(c) { var k = ring.spec.cats.indexOf(c), n = ring.spec.cats.length; return -Math.PI / 2 + (k / n) * TAU; }
    /* the sizes round the ring, counted from the color under the finger */
    function taper(n, D) {
      var hi = D.max, lo = D.min, half = n / 2, s = [];
      for (var r = 0; r < n; r++) { var k = Math.min(r, n - r) / half; s.push(lo + (hi - lo) * Math.pow(Math.max(0, 1 - k), 1.35)); }
      return s;
    }
    function radius(n, D) {
      var s = taper(n, D), sum = 0;
      s.forEach(function (x) { sum += x + D.gap; });
      return Math.max(D.Ri, sum / TAU, (n * (D.even + D.gap)) / TAU);
    }
    function itemsOf() { return ring.open ? ring.open.items : ring.spec.flat; }
    /* lay the colors out: the one under the finger (h) at its own place, the others pushed along both
       ways, each the size its distance from h gives; with nothing under the finger, all even */
    function layItems(h, delayOf) {
      var items = itemsOf(), n = items.length, D = ring.D, R = ring.R, a0 = ring.a0;
      if (h == null) {
        items.forEach(function (o, i) {
          var a = a0 + (i / n) * TAU;
          aim(o.node, Math.cos(a) * R, Math.sin(a) * R, D.even, 1, delayOf ? delayOf(i) : 0);
        });
        return;
      }
      var sz = taper(n, D), arc = [], sum = 0, i, k;
      for (i = 0; i < n; i++) { k = (i - h + n) % n; arc[i] = sz[k] + D.gap; sum += arc[i]; }
      var ang = [], ah = a0 + (h / n) * TAU, cw = ah;
      ang[h] = ah;
      for (k = 1; k < n; k++) {
        i = (h + k) % n; var p = (h + k - 1) % n;
        cw += ((arc[p] + arc[i]) / 2) / sum * TAU; ang[i] = cw;
      }
      items.forEach(function (o, j) {
        aim(o.node, Math.cos(ang[j]) * R, Math.sin(ang[j]) * R, sz[cdist(j, h, n)], 1, delayOf ? delayOf(j) : 0);
      });
    }
    function layCats(hot, delayOf) {
      var D = ring.D;
      ring.spec.cats.forEach(function (c, k) {
        var a = catSpot(c);
        aim(c.node, Math.cos(a) * D.Rc, Math.sin(a) * D.Rc, D.cat * (c === hot ? 1.16 : 1), 1, delayOf ? delayOf(k) : 0);
      });
    }

    var layer = null;
    function open(typeKey, x, y, mode, from) {
      close(true);
      var spec = options(typeKey), D = dims(), hasCats = spec.cats.length > 0;
      if (!hasCats && (!spec.flat || !spec.flat.length)) return;
      var maxR = spec.flat ? radius(spec.flat.length, D) : 0;
      spec.cats.forEach(function (c) { if (c.items.length) maxR = Math.max(maxR, radius(c.items.length, D)); });
      var ext = Math.max(hasCats ? D.Rc + D.cat / 2 + 24 : 0, maxR + D.max / 2) + 6;
      var vw = window.innerWidth, vh = window.innerHeight, E = ext + 10;
      /* keep the ring and its title clear of the site header */
      var hdr = document.querySelector('[data-nav]'), hb = 0;
      if (hdr) { var hr = hdr.getBoundingClientRect(); if (hr.bottom > 0 && getComputedStyle(hdr).position !== 'static') hb = hr.bottom; }
      var cx = Math.min(Math.max(x, E + 6), vw - E - 6), cy = Math.min(Math.max(y, hb + E + 6), vh - E - 6);
      if (vw < 2 * E + 12) cx = vw / 2;
      var roomUp = cy - ext - 52 >= hb + 6, roomDown = cy + ext + 56 <= vh - 6;
      if (!roomUp && !roomDown) { cy = Math.min(hb + ext + 58, vh - E - 6); roomUp = true; }

      layer = el('div', 'cz-ring' + (mode === 'hold' ? ' is-hold' : ' is-sticky') + (reduceMotion ? ' is-still' : ''));
      layer.setAttribute('role', 'menu');
      layer.setAttribute('aria-label', spec.title);
      layer.style.setProperty('--cx', cx + 'px');
      layer.style.setProperty('--cy', cy + 'px');
      layer.style.setProperty('--R', ext + 'px');
      layer.style.setProperty('--B', D.B + 'px');
      var back = el('div', 'cz-ring__back'); back.setAttribute('aria-hidden', 'true'); layer.appendChild(back);
      var leash = el('div', 'cz-ring__leash'); layer.appendChild(leash);
      var hub = el('div', 'cz-ring__hub'); layer.appendChild(hub);
      var label = el('p', 'cz-ring__label' + (!roomUp ? ' is-below' : ''));
      label.setAttribute('aria-hidden', 'true');
      label.innerHTML = '<span class="cz-ring__k"></span><span class="cz-ring__v"></span>';
      layer.appendChild(label);
      document.body.appendChild(layer);
      warm(spec.all);

      ring = { t: typeKey, spec: spec, D: D, cx: cx, cy: cy, x0: x, y0: y, mode: mode, hot: null, hotCat: null, armed: mode !== 'hold',
               level: hasCats ? 'cats' : 'items', open: null, R: 0, a0: -Math.PI / 2, nodes: [], layer: layer, label: label, leash: leash,
               from: from || null, saved: Object.assign({}, state[typeKey]), backTimer: 0, focus: null };
      if (hasCats) {
        spec.cats.forEach(function (c) { add(circle(c)); });
        /* the groups bloom out of the finger, one after another */
        layCats(null, function (k) { return 30 + k * 45; });
      } else {
        spec.flat.forEach(function (o) { add(circle(o)); });
        ring.R = radius(spec.flat.length, D);
        var c0 = 0; spec.flat.forEach(function (o, i) { if (o.current) c0 = i; });
        ring.a0 = -Math.PI / 2 - (c0 / spec.flat.length) * TAU;
        layItems(null, function (i) { return 30 + cdist(i, c0, spec.flat.length) * 45; });
      }
      setLabel(null);
      requestAnimationFrame(function () { if (ring && ring.layer === layer) layer.classList.add('is-open'); });
      if (mode === 'hold' && navigator.vibrate) { try { navigator.vibrate(8); } catch (err) { /* fine */ } }
      if (mode !== 'hold') {
        var first = hasCats ? (spec.cats.filter(function (c) { return c.current; })[0] || spec.cats[0]) : (spec.flat.filter(function (o) { return o.current; })[0] || spec.flat[0]);
        focusOpt(first);
      }
      back.addEventListener('pointerdown', function (e) { e.preventDefault(); cancel(); });
      layer.addEventListener('keydown', onKey);
      layer.addEventListener('click', function (e) {
        var b = e.target.closest('.cz-ring__o');
        if (!b || !ring || ring.mode === 'hold') return;
        var n = ring.nodes.filter(function (q) { return q.el === b; })[0];
        if (n) activate(n.o);
      });
      layer.addEventListener('pointermove', function (e) {
        if (!ring || ring.mode === 'hold' || e.pointerType === 'touch') return;
        var b = e.target.closest('.cz-ring__o');
        var n = b && ring.nodes.filter(function (q) { return q.el === b; })[0];
        if (n && n.o.kind !== 'cat' && n.o !== ring.hot) hoverItem(n.o);
        else if (n && n.o.kind === 'cat' && ring.level === 'cats' && n.o !== ring.hotCat) hoverCat(n.o);
      });
    }

    /* a group opens: it goes to the middle, the others fade, its colors sprout from the finger's side */
    function openCat(c, ang) {
      if (!ring || !c.items.length) return;
      clearTimeout(ring.backTimer); ring.backTimer = 0;
      var D = ring.D, n = c.items.length;
      if (ring.hotCat) ring.hotCat.el.classList.remove('is-hot');
      ring.level = 'items'; ring.open = c; ring.hotCat = null;
      if (!c.built) { c.items.forEach(function (o) { add(circle(o)); }); c.built = true; }
      ring.R = radius(n, D);
      var start = 0;
      c.items.forEach(function (o, i) { if (o.current) start = i; });
      ring.a0 = (ang == null ? catSpot(c) : ang) - (start / n) * TAU;
      ring.layer.classList.add('is-deep');
      c.el.classList.add('is-open-cat');
      aim(c.node, 0, 0, D.mid, 1, 0);
      ring.spec.cats.forEach(function (o) {
        if (o === c) return;
        var a = catSpot(o);
        o.el.classList.remove('is-hot');
        aim(o.node, Math.cos(a) * D.Rc * 0.55, Math.sin(a) * D.Rc * 0.55, D.cat * 0.4, 0, 0);
      });
      /* the colors start inside the group */
      c.items.forEach(function (o) { o.node.pend = null; o.node.x.to = o.node.x.x = 0; o.node.y.to = o.node.y.x = 0; o.node.s.x = 0.15; o.node.a.x = 0; o.node.x.v = o.node.y.v = 0; });
      ring.hot = null;
      layItems(start, function (i) { return 70 + cdist(i, start, n) * 42; });
      /* the color on the finger's side is lit and worn at once */
      setHot(c.items[start]);
      setLabel(c.items[start]);
      preview(c.items[start]);
      if (ring.mode !== 'hold') focusOpt(c.items[start], true);
      if (ring.mode === 'hold' && navigator.vibrate) { try { navigator.vibrate(6); } catch (err) { /* fine */ } }
    }
    /* back to the groups: the colors fold back in turn, then the others grow out */
    function closeCat() {
      if (!ring || !ring.open) return;
      var c = ring.open, n = c.items.length, D = ring.D;
      var h = ring.hot ? c.items.indexOf(ring.hot) : 0, far = Math.floor(n / 2);
      c.items.forEach(function (o, i) { aim(o.node, 0, 0, D.min * 0.5, 0, (far - cdist(i, h < 0 ? 0 : h, n)) * 32); });
      var wait = far * 32 + 90;
      ring.level = 'cats'; ring.open = null;
      ring.layer.classList.remove('is-deep');
      c.el.classList.remove('is-open-cat');
      setHot(null);
      preview(null);
      var ks = ring.spec.cats.indexOf(c);
      layCats(null, function (k) { return k === ks ? wait - 40 : wait + cdist(k, ks, ring.spec.cats.length) * 45; });
      if (ring.mode !== 'hold') focusOpt(c);
    }

    function setLabel(o) {
      if (!ring) return;
      var k = ring.label.firstChild, v = ring.label.lastChild;
      k.textContent = ring.open ? ring.spec.title + ' · ' + ring.open.label : ring.spec.title;
      if (!o) {
        var w = wearing(ring.t);
        v.textContent = w.c ? w.c.name : '';
        return;
      }
      v.textContent = o.label;
    }
    /* what the photo shows while a color is under the finger */
    function choose(o) { var st = state[o.type]; st.appDesignId = o.design; st.appColorId = o.key; }
    function preview(o) {
      if (!ring) return;
      var t = ring.t;
      state[t] = Object.assign({}, ring.saved);
      if (o) choose(o);
      var src = srcOf(t);
      if (!src) return;
      if (!ready(src)) {
        /* not decoded yet: keep the photo as it is and show it when it lands */
        var hot = o;
        image(src).then(function () { if (ring && ring.hot === hot) preview(hot); }, function () {});
        return;
      }
      paint(partKeyOf(t), src, false);
    }
    function setHot(o) {
      if (ring.hot && ring.hot.el) ring.hot.el.classList.remove('is-hot');
      ring.hot = o;
      if (o && o.el) o.el.classList.add('is-hot');
    }
    function hoverItem(o) {
      if (!ring || ring.hot === o) return;
      var items = itemsOf();
      setHot(o);
      if (items && o && items.indexOf(o) >= 0) layItems(items.indexOf(o));
      else if (items && !o) layItems(null);
      if (o && ring.mode === 'hold' && navigator.vibrate) { try { navigator.vibrate(4); } catch (err) { /* fine */ } }
      setLabel(o);
      preview(o);
    }
    /* a group under the finger: lit; a one-color group is also worn */
    function hoverCat(c) {
      if (!ring || ring.hotCat === c) return;
      if (ring.hotCat) ring.hotCat.el.classList.remove('is-hot');
      ring.hotCat = c;
      if (c) c.el.classList.add('is-hot');
      layCats(c);
      var o = c && c.direct ? c.direct : null;
      if (o) o.el = c.el;
      ring.hot = o;
      setLabel(c ? (c.direct || c) : null);
      preview(o);
      if (c && ring.mode === 'hold' && navigator.vibrate) { try { navigator.vibrate(4); } catch (err) { /* fine */ } }
    }
    /* a click or Enter on a circle */
    function activate(o) {
      if (!ring) return;
      if (o.kind === 'cat') {
        if (o === ring.open) { closeCat(); return; }
        if (o.items.length) { if (ring.open) return; openCat(o, null); return; }
        hoverCat(o); commit(); return;
      }
      hoverItem(o); commit();
    }
    function focusOpt(o, quiet) {
      if (!o || !ring) return;
      ring.focus = o;
      ring.nodes.forEach(function (n) { n.el.tabIndex = n.o === o ? 0 : -1; });
      o.el.focus({ preventScroll: true });
      if (quiet) return;
      if (o.kind === 'cat') hoverCat(o); else hoverItem(o);
    }

    /* the finger moved */
    function track(x, y) {
      if (!ring) return;
      var D = ring.D, dx = x - ring.cx, dy = y - ring.cy, dist = Math.hypot(dx, dy), ang = Math.atan2(dy, dx);
      if (!ring.armed) {
        if (Math.hypot(x - ring.x0, y - ring.y0) < 10) return;
        ring.armed = true;
      }
      ring.leash.style.setProperty('--len', dist.toFixed(1) + 'px');
      ring.leash.style.setProperty('--ang', ang.toFixed(3) + 'rad');
      ring.layer.classList.add('is-armed');
      if (ring.level === 'cats') {
        var cats = ring.spec.cats, n = cats.length, best = null, bd = 9;
        cats.forEach(function (c) { var d = Math.abs(adiff(ang, catSpot(c))); if (d < bd) { bd = d; best = c; } });
        if (dist < D.Rc * 0.42 || dist > D.Rc + D.cat * 2.2 || bd > Math.PI / n + 0.15) { hoverCat(null); return; }
        if (best.items.length && dist > D.Rc - D.cat * 0.45) { hoverCat(null); openCat(best, ang); return; }
        hoverCat(best);
        return;
      }
      /* the colors */
      if (ring.open && dist < D.back) {
        if (!ring.backTimer) ring.backTimer = setTimeout(function () { if (ring) { ring.backTimer = 0; closeCat(); } }, 140);
        return;
      }
      clearTimeout(ring.backTimer); ring.backTimer = 0;
      var items = itemsOf(), m = items.length;
      if (dist > ring.R + D.max * 1.1 || (!ring.open && dist < D.back)) { hoverItem(null); return; }
      /* the nearest color by its even place, holding on to the lit one a little (no flicker between two) */
      var step = TAU / m, rel = adiff(ang, ring.a0), idx = Math.round(((rel % TAU) + TAU) % TAU / step) % m;
      var h = ring.hot ? items.indexOf(ring.hot) : -1;
      if (h >= 0 && h !== idx && Math.abs(adiff(ang, ring.a0 + h * step)) < step * 0.62) idx = h;
      hoverItem(items[idx]);
    }

    function commit() {
      if (!ring) return;
      var o = ring.hot, from = ring.from, t = ring.t;
      if (!o) { cancel(); return; }
      /* the photo already shows it: keep it */
      state[t] = Object.assign({}, ring.saved);
      choose(o);
      ring.layer.classList.add('is-chosen');
      if (o.el) o.el.classList.add('is-picked');
      if (o.node) aim(o.node, null, null, ring.D.max * 1.35, 0, 0);
      else if (ring.hotCat) aim(ring.hotCat.node, null, null, ring.D.cat * 1.6, 0, 0);
      announce(ring.spec.title + ': ' + o.label);
      close(false);
      paint(partKeyOf(t), srcOf(t), !ready(srcOf(t)));
      var src = srcOf(t);
      image(src).then(function () { record(); spots(); }, function () {});
      updatePanel();
      if (from && document.body.contains(from)) from.focus({ preventScroll: true });
    }
    function cancel() {
      if (!ring) return;
      var from = ring.from;
      preview(null);
      close(false);
      updatePanel();
      if (from && document.body.contains(from)) from.focus({ preventScroll: true });
    }
    function close(now) {
      if (!ring) return;
      var r = ring, l = r.layer;
      clearTimeout(r.backTimer);
      ring = null;
      l.classList.remove('is-open');
      l.classList.add('is-closing');
      l.style.pointerEvents = 'none';
      /* the last moves finish while it fades */
      if (!now && !reduceMotion) {
        var t0 = performance.now(), last = t0;
        (function fin(t) {
          var dt = Math.min(0.034, Math.max(0.001, (t - last) / 1000)); last = t;
          r.nodes.forEach(function (n) { stepS(n.x, SPR.p, dt); stepS(n.y, SPR.p, dt); stepS(n.s, SPR.s, dt); stepS(n.a, SPR.a, dt); draw(n); });
          if (t - t0 < 260) requestAnimationFrame(fin);
        })(t0);
      }
      setTimeout(function () { if (l.parentNode) l.parentNode.removeChild(l); }, now || reduceMotion ? 0 : 280);
    }

    function onKey(e) {
      if (!ring) return;
      var o = ring.focus || ring.hot;
      if (e.key === 'Escape' || (e.key === 'Backspace' && ring.open)) {
        e.preventDefault();
        if (ring.open) closeCat(); else cancel();
        return;
      }
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (o) activate(o); return; }
      var pool = ring.level === 'cats' ? ring.spec.cats : itemsOf();
      if (!pool || !pool.length) return;
      var i = Math.max(0, pool.indexOf(o)), n = pool.length;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown' || (e.key === 'Tab' && !e.shiftKey)) { e.preventDefault(); focusOpt(pool[(i + 1) % n]); }
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp' || (e.key === 'Tab' && e.shiftKey)) { e.preventDefault(); focusOpt(pool[(i - 1 + n) % n]); }
    }

    /* ---------- the dots: only while someone is looking ----------
       A mouse moving over the photo shows them, and they fade a moment after
       it stops or leaves. On a phone a tap shows them for a few seconds. */
    var dotTimer = 0;
    function dots(on, ms) {
      clearTimeout(dotTimer);
      root.classList.toggle('is-dots', !!on);
      if (on && ms) dotTimer = setTimeout(function () { root.classList.remove('is-dots'); }, ms);
    }
    var tip = null, tipTimer = 0;
    function hint(x, y) {
      /* a tap on a piece: say how it works, right where the finger was */
      if (!W.holdTip) return;
      if (!tip) { tip = el('p', 'cz__tip', ''); tip.setAttribute('aria-hidden', 'true'); frame.appendChild(tip); }
      tip.textContent = W.holdTip;
      var r = frame.getBoundingClientRect(), half = tip.offsetWidth / 2 + 8;
      tip.style.left = Math.min(Math.max(x - r.left, half), r.width - half) + 'px';
      tip.style.top = Math.max(y - r.top, 52) + 'px';
      tip.classList.remove('is-on');
      void tip.offsetWidth;
      tip.classList.add('is-on');
      clearTimeout(tipTimer);
      tipTimer = setTimeout(function () { tip.classList.remove('is-on'); }, 1800);
    }

    /* ---------- pressing on the photo ----------
       Press and hold a piece: its ring opens under the finger. Slide to a
       color (the photo changes at once) and let go on it to keep it; let go in
       the middle and nothing changes. A quick tap only shows the dots. */
    var press = null, HOLD = 230, HOLD_MOUSE = 170;
    frame.addEventListener('contextmenu', function (e) { if (cur) e.preventDefault(); });
    frame.addEventListener('pointerdown', function (e) {
      if (!cur || ring || (e.pointerType === 'mouse' && e.button !== 0)) return;
      if (e.target.closest && e.target.closest('.cz__spot')) return;
      warmAll();
      var t = pick(e.clientX, e.clientY);
      press = { t: t, x: e.clientX, y: e.clientY, type: e.pointerType, pid: e.pointerId, timer: 0, open: false };
      if (e.pointerType !== 'touch') {
        e.preventDefault();
        try { frame.setPointerCapture(e.pointerId); } catch (err) { /* fine */ }
      }
      if (!t) return;
      press.timer = setTimeout(function () {
        if (!press || press.open) return;
        press.open = true;
        dots(false);
        if (tip) tip.classList.remove('is-on');
        open(press.t, press.x, press.y, 'hold');
        if (press.lx != null) track(press.lx, press.ly);
      }, e.pointerType === 'touch' ? HOLD : HOLD_MOUSE);
    });
    frame.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'mouse' && !ring && !press) { dots(true, 2200); warmAll(); }
      if (!press || e.pointerId !== press.pid) return;
      if (!press.open) {
        if (press.type === 'touch') {
          /* a finger that moves before the hold is a scroll */
          if (Math.hypot(e.clientX - press.x, e.clientY - press.y) > 10) { clearTimeout(press.timer); press = null; }
        } else { press.lx = e.clientX; press.ly = e.clientY; }
        return;
      }
      if (ring && ring.mode === 'hold') track(e.clientX, e.clientY);
    });
    frame.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse' && !press) dots(true, 450); });
    function up(e) {
      if (!press || e.pointerId !== press.pid) return;
      var p = press;
      press = null;
      clearTimeout(p.timer);
      if (e.type === 'pointercancel') { if (p.open) cancel(); return; }
      if (!p.open) {
        /* a tap or a click: show what can change, and how */
        dots(true, p.type === 'touch' ? 3200 : 2200);
        if (p.t) hint(p.x, p.y);
        return;
      }
      if (!ring) return;
      if (ring.hot) commit(); else cancel();
    }
    frame.addEventListener('pointerup', up);
    frame.addEventListener('pointercancel', up);
    /* while a ring is held open, the finger drives it and the page stays put */
    frame.addEventListener('touchmove', function (e) { if (ring && ring.mode === 'hold') e.preventDefault(); }, { passive: false });
    /* the buttons on the photo: Enter or Space opens the ring as a menu */
    spotsEl.addEventListener('click', function (e) {
      var b = e.target.closest('.cz__spot');
      if (!b || e.detail !== 0) return;
      var r = b.getBoundingClientRect();
      open(b._t, r.left + r.width / 2, r.top + r.height / 2, 'key', b);
    });
    /* Escape also lets go of a ring held with the mouse or a finger (focus is not in it then) */
    document.addEventListener('keydown', function (e) {
      if (ring && e.key === 'Escape' && !ring.layer.contains(document.activeElement)) { e.preventDefault(); cancel(); }
    });
    window.addEventListener('resize', function () { if (ring) cancel(); });
    window.addEventListener('scroll', function () { if (ring && ring.mode !== 'hold') cancel(); }, { passive: true });

    /* start when the photo nears the screen */
    var started = false;
    function start() { if (!started) { started = true; render(); } }
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        if (es.some(function (en) { return en.isIntersecting; })) { io.disconnect(); start(); }
      }, { rootMargin: '600px 0px' });
      io.observe(root);
    } else { start(); }
  }

  /* ---- generic horizontal scroller: edge fades + directional arrows ----
     Wraps `container` in a .hs shell. The container itself scrolls; the shell
     carries the fade masks and the two arrow buttons. Arrows/fades only show
     when there is actually somewhere to scroll in that direction, and vanish
     at the ends. Content re-renders inside the container are picked up via a
     MutationObserver. All of it is inert on desktop (CSS gates the overflow). */
  function makeHscroll(container) {
    if (!container || (container.parentElement && container.parentElement.classList.contains('hs'))) return;
    var wrap = document.createElement('div');
    wrap.className = 'hs';
    container.parentNode.insertBefore(wrap, container);
    wrap.appendChild(container);

    function arrow(dir) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'hs__arrow hs__arrow--' + dir;
      b.setAttribute('aria-label', dir === 'l' ? 'Scroll left' : 'Scroll right');
      b.innerHTML = dir === 'l' ? ICONS.chevL : ICONS.chevR;
      b.addEventListener('click', function () {
        var step = Math.max(120, container.clientWidth * 0.7) * (dir === 'l' ? -1 : 1);
        if (container.scrollBy) container.scrollBy({ left: step, behavior: 'smooth' });
        else container.scrollLeft += step;
      });
      return b;
    }
    wrap.appendChild(arrow('l'));
    wrap.appendChild(arrow('r'));

    function update() {
      var max = container.scrollWidth - container.clientWidth;
      var x = container.scrollLeft;
      wrap.classList.toggle('has-l', max > 4 && x > 4);
      wrap.classList.toggle('has-r', max > 4 && x < max - 4);
    }
    container.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update, { passive: true });
    window.addEventListener('load', update);
    if ('MutationObserver' in window) new MutationObserver(update).observe(container, { childList: true, subtree: true });
    update();
    setTimeout(update, 350);   /* fonts/images can change widths after load */

    /* mouse users can grab-and-slide the row, same as a finger on touch
       (touch itself uses native overflow scrolling). A real drag swallows
       the click so letting go doesn't accidentally pick a swatch. */
    if (window.PointerEvent) {
      var panning = false, moved = false, panX = 0, panL = 0;
      container.addEventListener('pointerdown', function (e) {
        if (e.pointerType !== 'mouse' || e.button !== 0) return;
        if (container.scrollWidth - container.clientWidth <= 4) return;
        panning = true; moved = false; panX = e.clientX; panL = container.scrollLeft;
      });
      window.addEventListener('pointermove', function (e) {
        if (!panning) return;
        var dx = e.clientX - panX;
        if (Math.abs(dx) > 5) { moved = true; wrap.classList.add('is-panning'); }
        container.scrollLeft = panL - dx;
      });
      window.addEventListener('pointerup', function () {
        panning = false; wrap.classList.remove('is-panning');
      });
      container.addEventListener('click', function (e) {
        if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; }
      }, true);
    }
  }

  /* ---- gallery: a horizontal scrolling strip (tiles are server-rendered) ---- */
  function initGalleryStrip() {
    var strip = $('[data-gallery-strip]');
    if (!strip) return;
    var track = $('[data-gstrip-track]', strip);
    if (!track) return;
    var prev = $('[data-gstrip-prev]');
    var next = $('[data-gstrip-next]');
    if (prev) prev.innerHTML = ICONS.chevL;
    if (next) next.innerHTML = ICONS.chevR;

    function step() {
      var tile = track.querySelector('.gtile');
      var g = parseFloat(getComputedStyle(track).columnGap || getComputedStyle(track).gap) || 16;
      return tile ? tile.getBoundingClientRect().width + g : track.clientWidth * 0.8;
    }
    function updateArrows() {
      if (!prev || !next) return;
      var max = track.scrollWidth - track.clientWidth - 2;
      prev.disabled = track.scrollLeft <= 2;
      next.disabled = track.scrollLeft >= max;
    }
    function page(dir) {
      var n = Math.max(1, Math.round((track.clientWidth / step()) * 0.85));
      track.scrollBy({ left: dir * step() * n, behavior: reduceMotion ? 'auto' : 'smooth' });
    }
    if (prev) prev.addEventListener('click', function () { page(-1); });
    if (next) next.addEventListener('click', function () { page(1); });

    var raf = 0;
    track.addEventListener('scroll', function () {
      if (!raf) raf = requestAnimationFrame(function () { updateArrows(); raf = 0; });
    }, { passive: true });

    track.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); page(1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); page(-1); }
    });

    /* vertical wheel intent scrolls the strip horizontally */
    track.addEventListener('wheel', function (e) {
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { track.scrollLeft += e.deltaY; e.preventDefault(); }
    }, { passive: false });

    /* pointer drag, with click-suppression so a drag never opens the lightbox */
    var down = false, startX = 0, startLeft = 0, moved = 0;
    track.addEventListener('pointerdown', function (e) {
      if (e.button !== undefined && e.button !== 0) return;
      down = true; moved = 0; startX = e.clientX; startLeft = track.scrollLeft;
      if (track.setPointerCapture) { try { track.setPointerCapture(e.pointerId); } catch (x) {} }
    });
    track.addEventListener('pointermove', function (e) {
      if (!down) return;
      var dx = e.clientX - startX;
      if (Math.abs(dx) > 3) track.classList.add('is-drag');
      moved = Math.max(moved, Math.abs(dx));
      track.scrollLeft = startLeft - dx;
    });
    function end() {
      if (!down) return;
      down = false;
      track.classList.remove('is-drag');
      if (moved > 6) {
        var kill = function (ev) { ev.stopPropagation(); ev.preventDefault(); track.removeEventListener('click', kill, true); };
        track.addEventListener('click', kill, true);
        setTimeout(function () { track.removeEventListener('click', kill, true); }, 0);
      }
      updateArrows();
    }
    track.addEventListener('pointerup', end);
    track.addEventListener('pointercancel', end);

    window.addEventListener('resize', updateArrows, { passive: true });
    updateArrows();
  }

  /* ---- gallery lightbox (tiles are server-rendered) ---- */
  function initLightbox() {
    var tiles = $all('[data-lb]');
    if (!tiles.length) return;
    var srcs = tiles.map(function (t) { return t.getAttribute('data-full'); });
    var box = el('div', 'lightbox');
    box.innerHTML = '<button class="lightbox__close" aria-label="Close">' + ICONS.x + '</button>' +
      '<button class="lightbox__nav lightbox__nav--prev" aria-label="Previous">' + ICONS.chevL + '</button>' +
      '<img alt="">' +
      '<button class="lightbox__nav lightbox__nav--next" aria-label="Next">' + ICONS.chevR + '</button>';
    document.body.appendChild(box);
    var img = $('img', box), idx = 0;
    function show(i) { idx = (i + srcs.length) % srcs.length; img.src = srcs[idx]; }
    function open(i) { show(i); box.classList.add('is-open'); document.body.style.overflow = 'hidden'; }
    function close() { box.classList.remove('is-open'); document.body.style.overflow = ''; }
    tiles.forEach(function (t) {
      t.addEventListener('click', function () {
        if (/[?&]edit=1/.test(location.search)) return; // let the editor select it instead
        open(+t.getAttribute('data-lb'));
      });
    });
    $('.lightbox__close', box).addEventListener('click', close);
    $('.lightbox__nav--prev', box).addEventListener('click', function () { show(idx - 1); });
    $('.lightbox__nav--next', box).addEventListener('click', function () { show(idx + 1); });
    box.addEventListener('click', function (e) { if (e.target === box) close(); });
    document.addEventListener('keydown', function (e) {
      if (!box.classList.contains('is-open')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') show(idx - 1);
      if (e.key === 'ArrowRight') show(idx + 1);
    });
  }

  /* ---- scroll reveal + parallax ---- */
  function initReveal() {
    var items = $all('.reveal');
    if (reduceMotion || !('IntersectionObserver' in window)) { items.forEach(function (i) { i.classList.add('is-in'); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    items.forEach(function (i) { io.observe(i); });
  }

  function initParallax() {
    var layerEls = $all('[data-parallax] img:not([data-amb])'); /* photography + full-bleed — moves as a % of its own height */
    var motifs = $all('[data-amb]');            /* rooster marks + founder emblem — move in px, by data-speed */
    if (reduceMotion || (!layerEls.length && !motifs.length)) return;

    /* travel strengths are tokens on :root, so the CMS theme controls them */
    var cs = getComputedStyle(document.documentElement);
    var MEDIA = parseFloat(cs.getPropertyValue('--parallax-media')) || 18;   /* % of image height */
    var MOTIF = parseFloat(cs.getPropertyValue('--parallax-motif')) || 1.8;  /* multiplier */

    /* a section can boost its own travel via data-parallax-strength="30" */
    var layers = layerEls.map(function (img) {
      var host = img.closest('[data-parallax]');
      var s = host ? parseFloat(host.getAttribute('data-parallax-strength')) : NaN;
      return { img: img, strength: (s && s > 0) ? s : MEDIA };
    });

    var ticking = false;
    function update() {
      var vh = window.innerHeight;

      layers.forEach(function (L) {
        var img = L.img;
        var r = img.parentElement.getBoundingClientRect();
        if (r.bottom < -300 || r.top > vh + 300) return;
        var p = (r.top + r.height / 2 - vh / 2) / vh;   /* -0.5 .. 0.5 across the viewport */
        if (p > 0.5) p = 0.5; else if (p < -0.5) p = -0.5;
        img.style.transform = 'translate3d(0,' + (p * -L.strength).toFixed(2) + '%,0)';
      });

      motifs.forEach(function (m) {
        var host = m.closest('section') || m.parentElement;
        var r = host.getBoundingClientRect();
        if (r.bottom < -500 || r.top > vh + 500) return;
        var speed = parseFloat(m.getAttribute('data-speed') || '100');
        var p = (r.top + r.height / 2 - vh / 2) / vh;
        var shiftY = p * -(speed / 100) * 120 * MOTIF;           /* px — layers move at clearly different depths */
        var base = m.classList.contains('founder__art') ? ' translateY(-50%)' : '';
        m.style.transform = 'translate3d(0,' + shiftY.toFixed(1) + 'px,0)' + base;
      });

      ticking = false;
    }
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    window.addEventListener('resize', update, { passive: true });
    update();
  }

  /* ---- newsletter signup -> /api/subscribe -> Brevo ---- */
  function initSubscribe() {
    $all('form[data-subscribe]').forEach(function (f) {
      var msg = $('[data-subscribe-msg]', f.parentNode) || $('[data-subscribe-msg]');
      f.addEventListener('submit', function (e) {
        e.preventDefault();
        var btn = $('button[type="submit"], .btn', f);
        var label = btn ? btn.textContent : '';
        var data = {
          first_name: (f.querySelector('[name="first_name"]') || {}).value || '',
          last_name: (f.querySelector('[name="last_name"]') || {}).value || '',
          email: (f.querySelector('[name="email"]') || {}).value || '',
          company: (f.querySelector('[name="company"]') || {}).value || ''
        };
        if (msg) { msg.textContent = ''; msg.className = 'news__msg'; }
        if (btn) { btn.disabled = true; btn.textContent = 'Joining...'; }

        fetch('/api/subscribe', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data)
        })
          .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); })
          .then(function (res) {
            if (!res.ok) throw new Error(res.j.error || 'Something went wrong.');
            f.reset();
            if (btn) { btn.textContent = 'Welcome'; }
            if (msg) { msg.className = 'news__msg is-ok'; msg.textContent = 'You are on the list. Check your inbox.'; }
            setTimeout(function () { if (btn) { btn.textContent = label; btn.disabled = false; } }, 3000);
          })
          .catch(function (err) {
            if (btn) { btn.textContent = label; btn.disabled = false; }
            if (msg) { msg.className = 'news__msg is-err'; msg.textContent = err.message; }
          });
      });
    });
  }

  /* ---- Web3Forms (contact page) -> fetch submit so the visitor stays put ---- */
  function initWeb3Forms() {
    $all('form[data-web3]').forEach(function (f) {
      var msg = document.createElement('p');
      msg.className = 'news__msg';
      msg.setAttribute('role', 'status');
      msg.setAttribute('aria-live', 'polite');
      f.parentNode.insertBefore(msg, f.nextSibling);

      f.addEventListener('submit', function (e) {
        e.preventDefault();
        var btn = $('button[type="submit"], .btn', f);
        var label = btn ? btn.textContent : '';
        msg.textContent = ''; msg.className = 'news__msg';
        if (btn) { btn.disabled = true; btn.textContent = 'Sending...'; }

        fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: { Accept: 'application/json' },
          body: new FormData(f)
        })
          .then(function (r) { return r.json(); })
          .then(function (j) {
            if (!j.success) throw new Error(j.message || 'Could not send your message.');
            f.reset();
            if (btn) btn.textContent = 'Sent';
            msg.className = 'news__msg is-ok';
            msg.textContent = 'Thank you. We will be in touch shortly.';
            setTimeout(function () { if (btn) { btn.textContent = label; btn.disabled = false; } }, 3000);
          })
          .catch(function (err) {
            if (btn) { btn.textContent = label; btn.disabled = false; }
            msg.className = 'news__msg is-err';
            msg.textContent = err.message;
          });
      });
    });
  }

  /* ---- forms: local "thank you" when no Web3Forms key is wired yet ---- */
  function initForms() {
    $all('form[data-demo]').forEach(function (f) {
      f.addEventListener('submit', function (e) {
        e.preventDefault();
        var btn = $('button[type="submit"], .btn', f);
        if (btn) {
          var t = btn.textContent;
          btn.textContent = 'Thank you';
          btn.disabled = true;
          setTimeout(function () { btn.textContent = t; btn.disabled = false; f.reset(); }, 2400);
        }
      });
    });
  }

  /* ---- product detail ---- */
  function initPDP() {
    var pdp = $('[data-pdp]');
    if (!pdp) return;
    var mainImg = $('[data-pdp-main] img', pdp);
    $all('[data-pdp-thumb]', pdp).forEach(function (th) {
      th.addEventListener('click', function () {
        $all('[data-pdp-thumb]', pdp).forEach(function (x) { x.classList.remove('is-active'); });
        th.classList.add('is-active');
        mainImg.src = $('img', th).getAttribute('data-full');
      });
    });
    $all('[data-size]', pdp).forEach(function (s) {
      s.addEventListener('click', function () {
        $all('[data-size]', pdp).forEach(function (x) { x.classList.remove('is-active'); });
        s.classList.add('is-active');
      });
    });
    var q = $('[data-qty-val]', pdp), n = 1;
    if (q) {
      $('[data-qty-dec]', pdp).addEventListener('click', function () { n = Math.max(1, n - 1); q.textContent = n; });
      $('[data-qty-inc]', pdp).addEventListener('click', function () { n = n + 1; q.textContent = n; });
    }

    /* Stripe Checkout — only reachable when sales are live */
    var buy = $('[data-checkout]', pdp);
    if (buy) {
      buy.addEventListener('click', function () {
        var size = ($('[data-size].is-active', pdp) || {}).getAttribute
          ? $('[data-size].is-active', pdp).getAttribute('data-size') : 'regular';
        buy.disabled = true;
        buy.textContent = 'Redirecting…';
        fetch('/api/checkout', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            productId: buy.getAttribute('data-checkout'),
            size: size,
            qty: parseInt(q ? q.textContent : '1', 10) || 1
          })
        })
          .then(function (r) { return r.json(); })
          .then(function (d) {
            if (d.url) { location.href = d.url; return; }
            throw new Error(d.error || 'Checkout unavailable');
          })
          .catch(function (err) {
            buy.disabled = false;
            buy.textContent = 'Add to cart';
            alert(err.message);
          });
      });
    }
  }

  /* ---- 'Watch the film' lightbox ---- */
  function initFilm() {
    var triggers = $all('[data-film]');
    if (!triggers.length || !GCW.film) return;
    var box = el('div', 'lightbox');
    box.innerHTML = '<button class="lightbox__close" aria-label="Close">' + ICONS.x + '</button>' +
      '<video controls playsinline preload="none" style="max-width:100%;max-height:86vh" poster="' + (GCW.film.poster || '') + '">' +
      '<source src="' + (GCW.film.src || '') + '" type="video/mp4"></video>';
    document.body.appendChild(box);
    var v = $('video', box);
    function open() { box.classList.add('is-open'); document.body.style.overflow = 'hidden'; try { v.play(); } catch (e) {} }
    function close() { box.classList.remove('is-open'); document.body.style.overflow = ''; v.pause(); }
    triggers.forEach(function (t) { t.addEventListener('click', open); });
    $('.lightbox__close', box).addEventListener('click', close);
    box.addEventListener('click', function (e) { if (e.target === box) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && box.classList.contains('is-open')) close(); });
  }

  /* ---- hero video: fade in only once it can actually play ---- */
  function initHero() {
    var v = $('[data-hero-video]');
    if (!v) return;
    v.style.opacity = '0';
    v.style.transition = 'opacity .9s var(--ease)';
    function reveal() { v.style.opacity = '1'; }
    v.addEventListener('canplay', reveal);
    v.addEventListener('loadeddata', reveal);
    if (v.readyState >= 2) reveal();
  }


  /* ---------- 360 spin viewer (#spin) ----------
     Canvas frame-sequence player fed by Cloudinary frames (GCW.spin).
     Auto-rotates; pointer-drag scrubs 1:1 with flick inertia, then eases
     back to auto speed. Thumbs swap knots with a slide transition.
     Loading is lazy (IntersectionObserver) and progressive (coarse->fine). */
  function initSpin() {
    var host = $('[data-spin]');
    if (!host || !window.GCW || !GCW.spin || !GCW.spin.knots || !GCW.spin.knots.length) return;
    var S = GCW.spin;
    var stages = $('[data-spin-stages]', host);
    if (!stages) return;
    var barBox = $('[data-spin-load]', host);
    var bar = barBox ? $('i', barBox) : null;
    var thumbs = $all('[data-spin-thumb]', host);

    var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var BASE = reduced ? 0 : (S.baseSpeed || 15);      /* frames per second */
    var DIRC = S.dragDir || -1;
    var RESUME_MS = 1200;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var px = (stages.clientWidth || 640) * dpr;
    var LOCAL = S.base.charAt(0) === '/';                /* frames copied into assets/media */
    var W = px <= 850 ? 800 : (LOCAL || px <= 1250 ? 1200 : 1500);

    function pad3(n) { n = String(n); while (n.length < 3) n = '0' + n; return n; }
    function frameURL(k, i) {
      return LOCAL ? S.base + k.folder + '/f-' + pad3(i + 1) + '/w' + W + '.webp'
                   : S.base + 'f_auto,q_auto:good,w_' + W + '/' + k.folder + '/f-' + pad3(i + 1);
    }

    var cur = 0, viewers = [], started = false, visible = false;

    function makeViewer(k, idx) {
      var v = { k: k, frames: new Array(k.count), loaded: 0, frame: 0, vel: BASE,
                releaseVel: BASE, dragging: false, resumeT: null, loading: false };
      v.el = el('div', 'spin__stage' + (idx ? ' no-anim is-off-r' : ''));
      v.cv = document.createElement('canvas');
      v.cv.width = W; v.cv.height = W;
      v.ctx = v.cv.getContext('2d');
      v.el.appendChild(v.cv);
      stages.appendChild(v.el);

      v.preload = function () {
        if (v.loading) return; v.loading = true;
        var order = [], seen = {};
        [6, 3, 1].forEach(function (step) {
          for (var i = 0; i < k.count; i += step) if (!seen[i]) { seen[i] = 1; order.push(i); }
        });
        var inflight = 0, qi = 0;
        function prog() {
          if (viewers[cur] === v && bar) {
            bar.style.width = (100 * v.loaded / k.count) + '%';
            if (v.loaded >= k.count && barBox) barBox.classList.add('is-done');
          }
          if (v.loaded >= k.count) {
            var next = viewers[(idx + 1) % viewers.length];
            if (next && !next.loading) next.preload();   /* warm the other knot */
          }
        }
        function pump() {
          while (inflight < 8 && qi < order.length) {
            (function (i) {
              inflight++;
              var im = new Image();
              im.onload = function () { v.frames[i] = im; v.loaded++; inflight--; prog(); pump(); };
              im.onerror = function () { inflight--; pump(); };
              im.src = frameURL(k, i);
            })(order[qi++]);
          }
        }
        pump();
      };

      v.nearest = function (i) {
        if (v.frames[i]) return v.frames[i];
        for (var d = 1; d < k.count; d++) {
          var a = (i + d) % k.count, b = (i - d + k.count) % k.count;
          if (v.frames[b]) return v.frames[b];
          if (v.frames[a]) return v.frames[a];
        }
        return null;
      };

      v.draw = function () {
        var n = k.count;
        var i = ((Math.floor(v.frame) % n) + n) % n;
        var im = v.nearest(i);
        if (im) { v.ctx.clearRect(0, 0, W, W); v.ctx.drawImage(im, 0, 0, W, W); }
      };

      v.tick = function (dt) {
        if (!v.dragging) {
          if (v.resumeT !== null) {
            v.resumeT += dt * 1000;
            var t = Math.min(1, v.resumeT / RESUME_MS);
            var e = 1 - Math.pow(1 - t, 3);
            v.vel = v.releaseVel + (BASE - v.releaseVel) * e;
            if (t >= 1) v.resumeT = null;
          }
          v.frame += v.vel * dt;
        }
        v.draw();
      };

      var lastX = 0, lastT = 0, mv = 0, SENSV = k.count / 900;
      v.cv.addEventListener('pointerdown', function (e) {
        v.cv.setPointerCapture(e.pointerId);
        v.dragging = true; v.resumeT = null; mv = 0;
        v.cv.classList.add('is-grabbing');
        lastX = e.clientX; lastT = performance.now();
      });
      v.cv.addEventListener('pointermove', function (e) {
        if (!v.dragging) return;
        var now = performance.now();
        var dx = e.clientX - lastX;
        v.frame += DIRC * dx * SENSV;
        var dt = Math.max(1, now - lastT) / 1000;
        mv = 0.7 * mv + 0.3 * (DIRC * dx * SENSV / dt);
        lastX = e.clientX; lastT = now;
        v.draw();
      });
      function up() {
        if (!v.dragging) return;
        v.dragging = false;
        v.cv.classList.remove('is-grabbing');
        v.releaseVel = Math.max(-140, Math.min(140, mv));
        v.vel = v.releaseVel; v.resumeT = 0;
      }
      v.cv.addEventListener('pointerup', up);
      v.cv.addEventListener('pointercancel', up);
      return v;
    }

    S.knots.forEach(function (k, i) { viewers.push(makeViewer(k, i)); });

    function swapTo(to) {
      if (to === cur || !viewers[to]) return;
      var out = viewers[cur], inn = viewers[to];
      if (!inn.loading) inn.preload();
      inn.el.classList.add('no-anim');
      inn.el.classList.remove('is-off-r');
      inn.el.classList.add('is-off-l');
      inn.el.getBoundingClientRect();                 /* force reflow */
      inn.el.classList.remove('no-anim');
      requestAnimationFrame(function () {
        out.el.classList.remove('is-off-l');
        out.el.classList.add('is-off-r');             /* exit right */
        inn.el.classList.remove('is-off-l');          /* enter from left */
      });
      cur = to;
      thumbs.forEach(function (t, i) { t.classList.toggle('is-active', i === to); });
      if (barBox) barBox.classList.toggle('is-done', inn.loaded >= inn.k.count);
      if (bar) bar.style.width = (100 * inn.loaded / inn.k.count) + '%';
    }
    thumbs.forEach(function (t) {
      t.addEventListener('click', function () { swapTo(parseInt(t.getAttribute('data-spin-thumb'), 10) || 0); });
    });

    var last = 0;
    function loop(now) {
      var dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (visible) for (var i = 0; i < viewers.length; i++) viewers[i].tick(dt);
      requestAnimationFrame(loop);
    }
    function start() {
      if (started) return; started = true;
      viewers[0].preload();
      last = performance.now();
      requestAnimationFrame(loop);
    }
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          visible = en.isIntersecting;
          if (en.isIntersecting) start();
        });
      }, { rootMargin: '600px 0px' });
      io.observe(host);
    } else { visible = true; start(); }
  }

  function boot() {
    fillIcons();
    initHero();
    initNav();
    initCustomizer();
    initSpin();
    initLightbox();
    initGalleryStrip();
    initPDP();
    initFilm();
    initSubscribe();
    initWeb3Forms();
    initForms();
    initReveal();
    initParallax();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

/* ============================================================
   /admin VISUAL-EDITOR BRIDGE
   Only runs inside the CMS iframe with ?edit=1. Speaks the same
   {jrd:...} postMessage protocol as the other managed sites.
   ============================================================ */
(function () {
  'use strict';
  if (!/[?&]edit=1/.test(location.search) || window.parent === window) return;

  var st = document.createElement('style');
  st.textContent =
    '[data-edit],[data-edit-item]{cursor:pointer}' +
    '[data-edit]:hover{outline:2px dashed #c9a227;outline-offset:2px}' +
    '[data-edit-item]:hover{outline:2px dashed #e3c766;outline-offset:3px}' +
    '[data-edit].jrd-sel{outline:2px solid #c9a227;outline-offset:2px}' +
    '.jrd-drop{outline:3px solid #c9a227 !important;outline-offset:3px}' +
    '.jrd-drop-add{outline:3px dashed #c9a227 !important;outline-offset:4px}' +
    '.jrd-drag{opacity:.35}' +
    '#jrd-ins{position:fixed;z-index:2147483000;background:linear-gradient(180deg,#e3c766,#c9a227);border-radius:3px;box-shadow:0 0 0 1px rgba(13,13,13,.6),0 0 12px rgba(201,162,39,.85);pointer-events:none;display:none}' +
    '#jrd-badge{position:fixed;z-index:2147483001;transform:translate(-50%,-50%);background:rgba(13,13,13,.92);color:#e3c766;border:1px solid #c9a227;padding:7px 14px;font:600 11px/1.3 system-ui,sans-serif;letter-spacing:.1em;text-transform:uppercase;border-radius:999px;pointer-events:none;display:none;white-space:nowrap}';
  document.head.appendChild(st);

  /* floating drag helpers: a gold insertion divider (reorder) and a pill
     badge that says what a file drop will do — the pattern every polished
     CMS (Squarespace etc.) uses so you always know where things will land */
  var insBar = document.createElement('div'); insBar.id = 'jrd-ins';
  var badge = document.createElement('div'); badge.id = 'jrd-badge';
  function mountHelpers() { document.body.appendChild(insBar); document.body.appendChild(badge); }
  if (document.body) mountHelpers(); else document.addEventListener('DOMContentLoaded', mountHelpers);

  function showIns(over, useY, after) {
    var r = over.getBoundingClientRect();
    /* center the bar in the gap next to the tile's edge */
    if (useY) {
      insBar.style.left = (r.left + 2) + 'px';
      insBar.style.width = (r.width - 4) + 'px';
      insBar.style.height = '4px';
      insBar.style.top = ((after ? r.bottom + 4 : r.top - 8)) + 'px';
    } else {
      insBar.style.top = (r.top + 2) + 'px';
      insBar.style.height = (r.height - 4) + 'px';
      insBar.style.width = '4px';
      insBar.style.left = ((after ? r.right + 4 : r.left - 8)) + 'px';
    }
    insBar.style.display = 'block';
  }
  function hideIns() { insBar.style.display = 'none'; }
  function showBadge(el, text) {
    var r = el.getBoundingClientRect();
    badge.textContent = text;
    badge.style.left = (r.left + r.width / 2) + 'px';
    badge.style.top = Math.max(30, Math.min(window.innerHeight - 30, r.top + r.height / 2)) + 'px';
    badge.style.display = 'block';
  }
  function hideBadge() { badge.style.display = 'none'; }

  var selEl = null;
  function select(el) {
    if (selEl) { selEl.classList.remove('jrd-sel'); selEl.removeAttribute('contenteditable'); }
    selEl = el;
    if (selEl) {
      selEl.classList.add('jrd-sel');
      if (!selEl.hasAttribute('data-edit-media')) { selEl.setAttribute('contenteditable', 'true'); selEl.focus(); }
    }
  }

  document.addEventListener('click', function (e) {
    var leaf = e.target.closest('[data-edit]');
    var item = e.target.closest('[data-edit-item]');
    if (!leaf && !item) { select(null); parent.postMessage({ jrd: 'deselect' }, '*'); return; }
    e.preventDefault();
    e.stopPropagation();
    select(leaf || null);
    parent.postMessage({
      jrd: 'select',
      edit: leaf ? leaf.getAttribute('data-edit') : null,
      item: item ? item.getAttribute('data-edit-item') : null,
      media: (leaf && leaf.hasAttribute('data-edit-media')) ? (leaf.getAttribute('data-edit-media') || 'image') : null,
      text: (leaf && !leaf.hasAttribute('data-edit-media')) ? leaf.textContent : null
    }, '*');
  }, true);

  document.addEventListener('input', function (e) {
    if (e.target === selEl && selEl && selEl.hasAttribute('data-edit')) {
      parent.postMessage({ jrd: 'text', edit: selEl.getAttribute('data-edit'), value: selEl.textContent }, '*');
    }
  }, true);

  window.addEventListener('message', function (ev) {
    var d = ev.data || {};
    if (d.jrd === 'apply' && d.edit) {
      document.querySelectorAll('[data-edit="' + d.edit + '"]').forEach(function (el) {
        /* Only refuse the update while the caret is genuinely in THIS element,
           otherwise we would fight the typist. Selecting an element makes it
           contentEditable, so testing selEl + isContentEditable alone silently
           blocked every edit made from the CMS side panel, which is always the
           panel of the selected element. document.hasFocus() is false in this
           frame while the user is typing in the parent's panel. */
        var typingHere = el === selEl && el.isContentEditable &&
          document.hasFocus() && document.activeElement === el;
        if (d.force || !typingHere) el.textContent = d.value;
      });
    }
    if (d.jrd === 'item-remove' && d.file && d.arr != null && typeof d.idx === 'number') {
      var pref = d.file + '#' + d.arr + '#';
      var editPref = d.file + '#' + d.arr + '.';
      var victim = document.querySelector('[data-edit-item="' + pref + d.idx + '"]');
      if (victim) victim.remove();
      /* re-index the stamps after the removed item so further edits hit the right slots */
      document.querySelectorAll('[data-edit-item]').forEach(function (el2) {
        var v = el2.getAttribute('data-edit-item');
        if (v.indexOf(pref) === 0) {
          var n = parseInt(v.slice(pref.length), 10);
          if (n > d.idx) el2.setAttribute('data-edit-item', pref + (n - 1));
        }
      });
      document.querySelectorAll('[data-edit]').forEach(function (el2) {
        var v = el2.getAttribute('data-edit');
        if (v.indexOf(editPref) === 0) {
          var rest = v.slice(editPref.length), m2 = rest.match(/^(\d+)(\..*)?$/);
          if (m2) { var n2 = parseInt(m2[1], 10); if (n2 > d.idx) el2.setAttribute('data-edit', editPref + (n2 - 1) + (m2[2] || '')); }
        }
      });
    }
    if (d.jrd === 'styleapply' && d.edit) {
      document.querySelectorAll('[data-edit="' + d.edit + '"]').forEach(function (el) {
        if (d.color) el.style.setProperty('color', d.color, 'important'); else el.style.removeProperty('color');
        if (d.align) el.style.setProperty('text-align', d.align, 'important'); else el.style.removeProperty('text-align');
      });
    }
    /* a media field changed in the panel -> live-swap the image/video on the page */
    if (d.jrd === 'media-apply' && d.edit && d.url) {
      document.querySelectorAll('[data-edit="' + d.edit + '"]').forEach(function (el) {
        var m = (el.tagName === 'IMG' || el.tagName === 'VIDEO') ? el : el.querySelector('img,video');
        if (m) { m.src = d.url; if (m.tagName === 'VIDEO' && m.load) m.load(); setFocal(m, d.focal); }
      });
    }
    /* a non-media field of an item changed in the panel — mirror what we can */
    if (d.jrd === 'item-field' && d.file && d.arr != null && typeof d.idx === 'number' && d.key) {
      applyItemField(document.querySelector('[data-edit-item="' + d.file + '#' + d.arr + '#' + d.idx + '"]'),
        d.file + '#' + d.arr, d.key, d.value);
    }
    /* an item's image was replaced (panel upload or file dropped on its tile) */
    if (d.jrd === 'item-media' && d.file && d.arr != null && typeof d.idx === 'number' && d.url) {
      var host = document.querySelector('[data-edit-item="' + d.file + '#' + d.arr + '#' + d.idx + '"]');
      if (host) {
        var hm = (host.tagName === 'IMG' || host.tagName === 'VIDEO') ? host : host.querySelector('img,video');
        if (hm) { hm.src = d.url; if (hm.tagName === 'VIDEO' && hm.load) hm.load(); setFocal(hm, d.focal); }
        if (host.hasAttribute('data-full')) host.setAttribute('data-full', d.url);
      }
    }
    /* a new item was added at the TOP of a list (file dropped on the section):
       clone the first tile as a stand-in preview and shift every stamp up one */
    if (d.jrd === 'item-add' && d.file && d.arr != null && d.url) {
      var pref2 = d.file + '#' + d.arr + '#';
      var editPref2 = d.file + '#' + d.arr + '.';
      var first = document.querySelector('[data-edit-item="' + pref2 + '0"]');
      var clone = first ? first.cloneNode(true) : null;
      document.querySelectorAll('[data-edit-item]').forEach(function (el2) {
        var v = el2.getAttribute('data-edit-item');
        if (v.indexOf(pref2) === 0) el2.setAttribute('data-edit-item', pref2 + (parseInt(v.slice(pref2.length), 10) + 1));
      });
      document.querySelectorAll('[data-edit]').forEach(function (el2) {
        var v = el2.getAttribute('data-edit');
        if (v.indexOf(editPref2) === 0) {
          var rest = v.slice(editPref2.length), m2 = rest.match(/^(\d+)(\..*)?$/);
          if (m2) el2.setAttribute('data-edit', editPref2 + (parseInt(m2[1], 10) + 1) + (m2[2] || ''));
        }
      });
      if (clone && first) {
        var cm = (clone.tagName === 'IMG' || clone.tagName === 'VIDEO') ? clone : clone.querySelector('img,video');
        if (cm) { cm.src = d.url; if (cm.tagName === 'VIDEO' && cm.load) cm.load(); setFocal(cm, d.focal); }
        if (clone.hasAttribute('data-full')) clone.setAttribute('data-full', d.url);
        /* the clone inherited the donor tile's look — normalize it to the
           NEW item's actual field values (size, caption, ...) */
        if (d.item && typeof d.item === 'object') {
          Object.keys(d.item).forEach(function (k) { applyItemField(clone, d.file + '#' + d.arr, k, d.item[k]); });
        }
        first.parentNode.insertBefore(clone, first);
      }
      markDraggables();
    }
  });

  function setFocal(im, f) {
    if (!im) return;
    im.style.objectPosition = (f && typeof f.x === 'number') ? (f.x + '% ' + f.y + '%') : '';
  }

  /* map an item's data fields onto its visible tile where that makes sense */
  function applyItemField(host, base, key, value) {
    if (!host) return;
    if (key === 'alt') { var im = host.querySelector('img'); if (im) im.alt = value || ''; }
    if (base === 'gallery.json#items' && key === 'span') {
      host.classList.remove('mtile--tall', 'mtile--wide');
      if (value === 'tall') host.classList.add('mtile--tall');
      else if (value === 'wide') host.classList.add('mtile--wide');
    }
  }

  /* ============================================================
     ON-PAGE MEDIA DROPS + DRAG-TO-REORDER (edit mode only)
     - drop an image file from your computer ONTO a tile  -> replace it
     - drop it into the open area of a list's section     -> add it
     - drag a tile onto a sibling                          -> reorder
     The upload itself happens in the /admin parent (it holds the auth);
     the page just reports what was dropped where.
     ============================================================ */
  function stampBase(v) { return v.slice(0, v.lastIndexOf('#')); }
  function stampIdx(v) { return parseInt(v.slice(v.lastIndexOf('#') + 1), 10); }

  function markDraggables() {
    var counts = {};
    document.querySelectorAll('[data-edit-item]').forEach(function (el) {
      var b = stampBase(el.getAttribute('data-edit-item'));
      counts[b] = (counts[b] || 0) + 1;
    });
    document.querySelectorAll('[data-edit-item]').forEach(function (el) {
      if (counts[stampBase(el.getAttribute('data-edit-item'))] > 1) el.setAttribute('draggable', 'true');
    });
  }

  /* remap stamps after moving index `from` -> `to` inside base (file#arr) */
  function remapMove(base, from, to) {
    var pref = base + '#';
    var editPref = base + '.';   /* leaf stamps: file#arr.idx.field */
    function newIdx(n) {
      if (n === from) return to;
      if (from < to && n > from && n <= to) return n - 1;
      if (to < from && n >= to && n < from) return n + 1;
      return n;
    }
    document.querySelectorAll('[data-edit-item]').forEach(function (el) {
      var v = el.getAttribute('data-edit-item');
      if (stampBase(v) === base) el.setAttribute('data-edit-item', pref + newIdx(stampIdx(v)));
    });
    document.querySelectorAll('[data-edit]').forEach(function (el) {
      var v = el.getAttribute('data-edit');
      if (v.indexOf(editPref) === 0) {
        var rest = v.slice(editPref.length), m = rest.match(/^(\d+)(\..*)?$/);
        if (m) el.setAttribute('data-edit', editPref + newIdx(parseInt(m[1], 10)) + (m[2] || ''));
      }
    });
  }

  function isFileDrag(e) {
    var t = e.dataTransfer && e.dataTransfer.types;
    return !!t && Array.prototype.indexOf.call(t, 'Files') >= 0;
  }
  /* walking up from `node`, find the nearest ancestor whose stamped items all
     belong to ONE list — that list is the add-target for a loose file drop */
  function arrTargetOf(node) {
    var el = node && node.nodeType === 1 ? node : (node && node.parentElement);
    while (el && el !== document.body) {
      var stamped = el.querySelectorAll('[data-edit-item]');
      if (stamped.length) {
        var base = null;
        for (var i = 0; i < stamped.length; i++) {
          var b = stampBase(stamped[i].getAttribute('data-edit-item'));
          if (base === null) base = b;
          else if (b !== base) return null;   /* mixed lists here — no clear target */
        }
        return { el: el, arr: base };
      }
      el = el.parentElement;
    }
    return null;
  }

  var dropEl = null;
  function clearDrop() { if (dropEl) { dropEl.classList.remove('jrd-drop', 'jrd-drop-add'); dropEl = null; } hideBadge(); }

  var drag = null;      /* {el, base, idx} while a tile is being dragged */
  function clearInd() { hideIns(); }
  function dropPos(over, e) {
    var r = over.getBoundingClientRect();
    var pw = (over.parentElement && over.parentElement.clientWidth) || r.width;
    var useY = r.width > pw * 0.8;   /* full-width rows stack vertically */
    var after = useY ? ((e.clientY - r.top) > r.height / 2) : ((e.clientX - r.left) > r.width / 2);
    return { useY: useY, after: after };
  }

  document.addEventListener('dragstart', function (e) {
    var el = e.target && e.target.closest && e.target.closest('[data-edit-item]');
    if (!el || !el.hasAttribute('draggable')) return;
    var v = el.getAttribute('data-edit-item');
    drag = { el: el, base: stampBase(v), idx: stampIdx(v) };
    el.classList.add('jrd-drag');
    try { e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', v); } catch (_) {}
  });
  document.addEventListener('dragend', function () {
    if (drag) drag.el.classList.remove('jrd-drag');
    drag = null; clearInd(); clearDrop();
  });
  /* the drag left the page entirely (OS files pulled back out) — clean up */
  document.addEventListener('dragleave', function (e) {
    if (!e.relatedTarget && (e.target === document.documentElement || e.target === document.body)) { clearDrop(); clearInd(); }
  });

  document.addEventListener('dragover', function (e) {
    if (isFileDrag(e)) {
      e.preventDefault();
      var t = e.target.closest && e.target.closest('[data-edit-item]');
      if (t) {
        if (t !== dropEl) { clearDrop(); dropEl = t; t.classList.add('jrd-drop'); }
        showBadge(t, 'Drop to replace this image');
      } else {
        var a = arrTargetOf(e.target);
        var el = a && a.el;
        if (el !== dropEl) { clearDrop(); if (el) { dropEl = el; el.classList.add('jrd-drop-add'); } }
        if (el) showBadge(el, 'Drop to add');
      }
      return;
    }
    if (!drag) return;
    var over = e.target.closest && e.target.closest('[data-edit-item]');
    if (!over || over === drag.el || stampBase(over.getAttribute('data-edit-item')) !== drag.base) { clearInd(); return; }
    e.preventDefault();
    try { e.dataTransfer.dropEffect = 'move'; } catch (_) {}
    var pos = dropPos(over, e);
    showIns(over, pos.useY, pos.after);   /* the gold divider marks the exact slot */
  });

  document.addEventListener('drop', function (e) {
    if (isFileDrag(e)) {
      e.preventDefault();
      var files = Array.prototype.slice.call(e.dataTransfer.files || []);
      var t = e.target.closest && e.target.closest('[data-edit-item]');
      var target = null;
      if (t) target = { item: t.getAttribute('data-edit-item') };
      else { var a = arrTargetOf(e.target); if (a) target = { arr: a.arr }; }
      clearDrop();
      if (!target || !files.length) return;
      /* Read the bytes HERE and transfer raw buffers to /admin. Passing the
         File objects themselves can fail later with "Failed to fetch" —
         Chromium sometimes can't re-read a cross-document cloned file handle
         at upload time. Buffers are copied up front, so they always work. */
      Promise.all(files.map(function (f) {
        return f.arrayBuffer().then(function (buf) {
          return { name: f.name, type: f.type, size: f.size, buf: buf };
        });
      })).then(function (payload) {
        var msg = { jrd: 'files-drop', item: target.item || null, arr: target.arr || null, files: payload };
        parent.postMessage(msg, '*', payload.map(function (p) { return p.buf; }));
      }).catch(function () { /* unreadable file — nothing to send */ });
      return;
    }
    if (!drag) return;
    var over = e.target.closest && e.target.closest('[data-edit-item]');
    clearInd();
    if (!over || over === drag.el || stampBase(over.getAttribute('data-edit-item')) !== drag.base) return;
    e.preventDefault();
    var overIdx = stampIdx(over.getAttribute('data-edit-item'));
    var pos = dropPos(over, e);
    var to = overIdx + (pos.after ? 1 : 0);
    if (drag.idx < to) to--;
    if (to === drag.idx) return;
    if (pos.after) over.parentNode.insertBefore(drag.el, over.nextSibling);
    else over.parentNode.insertBefore(drag.el, over);
    var fa = drag.base.split('#');
    remapMove(drag.base, drag.idx, to);
    parent.postMessage({ jrd: 'item-move', file: fa[0], arr: fa[1], from: drag.idx, to: to }, '*');
  });

  markDraggables();

  parent.postMessage({ jrd: 'ready', page: location.pathname }, '*');
})();
