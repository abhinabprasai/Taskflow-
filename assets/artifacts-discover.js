/* Discover board — brief deconstruction, causal chain, actor map,
   research agenda, comparable-domain research, assumptions log. */
(function (w) {
  var F = w.TFB;

  var nodes = [];
  function add(o) { nodes.push(o); return o; }

  /* ── band 1 · the brief, pulled apart ───────────────────── */
  add({
    id: 'brief', x: 0, y: 0, w: 440, chip: 'The brief',
    cap: 'Source material',
    fit: { x: -30, y: -40, w: 1080, h: 760 },
    html: F.frame('The problem, verbatim', 'given',
      '<p style="margin:0 0 12px;font-size:13px;line-height:1.55;color:#2A3341;font-style:italic">' +
      '“Approvers are missing context when reviewing requests — they often approve or reject without ' +
      'understanding the full picture, leading to reversed decisions and requester frustration. The team ' +
      'has also noticed that approval turnaround time varies a lot depending on the kind of request being ' +
      'submitted, and requesters have complained that it\'s sometimes unclear who is reviewing their request.”</p>' +
      '<div style="border-top:1px solid #DCE3EC;padding-top:12px">' +
      F.list([
        { k: 'A', v: '<b>Context</b> — decisions made without the full picture, then reversed.' },
        { k: 'B', v: '<b>Turnaround</b> — varies a lot by kind of request.' },
        { k: 'C', v: '<b>Ownership</b> — requesters can\'t tell who is reviewing.' }
      ]) + '</div>' +
      '<p style="margin:12px 0 0;font-size:11.5px;color:#5A6577">Two roles named: Requester, Approver. ' +
      'Four request types named: expense, software access, time-off, office supplies.</p>')
  });

  add({ id: 'lblStated', x: 500, y: -34, w: 230, cap: 'Stated' });
  [
    ['Two roles', 'Requester and Approver — the brief\'s own model of who is involved.'],
    ['Four request types', 'Expense, software access, time-off, office supplies. Very different objects.'],
    ['Decisions get reversed', 'Something surfaces after approval that should have surfaced before it.'],
    ['Turnaround varies', 'By kind of request — explicitly called out as a symptom.'],
    ['Reviewer is invisible', 'Requesters have complained they can\'t tell who has it.']
  ].forEach(function (s, i) {
    add({ id: 'st' + i, x: 500, y: i * 132, w: 230, rot: i % 2 ? -.5 : .6, html: F.note('grey', s[0], s[1]) });
  });

  add({ id: 'lblImplied', x: 780, y: -34, w: 250, cap: 'Implied' });
  [
    ['Cost lands late', 'A reversal means the price of a bad call is paid <b>after</b> approval. That is rework, not delay.'],
    ['Types aren\'t equal', 'Risk, complexity and required expertise differ per type — so equal treatment is the flaw.'],
    ['Routing may be unstable', 'A delegate can pick a request up. If nobody tells the requester, “who has it” has no stable answer.'],
    ['One form, one step', 'A single generic form feeding a single generic approval step would produce all three symptoms.']
  ].forEach(function (s, i) {
    add({ id: 'im' + i, x: 780, y: i * 168, w: 250, rot: i % 2 ? .7 : -.6, html: F.note('amber', s[0], s[1]) });
  });

  /* ── band 2 · causal chain ──────────────────────────────── */
  add({
    id: 'k0', x: 1180, y: 250, w: 210, chip: 'Causal chain',
    cap: 'The three symptoms share one cause',
    fit: { x: 1150, y: 170, w: 1180, h: 560 },
    html: F.node('start', 'Context is missing at intake', 'root')
  });
  add({ id: 'k1', x: 1490, y: 90, w: 200, html: F.node('', 'Approver chases the requester', 'path 1') });
  add({ id: 'k2', x: 1490, y: 430, w: 200, html: F.node('', 'Approver decides on a guess', 'path 2') });
  add({ id: 'k3', x: 1790, y: 90, w: 200, html: F.node('dec', 'Turnaround stretches', 'symptom b') });
  add({ id: 'k4', x: 1790, y: 430, w: 200, html: F.node('stop', 'Decision gets reversed', 'symptom a') });
  add({
    id: 'k5', x: 2090, y: 250, w: 210,
    html: F.node('stop', 'Requester can\'t tell who has it, or why it changed', 'symptom c')
  });

  /* ── band 3 · actor map ─────────────────────────────────── */
  add({
    id: 'who', x: 0, y: 900, w: 240, chip: 'Actor map',
    cap: 'Who is actually involved',
    fit: { x: -30, y: 830, w: 1420, h: 640 },
    html: F.card('<div style="font-size:13px;font-weight:600;margin-bottom:6px">Requester</div>' +
      '<p style="margin:0;font-size:12px;line-height:1.45;color:#5A6577">Any employee. Submits reactively, ' +
      'as friction shows up in their real work.</p>')
  });

  [
    ['Expense reimbursement', 'amount, receipt, budget line'],
    ['Software access', 'tool, data tier, seat cost'],
    ['Time off', 'dates, team coverage'],
    ['Office supplies', 'item, cost, delivery site']
  ].forEach(function (t, i) {
    add({ id: 'rt' + i, x: 330, y: 900 + i * 116, w: 220, html: F.node('', t[0], t[1]) });
  });

  [
    ['Finance / budget owner', 'expense, high-cost supplies'],
    ['IT / security owner', 'software access'],
    ['Direct manager', 'time-off, first-line'],
    ['Facilities / office admin', 'physical supplies']
  ].forEach(function (t, i) {
    add({ id: 'ar' + i, x: 700, y: 890 + i * 116, w: 230, html: F.node('sys', t[0], t[1]) });
  });

  add({
    id: 'sup', x: 1060, y: 862, w: 300,
    cap: 'Also in the room',
    html: F.card(F.list([
      { k: '↺', v: '<b>Delegate approver</b> — covers when the primary is out. Implied by “unclear who is reviewing”.' },
      { k: '↑', v: '<b>Second-level approver</b> — kicks in above a threshold. Implied by “reversed decisions”.' },
      { k: '⚙', v: '<b>Workflow admin</b> — owns the routing rules. Not user-facing in this brief, but someone answers for “why did it go there”.' }
    ]))
  });

  add({
    id: 'split', x: 1060, y: 1210, w: 300,
    html: F.note('violet', 'The load-bearing decision',
      '“Approver” is four roles with four levels of default context and four kinds of bandwidth. ' +
      'That one split explains symptom A <b>and</b> symptom B — no second root cause required.')
  });

  /* ── band 4 · research ──────────────────────────────────── */
  add({
    id: 'agenda', x: 0, y: 1600, w: 440, chip: 'Research agenda',
    cap: 'What I\'d ask real users',
    html: F.frame('Primary research I would run', 'not run — fictional users',
      F.list([
        { k: '01', v: 'What does “context” consist of, per request type?' },
        { k: '02', v: 'Does approval fork by type, or is it always the direct manager?' },
        { k: '03', v: 'Is it ever multi-step above a threshold?' },
        { k: '04', v: 'What does “reversed” mean operationally — appeal, resubmission, override?' },
        { k: '05', v: 'Does a delegate take over without the requester being told?' },
        { k: '06', v: 'Do approvers batch at a set time, or work interrupt-driven?' }
      ]) +
      '<p style="margin:12px 0 0;font-size:11.5px;line-height:1.5;color:#5A6577;border-top:1px solid #DCE3EC;padding-top:10px">' +
      'Unanswerable in a fictional brief. Carried forward as explicit assumptions instead of silent ones.</p>')
  });

  add({
    id: 'secondary', x: 520, y: 1600, w: 560, chip: 'Category research',
    cap: 'Comparable-domain research',
    html: F.frame('How the category describes this same failure', 'secondary · cited',
      '<table class="ptbl"><thead><tr><th style="width:31%">Finding</th><th>So what</th><th style="width:22%">Source</th></tr></thead><tbody>' +
      '<tr><td><b>Missing context is the root cause</b></td><td>Requests arrive without the purchase order, budget line or manager note the approver needs to decide.</td><td>' + F.tags(['jetadmin|blue', 'screendragon|blue']) + '</td></tr>' +
      '<tr><td><b>Ownership is its own failure mode</b></td><td>“Who owns this / where is it stuck” is named separately from missing context — visibility is not a subset of context.</td><td>' + F.tags(['kdan|blue', 'altaflow|blue']) + '</td></tr>' +
      '<tr><td><b>Scrutiny should follow risk</b></td><td>Effective systems tie routing and review depth to risk or value tiers, not to category.</td><td>' + F.tags(['altaflow|blue']) + '</td></tr>' +
      '<tr><td><b>Auto-clear the routine</b></td><td>For software access: clear low-risk policy-matching requests automatically, reserve humans for exceptions.</td><td>' + F.tags(['serval|blue']) + '</td></tr>' +
      '<tr><td><b>Instrument before redesigning</b></td><td>Measure lead time, handoffs and rejection reasons first, so “faster” has a baseline.</td><td>' + F.tags(['productive|blue']) + '</td></tr>' +
      '</tbody></table>')
  });

  add({
    id: 'reframe', x: 1160, y: 1600, w: 300,
    html: F.note('green', 'The reframe',
      'Turnaround <b>should</b> vary by request type. Variation is only a defect when it\'s accidental — ' +
      'when a $10 desk lamp waits as long as a $2,000 laptop because both took the same one-size path.')
  });

  add({
    id: 'assumptions', x: 1540, y: 1600, w: 520, chip: 'Assumptions',
    cap: 'Logged, not hidden',
    html: F.frame('Working assumptions', 'revisit if new info appears',
      F.list([
        { k: '01', v: 'Approval is single- or multi-step depending on type and value.' },
        { k: '02', v: '“Reversed” = approved, then overturned when something surfaces later — budget conflict, policy breach, coverage clash.' },
        { k: '03', v: 'Requesters see a status today, but not a named reviewer or an ETA.' },
        { k: '04', v: 'Org profile: 200–2,000 people, multiple departments, hybrid — the brief mixes digital and physical-office requests.' },
        { k: '05', v: 'TaskFlow already exists. This is a redesign, not a blank slate — the brief describes a problem “the team has noticed”.' },
        { k: '06', v: 'Approvers are generalists doing this between other work, not full-time reviewers. Context-switching cost is real.' }
      ]))
  });

  /* ── links ──────────────────────────────────────────────── */
  var links = [
    { from: 'brief', to: 'st2', tone: 'soft', dash: true, arrow: false },
    { from: 'st2', to: 'im0', label: 'implies', tone: 'soft' },
    { from: 'st3', to: 'im1', label: 'implies', tone: 'soft' },
    { from: 'st4', to: 'im2', label: 'implies', tone: 'soft' },

    { from: 'k0', to: 'k1', label: 'either', fromSide: 'r', toSide: 'l' },
    { from: 'k0', to: 'k2', label: 'or', fromSide: 'r', toSide: 'l' },
    { from: 'k1', to: 'k3', fromSide: 'r', toSide: 'l' },
    { from: 'k2', to: 'k4', fromSide: 'r', toSide: 'l', tone: 'accent' },
    { from: 'k3', to: 'k5', fromSide: 'r', toSide: 'l' },
    { from: 'k4', to: 'k5', fromSide: 'r', toSide: 'l', tone: 'accent' },

    { from: 'who', to: 'rt0', fromSide: 'r', toSide: 'l', tone: 'soft' },
    { from: 'who', to: 'rt1', fromSide: 'r', toSide: 'l', tone: 'soft' },
    { from: 'who', to: 'rt2', fromSide: 'r', toSide: 'l', tone: 'soft' },
    { from: 'who', to: 'rt3', fromSide: 'r', toSide: 'l', tone: 'soft' },
    { from: 'rt0', to: 'ar0', fromSide: 'r', toSide: 'l' },
    { from: 'rt0', to: 'ar2', fromSide: 'r', toSide: 'l', dash: true, label: 'under limit' },
    { from: 'rt1', to: 'ar1', fromSide: 'r', toSide: 'l' },
    { from: 'rt2', to: 'ar2', fromSide: 'r', toSide: 'l' },
    { from: 'rt3', to: 'ar3', fromSide: 'r', toSide: 'l' },
    { from: 'rt3', to: 'ar0', fromSide: 'r', toSide: 'l', dash: true, label: 'over limit' },
    { from: 'ar1', to: 'sup', fromSide: 'r', toSide: 'l', tone: 'soft', dash: true }
  ];

  w.TFBoard.register('discover', { pad: 110, nodes: nodes, links: links });
})(window);
