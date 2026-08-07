/* Define board — personas, empathy map, the current journey,
   the affinity map, and the five principles it produced. */
(function (w) {
  var F = w.TFB;
  var nodes = [], links = [];
  function add(o) { nodes.push(o); return o; }
  function link(from, to, o) { var l = o || {}; l.from = from; l.to = to; links.push(l); }

  function persona(p) {
    return F.card(
      '<div class="per">' +
      '<div class="per__h"><div class="per__av" style="background:' + p.c + '">' + p.i + '</div>' +
      '<div><div class="per__n">' + p.n + '</div><div class="per__r">' + p.r + '</div></div></div>' +
      '<p class="per__q">“' + p.q + '”</p>' +
      '<div>' + F.tags(p.tags) + '</div>' +
      '<div class="per__s">A day in their queue</div><p>' + p.b + '</p>' +
      '<div class="per__s">What they need</div><p>' + p.g + '</p>' +
      '<div class="per__s">What breaks it</div><p>' + p.f + '</p>' +
      '<div class="per__s">The moment that decides everything</div><p>' + p.m + '</p>' +
      '</div>');
  }

  add({
    id: 'p0', x: 0, y: 0, w: 370, chip: 'Personas',
    cap: 'Requester',
    fit: { x: -30, y: -50, w: 1260, h: 700 },
    html: persona({
      i: 'MC', c: '#E8A33D', n: 'Maya Chen', r: 'Senior Marketing Associate, hybrid',
      q: 'I just want to know whether I should already be planning around a yes.',
      tags: ['reactive|amber', 'low patience', 'process averse'],
      b: 'Submits three or four requests a quarter, always as friction shows up in work she was already doing. ' +
        'Gives the least information she can to get it off her desk, which is exactly what causes the back and forth she resents.',
      g: 'To know quickly whether to plan around a yes, and to know who to follow up with by name.',
      f: 'A "pending" with no owner and no date. An approval that came back six days later with no reason given.',
      m: 'The gap between pressing submit and hearing anything. If that gap is silent she starts asking people, ' +
        'which is where the cost lands on everyone else.'
    })
  });

  add({
    id: 'p1', x: 410, y: 0, w: 370,
    cap: 'Approver, generalist',
    html: persona({
      i: 'AG', c: '#7B87F5', n: 'Anish Gurung', r: 'Engineering Team Lead, manages eight',
      q: 'I do not want to be the villain because I approved something I did not have the full picture on.',
      tags: ['interrupt driven|violet', 'mobile first', 'not a specialist'],
      b: 'Ten to fifteen a week, in gaps between meetings, usually on his phone. Fast when the information feels ' +
        'trustworthy, and slow into Slack archaeology when it does not. Approves time off and first line spend for his reports.',
      g: 'Quick clear calls, and not being the bottleneck his team complains about.',
      f: 'Thin information forces a guess. When a guess is later overturned, the system\'s failure reads as his judgement.',
      m: 'The first three seconds of opening a request. If he cannot tell whether it is safe to say yes, ' +
        'he either guesses or parks it, and both outcomes are bad.'
    })
  });

  add({
    id: 'p2', x: 820, y: 0, w: 370,
    cap: 'Approver, domain owner',
    html: persona({
      i: 'SK', c: '#39C08D', n: 'Sarita Koirala', r: 'IT Systems Administrator, owns software access',
      q: 'Most of what lands in my queue could approve itself if the form asked the right questions.',
      tags: ['high volume|green', 'thinks in risk tiers', 'narrow domain'],
      b: 'Forty a week, batched twice a day. Thinks in risk tiers: most items should be near automatic and her ' +
        'judgement should go to the genuine exceptions. Finance and Facilities owners have the same shape, only the domain changes.',
      g: 'To trust that routine requests were pre-checked, and to spend attention only where it is warranted.',
      f: 'Cross checking the org chart by hand. Chasing the same missing field over and over. Being asked to ' +
        'sign off on spend she has no authority over.',
      m: 'Whether the request arrives pre-checked. If it does she decides in seconds. If it does not she ' +
        'becomes a very expensive form validator.'
    })
  });

  add({
    id: 'emap', x: 1250, y: 0, w: 780, chip: 'Empathy map',
    cap: 'Says, thinks, does, feels',
    html: F.frame('Empathy map', 'three people, four lenses',
      '<div class="emap">' +
      '<div class="eh"></div>' +
      '<div class="ehc">Maya<small>requester</small></div>' +
      '<div class="ehc">Anish<small>generalist approver</small></div>' +
      '<div class="ehc">Sarita<small>domain owner</small></div>' +

      '<div class="eh">Says</div>' +
      '<div>“Has anyone even looked at this?”</div>' +
      '<div>“Looks fine, approving.”</div>' +
      '<div>“Send me the justification again.”</div>' +

      '<div class="eh">Thinks</div>' +
      '<div>“Who do I chase, and will chasing make it worse?”</div>' +
      '<div>“I hope this does not come back on me.”</div>' +
      '<div>“Fourth time asking for the same field this week.”</div>' +

      '<div class="eh">Does</div>' +
      '<div>Submits the minimum, then messages people for status.</div>' +
      '<div>Skims and approves fast, or digs through old threads when unsure.</div>' +
      '<div>Checks the org chart and the policy by hand before deciding.</div>' +

      '<div class="eh">Feels</div>' +
      '<div>Anxious, and slightly foolish for asking.</div>' +
      '<div>Exposed. Accountable for calls made on thin evidence.</div>' +
      '<div>Worn down by repetitive low value verification.</div>' +
      '</div>' +
      '<p style="margin:12px 0 0;padding-top:11px;border-top:1px solid #DCE3EC;font-size:11.5px;line-height:1.6;color:#5A6577">' +
      '<b>The tension to design around.</b> Anish needs the system to hand him context he does not have. ' +
      'Sarita needs it to stop asking her about things that should clear themselves. One generic queue cannot ' +
      'serve both, and that is the practical reason the role split matters.</p>')
  });

  add({
    id: 'scope', x: 1250, y: 560, w: 320,
    html: F.note('grey', 'Three personas, not five',
      'Finance, IT and Facilities owners share one shape: domain specialist, high volume queue, risk tiered ' +
      'judgement. Only the domain changes. Four cards would have been three copies of one card, and the copies ' +
      'would have hidden the one real difference, which is between a generalist and a specialist.')
  });

  /* ── current journey ────────────────────────────────────── */
  var STAGES = [
    { t: 'Something breaks', d: 'Her chair is wrecked. She now has an admin task she did not want.', f: 'annoyed', e: 40 },
    { t: 'Finds the form', d: 'Three generic fields. She writes a sentence and hopes it is enough.', f: 'hopeful', e: 55 },
    { t: 'Presses submit', d: 'Status reads pending. No name, no date, nothing.', f: 'uncertain', e: 45 },
    { t: 'Two days of nothing', d: 'Asks a colleague who to chase. Nobody is sure.', f: 'anxious', e: 20 },
    { t: 'Gets a reply', d: 'Approved. No reason, no name she recognises.', f: 'relieved', e: 70 },
    { t: 'Six days later', d: 'Finance reverses it. Nobody explains why, and Anish looks unreliable.', f: 'burned', e: 8 },
    { t: 'Next time', d: 'She buys it herself and claims it back, or does not bother asking.', f: 'resigned', e: 25 }
  ];
  add({
    id: 'journey', x: 0, y: 780, w: 1400, chip: 'Current journey',
    cap: 'One request, as it goes today',
    html: F.frame('Where it actually breaks', 'the drop is not at submit, it is at silence',
      '<div style="display:grid;grid-template-columns:repeat(7,1fr);gap:10px">' +
      STAGES.map(function (s, i) {
        return '<div><div style="font-family:\'IBM Plex Mono\',monospace;font-size:9.5px;letter-spacing:.1em;' +
          'text-transform:uppercase;color:#8B95A6;margin-bottom:5px">Stage ' + (i + 1) + '</div>' +
          '<div style="font-size:12px;font-weight:600;margin-bottom:5px;line-height:1.3">' + s.t + '</div>' +
          '<div style="font-size:11px;line-height:1.45;color:#5A6577;min-height:56px">' + s.d + '</div>' +
          '<div style="height:56px;position:relative;margin-top:8px;border-bottom:1px solid #DCE3EC">' +
          '<div style="position:absolute;bottom:' + (s.e * 0.5) + 'px;left:50%;transform:translateX(-50%);' +
          'width:11px;height:11px;border-radius:50%;background:' + (s.e < 30 ? '#C0442A' : s.e < 55 ? '#D9963A' : '#1F8F68') + '"></div>' +
          '</div>' +
          '<div style="font-size:10.5px;color:#8B95A6;margin-top:5px;text-align:center">' + s.f + '</div></div>';
      }).join('') + '</div>' +
      '<p style="margin:14px 0 0;padding-top:11px;border-top:1px solid #DCE3EC;font-size:11.5px;line-height:1.6;color:#5A6577">' +
      '<b>Two things to notice.</b> The lowest point is not the rejection, it is the silence at stage four, and ' +
      'silence is the cheapest thing to fix. The second lowest is stage six, where the reversal costs trust twice: ' +
      'once from Maya and once from Anish, who did nothing wrong. Stage seven is the real business cost, because ' +
      'a requester who routes around the system takes all the visibility with them.</p>')
  });

  /* ── affinity map ───────────────────────────────────────── */
  var themes = [
    {
      id: 'a', x: 0, name: 'Context gap', kind: 'amber', c: '#FFE6B4',
      obs: [
        ['Approvers decide without the full picture. <i>Brief</i>', 'brief'],
        ['Anish opens a request and cannot tell in three seconds whether it is safe to say yes.', 'persona'],
        ['Requests arrive without the budget line, purchase order or manager note the approver needs. <i>Category</i>', 'research'],
        ['Sarita chases the same missing field week after week.', 'persona']
      ],
      hmw: 'How might we give an approver exactly the context this request needs, and nothing else?'
    },
    {
      id: 'b', x: 300, name: 'Visibility gap', kind: 'blue', c: '#D6E3FF',
      obs: [
        ['Requesters cannot tell who is reviewing. <i>Brief</i>', 'brief'],
        ['Pending carries no time information, so waiting and forgotten look identical.', 'persona'],
        ['The reviewer can change silently when someone is away.', 'inferred'],
        ['Nothing shows the gap between approved and actually having the thing.', 'research']
      ],
      hmw: 'How might we make the owner, the reason it is them, and the expected date true at every moment?'
    },
    {
      id: 'c', x: 600, name: 'One size routing', kind: 'violet', c: '#E0DEFF',
      obs: [
        ['Turnaround varies a lot by request type. <i>Brief</i>', 'brief'],
        ['The same three fields for a £10 lamp and a £2,000 laptop.', 'inferred'],
        ['Effective systems tie review depth to risk, not to category. <i>Category</i>', 'research'],
        ['Sarita: most of my queue could approve itself.', 'persona']
      ],
      hmw: 'How might we make the amount of scrutiny match the actual risk, and say so up front?'
    },
    {
      id: 'd', x: 900, name: 'Dead ends', kind: 'rose', c: '#FFD7CD',
      obs: [
        ['Nothing in the brief says what an approver does with a request that is not theirs.', 'gap'],
        ['A misrouted request either sits, or gets rejected so it can be resubmitted.', 'research'],
        ['When the owner is on leave with no cover, the request simply ages.', 'research'],
        ['A blocked purchase order after approval is invisible to everyone.', 'research']
      ],
      hmw: 'How might we make sure every wrong turn has a named way out that does not punish the requester?'
    },
    {
      id: 'e', x: 1200, name: 'Trust gap', kind: 'green', c: '#C8EEDE',
      obs: [
        ['Decisions get reversed after approval. <i>Brief</i>', 'brief'],
        ['No rationale trail, so nobody can see why a call was made.', 'inferred'],
        ['Anish absorbs the blame for a system failure.', 'persona'],
        ['A requester who disagrees has nowhere to go except a side channel.', 'research']
      ],
      hmw: 'How might we make a decision defensible enough that reversing it becomes rare and fair?'
    }
  ];

  themes.forEach(function (t, ti) {
    t.obs.forEach(function (o, i) {
      nodes.push({
        id: 'af' + t.id + i, x: t.x, y: 1600 + i * 132, w: 262, rot: (i % 2 ? .6 : -.7),
        cap: i === 0 ? t.name : null,
        chip: i === 0 && ti === 0 ? 'Affinity map' : null,
        fit: i === 0 && ti === 0 ? { x: -40, y: 1520, w: 1560, h: 800 } : null,
        html: F.note(t.kind, null, o[0])
      });
    });
    nodes.push({
      id: 'hmw' + t.id, x: t.x, y: 2160, w: 262,
      html: '<div class="hmwc" style="background:' + t.c + '"><b>How might we, ' + (ti + 1) + ' of 5</b>' +
        '<span>' + t.hmw + '</span></div>'
    });
    link('af' + t.id + '0', 'hmw' + t.id, { fromSide: 'b', toSide: 't', tone: ti === 0 ? 'accent' : 'soft', arrow: ti === 0, label: ti === 0 ? 'cluster' : '' });
  });

  add({
    id: 'affNote', x: 1520, y: 1600, w: 300,
    html: F.note('grey', 'Where the fifth theme came from',
      'The first four clusters came straight out of the brief and the personas. Dead ends only appeared after ' +
      'reading how the category handles misrouting, absence and blocked orders. It is the theme the brief does ' +
      'not know it has, and it turned out to change the most screens.')
  });

  add({
    id: 'rubric', x: 1520, y: 1900, w: 520, chip: 'The rubric',
    cap: 'Carried into every decision after this',
    html: F.frame('Five design principles', 'define to develop',
      F.list([
        { k: '01', v: '<b>Context, calibrated.</b> Exactly what this request needs, assembled before a human opens it.' },
        { k: '02', v: '<b>Visibility, end to end.</b> A named owner, why it is them, a date, and what happens after the yes.' },
        { k: '03', v: '<b>Routing by risk.</b> Derived from the answers, explained in advance, editable by a person.' },
        { k: '04', v: '<b>No dead ends.</b> Every wrong turn has a named way out, and it never restarts the clock.' },
        { k: '05', v: '<b>Decisions you can defend.</b> A recorded reason, an independent appeal, nothing overwritten.' }
      ]) +
      '<p style="margin:12px 0 0;padding-top:11px;border-top:1px solid #DCE3EC;font-size:11.5px;line-height:1.6;color:#5A6577">' +
      'Every flow, screen and table in Develop and Deliver is checked against these five. Anything that serves ' +
      'none of them does not get built, and the check is written down rather than assumed.</p>')
  });

  link('hmwe', 'rubric', { fromSide: 'r', toSide: 'b', tone: 'accent', label: 'becomes the rubric' });
  link('p0', 'emap', { tone: 'soft', dash: true, arrow: false });

  w.TFBoard.register('define', { pad: 110, nodes: nodes, links: links });
})(window);
