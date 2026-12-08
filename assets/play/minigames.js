/* The Midnight Ledger: mini-games.
   Each game builds itself inside the modal, calls close({ win: true|false }) when finished,
   and returns a cleanup function. All of them work with a keyboard. */
(function () {
  'use strict';

  var A = window.LedgerArt, C = A.C;
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function btn(text, cls) { var b = el('button', 'lg-btn' + (cls ? ' ' + cls : '')); b.type = 'button'; b.textContent = text; return b; }
  function link(G, text, href) { var ext = /^https?:/.test(href); return '<a href="' + G.esc(G.url(href)) + '"' + (ext ? ' target="_blank" rel="noopener"' : '') + '>' + G.esc(text) + '</a>'; }
  function finish(G, root, close, win, title, html, links) {
    root.innerHTML = '';
    root.appendChild(el('p', 'lg-kicker', win ? 'Well done' : 'Nearly'));
    var h = el('h2', null, G.esc(title)); h.setAttribute('tabindex', '-1'); root.appendChild(h);
    root.appendChild(el('div', 'lg-card-body', html));
    if (links && links.length) root.appendChild(el('ul', 'lg-links', links.map(function (l) { return '<li>' + link(G, l.text, l.href) + '</li>'; }).join('')));
    var foot = el('p', 'lg-card-foot');
    var b = btn(win ? 'Back to the game' : 'Back to the game (try again later)');
    b.addEventListener('click', function () { close({ win: win }); });
    foot.appendChild(b); root.appendChild(foot);
    h.focus({ preventScroll: true });
  }

  var games = {};

  /* =========================================================
     1. Tone detective (Library): same words, different voices
     ========================================================= */
  games.tone = function (root, close, G) {
    var ROUNDS = [
      { text: 'We remain confident in our full year guidance.', cue: 'pitch',
        explain: 'The nervous voice sat higher and rose at the end of the sentence, as if asking a question. The words were identical.' },
      { text: 'Demand in the second half has been very strong.', cue: 'pause',
        explain: 'The nervous voice hesitated: long gaps before key words, and an "um" in the middle. The transcript would never show it.' },
      { text: 'There is no change to our dividend policy.', cue: 'shake',
        explain: 'The nervous voice wobbled. Pitch jitter and a quieter, shakier delivery are the kind of cues a voice model can pick up.' }
    ];
    var round = 0, score = 0, raf = 0, actx = null, playing = false;
    var nervousSide;

    function build(cue, nervous) {
      var words = ROUNDS[round].text.replace(/[.]/g, '').split(' ');
      var segs = [], t = 0, base = nervous ? 165 : 128;
      if (cue === 'pitch' && nervous) base = 185;
      for (var i = 0; i < words.length; i++) {
        var w = words[i], last = i === words.length - 1;
        var dur = 0.14 + Math.min(0.22, w.length * 0.028);
        var f0 = base + Math.sin(i * 1.7) * 12, f1 = f0 - 6;
        var gap = 0.05, vib = 0, vol = 0.16;
        if (!nervous && last) { f0 = base - 4; f1 = base - 30; dur += 0.08; }
        if (nervous && cue === 'pitch') { f0 += (i % 2 ? 26 : -8); f1 = f0 + 10; if (last) { f0 = base + 10; f1 = base + 70; dur += 0.1; } }
        if (nervous && cue === 'pause') { if (i === 3 || i === words.length - 2) gap = 0.55; if (i === 2) { segs.push({ w: 'um', t: t + dur + 0.1, d: 0.42, f0: base - 10, f1: base - 14, vib: 0, vol: 0.12, um: true }); t += 0.62; } }
        if (nervous && cue === 'shake') { vib = 14; vol = 0.1; dur *= 1.05; if (last) { f1 = f0 - 4; } }
        if (!nervous && cue === 'shake' && last) { f1 = base - 26; }
        segs.push({ w: w, t: t, d: dur, f0: f0, f1: f1, vib: vib, vol: vol });
        t += dur + gap;
      }
      return { segs: segs, total: t + 0.2 };
    }

    function render() {
      var R0 = ROUNDS[round];
      nervousSide = Math.random() < 0.5 ? 'A' : 'B';
      var clips = { A: build(R0.cue, nervousSide === 'A'), B: build(R0.cue, nervousSide === 'B') };
      root.innerHTML = '';
      root.appendChild(el('p', 'lg-kicker', 'Call Archive · Round ' + (round + 1) + ' of 3'));
      var h = el('h2', null, 'Who is hiding bad news?'); root.appendChild(h);
      root.appendChild(el('p', null, 'Two finance directors read the <strong>exact same sentence</strong> on an earnings call. One of them knows the numbers are worse than they are letting on. Listen to both, or watch the pitch line, and pick the nervous one.'));
      root.appendChild(el('blockquote', 'lg-quote', '“' + G.esc(R0.text) + '”'));
      var wrap = el('div', 'lg-tone');
      ['A', 'B'].forEach(function (side) {
        var box = el('div', 'lg-tone-box');
        box.appendChild(el('p', 'lg-tone-name', 'Director ' + side));
        var cv = el('canvas', 'lg-trace'); cv.width = 300; cv.height = 80; cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'Pitch line for director ' + side + '. Press play to draw it.');
        box.appendChild(cv);
        var words = el('p', 'lg-karaoke');
        clips[side].segs.forEach(function (s) { var sp = el('span', s.um ? 'lg-um' : null, G.esc(s.w)); words.appendChild(sp); words.appendChild(document.createTextNode(' ')); });
        box.appendChild(words);
        var row = el('p', 'lg-row');
        var play = btn('▶ Play director ' + side, 'lg-btn-ghost');
        var choose = btn('Director ' + side + ' is nervous');
        play.addEventListener('click', function () { playClip(clips[side], cv, words, side); });
        choose.addEventListener('click', function () { answer(side); });
        row.appendChild(play); row.appendChild(choose); box.appendChild(row);
        wrap.appendChild(box);
        drawTrace(cv, clips[side], 0);
        box._cv = cv; box._clip = clips[side]; box._side = side;
      });
      root.appendChild(wrap);
      root.appendChild(el('p', 'lg-small', 'No sound? The pitch line tells the same story, and the words highlight as they are spoken. Gaps in the line are pauses.'));
      h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true });
    }

    function freqAt(clip, t) {
      for (var i = 0; i < clip.segs.length; i++) {
        var s = clip.segs[i];
        if (t >= s.t && t <= s.t + s.d) { var k = (t - s.t) / s.d; return s.f0 + (s.f1 - s.f0) * k + Math.sin(t * 38) * s.vib; }
      }
      return null;
    }
    function drawTrace(cv, clip, upto, side) {
      var g = cv.getContext('2d');
      g.fillStyle = '#0f2a2e'; g.fillRect(0, 0, cv.width, cv.height);
      g.fillStyle = '#1f6f66';
      for (var y = 10; y < cv.height; y += 20) g.fillRect(0, y, cv.width, 1);
      g.fillStyle = '#59f0c8';
      var prev = null;
      for (var x = 0; x < cv.width; x++) {
        var t = x / cv.width * clip.total;
        if (t > upto) break;
        var f = freqAt(clip, t);
        if (f === null) { prev = null; continue; }
        var yy = cv.height - (f - 70) / 200 * cv.height;
        g.fillRect(x, Math.round(yy), 2, 2);
        if (prev !== null && Math.abs(prev - yy) > 2) { var a = Math.min(prev, yy), b = Math.max(prev, yy); g.fillRect(x, Math.round(a), 1, Math.round(b - a)); }
        prev = yy;
      }
      g.fillStyle = 'rgba(244,246,243,0.6)'; g.font = '10px monospace'; g.fillText('high', 4, 12); g.fillText('low', 4, cv.height - 4);
    }
    function playClip(clip, cv, wordsEl, side) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!actx && AC) actx = new AC();
      if (actx && actx.state === 'suspended') actx.resume();
      cancelAnimationFrame(raf);
      var start = actx ? actx.currentTime + 0.05 : performance.now() / 1000;
      if (actx) clip.segs.forEach(function (s) {
        var o = actx.createOscillator(), f = actx.createBiquadFilter(), v = actx.createGain();
        o.type = 'sawtooth'; f.type = 'lowpass'; f.frequency.value = s.um ? 700 : 1100; f.Q.value = 3;
        var t0 = start + s.t;
        o.frequency.setValueAtTime(s.f0, t0); o.frequency.linearRampToValueAtTime(s.f1, t0 + s.d);
        if (s.vib) { var lfo = actx.createOscillator(), lg = actx.createGain(); lfo.frequency.value = 6.5; lg.gain.value = s.vib; lfo.connect(lg); lg.connect(o.frequency); lfo.start(t0); lfo.stop(t0 + s.d + 0.05); }
        v.gain.setValueAtTime(0.0001, t0); v.gain.exponentialRampToValueAtTime(s.vol, t0 + 0.03); v.gain.setValueAtTime(s.vol, t0 + s.d - 0.04); v.gain.exponentialRampToValueAtTime(0.0001, t0 + s.d);
        o.connect(f); f.connect(v); v.connect(actx.destination); o.start(t0); o.stop(t0 + s.d + 0.05);
      });
      var spans = wordsEl.querySelectorAll('span');
      (function tick() {
        var nowT = (actx ? actx.currentTime : performance.now() / 1000) - start;
        drawTrace(cv, clip, nowT);
        clip.segs.forEach(function (s, i) { spans[i].classList.toggle('lg-on', nowT >= s.t && nowT <= s.t + s.d + 0.04); });
        if (nowT < clip.total) raf = requestAnimationFrame(tick);
        else { drawTrace(cv, clip, clip.total); spans.forEach(function (sp) { sp.classList.remove('lg-on'); }); }
      })();
    }
    function answer(side) {
      cancelAnimationFrame(raf);
      var ok = side === nervousSide;
      if (ok) score++;
      G.sfx(ok ? 'pickup' : 'nope');
      root.innerHTML = '';
      root.appendChild(el('p', 'lg-kicker', 'Round ' + (round + 1) + ' of 3'));
      var h = el('h2', null, ok ? 'Correct: director ' + nervousSide + ' was nervous' : 'Not this time: it was director ' + nervousSide); h.setAttribute('tabindex', '-1');
      root.appendChild(h);
      root.appendChild(el('p', null, G.esc(ROUNDS[round].explain)));
      var foot = el('p', 'lg-card-foot');
      var next = btn(round < 2 ? 'Next recording' : 'See how you did');
      next.addEventListener('click', function () { round++; if (round < 3) render(); else done(); });
      foot.appendChild(next); root.appendChild(foot);
      h.focus({ preventScroll: true });
    }
    function done() {
      var win = score >= 2;
      finish(G, root, close, win, 'You spotted ' + score + ' of 3 nervous voices',
        '<p>A transcript treats all three pairs as identical. The voice does not. That is the idea behind <strong>multimodal</strong> sentiment analysis: combine what managers say with how they say it, so that pitch, tone and hesitancy can be measured alongside the words.</p>' +
        '<p>Todd, Bowden, Cummins and Su (2025) built a multimodal sentiment classifier for financial decision making, published in the <cite>International Review of Financial Analysis</cite>. The work is now being developed for commercial use.</p>' +
        '<p class="lg-small">These recordings are synthesised for the game. Real earnings calls are messier, which is why the models are interesting.</p>' + (win ? '' : '<p>Two out of three wins the stamp. Have another listen.</p>'),
        [{ text: 'Read the paper (IRFA, 2025)', href: 'https://doi.org/10.1016/j.irfa.2025.104322' }, { text: 'Text and voice research', href: '/research/' }, { text: 'Commercialisation', href: '/knowledge-exchange/#commercialisation' }]);
    }
    render();
    return function () { cancelAnimationFrame(raf); if (actx && actx.close) actx.close(); };
  };

  /* =========================================================
     2. Plume patrol (Roof): satellites versus greenwashing
     ========================================================= */
  games.plume = function (root, close, G) {
    var MW = 320, MH = 200, SCANS = 6, R = 40;
    var plats = [], scans = [], scansLeft = SCANS, raf = 0, ended = false, wind = { x: 1, y: -0.35 };
    /* coast: a jagged line on the left */
    var coast = []; (function () { var x = 46; for (var y = 0; y <= MH; y += 4) { x += (Math.random() - 0.5) * 6; x = Math.max(30, Math.min(64, x)); coast.push(x); } })();
    var names = 'ALBA BRAE CLAIR DUNLIN EIDER FULMAR GANNET HERON ISLAY JURA KITTI LOMOND MAGNUS NESS'.split(' ');
    (function place() {
      var tries = 0;
      while (plats.length < 14 && tries++ < 2000) {
        var p = { x: 90 + Math.random() * 215, y: 16 + Math.random() * 170 };
        if (plats.every(function (q) { return Math.hypot(q.x - p.x, q.y - p.y) > 26; })) plats.push(p);
      }
      var dirty = shuffle(plats.map(function (_, i) { return i; })).slice(0, 4);
      plats.forEach(function (p, i) { p.name = names[i]; p.dirty = dirty.indexOf(i) >= 0; p.flag = false; p.seen = false; });
    })();

    root.innerHTML = '';
    root.appendChild(el('p', 'lg-kicker', 'Ground station · Plume patrol'));
    var h = el('h2', null, 'Catch the greenwasher'); root.appendChild(h);
    root.appendChild(el('p', null, '<strong>NorthStar Offshore</strong> (a made-up company) says: <em>“All 14 of our North Sea platforms have ended routine flaring.”</em> Four of them have not. Use satellite passes to look for nitrogen dioxide plumes, then flag the platforms that are still polluting.'));
    var stat = el('p', 'lg-plume-stat'); root.appendChild(stat);
    var cv = el('canvas', 'lg-seamap'); cv.width = MW; cv.height = MH; cv.tabIndex = 0;
    cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'Map of the North Sea with 14 platforms. Use the platform buttons below if you are using a keyboard.');
    root.appendChild(cv);
    root.appendChild(el('p', 'lg-small', 'Click open sea to <strong>scan</strong> (a circle around where you click). Click a platform to <strong>flag</strong> or unflag it. Plumes drift with the wind.'));
    var det = el('details', 'lg-kbd'); det.appendChild(el('summary', null, 'Keyboard and screen reader controls'));
    var list = el('ul', 'lg-plat-list'); det.appendChild(list); root.appendChild(det);
    var foot = el('p', 'lg-card-foot'); var sub = btn('Submit report to the regulator'); foot.appendChild(sub); root.appendChild(foot);

    function status() {
      var flagged = plats.filter(function (p) { return p.flag; }).length;
      stat.textContent = 'Satellite passes left: ' + scansLeft + ' of ' + SCANS + ' · Platforms flagged: ' + flagged;
    }
    function buildList() {
      list.innerHTML = '';
      plats.forEach(function (p, i) {
        var li = el('li');
        var info = el('span', null, p.name + ': ' + (p.seen ? (p.dirty ? 'plume seen' : 'looks clean') : 'not scanned'));
        var s = btn('Scan here', 'lg-btn-ghost lg-btn-s'); s.disabled = scansLeft <= 0 || ended;
        var f = btn(p.flag ? 'Unflag' : 'Flag', 'lg-btn-s'); f.setAttribute('aria-pressed', p.flag ? 'true' : 'false'); f.disabled = ended;
        s.addEventListener('click', function () { scan(p.x + 4, p.y - 4); buildList(); });
        f.addEventListener('click', function () { p.flag = !p.flag; G.sfx('blip'); status(); buildList(); list.querySelectorAll('li')[i].querySelectorAll('button')[1].focus(); });
        li.appendChild(info); li.appendChild(s); li.appendChild(f); list.appendChild(li);
      });
    }
    function scan(x, y) {
      if (scansLeft <= 0 || ended) return;
      scansLeft--; scans.push({ x: x, y: y, t: performance.now() });
      plats.forEach(function (p) { if (Math.hypot(p.x - x, p.y - y) < R) p.seen = true; });
      G.sfx('blip'); status();
    }
    function inScan(x, y) { return scans.some(function (s) { return Math.hypot(s.x - x, s.y - y) < R; }); }
    cv.addEventListener('pointerdown', function (ev) {
      if (ended) return;
      var r = cv.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width * MW, y = (ev.clientY - r.top) / r.height * MH;
      var hit = plats.filter(function (p) { return Math.hypot(p.x - x, p.y - y) < 9; })[0];
      if (hit) { hit.flag = !hit.flag; G.sfx('blip'); status(); buildList(); return; }
      if (x < 70) return;
      scan(x, y); buildList();
    });
    var rnd = A.rng(42), puffs = [];
    for (var i = 0; i < 200; i++) puffs.push({ k: rnd(), o: rnd() * 6.28, s: 0.5 + rnd() });
    function draw(t) {
      var g = cv.getContext('2d');
      g.imageSmoothingEnabled = false;
      A.R(g, '#123a5a', 0, 0, MW, MH);
      A.D4(g, '#174a70', 0, 0, MW, MH);
      /* waves */
      g.fillStyle = '#2a6390';
      for (var w = 0; w < 30; w++) { var wx = (w * 53 + t / 80) % MW, wy = (w * 37) % MH; g.fillRect(wx | 0, wy, 3, 1); }
      /* coast */
      for (var k = 0; k < coast.length; k++) { A.R(g, '#3f6b3a', 0, k * 4, coast[k], 4); A.R(g, '#c8b47a', coast[k] - 2, k * 4, 2, 4); }
      A.Text(g, '#d9e8c9', 'SCOTLAND', 4, 60);
      /* scan circles */
      scans.forEach(function (s) {
        var age = (t - s.t) / 600;
        g.fillStyle = 'rgba(89,240,200,0.10)';
        for (var yy = -R; yy <= R; yy++) { var ww = Math.sqrt(R * R - yy * yy); g.fillRect(s.x - ww, s.y + yy, ww * 2, 1); }
        if (age < 1) { g.strokeStyle = 'rgba(89,240,200,' + (1 - age) + ')'; g.beginPath(); g.arc(s.x, s.y, R * age, 0, 6.28); g.stroke(); }
      });
      /* plumes, visible where scanned (or everywhere after the report) */
      plats.forEach(function (p) {
        if (!p.dirty) return;
        for (var i = 0; i < 70; i++) {
          var pf = puffs[(i * 3 + p.name.length) % puffs.length];
          var life = ((t / 1000) * pf.s * 0.4 + pf.k) % 1;
          var px = p.x + wind.x * life * 34 + Math.sin(pf.o + t / 700) * 4 * life;
          var py = p.y + wind.y * life * 34 + Math.cos(pf.o + t / 900) * 5 * life;
          if (!ended && !inScan(px, py)) continue;
          var a = 0.75 * (1 - life);
          g.fillStyle = life < 0.3 ? 'rgba(255,90,60,' + a + ')' : life < 0.6 ? 'rgba(255,160,60,' + a + ')' : 'rgba(255,220,120,' + a + ')';
          var sz = 2 + Math.floor(life * 3);
          g.fillRect(px | 0, py | 0, sz, sz);
        }
      });
      /* platforms */
      plats.forEach(function (p) {
        A.R(g, C.ink, p.x - 3, p.y - 3, 7, 7); A.R(g, C.greyL, p.x - 2, p.y - 2, 5, 5); A.R(g, C.greyD, p.x, p.y - 6, 1, 4);
        if (p.seen && !p.dirty && !ended) A.P(g, '#7dff9a', p.x + 4, p.y - 4);
        if (p.flag) { A.R(g, C.ink, p.x + 3, p.y - 12, 1, 9); A.R(g, '#ff4040', p.x + 4, p.y - 12, 5, 4); }
        if (ended) { g.strokeStyle = p.dirty ? '#ff4040' : '#7dff9a'; g.strokeRect(p.x - 6.5, p.y - 6.5, 13, 13); }
        A.Text(g, 'rgba(244,246,243,0.75)', p.name.slice(0, 3), p.x - 5, p.y + 6);
      });
      /* wind arrow */
      A.Text(g, C.paper, 'WIND', 270, 186); A.Line(g, C.paper, 290, 190, 304, 185); A.P(g, C.paper, 303, 187); A.P(g, C.paper, 302, 184);
      raf = requestAnimationFrame(draw);
    }
    sub.addEventListener('click', function () {
      if (ended) return;
      ended = true;
      var caught = plats.filter(function (p) { return p.dirty && p.flag; }).length;
      var wrong = plats.filter(function (p) { return !p.dirty && p.flag; }).length;
      var win = caught >= 3 && wrong <= 1;
      G.sfx(win ? 'stamp' : 'nope');
      status(); buildList();
      var res = el('div', 'lg-plume-res');
      res.innerHTML = '<h3>' + (win ? 'Report accepted.' : 'The regulator wants more evidence.') + '</h3><p>You caught <strong>' + caught + ' of 4</strong> polluting platforms' + (wrong ? ' and wrongly flagged ' + wrong + ' clean one' + (wrong > 1 ? 's' : '') : '') + '. The map now shows the truth: red boxes were still flaring.</p>';
      foot.innerHTML = '';
      var b = btn('What is this based on?');
      b.addEventListener('click', function () {
        cancelAnimationFrame(raf);
        finish(G, root, close, win, win ? 'Greenwasher caught from orbit' : 'The plumes got away this time',
          '<p>This is a toy, but the idea is real. Satellites measure nitrogen dioxide in the air, and a plume drifting downwind from an offshore platform is hard to explain away.</p>' +
          '<p>One Financial Regulation Innovation Lab study tracked <strong>seven years of nitrogen dioxide readings over more than 200 platforms</strong> in UK North Sea waters. With Callala Ltd and UK Space Agency funding, the team is developing PEEPS, a satellite-based environmental performance rating for offshore assets.</p>' +
          '<p>For investors and regulators it means checking what firms claim against what can be seen from space.</p>' + (win ? '' : '<p>Catch at least three of the four, with no more than one false alarm, to win the stamp.</p>'),
          [{ text: 'Earth observation research', href: '/research/' }, { text: 'A taxonomy of earth observation data for sustainable finance (2024)', href: 'https://strathprints.strath.ac.uk/87684/' }, { text: 'Industry partnerships', href: '/knowledge-exchange/#partnerships' }]);
      });
      foot.appendChild(b);
      root.insertBefore(res, foot);
      b.focus();
    });
    status(); buildList();
    raf = requestAnimationFrame(draw);
    h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true });
    return function () { cancelAnimationFrame(raf); };
  };

  /* =========================================================
     3. Spot the dodgy data (AG443)
     ========================================================= */
  games.dodgydata = function (root, close, G) {
    var cols = ['Firm', 'Year', 'Revenue (£m)', 'Total assets (£m)', 'Employees'];
    var rows = [
      ['Clydeside Widgets', '2023', '412.6', '980.1', '2,310'],
      ['Kelvin Analytics', '2023', '88.2', '140.9', '415'],
      ['Tay Textiles', '2023', '-57.3', '210.4', '1,020', { bad: 2, why: 'Negative revenue. Revenue cannot be below zero: this is probably a loss typed into the wrong column, or a sign error.' }],
      ['Forth Ferries', '2031', '133.0', '402.7', '860', { bad: 1, why: 'The year 2031 has not happened yet. A typo for 2021 or 2023? Either way it would wreck a time-series.' }],
      ['Kelvin Analytics', '2023', '88.2', '140.9', '415', { bad: 'row', why: 'A duplicate row. Kelvin Analytics 2023 appears twice, so it would be counted twice in every average.' }],
      ['Lomond Leisure', '2023', '64.9', '120.0', '700'],
      ['Ness Energy', '2023', '3,412,000', '5,870.2', '3,900', { bad: 2, why: 'Units error. Every other revenue is in £ millions; this one is in pounds. It is a million times too big and would dominate any regression.' }],
      ['Arran Bakeries', '2023', '21.7', '35.4', '310']
    ];
    var found = 0, misses = 0, total = 4;
    root.innerHTML = '';
    root.appendChild(el('p', 'lg-kicker', 'AG443 taster'));
    var h = el('h2', null, 'Spot the dodgy data'); root.appendChild(h);
    root.appendChild(el('p', null, 'Before you run a single regression, you check the data. This made-up extract has <strong>four problems</strong>. Click the cells that are wrong.'));
    var stat = el('p', 'lg-plume-stat', 'Found 0 of 4'); stat.setAttribute('aria-live', 'polite'); root.appendChild(stat);
    var tw = el('div', 'lg-table-wrap'); var tb = el('table', 'lg-table');
    tb.innerHTML = '<thead><tr>' + cols.map(function (c) { return '<th scope="col">' + c + '</th>'; }).join('') + '</tr></thead>';
    var body = el('tbody');
    var fb = el('p', 'lg-feedback'); fb.setAttribute('aria-live', 'polite');
    rows.forEach(function (r, ri) {
      var tr = el('tr'); var meta = r[5];
      for (var ci = 0; ci < 5; ci++) {
        var td = el('td'); var b = el('button', 'lg-cell', G.esc(r[ci])); b.type = 'button';
        b.setAttribute('aria-label', cols[ci] + ' ' + r[ci] + ', row ' + (ri + 1));
        (function (ri, ci, b, meta) {
          b.addEventListener('click', function () {
            if (b.disabled) return;
            var hit = meta && (meta.bad === 'row' || meta.bad === ci);
            if (hit && !meta.done) {
              meta.done = true; found++;
              tr.classList.add(meta.bad === 'row' ? 'lg-badrow' : 'lg-x');
              if (meta.bad !== 'row') b.classList.add('lg-bad');
              tr.querySelectorAll('button').forEach(function (x) { x.disabled = true; });
              fb.textContent = '✓ ' + meta.why; fb.className = 'lg-feedback lg-good';
              G.sfx('pickup');
            } else {
              misses++; b.classList.add('lg-shake'); setTimeout(function () { b.classList.remove('lg-shake'); }, 400);
              fb.textContent = 'That one looks fine to me. Check the units, the dates and whether anything repeats.'; fb.className = 'lg-feedback';
              G.sfx('nope');
            }
            stat.textContent = 'Found ' + found + ' of ' + total + (misses ? ' · false alarms: ' + misses : '');
            if (found === total) setTimeout(done, 900);
          });
        })(ri, ci, b, meta);
        td.appendChild(b); tr.appendChild(td);
      }
      body.appendChild(tr);
    });
    tb.appendChild(body); tw.appendChild(tb); root.appendChild(tw); root.appendChild(fb);
    var giveUp = btn('I give up, show me', 'lg-btn-ghost'); var gf = el('p', 'lg-card-foot'); gf.appendChild(giveUp); root.appendChild(gf);
    giveUp.addEventListener('click', function () { done(true); });
    function done(gaveUp) {
      var win = !gaveUp && found === total;
      finish(G, root, close, win, win ? 'Data cleaned' + (misses ? '' : ', first time') : 'Here is what was wrong',
        '<ul>' + rows.filter(function (r) { return r[5]; }).map(function (r) { return '<li><strong>' + G.esc(r[0]) + ':</strong> ' + G.esc(r[5].why) + '</li>'; }).join('') + '</ul>' +
        '<p>AG443 builds exactly this habit: working with both structured financial data and unstructured text, and questioning it before you trust it. Real datasets are bigger, so you learn to find these problems with code, not by eye.</p>',
        [{ text: 'AG443 on the teaching page', href: '/teaching/#modules' }]);
    }
    h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true });
    return null;
  };

  /* =========================================================
     4. Fintech time machine (AG945)
     ========================================================= */
  games.timeline = function (root, close, G) {
    var EVENTS = [
      { y: 1967, t: 'The first cash machine opens, in Enfield, north London', why: 'Self-service banking begins.' },
      { y: 1973, t: 'Banks set up SWIFT to send payment messages to each other', why: 'Still the plumbing of cross-border payments.' },
      { y: 2007, t: 'M-Pesa mobile money launches in Kenya', why: 'Payments by text message reach millions without bank accounts.' },
      { y: 2008, t: 'The Bitcoin white paper is published', why: 'The start of crypto-assets, and a lot of AG945 debates.' },
      { y: 2018, t: 'Open Banking goes live in the UK', why: 'Customers can share bank data with other firms through secure APIs.' },
      { y: 2022, t: 'ChatGPT is released to the public', why: 'Generative AI arrives in every bank\'s strategy deck.' }
    ];
    var order = shuffle(EVENTS), next = 0, misses = 0;
    root.innerHTML = '';
    root.appendChild(el('p', 'lg-kicker', 'AG945 taster'));
    var h = el('h2', null, 'Fintech time machine'); root.appendChild(h);
    root.appendChild(el('p', null, 'Six moments that changed financial services. Click them in order, <strong>oldest first</strong>.'));
    var line = el('ol', 'lg-timeline'); root.appendChild(line);
    var fb = el('p', 'lg-feedback'); fb.setAttribute('aria-live', 'polite'); root.appendChild(fb);
    var grid = el('div', 'lg-cards');
    order.forEach(function (e) {
      var b = el('button', 'lg-tcard', G.esc(e.t)); b.type = 'button';
      b.addEventListener('click', function () {
        if (e === EVENTS[next]) {
          next++; b.remove();
          var li = el('li', null, '<strong>' + e.y + '</strong> ' + G.esc(e.t)); line.appendChild(li);
          fb.textContent = e.y + ': ' + e.why; fb.className = 'lg-feedback lg-good';
          G.sfx('pickup');
          if (next === EVENTS.length) setTimeout(done, 1100);
          else { var f = grid.querySelector('button'); if (f) f.focus(); }
        } else {
          misses++; b.classList.add('lg-shake'); setTimeout(function () { b.classList.remove('lg-shake'); }, 400);
          fb.textContent = 'Not yet. Something else came before that.'; fb.className = 'lg-feedback';
          G.sfx('nope');
        }
      });
      grid.appendChild(b);
    });
    root.appendChild(grid);
    function done() {
      var win = misses <= 3;
      finish(G, root, close, win, misses === 0 ? 'Perfect timeline' : 'Timeline complete (' + misses + ' wrong guess' + (misses === 1 ? '' : 'es') + ')',
        '<p>AG945 picks up where this timeline ends. Each week takes one area, such as AI, natural language processing, open banking, crypto-assets or RegTech, and asks how it works, who is using it and what can go wrong. Students help choose the topics before the schedule is fixed.</p>' + (win ? '' : '<p>Three wrong guesses or fewer wins the stamp. Give it another go.</p>'),
        [{ text: 'AG945 on the teaching page', href: '/teaching/#modules' }, { text: 'MSc Financial Technology at Strathclyde', href: 'https://www.strath.ac.uk/courses/postgraduatetaught/financialtechnology/' }]);
    }
    h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true });
    return null;
  };

  /* =========================================================
     5. Fool the dictionary (AG952 / AG983)
     ========================================================= */
  var POS = 'able achieve achieved achievement achieving advantage attractive benefit benefits best better boost breakthrough confident delighted efficient enhance enhanced excellent exceptional excited favourable gain gains good great greater happy improve improved improvement improving innovative opportunities opportunity optimistic outperform pleased positive profitable profitability progress rebound stable strength strong stronger strongest succeed success successful superior growth';
  var NEG = 'adverse bankruptcy challenge challenges challenging closure concern concerns crisis decline declined declining decrease decreased default deficit delay delayed deteriorate difficult difficulties disappointed disappointing downturn fail failed failure fraud impairment lawsuit layoffs litigation loss losses negative penalty poor problem problems recall restructuring shortfall slowdown terminated weak weaker weakness worse worst writedown';
  var NOTS = 'not no never without cannot isnt wasnt arent werent didnt doesnt dont wont couldnt hasnt havent hadnt neither nor';
  function set(s) { var o = Object.create(null); s.split(' ').forEach(function (w) { o[w] = 1; }); return o; }
  var SP = set(POS), SN = set(NEG), ST = set(NOTS);
  function dscore(text) {
    var parts = text.split(/([A-Za-z’']+)/), out = [], pos = 0, neg = 0, recent = [], trick = false;
    for (var i = 0; i < parts.length; i++) {
      var raw = parts[i];
      if (i % 2 === 0) { out.push({ t: raw }); continue; }
      var w = raw.toLowerCase().replace(/[’']/g, ''), tag = null;
      if (SP[w]) { tag = 'pos'; pos++; if (recent.some(function (r) { return ST[r]; })) trick = true; }
      else if (SN[w]) { tag = 'neg'; neg++; }
      else if (ST[w]) tag = 'not';
      out.push({ t: raw, tag: tag });
      recent.push(w); if (recent.length > 3) recent.shift();
    }
    var tone = pos + neg ? (pos - neg) / (pos + neg) : 0;
    return { pos: pos, neg: neg, tone: tone, tokens: out, trick: trick, verdict: tone > 0.15 ? 'Upbeat' : tone < -0.15 ? 'Gloomy' : 'Neutral' };
  }
  function hl(G, r) { return r.tokens.map(function (k) { return k.tag ? '<mark class="lg-w-' + k.tag + '">' + G.esc(k.t) + '</mark>' : G.esc(k.t); }).join(''); }
  games.dictionary = function (root, close, G) {
    var Q = 'Sales did not improve and we were not able to achieve our strong targets.';
    function stage1() {
      root.innerHTML = '';
      root.appendChild(el('p', 'lg-kicker', 'AG952 / AG983 taster · Part 1 of 2'));
      var h = el('h2', null, 'Fool the dictionary'); root.appendChild(h);
      root.appendChild(el('p', null, 'A dictionary model scores text by counting words from lists: positive words, negative words. No understanding, just counting. How does it score this sentence from an earnings call?'));
      root.appendChild(el('blockquote', 'lg-quote', '“' + G.esc(Q) + '”'));
      var row = el('p', 'lg-row');
      ['Upbeat', 'Neutral', 'Gloomy'].forEach(function (v) {
        var b = btn(v, 'lg-btn-ghost'); row.appendChild(b);
        b.addEventListener('click', function () { reveal(v); });
      });
      root.appendChild(row);
      h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true });
    }
    function reveal(guess) {
      var r = dscore(Q);
      var ok = guess === r.verdict;
      G.sfx(ok ? 'pickup' : 'nope');
      root.innerHTML = '';
      root.appendChild(el('p', 'lg-kicker', 'Part 1 of 2'));
      var h = el('h2', null, ok ? 'Right: the dictionary says Upbeat' : 'Surprise: the dictionary says Upbeat'); root.appendChild(h);
      root.appendChild(el('blockquote', 'lg-quote lg-hl', hl(G, r)));
      root.appendChild(el('p', null, 'It counts <mark class="lg-w-pos">improve</mark>, <mark class="lg-w-pos">able</mark>, <mark class="lg-w-pos">achieve</mark> and <mark class="lg-w-pos">strong</mark> as positive and ignores the <mark class="lg-w-not">not</mark>s. Terrible news, upbeat score.'));
      var f = el('p', 'lg-card-foot'); var b = btn('Now you fool it'); f.appendChild(b); root.appendChild(f);
      b.addEventListener('click', stage2);
      h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true });
    }
    function stage2() {
      root.innerHTML = '';
      root.appendChild(el('p', 'lg-kicker', 'Part 2 of 2'));
      var h = el('h2', null, 'Write bad news that scores as good news'); root.appendChild(h);
      root.appendChild(el('p', null, 'Write a sentence a finance director might say that is clearly <strong>bad news</strong>, but that the dictionary scores as <strong>Upbeat</strong>.'));
      var lab = el('label', 'lg-label', 'Your sentence'); lab.setAttribute('for', 'lg-dict-in');
      var ta = el('textarea', 'lg-input'); ta.id = 'lg-dict-in'; ta.rows = 2; ta.placeholder = 'e.g. Margins were not as strong as we hoped…';
      root.appendChild(lab); root.appendChild(ta);
      var live = el('div', 'lg-dict-live'); live.setAttribute('aria-live', 'polite'); root.appendChild(live);
      var f = el('p', 'lg-card-foot'); var sub = btn('Submit to the dictionary'); var hint = btn('Hint', 'lg-btn-ghost'); f.appendChild(sub); f.appendChild(hint); root.appendChild(f);
      function upd() {
        var r = dscore(ta.value);
        live.innerHTML = '<p class="lg-quote lg-hl">' + (ta.value ? hl(G, r) : '<span class="lg-small">Start typing…</span>') + '</p><p class="lg-meter"><span>Positive: <strong>' + r.pos + '</strong></span> <span>Negative: <strong>' + r.neg + '</strong></span> <span>Verdict: <strong class="lg-v-' + r.verdict.toLowerCase() + '">' + r.verdict + '</strong></span></p>';
      }
      ta.addEventListener('input', upd); upd();
      hint.addEventListener('click', function () { live.insertAdjacentHTML('beforeend', '<p class="lg-small">Put "not" or "never" just before a positive word like strong, improve or growth, and avoid words like loss or decline.</p>'); });
      sub.addEventListener('click', function () {
        var r = dscore(ta.value);
        if (r.verdict === 'Upbeat' && r.trick) {
          G.sfx('stamp');
          finish(G, root, close, true, 'Fooled it',
            '<blockquote class="lg-quote lg-hl">' + hl(G, r) + '</blockquote><p>The dictionary scored your bad news as upbeat because it does not understand negation. Loughran and McDonald\'s finance dictionary was a big step up from general word lists, and researchers add rules for negation, but the deeper fix is models that read context.</p>' +
            '<p>AG952 and AG983 go from word lists through topic models and document similarity to transformer models, applied to real corporate disclosures such as the risk factors in 10-K filings.</p>',
            [{ text: 'The full AG952 / AG983 taster: more ways to fool it', href: '/teaching/ag952/' }, { text: 'Text-based sentiment analysis in finance: the literature review', href: 'https://pureportal.strath.ac.uk/en/publications/text-based-sentiment-analysis-in-finance-synthesising-the-existin/' }]);
        } else if (r.verdict === 'Upbeat') {
          live.insertAdjacentHTML('beforeend', '<p class="lg-feedback">Upbeat, yes, but is that actually bad news? Use a "not" or "never" to turn a positive word into bad news.</p>');
          G.sfx('nope');
        } else {
          live.insertAdjacentHTML('beforeend', '<p class="lg-feedback">The dictionary says ' + r.verdict + '. You need it to say Upbeat.</p>');
          G.sfx('nope');
        }
      });
      ta.focus();
    }
    stage1();
    return null;
  };

  /* =========================================================
     6. Dee's sticky notes (Boardroom): match problem to research
     ========================================================= */
  games.matcher = function (root, close, G) {
    var STRANDS = {
      ai: 'Responsible AI in financial services',
      space: 'Earth observation and spatial finance',
      text: 'Financial text and voice',
      open: 'Fintech adoption and open finance',
      markets: 'Markets and corporate reporting'
    };
    var NOTES = [
      { q: 'Our lending model has to treat every customer fairly, and we need to explain its decisions to the regulator.', a: 'ai',
        why: 'Fairness and discrimination in lending, and explainable AI for risk and compliance, are core FRIL work. There are white papers on both.', href: '/publications/#reports', ht: 'FRIL white papers' },
      { q: 'Investors want independent proof that our offshore assets are as clean as we say.', a: 'space',
        why: 'Satellite data can check environmental claims from orbit. The PEEPS rating for offshore assets is being built with Callala Ltd.', href: '/research/', ht: 'Earth observation research' },
      { q: 'We want to analyse thousands of earnings calls, and hear how management sound, not just read the transcripts.', a: 'text',
        why: 'Multimodal sentiment analysis combines the transcript with the audio. It is one of three projects in commercialisation.', href: '/knowledge-exchange/#commercialisation', ht: 'Commercialisation' },
      { q: 'Will our customers actually share their bank data with us through open banking?', a: 'open',
        why: 'The "Who shares?" paper found risk aversion, more than credit quality, holds people back. Reassurance beats better rates.', href: '/explore/who-shares/', ht: 'Who lets the lender in? (explainer)' }
    ];
    var i = 0, score = 0, results = [];
    function render() {
      var n = NOTES[i];
      var opts = shuffle([n.a].concat(shuffle(Object.keys(STRANDS).filter(function (k) { return k !== n.a; })).slice(0, 2)));
      root.innerHTML = '';
      root.appendChild(el('p', 'lg-kicker', 'Dee\'s sticky notes · ' + (i + 1) + ' of ' + NOTES.length));
      var h = el('h2', null, 'Which research can help?'); root.appendChild(h);
      root.appendChild(el('blockquote', 'lg-sticky', G.esc(n.q)));
      var row = el('div', 'lg-opts');
      opts.forEach(function (k) {
        var b = btn(STRANDS[k], 'lg-btn-ghost lg-btn-wide'); row.appendChild(b);
        b.addEventListener('click', function () { answer(k); });
      });
      root.appendChild(row);
      h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true });
    }
    function answer(k) {
      var n = NOTES[i], ok = k === n.a;
      if (ok) score++;
      results.push({ n: n, ok: ok });
      G.sfx(ok ? 'pickup' : 'nope');
      root.innerHTML = '';
      root.appendChild(el('p', 'lg-kicker', (i + 1) + ' of ' + NOTES.length));
      var h = el('h2', null, ok ? 'Yes: ' + STRANDS[n.a] : 'Better fit: ' + STRANDS[n.a]); root.appendChild(h);
      root.appendChild(el('p', null, G.esc(n.why) + ' ' + link(G, n.ht, n.href)));
      var f = el('p', 'lg-card-foot'); var b = btn(i < NOTES.length - 1 ? 'Next sticky note' : 'Finish'); f.appendChild(b); root.appendChild(f);
      b.addEventListener('click', function () { i++; if (i < NOTES.length) render(); else done(); });
      h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true });
    }
    function done() {
      var win = score >= 3;
      finish(G, root, close, win, score + ' of 4 problems matched',
        '<p>Dee\'s problems are typical of what lands in James\'s inbox. Ways to work together include applied projects and innovation calls through the Financial Regulation Innovation Lab, Knowledge Transfer Partnerships, funded PhD studentships, commercialisation and licensing, and talks or workshops for your team.</p>' + (win ? '' : '<p>Match three of the four to win the stamp.</p>'),
        [{ text: 'Knowledge exchange and commercialisation', href: '/knowledge-exchange/' }, { text: 'Email James', href: 'mailto:' + (G.data.email || '') }]);
    }
    render();
    return null;
  };

  window.LedgerGames = games;
})();
