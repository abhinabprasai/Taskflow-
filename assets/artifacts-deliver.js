/* Deliver board — the real screens, placed as the path through
   them, annotated, plus the principle check and the self review. */
(function (w) {
  var F = w.TFB, SC = w.TF_SCREENS;
  var nodes = [], links = [];
  function add(o) { nodes.push(o); return o; }
  function link(from, to, o) { var l = o || {}; l.from = from; l.to = to; links.push(l); }

  function sess(role, domain, screen, reqId, mode) {
    return {
      signedIn: true, role: role, domain: domain || 'facilities', screen: screen,
      reqId: reqId || 'REQ-4471', mode: mode || 'idle',
      draft: {
        type: 'supplies',
        answers: {
          item: 'Ergonomic chair, home setup', cost: '220', catalogue: 'No, something specific',
          site: 'Home address', why: 'Back support, physio recommendation after three days a week at home.'
        }
      }
    };
  }

  var SCREENS = [
    {
      id: 'sc0', cap: '01 · Sign in', capN: 'any role', chip: 'Sign in',
      render: function () { return SC.signin(sess('requester', 'facilities', 'signin')); },
      note: ['grey', 'Four roles, one set of data',
        'The brief names two roles. Four exist. Every one of them shares the same requests, so a decision made ' +
        'as an approver is what the requester sees when you switch back.']
    },
    {
      id: 'sc1', cap: '02 · Submit', capN: 'Maya, requester', chip: 'Submit',
      render: function () { return SC.new(sess('requester', 'facilities', 'new')); },
      note: ['amber', 'The panel pays for the questions',
        'Five type specific questions instead of three generic ones. The right hand panel re-routes as she types ' +
        'and names the person, the rule and the usual time before she commits.']
    },
    {
      id: 'sc2', cap: '03 · Track', capN: 'Maya, requester', chip: 'Track',
      render: function () { return SC.detail(sess('requester', 'facilities', 'detail', 'REQ-4471')); },
      note: ['blue', 'Pending stops being a black box',
        'A named owner, why it is her rather than Arun, a date, the chain, and after approval the order itself. ' +
        'Nothing on this screen is new information to the system. It just never said any of it.']
    },
    {
      id: 'sc3', cap: '04 · Triage', capN: 'Priya, Facilities', chip: 'Triage',
      render: function () { return SC.queue(sess('specialist', 'facilities', 'queue')); },
      note: ['violet', 'A queue, not an inbox',
        'Ordered by distance from each request\'s own target rather than arrival time. The green bar at the ' +
        'bottom is the payoff: twenty three requests resolved today without asking her anything.']
    },
    {
      id: 'sc4', cap: '05 · Decide', capN: 'Priya, Facilities', chip: 'Decide',
      render: function () { return SC.review(sess('specialist', 'facilities', 'review', 'REQ-4471')); },
      note: ['green', 'Context arrives with the request',
        'Budget, policy, her claim history, and how seven comparable calls went. The amber card is the one ' +
        'thing the form could not answer, which is precisely what "ask for one thing" exists for.']
    },
    {
      id: 'sc5', cap: '06 · Not my queue', capN: 'Priya, Facilities', chip: 'Wrong queue',
      render: function () { return SC.review(sess('specialist', 'facilities', 'review', 'REQ-4482', 'forward')); },
      note: ['rose', 'The action the brief was missing',
        'A monitor is IT asset stock, not a supplies catalogue item. Forwarding is not a rejection: the clock ' +
        'keeps running from the original submit, the reason is recorded, and Tom is told what moved and why.']
    },
    {
      id: 'sc6', cap: '07 · Answer for it', capN: 'Noor, administrator', chip: 'Admin',
      render: function () { return SC.exceptions(sess('admin', 'facilities', 'exceptions')); },
      note: ['grey', 'The price of automation',
        'If the system routes, escalates, splits and clears things by itself, somebody has to be able to see ' +
        'what it did. Every row here is a case the rules could not close on their own.']
    }
  ];

  SCREENS.forEach(function (s, i) {
    var x = i * 1250;
    add({
      id: s.id, x: x, y: 0, w: 1120, cls: 'a--screen',
      cap: s.cap, capNote: s.capN, chip: s.chip,
      html: s.render()
    });
    add({ id: s.id + 'n', x: x, y: 830, w: 360, html: F.note(s.note[0], s.note[1], s.note[2]) });
  });

  link('sc0', 'sc1', { fromSide: 'r', toSide: 'l', label: 'sign in as Maya', tone: 'soft' });
  link('sc1', 'sc2', { fromSide: 'r', toSide: 'l', label: 'submit', tone: 'accent' });
  link('sc2', 'sc3', { fromSide: 'r', toSide: 'l', label: 'switch to Priya', dash: true, tone: 'soft' });
  link('sc3', 'sc4', { fromSide: 'r', toSide: 'l', label: 'open it', tone: 'accent' });
  link('sc4', 'sc5', { fromSide: 'r', toSide: 'l', label: 'a different request', dash: true, tone: 'soft' });
  link('sc5', 'sc6', { fromSide: 'r', toSide: 'l', label: 'lands here too', dash: true, tone: 'soft' });
  link('sc4n', 'sc2n', { fromSide: 'b', toSide: 'b', label: 'ask for one thing goes back here', dash: true, tone: 'accent' });

  /* ── principle check ────────────────────────────────────── */
  add({
    id: 'map', x: 0, y: 1120, w: 980, chip: 'Principle check',
    cap: 'Does each screen earn its place',
    html: F.frame('Every screen against the five principles', 'deliver checked back against define',
      '<table class="ptbl"><thead><tr><th style="width:20%">Screen</th>' +
      '<th>01 context</th><th>02 visibility</th><th>03 routing</th><th>04 no dead ends</th><th>05 trust</th></tr></thead><tbody>' +
      '<tr><td><b>Submit</b></td>' +
      '<td>Asks the questions that <i>are</i> the context</td><td>Names the owner before she commits</td>' +
      '<td>Routes live as she types</td><td>Duplicate check, and a type for "not sure"</td><td>Locks the policy version</td></tr>' +
      '<tr><td><b>Track</b></td>' +
      '<td>Lists what the approver can see</td><td>Owner, why them, date, chain, order status</td>' +
      '<td>Names the rule that routed it</td><td>Withdraw, dispute, answer in place</td><td>Shows the recorded reason</td></tr>' +
      '<tr><td><b>Triage</b></td>' +
      '<td>Flags partial context before you open it</td><td>Own clock against own target per row</td>' +
      '<td>Grouped by urgency, not arrival</td><td>Cleared and forwarded stay visible</td><td>Nothing disappears quietly</td></tr>' +
      '<tr><td><b>Decide</b></td>' +
      '<td>The pack sits beside the answers</td><td>Position in queue, time against target</td>' +
      '<td>Shows which half of a split you own</td><td>Forward, ask, change, all first class</td><td>Reason required, budget re-read</td></tr>' +
      '<tr><td><b>Admin</b></td>' +
      '<td>Shows where context was thin</td><td>Every automatic action listed</td>' +
      '<td>Rules are editable data</td><td>Everything unresolved surfaces here</td><td>Written reason on every rule</td></tr>' +
      '</tbody></table>' +
      '<p style="margin:12px 0 0;padding-top:11px;border-top:1px solid #DCE3EC;font-size:11.5px;line-height:1.55;color:#5A6577">' +
      'The Submit screen does least for principle 05, and that is right. Trust is earned after a decision, ' +
      'not before one. Forcing all five onto every screen would have made each of them worse.</p>')
  });

  /* ── self review ────────────────────────────────────────── */
  add({
    id: 'heur', x: 1040, y: 1120, w: 560, chip: 'Self review',
    cap: 'Nielsen heuristics, on my own screens',
    html: F.frame('What holds up, and what I would fix next', 'honest pass',
      F.list([
        { k: '✓', v: '<b>Visibility of system status</b>. Owner, step, target and order state on every view of a request.' },
        { k: '✓', v: '<b>Match to the real world</b>. "Priya, covering for Arun" rather than state: PENDING_L2.' },
        { k: '✓', v: '<b>Error prevention</b>. Submit is held until the required field is there, so the approver never inherits a gap.' },
        { k: '✓', v: '<b>Recognition over recall</b>. The context pack sits beside the decision, not behind a link.' },
        { k: '✓', v: '<b>User control</b>. Withdraw after approval, undo an auto-clear, dispute a rejection, all reachable in one click.' },
        { k: '!', v: '<b>Consistency</b>. Five outcomes on the review screen is one more than most people can hold. Approve with a change probably belongs inside Approve, not beside it.' },
        { k: '!', v: '<b>Aesthetic and minimalist design</b>. The context pack is four cards on this request. On a complex expense it could be nine, and there is no rule yet for what gets collapsed.' },
        { k: '!', v: '<b>Accessibility</b>. Urgency currently reads as colour plus a number. The number carries it, but the queue needs a non colour cue before this ships.' },
        { k: '!', v: '<b>Help and documentation</b>. "What needs approval" is published, but nothing on the review screen explains the forwarding cap until you hit it.' }
      ]))
  });

  add({
    id: 'test', x: 1650, y: 1120, w: 330,
    html: F.note('rose', 'First thing I would test',
      'Five requesters, one task each, on the current generic form and then on this one. Measure completion, ' +
      'drop off, and whether seeing the route changes what they write. If people will not answer five questions, ' +
      'the whole model needs rethinking, so it gets tested before anything gets built.')
  });

  add({
    id: 'test2', x: 1650, y: 1420, w: 330,
    html: F.note('violet', 'Second thing',
      'Watch three approvers work a real queue for an hour. The claim that a context pack makes decisions faster ' +
      'and safer is the one I am least able to prove from a prototype.')
  });

  /* ── before and after ───────────────────────────────────── */
  add({
    id: 'ba', x: 2030, y: 1120, w: 760, chip: 'Before and after',
    cap: 'The same request, both systems',
    html: F.frame('REQ-4471, ergonomic chair, £220', 'one object, two outcomes',
      '<table class="ptbl"><thead><tr><th style="width:24%"></th><th style="width:36%">Today</th><th>Proposed</th></tr></thead><tbody>' +
      '<tr><td><b>The form</b></td><td>Three generic fields and a free text note.</td><td>Five questions specific to supplies. Two of them decide the route.</td></tr>' +
      '<tr><td><b>Who has it</b></td><td>"Pending".</td><td>Priya Devkota, Facilities, and why it is her rather than Arun.</td></tr>' +
      '<tr><td><b>When</b></td><td>No estimate.</td><td>Thursday 4 PM, from the route\'s own median.</td></tr>' +
      '<tr><td><b>What the approver sees</b></td><td>The note, and whatever she goes and finds.</td><td>Budget line, policy 4.2, the March claim, seven comparable decisions.</td></tr>' +
      '<tr><td><b>The awkward question</b></td><td>Asked in Slack, or not at all.</td><td>Asked on the request. Her clock pauses, Maya\'s does not, both see both.</td></tr>' +
      '<tr><td><b>If it lands wrong</b></td><td>It sits, or gets rejected so it can be resubmitted.</td><td>Forwarded with a reason. The clock never restarts.</td></tr>' +
      '<tr><td><b>After the yes</b></td><td>Nothing. Approved reads as done.</td><td>Ordering, blocked, shipped, delivered. A price change comes back as a decision.</td></tr>' +
      '<tr><td><b>Outcome</b></td><td>Approved on a guess, reversed by Finance six days later.</td><td>Approved in 3h 06m with a recorded reason. Nothing to reverse.</td></tr>' +
      '</tbody></table>')
  });

  link('map', 'heur', { fromSide: 'r', toSide: 'l', tone: 'soft', dash: true, arrow: false });

  w.TFBoard.register('deliver', { pad: 120, home: 'sc1', nodes: nodes, links: links });
})(window);
