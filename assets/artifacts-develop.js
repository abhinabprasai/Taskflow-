/* Develop board — to-be flow (swimlane), risk-tier model, adaptive intake,
   sitemap, data model. Every artifact here answers one of the 4 principles. */
(function (w) {
  var F = w.TFB;
  var nodes = [], links = [];
  function add(o) { nodes.push(o); return o; }
  function link(from, to, o) { var l = o || {}; l.from = from; l.to = to; links.push(l); }

  /* ═══ 1 · TO-BE FLOW ════════════════════════════════════ */

  // lanes first so they sit behind everything
  add({ id: 'laneA', x: -90, y: 0, w: 3180, h: 170, cls: 'a--lane', html: '<div class="laneband"><span>Requester</span></div>' });
  add({ id: 'laneB', x: -90, y: 182, w: 3180, h: 412, cls: 'a--lane', html: '<div class="laneband laneband--sys"><span>TaskFlow · system</span></div>' });
  add({ id: 'laneC', x: -90, y: 606, w: 3180, h: 236, cls: 'a--lane', html: '<div class="laneband laneband--app"><span>Approver</span></div>' });

  // requester lane
  add({
    id: 'r1', x: 0, y: 46, w: 180, chip: 'To-be flow',
    fit: { x: -120, y: -70, w: 3240, h: 990 },
    html: F.node('start', 'Starts a request', 'entry')
  });
  add({ id: 'r2', x: 230, y: 46, w: 180, html: F.node('', 'Picks the request type', '1 of 4') });
  add({ id: 'r3', x: 690, y: 40, w: 200, html: F.node('', 'Answers that type\'s questions', 'sees route + typical time live') });
  add({ id: 'r4', x: 2070, y: 40, w: 190, html: F.node('dec', 'Answers the one missing thing', 'only on “ask for one thing”') });
  add({ id: 'r5', x: 2790, y: 40, w: 200, html: F.node('auto', 'Sees the decision, the reason, and who made it', 'closed') });

  // system lane
  add({ id: 's1', x: 460, y: 320, w: 180, html: F.node('sys', 'Loads that type\'s question set', 'adaptive intake') });
  add({ id: 's2', x: 900, y: 314, w: 190, html: F.node('dec', 'Completeness gate', 'names the missing field') });
  add({ id: 's3', x: 1150, y: 314, w: 190, html: F.node('dec', 'Scores risk from the answers', 'amount · data tier · coverage · policy') });
  add({ id: 't0', x: 1400, y: 200, w: 190, html: F.node('auto', 'Tier 0 · auto-clear', 'policy match, low risk') });
  add({ id: 't1', x: 1400, y: 320, w: 190, html: F.node('sys', 'Tier 1 · one approver', 'standard') });
  add({ id: 't2', x: 1400, y: 450, w: 190, html: F.node('sys', 'Tier 2 · chain of two', 'over threshold or off-policy') });
  add({ id: 'z0', x: 1660, y: 200, w: 200, html: F.node('auto', 'Logged, owner notified, reversible for 24h', 'no human wait') });
  add({ id: 's4', x: 1660, y: 380, w: 200, html: F.node('sys', 'Assigns a named owner, or their delegate if out', 'publishes owner + ETA') });
  add({ id: 's5', x: 2560, y: 314, w: 200, html: F.node('sys', 'Writes the decision and its reason to the timeline', 'audit trail') });
  add({ id: 's6', x: 2560, y: 452, w: 200, html: F.node('stop', 'A reversal opens a challenge against the recorded reason', 'no silent overwrite') });

  // approver lane
  add({ id: 'a1', x: 1900, y: 650, w: 200, html: F.node('', 'Opens with the context pack', 'budget line · policy · history') });
  add({ id: 'a2', x: 2160, y: 656, w: 170, html: F.node('dec', 'Decides', 'three outcomes') });
  add({ id: 'o1', x: 2390, y: 620, w: 170, html: F.node('auto', 'Approve', 'reason optional') });
  add({ id: 'o2', x: 2390, y: 700, w: 170, html: F.node('stop', 'Reject', 'reason required') });
  add({ id: 'o3', x: 2390, y: 780, w: 170, html: F.node('dec', 'Ask for one thing', 'clock annotated, not reset') });

  link('r1', 'r2', { fromSide: 'r', toSide: 'l' });
  link('r2', 's1', { fromSide: 'b', toSide: 't' });
  link('s1', 'r3', { fromSide: 't', toSide: 'b' });
  link('r3', 's2', { fromSide: 'b', toSide: 't', label: 'submit' });
  link('s2', 'r3', { fromSide: 't', toSide: 'r', dash: true, label: 'missing field', tone: 'accent' });
  link('s2', 's3', { fromSide: 'r', toSide: 'l', label: 'complete' });
  link('s3', 't0', { fromSide: 'r', toSide: 'l' });
  link('s3', 't1', { fromSide: 'r', toSide: 'l' });
  link('s3', 't2', { fromSide: 'r', toSide: 'l' });
  link('t0', 'z0', { fromSide: 'r', toSide: 'l' });
  link('t1', 's4', { fromSide: 'r', toSide: 'l' });
  link('t2', 's4', { fromSide: 'r', toSide: 'l' });
  link('z0', 'r5', { fromSide: 't', toSide: 'l', tone: 'soft', dash: true, label: 'no human touched it' });
  link('s4', 'a1', { fromSide: 'b', toSide: 'l' });
  link('a1', 'a2', { fromSide: 'r', toSide: 'l' });
  link('a2', 'o1', { fromSide: 'r', toSide: 'l' });
  link('a2', 'o2', { fromSide: 'r', toSide: 'l' });
  link('a2', 'o3', { fromSide: 'r', toSide: 'l' });
  link('o3', 'r4', { fromSide: 'r', toSide: 'b', dash: true, tone: 'accent', label: 'one question, on the request' });
  link('r4', 'a1', { fromSide: 'l', toSide: 't', dash: true, tone: 'accent' });
  link('o1', 's5', { fromSide: 'r', toSide: 'b' });
  link('o2', 's5', { fromSide: 'r', toSide: 'b' });
  link('s5', 'r5', { fromSide: 't', toSide: 'b' });
  link('s5', 's6', { fromSide: 'b', toSide: 't', dash: true, tone: 'soft', label: 'if challenged' });

  add({
    id: 'flowKey', x: -90, y: 900, w: 620,
    html: F.card(
      '<div class="legend">' +
      '<span><i style="background:#F5F8FC;border:1px solid #B9C6D8"></i>step</span>' +
      '<span><i style="background:#FFF8EA;border:1px solid #D9B25F"></i>decision</span>' +
      '<span><i style="background:#F1F1FE;border:1px solid #A9B0F0"></i>system</span>' +
      '<span><i style="background:#EAFAF3;border:1px solid #7FCFAE"></i>resolves</span>' +
      '<span><i style="background:#FDF0EC;border:1px solid #E0A093"></i>needs a reason</span>' +
      '</div>' +
      '<p style="margin:11px 0 0;font-size:12px;line-height:1.5;color:#3A4553">' +
      'Two edges carry most of the value. The dashed <b>“missing field”</b> return happens before submit, ' +
      'so the approver never inherits an incomplete request. The dashed <b>“ask for one thing”</b> return ' +
      'happens after, and is the only path that pauses an approver\'s clock — which is what makes it ' +
      'safe to measure them on it.</p>')
  });

  add({
    id: 'flowNote', x: 600, y: 900, w: 300,
    html: F.note('violet', 'What changed, in one line',
      'The old flow had one form and one decision point. This one has a question set per type, ' +
      'a scoring step, three routes, and three outcomes — and the requester can see all of it.')
  });

  /* ═══ 2 · RISK TIERS ════════════════════════════════════ */
  add({
    id: 'tiers', x: 980, y: 900, w: 780, chip: 'Risk tiers',
    cap: 'Routing model · principle 03',
    html: F.frame('Three tiers, derived from answers — not from the category label', 'routing',
      '<table class="ptbl"><thead><tr>' +
      '<th style="width:15%">Tier</th><th style="width:29%">Trigger</th><th style="width:20%">Who sees it</th>' +
      '<th style="width:17%">Target</th><th>Example</th></tr></thead><tbody>' +
      '<tr><td>' + F.tags(['tier 0|green']) + '<b>Auto-clear</b></td>' +
      '<td>Matches a standing policy and scores low on every risk input.</td>' +
      '<td>Nobody. The owner is notified, not asked.</td><td>Instant · reversible 24h</td>' +
      '<td>A standard Figma seat for a designer who already has the role.</td></tr>' +
      '<tr><td>' + F.tags(['tier 1|amber']) + '<b>One approver</b></td>' +
      '<td>Inside policy, but carries cost, data or coverage risk.</td>' +
      '<td>One named domain owner.</td><td>Median for this tier</td>' +
      '<td>A £220 chair against a department budget with room in it.</td></tr>' +
      '<tr><td>' + F.tags(['tier 2|rose']) + '<b>Chain of two</b></td>' +
      '<td>Over a threshold, off-policy, or touches restricted data.</td>' +
      '<td>Manager, then the domain owner — as a visible 1-of-2, 2-of-2.</td><td>Per step</td>' +
      '<td>A $2,000 laptop, or access to a customer-data tool.</td></tr>' +
      '</tbody></table>' +
      '<p style="margin:12px 0 0;padding-top:11px;border-top:1px solid #DCE3EC;font-size:11.5px;line-height:1.55;color:#5A6577">' +
      '<b>Why this fixes problem B.</b> Turnaround was always going to vary. Tiering makes the variation ' +
      'intentional and legible: a tier-0 request resolving in seconds and a tier-2 taking two days are both ' +
      'correct, and the requester was told which one they were getting at submit time.</p>')
  });

  add({
    id: 'guard', x: 1820, y: 900, w: 290,
    html: F.note('rose', 'The honest caveat',
      'Tier 0 is only safe if the policy behind it is real and maintained. If an org can\'t state its own ' +
      'standing limits, auto-clear becomes an unowned liability — ship tiers 1 and 2 first and earn tier 0.')
  });

  /* ═══ 3 · ADAPTIVE INTAKE ═══════════════════════════════ */
  function qset(title, tag, rows) {
    return '<div style="padding:0 0 6px"><div style="font-size:12.5px;font-weight:600;margin-bottom:2px">' + title + '</div>' +
      '<div style="margin-bottom:8px">' + F.tags([tag]) + '</div>' +
      '<table class="ptbl"><tbody>' + rows.map(function (r) {
        return '<tr><td style="width:56%">' + r[0] + '</td><td style="text-align:right">' + F.tags([r[1]]) + '</td></tr>';
      }).join('') + '</tbody></table></div>';
  }

  add({
    id: 'intake', x: 980, y: 1330, w: 820, chip: 'Adaptive intake',
    cap: 'Principle 01 · context, calibrated',
    html: F.frame('One question set per request type', 'every field earns its place',
      '<p style="margin:0 0 14px;font-size:12px;line-height:1.55;color:#3A4553">' +
      'Each field does one of two jobs: it becomes <b>context</b> the approver reads, or it becomes a ' +
      '<b>risk input</b> the router scores. A field that does neither gets cut.</p>' +
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:18px 26px">' +
      qset('Expense reimbursement', 'finance|amber', [
        ['Amount and currency', 'risk|violet'], ['Budget line', 'both|green'],
        ['Receipt', 'context|blue'], ['What it was for', 'context|blue'],
        ['Already approved verbally by', 'context|blue']
      ]) +
      qset('Software access', 'it / security|violet', [
        ['Tool and plan', 'both|green'], ['Data sensitivity tier', 'risk|violet'],
        ['Seat cost, monthly', 'risk|violet'], ['Who else on the team has it', 'context|blue'],
        ['Access needed until', 'context|blue']
      ]) +
      qset('Time off', 'manager|blue', [
        ['Dates and type', 'both|green'], ['Team coverage clash', 'risk|violet'],
        ['Handover note', 'context|blue'], ['Balance remaining', 'context|blue']
      ]) +
      qset('Office supplies', 'facilities|green', [
        ['Item and cost', 'both|green'], ['Delivery site', 'context|blue'],
        ['Standing catalogue item?', 'risk|violet'], ['Prior claim for the same item', 'context|blue']
      ]) +
      '</div>' +
      '<p style="margin:14px 0 0;padding-top:11px;border-top:1px solid #DCE3EC;font-size:11.5px;line-height:1.55;color:#5A6577">' +
      '<b>The trade Maya makes.</b> She answers four or five type-specific questions instead of a generic ' +
      'three. In return the form tells her, before she submits, who it goes to and roughly how long that ' +
      'path takes. That exchange is the riskiest assumption in this design and the first thing I would test.</p>')
  });

  /* ═══ 4 · SITEMAP ═══════════════════════════════════════ */
  add({
    id: 'sm0', x: 0, y: 1780, w: 170, chip: 'Sitemap',
    cap: 'Screens implied by the flow',
    fit: { x: -40, y: 1330, w: 900, h: 1180 },
    html: F.node('start', 'TaskFlow', 'signed in')
  });
  add({ id: 'smR', x: 240, y: 1500, w: 180, html: F.node('', 'Requester', 'every employee') });
  add({ id: 'smA', x: 240, y: 1780, w: 180, html: F.node('sys', 'Approver', '4 role variants') });
  add({ id: 'smD', x: 240, y: 2100, w: 180, html: F.node('dec', 'Admin', 'owns the rules') });

  [
    ['My requests', 'status, owner, ETA per row'],
    ['New request', 'type → adaptive questions → route preview'],
    ['Request detail', 'chain, timeline, reason, ask-for-info'],
    ['Notifications', 'owner changed, info needed, decided']
  ].forEach(function (t, i) {
    add({ id: 'smr' + i, x: 520, y: 1400 + i * 92, w: 230, html: F.node('', t[0], t[1]) });
  });

  [
    ['Review queue', 'grouped by tier, sorted by clock'],
    ['Review', 'context pack + decide with a reason'],
    ['Auto-cleared', 'what tier 0 did on my behalf'],
    ['Cover for me', 'delegation, dated, visible to requesters']
  ].forEach(function (t, i) {
    add({ id: 'sma' + i, x: 520, y: 1790 + i * 92, w: 230, html: F.node('sys', t[0], t[1]) });
  });

  [
    ['Request types', 'the question sets themselves'],
    ['Routing & risk rules', 'thresholds, policy matches, tiers'],
    ['Approver roles', 'who owns which domain'],
    ['Analytics', 'lead time by tier, reversals, info-request rate']
  ].forEach(function (t, i) {
    add({ id: 'smd' + i, x: 520, y: 2180 + i * 92, w: 230, html: F.node('dec', t[0], t[1]) });
  });

  ['smR', 'smA', 'smD'].forEach(function (b) { link('sm0', b, { fromSide: 'r', toSide: 'l', tone: 'soft' }); });
  [0, 1, 2, 3].forEach(function (i) {
    link('smR', 'smr' + i, { fromSide: 'r', toSide: 'l', tone: 'soft' });
    link('smA', 'sma' + i, { fromSide: 'r', toSide: 'l', tone: 'soft' });
    link('smD', 'smd' + i, { fromSide: 'r', toSide: 'l', tone: 'soft' });
  });

  add({
    id: 'smNote', x: 0, y: 1980, w: 200,
    html: F.note('grey', 'Three new screens',
      '“Auto-cleared”, “Cover for me” and the admin rule screens don\'t exist today. They are the cost of ' +
      'tiering — someone has to be able to see and own it.')
  });

  /* ═══ 5 · DATA MODEL ════════════════════════════════════ */
  function ent(name, note, kind, fields) {
    return '<div class="ent' + (kind ? ' ent--' + kind : '') + '">' +
      '<div class="ent__h"><span>' + name + '</span>' + (note ? '<em>' + note + '</em>' : '') + '</div><ul>' +
      fields.map(function (f) {
        return '<li' + (f[2] ? ' class="pk"' : '') + '><span>' + f[0] + '</span><i>' + f[1] + '</i></li>';
      }).join('') + '</ul></div>';
  }

  add({
    id: 'eUser', x: 1900, y: 1400, w: 250, chip: 'Data model',
    cap: 'What has to exist for the flow to be true',
    fit: { x: 1850, y: 1330, w: 1180, h: 1250 },
    html: ent('User', '', '', [
      ['id', 'pk', 1], ['name, email', 'text'], ['department', 'ref'],
      ['manager_id', 'fk → User'], ['approver_domains', 'set'], ['out_of_office', 'range']
    ])
  });
  add({
    id: 'eDeleg', x: 1900, y: 1630, w: 250,
    html: ent('Delegation', 'new', 'new', [
      ['id', 'pk', 1], ['from_user_id', 'fk → User'], ['to_user_id', 'fk → User'],
      ['starts_at, ends_at', 'range'], ['domain_scope', 'set']
    ])
  });
  add({
    id: 'eType', x: 1900, y: 1850, w: 250,
    html: ent('RequestType', '', '', [
      ['id', 'pk', 1], ['name', 'text'], ['owner_domain', 'enum'], ['is_active', 'bool']
    ])
  });
  add({
    id: 'eField', x: 1900, y: 2030, w: 250,
    html: ent('FieldDef', 'new', 'new', [
      ['id', 'pk', 1], ['type_id', 'fk → RequestType'], ['label, input_kind', 'text'],
      ['required', 'bool'], ['feeds_context', 'bool'], ['feeds_risk', 'bool']
    ])
  });
  add({
    id: 'eRule', x: 1900, y: 2290, w: 250,
    html: ent('RiskRule', 'new', 'new', [
      ['id', 'pk', 1], ['type_id', 'fk → RequestType'], ['expression', 'text'],
      ['resulting_tier', 'enum 0–2'], ['rationale', 'text']
    ])
  });

  add({
    id: 'eReq', x: 2230, y: 1400, w: 260,
    html: ent('Request', 'core', 'core', [
      ['id', 'pk', 1], ['requester_id', 'fk → User'], ['type_id', 'fk → RequestType'],
      ['status', 'enum'], ['risk_tier', 'enum 0–2'], ['submitted_at', 'ts'],
      ['target_decision_at', 'ts'], ['current_step_id', 'fk']
    ])
  });
  add({
    id: 'eVal', x: 2230, y: 1700, w: 260,
    html: ent('FieldValue', '', '', [
      ['request_id', 'fk → Request', 1], ['field_id', 'fk → FieldDef', 1], ['value', 'json']
    ])
  });
  add({
    id: 'eCtx', x: 2230, y: 1850, w: 260,
    html: ent('ContextItem', 'new', 'new', [
      ['id', 'pk', 1], ['request_id', 'fk → Request'],
      ['kind', 'budget | policy | history | file'], ['source_ref', 'text'], ['summary', 'text']
    ])
  });
  add({
    id: 'eAudit', x: 2230, y: 2090, w: 260,
    html: ent('AuditEvent', '', '', [
      ['id', 'pk', 1], ['request_id', 'fk → Request'], ['actor_id', 'fk → User'],
      ['kind', 'enum'], ['payload', 'json'], ['at', 'ts']
    ])
  });

  add({
    id: 'eChain', x: 2570, y: 1400, w: 260,
    html: ent('ApprovalChain', '', '', [
      ['id', 'pk', 1], ['request_id', 'fk → Request'], ['tier', 'enum 0–2'], ['step_count', 'int']
    ])
  });
  add({
    id: 'eStep', x: 2570, y: 1590, w: 260,
    html: ent('ApprovalStep', 'core', 'core', [
      ['id', 'pk', 1], ['chain_id', 'fk → ApprovalChain'], ['seq', 'int'],
      ['assignee_id', 'fk → User'], ['acting_for_id', 'fk → User · delegate'],
      ['state', 'enum'], ['due_at', 'ts'], ['clock_paused_ms', 'int']
    ])
  });
  add({
    id: 'eDec', x: 2570, y: 1900, w: 260,
    html: ent('Decision', 'core', 'core', [
      ['id', 'pk', 1], ['step_id', 'fk → ApprovalStep'],
      ['outcome', 'approve | reject | info'], ['reason', 'text · required on reject'],
      ['decided_at', 'ts']
    ])
  });
  add({
    id: 'eInfo', x: 2570, y: 2120, w: 260,
    html: ent('InfoRequest', 'new', 'new', [
      ['id', 'pk', 1], ['step_id', 'fk → ApprovalStep'], ['question', 'text'],
      ['answer', 'text'], ['asked_at, answered_at', 'ts']
    ])
  });
  add({
    id: 'eChal', x: 2570, y: 2330, w: 260,
    html: ent('Challenge', 'new', 'new', [
      ['id', 'pk', 1], ['decision_id', 'fk → Decision'], ['raised_by_id', 'fk → User'],
      ['grounds', 'text'], ['outcome', 'upheld | overturned']
    ])
  });

  link('eUser', 'eDeleg', { fromSide: 'b', toSide: 't', label: '1—N', tone: 'soft' });
  link('eType', 'eField', { fromSide: 'b', toSide: 't', label: '1—N', tone: 'soft' });
  link('eType', 'eRule', { fromSide: 'b', toSide: 'l', label: '1—N', tone: 'soft' });
  link('eType', 'eReq', { fromSide: 'r', toSide: 'l', label: '1—N' });
  link('eUser', 'eReq', { fromSide: 'r', toSide: 'l', label: '1—N' });
  link('eReq', 'eVal', { fromSide: 'b', toSide: 't', label: '1—N', tone: 'soft' });
  link('eReq', 'eCtx', { fromSide: 'b', toSide: 'l', label: '1—N', tone: 'soft' });
  link('eReq', 'eChain', { fromSide: 'r', toSide: 'l', label: '1—1', tone: 'accent' });
  link('eChain', 'eStep', { fromSide: 'b', toSide: 't', label: '1—N', tone: 'accent' });
  link('eStep', 'eDec', { fromSide: 'b', toSide: 't', label: '1—1', tone: 'accent' });
  link('eStep', 'eInfo', { fromSide: 'b', toSide: 'l', label: '1—N', tone: 'soft' });
  link('eDec', 'eChal', { fromSide: 'b', toSide: 'l', label: '0—N', tone: 'soft' });
  link('eReq', 'eAudit', { fromSide: 'b', toSide: 't', label: '1—N', tone: 'soft' });

  add({
    id: 'erdKey', x: 1900, y: 2530, w: 560,
    html: F.card(
      '<div class="legend">' +
      '<span><i style="background:#1B222C"></i>existing shape</span>' +
      '<span><i style="background:#5D6AE8"></i>core to the fix</span>' +
      '<span><i style="background:#1F8F68"></i>new table</span>' +
      '</div>' +
      '<p style="margin:11px 0 0;font-size:12px;line-height:1.55;color:#3A4553">' +
      'Five tables are new, and each one exists because a principle demanded it. <b>FieldDef</b> and ' +
      '<b>RiskRule</b> make intake and routing configurable instead of hard-coded. <b>ContextItem</b> is the ' +
      'context pack. <b>InfoRequest</b> makes “ask for one thing” a record rather than a Slack message. ' +
      '<b>Challenge</b> turns a reversal into an event with grounds attached — which is the only way ' +
      'reversal rate becomes a metric instead of a rumour.</p>')
  });

  w.TFBoard.register('develop', {
    pad: 120,
    home: { x: -110, y: -60, w: 1080, h: 640 },
    nodes: nodes,
    links: links
  });
})(window);
