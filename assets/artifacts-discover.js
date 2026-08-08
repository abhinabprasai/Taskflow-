/* Discover board — the brief pulled apart, the causal chain, the
   actor map, the research plan and interview script, the cited
   platform research, and the assumptions that are load bearing. */
(function (w) {
  var F = w.TFB;
  var nodes = [], links = [];
  function add(o) { nodes.push(o); return o; }
  function link(from, to, o) { var l = o || {}; l.from = from; l.to = to; links.push(l); }

  /* ── band 1 · the brief, pulled apart ───────────────────── */
  add({
    id: 'brief', x: 0, y: 0, w: 460, chip: 'The brief',
    cap: 'Source material',
    fit: { x: -30, y: -50, w: 1120, h: 800 },
    html: F.frame('The problem, verbatim', 'given',
      '<p style="margin:0 0 12px;font-size:13px;line-height:1.6;color:#2A3341;font-style:italic">' +
      '“Approvers are missing context when reviewing requests. They often approve or reject without ' +
      'understanding the full picture, leading to reversed decisions and requester frustration. The team ' +
      'has also noticed that approval turnaround time varies a lot depending on the kind of request being ' +
      'submitted, and requesters have complained that it is sometimes unclear who is reviewing their request.”</p>' +
      '<div style="border-top:1px solid #DCE3EC;padding-top:12px">' +
      F.list([
        { k: 'A', v: '<b>Context.</b> Decisions made without the full picture, then reversed.' },
        { k: 'B', v: '<b>Turnaround.</b> Varies a lot by kind of request.' },
        { k: 'C', v: '<b>Ownership.</b> Requesters cannot tell who is reviewing.' }
      ]) + '</div>' +
      '<p style="margin:12px 0 0;font-size:11.5px;color:#5A6577">Two roles named. Four request types named: ' +
      'expense, software access, time off, office supplies.</p>')
  });

  add({ id: 'lblStated', x: 520, y: -36, w: 240, cap: 'What it says' });
  [
    ['Two roles', 'Requester and Approver. That is the brief\'s own model of who is involved.'],
    ['Four request types', 'Expense, access, time off, supplies. Four genuinely different objects.'],
    ['Decisions get reversed', 'Something surfaces after approval that should have surfaced before it.'],
    ['Turnaround varies', 'By kind of request. Named as a symptom, not as a design.'],
    ['The reviewer is invisible', 'People have complained they cannot tell who has it.']
  ].forEach(function (s, i) {
    add({ id: 'st' + i, x: 520, y: i * 134, w: 240, rot: i % 2 ? -.5 : .6, html: F.note('grey', s[0], s[1]) });
  });

  add({ id: 'lblImplied', x: 810, y: -36, w: 260, cap: 'What it implies' });
  [
    ['The cost lands late', 'A reversal means the price of a bad call is paid <b>after</b> approval. That is rework, not delay.'],
    ['The types are not equal', 'Risk, expertise and bandwidth differ per type, so treating them equally is the flaw.'],
    ['Routing is unstable', 'Somebody can pick a request up. If nobody says so, "who has it" has no stable answer.'],
    ['One form, one decision point', 'A single generic form feeding a single generic step would produce all three symptoms.'],
    ['There is no way out', 'Nothing in the brief describes what an approver does with a request that is not theirs.']
  ].forEach(function (s, i) {
    add({ id: 'im' + i, x: 810, y: i * 160, w: 260, rot: i % 2 ? .7 : -.6, html: F.note('amber', s[0], s[1]) });
  });

  link('brief', 'st2', { tone: 'soft', dash: true, arrow: false });
  link('st2', 'im0', { label: 'implies', tone: 'soft' });
  link('st3', 'im1', { label: 'implies', tone: 'soft' });
  link('st4', 'im2', { label: 'implies', tone: 'soft' });

  /* ── band 2 · causal chain ──────────────────────────────── */
  add({
    id: 'k0', x: 1230, y: 300, w: 220, chip: 'Causal chain',
    cap: 'Three symptoms, one cause',
    fit: { x: 1200, y: 100, w: 1300, h: 700 },
    html: F.node('start', 'Context is missing at intake', 'the root')
  });
  add({ id: 'k1', x: 1550, y: 130, w: 210, html: F.node('', 'She chases the requester', 'path one') });
  add({ id: 'k2', x: 1550, y: 300, w: 210, html: F.node('', 'She decides on a guess', 'path two') });
  add({ id: 'k3', x: 1550, y: 470, w: 210, html: F.node('', 'It is not hers to decide', 'path three') });
  add({ id: 'k4', x: 1860, y: 130, w: 210, html: F.node('dec', 'Turnaround stretches', 'symptom B') });
  add({ id: 'k5', x: 1860, y: 300, w: 210, html: F.node('stop', 'The decision gets reversed', 'symptom A') });
  add({ id: 'k6', x: 1860, y: 470, w: 210, html: F.node('stop', 'It sits, because there is no forward action', 'unnamed in the brief') });
  add({
    id: 'k7', x: 2180, y: 300, w: 230,
    html: F.node('stop', 'The requester cannot tell who has it, or why it moved', 'symptom C')
  });

  link('k0', 'k1', { fromSide: 'r', toSide: 'l', label: 'either' });
  link('k0', 'k2', { fromSide: 'r', toSide: 'l', label: 'or' });
  link('k0', 'k3', { fromSide: 'r', toSide: 'l', label: 'or', tone: 'accent' });
  link('k1', 'k4', { fromSide: 'r', toSide: 'l' });
  link('k2', 'k5', { fromSide: 'r', toSide: 'l', tone: 'accent' });
  link('k3', 'k6', { fromSide: 'r', toSide: 'l', tone: 'accent' });
  link('k4', 'k7', { fromSide: 'r', toSide: 'l' });
  link('k5', 'k7', { fromSide: 'r', toSide: 'l', tone: 'accent' });
  link('k6', 'k7', { fromSide: 'r', toSide: 'l', tone: 'accent' });

  add({
    id: 'chainNote', x: 1230, y: 560, w: 250,
    html: F.note('violet', 'The third path',
      'The brief never mentions it, but it is the most common one in every comparable product: the request ' +
      'is fine, the person holding it simply cannot act on it. Nothing in the described system has an answer.')
  });

  /* ── band 3 · actor map ─────────────────────────────────── */
  add({
    id: 'who', x: 0, y: 920, w: 250, chip: 'Actor map',
    cap: 'Who is actually involved',
    fit: { x: -40, y: 850, w: 1560, h: 780 },
    html: F.card('<div style="font-size:13px;font-weight:600;margin-bottom:6px">Requester</div>' +
      '<p style="margin:0;font-size:12px;line-height:1.5;color:#5A6577">Any employee. Submits reactively, ' +
      'when friction shows up in the work they were actually doing.</p>')
  });

  [
    ['Expense reimbursement', 'amount, budget line, receipt'],
    ['Software access', 'tool, data tier, seat cost'],
    ['Time off', 'dates, team coverage'],
    ['Office supplies', 'item, cost, catalogue status'],
    ['Something else', 'no owner yet']
  ].forEach(function (t, i) {
    add({ id: 'rt' + i, x: 340, y: 920 + i * 106, w: 230, html: F.node(i === 4 ? 'dec' : '', t[0], t[1]) });
  });

  [
    ['Finance and budget', 'expense, and any recurring spend'],
    ['IT and security', 'software access, asset stock'],
    ['Direct manager', 'time off, first line spend'],
    ['Facilities', 'physical supplies'],
    ['Triage', 'anything with no owner']
  ].forEach(function (t, i) {
    add({ id: 'ar' + i, x: 720, y: 920 + i * 106, w: 240, html: F.node(i === 4 ? 'dec' : 'sys', t[0], t[1]) });
  });

  add({
    id: 'sup', x: 1110, y: 880, w: 320,
    cap: 'Everyone the brief left out',
    html: F.card(F.list([
      { k: '↺', v: '<b>Stand-in.</b> Covers when the owner is away. Implied by "unclear who is reviewing".' },
      { k: '↑', v: '<b>Escalation lead.</b> Picks it up when a target passes. Implied by "turnaround varies".' },
      { k: '⚖', v: '<b>Adjudicator.</b> Hears a disputed decision. Implied by "reversed decisions".' },
      { k: '📦', v: '<b>Fulfilment owner.</b> Raises the order after the yes. Invisible in the brief, and half the wait.' },
      { k: '⚙', v: '<b>Workflow admin.</b> Owns the routing rules, and answers for why it went there.' }
    ]))
  });

  add({
    id: 'split', x: 1110, y: 1330, w: 320,
    html: F.note('violet', 'The load bearing decision',
      '"Approver" is four groups with four levels of default context and four kinds of bandwidth. That single ' +
      'split explains symptom A and symptom B without needing a second root cause. Every artifact after this ' +
      'one depends on it, which is why it was confirmed before anything was built on top.')
  });

  link('who', 'rt0', { fromSide: 'r', toSide: 'l', tone: 'soft' });
  link('who', 'rt1', { fromSide: 'r', toSide: 'l', tone: 'soft' });
  link('who', 'rt2', { fromSide: 'r', toSide: 'l', tone: 'soft' });
  link('who', 'rt3', { fromSide: 'r', toSide: 'l', tone: 'soft' });
  link('who', 'rt4', { fromSide: 'r', toSide: 'l', tone: 'soft' });
  link('rt0', 'ar0', { fromSide: 'r', toSide: 'l' });
  link('rt0', 'ar2', { fromSide: 'r', toSide: 'l', dash: true, label: 'under £200' });
  link('rt1', 'ar1', { fromSide: 'r', toSide: 'l' });
  link('rt1', 'ar0', { fromSide: 'r', toSide: 'l', dash: true, label: 'if it costs money' });
  link('rt2', 'ar2', { fromSide: 'r', toSide: 'l' });
  link('rt3', 'ar3', { fromSide: 'r', toSide: 'l' });
  link('rt3', 'ar0', { fromSide: 'r', toSide: 'l', dash: true, label: 'over £500' });
  link('rt4', 'ar4', { fromSide: 'r', toSide: 'l', tone: 'accent' });
  link('ar1', 'sup', { fromSide: 'r', toSide: 'l', tone: 'soft', dash: true });

  /* ── band 4 · research plan ─────────────────────────────── */
  add({
    id: 'plan', x: 0, y: 1780, w: 520, chip: 'Research plan',
    cap: 'What I would run, and why that shape',
    html: F.frame('The study I would run before designing anything', 'not run: fictional users',
      '<table class="ptbl"><tbody>' +
      '<tr><td style="width:34%"><b>Method</b></td><td>Contextual interviews at the desk, not in a meeting room. ' +
      'Approvals happen inside other work, so I want to see the tab it is buried in.</td></tr>' +
      '<tr><td><b>Who</b></td><td>6 requesters across departments, 4 managers, 3 domain owners, 1 workflow admin. ' +
      'Weighted toward approvers because that is where the described pain sits.</td></tr>' +
      '<tr><td><b>Length</b></td><td>45 minutes. 10 warm up, 20 on a specific recent request, 10 on the queue itself, 5 to close.</td></tr>' +
      '<tr><td><b>Also</b></td><td>Pull 90 days of real approval logs first. Lead time by type, handoff count, ' +
      'rejection reasons, reversal count. Interviews explain the numbers, they do not replace them.</td></tr>' +
      '<tr><td><b>Analysis</b></td><td>Affinity mapping across all fourteen sessions, then a service blueprint per ' +
      'request type so the backstage steps are visible next to the frontstage ones.</td></tr>' +
      '</tbody></table>' +
      '<p style="margin:12px 0 0;padding-top:11px;border-top:1px solid #DCE3EC;font-size:11.5px;line-height:1.55;color:#5A6577">' +
      '<b>The instrumentation comes first on purpose.</b> The brief says turnaround "varies a lot". Without a ' +
      'baseline, faster and better are opinions.</p>')
  });

  add({
    id: 'qs', x: 570, y: 1780, w: 660, chip: 'Research questions',
    cap: 'Each one tied to a decision it would change',
    html: F.frame('Questions worth asking, and what turns on the answer', 'a question that changes nothing is not a research question',
      '<table class="ptbl"><thead><tr><th style="width:47%">Question</th><th>What I do differently depending on the answer</th></tr></thead><tbody>' +
      '<tr><td><b>What does an approver actually go and look up before deciding?</b> Name the tab, the person, the spreadsheet.</td>' +
      '<td>This is the contents of the context pack. If they mostly ask the requester, intake changes. If they mostly check a system, integration changes.</td></tr>' +
      '<tr><td><b>Of your last ten decisions, how many did you make without something you wanted?</b></td>' +
      '<td>Sets the size of the problem. Under two and this is a visibility project, not a context project.</td></tr>' +
      '<tr><td><b>Walk me through the last request you reversed. What surfaced, and when?</b></td>' +
      '<td>Decides whether reversal is a data timing problem, a policy problem, or an authority problem. Three very different fixes.</td></tr>' +
      '<tr><td><b>What happens today when a request reaches you that is not yours to decide?</b></td>' +
      '<td>If they forward it informally, formalise the path. If they reject it so it can be resubmitted, the metrics are lying about rejection rate.</td></tr>' +
      '<tr><td><b>When you are away, what happens to your queue, and who tells the requester?</b></td>' +
      '<td>Decides whether delegation is a settings screen or a routing model. Almost certainly the second.</td></tr>' +
      '<tr><td><b>Which of your requests could safely skip you entirely?</b></td>' +
      '<td>Draws the auto-clear line from the people who own the risk, rather than from a designer guessing a threshold.</td></tr>' +
      '<tr><td><b>Do you batch approvals, or do them as they arrive?</b></td>' +
      '<td>Batchers need a queue built for scanning and bulk action. Interrupt driven approvers need notifications that carry enough to decide from.</td></tr>' +
      '<tr><td><b>Requester: what do you do in the gap between submitting and hearing back?</b></td>' +
      '<td>If the answer is "ask someone", the fix is visibility. If it is "buy it anyway and claim later", the fix is speed, and the priority order flips.</td></tr>' +
      '<tr><td><b>Requester: how much more would you fill in for a same day answer?</b></td>' +
      '<td>The single riskiest assumption in the whole design. Everything downstream rests on this trade being acceptable.</td></tr>' +
      '<tr><td><b>What happens between approved and actually having the thing?</b></td>' +
      '<td>Decides whether fulfilment belongs in this product or behind an integration. Either way the requester needs to see it.</td></tr>' +
      '</tbody></table>')
  });

  add({
    id: 'script', x: 1280, y: 1780, w: 620, chip: 'Interview script',
    cap: 'The 45 minutes, in order',
    html: F.frame('Session guide', 'behaviour first, opinions last',
      '<div style="font-size:11.5px;line-height:1.6;color:#3A4553">' +
      '<p style="margin:0 0 6px"><b>1. Warm up, 5 min.</b> What is your role, and where do approvals sit in your week? ' +
      'Roughly how many a week? <i>Purpose: frame and volume, and it relaxes people.</i></p>' +
      '<p style="margin:0 0 6px"><b>2. Artefact tour, 8 min.</b> Open the thing you actually use. Show me what is in ' +
      'there right now. Which one would you do first, and why that one? <i>Purpose: watch real triage instead of ' +
      'asking about it.</i></p>' +
      '<p style="margin:0 0 6px"><b>3. Critical incident, 15 min.</b> Tell me about the last request you were unsure ' +
      'about. Take me through it from the moment it appeared. What did you do next? Where did you look? Who did you ask? ' +
      'What did you decide in the end, and how did you feel afterwards? <i>Purpose: the whole study lives here. ' +
      'One real story beats ten general opinions.</i></p>' +
      '<p style="margin:0 0 6px"><b>4. The bad one, 8 min.</b> Now the last one that came back on you, or that you ' +
      'later wished you had decided differently. What surfaced afterwards? Could you have known at the time? ' +
      '<i>Purpose: separates missing information from missing authority.</i></p>' +
      '<p style="margin:0 0 6px"><b>5. Exceptions, 5 min.</b> When did you last get one that was not yours? ' +
      'What did you do? What happens when you are on leave? <i>Purpose: the third path, which the brief never mentions.</i></p>' +
      '<p style="margin:0 0 6px"><b>6. Trade off probe, 3 min.</b> If I could give you everything you needed to decide ' +
      'in one screen, but the requester had to answer three more questions, would you take that deal? Would they? ' +
      '<i>Purpose: tests the core assumption out loud.</i></p>' +
      '<p style="margin:0"><b>7. Close, 1 min.</b> What did I not ask about that matters? ' +
      '<i>Purpose: consistently the most useful minute in the session.</i></p>' +
      '<p style="margin:10px 0 0;padding-top:9px;border-top:1px solid #DCE3EC;color:#5A6577">' +
      '<b>Rules for myself.</b> No leading questions. No demoing anything. If they say "it is fine", ask for the last ' +
      'time it was not. Past behaviour only. Nothing about what they would like.</p>' +
      '</div>')
  });

  /* ── band 5 · secondary research ────────────────────────── */
  /* ── benchmark evidence ─────────────────────────────────── */
  add({
    id: 'evidence', x: 0, y: 3820, w: 1180, chip: 'Benchmarks',
    cap: 'Numbers I could put a name and a URL against',
    html: F.frame('What the industry data says about this exact problem', 'secondary research · named sources',
      '<table class="ptbl"><thead><tr><th style="width:15%">Number</th><th style="width:44%">Finding</th>' +
      '<th>Source</th></tr></thead><tbody>' +

      '<tr><td colspan="3" style="padding-top:8px"><span class="ptag ptag--rose">The cost of landing with the wrong person</span></td></tr>' +
      '<tr><td><b>41%</b></td><td>of incidents are reassigned at least once. 28% once, 8% twice, 3% three times, 1% four times.</td>' +
      '<td>HappySignals, Global IT Experience Benchmark 2024 <span style="color:#8B95A6">(1.86m responses, 130+ countries)</span></td></tr>' +
      '<tr><td><b>2h02m → 9h08m</b></td><td>Lost employee time compounds with every reassignment: 2h02m at zero, 3h56m at one, 5h57m at two, 7h38m at three, 9h08m at four. Satisfaction falls from +85 to +56 in step.</td>' +
      '<td>HappySignals, Global IT Experience Benchmark 2024</td></tr>' +
      '<tr><td><b>32%</b></td><td>of operations professionals say internal requests routinely go to the wrong person or team.</td>' +
      '<td>Zapier, Work Requests Report <span style="color:#8B95A6">(~800 PM and ops professionals)</span></td></tr>' +

      '<tr><td colspan="3" style="padding-top:12px"><span class="ptag ptag--amber">The cost of missing context</span></td></tr>' +
      '<tr><td><b>93%</b></td><td>receive requests with missing information. 48% say requests lack a clear description of what is even being asked.</td>' +
      '<td>Zapier, Work Requests Report</td></tr>' +
      '<tr><td><b>44%</b></td><td>say chasing updates and approvals is a constant part of the job. 63% report delayed or lost revenue because of it.</td>' +
      '<td>Zapier, Work Requests Report</td></tr>' +
      '<tr><td><b>3h18m</b></td><td>of productive time lost per resolved IT incident, up from 3h03m in 2021. Service requests cost about 2h47m each.</td>' +
      '<td>HappySignals, Global IT Benchmark 2026 <span style="color:#8B95A6">(1.77m responses)</span></td></tr>' +

      '<tr><td colspan="3" style="padding-top:12px"><span class="ptag ptag--violet">Turnaround genuinely varies by type</span></td></tr>' +
      '<tr><td><b>2.0 vs 1.0 days</b></td><td>Median time to issue a purchase order after a requisition: 2.0 days for goods, 1.0 day for services. A 2x spread driven purely by what is being asked for.</td>' +
      '<td>APQC Open Standards Benchmarking, measures 109625 and 109626</td></tr>' +
      '<tr><td><b>$14 → $54+</b></td><td>Cost to process a single purchase order, best to worst. Across 100,000 POs a year that gap is over $4m.</td>' +
      '<td>APQC, procurement benchmark study</td></tr>' +
      '<tr><td><b>3.1 vs 17.4 days</b></td><td>Invoice processing time, best in class against everyone else. Average $9.40 per invoice, $2.78 best in class.</td>' +
      '<td>Ardent Partners / industry AP benchmark</td></tr>' +
      '</tbody></table>' +
      '<p style="margin:12px 0 0;padding-top:11px;border-top:1px solid #DCE3EC;font-size:11.5px;line-height:1.6;color:#5A6577">' +
      '<b>Why this changed the design.</b> I invented the “dead ends” principle from reading product docs, then ' +
      'found HappySignals had already measured it across 1.86 million responses. Reassignment is not an edge ' +
      'case, it happens to 41% of tickets, and each hop costs about two hours. That is the single strongest ' +
      'argument in this whole case study for making forwarding a designed action instead of a workaround. ' +
      'The APQC 2x spread is the other one: it says turnaround <i>should</i> vary by type, which is the reframe ' +
      'the brief needed.</p>')
  });

  add({
    id: 'secondary', x: 0, y: 2700, w: 1180, chip: 'Competitive teardown',
    cap: 'Ten products, read against the same four questions',
    html: F.frame('Competitive teardown: what each product does about the four things TaskFlow is bad at', 'ServiceNow · Jira SM · Freshservice · Zendesk · Kissflow · Coupa · SAP Ariba · Ramp · Okta IG · Salesforce',
      '<table class="ptbl"><thead><tr><th style="width:15%">Product</th><th style="width:38%">What it does</th>' +
      '<th>What I took from it</th></tr></thead><tbody>' +

      '<tr><td><b>ServiceNow</b><br>' + F.tags(['itsm|blue']) + '</td>' +
      '<td>Delegation is set by the owner and covers approvals and assignments for a date range. A delegate cannot ' +
      'delegate onward, which the platform enforces to keep the audit trail intact. Reassignment across assignment ' +
      'groups is limited to admins and current group members.</td>' +
      '<td>Cover for me, with dates and a scope. No chained delegation. Requests route to a <b>group</b>, so a ' +
      'single person is never the only path.</td></tr>' +

      '<tr><td><b>Jira Service Management</b><br>' + F.tags(['itsm|blue']) + '</td>' +
      '<td>A request type carries its own field set, including fields hidden from the portal but visible to the team. ' +
      'Queues are filtered views built with JQL. SLAs are time goals with start, pause and stop conditions, shown ' +
      'on the item and as a queue column.</td>' +
      '<td>Adaptive intake per type. A queue that is a view over a rule, not an inbox. And a pausable clock, ' +
      'which is exactly what makes "ask for one thing" fair to measure.</td></tr>' +

      '<tr><td><b>Coupa</b><br>' + F.tags(['procurement|blue']) + '</td>' +
      '<td>Approval chains build from a user hierarchy plus approval limits. Requisitions move through Ordered and ' +
      'Received as distinct states after approval. Coupa notes each extra approver adds roughly a day.</td>' +
      '<td>Approved is not the end state. Ordering, blocked, shipped and delivered are separate. And a chain length ' +
      'has a measurable cost, which is why two steps is the ceiling here.</td></tr>' +

      '<tr><td><b>Okta Identity Governance</b><br>' + F.tags(['access|blue']) + '</td>' +
      '<td>Conditions define who may request what, for how long, and the approval sequence per app. Separation of ' +
      'duties rules can allow or block requests that create a conflict.</td>' +
      '<td>Data tier and duration as routing inputs rather than form decoration. And a hard block on approving your ' +
      'own request, computed at routing time.</td></tr>' +

      '<tr><td><b>Salesforce</b><br>' + F.tags(['crm|blue']) + '</td>' +
      '<td>Submitters can recall an in progress approval if the process allows it. Approvers can reassign a request. ' +
      'A delegate may approve only when the step explicitly permits it.</td>' +
      '<td>Withdraw stays available while a request is in flight. Forwarding is a first class action. A stand-in ' +
      'inherits permission deliberately, never by accident.</td></tr>' +

      '<tr><td><b>Zendesk</b><br>' + F.tags(['ticketing|blue']) + '</td>' +
      '<td>Tickets are assigned to a group and an agent, and reassignment across groups is routine. Guidance is to ' +
      'move a group\'s tickets before removing an agent. Models agent availability, but has no approver delegation.</td>' +
      '<td>Group first assignment, and blocking the removal of the last active member of a group until a successor ' +
      'exists.</td></tr>' +

      '<tr><td><b>Kissflow</b><br>' + F.tags(['workflow|blue']) + '</td>' +
      '<td>The only one that treats misroute semantically: <b>Reassign</b>, <b>Reject</b> and <b>Send back</b> are ' +
      'three separate escapes, plus an admin backstop for orphaned items.</td>' +
      '<td>Forward, reject and ask are genuinely different verbs and should not share a button. This is where ' +
      '“Not my queue” came from.</td></tr>' +

      '<tr><td><b>Freshservice</b><br>' + F.tags(['itsm|blue']) + '</td>' +
      '<td>Delegation is split between approver delegation and agent time off, which are configured separately. ' +
      'Moving a ticket between workspaces permanently deletes workspace-local field values.</td>' +
      '<td>Do not make reclassification destructive. And do not split “I am away” into two settings, because ' +
      'people will set one and not the other.</td></tr>' +

      '<tr><td><b>SAP Ariba</b><br>' + F.tags(['procurement|blue']) + '</td>' +
      '<td>Guided buying lets the requester preview the entire approval graph before submitting. Reassignment ' +
      'covers requester, preparer and approver roles, including for inactive users.</td>' +
      '<td>Show the route <i>before</i> submit, not after. That single idea became the panel on the create screen.</td></tr>' +

      '<tr><td><b>Ramp</b><br>' + F.tags(['spend|blue']) + '</td>' +
      '<td>1,000-character step instructions and checklists push context to the approver. But a delegate is added ' +
      '<i>alongside</i> the original rather than replacing them, and already-assigned items cannot be clawed back.</td>' +
      '<td>Cover has to move work already in flight, not just new arrivals. That is a rule in the design now.</td></tr>' +

      '</tbody></table>' +
      '<p style="margin:12px 0 0;padding-top:11px;border-top:1px solid #DCE3EC;font-size:11.5px;line-height:1.6;color:#5A6577">' +
      '<b>The pattern across all ten.</b> Routing is solved everywhere. Misroute is solved almost nowhere: only ' +
      'Kissflow treats it as its own verb, while ServiceNow and Zendesk reduce it to editing an assignee field, ' +
      'and Jira and Freshservice make it a heavyweight Move that destroys data. Context is designed by an admin ' +
      'months before the decision it has to support, and frozen at submit, so no product lets an approver ask for ' +
      'the one missing thing without rejecting. And what happens after approval only exists where the product owns ' +
      'fulfilment: ServiceNow and Freshservice model it, Jira and Salesforce end at the decision, which is exactly ' +
      'where unexplained turnaround accumulates.<br><br>' +
      '<b>The seam nobody owns:</b> an approver without context has no route forward except reject, a misrouted ' +
      'request cannot be redirected without losing data or losing the signal that intake was wrong, and a requester ' +
      'is almost never told whether the person holding their request is even at work. That is the gap this design ' +
      'aims at.</p>')
  });

  add({
    id: 'reframe', x: 1240, y: 2700, w: 320,
    html: F.note('green', 'The reframe this produced',
      'Turnaround <b>should</b> vary by request type. Variation is only a defect when it is accidental: when a ' +
      '£10 desk lamp waits as long as a £2,000 laptop because both took the same one size path. ' +
      'The goal is not faster. It is predictable, and explainable.')
  });

  add({
    id: 'reframe2', x: 1240, y: 3010, w: 320,
    html: F.note('rose', 'What the category does not solve',
      'Every product above can forward a request. Almost none of them tell the original requester what moved and ' +
      'why, or protect them from the clock restarting. That gap is where this design tries to be better rather ' +
      'than equal.')
  });

  add({
    id: 'assumptions', x: 1620, y: 2700, w: 560, chip: 'Assumptions',
    cap: 'Logged, not hidden',
    html: F.frame('Working assumptions, and what would break them', 'revisit when real data appears',
      '<table class="ptbl"><thead><tr><th style="width:52%">Assumption</th><th>How I would know it is wrong</th></tr></thead><tbody>' +
      '<tr><td><b>01</b> Approval is single or multi step depending on type and value.</td><td>Log analysis shows a flat one step chain everywhere.</td></tr>' +
      '<tr><td><b>02</b> Reversed means overturned later when something surfaces.</td><td>Interviews describe a formal appeal instead, which would make dispute the primary flow, not a safety net.</td></tr>' +
      '<tr><td><b>03</b> Requesters see a status but not a named reviewer or a date.</td><td>A screenshot showing a name. Then this is a trust problem, not an information one.</td></tr>' +
      '<tr><td><b>04</b> Roughly 200 to 2,000 people, several departments, hybrid.</td><td>Under 50 people makes routing rules heavier than the problem.</td></tr>' +
      '<tr><td><b>05</b> TaskFlow exists already. This is a redesign.</td><td>The brief says the team "noticed" a problem, which needs a running system.</td></tr>' +
      '<tr><td><b>06</b> Approvers do this between other work, not as the job.</td><td>A dedicated approvals team would change the queue design completely.</td></tr>' +
      '<tr><td><b>07</b> Requesters will answer more questions for a predictable answer.</td><td>Usability testing. This is the one I would test first, because everything rests on it.</td></tr>' +
      '</tbody></table>')
  });

  w.TFBoard.register('discover', { pad: 110, nodes: nodes, links: links });
})(window);
