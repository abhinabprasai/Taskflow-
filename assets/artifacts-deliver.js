/* Deliver board — the four screens laid out as the path through them,
   annotated, plus the self-review and the before/after. */
(function (w) {
  var F = w.TFB, SC = w.TF_SCREENS;
  var nodes = [], links = [];
  function add(o) { nodes.push(o); return o; }
  function link(from, to, o) { var l = o || {}; l.from = from; l.to = to; links.push(l); }

  var seed = {
    type: 'supplies', item: 'Ergonomic chair — home setup', cost: 220, catalogue: 'no', site: 'home',
    why: 'Back support — physio recommendation after working from home three days a week.',
    status: 'pending', mode: 'idle'
  };

  var SCREENS = [
    {
      id: 'sc1', x: 0, cap: '01 · Submit', capN: 'requester',
      html: SC.newRequest(seed),
      note: ['amber', 'Intake earns its keep',
        'Four type-specific questions instead of three generic ones — and the panel on the right pays for ' +
        'them immediately: the tier, the person, the typical time. <b>Principle 01 and 03.</b>']
    },
    {
      id: 'sc2', x: 1180, cap: '02 · Track', capN: 'requester',
      html: SC.status(seed),
      note: ['blue', '“Pending” stops being a black box',
        'A named owner, why it is them (Arun is out), a date, and one visible step. The timeline shows what ' +
        'TaskFlow attached on her behalf. <b>Principle 02.</b>']
    },
    {
      id: 'sc3', x: 2360, cap: '03 · Triage', capN: 'approver',
      html: SC.queue(seed),
      note: ['violet', 'A queue, not an inbox',
        'Ordered by distance from each request\'s own target. The green bar is the payoff of tier 0: ' +
        '23 requests resolved today without asking anyone. <b>Principle 03.</b>']
    },
    {
      id: 'sc4', x: 3540, cap: '04 · Decide', capN: 'approver',
      html: SC.review(seed),
      note: ['green', 'Context arrives with the request',
        'Budget, policy, history, and how similar calls went. The amber card is the one thing the form ' +
        'could not answer — the reason “ask for one thing” exists. <b>Principles 01 and 04.</b>']
    }
  ];

  SCREENS.forEach(function (s, i) {
    add({
      id: s.id, x: s.x, y: 0, w: 1040, cls: 'a--screen',
      cap: s.cap, capNote: s.capN,
      chip: s.cap.replace(/^\d+ · /, ''),
      html: s.html
    });
    add({ id: s.id + 'n', x: s.x, y: 810, w: 340, html: F.note(s.note[0], s.note[1], s.note[2]) });
  });

  link('sc1', 'sc2', { fromSide: 'r', toSide: 'l', label: 'submit', tone: 'accent' });
  link('sc2', 'sc3', { fromSide: 'r', toSide: 'l', label: 'meanwhile, in Priya\'s queue', dash: true, tone: 'soft' });
  link('sc3', 'sc4', { fromSide: 'r', toSide: 'l', label: 'opens it', tone: 'accent' });
  link('sc4n', 'sc2n', { fromSide: 'b', toSide: 'b', label: 'ask for one thing returns here', dash: true, tone: 'accent' });

  /* ── screen → principle map ─────────────────────────────── */
  add({
    id: 'map', x: 0, y: 1080, w: 820, chip: 'Principle check',
    cap: 'Does each screen earn its place?',
    html: F.frame('Every screen against the four principles', 'deliver → define',
      '<table class="ptbl"><thead><tr><th style="width:26%">Screen</th>' +
      '<th>01 context</th><th>02 visibility</th><th>03 routing</th><th>04 trust</th></tr></thead><tbody>' +
      '<tr><td><b>Submit</b><br><span style="color:#5A6577">adaptive intake</span></td>' +
      '<td>Asks the questions that <i>are</i> the context</td><td>Shows the reviewer before submit</td>' +
      '<td>Scores the tier live</td><td>—</td></tr>' +
      '<tr><td><b>Track</b><br><span style="color:#5A6577">request detail</span></td>' +
      '<td>Lists what the approver can see</td><td>Owner, delegate reason, date, step count</td>' +
      '<td>Names the tier and why</td><td>Shows the decision reason once made</td></tr>' +
      '<tr><td><b>Triage</b><br><span style="color:#5A6577">review queue</span></td>' +
      '<td>Flags partial context before you open it</td><td>Own clock vs own target per row</td>' +
      '<td>Grouped by tier and urgency</td><td>Auto-cleared items stay visible</td></tr>' +
      '<tr><td><b>Decide</b><br><span style="color:#5A6577">review + context pack</span></td>' +
      '<td>The whole point — pack beside the decision</td><td>Position in queue, time against target</td>' +
      '<td>Tier shown, chain step if tier 2</td><td>Reason required; “ask” instead of guessing</td></tr>' +
      '</tbody></table>' +
      '<p style="margin:12px 0 0;padding-top:11px;border-top:1px solid #DCE3EC;font-size:11.5px;line-height:1.55;color:#5A6577">' +
      'One gap, deliberately: the <b>Submit</b> screen does nothing for principle 04. Trust is earned after ' +
      'a decision, not before one — trying to serve all four on every screen would have made each of them worse.</p>')
  });

  /* ── heuristic self-review ──────────────────────────────── */
  add({
    id: 'heur', x: 880, y: 1080, w: 520, chip: 'Self-review',
    cap: 'Nielsen heuristics, applied to my own screens',
    html: F.frame('What holds up, and what I\'d fix next', 'honest pass',
      F.list([
        { k: '✓', v: '<b>Visibility of system status</b> — owner, step and target on every view of a request.' },
        { k: '✓', v: '<b>Match to the real world</b> — “Waiting on Priya”, not “state: PENDING_L2”.' },
        { k: '✓', v: '<b>Error prevention</b> — the completeness gate blocks at intake instead of making the approver chase.' },
        { k: '✓', v: '<b>Recognition over recall</b> — the context pack sits beside the decision, not behind a link.' },
        { k: '✓', v: '<b>Flexibility</b> — tier 0 is the expert accelerator; tiers 1–2 stay explicit.' },
        { k: '!', v: '<b>User control</b> — tier 0 auto-clear needs a visible, obvious undo inside its 24-hour window. Right now it is a line in a log.' },
        { k: '!', v: '<b>Help users recover</b> — a rejection tells you why, but does not yet offer the obvious next move (resubmit under the catalogue equivalent).' },
        { k: '!', v: '<b>Accessibility</b> — tier currently reads as colour plus a number. The number carries it, but the queue needs a non-colour urgency cue before build.' }
      ]))
  });

  add({
    id: 'test', x: 1460, y: 1080, w: 320,
    html: F.note('rose', 'First thing I\'d test',
      'Five requesters, one task each: submit a chair request on the current generic form, then on this one. ' +
      'Measure completion, drop-off and whether the route preview changes what they write. If people won\'t ' +
      'answer four questions, the whole model needs rethinking — so it gets tested before anything gets built.')
  });

  /* ── before / after ─────────────────────────────────────── */
  add({
    id: 'ba', x: 1840, y: 1080, w: 680, chip: 'Before / after',
    cap: 'The same request, both systems',
    html: F.frame('REQ-4471 — ergonomic chair, £220', 'one object, two outcomes',
      '<table class="ptbl"><thead><tr><th style="width:26%"></th><th style="width:37%">Today</th><th>Proposed</th></tr></thead><tbody>' +
      '<tr><td><b>Form</b></td><td>Three generic fields plus a free-text note.</td><td>Four questions specific to supplies; two of them decide the route.</td></tr>' +
      '<tr><td><b>Who has it</b></td><td>“Pending”.</td><td>Priya Devkota, Facilities — and why it is her rather than Arun.</td></tr>' +
      '<tr><td><b>When</b></td><td>No estimate.</td><td>Thursday 4 PM, from the tier\'s own median.</td></tr>' +
      '<tr><td><b>What the approver sees</b></td><td>The note, and whatever they go and find.</td><td>Budget line, policy §4.2, her March claim, six comparable decisions.</td></tr>' +
      '<tr><td><b>The awkward question</b></td><td>Asked in Slack, or not at all.</td><td>“Ask for one thing”, on the request, clock paused.</td></tr>' +
      '<tr><td><b>Outcome</b></td><td>Approved on a guess. Reversed by Finance six days later.</td><td>Approved in 3h 06m with a recorded reason. Nothing to reverse.</td></tr>' +
      '</tbody></table>')
  });

  link('map', 'heur', { fromSide: 'r', toSide: 'l', tone: 'soft', dash: true, arrow: false });

  w.TFBoard.register('deliver', {
    pad: 120,
    home: 'sc1',
    nodes: nodes,
    links: links
  });
})(window);
