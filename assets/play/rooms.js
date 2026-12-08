/* Out of Office Hours: rooms, people, things and the script.
   Every hotspot leads somewhere real on the site, or at least to a decent joke. */
(function () {
  'use strict';

  var A = window.LedgerArt, C = A.C;
  var DATA = window.LEDGER_DATA || {};
  var EMAIL = DATA.email || 'james@jwbowden.com';
  var LINKEDIN = DATA.linkedin || 'https://www.linkedin.com/in/james-bowden-51a28548/';

  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function who(S) { return S.who || 'curious'; }
  function contactLinks() { return [{ text: 'Email James (' + EMAIL + ')', href: 'mailto:' + EMAIL }, { text: 'Connect with James on LinkedIn', href: LINKEDIN }]; }

  /* ---------- Items ---------- */
  var items = {
    badge: { name: 'Visitor card', desc: 'A laminated visitor card with four empty stamp boxes. Fergus wrote "PAL" in the name field.',
      icon: function (g) { A.Box(g, C.paper, C.ink, 1, 3, 14, 11); A.R(g, C.teal, 2, 4, 12, 2); A.R(g, C.greyL, 3, 8, 3, 3); A.R(g, C.greyL, 7, 8, 3, 3); A.R(g, C.tealL, 6, 0, 4, 3); } },
    coin: { name: '20p coin', desc: 'A slightly muddy 20p. Smells faintly of plant food.',
      icon: function (g) { A.Disc(g, C.greyD, 8, 8, 6); A.Disc(g, C.greyL, 8, 8, 5); A.R(g, C.greyXL, 6, 5, 3, 2); A.Text(g, C.greyD, '20', 4, 6); } },
    pound: { name: '£1 coin', desc: 'A pound coin from down the back of a lecture seat. Also some fluff and a 2014 bus ticket.',
      icon: function (g) { A.Disc(g, C.yellowD, 8, 8, 6); A.Disc(g, C.yellow, 8, 8, 5); A.R(g, C.yellowL, 6, 5, 3, 2); A.Text(g, C.yellowD, '£1', 4, 6); } },
    wafer: { name: 'Caramel wafer', desc: 'A caramel wafer in a foil wrapper. Glasgow\'s second currency.',
      icon: function (g) { A.R(g, C.ink, 1, 5, 14, 7); A.R(g, C.red, 2, 6, 12, 5); A.R(g, C.yellow, 2, 8, 12, 1); A.R(g, C.paper, 5, 6, 6, 2); } },
    choc: { name: 'Chocolate bar', desc: 'A large chocolate bar. Purple wrapper. Dangerously close to a whole day\'s sugar.',
      icon: function (g) { A.R(g, C.ink, 1, 4, 14, 8); A.R(g, C.purpleL, 2, 5, 12, 6); A.R(g, C.paper, 4, 7, 8, 2); A.R(g, '#5a3a22', 12, 5, 2, 6); } },
    usb: { name: 'USB stick', desc: 'Slightly beaked. A label reads "J.B. LECTURE SLIDES".',
      icon: function (g) { A.R(g, C.ink, 3, 5, 10, 6); A.R(g, C.tealL, 4, 6, 8, 4); A.R(g, C.greyL, 13, 6, 3, 4); A.R(g, C.paper, 5, 7, 4, 1); } },
    thesis: { name: 'Signed PhD thesis', desc: 'Dr J. Bowden\'s PhD thesis, hardback, signed. Weighs about as much as a small dog. Excellent door stop.',
      icon: function (g) { A.R(g, C.ink, 2, 1, 12, 14); A.R(g, C.navyL, 3, 2, 10, 12); A.R(g, C.yellow, 5, 4, 6, 1); A.R(g, C.yellow, 5, 6, 6, 1); A.R(g, C.paper, 12, 2, 1, 12); } },
    certificate: { name: 'Fellowship certificate', desc: 'Honorary Fellow of the Third Floor. Suitable for framing, or for a LinkedIn post.',
      icon: function (g) { A.Box(g, C.paper, C.yellowD, 1, 2, 14, 12); A.R(g, C.teal, 3, 4, 10, 1); A.R(g, C.greyD, 3, 7, 10, 1); A.R(g, C.greyD, 3, 9, 7, 1); A.Disc(g, C.red, 11, 11, 2); } }
  };

  /* ---------- Publications, sorted onto shelves ---------- */
  var SHELVES = [
    { id: 'multi', label: 'Applied Multimodal AI', test: /sentiment|text|message board|newspaper|rumour|coverage|voice|multimodal/i,
      blurb: 'Multimodal analysis of financial content. Companies and markets communicate through far more than numbers: words, voices, images and video. This shelf is about turning that messy, unstructured material into evidence that investors, firms and regulators can use.' },
    { id: 'space', label: 'Earth observation and spatial finance', test: /earth observation|satellite|geospatial|spatial/i,
      blurb: 'Using satellite data to check what firms claim about their environmental performance, from North Sea platforms to Brazilian commodity supply chains. Work with colleagues in aerospace engineering.' },
    { id: 'ai', label: 'Responsible AI in financial services', test: /\bAI\b|artificial intelligence|explainable|fairness|discrimination|agentic|generative|automation|language model|regulatory/i,
      blurb: 'Explainable AI for risk management and compliance, fairness in lending models, generative AI for ESG reporting, and the governance of agentic AI in financial advice.' },
    { id: 'open', label: 'Fintech adoption and open finance', test: /open banking|open finance|shares\?|fintech|digital banking|carbon/i,
      blurb: 'Why some people share their financial data through open banking and others do not. Risk aversion, more than credit quality, turns out to be the main barrier.' },
    { id: 'other', label: 'Other (it\'s a long list)', test: /./,
      blurb: 'Morag gave up trying to label this one. Bitcoin price discovery. Goodwill and intangible assets under IFRS. Cryptocurrency traders. And, wedged at the end, a book chapter on how craft brewers coped with Covid-19. Write about what you know, I guess.' }
  ];
  function shelfOf(title) {
    if (SHELVES[1].test.test(title)) return 'space';
    if (SHELVES[3].test.test(title) && !/\bAI\b/.test(title)) return 'open';
    if (SHELVES[0].test.test(title) && !/language model|generative/i.test(title)) return 'multi';
    if (SHELVES[2].test.test(title)) return 'ai';
    if (SHELVES[3].test.test(title)) return 'open';
    return 'other';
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
      html: '<p>I work with firms, public bodies and policymakers who want to get more out of new and unstructured data: words, voices, images, video and satellite imagery. Some ways in:</p><ul>' +
        '<li><strong>Knowledge Transfer Partnerships.</strong> Right now: an Innovate UK KTP with Nature Broking (2026–2028), bringing financial modelling, risk and scenario analysis and AI into the developing market for natural capital.</li>' +
        '<li><strong>Collaborative projects</strong>, such as work with Callala Ltd, funded by the UK Space Agency, on a satellite-based environmental rating for offshore assets.</li>' +
        '<li><strong>Funded PhD studentships</strong> with an industry partner, such as the European Space Agency-funded studentship with The Weir Group.</li>' +
        '<li><strong>MSc projects</strong>: MSc Financial Technology students take on applied projects each summer.</li>' +
        '<li><strong>Talks, workshops and roundtables</strong> for industry and policy audiences.</li></ul>' +
        '<p>The best first step is a short email or a LinkedIn message saying what you are trying to solve.</p>',
      links: [{ text: 'Industry partnerships in full', href: '/knowledge-exchange/#partnerships' }, { text: 'Policy and public engagement', href: '/knowledge-exchange/#policy' }].concat(contactLinks()) });
  }
  function contactCard(G) {
    return G.card({ kicker: 'Speakerphone', title: 'Get in touch',
      html: '<p>The phone crackles. "You have reached James Bowden. I\'m probably in a lecture, out on my bike, or negotiating bedtime with a small person. Email is quickest, or find me on LinkedIn."</p>',
      links: contactLinks().concat([{ text: 'Strathclyde profile', href: DATA.pure || 'https://pureportal.strath.ac.uk/en/persons/james-bowden/' }]) });
  }
  function phdCard(G) {
    return G.card({ kicker: 'In-tray', title: 'PhD enquiries',
      html: '<p>I welcome enquiries from prospective PhD students interested in fintech and in using new kinds of data in finance: multimodal data such as text, audio, images and video, earth observation for sustainable finance, and responsible AI in financial services.</p><p>Send a short outline of your idea and why it matters. A page is plenty.</p>',
      links: [{ text: 'Supervision details', href: '/teaching/#supervision' }, { text: 'Email James (' + EMAIL + ')', href: 'mailto:' + EMAIL }] });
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
  function G_reduce() { return window.LedgerEngine && window.LedgerEngine.G.reduceMotion; }

  /* STREET */
  rooms.street = {
    name: 'Outside the Business School, Glasgow', map: 'The front door, Fergus and the seagull',
    desc: 'A rainy Glasgow street at night. The Business School glows ahead. Fergus the porter stands by his lodge, a seagull guards a bin, and a statue wears a traffic cone.',
    walk: { y0: 138, y1: 168, xl0: 6, xr0: 314, xl1: 6, xr1: 314 }, scale: [0.95, 1.12],
    entries: { default: [150, 158, 'right'], atrium: [210, 142, 'down'] },
    npcs: [{ id: 'fergus', x: 132, y: 147, face: function (p) { return p.x < 132 ? 'left' : 'right'; } }],
    props: [{ y: 137, draw: function (g, t, S) { A.drawGull(g, 22, 135 + (Math.floor(t / 600) % 2), Math.floor(t / 50), !S.flags.usbDropped); } }],
    onEnter: async function (G) {
      if (!G.flag('intro')) {
        G.flag('intro', true);
        await G.say('narrator', 'Glasgow. 11:58 pm. Raining, obviously. Locals call this "quite a nice night".');
        await G.say('player', 'Right. Somewhere in there is James Bowden\'s work. Research, teaching, the lot.');
        await G.say('player', 'Maybe the porter can let me in. (Click on things. Talk to people.)');
      }
    },
    hotspots: [
      { id: 'door', name: 'Business School doors', rect: [188, 82, 44, 48], at: [210, 142], face: 'up', highlight: function (S) { return !!S.flags.badgeGiven; },
        verbs: {
          open: async function (G) {
            if (!G.has('badge')) { await G.say('fergus', 'Oi! Visitor card first, pal. Come and see me.'); return; }
            await G.go('atrium', 'street');
          },
          look: async function (G) { await G.say('player', 'Big glass doors. Warm light. Warmer than out here, anyway.'); }
        } },
      { id: 'fergus', npc: 'fergus', name: 'Fergus the porter', at: [152, 152],
        useItem: {
          choc: async function (G) {
            G.take('choc'); G.flag('fedFergus', true);
            await G.say('player', 'From James. Well, sort of.');
            await G.say('fergus', 'Ach, ye\'re a star. He turned it down? Is he feeling all right?');
            await G.say('fergus', 'Tell ye what, I\'ll keep the kettle on for ye. That\'s the highest honour this lodge can give.');
          },
          any: async function (G) { await G.say('fergus', 'Ye can keep that, pal. Unless it\'s a caramel wafer.'); }
        },
        verbs: {
          talk: async function (G) { await fergusTalk(G); },
          look: async function (G) { await G.say('player', 'The night porter. His cap has seen things. His moustache has seen more.'); }
        } },
      { id: 'lodge', name: 'Porter\'s lodge', rect: [66, 78, 46, 32], at: [90, 146], face: 'up',
        verbs: { look: async function (G) {
          await G.say('player', 'A kettle, a radio, a visitor book thicker than a phone directory...');
          await G.say('player', '...and a rubber chicken with a pulley in the middle. I won\'t ask.');
        } } },
      { id: 'board', name: 'Noticeboard', rect: [252, 100, 40, 26], at: [272, 142], face: 'up',
        verbs: { read: async function (G) { await noticeboard(G); } } },
      { id: 'statue', name: 'Statue with a traffic cone', rect: [292, 74, 26, 62], at: [296, 150], face: 'right',
        verbs: {
          look: async function (G) { await G.say('player', 'A very serious statue wearing a traffic cone. In Glasgow this counts as formal dress.'); },
          take: async function (G) { await G.say('player', 'Remove the cone? The council tried that once. The cone always comes back.'); }
        }, labels: { take: 'Take the cone' } },
      { id: 'gull', name: 'Seagull outside', rect: [12, 120, 22, 18], at: [40, 150], face: 'left',
        verbs: {
          look: async function (G) {
            if (!G.flag('usbDropped')) await G.say('player', 'A big Glasgow seagull. Something shiny is wedged in its beak. A USB stick?');
            else await G.say('player', 'The seagull. Now pleasantly full of caramel wafer, foil and all.');
          },
          talk: async function (G) { await gullTalk(G); },
          take: async function (G) { await G.say('player', G.flag('usbDropped') ? 'I\'ve got what I needed. Leave the seagull in peace.' : 'Grab a USB stick off a Glasgow seagull? I like my fingers. Maybe it would do a swap.'); }
        },
        useItem: {
          wafer: async function (G) {
            G.take('wafer');
            await G.say('player', 'Fancy a swap?');
            await G.say('gull', 'SKRA!');
            await G.say('narrator', 'The seagull drops the USB stick, snatches the wafer and swallows it whole, foil and all.');
            G.flag('usbDropped', true); G.give('usb');
            await G.say('player', '"J.B. LECTURE SLIDES". I bet James would like this back.');
          },
          choc: async function (G) { await G.say('player', 'A whole chocolate bar for a seagull? No. I suspect somebody on the third floor has a prior claim.'); },
          coin: async function (G) { await G.say('player', 'Seagulls don\'t take cash. Strictly a barter economy.'); },
          pound: async function (G) { await G.say('player', 'Seagulls don\'t take cash. Strictly a barter economy.'); },
          any: async function (G) { await G.say('gull', 'SKRAAA!'); await G.say('player', 'Not interested. It wants food.'); }
        } },
      { id: 'lamp', name: 'Street lamp', rect: [32, 38, 16, 108], at: [52, 150], face: 'left',
        verbs: { look: async function (G) { await G.say('player', 'A street lamp. It hums slightly flat, like a karaoke night on Sauchiehall Street.'); } } },
      { id: 'road', name: 'The road', rect: [0, 170, 320, 10], hidden: true,
        verbs: { look: async function (G) { await G.say('player', 'Wet tarmac reflecting the lights. No buses. Then three at once, probably.'); } } }
    ],
    anim: function (g, t) {
      if (Math.floor(t / 97) % 53 === 0) { A.R(g, 'rgba(0,0,0,0.4)', 18, 30, 44, 40); }
      var ph = (t / 600) % 1;
      g.fillStyle = 'rgba(255,200,120,' + (0.5 - ph / 2) + ')';
      g.fillRect(40 - ph * 10, 160, ph * 20, 1);
    },
    front: function (g, t) { if (!G_reduce()) A.rain(g, t, 7, 110, 0, 0, 340, 180); }
  };

  async function gullTalk(G) {
    var c = await G.choose([
      { text: 'Give me that USB stick.', value: 'ask' },
      { text: 'Look behind you, a three-headed monkey!', value: 'monkey', seen: 'g-monkey' },
      { text: 'Lovely weather for it.', value: 'weather', seen: 'g-weather' },
      { text: 'Never mind.', value: 'bye' }
    ], 'Talk to the seagull');
    if (c === 'ask') { await G.say('gull', 'SKRAAAAA.'); await G.say('player', 'I\'ll take that as a no. It looks like it wants paying in snacks.'); }
    if (c === 'monkey') {
      await G.say('player', 'Look behind you, a three-headed monkey!');
      await G.say('gull', '...');
      await G.say('player', 'It didn\'t even blink. Worth a try. Works on pirates, apparently.');
    }
    if (c === 'weather') { await G.say('player', 'Lovely weather for it.'); await G.say('gull', 'SKRA.'); await G.say('player', 'Fair. It\'s lived here longer than me.'); }
  }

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
        { text: 'What\'s the story with the seagull outside?', value: 'gull', seen: 'f-gull' },
        { text: 'Will it ever stop raining?', value: 'rain', seen: 'f-rain' },
        { text: 'Nice hat.', value: 'hat', seen: 'f-hat' },
        { text: 'See you later.', value: 'bye' }
      ]);
      if (c === 'bye') { await G.say('fergus', 'Mind how ye go.'); return; }
      if (c === 'place') { await G.say('player', 'What is this place?'); await G.say('fergus', 'The Business School. By day: lectures, research, meetings wi\' banks.'); await G.say('fergus', 'By night: me, the seagull, and whatever Dr Bowden\'s up to on the third floor.'); }
      if (c === 'hat') { await G.say('player', 'Nice hat.'); await G.say('fergus', 'Thank ye. Waterproof. Ye don\'t last long in this job without one.'); }
      if (c === 'rain') {
        await G.say('player', 'Will it ever stop raining?');
        await G.say('fergus', 'Old Glasgow rule: if ye can see the hills, it\'s about to rain. If ye cannae see them, it\'s already raining.');
        await G.say('fergus', 'We had a dry day in June once. Folk still talk about it.');
      }
      if (c === 'gull') {
        await G.say('player', 'What\'s the story with the seagull outside?');
        await G.say('fergus', 'That seagull nicked a USB stick off Dr Bowden last week. Right out his hand. Won\'t give it back.');
        await G.say('fergus', 'Seagulls round here only deal in snacks. Caramel wafers, mostly. Same as Dr Bowden, come to think of it.');
      }
      if (c === 'card') {
        await G.say('fergus', 'Get it stamped in four places: the Library, Lecture 1, the Boardroom and the roof.');
        await G.say('fergus', 'Then go up and see Dr Bowden on the third floor. He\'s got a certificate printer and he\'s no\' afraid to use it.');
      }
      if (c === 'james') {
        await G.say('player', 'I\'m here to see James Bowden.');
        await G.say('fergus', 'Dr Bowden? Third floor. He\'s always here. Him and his snacks.');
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
          industry: ['Industry, eh? Then it\'s the Boardroom ye want. There\'s a founder in there wi\' a list of problems as long as yer arm.', 'And the biscuits are better than in the staff room.'],
          policy: ['Policy! The Boardroom\'s where the policy folk end up. Ground floor.', 'He had the Treasury Committee round last year. I made the tea. Nobody mentions that bit.'],
          research: ['A researcher! The Library\'s yer place. Morag keeps every paper he\'s written.', 'And go up on the roof if ye like satellites. He\'s daft about satellites.'],
          student: ['A student! Lecture 1, ground floor. His module posters are on the wall.', 'Mind the third row. It squeaks. And folk lose all sorts down the back of those seats.'],
          curious: ['Curious is good. Try everything.', 'Just don\'t feed the seagull. Well. Unless ye want something from it.']
        }[w];
        await G.say('fergus', lines[0]); await G.say('fergus', lines[1]);
        await G.say('fergus', 'Here\'s yer visitor card.');
        G.give('badge'); G.flag('badgeGiven', true);
        await G.say('fergus', 'Get it stamped in four places and go see Dr Bowden. There\'s a certificate in it for ye.');
        await G.say('player', 'Thanks, Fergus.');
        return;
      }
    }
  }

  async function noticeboard(G) {
    var posts = DATA.posts || [];
    var html = '<p>Damp posters for a careers fair, a lost cat (Murdo, ginger, answers to "Murdo, get in"), a 10k running club sign-up sheet with one name on it (J. Bowden), and pinned in the middle, the latest from James\'s blog:</p>';
    if (posts.length) html += '<ul class="lg-pubs">' + posts.map(function (p) { return '<li><a href="' + G.esc(G.url(p.url)) + '">' + G.esc(p.title) + '</a> <span>' + G.esc(p.date) + '</span></li>'; }).join('') + '</ul>';
    html += '<p class="lg-small">Rather skip the game? The <a href="' + G.esc(G.url('/')) + '">plain version of the site</a> has everything in ordinary pages.</p>';
    await G.card({ kicker: 'Noticeboard', title: 'From the blog', html: html, links: [{ text: 'All blog posts', href: '/blog/' }] });
  }

  /* ATRIUM */
  var TICKER = ['BLOCKBUSTER v99.9%', 'CARAMEL WAFERS ^8.4%', 'GLASGOW SUNSHINE v100%', 'FAX MACHINES v12.0%', 'UMBRELLAS ^41.7%', 'SLEEP (PARENTS) v6.3%', 'ROD STEWART LPS ^2.2%', 'DAD JOKES ^3.1%', 'BUSES ON TIME v0.0%', 'SAUSAGE ROLLS ^5.5%'];
  rooms.atrium = {
    name: 'The atrium', map: 'Doors to everything',
    desc: 'A grand stone atrium. Doors lead to the Library, Lecture 1 and the Boardroom. There is a lift to the third floor, stairs to the roof, a vending machine, a stock ticker and a plant.',
    walk: { y0: 134, y1: 172, xl0: 6, xr0: 300, xl1: 6, xr1: 314 }, scale: [0.95, 1.15],
    entries: { default: [160, 166, 'up'], street: [160, 166, 'up'], library: [32, 140, 'down'], lecture: [98, 140, 'down'], boardroom: [229, 140, 'down'], office: [269, 140, 'down'], roof: [292, 142, 'left'] },
    onEnter: async function (G) {
      if (!G.flag('atriumIntro')) {
        G.flag('atriumIntro', true);
        var tip = { industry: 'Fergus said the Boardroom. That\'s the teal door.', policy: 'Fergus said the Boardroom. That\'s the teal door.', research: 'The Library first, then the roof.', student: 'Lecture 1 is just there.', curious: 'Where to start? Everywhere, I suppose.' }[who(G.state)];
        await G.say('player', 'Ah, central heating. ' + tip);
      }
    },
    hotspots: [
      { id: 'street', name: 'Front doors (to the street)', exit: 'street', entry: 'atrium', rect: [120, 172, 80, 8], at: [160, 172] },
      { id: 'library', name: 'Library', exit: 'library', entry: 'atrium', rect: [14, 72, 36, 52], at: [32, 136], highlight: function (S) { return S.who === 'research' && !S.stamps.library; } },
      { id: 'lecture', name: 'Lecture 1', exit: 'lecture', entry: 'atrium', rect: [80, 72, 36, 52], at: [98, 136], highlight: function (S) { return S.who === 'student' && !S.stamps.lecture; } },
      { id: 'boardroom', name: 'Boardroom', exit: 'boardroom', entry: 'atrium', rect: [210, 72, 38, 52], at: [229, 136], highlight: function (S) { return (S.who === 'industry' || S.who === 'policy') && !S.stamps.boardroom; } },
      { id: 'lift', name: 'Lift to the third floor', rect: [254, 60, 30, 64], at: [269, 136], face: 'up', highlight: function (S) { return Object.keys(S.stamps).length === 4 && !S.flags.certified; },
        verbs: {
          push: async function (G) { await G.say('narrator', 'Ding. Third floor.'); await G.go('office', 'atrium'); },
          look: async function (G) { await G.say('player', 'The lift. Only one button works, and it says 3. Somebody has scribbled "SNACKS?" beside it.'); }
        }, labels: { push: 'Take the lift' } },
      { id: 'stairs', name: 'Stairs to the roof', exit: 'roof', entry: 'atrium', rect: [288, 30, 32, 94], at: [296, 140], highlight: function (S) { return S.who === 'research' && S.stamps.library && !S.stamps.roof; } },
      { id: 'plant', name: 'Pot plant', rect: [52, 96, 26, 38], at: [66, 140], face: 'up',
        verbs: {
          look: async function (G) { await G.say('player', G.flag('coinFound') ? 'A heroic office plant. Survived three restructures and a Glasgow winter.' : 'A heroic office plant. Something glints in the soil.'); },
          take: async function (G) {
            if (G.flag('coinFound')) { await G.say('player', 'Just soil now. Good soil, though.'); return; }
            G.flag('coinFound', true);
            await G.say('player', 'There\'s a 20p in the soil! Finders keepers.');
            G.give('coin');
          }
        }, labels: { take: 'Search the soil' } },
      { id: 'vending', name: 'Vending machine', rect: [120, 72, 26, 54], at: [133, 138], face: 'up',
        verbs: {
          look: async function (G) {
            await G.say('player', 'SNAX. Caramel wafer: 20p. Chocolate bar: £1. Prices last updated around 1987.');
            await G.say('player', 'There\'s a sticker: "Customer of the month: J. BOWDEN, 3rd floor". It\'s been customer of the month every month since 2019.');
            await G.say('player', 'The chocolate bar button is worn completely smooth.');
          },
          use: async function (G) {
            if (G.has('coin')) { await buyWafer(G); return; }
            if (G.has('pound')) { await buyChoc(G); return; }
            if (G.flag('gotWafer') && G.flag('gotChoc')) { await G.say('player', 'I\'ve had my sugar for the night. James clearly has not.'); return; }
            await G.say('player', 'I have no money. Not even 20p. Maybe someone dropped some change around here.');
          }
        },
        useItem: { coin: function (G) { return buyWafer(G); }, pound: function (G) { return buyChoc(G); } } },
      { id: 'ticker', name: 'Stock ticker', rect: [140, 38, 72, 18], at: [176, 140], face: 'up',
        verbs: { read: async function (G) {
          await G.say('player', 'A stock ticker. Oh great...');
          await G.say('player', '...a chance to see how my long-term investment in Blockbuster Video is doing.');
        } } },
      { id: 'desk', name: 'Reception desk', rect: [150, 100, 52, 26], at: [176, 140], face: 'up',
        verbs: { look: async function (G) { await G.say('player', 'A sign on the desk says "Back in 5 minutes". The sign looks old. Very old.'); } } }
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

  async function buyWafer(G) {
    G.take('coin'); G.flag('gotWafer', true);
    await G.say('narrator', 'Clunk. Whirr. A caramel wafer drops into the tray.');
    G.give('wafer');
    await G.say('player', '20p for a caramel wafer. These prices are older than I am.');
  }
  async function buyChoc(G) {
    G.take('pound'); G.flag('gotChoc', true);
    await G.say('narrator', 'Clunk. Whirr. The worn-smooth button clicks. A chocolate bar thuds into the tray.');
    G.give('choc');
    await G.say('player', 'The machine seems surprised someone other than James pressed that button.');
  }

  /* LIBRARY */
  rooms.library = {
    name: 'The Library', map: 'Every paper, shelved by theme',
    desc: 'Tall bookcases labelled by research theme. A reading desk holds a case file. In the corner, a gramophone labelled Call Archive, beside a crate of LPs. Morag the librarian is here.',
    walk: { y0: 136, y1: 172, xl0: 10, xr0: 312, xl1: 10, xr1: 312, block: [[124, 136, 72, 20], [226, 132, 40, 20]] }, scale: [0.97, 1.15],
    entries: { default: [24, 150, 'right'], atrium: [24, 150, 'right'] },
    props: [{ y: 150, draw: function (g) {
      var x = 228, y = 128, cols = [C.pink, C.yellow, C.orange, C.tealL, C.purpleL, C.red, C.paper];
      for (var i = 0; i < 7; i++) { A.R(g, C.ink, x + 2 + i * 5, y - 10 + (i % 3), 5, 14); A.R(g, cols[i], x + 3 + i * 5, y - 9 + (i % 3), 3, 13); }
      /* the front sleeve: a rock star with very big hair */
      A.R(g, C.ink, x + 6, y - 16, 20, 20); A.R(g, '#e86a92', x + 7, y - 15, 18, 18);
      A.R(g, C.yellow, x + 11, y - 14, 10, 5); A.R(g, C.yellow, x + 10, y - 12, 2, 4); A.R(g, C.yellow, x + 20, y - 12, 2, 4); A.R(g, C.yellow, x + 13, y - 16, 2, 2); A.R(g, C.yellow, x + 18, y - 16, 2, 2);
      A.R(g, C.skin, x + 13, y - 9, 6, 6); A.R(g, C.ink, x + 14, y - 7, 1, 1); A.R(g, C.ink, x + 17, y - 7, 1, 1);
      A.R(g, C.ink, x + 12, y - 2, 8, 4);
      /* crate */
      A.R(g, C.ink, x, y + 2, 36, 18); A.R(g, C.woodL, x + 1, y + 3, 34, 16); A.R(g, C.wood, x + 1, y + 9, 34, 2); A.R(g, C.woodD, x + 1, y + 17, 34, 2);
      A.Text(g, C.woodD, 'LPS', x + 12, y + 12);
    } }],
    npcs: [{ id: 'morag', x: 82, y: 146, face: function (p) { return p.x < 82 ? 'left' : 'right'; } }],
    hotspots: [
      { id: 'door', name: 'Door to the atrium', exit: 'atrium', entry: 'library', rect: [0, 68, 14, 58], at: [14, 150] },
      { id: 'morag', npc: 'morag', name: 'Morag the librarian', at: [104, 152],
        verbs: { talk: async function (G) { await moragTalk(G); }, look: async function (G) { await G.say('player', 'Morag. Her cardigan is the colour of a well-funded grant.'); } } },
      { id: 's-multi', name: 'Shelf: Applied Multimodal AI', rect: [16, 17, 44, 107], at: [38, 140], face: 'up', verbs: { read: function (G) { return shelfCard(G, 'multi'); } }, labels: { read: 'Browse' } },
      { id: 's-space', name: 'Shelf: Space', rect: [66, 17, 44, 107], at: [88, 140], face: 'up', verbs: { read: function (G) { return shelfCard(G, 'space'); } }, labels: { read: 'Browse' } },
      { id: 's-ai', name: 'Shelf: Responsible AI', rect: [116, 17, 44, 107], at: [138, 162], face: 'up', verbs: { read: function (G) { return shelfCard(G, 'ai'); } }, labels: { read: 'Browse' } },
      { id: 's-open', name: 'Shelf: Open finance', rect: [166, 17, 44, 107], at: [200, 140], face: 'up', verbs: { read: function (G) { return shelfCard(G, 'open'); } }, labels: { read: 'Browse' } },
      { id: 's-other', name: 'Shelf: Other', rect: [216, 17, 44, 107], at: [238, 140], face: 'up', verbs: { read: function (G) { return shelfCard(G, 'other'); } }, labels: { read: 'Browse' } },
      { id: 'file', name: 'Case file: Who shares?', rect: [156, 120, 26, 12], at: [168, 162], face: 'up',
        verbs: { read: function (G) { return whoSharesCard(G); }, take: async function (G) { await G.say('morag', 'That stays on the desk, thank you. Read it there.'); } } },
      { id: 'lamp', name: 'Reading lamp', rect: [132, 114, 18, 14], at: [140, 162], face: 'up', hidden: true,
        verbs: { look: async function (G) { await G.say('player', 'A green banker\'s lamp. Very serious. Very finance.'); } } },
      { id: 'gram', name: 'Call Archive gramophone', rect: [266, 82, 32, 60], at: [276, 150], face: 'right', highlight: function (S) { return !S.stamps.library; },
        verbs: {
          play: async function (G) { await toneScene(G); },
          listen: async function (G) { await G.minigame('myvoice'); },
          look: async function (G) { await G.say('player', 'An old gramophone, rewired to play earnings calls. There\'s a microphone on a curly wire, too.'); }
        }, labels: { play: 'Play: Who is hiding bad news?', listen: 'Record and analyse your own voice' } },
      { id: 'lps', name: 'Crate of LPs', rect: [226, 110, 40, 42], at: [246, 162], face: 'up',
        verbs: { look: async function (G) {
          G.flag('sawLPs', true);
          await G.say('player', 'Rod Stewart. Rod Stewart. More Rod Stewart. A Rod Stewart Christmas album.');
          await G.say('morag', 'Those are James\'s. He says they help him think. Nobody has had the heart to tell him.');
          await G.say('player', 'Every picture tells a story, I suppose.');
        } } }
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
        { text: 'Why is one shelf just called "Other"?', value: 'other', seen: 'm-other' },
        { text: 'Which paper should I read first?', value: 'first', seen: 'm-first' },
        { text: 'What\'s the Call Archive?', value: 'calls', seen: 'm-calls' },
        { text: 'Can I stamp my card here?', value: 'stamp', show: function () { return G.has('badge') && !S.stamps.library; } },
        { text: 'Thanks, Morag.', value: 'bye' }
      ]);
      if (c === 'bye') { await G.say('morag', 'Shhh. I mean, you\'re welcome.'); return; }
      if (c === 'what') {
        await G.say('morag', 'The short version: new kinds of data, mostly messy and unstructured, used to tackle long-standing problems in financial services and markets.');
        await G.say('morag', 'Words, voices, images, video, even pictures from space. Plus how to use AI in finance without anyone getting hurt.');
        await G.say('morag', 'Browse a shelf and you\'ll see.');
      }
      if (c === 'other') {
        await G.say('morag', 'Because his interests are, let\'s say, varied. Bitcoin. Accounting for goodwill. Message boards.');
        await G.say('morag', 'And a book chapter about craft brewers during Covid. Write about what you know, I suppose.');
      }
      if (c === 'first') {
        var rec = {
          industry: 'For industry? The case file on the desk: who shares their bank data, and why. Very useful if you\'re building anything with open banking.',
          policy: 'The case file on the desk. Open banking, and who it actually reaches. Then the Responsible AI shelf for the white papers on AI in financial advice.',
          research: 'Start on the Applied Multimodal AI shelf. Then the Space shelf. Then, if you\'re brave, Other.',
          student: 'The sentiment analysis literature review on the Applied Multimodal AI shelf. It\'s the map before the territory.',
          curious: 'The case file on the desk. It comes with a game.'
        }[who(S)];
        await G.say('morag', rec);
      }
      if (c === 'calls' || c === 'stamp') {
        await G.say('morag', 'Recordings from earnings calls. Two finance directors, same words, different voices.');
        await G.say('morag', 'Work out which one is nervous and I\'ll stamp your card. That\'s what multimodal analysis is about: how something is said, not just what.');
        await G.say('morag', 'There\'s a microphone too, if you want the machine to have a listen to you.');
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
    desc: 'The roof at night, under a rare clear sky full of stars and passing satellites. A ground station dish is wired to a console. There is a door marked SCARY DOOR.',
    walk: { y0: 136, y1: 172, xl0: 10, xr0: 312, xl1: 10, xr1: 312 }, scale: [0.95, 1.12],
    entries: { default: [44, 146, 'right'], atrium: [44, 146, 'right'] },
    onEnter: async function (G) {
      if (!G.flag('roofIntro')) { G.flag('roofIntro', true); await G.say('player', 'A clear night in Glasgow! Someone phone the papers.'); }
    },
    hotspots: [
      { id: 'door', name: 'Stairs down to the atrium', exit: 'atrium', entry: 'roof', rect: [18, 80, 26, 50], at: [32, 140] },
      { id: 'scary', name: 'Scary door', rect: [92, 78, 38, 54], at: [111, 142], face: 'up',
        verbs: {
          open: async function (G) { await G.say('player', 'I know a Futurama reference when I see one.'); await G.say('player', 'I am not opening that.'); },
          look: async function (G) { await G.say('player', 'A door labelled SCARY DOOR. I know a Futurama reference when I see one.'); }
        } },
      { id: 'console', name: 'Ground station console', rect: [218, 70, 72, 70], at: [250, 152], face: 'up', highlight: function (S) { return !S.stamps.roof; },
        verbs: {
          use: async function (G) { await plumeScene(G); },
          look: async function (G) { await G.say('player', 'A satellite dish and a console. The screen says "PLUME PATROL: READY".'); }
        }, labels: { use: 'Play: Plume patrol' } },
      { id: 'sky', name: 'Night sky', rect: [140, 0, 120, 60],
        verbs: { look: async function (G) {
          await G.say('player', 'Every few minutes a satellite slides across the sky.');
          await G.say('player', 'Some of them measure gases over North Sea oil platforms. James uses that to check what companies claim, and who is doing the polluting.');
        } } },
      { id: 'moon', name: 'The moon', rect: [260, 12, 20, 20],
        verbs: { look: async function (G) { await G.say('player', 'The moon. Not yet the subject of any of his papers. Give it time. The "Other" shelf has room.'); } } },
      { id: 'city', name: 'Glasgow skyline', rect: [60, 44, 180, 36], hidden: true,
        verbs: { look: async function (G) { await G.say('player', 'Glasgow at night. You can see the cathedral spire from here. And a rain cloud, queueing patiently.'); } } },
      { id: 'wind', name: 'Weather station', rect: [140, 80, 22, 54], at: [160, 146], face: 'up',
        verbs: { look: async function (G) { await G.say('player', 'An anemometer. Current reading: baltic. Forecast: rain, with outbreaks of rain.'); } } }
    ],
    anim: function (g, t) {
      var p = (t % 9000) / 9000;
      var sx = -10 + p * 340, sy = 50 - p * 30;
      A.P(g, C.white, sx, sy); A.P(g, C.starDim, sx - 1, sy); A.P(g, C.starDim, sx + 1, sy);
      if (Math.floor(t / 700) % 2) A.R(g, '#ff4040', 251, 78, 3, 3);
      var q = (t % 13000) / 13000;
      if (q < 0.05) { var k = q / 0.05; A.Line(g, 'rgba(255,255,255,0.8)', 40 + k * 60, 20 + k * 20, 34 + k * 60, 17 + k * 20); }
      A.R(g, C.screen, 256, 118, 26, 12);
      var ln = Math.floor(t / 80) % 12;
      A.R(g, C.screenL, 256, 118 + ln, 26, 1);
      A.Text(g, C.screenG, 'NO2', 258, 120);
      var a = t / 120;
      for (var i = 0; i < 3; i++) { var an = a + i * 2.09; A.Line(g, C.greyL, 151, 91, 151 + Math.round(Math.cos(an) * 6), 91 + Math.round(Math.sin(an) * 2)); }
      /* a faint glow under the scary door */
      if (Math.floor(t / 1600) % 3 === 0) A.R(g, 'rgba(201,160,255,0.5)', 103, 131, 16, 1);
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
  function slidePitch(g, t) {
    A.TextC(g, C.ink, 'PITCH PERFECT?', 178, 20);
    for (var x = 0; x < 70; x++) {
      var h = Math.abs(Math.sin(x * 0.5 + t / 300) * Math.sin(x * 0.13)) * 14 + 1;
      A.R(g, x % 9 < 5 ? C.teal : C.purpleL, 143 + x, 44 - h / 2, 1, h);
    }
    A.TextC(g, C.greyD, 'CLICK TO WATCH', 178, 60);
  }
  function slide47(g) { A.TextC(g, C.ink, 'ANY QUESTIONS?', 178, 34); A.TextC(g, C.greyD, 'SLIDE 47 OF 46', 178, 48); }
  rooms.lecture = {
    name: 'Lecture 1', map: 'Module posters and the Pitch Perfect? talk',
    desc: 'A lecture theatre with tiered seats. Three module posters hang on the wall: AG443, AG945 and AG952/AG983. The projector is showing a talk called Pitch Perfect?. A lectern faces the empty seats.',
    walk: { y0: 134, y1: 172, xl0: 6, xr0: 228, xl1: 6, xr1: 228, block: [[144, 132, 38, 14]] }, scale: [0.97, 1.15],
    entries: { default: [112, 140, 'down'], atrium: [112, 140, 'down'] },
    onEnter: async function (G) {
      if (!G.flag('lectureIntro')) { G.flag('lectureIntro', true); await G.say('player', 'Module posters, each with a game stapled on. And the projector is still running a talk.'); }
    },
    hotspots: [
      { id: 'door', name: 'Exit to the atrium', exit: 'atrium', entry: 'lecture', rect: [98, 64, 28, 60], at: [112, 136] },
      { id: 'ag443', name: 'AG443 poster', rect: [8, 34, 26, 40], at: [22, 140], face: 'up', highlight: function (S) { return !S.stamps.lecture; },
        verbs: { read: function (G) { return moduleScene(G, 'ag443'); }, play: function (G) { return moduleGame(G, 'ag443'); } }, labels: { read: 'Read about AG443', play: 'Play: Spot the dodgy data' } },
      { id: 'ag945', name: 'AG945 poster', rect: [38, 34, 26, 40], at: [52, 140], face: 'up', highlight: function (S) { return !S.stamps.lecture; },
        verbs: { read: function (G) { return moduleScene(G, 'ag945'); }, play: function (G) { return moduleGame(G, 'ag945'); } }, labels: { read: 'Read about AG945', play: 'Play: Fintech time machine' } },
      { id: 'ag952', name: 'AG952 / AG983 poster', rect: [68, 34, 26, 40], at: [82, 140], face: 'up', highlight: function (S) { return !S.stamps.lecture; },
        verbs: { read: function (G) { return moduleScene(G, 'ag952'); }, play: function (G) { return moduleGame(G, 'ag952'); } }, labels: { read: 'Read about AG952 / AG983', play: 'Play: Fool the dictionary' } },
      { id: 'screen', name: 'Projector: Pitch Perfect? talk', rect: [132, 14, 92, 60], at: [180, 150], face: 'up',
        verbs: {
          play: async function (G) {
            await G.say('player', 'Let\'s see what this talk is about.');
            await G.frame('/talks/pitch-perfect/', 'Pitch Perfect? The talk', 'Projector · use the arrow keys or the on-screen controls');
            await G.say('player', 'Same words, different voices, different meaning. Clever stuff.');
          },
          look: async function (G) { await G.say('player', 'A talk called "Pitch Perfect?", about what voices give away on earnings calls. The last slide says "Slide 47 of 46". Classic.'); }
        }, labels: { play: 'Watch the Pitch Perfect? talk' } },
      { id: 'lectern', name: 'Lectern', rect: [148, 104, 30, 40], at: [163, 150], face: 'up',
        verbs: {
          use: async function (G) {
            await G.say('player', 'Ahem. Good morning, everyone. Any questions?');
            await G.say('narrator', 'Silence.');
            await G.say('player', 'Just like a nine o\'clock lecture.');
          },
          talk: async function (G) {
            await G.say('player', 'Thank you. And that concludes my paper. Are there any questions?');
            await G.say('narrator', 'A chair creaks in the back row. Someone stands, holding a red pen.');
            await G.say('player', 'Oh no. It\'s Reviewer 2.');
            var res = await G.minigame('reviewer2');
            if (res && res.win) { G.flag('beatReviewer2', true); await G.say('player', 'Minor revisions! I\'ll take it.'); }
            else if (res) await G.say('player', 'Reject and resubmit. Classic Reviewer 2. I\'ll be back.');
          }
        }, labels: { use: 'Give a lecture', talk: 'Present a paper (duel Reviewer 2)' } },
      { id: 'seats', name: 'Tiered seats', rect: [236, 68, 84, 72],
        verbs: {
          look: async function (G) { await G.say('player', G.flag('poundFound') ? 'Third row. It squeaks, as promised. Nothing else down the back now.' : 'Third row. It squeaks, as promised. Something rattles when I lean on it.'); if (!G.flag('beatReviewer2')) await G.say('player', 'There\'s a red pen on the back row. Someone has written "WEAK" on the desk. Reviewer 2 lurks nearby, I can feel it.'); },
          take: async function (G) {
            if (G.flag('poundFound')) { await G.say('player', 'Just fluff and a 2014 bus ticket. I\'ll leave those for the next student.'); return; }
            G.flag('poundFound', true);
            await G.say('player', 'Down the back of the squeaky seat... a pound coin! Somebody\'s vending money.');
            G.give('pound');
          }
        }, labels: { take: 'Search down the back of the seats' } }
    ],
    anim: function (g, t) {
      A.R(g, C.paper, 133, 15, 90, 58);
      if (Math.floor(t / 5000) % 3 === 2) slide47(g); else slidePitch(g, t);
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
      if (!G.flag('metDee')) { G.flag('metDee', true); await G.say('dee', 'Oh, thank goodness. Someone\'s here. I have problems. Lots of problems. Can I borrow your brain?'); }
    },
    hotspots: [
      { id: 'door', name: 'Door to the atrium', exit: 'atrium', entry: 'boardroom', rect: [250, 70, 30, 54], at: [264, 144] },
      { id: 'dee', npc: 'dee', name: 'Dee, a fintech founder', at: [72, 154], highlight: function (S) { return !S.stamps.boardroom; },
        verbs: { talk: async function (G) { await deeTalk(G); }, look: async function (G) { await G.say('player', 'A founder with a laptop, three phones and a stack of sticky notes. Each one is a problem.'); } } },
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
        verbs: { look: async function (G) {
          await G.say('player', 'Rain on the glass. They say Glaswegians have thirty words for rain.');
          await G.say('player', 'Tonight\'s is "dreich". Tomorrow\'s is also "dreich".');
        } } }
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
        { text: 'What are your problems?', value: 'help', show: function () { return !S.stamps.boardroom; } },
        { text: 'Let\'s go through those problems again.', value: 'help', show: function () { return !!S.stamps.boardroom; } },
        { text: 'Who are you?', value: 'who', seen: 'd-who' },
        { text: 'How do people work with James?', value: 'work', seen: 'd-work' },
        { text: 'How would I get hold of James?', value: 'contact', seen: 'd-contact' },
        { text: 'Good luck with it all.', value: 'bye' }
      ]);
      if (c === 'bye') { await G.say('dee', 'Thanks. I\'ll need it. And a better coffee machine.'); return; }
      if (c === 'who') {
        await G.say('dee', 'Dee. Founder. Professional overthinker.');
        await G.say('dee', 'Our app helps people manage money. Which means data, AI, regulators... all the fun stuff.');
      }
      if (c === 'work') {
        await G.say('dee', 'Apparently there are loads of ways. Knowledge Transfer Partnerships, joint projects, funded PhDs, student projects, talks. It\'s all on that whiteboard.');
        await workWithCard(G);
      }
      if (c === 'contact') {
        await G.say('dee', 'Email, or LinkedIn. He actually replies, which is more than I can say for my investors.');
        await G.card({ kicker: 'Dee\'s phone', title: 'Getting hold of James', html: '<p>Dee holds up her phone. "I\'ve got him saved. Here, take the details."</p><p>A short message saying what you are trying to solve is the best start.</p>', links: contactLinks() });
      }
      if (c === 'help') {
        await G.say('dee', 'Every one of these sticky notes is a problem keeping me up at night.');
        await G.say('dee', 'Someone said James\'s research covers all of them. Help me match each problem to the right expertise?');
        var res = await G.minigame('matcher');
        if (res && res.win) {
          if (G.stamp('boardroom')) {
            await G.say('dee', 'That\'s brilliant. I know exactly who to talk to now. Here, let me stamp that card.');
            await G.say('player', 'Ka-chunk! Boardroom: stamped.');
            await G.say('dee', 'I\'m messaging him on LinkedIn right now. You should too.');
          } else await G.say('dee', 'Spot on again.');
        } else if (res) await G.say('dee', 'Hmm, I think a couple of those were off. Want another go?');
      }
    }
  }

  /* OFFICE */
  rooms.office = {
    name: 'James\'s office, third floor', map: 'Meet James',
    desc: 'A small office with a bookshelf, an award shelf, a crayon drawing, a small TV, a road bike, running trainers, a desk with a computer, a steaming mug and a PhD in-tray, and a window over Glasgow. James is here.',
    walk: { y0: 142, y1: 174, xl0: 6, xr0: 312, xl1: 6, xr1: 312 }, scale: [1, 1.15],
    entries: { default: [288, 150, 'left'], atrium: [288, 150, 'left'] },
    npcs: [{ id: 'james', x: 238, y: 148, face: function (p) { return p.x < 238 ? 'left' : 'right'; } }],
    onEnter: async function (G) {
      if (!G.flag('metJames')) {
        G.flag('metJames', true);
        var hello = {
          industry: 'Oh, hello! Fergus said someone from industry was on their way up.',
          policy: 'Hello! Fergus mentioned someone from the policy world. Come in.',
          research: 'Hello! A fellow researcher, Fergus says. Come in, mind the bike.',
          student: 'Hello! Fergus said a student was coming up. Come in!',
          curious: 'Oh, hello! Fergus said someone curious was wandering about. Come in.'
        }[who(G.state)];
        await G.say('james', 'Oh! Sorry, I thought you were the seagull. It\'s been trying the door handle all week.');
        await G.say('james', hello);
        await G.say('james', 'I\'m James. Senior Lecturer in Financial Technology, and keeper of the third floor\'s biscuit reserves.');
        await G.say('james', 'I don\'t suppose you brought any snacks?');
        await snackMoment(G, true);
      }
      if (G.stamps() === 4 && !G.flag('certified')) await G.say('james', 'Wait, is that a full visitor card? Come and talk to me!');
    },
    hotspots: [
      { id: 'lift', name: 'Lift down to the atrium', rect: [274, 68, 34, 56], at: [290, 146], face: 'up',
        verbs: { push: async function (G) { await G.say('narrator', 'Ding. Ground floor.'); await G.go('atrium', 'office'); } }, labels: { push: 'Take the lift' } },
      { id: 'james', npc: 'james', name: 'James Bowden', at: [214, 156], highlight: function (S) { return Object.keys(S.stamps).length === 4 && !S.flags.certified; },
        verbs: { talk: async function (G) { await jamesTalk(G); }, look: async function (G) {
          var n = (G.flag('lookJames') || 0) % 4; G.flag('lookJames', n + 1);
          if (n === 0) {
            await G.say('player', 'Stubble: check. Lanyard: check. Faint smell of coffee: check. Fleece over a slightly creased shirt: check.');
            await G.say('player', 'Yep. The stereotypical academic checklist is complete.');
          } else if (n === 1) {
            await G.say('player', 'He has the thousand-yard stare of a man who has just marked his 80th essay on blockchain.');
          } else if (n === 2) {
            await G.say('player', 'He keeps glancing at the door, as if expecting someone to arrive with snacks.');
          } else {
            await G.say('player', 'James Bowden, Senior Lecturer in Financial Technology. Mighty academic. Defeater of spreadsheets. Fears only the seagull outside.');
          }
        } },
        useItem: {
          choc: async function (G) { if (G.flag('fedJames')) await G.say('james', 'Get thee behind me! Fergus. Give it to Fergus.'); else await giveChoc(G); },
          wafer: async function (G) { await G.say('james', 'A caramel wafer! Tempting... but I think someone outside needs that more than I do. Big fella. Feathers.'); },
          usb: function (G) { return usbSecret(G); },
          thesis: async function (G) { await G.say('james', 'No returns. It\'s yours now. Think of it as a door stop with footnotes.'); },
          any: async function (G) { await G.say('james', 'Thanks, but unless it\'s edible, I\'m not sure what I\'d do with it.'); }
        } },
      { id: 'pc', name: 'Computer', rect: [150, 88, 30, 24], at: [166, 152], face: 'up',
        verbs: {
          use: async function (G) {
            if (G.has('usb')) { await usbSecret(G); return; }
            if (G.flag('usbReturned')) { await G.say('player', 'collaborate.txt is still open on the screen. Subtle.'); return; }
            await G.say('player', 'The screen says "Training model... 3% complete". I\'m not touching that.');
          },
          look: async function (G) { await G.say('player', 'A screen full of Python. There\'s a sticky note on it: "Has anyone seen my USB stick with my lecture slides? Possibly a seagull."'); }
        },
        useItem: { usb: function (G) { return usbSecret(G); } } },
      { id: 'awards', name: 'Award shelf', rect: [70, 24, 52, 36], at: [96, 150], face: 'up',
        verbs: { look: function (G) {
          return G.card({ kicker: 'Award shelf', title: 'A modest shelf of shiny things', html: '<ul>' +
            '<li><strong>2025: RegTech Innovation award</strong>, Scottish FinTech Awards, won by the Financial Regulation Innovation Lab, a project James worked on.</li>' +
            '<li><strong>2021 and 2022:</strong> shortlisted for Best in Faculty (Business), Strathclyde Teaching Excellence Awards.</li>' +
            '<li><strong>Undated:</strong> a "World\'s Best Daddy" medal, made of tinfoil. Clearly the one he is proudest of.</li></ul>',
            links: [{ text: 'Knowledge exchange and awards', href: '/knowledge-exchange/#awards' }] });
        } } },
      { id: 'drawing', name: 'Crayon drawing', rect: [126, 22, 22, 18], at: [138, 150], face: 'up',
        verbs: { look: async function (G) {
          await G.say('player', 'A crayon drawing titled "DADDY AT WORK". Laptop, mug of tea, and a chocolate bar the size of a door.');
          await G.say('player', 'Scientifically accurate.');
        } } },
      { id: 'tv', name: 'Small TV', rect: [126, 46, 30, 26], at: [140, 150], face: 'up',
        verbs: {
          play: async function (G) {
            await G.say('player', 'It\'s paused on an old detective series. There\'s a sticky note: "DO NOT SPOIL THE ENDING".');
            await G.say('james', 'Ah. The Case of the Cooked Books. I never guess the culprit. Fancy a go?');
            var res = await G.minigame('benford');
            if (res && res.win) { G.flag('caseClosed', true); await G.say('james', 'You solved it before the detective did! I\'m genuinely jealous.'); }
            else if (res) await G.say('james', 'Don\'t worry. I\'ve watched that one four times and I still get it wrong.');
          },
          look: async function (G) { await G.say('player', 'A small telly, paused on a detective series from about 1978. Moustaches, trench coats, very dramatic zoom.'); }
        }, labels: { play: 'Watch: The Case of the Cooked Books' } },
      { id: 'bike', name: 'Road bike', rect: [64, 94, 52, 30], at: [90, 150], face: 'up',
        verbs: { look: async function (G) {
          await G.say('player', 'A road bike. He cycles in. In Glasgow. In this weather. That\'s either dedication or a cry for help.');
          await G.say('player', 'The bottle cage holds an energy gel and, oddly, a caramel wafer.');
        } } },
      { id: 'trainers', name: 'Running trainers', rect: [252, 116, 20, 10], at: [262, 150], face: 'up', hidden: false,
        verbs: { look: async function (G) { await G.say('player', 'Muddy running trainers, next to an empty biscuit wrapper. It\'s all about balance.'); } } },
      { id: 'books', name: 'Bookshelf', rect: [10, 20, 52, 104], at: [40, 150], face: 'up',
        verbs: { look: async function (G) { await G.say('player', 'Econometrics, natural language processing, a satellite remote sensing handbook, a box set guide to TV detectives, and one well-thumbed book about seagulls.'); } } },
      { id: 'tray', name: 'PhD in-tray', rect: [120, 100, 24, 14], at: [132, 152], face: 'up',
        verbs: { read: function (G) { return phdCard(G); } } },
      { id: 'window', name: 'Window', rect: [178, 16, 86, 66],
        verbs: { look: async function (G) { await G.say('player', 'Glasgow by night. Somewhere down there, a seagull is plotting.'); } } },
      { id: 'mug', name: 'Steaming mug', rect: [188, 102, 12, 12],
        verbs: { look: async function (G) { await G.say('player', 'A steaming mug of tea. It says "WORLD\'S OKAYEST DAD". By the tea bags in the bin, this is cup number six tonight.'); } } }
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
      /* the paused detective show: a flickering trench coat silhouette */
      A.R(g, '#38424a', 128, 48, 26, 20);
      var fl = Math.floor(t / 180) % 7 === 0 ? 0.25 : 0;
      A.R(g, '#7a8a8f', 128, 48, 26, 7); A.R(g, '#1c1c1c', 138, 52, 6, 14); A.R(g, '#1c1c1c', 136, 51, 10, 2); A.Disc(g, '#c99a76', 141, 53, 2);
      if (fl) A.R(g, 'rgba(255,255,255,0.25)', 128, 48, 26, 20);
      A.R(g, C.white, 129, 64, 2, 3); A.R(g, C.white, 132, 64, 2, 3);
    }
  };

  async function snackMoment(G, first) {
    if (G.has('choc') && !G.flag('fedJames')) {
      var c = await G.choose([
        { text: 'As it happens... (give the chocolate bar)', value: 'give' },
        { text: 'Sorry, no snacks.', value: 'no' }
      ], 'Snacks?');
      if (c === 'give') { await giveChoc(G); return; }
    } else if (first) {
      await G.choose([{ text: 'Er... no. Sorry.', value: 'no' }], 'Snacks?');
    }
    if (first) {
      await G.say('james', 'No bother. I\'ve got half a packet of raisins from my kids\' lunchboxes somewhere.');
      await G.say('james', 'They\'re a bit warm. And slightly sticky. Anyway! What can I help you with?');
    }
  }
  async function giveChoc(G) {
    G.flag('fedJames', true);
    await G.say('player', 'I got you this from the machine downstairs.');
    await G.say('james', 'A chocolate bar! Ha! You know me far too well. Fergus has been talking, hasn\'t he?');
    await G.say('james', 'But I have to decline. That would be my seventh of the day, and my dentist follows me on LinkedIn.');
    await G.say('james', 'Also, it definitely wouldn\'t get you an extra mark. Give it to Fergus. He\'s been on shift since six.');
  }

  async function usbSecret(G) {
    G.take('usb'); G.flag('usbReturned', true);
    await G.say('james', 'My USB stick! Was it the seagull? It was the seagull, wasn\'t it.');
    await G.say('james', 'That\'s all my lecture slides for tomorrow. You\'ve saved a room full of students from me improvising.');
    await G.card({ kicker: 'USB stick · J.B. LECTURE SLIDES', title: 'Lecture slides and research notes',
      html: '<ul class="lg-files">' +
        '<li>📄 <strong>slides_FINAL_v7_actually_final_v2.pptx</strong></li>' +
        '<li>📄 <strong>AG952_week3_how_to_fool_a_dictionary.pptx</strong></li>' +
        '<li>📊 <strong>half_marathon_training_plan (aspirational).xlsx</strong></li>' +
        '<li>📚 <strong>reading_list (far too long).docx</strong></li>' +
        '<li>📁 <strong>pipeline (do not open)/</strong>: three folders, labelled "multimodal AI", "explainable AI" and "trade finance". Each has a note: "Going through Strathclyde\'s commercialisation process. More details to follow."</li>' +
        '<li>📝 <strong>collaborate.txt</strong></li></ul>' +
        '<blockquote class="lg-quote">collaborate.txt: Got messy, unstructured data, such as text, audio, images, video or satellite imagery, and a problem in financial services or markets it might help with? Get in touch. Happy to chat, coffee on me (not from the boardroom machine).</blockquote>',
      links: contactLinks() });
    await G.say('james', 'Thank you. That deserves a reward. Here: a signed copy of my PhD thesis!');
    G.give('thesis');
    await G.say('player', '...That\'s underwhelming.');
    await G.say('james', 'It makes an excellent door stop. Three hundred pages of pure, load-bearing econometrics.');
  }

  async function jamesTalk(G) {
    var S = G.state;
    if (G.stamps() === 4 && !G.flag('certified')) { await finale(G); return; }
    for (;;) {
      var c = await G.choose([
        { text: 'I brought you a chocolate bar.', value: 'choc', show: function () { return G.has('choc') && !S.flags.fedJames; } },
        { text: 'What do you work on?', value: 'what', seen: 'j-what' },
        { text: 'How could my organisation work with you?', value: 'work', seen: 'j-work' },
        { text: 'I\'m thinking about a PhD.', value: 'phd', seen: 'j-phd' },
        { text: 'Which of your modules should I take?', value: 'mod', seen: 'j-mod' },
        { text: 'What do you do when you\'re not working?', value: 'hobby', seen: 'j-hobby' },
        { text: 'Rod Stewart? Really?', value: 'rod', show: function () { return !!S.flags.sawLPs; }, seen: 'j-rod' },
        { text: 'What\'s the visitor card for?', value: 'card', show: function () { return G.stamps() < 4; } },
        { text: 'Is this really how you spend your evenings?', value: 'eve', seen: 'j-eve' },
        { text: 'See you around.', value: 'bye' }
      ]);
      if (c === 'bye') { await G.say('james', 'Thanks for visiting! Mind the gull on the way out.'); return; }
      if (c === 'choc') await giveChoc(G);
      if (c === 'what') {
        await G.say('james', 'In a sentence: using novel, unstructured data to tackle existing challenges and problems in financial services and markets.');
        await G.say('james', 'That might be words, voices, images or video, or satellite pictures of what companies are actually doing.');
        await G.say('james', 'Plus a lot of thinking about how to use AI in finance responsibly. And then there\'s the "Other" shelf. Don\'t ask Morag about the "Other" shelf.');
      }
      if (c === 'work') {
        await G.say('james', 'Lots of ways. Right now I\'m on a Knowledge Transfer Partnership with Nature Broking, on natural capital.');
        await G.say('james', 'Also joint projects, funded PhDs, MSc student projects and talks. Email or LinkedIn is the best start. I do answer.');
        await workWithCard(G);
      }
      if (c === 'phd') {
        await G.say('james', 'Brilliant. I supervise across fintech and new kinds of data in finance: multimodal data such as text, audio, images and video, earth observation, and responsible AI.');
        await G.say('james', 'Send me a short outline of your idea. A page is plenty. There\'s an in-tray for exactly this.');
      }
      if (c === 'mod') {
        await G.say('james', 'Depends where you are. Honours year in accounting and finance? AG443.');
        await G.say('james', 'MSc Financial Technology? AG945. Accounting or finance MSc? AG952 if you start in September, AG983 if you start in January.');
        await G.say('james', 'The posters in Lecture 1 each have a little game. Have a go.');
      }
      if (c === 'hobby') {
        await G.say('james', 'Running, cycling, and binge-watching old detective series. I know. Rock and roll.');
        await G.say('james', 'I never work out who did it, which is a bit worrying for someone whose job is finding hidden signals in data.');
        await G.say('james', 'Mostly, though, I\'m outnumbered by small children. My hobby is finding the other shoe.');
      }
      if (c === 'rod') {
        await G.say('james', 'Don\'t knock it. Rod is a national treasure. Well, a Scottish-adjacent treasure.');
        await G.say('james', 'If you want to know a secret, the kids know all the words. I\'m very proud. The neighbours are less so.');
      }
      if (c === 'card') {
        var miss = [['library', 'the Call Archive in the Library'], ['roof', 'the ground station on the roof'], ['lecture', 'a module poster in Lecture 1'], ['boardroom', 'Dee in the Boardroom']].filter(function (m) { return !S.stamps[m[0]]; }).map(function (m) { return m[1]; });
        await G.say('james', 'Fill it up and come back. You still need: ' + miss.join(', ') + '.');
      }
      if (c === 'eve') {
        await G.say('james', 'With young kids at home? The office at midnight is the quiet bit.');
        await G.say('james', 'Bedtime negotiations make dealing with a regulator look easy. "One more story" is a very aggressive opening position.');
      }
    }
  }

  async function finale(G) {
    var S = G.state;
    G.flag('certified', true);
    await G.say('james', 'Four stamps! Library, roof, Lecture 1 and the Boardroom. You\'ve seen more of this building than most of my colleagues.');
    await G.say('james', 'By the powers vested in me by absolutely nobody...');
    G.confetti(); G.sfx('win');
    G.give('certificate');
    await G.say('james', 'I name you an Honorary Fellow of the Third Floor!');
    var path = {
      industry: [{ text: 'Ways to work together', href: '/knowledge-exchange/#partnerships' }],
      policy: [{ text: 'Policy engagement and white papers', href: '/knowledge-exchange/#policy' }],
      research: [{ text: 'All publications', href: '/publications/' }],
      student: [{ text: 'Modules and supervision', href: '/teaching/' }],
      curious: [{ text: 'Interactive explainers', href: '/explore/' }]
    }[who(S)];
    await G.minigame('certificate', { links: path.concat(contactLinks()).concat([{ text: 'The plain version of the site', href: '/' }]) });
    if (!G.flag('usbReturned')) await G.say('james', 'Oh, and if you ever get my USB stick back from that seagull, there\'s a thank-you in it.');
    if (!G.flag('fedJames')) await G.say('james', 'And if you pass the vending machine... no, no, forget I said anything.');
  }

  /* ---------- Hints ---------- */
  window.LedgerHint = function (S) {
    if (!S.flags.badgeGiven) return 'Talk to Fergus, the porter by his lodge. He has the visitor cards.';
    if (S.room === 'street' && !S.visited.atrium) return 'The doors are open now. Click them to go in.';
    var miss = [];
    if (!S.stamps.library) miss.push('Library: play the Call Archive gramophone');
    if (!S.stamps.lecture) miss.push('Lecture 1: try a game on a module poster');
    if (!S.stamps.boardroom) miss.push('Boardroom: help Dee with her problems');
    if (!S.stamps.roof) miss.push('Roof: use the ground station');
    if (miss.length) return 'Stamps still to get. ' + miss.join('. ') + '.';
    if (!S.flags.certified) return 'Your card is full! Take the lift to the third floor and talk to James.';
    if (!S.flags.usbReturned) {
      if (!S.flags.coinFound) return 'Bonus: the seagull outside has James\'s USB stick. The plant in the atrium is hiding something.';
      if (!S.flags.gotWafer) return 'A 20p coin buys something from the vending machine.';
      if (!S.flags.usbDropped) return 'Seagulls only deal in snacks.';
      return 'James would like his USB stick back. Give it to him, or try it on his computer.';
    }
    if (!S.flags.fedJames && !S.flags.fedFergus) {
      if (!S.flags.poundFound) return 'Bonus: James asked about snacks. The squeaky third row in Lecture 1 might be hiding some change.';
      if (!S.flags.gotChoc) return 'A pound buys the chocolate bar from the vending machine.';
      return 'Offer James the chocolate bar.';
    }
    if (S.inv.indexOf('choc') >= 0) return 'James said to give the chocolate bar to Fergus, out on the street.';
    if (!S.flags.caseClosed) return 'Bonus: the TV in James\'s office has a detective case to solve.';
    if (!S.flags.beatReviewer2) return 'Bonus: present a paper at the lectern in Lecture 1, if you dare face Reviewer 2.';
    return 'You\'ve found everything. Try the microphone on the gramophone or the Pitch Perfect? talk if you haven\'t. Thanks for playing!';
  };

  window.LedgerRooms = { rooms: rooms, items: items, shelfOf: shelfOf };
})();
