/* Define board — personas, empathy map, affinity map → HMWs, the rubric. */
(function (w) {
  var F = w.TFB;
  var nodes = [];
  function add(o) { nodes.push(o); return o; }

  function persona(p) {
    return F.card(
      '<div class="per">' +
      '<div class="per__h"><div class="per__av" style="background:' + p.c + '">' + p.i + '</div>' +
      '<div><div class="per__n">' + p.n + '</div><div class="per__r">' + p.r + '</div></div></div>' +
      '<p class="per__q">“' + p.q + '”</p>' +
      '<div>' + F.tags(p.tags) + '</div>' +
      '<div class="per__s">Behaviour</div><p>' + p.b + '</p>' +
      '<div class="per__s">Needs</div><p>' + p.g + '</p>' +
      '<div class="per__s">Frustrations</div><p>' + p.f + '</p>' +
      '<div class="per__s">Primary tools · device</div><p>' + p.t + '</p>' +
      '</div>');
  }

  add({
    id: 'p0', x: 0, y: 0, w: 360, chip: 'Personas',
    cap: 'Persona · requester',
    fit: { x: -30, y: -40, w: 1230, h: 640 },
    html: persona({
      i: 'MC', c: '#E8A33D', n: 'Maya Chen', r: 'Senior Marketing Associate · hybrid, 3 days in office',
      q: 'I just want to know if I should already be planning around a yes or not.',
      tags: ['reactive|amber', 'low patience', 'process-averse'],
      b: 'Submits requests as friction shows up in her real work — expense, a software seat, furniture. Gives the minimum information up front to offload it fast, which is exactly what causes the back-and-forth she resents.',
      g: 'Know quickly whether to plan around a yes. Know who to follow up with, by name.',
      f: 'Black-box “pending” with no owner and no ETA. Had an approval reversed weeks later with no reason given.',
      t: 'Slack, email · laptop'
    })
  });

  add({
    id: 'p1', x: 400, y: 0, w: 360,
    cap: 'Persona · approver (generalist)',
    html: persona({
      i: 'AG', c: '#7B87F5', n: 'Anish Gurung', r: 'Engineering Team Lead · manages 8',
      q: 'I don\'t want to become the villain because I approved something I didn\'t have the full picture on.',
      tags: ['interrupt-driven|violet', 'mobile-first', 'not a specialist'],
      b: 'Approves time-off directly and is first-line on his reports\' smaller expense and supply requests. Reviews between meetings, mostly on his phone. Fast when the information feels trustworthy; stalls into Slack archaeology when it doesn\'t.',
      g: 'Make quick, clear calls. Not be his team\'s bottleneck.',
      f: 'Thin information forces guesses. A reversal makes him look unreliable — the system\'s failure reads as his.',
      t: 'Slack, calendar · phone'
    })
  });

  add({
    id: 'p2', x: 800, y: 0, w: 360,
    cap: 'Persona · approver (specialist)',
    html: persona({
      i: 'SK', c: '#39C08D', n: 'Sarita Koirala', r: 'IT Systems Administrator · owns software access',
      q: 'Most of what lands in my queue could approve itself if the form just asked the right questions up front.',
      tags: ['high volume|green', 'risk-tiered', 'narrow domain'],
      b: 'Company-wide owner of software access. Thinks in risk tiers: most items should be near-automatic, her judgment should go to real exceptions. Finance and facilities approvers share this shape — only the domain changes.',
      g: 'Trust that routine requests are pre-vetted. Spend attention only where it is warranted.',
      f: 'Manual org-chart cross-checks to confirm sign-off. Chasing the same missing field, request after request.',
      t: 'Admin console, ticket queue · desktop'
    })
  });

  add({
    id: 'emap', x: 1220, y: 0, w: 760, chip: 'Empathy map',
    cap: 'Says / thinks / does / feels',
    html: F.frame('Empathy map', 'three people, four lenses',
      '<div class="emap">' +
      '<div class="eh"></div>' +
      '<div class="ehc">Maya<small>requester</small></div>' +
      '<div class="ehc">Anish<small>generalist approver</small></div>' +
      '<div class="ehc">Sarita<small>specialist approver</small></div>' +

      '<div class="eh">Says</div>' +
      '<div>“Did anyone even see my request?”</div>' +
      '<div>“Looks fine — approving.”</div>' +
      '<div>“Send me the justification again.”</div>' +

      '<div class="eh">Thinks</div>' +
      '<div>“Why is this stuck? Who do I chase?”</div>' +
      '<div>“I hope this doesn\'t come back to bite me.”</div>' +
      '<div>“Fourth time asking for the same field.”</div>' +

      '<div class="eh">Does</div>' +
      '<div>Submits the minimum, then pings people for status.</div>' +
      '<div>Skims and approves fast; digs through old threads when unsure.</div>' +
      '<div>Manually verifies against the org chart and policy.</div>' +

      '<div class="eh">Feels</div>' +
      '<div>Anxious. In the dark.</div>' +
      '<div>Exposed — accountable for thin-evidence calls.</div>' +
      '<div>Fatigued by repetitive low-value verification.</div>' +
      '</div>')
  });

  add({
    id: 'scope', x: 1220, y: 520, w: 300,
    html: F.note('grey', 'Scoping decision',
      'Three personas, not five. Finance, IT and facilities approvers share one shape — domain specialist, ' +
      'high-volume queue, risk-tiered judgment. Four cards would have been three copies of one card.')
  });

  add({
    id: 'tension', x: 1560, y: 520, w: 300,
    html: F.note('violet', 'The tension to design around',
      'Anish needs the system to <b>hand him</b> context he doesn\'t have. Sarita needs it to ' +
      '<b>stop asking her</b> about things that should clear themselves. One generic queue cannot serve both.')
  });

  /* ── affinity map ───────────────────────────────────────── */
  var themes = [
    {
      id: 'a', x: 0, name: 'Context gap', kind: 'amber', c: '#FFE6B4',
      obs: ['Approver has no domain signal to judge risk with.',
        'Forced to decide outside their own expertise.',
        'No linked history — prior claims, prior seats, prior clashes.'],
      hmw: 'Give approvers context calibrated to what they\'re actually reviewing.'
    },
    {
      id: 'b', x: 300, name: 'Visibility gap', kind: 'blue', c: '#D6E3FF',
      obs: ['Requester doesn\'t know who is reviewing.',
        'No ETA — “pending” carries no time information.',
        'The reviewer can change silently when someone is out.'],
      hmw: 'Make status, owner and ETA visible at every step.'
    },
    {
      id: 'c', x: 600, name: 'One-size-fits-all routing', kind: 'violet', c: '#E0DEFF',
      obs: ['The same form for a $10 chair and a $2,000 laptop.',
        'Simple requests wait exactly as long as complex ones.',
        'No triage — nothing is ever pre-cleared.'],
      hmw: 'Route and treat requests by actual risk, not category alone.'
    },
    {
      id: 'd', x: 900, name: 'Trust & accountability gap', kind: 'rose', c: '#FFD7CD',
      obs: ['Decisions get reversed after approval.',
        'No rationale trail — nobody can see why a call was made.',
        'The approver absorbs the blame for a system failure.'],
      hmw: 'Make decisions defensible, so fewer need reversing.'
    }
  ];

  themes.forEach(function (t, ti) {
    t.obs.forEach(function (o, i) {
      nodes.push({
        id: 'af' + t.id + i, x: t.x, y: 880 + i * 128, w: 258, rot: (i % 2 ? .6 : -.7),
        cap: i === 0 ? t.name : null,
        chip: i === 0 && ti === 0 ? 'Affinity map' : null,
        fit: i === 0 && ti === 0 ? { x: -30, y: 810, w: 1250, h: 640 } : null,
        html: F.note(t.kind, null, o)
      });
    });
    nodes.push({
      id: 'hmw' + t.id, x: t.x, y: 1290, w: 258,
      html: '<div class="hmwc" style="background:' + t.c + '"><b>How might we ' + (ti + 1) + ' / 4</b>' +
        '<span>' + t.hmw + '</span></div>'
    });
  });

  add({
    id: 'rubric', x: 1250, y: 880, w: 480, chip: 'The rubric',
    cap: 'Carried into every downstream decision',
    html: F.frame('Four design principles', 'define → develop',
      F.list([
        { k: '01', v: '<b>Context</b> — calibrated to the thing being reviewed, not a generic attachment field.' },
        { k: '02', v: '<b>Visibility</b> — a named owner, a step, and a date, at every point.' },
        { k: '03', v: '<b>Routing</b> — driven by risk derived from answers, not by the category label.' },
        { k: '04', v: '<b>Trust</b> — a recorded reason at the moment of decision.' }
      ]) +
      '<p style="margin:12px 0 0;padding-top:11px;border-top:1px solid #DCE3EC;font-size:11.5px;line-height:1.5;color:#5A6577">' +
      'Every flow, screen and data decision in Develop and Deliver is checked against these four. ' +
      'Anything that fails all four does not get built.</p>')
  });

  var links = [
    { from: 'p0', to: 'emap', tone: 'soft', dash: true, arrow: false },
    { from: 'afa0', to: 'hmwa', fromSide: 'b', toSide: 't', tone: 'accent', label: 'cluster' },
    { from: 'afb0', to: 'hmwb', fromSide: 'b', toSide: 't', tone: 'soft', arrow: false },
    { from: 'afc0', to: 'hmwc', fromSide: 'b', toSide: 't', tone: 'soft', arrow: false },
    { from: 'afd0', to: 'hmwd', fromSide: 'b', toSide: 't', tone: 'soft', arrow: false },
    { from: 'hmwd', to: 'rubric', fromSide: 'r', toSide: 'l', tone: 'accent', label: 'becomes the rubric' }
  ];

  w.TFBoard.register('define', { pad: 110, nodes: nodes, links: links });
})(window);
