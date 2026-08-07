/* ============================================================
   screens.js — every TaskFlow screen as a function of session
   plus the shared store. The prototype routes between them and
   mutates TF_DATA, so what you decide as an approver is what
   you see when you sign back in as the requester.
   ============================================================ */
(function (w) {
  'use strict';
  var D = w.TF_DATA, U = D.users, G = D.groups, T = D.types;

  /* ── small helpers ──────────────────────────────────────── */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function money(n) { return '£' + Number(n || 0).toLocaleString('en-GB'); }
  function av(u, lg) {
    if (!u) return '';
    return '<i class="uav' + (lg ? ' uav--lg' : '') + '" style="background:' + u.c + '">' + u.i + '</i>';
  }
  function who(u, note) {
    if (!u) return '<span class="umuted">Unassigned</span>';
    return '<span class="uwho">' + av(u) + '<span><b>' + u.n + '</b>' +
      (note === false ? '' : '<small>' + esc(note || u.role) + '</small>') + '</span></span>';
  }

  var ICONS = {
    search: 'M11 11 15 15M7 12.5A5.5 5.5 0 1 0 7 1.5a5.5 5.5 0 0 0 0 11Z',
    bell: 'M8 2a4 4 0 0 0-4 4c0 3-1.5 4-1.5 4h11S12 9 12 6a4 4 0 0 0-4-4ZM9.4 13a1.6 1.6 0 0 1-2.8 0',
    list: 'M2 4h12M2 8h12M2 12h8',
    plus: 'M8 3v10M3 8h10',
    inbox: 'M2 9h3l1 2h4l1-2h3M2 9l2-6h8l2 6v4H2V9Z',
    check: 'M3 8.5 6.5 12 13 4',
    zap: 'M9 2 3.5 9.5H8l-1 4.5L12.5 6.5H8L9 2Z',
    shield: 'M8 2 3 4v4c0 3 2.2 5.3 5 6 2.8-.7 5-3 5-6V4L8 2Z',
    users: 'M6 8a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM1.5 14c0-2.2 2-3.5 4.5-3.5s4.5 1.3 4.5 3.5M11 4.2a2.2 2.2 0 0 1 0 4.3M12.5 13.8c0-1.5-.6-2.4-1.6-3',
    sliders: 'M3 4h10M3 8h10M3 12h10M6 2.5v3M11 6.5v3M5 10.5v3',
    chart: 'M3 13V7M7 13V3M11 13v-4M1.5 13h13',
    alert: 'M8 2.5 1.8 13h12.4L8 2.5ZM8 6.8v3M8 11.2v.1',
    file: 'M9 1.5H4.5A1.5 1.5 0 0 0 3 3v10a1.5 1.5 0 0 0 1.5 1.5h7A1.5 1.5 0 0 0 13 13V5.5L9 1.5ZM9 1.5v4h4',
    out: 'M6 14H3.5A1.5 1.5 0 0 1 2 12.5v-9A1.5 1.5 0 0 1 3.5 2H6M10 11l3-3-3-3M13 8H6',
    arrow: 'M3 8h10M9 4l4 4-4 4',
    back: 'M13 8H3M7 4 3 8l4 4',
    key: 'M10 2a4 4 0 1 0-3.3 6.3L3 12v2h2v-1.5h1.5V11H8l.7-.7A4 4 0 0 0 10 2Zm.8 2.4h.01',
    calendar: 'M3 4h10v9.5H3V4ZM3 7h10M5.5 2v3M10.5 2v3',
    box: 'M2 5.2 8 2l6 3.2M2 5.2v5.6L8 14l6-3.2V5.2M2 5.2 8 8.4l6-3.2M8 8.4V14',
    receipt: 'M3.5 1.5h9V14l-1.6-1.2-1.6 1.2-1.6-1.2L6.1 14l-1.6-1.2L3.5 14V1.5ZM6 5h4M6 8h4',
    help: 'M6.2 6.2a1.9 1.9 0 1 1 2.6 1.7c-.5.2-.8.7-.8 1.2v.4M8 12.2v.1M8 14.5A6.5 6.5 0 1 0 8 1.5a6.5 6.5 0 0 0 0 13Z',
    forward: 'M2 12c0-4 3-6 7-6V3l5 4.5L9 12V9c-3.5 0-6 1-7 3Z',
    clock: 'M8 4v4l2.5 1.5M8 14.5A6.5 6.5 0 1 0 8 1.5a6.5 6.5 0 0 0 0 13Z'
  };
  function ic(n, cls) {
    return '<svg class="ico ' + (cls || '') + '" viewBox="0 0 16 16"><path d="' + ICONS[n] + '"/></svg>';
  }

  /* ── the routing rule, made visible ─────────────────────── */
  function routeFor(type, a) {
    var cost = Number(String(a.cost || a.amount || a.seat || 0).replace(/[^0-9.]/g, '')) || 0;

    if (type === 'supplies') {
      if (a.catalogue === 'Yes, from the list' && cost <= 150)
        return { tier: 0, rule: 'r1', label: 'Clears on submit', steps: [], median: 'Instant', medianNote: 'reversible for 24 hours',
          why: 'A catalogue item under the £150 standing limit. Facilities is told, not asked.' };
      if (cost <= 500)
        return { tier: 1, rule: 'r2', label: 'One approver', steps: [{ g: 'facilities', u: U.priya, note: 'covering for Arun Rai until Monday' }],
          median: '5h 40m', medianNote: 'median for Facilities, last 90 days',
          why: 'Off catalogue but under the £500 threshold, so one domain owner decides.' };
      return { tier: 2, rule: 'r3', label: 'Two approvers, in order', steps: [{ g: 'manager', u: U.anish, note: 'step 1, your manager' }, { g: 'finance', u: U.marta, note: 'step 2, budget owner' }],
        median: '1d 6h', medianNote: 'median for two-step supplies', why: 'Over the £500 threshold, so your manager signs first and Finance confirms the budget line.' };
    }

    if (type === 'access') {
      var risky = a.datatier === 'Customer data' || a.datatier === 'Financial or personal data';
      if (!risky && cost <= 300)
        return { tier: 0, rule: 'r4', label: 'Clears on submit', steps: [], median: 'Instant', medianNote: 'reversible for 24 hours',
          why: 'Internal data only and inside the standing seat price. IT is told, not asked.' };
      if (risky)
        return { tier: 2, rule: 'r5', label: 'Two approvers, in order', steps: [{ g: 'it', u: U.sarita, note: 'step 1, security review' }, { g: 'finance', u: U.marta, note: 'step 2, budget owner' }],
          median: '1d 2h', medianNote: 'median for restricted data', why: 'Restricted data always gets a human, and the seat cost needs a budget owner.' };
      return { tier: 2, rule: 'r6', label: 'Two approvers, in parallel', steps: [{ g: 'it', u: U.sarita, note: 'access half' }, { g: 'finance', u: U.marta, note: 'spend half' }],
        median: '1d 2h', medianNote: 'median for paid seats', why: 'IT decides whether you should have it. Finance decides whether we buy another seat. Neither can answer for the other.' };
    }

    if (type === 'expense') {
      if (cost <= 200)
        return { tier: 1, rule: 'r7', label: 'One approver', steps: [{ g: 'manager', u: U.anish, note: 'your manager' }],
          median: '4h 10m', medianNote: 'median for manager expense', why: 'Inside your manager\'s standing limit.' };
      return { tier: 2, rule: 'r8', label: 'Two approvers, in order', steps: [{ g: 'manager', u: U.anish, note: 'step 1' }, { g: 'finance', u: U.marta, note: 'step 2' }],
        median: '1d 2h', medianNote: 'median for two-step expense', why: 'Above the manager limit, so Finance confirms the budget line.' };
    }

    if (type === 'timeoff') {
      return { tier: 1, rule: 'r9', label: 'One approver', steps: [{ g: 'manager', u: U.anish, note: 'your manager' }],
        median: '3h 30m', medianNote: 'median for time off', why: 'Your manager decides, with the team calendar on screen.' };
    }

    return { tier: 1, rule: 'r11', label: 'Triage, then an owner', steps: [{ g: 'triage', u: U.noor, note: 'names the right owner within a day' }],
      median: '1d', medianNote: 'median to first routing', why: 'Nothing owns this type yet, so a person names an owner instead of guessing.' };
  }

  /* ── session helpers ────────────────────────────────────── */
  var ROLES = {
    requester: { u: 'u_maya', label: 'Requester', sub: 'Any employee' },
    manager: { u: 'u_anish', label: 'Direct manager', sub: 'Approves for the team' },
    specialist: { u: 'u_priya', label: 'Domain owner', sub: 'Owns one request type' },
    admin: { u: 'u_noor', label: 'Administrator', sub: 'Owns the routing rules' }
  };
  var DOMAIN_USER = { facilities: 'u_priya', it: 'u_sarita', finance: 'u_marta' };

  function me(s) {
    if (s.role === 'specialist') return D.user(DOMAIN_USER[s.domain] || 'u_priya');
    return D.user(ROLES[s.role].u);
  }
  function myGroup(s) {
    if (s.role === 'manager') return 'manager';
    if (s.role === 'specialist') return s.domain;
    return null;
  }
  function openStep(r) {
    for (var i = 0; i < r.chain.length; i++) if (r.chain[i].state === 'open') return r.chain[i];
    return null;
  }
  function queueFor(s) {
    var g = myGroup(s);
    return D.requests.filter(function (r) {
      var st = openStep(r);
      return st && st.group === g;
    });
  }
  function minePlusWatched(s) {
    var uid = me(s).id;
    return D.requests.filter(function (r) { return r.requester === uid; });
  }

  /* ── the shell ──────────────────────────────────────────── */
  function nav(s) {
    var g = myGroup(s), qn = queueFor(s).length;
    if (s.role === 'admin') return [
      ['grp', 'Operate'],
      ['exceptions', 'Exceptions', 'alert', String(D.exceptions.filter(function (e) { return e.sev !== 'info'; }).length), 'hot'],
      ['analytics', 'Analytics', 'chart', ''],
      ['grp', 'Configure'],
      ['rules', 'Routing rules', 'sliders', ''],
      ['types', 'Request types', 'list', ''],
      ['groups', 'Approver groups', 'users', '']
    ];
    if (s.role === 'requester') return [
      ['grp', 'My work'],
      ['mine', 'My requests', 'list', String(minePlusWatched(s).length)],
      ['new', 'New request', 'plus', ''],
      ['notifs', 'Notifications', 'bell', '2'],
      ['grp', 'Reference'],
      ['policy', 'What needs approval', 'file', '']
    ];
    return [
      ['grp', 'To decide'],
      ['queue', 'Review queue', 'inbox', String(qn)],
      ['cleared', 'Cleared without me', 'zap', '23'],
      ['forwarded', 'Forwarded by me', 'forward', '2'],
      ['grp', 'Settings'],
      ['cover', 'Cover for me', 'users', ''],
      ['grp', 'My work'],
      ['mine', 'My requests', 'list', ''],
      ['new', 'New request', 'plus', '']
    ];
  }

  function shell(s, active, main) {
    var u = me(s), r = ROLES[s.role];
    var roleLabel = s.role === 'specialist'
      ? ({ it: 'IT and security', finance: 'Finance and budget', facilities: 'Facilities' })[s.domain]
      : r.label;

    return '<div class="scr" data-role="' + s.role + '">' +
      '<header class="scr__topbar">' +
      '<div class="scr__app">' + ic('check', 'ico--lg') + '</div>' +
      '<span class="scr__wordmark">TaskFlow</span>' +
      '<div class="scr__search">' + ic('search', 'ico--sm') + '<span>Search requests, people, policies</span></div>' +
      '<div class="scr__top-r">' +
      '<div class="scr__ibtn" data-act="notifs">' + ic('bell') + '<span class="scr__dot"></span></div>' +
      '<div class="scr__whoami" data-act="switch">' + av(u) +
      '<span><b>' + u.n + '</b><span class="role">' + roleLabel + '</span></span>' + ic('arrow', 'ico--sm') +
      '</div></div></header>' +

      '<div class="scr__row">' +
      '<aside class="scr__side"><nav class="scr__nav">' +
      nav(s).map(function (n) {
        if (n[0] === 'grp') return '</nav><div class="scr__grp">' + n[1] + '</div><nav class="scr__nav">';
        return '<a data-go="' + n[0] + '" class="' + (n[0] === active ? 'on' : '') + (n[4] ? ' ' + n[4] : '') + '">' +
          ic(n[2]) + n[1] + (n[3] ? '<b>' + n[3] + '</b>' : '') + '</a>';
      }).join('') +
      '</nav><div class="scr__signout" data-act="switch">' + ic('out') + 'Switch role</div></aside>' +
      '<div class="scr__main">' + main + '</div></div></div>';
  }

  function head(crumbs, title, meta, right, extra) {
    return '<div class="scr__crumbs">' + crumbs.map(function (c, i) {
      return (i ? ic('arrow', 'ico--sm') : '') + (i === crumbs.length - 1 ? '<b>' + c + '</b>' : c);
    }).join('') + '</div>' +
      '<div class="scr__head"><h1>' + title + '</h1>' + (meta || '') +
      (right ? '<div class="scr__headr">' + right + '</div>' : '') + '</div>' + (extra || '');
  }

  /* ══ 0 · SIGN IN ═══════════════════════════════════════ */
  function signin(s) {
    var cards = [
      { k: 'requester', ic: 'list', t: 'Requester', sub: 'Maya Chen, Marketing', d: 'Submits requests. Wants to know who has it and when to expect an answer.', u: U.maya },
      { k: 'manager', ic: 'users', t: 'Direct manager', sub: 'Anish Gurung, Engineering', d: 'Approves time off and first-line spend for eight reports. Reviews between meetings.', u: U.anish },
      { k: 'specialist', ic: 'shield', t: 'Domain owner', sub: 'Facilities, IT, or Finance', d: 'Owns one request type company wide. High volume, narrow domain.', u: U.priya },
      { k: 'admin', ic: 'sliders', t: 'Administrator', sub: 'Noor Haddad, Operations', d: 'Owns the routing rules and answers for why a request went where it went.', u: U.noor }
    ];
    return '<div class="ulogin">' +
      '<div class="ulogin__mark"><i></i><b>TaskFlow</b></div>' +
      '<p class="ulogin__h">Internal requests and approvals. Pick a role to sign in. ' +
      'Every role shares the same data, so a decision you make as an approver shows up when you switch back.</p>' +
      '<div class="uroles">' + cards.map(function (c) {
        var on = s.role === c.k;
        return '<button class="urole' + (on ? ' on' : '') + '" data-role="' + c.k + '">' +
          '<div class="urole__top"><span class="urole__ic">' + ic(c.ic, 'ico--lg') + '</span>' +
          '<span><span class="urole__t">' + c.t + '</span><span class="urole__s">' + c.sub + '</span></span></div>' +
          '<div class="urole__d">' + c.d + '</div>' +
          (c.k === 'specialist'
            ? '<div class="udomains">' + [['facilities', 'Facilities'], ['it', 'IT and security'], ['finance', 'Finance']].map(function (d) {
              return '<button data-domain="' + d[0] + '" class="' + (s.domain === d[0] ? 'on' : '') + '">' + d[1] + '</button>';
            }).join('') + '</div>'
            : '<div class="urole__who">' + who(c.u, false) + '</div>') +
          '</button>';
      }).join('') + '</div>' +
      '<div class="ulogin__enter"><button class="ubtn ubtn--primary" data-act="enter">Sign in as ' +
      (s.role === 'specialist' ? ({ it: 'Sarita, IT and security', finance: 'Marta, Finance', facilities: 'Priya, Facilities' })[s.domain] : ROLES[s.role].label) +
      ' ' + ic('arrow', 'ico--sm') + '</button></div>' +
      '</div>';
  }

  /* ══ 1 · MY REQUESTS ═══════════════════════════════════ */
  var STATE_BADGE = {
    in_review: ['warn', 'In review'], cleared: ['ok', 'Cleared on submit'], approved: ['ok', 'Approved'],
    rejected: ['bad', 'Rejected'], escalated: ['bad', 'Past target'], disputed: ['info', 'Under dispute'],
    fulfilling: ['info', 'Being ordered'], blocked: ['bad', 'Order blocked'], withdrawn: ['neutral', 'Withdrawn']
  };
  function badge(r) {
    var b = STATE_BADGE[r.blocked ? 'blocked' : r.state] || ['neutral', r.state];
    return '<span class="ubadge ubadge--' + b[0] + '">' + b[1] + '</span>';
  }
  function holder(r) {
    var st = openStep(r);
    if (!st) return r.state === 'cleared' ? 'Nobody. It cleared.' : 'Closed';
    var u = D.user(st.assignee);
    return u ? u.n : G[st.group].label;
  }

  function myRequests(s) {
    var rows = minePlusWatched(s);
    return shell(s, 'mine',
      head(['TaskFlow', 'My requests'], 'My requests',
        '<span class="ubadge ubadge--neutral">' + rows.length + ' open</span>', '',
        '<div class="ufilters">' +
        '<div class="ufilters__search">' + ic('search', 'ico--sm') + '<input placeholder="Filter my requests"></div>' +
        '<button class="chip on">All</button><button class="chip">Waiting on me</button>' +
        '<button class="chip">In review</button><button class="chip">Closed</button>' +
        '<div class="ufilters__r">Sorted by what needs you first</div></div>') +
      '<div class="scr__body tight"><div class="dtable-wrap"><table class="dtable"><thead><tr>' +
      '<th style="width:92px">Request</th><th>What</th><th style="width:150px">Status</th>' +
      '<th style="width:180px">Who has it</th><th style="width:110px">Waiting</th><th style="width:90px"></th>' +
      '</tr></thead><tbody>' +
      rows.map(function (r) {
        return '<tr data-open="' + r.id + '">' +
          '<td class="idcell">' + r.id + '</td>' +
          '<td><span class="titlecell">' + esc(r.title) + '</span>' +
          '<span class="subcell">' + T[r.type].name + (r.amount ? ' · ' + money(r.amount) : '') + '</span></td>' +
          '<td>' + badge(r) + '</td>' +
          '<td>' + (openStep(r) ? who(D.user(openStep(r).assignee), G[openStep(r).group].label) : '<span class="umuted">' + holder(r) + '</span>') + '</td>' +
          '<td class="clkcell' + (r.late ? ' late' : '') + '">' + r.clock + '<small class="subcell">target ' + r.target + '</small></td>' +
          '<td><button class="ubtn ubtn--sm" data-open="' + r.id + '">Open</button></td></tr>';
      }).join('') +
      '</tbody></table></div></div>');
  }

  /* ══ 2 · NEW REQUEST ═══════════════════════════════════ */
  function field(f, a) {
    var v = a[f.k] == null ? '' : a[f.k];
    var lab = '<label for="f-' + f.k + '">' + f.label + (f.req ? '' : ' <span class="umuted">optional</span>') + '</label>';
    if (f.kind === 'choice' || f.kind === 'select') {
      if (f.opts.length <= 2 && f.kind === 'choice')
        return '<div class="ufield">' + lab + '<div class="uchoice">' + f.opts.map(function (o) {
          return '<button data-f="' + f.k + '" data-v="' + esc(o) + '" class="' + (v === o ? 'on' : '') + '">' + o + '</button>';
        }).join('') + '</div></div>';
      return '<div class="ufield">' + lab + '<select class="uin" id="f-' + f.k + '" data-f="' + f.k + '">' +
        '<option value="">Choose one</option>' +
        f.opts.map(function (o) { return '<option' + (v === o ? ' selected' : '') + '>' + o + '</option>'; }).join('') +
        '</select></div>';
    }
    if (f.kind === 'file')
      return '<div class="ufield">' + lab +
        '<div class="uin" style="display:flex;align-items:center;gap:8px;color:' + (v ? 'var(--u-ok)' : 'var(--u-mute-2)') + '">' +
        ic(v ? 'check' : 'file', 'ico--sm') + (v ? esc(v) + ' attached' : 'Attach a file') + '</div>' +
        (f.req && !v ? '<p class="uhelp" style="color:var(--u-bad)">Required. Submit stays off until this is attached.</p>' : '') + '</div>';
    if (f.kind === 'money')
      return '<div class="ufield">' + lab + '<input class="uin" id="f-' + f.k + '" data-f="' + f.k + '" inputmode="numeric" value="' + esc(v) + '">' +
        (f.k === 'cost' || f.k === 'amount' || f.k === 'seat' ? '<p class="uhelp">Changes the route. Try 90, 220 and 900.</p>' : '') + '</div>';
    return '<div class="ufield">' + lab + '<input class="uin" id="f-' + f.k + '" data-f="' + f.k + '" value="' + esc(v) + '"></div>';
  }

  function routePanel(s) {
    var t = s.draft.type, a = s.draft.answers, r = routeFor(t, a);
    var tier = 'ubadge--t' + Math.min(r.tier, 2);
    var steps = r.steps.length
      ? r.steps.map(function (st, i) {
        return '<div style="margin-top:' + (i ? '10px' : '0') + '">' + who(st.u, st.note) + '</div>';
      }).join('')
      : '<div class="umuted" style="font-size:12px">Nobody. It clears on submit and the owner is notified.</div>';

    return '<div class="uroute">' +
      '<div class="uroute__h"><span>Where this goes</span><em><i></i>updates as you type</em></div>' +
      '<div class="uroute__r"><div class="uroute__k">Route</div>' +
      '<div class="uroute__v"><span class="ubadge ' + tier + '">' + r.label + '</span>' +
      (r.steps.length > 1 ? '<div class="uchain"><i class="on">1</i><i>2</i><span>both steps visible to you</span></div>' : '') +
      '</div></div>' +
      '<div class="uroute__r"><div class="uroute__k">' + (r.steps.length ? 'Who decides' : 'Who is told') + '</div>' + steps + '</div>' +
      '<div class="uroute__r"><div class="uroute__k">Usually takes</div>' +
      '<div class="uroute__v">' + r.median + '<small>' + r.medianNote + '</small></div></div>' +
      '<div class="uroute__why"><b>Rule ' + r.rule + '.</b> ' + r.why + '</div></div>' +

      '<div class="ucard" style="margin-top:12px"><div class="ucard__b" style="padding:12px 13px">' +
      '<div class="ulabel" style="margin-bottom:7px">Attached for you</div>' +
      '<ul class="utl" style="margin:0">' +
      '<li class="done"><b>Your team budget line</b><span>£4,200 left of £6,000 this quarter</span></li>' +
      '<li class="done"><b>The governing policy</b><span>Policy 4.2, chairs up to £300 without Finance</span></li>' +
      '<li class="done"><b>Your claim history</b><span>1 chair claimed, March 2025</span></li>' +
      '</ul>' +
      '<p class="umuted" style="margin:9px 0 0">Pulled in automatically. Your approver opens with this, so nobody asks you for it later.</p>' +
      '</div></div>';
  }

  function newRequest(s) {
    var t = s.draft.type, ty = T[t], a = s.draft.answers;
    var dupe = t === 'access' && /figma/i.test(a.tool || '');

    return shell(s, 'new',
      head(['TaskFlow', 'New request'], 'New request',
        '<span class="ubadge ubadge--neutral">Draft</span>',
        '<span class="umuted">Nothing is submitted until you press submit</span>') +
      '<div class="scr__body two"><div>' +

      '<section class="ucard" style="margin-bottom:14px"><div class="ucard__b">' +
      '<p class="ulabel">What kind of request is this</p>' +
      '<div class="utiles">' + ['expense', 'access', 'timeoff', 'supplies'].map(function (k) {
        return '<button class="utile' + (t === k ? ' on' : '') + '" data-type="' + k + '">' +
          '<b>' + T[k].name + '</b><span>' + T[k].hint + '</span></button>';
      }).join('') + '</div>' +
      '<button class="utile" data-type="other" style="width:100%;margin-top:8px;' + (t === 'other' ? 'border-color:var(--u-brand);background:var(--u-brand-soft)' : '') + '">' +
      '<b>Something else</b><span>Not sure where it fits. A person routes it instead of you guessing.</span></button>' +
      '</div></section>' +

      (dupe ? '<div class="ustrip ustrip--ask" style="margin-bottom:14px"><div>' +
        '<div class="ustrip__k">Possible duplicate</div>' +
        '<div class="ustrip__v">You already have an open Figma request<small>REQ-4468, submitted Monday, currently with Finance</small></div>' +
        '</div><div class="scr__headr" style="margin-left:auto"><button class="ubtn ubtn--sm" data-open="REQ-4468">View it</button>' +
        '<button class="ubtn ubtn--sm">Submit anyway</button></div></div>' : '') +

      '<section class="ucard"><div class="ucard__h"><h2>' + ty.name + '</h2>' +
      '<span class="ubadge ubadge--brand">' + ty.fields.length + ' questions for this type</span>' +
      '<span class="umuted" style="margin-left:auto">Every field is context or routing. Nothing else.</span></div>' +
      '<div class="ucard__b">' +
      ty.fields.map(function (f) { return field(f, a); }).join('') +
      '<div class="udecide">' +
      '<button class="ubtn ubtn--primary" data-act="submit">Submit request</button>' +
      '<button class="ubtn">Save draft</button>' +
      '<span class="umuted" style="align-self:center;margin-left:auto">' + ty.fields.filter(function (f) { return f.req; }).length + ' required, all answered</span>' +
      '</div></div></section></div>' +
      '<aside>' + routePanel(s) + '</aside></div>');
  }

  /* ══ 3 · REQUEST DETAIL (requester) ════════════════════ */
  function chainStrip(r) {
    if (!r.chain.length) return '';
    return '<div class="uchain" style="margin:0">' + r.chain.map(function (st, i) {
      var cls = st.state === 'approved' ? 'done' : st.state === 'open' ? 'on' : '';
      return '<i class="' + cls + '">' + (i + 1) + '</i>';
    }).join('') + '<span>' + r.chain.length + (r.chain.length === 1 ? ' step' : ' steps') +
      ', ' + r.chain.filter(function (x) { return x.state === 'approved'; }).length + ' done</span></div>';
  }

  function requestDetail(s) {
    var r = D.request(s.reqId) || D.requests[0];
    var st = openStep(r), stU = st && D.user(st.assignee);
    var asked = r.askedQuestion;

    var strip;
    if (r.state === 'approved') strip = '<div class="ustrip ustrip--ok"><div><div class="ustrip__k">Decided</div>' +
      '<div class="ustrip__v">Approved by ' + esc(r.decidedBy || 'Priya Devkota') + '<small>' + esc(r.decidedReason || 'Reason recorded on the request.') + '</small></div></div>' +
      '<div class="ustrip__sep"></div><div><div class="ustrip__k">Took</div><div class="ustrip__v">' + r.clock + '<small>target was ' + r.target + '</small></div></div></div>';
    else if (r.state === 'rejected') strip = '<div class="ustrip ustrip--bad"><div><div class="ustrip__k">Rejected</div>' +
      '<div class="ustrip__v">' + esc(r.decidedReason || 'Reason recorded.') + '<small>Decided by ' + esc(r.decidedBy || 'Marta Silva') + '</small></div></div>' +
      '<div class="ustrip__sep"></div><div><div class="ustrip__k">If you disagree</div>' +
      '<div class="ustrip__v">5 days to dispute<small>goes to the approver\'s manager, not back to them</small></div></div></div>';
    else if (asked) strip = '<div class="ustrip ustrip--ask"><div><div class="ustrip__k">Waiting on you</div>' +
      '<div class="ustrip__v">' + esc(stU ? stU.n.split(' ')[0] : 'Your approver') + ' asked one question<small>Answer it and it goes straight back, no resubmission</small></div></div>' +
      '<div class="ustrip__sep"></div><div><div class="ustrip__k">Their clock</div>' +
      '<div class="ustrip__v">Paused<small>your total keeps running, both are shown</small></div></div></div>';
    else if (r.state === 'escalated') strip = '<div class="ustrip ustrip--bad"><div><div class="ustrip__k">Past its target</div>' +
      '<div class="ustrip__v">Escalated to the Finance lead<small>Nothing needed from you. The system escalated it, not a person.</small></div></div>' +
      '<div class="ustrip__sep"></div><div><div class="ustrip__k">Now shared with</div><div class="ustrip__v">2 people<small>either can decide</small></div></div></div>';
    else if (r.state === 'disputed') strip = '<div class="ustrip ustrip--ask"><div><div class="ustrip__k">Under dispute</div>' +
      '<div class="ustrip__v">With Anish\'s manager<small>The original decision is frozen while it is reviewed.</small></div></div></div>';
    else if (r.blocked) strip = '<div class="ustrip ustrip--bad"><div><div class="ustrip__k">Approved, but the order stalled</div>' +
      '<div class="ustrip__v">' + esc(r.fulfil.blockedReason) + '<small>Back with Priya to confirm the new price</small></div></div></div>';
    else if (r.state === 'cleared') strip = '<div class="ustrip ustrip--ok"><div><div class="ustrip__k">Cleared on submit</div>' +
      '<div class="ustrip__v">Nobody had to review it<small>Catalogue item under the standing limit. Facilities was told.</small></div></div>' +
      '<div class="ustrip__sep"></div><div><div class="ustrip__k">Changed your mind</div>' +
      '<div class="ustrip__v">Undo for 24h<small>no approval needed to reverse it</small></div></div></div>';
    else strip = '<div class="ustrip ustrip--pend"><div><div class="ustrip__k">With</div>' +
      '<div class="ustrip__v">' + (stU ? esc(stU.n) : 'the ' + G[st.group].label + ' queue') +
      '<small>' + (st && st.actingFor ? 'Facilities, covering for ' + D.user(st.actingFor).n + ' until Monday' : G[st.group].label) + '</small></div></div>' +
      '<div class="ustrip__sep"></div><div><div class="ustrip__k">Decision by</div>' +
      '<div class="ustrip__v">' + esc(st.due) + '<small>usually ' + r.target + ', waiting ' + r.clock + '</small></div></div></div>';

    var askCard = asked ? '<section class="ucard" style="margin-bottom:14px;border-color:#CBC5F2">' +
      '<div class="ucard__h" style="background:var(--u-violet-soft)"><h2>' + esc(stU ? stU.n : 'Your approver') + ' asked</h2>' +
      '<span class="ubadge ubadge--info">1 question</span></div><div class="ucard__b">' +
      '<p style="margin:0 0 10px;font-size:13px">' + esc(asked) + '</p>' +
      '<textarea class="uin" rows="2" placeholder="One line is enough"></textarea>' +
      '<div class="udecide"><button class="ubtn ubtn--primary" data-act="answer">Send answer</button></div></div></section>' : '';

    var fulfil = r.fulfil ? '<section class="ucard" style="margin-bottom:14px"><div class="ucard__h"><h2>What happens next</h2>' +
      (r.blocked ? '<span class="ubadge ubadge--bad">Blocked</span>' : '<span class="ubadge ubadge--info">In progress</span>') + '</div>' +
      '<div class="ucard__b"><div class="ufulfill">' + r.fulfil.steps.map(function (x, i) {
        var cls = i < r.fulfil.at ? 'done' : i === r.fulfil.at ? 'now' : '';
        return '<span class="ufulfill__s ' + cls + '"><i>' + (i < r.fulfil.at ? '✓' : i + 1) + '</i><span>' + x + '</span></span>';
      }).join('') + '</div>' +
      '<p class="umuted" style="margin:10px 0 0">Approved is not the same as delivered. This is the half of the journey the old system never showed.</p>' +
      '</div></section>' : '';

    var actions = (r.state === 'in_review' && !asked)
      ? '<button class="ubtn ubtn--sm" data-act="nudge">Nudge</button><button class="ubtn ubtn--sm" data-act="edit">Edit</button><button class="ubtn ubtn--sm" data-act="withdraw">Withdraw</button>'
      : r.state === 'rejected'
        ? '<button class="ubtn ubtn--sm" data-act="dispute">Dispute this decision</button><button class="ubtn ubtn--sm">Revise and resubmit</button>'
        : r.state === 'cleared'
          ? '<button class="ubtn ubtn--sm" data-act="undo">Undo, 24h left</button>'
          : '<button class="ubtn ubtn--sm">Add a note</button>';

    return shell(s, 'mine',
      head(['TaskFlow', 'My requests', r.id], r.id + ' · ' + esc(r.title), badge(r),
        '<button class="ubtn ubtn--sm" data-go="mine">' + ic('back', 'ico--sm') + 'Back to list</button>',
        '<div class="tabs"><button class="tab on">Overview</button>' +
        '<button class="tab">Answers <i>' + Object.keys(r.answers).length + '</i></button>' +
        '<button class="tab">Attached context <i>' + r.context.length + '</i></button>' +
        '<button class="tab">Activity <i>' + r.timeline.length + '</i></button></div>') +

      '<div class="scr__body split"><div>' + strip + askCard + fulfil +
      '<section class="ucard"><div class="ucard__h"><h2>Everything that has happened</h2>' +
      '<span class="umuted" style="margin-left:auto">Nothing here is deleted, only added to</span></div>' +
      '<div class="ucard__b"><ul class="utl">' +
      r.timeline.map(function (e) {
        return '<li class="' + e.s + '"><b>' + esc(e.t) + '</b><span>' + esc(e.d) + '</span></li>';
      }).join('') + '</ul></div></section></div>' +

      '<aside>' +
      '<section class="ucard" style="margin-bottom:12px"><div class="ucard__h"><h2>Who decides</h2></div><div class="ucard__b">' +
      (r.chain.length ? r.chain.map(function (step, i) {
        var u = D.user(step.assignee);
        var note = step.state === 'approved' ? 'Approved ' + step.decidedAt
          : step.state === 'rejected' ? 'Rejected ' + step.decidedAt
            : step.actingFor ? 'Covering for ' + D.user(step.actingFor).n : G[step.group].label;
        return '<div style="margin-top:' + (i ? '10px' : '0') + '">' + who(u, note) +
          (step.reason ? '<p class="umuted" style="margin:6px 0 0 30px">“' + esc(step.reason) + '”</p>' : '') + '</div>';
      }).join('') : '<p class="umuted" style="margin:0">Nobody. It matched a standing rule and cleared.</p>') +
      chainStrip(r) +
      '<div class="udecide" style="margin-top:12px;padding-top:12px">' + actions + '</div>' +
      '</div></section>' +

      '<section class="ucard"><div class="ucard__h"><h2>What your approver can see</h2></div>' +
      '<div class="ucard__b uctx">' +
      '<div class="uctx__i"><div class="uctx__k"><span>Your answers</span></div>' +
      '<div class="uctx__v">All ' + Object.keys(r.answers).length + '</div>' +
      '<div class="uctx__d">' + Object.keys(r.answers).slice(0, 3).map(function (k) { return esc(k); }).join(', ') + ' and the rest.</div></div>' +
      (r.context.length ? '<div class="uctx__i"><div class="uctx__k"><span>Attached by TaskFlow</span></div>' +
        '<div class="uctx__v">' + r.context.length + ' items</div>' +
        '<div class="uctx__d">' + r.context.map(function (c) { return esc(c.k); }).join(', ') + '.</div></div>' : '') +
      '<div class="uctx__i"><div class="uctx__k"><span>Hidden from a stand-in</span></div>' +
      '<div class="uctx__v">Budget totals</div>' +
      '<div class="uctx__d">A delegate covering someone else sees the policy and your answers, not the team budget position.</div></div>' +
      '</div></section></aside></div>');
  }

  /* ══ 4 · REVIEW QUEUE ══════════════════════════════════ */
  function queue(s) {
    var rows = queueFor(s);
    var late = rows.filter(function (r) { return r.late; });
    var today = rows.filter(function (r) { return !r.late; });
    var g = myGroup(s);

    function row(r) {
      var u = D.user(r.requester), st = openStep(r);
      return '<tr data-open="' + r.id + '">' +
        '<td class="idcell">' + r.id + '</td>' +
        '<td><span class="titlecell">' + esc(r.title) + '</span><span class="subcell">' +
        esc(u.n) + ' · ' + T[r.type].name + (r.amount ? ' · ' + money(r.amount) : '') + '</span></td>' +
        '<td>' + (r.tier === 2 ? '<span class="ubadge ubadge--t2">Step ' +
          (r.chain.indexOf(st) + 1) + ' of ' + r.chain.length + '</span>' : '<span class="ubadge ubadge--t1">Single step</span>') + '</td>' +
        '<td><span class="ubadge ubadge--' + (r.ctx === 'warn' ? 'warn' : 'ok') + ' ubadge--dot">' +
        (r.ctx === 'warn' ? 'Context partial' : 'Context complete') + '</span></td>' +
        '<td class="clkcell' + (r.late ? ' late' : '') + '">' + r.clock + '<small class="subcell">target ' + r.target + '</small></td>' +
        '<td><button class="ubtn ubtn--sm ubtn--primary" data-open="' + r.id + '">Review</button></td></tr>';
    }
    function group(title, list, hot) {
      if (!list.length) return '';
      return '<div class="uq__g' + (hot ? ' uq__g--hot' : '') + '"><span>' + title + ' · ' + list.length + '</span>' +
        (hot ? '<span>these first</span>' : '') + '</div>' +
        '<div class="dtable-wrap"><table class="dtable"><tbody>' + list.map(row).join('') + '</tbody></table></div>';
    }

    return shell(s, 'queue',
      head(['TaskFlow', 'Review queue'], 'Review queue',
        '<span class="ubadge ubadge--neutral">' + rows.length + ' waiting</span>',
        (s.domain === 'facilities' ? '<span class="ubadge ubadge--info">Covering for Arun Rai until Monday</span>' : ''),
        '<div class="ufilters">' +
        '<div class="ufilters__search">' + ic('search', 'ico--sm') + '<input placeholder="Filter the queue"></div>' +
        '<button class="chip on">All types</button><button class="chip">Office supplies</button>' +
        '<button class="chip">Expense</button><button class="chip">Needs context</button>' +
        '<div class="ufilters__r">Ordered by distance from each target, not arrival time</div></div>') +

      '<div class="scr__body tight">' +
      '<div class="dtable-wrap"><table class="dtable"><thead><tr>' +
      '<th style="width:92px">Request</th><th>What and who</th><th style="width:110px">Chain</th>' +
      '<th style="width:150px">Context</th><th style="width:110px">Waiting</th><th style="width:96px"></th>' +
      '</tr></thead></table></div>' +
      group('Past target', late, 1) +
      group('Due today', today) +
      (rows.length ? '' : '<div class="dtable__empty">Nothing waiting on you. Requests appear here when a rule names your group.</div>') +
      '<div class="uauto">' + ic('zap', 'ico--sm') +
      '<b>23 requests cleared themselves today.</b> Catalogue items under the standing limit. You were told, not asked.' +
      '<button class="ubtn ubtn--sm" data-go="cleared">See what cleared</button></div>' +
      '</div>');
  }

  /* ══ 5 · REVIEW ════════════════════════════════════════ */
  function review(s) {
    var r = D.request(s.reqId) || queueFor(s)[0] || D.requests[0];
    var u = D.user(r.requester), st = openStep(r), mode = s.mode || 'idle';
    var ty = T[r.type];

    if (mode === 'done') {
      var verb = s.lastOutcome || 'Approved';
      return shell(s, 'queue',
        head(['TaskFlow', 'Review queue', r.id], r.id + ' · ' + esc(r.title),
          '<span class="ubadge ubadge--ok">' + verb + '</span>') +
        '<div class="scr__body"><div class="ucard"><div class="ucard__b"><div class="udone">' +
        '<div class="udone__i">' + ic('check', 'ico--lg') + '</div>' +
        '<h2>' + verb + ', with your reason on the record</h2>' +
        '<p>' + esc(u.n.split(' ')[0]) + ' has been told, by name, who decided and why. If anyone questions it later they ' +
        'question the reason, not you. Switch to the requester role to see exactly what they see.</p>' +
        '<button class="ubtn ubtn--primary" data-go="queue">Next in queue ' + ic('arrow', 'ico--sm') + '</button> ' +
        '<button class="ubtn" data-act="switch">View it as ' + esc(u.n.split(' ')[0]) + '</button>' +
        '</div></div></div></div>');
    }

    var panel;
    if (mode === 'reject') panel = '<div class="ureason"><p class="ulabel">Why are you rejecting this</p>' +
      '<textarea class="uin" rows="3" placeholder="One line is enough. ' + esc(u.n.split(' ')[0]) + ' sees this."></textarea>' +
      '<div class="usugg"><button>Over the policy line for this item</button><button>Budget line has no room this quarter</button>' +
      '<button>Duplicate of an earlier claim</button></div>' +
      '<div class="udecide"><button class="ubtn ubtn--bad" data-act="confirm-reject">Reject and send</button>' +
      '<button class="ubtn" data-act="cancel">Back</button></div></div>';
    else if (mode === 'ask') panel = '<div class="ureason"><p class="ulabel">Ask for one thing</p>' +
      '<textarea class="uin" rows="2">Is this replacing the chair you claimed in March, or a second one for a different desk?</textarea>' +
      '<div class="usugg"><button>Is this replacing the March claim?</button><button>Which budget line should this sit against?</button>' +
      '<button>Would a catalogue equivalent work?</button></div>' +
      '<p class="umuted" style="margin:9px 0 0">Your clock pauses while you wait. Their total keeps running, and both are shown to both of you.</p>' +
      '<div class="udecide"><button class="ubtn ubtn--primary" data-act="confirm-ask">Send question</button>' +
      '<button class="ubtn" data-act="cancel">Back</button></div></div>';
    else if (mode === 'forward') panel = '<div class="ureason"><p class="ulabel">Send it to the right owner</p>' +
      '<p class="umuted" style="margin:0 0 8px">This is not a rejection. The clock keeps running from the original submit, ' +
      'so forwarding cannot be used to dodge a target.</p>' +
      '<div class="uowners">' +
      [['it', 'IT and security', 'Sarita Koirala, owns hardware and the asset register'],
      ['finance', 'Finance and budget', 'Marta Silva, owns spend above the limits'],
      ['manager', 'Their direct manager', 'Anish Gurung'],
      ['triage', 'Triage, if none of these fit', 'Noor Haddad, workflow admin']].map(function (o, i) {
        return '<button class="uowner' + (i === 0 ? ' on' : '') + '" data-owner="' + o[0] + '">' + ic('users', 'ico--sm') +
          '<span><b>' + o[1] + '</b><small>' + o[2] + '</small></span></button>';
      }).join('') + '</div>' +
      '<div class="ufield" style="margin-top:10px"><label>Why it is theirs</label>' +
      '<input class="uin" value="Monitors sit on the IT asset register, not the supplies catalogue."></div>' +
      '<p class="umuted" style="margin:0">Two forwards maximum. A third sends it to triage so it cannot bounce forever.</p>' +
      '<div class="udecide"><button class="ubtn ubtn--primary" data-act="confirm-forward">Forward and tell ' + esc(u.n.split(' ')[0]) + '</button>' +
      '<button class="ubtn" data-act="cancel">Back</button></div></div>';
    else if (mode === 'changes') panel = '<div class="ureason"><p class="ulabel">Approve, with a change</p>' +
      '<div class="urow2"><div class="ufield"><label>Approved amount</label><input class="uin" value="£180"></div>' +
      '<div class="ufield"><label>Was</label><input class="uin" value="' + money(r.amount) + '" disabled></div></div>' +
      '<div class="ufield"><label>Why the change</label><input class="uin" value="Catalogue equivalent at £180 meets the same need."></div>' +
      '<p class="umuted" style="margin:0">This does not advance. It goes back to ' + esc(u.n.split(' ')[0]) +
      ' to accept or withdraw, so nobody is quietly given something they did not ask for.</p>' +
      '<div class="udecide"><button class="ubtn ubtn--primary" data-act="confirm-changes">Send changed terms</button>' +
      '<button class="ubtn" data-act="cancel">Back</button></div></div>';
    else panel = '<div class="udecide">' +
      '<button class="ubtn ubtn--ok" data-act="approve">' + ic('check', 'ico--sm') + 'Approve</button>' +
      '<button class="ubtn" data-act="changes">Approve with a change</button>' +
      '<button class="ubtn" data-act="ask">Ask for one thing</button>' +
      '<button class="ubtn" data-act="forward">' + ic('forward', 'ico--sm') + 'Not my queue</button>' +
      '<button class="ubtn ubtn--bad" data-act="reject">Reject</button>' +
      '</div><p class="umuted" style="margin:8px 0 0">A reason is required to reject or to approve an exception.</p>';

    var stepNote = r.chain.length > 1
      ? '<div class="ustrip ustrip--ask" style="margin-bottom:14px"><div><div class="ustrip__k">Your part of it</div>' +
      '<div class="ustrip__v">Step ' + (r.chain.indexOf(st) + 1) + ' of ' + r.chain.length + ', ' + G[st.group].label +
      '<small>' + (r.chain[0].state === 'approved' ? D.user(r.chain[0].assignee).n + ' already approved step 1: “' + esc(r.chain[0].reason) + '”' : 'You are first.') + '</small></div></div>' +
      '<div class="ustrip__sep"></div><div><div class="ustrip__k">You are not deciding</div>' +
      '<div class="ustrip__v">' + (st.group === 'finance' ? 'whether they should have it' : 'whether we can afford it') +
      '<small>that is the other step</small></div></div></div>' : '';

    return shell(s, 'queue',
      head(['TaskFlow', 'Review queue', r.id], r.id + ' · ' + esc(r.title),
        r.late ? '<span class="ubadge ubadge--bad">Past target</span>' : badge(r),
        '<button class="ubtn ubtn--sm" data-go="queue">' + ic('back', 'ico--sm') + 'Queue</button>' +
        '<span class="umuted">' + r.clock + ' of a ' + r.target + ' target</span>',
        '<div class="tabs"><button class="tab on">Decide</button>' +
        '<button class="tab">Context <i>' + r.context.length + '</i></button>' +
        '<button class="tab">Activity <i>' + r.timeline.length + '</i></button>' +
        '<button class="tab">Similar <i>7</i></button></div>') +

      '<div class="scr__body split">' +
      '<section class="ucard"><div class="ucard__h">' + who(u, u.role + ', ' + u.dept + ' · submitted ' + r.submitted) +
      '<span class="ubadge ubadge--' + (r.ctx === 'warn' ? 'warn' : 'ok') + '" style="margin-left:auto">' +
      (r.ctx === 'warn' ? 'Context partial' : 'Context complete') + '</span></div>' +
      '<div class="ucard__b">' + stepNote +
      '<ul class="uanswers">' + ty.fields.map(function (f) {
        var v = r.answers[f.k];
        if (v == null) return '';
        return '<li><span class="k">' + f.label + '</span>' +
          (f.k === 'why' || f.k === 'what' || f.k === 'handover' ? '<span>' + esc(v) + '</span>' : '<b>' + esc(v) + '</b>') + '</li>';
      }).join('') + '</ul>' + panel + '</div></section>' +

      '<aside><p class="ulabel">Context pack, assembled at submit</p><div class="uctx">' +
      r.context.map(function (c) {
        return '<div class="uctx__i' + (c.tone === 'flag' ? ' uctx__i--flag' : '') + '">' +
          '<div class="uctx__k"><span>' + esc(c.k) + '</span>' +
          (c.tag ? '<span class="ubadge ubadge--' + (c.tone === 'flag' ? 'warn' : 'ok') + '">' + esc(c.tag) + '</span>' : '') + '</div>' +
          '<div class="uctx__v">' + esc(c.v) + '</div>' +
          (c.meter != null ? '<div class="umeter"><i class="' + (c.meter > 85 ? 'warn' : '') + '" style="width:' + c.meter + '%"></i></div>' : '') +
          '<div class="uctx__d">' + esc(c.d) + '</div></div>';
      }).join('') +
      '<div class="uctx__i"><div class="uctx__k"><span>Policy version</span></div>' +
      '<div class="uctx__v">Locked at submit</div>' +
      '<div class="uctx__d">You are reviewing under the policy that was live when they submitted, not the one live now.</div></div>' +
      '</div></aside></div>');
  }

  /* ══ 6 · CLEARED WITHOUT ME ════════════════════════════ */
  function cleared(s) {
    var rows = [
      ['REQ-4479', 'Standing desk converter', 'Iris Bello', '£140', 'r1 catalogue under £150'],
      ['REQ-4477', 'Monitor arm', 'Tom Reddy', '£46', 'r1 catalogue under £150'],
      ['REQ-4476', 'Desk lamp', 'Jo Park', '£28', 'r1 catalogue under £150'],
      ['REQ-4474', 'Keyboard, wired', 'Dev Sharma', '£62', 'r1 catalogue under £150'],
      ['REQ-4470', 'Notebook pack', 'Maya Chen', '£19', 'r1 catalogue under £150']
    ];
    return shell(s, 'cleared',
      head(['TaskFlow', 'Cleared without me'], 'Cleared without me',
        '<span class="ubadge ubadge--ok">23 today</span>', '',
        '<div class="ufilters"><button class="chip on">Today</button><button class="chip">This week</button>' +
        '<div class="ufilters__r">Every one is reversible for 24 hours</div></div>') +
      '<div class="scr__body tight"><div class="dtable-wrap"><table class="dtable"><thead><tr>' +
      '<th style="width:92px">Request</th><th>What</th><th style="width:150px">Who</th>' +
      '<th style="width:90px" class="num">Cost</th><th style="width:220px">Rule that cleared it</th><th style="width:80px"></th>' +
      '</tr></thead><tbody>' + rows.map(function (x) {
        return '<tr><td class="idcell">' + x[0] + '</td><td class="titlecell">' + x[1] + '</td>' +
          '<td>' + x[2] + '</td><td class="num">' + x[3] + '</td>' +
          '<td><span class="ubadge ubadge--neutral">' + x[4] + '</span></td>' +
          '<td><button class="ubtn ubtn--sm">Reverse</button></td></tr>';
      }).join('') + '</tbody></table></div>' +
      '<div class="uauto">' + ic('shield', 'ico--sm') +
      '<b>Auto-clear is only as good as the policy behind it.</b> If the catalogue and the standing limit stop being maintained, ' +
      'this list becomes an unowned liability rather than a saving.</div></div>');
  }

  /* ══ 7 · COVER FOR ME ══════════════════════════════════ */
  function cover(s) {
    return shell(s, 'cover',
      head(['TaskFlow', 'Settings', 'Cover for me'], 'Cover for me', '', '') +
      '<div class="scr__body two"><div>' +
      '<section class="ucard"><div class="ucard__h"><h2>When you are away</h2></div><div class="ucard__b">' +
      '<div class="urow2">' +
      '<div class="ufield"><label>From</label><input class="uin" value="Mon 4 August"></div>' +
      '<div class="ufield"><label>Until</label><input class="uin" value="Mon 11 August"></div></div>' +
      '<div class="ufield"><label>Who covers</label>' +
      '<div class="uowners"><button class="uowner on">' + av(U.priya) +
      '<span><b>Priya Devkota</b><small>Facilities Coordinator</small></span></button></div></div>' +
      '<div class="ufield"><label>What they can decide</label>' +
      '<div class="uchoice"><button class="on">Routine only, under £500</button><button>Everything in my queue</button></div>' +
      '<p class="uhelp">A stand-in never gets more authority than they hold in their own role. Anything above their ' +
      'own limit goes to the next owner instead of being quietly approved.</p></div>' +
      '<div class="udecide"><button class="ubtn ubtn--primary">Save cover</button></div>' +
      '</div></section></div>' +
      '<aside><div class="ucard"><div class="ucard__b">' +
      '<div class="ulabel">Why this screen exists</div>' +
      '<ul class="utl" style="margin:0">' +
      '<li class="done"><b>Requesters are told</b><span>The status line reads “Priya, covering for Arun”, not just a new name</span></li>' +
      '<li class="done"><b>The trail records both</b><span>Accountable owner stays Arun. Current actor is Priya.</span></li>' +
      '<li class="done"><b>No chains</b><span>A delegate cannot delegate again. Two hops maximum, then it goes to the group.</span></li>' +
      '<li class="warn"><b>No cover set</b><span>Finance has one active member and no cover. Flagged to the admin.</span></li>' +
      '</ul></div></div></aside></div>');
  }

  /* ══ 8 · ADMIN: EXCEPTIONS ═════════════════════════════ */
  function exceptions(s) {
    return shell(s, 'exceptions',
      head(['TaskFlow', 'Operate', 'Exceptions'], 'Exceptions',
        '<span class="ubadge ubadge--bad">' + D.exceptions.filter(function (e) { return e.sev !== 'info'; }).length + ' need a person</span>', '',
        '<div class="ufilters"><button class="chip on">All</button><button class="chip">Stalled</button>' +
        '<button class="chip">Wrong queue</button><button class="chip">Blocked</button>' +
        '<div class="ufilters__r">Everything the routing rules could not resolve on their own</div></div>') +
      '<div class="scr__body tight"><div class="dtable-wrap"><table class="dtable"><thead><tr>' +
      '<th style="width:150px">What happened</th><th style="width:110px">Where</th><th>Detail</th>' +
      '<th style="width:300px">What the system already did</th><th style="width:90px"></th>' +
      '</tr></thead><tbody>' + D.exceptions.map(function (e) {
        return '<tr><td><span class="ubadge ubadge--' + (e.sev === 'bad' ? 'bad' : e.sev === 'warn' ? 'warn' : 'neutral') + '">' + e.kind + '</span></td>' +
          '<td class="idcell">' + e.req + '</td>' +
          '<td>' + esc(e.what) + '</td>' +
          '<td class="umuted">' + esc(e.act) + '</td>' +
          '<td><button class="ubtn ubtn--sm">Open</button></td></tr>';
      }).join('') + '</tbody></table></div>' +
      '<div class="uauto">' + ic('alert', 'ico--sm') +
      '<b>This screen is the cost of automation.</b> If a system routes, escalates and clears things by itself, ' +
      'somebody has to be able to see what it did and answer for it.</div></div>');
  }

  /* ══ 9 · ADMIN: ROUTING RULES ══════════════════════════ */
  function rules(s) {
    return shell(s, 'rules',
      head(['TaskFlow', 'Configure', 'Routing rules'], 'Routing rules',
        '<span class="ubadge ubadge--neutral">' + D.rules.length + ' active</span>',
        '<button class="ubtn ubtn--sm ubtn--primary">' + ic('plus', 'ico--sm') + 'New rule</button>', '',
        '<div class="ufilters"><button class="chip on">All types</button><button class="chip">Office supplies</button>' +
        '<button class="chip">Software access</button><button class="chip">Expense</button>' +
        '<div class="ufilters__r">Rules are read top down. First match wins.</div></div>') +
      '<div class="scr__body tight"><div class="dtable-wrap"><table class="dtable"><thead><tr>' +
      '<th style="width:60px">Rule</th><th style="width:130px">Type</th><th style="width:270px">When</th>' +
      '<th style="width:200px">Goes to</th><th>Why it exists</th><th style="width:80px"></th>' +
      '</tr></thead><tbody>' + D.rules.map(function (r) {
        return '<tr><td class="idcell">' + r.id + '</td>' +
          '<td>' + T[r.type].name + '</td>' +
          '<td><code style="font-family:\'IBM Plex Mono\',monospace;font-size:11px;background:#F3F5F8;padding:2px 6px;border-radius:4px">' + esc(r.when) + '</code></td>' +
          '<td>' + (r.group ? '<b>' + esc(r.route) + '</b>' : '<span class="ubadge ubadge--ok">' + esc(r.route) + '</span>') + '</td>' +
          '<td class="umuted">' + esc(r.why) + '</td>' +
          '<td><button class="ubtn ubtn--sm">Edit</button></td></tr>';
      }).join('') + '</tbody></table></div>' +
      '<div class="uauto">' + ic('help', 'ico--sm') +
      '<b>Every rule carries a written reason.</b> When a requester asks why their chair went to Finance, ' +
      'the answer is a sentence someone wrote, not a line of code.</div></div>');
  }

  /* ══ 10 · ADMIN: ANALYTICS ═════════════════════════════ */
  function analytics(s) {
    return shell(s, 'analytics',
      head(['TaskFlow', 'Operate', 'Analytics'], 'Analytics',
        '<span class="ubadge ubadge--neutral">Last 90 days</span>', '') +
      '<div class="scr__body">' +
      '<div class="stattiles">' + D.metrics.map(function (m) {
        return '<div class="stile"><div class="stile__k">' + m.k + '</div>' +
          '<div class="stile__v">' + m.v + '<small>' + m.u + '</small></div>' +
          '<div class="stile__bar"><i style="width:' + m.bar + '%;background:' +
          (m.tone === 'warn' ? 'var(--u-pend)' : 'var(--u-ok)') + '"></i></div>' +
          '<div class="stile__d">' + m.d + '</div></div>';
      }).join('') + '</div>' +

      '<section class="ucard" style="margin-bottom:14px"><div class="ucard__h"><h2>Time to a decision, by route</h2>' +
      '<span class="umuted" style="margin-left:auto">The point is that these separate, not that one number falls</span></div>' +
      '<div class="ucard__b">' + D.lead.map(function (l) {
        return '<div style="margin-bottom:13px"><div style="display:flex;justify-content:space-between;margin-bottom:5px">' +
          '<b style="font-size:12.5px">' + l.t + '</b><span class="umuted">' + l.v + ' · ' + l.n + ' requests</span></div>' +
          '<div class="stile__bar"><i style="width:' + l.pct + '%"></i></div></div>';
      }).join('') +
      '<p class="umuted" style="margin:4px 0 0">Before tiering, all four of these were one number: “about two days, sometimes.”</p>' +
      '</div></section>' +

      '<section class="ucard"><div class="ucard__h"><h2>Where requests actually go</h2></div><div class="ucard__b">' +
      '<div class="dtable-wrap"><table class="dtable"><thead><tr><th>Request type</th><th class="num">Volume</th>' +
      '<th class="num">Cleared on submit</th><th class="num">Forwarded once</th><th class="num">Reversed</th>' +
      '<th>Most common reason for a reject</th></tr></thead><tbody>' +
      [['Office supplies', 212, '46%', '3%', '1.2%', 'Catalogue equivalent available'],
      ['Software access', 148, '51%', '2%', '0.8%', 'Data tier too high for the role'],
      ['Time off', 96, '0%', '1%', '4.1%', 'Coverage clash in the same week'],
      ['Expense', 84, '0%', '6%', '3.6%', 'Budget line exhausted'],
      ['Something else', 14, '0%', '71%', '0%', 'No owner yet, routed by hand']].map(function (x) {
        return '<tr><td class="titlecell">' + x[0] + '</td><td class="num">' + x[1] + '</td><td class="num">' + x[2] +
          '</td><td class="num">' + x[3] + '</td><td class="num">' + x[4] + '</td><td class="umuted">' + x[5] + '</td></tr>';
      }).join('') + '</tbody></table></div>' +
      '<p class="umuted" style="margin:10px 0 0">“Something else” is forwarded 71% of the time. That is the taxonomy telling ' +
      'the product team it is out of date, which is exactly what that queue is for.</p>' +
      '</div></section></div>');
  }

  /* ── notifications, small but it matters ────────────────── */
  function notifs(s) {
    var items = [
      ['warn', 'Priya asked you one question', 'REQ-4471 · Is this replacing the March chair claim?', '18m ago'],
      ['ok', 'Your reviewer changed', 'REQ-4471 · Arun Rai is out, Priya Devkota is covering until Monday', 'Tue 11:04'],
      ['ok', 'Context attached automatically', 'REQ-4471 · Budget line, policy 4.2, your March claim', 'Tue 10:42']
    ];
    return shell(s, 'notifs',
      head(['TaskFlow', 'Notifications'], 'Notifications', '<span class="ubadge ubadge--warn">2 need you</span>', '') +
      '<div class="scr__body"><section class="ucard"><div class="ucard__b"><ul class="utl">' +
      items.map(function (i) {
        return '<li class="' + (i[0] === 'warn' ? 'now' : 'done') + '"><b>' + i[1] + '</b><span>' + i[2] + ' · ' + i[3] + '</span></li>';
      }).join('') + '</ul>' +
      '<p class="umuted" style="margin:12px 0 0">Three notifications for one request, and every one of them is a fact ' +
      'the old system knew but never said.</p>' +
      '</div></section></div>');
  }

  function policy(s) {
    return shell(s, 'policy',
      head(['TaskFlow', 'Reference'], 'What needs approval', '', '') +
      '<div class="scr__body"><div class="dtable-wrap"><table class="dtable"><thead><tr>' +
      '<th>If you need</th><th style="width:230px">Clears on its own when</th><th style="width:200px">Otherwise goes to</th>' +
      '<th style="width:130px">Usually takes</th></tr></thead><tbody>' +
      [['Office supplies', 'On the catalogue, under £150', 'Facilities, then Finance over £500', '5h 40m'],
      ['Software access', 'Internal data, seat under £300', 'IT and security, plus Finance if paid', '1d 2h'],
      ['Expense', 'Never, receipts always get read', 'Your manager, plus Finance over £200', '4h 10m'],
      ['Time off', 'Never, cover is always checked', 'Your manager', '3h 30m']].map(function (x) {
        return '<tr><td class="titlecell">' + x[0] + '</td><td>' + x[1] + '</td><td>' + x[2] + '</td><td>' + x[3] + '</td></tr>';
      }).join('') + '</tbody></table></div>' +
      '<p class="umuted" style="margin:12px 2px 0">Published to everyone, not buried in an admin screen. ' +
      'A requester who can predict the route stops asking people to chase it.</p></div>');
  }

  function forwarded(s) {
    return shell(s, 'forwarded',
      head(['TaskFlow', 'Forwarded by me'], 'Forwarded by me', '<span class="ubadge ubadge--neutral">2</span>', '') +
      '<div class="scr__body tight"><div class="dtable-wrap"><table class="dtable"><thead><tr>' +
      '<th style="width:92px">Request</th><th>What</th><th style="width:170px">Sent to</th>' +
      '<th>Why you said it was theirs</th><th style="width:110px">Since</th></tr></thead><tbody>' +
      [['REQ-4482', 'Second monitor, home office', 'IT and security', 'Monitors sit on the IT asset register', '2h ago'],
      ['REQ-4431', 'Conference travel booking', 'Finance and budget', 'Travel spend is not a facilities line', '3d ago']].map(function (x) {
        return '<tr><td class="idcell">' + x[0] + '</td><td class="titlecell">' + x[1] + '</td>' +
          '<td>' + x[2] + '</td><td class="umuted">' + x[3] + '</td><td>' + x[4] + '</td></tr>';
      }).join('') + '</tbody></table></div>' +
      '<div class="uauto">' + ic('forward', 'ico--sm') +
      '<b>Forwarding is tracked, not free.</b> The clock keeps running from the original submit, and two forwards is the limit ' +
      'before a request goes to triage.</div></div>');
  }

  function types(s) {
    return shell(s, 'types',
      head(['TaskFlow', 'Configure', 'Request types'], 'Request types',
        '<span class="ubadge ubadge--neutral">5 active</span>',
        '<button class="ubtn ubtn--sm ubtn--primary">' + ic('plus', 'ico--sm') + 'New type</button>') +
      '<div class="scr__body tight"><div class="dtable-wrap"><table class="dtable"><thead><tr>' +
      '<th>Type</th><th style="width:100px" class="num">Questions</th><th style="width:110px" class="num">Feed routing</th>' +
      '<th style="width:110px" class="num">Feed context</th><th style="width:180px">Default owner</th><th style="width:80px"></th>' +
      '</tr></thead><tbody>' + Object.keys(T).map(function (k) {
        var t = T[k];
        return '<tr><td><span class="titlecell">' + t.name + '</span><span class="subcell">' + t.hint + '</span></td>' +
          '<td class="num">' + t.fields.length + '</td>' +
          '<td class="num">' + t.fields.filter(function (f) { return f.risk; }).length + '</td>' +
          '<td class="num">' + t.fields.filter(function (f) { return f.ctx; }).length + '</td>' +
          '<td>' + (G[t.owner] ? G[t.owner].label : 'Triage') + '</td>' +
          '<td><button class="ubtn ubtn--sm">Edit</button></td></tr>';
      }).join('') + '</tbody></table></div>' +
      '<div class="uauto">' + ic('list', 'ico--sm') +
      '<b>Every question does one of two jobs.</b> It becomes context an approver reads, or a signal the router uses. ' +
      'A field that does neither gets cut, which is what stops this growing back into a generic form.</div></div>');
  }

  function groups(s) {
    return shell(s, 'groups',
      head(['TaskFlow', 'Configure', 'Approver groups'], 'Approver groups',
        '<span class="ubadge ubadge--warn">1 single point of failure</span>', '') +
      '<div class="scr__body tight"><div class="dtable-wrap"><table class="dtable"><thead><tr>' +
      '<th style="width:200px">Group</th><th style="width:110px" class="num">Active members</th>' +
      '<th style="width:180px">Target</th><th>Cover</th><th style="width:90px"></th></tr></thead><tbody>' +
      Object.keys(G).map(function (k) {
        var g = G[k], thin = g.members.length < 2;
        return '<tr><td class="titlecell">' + g.label + '</td>' +
          '<td class="num">' + (thin ? '<span class="ubadge ubadge--warn">' + g.members.length + '</span>' : g.members.length) + '</td>' +
          '<td>' + g.sla + '</td>' +
          '<td class="umuted">' + (thin ? 'No cover set. If they are away, requests stall silently.' : 'Arun Rai covered by Priya Devkota until Monday') + '</td>' +
          '<td><button class="ubtn ubtn--sm">Edit</button></td></tr>';
      }).join('') + '</tbody></table></div>' +
      '<div class="uauto">' + ic('users', 'ico--sm') +
      '<b>Requests route to a group, never to one name.</b> A group with zero active members stops accepting work ' +
      'and redirects to its manager, so a request can never land in an inbox nobody is watching.</div></div>');
  }

  /* ── exports ────────────────────────────────────────────── */
  w.TF_SCREENS = {
    icons: ICONS, ic: ic, routeFor: routeFor, me: me, queueFor: queueFor, openStep: openStep,
    signin: signin, mine: myRequests, new: newRequest, detail: requestDetail,
    queue: queue, review: review, cleared: cleared, cover: cover, forwarded: forwarded,
    exceptions: exceptions, rules: rules, analytics: analytics, types: types, groups: groups,
    notifs: notifs, policy: policy
  };
})(window);
