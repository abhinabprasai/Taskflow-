/* app.js — page chrome: rail, reveal, the thesis card, the double diamond. */
(function (w, d) {
  'use strict';
  var REDUCED = w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── impact vs effort matrix ────────────────────────────
     Twelve candidate solutions came out of divergence. This
     is how they were triaged, cuts included, and the same
     twelve are listed again as a table underneath so nothing
     here depends on reading dots on a chart. */
  function matrix() {
    var host = d.getElementById('ieTrack');
    if (!host) return;

    var W = 940, H = 520, L = 92, T = 34, R = 34, B = 62;
    var pw = W - L - R, ph = H - T - B;
    function px(v) { return L + v * pw; }
    function py(v) { return T + (1 - v) * ph; }

    var TONE = { ship: '#39C08D', plan: '#E8A33D', cut: '#E4573D' };
    var PTS = [
      // high impact, low effort
      ['Name the owner and the date', .12, .90, 'ship', 'e'],
      ['Required reason on a reject', .26, .80, 'ship', 'e'],
      ['Publish the routing rules', .09, .68, 'ship', 'e'],
      // high impact, high effort
      ['Adaptive intake per type', .60, .92, 'plan', 'e'],
      ['Routing rules as editable data', .80, .82, 'plan', 'w'],
      ['Forward to the right owner', .58, .72, 'plan', 'e'],
      ['Track it after the approval', .86, .62, 'plan', 'w'],
      // low impact, low effort
      ['Duplicate check at intake', .13, .37, 'ship', 'e'],
      ['Row level action menu', .27, .24, 'ship', 'e'],
      // low impact, high effort
      ['Chat thread on requests', .60, .31, 'cut', 'e'],
      ['A third approval step', .80, .20, 'cut', 'w'],
      ['Auto classify with ML', .64, .10, 'cut', 'e']
    ];

    var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" ' +
      'aria-label="Impact versus effort matrix. Twelve candidate solutions triaged into ship first, plan properly, and cut.">';

    // quadrant washes
    s += '<rect x="' + L + '" y="' + T + '" width="' + pw / 2 + '" height="' + ph / 2 + '" fill="rgba(57,192,141,.07)"/>';
    s += '<rect x="' + (L + pw / 2) + '" y="' + T + '" width="' + pw / 2 + '" height="' + ph / 2 + '" fill="rgba(232,163,61,.07)"/>';
    s += '<rect x="' + L + '" y="' + (T + ph / 2) + '" width="' + pw / 2 + '" height="' + ph / 2 + '" fill="rgba(163,172,190,.06)"/>';
    s += '<rect x="' + (L + pw / 2) + '" y="' + (T + ph / 2) + '" width="' + pw / 2 + '" height="' + ph / 2 + '" fill="rgba(228,87,61,.07)"/>';

    // frame and mid lines
    s += '<rect x="' + L + '" y="' + T + '" width="' + pw + '" height="' + ph + '" fill="none" stroke="#232B38"/>';
    s += '<line x1="' + (L + pw / 2) + '" y1="' + T + '" x2="' + (L + pw / 2) + '" y2="' + (T + ph) + '" stroke="#232B38" stroke-dasharray="3 5"/>';
    s += '<line x1="' + L + '" y1="' + (T + ph / 2) + '" x2="' + (L + pw) + '" y2="' + (T + ph / 2) + '" stroke="#232B38" stroke-dasharray="3 5"/>';

    // quadrant titles
    function qt(x, y, t, c) {
      return '<text x="' + x + '" y="' + y + '" font-family="\'IBM Plex Mono\',monospace" font-size="10.5" ' +
        'letter-spacing="1.5" fill="' + c + '">' + t + '</text>';
    }
    s += qt(L + 14, T + 22, 'SHIP FIRST', '#39C08D');
    s += qt(L + pw - 14, T + 22, 'PLAN PROPERLY', '#E8A33D').replace('<text ', '<text text-anchor="end" ');
    s += qt(L + 14, T + ph - 12, 'FILL GAPS LATER', '#6B7488');
    s += qt(L + pw - 14, T + ph - 12, 'CUT', '#E4573D').replace('<text ', '<text text-anchor="end" ');

    // axes
    s += '<text x="' + (L + pw / 2) + '" y="' + (H - 22) + '" text-anchor="middle" font-family="\'Inter\',sans-serif" ' +
      'font-size="12.5" fill="#A3ACBE">Effort to build</text>';
    s += '<text x="' + L + '" y="' + (H - 22) + '" font-family="\'IBM Plex Mono\',monospace" font-size="10" fill="#6B7488">LOW</text>';
    s += '<text x="' + (L + pw) + '" y="' + (H - 22) + '" text-anchor="end" font-family="\'IBM Plex Mono\',monospace" font-size="10" fill="#6B7488">HIGH</text>';
    s += '<text transform="translate(26,' + (T + ph / 2) + ') rotate(-90)" text-anchor="middle" ' +
      'font-family="\'Inter\',sans-serif" font-size="12.5" fill="#A3ACBE">Impact on the three problems</text>';

    // points
    PTS.forEach(function (p) {
      var x = px(p[1]), y = py(p[2]), c = TONE[p[3]], east = p[4] === 'e';
      s += '<circle cx="' + x + '" cy="' + y + '" r="5.5" fill="' + c + '"/>';
      s += '<circle cx="' + x + '" cy="' + y + '" r="11" fill="none" stroke="' + c + '" stroke-opacity=".28"/>';
      s += '<text x="' + (x + (east ? 18 : -18)) + '" y="' + (y + 4) + '" text-anchor="' + (east ? 'start' : 'end') + '" ' +
        'font-family="\'Inter\',sans-serif" font-size="12" fill="#D6DBE5">' + p[0] + '</text>';
    });

    s += '</svg>';
    host.innerHTML = s;
  }

  /* ── double diamond ─────────────────────────────────────── */
  function diamond() {
    var host = d.getElementById('ddTrack');
    if (!host) return;
    var W = 900, H = 208, cy = 82, hh = 58;
    var d1 = { a: 30, m: 250, b: 440 }, d2 = { a: 460, m: 680, b: 870 };
    function poly(s) {
      return s.a + ',' + cy + ' ' + s.m + ',' + (cy - hh) + ' ' + s.b + ',' + cy + ' ' + s.m + ',' + (cy + hh);
    }
    var stages = [
      { x: (d1.a + d1.m) / 2, n: '01', t: 'Discover', s: 'Empathize', c: '#E8A33D' },
      { x: (d1.m + d1.b) / 2, n: '02', t: 'Define', s: 'Synthesis', c: '#C79A6E' },
      { x: (d2.a + d2.m) / 2, n: '03', t: 'Develop', s: 'Ideate', c: '#7B87F5' },
      { x: (d2.m + d2.b) / 2, n: '04', t: 'Deliver', s: 'Prototype', c: '#39C08D' }
    ];
    var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Double Diamond: Discover and Define in the problem space, Develop and Deliver in the solution space">';
    s += '<defs><linearGradient id="ddg" x1="0" x2="1"><stop offset="0" stop-color="#E8A33D"/><stop offset=".45" stop-color="#9A8FC8"/><stop offset="1" stop-color="#39C08D"/></linearGradient></defs>';
    s += '<line x1="30" y1="' + cy + '" x2="870" y2="' + cy + '" stroke="#232B38" stroke-dasharray="3 5"/>';
    s += '<polygon points="' + poly(d1) + '" fill="rgba(232,163,61,.05)" stroke="url(#ddg)" stroke-width="1.4"/>';
    s += '<polygon points="' + poly(d2) + '" fill="rgba(57,192,141,.05)" stroke="url(#ddg)" stroke-width="1.4"/>';
    s += '<line x1="' + d1.m + '" y1="' + (cy - hh) + '" x2="' + d1.m + '" y2="' + (cy + hh) + '" stroke="#232B38"/>';
    s += '<line x1="' + d2.m + '" y1="' + (cy - hh) + '" x2="' + d2.m + '" y2="' + (cy + hh) + '" stroke="#232B38"/>';
    stages.forEach(function (st) {
      s += '<circle cx="' + st.x + '" cy="' + cy + '" r="3.5" fill="' + st.c + '"/>';
      s += '<text x="' + st.x + '" y="' + (cy + 30) + '" text-anchor="middle" font-family="\'IBM Plex Mono\',monospace" font-size="10" letter-spacing="1.4" fill="#6B7488">' + st.n + '</text>';
      s += '<text x="' + st.x + '" y="' + (cy + 50) + '" text-anchor="middle" font-family="\'Bricolage Grotesque\',sans-serif" font-weight="600" font-size="16" fill="#E9ECF2">' + st.t + '</text>';
      s += '<text x="' + st.x + '" y="' + (cy + 68) + '" text-anchor="middle" font-family="\'Inter\',sans-serif" font-size="11.5" fill="#6B7488">' + st.s + '</text>';
    });
    s += '<text x="' + ((d1.a + d1.b) / 2) + '" y="' + (cy + 100) + '" text-anchor="middle" font-family="\'IBM Plex Mono\',monospace" font-size="10" letter-spacing="1.6" fill="#6B7488">PROBLEM SPACE</text>';
    s += '<text x="' + ((d2.a + d2.b) / 2) + '" y="' + (cy + 100) + '" text-anchor="middle" font-family="\'IBM Plex Mono\',monospace" font-size="10" letter-spacing="1.6" fill="#6B7488">SOLUTION SPACE</text>';
    s += '<text x="' + d1.m + '" y="' + (cy - hh - 10) + '" text-anchor="middle" font-family="\'Inter\',sans-serif" font-size="11" fill="#A3ACBE">widest research</text>';
    s += '<text x="' + d2.m + '" y="' + (cy - hh - 10) + '" text-anchor="middle" font-family="\'Inter\',sans-serif" font-size="11" fill="#A3ACBE">most options</text>';
    s += '</svg>';
    host.innerHTML = s;
  }

  /* ── the thesis card ────────────────────────────────────── */
  function thesis() {
    var root = d.getElementById('thesis');
    if (!root) return;
    var btns = root.querySelectorAll('.thesis__toggle button');
    var faces = root.querySelectorAll('.rq');
    function show(state) {
      btns.forEach(function (b) { b.setAttribute('aria-selected', String(b.dataset.state === state)); });
      faces.forEach(function (f) {
        var on = f.dataset.face === state;
        f.classList.toggle('is-on', on);
        f.setAttribute('aria-hidden', String(!on));
      });
    }
    btns.forEach(function (b) { b.addEventListener('click', function () { show(b.dataset.state); }); });

    // the queue clock keeps running — that is the whole point of the "before"
    var out = d.getElementById('clockBefore');
    if (out && !REDUCED) {
      var secs = (2 * 24 + 14) * 3600 + 22 * 60 + 6;
      setInterval(function () {
        secs++;
        var dd = Math.floor(secs / 86400), hh = Math.floor(secs % 86400 / 3600),
          mm = Math.floor(secs % 3600 / 60), ss = secs % 60;
        out.textContent = dd + 'd ' + hh + 'h ' + String(mm).padStart(2, '0') + 'm ' + String(ss).padStart(2, '0') + 's';
      }, 1000);
    }
  }

  /* ── rail: scrollspy + progress ─────────────────────────── */
  function rail() {
    var links = [].slice.call(d.querySelectorAll('[data-rail]'));
    var secs = links.map(function (a) { return d.querySelector(a.getAttribute('href')); });
    var bar = d.getElementById('railBar'), pct = d.getElementById('railPct');
    var t = 0;
    function upd() {
      t = 0;
      var y = w.scrollY + w.innerHeight * 0.34;
      var cur = 0;
      secs.forEach(function (s, i) { if (s && s.offsetTop <= y) cur = i; });
      links.forEach(function (a, i) { a.classList.toggle('is-here', i === cur); });
      var max = d.body.scrollHeight - w.innerHeight;
      var p = max > 0 ? Math.min(1, Math.max(0, w.scrollY / max)) : 0;
      if (bar) bar.style.width = (p * 100).toFixed(1) + '%';
      if (pct) pct.textContent = Math.round(p * 100) + '%';
    }
    w.addEventListener('scroll', function () { if (!t) t = requestAnimationFrame(upd); }, { passive: true });
    w.addEventListener('resize', upd);
    upd();
  }

  /* ── reveal ─────────────────────────────────────────────── */
  function reveal() {
    if (REDUCED || !('IntersectionObserver' in w)) return;
    var sel = '.phase__head, .cols > *, .dd, .meta, .hero__lede, .thesis, .board';
    var els = [].slice.call(d.querySelectorAll(sel));
    els.forEach(function (e) { e.classList.add('rv'); });
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: .06 });
    els.forEach(function (e) { io.observe(e); });
  }

  /* ── go ─────────────────────────────────────────────────── */
  function boot() {
    diamond();
    matrix();
    thesis();
    rail();
    reveal();
    if (w.TFBoard) {
      var bs = w.TFBoard.init();
      if (d.fonts && d.fonts.ready) {
        d.fonts.ready.then(function () {
          bs.forEach(function (b) { b.measure(); b.drawLinks(); b.home(true); b.checkOverlaps(); });
        });
      }
    }
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', boot); else boot();
})(window, document);
