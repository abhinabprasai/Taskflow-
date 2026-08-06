/* ============================================================
   screens.js — the four TaskFlow screens as pure functions of
   state. The Deliver board renders them static; /prototype
   renders the same functions and re-renders on interaction.
   ============================================================ */
(function (w) {
  'use strict';

  var PEOPLE = {
    maya: { n: 'Maya Chen', i: 'MC', r: 'Marketing', c: '#B0761A' },
    priya: { n: 'Priya Devkota', i: 'PD', r: 'Facilities', c: '#4A55D4' },
    anish: { n: 'Anish Gurung', i: 'AG', r: 'Engineering — her manager', c: '#4A55D4' },
    marta: { n: 'Marta Silva', i: 'MS', r: 'Finance', c: '#12805C' },
    sarita: { n: 'Sarita Koirala', i: 'SK', r: 'IT & security', c: '#12805C' },
    arun: { n: 'Arun Rai', i: 'AR', r: 'Facilities', c: '#69748A' }
  };

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function money(n) { return '£' + Number(n).toLocaleString('en-GB'); }
  function av(p, lg) { return '<i class="uav' + (lg ? ' uav--lg' : '') + '" style="background:' + p.c + '">' + p.i + '</i>'; }
  function who(p, note) {
    return '<span class="uwho">' + av(p) + '<span><b>' + p.n + '</b>' +
      (note !== false ? '<small>' + (note || p.r) + '</small>' : '') + '</span></span>';
  }

  /* ── the routing rule, made visible ──────────────────────── */
  function route(s) {
    var cost = Number(s.cost) || 0;
    if (s.type === 'supplies') {
      if (s.catalogue === 'yes' && cost <= 150) {
        return {
          tier: 0, label: 'Tier 0 · clears itself', chain: [],
          median: 'Instant', medianNote: 'reversible for 24 hours',
          why: 'A catalogue item under the £150 standing limit matches policy, so no one is asked. ' +
            'Priya is <b>told</b>, not queued.'
        };
      }
      if (cost <= 500) {
        return {
          tier: 1, label: 'Tier 1 · one approver', chain: [PEOPLE.priya],
          median: '6h', medianNote: 'median for tier 1 supplies, last 90 days',
          why: 'Off-catalogue, but under the £500 threshold — one domain owner decides. ' +
            'Arun is out, so his delegate Priya holds it.'
        };
      }
      return {
        tier: 2, label: 'Tier 2 · chain of two', chain: [PEOPLE.anish, PEOPLE.marta],
        median: '1d 4h', medianNote: 'median for tier 2, last 90 days',
        why: 'Over the £500 threshold, so your manager signs off first and Finance confirms the budget line. ' +
          'You will see which of the two is holding it.'
      };
    }
    if (s.type === 'access') {
      return {
        tier: 1, label: 'Tier 1 · one approver', chain: [PEOPLE.sarita],
        median: '3h', medianNote: 'median for standard-tier tools',
        why: 'A standard-data tool at list seat price. Restricted-data tools escalate to tier 2.'
      };
    }
    if (s.type === 'expense') {
      return {
        tier: cost > 200 ? 2 : 1,
        label: cost > 200 ? 'Tier 2 · chain of two' : 'Tier 1 · one approver',
        chain: cost > 200 ? [PEOPLE.anish, PEOPLE.marta] : [PEOPLE.anish],
        median: cost > 200 ? '1d 2h' : '5h', medianNote: 'median for this tier, last 90 days',
        why: 'Expense routes on amount against the budget line you picked.'
      };
    }
    return {
      tier: 1, label: 'Tier 1 · one approver', chain: [PEOPLE.anish],
      median: '4h', medianNote: 'median for time off, last 90 days',
      why: 'No coverage clash in the team calendar, so this stays with your manager.'
    };
  }

  /* ── shell ───────────────────────────────────────────────── */
  function shell(role, active, main) {
    var nav = role === 'approver'
      ? [['queue', 'Review queue', '7'], ['auto', 'Auto-cleared', '23'], ['cover', 'Cover for me', ''],
      ['grp', 'Mine', ''], ['my', 'My requests', ''], ['new', 'New request', '']]
      : [['my', 'My requests', '3'], ['new', 'New request', ''], ['notif', 'Notifications', '2'],
      ['grp', 'Reference', ''], ['pol', 'What needs approval', '']];
    var me = role === 'approver' ? PEOPLE.priya : PEOPLE.maya;
    return '<div class="scr" data-role="' + role + '">' +
      '<aside class="scr__side">' +
      '<div class="scr__logo"><i></i>TaskFlow</div>' +
      '<nav class="scr__nav">' + nav.map(function (n) {
        if (n[0] === 'grp') return '<div class="grp">' + n[1] + '</div>';
        return '<a data-go="' + n[0] + '" class="' + (n[0] === active ? 'on' : '') + '">' + n[1] +
          (n[2] ? '<b>' + n[2] + '</b>' : '') + '</a>';
      }).join('') + '</nav>' +
      '<div class="scr__me">' + av(me) + '<span>' + me.n + '<small>' + me.r + '</small></span></div>' +
      '</aside><div class="scr__main">' + main + '</div></div>';
  }

  /* ── 1 · new request ─────────────────────────────────────── */
  var TYPES = [
    ['expense', 'Expense', 'reimbursement'],
    ['access', 'Software access', 'tools and seats'],
    ['timeoff', 'Time off', 'leave and cover'],
    ['supplies', 'Office supplies', 'kit and furniture']
  ];

  function questions(s) {
    if (s.type !== 'supplies') {
      return '<p class="umuted" style="margin:0">The question set for this type loads here. ' +
        'Office supplies is wired up in this prototype — pick it to see routing change live.</p>';
    }
    return '' +
      '<div class="ufield"><label for="f-item">What do you need?</label>' +
      '<input class="uin" id="f-item" data-f="item" value="' + esc(s.item) + '"></div>' +
      '<div class="urow2">' +
      '<div class="ufield"><label for="f-cost">Cost</label>' +
      '<input class="uin" id="f-cost" data-f="cost" type="number" min="0" step="10" value="' + s.cost + '">' +
      '<p class="uhelp">Drives the tier. Try 90, 220 and 900.</p></div>' +
      '<div class="ufield"><label for="f-site">Deliver to</label>' +
      '<select class="uin" id="f-site" data-f="site">' +
      '<option value="home"' + (s.site === 'home' ? ' selected' : '') + '>Home address</option>' +
      '<option value="office"' + (s.site === 'office' ? ' selected' : '') + '>London office, 3rd floor</option>' +
      '</select></div></div>' +
      '<div class="ufield"><label>Is it on the standing catalogue?</label>' +
      '<div class="uchoice">' +
      '<button data-f="catalogue" data-v="yes" class="' + (s.catalogue === 'yes' ? 'on' : '') + '">Yes — from the list</button>' +
      '<button data-f="catalogue" data-v="no" class="' + (s.catalogue === 'no' ? 'on' : '') + '">No — something specific</button>' +
      '</div><p class="uhelp">Catalogue items under £150 clear without anyone reviewing them.</p></div>' +
      '<div class="ufield"><label for="f-why">Why this one?</label>' +
      '<textarea class="uin" id="f-why" data-f="why" rows="2">' + esc(s.why || 'Back support — physio recommendation after working from home three days a week.') + '</textarea></div>';
  }

  function routePanel(s) {
    var r = route(s);
    var tierCls = 'ubadge--t' + r.tier;
    var chain = r.chain.length
      ? r.chain.map(function (p, i) {
        return '<div style="margin-top:' + (i ? '9px' : '0') + '">' + who(p, r.chain.length > 1 ? 'step ' + (i + 1) + ' of 2 · ' + p.r : p.r) + '</div>';
      }).join('')
      : '<div class="umuted" style="font-size:12px">No one. It clears on submit and Priya is notified.</div>';

    return '<div class="uroute">' +
      '<div class="uroute__h"><span>Where this goes</span><em><i></i>live</em></div>' +
      '<div class="uroute__r"><div class="uroute__k">Route</div>' +
      '<div class="uroute__v"><span class="ubadge ' + tierCls + '">' + r.label + '</span>' +
      (r.chain.length > 1 ? '<div class="uchain"><i class="on">1</i><i>2</i><span>two steps, both visible to you</span></div>' : '') +
      '</div></div>' +
      '<div class="uroute__r"><div class="uroute__k">' + (r.chain.length ? 'Reviewer' : 'Notified') + '</div>' + chain + '</div>' +
      '<div class="uroute__r"><div class="uroute__k">Typical decision time</div>' +
      '<div class="uroute__v">' + r.median + '<small>' + r.medianNote + '</small></div></div>' +
      '<div class="uroute__why">' + r.why + '</div></div>' +
      '<div class="ucard" style="margin-top:12px"><div class="ucard__b" style="padding:12px 13px">' +
      '<div class="ulabel" style="margin-bottom:7px">Attached for you</div>' +
      '<ul class="utl" style="margin:0">' +
      '<li class="done"><b>Supplies budget, your team</b><span>' + money(4200) + ' left of ' + money(6000) + ' this quarter</span></li>' +
      '<li class="done"><b>Policy §4.2</b><span>Chairs up to £300 without Finance</span></li>' +
      '<li class="done"><b>Your history</b><span>1 chair claimed, March 2025</span></li>' +
      '</ul>' +
      '<p class="umuted" style="margin:9px 0 0">Pulled in automatically. Your approver opens with this, so you are not asked for it.</p>' +
      '</div></div>';
  }

  function newRequest(s) {
    return shell('requester', 'new',
      '<header class="scr__top"><h1>New request</h1>' +
      '<span class="ubadge ubadge--neutral">Draft</span>' +
      '<div class="scr__crumb">Nothing is submitted until you press submit</div></header>' +
      '<div class="scr__body two"><div>' +
      '<section class="ucard" style="margin-bottom:14px"><div class="ucard__b">' +
      '<p class="ulabel">What kind of request is this?</p>' +
      '<div class="utiles">' + TYPES.map(function (t) {
        return '<button class="utile' + (s.type === t[0] ? ' on' : '') + '" data-type="' + t[0] + '">' +
          '<b>' + t[1] + '</b><span>' + t[2] + '</span></button>';
      }).join('') + '</div></div></section>' +
      '<section class="ucard"><div class="ucard__h"><h2>Office supplies</h2>' +
      '<span class="ubadge ubadge--brand">4 questions for this type</span></div>' +
      '<div class="ucard__b">' + questions(s) +
      '<div class="udecide"><button class="ubtn ubtn--primary" data-act="submit">Submit request</button>' +
      '<button class="ubtn">Save draft</button>' +
      '<span class="umuted" style="align-self:center;margin-left:auto">All four answered</span></div>' +
      '</div></section></div>' +
      '<aside>' + routePanel(s) + '</aside></div>');
  }

  /* ── 2 · request status ──────────────────────────────────── */
  function status(s) {
    var st = s.status || 'pending';
    var strip = st === 'asked'
      ? '<div class="ustrip ustrip--ask"><div><div class="ustrip__k">Waiting on you</div>' +
      '<div class="ustrip__v">Priya asked one question<small>Answer it and the request goes straight back to her</small></div></div>' +
      '<div class="ustrip__sep"></div><div><div class="ustrip__k">Clock</div>' +
      '<div class="ustrip__v">Paused<small>her 6h target resumes when you answer</small></div></div></div>'
      : st === 'approved'
        ? '<div class="ustrip ustrip--ok"><div><div class="ustrip__k">Decided</div>' +
        '<div class="ustrip__v">Approved by Priya Devkota<small>“Under the £300 policy line, budget confirmed.”</small></div></div>' +
        '<div class="ustrip__sep"></div><div><div class="ustrip__k">Took</div>' +
        '<div class="ustrip__v">3h 06m<small>tier 1 median is 6h</small></div></div></div>'
        : '<div class="ustrip ustrip--pend"><div><div class="ustrip__k">With</div>' +
        '<div class="ustrip__v">Priya Devkota<small>Facilities — covering for Arun Rai until Fri</small></div></div>' +
        '<div class="ustrip__sep"></div><div><div class="ustrip__k">Decision by</div>' +
        '<div class="ustrip__v">Thursday, 4:00 PM<small>tier 1 median is 6h · in queue 3h 06m</small></div></div></div>';

    var ask = st === 'asked'
      ? '<section class="ucard" style="margin-bottom:14px;border-color:#C3C8F6">' +
      '<div class="ucard__h" style="background:#EEF0FE"><h2>Priya asked</h2>' +
      '<span class="ubadge ubadge--brand">1 question</span></div><div class="ucard__b">' +
      '<p style="margin:0 0 10px;font-size:13px">“Is this replacing the chair you claimed in March, or a second one for a different desk?”</p>' +
      '<textarea class="uin" rows="2" placeholder="Answer in a line"></textarea>' +
      '<div class="udecide"><button class="ubtn ubtn--primary" data-act="answer">Send answer</button></div>' +
      '</div></section>' : '';

    return shell('requester', 'my',
      '<header class="scr__top"><h1>REQ-4471 · Ergonomic chair</h1>' +
      '<span class="ubadge ubadge--t1">Tier 1</span>' +
      '<div class="scr__crumb">Submitted Tue 10:42 AM</div></header>' +
      '<div class="scr__body split"><div>' + strip + ask +
      '<section class="ucard"><div class="ucard__h"><h2>What happened</h2></div><div class="ucard__b">' +
      '<ul class="utl">' +
      '<li class="done"><b>You submitted it</b><span>Tue 10:42 AM · all four questions answered</span></li>' +
      '<li class="done"><b>Context attached automatically</b><span>Budget line, policy §4.2, your March claim</span></li>' +
      '<li class="done"><b>Routed to tier 1</b><span>£220, off-catalogue, under the £500 threshold</span></li>' +
      '<li class="done"><b>Assigned to Priya Devkota</b><span>Arun Rai is out until Friday — you were told when it moved</span></li>' +
      (st === 'asked'
        ? '<li class="now"><b>Priya asked for one thing</b><span>Tue 1:48 PM · her clock is paused until you answer</span></li>'
        : st === 'approved'
          ? '<li class="done"><b>Approved with a reason</b><span>Tue 1:48 PM · recorded on the request</span></li>'
          : '<li class="now"><b>Opened by Priya</b><span>Tue 1:31 PM · with the context pack</span></li>') +
      '</ul></div></section></div>' +
      '<aside><section class="ucard" style="margin-bottom:12px"><div class="ucard__h"><h2>Who decides</h2></div>' +
      '<div class="ucard__b">' + who(PEOPLE.priya, 'Facilities · delegate for Arun Rai') +
      '<div class="uchain"><i class="on">1</i><span>one step — nobody else has to sign</span></div>' +
      '<div class="udecide" style="margin-top:12px;padding-top:12px"><button class="ubtn ubtn--sm">Nudge</button>' +
      '<button class="ubtn ubtn--sm">Add a note</button><button class="ubtn ubtn--sm">Withdraw</button></div>' +
      '</div></section>' +
      '<section class="ucard"><div class="ucard__h"><h2>What Priya can see</h2></div><div class="ucard__b uctx">' +
      '<div class="uctx__i"><div class="uctx__k">Your answers</div><div class="uctx__v">All four</div>' +
      '<div class="uctx__d">Item, cost, catalogue status, reason.</div></div>' +
      '<div class="uctx__i"><div class="uctx__k">Attached by TaskFlow</div><div class="uctx__v">3 items</div>' +
      '<div class="uctx__d">Budget line, policy §4.2, your March chair claim.</div></div>' +
      '</div></section></aside></div>');
  }

  /* ── 3 · approver queue ──────────────────────────────────── */
  var QUEUE = [
    {
      g: 'hot', gl: 'Past target · 1', rows: [
        { t: 'Laptop replacement', s: 'Dev Sharma · £2,040 · off-catalogue', tier: 2, ctx: 'ok', clk: '2d 04h', sub: 'target 1d 4h', late: true }
      ]
    },
    {
      g: 'today', gl: 'Due today · 3', rows: [
        { t: 'Ergonomic chair — home setup', s: 'Maya Chen · £220 · replacing March claim?', tier: 1, ctx: 'ok', clk: '3h 06m', sub: 'target 6h', on: true },
        { t: 'Standing desk converter', s: 'Iris Bello · £180 · catalogue item, over limit', tier: 1, ctx: 'ok', clk: '4h 12m', sub: 'target 6h' },
        { t: 'Monitor arm ×2', s: 'Tom Reddy · £96 · second request this quarter', tier: 1, ctx: 'warn', clk: '5h 40m', sub: 'target 6h' }
      ]
    },
    {
      g: 'later', gl: 'Later this week · 3', rows: [
        { t: 'Office plant refresh', s: 'Facilities standing order · £310', tier: 1, ctx: 'ok', clk: '1d 02h', sub: 'target 3d' },
        { t: 'Space heater, 3rd floor', s: 'Jo Park · £45 · off-catalogue', tier: 1, ctx: 'warn', clk: '1d 06h', sub: 'target 3d' },
        { t: 'Whiteboard, meeting room 2', s: 'Lena Fox · £140 · catalogue', tier: 1, ctx: 'ok', clk: '2d 01h', sub: 'target 3d' }
      ]
    }
  ];

  function queue() {
    var rows = QUEUE.map(function (g) {
      return '<div class="uq__g' + (g.g === 'hot' ? ' uq__g--hot' : '') + '"><span>' + g.gl + '</span>' +
        (g.g === 'hot' ? '<span>needs you first</span>' : '') + '</div>' +
        g.rows.map(function (r) {
          return '<div class="uq__r' + (r.on ? ' on' : '') + '"' + (r.on ? ' data-act="open"' : '') + '>' +
            '<span class="ubadge ubadge--t' + r.tier + '">Tier ' + r.tier + '</span>' +
            '<span><span class="uq__t">' + r.t + '</span><span class="uq__s">' + r.s + '</span></span>' +
            '<span class="uq__c' + (r.ctx === 'warn' ? ' warn' : '') + '">' +
            (r.ctx === 'warn' ? '◑ context partial' : '● context complete') + '</span>' +
            '<span class="uq__clk' + (r.late ? ' late' : '') + '">' + r.clk + '<small>' + r.sub + '</small></span>' +
            '<button class="ubtn ubtn--sm"' + (r.on ? ' data-act="open"' : '') + '>Review</button>' +
            '</div>';
        }).join('');
    }).join('');

    return shell('approver', 'queue',
      '<header class="scr__top"><h1>Review queue</h1>' +
      '<span class="ubadge ubadge--neutral">7 waiting</span>' +
      '<div class="scr__crumb">Covering for Arun Rai until Friday</div></header>' +
      '<div class="scr__body">' +
      '<div class="uq">' + rows +
      '<div class="uauto"><b>23 cleared themselves today.</b> Catalogue items under the standing limit — ' +
      'you were notified, not asked.<button class="ubtn ubtn--sm">See what cleared</button></div>' +
      '</div>' +
      '<p class="umuted" style="margin:12px 2px 0">Sorted by how close each one is to its own target, not by ' +
      'when it arrived. Tier 2 requests carry two names and appear in both queues.</p>' +
      '</div>');
  }

  /* ── 4 · review ──────────────────────────────────────────── */
  function review(s) {
    var mode = s.mode || 'idle';

    if (mode === 'done') {
      return shell('approver', 'queue',
        '<header class="scr__top"><h1>REQ-4471 · Ergonomic chair</h1>' +
        '<span class="ubadge ubadge--ok">Approved</span></header>' +
        '<div class="scr__body"><div class="ucard"><div class="ucard__b">' +
        '<div class="udone"><div class="udone__i">✓</div>' +
        '<h2>Approved, with your reason on the record</h2>' +
        '<p>Maya has been told, by name, that you decided and why. If anyone challenges this later, ' +
        'they challenge the reason — not you.</p>' +
        '<button class="ubtn ubtn--primary" data-act="next">Next in queue</button></div>' +
        '</div></div></div>');
    }

    var panel = mode === 'reason'
      ? '<div class="ureason"><p class="ulabel">Why are you rejecting this?</p>' +
      '<textarea class="uin" rows="3" placeholder="One line is enough. Maya sees this."></textarea>' +
      '<div class="usugg"><button>Over the policy line for this item</button>' +
      '<button>Budget line has no room this quarter</button>' +
      '<button>Duplicate of an earlier claim</button></div>' +
      '<div class="udecide"><button class="ubtn ubtn--bad" data-act="confirm-reject">Reject and send</button>' +
      '<button class="ubtn" data-act="cancel">Back</button></div></div>'
      : mode === 'ask'
        ? '<div class="ureason"><p class="ulabel">Ask for one thing</p>' +
        '<textarea class="uin" rows="2">Is this replacing the chair you claimed in March, or a second one for a different desk?</textarea>' +
        '<div class="usugg"><button>Is this replacing the March claim?</button>' +
        '<button>Which budget line should this sit against?</button>' +
        '<button>Is a catalogue equivalent workable?</button></div>' +
        '<p class="umuted" style="margin:9px 0 0">Your 6h clock pauses while you wait. Maya\'s total time keeps running — ' +
        'she can see both.</p>' +
        '<div class="udecide"><button class="ubtn ubtn--primary" data-act="confirm-ask">Send question</button>' +
        '<button class="ubtn" data-act="cancel">Back</button></div></div>'
        : '<div class="udecide">' +
        '<button class="ubtn ubtn--ok" data-act="approve">Approve</button>' +
        '<button class="ubtn" data-act="ask">Ask for one thing</button>' +
        '<button class="ubtn ubtn--bad" data-act="reject">Reject</button>' +
        '<span class="umuted" style="align-self:center;margin-left:auto">A reason is required to reject</span></div>';

    return shell('approver', 'queue',
      '<header class="scr__top"><h1>REQ-4471 · Ergonomic chair — home setup</h1>' +
      '<span class="ubadge ubadge--t1">Tier 1</span>' +
      '<div class="scr__crumb">2 of 7 · 3h 06m of a 6h target</div></header>' +
      '<div class="scr__body split">' +
      '<section class="ucard"><div class="ucard__h">' + who(PEOPLE.maya, 'Marketing · submitted Tue 10:42 AM') +
      '<span class="ubadge ubadge--ok" style="margin-left:auto">Context complete</span></div>' +
      '<div class="ucard__b">' +
      '<ul class="uanswers">' +
      '<li><span class="k">What</span><b>Ergonomic chair — home setup</b></li>' +
      '<li><span class="k">Cost</span><b>£220</b></li>' +
      '<li><span class="k">Catalogue</span><b>No — specific model</b></li>' +
      '<li><span class="k">Deliver to</span><b>Home address</b></li>' +
      '<li><span class="k">Why this one</span><span>Back support — physio recommendation after working from home three days a week.</span></li>' +
      '</ul>' + panel + '</div></section>' +
      '<aside><p class="ulabel">Context pack · assembled at submit</p><div class="uctx">' +
      '<div class="uctx__i"><div class="uctx__k"><span>Budget line</span><span class="ubadge ubadge--ok">room</span></div>' +
      '<div class="uctx__v">£4,200 left of £6,000</div>' +
      '<div class="umeter"><i style="width:70%"></i></div>' +
      '<div class="uctx__d">Marketing supplies, this quarter. This request takes it to £3,980.</div></div>' +
      '<div class="uctx__i"><div class="uctx__k"><span>Policy §4.2</span><span class="ubadge ubadge--ok">within</span></div>' +
      '<div class="uctx__v">Chairs up to £300 without Finance</div>' +
      '<div class="uctx__d">£220 is inside the line, so this is yours alone to decide.</div></div>' +
      '<div class="uctx__i uctx__i--flag"><div class="uctx__k"><span>Her history</span><span class="ubadge ubadge--t1">check</span></div>' +
      '<div class="uctx__v">Chair claimed March 2025 · £185</div>' +
      '<div class="uctx__d">The one thing this request does not answer: replacement, or second desk? ' +
      'This is what “ask for one thing” is for.</div></div>' +
      '<div class="uctx__i"><div class="uctx__k"><span>Similar decisions</span></div>' +
      '<div class="uctx__v">6 approved, 1 rejected</div>' +
      '<div class="uctx__d">Off-catalogue chairs, last 12 months. The rejection was a duplicate claim.</div></div>' +
      '</div></aside></div>');
  }

  w.TF_SCREENS = {
    people: PEOPLE, route: route,
    newRequest: newRequest, status: status, queue: queue, review: review
  };
})(window);
