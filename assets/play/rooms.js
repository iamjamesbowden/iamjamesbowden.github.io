/* The Midnight Ledger: rooms, people, things and the script.
   Every hotspot leads somewhere real on the site, or at least to a decent joke. */
(function () {
  'use strict';

  var A = window.LedgerArt, C = A.C;
  var DATA = window.LEDGER_DATA || {};

  function faceTo(n) { return function (p) { return p.x < n.x ? 'left' : 'right'; }; }
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function who(S) { return S.who || 'curious'; }

  /* ---------- Items ---------- */
  var items = {
    badge: { name: 'Visitor card', desc: 'A laminated visitor card with four empty stamp boxes. Fergus wrote "PAL" in the name field.',
      icon: function (g) { A.Box(g, C.paper, C.ink, 1, 3, 14, 11); A.R(g, C.teal, 2, 4, 12, 2); A.R(g, C.greyL, 3, 8, 3, 3); A.R(g, C.greyL, 7, 8, 3, 3); A.R(g, C.tealL, 6, 0, 4, 3); } },
    coin: { name: '20p coin', desc: 'A slightly muddy 20p. Smells faintly of plant food.',
      icon: function (g) { A.Disc(g, C.greyD, 8, 8, 6); A.Disc(g, C.greyL, 8, 8, 5); A.R(g, C.greyXL, 6, 5, 3, 2); A.Text(g, C.greyD, '20', 4, 6); } },
    wafer: { name: 'Caramel wafer', desc: 'A caramel wafer in a foil wrapper. Glasgow\'s second currency.',
      icon: function (g) { A.R(g, C.ink, 1, 5, 14, 7); A.R(g, C.red, 2, 6, 12, 5); A.R(g, C.yellow, 2, 8, 12, 1); A.R(g, C.paper, 5, 6, 6, 2); } },
    usb: { name: 'USB stick', desc: 'Slightly beaked. A label reads "J.B. DO NOT LOSE".',
      icon: function (g) { A.R(g, C.ink, 3, 5, 10, 6); A.R(g, C.tealL, 4, 6, 8, 4); A.R(g, C.greyL, 13, 6, 3, 4); A.R(g, C.paper, 5, 7, 4, 1); } },
    certificate: { name: 'Fellowship certificate', desc: 'Honorary Fellow of the Midnight Ledger. Suitable for framing, or for a LinkedIn post.',
      icon: function (g) { A.Box(g, C.paper, C.yellowD, 1, 2, 14, 12); A.R(g, C.teal, 3, 4, 10, 1); A.R(g, C.greyD, 3, 7, 10, 1); A.R(g, C.greyD, 3, 9, 7, 1); A.Disc(g, C.red, 11, 11, 2); } }
  };

  /* ---------- Publications, sorted onto shelves ---------- */
  var SHELVES = [
    { id: 'text', label: 'Financial text and voice', test: /sentiment|text|message board|newspaper|rumour|coverage|voice/i,
      blurb: 'What managers say on earnings calls and how they say it, what investors write to each other online, and what the papers choose to cover. Current projects add the audio of earnings calls to the transcript, so pitch, tone and hesitancy can be measured alongside the words.' },
    { id: 'space', label: 'Earth observation and spatial finance', test: /earth observation|satellite|geospatial|spatial/i,
      blurb: 'Using satellite data to check what firms claim about their environmental performance, from North Sea platforms to Brazilian commodity supply chains. Work with colleagues in aerospace engineering.' },
    { id: 'ai', label: 'Responsible AI in financial services', test: /\bAI\b|artificial intelligence|explainable|fairness|discrimination|agentic|generative|automation|language model|regulatory/i,
      blurb: 'Explainable AI for risk management and compliance, fairness in lending models, generative AI for ESG reporting, and governance of agentic AI at the FCA\'s advice–guidance boundary. Much of this comes from the Financial Regulation Innovation Lab.' },
    { id: 'open', label: 'Fintech adoption and open finance', test: /open banking|open finance|shares\?|fintech|digital banking|carbon/i,
      blurb: 'Why some people share their financial data through open banking and others do not, and what holds back digital banking in sub-Saharan Africa. Risk aversion, more than credit quality, turns out to be the main barrier.' },
    { id: 'markets', label: 'Markets and corporate reporting', test: /./,
      blurb: 'Online investor communities, cryptocurrency markets and price discovery, and how firms recognise and disclose intangible assets under IFRS.' }
  ];
  function shelfOf(title) {
    if (SHELVES[1].test.test(title)) return 'space';
    if (SHELVES[3].test.test(title) && !/\bAI\b/.test(title)) return 'open';
    if (SHELVES[0].test.test(title) && !/language model|generative/i.test(title)) return 'text';
    if (SHELVES[2].test.test(title)) return 'ai';
    if (SHELVES[3].test.test(title)) return 'open';
    return 'markets';
  }
  function pubsFor(id) {
    var out = [];
    (DATA.pubs || []).forEach(function (grp) {
      if (/commentary|media/i.test(grp.group || '')) return;
      (grp.items || []).forEach(function (p) { if (shelfOf(p.title) === id) out.push(p); });
    });
    return out;
  }
  function pubLink(p) { return p.doi ? 'https://doi.org/' + p.doi : (p.url || p.fulltext || ''); }
  function shelfCard(G, id) {
    var sh = SHELVES.filter(function (s) { return s.id === id; })[0];
    var ps = pubsFor(id);
    var html = '<p>' + G.esc(sh.blurb) + '</p>';
    if (ps.length) {
      html += '<h3>On this shelf</h3><ul class="lg-pubs">' + ps.slice(0, 9).map(function (p) {
        var l = pubLink(p);
        return '<li>' + (l ? '<a href="' + G.esc(l) + '" target="_blank" rel="noopener">' + G.esc(p.title) + '</a>' : G.esc(p.title)) +
          ' <span>' + G.esc([p.venue, p.year].filter(Boolean).join(', ')) + '</span></li>';
      }).join('') + '</ul>';
      if (ps.length > 9) html += '<p class="lg-small">And ' + (ps.length - 9) + ' more on the publications page.</p>';
    }
    return G.card({ kicker: 'Library shelf', title: sh.label, html: html, links: [
      { text: 'Research themes in full', href: '/research/' }, { text: 'All publications and white papers', href: '/publications/' }] });
  }

  /* ---------- Shared cards ---------- */
  function whoSharesCard(G) {
    return G.card({ kicker: 'Case file · The European Journal of Finance, 2026', title: 'Who shares? Who lets the lender in?',
      html: '<p>Open banking lets you hand a lender a live view of your bank account. In theory that should help people with thin or patchy credit files most, because the data can show they are good for the money.</p>' +
        '<p>Tetteh, Bowden and Cummins surveyed UK consumers and found that credit quality matters less than you would think. <strong>Risk aversion is the bigger barrier.</strong> The people who might gain most are often the ones least willing to share.</p>' +
        '<p>For lenders and fintechs that changes the pitch: reassurance and control matter more than "better rates". For regulators it raises a fairness question about who open finance actually reaches.</p>',
      links: [
        { text: 'Play the interactive explainer', href: '/explore/who-shares/', note: 'about 15 minutes' },
        { text: 'Read the paper', href: 'https://doi.org/10.1080/1351847X.2026.2663938' },
        { text: 'Free copy on Strathprints', href: 'https://strathprints.strath.ac.uk/96069/' }] });
  }
  function workWithCard(G) {
    return G.card({ kicker: 'Whiteboard', title: 'How I can help',
      html: '<p>I work with firms, regulators and public bodies on financial text and voice, satellite data for sustainable finance, responsible AI and open finance. Some ways in:</p><ul>' +
        '<li><strong>Applied research and innovation calls</strong> through the Financial Regulation Innovation Lab, led by FinTech Scotland with Strathclyde and Glasgow.</li>' +
        '<li><strong>Knowledge Transfer Partnerships</strong>, such as the Innovate UK KTP with Nature Broking on natural capital.</li>' +
        '<li><strong>Funded PhDs and studentships</strong> with an industry partner, such as the ESA-funded studentship with The Weir Group.</li>' +
        '<li><strong>Commercialisation</strong>: three projects in multimodal AI, explainable AI and trade finance are going through Strathclyde\'s process.</li>' +
        '<li><strong>Talks, workshops and roundtables</strong> for industry and policy audiences.</li>' +
        '<li><strong>MSc projects</strong>: MSc Financial Technology students take on applied projects each summer.</li></ul>',
      links: [{ text: 'Knowledge exchange and commercialisation', href: '/knowledge-exchange/' }, { text: 'Email James', href: 'mailto:' + (DATA.email || '') }] });
  }
  function contactCard(G) {
    return G.card({ kicker: 'Speakerphone', title: 'Get in touch',
      html: '<p>The phone crackles. "You have reached James Bowden. I\'m probably in a lecture, or on a roof looking at satellites. The quickest way to reach me is email."</p>',
      links: [{ text: 'Email ' + (DATA.email || 'James'), href: 'mailto:' + (DATA.email || '') }, { text: 'LinkedIn', href: DATA.linkedin || 'https://www.linkedin.com/' }, { text: 'Strathclyde profile', href: DATA.pure || 'https://pureportal.strath.ac.uk/' }] });
  }
  function phdCard(G) {
    return G.card({ kicker: 'In-tray', title: 'PhD enquiries',
      html: '<p>I welcome enquiries from prospective PhD students interested in fintech, financial text and audio analysis, or spatial finance. Current doctoral projects include explainable AI for ESG reporting, hedging by AIM-listed firms, and machine learning for anti-money laundering.</p><p>Send a short outline of your idea and why it matters. A page is plenty.</p>',
      links: [{ text: 'Supervision details', href: '/teaching/#supervision' }, { text: 'Email James', href: 'mailto:' + (DATA.email || '') }] });
  }
  var MODULES = {
    ag443: { code: 'AG443', title: 'Data and Textual Analytics for Accounting and Finance', meta: 'Honours year, both semesters, co-taught with Dr Panagiotis Loukopoulos',
      body: 'Builds the technical and analytical skills to work with both structured financial data and unstructured text. You learn to clean, check and question data before you trust it, which is most of the job.', game: 'dodgydata', gameName: 'Spot the dodgy data', href: '/teaching/#modules' },
    ag945: { code: 'AG945', title: 'Fintech Innovations, Applications and Considerations', meta: 'MSc Financial Technology, semester 2',
      body: 'Each week takes one area where technology is changing financial services, such as AI, natural language processing, open banking, crypto-assets and RegTech, and asks how it works, who uses it and what can go wrong. Students help choose the topics.', game: 'timeline', gameName: 'Fintech time machine', href: '/teaching/#modules' },
    ag952: { code: 'AG952 / AG983', title: 'Textual Analytics for Accounting and Finance', meta: 'MSc programmes in accounting and finance, September (AG952) and January (AG983) intakes',
      body: 'How to turn text into data. Dictionary methods such as Loughran and McDonald, topic models, document similarity and transformer models, applied to real corporate disclosures such as the risk factors in 10-K filings.', game: 'dictionary', gameName: 'Fool the dictionary', href: '/teaching/ag952/' }
  };
  async function moduleScene(G, id) {
    var m = MODULES[id];
    var go = await G.card({ kicker: 'Module poster', title: m.code + ': ' + m.title,
      html: '<p class="lg-meta">' + G.esc(m.meta) + '</p><p>' + G.esc(m.body) + '</p><p>Want a taste? The poster has a little game stapled to it: <strong>' + G.esc(m.gameName) + '</strong>.</p>',
      links: [{ text: id === 'ag952' ? 'Full AG952 / AG983 taster page' : 'Module details on the teaching page', href: m.href }],
      button: 'Try ' + m.gameName });
    if (go) await moduleGame(G, id);
  }
  async function moduleGame(G, id) {
    var res = await G.minigame(MODULES[id].game);
    if (res && res.win) {
      if (G.stamp('lecture')) await G.say('player', 'Ka-chunk! The poster stamps my visitor card. Lecture 1: done.');
      else await G.say('player', pick(['Top of the class.', 'I could get used to this.', 'Gold star for me.']));
    }
  }

  /* ---------- Rooms ---------- */
  var rooms = {};

  /* STREET */
  rooms.street = {
    name: 'Outside the Business School, Glasgow', map: 'The front door, Fergus and the gull',
    desc: 'A rainy Glasgow street at night. The Business School glows ahead. Fergus the porter stands by his lodge, and a herring gull guards a bin.',
    walk: { y0: 138, y1: 168, xl0: 6, xr0: 314, xl1: 6, xr1: 314 }, scale: [0.95, 1.12],
    entries: { default: [150, 158, 'right'], atrium: [210, 142, 'down'] },
    npcs: [{ id: 'fergus', x: 132, y: 147, face: function (p) { return p.x < 132 ? 'left' : 'right'; } }],
    props: [{ y: 137, draw: function (g, t, S) { A.drawGull(g, 22, 135 + (Math.floor(t / 600) % 2), Math.floor(t / 50), !S.flags.usbDropped); } }],
    onEnter: async function (G) {
      if (!G.flag('intro')) {
        G.flag('intro', true);
        await G.say('narrator', 'Glasgow. 11:58 pm. Raining, obviously.');
        await G.say('player', 'Right. Somewhere in there is James Bowden\'s work. Research, teaching, the lot.');
        await G.say('player', 'Maybe the porter can let me in. (Click on things. Talk to people.)');
      }
    },
    hotspots: [
      { id: 'door', name: 'Business School doors', rect: [188, 82, 44, 48], at: [210, 142], face: 'up', highlight: function (S) { return !!S.flags.badgeGiven; },
        verbs: {
          open: async function (G) {
            if (!G.has('badge')) {
              await G.say('fergus', 'Oi! Visitor card first, pal. Come and see me.');
              return;
            }
            await G.go('atrium', 'street');
          },
          look: async function (G) { await G.say('player', 'Big glass doors. Warm light. Someone left a mug on the inside step.'); }
        } },
      { id: 'fergus', npc: 'fergus', name: 'Fergus the porter', at: [152, 152],
        verbs: {
          talk: async function (G) { await fergusTalk(G); },
          look: async function (G) { await G.say('player', 'The night porter. His cap has seen things. His moustache has seen more.'); }
        } },
      { id: 'lodge', name: 'Porter\'s lodge', rect: [66, 78, 46, 32], at: [90, 146], face: 'up',
        verbs: { look: async function (G) { await G.say('player', 'Fergus\'s lodge. A kettle, a radio, and a visitor book thicker than a phone directory.'); } } },
      { id: 'board', name: 'Noticeboard', rect: [252, 100, 40, 26], at: [272, 142], face: 'up',
        verbs: { read: async function (G) { await noticeboard(G); } } },
      { id: 'gull', name: 'Herring gull', rect: [12, 120, 22, 18], at: [40, 150], face: 'left',
        verbs: {
          look: async function (G) {
            if (!G.flag('usbDropped')) await G.say('player', 'A Glasgow herring gull. Something shiny is wedged in its beak. A USB stick?');
            else await G.say('player', 'The gull. Now pleasantly full of caramel wafer.');
          },
          talk: async function (G) { await G.say('gull', 'SKRAAAAA.'); await G.say('player', pick(['Fair point.', 'I take your point about the market.', 'Agree to disagree.'])); },
          take: async function (G) { await G.say('player', G.flag('usbDropped') ? 'I\'ve got what I needed. Leave the gull in peace.' : 'Take a USB stick from a Glasgow gull? I value my fingers. Maybe it would swap.'); }
        },
        useItem: {
          wafer: async function (G) {
            G.take('wafer');
            await G.say('player', 'Fancy a swap?');
            await G.say('gull', 'SKRA!');
            await G.say('narrator', 'The gull drops the USB stick, grabs the wafer and swallows it whole, foil and all.');
            G.flag('usbDropped', true); G.give('usb');
            await G.say('player', '"J.B. DO NOT LOSE". I bet James would like this back.');
          },
          coin: async function (G) { await G.say('player', 'Gulls don\'t take cash. They\'re strictly a barter economy.'); },
          any: async function (G) { await G.say('gull', 'SKRAAA!'); await G.say('player', 'It\'s not interested. It wants food.'); }
        } },
      { id: 'lamp', name: 'Street lamp', rect: [32, 38, 16, 108], at: [52, 150], face: 'left',
        verbs: { look: async function (G) { await G.say('player', 'A street lamp. It hums slightly flat.'); } } },
      { id: 'road', name: 'The road', rect: [0, 170, 320, 10], hidden: true,
        verbs: { look: async function (G) { await G.say('player', 'Wet tarmac reflecting the lights. No buses. There are never buses.'); } } }
    ],
    anim: function (g, t) {
      if (Math.floor(t / 97) % 53 === 0) { A.R(g, 'rgba(0,0,0,0.4)', 18, 30, 44, 40); }
      /* puddle ripples */
      var ph = (t / 600) % 1;
      g.fillStyle = 'rgba(255,200,120,' + (0.5 - ph / 2) + ')';
      g.fillRect(40 - ph * 10, 160, ph * 20, 1);
    },
    front: function (g, t) { if (!G_reduce()) A.rain(g, t, 7, 110, 0, 0, 340, 180); }
  };

  function G_reduce() { return window.LedgerEngine && window.LedgerEngine.G.reduceMotion; }

  async function fergusTalk(G) {
    var S = G.state;
    if (!G.flag('metFergus')) {
      G.flag('metFergus', true);
      await G.say('fergus', 'Evening! Bit late for a visit, is it no\'?');
    } else await G.say('fergus', pick(['Still here?', 'Aye?', 'What can I do ye for?']));
    for (;;) {
      var c = await G.choose([
        { text: 'I\'m here to see James Bowden.', value: 'james', show: function () { return !G.has('badge') && !S.flags.badgeGiven; } },
        { text: 'Remind me what the card is for?', value: 'card', show: function () { return !!S.flags.badgeGiven; } },
        { text: 'What is this place?', value: 'place', seen: 'f-place' },
        { text: 'What\'s the deal with the gull?', value: 'gull', seen: 'f-gull' },
        { text: 'Nice hat.', value: 'hat', seen: 'f-hat' },
        { text: 'See you later.', value: 'bye' }
      ]);
      if (c === 'bye') { await G.say('fergus', 'Mind how ye go.'); return; }
      if (c === 'place') { await G.say('player', 'What is this place?'); await G.say('fergus', 'The Business School. By day: lectures, research, meetings wi\' banks.'); await G.say('fergus', 'By night: me, the gull, and whatever Dr Bowden\'s up to on the fifth floor.'); }
      if (c === 'hat') { await G.say('player', 'Nice hat.'); await G.say('fergus', 'Thank ye. Regulation issue. Like most things round here.'); }
      if (c === 'gull') {
        await G.say('player', 'What\'s the deal with the gull?');
        await G.say('fergus', 'That gull stole a USB stick off Dr Bowden last week. Won\'t give it back.');
        await G.say('fergus', 'Gulls round here only deal in snacks. Caramel wafers, mostly.');
      }
      if (c === 'card') {
        await G.say('fergus', 'Get it stamped in four rooms: the Library, Lecture 1, the Boardroom and the roof.');
        await G.say('fergus', 'Then go up and see Dr Bowden. He\'s got a certificate printer and he\'s no\' afraid to use it.');
      }
      if (c === 'james') {
        await G.say('player', 'I\'m here to see James Bowden.');
        await G.say('fergus', 'Dr Bowden? Fifth floor. He\'s always here. I think he lives in the lift.');
        await G.say('fergus', 'I need to put ye in the visitor book. What brings ye here?');
        var w = await G.choose([
          { text: 'I work in industry, maybe at a bank or a fintech.', value: 'industry' },
          { text: 'I work in policy or regulation.', value: 'policy' },
          { text: 'I\'m a researcher.', value: 'research' },
          { text: 'I\'m a student, or thinking of becoming one.', value: 'student' },
          { text: 'Just curious, honestly.', value: 'curious' }
        ], 'Who are you?');
        S.who = w;
        var lines = {
          industry: ['Industry, eh? Then it\'s the Boardroom ye want, ground floor. There\'s a founder in there wi\' a list of problems.', 'And the biscuits are better than in the staff room.'],
          policy: ['Policy! The Boardroom\'s where the regulators end up. Ground floor.', 'He does a lot of work wi\' the Financial Regulation Innovation Lab, so ye\'ll fit right in.'],
          research: ['A researcher! The Library\'s yer place. Morag keeps every paper he\'s written.', 'And go up on the roof if ye like satellites. He\'s daft about satellites.'],
          student: ['A student! Lecture 1, ground floor. His module posters are on the wall.', 'Mind the third row. It squeaks.'],
          curious: ['Curious is good. Try everything.', 'Just don\'t feed the gull. Well. Unless ye want something from it.']
        }[w];
        await G.say('fergus', lines[0]); await G.say('fergus', lines[1]);
        await G.say('fergus', 'Here\'s yer visitor card.');
        G.give('badge'); G.flag('badgeGiven', true);
        await G.say('fergus', 'Get it stamped in four rooms and go see Dr Bowden. He might give ye something. Lord knows what.');
        await G.say('player', 'Thanks, Fergus.');
        return;
      }
    }
  }

  async function noticeboard(G) {
    var posts = DATA.posts || [];
    var html = '<p>Damp posters for a careers fair, a lost cat (Murdo, ginger), and pinned in the middle, the latest from James\'s blog:</p>';
    if (posts.length) html += '<ul class="lg-pubs">' + posts.map(function (p) { return '<li><a href="' + G.esc(G.url(p.url)) + '">' + G.esc(p.title) + '</a> <span>' + G.esc(p.date) + '</span></li>'; }).join('') + '</ul>';
    html += '<p class="lg-small">Rather skip the game? The <a href="' + G.esc(G.url('/')) + '">plain version of the site</a> has everything in ordinary pages.</p>';
    await G.card({ kicker: 'Noticeboard', title: 'From the blog', html: html, links: [{ text: 'All blog posts', href: '/blog/' }] });
  }

  /* ATRIUM */
  var TICKER = ['CONFIDENT ^3.2%', 'HEADWINDS v1.8%', 'ROBUST ^0.9%', 'UNCERTAINTY v2.4%', 'SYNERGY ^0.1%', 'IMPAIRMENT v4.0%', 'RESILIENT ^1.1%', 'LITIGATION v3.3%', 'INNOVATIVE ^2.7%', 'CHALLENGING v1.5%'];
  rooms.atrium = {
    name: 'The atrium', map: 'Doors to everything',
    desc: 'A grand stone atrium. Doors lead to the Library, Lecture 1 and the Boardroom. There is a lift to the fifth floor, stairs to the roof, a vending machine and a plant.',
    walk: { y0: 134, y1: 172, xl0: 6, xr0: 300, xl1: 6, xr1: 314 }, scale: [0.95, 1.15],
    entries: { default: [160, 166, 'up'], street: [160, 166, 'up'], library: [32, 140, 'down'], lecture: [98, 140, 'down'], boardroom: [229, 140, 'down'], office: [269, 140, 'down'], roof: [292, 142, 'left'] },
    onEnter: async function (G) {
      if (!G.flag('atriumIntro')) {
        G.flag('atriumIntro', true);
        var S = G.state;
        var tip = { industry: 'Fergus said the Boardroom. That\'s the teal door.', policy: 'Fergus said the Boardroom. That\'s the teal door.', research: 'The Library first, then the roof.', student: 'Lecture 1 is just there.', curious: 'Where to start? Everywhere, I suppose.' }[who(S)];
        await G.say('player', 'Wow. ' + tip);
      }
    },
    hotspots: [
      { id: 'street', name: 'Front doors (to the street)', exit: 'street', entry: 'atrium', rect: [120, 172, 80, 8], at: [160, 172] },
      { id: 'library', name: 'Library', exit: 'library', entry: 'atrium', rect: [14, 72, 36, 52], at: [32, 136], highlight: function (S) { return S.who === 'research' && !S.stamps.library; } },
      { id: 'lecture', name: 'Lecture 1', exit: 'lecture', entry: 'atrium', rect: [80, 72, 36, 52], at: [98, 136], highlight: function (S) { return S.who === 'student' && !S.stamps.lecture; } },
      { id: 'boardroom', name: 'Boardroom', exit: 'boardroom', entry: 'atrium', rect: [210, 72, 38, 52], at: [229, 136], highlight: function (S) { return (S.who === 'industry' || S.who === 'policy') && !S.stamps.boardroom; } },
      { id: 'lift', name: 'Lift to the fifth floor', rect: [254, 60, 30, 64], at: [269, 136], face: 'up', highlight: function (S) { return Object.keys(S.stamps).length === 4 && !S.flags.certified; },
        verbs: {
          push: async function (G) { await G.say('narrator', 'Ding.'); await G.go('office', 'atrium'); },
          look: async function (G) { await G.say('player', 'The lift. Only one button works, and it says 5.'); }
        }, labels: { push: 'Take the lift' } },
      { id: 'stairs', name: 'Stairs to the roof', exit: 'roof', entry: 'atrium', rect: [288, 30, 32, 94], at: [296, 140], highlight: function (S) { return S.who === 'research' && S.stamps.library && !S.stamps.roof; } },
      { id: 'plant', name: 'Pot plant', rect: [52, 96, 26, 38], at: [66, 140], face: 'up',
        verbs: {
          look: async function (G) { await G.say('player', G.flag('coinFound') ? 'A heroic office plant. Survived three restructures.' : 'A heroic office plant. Something glints in the soil.'); },
          take: async function (G) {
            if (G.flag('coinFound')) { await G.say('player', 'Just soil now. Good soil, though.'); return; }
            G.flag('coinFound', true);
            await G.say('player', 'There\'s a 20p in the soil! Finders keepers.');
            G.give('coin');
          }
        }, labels: { take: 'Search the soil' } },
      { id: 'vending', name: 'Vending machine', rect: [120, 72, 26, 54], at: [133, 138], face: 'up',
        verbs: {
          look: async function (G) { await G.say('player', 'SNAX. Caramel wafers, 20p. Prices last updated some time last century.'); },
          use: async function (G) {
            if (G.flag('gotWafer')) { await G.say('player', 'I\'ve had my sugar for the night.'); return; }
            await G.say('player', G.has('coin') ? 'I should put my coin in it.' : 'I have no money. Not even 20p.');
          }
        },
        useItem: {
          coin: async function (G) {
            G.take('coin'); G.flag('gotWafer', true);
            await G.say('narrator', 'Clunk. Whirr. A caramel wafer drops into the tray.');
            G.give('wafer');
            await G.say('player', 'Dinner.');
          }
        } },
      { id: 'ticker', name: 'Sentiment ticker', rect: [140, 38, 72, 18], at: [176, 140], face: 'up',
        verbs: { read: async function (G) {
          await G.say('player', '"The Text Sentiment Exchange." CONFIDENT is up. HEADWINDS is down.');
          await G.say('player', 'Someone is scoring words like share prices. I bet that\'s from his text analytics module.');
        } } },
      { id: 'desk', name: 'Reception desk', rect: [150, 100, 52, 26], at: [176, 140], face: 'up',
        verbs: { look: async function (G) { await G.say('player', 'A sign on the desk says "Back in 5 minutes". The sign looks old.'); } } }
    ],
    anim: function (g, t) {
      g.save(); g.beginPath(); g.rect(142, 40, 68, 14); g.clip();
      A.R(g, C.ink, 142, 40, 68, 14);
      var s = TICKER.join('   '), wpx = A.textW(s) + 40, off = (t / 40) % wpx;
      for (var rep = 0; rep < 2; rep++) {
        var x = 142 - off + rep * wpx;
        TICKER.forEach(function (w) {
          A.Text(g, w.indexOf('^') > 0 ? C.screenG : '#ff6b6b', w, Math.round(x), 45);
          x += A.textW(w) + 12;
        });
      }
      g.restore();
      if (Math.floor(t / 500) % 2) A.P(g, C.orange, 287, 96);
    }
  };

  /* LIBRARY */
  rooms.library = {
    name: 'The Library', map: 'Every paper, shelved by theme',
    desc: 'Tall bookcases labelled by research theme. A reading desk holds a case file. In the corner, a gramophone labelled Call Archive. Morag the librarian is here.',
    walk: { y0: 136, y1: 172, xl0: 10, xr0: 312, xl1: 10, xr1: 312, block: [[124, 136, 72, 20]] }, scale: [0.97, 1.15],
    entries: { default: [24, 150, 'right'], atrium: [24, 150, 'right'] },
    npcs: [{ id: 'morag', x: 82, y: 146, face: function (p) { return p.x < 82 ? 'left' : 'right'; } }],
    hotspots: [
      { id: 'door', name: 'Door to the atrium', exit: 'atrium', entry: 'library', rect: [0, 68, 14, 58], at: [14, 150] },
      { id: 'morag', npc: 'morag', name: 'Morag the librarian', at: [104, 152],
        verbs: { talk: async function (G) { await moragTalk(G); }, look: async function (G) { await G.say('player', 'Morag. Her cardigan is the colour of a well-funded grant.'); } } },
      { id: 's-text', name: 'Shelf: Text and voice', rect: [16, 17, 44, 107], at: [38, 140], face: 'up', verbs: { read: function (G) { return shelfCard(G, 'text'); } }, labels: { read: 'Browse' } },
      { id: 's-space', name: 'Shelf: Space', rect: [66, 17, 44, 107], at: [88, 140], face: 'up', verbs: { read: function (G) { return shelfCard(G, 'space'); } }, labels: { read: 'Browse' } },
      { id: 's-ai', name: 'Shelf: Responsible AI', rect: [116, 17, 44, 107], at: [138, 162], face: 'up', verbs: { read: function (G) { return shelfCard(G, 'ai'); } }, labels: { read: 'Browse' } },
      { id: 's-open', name: 'Shelf: Open finance', rect: [166, 17, 44, 107], at: [200, 140], face: 'up', verbs: { read: function (G) { return shelfCard(G, 'open'); } }, labels: { read: 'Browse' } },
      { id: 's-mkt', name: 'Shelf: Markets', rect: [216, 17, 44, 107], at: [238, 140], face: 'up', verbs: { read: function (G) { return shelfCard(G, 'markets'); } }, labels: { read: 'Browse' } },
      { id: 'file', name: 'Case file: Who shares?', rect: [156, 120, 26, 12], at: [168, 162], face: 'up',
        verbs: { read: function (G) { return whoSharesCard(G); }, take: async function (G) { await G.say('morag', 'That stays on the desk, thank you. Read it there.'); } } },
      { id: 'lamp', name: 'Reading lamp', rect: [132, 114, 18, 14], at: [140, 162], face: 'up', hidden: true,
        verbs: { look: async function (G) { await G.say('player', 'A green banker\'s lamp. Very serious. Very finance.'); } } },
      { id: 'gram', name: 'Call Archive gramophone', rect: [266, 82, 38, 60], at: [276, 150], face: 'right', highlight: function (S) { return !S.stamps.library; },
        verbs: {
          play: async function (G) { await toneScene(G); },
          look: async function (G) { await G.say('player', 'An old gramophone, rewired to play earnings calls. Somebody has a sense of humour.'); }
        } }
    ],
    anim: function (g, t) {
      var a = t / 300;
      A.P(g, C.greyL, 283 + Math.round(Math.cos(a) * 6), 107 + Math.round(Math.sin(a) * 3));
      var r = A.rng(4);
      for (var i = 0; i < 8; i++) { var x = 128 + r() * 30, y = 110 + ((t / 60 * (0.3 + r()) + r() * 30) % 26); A.P(g, 'rgba(255,240,190,0.7)', x, y); }
    }
  };

  async function moragTalk(G) {
    var S = G.state;
    if (!G.flag('metMorag')) { G.flag('metMorag', true); await G.say('morag', 'Welcome to the archive. Every paper James has written is on these shelves.'); await G.say('morag', 'Sorted by theme, not by citations. I\'m strict about that.'); }
    else await G.say('morag', 'Back again? Good. Most people never come back to a library.');
    for (;;) {
      var c = await G.choose([
        { text: 'What does he actually research?', value: 'what', seen: 'm-what' },
        { text: 'Which paper should I read first?', value: 'first', seen: 'm-first' },
        { text: 'What\'s the Call Archive?', value: 'calls', seen: 'm-calls' },
        { text: 'Can I stamp my card here?', value: 'stamp', show: function () { return G.has('badge') && !S.stamps.library; } },
        { text: 'Thanks, Morag.', value: 'bye' }
      ]);
      if (c === 'bye') { await G.say('morag', 'Shhh. I mean, you\'re welcome.'); return; }
      if (c === 'what') {
        await G.say('morag', 'Mostly the information that never makes it into a set of accounts.');
        await G.say('morag', 'What managers say on earnings calls, and how they say it. What investors write to each other online. What satellites can see.');
        await G.say('morag', 'And how to use AI in finance without anyone getting hurt. Browse a shelf and you\'ll see.');
      }
      if (c === 'first') {
        var rec = {
          industry: 'For industry? The case file on the desk: who shares their bank data, and why. Very useful if you\'re building anything with open banking.',
          policy: 'The case file on the desk. Open banking, and who it reaches. Then the AI shelf: the white papers on the FCA\'s advice and guidance boundary.',
          research: 'The multimodal sentiment classifier on the text and voice shelf. It listens to how managers speak, not just what they say.',
          student: 'The sentiment analysis literature review on the text and voice shelf. It\'s the map before the territory.',
          curious: 'The case file on the desk. It comes with a game.'
        }[who(S)];
        await G.say('morag', rec);
      }
      if (c === 'calls' || c === 'stamp') {
        await G.say('morag', 'Recordings of earnings calls. Two finance directors, same words, different voices.');
        await G.say('morag', 'Work out which one is nervous and I\'ll stamp your card. James built a model that does this for a living.');
      }
    }
  }

  async function toneScene(G) {
    var res = await G.minigame('tone');
    if (res && res.win) {
      if (G.stamp('library')) {
        await G.say('morag', 'Well listened. Give me that card.');
        await G.say('player', 'Ka-chunk! Library: stamped.');
      } else await G.say('morag', 'You\'ve got an ear for it.');
    } else if (res) await G.say('morag', 'Not quite. Have another listen. Watch the pitch line, too.');
  }

  /* ROOF */
  rooms.roof = {
    name: 'The roof', map: 'Satellites and the ground station',
    desc: 'The roof at night, under a sky full of stars and passing satellites. A ground station dish points north-east, wired to a console.',
    walk: { y0: 136, y1: 172, xl0: 10, xr0: 312, xl1: 10, xr1: 312 }, scale: [0.95, 1.12],
    entries: { default: [44, 146, 'right'], atrium: [44, 146, 'right'] },
    hotspots: [
      { id: 'door', name: 'Stairs down to the atrium', exit: 'atrium', entry: 'roof', rect: [18, 80, 26, 50], at: [32, 140] },
      { id: 'console', name: 'Ground station console', rect: [218, 70, 72, 70], at: [250, 152], face: 'up', highlight: function (S) { return !S.stamps.roof; },
        verbs: {
          use: async function (G) { await plumeScene(G); },
          look: async function (G) { await G.say('player', 'A satellite dish and a console. The screen says "PLUME PATROL: READY".'); }
        } },
      { id: 'sky', name: 'Night sky', rect: [90, 0, 140, 60],
        verbs: { look: async function (G) {
          await G.say('player', 'Every few minutes a satellite slides across the sky.');
          await G.say('player', 'Some of them measure gases over North Sea oil platforms. James uses that to check what companies claim.');
        } } },
      { id: 'moon', name: 'The moon', rect: [260, 12, 20, 20],
        verbs: { look: async function (G) { await G.say('player', 'The moon. Not yet the subject of any of his papers. Give it time.'); } } },
      { id: 'city', name: 'Glasgow skyline', rect: [60, 44, 180, 66], hidden: true,
        verbs: { look: async function (G) { await G.say('player', 'Glasgow at night. You can see the cathedral spire from here.'); } } },
      { id: 'wind', name: 'Weather station', rect: [140, 80, 22, 54], at: [160, 146], face: 'up',
        verbs: { look: async function (G) { await G.say('player', 'An anemometer. Current reading: baltic.'); } } }
    ],
    anim: function (g, t) {
      /* a satellite crossing every 9 seconds */
      var p = (t % 9000) / 9000;
      var sx = -10 + p * 340, sy = 50 - p * 30;
      A.P(g, C.white, sx, sy); A.P(g, C.starDim, sx - 1, sy); A.P(g, C.starDim, sx + 1, sy);
      if (Math.floor(t / 700) % 2) A.R(g, '#ff4040', 251, 78, 3, 3);
      /* shooting star now and then */
      var q = (t % 13000) / 13000;
      if (q < 0.05) { var k = q / 0.05; A.Line(g, 'rgba(255,255,255,0.8)', 40 + k * 60, 20 + k * 20, 34 + k * 60, 17 + k * 20); }
      /* console screen */
      A.R(g, C.screen, 256, 118, 26, 12);
      var ln = Math.floor(t / 80) % 12;
      A.R(g, C.screenL, 256, 118 + ln, 26, 1);
      A.Text(g, C.screenG, 'NO2', 258, 120);
      /* anemometer */
      var a = t / 120;
      for (var i = 0; i < 3; i++) { var an = a + i * 2.09; A.Line(g, C.greyL, 151, 91, 151 + Math.round(Math.cos(an) * 6), 91 + Math.round(Math.sin(an) * 2)); }
    }
  };

  async function plumeScene(G) {
    var res = await G.minigame('plume');
    if (res && res.win) {
      if (G.stamp('roof')) await G.say('player', 'The console prints a tiny satellite on my card. Roof: stamped.');
      else await G.say('player', 'Caught them again. The North Sea is safe. For now.');
    }
  }

  /* LECTURE THEATRE */
  var SLIDES = [
    function (g) { A.TextC(g, C.ink, 'WORDS -> NUMBERS', 178, 20); var w = [12, 26, 8, 18, 30]; w.forEach(function (h, i) { A.R(g, i % 2 ? C.purpleL : C.teal, 146 + i * 14, 64 - h, 10, h); }); A.TextC(g, C.greyD, 'AG952/AG983', 178, 66); },
    function (g) { A.TextC(g, C.ink, 'OPEN BANKING', 178, 20); A.Box(g, C.tealXL, C.ink, 146, 34, 22, 16); A.Box(g, C.yellowL, C.ink, 190, 34, 22, 16); A.Line(g, C.ink, 168, 42, 190, 42); A.Line(g, C.ink, 186, 39, 190, 42); A.Line(g, C.ink, 186, 45, 190, 42); A.TextC(g, C.greyD, 'AG945', 178, 60); },
    function (g) { A.TextC(g, C.ink, 'CLEAN YOUR DATA', 178, 20); var r = A.rng(8); for (var i = 0; i < 22; i++) A.R(g, C.navyL, 150 + r() * 56, 56 - (r() * 26 + i), 2, 2); A.R(g, C.red, 200, 32, 3, 3); A.TextC(g, C.greyD, 'AG443', 178, 62); },
    function (g) { A.TextC(g, C.ink, 'ANY QUESTIONS?', 178, 38, 1); A.TextC(g, C.greyD, 'SLIDE 47 OF 46', 178, 52); }
  ];
  rooms.lecture = {
    name: 'Lecture 1', map: 'Module posters and tasters',
    desc: 'A lecture theatre with tiered seats. Three module posters hang on the wall: AG443, AG945 and AG952/AG983. A lectern faces the empty seats.',
    walk: { y0: 134, y1: 172, xl0: 6, xr0: 228, xl1: 6, xr1: 228, block: [[144, 132, 38, 14]] }, scale: [0.97, 1.15],
    entries: { default: [112, 140, 'down'], atrium: [112, 140, 'down'] },
    onEnter: async function (G) {
      if (!G.flag('lectureIntro')) { G.flag('lectureIntro', true); await G.say('player', 'Module posters! Each one has a little game stapled to it.'); }
    },
    hotspots: [
      { id: 'door', name: 'Exit to the atrium', exit: 'atrium', entry: 'lecture', rect: [98, 64, 28, 60], at: [112, 136] },
      { id: 'ag443', name: 'AG443 poster', rect: [8, 34, 26, 40], at: [22, 140], face: 'up', highlight: function (S) { return !S.stamps.lecture; },
        verbs: { read: function (G) { return moduleScene(G, 'ag443'); }, play: function (G) { return moduleGame(G, 'ag443'); } }, labels: { read: 'Read about AG443', play: 'Play: Spot the dodgy data' } },
      { id: 'ag945', name: 'AG945 poster', rect: [38, 34, 26, 40], at: [52, 140], face: 'up', highlight: function (S) { return !S.stamps.lecture; },
        verbs: { read: function (G) { return moduleScene(G, 'ag945'); }, play: function (G) { return moduleGame(G, 'ag945'); } }, labels: { read: 'Read about AG945', play: 'Play: Fintech time machine' } },
      { id: 'ag952', name: 'AG952 / AG983 poster', rect: [68, 34, 26, 40], at: [82, 140], face: 'up', highlight: function (S) { return !S.stamps.lecture; },
        verbs: { read: function (G) { return moduleScene(G, 'ag952'); }, play: function (G) { return moduleGame(G, 'ag952'); } }, labels: { read: 'Read about AG952 / AG983', play: 'Play: Fool the dictionary' } },
      { id: 'screen', name: 'Projector screen', rect: [132, 14, 92, 60], at: [180, 150], face: 'up',
        verbs: { look: async function (G) { await G.say('player', 'It\'s cycling through slides from his modules. One of them says "Slide 47 of 46". Classic.'); } } },
      { id: 'lectern', name: 'Lectern', rect: [148, 104, 30, 40], at: [163, 150], face: 'up',
        verbs: { use: async function (G) {
          await G.say('player', 'Ahem. Good morning, everyone. Any questions?');
          await G.say('narrator', 'Silence.');
          await G.say('player', 'Just like a nine o\'clock lecture.');
        } }, labels: { use: 'Give a lecture' } },
      { id: 'seats', name: 'Tiered seats', rect: [236, 68, 84, 72],
        verbs: { look: async function (G) { await G.say('player', 'Third row. It squeaks, as promised.'); } } }
    ],
    anim: function (g, t) {
      A.R(g, C.paper, 133, 15, 90, 58);
      var k = Math.floor(t / 4000) % SLIDES.length;
      SLIDES[k](g);
      g.fillStyle = 'rgba(255,255,230,0.06)'; g.fillRect(133, 15, 90, 58);
    }
  };

  /* BOARDROOM */
  rooms.boardroom = {
    name: 'The Boardroom', map: 'Industry, policy and working together',
    desc: 'A boardroom with a long table, a rainy window over the city, a whiteboard headed How I can help, a speakerphone and a loud coffee machine. Dee, a fintech founder, paces by the whiteboard.',
    walk: { y0: 140, y1: 174, xl0: 6, xr0: 314, xl1: 6, xr1: 314 }, scale: [1, 1.15],
    entries: { default: [264, 146, 'left'], atrium: [264, 146, 'left'] },
    npcs: [{ id: 'dee', x: 46, y: 150, face: function (p) { return p.x < 46 ? 'left' : 'right'; } }],
    onEnter: async function (G) {
      if (!G.flag('metDee')) { G.flag('metDee', true); await G.say('dee', 'Oh, thank goodness. Someone\'s here. Can I borrow your brain for a minute?'); }
    },
    hotspots: [
      { id: 'door', name: 'Door to the atrium', exit: 'atrium', entry: 'boardroom', rect: [250, 70, 30, 54], at: [264, 144] },
      { id: 'dee', npc: 'dee', name: 'Dee, a fintech founder', at: [72, 154], highlight: function (S) { return !S.stamps.boardroom; },
        verbs: { talk: async function (G) { await deeTalk(G); }, look: async function (G) { await G.say('player', 'A founder with a laptop, three phones and the look of someone who has just read a consultation paper.'); } } },
      { id: 'wb', name: 'Whiteboard: How I can help', rect: [8, 24, 62, 56], at: [44, 160], face: 'up',
        verbs: { read: function (G) { return workWithCard(G); } } },
      { id: 'phone', name: 'Speakerphone', rect: [148, 106, 24, 10], at: [160, 150], face: 'up',
        verbs: { call: function (G) { return contactCard(G); } }, labels: { call: 'Call James' } },
      { id: 'coffee', name: 'Coffee machine', rect: [284, 70, 30, 58], at: [292, 150], face: 'up',
        verbs: { use: async function (G) {
          await G.say('narrator', 'The machine roars like a jet engine for ten seconds and produces a thimble of hot water.');
          await G.say('player', 'Disruptive innovation.');
        } } },
      { id: 'window', name: 'Window', rect: [80, 18, 160, 74],
        verbs: { look: async function (G) { await G.say('player', 'Rain on the glass. The office lights look like a candlestick chart having a bad day.'); } } },
      { id: 'table', name: 'Boardroom table', rect: [60, 112, 86, 22], hidden: true,
        verbs: { look: async function (G) { await G.say('player', 'Long enough for a whole syndicate of lenders. Someone has left a term sheet. It says "TBC" a lot.'); } } }
    ],
    anim: function (g, t) {
      g.save(); g.beginPath(); g.rect(80, 18, 160, 74); g.clip();
      if (!G_reduce()) A.rain(g, t, 21, 40, 80, 18, 250, 92, 'rgba(190,210,255,0.35)');
      g.restore();
      if (Math.floor(t / 900) % 2) A.P(g, '#7dff9a', 160, 111);
      var ph = (t / 1200) % 1;
      A.P(g, 'rgba(255,255,255,' + (0.7 - ph * 0.7) + ')', 298 + Math.sin(t / 300) * 2, 96 - ph * 14);
      A.P(g, 'rgba(255,255,255,' + (0.6 - ph * 0.6) + ')', 300 + Math.cos(t / 260) * 2, 93 - ph * 12);
    }
  };

  async function deeTalk(G) {
    var S = G.state;
    for (;;) {
      var c = await G.choose([
        { text: 'What do you need help with?', value: 'help', show: function () { return !S.stamps.boardroom; } },
        { text: 'Let\'s go through those problems again.', value: 'help', show: function () { return !!S.stamps.boardroom; } },
        { text: 'Who are you?', value: 'who', seen: 'd-who' },
        { text: 'How do people work with James?', value: 'work', seen: 'd-work' },
        { text: 'Good luck with it all.', value: 'bye' }
      ]);
      if (c === 'bye') { await G.say('dee', 'Thanks. I\'ll need it. And a better coffee machine.'); return; }
      if (c === 'who') {
        await G.say('dee', 'Dee. Founder. Professional overthinker.');
        await G.say('dee', 'Our app helps people manage money. Which means data, AI, regulators... all the fun stuff.');
      }
      if (c === 'work') {
        await G.say('dee', 'Apparently there are loads of ways. Partnerships, funded projects, PhDs, talks. It\'s all on that whiteboard.');
        await workWithCard(G);
      }
      if (c === 'help') {
        await G.say('dee', 'I\'ve got four problems on sticky notes. Someone said James\'s research covers all of them.');
        await G.say('dee', 'Help me match each one to the right bit of his work?');
        var res = await G.minigame('matcher');
        if (res && res.win) {
          if (G.stamp('boardroom')) {
            await G.say('dee', 'That\'s brilliant. I know exactly who to email now. Here, let me stamp that card.');
            await G.say('player', 'Ka-chunk! Boardroom: stamped.');
          } else await G.say('dee', 'Spot on again.');
        } else if (res) await G.say('dee', 'Hmm, I think a couple of those were off. Want another go?');
      }
    }
  }

  /* OFFICE */
  rooms.office = {
    name: 'James\'s office, fifth floor', map: 'Meet James',
    desc: 'A small office with a bookshelf, a shelf of awards, a desk with a computer and a PhD in-tray, and a window over Glasgow. James is here.',
    walk: { y0: 142, y1: 174, xl0: 6, xr0: 312, xl1: 6, xr1: 312 }, scale: [1, 1.15],
    entries: { default: [288, 150, 'left'], atrium: [288, 150, 'left'] },
    npcs: [{ id: 'james', x: 238, y: 148, face: function (p) { return p.x < 238 ? 'left' : 'right'; } }],
    onEnter: async function (G) {
      var S = G.state;
      if (!G.flag('metJames')) {
        G.flag('metJames', true);
        var hello = {
          industry: 'Oh, hello! Fergus said someone from industry was on their way up.',
          policy: 'Hello! Fergus mentioned someone from the policy world. Come in.',
          research: 'Hello! A fellow researcher, Fergus says. Come in, mind the books.',
          student: 'Hello! Fergus said a student was coming up. Come in!',
          curious: 'Oh, hello! Fergus said someone curious was wandering about. Come in.'
        }[who(S)];
        await G.say('james', hello);
        await G.say('james', 'I\'m James. I was just, er, finishing something.');
      }
      if (G.stamps() === 4 && !G.flag('certified')) await G.say('james', 'Wait, is that a full visitor card? Come and talk to me!');
    },
    hotspots: [
      { id: 'lift', name: 'Lift down to the atrium', rect: [274, 68, 34, 56], at: [290, 146], face: 'up',
        verbs: { push: async function (G) { await G.say('narrator', 'Ding.'); await G.go('atrium', 'office'); } }, labels: { push: 'Take the lift' } },
      { id: 'james', npc: 'james', name: 'James Bowden', at: [214, 156], highlight: function (S) { return Object.keys(S.stamps).length === 4 && !S.flags.certified; },
        verbs: { talk: async function (G) { await jamesTalk(G); }, look: async function (G) { await G.say('player', 'James Bowden. Senior Lecturer in Financial Technology. He looks like someone who knows a lot about earnings calls.'); } } },
      { id: 'pc', name: 'Computer', rect: [150, 88, 30, 24], at: [166, 152], face: 'up',
        verbs: {
          use: async function (G) {
            if (G.has('usb')) { await usbSecret(G); return; }
            if (G.flag('usbReturned')) { await G.say('player', 'The commercialisation folder is still open. I\'ve seen what I need.'); return; }
            await G.say('player', 'The screen says "Training model... 3% complete". I\'m not touching that.');
          },
          look: async function (G) { await G.say('player', 'A screen full of Python. There\'s a sticky note on it: "Has anyone seen my USB stick? Possibly a gull."'); }
        },
        useItem: { usb: function (G) { return usbSecret(G); } } },
      { id: 'awards', name: 'Award shelf', rect: [70, 24, 52, 36], at: [96, 150], face: 'up',
        verbs: { look: function (G) {
          return G.card({ kicker: 'Award shelf', title: 'A modest shelf of shiny things', html: '<ul>' +
            '<li><strong>2026: Stephen Young Entrepreneurship Award</strong> for an Outstanding Business Idea Research Paper, University of Strathclyde. £25,000 towards the commercial development of a multimodal AI project.</li>' +
            '<li><strong>2025: RegTech Innovation award</strong>, Scottish FinTech Awards, won by the Financial Regulation Innovation Lab.</li>' +
            '<li><strong>2021 and 2022:</strong> shortlisted for Best in Faculty (Business), Strathclyde Teaching Excellence Awards.</li></ul>',
            links: [{ text: 'Knowledge exchange and awards', href: '/knowledge-exchange/#awards' }] });
        } } },
      { id: 'books', name: 'Bookshelf', rect: [10, 20, 52, 104], at: [40, 150], face: 'up',
        verbs: { look: async function (G) { await G.say('player', 'Econometrics, natural language processing, a satellite remote sensing handbook, and one well-thumbed book about gulls.'); } } },
      { id: 'tray', name: 'PhD in-tray', rect: [120, 100, 24, 14], at: [132, 152], face: 'up',
        verbs: { read: function (G) { return phdCard(G); } } },
      { id: 'window', name: 'Window', rect: [178, 16, 86, 66],
        verbs: { look: async function (G) { await G.say('player', 'Glasgow by night. Somewhere down there, a gull is plotting.'); } } },
      { id: 'mug', name: 'Mug', rect: [189, 104, 10, 10], hidden: true,
        verbs: { look: async function (G) { await G.say('player', 'A mug of tea. Stone cold. The sign of a productive evening.'); } } }
    ],
    anim: function (g, t) {
      g.save(); g.beginPath(); g.rect(180, 18, 82, 62); g.clip();
      if (!G_reduce()) A.rain(g, t, 33, 26, 180, 18, 270, 80, 'rgba(190,210,255,0.35)');
      g.restore();
      A.R(g, C.screen, 152, 90, 26, 16);
      var r = A.rng(Math.floor(t / 400));
      for (var i = 0; i < 6; i++) A.R(g, i % 3 ? C.screenG : C.tealXL, 154 + Math.floor(r() * 4), 92 + i * 2, 4 + Math.floor(r() * 16), 1);
      var ph = (t / 1400) % 1;
      A.P(g, 'rgba(255,255,255,' + (0.6 - ph * 0.6) + ')', 193 + Math.sin(t / 250) * 1.5, 104 - ph * 10);
    }
  };

  async function usbSecret(G) {
    G.take('usb'); G.flag('usbReturned', true);
    await G.say('james', 'My USB stick! Where did you... was it the gull? It was the gull, wasn\'t it.');
    await G.say('james', 'Go on, have a look. It\'s the stuff that\'s not on the website yet.');
    await G.card({ kicker: 'USB stick · J.B. DO NOT LOSE', title: 'The commercialisation folder',
      html: '<p>Three projects from James\'s research are going through the University of Strathclyde\'s stage-gated commercialisation process:</p><ul>' +
        '<li><strong>Multimodal AI</strong>: reading what managers say and hearing how they say it. Backed by the 2026 Stephen Young Entrepreneurship Award.</li>' +
        '<li><strong>Explainable AI</strong>: models that can show their working to a compliance team or a regulator.</li>' +
        '<li><strong>Trade finance</strong>: more details to follow.</li></ul><p>If your organisation might want to pilot, license or co-develop any of these, get in touch early.</p>',
      links: [{ text: 'Commercialisation on the knowledge exchange page', href: '/knowledge-exchange/#commercialisation' }, { text: 'Email James', href: 'mailto:' + (DATA.email || '') }] });
    await G.say('james', 'Thank you. I owe you a caramel wafer.');
  }

  async function jamesTalk(G) {
    var S = G.state;
    if (G.stamps() === 4 && !G.flag('certified')) { await finale(G); return; }
    for (;;) {
      var c = await G.choose([
        { text: 'What do you work on?', value: 'what', seen: 'j-what' },
        { text: 'How could my organisation work with you?', value: 'work', seen: 'j-work' },
        { text: 'I\'m thinking about a PhD.', value: 'phd', seen: 'j-phd' },
        { text: 'Which of your modules should I take?', value: 'mod', seen: 'j-mod' },
        { text: 'What\'s the visitor card for?', value: 'card', show: function () { return G.stamps() < 4; } },
        { text: 'Is this really how you spend your evenings?', value: 'eve', seen: 'j-eve' },
        { text: 'See you around.', value: 'bye' }
      ]);
      if (c === 'bye') { await G.say('james', 'Thanks for visiting! Mind the gull on the way out.'); return; }
      if (c === 'what') {
        await G.say('james', 'I use text, voice and satellite data to answer questions in finance.');
        await G.say('james', 'What companies and markets reveal beyond the numbers: an earnings call, a filing, an online forum, or an oil platform seen from space.');
        await G.say('james', 'And a lot of work on using AI responsibly in financial services, with the Financial Regulation Innovation Lab.');
      }
      if (c === 'work') {
        await G.say('james', 'Lots of ways. Applied projects through FRIL, Knowledge Transfer Partnerships, funded PhDs, commercialisation, talks.');
        await G.say('james', 'The whiteboard in the Boardroom has the list. Or just email me. I do answer.');
        await workWithCard(G);
      }
      if (c === 'phd') {
        await G.say('james', 'Brilliant. I supervise in fintech, financial text and audio, and spatial finance.');
        await G.say('james', 'Send me a short outline of your idea. A page is plenty. There\'s an in-tray for exactly this.');
      }
      if (c === 'mod') {
        await G.say('james', 'Depends where you are. Honours year in accounting and finance? AG443.');
        await G.say('james', 'MSc Financial Technology? AG945. Accounting or finance MSc? AG952 if you start in September, AG983 if you start in January.');
        await G.say('james', 'The posters in Lecture 1 each have a little game. Have a go.');
      }
      if (c === 'card') {
        var miss = [['library', 'the Call Archive in the Library'], ['roof', 'the ground station on the roof'], ['lecture', 'a module poster in Lecture 1'], ['boardroom', 'Dee in the Boardroom']].filter(function (m) { return !S.stamps[m[0]]; }).map(function (m) { return m[1]; });
        await G.say('james', 'Fill it up and come back. You still need: ' + miss.join(', ') + '.');
      }
      if (c === 'eve') { await G.say('james', 'Only when the gull lets me go home.'); }
    }
  }

  async function finale(G) {
    var S = G.state;
    G.flag('certified', true);
    await G.say('james', 'Four stamps! Library, roof, Lecture 1 and the Boardroom. You\'ve seen more of this building than most of my colleagues.');
    await G.say('james', 'By the powers vested in me by absolutely nobody...');
    G.confetti(); G.sfx('win');
    G.give('certificate');
    await G.say('james', 'I name you an Honorary Fellow of the Midnight Ledger!');
    var path = {
      industry: [{ text: 'Work with me: knowledge exchange and commercialisation', href: '/knowledge-exchange/' }],
      policy: [{ text: 'FRIL white papers on AI and regulation', href: '/publications/#reports' }],
      research: [{ text: 'All publications', href: '/publications/' }],
      student: [{ text: 'Modules and supervision', href: '/teaching/' }],
      curious: [{ text: 'Interactive explainers', href: '/explore/' }]
    }[who(S)];
    await G.card({ kicker: 'Certificate', title: 'Honorary Fellow of the Midnight Ledger', kind: 'cert',
      html: '<p class="lg-cert">This certifies that the bearer listened to nervous finance directors, caught a polluting oil platform from orbit, survived a module taster and solved a founder\'s problems before midnight.</p>' +
        '<p>Thanks for playing. If any of it was useful, the quickest next step is an email.</p>',
      links: path.concat([{ text: 'Email James', href: 'mailto:' + (DATA.email || '') }, { text: 'The plain version of the site', href: '/' }]),
      button: 'Keep exploring' });
    if (!G.flag('usbReturned')) await G.say('james', 'Oh, and if you ever get my USB stick back from that gull, I\'d be very grateful.');
  }

  /* ---------- Hints ---------- */
  window.LedgerHint = function (S) {
    if (!S.flags.badgeGiven) return 'Talk to Fergus, the porter by his lodge. He has the visitor cards.';
    if (S.room === 'street') return 'The doors are open now. Click them to go in.';
    var miss = [];
    if (!S.stamps.library) miss.push('Library: play the Call Archive gramophone');
    if (!S.stamps.lecture) miss.push('Lecture 1: try a game on a module poster');
    if (!S.stamps.boardroom) miss.push('Boardroom: help Dee');
    if (!S.stamps.roof) miss.push('Roof: use the ground station');
    if (miss.length) return 'Stamps still to get. ' + miss.join('. ') + '.';
    if (!S.flags.certified) return 'Your card is full! Take the lift to the fifth floor and talk to James.';
    if (!S.flags.usbReturned) {
      if (!S.flags.coinFound) return 'One secret left. The plant in the atrium is hiding something.';
      if (!S.flags.gotWafer) return 'A 20p coin buys something from the vending machine.';
      if (!S.flags.usbDropped) return 'Gulls only deal in snacks.';
      return 'James would like his USB stick back. Try it on his computer.';
    }
    return 'You\'ve found everything. Thanks for playing!';
  };

  window.LedgerRooms = { rooms: rooms, items: items, shelfOf: shelfOf };
})();
