/* Develop board — the to-be flow written as real actions on real
   screens, the routing model, the state machine, the edge case
   matrix, the sitemap and the data model. */
(function (w) {
  var F = w.TFB;
  var nodes = [], links = [];
  function add(o) { nodes.push(o); return o; }
  function link(from, to, o) { var l = o || {}; l.from = from; l.to = to; links.push(l); }

  var C = [0, 270, 540, 810, 1080, 1350, 1620, 1890, 2160, 2430, 2700, 2970, 3240];

  /* ═══ 1 · TO-BE FLOW ════════════════════════════════════
     Every node names a person or the system doing one thing
     on one screen. No tier numbers, no gate numbers.        */

  add({ id: 'laneA', x: -90, y: 0, w: 3620, h: 200, cls: 'a--lane', html: '<div class="laneband"><span>Maya, requester</span></div>' });
  add({ id: 'laneB', x: -90, y: 212, w: 3620, h: 420, cls: 'a--lane', html: '<div class="laneband laneband--sys"><span>TaskFlow does this on its own</span></div>' });
  add({ id: 'laneC', x: -90, y: 644, w: 3620, h: 320, cls: 'a--lane', html: '<div class="laneband laneband--app"><span>Priya, the person reviewing</span></div>' });
  add({ id: 'laneD', x: -90, y: 976, w: 3620, h: 210, cls: 'a--lane', html: '<div class="laneband"><span>After the yes</span></div>' });

  /* requester */
  add({
    id: 'r1', x: C[0], y: 46, w: 210, chip: 'To-be flow',
    fit: { x: -120, y: -70, w: 3680, h: 1330 },
    html: F.node('start', 'Opens New request', 'my requests screen')
  });
  add({ id: 'r2', x: C[1], y: 46, w: 210, html: F.node('', 'Picks Office supplies from the four tiles', 'new request') });
  add({ id: 'r3', x: C[2], y: 40, w: 230, html: F.node('', 'Answers the five supplies questions', 'route panel updates as she types') });
  add({ id: 'r4', x: C[3], y: 46, w: 210, html: F.node('', 'Presses Submit, knowing who gets it', 'new request') });
  add({ id: 'r5', x: C[7], y: 40, w: 220, html: F.node('dec', 'Answers the one question, on the request', 'request detail') });
  add({ id: 'r6', x: C[10], y: 40, w: 230, html: F.node('auto', 'Reads the decision, the reason and who made it', 'request detail') });
  add({ id: 'r7', x: C[12], y: 46, w: 210, html: F.node('auto', 'Watches the order reach delivered', 'request detail') });

  /* system */
  add({ id: 's1', x: C[1], y: 300, w: 210, html: F.node('sys', 'Loads the supplies question set', 'not a generic form') });
  add({ id: 's2', x: C[2], y: 300, w: 230, html: F.node('sys', 'Names the owner and the usual time before she commits', 'route panel') });
  add({ id: 's3', x: C[3], y: 300, w: 210, html: F.node('dec', 'Holds Submit until every required field is filled', 'and says which one') });
  add({ id: 's4', x: C[4], y: 240, w: 220, html: F.node('dec', 'Flags a near duplicate from her last 90 days', 'she chooses, it does not block') });
  add({ id: 's5', x: C[4], y: 380, w: 220, html: F.node('sys', 'Attaches the budget line, policy 4.2 and her March claim', 'context pack') });
  add({ id: 's6', x: C[5], y: 320, w: 210, html: F.node('dec', 'Matches the first routing rule that fits', 'admin owns these') });

  add({ id: 'b0', x: C[6], y: 240, w: 220, html: F.node('auto', 'Rule r1 clears it and tells Facilities', 'nobody is asked, undo for 24h') });
  add({ id: 'b1', x: C[6], y: 350, w: 220, html: F.node('sys', 'Rule r2 assigns Priya, who is covering for Arun', 'one named person') });
  add({ id: 'b2', x: C[6], y: 460, w: 220, html: F.node('sys', 'Rule r3 opens step 1 of 2, manager then Finance', 'both steps visible to Maya') });

  add({ id: 's7', x: C[7], y: 360, w: 220, html: F.node('sys', 'Tells Maya the owner, the date and why it is Priya', 'not just "pending"') });
  add({ id: 's8', x: C[8], y: 470, w: 220, html: F.node('sys', 'Pauses Priya\'s clock, keeps Maya\'s total running', 'both are shown to both') });
  add({ id: 's9', x: C[9], y: 250, w: 220, html: F.node('stop', 'Escalates to the Finance lead when a target passes', 'shared, then transferred') });
  add({ id: 's10', x: C[10], y: 360, w: 230, html: F.node('dec', 'Re-checks the budget at the moment of decision', 'not the number from submit day') });
  add({ id: 's11', x: C[11], y: 300, w: 210, html: F.node('sys', 'Writes the decision and its reason to the record', 'nothing is overwritten') });

  /* approver */
  add({ id: 'a1', x: C[7], y: 700, w: 210, html: F.node('', 'Opens it from the queue', 'ordered by distance from target') });
  add({ id: 'a2', x: C[8], y: 700, w: 220, html: F.node('', 'Reads the context pack next to the answers', 'review screen') });
  add({ id: 'a3', x: C[9], y: 660, w: 210, html: F.node('dec', 'Asks Maya one thing', 'not a rejection') });
  add({ id: 'a4', x: C[9], y: 760, w: 210, html: F.node('auto', 'Approves, with a reason', 'review screen') });
  add({ id: 'a5', x: C[9], y: 860, w: 210, html: F.node('dec', 'Sends it to IT: not my queue', 'clock keeps running') });
  add({ id: 'a6', x: C[10], y: 700, w: 210, html: F.node('stop', 'Rejects, with a reason Maya can dispute', 'five day window') });

  /* fulfilment */
  add({ id: 'f1', x: C[9], y: 1030, w: 210, html: F.node('sys', 'Facilities raises the purchase order', 'approved is not delivered') });
  add({ id: 'f2', x: C[10], y: 1030, w: 220, html: F.node('stop', 'Vendor price moves 47%, the order stops', 'outside the 10% tolerance') });
  add({ id: 'f3', x: C[11], y: 1030, w: 210, html: F.node('dec', 'Back to Priya to confirm the new price', 'a decision, not a shrug') });
  add({ id: 'f4', x: C[12], y: 1030, w: 210, html: F.node('auto', 'Marked delivered', 'the request finally closes') });

  link('r1', 'r2', { fromSide: 'r', toSide: 'l' });
  link('r2', 's1', { fromSide: 'b', toSide: 't' });
  link('s1', 'r3', { fromSide: 't', toSide: 'b' });
  link('r3', 's2', { fromSide: 'b', toSide: 't', tone: 'accent', label: 'every keystroke' });
  link('s2', 'r3', { fromSide: 't', toSide: 'b', tone: 'accent', arrow: true });
  link('r3', 'r4', { fromSide: 'r', toSide: 'l' });
  link('r4', 's3', { fromSide: 'b', toSide: 't', label: 'submit' });
  link('s3', 'r4', { fromSide: 't', toSide: 'r', dash: true, tone: 'accent', label: 'names the missing field' });
  link('s3', 's4', { fromSide: 'r', toSide: 'l' });
  link('s3', 's5', { fromSide: 'r', toSide: 'l' });
  link('s5', 's6', { fromSide: 'r', toSide: 'l' });
  link('s6', 'b0', { fromSide: 'r', toSide: 'l' });
  link('s6', 'b1', { fromSide: 'r', toSide: 'l' });
  link('s6', 'b2', { fromSide: 'r', toSide: 'l' });
  link('b0', 'f1', { fromSide: 'r', toSide: 't', tone: 'soft', dash: true, label: 'straight to ordering' });
  link('b1', 's7', { fromSide: 'r', toSide: 'l' });
  link('b2', 's7', { fromSide: 'r', toSide: 'l' });
  link('s7', 'a1', { fromSide: 'b', toSide: 'l' });
  link('s7', 'r5', { fromSide: 't', toSide: 'b', tone: 'soft', dash: true, arrow: false });
  link('a1', 'a2', { fromSide: 'r', toSide: 'l' });
  link('a2', 'a3', { fromSide: 'r', toSide: 'l' });
  link('a2', 'a4', { fromSide: 'r', toSide: 'l' });
  link('a2', 'a5', { fromSide: 'r', toSide: 'l' });
  link('a3', 's8', { fromSide: 't', toSide: 'b', tone: 'accent' });
  link('s8', 'r5', { fromSide: 't', toSide: 'b', tone: 'accent', label: 'one question, on the request' });
  link('r5', 'a2', { fromSide: 'b', toSide: 't', dash: true, tone: 'accent', label: 'straight back, same queue position' });
  link('a4', 's10', { fromSide: 'r', toSide: 'l' });
  link('a4', 'a6', { fromSide: 'r', toSide: 'l', dash: true, arrow: false });
  link('s10', 's11', { fromSide: 'r', toSide: 'l', label: 'budget still there' });
  link('a6', 's11', { fromSide: 'r', toSide: 'b' });
  link('s11', 'r6', { fromSide: 't', toSide: 'b' });
  link('s9', 's10', { fromSide: 'r', toSide: 'l', tone: 'soft', dash: true, label: 'if nobody acted' });
  link('a4', 'f1', { fromSide: 'b', toSide: 't', label: 'order it' });
  link('f1', 'f2', { fromSide: 'r', toSide: 'l' });
  link('f2', 'f3', { fromSide: 'r', toSide: 'l', tone: 'accent' });
  link('f3', 'f4', { fromSide: 'r', toSide: 'l' });
  link('f4', 'r7', { fromSide: 't', toSide: 'b' });

  add({
    id: 'flowKey', x: -90, y: 1250, w: 640,
    html: F.card(
      '<div class="legend">' +
      '<span><i style="background:#F5F8FC;border:1px solid #B9C6D8"></i>a person acts</span>' +
      '<span><i style="background:#F1F1FE;border:1px solid #A9B0F0"></i>the system acts</span>' +
      '<span><i style="background:#FFF8EA;border:1px solid #D9B25F"></i>a fork</span>' +
      '<span><i style="background:#EAFAF3;border:1px solid #7FCFAE"></i>resolves</span>' +
      '<span><i style="background:#FDF0EC;border:1px solid #E0A093"></i>needs a reason</span>' +
      '</div>' +
      '<p style="margin:11px 0 0;font-size:12px;line-height:1.55;color:#3A4553">' +
      'Read the lanes, not the boxes. Almost everything that used to be invisible sits in the second lane: ' +
      'the system naming an owner, attaching context, pausing one clock and not the other, re-checking a budget ' +
      'at the moment of decision. The old flow had two lanes and one decision point.</p>')
  });

  add({
    id: 'flowNote1', x: 620, y: 1250, w: 300,
    html: F.note('amber', 'The three loops that matter',
      'Route preview back to the form. Missing field back before submit. One question back after it. ' +
      'None of them is a rejection, and none of them restarts the request.')
  });

  add({
    id: 'flowNote2', x: 970, y: 1250, w: 300,
    html: F.note('green', 'The lane nobody had',
      '"After the yes" is a whole half of the journey the old system never showed. Approved and delivered ' +
      'are different states, and a blocked purchase order is the most common reason they diverge.')
  });

  /* ═══ 2 · STATE MACHINE ═════════════════════════════════ */
  add({
    id: 'sm', x: 1360, y: 1250, w: 900, chip: 'States',
    cap: 'Every state a request can be in',
    html: F.frame('The state machine, including the ugly ones', 'thirteen states, not three',
      '<table class="ptbl"><thead><tr><th style="width:22%">State</th><th style="width:32%">Means</th>' +
      '<th>Who can move it, and where to</th></tr></thead><tbody>' +
      '<tr><td><b>Draft</b></td><td>Not submitted. Nobody can see it.</td><td>Requester. Submit, or delete.</td></tr>' +
      '<tr><td><b>In review</b></td><td>With a named owner, clock running.</td><td>Approver decides. Requester can edit or withdraw until a decision is recorded.</td></tr>' +
      '<tr><td><b>Needs one answer</b></td><td>Approver asked a single question.</td><td>Requester answers. Approver clock paused, requester total is not.</td></tr>' +
      '<tr><td><b>Forwarded</b></td><td>Sent to a different owner, with a reason.</td><td>Any approver, twice. A third forward goes to triage.</td></tr>' +
      '<tr><td><b>Past target</b></td><td>Nobody acted in time.</td><td>System. Shares it with the lead, then transfers it.</td></tr>' +
      '<tr><td><b>Changed terms</b></td><td>Approved at a different amount or item.</td><td>Requester accepts or withdraws. It does not advance on its own.</td></tr>' +
      '<tr><td><b>Approved</b></td><td>Decided yes, reason recorded.</td><td>System opens fulfilment. Not the end.</td></tr>' +
      '<tr><td><b>Rejected</b></td><td>Decided no, reason required.</td><td>Requester can dispute for five days, or revise and resubmit.</td></tr>' +
      '<tr><td><b>Under dispute</b></td><td>Decision frozen, being reviewed.</td><td>The approver\'s manager, not the approver. One dispute per decision.</td></tr>' +
      '<tr><td><b>Ordering</b></td><td>Approved, purchase in progress.</td><td>Fulfilment owner.</td></tr>' +
      '<tr><td><b>Order blocked</b></td><td>Price, stock or seat availability changed.</td><td>Back to the approver if it is outside tolerance.</td></tr>' +
      '<tr><td><b>Delivered</b></td><td>The person actually has the thing.</td><td>Terminal. This is what closed means.</td></tr>' +
      '<tr><td><b>Withdrawn</b></td><td>Pulled by the requester, before or after approval.</td><td>Releases budget, seat or PO hold immediately.</td></tr>' +
      '</tbody></table>' +
      '<p style="margin:12px 0 0;padding-top:11px;border-top:1px solid #DCE3EC;font-size:11.5px;line-height:1.55;color:#5A6577">' +
      'The brief describes a system with roughly three states: pending, approved, rejected. Most of the pain ' +
      'lives in the ten states it does not have names for.</p>')
  });

  /* ═══ 3 · ROUTING MODEL ═════════════════════════════════ */
  add({
    id: 'routing', x: -90, y: 1720, w: 900, chip: 'Routing model',
    cap: 'What the router actually reads',
    html: F.frame('Routing is data, and every rule carries a written reason', 'admin owns this screen',
      '<table class="ptbl"><thead><tr><th style="width:12%">Rule</th><th style="width:26%">When</th>' +
      '<th style="width:24%">Goes to</th><th>Why it exists</th></tr></thead><tbody>' +
      '<tr><td>r1</td><td>Supplies, on catalogue, under £150</td><td>' + F.tags(['clears on submit|green']) + '</td><td>Standing limit Facilities already published.</td></tr>' +
      '<tr><td>r2</td><td>Supplies, under £500</td><td>Facilities</td><td>Off catalogue, but inside the sign-off limit.</td></tr>' +
      '<tr><td>r3</td><td>Supplies, over £500</td><td>Manager, then Finance</td><td>Above the threshold, so the budget owner confirms.</td></tr>' +
      '<tr><td>r4</td><td>Access, internal data, seat under £300</td><td>' + F.tags(['clears on submit|green']) + '</td><td>Low data tier and inside the standing seat price.</td></tr>' +
      '<tr><td>r5</td><td>Access, customer or financial data</td><td>IT, then Finance</td><td>Restricted data always gets a human.</td></tr>' +
      '<tr><td>r6</td><td>Access, seat over £300</td><td>IT and Finance, in parallel</td><td>IT cannot commit spend. Finance cannot judge access. Neither answers for the other.</td></tr>' +
      '<tr><td>r7</td><td>Expense, under £200</td><td>Manager</td><td>Inside a manager standing limit.</td></tr>' +
      '<tr><td>r8</td><td>Expense, over £200</td><td>Manager, then Finance</td><td>Above the manager limit.</td></tr>' +
      '<tr><td>r9</td><td>Time off, no coverage clash</td><td>Manager</td><td>Cover is named and free.</td></tr>' +
      '<tr><td>r10</td><td>Time off, clash in the team calendar</td><td>Manager, flagged</td><td>Flagged, not blocked. The manager decides with the clash on screen.</td></tr>' +
      '<tr><td>r11</td><td>Something else</td><td>Triage</td><td>Nothing owns it yet, so a person names an owner instead of the requester guessing.</td></tr>' +
      '</tbody></table>' +
      '<p style="margin:12px 0 0;padding-top:11px;border-top:1px solid #DCE3EC;font-size:11.5px;line-height:1.55;color:#5A6577">' +
      '<b>Why this answers the turnaround problem.</b> Turnaround was always going to vary. These rules make the ' +
      'variation deliberate and predictable, and the requester is told which path they are on before they submit. ' +
      'The defect was never variation. It was variation nobody could explain.</p>')
  });

  add({
    id: 'guard', x: 860, y: 1720, w: 300,
    html: F.note('rose', 'Where this could go wrong',
      'Clearing things on submit is only safe while the catalogue and the standing limits are genuinely maintained. ' +
      'If nobody owns that list, r1 and r4 quietly become an unowned liability. Ship r2 to r11 first and earn r1.')
  });

  add({
    id: 'guard2', x: 860, y: 1960, w: 300,
    html: F.note('violet', 'Groups, not names',
      'Every rule points at a group with at least one active member, never at one person. A group that empties ' +
      'stops accepting work and redirects to its manager, so a request can never land in an inbox nobody watches.')
  });

  /* ═══ 4 · ADAPTIVE INTAKE ═══════════════════════════════ */
  function qset(title, tag, rows) {
    return '<div style="padding:0 0 6px"><div style="font-size:12.5px;font-weight:600;margin-bottom:2px">' + title + '</div>' +
      '<div style="margin-bottom:8px">' + F.tags([tag]) + '</div>' +
      '<table class="ptbl"><tbody>' + rows.map(function (r) {
        return '<tr><td style="width:58%">' + r[0] + '</td><td style="text-align:right">' + F.tags([r[1]]) + '</td></tr>';
      }).join('') + '</tbody></table></div>';
  }

  add({
    id: 'intake', x: 1220, y: 1720, w: 840, chip: 'Adaptive intake',
    cap: 'One question set per type',
    html: F.frame('Every field is context or routing. Anything else gets cut.', 'the rule that stops the form growing back',
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:18px 26px">' +
      qset('Office supplies', 'facilities', [
        ['What do you need', 'context|blue'], ['Cost', 'both|green'],
        ['On the standing catalogue', 'routing|violet'], ['Deliver to', 'context|blue'], ['Why this one', 'context|blue']
      ]) +
      qset('Software access', 'it and finance', [
        ['Tool and plan', 'both|green'], ['What data will you touch', 'routing|violet'],
        ['Seat cost per year', 'routing|violet'], ['Needed until', 'both|green'], ['Who else has it', 'context|blue']
      ]) +
      qset('Expense', 'manager and finance', [
        ['Amount', 'both|green'], ['Budget line', 'both|green'],
        ['Receipt', 'context|blue'], ['What it was for', 'context|blue'], ['Agreed in advance by', 'context|blue']
      ]) +
      qset('Time off', 'manager', [
        ['Dates', 'both|green'], ['Type of leave', 'context|blue'],
        ['Who is covering', 'both|green'], ['Handover note', 'context|blue']
      ]) +
      '</div>' +
      '<p style="margin:14px 0 0;padding-top:11px;border-top:1px solid #DCE3EC;font-size:11.5px;line-height:1.55;color:#5A6577">' +
      '<b>The trade being offered.</b> Maya answers five questions instead of three. In return the form tells her, ' +
      'before she commits, who gets it and roughly how long that path takes. That exchange is the riskiest ' +
      'assumption in this design, and the first thing worth testing.</p>')
  });

  /* ═══ 5 · EDGE CASES ════════════════════════════════════ */
  function ecase(t, s, b) {
    return '<tr><td><b>' + t + '</b></td><td style="color:#5A6577">' + s + '</td><td>' + b + '</td></tr>';
  }
  add({
    id: 'edges', x: -90, y: 2380, w: 1180, chip: 'Edge cases',
    cap: 'The cases that decide whether this actually works',
    html: F.frame('Forty seven mapped, fourteen designed for', 'a brief gives you the happy path only',
      '<table class="ptbl"><thead><tr><th style="width:23%">Case</th><th style="width:32%">What happens today</th>' +
      '<th>What TaskFlow does instead</th></tr></thead><tbody>' +

      '<tr><td colspan="3" style="padding-top:10px"><span class="ptag ptag--rose">Landed with the wrong person</span></td></tr>' +
      ecase('Wrong queue', 'Facilities gets a monitor request. They cannot raise IT asset orders, so they ignore it or approve outside their authority.',
        'A <b>Not my queue</b> action, separate from reject. Pick the right owner, give a reason, the requester is told what moved and why. The clock keeps running from the original submit.') +
      ecase('Ping pong', 'A request bounces between three approvers. Visible activity, zero progress, unbounded wait.',
        'Two forwards maximum. The third goes to triage with the whole forwarding history attached, and the requester is told once.') +
      ecase('Fits no type', 'A parking permit gets crammed into Office supplies and lands with someone who has never handled one.',
        'A fifth type, <b>Something else</b>, that is a real triage queue with an owner. Volume through it is a metric: a rising number means the taxonomy is out of date.') +
      ecase('Two owners, one request', 'IT approves a paid seat. Nothing is provisioned because Finance never saw the spend, and the requester thinks it is done.',
        'The rule splits it into two linked approvals under one request. Each owner sees only their half. The requester sees one status bar reading step 1 of 2.') +

      '<tr><td colspan="3" style="padding-top:14px"><span class="ptag ptag--amber">Nobody is there</span></td></tr>' +
      ecase('Out of office', 'The named approver is on leave. The request sits until someone escalates it by hand.',
        'Cover is set with dates and a scope. In flight requests move too, not just new ones, and the requester sees "Priya, covering for Arun" rather than a silent swap.') +
      ecase('Stand-in over their limit', 'A delegate approves £7,500 because they are covering, though their own limit is £2,000.',
        'Delegated authority is capped at the lower of the two limits. Anything above it routes on instead of being quietly approved.') +
      ecase('Approver leaves', 'Their queue and any delegation rules pointing at them become dangling references.',
        'Deactivating the only member of a group is blocked until a successor exists. Open requests move to the group, and any delegation naming them is invalidated.') +

      '<tr><td colspan="3" style="padding-top:14px"><span class="ptag ptag--violet">Nothing happened</span></td></tr>' +
      ecase('Target passed', 'Silence. The requester cannot tell the difference between busy and forgotten.',
        'Two stages. First the request is shared with the lead and both can act. Then, after a shorter second window, ownership formally transfers. The requester is told which stage it is in.') +
      ecase('Chronic breacher', 'Every breach is treated as a one off, so new work keeps landing on the same unresponsive person.',
        'A rolling thirty day compliance rate per group. Past a threshold, new work defaults to the backup and the admin is told. This is a routing change, not another reminder.') +
      ecase('Two people act at once', 'Double approval, or a valid decision rejected because ownership moved a second earlier.',
        'First committed action wins and cancels the other queue entry. The loser sees "already decided by Marta at 2:14", not an error.') +

      '<tr><td colspan="3" style="padding-top:14px"><span class="ptag ptag--green">After the yes</span></td></tr>' +
      ecase('Budget moved', 'The approver sees the balance from submit day and approves into an overdrawn line.',
        'The balance is re-read at the moment of decision against committed spend, not historical spend. If it fails, Approve is replaced by three explicit choices.') +
      ecase('Order blocked', 'Approved reads as done. A vendor price change or an empty seat pool is invisible.',
        'Approved opens fulfilment, it does not close the request. Inside a 10% tolerance purchasing proceeds and notes it. Outside it, a re-approval task goes back with the old and new numbers side by side.') +
      ecase('No longer needed', 'The requester lets a stale approval sit, holding budget, a seat or leave days.',
        'Withdraw stays available after approval. It releases the commitment, frees the seat and tells everyone who touched it.') +

      '<tr><td colspan="3" style="padding-top:14px"><span class="ptag ptag--blue">Fairness</span></td></tr>' +
      ecase('Disagreeing with a no', 'The requester argues over Slack, or resubmits hoping for a different reviewer.',
        'A five day dispute window. It goes to the approver\'s manager, never back to the approver, and the original decision is frozen while it is looked at. One dispute per decision.') +
      ecase('Approving your own', 'A manager who is also the budget owner ends up in their own approval chain.',
        'Requester and computed approver are compared at routing time. A match hard blocks and escalates one level up, with the reason shown on the request.') +
      '</tbody></table>' +
      '<p style="margin:12px 0 0;padding-top:11px;border-top:1px solid #DCE3EC;font-size:11.5px;line-height:1.55;color:#5A6577">' +
      'Full set of forty seven in the process log. The ones above are the ones that changed a screen, a state or ' +
      'a table. The rest are noted and deliberately deferred.</p>')
  });

  add({
    id: 'edgeNote', x: 1140, y: 2380, w: 300,
    html: F.note('rose', 'Why this list is the real work',
      'A brief hands you the happy path. Almost every complaint in the original brief is an edge case that ' +
      'nobody designed for: a delegate nobody announced, a request that landed wrong, a decision reversed ' +
      'after the fact. Design the exceptions and the happy path takes care of itself.')
  });

  add({
    id: 'edgeNote2', x: 1140, y: 2680, w: 300,
    html: F.note('grey', 'Deliberately not solved',
      'Requesting on behalf of someone else, on call rotation for approver groups, and multi currency. ' +
      'All are real. None of them changes the shape of the answer, so they are logged rather than half built.')
  });

  /* ═══ 6 · SITEMAP ═══════════════════════════════════════ */
  add({
    id: 'sm0', x: -90, y: 3120, w: 190, chip: 'Sitemap',
    cap: 'Every screen, and who it belongs to',
    fit: { x: -130, y: 2560, w: 1120, h: 1450 },
    html: F.node('start', 'Sign in', 'role decides everything after this')
  });
  add({ id: 'smR', x: 180, y: 2820, w: 190, html: F.node('', 'Requester', 'everyone has this') });
  add({ id: 'smA', x: 180, y: 3120, w: 190, html: F.node('sys', 'Approver', 'manager or domain owner') });
  add({ id: 'smD', x: 180, y: 3480, w: 190, html: F.node('dec', 'Administrator', 'owns the rules') });

  [
    ['My requests', 'state, holder and waiting time per row'],
    ['New request', 'type, then that type\'s questions, then the route panel'],
    ['Request detail', 'owner, chain, timeline, answer a question, dispute, withdraw'],
    ['Notifications', 'owner changed, one question, decided, order blocked'],
    ['What needs approval', 'the routing rules, published in plain language']
  ].forEach(function (t, i) {
    add({ id: 'smr' + i, x: 450, y: 2700 + i * 92, w: 250, html: F.node('', t[0], t[1]) });
  });

  [
    ['Review queue', 'grouped by distance from target'],
    ['Review', 'context pack, five outcomes'],
    ['Cleared without me', 'what the rules did on my behalf, reversible'],
    ['Forwarded by me', 'where it went and why I said so'],
    ['Cover for me', 'dates, who, and what they may decide']
  ].forEach(function (t, i) {
    add({ id: 'sma' + i, x: 450, y: 3060 + i * 92, w: 250, html: F.node('sys', t[0], t[1]) });
  });

  [
    ['Exceptions', 'everything the rules could not resolve alone'],
    ['Analytics', 'lead time by route, reversals, forwards'],
    ['Routing rules', 'when, goes to, and a written why'],
    ['Request types', 'the question sets themselves'],
    ['Approver groups', 'members, targets, cover, thin groups flagged']
  ].forEach(function (t, i) {
    add({ id: 'smd' + i, x: 450, y: 3420 + i * 92, w: 250, html: F.node('dec', t[0], t[1]) });
  });

  ['smR', 'smA', 'smD'].forEach(function (b) { link('sm0', b, { fromSide: 'r', toSide: 'l', tone: 'soft' }); });
  [0, 1, 2, 3, 4].forEach(function (i) {
    link('smR', 'smr' + i, { fromSide: 'r', toSide: 'l', tone: 'soft' });
    link('smA', 'sma' + i, { fromSide: 'r', toSide: 'l', tone: 'soft' });
    link('smD', 'smd' + i, { fromSide: 'r', toSide: 'l', tone: 'soft' });
  });

  add({
    id: 'smNote', x: -90, y: 3320, w: 220,
    html: F.note('grey', 'Seven screens are new',
      'Cleared without me, Forwarded by me, Cover for me, and the four admin screens. They are the honest ' +
      'cost of a system that routes and clears things by itself. Someone has to be able to see what it did.')
  });

  /* ═══ 7 · DATA MODEL ════════════════════════════════════ */
  function ent(name, note, kind, fields) {
    return '<div class="ent' + (kind ? ' ent--' + kind : '') + '">' +
      '<div class="ent__h"><span>' + name + '</span>' + (note ? '<em>' + note + '</em>' : '') + '</div><ul>' +
      fields.map(function (f) {
        return '<li' + (f[2] ? ' class="pk"' : '') + '><span>' + f[0] + '</span><i>' + f[1] + '</i></li>';
      }).join('') + '</ul></div>';
  }

  add({
    id: 'eUser', x: 1620, y: 2820, w: 270, chip: 'Data model',
    cap: 'What has to exist for any of this to be true',
    fit: { x: 1560, y: 2740, w: 1520, h: 1360 },
    html: ent('user', '', '', [
      ['id', 'uuid pk', 1], ['email', 'citext unique'], ['full_name', 'text'],
      ['department_id', 'uuid fk'], ['manager_id', 'uuid fk → user'],
      ['is_active', 'boolean'], ['deactivated_at', 'timestamptz null']
    ])
  });
  add({
    id: 'eGroup', x: 1620, y: 3080, w: 270,
    html: ent('approver_group', 'new', 'new', [
      ['id', 'uuid pk', 1], ['key', 'text unique'], ['label', 'text'],
      ['target_hours', 'integer'], ['fallback_user_id', 'uuid fk → user'],
      ['active_member_count', 'integer generated']
    ])
  });
  add({
    id: 'eMember', x: 1620, y: 3330, w: 270,
    html: ent('group_member', 'new', 'new', [
      ['group_id', 'uuid fk', 1], ['user_id', 'uuid fk', 1],
      ['approval_limit', 'numeric(12,2)'], ['is_active', 'boolean']
    ])
  });
  add({
    id: 'eDeleg', x: 1620, y: 3520, w: 270,
    html: ent('delegation', 'new', 'new', [
      ['id', 'uuid pk', 1], ['from_user_id', 'uuid fk → user'], ['to_user_id', 'uuid fk → user'],
      ['during', 'tstzrange'], ['scope', 'enum routine | all'],
      ['effective_limit', 'numeric(12,2) computed']
    ])
  });
  add({
    id: 'eType', x: 1620, y: 3790, w: 270,
    html: ent('request_type', '', '', [
      ['id', 'uuid pk', 1], ['key', 'text unique'], ['name', 'text'],
      ['owner_group_id', 'uuid fk'], ['retired_at', 'timestamptz null']
    ])
  });

  add({
    id: 'eField', x: 1950, y: 3790, w: 270,
    html: ent('field_def', 'new', 'new', [
      ['id', 'uuid pk', 1], ['type_id', 'uuid fk'], ['key', 'text'],
      ['label', 'text'], ['input_kind', 'enum'], ['is_required', 'boolean'],
      ['feeds_context', 'boolean'], ['feeds_routing', 'boolean']
    ])
  });
  add({
    id: 'eRule', x: 1950, y: 3540, w: 270,
    html: ent('routing_rule', 'new', 'new', [
      ['id', 'uuid pk', 1], ['type_id', 'uuid fk'], ['priority', 'integer'],
      ['predicate', 'jsonb'], ['target_group_ids', 'uuid[]'],
      ['mode', 'enum clear | single | sequential | parallel'], ['rationale', 'text not null']
    ])
  });
  add({
    id: 'ePolicy', x: 1950, y: 3280, w: 270,
    html: ent('policy_version', 'new', 'new', [
      ['id', 'uuid pk', 1], ['policy_key', 'text'], ['version', 'integer'],
      ['body', 'text'], ['effective_from', 'timestamptz'], ['is_retroactive', 'boolean']
    ])
  });
  add({
    id: 'eReq', x: 1950, y: 2820, w: 290,
    html: ent('request', 'core', 'core', [
      ['id', 'uuid pk', 1], ['ref', 'text unique · REQ-4471'],
      ['requester_id', 'uuid fk → user'], ['on_behalf_of_id', 'uuid fk null'],
      ['type_id', 'uuid fk'], ['state', 'enum · 13 values'],
      ['policy_version_id', 'uuid fk · locked at submit'],
      ['amount', 'numeric(12,2) null'], ['currency', 'char(3)'],
      ['submitted_at', 'timestamptz'], ['target_decision_at', 'timestamptz'],
      ['forward_count', 'smallint default 0']
    ])
  });

  add({
    id: 'eVal', x: 2300, y: 3200, w: 270,
    html: ent('field_value', '', '', [
      ['request_id', 'uuid fk', 1], ['field_id', 'uuid fk', 1], ['value', 'jsonb']
    ])
  });
  add({
    id: 'eCtx', x: 2300, y: 3360, w: 270,
    html: ent('context_item', 'new', 'new', [
      ['id', 'uuid pk', 1], ['request_id', 'uuid fk'],
      ['kind', 'enum budget | policy | history | file | inventory'],
      ['headline', 'text'], ['detail', 'text'], ['source_ref', 'text'],
      ['visible_to_delegate', 'boolean default false']
    ])
  });
  add({
    id: 'eChain', x: 2300, y: 2820, w: 270,
    html: ent('approval_step', 'core', 'core', [
      ['id', 'uuid pk', 1], ['request_id', 'uuid fk'], ['seq', 'smallint'],
      ['group_id', 'uuid fk'], ['assignee_id', 'uuid fk null'],
      ['acting_for_id', 'uuid fk null · delegate'],
      ['state', 'enum waiting | open | approved | rejected | skipped'],
      ['opened_at', 'timestamptz'], ['due_at', 'timestamptz'],
      ['paused_ms', 'integer default 0']
    ])
  });

  add({
    id: 'eDec', x: 2650, y: 2820, w: 270,
    html: ent('decision', 'core', 'core', [
      ['id', 'uuid pk', 1], ['step_id', 'uuid fk'],
      ['outcome', 'enum approve | approve_changed | reject | ask | forward'],
      ['reason', 'text · required unless approve'],
      ['changed_fields', 'jsonb null'], ['decided_at', 'timestamptz'],
      ['superseded_by', 'uuid fk null']
    ])
  });
  add({
    id: 'eRoute', x: 2650, y: 3120, w: 270,
    html: ent('routing_event', 'new', 'new', [
      ['id', 'uuid pk', 1], ['request_id', 'uuid fk'],
      ['kind', 'enum assign | forward | delegate | escalate | reassign'],
      ['from_group_id', 'uuid null'], ['to_group_id', 'uuid null'],
      ['rule_id', 'uuid fk null'], ['reason', 'text'], ['at', 'timestamptz']
    ])
  });
  add({
    id: 'eInfo', x: 2650, y: 3400, w: 270,
    html: ent('info_request', 'new', 'new', [
      ['id', 'uuid pk', 1], ['step_id', 'uuid fk'], ['question', 'text'],
      ['answer', 'text null'], ['asked_at', 'timestamptz'], ['answered_at', 'timestamptz null']
    ])
  });
  add({
    id: 'eDisp', x: 2650, y: 3640, w: 270,
    html: ent('dispute', 'new', 'new', [
      ['id', 'uuid pk', 1], ['decision_id', 'uuid fk unique'],
      ['raised_by_id', 'uuid fk'], ['adjudicator_id', 'uuid fk · computed, never chosen'],
      ['grounds', 'text'], ['outcome', 'enum upheld | overturned | more_info null']
    ])
  });
  add({
    id: 'eFul', x: 2650, y: 3900, w: 270,
    html: ent('fulfilment', 'new', 'new', [
      ['id', 'uuid pk', 1], ['request_id', 'uuid fk unique'],
      ['state', 'enum ordering | blocked | shipped | delivered'],
      ['blocked_reason', 'enum price | stock | seats | vendor null'],
      ['quoted_amount', 'numeric(12,2)'], ['variance_pct', 'numeric(5,2) generated']
    ])
  });
  add({
    id: 'eAudit', x: 2300, y: 3620, w: 270,
    html: ent('audit_event', '', '', [
      ['id', 'bigint pk', 1], ['request_id', 'uuid fk'], ['actor_id', 'uuid fk null'],
      ['kind', 'text · includes viewed'], ['payload', 'jsonb'], ['at', 'timestamptz']
    ])
  });

  link('eUser', 'eGroup', { fromSide: 'b', toSide: 't', label: 'N:N', tone: 'soft' });
  link('eGroup', 'eMember', { fromSide: 'b', toSide: 't', label: '1:N', tone: 'soft' });
  link('eMember', 'eDeleg', { fromSide: 'b', toSide: 't', label: 'caps', tone: 'accent' });
  link('eType', 'eField', { fromSide: 'r', toSide: 'l', label: '1:N', tone: 'soft' });
  link('eType', 'eRule', { fromSide: 'r', toSide: 'l', label: '1:N', tone: 'soft' });
  link('eType', 'eReq', { fromSide: 't', toSide: 'l', label: '1:N', tone: 'soft' });
  link('eUser', 'eReq', { fromSide: 'r', toSide: 'l', label: '1:N' });
  link('ePolicy', 'eReq', { fromSide: 't', toSide: 'b', label: 'locked', tone: 'accent' });
  link('eReq', 'eVal', { fromSide: 'b', toSide: 'l', label: '1:N', tone: 'soft' });
  link('eReq', 'eCtx', { fromSide: 'b', toSide: 'l', label: '1:N', tone: 'soft' });
  link('eReq', 'eChain', { fromSide: 'r', toSide: 'l', label: '1:N', tone: 'accent' });
  link('eChain', 'eDec', { fromSide: 'r', toSide: 'l', label: '1:N', tone: 'accent' });
  link('eChain', 'eInfo', { fromSide: 'b', toSide: 'l', label: '1:N', tone: 'soft' });
  link('eReq', 'eRoute', { fromSide: 'b', toSide: 't', label: '1:N', tone: 'accent' });
  link('eDec', 'eDisp', { fromSide: 'b', toSide: 't', label: '0:1', tone: 'soft' });
  link('eReq', 'eFul', { fromSide: 'b', toSide: 't', label: '1:1', tone: 'accent' });
  link('eReq', 'eAudit', { fromSide: 'b', toSide: 't', label: '1:N', tone: 'soft' });

  add({
    id: 'erdKey', x: 1620, y: 4080, w: 620,
    html: F.card(
      '<div class="legend">' +
      '<span><i style="background:#1B222C"></i>would exist anyway</span>' +
      '<span><i style="background:#5D6AE8"></i>core to the fix</span>' +
      '<span><i style="background:#1F8F68"></i>new</span>' +
      '</div>' +
      '<p style="margin:11px 0 0;font-size:12px;line-height:1.55;color:#3A4553">' +
      'Ten tables are new, and each answers a specific failure. <b>approver_group</b> and <b>group_member</b> ' +
      'stop a request routing to one person. <b>routing_rule</b> makes routing editable data with a written ' +
      'reason attached. <b>routing_event</b> is the answer to "who has this and how did it get there". ' +
      '<b>info_request</b> makes asking for one thing a record rather than a Slack message. ' +
      '<b>dispute</b> turns disagreement into a process with an independent adjudicator. ' +
      '<b>fulfilment</b> is the half of the journey the old model had no room for. ' +
      'And <b>policy_version</b> is why a request submitted last month is not judged by this month\'s rules.</p>')
  });

  w.TFBoard.register('develop', {
    pad: 120,
    home: { x: -110, y: -60, w: 1180, h: 700 },
    nodes: nodes,
    links: links
  });
})(window);
