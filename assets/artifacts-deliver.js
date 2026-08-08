/* Deliver board — the real screens at 1:1, laid out on a grid so
   nothing overlaps, each with the one thing it is there to prove. */
(function (w) {
  var F = w.TFB, SC = w.TF_SCREENS;
  var nodes = [], links = [];
  function add(o) { nodes.push(o); return o; }
  function link(from, to, o) { var l = o || {}; l.from = from; l.to = to; links.push(l); }

  var SW = 1280, SH = 840, PITCH = 1400;

  function sess(o) {
    var s = {
      signedIn: true, role: 'specialist', domain: 'facilities', screen: 'center',
      tab: 'tome', q: '', filters: { type: [], status: [] },
      cols: { priority: 1, type: 1, due: 1, to: 1, by: 1 },
      sort: { key: 'id', dir: 'asc' }, page: 1, perPage: 20,
      filterOpen: false, colsOpen: false, drawer: null, draftErrors: {}, navOpen: true,
      draft: {
        type: 'supplies',
        answers: {
          item: 'Ergonomic chair, home setup', cost: '220', catalogue: 'No',
          site: 'Home address', why: 'Back support. Physio recommendation after three days a week at home.'
        }
      },
      snack: ''
    };
    for (var k in o) s[k] = o[k];
    return s;
  }

  var SCREENS = [
    {
      id: 'sc0', cap: '01 · Sign in', capN: 'any role', chip: 'Sign in',
      render: function () { return SC.signin(sess({ signedIn: false, role: 'requester' })); },
      note: ['grey', 'Four roles, one set of data',
        'The brief names two. Four exist. They all read and write the same requests, so a decision made as an ' +
        'owner is what the requester sees when you switch back. That is the only honest way to prototype this.']
    },
    {
      id: 'sc1', cap: '02 · The queue', capN: 'Priya, Facilities', chip: 'Queue',
      render: function () { return SC.center(sess({})); },
      note: ['violet', 'One table, scoped by tabs',
        'All, created by me, requested to me. Filter, Columns, sorting, search and paging all work on the same ' +
        'rows. Priority is an arrow plus a word and status is a dot plus a word, so neither depends on colour.']
    },
    {
      id: 'sc2', cap: '03 · Decide', capN: 'Priya, Facilities', chip: 'Decide',
      render: function () { return SC.center(sess({ drawer: { kind: 'detail', id: 'REQ-4471' } })); },
      note: ['green', 'The drawer is the product',
        'Everything needed to decide, in one scroll: who has it and why, the chain, the context the system ' +
        'attached at submit, a status dropdown, a comment box, and the full activity. Rejecting without a ' +
        'comment is blocked.']
    },
    {
      id: 'sc3', cap: '04 · Not my queue', capN: 'Priya, Facilities', chip: 'Wrong queue',
      render: function () { return SC.center(sess({ drawer: { kind: 'detail', id: 'REQ-4482', mode: 'forward' } })); },
      note: ['rose', 'The action the brief was missing',
        'A monitor is IT asset stock, not a supplies catalogue item. Forwarding is separate from rejecting, ' +
        'the clock never restarts, and the requester is told what moved and why. HappySignals measured what ' +
        'this costs when it is done badly: every extra reassignment adds roughly two hours of lost time.']
    },
    {
      id: 'sc4', cap: '05 · Raise one', capN: 'Maya, requester', chip: 'Create',
      render: function () { return SC.center(sess({ role: 'requester', tab: 'mine', drawer: { kind: 'new' } })); },
      note: ['amber', 'The panel pays for the questions',
        'Five type-specific questions instead of three generic ones. As she types, the panel names the rule, ' +
        'the person and the usual time. Submit is blocked until the required fields are there, with the error ' +
        'on the field rather than at the top.']
    },
    {
      id: 'sc5', cap: '06 · Ask for one thing', capN: 'Priya, Facilities', chip: 'Ask',
      render: function () { return SC.center(sess({ drawer: { kind: 'detail', id: 'REQ-4471', mode: 'ask' } })); },
      note: ['violet', 'The third outcome',
        'Not approve, not reject. One specific question, on the request rather than in chat. Her clock pauses, ' +
        'the requester total does not, and both are shown to both. Suggested questions come from the fields the ' +
        'form could not resolve.']
    },
    {
      id: 'sc6', cap: '07 · Cleared without me', capN: 'Priya, Facilities', chip: 'Cleared',
      render: function () { return SC.cleared(sess({ screen: 'cleared' })); },
      note: ['green', 'Automation you can see',
        'Twenty three requests resolved today without asking her anything. Each one is attributed to the rule ' +
        'that cleared it and reversible for 24 hours, because automation nobody can inspect is automation ' +
        'nobody owns.']
    },
    {
      id: 'sc7', cap: '08 · Cover for me', capN: 'Priya, Facilities', chip: 'Cover',
      render: function () { return SC.cover(sess({ screen: 'cover', coverOn: true, coverScope: 'routine' })); },
      note: ['amber', 'Delegation as data, not a workaround',
        'ServiceNow was the only product in the teardown that models this properly, so I took its shape: dates, ' +
        'a named person, and a scope. The constraint that matters is that a stand-in never inherits more ' +
        'authority than they hold in their own role.']
    },
    {
      id: 'sc8', cap: '09 · Analytics', capN: 'Noor, administrator', chip: 'Analytics',
      render: function () { return SC.analytics(sess({ role: 'admin', screen: 'analytics' })); },
      note: ['blue', 'The point is that the routes separate',
        'Before routing by risk, all four routes were one number: about two days, sometimes. The bottom table ' +
        'is the taxonomy reporting on itself: “Something else” is forwarded 71% of the time, which means it is ' +
        'out of date.']
    },
    {
      id: 'sc9', cap: '10 · The rules', capN: 'Noor, administrator', chip: 'Rules',
      render: function () { return SC.rules(sess({ role: 'admin', screen: 'rules' })); },
      note: ['grey', 'Routing is data, with a written reason',
        'Eleven rules, read top down, first match wins. When somebody asks why their chair went to Finance, ' +
        'the answer is a sentence a person wrote, not a line of code nobody can find.']
    }
  ];

  SCREENS.forEach(function (s, i) {
    var x = i * PITCH;
    add({ id: s.id, x: x, y: 0, w: SW, h: SH, cls: 'a--screen', cap: s.cap, capNote: s.capN, chip: s.chip, html: s.render() });
    add({ id: s.id + 'n', x: x, y: SH + 90, w: 380, h: 230, html: F.note(s.note[0], s.note[1], s.note[2]) });
  });

  link('sc0', 'sc1', { fromSide: 'r', toSide: 'l', label: 'sign in', tone: 'soft' });
  link('sc1', 'sc2', { fromSide: 'r', toSide: 'l', label: 'open a row' });
  link('sc2', 'sc3', { fromSide: 'r', toSide: 'l', label: 'not hers to decide', tone: 'no' });
  link('sc3', 'sc4', { fromSide: 'r', toSide: 'l', label: 'switch to Maya', dash: true, tone: 'soft' });
  link('sc4', 'sc5', { fromSide: 'r', toSide: 'l', label: 'one thing missing', tone: 'warn' });
  link('sc5', 'sc6', { fromSide: 'r', toSide: 'l', label: 'meanwhile', dash: true, tone: 'soft' });
  link('sc6', 'sc7', { fromSide: 'r', toSide: 'l', dash: true, tone: 'soft' });
  link('sc7', 'sc8', { fromSide: 'r', toSide: 'l', label: 'and the admin side', dash: true, tone: 'soft' });
  link('sc8', 'sc9', { fromSide: 'r', toSide: 'l', tone: 'soft' });

  /* ── analysis row ─────────────────────────────────────── */
  var R = SH + 420;

  add({
    id: 'map', x: 0, y: R, w: 1060, chip: 'Principle check',
    cap: 'Does each screen earn its place',
    html: F.frame('Every screen against the five principles', 'deliver, checked back against define',
      '<table class="ptbl"><thead><tr><th style="width:18%">Screen</th>' +
      '<th>01 context</th><th>02 visibility</th><th>03 routing</th><th>04 no dead ends</th><th>05 trust</th></tr></thead><tbody>' +
      '<tr><td><b>Queue</b></td><td>Flags partial context before you open it</td><td>Due date and holder on every row</td>' +
      '<td>Sorted by time left, not arrival</td><td>Forwarded and cleared stay visible</td><td>Nothing disappears quietly</td></tr>' +
      '<tr><td><b>Decide</b></td><td>The pack sits beside the answers</td><td>Chain, holder, and why it is them</td>' +
      '<td>Shows which half of a split you own</td><td>Forward is one click from here</td><td>Comment required to reject or hold</td></tr>' +
      '<tr><td><b>Create</b></td><td>Asks the questions that <i>are</i> the context</td><td>Names the owner before she commits</td>' +
      '<td>Re-routes live as she types</td><td>A type for “not sure”</td><td>Locks the policy version</td></tr>' +
      '<tr><td><b>Track</b></td><td>Lists what the approver can see</td><td>Owner, date, chain, order state</td>' +
      '<td>Names the rule that routed it</td><td>Cancel and dispute in the footer</td><td>Shows the recorded reason</td></tr>' +
      '<tr><td><b>Rules</b></td><td>Shows where context was thin</td><td>Every automatic action listed</td>' +
      '<td>Rules are editable data</td><td>Unresolved cases surface here</td><td>A written reason on every rule</td></tr>' +
      '</tbody></table>' +
      '<p style="margin:12px 0 0;padding-top:11px;border-top:1px solid #DCE3EC;font-size:11.5px;line-height:1.6;color:#5A6577">' +
      'Create does least for principle 05, and that is right. Trust is earned after a decision, not before one. ' +
      'Forcing all five onto every screen would have made each of them worse.</p>')
  });

  add({
    id: 'heur', x: 1120, y: R, w: 600, chip: 'Self review',
    cap: 'What I would fix next',
    html: F.frame('An honest pass over my own screens', 'Nielsen, plus the accessibility floor',
      F.list([
        { k: '✓', v: '<b>Visibility of status.</b> Holder, due date and order state on every view of a request.' },
        { k: '✓', v: '<b>Match to the real world.</b> “Priya, covering for Arun” rather than a state code.' },
        { k: '✓', v: '<b>Error prevention.</b> Submit is held until the required field is there, and the error sits on the field.' },
        { k: '✓', v: '<b>Not colour alone.</b> Priority is an arrow plus a word, status is a dot plus a word.' },
        { k: '✓', v: '<b>User control.</b> Cancel after approval, dispute a rejection, both one click from the drawer.' },
        { k: '!', v: '<b>Bulk actions.</b> A forty-a-week owner will want to approve twelve routine ones at once. There is no multi-select yet, and that is the first thing I would add.' },
        { k: '!', v: '<b>Density.</b> The context pack is three cards here. On a complex expense it could be nine, and there is no rule yet for what collapses.' },
        { k: '!', v: '<b>Keyboard.</b> The drawer traps focus but there are no shortcuts, and a queue this repetitive deserves j/k and a one-key approve.' },
        { k: '!', v: '<b>Mobile.</b> Anish reviews on a phone between meetings. This is a desktop layout and that is a real gap, not a scoping choice.' }
      ]))
  });

  add({
    id: 'test', x: 1780, y: R, w: 340, h: 260,
    html: F.note('rose', 'First thing I would test',
      'Five requesters, one task each, on the current form and then on this one. Completion, drop off, and ' +
      'whether seeing the route changes what they write. Everything rests on that trade being acceptable, ' +
      'so it gets tested before anything is built.')
  });

  add({
    id: 'test2', x: 1780, y: R + 300, w: 340, h: 240,
    html: F.note('violet', 'Second thing',
      'Watch three owners work a real queue for an hour. The claim that a context pack makes decisions both ' +
      'faster and safer is the one a prototype cannot prove.')
  });

  add({
    id: 'ba', x: 2180, y: R, w: 820, chip: 'Before and after',
    cap: 'The same request, both systems',
    html: F.frame('REQ-4471, ergonomic chair, £220', 'one object, two outcomes',
      '<table class="ptbl"><thead><tr><th style="width:24%"></th><th style="width:36%">Today</th><th>Proposed</th></tr></thead><tbody>' +
      '<tr><td><b>The form</b></td><td>Three generic fields and a free text note.</td><td>Five questions specific to supplies. Two of them decide the route.</td></tr>' +
      '<tr><td><b>Who has it</b></td><td>“Pending”.</td><td>Priya Devkota, Facilities, and why it is her rather than Arun.</td></tr>' +
      '<tr><td><b>When</b></td><td>No estimate.</td><td>18 Sep, from that route’s own median.</td></tr>' +
      '<tr><td><b>What the approver sees</b></td><td>The note, and whatever she goes and finds.</td><td>Budget line, policy 4.2, the March claim, seven comparable decisions.</td></tr>' +
      '<tr><td><b>The awkward question</b></td><td>Asked in chat, or not at all.</td><td>Asked on the request. Her clock pauses, Maya’s does not.</td></tr>' +
      '<tr><td><b>If it lands wrong</b></td><td>It sits, or gets rejected so it can be resubmitted.</td><td>Forwarded with a reason. The clock never restarts.</td></tr>' +
      '<tr><td><b>After the yes</b></td><td>Nothing. Approved reads as done.</td><td>Ordering, blocked, shipped, delivered. A price change comes back as a decision.</td></tr>' +
      '<tr><td><b>Outcome</b></td><td>Approved on a guess, reversed by Finance six days later.</td><td>Approved in 3h 06m with a recorded reason. Nothing to reverse.</td></tr>' +
      '</tbody></table>')
  });

  w.TFBoard.register('deliver', {
    pad: 140,
    home: { x: -80, y: -90, w: 1460, h: 1010 },
    nodes: nodes, links: links
  });
})(window);
