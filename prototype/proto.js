/* proto.js — the click-through. State in, screen out. */
(function (w, d) {
  'use strict';
  var S = d.getElementById('stage'), HINT = d.getElementById('phint'),
    STEPS = d.getElementById('psteps'), ROLE = d.getElementById('prole');

  var DEFAULT = {
    screen: 'new', type: 'supplies', item: 'Ergonomic chair — home setup',
    cost: 220, catalogue: 'no', site: 'home',
    why: 'Back support — physio recommendation after working from home three days a week.',
    status: 'pending', mode: 'idle'
  };
  var s = Object.assign({}, DEFAULT);

  var SCREENS = [
    {
      id: 'new', n: '01', label: 'Submit', role: 'requester',
      hint: 'Change the <em>cost</em> field and watch the panel on the right re-route in real time — ' +
        '£90 with “catalogue: yes” clears itself, £220 goes to one named person, £900 becomes a visible ' +
        'chain of two. This is the trade the requester is being offered: four questions instead of three, ' +
        'in exchange for knowing who has it and roughly how long it takes.'
    },
    {
      id: 'status', n: '02', label: 'Track', role: 'requester',
      hint: 'No black-box “pending”. A named person, why it is them (Arun is out, Priya is covering), ' +
        'a date, and the fact that <em>one</em> step is all that is needed. The timeline shows the ' +
        'context TaskFlow attached on her behalf, so she is never asked for it twice.'
    },
    {
      id: 'queue', n: '03', label: 'Triage', role: 'approver',
      hint: 'Sorted by distance from each request\'s <em>own</em> target, not by arrival time — that is what ' +
        'tiering buys. The green bar at the bottom is the point: 23 requests cleared themselves today, ' +
        'and Priya was told rather than asked.'
    },
    {
      id: 'review', n: '04', label: 'Decide', role: 'approver',
      hint: 'The context pack arrives with the request — budget, policy, history, and how similar calls went. ' +
        'The amber card is the one thing the form could not answer, which is exactly what ' +
        '<em>ask for one thing</em> exists for. Try all three outcomes: reject requires a reason.'
    }
  ];

  function render() {
    var html;
    if (s.screen === 'new') html = w.TF_SCREENS.newRequest(s);
    else if (s.screen === 'status') html = w.TF_SCREENS.status(s);
    else if (s.screen === 'queue') html = w.TF_SCREENS.queue(s);
    else html = w.TF_SCREENS.review(s);
    S.innerHTML = html;

    var cur = SCREENS.filter(function (x) { return x.id === s.screen; })[0];
    HINT.innerHTML = cur.hint;
    ROLE.className = 'prole' + (cur.role === 'approver' ? ' is-app' : '');
    ROLE.innerHTML = '<i></i><b>' + (cur.role === 'approver' ? 'Priya' : 'Maya') + '</b> · ' + cur.role;
    [].forEach.call(STEPS.children, function (b) { b.classList.toggle('on', b.dataset.go === s.screen); });
    fit();
  }

  function go(screen) { s.screen = screen; if (screen === 'review') s.mode = 'idle'; render(); }

  STEPS.innerHTML = SCREENS.map(function (x) {
    return '<button class="pstep" data-go="' + x.id + '"><i>' + x.n + '</i>' + x.label + '</button>';
  }).join('');
  STEPS.addEventListener('click', function (e) {
    var b = e.target.closest('[data-go]'); if (b) go(b.dataset.go);
  });
  d.getElementById('preset').addEventListener('click', function () {
    s = Object.assign({}, DEFAULT); render();
  });

  /* ── inside the screens ─────────────────────────────────── */
  S.addEventListener('click', function (e) {
    var t = e.target.closest('[data-type],[data-f][data-v],[data-act],[data-go]');
    if (!t) return;

    if (t.dataset.type) { s.type = t.dataset.type; render(); return; }
    if (t.dataset.f && t.dataset.v) { s[t.dataset.f] = t.dataset.v; render(); return; }

    if (t.dataset.go) {                       // sidebar nav
      var map = { my: 'status', new: 'new', queue: 'queue', auto: 'queue', cover: 'queue', notif: 'status', pol: 'new' };
      if (map[t.dataset.go]) go(map[t.dataset.go]);
      return;
    }

    switch (t.dataset.act) {
      case 'submit': s.status = 'pending'; go('status'); break;
      case 'open': go('review'); break;
      case 'approve': s.mode = 'done'; s.status = 'approved'; render(); break;
      case 'reject': s.mode = 'reason'; render(); break;
      case 'ask': s.mode = 'ask'; render(); break;
      case 'cancel': s.mode = 'idle'; render(); break;
      case 'confirm-reject': s.mode = 'done'; render(); break;
      case 'confirm-ask': s.status = 'asked'; go('status'); break;
      case 'answer': s.status = 'pending'; go('queue'); break;
      case 'next': go('queue'); break;
    }
  });

  S.addEventListener('input', function (e) {
    var f = e.target.dataset.f; if (!f) return;
    s[f] = e.target.value;
    if (s.screen === 'new') {                 // re-render only the live panel, keep focus
      var side = S.querySelector('.scr__body.two > aside');
      if (side) side.innerHTML = w.TF_SCREENS.route ? routePanelHTML() : '';
    }
  });
  function routePanelHTML() {
    var tmp = d.createElement('div');
    tmp.innerHTML = w.TF_SCREENS.newRequest(s);
    return tmp.querySelector('.scr__body.two > aside').innerHTML;
  }

  /* ── scale to fit ───────────────────────────────────────── */
  function fit() {
    var stage = S.parentElement;
    var avail = stage.clientWidth - 40, availH = stage.clientHeight - 40;
    var k = Math.max(.35, Math.min(1, avail / 1040, availH / 720));
    S.style.transform = 'scale(' + k + ')';
    S.style.width = (1040 * k) + 'px';
    S.style.height = (720 * k) + 'px';
  }
  w.addEventListener('resize', fit);

  render();
})(window, document);
