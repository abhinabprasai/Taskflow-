/* ============================================================
   screens.js — the TaskFlow product UI.
   One list screen scoped by tabs, one drawer where the decision
   happens, one form. Everything on screen does something.
   ============================================================ */
(function (w) {
  'use strict';
  var D = w.TF_DATA, U = D.users, G = D.groups, T = D.types;

  /* ── helpers ────────────────────────────────────────────── */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function money(n) { return '£' + Number(n || 0).toLocaleString('en-GB'); }
  function av(u, cls) {
    if (!u) return '';
    return '<span class="avatar ' + (cls || '') + '" style="background:' + u.c + '">' + u.i + '</span>';
  }
  function who(u, note) {
    if (!u) return '<span style="color:var(--c-mute)">Unassigned</span>';
    return '<span class="who">' + av(u, 'avatar--sm') + '<span><b>' + esc(u.n) + '</b>' +
      (note === false ? '' : '<small>' + esc(note || u.role) + '</small>') + '</span></span>';
  }

  var I = {
    panel: 'M2.5 3.5h11v9h-11zM6.5 3.5v9',
    bell: 'M8 2a4 4 0 0 0-4 4c0 3-1.5 4-1.5 4h11S12 9 12 6a4 4 0 0 0-4-4ZM9.4 13a1.6 1.6 0 0 1-2.8 0',
    gear: 'M8 10a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM13 8a5 5 0 0 0-.1-.9l1.3-1-1.5-2.6-1.5.6a5 5 0 0 0-1.6-.9L9.3 1.5H6.7l-.3 1.6a5 5 0 0 0-1.6.9l-1.5-.6L1.8 6.1l1.3 1A5 5 0 0 0 3 8c0 .3 0 .6.1.9l-1.3 1 1.5 2.6 1.5-.6c.5.4 1 .7 1.6.9l.3 1.6h2.6l.3-1.6a5 5 0 0 0 1.6-.9l1.5.6 1.5-2.6-1.3-1c.1-.3.1-.6.1-.9Z',
    search: 'M11 11 15 15M7 12.5A5.5 5.5 0 1 0 7 1.5a5.5 5.5 0 0 0 0 11Z',
    filter: 'M2 3.5h12l-4.6 5.2v4.3l-2.8 1.5V8.7L2 3.5Z',
    cols: 'M2 3.5h12v9H2zM6 3.5v9M10 3.5v9',
    plus: 'M8 3.2v9.6M3.2 8h9.6',
    more: 'M4 8h.01M8 8h.01M12 8h.01',
    x: 'M4 4l8 8M12 4l-8 8',
    left: 'M10 3.5 5.5 8l4.5 4.5',
    right: 'M6 3.5 10.5 8 6 12.5',
    down: 'M4 6.5 8 10.5l4-4',
    up: 'M4 9.5 8 5.5l4 4',
    file: 'M9 1.5H4.5A1.5 1.5 0 0 0 3 3v10a1.5 1.5 0 0 0 1.5 1.5h7A1.5 1.5 0 0 0 13 13V5.5L9 1.5ZM9 1.5v4h4',
    check: 'M3.2 8.4 6.3 11.5 12.8 5',
    list: 'M2 4h12M2 8h12M2 12h8',
    inbox: 'M2 9h3l1 2h4l1-2h3M2 9l2-6h8l2 6v4H2V9Z',
    shield: 'M8 2 3 4v4c0 3 2.2 5.3 5 6 2.8-.7 5-3 5-6V4L8 2Z',
    sliders: 'M3 4h10M3 8h10M3 12h10M6 2.5v3M11 6.5v3M5 10.5v3',
    users: 'M6 8a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM1.5 14c0-2.2 2-3.5 4.5-3.5s4.5 1.3 4.5 3.5M11 4.2a2.2 2.2 0 0 1 0 4.3M12.5 13.8c0-1.5-.6-2.4-1.6-3',
    fwd: 'M2 12c0-4 3-6 7-6V3l5 4.5L9 12V9c-3.5 0-6 1-7 3Z',
    back: 'M13 8H3M7 4 3 8l4 4',
    alert: 'M8 2.5 1.8 13h12.4L8 2.5ZM8 6.8v3M8 11.2v.1',
    chart: 'M3 13V7M7 13V3M11 13v-4M1.5 13h13'
  };
  function ic(n, cls) {
    return '<svg class="ico ' + (cls || '') + '" viewBox="0 0 16 16"><path d="' + I[n] + '"/></svg>';
  }

  /* ── priority and status vocabulary ─────────────────────── */
  var PRI = {
    Critical: ['#D92D20', 'up'], High: ['#F79009', 'up'],
    Medium: ['#F79009', 'up'], Low: ['#2E90FA', 'dn']
  };
  function pri(p) {
    var m = PRI[p] || PRI.Medium;
    var d = m[1] === 'up' ? 'M5.5 1 10.5 9h-10z' : 'M5.5 9 .5 1h10z';
    return '<span class="pri"><svg viewBox="0 0 11 10" width="11" height="10"><path d="' + d + '" fill="' + m[0] + '"/></svg>' + p + '</span>';
  }

  var STATUS = {
    submitted: ['amber', 'Submitted'],
    in_progress: ['blue', 'In Progress'],
    on_hold: ['violet', 'On Hold'],
    completed: ['green', 'Completed'],
    rejected: ['red', 'Rejected'],
    cancelled: ['grey', 'Cancelled']
  };
  var FROM_STATE = {
    in_review: 'in_progress', cleared: 'completed', approved: 'completed',
    rejected: 'rejected', escalated: 'on_hold', disputed: 'on_hold',
    fulfilling: 'in_progress', withdrawn: 'cancelled'
  };
  function statusKey(r) { return r.status || FROM_STATE[r.state] || 'submitted'; }
  function st(r) {
    var m = STATUS[statusKey(r)] || STATUS.submitted;
    return '<span class="st st--' + m[0] + '"><i></i>' + m[1] + '</span>';
  }

  /* ── session ────────────────────────────────────────────── */
  var ROLES = {
    requester: { u: 'u_maya', label: 'Requester' },
    manager: { u: 'u_anish', label: 'Direct manager' },
    specialist: { u: 'u_priya', label: 'Domain owner' },
    admin: { u: 'u_noor', label: 'Administrator' }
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
  function holder(r) {
    var stp = openStep(r);
    if (!stp) return null;
    return D.user(stp.assignee);
  }
  function canAct(s, r) {
    var stp = openStep(r);
    return !!stp && stp.group === myGroup(s);
  }
  function roleLabel(s) {
    if (s.role === 'specialist') return ({ it: 'IT and security', finance: 'Finance', facilities: 'Facilities' })[s.domain];
    return ROLES[s.role].label;
  }

  /* ── which rows the tab shows ───────────────────────────── */
  function rowsFor(s) {
    var uid = me(s).id, g = myGroup(s);
    var list = D.requests.filter(function (r) {
      if (s.tab === 'mine') return r.requester === uid;
      if (s.tab === 'tome') { var stp = openStep(r); return !!stp && (stp.group === g || stp.assignee === uid); }
      return true;
    });

    var f = s.filters || {};
    if (f.type && f.type.length) list = list.filter(function (r) { return f.type.indexOf(r.type) > -1; });
    if (f.status && f.status.length) list = list.filter(function (r) { return f.status.indexOf(statusKey(r)) > -1; });
    if (s.q) {
      var q = s.q.toLowerCase();
      list = list.filter(function (r) {
        return (r.id + ' ' + r.title + ' ' + T[r.type].name).toLowerCase().indexOf(q) > -1;
      });
    }

    var k = s.sort.key, dir = s.sort.dir === 'desc' ? -1 : 1;
    var PR = { Critical: 0, High: 1, Medium: 2, Low: 3 };
    list = list.slice().sort(function (a, b) {
      var A, B;
      if (k === 'priority') { A = PR[a.priority]; B = PR[b.priority]; }
      else if (k === 'type') { A = T[a.type].name; B = T[b.type].name; }
      else if (k === 'status') { A = statusKey(a); B = statusKey(b); }
      else if (k === 'subject') { A = a.title; B = b.title; }
      else { A = a.id; B = b.id; }
      return A < B ? -dir : A > B ? dir : 0;
    });
    return list;
  }

  var ADMIN_TABS = [
    ['exceptions', 'Exceptions'], ['analytics', 'Analytics'], ['rules', 'Routing rules'],
    ['types', 'Request types'], ['groups', 'Approver groups']
  ];
  var CRUMB = {
    center: 'Requests Center', notifs: 'Notifications', policy: 'What needs approval',
    cleared: 'Cleared without me', forwarded: 'Forwarded by me', cover: 'Cover for me',
    exceptions: 'Operate · Exceptions', analytics: 'Operate · Analytics',
    rules: 'Configure · Routing rules', types: 'Configure · Request types',
    groups: 'Configure · Approver groups'
  };

  /* ── shell ──────────────────────────────────────────────── */
  /* [key, icon, label, group, badge] */
  var NAV = {
    requester: [
      ['grp', null, 'Requests'],
      ['center', 'inbox', 'Requests Center', 'q'],
      ['notifs', 'bell', 'Notifications', 'n'],
      ['grp', null, 'Reference'],
      ['policy', 'file', 'What needs approval']
    ],
    manager: [
      ['grp', null, 'To decide'],
      ['center', 'inbox', 'Requests Center', 'q'],
      ['cleared', 'check', 'Cleared without me', 'c'],
      ['forwarded', 'fwd', 'Forwarded by me'],
      ['grp', null, 'Settings'],
      ['cover', 'users', 'Cover for me']
    ],
    admin: [
      ['grp', null, 'Requests'],
      ['center', 'inbox', 'Requests Center', 'q'],
      ['grp', null, 'Operate'],
      ['exceptions', 'alert', 'Exceptions', 'e'],
      ['analytics', 'chart', 'Analytics'],
      ['grp', null, 'Configure'],
      ['rules', 'sliders', 'Routing rules'],
      ['types', 'list', 'Request types'],
      ['groups', 'users', 'Approver groups']
    ]
  };
  NAV.specialist = NAV.manager;

  function shell(s, main, overlay) {
    var u = me(s), open = s.navOpen !== false;
    var counts = {
      q: String(rowsFor({ tab: s.role === 'requester' ? 'mine' : 'tome', role: s.role, domain: s.domain, filters: {}, sort: { key: 'id', dir: 'asc' } }).length),
      n: '2', c: '23',
      e: String(D.exceptions.filter(function (e) { return e.sev !== 'info'; }).length)
    };

    return '<div class="scr" data-role="' + s.role + '" data-nav="' + (open ? 'open' : 'closed') + '">' +
      '<aside class="rail-l">' +
      '<div class="rail-l__logo"><i>' + ic('check', 'ico--lg') + '</i><span>TaskFlow</span></div>' +
      NAV[s.role].map(function (n) {
        if (n[0] === 'grp') return '<div class="rail-l__grp">' + (n[2] || '') + '</div>';
        var on = s.screen === n[0];
        return '<button class="rail-l__i' + (on ? ' on' : '') + '" data-go="' + n[0] + '" ' +
          'title="' + n[2] + '" aria-label="' + n[2] + '" aria-current="' + (on ? 'page' : 'false') + '">' +
          ic(n[1]) + '<span class="rail-l__lbl">' + n[2] + '</span>' +
          (n[3] && counts[n[3]] ? '<b>' + counts[n[3]] + '</b>' : '') + '</button>';
      }).join('') +
      '<div class="rail-l__foot">' +
      '<button class="rail-l__i" data-act="switch" title="Switch role" aria-label="Switch role">' +
      ic('gear') + '<span class="rail-l__lbl">Switch role</span></button></div>' +
      '</aside>' +

      '<div class="scr__main">' +
      '<header class="topbar">' +
      '<button class="topbar__ic" data-act="nav" aria-label="' + (open ? 'Collapse' : 'Expand') +
      ' navigation" title="' + (open ? 'Collapse' : 'Expand') + ' navigation">' + ic('panel') + '</button>' +
      '<span class="topbar__sep"></span>' +
      '<span class="topbar__crumb">' + (CRUMB[s.screen] || 'Requests Center') + '</span>' +
      '<div class="topbar__r">' +
      '<button class="topbar__ic" data-act="switch" aria-label="Notifications">' + ic('bell') + '</button>' +
      '<button class="avatar" data-act="switch" title="' + esc(u.n) + ', ' + roleLabel(s) + '" ' +
      'style="background:' + u.c + ';border:0">' + u.i + '</button>' +
      '</div></header>' + main + '</div>' +
      (overlay || '') +
      '<div class="snack' + (s.snack ? ' on' : '') + '" role="status" aria-live="polite">' + esc(s.snack || '') + '</div>' +
      '</div>';
  }

  /* ══ SIGN IN ═══════════════════════════════════════════ */
  function signin(s) {
    var cards = [
      { k: 'requester', u: U.maya, t: 'Requester', d: 'Raises requests. Wants to know who has it and when to expect an answer.' },
      { k: 'manager', u: U.anish, t: 'Direct manager', d: 'Approves for eight reports, between meetings, usually on a phone.' },
      { k: 'specialist', u: U.priya, t: 'Domain owner', d: 'Owns one request type across the company. High volume, narrow domain.' },
      { k: 'admin', u: U.noor, t: 'Administrator', d: 'Owns the routing rules and answers for why a request went where it went.' }
    ];
    var who = s.role === 'specialist' ? D.user(DOMAIN_USER[s.domain]) : D.user(ROLES[s.role].u);

    return '<div class="ulogin">' +

      '<aside class="ubrand">' +
      '<div class="ubrand__mark"><i>' + ic('check', 'ico--lg') + '</i><b>TaskFlow</b></div>' +
      '<h2>Internal requests, with the context already attached.</h2>' +
      '<p>A working prototype for a fictional B2B platform. It exists to show one thing: what changes when a ' +
      'request knows who should decide it, and why.</p>' +
      '<ul>' +
      ['All four roles share one set of requests, so a decision made as an approver is what the requester sees.',
        'Every control does something. Nothing here is a picture of a control.',
        'Reset returns every request to its seeded state at any point.'].map(function (t) {
          return '<li><i>' + ic('check', 'ico--sm') + '</i><span>' + t + '</span></li>';
        }).join('') +
      '</ul>' +
      '<div class="ubrand__foot">No account is created and nothing is stored. This is a design artifact, ' +
      'not a product.</div>' +
      '</aside>' +

      '<section class="upick">' +
      '<h1 class="upick__h">Choose a role to continue</h1>' +
      '<p class="upick__s">Each one sees a different queue and can take different actions on the same request.</p>' +
      '<div class="uroles">' + cards.map(function (c) {
        var on = s.role === c.k;
        return '<button class="urole' + (on ? ' on' : '') + '" data-pickrole="' + c.k + '" aria-pressed="' + on + '">' +
          '<span class="urole__av" style="background:' + c.u.c + '">' + c.u.i + '</span>' +
          '<span class="urole__b"><span class="urole__t">' + c.t + '</span>' +
          '<span class="urole__s">' + c.d + '</span></span>' +
          '<span class="urole__r"></span></button>' +
          (c.k === 'specialist' && on
            ? '<div class="udomains">' + [['facilities', 'Facilities', U.priya], ['it', 'IT and security', U.sarita], ['finance', 'Finance', U.marta]]
              .map(function (dm) {
                return '<button data-domain="' + dm[0] + '" class="' + (s.domain === dm[0] ? 'on' : '') + '">' +
                  dm[1] + '<br><span style="color:var(--c-mute);font-weight:400">' + dm[2].n.split(' ')[0] + '</span></button>';
              }).join('') + '</div>'
            : '');
      }).join('') + '</div>' +

      '<div class="upick__go">' +
      '<button class="btn btn--primary" data-act="enter">Continue as ' + esc(who.n.split(' ')[0]) +
      ' ' + ic('right', 'ico--sm') + '</button>' +
      '<span class="upick__note">You can switch role at any time from the avatar in the top bar.</span>' +
      '</div></section></div>';
  }

  /* ══ REQUESTS CENTER ═══════════════════════════════════ */
  var TABS = [['all', 'All'], ['mine', 'Created by me'], ['tome', 'Requested to me']];
  var COLS = [
    ['id', 'Request ID', 1], ['priority', 'Priority', 0], ['subject', 'Subject', 1],
    ['type', 'Type', 0], ['due', 'Due date', 0], ['to', 'Request to', 0],
    ['by', 'Created by', 0], ['status', 'Status', 1]
  ];

  function center(s) {
    var all = rowsFor(s);
    var per = s.perPage, page = Math.min(s.page, Math.max(1, Math.ceil(all.length / per)));
    var slice = all.slice((page - 1) * per, page * per);
    var vis = s.cols;

    function th(key, label) {
      if (!vis[key] && key !== 'id' && key !== 'subject' && key !== 'status') return '';
      var arrow = s.sort.key === key ? ic(s.sort.dir === 'asc' ? 'up' : 'down', 'ico--sm') : '';
      return '<th data-sort="' + key + '" scope="col">' + label + arrow + '</th>';
    }

    var head = '<tr>' + COLS.map(function (c) { return th(c[0], c[1]); }).join('') +
      '<th style="width:56px" scope="col">Action</th></tr>';

    function rowHtml(r) {
      var h = holder(r), by = D.user(r.requester);
      var extra = r.chain.length > 1 ? ' <span class="t-more">&amp; ' + (r.chain.length - 1) + ' other</span>' : '';
      var actable = canAct(s, r);
      var cur = statusKey(r), mine = r.requester === me(s).id;
      var td = '';
      td += '<td class="t-id">' + r.id + '</td>';
      if (vis.priority) td += '<td>' + pri(r.priority) + '</td>';
      td += '<td class="t-sub" title="' + esc(r.title) + '">' + esc(r.title) + '</td>';
      if (vis.type) td += '<td>' + T[r.type].name + '</td>';
      if (vis.due) td += '<td class="t-num' + (r.overdue ? ' t-late' : '') + '">' + (r.due || '–') + '</td>';
      if (vis.to) td += '<td>' + (h ? esc(h.n) + extra : '<span style="color:var(--c-mute)">–</span>') + '</td>';
      if (vis.by) td += '<td>' + esc(by ? by.n : '–') + '</td>';
      td += '<td>' + st(r) + '</td>';

      var menuOpen = s.rowMenu === r.id;
      var menu = !menuOpen ? '' : '<div class="pop pop--row" role="menu">' +
        '<button class="pop__item" role="menuitem" data-open="' + r.id + '">' + ic('right', 'ico--sm') + 'Open request</button>' +
        (actable ? '<button class="pop__item" role="menuitem" data-rowask="' + r.id + '">' + ic('list', 'ico--sm') + 'Ask for one thing</button>' : '') +
        (actable ? '<button class="pop__item" role="menuitem" data-rowfwd="' + r.id + '">' + ic('fwd', 'ico--sm') + 'Forward to someone else</button>' : '') +
        (mine && r.askedQuestion ? '<button class="pop__item" role="menuitem" data-open="' + r.id + '">' + ic('check', 'ico--sm') + 'Answer their question</button>' : '') +
        (mine && cur === 'rejected' ? '<button class="pop__item danger" role="menuitem" data-rowdispute="' + r.id + '">' + ic('alert', 'ico--sm') + 'Dispute decision</button>' : '') +
        (mine && ['in_progress', 'submitted'].indexOf(cur) > -1 ? '<button class="pop__item danger" role="menuitem" data-rowcancel="' + r.id + '">' + ic('x', 'ico--sm') + 'Cancel request</button>' : '') +
        '</div>';

      td += '<td><div class="t-act-wrap"><button class="t-act" data-rowmenu="' + r.id + '" ' +
        'aria-haspopup="true" aria-expanded="' + menuOpen + '" aria-label="Actions for ' + r.id + '">' + ic('more') + '</button>' +
        menu + '</div></td>';
      return '<tr data-open="' + r.id + '">' + td + '</tr>';
    }

    var span = 3 + (vis.priority ? 1 : 0) + (vis.type ? 1 : 0) + (vis.due ? 1 : 0) + (vis.to ? 1 : 0) + (vis.by ? 1 : 0);
    function grpRow(label, n, hot, note) {
      return '<tr class="grp' + (hot ? ' hot' : '') + '"><td colspan="' + span + '">' + label + ' · ' + n +
        (note ? '<span>' + note + '</span>' : '') + '</td></tr>';
    }

    /* an approver queue is grouped by how close each request is to its own target */
    var body;
    if (s.tab === 'tome' && !s.q) {
      var late = slice.filter(function (r) { return r.overdue; });
      var soon = slice.filter(function (r) { return !r.overdue && r.due; });
      var rest = slice.filter(function (r) { return !r.overdue && !r.due; });
      body =
        (late.length ? grpRow('Past target', late.length, true, 'these first') + late.map(rowHtml).join('') : '') +
        (soon.length ? grpRow('Due this week', soon.length) + soon.map(rowHtml).join('') : '') +
        (rest.length ? grpRow('No date set', rest.length) + rest.map(rowHtml).join('') : '');
    } else {
      body = slice.map(rowHtml).join('');
    }

    var empty = '<div class="dt__empty"><b>Nothing here yet</b>' +
      (s.q || (s.filters.type || []).length || (s.filters.status || []).length
        ? 'No request matches this filter. Clear it to see the rest.'
        : s.tab === 'tome' ? 'Requests appear here when a rule names your group.'
          : 'Create a request and it will show up here.') + '</div>';

    var filterPop = !s.filterOpen ? '' :
      '<div class="pop" style="left:0">' +
      '<div class="pop__h">Type</div>' +
      ['supplies', 'access', 'expense', 'timeoff', 'other'].map(function (k) {
        var on = (s.filters.type || []).indexOf(k) > -1;
        return '<div class="pop__row" data-filter="type" data-val="' + k + '">' +
          '<span class="cbx' + (on ? ' on' : '') + '">' + (on ? ic('check', 'ico--sm') : '') + '</span>' + T[k].name + '</div>';
      }).join('') +
      '<div class="pop__h" style="margin-top:14px">Status</div>' +
      Object.keys(STATUS).map(function (k) {
        var on = (s.filters.status || []).indexOf(k) > -1;
        return '<div class="pop__row" data-filter="status" data-val="' + k + '">' +
          '<span class="cbx' + (on ? ' on' : '') + '">' + (on ? ic('check', 'ico--sm') : '') + '</span>' + STATUS[k][1] + '</div>';
      }).join('') +
      '<div class="pop__foot"><button class="btn btn--sm" data-act="clearFilters">Clear all</button>' +
      '<button class="btn btn--sm btn--primary" data-act="closePops" style="margin-left:auto">Done</button></div></div>';

    var colsPop = !s.colsOpen ? '' :
      '<div class="pop pop--r"><div class="pop__h">Show columns</div>' +
      COLS.filter(function (c) { return !c[2]; }).map(function (c) {
        var on = !!vis[c[0]];
        return '<div class="pop__row" data-col="' + c[0] + '">' +
          '<span class="cbx' + (on ? ' on' : '') + '">' + (on ? ic('check', 'ico--sm') : '') + '</span>' + c[1] + '</div>';
      }).join('') +
      '<div class="pop__foot"><button class="btn btn--sm btn--primary" data-act="closePops" style="margin-left:auto">Done</button></div></div>';

    var nFilters = (s.filters.type || []).length + (s.filters.status || []).length;

    var main =
      '<div class="page">' +
      '<h1 class="page__h">Requests Center</h1>' +
      '<div class="tabs" role="tablist">' + TABS.map(function (t) {
        return '<button class="tab' + (s.tab === t[0] ? ' on' : '') + '" role="tab" ' +
          'aria-selected="' + (s.tab === t[0]) + '" data-tab="' + t[0] + '">' + t[1] + '</button>';
      }).join('') + '</div>' +

      '<div class="toolbar">' +
      '<button class="btn' + (s.filterOpen || nFilters ? ' on' : '') + '" data-act="filter">' + ic('filter') + 'Filter' +
      (nFilters ? ' (' + nFilters + ')' : '') + '</button>' +
      '<div class="btn" style="padding:0 12px;gap:8px;min-width:210px">' + ic('search', 'ico--sm') +
      '<input id="q" placeholder="Search requests" value="' + esc(s.q || '') + '" ' +
      'style="border:0;outline:0;font:inherit;font-size:14px;width:100%;background:none;color:var(--c-ink)"></div>' +
      '<div class="toolbar__r">' +
      '<button class="btn' + (s.colsOpen ? ' on' : '') + '" data-act="cols">' + ic('cols') + 'Columns</button>' +
      '<button class="btn btn--primary" data-act="new">' + ic('plus') + 'Create new</button>' +
      '</div>' + filterPop + colsPop + '</div>' +

      '<div class="tablewrap">' +
      (slice.length ? '<table class="dt"><thead>' + head + '</thead><tbody>' + body + '</tbody></table>' : empty) +
      (s.tab === 'tome' && myGroup(s) ?
        '<div class="autobar">' + ic('check', 'ico--sm') +
        '<span><b>23 requests cleared themselves today.</b> Catalogue items under the standing limit. ' +
        'You were told, not asked.</span>' +
        '<button class="btn btn--sm" data-go="cleared">See what cleared</button></div>' : '') +
      '</div>' +

      '<div class="pager">' +
      '<span>Showing ' + (all.length ? (page - 1) * per + 1 : 0) + '-' + Math.min(page * per, all.length) + ' of ' + all.length + '</span>' +
      '<div class="pager__r">' +
      '<span>Rows per page</span>' +
      '<div style="width:86px">' + combo(s, 'per', String(per), ['10', '20', '50'], { id: 'per' }) + '</div>' +
      '<button class="btn btn--sm" data-act="prev"' + (page <= 1 ? ' disabled' : '') + '>' + ic('left', 'ico--sm') + 'Previous</button>' +
      '<span class="pager__n">' + page + '</span>' +
      '<button class="btn btn--sm" data-act="next"' + (page * per >= all.length ? ' disabled' : '') + '>Next' + ic('right', 'ico--sm') + '</button>' +
      '</div></div></div>';

    var overlay = '';
    if (s.drawer && s.drawer.kind === 'detail') overlay = drawerDetail(s);
    if (s.drawer && s.drawer.kind === 'new') overlay = drawerNew(s);
    return shell(s, main, overlay);
  }

  /* ══ DRAWER · request detail ═══════════════════════════ */
  function fldRows(r) {
    var ty = T[r.type], out = '';
    ty.fields.forEach(function (f) {
      var v = r.answers[f.k];
      if (v == null || v === '') return;
      out += '<div class="fld"><div class="fld__k">' + f.label + '</div>' +
        '<div class="fld__v' + (f.k === 'why' || f.k === 'what' || f.k === 'handover' ? ' wrap' : '') + '">' + esc(v) + '</div></div>';
    });
    return out;
  }

  /* approved is not delivered: the half of the journey the old model had no room for */
  function fulfilBlock(r) {
    if (!r.fulfil) return '';
    var f = r.fulfil;
    return '<div class="dsec">What happens next</div>' +
      '<div class="stepper">' + f.steps.map(function (label, i) {
        var cls = r.blocked && i === f.at ? 'bad' : i < f.at ? 'done' : i === f.at ? 'now' : '';
        var glyph = i < f.at ? '✓' : r.blocked && i === f.at ? '!' : (i + 1);
        return '<span class="stepper__s ' + cls + '"><i>' + glyph + '</i><span>' + label + '</span></span>';
      }).join('') + '</div>' +
      '<p class="hint" style="margin-top:10px">' +
      (r.blocked ? esc(f.blockedReason) + '. Outside the 10% tolerance, so it needs a decision rather than a shrug.'
        : 'Approved and delivered are different states. This is the half of the journey the old system never showed.') +
      '</p>';
  }

  function drawerDetail(s) {
    var r = D.request(s.drawer.id);
    if (!r) return '';
    var by = D.user(r.requester), h = holder(r), stp = openStep(r);
    var act = canAct(s, r), mine = r.requester === me(s).id;
    var cur = statusKey(r);

    var banner = '';
    if (r.askedQuestion && mine) banner =
      '<div class="banner banner--violet"><div><div class="banner__k">Waiting on you</div>' +
      '<div class="banner__v">' + esc(h ? h.n.split(' ')[0] : 'Your approver') + ' asked one question' +
      '<small>' + esc(r.askedQuestion) + '</small></div></div></div>';
    else if (r.overdue) banner =
      '<div class="banner banner--red"><div><div class="banner__k">Past its target</div>' +
      '<div class="banner__v">Shared with the ' + (stp ? G[stp.group].label : 'team') + ' lead' +
      '<small>Nothing needed from the requester. The system escalated it, not a person.</small></div></div></div>';
    else if (r.blocked) banner =
      '<div class="banner banner--amber"><div><div class="banner__k">Approved, but the order stalled</div>' +
      '<div class="banner__v">' + esc(r.fulfil.blockedReason) + '<small>Back with the approver to confirm the new price.</small></div></div></div>';
    else if (stp && stp.actingFor) banner =
      '<div class="banner banner--blue"><div><div class="banner__k">Who has it</div>' +
      '<div class="banner__v">' + esc(h.n) + ', covering for ' + esc(D.user(stp.actingFor).n) +
      '<small>Decision expected by ' + esc(stp.due) + '. Usually takes ' + esc(r.target) + '.</small></div></div></div>';

    var ctx = r.context.length
      ? '<div class="dsec">Context attached at submit</div>' + r.context.map(function (c) {
        return '<div class="ctx' + (c.tone === 'flag' ? ' ctx--flag' : '') + '">' +
          '<div class="ctx__k"><span>' + esc(c.k) + '</span>' + (c.tag ? '<span>' + esc(c.tag) + '</span>' : '') + '</div>' +
          '<div class="ctx__v">' + esc(c.v) + '</div>' +
          (c.meter != null ? '<div class="meter"><i class="' + (c.meter > 85 ? 'warn' : '') + '" style="width:' + c.meter + '%"></i></div>' : '') +
          '<div class="ctx__d">' + esc(c.d) + '</div></div>';
      }).join('') : '';

    if (s.drawer.mode === 'forward') {
      var owners = [
        ['it', 'IT and security', 'Sarita Koirala, owns hardware and the asset register'],
        ['finance', 'Finance and budget', 'Marta Silva, owns spend above the limits'],
        ['manager', 'Their direct manager', 'Anish Gurung'],
        ['facilities', 'Facilities', 'Priya Devkota']
      ].filter(function (o) { return o[0] !== myGroup(s); });
      return '<div class="scrim" data-act="close"></div><aside class="drawer" role="dialog" aria-label="Forward request">' +
        '<div class="drawer__h"><h2>Send ' + r.id + ' to the right owner</h2>' +
        '<button class="drawer__x" data-act="cancelFwd" aria-label="Back">' + ic('x') + '</button></div>' +
        '<div class="drawer__b">' +
        '<div class="banner banner--blue"><div><div class="banner__k">This is not a rejection</div>' +
        '<div class="banner__v">The clock keeps running from the original submit' +
        '<small>So forwarding cannot be used to buy time. Two forwards maximum, then it goes to triage.</small></div></div></div>' +
        '<div class="fld"><label class="lbl">Send to<span class="req" aria-hidden="true">*</span></label>' +
        combo(s, 'fwd', s.drawer.fwdTo || owners[0][0], owners, { id: 'fwd-to' }) +
        '<p class="hint">Pick the group that owns this kind of request, not a person. Groups always have cover.</p></div>' +
        '<div class="fld"><label class="lbl">Why it is theirs</label>' +
        '<textarea class="inp" id="fwd-why">Monitors sit on the IT asset register, not the supplies catalogue.</textarea>' +
        '<p class="hint">' + esc(by.n.split(' ')[0]) + ' sees this, so it explains the move rather than just announcing it.</p></div>' +
        '</div>' +
        '<div class="drawer__f"><span class="sp"><button class="btn" data-act="cancelFwd">Back</button>' +
        '<button class="btn btn--primary" data-act="confirmFwd">Forward and tell ' + esc(by.n.split(' ')[0]) + '</button></span></div></aside>';
    }

    /* the composer for "ask for one thing" replaces the status block */
    if (s.drawer.mode === 'ask') {
      return '<div class="scrim" data-act="close"></div><aside class="drawer" role="dialog" aria-label="Ask for one thing">' +
        '<div class="drawer__h"><h2>Ask ' + esc(by.n.split(' ')[0]) + ' for one thing</h2>' +
        '<button class="drawer__x" data-act="cancelMode" aria-label="Back">' + ic('x') + '</button></div>' +
        '<div class="drawer__b">' +
        '<div class="banner banner--violet"><div><div class="banner__k">This is not a rejection</div>' +
        '<div class="banner__v">Your clock pauses, theirs does not' +
        '<small>Both totals stay visible to both of you, so asking is never the cheap way out of a target.</small></div></div></div>' +
        '<div class="fld"><label class="lbl">What is the one thing you need</label>' +
        '<textarea class="inp" id="ask-q">Is this replacing the chair you claimed in March, or a second one for a different desk?</textarea>' +
        '<div class="sugg">' +
        ['Is this replacing the March claim?', 'Which budget line should this sit against?', 'Would a catalogue equivalent work?']
          .map(function (x) { return '<button data-sugg="' + esc(x) + '">' + x + '</button>'; }).join('') +
        '</div><p class="hint">One question. If you need three, the intake form is missing a field and that is a different fix.</p></div>' +
        '</div>' +
        '<div class="drawer__f"><span class="sp"><button class="btn" data-act="cancelMode">Back</button>' +
        '<button class="btn btn--primary" data-act="confirmAsk">Send question</button></span></div></aside>';
    }

    var statusBlock = act
      ? '<div class="dsec">Decide</div>' +
      '<label class="lbl">Status</label>' +
      combo(s, 'status', s.drawer.status || cur, Object.keys(STATUS).map(function (k) {
        return [k, STATUS[k][1]];
      }), { id: 'dw-status' }) +
      (r.amount ? '<div style="margin-top:12px"><label class="lbl">Approved amount<em>optional, if you are approving a different figure</em></label>' +
        '<div class="ig"><span class="ig__pre">' + CUR + '</span>' +
        '<input class="inp" id="dw-amount" inputmode="decimal" value="' + r.amount + '"></div>' +
        '<p class="hint">Change this and it goes back to ' + esc(by.n.split(' ')[0]) +
        ' to accept, rather than advancing on its own.</p></div>' : '') +
      '<div style="margin-top:12px"><label class="lbl">Comment</label>' +
      '<textarea class="inp" id="dw-comment" placeholder="Required to reject or hold."></textarea>' +
      '<p class="hint" id="dw-hint">' + esc(by.n.split(' ')[0]) + ' sees this comment and who wrote it.</p></div>' +
      '<p class="hint" style="margin-top:14px;padding-top:12px;border-top:1px solid var(--c-line)">' +
      'Not the right owner for this? Use <b style="color:var(--c-ink-2)">Forward to someone else</b> below ' +
      'instead of guessing at a status.</p>'
      : '<div class="dsec">Status</div><div>' + st(r) + '</div>';

    var chain = r.chain.length
      ? '<div class="fld"><div class="fld__k">Approval chain</div>' +
      r.chain.map(function (c, i) {
        var cu = D.user(c.assignee);
        var note = c.state === 'approved' ? 'Approved ' + c.decidedAt
          : c.state === 'rejected' ? 'Rejected ' + c.decidedAt
            : c.actingFor ? 'Covering for ' + D.user(c.actingFor).n : G[c.group].label;
        return '<div style="margin-top:' + (i ? '10px' : '6px') + '">' + who(cu, note) + '</div>';
      }).join('') +
      '<div class="chain">' + r.chain.map(function (c, i) {
        return '<i class="' + (c.state === 'approved' ? 'done' : c.state === 'open' ? 'on' : '') + '">' + (i + 1) + '</i>';
      }).join('') + '<span>' + r.chain.length + (r.chain.length === 1 ? ' step' : ' steps') + '</span></div></div>'
      : '<div class="fld"><div class="fld__k">Approval chain</div><div class="fld__v">None. It matched a standing rule and cleared.</div></div>';

    var footL = '';
    if (act) footL =
      '<button class="btn" data-act="ask" title="Send one specific question back to ' + esc(by.n.split(' ')[0]) + '">' +
      ic('list', 'ico--sm') + 'Ask for one thing</button>' +
      '<button class="btn" data-act="forward" title="Send this to the person who should actually decide it">' +
      ic('fwd', 'ico--sm') + 'Forward to someone else</button>';
    else if (mine && r.askedQuestion)
      footL = '<button class="btn btn--primary" data-act="answer">Send my answer</button>';
    else if (mine && cur === 'completed' && r.fulfil && r.fulfil.at < 3)
      footL = '<button class="btn btn--danger" data-act="withdraw">Cancel, I no longer need it</button>';
    else if (mine && ['in_progress', 'submitted'].indexOf(cur) > -1)
      footL = '<button class="btn btn--danger" data-act="withdraw">Cancel request</button>';
    else if (mine && cur === 'rejected')
      footL = '<button class="btn btn--danger" data-act="dispute">Dispute decision</button>';

    var body =
      banner +
      '<div class="fld"><div class="fld__k">Subject</div><div class="fld__v">' + esc(r.title) + '</div></div>' +
      '<div class="grid3">' +
      '<div><div class="fld__k">Request type</div><div class="fld__v">' + T[r.type].name + '</div></div>' +
      '<div><div class="fld__k">Priority</div><div class="fld__v">' + pri(r.priority) + '</div></div>' +
      '<div><div class="fld__k">Due date</div><div class="fld__v">' + (r.due || '–') + '</div></div>' +
      '</div>' +
      fldRows(r) +
      '<div class="fld"><div class="fld__k">Attachments</div>' +
      '<div class="file">' + ic('file') + 'quote-chair.pdf</div>' +
      '<div class="file">' + ic('file') + 'physio-note.jpg</div></div>' +
      '<div class="grid3">' +
      '<div><div class="fld__k">Requested to</div><div class="fld__v">' + (h ? esc(h.n) : '–') + '</div></div>' +
      '<div><div class="fld__k">Created by</div><div class="fld__v">' + esc(by.n) + '</div></div>' +
      '<div><div class="fld__k">Created</div><div class="fld__v">' + esc(r.submitted) + '</div></div>' +
      '</div>' +
      chain + fulfilBlock(r) + ctx + statusBlock +
      (r.askedQuestion && mine
        ? '<div class="dsec">Your answer</div>' +
        '<textarea class="inp" id="ans-box" placeholder="One line is enough. It goes straight back to the same place in their queue."></textarea>'
        : '') +
      '<div class="dsec">Activity</div>' +
      r.timeline.slice().reverse().map(function (e) {
        return '<div class="act">' + av(by, 'avatar--sm') +
          '<div class="act__b"><div class="act__t"><b>' + esc(e.t) + '</b></div>' +
          '<div class="act__m">' + esc(e.d) + '</div></div></div>';
      }).join('');

    return '<div class="scrim" data-act="close"></div><aside class="drawer" role="dialog" aria-label="Request ' + r.id + '">' +
      '<div class="drawer__h"><h2>Request ID: ' + r.id + '</h2>' +
      '<button class="drawer__x" data-act="close" aria-label="Close">' + ic('x') + '</button></div>' +
      '<div class="drawer__b">' + body + '</div>' +
      '<div class="drawer__f">' + footL +
      '<span class="sp"><button class="btn" data-act="close">Close</button>' +
      (act ? '<button class="btn btn--primary" data-act="save">Save</button>' : '') + '</span></div>' +
      '</aside>';
  }

  /* ══ DRAWER · new request ══════════════════════════════ */
  function routeFor(type, a) {
    var cost = Number(String(a.cost || a.amount || a.seat || 0).replace(/[^0-9.]/g, '')) || 0;
    if (type === 'supplies') {
      if (a.catalogue === 'Yes' && cost <= 150)
        return { rule: 'r1', label: 'Clears on submit', steps: [], median: 'Instant',
          why: 'A catalogue item under the £150 standing limit. Facilities is told, not asked.' };
      if (cost <= 500)
        return { rule: 'r2', label: 'One approver', steps: [{ u: U.priya, note: 'covering for Arun Rai' }], median: '5h 40m',
          why: 'Off catalogue but under the £500 threshold, so one owner decides.' };
      return { rule: 'r3', label: 'Two approvers', steps: [{ u: U.anish, note: 'step 1, your manager' }, { u: U.marta, note: 'step 2, budget owner' }], median: '1d 6h',
        why: 'Over the £500 threshold, so Finance confirms the budget line.' };
    }
    if (type === 'access') {
      if (cost <= 300) return { rule: 'r4', label: 'Clears on submit', steps: [], median: 'Instant', why: 'Internal data and inside the standing seat price.' };
      return { rule: 'r6', label: 'Two approvers, in parallel', steps: [{ u: U.sarita, note: 'access half' }, { u: U.marta, note: 'spend half' }], median: '1d 2h',
        why: 'IT decides whether you should have it. Finance decides whether we buy another seat.' };
    }
    if (type === 'expense') {
      if (cost <= 200) return { rule: 'r7', label: 'One approver', steps: [{ u: U.anish, note: 'your manager' }], median: '4h 10m', why: 'Inside a manager standing limit.' };
      return { rule: 'r8', label: 'Two approvers', steps: [{ u: U.anish, note: 'step 1' }, { u: U.marta, note: 'step 2' }], median: '1d 2h', why: 'Above the manager limit.' };
    }
    if (type === 'timeoff')
      return { rule: 'r9', label: 'One approver', steps: [{ u: U.anish, note: 'your manager' }], median: '3h 30m', why: 'Your manager decides, with the team calendar on screen.' };
    return { rule: 'r11', label: 'Triage', steps: [{ u: U.noor, note: 'names the right owner' }], median: '1d', why: 'Nothing owns this type yet, so a person routes it rather than you guessing.' };
  }

  var CUR = '£';   // one place to change the currency for the whole prototype

  /* ── combobox ────────────────────────────────────────────
     options accept 'Label' or ['value','Label','sub note'].   */
  function optVal(o) { return Array.isArray(o) ? o[0] : o; }
  function optLab(o) { return Array.isArray(o) ? o[1] : o; }
  function optSub(o) { return Array.isArray(o) ? o[2] : null; }

  function combo(s, key, value, options, o) {
    o = o || {};
    var open = s.openCbo === key;
    var match = null;
    options.forEach(function (x) { if (optVal(x) === value) match = x; });
    var label = match ? optLab(match) : '';

    return '<div class="cbo' + (o.err ? ' cbo--err' : '') + '">' +
      '<button type="button" class="cbo__btn" id="' + (o.id || 'cbo-' + key) + '" data-cbo="' + key + '" ' +
      'role="combobox" aria-haspopup="listbox" aria-expanded="' + open + '"' +
      (o.disabled ? ' disabled' : '') + '>' +
      '<span class="cbo__val' + (label ? '' : ' ph') + '">' + esc(label || o.ph || 'Select an option') + '</span>' +
      ic('down', 'ico--sm') + '</button>' +
      (open ? '<div class="cbo__list" role="listbox">' + options.map(function (x) {
        var v = optVal(x), sel = v === value, sub = optSub(x);
        return '<button type="button" class="cbo__opt" role="option" aria-selected="' + sel + '" ' +
          'data-cbopick="' + key + '" data-val="' + esc(v) + '"><span>' + esc(optLab(x)) +
          (sub ? '<small>' + esc(sub) + '</small>' : '') + '</span>' +
          (sel ? ic('check', 'ico--sm') : '') + '</button>';
      }).join('') + '</div>' : '') +
      '</div>';
  }

  /* [key, label, kind, required, options, {pre, suf, hint, ph}] */
  var NEW_FIELDS = {
    supplies: [
      ['item', 'What do you need', 'text', 1, null, { ph: 'e.g. Ergonomic chair, home setup', hint: 'Name the item, not the problem. “A chair” routes better than “my back hurts”.' }],
      ['cost', 'Cost', 'money', 1, null, { pre: CUR, suf: 'inc. VAT', hint: 'Decides where this goes. Under ' + CUR + '150 on the catalogue clears itself, under ' + CUR + '500 goes to one person, above that it needs two.' }],
      ['catalogue', 'Is it on the standing catalogue', 'seg', 1, ['Yes', 'No'], { hint: 'The catalogue is the pre-approved list Facilities publishes. Catalogue items skip review entirely.' }],
      ['site', 'Deliver to', 'select', 1, ['Home address', 'London office, 3rd floor', 'Manchester office, ground floor'], { hint: 'Home delivery adds about two days for furniture.' }],
      ['why', 'Why this one', 'area', 1, null, { ph: 'One or two lines. What makes this the right item.', hint: 'Your approver reads this first. A specific reason is approved faster than a general one.' }]
    ],
    access: [
      ['tool', 'Tool and plan', 'text', 1, null, { ph: 'e.g. Figma Enterprise', hint: 'Include the plan tier. Enterprise and Professional route differently.' }],
      ['seat', 'Seat cost', 'money', 1, null, { pre: CUR, suf: 'per year', hint: 'Anything over ' + CUR + '300 a year is recurring spend, so Finance is added alongside IT.' }],
      ['datatier', 'What data will you touch', 'select', 1, ['None or public', 'Internal only', 'Customer data', 'Financial or personal data'], { hint: 'Customer or financial data always gets a human security review, whatever it costs.' }],
      ['until', 'Needed until', 'select', 0, ['Ongoing', 'End of this quarter', 'End of the year', 'One-off, under a month'], { hint: 'Time-bound access is approved faster because it expires on its own.' }],
      ['why', 'Why you need it', 'area', 1, null, { ph: 'What you cannot do today without it.' }]
    ],
    expense: [
      ['amount', 'Amount', 'money', 1, null, { pre: CUR, suf: 'inc. VAT', hint: 'Over ' + CUR + '200 adds Finance after your manager.' }],
      ['budget', 'Budget line', 'select', 1, ['Marketing, events', 'Marketing, tools', 'Engineering, travel', 'General and admin'], { hint: 'The live balance on this line is shown to your approver at the moment they decide, not the balance from today.' }],
      ['receipt', 'Receipt', 'file', 1, null, { hint: 'Required. Expense is the one type that never clears without a human reading the receipt.' }],
      ['what', 'What it was for', 'area', 1, null, { ph: 'Include who was there if it is entertainment.', hint: 'Missing attendee lists are the single most common reason expenses get rejected here.' }],
      ['preapp', 'Agreed in advance by', 'select', 0, ['Nobody', 'Anish Gurung', 'Marta Silva', 'Noor Haddad'], { hint: 'Optional, but a named pre-approval more or less removes the risk of a reversal later.' }]
    ],
    timeoff: [
      ['dates', 'Dates', 'text', 1, null, { pre: 'From', ph: '12 to 16 August', hint: 'Your team calendar is checked automatically for clashes.' }],
      ['kind', 'Type of leave', 'select', 1, ['Annual leave', 'Unpaid', 'Compassionate', 'Parental'], null],
      ['cover', 'Who is covering', 'select', 1, ['Iris Bello', 'Tom Reddy', 'Dev Sharma', 'Nobody, my work can wait'], { hint: 'If the person you name is also away that week, the request is flagged rather than blocked.' }],
      ['handover', 'Handover note', 'area', 0, null, { ph: 'Anything the cover needs to know.' }]
    ],
    other: [
      ['what', 'What do you need', 'text', 1, null, { ph: 'e.g. Parking permit for the Manchester office', hint: 'Nothing owns this type yet, so a person will read it and name the right owner within a day.' }],
      ['cost', 'Rough cost, if any', 'money', 0, null, { pre: CUR, hint: 'An estimate is fine. It only decides whether Finance needs to see it.' }],
      ['why', 'Why', 'area', 1, null, null]
    ]
  };

  /* these two regions are the only things that change while you type,
     so they render on their own and get patched in place */
  function routeBox(s) {
    var r = routeFor(s.draft.type, s.draft.answers);
    var steps = r.steps.length
      ? r.steps.map(function (x, i) {
        return '<div style="margin-top:' + (i ? '10px' : '0') + '">' + who(x.u, x.note) + '</div>';
      }).join('')
      : '<div style="font-size:13.5px;color:var(--c-mute)">Nobody. It clears the moment you submit, and the ' +
      'owner is told rather than asked.</div>';
    return '<div class="dsec">Where this goes</div>' +
      '<div class="route">' +
      '<div class="route__h"><span>' + r.label + '</span><em><i></i>updates as you type</em></div>' +
      '<div class="route__r"><div class="route__k">' + (r.steps.length ? 'Who decides' : 'Who is told') + '</div>' + steps + '</div>' +
      '<div class="route__r"><div class="route__k">Usually takes</div><div class="route__v">' + r.median +
      '<small>median for this route over the last 90 days</small></div></div>' +
      '<div class="route__r" style="background:var(--c-sub)"><div class="route__k">Matched rule ' + r.rule + '</div>' +
      '<div style="font-size:13px;color:var(--c-ink-2);line-height:1.55">' + r.why + '</div></div>' +
      '</div>';
  }

  function dupBox(s) {
    var dr = s.draft;
    var typed = String(dr.answers.item || dr.answers.tool || dr.answers.what || '').toLowerCase().trim();
    if (typed.length < 4) return '';
    var word = typed.split(' ')[0];
    var dupe = D.requests.filter(function (x) {
      return x.requester === me(s).id && x.type === dr.type &&
        ['completed', 'rejected', 'cancelled'].indexOf(statusKey(x)) === -1 &&
        String(x.title || '').toLowerCase().indexOf(word) > -1;
    })[0];
    if (!dupe) return '';
    return '<div class="banner banner--amber"><div><div class="banner__k">Possible duplicate</div>' +
      '<div class="banner__v">You already have ' + dupe.id + ' open<small>' + esc(dupe.title) +
      ', submitted ' + esc(dupe.submitted) + '. Submit anyway and both are tagged as related so your approver sees it.</small></div></div>' +
      '<button class="btn btn--sm" data-open="' + dupe.id + '" style="margin-left:auto;align-self:center">View it</button></div>';
  }

  function drawerNew(s) {
    var dr = s.draft, fields = NEW_FIELDS[dr.type];
    var errs = s.draftErrors || {};

    var form = fields.map(function (f) {
      var k = f[0], v = dr.answers[k] == null ? '' : dr.answers[k], bad = errs[k];
      var o = f[5] || {}, id = 'f-' + k, kind = f[2], input;

      if (kind === 'seg') {
        input = '<div class="seg" role="group" aria-label="' + esc(f[1]) + '">' + f[4].map(function (opt) {
          return '<button type="button" data-set="' + k + '" data-val="' + esc(opt) + '" ' +
            'aria-pressed="' + (v === opt) + '" class="' + (v === opt ? 'on' : '') + '">' + opt + '</button>';
        }).join('') + '</div>';
      } else if (kind === 'select') {
        input = combo(s, k, v, f[4], { id: id, err: bad, ph: 'Select ' + f[1].toLowerCase() });
      } else if (kind === 'area') {
        input = '<textarea class="inp' + (bad ? ' inp--err' : '') + '" id="' + id + '" data-f="' + k + '" ' +
          'placeholder="' + esc(o.ph || '') + '">' + esc(v) + '</textarea>';
      } else if (kind === 'file') {
        input = '<button type="button" class="inp' + (bad ? ' inp--err' : '') + '" id="' + id + '" data-attach="' + k + '" ' +
          'style="display:flex;align-items:center;gap:9px;text-align:left;color:' +
          (v ? 'var(--c-ink)' : 'var(--c-mute-2)') + '">' +
          ic(v ? 'check' : 'file', 'ico--sm') + (v ? esc(v) + ' attached, click to replace' : 'Choose a file') + '</button>';
      } else {
        var raw = '<input class="inp" id="' + id + '" data-f="' + k + '" ' +
          (kind === 'money' ? 'inputmode="decimal" ' : '') +
          'placeholder="' + esc(o.ph || '') + '" value="' + esc(v) + '">';
        input = (o.pre || o.suf)
          ? '<div class="ig' + (bad ? ' ig--err' : '') + '">' +
          (o.pre ? '<span class="ig__pre">' + o.pre + '</span>' : '') + raw +
          (o.suf ? '<span class="ig__suf">' + o.suf + '</span>' : '') + '</div>'
          : raw.replace('class="inp"', 'class="inp' + (bad ? ' inp--err' : '') + '"');
      }

      return '<div class="fld">' +
        '<label class="lbl" for="' + id + '">' + f[1] +
        (f[3] ? '<span class="req" aria-hidden="true">*</span>' : '<em>optional</em>') + '</label>' +
        input +
        (bad ? '<p class="errmsg" role="alert">' + ic('alert', 'ico--sm') + esc(bad) + '</p>'
          : o.hint ? '<p class="hint">' + o.hint + '</p>' : '') +
        '</div>';
    }).join('');

    var body =
      '<div id="dupbox">' + dupBox(s) + '</div>' +
      '<div class="fld"><label class="lbl" for="f-type">What kind of request is this' +
      '<span class="req" aria-hidden="true">*</span></label>' +
      combo(s, 'type', dr.type, ['supplies', 'access', 'expense', 'timeoff', 'other'].map(function (k) {
        return [k, T[k].name, T[k].hint];
      }), { id: 'f-type' }) +
      '<p class="hint">Changing this loads a different set of questions. ' + T[dr.type].hint + '.</p></div>' +
      form +
      '<div id="routebox">' + routeBox(s) + '</div>';

    return '<div class="scrim" data-act="close"></div><aside class="drawer" role="dialog" aria-label="New request">' +
      '<div class="drawer__h"><h2>Create a request</h2>' +
      '<button class="drawer__x" data-act="close" aria-label="Close">' + ic('x') + '</button></div>' +
      '<div class="drawer__b">' + body + '</div>' +
      '<div class="drawer__f"><span class="sp"><button class="btn" data-act="close">Cancel</button>' +
      '<button class="btn btn--primary" data-act="submit">Submit request</button></span></div></aside>';
  }

  /* ══ SIMPLE PAGES ══════════════════════════════════════ */
  function page(s, title, badge, toolbar, content) {
    return shell(s, '<div class="page"><h1 class="page__h">' + title + '</h1>' +
      (toolbar ? '<div class="toolbar">' + toolbar + '</div>' : '') +
      content + '</div>', '');
  }
  function table(headHtml, rowsHtml, foot) {
    return '<div class="tablewrap"><table class="dt"><thead>' + headHtml + '</thead><tbody>' +
      rowsHtml + '</tbody></table>' + (foot || '') + '</div>';
  }
  function note(text) { return '<p style="font-size:13.5px;color:var(--c-mute);margin:14px 2px 0">' + text + '</p>'; }

  /* ── cleared without me ─────────────────────────────── */
  var CLEARED = [
    ['REQ-4479', 'Standing desk converter', 'Iris Bello', '£140', 'r1', '9:02 today'],
    ['REQ-4477', 'Monitor arm', 'Tom Reddy', '£46', 'r1', '8:44 today'],
    ['REQ-4476', 'Desk lamp', 'Jo Park', '£28', 'r1', 'Yesterday'],
    ['REQ-4474', 'Keyboard, wired', 'Dev Sharma', '£62', 'r1', 'Yesterday'],
    ['REQ-4402', 'Adobe CC seat', 'Maya Chen', '£240', 'r4', '2 weeks ago']
  ];
  function cleared(s) {
    return page(s, 'Cleared without me',
      null,
      '<span style="font-size:13.5px;color:var(--c-mute)">Every one of these matched a standing rule. ' +
      'You were notified, not asked, and each is reversible for 24 hours.</span>',
      table('<tr><th style="width:110px">Request</th><th>What</th><th style="width:160px">Who</th>' +
        '<th style="width:90px">Cost</th><th style="width:110px">Rule</th><th style="width:130px">When</th>' +
        '<th style="width:110px"></th></tr>',
        CLEARED.map(function (x) {
          return '<tr><td class="t-id">' + x[0] + '</td><td style="color:var(--c-ink)">' + x[1] + '</td>' +
            '<td>' + x[2] + '</td><td class="t-num">' + x[3] + '</td>' +
            '<td><span class="st st--green"><i></i>' + x[4] + '</span></td><td>' + x[5] + '</td>' +
            '<td><button class="btn btn--sm" data-act="reverse">Reverse</button></td></tr>';
        }).join(''),
        '<div class="autobar" style="background:var(--c-amber-bg);border-color:#F5D9A8;color:var(--c-amber)">' +
        ic('shield', 'ico--sm') + '<span><b>Auto-clear is only as good as the policy behind it.</b> ' +
        'If the catalogue and the standing limits stop being maintained, this list stops being a saving and ' +
        'becomes an unowned liability.</span></div>') +
      note('23 cleared today in total. This view exists so that automation is never something nobody can see.'));
  }

  /* ── forwarded by me ────────────────────────────────── */
  function forwarded(s) {
    var rows = D.requests.filter(function (r) { return r.forwards; });
    var seeded = [['REQ-4431', 'Conference travel booking', 'Finance and budget', 'Travel spend is not a facilities line', '3 days ago']];
    return page(s, 'Forwarded by me', null,
      '<span style="font-size:13.5px;color:var(--c-mute)">Tracked and capped. The clock keeps running from the ' +
      'original submit, so forwarding can never be used to buy time.</span>',
      table('<tr><th style="width:110px">Request</th><th>What</th><th style="width:180px">Sent to</th>' +
        '<th>Why you said it was theirs</th><th style="width:120px">When</th></tr>',
        rows.map(function (r) {
          var stp = openStep(r);
          return '<tr data-open="' + r.id + '"><td class="t-id">' + r.id + '</td>' +
            '<td style="color:var(--c-ink)">' + esc(r.title) + '</td>' +
            '<td>' + (stp ? G[stp.group].label : '–') + '</td>' +
            '<td style="color:var(--c-mute)">Recorded on the request</td><td>Just now</td></tr>';
        }).join('') +
        seeded.map(function (x) {
          return '<tr><td class="t-id">' + x[0] + '</td><td style="color:var(--c-ink)">' + x[1] + '</td>' +
            '<td>' + x[2] + '</td><td style="color:var(--c-mute)">' + x[3] + '</td><td>' + x[4] + '</td></tr>';
        }).join(''),
        '<div class="autobar" style="background:var(--c-blue-bg);border-color:#BFD6FA;color:var(--c-blue)">' +
        ic('fwd', 'ico--sm') + '<span><b>Two forwards maximum.</b> A third sends the request to triage with the ' +
        'whole history attached, so it can never bounce indefinitely.</span></div>'));
  }

  /* ── cover for me ───────────────────────────────────── */
  function cover(s) {
    var on = s.coverOn;
    return page(s, 'Cover for me', null, null,
      '<div style="display:grid;grid-template-columns:minmax(0,1fr) 340px;gap:22px;align-items:start">' +
      '<div style="border:1px solid var(--c-line);border-radius:10px;padding:20px;background:#fff">' +
      '<div style="display:flex;align-items:center;gap:12px;margin-bottom:18px">' +
      '<div><div style="font-size:15px;font-weight:600">Set cover for when you are away</div>' +
      '<div style="font-size:13px;color:var(--c-mute);margin-top:2px">Requests already in your queue move too, ' +
      'not just new arrivals.</div></div>' +
      '<button class="btn' + (on ? ' btn--primary' : '') + '" data-act="toggleCover" style="margin-left:auto">' +
      (on ? 'Cover is on' : 'Cover is off') + '</button></div>' +
      '<div class="grid2"><div><label class="lbl">From</label><input class="inp" value="Mon 4 August"' + (on ? '' : ' disabled') + '></div>' +
      '<div><label class="lbl">Until</label><input class="inp" value="Mon 11 August"' + (on ? '' : ' disabled') + '></div></div>' +
      '<div class="fld"><label class="lbl">Who covers</label>' +
      combo(s, 'coverwho', s.coverWho || 'u_priya', [
        ['u_priya', 'Priya Devkota', 'Facilities Coordinator, limit ' + CUR + '500'],
        ['u_arun', 'Arun Rai', 'Facilities Lead, limit ' + CUR + '2,000']
      ], { disabled: !on }) + '</div>' +
      '<div class="fld"><label class="lbl">What they may decide</label>' +
      '<div class="seg"><button class="' + (s.coverScope !== 'all' ? 'on' : '') + '" data-act="scopeRoutine"' + (on ? '' : ' disabled') + '>Routine only, under £500</button>' +
      '<button class="' + (s.coverScope === 'all' ? 'on' : '') + '" data-act="scopeAll"' + (on ? '' : ' disabled') + '>Everything in my queue</button></div>' +
      '<p class="hint">A stand-in never inherits more authority than they hold in their own role. Anything above ' +
      'their own limit routes on instead of being quietly approved.</p></div>' +
      '<div style="display:flex;gap:10px;padding-top:14px;border-top:1px solid var(--c-line)">' +
      '<button class="btn btn--primary" data-act="saveCover"' + (on ? '' : ' disabled') + '>Save cover</button></div>' +
      '</div>' +
      '<div style="border:1px solid var(--c-line);border-radius:10px;padding:18px;background:#fff">' +
      '<div style="font-size:12.5px;color:var(--c-mute);margin-bottom:12px">Why this screen exists</div>' +
      '<div class="act"><div class="act__b"><div class="act__t"><b>The requester is told</b></div>' +
      '<div class="act__m">The status line reads “Priya, covering for Arun”, not just a new name that appeared.</div></div></div>' +
      '<div class="act"><div class="act__b"><div class="act__t"><b>The trail records both</b></div>' +
      '<div class="act__m">Accountable owner stays Arun. Current actor is Priya. SLA breaches are attributed correctly.</div></div></div>' +
      '<div class="act"><div class="act__b"><div class="act__t"><b>No chains</b></div>' +
      '<div class="act__m">A delegate cannot delegate again. Two hops maximum, then it goes back to the group.</div></div></div>' +
      '<div class="act"><div class="act__b"><div class="act__t"><b>Finance has no cover set</b></div>' +
      '<div class="act__m">One active member and nobody behind them. Flagged to the administrator.</div></div></div>' +
      '</div></div>');
  }

  /* ── notifications ──────────────────────────────────── */
  function notifs(s) {
    var items = [
      ['unread', 'Priya asked you one question', 'REQ-4471 · Is this replacing the chair you claimed in March?', '18m ago', 'REQ-4471'],
      ['unread', 'Your reviewer changed', 'REQ-4471 · Arun Rai is out until Monday, Priya Devkota is covering', 'Tue 11:04', 'REQ-4471'],
      ['read', 'Context attached automatically', 'REQ-4471 · Budget line, policy 4.2, your March claim', 'Tue 10:42', 'REQ-4471'],
      ['read', 'Your request was rejected', 'REQ-4438 · No attendee list, so entertainment could not be verified', 'Last Fri', 'REQ-4438'],
      ['read', 'Cleared without review', 'REQ-4402 · Matched rule r4, provisioned the same morning', '2 weeks ago', 'REQ-4402']
    ];
    return page(s, 'Notifications', null,
      '<span style="font-size:13.5px;color:var(--c-mute)">Two need you.</span>' +
      '<div class="toolbar__r"><button class="btn" data-act="markRead">Mark all as read</button></div>',
      '<div class="nlist">' + items.map(function (n) {
        return '<div class="nrow ' + (s.allRead ? 'read' : n[0]) + '" data-open="' + n[4] + '">' +
          '<span class="nrow__d"></span><div class="nrow__b"><div class="nrow__t">' + n[1] + '</div>' +
          '<div class="nrow__m">' + n[2] + '</div></div><span class="nrow__w">' + n[3] + '</span></div>';
      }).join('') + '</div>' +
      note('Five notifications about one request, and every one of them is a fact the old system already knew ' +
        'but never said out loud.'));
  }

  /* ── what needs approval ────────────────────────────── */
  function policy(s) {
    return page(s, 'What needs approval', null,
      '<span style="font-size:13.5px;color:var(--c-mute)">Published to everyone, not buried in an admin screen.</span>',
      table('<tr><th style="width:190px">If you need</th><th style="width:250px">Clears on its own when</th>' +
        '<th style="width:250px">Otherwise it goes to</th><th style="width:140px">Usually takes</th><th>What decides it</th></tr>',
        [['Office supplies', 'On the catalogue, under £150', 'Facilities, then Finance over £500', '5h 40m', 'Cost and catalogue status'],
        ['Software access', 'Internal data, seat under £300', 'IT and security, plus Finance if it is paid', '1d 2h', 'Data tier and seat cost'],
        ['Expense', 'Never, receipts always get read', 'Your manager, plus Finance over £200', '4h 10m', 'Amount and budget line'],
        ['Time off', 'Never, cover is always checked', 'Your manager', '3h 30m', 'Dates and who is covering'],
        ['Something else', 'Never', 'Triage, who names the right owner', '1d', 'A person, not a rule']].map(function (x) {
          return '<tr><td style="color:var(--c-ink);font-weight:500">' + x[0] + '</td><td>' + x[1] + '</td>' +
            '<td>' + x[2] + '</td><td class="t-num">' + x[3] + '</td><td style="color:var(--c-mute)">' + x[4] + '</td></tr>';
        }).join('')) +
      note('A requester who can predict the route stops asking people to chase it. That is the cheapest fix in ' +
        'this entire design.'));
  }

  /* ══ ADMIN ═════════════════════════════════════════════ */
  function adminShell(s, content, title, toolbar) {
    var tabs = '<div class="subtabs">' + ADMIN_TABS.map(function (t) {
      return '<button class="subtab' + (s.screen === t[0] ? ' on' : '') + '" data-go="' + t[0] + '">' + t[1] + '</button>';
    }).join('') + '</div>';
    return shell(s, '<div class="page"><h1 class="page__h">' + title + '</h1>' + tabs +
      (toolbar ? '<div class="toolbar">' + toolbar + '</div>' : '') + content + '</div>', '');
  }

  function exceptions(s) {
    return adminShell(s,
      table('<tr><th style="width:170px">What happened</th><th style="width:130px">Where</th><th>Detail</th>' +
        '<th style="width:330px">What the system already did</th><th style="width:90px"></th></tr>',
        D.exceptions.map(function (e) {
          var tone = e.sev === 'bad' ? 'red' : e.sev === 'warn' ? 'amber' : 'grey';
          return '<tr' + (e.req.indexOf('REQ') === 0 ? ' data-open="' + e.req + '"' : '') + '>' +
            '<td><span class="st st--' + tone + '"><i></i>' + e.kind + '</span></td>' +
            '<td class="t-id">' + e.req + '</td><td>' + esc(e.what) + '</td>' +
            '<td style="color:var(--c-mute)">' + esc(e.act) + '</td>' +
            '<td><button class="btn btn--sm">Open</button></td></tr>';
        }).join(''),
        '<div class="autobar" style="background:var(--c-amber-bg);border-color:#F5D9A8;color:var(--c-amber)">' +
        ic('shield', 'ico--sm') + '<span><b>This screen is the price of automation.</b> If the system routes, ' +
        'escalates, splits and clears things by itself, somebody has to be able to see what it did and answer ' +
        'for it.</span></div>'),
      'Exceptions',
      '<span style="font-size:13.5px;color:var(--c-mute)">Everything the routing rules could not resolve on their own.</span>');
  }

  function analytics(s) {
    return adminShell(s,
      '<div class="stiles">' + D.metrics.map(function (m) {
        return '<div class="stile"><div class="stile__k">' + m.k + '</div>' +
          '<div class="stile__v">' + m.v + '<small>' + m.u + '</small></div>' +
          '<div class="bar"><i class="' + (m.tone === 'warn' ? 'warn' : '') + '" style="width:' + m.bar + '%"></i></div>' +
          '<div class="stile__d">' + m.d + '</div></div>';
      }).join('') + '</div>' +

      '<div style="border:1px solid var(--c-line);border-radius:10px;padding:20px;background:#fff;margin-bottom:20px">' +
      '<div style="display:flex;align-items:baseline;gap:12px;margin-bottom:16px">' +
      '<h2 style="font-size:15px">Time to a decision, by route</h2>' +
      '<span style="font-size:13px;color:var(--c-mute);margin-left:auto">The point is that these separate, not that one number falls</span></div>' +
      D.lead.map(function (l) {
        return '<div style="margin-bottom:14px"><div style="display:flex;justify-content:space-between;margin-bottom:6px">' +
          '<b style="font-size:13.5px">' + l.t + '</b>' +
          '<span style="font-size:13px;color:var(--c-mute)">' + l.v + ' · ' + l.n + ' requests</span></div>' +
          '<div class="bar"><i class="blue" style="width:' + l.pct + '%"></i></div></div>';
      }).join('') +
      '<p class="hint" style="margin-top:14px">Before tiering, all four of these were one number: about two days, sometimes.</p>' +
      '</div>' +

      table('<tr><th>Request type</th><th style="width:100px">Volume</th><th style="width:150px">Cleared on submit</th>' +
        '<th style="width:140px">Forwarded once</th><th style="width:110px">Reversed</th><th>Most common reason for a reject</th></tr>',
        [['Office supplies', 212, '46%', '3%', '1.2%', 'Catalogue equivalent available'],
        ['Software access', 148, '51%', '2%', '0.8%', 'Data tier too high for the role'],
        ['Time off', 96, '0%', '1%', '4.1%', 'Coverage clash in the same week'],
        ['Expense', 84, '0%', '6%', '3.6%', 'Budget line exhausted'],
        ['Something else', 14, '0%', '71%', '0%', 'No owner yet, routed by hand']].map(function (x) {
          return '<tr><td style="color:var(--c-ink);font-weight:500">' + x[0] + '</td><td class="t-num">' + x[1] + '</td>' +
            '<td class="t-num">' + x[2] + '</td><td class="t-num">' + x[3] + '</td><td class="t-num">' + x[4] + '</td>' +
            '<td style="color:var(--c-mute)">' + x[5] + '</td></tr>';
        }).join('')) +
      note('“Something else” is forwarded 71% of the time. That is the taxonomy telling the product team it is ' +
        'out of date, which is exactly what that queue is for.'),
      'Analytics',
      '<span style="font-size:13.5px;color:var(--c-mute)">Last 90 days.</span>');
  }

  function rules(s) {
    return adminShell(s,
      table('<tr><th style="width:80px">Rule</th><th style="width:160px">Type</th><th style="width:280px">When</th>' +
        '<th style="width:200px">Goes to</th><th>Why it exists</th><th style="width:80px"></th></tr>',
        D.rules.map(function (r) {
          return '<tr><td class="t-id">' + r.id + '</td><td>' + T[r.type].name + '</td>' +
            '<td style="font-family:\'IBM Plex Mono\',monospace;font-size:12.5px;color:var(--c-ink-2)">' + esc(r.when) + '</td>' +
            '<td>' + (r.group ? '<b style="color:var(--c-ink)">' + esc(r.route) + '</b>'
              : '<span class="st st--green"><i></i>Clears on submit</span>') + '</td>' +
            '<td style="color:var(--c-mute)">' + esc(r.why) + '</td>' +
            '<td><button class="btn btn--sm" data-act="noop">Edit</button></td></tr>';
        }).join(''),
        '<div class="autobar" style="background:var(--c-blue-bg);border-color:#BFD6FA;color:var(--c-blue)">' +
        ic('file', 'ico--sm') + '<span><b>Every rule carries a written reason.</b> When a requester asks why ' +
        'their chair went to Finance, the answer is a sentence a person wrote, not a line of code nobody can ' +
        'find.</span></div>'),
      'Routing rules',
      '<span style="font-size:13.5px;color:var(--c-mute)">Read top down. First match wins.</span>' +
      '<div class="toolbar__r"><button class="btn btn--primary" data-act="noop">' + ic('plus') + 'New rule</button></div>');
  }

  function types(s) {
    return adminShell(s,
      table('<tr><th>Type</th><th style="width:110px">Questions</th><th style="width:130px">Feed routing</th>' +
        '<th style="width:130px">Feed context</th><th style="width:190px">Default owner</th><th style="width:80px"></th></tr>',
        Object.keys(T).map(function (k) {
          var t = T[k];
          return '<tr><td><span style="color:var(--c-ink);font-weight:500">' + t.name + '</span>' +
            '<span style="display:block;font-size:12.5px;color:var(--c-mute);margin-top:2px">' + t.hint + '</span></td>' +
            '<td class="t-num">' + t.fields.length + '</td>' +
            '<td class="t-num">' + t.fields.filter(function (f) { return f.risk; }).length + '</td>' +
            '<td class="t-num">' + t.fields.filter(function (f) { return f.ctx; }).length + '</td>' +
            '<td>' + (G[t.owner] ? G[t.owner].label : 'Triage') + '</td>' +
            '<td><button class="btn btn--sm" data-act="noop">Edit</button></td></tr>';
        }).join(''),
        '<div class="autobar" style="background:var(--c-blue-bg);border-color:#BFD6FA;color:var(--c-blue)">' +
        ic('list', 'ico--sm') + '<span><b>Every question does one of two jobs.</b> It becomes context an ' +
        'approver reads, or a signal the router uses. A field that does neither gets cut, and that rule is the ' +
        'only thing stopping this growing back into a generic form.</span></div>'),
      'Request types',
      '<span style="font-size:13.5px;color:var(--c-mute)">Five active.</span>' +
      '<div class="toolbar__r"><button class="btn btn--primary" data-act="noop">' + ic('plus') + 'New type</button></div>');
  }

  function groups(s) {
    return adminShell(s,
      table('<tr><th style="width:220px">Group</th><th style="width:150px">Active members</th>' +
        '<th style="width:190px">Target</th><th>Cover</th><th style="width:80px"></th></tr>',
        Object.keys(G).map(function (k) {
          var g = G[k], thin = g.members.length < 2;
          return '<tr><td style="color:var(--c-ink);font-weight:500">' + g.label + '</td>' +
            '<td>' + (thin ? '<span class="st st--amber"><i></i>' + g.members.length + ', single point of failure</span>'
              : '<span class="st st--green"><i></i>' + g.members.length + '</span>') + '</td>' +
            '<td>' + g.sla + '</td>' +
            '<td style="color:var(--c-mute)">' + (thin ? 'No cover set. If they are away, requests stall silently.'
              : 'Arun Rai covered by Priya Devkota until Monday') + '</td>' +
            '<td><button class="btn btn--sm" data-act="noop">Edit</button></td></tr>';
        }).join(''),
        '<div class="autobar" style="background:var(--c-blue-bg);border-color:#BFD6FA;color:var(--c-blue)">' +
        ic('users', 'ico--sm') + '<span><b>Requests route to a group, never to one name.</b> A group with zero ' +
        'active members stops accepting work and redirects to its manager, so a request can never land in an ' +
        'inbox nobody is watching.</span></div>'),
      'Approver groups',
      '<span style="font-size:13.5px;color:var(--c-mute)">One group is a single point of failure.</span>');
  }

  w.TF_SCREENS = {
    ic: ic, me: me, roleLabel: roleLabel, routeFor: routeFor, rowsFor: rowsFor,
    openStep: openStep, canAct: canAct, statusKey: statusKey, STATUS: STATUS,
    NEW_FIELDS: NEW_FIELDS, DOMAIN_USER: DOMAIN_USER, ADMIN_TABS: ADMIN_TABS,
    routeBox: routeBox, dupBox: dupBox, CUR: CUR,
    signin: signin, center: center, rules: rules, cleared: cleared, forwarded: forwarded,
    cover: cover, notifs: notifs, policy: policy, exceptions: exceptions,
    analytics: analytics, types: types, groups: groups
  };
})(window);
