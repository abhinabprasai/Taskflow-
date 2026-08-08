/* ============================================================
   board.js — a small FigJam-style canvas.
   World coordinates, absolutely-placed artifacts, an SVG
   connector layer, pan / zoom / fly-to, and scroll chaining so
   the board never traps the page scroll.
   Artifacts register themselves: TFBoard.register(name, spec)
   ============================================================ */
(function (w, d) {
  'use strict';

  var REG = {};
  var boards = [];
  var REDUCED = w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var MIN_Z = 0.16, MAX_Z = 2.2;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function el(tag, cls, html) {
    var n = d.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  }

  /* ---------------------------------------------------------- */
  function Board(root) {
    this.root = root;
    this.name = root.getAttribute('data-board');
    this.spec = REG[this.name] || { nodes: [], links: [] };
    this.vp = root.querySelector('.board__viewport');
    this.world = root.querySelector('.board__world');
    this.svg = root.querySelector('.board__links');
    this.chipbar = root.querySelector('.board__chips');
    this.pctBtn = root.querySelector('[data-act="pct"]');
    this.nodes = {};
    this.z = 1; this.tx = 0; this.ty = 0;
    this.anim = null;
    this.build();
    this.wire();
  }

  Board.prototype.build = function () {
    var self = this, spec = this.spec;

    (spec.nodes || []).forEach(function (n) {
      var a = el('div', 'a' + (n.cls ? ' ' + n.cls : ''));
      a.id = 'a-' + self.name + '-' + n.id;
      a.style.left = n.x + 'px';
      a.style.top = n.y + 'px';
      if (n.w) a.style.width = n.w + 'px';
      if (n.h) a.style.height = n.h + 'px';
      if (n.rot) a.style.transform = 'rotate(' + n.rot + 'deg)';
      a.innerHTML = (n.cap ? '<p class="a__cap"><b>' + n.cap + '</b>' + (n.capNote ? '<span>' + n.capNote + '</span>' : '') + '</p>' : '') + (n.html || '');
      self.world.appendChild(a);
      self.nodes[n.id] = { spec: n, el: a };

      if (n.chip) {
        var b = el('button', 'chipb', n.chip);
        b.type = 'button';
        b.setAttribute('data-node', n.id);
        self.chipbar.appendChild(b);
      }
    });

    // measure, then compute world bounds
    this.measure();
    this.drawLinks();

    // open on something legible, not a fitted postage stamp
    requestAnimationFrame(function () { self.home(true); });
    w.addEventListener('resize', function () { self.measure(); self.drawLinks(); self.clampPan(); self.apply(); });
  };

  Board.prototype.measure = function () {
    var pad = this.spec.pad != null ? this.spec.pad : 90;
    var minX = 1e9, minY = 1e9, maxX = -1e9, maxY = -1e9, any = false;
    for (var k in this.nodes) {
      var it = this.nodes[k], s = it.spec;
      var wdt = it.el.offsetWidth || s.w || 200;
      var hgt = it.el.offsetHeight || s.h || 120;
      it.rect = { x: s.x, y: s.y, w: wdt, h: hgt };
      minX = Math.min(minX, s.x); minY = Math.min(minY, s.y);
      maxX = Math.max(maxX, s.x + wdt); maxY = Math.max(maxY, s.y + hgt);
      any = true;
    }
    if (!any) { minX = minY = 0; maxX = maxY = 600; }
    this.bounds = { x: minX - pad, y: minY - pad, w: (maxX - minX) + pad * 2, h: (maxY - minY) + pad * 2 };
    this.svg.setAttribute('width', maxX + pad);
    this.svg.setAttribute('height', maxY + pad);
    this.svg.style.width = (maxX + pad) + 'px';
    this.svg.style.height = (maxY + pad) + 'px';
  };

  /* ---- connectors ------------------------------------------ */
  /* ---- connectors: orthogonal, rounded corners, branch colour ---
     Modelled on a hand-drawn Figma swimlane: thick blue runs, red
     for the "no" branch, green for "yes", grey for context links. */
  var TONE = {
    flow: '#2E9BF0',
    no: '#F4511E',
    yes: '#34C759',
    warn: '#F0982E',
    soft: '#9AA9BC',
    accent: '#F4511E'   // legacy alias
  };

  Board.prototype.drawLinks = function () {
    var links = this.spec.links || [], self = this;
    var ns = 'http://www.w3.org/2000/svg';

    var defs = '<defs>';
    Object.keys(TONE).forEach(function (k) {
      defs += '<marker id="mk-' + self.name + '-' + k + '" viewBox="0 0 10 10" refX="8.5" refY="5" ' +
        'markerWidth="4.4" markerHeight="4.4" orient="auto-start-reverse">' +
        '<path d="M0.5,0.8 L9.2,5 L0.5,9.2 z" fill="' + TONE[k] + '"/></marker>';
    });
    this.svg.innerHTML = defs + '</defs>';

    links.forEach(function (l) {
      var A = self.nodes[l.from], B = self.nodes[l.to];
      if (!A || !B) return;
      var tone = l.tone && TONE[l.tone] ? l.tone : 'flow';
      var col = TONE[tone];
      var p = anchors(A.rect, B.rect, l.fromSide, l.toSide);
      var pts = orthPoints(p.a, p.b, l.stub || 34);

      var path = d.createElementNS(ns, 'path');
      path.setAttribute('d', roundedPath(pts, 20));
      path.setAttribute('fill', 'none');
      path.setAttribute('stroke', col);
      path.setAttribute('stroke-width', tone === 'soft' ? 2 : 3);
      path.setAttribute('stroke-linecap', 'round');
      path.setAttribute('stroke-linejoin', 'round');
      if (l.dash) path.setAttribute('stroke-dasharray', '11 9');
      if (l.arrow !== false) path.setAttribute('marker-end', 'url(#mk-' + self.name + '-' + tone + ')');
      self.svg.appendChild(path);

      if (l.label) {
        var m = labelAnchor(pts);
        var t = d.createElementNS(ns, 'text');
        t.setAttribute('x', m.x); t.setAttribute('y', m.y + 4.5);
        t.setAttribute('text-anchor', 'middle');
        t.setAttribute('font-family', "'Inter',system-ui,sans-serif");
        t.setAttribute('font-size', '13');
        t.setAttribute('font-weight', '600');
        t.setAttribute('fill', tone === 'soft' ? '#6B7788' : col);
        t.setAttribute('stroke', '#EEF2F7');
        t.setAttribute('stroke-width', '7');
        t.setAttribute('paint-order', 'stroke');
        t.setAttribute('stroke-linejoin', 'round');
        t.textContent = l.label;
        self.svg.appendChild(t);
      }
    });
  };

  function side(r, s) {
    switch (s) {
      case 'l': return { x: r.x, y: r.y + r.h / 2, nx: -1, ny: 0 };
      case 'r': return { x: r.x + r.w, y: r.y + r.h / 2, nx: 1, ny: 0 };
      case 't': return { x: r.x + r.w / 2, y: r.y, nx: 0, ny: -1 };
      default: return { x: r.x + r.w / 2, y: r.y + r.h, nx: 0, ny: 1 };
    }
  }
  function anchors(a, b, fs, ts) {
    if (!fs || !ts) {
      var dx = (b.x + b.w / 2) - (a.x + a.w / 2);
      var dy = (b.y + b.h / 2) - (a.y + a.h / 2);
      if (Math.abs(dx) > Math.abs(dy)) { fs = dx > 0 ? 'r' : 'l'; ts = dx > 0 ? 'l' : 'r'; }
      else { fs = dy > 0 ? 'b' : 't'; ts = dy > 0 ? 't' : 'b'; }
    }
    return { a: side(a, fs), b: side(b, ts) };
  }

  // leave each node perpendicular, then travel on the grid
  function orthPoints(a, b, stub) {
    var p1 = { x: a.x + a.nx * stub, y: a.y + a.ny * stub };
    var p2 = { x: b.x + b.nx * stub, y: b.y + b.ny * stub };
    var mid = [];
    var aH = a.nx !== 0, bH = b.nx !== 0;

    if (aH && bH) {
      var mx = (p1.x + p2.x) / 2;
      if (Math.abs(p1.y - p2.y) > 1) mid = [{ x: mx, y: p1.y }, { x: mx, y: p2.y }];
    } else if (!aH && !bH) {
      var my = (p1.y + p2.y) / 2;
      if (Math.abs(p1.x - p2.x) > 1) mid = [{ x: p1.x, y: my }, { x: p2.x, y: my }];
    } else if (aH && !bH) {
      mid = [{ x: p2.x, y: p1.y }];
    } else {
      mid = [{ x: p1.x, y: p2.y }];
    }

    var pts = [{ x: a.x, y: a.y }, p1].concat(mid, [p2, { x: b.x, y: b.y }]);
    // drop duplicate and collinear points so corners round cleanly
    var out = [pts[0]];
    for (var i = 1; i < pts.length; i++) {
      var prev = out[out.length - 1];
      if (Math.abs(pts[i].x - prev.x) < 0.5 && Math.abs(pts[i].y - prev.y) < 0.5) continue;
      out.push(pts[i]);
    }
    var clean = [out[0]];
    for (var j = 1; j < out.length - 1; j++) {
      var A2 = clean[clean.length - 1], C = out[j + 1], B2 = out[j];
      var collinear = (Math.abs(A2.x - B2.x) < 0.5 && Math.abs(B2.x - C.x) < 0.5) ||
        (Math.abs(A2.y - B2.y) < 0.5 && Math.abs(B2.y - C.y) < 0.5);
      if (!collinear) clean.push(B2);
    }
    clean.push(out[out.length - 1]);
    return clean;
  }

  function roundedPath(pts, r) {
    if (pts.length < 3) return 'M' + pts.map(function (p) { return p.x + ',' + p.y; }).join(' L');
    var dstr = 'M' + pts[0].x + ',' + pts[0].y;
    for (var i = 1; i < pts.length - 1; i++) {
      var p0 = pts[i - 1], p1 = pts[i], p2 = pts[i + 1];
      var d1 = Math.hypot(p1.x - p0.x, p1.y - p0.y);
      var d2 = Math.hypot(p2.x - p1.x, p2.y - p1.y);
      var rr = Math.min(r, d1 / 2, d2 / 2);
      var a1 = { x: p1.x + (p0.x - p1.x) / d1 * rr, y: p1.y + (p0.y - p1.y) / d1 * rr };
      var a2 = { x: p1.x + (p2.x - p1.x) / d2 * rr, y: p1.y + (p2.y - p1.y) / d2 * rr };
      dstr += ' L' + a1.x + ',' + a1.y + ' Q' + p1.x + ',' + p1.y + ' ' + a2.x + ',' + a2.y;
    }
    var last = pts[pts.length - 1];
    return dstr + ' L' + last.x + ',' + last.y;
  }

  // put the label on the longest straight run, so it never sits on a corner
  function labelAnchor(pts) {
    var best = 0, bi = 0;
    for (var i = 0; i < pts.length - 1; i++) {
      var len = Math.hypot(pts[i + 1].x - pts[i].x, pts[i + 1].y - pts[i].y);
      if (len > best) { best = len; bi = i; }
    }
    return { x: (pts[bi].x + pts[bi + 1].x) / 2, y: (pts[bi].y + pts[bi + 1].y) / 2 };
  }

  /* ---- development aid: shout if two artifacts overlap ------- */
  Board.prototype.checkOverlaps = function () {
    var list = [], k;
    for (k in this.nodes) {
      var it = this.nodes[k];
      if (it.spec.cls && it.spec.cls.indexOf('a--lane') > -1) continue;
      if (it.spec.noclip) continue;
      list.push({ id: k, r: it.rect });
    }
    var hits = [];
    for (var i = 0; i < list.length; i++) {
      for (var j = i + 1; j < list.length; j++) {
        var A = list[i].r, B = list[j].r, pad = 4;
        if (A.x < B.x + B.w - pad && A.x + A.w - pad > B.x &&
          A.y < B.y + B.h - pad && A.y + A.h - pad > B.y) {
          hits.push(list[i].id + ' ↔ ' + list[j].id);
        }
      }
    }
    if (hits.length) console.warn('[board:' + this.name + '] ' + hits.length + ' overlap(s):', hits);
    return hits;
  };

  /* ---- camera ---------------------------------------------- */
  Board.prototype.apply = function () {
    this.world.style.transform = 'translate(' + this.tx + 'px,' + this.ty + 'px) scale(' + this.z + ')';
    if (this.pctBtn) this.pctBtn.textContent = Math.round(this.z * 100) + '%';
  };
  Board.prototype.clampPan = function () {
    var vw = this.vp.clientWidth, vh = this.vp.clientHeight, b = this.bounds, z = this.z;
    var wpx = b.w * z, hpx = b.h * z;
    var slackX = Math.max(0, (vw - wpx) / 2), slackY = Math.max(0, (vh - hpx) / 2);
    if (wpx <= vw) this.tx = slackX - b.x * z;
    else this.tx = clamp(this.tx, vw - (b.x + b.w) * z, -b.x * z);
    if (hpx <= vh) this.ty = slackY - b.y * z;
    else this.ty = clamp(this.ty, vh - (b.y + b.h) * z, -b.y * z);
  };
  Board.prototype.atVEdge = function (dir) {
    var vh = this.vp.clientHeight, b = this.bounds, z = this.z;
    if (b.h * z <= vh) return true;
    return dir > 0 ? this.ty <= vh - (b.y + b.h) * z + .5 : this.ty >= -b.y * z - .5;
  };

  Board.prototype.camTo = function (rect, padPx, instant) {
    var vw = this.vp.clientWidth, vh = this.vp.clientHeight;
    var pd = padPx == null ? 60 : padPx;
    var z = clamp(Math.min((vw - pd * 2) / rect.w, (vh - pd * 2) / rect.h), MIN_Z, MAX_Z);
    var tx = (vw - rect.w * z) / 2 - rect.x * z;
    var ty = (vh - rect.h * z) / 2 - rect.y * z;
    this.glide(z, tx, ty, instant);
  };
  Board.prototype.fit = function (instant) {
    this.measure();
    this.camTo(this.bounds, 24, instant);
  };
  // the opening shot: whatever the first chip points at, framed and readable
  Board.prototype.home = function (instant) {
    this.measure();
    var id = this.spec.home;
    if (id && typeof id === 'object') { this.camTo(id, 30, instant); return; }
    if (!id) {
      var first = (this.spec.nodes || []).filter(function (n) { return n.chip; })[0];
      id = first && first.id;
    }
    var it = id && this.nodes[id];
    if (!it) { this.fit(instant); return; }
    var r = it.spec.fit || it.rect;
    this.camTo({ x: r.x - 26, y: r.y - 40, w: r.w + 52, h: r.h + 66 }, 44, instant);
    var chips = this.chipbar.querySelectorAll('.chipb');
    for (var i = 0; i < chips.length; i++) chips[i].classList.toggle('is-on', chips[i].getAttribute('data-node') === id);
  };
  Board.prototype.glide = function (z, tx, ty, instant) {
    var self = this;
    if (this.anim) { cancelAnimationFrame(this.anim); this.anim = null; }
    if (instant || REDUCED) { this.z = z; this.tx = tx; this.ty = ty; this.clampPan(); this.apply(); return; }
    var z0 = this.z, x0 = this.tx, y0 = this.ty, t0 = performance.now(), dur = 620;
    (function step(now) {
      var p = clamp((now - t0) / dur, 0, 1);
      var e = 1 - Math.pow(1 - p, 3);
      self.z = z0 + (z - z0) * e;
      self.tx = x0 + (tx - x0) * e;
      self.ty = y0 + (ty - y0) * e;
      self.apply();
      if (p < 1) self.anim = requestAnimationFrame(step); else { self.clampPan(); self.apply(); self.anim = null; }
    })(t0);
  };
  Board.prototype.zoomAt = function (cx, cy, factor) {
    var nz = clamp(this.z * factor, MIN_Z, MAX_Z);
    if (nz === this.z) return;
    var wx = (cx - this.tx) / this.z, wy = (cy - this.ty) / this.z;
    this.z = nz;
    this.tx = cx - wx * nz; this.ty = cy - wy * nz;
    this.clampPan(); this.apply();
  };

  Board.prototype.flyTo = function (id) {
    var it = this.nodes[id]; if (!it) return;
    this.measure();
    var r = it.spec.fit ? it.spec.fit : it.rect;
    this.camTo({ x: r.x - 26, y: r.y - 40, w: r.w + 52, h: r.h + 66 }, 44);
    var lit = this.world.querySelector('.a.is-lit');
    if (lit) lit.classList.remove('is-lit');
    it.el.classList.add('is-lit');
    var self = this;
    clearTimeout(this._litT);
    this._litT = setTimeout(function () { it.el.classList.remove('is-lit'); }, 1800);
    var chips = this.chipbar.querySelectorAll('.chipb');
    for (var i = 0; i < chips.length; i++) chips[i].classList.toggle('is-on', chips[i].getAttribute('data-node') === id);
  };

  /* ---- input ----------------------------------------------- */
  Board.prototype.wire = function () {
    var self = this, vp = this.vp;
    var drag = null, pts = {}, pinch = null;

    vp.addEventListener('pointerdown', function (e) {
      if (e.target.closest('a,button,input,select,textarea')) return;
      pts[e.pointerId] = { x: e.clientX, y: e.clientY };
      var ids = Object.keys(pts);
      if (ids.length === 2) {
        var p1 = pts[ids[0]], p2 = pts[ids[1]];
        pinch = { d: Math.hypot(p2.x - p1.x, p2.y - p1.y), z: self.z };
        drag = null; return;
      }
      drag = { x: e.clientX, y: e.clientY, tx: self.tx, ty: self.ty, moved: false };
      vp.setPointerCapture(e.pointerId);
      vp.classList.add('is-grabbing');
    });

    vp.addEventListener('pointermove', function (e) {
      if (!pts[e.pointerId]) return;
      pts[e.pointerId] = { x: e.clientX, y: e.clientY };
      var ids = Object.keys(pts);
      if (pinch && ids.length === 2) {
        var p1 = pts[ids[0]], p2 = pts[ids[1]];
        var nd = Math.hypot(p2.x - p1.x, p2.y - p1.y);
        var r = vp.getBoundingClientRect();
        var cx = (p1.x + p2.x) / 2 - r.left, cy = (p1.y + p2.y) / 2 - r.top;
        var target = clamp(pinch.z * (nd / pinch.d), MIN_Z, MAX_Z);
        self.zoomAt(cx, cy, target / self.z);
        e.preventDefault();
        return;
      }
      if (!drag) return;
      self.tx = drag.tx + (e.clientX - drag.x);
      self.ty = drag.ty + (e.clientY - drag.y);
      if (Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y) > 3) drag.moved = true;
      self.clampPan(); self.apply();
      e.preventDefault();
    });

    function up(e) {
      delete pts[e.pointerId];
      if (Object.keys(pts).length < 2) pinch = null;
      drag = null;
      vp.classList.remove('is-grabbing');
    }
    vp.addEventListener('pointerup', up);
    vp.addEventListener('pointercancel', up);

    // wheel: ctrl/cmd = zoom, otherwise pan — and chain to the page at the edge
    vp.addEventListener('wheel', function (e) {
      if (e.ctrlKey || e.metaKey) {
        var r = vp.getBoundingClientRect();
        self.zoomAt(e.clientX - r.left, e.clientY - r.top, Math.pow(0.9985, e.deltaY));
        e.preventDefault();
        return;
      }
      var dy = e.deltaY, dx = e.shiftKey ? e.deltaY : e.deltaX;
      if (self.atVEdge(dy) && !e.shiftKey && Math.abs(dx) < 1) return;   // let the page scroll
      var y0 = self.ty, x0 = self.tx;
      self.ty -= dy; self.tx -= dx;
      self.clampPan();
      if (self.ty !== y0 || self.tx !== x0) { self.apply(); e.preventDefault(); }
    }, { passive: false });

    vp.addEventListener('keydown', function (e) {
      var step = e.shiftKey ? 220 : 70, hit = true;
      switch (e.key) {
        case 'ArrowLeft': self.tx += step; break;
        case 'ArrowRight': self.tx -= step; break;
        case 'ArrowUp': self.ty += step; break;
        case 'ArrowDown': self.ty -= step; break;
        case '+': case '=': self.zoomAt(vp.clientWidth / 2, vp.clientHeight / 2, 1.18); break;
        case '-': case '_': self.zoomAt(vp.clientWidth / 2, vp.clientHeight / 2, 1 / 1.18); break;
        case '0': self.fit(); break;
        default: hit = false;
      }
      if (hit) { self.clampPan(); self.apply(); e.preventDefault(); }
    });

    vp.addEventListener('dblclick', function () { self.fit(); });

    this.chipbar.addEventListener('click', function (e) {
      var b = e.target.closest('.chipb'); if (!b) return;
      self.flyTo(b.getAttribute('data-node'));
    });

    this.root.querySelector('.board__tools').addEventListener('click', function (e) {
      var b = e.target.closest('[data-act]'); if (!b) return;
      var act = b.getAttribute('data-act');
      var cx = self.vp.clientWidth / 2, cy = self.vp.clientHeight / 2;
      if (act === 'in') self.zoomAt(cx, cy, 1.25);
      else if (act === 'out') self.zoomAt(cx, cy, 1 / 1.25);
      else if (act === 'pct') self.glide(1, cx - ((cx - self.tx) / self.z) * 1, cy - ((cy - self.ty) / self.z) * 1);
      else if (act === 'fit') self.fit();
      else if (act === 'full') self.toggleFull();
    });
  };

  Board.prototype.toggleFull = function () {
    var self = this, on = this.root.classList.toggle('is-full');
    d.documentElement.classList.toggle('board-locked', on);
    var btn = this.root.querySelector('[data-act="full"]');
    if (btn) { btn.textContent = on ? '✕' : '⤢'; btn.setAttribute('aria-label', on ? 'Exit full screen' : 'Full screen'); }
    setTimeout(function () { self.fit(true); self.vp.focus(); }, 40);
  };

  d.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    boards.forEach(function (b) { if (b.root.classList.contains('is-full')) b.toggleFull(); });
  });

  /* ---- authoring helpers ----------------------------------- */
  w.TFB = {
    frame: function (title, kicker, body) {
      return '<div class="frame"><div class="frame__h"><span class="frame__t">' + title + '</span>' +
        (kicker ? '<span class="frame__k">' + kicker + '</span>' : '') +
        '</div><div class="frame__b">' + body + '</div></div>';
    },
    note: function (kind, label, text) {
      return '<div class="note note--' + kind + '">' + (label ? '<b>' + label + '</b>' : '') + text + '</div>';
    },
    card: function (body) { return '<div class="pcard">' + body + '</div>'; },
    node: function (kind, title, sub) {
      return '<div class="dnode' + (kind ? ' dnode--' + kind : '') + '">' +
        (sub ? '<span>' + sub + '</span>' : '') + '<b>' + title + '</b></div>';
    },

    /* ── flow grammar, matching the reference swimlane ── */
    fnode: function (title, sub, kind) {
      return '<div class="fnode' + (kind ? ' fnode--' + kind : '') + '">' +
        '<b>' + title + '</b>' + (sub ? '<small>' + sub + '</small>' : '') + '</div>';
    },
    fdec: function (question) {
      return '<div class="fnode fnode--dec"><i></i><span>' + question + '</span></div>';
    },
    fspec: function (heading, items) {
      return '<div class="fspec"><b>' + heading + '</b><ul>' +
        items.map(function (i) { return '<li>' + i + '</li>'; }).join('') + '</ul></div>';
    },
    lane: function (letter, label, sub) {
      return '<div class="laneband laneband--' + letter + (sub ? ' laneband--sub' : '') +
        '"><span>' + label + '</span></div>';
    },
    chip: function (text) { return '<div class="fchip">' + text + '</div>'; },
    list: function (items) {
      return '<ul class="klist">' + items.map(function (i) {
        return '<li>' + (i.k ? '<i>' + i.k + '</i>' : '') + '<span>' + i.v + '</span></li>';
      }).join('') + '</ul>';
    },
    tags: function (arr) {
      return arr.map(function (t) {
        var p = t.split('|');
        return '<span class="ptag' + (p[1] ? ' ptag--' + p[1] : '') + '">' + p[0] + '</span>';
      }).join('');
    }
  };

  /* ---------------------------------------------------------- */
  w.TFBoard = {
    register: function (name, spec) { REG[name] = spec; },
    init: function () {
      var list = d.querySelectorAll('.board[data-board]');
      for (var i = 0; i < list.length; i++) boards.push(new Board(list[i]));
      return boards;
    },
    all: boards
  };
})(window, document);
