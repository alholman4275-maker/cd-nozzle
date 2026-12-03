/* CD Nozzle Lab, site v2. Plain JavaScript, no libraries, no network calls.
   Every feature here is an enhancement: with this file missing the page still reads,
   the videos still play (as links to the files) and the chart falls back to an image. */
(function () {
  'use strict';

  var doc = document;
  var root = doc.documentElement;
  var reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var hasIO = 'IntersectionObserver' in window;

  function $(sel, ctx) { return (ctx || doc).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || doc).querySelectorAll(sel)); }
  function onMQ(mq, fn) { if (mq.addEventListener) mq.addEventListener('change', fn); else if (mq.addListener) mq.addListener(fn); }
  function smooth() { return reduceMotion ? 'auto' : 'smooth'; }

  // remember whether the last press was mouse, touch or pen (Safari's click events carry no pointerType)
  var lastPointer = 'mouse';
  doc.addEventListener('pointerdown', function (e) { lastPointer = e.pointerType || 'mouse'; }, true);

  /* ---------- 1. Header: shrink and shadow after 80 px ---------- */
  var header = $('#top-bar');
  var headTick = false;
  function headerState() {
    headTick = false;
    if (header) header.classList.toggle('is-scrolled', (window.pageYOffset || root.scrollTop) > 80);
  }
  window.addEventListener('scroll', function () {
    if (!headTick) { headTick = true; requestAnimationFrame(headerState); }
  }, { passive: true });
  headerState();

  /* ---------- 1b. Frames that scroll sideways get a keyboard stop and a name, only while they overflow ---------- */
  function scrollFrames() {
    $$('.diagram-scroll, .table-wrap').forEach(function (el) {
      var over = el.scrollWidth > el.clientWidth + 1;
      if (over && !el.hasAttribute('tabindex')) {
        var cap = el.querySelector('caption');
        el.setAttribute('tabindex', '0');
        el.setAttribute('role', 'region');
        el.setAttribute('aria-label', el.getAttribute('data-label') || ((cap ? cap.textContent.trim() : 'Table') + ', scrolls sideways'));
        el.setAttribute('data-auto-tab', '');
      } else if (!over && el.hasAttribute('data-auto-tab')) {
        ['tabindex', 'role', 'aria-label', 'data-auto-tab'].forEach(function (a) { el.removeAttribute(a); });
      }
    });
  }
  scrollFrames();
  var sfTimer = null;
  window.addEventListener('resize', function () { clearTimeout(sfTimer); sfTimer = setTimeout(scrollFrames, 200); });
  window.addEventListener('load', scrollFrames);

  /* ---------- 2. Phone menu (full screen) ---------- */
  var toggle = $('.menu-toggle');
  var nav = $('#main-nav');
  var mainEl = $('#main');
  var footerEl = $('.site-footer');
  function menuOpen() { return !!(nav && nav.classList.contains('is-open')); }
  function setMenu(open, focusToggle) {
    if (!nav || !toggle) return;
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    var use = toggle.querySelector('use');
    if (use) use.setAttribute('href', open ? '#i-close' : '#i-menu');
    doc.body.classList.toggle('menu-open', open);
    [mainEl, footerEl].forEach(function (el) { if (el) { el.inert = open; if (open) el.setAttribute('aria-hidden', 'true'); else el.removeAttribute('aria-hidden'); } });
    if (open) {
      var first = nav.querySelector('a');
      if (first) first.focus();
    } else if (focusToggle) {
      toggle.focus();
    }
  }
  if (toggle && nav) {
    toggle.addEventListener('click', function () { setMenu(!menuOpen(), true); });
    nav.addEventListener('click', function (e) {
      if (menuOpen() && e.target.closest && e.target.closest('a')) setMenu(false, false);
    });
    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menuOpen()) setMenu(false, true);
    });
    onMQ(window.matchMedia('(min-width: 1100px)'), function (e) { if (e.matches && menuOpen()) setMenu(false, false); });
  }

  /* ---------- 3. Underline the nav link for the section in view ---------- */
  var navGroup = {
    summary: 'summary', journey: 'summary',
    how: 'how',
    design: 'design', nozzles: 'design',
    rig: 'rig', losses: 'rig', schlieren: 'rig', testing: 'rig',
    results: 'results', videos: 'results',
    team: 'team'
  };
  var navLinks = {};
  $$('#main-nav a[href^="#"]').forEach(function (a) { navLinks[a.getAttribute('href').slice(1)] = a; });
  var currentNav = null;
  function setNav(sectionId) {
    var key = navGroup[sectionId] || null;
    if (key === currentNav) return;
    if (currentNav && navLinks[currentNav]) navLinks[currentNav].removeAttribute('aria-current');
    if (key && navLinks[key]) navLinks[key].setAttribute('aria-current', 'true');
    currentNav = key;
  }
  if (hasIO) {
    var navIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) setNav(en.target.id); });
    }, { rootMargin: '-40% 0px -59% 0px' });
    $$('main > section[id]').forEach(function (s) { navIO.observe(s); });
  }

  /* ---------- 4. Reveal on scroll (CSS only hides when motion is allowed) ---------- */
  var reveals = $$('.reveal');
  function revealAll() { reveals.forEach(function (el) { el.classList.add('is-in'); }); }
  if (hasIO && !reduceMotion) {
    var revIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); revIO.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.01 });
    reveals.forEach(function (el) { revIO.observe(el); });
  } else {
    revealAll();
  }
  window.addEventListener('beforeprint', revealAll);

  /* ---------- 5. Count the stat numbers up once (skipped with reduced motion) ---------- */
  function fmt(v, dec) { return v.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }); }
  var counters = $$('[data-count]');
  if (hasIO && !reduceMotion && counters.length) {
    counters.forEach(function (el) {
      var raw = el.getAttribute('data-count');
      var shown = el.textContent;
      var keep = doc.createElement('span');
      keep.className = 'cnt-final';
      keep.textContent = shown;
      var anim = doc.createElement('span');
      anim.className = 'cnt-anim';
      anim.setAttribute('aria-hidden', 'true');
      anim.textContent = shown;
      el.textContent = '';
      el.classList.add('cnt');
      el.appendChild(keep);
      el.appendChild(anim);
      el._count = { target: parseFloat(raw.replace(/,/g, '')), dec: (raw.split('.')[1] || '').length, anim: anim, shown: shown };
    });
    var cntIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        cntIO.unobserve(en.target);
        var c = en.target._count;
        var start = null;
        var dur = 1100;
        en.target.classList.add('is-counting');
        c.anim.textContent = fmt(0, c.dec);
        function frame(ts) {
          if (start === null) start = ts;
          var k = Math.min(1, (ts - start) / dur);
          var eased = 1 - Math.pow(1 - k, 3);
          c.anim.textContent = fmt(c.target * eased, c.dec);
          if (k < 1) requestAnimationFrame(frame);
          else { c.anim.textContent = c.shown; en.target.classList.remove('is-counting'); }
        }
        requestAnimationFrame(frame);
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { cntIO.observe(el); });
  }

  /* ---------- 6. Nozzle diagram: hover or tap a part ---------- */
  var parts = $$('.part[data-part]');
  var hits = $$('.nz-part[data-part]');
  var hotPart = null;
  function setHot(name) {
    hotPart = name;
    parts.forEach(function (p) { p.classList.toggle('is-active', p.getAttribute('data-part') === name); });
    hits.forEach(function (h) { h.classList.toggle('is-hot', h.getAttribute('data-part') === name); });
  }
  parts.concat(hits).forEach(function (el) {
    var name = el.getAttribute('data-part');
    el.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') setHot(name); });
    el.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') setHot(null); });
    el.addEventListener('click', function () { if (lastPointer !== 'mouse') setHot(hotPart === name ? null : name); });
  });

  /* ---------- 7. Schlieren explainer: scroll-driven on large screens, buttons and arrow keys everywhere ---------- */
  var schl = $('.schl-svg');
  var steps = $$('.steps .step[data-step]');
  if (schl && steps.length === 4) {
    var dots = $$('.schl-dots [data-goto]');
    var prevB = $('[data-schl="prev"]');
    var nextB = $('[data-schl="next"]');
    var live = $('#schl-live');
    var wideSteps = window.matchMedia('(min-width: 1000px)');
    var cur = 0;
    var setStep = function (n, announce) {
      n = Math.max(1, Math.min(4, n));
      if (n !== cur) {
        cur = n;
        schl.setAttribute('data-step', String(n));
        steps.forEach(function (s) { s.classList.toggle('is-active', +s.getAttribute('data-step') === n); });
        dots.forEach(function (d) { d.setAttribute('aria-pressed', +d.getAttribute('data-goto') === n ? 'true' : 'false'); });
        if (prevB) prevB.setAttribute('aria-disabled', n === 1 ? 'true' : 'false');
        if (nextB) nextB.setAttribute('aria-disabled', n === 4 ? 'true' : 'false');
      }
      if (announce && live) {
        var h = steps[n - 1].querySelector('h3');
        live.textContent = 'Step ' + n + ' of 4: ' + (h ? h.textContent.replace(/^\s*\d+\s*/, '') : '');
      }
    };
    var go = function (n) {
      n = Math.max(1, Math.min(4, n));
      setStep(n, true);
      if (wideSteps.matches) {
        // keep the scrolling text in step with the diagram
        var r = steps[n - 1].getBoundingClientRect();
        var mid = window.innerHeight / 2;
        if (r.top > mid || r.bottom < mid) steps[n - 1].scrollIntoView({ block: 'center', behavior: smooth() });
      }
    };
    if (prevB) prevB.addEventListener('click', function () { if (cur > 1) go(cur - 1); });
    if (nextB) nextB.addEventListener('click', function () { if (cur < 4) go(cur + 1); });
    dots.forEach(function (d) { d.addEventListener('click', function () { go(+d.getAttribute('data-goto')); }); });
    steps.forEach(function (s) { s.addEventListener('click', function () { go(+s.getAttribute('data-step')); }); });
    var controls = $('.schl-controls');
    if (controls) {
      controls.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight') { e.preventDefault(); go(cur + 1); }
        else if (e.key === 'ArrowLeft') { e.preventDefault(); go(cur - 1); }
        else if (e.key === 'Home') { e.preventDefault(); go(1); }
        else if (e.key === 'End') { e.preventDefault(); go(4); }
      });
    }
    setStep(1, false);
    if (hasIO) {
      var stepIO = new IntersectionObserver(function (entries) {
        if (!wideSteps.matches) return;
        entries.forEach(function (en) { if (en.isIntersecting) setStep(+en.target.getAttribute('data-step'), false); });
      }, { rootMargin: '-45% 0px -45% 0px' });
      steps.forEach(function (s) { stepIO.observe(s); });
    }
  }

  /* ---------- 8. Results photo: labels slider ---------- */
  var cmp = $('#compare');
  var range = $('#compare-range');
  var cmpToggle = $('#compare-toggle');
  var cmpFrame = $('#compare .compare-frame');
  if (cmp && range && cmpToggle && cmpFrame) {
    var setReveal = function (v) {
      v = Math.max(0, Math.min(100, Math.round(v)));
      cmp.style.setProperty('--reveal', v + '%');
      range.value = String(v);
      range.setAttribute('aria-valuetext', v >= 100 ? 'Labels fully shown' : v <= 0 ? 'Labels hidden, clean photo' : 'Labels shown on the left ' + v + ' percent of the photo');
      cmpToggle.textContent = v > 0 ? 'Hide labels' : 'Show labels';
    };
    var pct = function (e) {
      var r = cmpFrame.getBoundingClientRect();
      return (e.clientX - r.left) / r.width * 100;
    };
    range.addEventListener('input', function () { setReveal(+range.value); });
    cmpToggle.addEventListener('click', function () { setReveal(+range.value > 0 ? 0 : 100); });
    // one tap or click on the photo moves the divider there; a mouse can also drag it
    cmpFrame.addEventListener('click', function (e) { setReveal(pct(e)); });
    var dragging = false;
    cmpFrame.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse') return;
      dragging = true;
      if (cmpFrame.setPointerCapture) cmpFrame.setPointerCapture(e.pointerId);
      setReveal(pct(e));
    });
    cmpFrame.addEventListener('pointermove', function (e) { if (dragging) setReveal(pct(e)); });
    ['pointerup', 'pointercancel'].forEach(function (t) { cmpFrame.addEventListener(t, function () { dragging = false; }); });
    setReveal(+range.value);
  }

  /* ---------- 9. Prototype row arrows ---------- */
  var rail = $('#proto-rail');
  if (rail) {
    var rPrev = $('[data-rail="prev"]');
    var rNext = $('[data-rail="next"]');
    var railStep = function () {
      var li = rail.querySelector('li');
      return li ? li.getBoundingClientRect().width + 20 : rail.clientWidth * 0.8;
    };
    var railState = function () {
      var max = rail.scrollWidth - rail.clientWidth - 2;
      if (rPrev) rPrev.setAttribute('aria-disabled', rail.scrollLeft <= 2 ? 'true' : 'false');
      if (rNext) rNext.setAttribute('aria-disabled', rail.scrollLeft >= max ? 'true' : 'false');
    };
    if (rPrev) rPrev.addEventListener('click', function () { rail.scrollBy({ left: -railStep(), behavior: smooth() }); });
    if (rNext) rNext.addEventListener('click', function () { rail.scrollBy({ left: railStep(), behavior: smooth() }); });
    rail.addEventListener('scroll', function () { requestAnimationFrame(railState); }, { passive: true });
    window.addEventListener('resize', railState);
    railState();
  }

  /* ---------- 10. Lightbox for videos and enlarged images ---------- */
  var dlg = $('#lightbox');
  if (dlg && typeof dlg.showModal === 'function') {
    var lbTitle = $('#lb-title');
    var lbVideoWrap = $('.lb-video', dlg);
    var lbVideo = $('.lb-video video', dlg);
    var lbImageWrap = $('.lb-image', dlg);
    var lbBody = $('.lb-body', dlg);
    var lbClose = $('.lb-close', dlg);
    var opener = null;

    var openDialog = function (trigger) {
      opener = trigger;
      doc.body.classList.add('lb-open');
      dlg.showModal();
      if (lbClose) lbClose.focus();
    };
    var openVideo = function (a) {
      var card = a.closest('.vcard');
      lbTitle.textContent = card ? card.querySelector('h3').textContent : 'Video';
      lbImageWrap.hidden = true;
      lbImageWrap.textContent = '';
      lbVideoWrap.hidden = false;
      lbVideo.setAttribute('poster', a.getAttribute('data-poster') || '');
      if (a.getAttribute('data-w')) { lbVideo.setAttribute('width', a.getAttribute('data-w')); lbVideo.setAttribute('height', a.getAttribute('data-h')); }
      lbVideo.setAttribute('src', a.getAttribute('href'));
      lbBody.textContent = '';
      if (card) {
        var ul = card.querySelector('.vbody ul');
        var notes = card.querySelector('.vnotes');
        if (ul) lbBody.appendChild(ul.cloneNode(true));
        if (notes) lbBody.appendChild(notes.cloneNode(true));
      }
      openDialog(a);
      // the visitor asked for this clip, so start it; it has no sound track
      var playing = lbVideo.play();
      if (playing && playing.catch) playing.catch(function () { /* controls stay available */ });
    };
    var openImage = function (a) {
      var src = a.querySelector('img');
      var fig = a.closest('figure');
      var cap = fig ? fig.querySelector('figcaption:not(.visually-hidden)') : null;
      lbTitle.textContent = a.getAttribute('data-title') || 'Image';
      lbVideoWrap.hidden = true;
      lbImageWrap.textContent = '';
      var img = doc.createElement('img');
      img.src = a.getAttribute('href');
      img.alt = src ? src.alt : '';
      if (src && src.getAttribute('width')) { img.width = +src.getAttribute('width'); img.height = +src.getAttribute('height'); }
      lbImageWrap.appendChild(img);
      lbImageWrap.hidden = false;
      lbBody.textContent = '';
      if (cap) { var p = doc.createElement('p'); p.textContent = cap.textContent.trim(); lbBody.appendChild(p); }
      openDialog(a);
    };

    dlg.addEventListener('close', function () {
      lbVideo.pause();
      lbVideo.removeAttribute('src');
      lbVideo.removeAttribute('poster');
      lbVideo.load();
      lbImageWrap.textContent = '';
      doc.body.classList.remove('lb-open');
      if (opener && opener.focus) opener.focus();
      opener = null;
    });
    if (lbClose) lbClose.addEventListener('click', function () { dlg.close(); });
    // a click on the dimmed backdrop lands on the dialog element itself
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });

    var plainClick = function (e) { return !(e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button > 0); };
    $$('a.vthumb[data-video]').forEach(function (a) {
      a.addEventListener('click', function (e) { if (plainClick(e)) { e.preventDefault(); openVideo(a); } });
    });
    $$('a.zoom').forEach(function (a) {
      a.addEventListener('click', function (e) { if (plainClick(e)) { e.preventDefault(); openImage(a); } });
    });
  }

  /* ---------- 11. Virtual lab: load the simulator in place on large screens ---------- */
  var lab = $('#lab-frame');
  if (lab && hasIO && window.matchMedia('(min-width: 900px)').matches) {
    var labIO = new IntersectionObserver(function (entries) {
      if (!entries[0].isIntersecting) return;
      labIO.disconnect();
      var f = doc.createElement('iframe');
      f.src = 'lab/simulator.html';
      f.title = 'Virtual lab: CD nozzle flow simulator';
      lab.textContent = '';
      lab.appendChild(f);
      var bar = doc.createElement('p');
      bar.className = 'lab-bar';
      var note = doc.createElement('span');
      note.textContent = 'A model, not measured data. It assumes ideal flow except across shocks.';
      var link = doc.createElement('a');
      link.href = 'lab/simulator.html';
      link.textContent = 'Open the virtual lab full screen';
      bar.appendChild(note);
      bar.appendChild(link);
      lab.parentNode.insertBefore(bar, lab.nextSibling);
    }, { rootMargin: '600px 0px' });
    labIO.observe(lab);
  }

  /* ---------- 12. Pressure chart (inline SVG, drawn from data/pressure.js) ---------- */
  var chartCard = $('#pressure-chart');
  if (chartCard && hasIO) {
    var chartIO = new IntersectionObserver(function (entries) {
      if (!entries[0].isIntersecting) return;
      chartIO.disconnect();
      if (window.PRESSURE_DATA) { drawChart(window.PRESSURE_DATA); return; }
      var s = doc.createElement('script');
      s.src = 'data/pressure.js';
      s.onload = function () { if (window.PRESSURE_DATA) drawChart(window.PRESSURE_DATA); };
      doc.head.appendChild(s);
    }, { rootMargin: '800px 0px' });
    chartIO.observe(chartCard);
  }

  function drawChart(D) {
    var host = $('#chart-host');
    var fallback = $('#chart-fallback');
    var toggles = $('#run-toggles');
    var theory = $('#theory-details');
    var liveC = $('#chart-live');
    if (!host || !D || !D.runs || !D.runs.length) return;

    var NS = 'http://www.w3.org/2000/svg';
    // colors checked with a color-vision-deficiency validator; each run also has its own line style
    var STYLE = [
      { color: '#753BBD', dash: '', width: 2.25, css: 'solid' },
      { color: '#3B82C4', dash: '9 5', width: 2.25, css: 'dashed' },
      { color: '#E0662A', dash: '0.5 5', width: 3, css: 'dotted' }
    ];
    var ROOM = 14.3;
    var X0 = 0, X1 = 60, Y0 = 10, Y1 = 20;
    var runs = D.runs.slice(0, 3).map(function (r, i) {
      return { label: r.label, p: r.p, dt: r.dt || 0.1, cross: r.t_cross, style: STYLE[i], on: true, tEnd: (r.p.length - 1) * (r.dt || 0.1) };
    });

    var svg = null, geo = null, tip = null, overlay = null, focusT = null;

    function mk(name, attrs, parent) {
      var e = doc.createElementNS(NS, name);
      for (var k in attrs) if (Object.prototype.hasOwnProperty.call(attrs, k)) e.setAttribute(k, attrs[k]);
      if (parent) parent.appendChild(e);
      return e;
    }
    function txt(parent, x, y, s, attrs) {
      var a = attrs || {};
      a.x = x; a.y = y;
      var t = mk('text', a, parent);
      t.textContent = s;
      return t;
    }

    function build() {
      var W = Math.round(host.clientWidth);
      if (W < 50) return;
      var narrow = W < 560;
      var H = Math.round(Math.max(270, Math.min(440, W * (narrow ? 0.85 : 0.42))));
      var m = { l: narrow ? 34 : 46, r: narrow ? 10 : 122, t: 30, b: narrow ? 42 : 48 };
      var pw = W - m.l - m.r, ph = H - m.t - m.b;
      var sx = function (t) { return m.l + (t - X0) / (X1 - X0) * pw; };
      var sy = function (p) { return m.t + (Y1 - p) / (Y1 - Y0) * ph; };
      geo = { W: W, H: H, m: m, pw: pw, ph: ph, sx: sx, sy: sy, narrow: narrow };

      if (svg) svg.parentNode.removeChild(svg);
      svg = mk('svg', {
        class: 'chart-svg', viewBox: '0 0 ' + W + ' ' + H, width: W, height: H, role: 'img', tabindex: '0',
        'aria-label': 'Line chart of exit pressure against time for three runs. Each starts between 17.6 and 19.1 psia, falls steadily, drops below room pressure (14.3 psia) between 22 and 36 seconds, and ends near 11 to 12 psia. Use the left and right arrow keys to read values. The same numbers are in the table below.'
      });

      // grid and axes: solid hairlines
      var g = mk('g', {}, svg);
      for (var p = Y0; p <= Y1; p += 2) {
        mk('line', { x1: m.l, x2: m.l + pw, y1: sy(p), y2: sy(p), stroke: p === Y0 ? '#B9B1C8' : '#ECE7F3', 'stroke-width': 1 }, g);
        txt(g, m.l - 8, sy(p) + 4, String(p), { 'text-anchor': 'end' });
      }
      for (var t = X0; t <= X1; t += 10) {
        mk('line', { x1: sx(t), x2: sx(t), y1: m.t + ph, y2: m.t + ph + 5, stroke: '#B9B1C8', 'stroke-width': 1 }, g);
        txt(g, sx(t), m.t + ph + 20, String(t), { 'text-anchor': 'middle' });
      }
      txt(g, 0, 14, 'Exit pressure (psia)', { 'font-weight': '700', fill: '#3B3B3B' });
      txt(g, m.l + pw / 2, H - 6, 'Seconds since the flow started', { 'text-anchor': 'middle', 'font-weight': '700', fill: '#3B3B3B' });

      // room pressure: the reference line (dashed because it is a threshold, not data)
      mk('line', { x1: m.l, x2: m.l + pw, y1: sy(ROOM), y2: sy(ROOM), stroke: '#6E6680', 'stroke-width': 1.5, 'stroke-dasharray': '6 5' }, g);
      if (narrow) {
        txt(g, m.l + pw, sy(ROOM) - 7, 'Room, 14.3', { 'text-anchor': 'end', fill: '#4A4A4A' });
      } else {
        txt(g, m.l + pw + 8, sy(ROOM) + 4, 'Room pressure', { fill: '#4A4A4A', 'font-weight': '700' });
        txt(g, m.l + pw + 8, sy(ROOM) + 20, '14.3 psia', { fill: '#595959' });
      }
      // what the two sides mean
      txt(g, m.l + pw - 6, m.t + 16, narrow ? 'Above: under-expanded jet' : 'Above room pressure: under-expanded jet', { 'text-anchor': 'end', fill: '#595959' });
      txt(g, m.l + pw - 6, m.t + ph - 10, narrow ? 'Below: over-expanded jet' : 'Below room pressure: over-expanded jet', { 'text-anchor': 'end', fill: '#595959' });

      // the runs
      var lines = mk('g', { fill: 'none', 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, svg);
      runs.forEach(function (r) {
        if (!r.on) return;
        var d = '';
        for (var i = 0; i < r.p.length; i++) d += (i ? 'L' : 'M') + sx(i * r.dt).toFixed(1) + ' ' + sy(r.p[i]).toFixed(1);
        var attrs = { d: d, stroke: r.style.color, 'stroke-width': r.style.width };
        if (r.style.dash) attrs['stroke-dasharray'] = r.style.dash;
        mk('path', attrs, lines);
      });
      // where each run drops below room pressure
      var marks = mk('g', {}, svg);
      runs.forEach(function (r) {
        if (!r.on || r.cross == null) return;
        mk('circle', { cx: sx(r.cross), cy: sy(ROOM), r: 5, fill: r.style.color, stroke: '#fff', 'stroke-width': 2 }, marks);
      });

      // direct labels at the line ends, with leader lines where the ends crowd together
      if (!narrow) {
        var ends = runs.filter(function (r) { return r.on; }).map(function (r) {
          var last = r.p[r.p.length - 1];
          return { r: r, x: sx(r.tEnd), y: sy(last), ly: sy(last) };
        }).sort(function (a, b) { return a.y - b.y; });
        var gap = 17;
        for (var pass = 0; pass < 20; pass++) {
          for (var k = 1; k < ends.length; k++) {
            var over = ends[k - 1].ly + gap - ends[k].ly;
            if (over > 0) { ends[k - 1].ly -= over / 2; ends[k].ly += over / 2; }
          }
        }
        var lab = mk('g', {}, svg);
        ends.forEach(function (e) {
          var lx = m.l + pw + 8;
          mk('path', { d: 'M' + (e.x + 4) + ' ' + e.y + ' L' + (lx - 18) + ' ' + e.y + ' L' + (lx - 4) + ' ' + e.ly, fill: 'none', stroke: '#B9B1C8', 'stroke-width': 1 }, lab);
          txt(lab, lx, e.ly + 4, e.r.label, { fill: '#1A1A1A' });
        });
        // keep the room-pressure label clear of the run labels
      }

      // hover layer
      overlay = mk('g', { 'pointer-events': 'none', visibility: 'hidden' }, svg);
      mk('line', { class: 'xhair', x1: 0, x2: 0, y1: m.t, y2: m.t + ph, stroke: '#2A1747', 'stroke-width': 1 }, overlay);
      runs.forEach(function (r, i) {
        mk('circle', { class: 'dot', 'data-i': i, r: 4.5, fill: r.style.color, stroke: '#fff', 'stroke-width': 2 }, overlay);
      });
      mk('rect', { x: m.l, y: m.t, width: pw, height: ph, fill: 'transparent' }, svg);

      host.appendChild(svg);
      if (!tip) {
        tip = doc.createElement('div');
        tip.className = 'chart-tip';
        tip.setAttribute('aria-hidden', 'true');
        host.appendChild(tip);
      }

      svg.addEventListener('pointermove', function (e) { showAt(tFromEvent(e), false); });
      svg.addEventListener('pointerdown', function (e) { showAt(tFromEvent(e), false); });
      svg.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') hide(); });
      svg.addEventListener('focus', function () { showAt(focusT == null ? 10 : focusT, true); });
      svg.addEventListener('blur', hide);
      svg.addEventListener('keydown', function (e) {
        var stepT = e.shiftKey ? 5 : 1;
        var tNow = focusT == null ? 10 : focusT;
        if (e.key === 'ArrowRight') tNow += stepT;
        else if (e.key === 'ArrowLeft') tNow -= stepT;
        else if (e.key === 'Home') tNow = 0;
        else if (e.key === 'End') tNow = maxT();
        else if (e.key === 'Escape') { hide(); return; }
        else return;
        e.preventDefault();
        showAt(tNow, true);
      });
    }

    function maxT() {
      var mx = 0;
      runs.forEach(function (r) { if (r.on) mx = Math.max(mx, r.tEnd); });
      return mx || X1;
    }
    function tFromEvent(e) {
      var r = svg.getBoundingClientRect();
      var x = (e.clientX - r.left) * (geo.W / r.width);
      return (x - geo.m.l) / geo.pw * (X1 - X0) + X0;
    }
    function valueAt(r, t) {
      var i = Math.round(t / r.dt);
      return (i >= 0 && i < r.p.length) ? r.p[i] : null;
    }
    function hide() {
      if (overlay) overlay.setAttribute('visibility', 'hidden');
      if (tip) tip.classList.remove('is-on');
    }
    function showAt(t, fromKeys) {
      if (!svg) return;
      t = Math.max(0, Math.min(maxT(), Math.round(t * 10) / 10));
      focusT = t;
      var x = geo.sx(t);
      overlay.setAttribute('visibility', 'visible');
      var xh = overlay.querySelector('.xhair');
      xh.setAttribute('x1', x); xh.setAttribute('x2', x);
      tip.textContent = '';
      var head = doc.createElement('div');
      head.className = 'tt-t';
      head.textContent = t.toFixed(1) + ' s';
      tip.appendChild(head);
      var spoken = [];
      $$('.dot', overlay).forEach(function (dot) {
        var r = runs[+dot.getAttribute('data-i')];
        var v = r.on ? valueAt(r, t) : null;
        if (v == null) { dot.setAttribute('visibility', 'hidden'); return; }
        dot.setAttribute('visibility', 'visible');
        dot.setAttribute('cx', x); dot.setAttribute('cy', geo.sy(v));
        var row = doc.createElement('div');
        row.className = 'tt-row';
        var key = doc.createElement('span');
        key.className = 'tt-key';
        key.style.borderTopColor = r.style.color;
        key.style.borderTopStyle = r.style.css;
        var val = doc.createElement('strong');
        val.textContent = v.toFixed(1) + ' psia';
        var name = doc.createElement('span');
        name.textContent = r.label;
        row.appendChild(key); row.appendChild(val); row.appendChild(name);
        tip.appendChild(row);
        spoken.push(r.label + ', ' + v.toFixed(1) + ' psia');
      });
      // place the readout beside the crosshair, flipping sides near the right edge
      var scale = svg.getBoundingClientRect().width / geo.W;
      var px = x * scale;
      tip.classList.add('is-on');
      var tw = tip.offsetWidth;
      var left = px + 14;
      if (left + tw > host.clientWidth) left = px - 14 - tw;
      tip.style.left = Math.max(0, left) + 'px';
      tip.style.top = (geo.m.t * scale + 6) + 'px';
      if (fromKeys && liveC) liveC.textContent = 'At ' + t.toFixed(0) + ' seconds: ' + (spoken.join('; ') || 'no run is still flowing') + '.';
    }

    // run toggles double as the legend
    if (toggles) {
      toggles.textContent = '';
      toggles.setAttribute('role', 'group');
      toggles.setAttribute('aria-label', 'Show or hide each run');
      runs.forEach(function (r) {
        var b = doc.createElement('button');
        b.type = 'button';
        b.setAttribute('aria-pressed', 'true');
        var sw = doc.createElement('span');
        sw.className = 'sw';
        sw.style.borderTopColor = r.style.color;
        sw.style.borderTopStyle = r.style.css;
        sw.setAttribute('aria-hidden', 'true');
        b.appendChild(sw);
        b.appendChild(doc.createTextNode(r.label));
        b.addEventListener('click', function () {
          var others = runs.filter(function (x) { return x !== r && x.on; }).length;
          if (r.on && others === 0) return; // keep at least one run on screen
          r.on = !r.on;
          b.setAttribute('aria-pressed', r.on ? 'true' : 'false');
          build();
        });
        toggles.appendChild(b);
      });
      toggles.hidden = false;
    }

    build();
    if (!svg) return;
    if (fallback) fallback.classList.add('is-replaced');
    if (theory) theory.hidden = false;

    var lastW = host.clientWidth, rt = null;
    window.addEventListener('resize', function () {
      clearTimeout(rt);
      rt = setTimeout(function () {
        if (Math.abs(host.clientWidth - lastW) > 4) { lastW = host.clientWidth; hide(); build(); }
      }, 150);
    });
  }
})();
