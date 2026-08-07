/* ============================================================
   proto.js — the end to end click through.
   One store, four roles. Sign in as anyone, act, switch, and
   see the same request from the other side.
   ============================================================ */
(function (w, d) {
  'use strict';
  var D = w.TF_DATA, SC = w.TF_SCREENS, U = D.users, G = D.groups;

  var STAGE = d.getElementById('stage'),
    HINT = d.getElementById('phint'),
    SCEN = d.getElementById('pscen'),
    ROLE = d.getElementById('prole'),
    TOAST = d.getElementById('ptoast');

  var SEED = JSON.stringify(D.requests);

  function fresh() {
    return {
      signedIn: false, role: 'requester', domain: 'facilities',
      screen: 'signin', reqId: 'REQ-4471', mode: 'idle', lastOutcome: null,
      draft: {
        type: 'supplies',
        answers: {
          item: 'Ergonomic chair, home setup', cost: '220', catalogue: 'No, something specific',
          site: 'Home address', why: 'Back support, physio recommendation after three days a week at home.'
        }
      }
    };
  }
  var s = fresh();

  var HOME = { requester: 'mine', manager: 'queue', specialist: 'queue', admin: 'exceptions' };

  var HINTS = {
    signin: 'Four roles, one shared set of data. Whatever you decide as an approver is what the requester sees when you switch back, which is the only honest way to show a request and approval system.',
    mine: 'Every row answers the three questions the old system could not: what state it is in, who is holding it right now, and how long it has been waiting against its own target.',
    new: 'Change <em>Cost</em> and watch the right hand panel re-route live. 90 on the catalogue clears itself, 220 goes to one named person, 900 becomes a visible chain of two. That panel is the whole argument for asking more questions.',
    detail: 'No black box. A named owner, why it is them, a date, the chain, and after approval the order itself. Approved is not the same as delivered, and this screen says so.',
    queue: 'Grouped by distance from each request\'s own target rather than arrival time. The green bar is the payoff of clearing routine work: 23 requests resolved today without asking anyone.',
    review: 'The context pack arrives with the request. Try all five outcomes. <em>Not my queue</em> is the one the brief asked for: a request that landed wrong now has a named way out that does not punish the requester.',
    cleared: 'Automation you cannot see is automation nobody owns. Everything that cleared itself is listed, attributed to the rule that cleared it, and reversible.',
    cover: 'A stand in never inherits more authority than they hold in their own role. That single constraint is what keeps delegation from becoming a quiet segregation of duties failure.',
    forwarded: 'Forwarding is tracked and capped. The clock keeps running from the original submit, so nobody can forward their way out of a target.',
    exceptions: 'This screen is the price of automation. If the system routes, escalates and clears on its own, a person has to be able to see what it did and answer for it.',
    rules: 'Routing is data, not code, and every rule carries a written reason. When someone asks why their chair went to Finance, the answer is a sentence a human wrote.',
    analytics: 'The point of tiering is that these numbers separate. Before it, all four routes were one number: about two days, sometimes.',
    types: 'Every question does one of two jobs: it becomes context an approver reads, or a signal the router uses. A field that does neither gets cut.',
    groups: 'Requests route to a group, never to one name. A group that empties out stops accepting work instead of swallowing it.',
    notifs: 'Three notifications for one request, and every one of them is a fact the old system already knew but never said out loud.',
    policy: 'Published to everyone. A requester who can predict the route stops asking people to chase it.'
  };

  var SCENARIOS = [
    { k: 'submit', t: 'Submit a request', d: 'Maya, requester', go: function () { s.role = 'requester'; s.screen = 'new'; } },
    { k: 'track', t: 'Track it', d: 'Maya, requester', go: function () { s.role = 'requester'; s.screen = 'detail'; s.reqId = 'REQ-4471'; } },
    { k: 'review', t: 'Review with context', d: 'Priya, Facilities', go: function () { s.role = 'specialist'; s.domain = 'facilities'; s.screen = 'review'; s.reqId = 'REQ-4471'; s.mode = 'idle'; } },
    { k: 'wrong', t: 'Landed in the wrong queue', d: 'Priya, Facilities', go: function () { s.role = 'specialist'; s.domain = 'facilities'; s.screen = 'review'; s.reqId = 'REQ-4482'; s.mode = 'forward'; } },
    { k: 'split', t: 'Two owners, one request', d: 'Marta, Finance', go: function () { s.role = 'specialist'; s.domain = 'finance'; s.screen = 'review'; s.reqId = 'REQ-4468'; s.mode = 'idle'; } },
    { k: 'late', t: 'Past its target', d: 'Marta, Finance', go: function () { s.role = 'specialist'; s.domain = 'finance'; s.screen = 'review'; s.reqId = 'REQ-4455'; s.mode = 'idle'; } },
    { k: 'stalled', t: 'Approved, order stalled', d: 'Jo, requester', go: function () { s.role = 'requester'; s.screen = 'detail'; s.reqId = 'REQ-4490'; } },
    { k: 'admin', t: 'What the rules did', d: 'Noor, admin', go: function () { s.role = 'admin'; s.screen = 'exceptions'; } }
  ];

  /* ── render ─────────────────────────────────────────────── */
  function render() {
    var key = s.signedIn ? s.screen : 'signin';
    var fn = SC[key] || SC.mine;
    STAGE.innerHTML = fn(s);

    HINT.innerHTML = HINTS[key] || '';
    var u = SC.me(s);
    ROLE.className = 'prole is-' + s.role;
    ROLE.innerHTML = s.signedIn
      ? '<i></i><b>' + u.n.split(' ')[0] + '</b> · ' + roleWord()
      : '<i></i>Not signed in';
    [].forEach.call(SCEN.children, function (b) { b.classList.toggle('on', b.dataset.scen === s._scen); });
    fit();
  }
  function roleWord() {
    if (s.role === 'specialist') return ({ it: 'IT and security', finance: 'Finance', facilities: 'Facilities' })[s.domain];
    return ({ requester: 'requester', manager: 'manager', admin: 'administrator' })[s.role];
  }
  function go(screen) {
    s.screen = screen;
    if (screen !== 'review') s.mode = 'idle';
    render();
  }
  function toast(msg) {
    TOAST.textContent = msg;
    TOAST.classList.add('on');
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { TOAST.classList.remove('on'); }, 3200);
  }

  /* ── scenario bar ───────────────────────────────────────── */
  SCEN.innerHTML = SCENARIOS.map(function (x, i) {
    return '<button class="pstep" data-scen="' + x.k + '"><i>' + String(i + 1).padStart(2, '0') + '</i>' +
      '<span>' + x.t + '<small>' + x.d + '</small></span></button>';
  }).join('');
  SCEN.addEventListener('click', function (e) {
    var b = e.target.closest('[data-scen]'); if (!b) return;
    var sc = SCENARIOS.filter(function (x) { return x.k === b.dataset.scen; })[0];
    if (!sc) return;
    s.signedIn = true; s._scen = sc.k;
    sc.go();
    render();
  });

  d.getElementById('preset').addEventListener('click', function () {
    D.requests.length = 0;
    JSON.parse(SEED).forEach(function (r) { D.requests.push(r); });
    s = fresh();
    render();
    toast('Reset. Every request is back to its seeded state.');
  });

  /* ── inside the app ─────────────────────────────────────── */
  STAGE.addEventListener('click', function (e) {
    var t = e.target.closest('[data-role],[data-domain],[data-type],[data-f][data-v],[data-owner],[data-open],[data-go],[data-act]');
    if (!t) return;

    if (t.dataset.role) { s.role = t.dataset.role; s._scen = null; return render(); }
    if (t.dataset.domain) { s.role = 'specialist'; s.domain = t.dataset.domain; return render(); }
    if (t.dataset.type) { s.draft.type = t.dataset.type; return render(); }
    if (t.dataset.f && t.dataset.v) { s.draft.answers[t.dataset.f] = t.dataset.v; return render(); }
    if (t.dataset.owner) {
      [].forEach.call(STAGE.querySelectorAll('.uowner'), function (o) { o.classList.toggle('on', o === t); });
      s._fwd = t.dataset.owner; return;
    }
    if (t.dataset.open) {
      s.reqId = t.dataset.open; s.mode = 'idle';
      return go(s.role === 'requester' ? 'detail' : 'review');
    }
    if (t.dataset.go) return go(t.dataset.go);

    var r = D.request(s.reqId);
    switch (t.dataset.act) {
      case 'enter': s.signedIn = true; return go(HOME[s.role]);
      case 'switch': s.signedIn = false; s._scen = null; return render();
      case 'submit': return submitDraft();

      case 'approve': return decide(r, 'approve');
      case 'reject': s.mode = 'reject'; return render();
      case 'ask': s.mode = 'ask'; return render();
      case 'forward': s.mode = 'forward'; return render();
      case 'changes': s.mode = 'changes'; return render();
      case 'cancel': s.mode = 'idle'; return render();
      case 'confirm-reject': return decide(r, 'reject');
      case 'confirm-ask': return decide(r, 'ask');
      case 'confirm-forward': return decide(r, 'forward');
      case 'confirm-changes': return decide(r, 'changes');

      case 'answer':
        r.askedQuestion = null;
        r.timeline.push({ s: 'done', t: 'You answered', d: 'Sent straight back, no resubmission. Their clock restarted.' });
        toast('Answer sent. It went back to the same person, in the same place in their queue.');
        return render();
      case 'nudge': toast('Nudge sent. One per 48 hours, so it stays a signal rather than noise.'); return;
      case 'edit': toast('Editing is allowed until an approver records a decision. After that it becomes a change request.'); return;
      case 'withdraw':
        r.state = 'withdrawn'; r.chain.forEach(function (c) { c.state = 'closed'; });
        r.timeline.push({ s: 'done', t: 'You withdrew it', d: 'Removed from the approver queue. The record stays.' });
        toast('Withdrawn. It left the approver queue immediately.');
        return render();
      case 'dispute':
        r.state = 'disputed';
        r.timeline.push({ s: 'warn', t: 'You disputed the decision', d: 'It goes to the approver\'s manager, not back to the approver. The decision is frozen.' });
        toast('Disputed. An independent person decides, and the original approver cannot re-decide it.');
        return render();
      case 'undo':
        r.state = 'withdrawn';
        r.timeline.push({ s: 'done', t: 'You reversed it', d: 'Inside the 24 hour window, so no approval was needed.' });
        toast('Reversed. Auto-clear is only safe if undoing it is this easy.');
        return render();
      case 'notifs': return go('notifs');
    }
  });

  STAGE.addEventListener('input', function (e) {
    var f = e.target.dataset.f; if (!f) return;
    s.draft.answers[f] = e.target.value;
    if (s.screen === 'new') {
      var side = STAGE.querySelector('.scr__body.two > aside');
      if (side) {
        var tmp = d.createElement('div');
        tmp.innerHTML = SC.new(s);
        side.innerHTML = tmp.querySelector('.scr__body.two > aside').innerHTML;
      }
    }
  });

  /* ── mutations ──────────────────────────────────────────── */
  var nextId = 4491;
  function submitDraft() {
    var a = s.draft.answers, type = s.draft.type;
    var route = SC.routeFor(type, a);
    var id = 'REQ-' + (nextId++);
    var chain = route.steps.map(function (st, i) {
      return { group: st.g, assignee: st.u.id, state: i === 0 ? 'open' : 'waiting', due: 'in ' + route.median, actingFor: st.g === 'facilities' ? 'u_arun' : null };
    });
    var r = {
      id: id, type: type, requester: 'u_maya', title: a.item || a.tool || a.what || D.types[type].name,
      submitted: 'Just now', amount: Number(String(a.cost || a.amount || a.seat || 0).replace(/[^0-9.]/g, '')) || 0,
      state: route.tier === 0 ? 'cleared' : 'in_review', tier: route.tier, chain: chain, answers: JSON.parse(JSON.stringify(a)),
      context: [
        { k: 'Budget line', v: '£4,200 left of £6,000', d: 'Marketing supplies, this quarter.', tone: 'ok', meter: 70, tag: 'room' },
        { k: 'Policy 4.2', v: 'Chairs up to £300 without Finance', d: 'Inside the line.', tone: 'ok', tag: 'within' },
        { k: 'Your history', v: 'Chair claimed March 2025, £185', d: 'The one thing the form does not answer.', tone: 'flag', tag: 'check' }
      ],
      timeline: [
        { s: 'done', t: 'You submitted it', d: 'Just now, every required question answered' },
        { s: 'done', t: 'TaskFlow attached the context', d: 'Budget line, policy 4.2, your claim history' },
        { s: 'done', t: 'Routed by rule ' + route.rule, d: route.why }
      ],
      clock: '0h 01m', target: route.median, ctx: 'ok'
    };
    if (route.tier === 0) {
      r.timeline.push({ s: 'done', t: 'Cleared on submit', d: 'Nobody was asked. The owner was told, and you can reverse it for 24 hours.' });
      r.fulfil = { steps: ['Approved', 'Ordered', 'Shipped', 'Delivered'], at: 1 };
    } else {
      r.timeline.push({ s: 'now', t: 'Assigned to ' + route.steps[0].u.n, d: route.steps[0].note });
    }
    D.requests.unshift(r);
    s.reqId = id;
    toast(route.tier === 0 ? 'Cleared on submit. Nobody had to look at it.' : 'Submitted. It is with ' + route.steps[0].u.n + ' now.');
    go('detail');
  }

  function decide(r, kind) {
    if (!r) return;
    var st = SC.openStep(r), meU = SC.me(s), i = r.chain.indexOf(st);

    if (kind === 'approve' || kind === 'changes') {
      st.state = 'approved';
      st.decidedAt = 'just now';
      st.reason = kind === 'changes'
        ? 'Approved at £180, a catalogue equivalent that meets the same need.'
        : 'Inside policy and the budget line has room.';
      r.timeline.push({ s: 'done', t: meU.n + (kind === 'changes' ? ' approved it with a change' : ' approved it'), d: '“' + st.reason + '”' });

      if (i + 1 < r.chain.length) {
        r.chain[i + 1].state = 'open';
        r.state = 'in_review';
        r.timeline.push({ s: 'now', t: 'Moved to step ' + (i + 2), d: 'With ' + D.user(r.chain[i + 1].assignee).n + ', ' + G[r.chain[i + 1].group].label });
        toast('Step ' + (i + 1) + ' done. It moved to ' + D.user(r.chain[i + 1].assignee).n + ', and the requester can see that.');
      } else {
        r.state = kind === 'changes' ? 'in_review' : 'approved';
        r.decidedBy = meU.n; r.decidedReason = st.reason;
        r.blocked = false;
        r.fulfil = r.fulfil || { steps: ['Approved', 'Ordered', 'Shipped', 'Delivered'], at: 1 };
        toast(kind === 'changes'
          ? 'Changed terms sent back. Nothing advances until the requester accepts them.'
          : 'Approved, with the reason on the record.');
      }
      s.lastOutcome = kind === 'changes' ? 'Sent back with changes' : 'Approved';
      s.mode = 'done';
      return render();
    }

    if (kind === 'reject') {
      st.state = 'rejected'; st.decidedAt = 'just now';
      st.reason = 'The budget line has no room left this quarter.';
      r.state = 'rejected'; r.decidedBy = meU.n; r.decidedReason = st.reason;
      r.timeline.push({ s: 'bad', t: meU.n + ' rejected it', d: '“' + st.reason + '” Earlier approvals stay on the record.' });
      s.lastOutcome = 'Rejected'; s.mode = 'done';
      toast('Rejected with a reason. The requester has five days to dispute it.');
      return render();
    }

    if (kind === 'ask') {
      r.askedQuestion = 'Is this replacing the chair you claimed in March, or a second one for a different desk?';
      r.timeline.push({ s: 'warn', t: meU.n + ' asked for one thing', d: 'Their clock is paused. The requester total keeps running, and both are shown.' });
      s.mode = 'idle';
      toast('Question sent. Your clock paused, theirs did not, and both of you can see both.');
      return render();
    }

    if (kind === 'forward') {
      var target = s._fwd || 'it';
      var g = G[target] || G.it;
      st.group = target === 'triage' ? 'facilities' : target;
      st.assignee = target === 'triage' ? 'u_noor' : g.members[g.members.length - 1];
      st.actingFor = null;
      r.misrouted = false; r.ctx = 'ok';
      r.forwards = (r.forwards || 0) + 1;
      r.timeline.push({
        s: 'warn', t: meU.n + ' sent it to ' + (target === 'triage' ? 'triage' : g.label),
        d: 'Reason recorded. The clock kept running from the original submit, so this did not reset anything.'
      });
      s.lastOutcome = 'Forwarded'; s.mode = 'done';
      toast('Forwarded to ' + (target === 'triage' ? 'triage' : g.label) + '. Not a rejection, and the requester was told why.');
      return render();
    }
  }

  /* ── scale to fit ───────────────────────────────────────── */
  function fit() {
    var stage = STAGE.parentElement;
    var availW = stage.clientWidth - 40, availH = stage.clientHeight - 40;
    var k = Math.max(.3, Math.min(1, availW / 1120, availH / 740));
    STAGE.style.transform = 'scale(' + k + ')';
    STAGE.style.width = (1120 * k) + 'px';
    STAGE.style.height = (740 * k) + 'px';
  }
  w.addEventListener('resize', fit);

  render();
})(window, document);
