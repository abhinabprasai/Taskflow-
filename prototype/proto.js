/* ============================================================
   proto.js — the click through.
   One store, four roles, one screen. Every control on screen
   changes real state and the table re-reads it.
   ============================================================ */
(function (w, d) {
  'use strict';
  var D = w.TF_DATA, SC = w.TF_SCREENS, U = D.users, G = D.groups, T = D.types;

  var STAGE = d.getElementById('stage'),
    HINT = d.getElementById('phint'),
    SCEN = d.getElementById('pscen'),
    ROLE = d.getElementById('prole');

  var SEED = JSON.stringify(D.requests);

  function fresh() {
    return {
      signedIn: false, role: 'requester', domain: 'facilities',
      screen: 'center', tab: 'all', q: '',
      filters: { type: [], status: [] },
      cols: { priority: 1, type: 1, due: 1, to: 1, by: 1 },
      sort: { key: 'id', dir: 'asc' },
      page: 1, perPage: 20,
      filterOpen: false, colsOpen: false,
      drawer: null, draftErrors: {},
      coverOn: true, coverScope: 'routine', allRead: false, navOpen: true,
      rowMenu: null, openCbo: null, coverWho: 'u_priya',
      draft: {
        type: 'supplies',
        answers: {
          item: 'Ergonomic chair, home setup', cost: '220', catalogue: 'No',
          site: 'Home address', why: 'Back support. Physio recommendation after three days a week at home.'
        }
      },
      snack: ''
    };
  }
  var s = fresh();

  var HOME_TAB = { requester: 'mine', manager: 'tome', specialist: 'tome', admin: 'all' };

  var HINTS = {
    signin: 'Four roles, one shared set of requests. Approve something as an owner, switch back to the requester, and the decision is already there with the reason attached.',
    center: 'The whole product is one table. Tabs scope it, Filter and Columns actually filter and hide, the headers sort, and the pager pages. Click any row to open the drawer where the decision happens.',
    detail: 'A named owner, why it is them, a date, the chain, the context the system attached, and the full activity. If it is yours to decide, the status dropdown and the comment box are live.',
    new: 'Change the Cost field and watch the panel at the bottom re-route as you type. 90 on the catalogue clears itself, 220 goes to one named person, 900 becomes a chain of two.',
    forward: 'The action the brief was missing. Not a rejection, the clock does not restart, and the requester is told what moved and why.',
    ask: 'The third outcome. One specific question, on the request rather than in chat. Her clock pauses, the requester total does not, and both are shown to both.',
    rules: 'Routing is data, not code. Every rule carries a written reason, so when someone asks why their chair went to Finance the answer is a sentence a person wrote.',
    cleared: 'Automation you cannot see is automation nobody owns. Everything that cleared itself is listed, attributed to the rule that cleared it, and reversible for 24 hours.',
    forwarded: 'Forwarding is tracked and capped at two. The clock keeps running from the original submit, so nobody can forward their way out of a target.',
    cover: 'A stand-in never inherits more authority than they hold in their own role. That single constraint is what stops delegation becoming a quiet segregation-of-duties failure.',
    notifs: 'Five notifications about one request, and every one of them is a fact the old system already knew but never said out loud.',
    policy: 'Published to everyone rather than buried in an admin screen. A requester who can predict the route stops asking people to chase it.',
    exceptions: 'The price of automation. If the system routes, escalates and clears on its own, a person has to be able to see what it did and answer for it.',
    analytics: 'The point of routing by risk is that these numbers separate. Before it, all four routes were one number: about two days, sometimes.',
    types: 'Every question does one of two jobs: context an approver reads, or a signal the router uses. A field that does neither gets cut.',
    groups: 'Requests route to a group, never to one name. A group that empties out stops accepting work instead of swallowing it.'
  };

  function spec(dom, tab, screen, drawer) {
    return function () {
      s.role = 'specialist'; s.domain = dom; s.tab = tab; s.screen = screen; s.drawer = drawer || null;
    };
  }
  var SCENARIOS = [
    { k: 'browse', t: 'The queue', d: 'Priya, Facilities', go: spec('facilities', 'tome', 'center') },
    { k: 'decide', t: 'Decide with context', d: 'Priya, Facilities', go: spec('facilities', 'tome', 'center', { kind: 'detail', id: 'REQ-4471' }) },
    { k: 'ask', t: 'Ask for one thing', d: 'Priya, Facilities', go: spec('facilities', 'tome', 'center', { kind: 'detail', id: 'REQ-4471', mode: 'ask' }) },
    { k: 'wrong', t: 'Wrong queue', d: 'Priya, Facilities', go: spec('facilities', 'tome', 'center', { kind: 'detail', id: 'REQ-4482', mode: 'forward' }) },
    { k: 'create', t: 'Raise a request', d: 'Maya, requester', go: function () { s.role = 'requester'; s.tab = 'mine'; s.screen = 'center'; s.drawer = { kind: 'new' }; } },
    { k: 'track', t: 'Track and fulfilment', d: 'Jo, requester', go: function () { s.role = 'requester'; s.tab = 'all'; s.screen = 'center'; s.drawer = { kind: 'detail', id: 'REQ-4490' }; } },
    { k: 'late', t: 'Past its target', d: 'Marta, Finance', go: spec('finance', 'tome', 'center', { kind: 'detail', id: 'REQ-4455' }) },
    { k: 'cleared', t: 'Cleared without me', d: 'Priya, Facilities', go: spec('facilities', 'tome', 'cleared') },
    { k: 'cover', t: 'Cover for me', d: 'Priya, Facilities', go: spec('facilities', 'tome', 'cover') },
    { k: 'notifs', t: 'Notifications', d: 'Maya, requester', go: function () { s.role = 'requester'; s.screen = 'notifs'; s.drawer = null; } },
    { k: 'policy', t: 'What needs approval', d: 'Maya, requester', go: function () { s.role = 'requester'; s.screen = 'policy'; s.drawer = null; } },
    { k: 'exceptions', t: 'Exceptions', d: 'Noor, admin', go: function () { s.role = 'admin'; s.screen = 'exceptions'; s.drawer = null; } },
    { k: 'analytics', t: 'Analytics', d: 'Noor, admin', go: function () { s.role = 'admin'; s.screen = 'analytics'; s.drawer = null; } },
    { k: 'rules', t: 'Routing rules', d: 'Noor, admin', go: function () { s.role = 'admin'; s.screen = 'rules'; s.drawer = null; } }
  ];

  /* ── render, preserving focus and scroll ───────────────── */
  function snapshot() {
    var el = d.activeElement, snap = { sel: null, start: 0 };
    if (el && STAGE.contains(el)) {
      snap.sel = el.id ? '#' + el.id : (el.dataset.f ? '[data-f="' + el.dataset.f + '"]' : null);
      try { snap.start = el.selectionStart; } catch (e) { }
    }
    var db = STAGE.querySelector('.drawer__b'), tw = STAGE.querySelector('.tablewrap');
    snap.dbTop = db ? db.scrollTop : 0;
    snap.twTop = tw ? tw.scrollTop : 0;
    return snap;
  }
  function restore(snap) {
    var db = STAGE.querySelector('.drawer__b'), tw = STAGE.querySelector('.tablewrap');
    if (db) db.scrollTop = snap.dbTop;
    if (tw) tw.scrollTop = snap.twTop;
    if (!snap.sel) return;
    var el = STAGE.querySelector(snap.sel);
    if (!el) return;
    el.focus();
    try { el.setSelectionRange(snap.start, snap.start); } catch (e) { }
  }

  function screenKey() {
    if (!s.signedIn) return 'signin';
    if (s.drawer && s.drawer.kind === 'new') return 'new';
    if (s.drawer && s.drawer.mode === 'forward') return 'forward';
    if (s.drawer && s.drawer.mode === 'ask') return 'ask';
    if (s.drawer) return 'detail';
    return s.screen;
  }

  var PAGES = {
    center: 'center', rules: 'rules', cleared: 'cleared', forwarded: 'forwarded',
    cover: 'cover', notifs: 'notifs', policy: 'policy', exceptions: 'exceptions',
    analytics: 'analytics', types: 'types', groups: 'groups'
  };

  function render() {
    var snap = snapshot();
    STAGE.innerHTML = !s.signedIn ? SC.signin(s) : SC[PAGES[s.screen] || 'center'](s);
    HINT.innerHTML = HINTS[screenKey()] || '';
    var u = SC.me(s);
    ROLE.className = 'prole is-' + s.role;
    ROLE.innerHTML = s.signedIn ? '<i></i><b>' + u.n.split(' ')[0] + '</b> · ' + SC.roleLabel(s) : '<i></i>Not signed in';
    [].forEach.call(SCEN.children, function (b) { b.classList.toggle('on', b.dataset.scen === s._scen); });
    fit();
    restore(snap);
  }

  function snack(msg) {
    s.snack = msg; render();
    clearTimeout(snack._t);
    snack._t = setTimeout(function () { s.snack = ''; render(); }, 3400);
  }

  /* ── scenario bar ──────────────────────────────────────── */
  SCEN.innerHTML = SCENARIOS.map(function (x, i) {
    return '<button class="pstep" data-scen="' + x.k + '"><i>' + String(i + 1).padStart(2, '0') + '</i>' +
      '<span>' + x.t + '<small>' + x.d + '</small></span></button>';
  }).join('');
  SCEN.addEventListener('click', function (e) {
    var b = e.target.closest('[data-scen]'); if (!b) return;
    var sc = SCENARIOS.filter(function (x) { return x.k === b.dataset.scen; })[0];
    if (!sc) return;
    s.signedIn = true; s._scen = sc.k; s.page = 1;
    sc.go();
    // the scenario definitions hold literal drawer objects, so copy before we mutate
    if (s.drawer) s.drawer = JSON.parse(JSON.stringify(s.drawer));
    render();
  });
  d.getElementById('preset').addEventListener('click', function () {
    D.requests.length = 0;
    JSON.parse(SEED).forEach(function (r) { D.requests.push(r); });
    s = fresh(); render();
    snack('Reset. Every request is back to its seeded state.');
  });

  /* ── clicks ────────────────────────────────────────────── */
  STAGE.addEventListener('click', function (e) {
    var t = e.target.closest('[data-pickrole],[data-domain],[data-set],[data-tab],[data-sort],[data-open],[data-go],' +
      '[data-filter],[data-col],[data-sugg],[data-act],[data-rowmenu],[data-rowfwd],[data-rowask],[data-rowcancel],' +
      '[data-rowdispute],[data-attach],[data-cbo],[data-cbopick]');
    if (!t) {
      if (s.filterOpen || s.colsOpen || s.rowMenu || s.openCbo) {
        s.filterOpen = s.colsOpen = false; s.rowMenu = null; s.openCbo = null; render();
      }
      return;
    }

    /* combobox: our own listbox, so a click and a keypress behave the same */
    if (t.dataset.cbo) {
      s.openCbo = s.openCbo === t.dataset.cbo ? null : t.dataset.cbo;
      s.rowMenu = null; s.filterOpen = s.colsOpen = false;
      render();
      var btn = d.querySelector('[data-cbo="' + s.openCbo + '"]');
      if (btn) { btn.focus(); btn.scrollIntoView({ block: 'nearest' }); }
      return;
    }
    if (t.dataset.cbopick) return pickCombo(t.dataset.cbopick, t.dataset.val);

    if (t.dataset.rowmenu) { s.rowMenu = s.rowMenu === t.dataset.rowmenu ? null : t.dataset.rowmenu; return render(); }
    if (t.dataset.rowfwd) { s.rowMenu = null; s.drawer = { kind: 'detail', id: t.dataset.rowfwd, mode: 'forward' }; return render(); }
    if (t.dataset.rowask) { s.rowMenu = null; s.drawer = { kind: 'detail', id: t.dataset.rowask, mode: 'ask' }; return render(); }
    if (t.dataset.rowcancel) { s.rowMenu = null; return doWithdraw(D.request(t.dataset.rowcancel)); }
    if (t.dataset.rowdispute) { s.rowMenu = null; return doDispute(D.request(t.dataset.rowdispute)); }
    if (t.dataset.attach) {
      s.draft.answers[t.dataset.attach] = t.dataset.attach === 'receipt' ? 'receipt.pdf' : 'attachment.pdf';
      delete s.draftErrors[t.dataset.attach];
      return render();
    }

    if (t.dataset.pickrole) { s.role = t.dataset.pickrole; return render(); }
    if (t.dataset.domain) { s.role = 'specialist'; s.domain = t.dataset.domain; return render(); }
    if (t.dataset.set) { s.draft.answers[t.dataset.set] = t.dataset.val; delete s.draftErrors[t.dataset.set]; return render(); }
    if (t.dataset.tab) { s.tab = t.dataset.tab; s.page = 1; s._scen = null; return render(); }
    if (t.dataset.sugg) { var q = d.getElementById('ask-q'); if (q) q.value = t.dataset.sugg; return; }
    if (t.dataset.go) {
      s.screen = t.dataset.go === 'admin' ? 'exceptions' : t.dataset.go;
      s.drawer = null; s.page = 1;
      return render();
    }
    if (t.dataset.open) { s.drawer = { kind: 'detail', id: t.dataset.open }; s.filterOpen = s.colsOpen = false; s.rowMenu = null; return render(); }

    if (t.dataset.sort) {
      var k = t.dataset.sort;
      s.sort = { key: k, dir: s.sort.key === k && s.sort.dir === 'asc' ? 'desc' : 'asc' };
      return render();
    }
    if (t.dataset.filter) {
      var arr = s.filters[t.dataset.filter], v = t.dataset.val, i = arr.indexOf(v);
      if (i > -1) arr.splice(i, 1); else arr.push(v);
      s.page = 1; return render();
    }
    if (t.dataset.col) { s.cols[t.dataset.col] = !s.cols[t.dataset.col]; return render(); }

    var r = s.drawer && s.drawer.id ? D.request(s.drawer.id) : null;
    switch (t.dataset.act) {
      case 'enter': s.signedIn = true; s.tab = HOME_TAB[s.role]; s.screen = s.role === 'admin' ? 'center' : 'center'; return render();
      case 'switch': s.signedIn = false; s._scen = null; s.drawer = null; return render();
      case 'nav': s.navOpen = !s.navOpen; return render();
      case 'filter': s.filterOpen = !s.filterOpen; s.colsOpen = false; return render();
      case 'cols': s.colsOpen = !s.colsOpen; s.filterOpen = false; return render();
      case 'closePops': s.filterOpen = s.colsOpen = false; return render();
      case 'clearFilters': s.filters = { type: [], status: [] }; s.page = 1; return render();
      case 'prev': s.page = Math.max(1, s.page - 1); return render();
      case 'next': s.page = s.page + 1; return render();
      case 'new': s.drawer = { kind: 'new' }; s.draftErrors = {}; return render();
      case 'close': s.drawer = null; return render();
      case 'forward': s.drawer.mode = 'forward'; return render();
      case 'ask': s.drawer.mode = 'ask'; return render();
      case 'cancelFwd': case 'cancelMode': delete s.drawer.mode; return render();
      case 'confirmFwd': return doForward(r);
      case 'confirmAsk': return doAsk(r);
      case 'answer': return doAnswer(r);
      case 'save': return doSave(r);
      case 'submit': return doSubmit();
      case 'withdraw': return doWithdraw(r);
      case 'dispute': return doDispute(r);
      case 'reverse':
        snack('Reversed. Auto-clear is only safe if undoing it is this easy, and the window is 24 hours.');
        return;
      case 'markRead': s.allRead = true; return render();
      case 'toggleCover':
        s.coverOn = !s.coverOn; render();
        return snack(s.coverOn ? 'Cover is on. Requests already in your queue move too, not just new ones.'
          : 'Cover is off. Your group has no backup while you are away.');
      case 'scopeRoutine': s.coverScope = 'routine'; return render();
      case 'scopeAll': s.coverScope = 'all'; return render();
      case 'saveCover':
        return snack('Saved. Requesters will see “Priya, covering for Arun” rather than a name that just appeared.');
      case 'noop': return snack('Out of scope for this prototype.');
    }
  });

  function myGroupOf(st) {
    if (st.role === 'manager') return 'manager';
    if (st.role === 'specialist') return st.domain;
    return null;
  }

  /* every combobox routes through here, keyed by what it drives */
  function pickCombo(key, val) {
    s.openCbo = null;
    if (key === 'type') { s.draft.type = val; s.draftErrors = {}; return render(); }
    if (key === 'per') { s.perPage = Number(val); s.page = 1; return render(); }
    if (key === 'status') { s.drawer.status = val; return render(); }
    if (key === 'fwd') { s.drawer.fwdTo = val; return render(); }
    if (key === 'coverwho') { s.coverWho = val; return render(); }
    s.draft.answers[key] = val;
    delete s.draftErrors[key];
    return render();
  }

  /* keyboard: the combobox must work without a mouse */
  STAGE.addEventListener('keydown', function (e) {
    var btn = e.target.closest('[data-cbo]');
    if (!btn) return;
    var key = btn.dataset.cbo, open = s.openCbo === key;
    if (e.key === 'Escape' && open) { e.preventDefault(); s.openCbo = null; return render(); }
    if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && !open) {
      e.preventDefault(); s.openCbo = key; render();
      var b = d.querySelector('[data-cbo="' + key + '"]'); if (b) b.focus();
      return;
    }
    if (!open) return;
    var opts = [].slice.call(d.querySelectorAll('[data-cbopick="' + key + '"]'));
    if (!opts.length) return;
    var cur = opts.findIndex(function (o) { return o.classList.contains('hi'); });
    if (cur < 0) cur = opts.findIndex(function (o) { return o.getAttribute('aria-selected') === 'true'; });
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      var next = e.key === 'ArrowDown' ? Math.min(opts.length - 1, cur + 1) : Math.max(0, cur - 1);
      opts.forEach(function (o) { o.classList.remove('hi'); });
      opts[next].classList.add('hi');
      opts[next].scrollIntoView({ block: 'nearest' });
      return;
    }
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      var pick = opts[cur > -1 ? cur : 0];
      if (pick) pickCombo(key, pick.dataset.val);
    }
  });

  /* ── typing and selects ────────────────────────────────── */
  /* Typing must not rebuild the screen. A full re-render mid-interaction
     closes native select popups and drops caret position, which is what
     made the dropdowns feel broken. Only two regions actually depend on
     the answers, so patch those and leave the inputs alone. */
  function patchLive() {
    var rb = d.getElementById('routebox');
    if (rb) rb.innerHTML = SC.routeBox(s);
    var db = d.getElementById('dupbox');
    if (db) db.innerHTML = SC.dupBox(s);
  }
  function clearFieldError(el) {
    var k = el.dataset.f;
    if (!k || !s.draftErrors[k]) return;
    delete s.draftErrors[k];
    el.classList.remove('inp--err');
    var wrap = el.closest('.fld');
    if (!wrap) return;
    var ig = wrap.querySelector('.ig'); if (ig) ig.classList.remove('ig--err');
    var msg = wrap.querySelector('.errmsg'); if (msg) msg.remove();
  }

  STAGE.addEventListener('input', function (e) {
    var el = e.target;
    if (el.id === 'q') { s.q = el.value; s.page = 1; return render(); }
    if (el.id === 'ask-q' || el.id === 'ans-box' || el.id === 'dw-comment' || el.id === 'fwd-why') {
      el.classList.remove('inp--err');
      return;
    }
    if (!el.dataset.f) return;
    if (el.dataset.f === 'type') return;          // handled on change, it swaps the field set
    s.draft.answers[el.dataset.f] = el.value;
    clearFieldError(el);
    patchLive();
  });

  STAGE.addEventListener('change', function (e) {
    var el = e.target;
    if (!el.dataset || !el.dataset.f) return;
    s.draft.answers[el.dataset.f] = el.value;
    clearFieldError(el);
    patchLive();
  });

  /* ── the actions that change data ──────────────────────── */
  function doSave(r) {
    if (!r) return;
    var com = d.getElementById('dw-comment');
    var next = s.drawer.status || SC.statusKey(r), note = com ? com.value.trim() : '';
    if (!next) return;
    if ((next === 'rejected' || next === 'on_hold') && !note) {
      com.classList.add('inp--err');
      d.getElementById('dw-hint').textContent = 'A comment is required before you reject or hold a request.';
      d.getElementById('dw-hint').style.color = '#B42318';
      com.focus();
      return;
    }
    var prev = SC.statusKey(r), me = SC.me(s);
    var amtEl = d.getElementById('dw-amount');
    var newAmt = amtEl ? Number(String(amtEl.value).replace(/[^0-9.]/g, '')) : null;
    var changed = newAmt && r.amount && newAmt !== r.amount;

    /* approving a different figure does not advance on its own */
    if (changed && next === 'completed') {
      r.timeline.push({
        s: 'warn', t: me.n + ' approved it at a different amount',
        d: 'Was £' + r.amount.toLocaleString('en-GB') + ', approved at £' + newAmt.toLocaleString('en-GB') +
          '. ' + (note || 'No reason given.') + ' It goes back to ' + D.user(r.requester).n.split(' ')[0] +
          ' to accept or withdraw, rather than advancing on its own.'
      });
      r.amount = newAmt;
      r.status = 'on_hold';
      s.drawer = null;
      return snack('Changed terms sent back. Nothing advances until ' + D.user(r.requester).n.split(' ')[0] + ' accepts them.');
    }

    r.status = next;
    var stp = SC.openStep(r);
    if (stp && (next === 'completed' || next === 'rejected')) {
      stp.state = next === 'completed' ? 'approved' : 'rejected';
      stp.decidedAt = 'just now';
      stp.reason = note || 'Inside policy and the budget line has room.';
      var i = r.chain.indexOf(stp);
      if (next === 'completed' && i + 1 < r.chain.length) {
        r.chain[i + 1].state = 'open';
        r.status = 'in_progress';
      }
    }
    r.timeline.push({
      s: next === 'rejected' ? 'bad' : next === 'completed' ? 'done' : 'warn',
      t: me.n + ' changed the status from ' + SC.STATUS[prev][1] + ' to ' + SC.STATUS[r.status][1],
      d: note || 'No comment added.'
    });
    s.drawer = null;
    snack('Saved. ' + D.user(r.requester).n.split(' ')[0] + ' can see the new status and your comment.');
  }

  function doForward(r) {
    if (!r) return;
    var to = s.drawer.fwdTo || (myGroupOf(s) === 'it' ? 'finance' : 'it');
    var why = (d.getElementById('fwd-why').value || '').trim() || 'Not this team’s to decide.';
    var g = G[to], stp = SC.openStep(r), me = SC.me(s);
    if (!stp || !g) return;
    stp.group = to;
    stp.assignee = g.members[g.members.length - 1];
    stp.actingFor = null;
    r.forwards = (r.forwards || 0) + 1;
    r.ctx = 'ok';
    r.timeline.push({
      s: 'warn', t: me.n + ' sent it to ' + g.label,
      d: why + ' The clock kept running from the original submit, so nothing was reset.'
    });
    s.drawer = null;
    snack('Forwarded to ' + g.label + '. Not a rejection, and ' + D.user(r.requester).n.split(' ')[0] + ' was told why.');
  }

  function doAsk(r) {
    if (!r) return;
    var q = (d.getElementById('ask-q').value || '').trim();
    if (!q) { d.getElementById('ask-q').classList.add('inp--err'); return; }
    var me = SC.me(s);
    r.askedQuestion = q;
    r.status = 'on_hold';
    r.timeline.push({
      s: 'warn', t: me.n + ' asked for one thing',
      d: q + ' Her clock is paused. The requester total keeps running, and both are shown to both.'
    });
    s.drawer = null;
    snack('Question sent. Your clock paused, theirs did not, and both of you can see both.');
  }

  function doAnswer(r) {
    if (!r) return;
    var box = d.getElementById('ans-box');
    var a = box ? (box.value || '').trim() : '';
    if (!a) { if (box) { box.classList.add('inp--err'); box.focus(); } return; }
    r.askedQuestion = null;
    r.status = 'in_progress';
    r.timeline.push({
      s: 'done', t: 'You answered',
      d: a + ' It went straight back to the same place in their queue, with no resubmission.'
    });
    s.drawer = null;
    snack('Answer sent. It went back to the same person, in the same place in their queue.');
  }

  function doWithdraw(r) {
    if (!r) return;
    r.status = 'cancelled';
    r.chain.forEach(function (c) { if (c.state === 'open') c.state = 'closed'; });
    r.timeline.push({ s: 'done', t: 'You cancelled it', d: 'Removed from the approver queue. The record stays, and any budget hold is released.' });
    s.drawer = null;
    snack('Cancelled. It left the approver queue straight away.');
  }

  function doDispute(r) {
    if (!r) return;
    r.status = 'on_hold';
    r.timeline.push({
      s: 'warn', t: 'You disputed the decision',
      d: 'It goes to the approver’s manager, never back to the approver, and the decision is frozen while it is looked at.'
    });
    s.drawer = null;
    snack('Disputed. An independent person decides, and the original approver cannot re-decide it.');
  }

  var nextId = 4491;
  function doSubmit() {
    var fields = SC.NEW_FIELDS[s.draft.type], a = s.draft.answers, errs = {};
    fields.forEach(function (f) {
      if (f[3] && !String(a[f[0]] || '').trim()) errs[f[0]] = 'This one is required.';
    });
    if (Object.keys(errs).length) {
      s.draftErrors = errs;
      render();
      var first = STAGE.querySelector('.inp--err, .ig--err .inp');
      if (first) first.focus();
      return;
    }

    var route = SC.routeFor(s.draft.type, a), id = 'REQ-' + (nextId++);
    var chain = route.steps.map(function (stp, i) {
      var uid = Object.keys(U).filter(function (k) { return U[k].n === stp.u.n; })[0];
      return {
        group: stp.u === U.priya ? 'facilities' : stp.u === U.sarita ? 'it' : stp.u === U.marta ? 'finance' : 'manager',
        assignee: U[uid].id, state: i === 0 ? 'open' : 'waiting',
        due: 'in ' + route.median, actingFor: stp.u === U.priya ? 'u_arun' : null
      };
    });
    var r = {
      id: id, type: s.draft.type, requester: SC.me(s).id,
      title: a.item || a.tool || a.what || a.dates || T[s.draft.type].name,
      submitted: 'Just now',
      amount: Number(String(a.cost || a.amount || a.seat || 0).replace(/[^0-9.]/g, '')) || 0,
      state: 'in_review', status: route.steps.length ? 'submitted' : 'completed',
      priority: 'Medium', due: null, overdue: false,
      tier: route.steps.length, chain: chain, answers: JSON.parse(JSON.stringify(a)),
      context: [
        { k: 'Budget line', v: '£4,200 left of £6,000', d: 'Marketing supplies, this quarter.', tone: 'ok', meter: 70, tag: 'room' },
        { k: 'Policy 4.2', v: 'Chairs up to £300 without Finance', d: 'Inside the line, so this is one person’s call.', tone: 'ok', tag: 'within' },
        { k: 'Your history', v: 'Chair claimed March 2025, £185', d: 'The one thing the form does not answer.', tone: 'flag', tag: 'check' }
      ],
      timeline: [
        { s: 'done', t: 'You submitted it', d: 'Just now, every required question answered.' },
        { s: 'done', t: 'TaskFlow attached the context', d: 'Budget line, policy 4.2, your claim history.' },
        { s: 'done', t: 'Routed by rule ' + route.rule, d: route.why }
      ],
      clock: '0h 01m', target: route.median, ctx: 'ok'
    };
    if (!route.steps.length) {
      r.timeline.push({ s: 'done', t: 'Cleared on submit', d: 'Nobody was asked. The owner was told, and you can reverse it for 24 hours.' });
    }
    D.requests.unshift(r);
    s.drawer = null; s.tab = 'mine'; s.page = 1;
    snack(route.steps.length
      ? id + ' submitted. It is with ' + route.steps[0].u.n + ' now.'
      : id + ' cleared on submit. Nobody had to look at it.');
  }

  /* ── scale to fit ──────────────────────────────────────── */
  function fit() {
    var stage = STAGE.parentElement;
    var availW = stage.clientWidth - 40, availH = stage.clientHeight - 40;
    var k = Math.max(.3, Math.min(1, availW / 1280, availH / 840));
    STAGE.style.transform = 'scale(' + k + ')';
    STAGE.style.width = (1280 * k) + 'px';
    STAGE.style.height = (840 * k) + 'px';
  }
  w.addEventListener('resize', fit);

  render();
})(window, document);
