/* ============================================================
   Develop board.
   Everything sits on one grid: 330px column pitch, fixed node
   heights, lane bands sized to hold their rows. Nothing is
   positioned by eye, so nothing overlaps.
   ============================================================ */
(function (w) {
  var F = w.TFB;
  var nodes = [], links = [];
  function add(o) { nodes.push(o); return o; }
  function link(from, to, o) { var l = o || {}; l.from = from; l.to = to; links.push(l); }

  /* ── grid ─────────────────────────────────────────────── */
  var GAP = 330, X0 = 340, NW = 240;
  function C(i) { return X0 + i * GAP; }
  var LANE_X = -60, LANE_W = C(16) + NW + 220;

  /* lane bands: [key, y, h, tint, label, isSub] */
  var LANES = [
    ['lnA', 0, 250, 'a', 'Maya<br>requester'],
    ['lnB', 280, 460, 'b', 'TaskFlow<br>on its own'],
    ['lnC', 760, 520, 'c', 'Routing<br>rules'],
    ['lnD', 1310, 500, 'g', 'Priya<br>reviewing'],
    ['lnE', 1840, 300, 'e', 'After<br>the yes'],
    ['lnF', 2170, 300, 'h', 'When it<br>goes wrong']
  ];
  LANES.forEach(function (l) {
    add({ id: l[0], x: LANE_X, y: l[1], w: LANE_W, h: l[2], cls: 'a--lane', html: F.lane(l[3], l[4]) });
  });

  add({
    id: 'flowTitle', x: LANE_X, y: -78, w: 460, h: 40, noclip: true,
    chip: 'Flow · intake',
    fit: { x: LANE_X - 40, y: -140, w: 2450, h: 1500 },
    html: F.chip('TaskFlow · request to delivered · high level user flow')
  });

  /* ── Lane A · Maya ────────────────────────────────────── */
  var AY = 76, AH = 100;
  add({ id: 'a1', x: C(0), y: AY, w: NW, h: AH, html: F.fnode('Opens Requests Center', 'three of hers are open', 'start') });
  add({ id: 'a2', x: C(1), y: AY, w: NW, h: AH, html: F.fnode('Taps Create new') });
  add({ id: 'a3', x: C(2), y: AY, w: NW, h: AH, html: F.fnode('Picks Office supplies', 'one of five types') });
  add({ id: 'a4', x: C(3), y: AY, w: 260, h: AH, html: F.fnode('Answers the five questions', 'watching the panel on the right') });
  add({ id: 'a5', x: C(4), y: AY, w: NW, h: AH, html: F.fnode('Presses Submit', 'knowing who gets it') });
  add({ id: 'a6', x: C(9), y: AY, w: 250, h: AH, html: F.fnode('Answers the one question', 'in place, no resubmission') });
  add({ id: 'a7', x: C(13), y: AY, w: 250, h: AH, html: F.fnode('Reads the decision and the reason', 'and who made it') });
  add({ id: 'a8', x: C(16), y: AY, w: NW, h: AH, html: F.fnode('Has the chair', 'request closes', 'end') });

  /* ── Lane B · the system ──────────────────────────────── */
  var B1Y = 350, B1H = 104, B2Y = 500, B2H = 180;
  add({ id: 'b1', x: C(1), y: B1Y, w: NW, h: B1H, html: F.fnode('Loads the five request types', null, 'sys') });
  add({ id: 'b2', x: C(2), y: B1Y, w: NW, h: B1H, html: F.fnode('Loads that type’s question set', 'not a generic form', 'sys') });
  add({ id: 'b3', x: C(3), y: B1Y, w: 260, h: B1H, html: F.fnode('Names the owner and the usual time', 'recalculated on every keystroke', 'sys') });
  add({ id: 'b5', x: C(6), y: B1Y, w: 270, h: B1H, html: F.fnode('Attaches budget, policy 4.2 and her March claim', 'the context pack', 'sys') });
  add({ id: 'b7', x: C(8), y: B1Y, w: 250, h: B1H, html: F.fnode('Tells Maya who has it and by when', 'not just “pending”', 'sys') });
  add({ id: 'b8', x: C(12), y: B1Y, w: 250, h: B1H, html: F.fnode('Writes the decision and its reason', 'nothing is overwritten', 'sys') });

  add({ id: 'g1', x: C(4), y: B2Y, w: 230, h: B2H, html: F.fdec('Every required field filled?') });
  add({ id: 'g2', x: C(5), y: B2Y, w: 230, h: B2H, html: F.fdec('Similar request in the last 90 days?') });

  add({
    id: 'spec1', x: C(6) + 20, y: B2Y - 6, w: 250, h: 196,
    html: F.fspec('The five questions', ['What do you need', 'Cost', 'On the standing catalogue', 'Deliver to', 'Why this one'])
  });

  /* ── Lane C · routing ─────────────────────────────────── */
  add({
    id: 'r0', x: C(7), y: 900, w: 240, h: 210,
    chip: 'Flow · routing', fit: { x: C(5) - 60, y: 700, w: 2000, h: 640 },
    html: F.fdec('Which rule matches first?')
  });
  add({ id: 'rA', x: C(8), y: 812, w: 250, h: 108, html: F.fnode('r1 clears it on submit', 'nobody asked, undo for 24h', 'end') });
  add({ id: 'rB', x: C(8), y: 950, w: 250, h: 108, html: F.fnode('r2 assigns one owner', 'Priya, covering for Arun') });
  add({ id: 'rC', x: C(8), y: 1088, w: 250, h: 108, html: F.fnode('r3 opens two steps', 'manager, then Finance') });
  add({
    id: 'spec2', x: C(10), y: 850, w: 280, h: 300,
    html: F.fspec('What the router reads', [
      'Cost, against the £150 and £500 lines',
      'Whether it is a catalogue item',
      'Data tier, for software access',
      'Coverage clash, for time off',
      'Who is out of office today'
    ])
  });

  /* ── Lane D · Priya ───────────────────────────────────── */
  add({ id: 'd1', x: C(8), y: 1386, w: 250, h: 110, html: F.fnode('It lands in her queue', 'sorted by time left, not arrival') });
  add({ id: 'd2', x: C(9), y: 1386, w: 250, h: 110, html: F.fnode('She opens it with the pack attached', 'budget, policy, history, precedent') });
  add({
    id: 'd3', x: C(10), y: 1400, w: 240, h: 200,
    chip: 'Flow · review', fit: { x: C(8) - 60, y: 1300, w: 1700, h: 560 },
    html: F.fdec('Can she decide it right now?')
  });

  var OY = 1350, OH = 104, OG = 122;
  add({ id: 'o1', x: C(11), y: OY, w: 250, h: OH, html: F.fnode('Approves, with a reason') });
  add({ id: 'o2', x: C(11), y: OY + OG, w: 250, h: OH, html: F.fnode('Asks Maya one thing', 'her clock pauses, Maya’s does not', 'warn') });
  add({ id: 'o3', x: C(11), y: OY + OG * 2, w: 250, h: OH, html: F.fnode('Sends it to IT', 'not my queue, reason recorded', 'stop') });
  add({ id: 'o4', x: C(14), y: 1420, w: 240, h: 110, html: F.fnode('Confirms the new price', 'or cancels the order') });

  /* ── Lane E · after the yes ───────────────────────────── */
  add({
    id: 'f1', x: C(12), y: 1912, w: 250, h: 110,
    chip: 'Flow · after the yes', fit: { x: C(11) - 60, y: 1300, w: 1900, h: 1150 },
    html: F.fnode('Facilities raises the order', 'approved is not delivered')
  });
  add({ id: 'f2', x: C(13), y: 1912, w: 250, h: 110, html: F.fnode('Vendor price moves 47%', 'outside the 10% tolerance', 'warn') });
  add({ id: 'f3', x: C(15), y: 1912, w: 240, h: 110, html: F.fnode('Ordered, shipped, delivered', 'each state visible to Maya', 'end') });

  /* ── Lane F · when it goes wrong ──────────────────────── */
  add({ id: 'x1', x: C(9), y: 2242, w: 250, h: 110, html: F.fnode('Nobody acts by the target', 'shared with the lead, then moved', 'stop') });
  add({ id: 'x2', x: C(12), y: 2242, w: 250, h: 110, html: F.fnode('Maya disputes the rejection', 'goes to the approver’s manager', 'stop') });
  add({
    id: 'spec3', x: C(14), y: 2210, w: 280, h: 176,
    html: F.fspec('Caps that stop a loop', [
      'Two forwards, then triage',
      'One dispute per decision',
      'Two escalation hops, then admin'
    ])
  });

  /* ── the flow, wired ──────────────────────────────────── */
  link('a1', 'a2', { fromSide: 'r', toSide: 'l' });
  link('a2', 'b1', { fromSide: 'b', toSide: 't' });
  link('a2', 'a3', { fromSide: 'r', toSide: 'l' });
  link('a3', 'b2', { fromSide: 'b', toSide: 't' });
  link('b2', 'a4', { fromSide: 't', toSide: 'b' });
  link('a4', 'a5', { fromSide: 'r', toSide: 'l' });
  link('a4', 'b3', { fromSide: 'b', toSide: 't', label: 'as she types' });
  link('b3', 'a4', { fromSide: 't', toSide: 'b' });
  link('a5', 'g1', { fromSide: 'b', toSide: 't', label: 'submit' });
  link('g1', 'a5', { fromSide: 't', toSide: 'r', tone: 'no', dash: true, label: 'No, and it says which field' });
  link('g1', 'g2', { fromSide: 'r', toSide: 'l', tone: 'yes', label: 'Yes' });
  link('g2', 'b5', { fromSide: 'r', toSide: 'l' });
  link('b5', 'r0', { fromSide: 'b', toSide: 't' });
  link('r0', 'rA', { fromSide: 'r', toSide: 'l' });
  link('r0', 'rB', { fromSide: 'r', toSide: 'l' });
  link('r0', 'rC', { fromSide: 'r', toSide: 'l' });
  link('rB', 'b7', { fromSide: 't', toSide: 'b' });
  link('rC', 'b7', { fromSide: 't', toSide: 'b' });
  link('rA', 'f1', { fromSide: 'r', toSide: 't', tone: 'soft', dash: true, label: 'straight to ordering' });
  link('b7', 'a6', { fromSide: 't', toSide: 'l', tone: 'soft', dash: true, arrow: false });
  link('b7', 'd1', { fromSide: 'b', toSide: 't' });
  link('d1', 'd2', { fromSide: 'r', toSide: 'l' });
  link('d2', 'd3', { fromSide: 'r', toSide: 'l' });
  link('d3', 'o1', { fromSide: 'r', toSide: 'l', tone: 'yes', label: 'Yes' });
  link('d3', 'o2', { fromSide: 'r', toSide: 'l', tone: 'no', label: 'No, one thing missing' });
  link('d3', 'o3', { fromSide: 'b', toSide: 'l', tone: 'no', label: 'No, not her call' });
  link('o2', 'a6', { fromSide: 't', toSide: 'b', tone: 'warn', label: 'one question, on the request' });
  link('a6', 'd2', { fromSide: 'b', toSide: 't', tone: 'warn', dash: true, label: 'straight back, same place in the queue' });
  link('o1', 'b8', { fromSide: 'r', toSide: 'b' });
  link('b8', 'a7', { fromSide: 't', toSide: 'b' });
  link('o1', 'f1', { fromSide: 'b', toSide: 'l', label: 'order it' });
  link('f1', 'f2', { fromSide: 'r', toSide: 'l' });
  link('f2', 'o4', { fromSide: 't', toSide: 'b', tone: 'warn', label: 'back to Priya' });
  link('o4', 'f3', { fromSide: 'b', toSide: 't' });
  link('f3', 'a8', { fromSide: 'r', toSide: 'b' });
  link('d1', 'x1', { fromSide: 'b', toSide: 't', tone: 'no', dash: true, label: 'target passes' });
  link('x1', 'd1', { fromSide: 'r', toSide: 'b', tone: 'no', dash: true, arrow: true });
  link('b8', 'x2', { fromSide: 'b', toSide: 't', tone: 'no', dash: true, label: 'if she disagrees' });

  add({
    id: 'flowKey', x: LANE_X, y: 2510, w: 900, h: 150,
    cap: 'Legend',
    html: F.card(
      '<div class="legend">' +
      '<span><i style="background:#BEDFFC"></i>a person or the system acts</span>' +
      '<span><i style="background:#DCE4FB"></i>automatic</span>' +
      '<span><i style="background:#FF9F2E"></i>needs a person again</span>' +
      '<span><i style="background:#FFC9BC"></i>exception</span>' +
      '<span><i style="background:#34C759"></i>resolved</span>' +
      '</div>' +
      '<p style="margin:11px 0 0;font-size:12.5px;line-height:1.55;color:#3A4553">' +
      'Blue lines are the ordinary path. Green is a yes, orange-red is a no or an exception, ' +
      'dashed is a return. Read the lanes rather than the boxes: nearly everything that used to be ' +
      'invisible sits in lane two, where the system names an owner, attaches context, pauses one clock ' +
      'and not the other, and keeps going after the approval.</p>')
  });

  add({
    id: 'flowNote', x: 990, y: 2510, w: 320, h: 150,
    html: F.note('amber', 'Three returns, no restarts',
      'Route preview back to the form. Missing field back before submit. One question back after it. ' +
      'None of them is a rejection and none of them resets the clock.')
  });

  add({
    id: 'flowNote2', x: 1350, y: 2510, w: 320, h: 150,
    html: F.note('green', 'The lane nobody had',
      '“After the yes” is half the journey and the old model closed the record before it started.')
  });

  /* ═══════════════════════════════════════════════════════
     Everything below the flow, on its own row grid.
     Row tops are fixed so frames cannot collide.
     ═══════════════════════════════════════════════════════ */
  var R1 = 2760, R2 = 3560, R3 = 4820;

  /* ── routing model ────────────────────────────────────── */
  add({
    id: 'routing', x: LANE_X, y: R1, w: 940, chip: 'Routing rules',
    cap: 'What the router reads, and why',
    html: F.frame('Eleven rules, read top down, first match wins', 'an admin owns this screen',
      '<table class="ptbl"><thead><tr><th style="width:11%">Rule</th><th style="width:28%">When</th>' +
      '<th style="width:24%">Goes to</th><th>Why it exists</th></tr></thead><tbody>' +
      '<tr><td>r1</td><td>Supplies, on catalogue, under £150</td><td>' + F.tags(['clears on submit|green']) + '</td><td>A limit Facilities had already published</td></tr>' +
      '<tr><td>r2</td><td>Supplies, under £500</td><td>Facilities</td><td>Off catalogue, inside the sign-off limit</td></tr>' +
      '<tr><td>r3</td><td>Supplies, over £500</td><td>Manager, then Finance</td><td>Above the threshold</td></tr>' +
      '<tr><td>r4</td><td>Access, internal data, seat under £300</td><td>' + F.tags(['clears on submit|green']) + '</td><td>Low data tier, standing seat price</td></tr>' +
      '<tr><td>r5</td><td>Access, customer or financial data</td><td>IT, then Finance</td><td>Restricted data always gets a human</td></tr>' +
      '<tr><td>r6</td><td>Access, seat over £300</td><td>IT and Finance, in parallel</td><td>IT cannot commit spend, Finance cannot judge access</td></tr>' +
      '<tr><td>r7</td><td>Expense, under £200</td><td>Manager</td><td>Inside a manager standing limit</td></tr>' +
      '<tr><td>r8</td><td>Expense, over £200</td><td>Manager, then Finance</td><td>Above the manager limit</td></tr>' +
      '<tr><td>r9</td><td>Time off, no coverage clash</td><td>Manager</td><td>Cover is named and free</td></tr>' +
      '<tr><td>r10</td><td>Time off, clash in the team calendar</td><td>Manager, flagged</td><td>Flagged, never blocked</td></tr>' +
      '<tr><td>r11</td><td>Something else</td><td>Triage</td><td>Nothing owns it yet, so a person names an owner</td></tr>' +
      '</tbody></table>' +
      '<p style="margin:12px 0 0;padding-top:11px;border-top:1px solid #DCE3EC;font-size:11.5px;line-height:1.6;color:#5A6577">' +
      '<b>r6 is the one that made the model click.</b> A paid software seat is not one decision. IT decides ' +
      'whether you should have the tool. Finance decides whether we buy another seat. Neither can answer for ' +
      'the other, so the rule opens two linked approvals instead of one that is quietly wrong.</p>')
  });

  add({
    id: 'intake', x: 1020, y: R1, w: 860, chip: 'Adaptive intake',
    cap: 'One question set per type',
    html: F.frame('Every field is context or routing. Anything else gets cut.', 'the rule that stops the form growing back',
      '<table class="ptbl"><thead><tr><th style="width:22%">Type</th><th style="width:46%">Questions</th>' +
      '<th>Which ones route it</th></tr></thead><tbody>' +
      '<tr><td><b>Office supplies</b></td><td>What do you need, cost, on the standing catalogue, deliver to, why this one</td><td>' + F.tags(['cost|violet', 'catalogue|violet']) + '</td></tr>' +
      '<tr><td><b>Software access</b></td><td>Tool and plan, what data will you touch, seat cost per year, needed until, who else has it</td><td>' + F.tags(['data tier|violet', 'seat cost|violet']) + '</td></tr>' +
      '<tr><td><b>Expense</b></td><td>Amount, budget line, receipt, what it was for, agreed in advance by</td><td>' + F.tags(['amount|violet', 'budget line|violet']) + '</td></tr>' +
      '<tr><td><b>Time off</b></td><td>Dates, type of leave, who is covering, handover note</td><td>' + F.tags(['dates|violet', 'cover|violet']) + '</td></tr>' +
      '<tr><td><b>Something else</b></td><td>What, why, rough cost</td><td>' + F.tags(['none, a person routes it|blue']) + '</td></tr>' +
      '</tbody></table>' +
      '<p style="margin:12px 0 0;padding-top:11px;border-top:1px solid #DCE3EC;font-size:11.5px;line-height:1.6;color:#5A6577">' +
      '<b>The trade.</b> Maya answers five questions instead of three. In return the form tells her, before she ' +
      'commits, who gets it and roughly how long that path takes. That exchange is the riskiest assumption in ' +
      'the whole design and the first thing I would test with real people.</p>')
  });

  add({
    id: 'states', x: 1960, y: R1, w: 900, chip: 'States',
    cap: 'Thirteen, where the brief implies three',
    html: F.frame('Every state a request can be in', 'most of the pain lives in the ten with no name',
      '<table class="ptbl"><thead><tr><th style="width:26%">State</th><th style="width:34%">Means</th>' +
      '<th>Who moves it</th></tr></thead><tbody>' +
      '<tr><td><b>Draft</b></td><td>Not submitted, nobody can see it</td><td>Requester</td></tr>' +
      '<tr><td><b>In review</b></td><td>Named owner, clock running</td><td>Approver decides. Requester can still edit or withdraw</td></tr>' +
      '<tr><td><b>Needs one answer</b></td><td>One specific question asked</td><td>Requester. Approver clock paused, requester total is not</td></tr>' +
      '<tr><td><b>Forwarded</b></td><td>Sent on with a reason</td><td>Any approver, twice, then triage</td></tr>' +
      '<tr><td><b>Past target</b></td><td>Nobody acted in time</td><td>The system, not a person</td></tr>' +
      '<tr><td><b>Changed terms</b></td><td>Approved at a different amount</td><td>Requester accepts or withdraws</td></tr>' +
      '<tr><td><b>Approved</b></td><td>Decided yes, reason recorded</td><td>Opens fulfilment, does not close</td></tr>' +
      '<tr><td><b>Rejected</b></td><td>Decided no, reason required</td><td>Five days to dispute or revise</td></tr>' +
      '<tr><td><b>Under dispute</b></td><td>Decision frozen</td><td>The approver’s manager, never the approver</td></tr>' +
      '<tr><td><b>Ordering</b></td><td>Purchase in progress</td><td>Fulfilment owner</td></tr>' +
      '<tr><td><b>Order blocked</b></td><td>Price, stock or seats changed</td><td>Back to the approver if outside tolerance</td></tr>' +
      '<tr><td><b>Delivered</b></td><td>They actually have the thing</td><td>Terminal</td></tr>' +
      '<tr><td><b>Withdrawn</b></td><td>Pulled, before or after approval</td><td>Releases the budget or seat at once</td></tr>' +
      '</tbody></table>')
  });

  add({
    id: 'guard', x: 2940, y: R1, w: 330, h: 220,
    html: F.note('rose', 'Where this could go wrong',
      'Clearing on submit is only safe while the catalogue and the standing limits are genuinely maintained. ' +
      'If nobody owns that list, r1 and r4 turn into an unowned liability. Ship every other rule first and earn ' +
      'those two.')
  });

  add({
    id: 'guard2', x: 2940, y: R1 + 250, w: 330, h: 220,
    html: F.note('violet', 'Groups, never names',
      'Every rule points at a group with at least one active member. A group that empties stops accepting work ' +
      'and redirects to its manager, so a request can never land in an inbox nobody is watching.')
  });

  /* ── edge cases ───────────────────────────────────────── */
  function ec(t, s, b) {
    return '<tr><td><b>' + t + '</b></td><td style="color:#5A6577">' + s + '</td><td>' + b + '</td></tr>';
  }
  add({
    id: 'edges', x: LANE_X, y: R2, w: 1420, chip: 'Edge cases',
    cap: 'Forty seven mapped, fourteen designed for',
    html: F.frame('The cases that decide whether this actually works', 'a brief hands you the happy path only',
      '<table class="ptbl"><thead><tr><th style="width:20%">Case</th><th style="width:34%">What happens today</th>' +
      '<th>What TaskFlow does instead</th></tr></thead><tbody>' +

      '<tr><td colspan="3" style="padding-top:10px"><span class="ptag ptag--rose">It landed with the wrong person</span></td></tr>' +
      ec('Wrong queue', 'Facilities gets a monitor request. They cannot raise IT asset orders, so they ignore it or approve outside their authority.',
        'A <b>Not my queue</b> action, separate from reject. Pick the owner, give a reason, and the requester is told what moved. The clock keeps running from the original submit.') +
      ec('Ping pong', 'It bounces between three approvers. Visible activity, no progress, unbounded wait.',
        'Two forwards maximum. The third goes to triage with the whole history attached, and the requester is told once.') +
      ec('Fits no type', 'A parking permit gets forced into Office supplies and lands with someone who has never handled one.',
        'A fifth type, <b>Something else</b>, which is a real triage queue with an owner. Its volume is a metric: rising means the taxonomy is out of date.') +
      ec('Two owners, one request', 'IT approves a paid seat. Nothing is provisioned because Finance never saw the spend, and the requester thinks it is done.',
        'Rule r6 splits it into two linked approvals under one request. Each owner sees only their half. The requester sees one bar reading step 1 of 2.') +

      '<tr><td colspan="3" style="padding-top:14px"><span class="ptag ptag--amber">Nobody is there</span></td></tr>' +
      ec('Out of office', 'The named approver is on leave. It sits until somebody escalates by hand.',
        'Cover set with dates and a scope. Requests already in flight move too, and the requester sees “Priya, covering for Arun” rather than a silent swap.') +
      ec('Stand-in over their limit', 'A delegate approves £7,500 because they are covering, though their own limit is £2,000.',
        'Delegated authority is capped at the lower of the two. Anything above routes on instead of being quietly approved.') +
      ec('Approver leaves', 'Their queue and any delegation pointing at them become dangling references.',
        'Deactivating the last member of a group is blocked until a successor exists. Any delegation naming them is invalidated.') +

      '<tr><td colspan="3" style="padding-top:14px"><span class="ptag ptag--violet">Nothing happened</span></td></tr>' +
      ec('Target passed', 'Silence. The requester cannot tell busy from forgotten.',
        'Two stages. First it is shared with the lead and both can act. Then, after a shorter window, ownership formally transfers. The requester is told which stage it is in.') +
      ec('Chronic breacher', 'Every breach is treated as a one off, so work keeps landing on the same unresponsive person.',
        'A rolling thirty day compliance rate per group. Past a threshold new work defaults to the backup and the admin is told. A routing change, not another reminder.') +
      ec('Two people act at once', 'Double approval, or a valid decision rejected because ownership moved a second earlier.',
        'First committed action wins and cancels the other queue entry. The loser sees “already decided by Marta at 2:14”, not an error.') +

      '<tr><td colspan="3" style="padding-top:14px"><span class="ptag ptag--green">After the yes</span></td></tr>' +
      ec('Budget moved', 'The approver sees the balance from submit day and approves into an overdrawn line.',
        'The balance is re-read at the moment of decision against committed spend. If it fails, Approve is replaced by three explicit choices.') +
      ec('Order blocked', 'Approved reads as done. A price change or an empty seat pool is invisible.',
        'Approval opens fulfilment. Inside a 10% tolerance purchasing proceeds and notes it. Outside, it comes back with old and new numbers side by side.') +
      ec('No longer needed', 'A stale approval sits, holding budget, a seat, or leave days.',
        'Withdraw stays available after approval and releases the commitment immediately.') +

      '<tr><td colspan="3" style="padding-top:14px"><span class="ptag ptag--blue">Fairness</span></td></tr>' +
      ec('Disagreeing with a no', 'The requester argues over chat, or resubmits hoping for a different reviewer.',
        'Five days to dispute. It goes to the approver’s manager, never back to the approver, and the decision is frozen while it is looked at.') +
      ec('Approving your own', 'A manager who is also the budget owner ends up in their own chain.',
        'Requester and computed approver are compared at routing time. A match hard blocks and escalates one level, with the reason shown on the request.') +
      '</tbody></table>')
  });

  add({
    id: 'edgeNote', x: 1500, y: R2, w: 330, h: 260,
    html: F.note('rose', 'Why this list is the real work',
      'A brief hands you the happy path. Almost every complaint in this one is an exception nobody designed ' +
      'for: a stand-in nobody announced, a request that landed wrong, a decision reversed after the fact. ' +
      'Design the exceptions and the happy path takes care of itself.')
  });

  add({
    id: 'edgeNote2', x: 1500, y: R2 + 300, w: 330, h: 220,
    html: F.note('grey', 'Deliberately not solved',
      'Requesting on behalf of someone else, on-call rotation for approver groups, and multi currency. ' +
      'All real. None changes the shape of the answer, so they are logged rather than half built.')
  });

  /* ── sitemap ──────────────────────────────────────────── */
  var SM = R3, LEAF = 104, GRP = 580;
  add({
    id: 'sm0', x: LANE_X, y: SM + GRP + 190, w: 200, h: 96, chip: 'Sitemap',
    cap: 'Fifteen screens, and who owns each',
    fit: { x: LANE_X - 40, y: SM - 70, w: 1300, h: 1900 },
    html: F.fnode('Sign in', 'role decides the rest', 'start')
  });
  add({ id: 'smR', x: 220, y: SM + 190, w: 200, h: 90, html: F.fnode('Requester') });
  add({ id: 'smA', x: 220, y: SM + GRP + 190, w: 200, h: 90, html: F.fnode('Approver', 'manager or owner', 'sys') });
  add({ id: 'smD', x: 220, y: SM + GRP * 2 + 190, w: 200, h: 90, html: F.fnode('Administrator') });

  [
    ['My requests', 'state, holder, time left'],
    ['New request', 'type, questions, route panel'],
    ['Request detail', 'chain, activity, actions'],
    ['Notifications', 'owner changed, decided'],
    ['What needs approval', 'the rules in plain words']
  ].forEach(function (t, i) {
    add({ id: 'smr' + i, x: 500, y: SM + i * LEAF, w: 280, h: 88, html: F.fnode(t[0], t[1]) });
  });
  [
    ['Review queue', 'sorted by time left'],
    ['Review', 'context pack, five outcomes'],
    ['Cleared without me', 'what the rules did'],
    ['Forwarded by me', 'where it went and why'],
    ['Cover for me', 'dates, who, what they may decide']
  ].forEach(function (t, i) {
    add({ id: 'sma' + i, x: 500, y: SM + GRP + i * LEAF, w: 280, h: 88, html: F.fnode(t[0], t[1], 'sys') });
  });
  [
    ['Exceptions', 'what the rules could not close'],
    ['Analytics', 'lead time by route'],
    ['Routing rules', 'when, where, and a written why'],
    ['Request types', 'the question sets'],
    ['Approver groups', 'members, targets, cover']
  ].forEach(function (t, i) {
    add({ id: 'smd' + i, x: 500, y: SM + GRP * 2 + i * LEAF, w: 280, h: 88, html: F.fnode(t[0], t[1]) });
  });

  ['smR', 'smA', 'smD'].forEach(function (b) { link('sm0', b, { fromSide: 'r', toSide: 'l', tone: 'soft' }); });
  [0, 1, 2, 3, 4].forEach(function (i) {
    link('smR', 'smr' + i, { fromSide: 'r', toSide: 'l', tone: 'soft' });
    link('smA', 'sma' + i, { fromSide: 'r', toSide: 'l', tone: 'soft' });
    link('smD', 'smd' + i, { fromSide: 'r', toSide: 'l', tone: 'soft' });
  });

  add({
    id: 'smNote', x: 860, y: SM + 120, w: 320, h: 230,
    html: F.note('grey', 'Seven of these are new',
      'Cleared without me, Forwarded by me, Cover for me, and the four admin screens. They are the honest cost ' +
      'of a system that routes and clears things by itself. Somebody has to see what it did.')
  });

  /* ── data model ───────────────────────────────────────── */
  function ent(name, note, kind, fields) {
    return '<div class="ent' + (kind ? ' ent--' + kind : '') + '">' +
      '<div class="ent__h"><span>' + name + '</span>' + (note ? '<em>' + note + '</em>' : '') + '</div><ul>' +
      fields.map(function (f) {
        return '<li' + (f[2] ? ' class="pk"' : '') + '><span>' + f[0] + '</span><i>' + f[1] + '</i></li>';
      }).join('') + '</ul></div>';
  }
  var EX = 1400, EY = R3;

  add({
    id: 'eUser', x: EX, y: EY, w: 270, chip: 'Data model',
    cap: 'What has to exist for the flow to be true',
    fit: { x: EX - 60, y: EY - 80, w: 1560, h: 1300 },
    html: ent('user', '', '', [
      ['id', 'uuid pk', 1], ['email', 'citext unique'], ['full_name', 'text'],
      ['manager_id', 'uuid fk → user'], ['is_active', 'boolean'], ['deactivated_at', 'timestamptz null']
    ])
  });
  add({
    id: 'eGroup', x: EX, y: EY + 260, w: 270,
    html: ent('approver_group', 'new', 'new', [
      ['id', 'uuid pk', 1], ['key', 'text unique'], ['target_hours', 'integer'],
      ['fallback_user_id', 'uuid fk'], ['active_member_count', 'integer']
    ])
  });
  add({
    id: 'eMember', x: EX, y: EY + 490, w: 270,
    html: ent('group_member', 'new', 'new', [
      ['group_id', 'uuid fk', 1], ['user_id', 'uuid fk', 1],
      ['approval_limit', 'numeric(12,2)'], ['is_active', 'boolean']
    ])
  });
  add({
    id: 'eDeleg', x: EX, y: EY + 690, w: 270,
    html: ent('delegation', 'new', 'new', [
      ['id', 'uuid pk', 1], ['from_user_id', 'uuid fk'], ['to_user_id', 'uuid fk'],
      ['during', 'tstzrange'], ['scope', 'enum routine | all'], ['effective_limit', 'numeric(12,2)']
    ])
  });
  add({
    id: 'eType', x: EX, y: EY + 930, w: 270,
    html: ent('request_type', '', '', [
      ['id', 'uuid pk', 1], ['key', 'text unique'], ['owner_group_id', 'uuid fk'],
      ['retired_at', 'timestamptz null']
    ])
  });

  add({
    id: 'eReq', x: EX + 320, y: EY, w: 290,
    html: ent('request', 'core', 'core', [
      ['id', 'uuid pk', 1], ['ref', 'text unique · REQ-4471'],
      ['requester_id', 'uuid fk'], ['type_id', 'uuid fk'],
      ['state', 'enum · 13 values'], ['policy_version_id', 'uuid fk'],
      ['amount', 'numeric(12,2) null'], ['submitted_at', 'timestamptz'],
      ['target_decision_at', 'timestamptz'], ['forward_count', 'smallint']
    ])
  });
  add({
    id: 'eField', x: EX + 320, y: EY + 330, w: 290,
    html: ent('field_def', 'new', 'new', [
      ['id', 'uuid pk', 1], ['type_id', 'uuid fk'], ['label', 'text'],
      ['input_kind', 'enum'], ['is_required', 'boolean'],
      ['feeds_context', 'boolean'], ['feeds_routing', 'boolean']
    ])
  });
  add({
    id: 'eRule', x: EX + 320, y: EY + 590, w: 290,
    html: ent('routing_rule', 'new', 'new', [
      ['id', 'uuid pk', 1], ['type_id', 'uuid fk'], ['priority', 'integer'],
      ['predicate', 'jsonb'], ['target_group_ids', 'uuid[]'],
      ['mode', 'enum clear | single | serial | parallel'], ['rationale', 'text not null']
    ])
  });
  add({
    id: 'eCtx', x: EX + 320, y: EY + 860, w: 290,
    html: ent('context_item', 'new', 'new', [
      ['id', 'uuid pk', 1], ['request_id', 'uuid fk'],
      ['kind', 'enum budget | policy | history | file'],
      ['headline', 'text'], ['visible_to_delegate', 'boolean']
    ])
  });

  add({
    id: 'eStep', x: EX + 660, y: EY, w: 290,
    html: ent('approval_step', 'core', 'core', [
      ['id', 'uuid pk', 1], ['request_id', 'uuid fk'], ['seq', 'smallint'],
      ['group_id', 'uuid fk'], ['assignee_id', 'uuid fk null'],
      ['acting_for_id', 'uuid fk null'], ['state', 'enum'],
      ['due_at', 'timestamptz'], ['paused_ms', 'integer']
    ])
  });
  add({
    id: 'eDec', x: EX + 660, y: EY + 300, w: 290,
    html: ent('decision', 'core', 'core', [
      ['id', 'uuid pk', 1], ['step_id', 'uuid fk'],
      ['outcome', 'enum approve | changed | reject | ask | forward'],
      ['reason', 'text · required unless approve'], ['decided_at', 'timestamptz']
    ])
  });
  add({
    id: 'eRoute', x: EX + 660, y: EY + 530, w: 290,
    html: ent('routing_event', 'new', 'new', [
      ['id', 'uuid pk', 1], ['request_id', 'uuid fk'],
      ['kind', 'enum assign | forward | delegate | escalate'],
      ['from_group_id', 'uuid null'], ['to_group_id', 'uuid null'],
      ['rule_id', 'uuid fk null'], ['reason', 'text']
    ])
  });
  add({
    id: 'eFul', x: EX + 660, y: EY + 810, w: 290,
    html: ent('fulfilment', 'new', 'new', [
      ['id', 'uuid pk', 1], ['request_id', 'uuid fk unique'],
      ['state', 'enum ordering | blocked | shipped | delivered'],
      ['blocked_reason', 'enum price | stock | seats | vendor'],
      ['variance_pct', 'numeric(5,2)']
    ])
  });

  add({
    id: 'eInfo', x: EX + 1000, y: EY, w: 290,
    html: ent('info_request', 'new', 'new', [
      ['id', 'uuid pk', 1], ['step_id', 'uuid fk'], ['question', 'text'],
      ['answer', 'text null'], ['asked_at', 'timestamptz'], ['answered_at', 'timestamptz null']
    ])
  });
  add({
    id: 'eDisp', x: EX + 1000, y: EY + 240, w: 290,
    html: ent('dispute', 'new', 'new', [
      ['id', 'uuid pk', 1], ['decision_id', 'uuid fk unique'],
      ['raised_by_id', 'uuid fk'], ['adjudicator_id', 'uuid fk · computed'],
      ['grounds', 'text'], ['outcome', 'enum upheld | overturned']
    ])
  });
  add({
    id: 'ePolicy', x: EX + 1000, y: EY + 490, w: 290,
    html: ent('policy_version', 'new', 'new', [
      ['id', 'uuid pk', 1], ['policy_key', 'text'], ['version', 'integer'],
      ['effective_from', 'timestamptz'], ['is_retroactive', 'boolean']
    ])
  });
  add({
    id: 'eAudit', x: EX + 1000, y: EY + 710, w: 290,
    html: ent('audit_event', '', '', [
      ['id', 'bigint pk', 1], ['request_id', 'uuid fk'], ['actor_id', 'uuid fk null'],
      ['kind', 'text · includes viewed'], ['payload', 'jsonb'], ['at', 'timestamptz']
    ])
  });

  link('eUser', 'eReq', { fromSide: 'r', toSide: 'l', label: '1:N', tone: 'soft' });
  link('eGroup', 'eMember', { fromSide: 'b', toSide: 't', label: '1:N', tone: 'soft' });
  link('eMember', 'eDeleg', { fromSide: 'b', toSide: 't', label: 'caps', tone: 'soft' });
  link('eType', 'eField', { fromSide: 'r', toSide: 'l', label: '1:N', tone: 'soft' });
  link('eType', 'eRule', { fromSide: 'r', toSide: 'l', label: '1:N', tone: 'soft' });
  link('eReq', 'eCtx', { fromSide: 'b', toSide: 't', label: '1:N', tone: 'soft' });
  link('eReq', 'eStep', { fromSide: 'r', toSide: 'l', label: '1:N' });
  link('eStep', 'eDec', { fromSide: 'b', toSide: 't', label: '1:N' });
  link('eStep', 'eInfo', { fromSide: 'r', toSide: 'l', label: '1:N', tone: 'soft' });
  link('eDec', 'eDisp', { fromSide: 'r', toSide: 'l', label: '0:1', tone: 'soft' });
  link('eReq', 'eRoute', { fromSide: 'b', toSide: 'l', label: '1:N' });
  link('eReq', 'eFul', { fromSide: 'b', toSide: 'l', label: '1:1' });
  link('ePolicy', 'eReq', { fromSide: 't', toSide: 'r', label: 'locked at submit', tone: 'soft' });

  add({
    id: 'erdKey', x: EX, y: EY + 1160, w: 660, h: 250,
    html: F.card(
      '<div class="legend">' +
      '<span><i style="background:#1B222C"></i>would exist anyway</span>' +
      '<span><i style="background:#5D6AE8"></i>core to the fix</span>' +
      '<span><i style="background:#1F8F68"></i>new</span>' +
      '</div>' +
      '<p style="margin:11px 0 0;font-size:12.5px;line-height:1.6;color:#3A4553">' +
      'Ten tables are new and each one answers a failure I could name. <b>approver_group</b> stops a request ' +
      'routing to one person. <b>routing_rule</b> makes routing editable data with a written reason. ' +
      '<b>routing_event</b> is the answer to “who has this and how did it get here”. ' +
      '<b>fulfilment</b> is the half of the journey the old model had no room for. And ' +
      '<b>policy_version</b> is why a request submitted last month is not judged by this month’s rules.</p>' +
      '<p style="margin:9px 0 0;font-size:12.5px;line-height:1.6;color:#3A4553">' +
      '<b>Not a spec.</b> Table and field names are working shorthand, not a handoff artifact, this gets ' +
      'redrawn with engineering once real constraints are on the table. What it does now is keep design ' +
      'honest: every screen in the prototype has to trace back to a named field here, so nothing floats ' +
      'as a vague idea of what the system "knows".</p>')
  });

  w.TFBoard.register('develop', {
    pad: 140,
    home: { x: LANE_X - 40, y: -140, w: 2380, h: 1420 },
    nodes: nodes,
    links: links
  });
})(window);
