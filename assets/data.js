/* ============================================================
   data.js — the seeded TaskFlow store.
   One shared object graph. The prototype mutates it, so a
   decision made as an approver is visible when you sign back
   in as the requester. That is the point of the role switch.
   ============================================================ */
(function (w) {
  'use strict';

  /* ── people ─────────────────────────────────────────────── */
  var U = {
    maya: { id: 'u_maya', n: 'Maya Chen', i: 'MC', role: 'Senior Marketing Associate', dept: 'Marketing', c: '#B0761A' },
    dev: { id: 'u_dev', n: 'Dev Sharma', i: 'DS', role: 'Backend Engineer', dept: 'Engineering', c: '#7A6BD8' },
    tom: { id: 'u_tom', n: 'Tom Reddy', i: 'TR', role: 'Product Designer', dept: 'Product', c: '#C25C3E' },
    iris: { id: 'u_iris', n: 'Iris Bello', i: 'IB', role: 'Account Manager', dept: 'Sales', c: '#2F7D6B' },
    jo: { id: 'u_jo', n: 'Jo Park', i: 'JP', role: 'Office Coordinator', dept: 'Operations', c: '#6B7280' },

    anish: { id: 'u_anish', n: 'Anish Gurung', i: 'AG', role: 'Engineering Team Lead', dept: 'Engineering', c: '#2E5AAC', approver: 'manager' },
    priya: { id: 'u_priya', n: 'Priya Devkota', i: 'PD', role: 'Facilities Coordinator', dept: 'Facilities', c: '#2E5AAC', approver: 'facilities' },
    arun: { id: 'u_arun', n: 'Arun Rai', i: 'AR', role: 'Facilities Lead', dept: 'Facilities', c: '#8A93A2', approver: 'facilities', ooo: 'Back Monday 11 Aug' },
    sarita: { id: 'u_sarita', n: 'Sarita Koirala', i: 'SK', role: 'IT Systems Administrator', dept: 'IT & Security', c: '#0F7A52', approver: 'it' },
    marta: { id: 'u_marta', n: 'Marta Silva', i: 'MS', role: 'Finance Business Partner', dept: 'Finance', c: '#0F7A52', approver: 'finance' },

    noor: { id: 'u_noor', n: 'Noor Haddad', i: 'NH', role: 'Workflow Administrator', dept: 'Operations', c: '#5B4FC4', admin: true }
  };

  /* ── approver groups, not named individuals ─────────────── */
  var GROUPS = {
    manager: { id: 'g_mgr', label: 'Direct manager', members: ['u_anish'], sla: '1 business day' },
    finance: { id: 'g_fin', label: 'Finance and budget', members: ['u_marta'], sla: '2 business days' },
    it: { id: 'g_it', label: 'IT and security', members: ['u_sarita'], sla: '1 business day' },
    facilities: { id: 'g_fac', label: 'Facilities', members: ['u_arun', 'u_priya'], sla: '2 business days' }
  };

  /* ── request types and their question sets ──────────────── */
  var TYPES = {
    expense: {
      id: 'expense', name: 'Expense reimbursement', blurb: 'Money you already spent',
      hint: 'Travel, client meals, a course you paid for',
      owner: 'finance', icon: 'receipt',
      fields: [
        { k: 'amount', label: 'Amount', kind: 'money', req: 1, risk: 1, ctx: 1 },
        { k: 'budget', label: 'Budget line', kind: 'select', req: 1, risk: 1, ctx: 1, opts: ['Marketing, events', 'Marketing, tools', 'Engineering, travel', 'General and admin'] },
        { k: 'receipt', label: 'Receipt', kind: 'file', req: 1, ctx: 1 },
        { k: 'what', label: 'What it was for', kind: 'text', req: 1, ctx: 1 },
        { k: 'preapp', label: 'Agreed in advance by', kind: 'person', ctx: 1 }
      ]
    },
    access: {
      id: 'access', name: 'Software access', blurb: 'A tool or a seat',
      hint: 'Figma, Salesforce, a database role, an API key',
      owner: 'it', icon: 'key',
      fields: [
        { k: 'tool', label: 'Tool and plan', kind: 'text', req: 1, risk: 1, ctx: 1 },
        { k: 'datatier', label: 'What data will you touch', kind: 'choice', req: 1, risk: 1, opts: ['None or public', 'Internal only', 'Customer data', 'Financial or personal data'] },
        { k: 'seat', label: 'Seat cost per year', kind: 'money', req: 1, risk: 1 },
        { k: 'until', label: 'Needed until', kind: 'date', req: 1, risk: 1, ctx: 1 },
        { k: 'whohas', label: 'Who else on your team has it', kind: 'text', ctx: 1 }
      ]
    },
    timeoff: {
      id: 'timeoff', name: 'Time off', blurb: 'Leave and cover',
      hint: 'Holiday, unpaid leave, a day for a family thing',
      owner: 'manager', icon: 'calendar',
      fields: [
        { k: 'dates', label: 'Dates', kind: 'daterange', req: 1, risk: 1, ctx: 1 },
        { k: 'kind', label: 'Type of leave', kind: 'choice', req: 1, opts: ['Annual leave', 'Unpaid', 'Compassionate'] },
        { k: 'cover', label: 'Who is covering', kind: 'person', req: 1, risk: 1, ctx: 1 },
        { k: 'handover', label: 'Handover note', kind: 'text', ctx: 1 }
      ]
    },
    supplies: {
      id: 'supplies', name: 'Office supplies', blurb: 'Kit and furniture',
      hint: 'A chair, a monitor arm, a space heater',
      owner: 'facilities', icon: 'box',
      fields: [
        { k: 'item', label: 'What do you need', kind: 'text', req: 1, ctx: 1 },
        { k: 'cost', label: 'Cost', kind: 'money', req: 1, risk: 1, ctx: 1 },
        { k: 'catalogue', label: 'Is it on the standing catalogue', kind: 'choice', req: 1, risk: 1, opts: ['Yes, from the list', 'No, something specific'] },
        { k: 'site', label: 'Deliver to', kind: 'select', req: 1, ctx: 1, opts: ['Home address', 'London office, 3rd floor'] },
        { k: 'why', label: 'Why this one', kind: 'text', req: 1, ctx: 1 }
      ]
    },
    other: {
      id: 'other', name: 'Something else', blurb: 'Not sure where it fits',
      hint: 'A parking permit, a conference ticket, anything new',
      owner: 'triage', icon: 'help',
      fields: [
        { k: 'what', label: 'What do you need', kind: 'text', req: 1, ctx: 1 },
        { k: 'why', label: 'Why', kind: 'text', req: 1, ctx: 1 },
        { k: 'cost', label: 'Rough cost if any', kind: 'money', risk: 1, ctx: 1 }
      ]
    }
  };

  /* ── routing rules, the thing an admin actually edits ───── */
  var RULES = [
    { id: 'r1', type: 'supplies', when: 'catalogue = yes AND cost <= 150', route: 'Clears on submit', group: null, why: 'Standing catalogue limit, set by Facilities' },
    { id: 'r2', type: 'supplies', when: 'cost <= 500', route: 'Facilities', group: 'facilities', why: 'Off catalogue but inside the sign-off limit' },
    { id: 'r3', type: 'supplies', when: 'cost > 500', route: 'Manager, then Finance', group: 'manager+finance', why: 'Above the £500 threshold' },
    { id: 'r4', type: 'access', when: 'data = none/internal AND seat <= 300', route: 'Clears on submit', group: null, why: 'Low data tier and inside the standing seat price' },
    { id: 'r5', type: 'access', when: 'data = customer/financial', route: 'IT and security, then Finance', group: 'it+finance', why: 'Restricted data always gets a human' },
    { id: 'r6', type: 'access', when: 'seat > 300', route: 'IT and security, then Finance', group: 'it+finance', why: 'Recurring spend needs a budget owner' },
    { id: 'r7', type: 'expense', when: 'amount <= 200', route: 'Manager', group: 'manager', why: 'Inside a manager standing limit' },
    { id: 'r8', type: 'expense', when: 'amount > 200', route: 'Manager, then Finance', group: 'manager+finance', why: 'Above the manager limit' },
    { id: 'r9', type: 'timeoff', when: 'no coverage clash', route: 'Manager', group: 'manager', why: 'Cover is named and free' },
    { id: 'r10', type: 'timeoff', when: 'coverage clash in team calendar', route: 'Manager, flagged', group: 'manager', why: 'Manager decides with the clash shown' },
    { id: 'r11', type: 'other', when: 'always', route: 'Triage queue', group: 'triage', why: 'Nobody owns it yet, so a human names an owner' }
  ];

  /* ── the seeded requests ────────────────────────────────── */
  function req(o) { return o; }

  var REQUESTS = [
    req({
      id: 'REQ-4471', type: 'supplies', requester: 'u_maya', title: 'Ergonomic chair, home setup',
      submitted: 'Tue 10:42', amount: 220, state: 'in_review', tier: 1,
      chain: [{ group: 'facilities', assignee: 'u_priya', actingFor: 'u_arun', state: 'open', due: 'Thu 4:00 PM' }],
      answers: {
        item: 'Ergonomic chair, home setup', cost: '£220', catalogue: 'No, something specific',
        site: 'Home address', why: 'Back support, physio recommendation after three days a week at home.'
      },
      context: [
        { k: 'Budget line', v: '£4,200 left of £6,000', d: 'Marketing supplies, this quarter. Approving takes it to £3,980.', tone: 'ok', meter: 70, tag: 'room' },
        { k: 'Policy 4.2', v: 'Chairs up to £300 without Finance', d: '£220 is inside the line, so this is yours alone to decide.', tone: 'ok', tag: 'within' },
        { k: 'Her history', v: 'Chair claimed March 2025, £185', d: 'The one thing the form does not answer: replacement, or a second desk?', tone: 'flag', tag: 'check' },
        { k: 'Similar decisions', v: '6 approved, 1 rejected', d: 'Off catalogue chairs, last 12 months. The rejection was a duplicate claim.', tone: 'ok' }
      ],
      timeline: [
        { s: 'done', t: 'Maya submitted it', d: 'Tue 10:42, all five questions answered' },
        { s: 'done', t: 'TaskFlow attached the context', d: 'Budget line, policy 4.2, her March claim' },
        { s: 'done', t: 'Routed to Facilities', d: 'Rule r2: £220, off catalogue, under the £500 threshold' },
        { s: 'done', t: 'Assigned to Priya Devkota', d: 'Arun Rai is out. Maya was told when it moved.' },
        { s: 'now', t: 'Opened by Priya', d: 'Tue 1:31 PM, with the context pack' }
      ],
      clock: '3h 06m', target: '6h', ctx: 'ok'
    }),

    req({
      id: 'REQ-4438', type: 'expense', requester: 'u_maya', title: 'Client dinner, Q3 pipeline review',
      submitted: 'Last Thu', amount: 96, state: 'rejected', tier: 1,
      chain: [{ group: 'manager', assignee: 'u_anish', state: 'rejected', decidedAt: 'Last Fri 9:20', reason: 'No attendee list, so I cannot tell if this is client entertainment or a team meal.' }],
      decidedBy: 'Anish Gurung', decidedReason: 'No attendee list, so I cannot tell if this is client entertainment or a team meal.',
      answers: { amount: '£96', budget: 'Marketing, events', receipt: 'dinner-receipt.pdf', what: 'Dinner after the pipeline review', preapp: '' },
      context: [
        { k: 'Budget line', v: '£1,240 left of £4,000', d: 'Marketing events, this quarter.', tone: 'ok', meter: 69, tag: 'room' },
        { k: 'Policy 2.8', v: 'Entertainment needs an attendee list', d: 'The field exists on the form and was left blank.', tone: 'flag', tag: 'missing' }
      ],
      timeline: [
        { s: 'done', t: 'You submitted it', d: 'Last Thursday' },
        { s: 'bad', t: 'Anish rejected it', d: 'Reason recorded. You have five days to dispute or resubmit.' }
      ],
      clock: '18h', target: '1d', ctx: 'warn'
    }),

    req({
      id: 'REQ-4402', type: 'access', requester: 'u_maya', title: 'Adobe Creative Cloud seat',
      submitted: '2 weeks ago', amount: 240, state: 'approved', tier: 0,
      chain: [],
      decidedBy: 'Cleared on submit', decidedReason: 'Internal data only, seat inside the standing price.',
      answers: { tool: 'Adobe Creative Cloud, single app', datatier: 'Internal only', seat: '£240 / year', until: 'Ongoing', whohas: '3 others in Marketing' },
      context: [],
      timeline: [
        { s: 'done', t: 'You submitted it', d: '2 weeks ago' },
        { s: 'done', t: 'Cleared on submit', d: 'Rule r4: internal data, seat under the £300 standing price' },
        { s: 'done', t: 'Provisioned', d: 'Access granted the same morning' }
      ],
      fulfil: { steps: ['Approved', 'Ordered', 'Provisioned', 'In use'], at: 3 },
      clock: 'instant', target: 'instant', ctx: 'ok'
    }),

    req({
      id: 'REQ-4482', type: 'supplies', requester: 'u_tom', title: 'Second monitor, home office',
      submitted: 'Mon 4:12', amount: 260, state: 'in_review', tier: 1, misrouted: true,
      chain: [{ group: 'facilities', assignee: 'u_priya', state: 'open', due: 'Wed 4:00 PM' }],
      answers: {
        item: 'Dell 27 inch monitor', cost: '£260', catalogue: 'No, something specific',
        site: 'Home address', why: 'Second screen for design review sessions.'
      },
      context: [
        { k: 'Budget line', v: '£1,100 left of £4,000', d: 'Product supplies, this quarter.', tone: 'ok', meter: 27, tag: 'room' },
        { k: 'Asset register', v: 'Monitors are IT stock, not Facilities', d: 'IT owns display hardware and holds the asset tag. Facilities cannot raise this order.', tone: 'flag', tag: 'wrong queue' },
        { k: 'His history', v: 'No prior display claim', d: 'First monitor request from this requester.', tone: 'ok' }
      ],
      timeline: [
        { s: 'done', t: 'Tom submitted it', d: 'Mon 4:12, picked Office supplies' },
        { s: 'done', t: 'Routed to Facilities', d: 'Rule r2 matched on cost' },
        { s: 'warn', t: 'Priya flagged the queue', d: 'Monitors sit on the IT asset register, not the supplies catalogue' }
      ],
      clock: '1d 02h', target: '2d', ctx: 'warn'
    }),

    req({
      id: 'REQ-4468', type: 'access', requester: 'u_dev', title: 'Figma Enterprise seat',
      submitted: 'Mon 9:20', amount: 600, state: 'in_review', tier: 2, split: true,
      chain: [
        { group: 'it', assignee: 'u_sarita', state: 'approved', decidedAt: 'Mon 11:04', reason: 'Design tooling, internal data only. Access appropriate for the role.' },
        { group: 'finance', assignee: 'u_marta', state: 'open', due: 'Wed 12:00 PM' }
      ],
      answers: {
        tool: 'Figma Enterprise', datatier: 'Internal only', seat: '£600 / year',
        until: 'Ongoing', whohas: '4 others on the design team'
      },
      context: [
        { k: 'Seat pool', v: '0 seats free of 12', d: 'Every Enterprise seat is allocated. Approving means buying a thirteenth.', tone: 'flag', tag: 'none free' },
        { k: 'Recurring spend', v: '£600 per year, ongoing', d: 'Adds to the design tooling line. IT cannot commit spend.', tone: 'flag', tag: 'finance' },
        { k: 'Data tier', v: 'Internal only', d: 'No customer or financial data. Security review not required.', tone: 'ok', tag: 'cleared' }
      ],
      timeline: [
        { s: 'done', t: 'Dev submitted it', d: 'Mon 9:20' },
        { s: 'done', t: 'Split into two approvals', d: 'Rule r6: recurring spend over £300 needs a budget owner as well as IT' },
        { s: 'done', t: 'Sarita approved the access half', d: 'Mon 11:04, step 1 of 2' },
        { s: 'now', t: 'With Marta Silva for the spend half', d: 'Step 2 of 2, due Wed noon' }
      ],
      clock: '1d 05h', target: '2d', ctx: 'ok'
    }),

    req({
      id: 'REQ-4455', type: 'supplies', requester: 'u_dev', title: 'Laptop replacement, cracked hinge',
      submitted: 'Thu 8:55', amount: 2040, state: 'escalated', tier: 2,
      chain: [
        { group: 'manager', assignee: 'u_anish', state: 'approved', decidedAt: 'Thu 9:40', reason: 'Machine is genuinely broken. Confirmed with the team.' },
        { group: 'finance', assignee: 'u_marta', state: 'open', escalated: true, due: 'past target' }
      ],
      answers: { item: 'MacBook Pro 14 replacement', cost: '£2,040', catalogue: 'No, something specific', site: 'London office, 3rd floor', why: 'Hinge cracked, screen cable intermittent.' },
      context: [
        { k: 'Budget line', v: '£380 left of £9,000', d: 'Engineering hardware, this quarter. This request overdraws it by £1,660.', tone: 'flag', meter: 96, tag: 'no room' },
        { k: 'Policy 6.1', v: 'Hardware over £1,500 needs Finance', d: 'Manager sign-off alone is not enough at this amount.', tone: 'ok', tag: 'within' },
        { k: 'Asset record', v: 'Machine is 4 years old', d: 'Past the 3 year refresh line, so replacement rather than repair is defensible.', tone: 'ok' }
      ],
      timeline: [
        { s: 'done', t: 'Dev submitted it', d: 'Thu 8:55' },
        { s: 'done', t: 'Anish approved step 1', d: 'Thu 9:40' },
        { s: 'bad', t: 'Step 2 passed its target', d: 'Fri 12:00, no action from Finance' },
        { s: 'bad', t: 'Escalated to the Finance lead', d: 'Shared queue. Marta keeps it, the lead can also act.' }
      ],
      clock: '2d 04h', target: '1d 4h', ctx: 'ok', late: true
    }),

    req({
      id: 'REQ-4460', type: 'timeoff', requester: 'u_tom', title: 'Annual leave, 12 to 16 August',
      submitted: 'Tue 8:05', state: 'in_review', tier: 1,
      chain: [{ group: 'manager', assignee: 'u_anish', state: 'open', due: 'Wed 5:00 PM' }],
      answers: { dates: '12 to 16 August', kind: 'Annual leave', cover: 'Iris Bello', handover: 'Design review notes handed to Iris.' },
      context: [
        { k: 'Team calendar', v: '2 of 6 already away that week', d: 'Iris is one of them. The named cover is not actually free.', tone: 'flag', tag: 'clash' },
        { k: 'Balance', v: '11 days left of 25', d: 'Enough for the five days requested.', tone: 'ok' },
        { k: 'Delivery dates', v: 'Sprint 34 ends 14 August', d: 'Overlaps the last two days of the request.', tone: 'flag', tag: 'check' }
      ],
      timeline: [
        { s: 'done', t: 'Tom submitted it', d: 'Tue 8:05' },
        { s: 'done', t: 'Coverage clash detected', d: 'Rule r10: Iris is away the same week' },
        { s: 'now', t: 'With Anish Gurung', d: 'Flagged, not blocked. He decides with the clash on screen.' }
      ],
      clock: '6h 20m', target: '1d', ctx: 'ok'
    }),

    req({
      id: 'REQ-4444', type: 'expense', requester: 'u_iris', title: 'Conference ticket and travel',
      submitted: 'Last Mon', amount: 4200, state: 'disputed', tier: 2,
      chain: [
        { group: 'manager', assignee: 'u_anish', state: 'approved', decidedAt: 'Last Mon 3:10', reason: 'Agreed at the planning session.' },
        { group: 'finance', assignee: 'u_marta', state: 'rejected', decidedAt: 'Last Wed 9:15', reason: 'Q3 travel line is exhausted. Nothing left against this budget.' }
      ],
      answers: { amount: '£4,200', budget: 'Marketing, events', receipt: 'saastr-invoice.pdf', what: 'SaaStr Europe ticket and two nights', preapp: 'Anish Gurung' },
      context: [
        { k: 'Budget line', v: '£0 left of £18,000', d: 'Marketing events, Q3. Fully committed.', tone: 'flag', meter: 100, tag: 'no room' },
        { k: 'Pre-approval', v: 'Verbally agreed by Anish', d: 'Recorded on the request at intake, before the spend.', tone: 'ok' }
      ],
      timeline: [
        { s: 'done', t: 'Iris submitted it', d: 'Last Monday' },
        { s: 'done', t: 'Anish approved step 1', d: 'Last Mon 3:10' },
        { s: 'bad', t: 'Marta rejected step 2', d: 'Last Wed 9:15, reason recorded' },
        { s: 'warn', t: 'Iris disputed the decision', d: 'Grounds: pre-approved before the budget closed. With Anish\'s manager.' }
      ],
      clock: '9d', target: '1d 4h', ctx: 'ok'
    }),

    req({
      id: 'REQ-4490', type: 'supplies', requester: 'u_jo', title: 'Monitor stand, 3rd floor',
      submitted: 'Fri 2:30', amount: 150, state: 'fulfilling', tier: 1, blocked: true,
      chain: [{ group: 'facilities', assignee: 'u_priya', state: 'approved', decidedAt: 'Fri 3:02', reason: 'Catalogue equivalent, inside the standing limit.' }],
      answers: { item: 'Monitor stand', cost: '£150', catalogue: 'Yes, from the list', site: 'London office, 3rd floor', why: 'Shared desk setup.' },
      context: [{ k: 'Budget line', v: '£2,900 left of £5,000', d: 'Operations supplies.', tone: 'ok', meter: 42, tag: 'room' }],
      timeline: [
        { s: 'done', t: 'Jo submitted it', d: 'Fri 2:30' },
        { s: 'done', t: 'Priya approved it', d: 'Fri 3:02, reason recorded' },
        { s: 'bad', t: 'Purchasing hit a price change', d: 'Vendor now lists it at £220, 47% over the approved amount' },
        { s: 'now', t: 'Back with Priya to confirm', d: 'Outside the 10% tolerance, so it needs a decision, not a shrug' }
      ],
      fulfil: { steps: ['Approved', 'Ordered', 'Shipped', 'Delivered'], at: 1, blockedReason: 'Price changed from £150 to £220' },
      clock: '3d', target: '2d', ctx: 'ok'
    }),

    req({
      id: 'REQ-4479', type: 'supplies', requester: 'u_iris', title: 'Standing desk converter',
      submitted: 'Today 9:02', amount: 140, state: 'cleared', tier: 0,
      chain: [],
      answers: { item: 'Standing desk converter', cost: '£140', catalogue: 'Yes, from the list', site: 'London office, 3rd floor', why: 'Back pain, standing part of the day.' },
      context: [],
      timeline: [
        { s: 'done', t: 'Iris submitted it', d: 'Today 9:02' },
        { s: 'done', t: 'Cleared on submit', d: 'Rule r1: catalogue item under the £150 standing limit' },
        { s: 'done', t: 'Facilities notified, not asked', d: 'Reversible for 24 hours' }
      ],
      fulfil: { steps: ['Approved', 'Ordered', 'Shipped', 'Delivered'], at: 2 },
      clock: 'instant', target: 'instant', ctx: 'ok'
    }),

    req({
      id: 'REQ-4501', type: 'access', requester: 'u_tom', title: 'Miro Enterprise seat',
      submitted: 'Today 8:15', amount: 480, state: 'in_review', tier: 2,
      chain: [
        { group: 'it', assignee: 'u_sarita', state: 'open', due: 'Today 4:00 PM' },
        { group: 'finance', assignee: 'u_marta', state: 'waiting' }
      ],
      answers: {
        tool: 'Miro Enterprise', datatier: 'Internal only', seat: '£480 / year',
        until: 'Ongoing', whohas: 'Iris already has a seat on the design team plan'
      },
      context: [
        { k: 'Seat pool', v: '2 seats free of 20', d: 'Enterprise plan has room. No purchase needed yet.', tone: 'ok', tag: 'available' },
        { k: 'Data tier', v: 'Internal only', d: 'No customer or financial data touched. Security review not required.', tone: 'ok', tag: 'cleared' },
        { k: 'Recurring spend', v: '£480 per year, ongoing', d: 'Over the £300 standing price, so Finance confirms the budget after you decide.', tone: 'flag', tag: 'finance next' }
      ],
      timeline: [
        { s: 'done', t: 'Tom submitted it', d: 'Today 8:15, all required questions answered' },
        { s: 'done', t: 'TaskFlow attached the seat pool and data tier', d: 'Context pack assembled at submit' },
        { s: 'done', t: 'Routed to IT and security, then Finance', d: 'Rule r6: seat cost over £300 needs a budget owner too' },
        { s: 'now', t: 'Opened by Sarita', d: 'Today 9:02, with the context pack' }
      ],
      clock: '1h 40m', target: '1d', ctx: 'ok'
    }),

    req({
      id: 'REQ-4433', type: 'timeoff', requester: 'u_jo', title: 'Unpaid leave, family matter',
      submitted: 'Mon 7:40', state: 'escalated', tier: 1,
      chain: [{ group: 'manager', assignee: 'u_anish', state: 'open', escalated: true, due: 'past target' }],
      answers: { dates: '9 to 11 September', kind: 'Unpaid', cover: 'Nobody, my work can wait', handover: '' },
      context: [
        { k: 'Team calendar', v: 'No clash', d: 'Nobody else in Operations is out that week.', tone: 'ok' },
        { k: 'Balance', v: 'Unpaid, no allowance used', d: 'Does not draw down her annual leave balance.', tone: 'ok' }
      ],
      timeline: [
        { s: 'done', t: 'Jo submitted it', d: 'Mon 7:40' },
        { s: 'bad', t: 'Passed its target', d: 'Tue 7:40, no action from Anish' },
        { s: 'bad', t: 'Escalated to the Engineering lead', d: 'Shared queue. Anish keeps it, the lead can also act.' }
      ],
      clock: '1d 14h', target: '1d', ctx: 'ok', late: true
    })
  ];

  /* ── admin: what the exceptions monitor watches ─────────── */
  var EXCEPTIONS = [
    { kind: 'Stalled', sev: 'bad', req: 'REQ-4455', what: 'Past target by 18h in the Finance queue', act: 'Escalated to Finance lead automatically' },
    { kind: 'Stalled', sev: 'bad', req: 'REQ-4433', what: 'Past target by 14h in the manager queue', act: 'Escalated to the Engineering lead automatically' },
    { kind: 'Wrong queue', sev: 'warn', req: 'REQ-4482', what: 'Facilities flagged it as IT asset stock', act: 'Awaiting forward. Rule r2 may need a monitor carve-out.' },
    { kind: 'Fulfilment blocked', sev: 'warn', req: 'REQ-4490', what: 'Vendor price moved 47% after approval', act: 'Re-approval task raised with Priya' },
    { kind: 'Under dispute', sev: 'warn', req: 'REQ-4444', what: 'Requester contested a Finance rejection', act: 'With the approver\'s manager, decision frozen' },
    { kind: 'Taxonomy gap', sev: 'info', req: '4 this month', what: '"Something else" volume rising: parking, conferences, training', act: 'Candidate for a new request type' },
    { kind: 'No delegate', sev: 'info', req: 'u_marta', what: 'Finance has one active member and no cover set', act: 'Single point of failure. Prompt sent.' }
  ];

  var METRICS = [
    { k: 'Reversal rate', v: '2.1', u: '%', d: 'Down from 7.4% before rationale capture', bar: 21, tone: 'ok' },
    { k: 'Cleared without a human', v: '38', u: '%', d: 'Catalogue and low data tier requests', bar: 38, tone: 'ok' },
    { k: 'Past target', v: '4', u: 'open', d: 'All four escalated automatically', bar: 12, tone: 'warn' },
    { k: '"Who has it" pings', v: '3', u: '/wk', d: 'Was 41 a week before owners were named', bar: 7, tone: 'ok' }
  ];

  var LEAD = [
    { t: 'Cleared on submit', v: 'instant', n: 214, pct: 4 },
    { t: 'One approver', v: '5h 40m median', n: 186, pct: 34 },
    { t: 'Two approvers', v: '1d 6h median', n: 71, pct: 82 },
    { t: 'Forwarded once', v: '2d 1h median', n: 12, pct: 100 }
  ];

  /* priority and due date live on the row, like any real queue */
  var META = {
    'REQ-4471': ['Critical', '18 Sep, 2025', false],
    'REQ-4438': ['Medium', '12 Sep, 2025', false],
    'REQ-4402': ['Low', null, false],
    'REQ-4482': ['High', '17 Sep, 2025', true],
    'REQ-4468': ['High', '19 Sep, 2025', false],
    'REQ-4455': ['Critical', '15 Sep, 2025', true],
    'REQ-4460': ['Medium', '20 Sep, 2025', false],
    'REQ-4444': ['High', '10 Sep, 2025', true],
    'REQ-4490': ['Medium', '22 Sep, 2025', false],
    'REQ-4479': ['Low', null, false],
    'REQ-4501': ['Medium', '19 Sep, 2025', false],
    'REQ-4433': ['High', '9 Sep, 2025', true]
  };
  REQUESTS.forEach(function (r) {
    var m = META[r.id] || ['Medium', null, false];
    r.priority = r.priority || m[0];
    r.due = r.due === undefined ? m[1] : r.due;
    r.overdue = m[2];
  });

  w.TF_DATA = {
    users: U, groups: GROUPS, types: TYPES, rules: RULES,
    requests: REQUESTS, exceptions: EXCEPTIONS, metrics: METRICS, lead: LEAD,
    user: function (id) { for (var k in U) if (U[k].id === id) return U[k]; return null; },
    request: function (id) { for (var i = 0; i < REQUESTS.length; i++) if (REQUESTS[i].id === id) return REQUESTS[i]; return null; },
    clone: function () { return JSON.parse(JSON.stringify(REQUESTS)); }
  };
})(window);
