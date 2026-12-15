/* Out of Office Hours: mini-games.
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
    if (G.track && G.currentGame) G.track('game-' + G.currentGame + (win ? '-win' : '-tried'), 'Mini-game ' + G.currentGame + (win ? ' won' : ' tried'));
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
    var round = 0, score = 0, raf = 0, actx = null, playing = false, answered = -1;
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
      if (answered === round) return; answered = round;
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
      next.addEventListener('click', function () { if (next.disabled) return; next.disabled = true; round++; if (round < ROUNDS.length) render(); else done(); });
      foot.appendChild(next); root.appendChild(foot);
      h.focus({ preventScroll: true });
    }
    function done() {
      var win = score >= 2;
      finish(G, root, close, win, 'You spotted ' + score + ' of ' + ROUNDS.length + ' nervous voices',
        '<p>A transcript treats all three pairs as identical. The voice does not. That is the idea behind <strong>multimodal</strong> sentiment analysis: combine what managers say with how they say it, so that pitch, tone and hesitancy can be measured alongside the words.</p>' +
        '<p>Todd, Bowden, Cummins and Su (2025) built a multimodal sentiment classifier for financial decision making, published in the <cite>International Review of Financial Analysis</cite>.</p>' +
        '<p>Want to hear what a machine makes of <em>your</em> voice? Try the microphone on the gramophone.</p>' +
        '<p class="lg-small">These recordings are synthesised for the game. Real earnings calls are messier, which is why the models are interesting.</p>' + (win ? '' : '<p>Two out of three wins the stamp. Have another listen.</p>'),
        [{ text: 'Read the paper (IRFA, 2025)', href: 'https://doi.org/10.1016/j.irfa.2025.104322' }, { text: 'Applied multimodal AI research', href: '/research/' }, { text: 'Watch the Pitch Perfect? talk', href: '/talks/pitch-perfect/' }]);
    }
    render();
    return function () { cancelAnimationFrame(raf); if (actx && actx.close) actx.close(); };
  };

  /* =========================================================
     2. Plume patrol (Roof): who is still polluting, and who owns them?
     ========================================================= */
  games.plume = function (root, close, G) {
    var MW = 320, MH = 200, SCANS = 6, R = 40, NPRIV = 6, NPUB = 8;
    var plats = [], scans = [], scansLeft = SCANS, raf = 0, ended = false, wind = { x: 1, y: -0.35 };
    var coast = []; (function () { var x = 46; for (var y = 0; y <= MH; y += 4) { x += (Math.random() - 0.5) * 6; x = Math.max(30, Math.min(64, x)); coast.push(x); } })();
    var names = 'ALBA BRAE CLAIR DUNLIN EIDER FULMAR GANNET HERON ISLAY JURA KITTI LOMOND MAGNUS NESS'.split(' ');
    (function place() {
      var tries = 0;
      while (plats.length < NPRIV + NPUB && tries++ < 3000) {
        var p = { x: 90 + Math.random() * 215, y: 16 + Math.random() * 170 };
        if (plats.every(function (q) { return Math.hypot(q.x - p.x, q.y - p.y) > 26; })) plats.push(p);
      }
      var idx = shuffle(plats.map(function (_, i) { return i; }));
      var priv = idx.slice(0, NPRIV), pub = idx.slice(NPRIV);
      /* as in the research: privately owned platforms are the bigger emitters */
      var dirty = shuffle(priv).slice(0, 3).concat(shuffle(pub).slice(0, 1));
      plats.forEach(function (p, i) { p.name = names[i]; p.priv = priv.indexOf(i) >= 0; p.dirty = dirty.indexOf(i) >= 0; p.flag = false; p.seen = false; });
    })();

    root.innerHTML = '';
    root.appendChild(el('p', 'lg-kicker', 'Ground station · Plume patrol'));
    var h = el('h2', null, 'Plume patrol: who is still flaring?'); root.appendChild(h);
    root.appendChild(el('p', null, 'Every operator in this patch of the North Sea says its platforms have stopped routine flaring. The regulator has a tip-off that <strong>four platforms are still polluting</strong>. Some platforms are owned by <strong style="color:#ffa766">privately-owned companies</strong>, others by <strong style="color:#9cc8ff">publicly-listed companies</strong>.'));
    root.appendChild(el('ol', 'lg-howto', '<p class="lg-howto-h">How to play</p>' +
      '<li><strong>Click or tap open sea</strong> to send a satellite pass. It reveals any nitrogen dioxide plumes inside the circle. You have ' + SCANS + ' passes.</li>' +
      '<li><strong>Click or tap a platform</strong> to flag it as polluting. Do it again to remove the flag. Plumes drift downwind, so look upwind of a plume for its source.</li>' +
      '<li>When you have flagged four, press <strong>Submit report</strong>. Catch at least three, with no more than one false alarm.</li>'));
    root.appendChild(el('p', 'lg-legend', '<span><i style="background:#e8742c"></i>Privately owned</span><span><i style="background:#4f8fd6"></i>Publicly listed</span><span><i style="background:#ff5a3c"></i>Plume</span><span><i style="background:#ff4040"></i>Your flag</span>'));
    var stat = el('p', 'lg-plume-stat'); stat.setAttribute('aria-live', 'polite'); root.appendChild(stat);
    var cv = el('canvas', 'lg-seamap'); cv.width = MW; cv.height = MH; cv.tabIndex = 0;
    cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'Map of the North Sea with 14 platforms. Use the platform buttons below if you are using a keyboard.');
    root.appendChild(cv);
    var det = el('details', 'lg-kbd'); det.appendChild(el('summary', null, 'Keyboard and screen reader controls'));
    var list = el('ul', 'lg-plat-list'); det.appendChild(list); root.appendChild(det);
    var foot = el('p', 'lg-card-foot'); var sub = btn('Submit report to the regulator'); foot.appendChild(sub); root.appendChild(foot);

    function status() {
      var flagged = plats.filter(function (p) { return p.flag; }).length;
      stat.textContent = 'Satellite passes left: ' + scansLeft + ' of ' + SCANS + ' · Platforms flagged: ' + flagged + ' of 4';
    }
    function buildList() {
      list.innerHTML = '';
      plats.forEach(function (p, i) {
        var li = el('li');
        var info = el('span', null, p.name + ' (' + (p.priv ? 'private' : 'listed') + '): ' + (p.seen || ended ? (p.dirty ? 'plume seen' : 'looks clean') : 'not scanned'));
        var s = btn('Scan here', 'lg-btn-ghost lg-btn-s'); s.disabled = scansLeft <= 0 || ended;
        var f = btn(p.flag ? 'Unflag' : 'Flag', 'lg-btn-s'); f.setAttribute('aria-pressed', p.flag ? 'true' : 'false'); f.disabled = ended;
        s.addEventListener('click', function () { scan(p.x - 6, p.y + 2); buildList(); });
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
      var hit = plats.filter(function (p) { return Math.hypot(p.x - x, p.y - y) < 10; })[0];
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
      g.fillStyle = '#2a6390';
      for (var w = 0; w < 30; w++) { var wx = (w * 53 + t / 80) % MW, wy = (w * 37) % MH; g.fillRect(wx | 0, wy, 3, 1); }
      for (var k = 0; k < coast.length; k++) { A.R(g, '#3f6b3a', 0, k * 4, coast[k], 4); A.R(g, '#c8b47a', coast[k] - 2, k * 4, 2, 4); }
      A.Text(g, '#d9e8c9', 'SCOTLAND', 4, 60);
      if (!scans.length && !ended) { A.Text(g, 'rgba(255,240,190,' + (0.55 + 0.45 * Math.sin(t / 300)) + ')', 'CLICK THE SEA TO SCAN', 140, 6); }
      scans.forEach(function (s) {
        var age = (t - s.t) / 600;
        g.fillStyle = 'rgba(89,240,200,0.10)';
        for (var yy = -R; yy <= R; yy++) { var ww = Math.sqrt(R * R - yy * yy); g.fillRect(s.x - ww, s.y + yy, ww * 2, 1); }
        if (age > 0 && age < 1) { g.strokeStyle = 'rgba(89,240,200,' + (1 - age) + ')'; g.beginPath(); g.arc(s.x, s.y, R * age, 0, 6.28); g.stroke(); }
      });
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
      plats.forEach(function (p) {
        var top = p.priv ? '#e8742c' : '#4f8fd6';
        A.R(g, C.ink, p.x - 4, p.y - 4, 9, 9); A.R(g, top, p.x - 3, p.y - 3, 7, 7); A.R(g, C.greyL, p.x - 1, p.y - 1, 3, 3); A.R(g, C.greyD, p.x, p.y - 7, 1, 4);
        if (p.seen && !p.dirty && !ended) A.P(g, '#7dff9a', p.x + 5, p.y - 5);
        if (p.flag) { A.R(g, C.ink, p.x + 4, p.y - 13, 1, 10); A.R(g, '#ff4040', p.x + 5, p.y - 13, 5, 4); }
        if (ended) { g.strokeStyle = p.dirty ? '#ff4040' : '#7dff9a'; g.strokeRect(p.x - 6.5, p.y - 6.5, 13, 13); }
        A.Text(g, 'rgba(244,246,243,0.8)', p.name.slice(0, 3), p.x - 5, p.y + 6);
      });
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
      var dp = plats.filter(function (p) { return p.priv && p.dirty; }).length, dl = plats.filter(function (p) { return !p.priv && p.dirty; }).length;
      var res = el('div', 'lg-plume-res');
      res.innerHTML = '<h3>' + (win ? 'Report accepted.' : 'The regulator wants more evidence.') + '</h3><p>You caught <strong>' + caught + ' of 4</strong> polluting platforms' + (wrong ? ' and wrongly flagged ' + wrong + ' clean one' + (wrong > 1 ? 's' : '') : '') + '. Red boxes were still flaring.</p>' +
        '<p><strong>Now look at who owns them:</strong></p><table class="lg-tally"><tr><th>Owner</th><th>Still flaring</th><th></th></tr>' +
        '<tr><td>Privately owned</td><td>' + dp + ' of ' + NPRIV + '</td><td><span class="lg-bar lg-bar-red" style="width:' + (dp / NPRIV * 8) + 'rem"></span></td></tr>' +
        '<tr><td>Publicly listed</td><td>' + dl + ' of ' + NPUB + '</td><td><span class="lg-bar" style="width:' + Math.max(0.2, dl / NPUB * 8) + 'rem"></span></td></tr></table>';
      foot.innerHTML = '';
      var b = btn('What did the real research find?');
      b.addEventListener('click', function () {
        cancelAnimationFrame(raf);
        finish(G, root, close, win, win ? 'Polluters caught from orbit' : 'The plumes got away this time',
          '<p>The game is a toy, but the pattern is real. James and colleagues tracked <strong>seven years of satellite nitrogen dioxide readings over more than 200 platforms</strong> in UK North Sea waters.</p>' +
          '<p>The finding: <strong>platforms run by privately-owned firms emitted more than those run by publicly-listed firms.</strong> One plausible reason is scrutiny. Listed companies answer to shareholders, analysts and disclosure rules. Private owners face far less of that, so their environmental performance is harder to see from the outside.</p>' +
          '<p>That is where satellites come in. They do not care who owns the platform. For investors, insurers and regulators, it means checking claims against what can be seen from space. With Callala Ltd and UK Space Agency funding, this is being developed into a satellite-based environmental rating for offshore assets.</p>' + (win ? '' : '<p>Catch at least three of the four, with no more than one false alarm, to win the stamp. Tip: start with the privately-owned platforms.</p>'),
          [{ text: 'Earth observation research', href: '/research/' }, { text: 'A taxonomy of earth observation data for sustainable finance (2024)', href: 'https://strathprints.strath.ac.uk/87684/' }, { text: 'Researchers: ask James for the working paper', href: 'mailto:james@jwbowden.com?subject=Satellite%20emissions%20working%20paper' }, { text: 'Industry partnerships', href: '/knowledge-exchange/#partnerships' }]);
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
      ['Tay Textiles', '2023', '', '210.4', '1,020', { bad: 2, why: 'A missing value. Some software quietly drops the whole row, and some treats the blank as zero, which is worse. Either way you need to notice it and decide how to handle it.' }],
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
        var td = el('td'); var b = el('button', 'lg-cell', r[ci] === '' ? '&nbsp;' : G.esc(r[ci])); b.type = 'button'; if (r[ci] === '') { b.classList.add('lg-cell-empty'); b.setAttribute('aria-label', cols[ci] + ': empty cell'); }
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
        [{ text: 'AG443 on the teaching page', href: '/teaching/#modules' }, { text: 'Study with James: MSc Financial Technology', href: 'https://www.strath.ac.uk/courses/postgraduatetaught/financialtechnology/' }]);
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
      root.appendChild(el('p', 'lg-kicker', 'AG952 / AG983 taster · Part 1 of 3'));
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
      root.appendChild(el('p', 'lg-kicker', 'Part 1 of 3'));
      var h = el('h2', null, ok ? 'Right: the dictionary says Upbeat' : 'Surprise: the dictionary says Upbeat'); root.appendChild(h);
      root.appendChild(el('blockquote', 'lg-quote lg-hl', hl(G, r)));
      root.appendChild(el('p', null, 'It counts <mark class="lg-w-pos">improve</mark>, <mark class="lg-w-pos">able</mark>, <mark class="lg-w-pos">achieve</mark> and <mark class="lg-w-pos">strong</mark> as positive and ignores the <mark class="lg-w-not">not</mark>s. Terrible news, upbeat score.'));
      var f = el('p', 'lg-card-foot'); var b = btn('Now you fool it'); f.appendChild(b); root.appendChild(f);
      b.addEventListener('click', stage2);
      h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true });
    }
    function stage2() {
      root.innerHTML = '';
      root.appendChild(el('p', 'lg-kicker', 'Part 2 of 3'));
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
          stage3(r);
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
    function stage3(mine) {
      var S3 = 'Crude prices rose, so the board approved the capital cost and a tax liability for the vice president\'s division.';
      var GEN = { crude: 1, cost: 1, tax: 1, liability: 1, vice: 1 }, NOWORDS = {};
      var VIEWS = {
        gen: { name: 'General-purpose dictionary', verdict: 'Gloomy', why: 'A general word list, built for everyday English, flags <mark class="lg-w-neg">crude</mark>, <mark class="lg-w-neg">cost</mark>, <mark class="lg-w-neg">tax</mark>, <mark class="lg-w-neg">liability</mark> and <mark class="lg-w-neg">vice</mark> as negative. In finance they are just ordinary words. This is <strong>polysemy</strong>: one word, several meanings. Loughran and McDonald (2011) found that almost three-quarters of the negative words counted in 10-K filings by a widely used general dictionary are not usually negative in a financial context, which is why they built a finance-specific list.' },
        fin: { name: 'Finance dictionary (Loughran and McDonald style)', verdict: 'Neutral', why: 'A finance-specific dictionary knows that crude oil, capital costs and tax liabilities are business as usual, so it calls this neutral. Better. But it still counts words one at a time, so it still falls for "not strong", as you just proved.' },
        tr: { name: 'Transformer model', verdict: 'Neutral (and it gets your sentence right too)', why: 'Transformer models, such as BERT and finance-specific versions like FinBERT, read every word in the context of every other word. They can tell crude oil from crude behaviour, and they understand "not strong". On financial text they are far more accurate than word lists. <strong>The catch is explainability.</strong> With hundreds of millions of parameters, it is hard to say why the model gave a score, which matters a lot to a compliance team or a regulator. The shading shows the kind of explanation researchers are working on: which words the model leaned on. (Here it is illustrative.)' }
      };
      var weights = { crude: 0.55, prices: 0.4, rose: 0.7, approved: 0.5, capital: 0.25, cost: 0.3, tax: 0.2, liability: 0.35, vice: 0.1 };
      root.innerHTML = '';
      root.appendChild(el('p', 'lg-kicker', 'Part 3 of 3'));
      var h = el('h2', null, 'Fooled it. Now meet polysemy, and the transformer'); root.appendChild(h);
      root.appendChild(el('blockquote', 'lg-quote lg-hl', hl(G, mine)));
      root.appendChild(el('p', null, 'Your sentence beat the dictionary on <strong>negation</strong>. Word lists have a second blind spot. Here is a perfectly dull sentence from an annual report. Switch between three ways of reading it.'));
      var row = el('p', 'lg-row'), out = el('div'); out.setAttribute('aria-live', 'polite');
      function show(k) {
        var v = VIEWS[k];
        var words = S3.split(/([A-Za-z']+)/).map(function (t, i) {
          if (i % 2 === 0) return G.esc(t);
          var w = t.toLowerCase().replace(/'s$/, '');
          if (k === 'gen' && GEN[w]) return '<mark class="lg-w-neg">' + G.esc(t) + '</mark>';
          if (k === 'tr' && weights[w]) return '<span style="background:rgba(89,240,200,' + weights[w] + ');color:#10162e;padding:0 2px">' + G.esc(t) + '</span>';
          return G.esc(t);
        }).join('');
        out.innerHTML = '<blockquote class="lg-quote">' + words + '</blockquote><p class="lg-meter"><span>' + G.esc(v.name) + ':</span> <strong>' + G.esc(v.verdict) + '</strong></p><p>' + v.why + '</p>';
        row.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.k === k ? 'true' : 'false'); b.classList.toggle('lg-btn-ghost', b.dataset.k !== k); });
      }
      [['gen', 'General dictionary'], ['fin', 'Finance dictionary'], ['tr', 'Transformer']].forEach(function (o) {
        var b = btn(o[1], 'lg-btn-ghost'); b.dataset.k = o[0]; row.appendChild(b);
        b.addEventListener('click', function () { show(o[0]); });
      });
      root.appendChild(row); root.appendChild(out);
      root.appendChild(el('p', 'lg-small', 'James\'s current work develops ways to explain what finance-specific transformer models are doing, so their accuracy does not have to come at the cost of transparency.'));
      var f = el('p', 'lg-card-foot'); var b = btn('Finish'); f.appendChild(b); root.appendChild(f);
      b.addEventListener('click', function () {
        finish(G, root, close, true, 'Dictionary fooled, polysemy spotted',
          '<p>Word lists are fast, cheap and transparent, but they miss negation and polysemy. Transformer models read context and are far more accurate, but they are much harder to explain. Making them explainable is an active research area, and part of James\'s current work.</p>' +
          '<p>AG952 and AG983 take you along the same path: from word lists, through topic models and document similarity, to transformer models, applied to real corporate disclosures such as the risk factors in 10-K filings.</p>',
          [{ text: 'The full AG952 / AG983 taster: more ways to fool it', href: '/teaching/ag952/' }, { text: 'Text-based sentiment analysis in finance: the literature review', href: 'https://pureportal.strath.ac.uk/en/publications/text-based-sentiment-analysis-in-finance-synthesising-the-existin/' }]);
      });
      show('gen');
      h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true });
    }
    stage1();
    return null;
  };

  /* =========================================================
     6. Dee's sticky notes (Boardroom): match problem to research
     ========================================================= */
  /* =========================================================
     6. Dee's problems (Boardroom): match problem to expertise
     ========================================================= */
  games.matcher = function (root, close, G) {
    var STRANDS = {
      ai: 'Responsible AI in financial services',
      space: 'Earth observation and spatial finance',
      multi: 'Applied multimodal AI',
      open: 'Fintech adoption and open finance'
    };
    var NOTES = [
      { q: 'Our lending model has to treat every customer fairly, and we need to explain its decisions to the regulator. Help!', a: 'ai',
        why: 'Fairness in lending models and explainable AI for risk and compliance are both on the Responsible AI shelf, with white papers on each.', href: '/publications/#reports', ht: 'White papers' },
      { q: 'Investors want independent proof that our offshore assets are as clean as we say they are.', a: 'space',
        why: 'Satellite data can check environmental claims from orbit. Work with Callala Ltd, funded by the UK Space Agency, is building a satellite-based rating for offshore assets.', href: '/knowledge-exchange/#partnerships', ht: 'Industry partnerships' },
      { q: 'We have thousands of hours of earnings calls, investor videos and presentations. Is there a signal in how management come across, not just what they say?', a: 'multi',
        why: 'That is multimodal analysis of financial content: combining the words with audio, images and video. The Pitch Perfect? talk gives a flavour.', href: '/talks/pitch-perfect/', ht: 'Watch the Pitch Perfect? talk' },
      { q: 'Will our customers actually share their bank data with us through open banking?', a: 'open',
        why: 'The "Who shares?" paper found risk aversion, more than credit quality, holds people back. Reassurance beats better rates.', href: '/explore/who-shares/', ht: 'Who lets the lender in? (explainer)' }
    ];
    var i = 0, score = 0;
    function render() {
      var n = NOTES[i];
      var opts = shuffle([n.a].concat(shuffle(Object.keys(STRANDS).filter(function (k) { return k !== n.a; })).slice(0, 2)));
      root.innerHTML = '';
      root.appendChild(el('p', 'lg-kicker', 'Dee\'s problems · ' + (i + 1) + ' of ' + NOTES.length));
      var h = el('h2', null, 'Which expertise can help?'); root.appendChild(h);
      root.appendChild(el('blockquote', 'lg-sticky', G.esc(n.q)));
      var row = el('div', 'lg-opts'), picked = false;
      opts.forEach(function (k) {
        var b = btn(STRANDS[k], 'lg-btn-ghost lg-btn-wide'); row.appendChild(b);
        b.addEventListener('click', function () { if (picked) return; picked = true; answer(k); });
      });
      root.appendChild(row);
      h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true });
    }
    function answer(k) {
      var n = NOTES[i], ok = k === n.a;
      if (ok) score++;
      G.sfx(ok ? 'pickup' : 'nope');
      root.innerHTML = '';
      root.appendChild(el('p', 'lg-kicker', 'Dee\'s problems · ' + (i + 1) + ' of ' + NOTES.length));
      var h = el('h2', null, ok ? 'Yes: ' + STRANDS[n.a] : 'Better fit: ' + STRANDS[n.a]); root.appendChild(h);
      root.appendChild(el('p', null, G.esc(n.why) + ' ' + link(G, n.ht, n.href)));
      var f = el('p', 'lg-card-foot'); var b = btn(i < NOTES.length - 1 ? 'Next problem' : 'Finish'); f.appendChild(b); root.appendChild(f);
      b.addEventListener('click', function () { if (b.disabled) return; b.disabled = true; i++; if (i < NOTES.length) render(); else done(); });
      h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true });
    }
    function done() {
      var win = score >= 3;
      finish(G, root, close, win, score + ' of ' + NOTES.length + ' problems matched',
        '<p>Dee\'s problems are typical of what lands in James\'s inbox. The common thread: valuable information that sits in messy, unstructured data, and a business or policy question it could answer.</p>' +
        '<p>Ways to work together include Knowledge Transfer Partnerships, joint projects, funded PhD studentships, MSc student projects, and talks or workshops for your team. A short message saying what you are trying to solve is the best start.</p>' + (win ? '' : '<p>Match three of the four to win the stamp.</p>'),
        [{ text: 'Email James (' + (G.data.email || 'james@jwbowden.com') + ')', href: 'mailto:' + (G.data.email || 'james@jwbowden.com') }, { text: 'Connect on LinkedIn', href: G.data.linkedin || 'https://www.linkedin.com/in/james-bowden-51a28548/' }, { text: 'Knowledge exchange and partnerships', href: '/knowledge-exchange/' }]);
    }
    render();
    return null;
  };

  /* =========================================================
     7. Your voice (Library): record and analyse, all in the browser
     ========================================================= */
  games.myvoice = function (root, close, G) {
    var LINE = 'We remain confident in our full-year guidance.';
    var MAXS = 7, stream = null, actx = null, an = null, raf = 0, rec = null, chunks = [], audioUrl = null;
    var frames = [], t0 = 0, recording = false, attempts = [];
    function intro(msg) {
      root.innerHTML = '';
      root.appendChild(el('p', 'lg-kicker', 'Call Archive · Microphone'));
      var h = el('h2', null, 'What does your voice give away?'); root.appendChild(h);
      root.appendChild(el('p', null, 'Read this line out loud, as if you were a finance director on an earnings call. Try it once confidently and once as if the numbers are secretly terrible, then compare.'));
      root.appendChild(el('blockquote', 'lg-quote', '“' + G.esc(LINE) + '”'));
      root.appendChild(el('p', 'lg-small', '🔒 Everything happens in your browser. Nothing is uploaded or saved, and the recording is gone when you close this window.'));
      if (msg) root.appendChild(el('p', 'lg-feedback', msg));
      var cv = el('canvas', 'lg-trace'); cv.width = 600; cv.height = 120; cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'Live pitch and loudness trace of your recording');
      root.appendChild(cv);
      var st = el('p', 'lg-rec'); st.setAttribute('aria-live', 'polite');
      var go = btn(attempts.length ? '● Record another take' : '● Start recording');
      st.appendChild(go); root.appendChild(st);
      if (attempts.length) root.appendChild(results());
      var f = el('p', 'lg-card-foot'); var b = btn('Back to the game', 'lg-btn-ghost'); f.appendChild(b); root.appendChild(f);
      b.addEventListener('click', function () { close(null); });
      go.addEventListener('click', function () { start(cv, st, go); });
      h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true });
      drawLive(cv);
    }
    function start(cv, st, go) {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { intro('Your browser does not let pages use the microphone. Try the "Who is hiding bad news?" game instead.'); return; }
      go.disabled = true; go.textContent = 'Asking for the microphone…';
      navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }).then(function (s) {
        stream = s;
        var AC = window.AudioContext || window.webkitAudioContext;
        actx = new AC(); var src = actx.createMediaStreamSource(s);
        an = actx.createAnalyser(); an.fftSize = 2048; src.connect(an);
        chunks = [];
        if (window.MediaRecorder) { try { rec = new MediaRecorder(s); rec.ondataavailable = function (e) { if (e.data.size) chunks.push(e.data); }; rec.start(); } catch (e) { rec = null; } }
        frames = []; t0 = performance.now(); recording = true;
        st.innerHTML = '';
        st.appendChild(el('span', null, '<span class="lg-rec-dot"></span>Recording… say the line now'));
        var stop = btn('■ Stop'); st.appendChild(stop);
        stop.addEventListener('click', function () { finishRec(); });
        stop.focus();
        loop(cv);
      }).catch(function () { intro('No microphone, or permission was not given. That is fine: the "Who is hiding bad news?" game works without one.'); });
    }
    var buf = new Float32Array(2048);
    function pitchOf(b, sr) {
      var n = b.length, rms = 0, i;
      for (i = 0; i < n; i++) rms += b[i] * b[i];
      rms = Math.sqrt(rms / n);
      if (rms < 0.012) return { f: null, rms: rms };
      var minL = Math.floor(sr / 420), maxL = Math.floor(sr / 70), best = -1, bestL = -1, c0 = 0, cs = [];
      for (i = 0; i < n - maxL; i++) c0 += b[i] * b[i];
      for (var L = minL; L <= maxL; L++) {
        var c = 0; for (i = 0; i < n - maxL; i++) c += b[i] * b[i + L];
        c /= c0 || 1; cs[L] = c;
        if (c > best) { best = c; bestL = L; }
      }
      if (best < 0.5) return { f: null, rms: rms };
      /* prefer the first strong peak, to avoid octave errors */
      for (L = minL + 1; L < bestL; L++) { if (cs[L] > 0.88 * best && cs[L] >= cs[L - 1] && cs[L] >= cs[L + 1]) { bestL = L; break; } }
      return { f: sr / bestL, rms: rms };
    }
    function loop(cv) {
      if (!recording) return;
      an.getFloatTimeDomainData(buf);
      var p = pitchOf(buf, actx.sampleRate), t = (performance.now() - t0) / 1000;
      if (p.f && frames.length) { var prev = null; for (var k = frames.length - 1; k >= Math.max(0, frames.length - 3); k--) if (frames[k].f) { prev = frames[k].f; break; } if (prev && Math.abs(12 * Math.log2(p.f / prev)) > 7) p.f = null; }
      frames.push({ t: t, f: p.f, rms: p.rms });
      drawLive(cv);
      if (t >= MAXS) { finishRec(); return; }
      raf = requestAnimationFrame(function () { loop(cv); });
    }
    function drawLive(cv) {
      var g = cv.getContext('2d'), W = cv.width, H = cv.height;
      g.fillStyle = '#0f2a2e'; g.fillRect(0, 0, W, H);
      g.fillStyle = '#1f6f66'; for (var y = 20; y < H; y += 20) g.fillRect(0, y, W, 1);
      frames.forEach(function (fr) {
        var x = fr.t / MAXS * W;
        var h = Math.min(H, fr.rms * 500); g.fillStyle = 'rgba(255,210,122,0.35)'; g.fillRect(x, H - h, 3, h);
        if (fr.f) { var yy = H - (Math.log2(fr.f / 70) / Math.log2(420 / 70)) * H; g.fillStyle = '#59f0c8'; g.fillRect(x, yy - 1, 3, 3); }
      });
      g.fillStyle = 'rgba(244,246,243,0.7)'; g.font = '12px monospace'; g.fillText('pitch (green), loudness (gold)', 6, 14);
    }
    function finishRec() {
      if (!recording) return;
      recording = false; cancelAnimationFrame(raf);
      var done = function () {
        if (stream) stream.getTracks().forEach(function (tr) { tr.stop(); });
        if (actx && actx.close) actx.close();
        var a = analyse(frames);
        if (audioUrl) { /* keep the newest only */ URL.revokeObjectURL(audioUrl); audioUrl = null; }
        if (chunks.length) audioUrl = URL.createObjectURL(new Blob(chunks, { type: chunks[0].type || 'audio/webm' }));
        a.audio = audioUrl;
        attempts.push(a); if (attempts.length > 2) attempts.shift();
        G.track('voice-recorded', 'Voice recorded and analysed');
        G.sfx(a.voiced > 0.6 ? 'pickup' : 'nope');
        intro(a.voiced > 0.6 ? null : 'I barely heard anything. Try again a little closer to the microphone.');
      };
      if (rec && rec.state !== 'inactive') { rec.onstop = done; rec.stop(); } else done();
    }
    function pct(arr, q) { var s = arr.slice().sort(function (a, b) { return a - b; }); return s[Math.min(s.length - 1, Math.floor(q * s.length))]; }
    function analyse(fr) {
      var voiced = fr.filter(function (f) { return f.f; });
      var dt = fr.length > 1 ? fr[fr.length - 1].t / fr.length : 1 / 60;
      var vt = voiced.length * dt;
      if (voiced.length < 15) return { voiced: vt };
      var st = voiced.map(function (f) { return 12 * Math.log2(f.f / 100); });
      var med = pct(voiced.map(function (f) { return f.f; }), 0.5);
      var range = pct(st, 0.9) - pct(st, 0.1);
      var jit = 0, jn = 0; for (var i = 1; i < voiced.length; i++) { var d = Math.abs(st[i] - st[i - 1]); if (d < 3) { jit += d; jn++; } }
      jit = jn ? jit / jn : 0;
      /* pauses: silent stretches over 0.3 s between voiced bits */
      var first = fr.indexOf(voiced[0]), last = fr.lastIndexOf(voiced[voiced.length - 1]), pauses = 0, run = 0;
      for (var k = first; k <= last; k++) { if (fr[k].rms < 0.012) run += dt; else { if (run > 0.3) pauses++; run = 0; } }
      var n = st.length, tail = st.slice(Math.floor(n * 0.82)), body = st.slice(Math.floor(n * 0.5), Math.floor(n * 0.82));
      var mean = function (a) { return a.reduce(function (x, y) { return x + y; }, 0) / (a.length || 1); };
      var rise = mean(tail) - mean(body);
      var tells = [];
      if (rise > 1.2) tells.push('a rising finish');
      if (pauses >= 2) tells.push(pauses + ' hesitations');
      if (jit > 0.55) tells.push('a wobbly pitch');
      if (range > 10) tells.push('a pitch swinging all over the place');
      var score = tells.length, list = tells.length > 1 ? tells.slice(0, -1).join(', ') + ' and ' + tells[tells.length - 1] : tells[0];
      var verdict = score <= 0 ? ['Cool as a cucumber', 'Steady pitch, few pauses, a falling finish. The markets are calm. Possibly too calm.'] :
        score === 1 ? ['Quietly confident', 'Mostly steady, with one tell: ' + list + '. An analyst might ask a follow-up question.'] :
        score === 2 ? ['Mildly sweaty', 'Two classic tells: ' + list + '. Somebody in the audience just reached for the sell button.'] :
        ['Has seen the real numbers', 'The full set: ' + list + '. The share price is already falling.'];
      return { voiced: vt, med: med, range: range, jit: jit, pauses: pauses, rise: rise, verdict: verdict, monotone: range < 2.5 };
    }
    function results() {
      var wrap = el('div');
      attempts.forEach(function (a, k) {
        if (!a.med) return;
        var box = el('div', 'lg-voice-res');
        box.innerHTML = '<h3>' + (attempts.length > 1 ? (k === attempts.length - 1 ? 'Latest take: ' : 'Previous take: ') : '') + G.esc(a.verdict[0]) + '</h3><p>' + G.esc(a.verdict[1]) + (a.monotone ? ' Also: very flat. Have you considered a career in speaking clock announcements?' : '') + '</p>' +
          '<div class="lg-stats">' +
          '<div class="lg-stat"><b>' + Math.round(a.med) + ' Hz</b><span>typical pitch</span></div>' +
          '<div class="lg-stat"><b>' + a.range.toFixed(1) + '</b><span>pitch range (semitones)</span></div>' +
          '<div class="lg-stat"><b>' + (a.rise > 0 ? '↗ +' : '↘ ') + a.rise.toFixed(1) + '</b><span>end of sentence (semitones). Rising can sound unsure</span></div>' +
          '<div class="lg-stat"><b>' + a.pauses + '</b><span>pauses over 0.3 s</span></div>' +
          '<div class="lg-stat"><b>' + a.jit.toFixed(2) + '</b><span>wobble (pitch jitter)</span></div></div>' +
          (a.audio ? '<p><audio controls src="' + a.audio + '"></audio></p>' : '');
        wrap.appendChild(box);
      });
      wrap.appendChild(el('p', 'lg-small', 'This is a toy with simple rules, so please don\'t take the verdict personally. Research models learn these cues from thousands of real earnings calls, alongside the words, and combine them with other signals such as text and video. That is what multimodal analysis means.'));
      return wrap;
    }
    intro();
    return function () { recording = false; cancelAnimationFrame(raf); if (stream) stream.getTracks().forEach(function (tr) { tr.stop(); }); if (actx && actx.state !== 'closed' && actx.close) actx.close(); if (audioUrl) URL.revokeObjectURL(audioUrl); };
  };

  /* =========================================================
     9. The certificate: a prize you can download and share
     ========================================================= */
  games.certificate = function (root, close, G, opts) {
    var name = '';
    try { name = localStorage.getItem('ooh-name') || ''; } catch (e) { /* ignore */ }
    root.innerHTML = '';
    root.appendChild(el('p', 'lg-kicker', 'Certificate'));
    var h = el('h2', null, 'Honorary Fellow of the Third Floor'); root.appendChild(h);
    root.appendChild(el('p', null, 'Four stamps, one very official certificate. Put your name on it, download it, and frame it. Or post it on LinkedIn and watch your former colleagues wonder what on earth you have been doing.'));
    var lab = el('label', 'lg-label', 'Name for the certificate'); lab.setAttribute('for', 'lg-cert-name');
    var inp = el('input', 'lg-input'); inp.id = 'lg-cert-name'; inp.maxLength = 40; inp.value = name; inp.placeholder = 'Your name';
    root.appendChild(lab); root.appendChild(inp);
    var cv = el('canvas', 'lg-cert-canvas'); cv.width = 1200; cv.height = 848; cv.setAttribute('role', 'img');
    root.appendChild(cv);
    var row = el('p', 'lg-row');
    var dl = btn('⬇ Download certificate (PNG)');
    var share = el('a', 'lg-btn lg-btn-ghost', 'Share the game on LinkedIn');
    share.href = 'https://www.linkedin.com/sharing/share-offsite/?url=' + encodeURIComponent('https://www.jwbowden.com/');
    share.target = '_blank'; share.rel = 'noopener';
    row.appendChild(dl); row.appendChild(share); root.appendChild(row);
    root.appendChild(el('div', 'lg-card-body', '<p>Thanks for playing. If any of it was useful, the quickest next step is an email or a LinkedIn message.</p>'));
    if (opts.links) root.appendChild(el('ul', 'lg-links', opts.links.map(function (l) { return '<li>' + link(G, l.text, l.href) + '</li>'; }).join('')));
    var foot = el('p', 'lg-card-foot'); var back = btn('Keep exploring'); foot.appendChild(back); root.appendChild(foot);
    back.addEventListener('click', function () { close({ win: true }); });

    function draw() {
      var g = cv.getContext('2d'), W = cv.width, H = cv.height, nm = inp.value.trim() || 'A Very Curious Visitor';
      cv.setAttribute('aria-label', 'Certificate: ' + nm + ', Honorary Fellow of the Third Floor');
      g.fillStyle = '#f4ecd2'; g.fillRect(0, 0, W, H);
      for (var i = 0; i < 900; i++) { g.fillStyle = 'rgba(160,130,80,' + (0.03 + (i % 5) * 0.01) + ')'; g.fillRect((i * 397) % W, (i * 211) % H, 4, 4); }
      g.fillStyle = '#10162e'; g.fillRect(24, 24, W - 48, 16); g.fillRect(24, H - 40, W - 48, 16); g.fillRect(24, 24, 16, H - 48); g.fillRect(W - 40, 24, 16, H - 48);
      g.fillStyle = '#f1c232'; g.fillRect(48, 48, W - 96, 8); g.fillRect(48, H - 56, W - 96, 8); g.fillRect(48, 48, 8, H - 96); g.fillRect(W - 56, 48, 8, H - 96);
      for (var c = 0; c < 4; c++) { var cx = c % 2 ? W - 88 : 64, cy = c > 1 ? H - 88 : 64; g.fillStyle = '#3a9a8f'; g.fillRect(cx, cy, 24, 24); g.fillStyle = '#10162e'; g.fillRect(cx + 8, cy + 8, 8, 8); }
      g.textAlign = 'center'; g.fillStyle = '#1e5e5a';
      g.font = '40px "Jersey 10", monospace'; g.fillText('OUT OF OFFICE HOURS', W / 2, 140);
      g.fillStyle = '#6b2f27'; g.font = '92px "Jersey 10", monospace'; g.fillText('Honorary Fellow', W / 2, 240);
      g.font = '56px "Jersey 10", monospace'; g.fillText('of the Third Floor', W / 2, 300);
      g.fillStyle = '#17222a'; g.font = 'italic 30px Georgia, serif'; g.fillText('This certifies that', W / 2, 372);
      var fs = 76; g.font = '700 ' + fs + 'px Georgia, serif'; while (g.measureText(nm).width > W - 260 && fs > 30) { fs -= 4; g.font = '700 ' + fs + 'px Georgia, serif'; }
      g.fillStyle = '#10162e'; g.fillText(nm, W / 2, 462);
      g.fillStyle = '#c9a85c'; g.fillRect(W / 2 - 330, 484, 660, 3);
      g.fillStyle = '#17222a'; g.font = 'italic 27px Georgia, serif';
      ['listened to nervous finance directors, caught a polluting oil platform from orbit,', 'survived a module taster and solved a founder\'s problems, all out of office hours,', 'and did not feed the seagull (much).'].forEach(function (l, k) { g.fillText(l, W / 2, 540 + k * 38); });
      var st = [['LIB', '#3a9a8f'], ['LT1', '#e86a92'], ['BRD', '#9fc3ff'], ['SAT', '#e8742c']];
      st.forEach(function (s, k) {
        var x = 220 + k * 90, y = 696; g.save(); g.translate(x, y); g.rotate((k % 2 ? 1 : -1) * 0.12);
        g.strokeStyle = s[1]; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 34, 0, 6.29); g.stroke();
        g.fillStyle = s[1]; g.font = '30px "Jersey 10", monospace'; g.fillText(s[0], 0, 10); g.restore();
      });
      if (G.flag && G.flag('goldGull')) {
        var sx = 640, sy = 680; g.save(); g.translate(sx, sy); g.rotate(-0.08);
        g.fillStyle = '#b88a12'; g.beginPath(); for (var a = 0; a < 24; a++) { var rr = a % 2 ? 46 : 53, an = a / 24 * 6.283; g.lineTo(Math.cos(an) * rr, Math.sin(an) * rr); } g.closePath(); g.fill();
        g.fillStyle = '#f1c232'; g.beginPath(); g.arc(0, 0, 42, 0, 6.29); g.fill();
        g.fillStyle = '#ffe27a'; g.fillRect(-22, -6, 30, 14); g.fillRect(4, -18, 16, 16); g.fillStyle = '#b88a12'; g.fillRect(-22, -6, 14, 5); g.fillRect(14, -12, 3, 3);
        g.fillStyle = '#e8742c'; g.fillRect(20, -10, 10, 4);
        g.fillStyle = '#6b4a08'; g.font = '18px "Jersey 10", monospace'; g.fillText('GOLDEN', 0, 24); g.fillText('SEAGULL', 0, 37);
        g.restore();
      }
      g.fillStyle = '#17222a'; g.font = 'italic 44px "Brush Script MT", "Segoe Script", cursive'; g.fillText('J. Bowden', W - 300, 712);
      g.fillStyle = '#17222a'; g.fillRect(W - 440, 728, 280, 2);
      g.font = '20px Georgia, serif'; g.fillText('Dr James Bowden, Senior Lecturer', W - 300, 756);
      var d = new Date(); g.font = '20px Georgia, serif'; g.fillStyle = '#5a5a5a';
      g.fillText(d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) + ' · jwbowden.com', W / 2, H - 76);
    }
    inp.addEventListener('input', function () { try { localStorage.setItem('ooh-name', inp.value); } catch (e) { /* ignore */ } draw(); });
    dl.addEventListener('click', function () {
      draw();
      cv.toBlob(function (blob) {
        if (!blob) return;
        var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'out-of-office-hours-certificate.png';
        document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
        G.sfx('stamp'); G.track('certificate-download', 'Certificate downloaded');
      });
    });
    draw();
    if (document.fonts && document.fonts.load) document.fonts.load('40px "Jersey 10"').then(draw, function () {});
    h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true });
    return null;
  };

  /* =========================================================
     10. Reviewer 2 (Lecture 1): a duel of words, won with findings
     ========================================================= */
  games.reviewer2 = function (root, close, G) {
    var ROUNDS = [
      { jab: 'Text analysis? Words are cheap. Finance directors just read from a script.',
        opts: [['Which is why we also listen to how they say it. Same script, different voice, different meaning.', 1, 'Multimodal sentiment analysis combines the words with the audio. Todd, Bowden, Cummins and Su, IRFA 2025.'],
          ['I\'m rubber, you\'re glue.', 0, 'Reviewer 2 writes "unprofessional" in the margin. Twice.'],
          ['Your face is a script.', 0, 'That makes no sense, and everyone in the room knows it.']] },
      { jab: 'Satellites? A pretty picture from space tells us nothing about a company.',
        opts: [['It\'s not pretty, it\'s pixel art.', 0, 'True, but not a rebuttal.'],
          ['Seven years of nitrogen dioxide readings over more than 200 North Sea platforms say otherwise. And the privately-owned ones emitted more.', 1, 'Satellites check claims that disclosure alone cannot.'],
          ['Have you tried turning it off and on again?', 0, 'Reviewer 2 has not, and will not.']] },
      { jab: 'Open banking will obviously help everyone with a thin credit file.',
        opts: [['Obviously! Great point. Can I go home now?', 0, 'Agreeing with Reviewer 2 is not a strategy. It only encourages them.'],
          ['Well, your open banking is... closed.', 0, 'Nobody knows what that means. Least of all you.'],
          ['Not obviously. Risk aversion matters more than credit quality, so the people who would gain most are often the least willing to share.', 1, 'Tetteh, Bowden and Cummins, The European Journal of Finance, 2026.']] },
      { jab: 'Your AI is a black box. No regulator will ever accept it.',
        opts: [['Which is why the work is on explainable AI and fairness testing, so the model can show its working to a compliance team.', 1, 'There are white papers on explainable AI for risk management and on fairness in lending.'],
          ['Technically, it\'s more of a dark grey box.', 0, 'A brave attempt at humour. Reviewer 2 does not do humour.'],
          ['The regulator and I go way back.', 0, 'Reviewer 2 asks for evidence. You have none.']] },
      { jab: 'Your sentiment dictionary cannot even handle the word "not". It is not good.',
        opts: [['That is not true! (The dictionary scores this as upbeat.)', 0, 'You have proved the point for them. Ouch.'],
          ['Agreed. That\'s why students learn to fool it first, then move on to models that read context.', 1, 'Exactly what AG952 and AG983 do. Try the Fool the dictionary poster.'],
          ['I\'m rubber, you\'re glue. Again.', 0, 'It did not work the first time either.']] }
    ];
    var i = 0, score = 0, sk = 100;
    function meter() { return '<div class="lg-meter2"><span>Reviewer 2\'s scepticism</span><div class="lg-meter2-bar"><i style="width:' + sk + '%"></i></div></div>'; }
    function intro() {
      root.innerHTML = '';
      root.appendChild(el('p', 'lg-kicker', 'Lecture 1 · Research seminar, question time'));
      var h = el('h2', null, 'Duel with Reviewer 2'); root.appendChild(h);
      root.appendChild(el('p', null, 'You finish presenting a paper. A figure rises from the back row, red pen in hand. Every academic knows this moment. <strong>It is Reviewer 2.</strong>'));
      root.appendChild(el('div', 'lg-howto', '<p class="lg-howto-h">How to duel</p><p style="margin:0">Reviewer 2 makes five criticisms. For each, pick the comeback that wins the room. Insults bounce off Reviewer 2. <strong>Evidence does not.</strong> Win three rounds to escape with minor revisions.</p>'));
      var f = el('p', 'lg-card-foot'); var b = btn('Bring it on'); f.appendChild(b); root.appendChild(f);
      b.addEventListener('click', round);
      h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true });
    }
    function round() {
      var R0 = ROUNDS[i];
      root.innerHTML = '';
      root.appendChild(el('p', 'lg-kicker', 'Round ' + (i + 1) + ' of ' + ROUNDS.length + ' · You ' + score + ', Reviewer 2 ' + (i - score)));
      root.insertAdjacentHTML('beforeend', meter());
      var h = el('h2', null, 'Reviewer 2 says:'); root.appendChild(h);
      root.appendChild(el('blockquote', 'lg-quote lg-jab', '“' + G.esc(R0.jab) + '”'));
      var row = el('div', 'lg-opts'), picked = false;
      shuffle(R0.opts).forEach(function (o) {
        var b = btn(o[0], 'lg-btn-ghost lg-btn-wide'); row.appendChild(b);
        b.addEventListener('click', function () { if (picked) return; picked = true; answer(o); });
      });
      root.appendChild(row);
      h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true });
    }
    function answer(o) {
      var ok = o[1] === 1;
      if (ok) { score++; sk = Math.max(0, sk - 22); } else sk = Math.min(100, sk + 6);
      G.sfx(ok ? 'pickup' : 'nope');
      root.innerHTML = '';
      root.appendChild(el('p', 'lg-kicker', 'Round ' + (i + 1) + ' of ' + ROUNDS.length));
      root.insertAdjacentHTML('beforeend', meter());
      var h = el('h2', null, ok ? pick(['Touché.', 'The room murmurs approvingly.', 'Reviewer 2 sits down slightly.', 'A hit! A palpable hit.']) : pick(['Reviewer 2 smirks.', 'Ouch.', 'Someone at the back stifles a laugh.'])); root.appendChild(h);
      root.appendChild(el('p', null, '<em>' + G.esc(o[0]) + '</em>'));
      root.appendChild(el('p', null, G.esc(o[2])));
      var f = el('p', 'lg-card-foot'); var b = btn(i < ROUNDS.length - 1 ? 'Next criticism' : 'The verdict'); f.appendChild(b); root.appendChild(f);
      b.addEventListener('click', function () { if (b.disabled) return; b.disabled = true; i++; if (i < ROUNDS.length) round(); else done(); });
      h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true });
    }
    function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
    function done() {
      var win = score >= 3;
      G.sfx(win ? 'win' : 'nope');
      finish(G, root, close, win, win ? 'Verdict: minor revisions' : 'Verdict: reject and resubmit',
        (win ? '<p>Reviewer 2 caps the red pen. "Minor revisions," they mutter. "Very minor. Don\'t let it go to your head."</p>' : '<p>Reviewer 2 recommends "reject and resubmit", which is academic for "come back when you have evidence".</p>') +
        '<p>You won ' + score + ' of ' + ROUNDS.length + ' rounds. Every winning comeback was a real finding or project from James\'s work, which is the point: in research, the evidence does the arguing.</p>',
        [{ text: 'Research themes', href: '/research/' }, { text: 'All publications', href: '/publications/' }, { text: 'Google Scholar profile', href: 'https://scholar.google.com/citations?user=M6UaBy4AAAAJ' }]);
    }
    intro();
    return null;
  };

  /* =========================================================
     11. Gull Run (bonus, on James's computer): the seagull's side of the story
     ========================================================= */
  games.gullrun = function (root, close, G) {
    var W = 320, H = 180, GROUND = 164, TARGET = 40, LENGTH = 60;
    var raf = 0, running = false, ended = false, holding = false, slow = false, last = 0;
    var gull, obs, snacks, pops, score, lives, clock, hurtT, spawnO, spawnS, speed, combo;
    var best = 0; try { best = +localStorage.getItem('ooh-gullrun-best') || 0; } catch (e) { /* ignore */ }
    var SNACK = { chips: { pts: 1, name: 'chips' }, wafer: { pts: 3, name: 'caramel wafer' }, bru: { pts: 5, name: 'Irn-Bru' } };
    var rnd = A.rng(7), sky = [];
    for (var i = 0; i < 26; i++) sky.push({ x: i * 14, h: 18 + Math.floor(rnd() * 26), w: 10 + Math.floor(rnd() * 6), lit: rnd() });
    var far = []; for (var j = 0; j < 20; j++) far.push({ x: j * 18, h: 8 + Math.floor(rnd() * 22) });

    function intro() {
      cancelAnimationFrame(raf); running = false;
      root.innerHTML = '';
      root.appendChild(el('p', 'lg-kicker', 'James\'s computer · bonus_level.exe'));
      var h = el('h2', null, 'Gull Run'); root.appendChild(h);
      root.appendChild(el('p', null, 'You have heard James\'s side of the USB story. This is the seagull\'s. Fly over the Glasgow rooftops at teatime, grab every snack going, and keep clear of the chimneys and the crane hooks on the Clyde.'));
      root.appendChild(el('ol', 'lg-howto', '<p class="lg-howto-h">How to play</p>' +
        '<li><strong>Hold</strong> the mouse, a finger on the screen, Space or the Up arrow to fly up. Let go to glide down.</li>' +
        '<li>Chips are worth 1, caramel wafers 3 and cans of Irn-Bru 5.</li>' +
        '<li>Chimneys and crane hooks cost a feather. Skimming the river is fine. You have three feathers and ' + LENGTH + ' seconds. Score <strong>' + TARGET + '</strong> for the Golden Seagull.</li>'));
      var lab = el('label', 'lg-check'); var cb = el('input'); cb.type = 'checkbox'; cb.checked = slow;
      cb.addEventListener('change', function () { slow = cb.checked; });
      lab.appendChild(cb); lab.appendChild(document.createTextNode(' Slower game (same prize)')); root.appendChild(lab);
      if (best) root.appendChild(el('p', 'lg-plume-stat', 'Your best: ' + best));
      var f = el('p', 'lg-card-foot'); var b = btn('Fly'); f.appendChild(b); root.appendChild(f);
      b.addEventListener('click', start);
      h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true });
    }

    var cv, stat;
    function start() {
      gull = { y: 80, vy: 0, flap: 0 }; obs = []; snacks = []; pops = [];
      score = 0; lives = 3; clock = 0; hurtT = -9; spawnO = 1.2; spawnS = 0.4; combo = 0; ended = false; holding = false;
      root.innerHTML = '';
      root.appendChild(el('p', 'lg-kicker', 'bonus_level.exe · hold to fly up, let go to glide'));
      cv = el('canvas', 'lg-arcade'); cv.width = W; cv.height = H; cv.tabIndex = 0;
      cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'Gull Run. Hold Space, the Up arrow, the mouse button or a finger on the screen to fly up.');
      root.appendChild(cv);
      stat = el('p', 'lg-sr'); stat.setAttribute('aria-live', 'polite'); root.appendChild(stat);
      cv.addEventListener('pointerdown', function (ev) { ev.preventDefault(); holding = true; try { cv.setPointerCapture(ev.pointerId); } catch (e) { /* ignore */ } });
      cv.addEventListener('pointerup', function () { holding = false; });
      cv.addEventListener('pointercancel', function () { holding = false; });
      cv.addEventListener('contextmenu', function (ev) { ev.preventDefault(); });
      cv.focus({ preventScroll: true });
      running = true; last = performance.now();
      G.track('gullrun-start', 'Gull Run started');
      raf = requestAnimationFrame(tick);
    }
    function onKey(ev) {
      if (!running) return;
      if (ev.key === ' ' || ev.key === 'ArrowUp' || ev.key === 'w' || ev.key === 'W') { ev.preventDefault(); holding = ev.type === 'keydown'; }
    }
    document.addEventListener('keydown', onKey); document.addEventListener('keyup', onKey);

    function spawnObstacle() {
      var top = Math.random() < 0.45;
      if (top) obs.push({ kind: 'hook', x: W + 10, w: 12, y0: 0, y1: 34 + Math.random() * 58 });
      else { var hgt = 34 + Math.random() * 62; obs.push({ kind: 'chimney', x: W + 10, w: 16, y0: GROUND - hgt, y1: GROUND }); }
    }
    function spawnSnack() {
      var r = Math.random(), k = r < 0.08 ? 'bru' : r < 0.32 ? 'wafer' : 'chips';
      for (var tries = 0; tries < 8; tries++) {
        var y = 18 + Math.random() * (GROUND - 34);
        var clash = obs.some(function (o) { return o.x > W - 30 && y + 6 > o.y0 - 6 && y - 6 < o.y1 + 6; });
        if (!clash) { snacks.push({ k: k, x: W + 8, y: y, ph: Math.random() * 6 }); return; }
      }
    }
    function hit(o) { return 60 + 7 > o.x && 60 - 7 < o.x + o.w && gull.y + 4 > o.y0 && gull.y - 4 < o.y1; }

    function tick(now) {
      var dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (running && !ended) update(dt * (slow ? 0.7 : 1), dt);
      draw(now);
      if (running) raf = requestAnimationFrame(tick);
    }
    function update(dt, realDt) {
      clock += realDt;
      speed = 70 + Math.min(1, clock / LENGTH) * 45;
      gull.vy += (holding ? -430 : 260) * dt; gull.vy = Math.max(-110, Math.min(120, gull.vy));
      gull.y += gull.vy * dt; gull.flap += dt * (holding ? 14 : 5);
      if (gull.y < 8) { gull.y = 8; gull.vy = 0; }
      if (gull.y > GROUND - 6) { gull.y = GROUND - 6; gull.vy = 0; }
      spawnO -= dt; if (spawnO <= 0) { spawnObstacle(); spawnO = 1.25 + Math.random() * 0.8 - Math.min(0.4, clock / 150); }
      spawnS -= dt; if (spawnS <= 0) { spawnSnack(); spawnS = 0.45 + Math.random() * 0.45; }
      obs.forEach(function (o) { o.x -= speed * dt; if (!o.done && hit(o)) { o.done = true; ouch(); } });
      snacks.forEach(function (s) {
        s.x -= speed * dt;
        if (!s.got && Math.abs(s.x - 62) < 9 && Math.abs(s.y - gull.y) < 9) {
          s.got = true; var p = SNACK[s.k].pts; score += p; combo++;
          pops.push({ x: s.x, y: s.y, t: 0, txt: '+' + p });
          G.sfx(s.k === 'chips' ? 'blip' : 'pickup');
        }
      });
      pops.forEach(function (p) { p.t += dt; p.y -= 14 * dt; });
      obs = obs.filter(function (o) { return o.x > -30; });
      snacks = snacks.filter(function (s) { return s.x > -10 && !s.got; });
      pops = pops.filter(function (p) { return p.t < 0.8; });
      if (clock >= LENGTH || lives <= 0) end();
    }
    function ouch() {
      if (clock - hurtT < 1.3) return;
      hurtT = clock; lives--; combo = 0; G.sfx('nope');
      stat.textContent = lives > 0 ? 'Ouch. ' + lives + ' feather' + (lives > 1 ? 's' : '') + ' left.' : 'Out of feathers.';
    }

    function drawGull(g, x, y, t, blink) {
      if (blink && Math.floor(t / 90) % 2) return;
      var OL = '#0b0f14', up = Math.sin(gull.flap) > 0;
      A.R(g, OL, x - 8, y - 3, 15, 7); A.R(g, C.white, x - 7, y - 2, 13, 5);
      A.R(g, C.greyL, x - 7, y - 2, 6, 2); A.R(g, OL, x - 10, y - 1, 3, 3);
      A.R(g, OL, x + 5, y - 6, 6, 6); A.R(g, C.white, x + 6, y - 5, 4, 4); A.P(g, OL, x + 8, y - 4);
      A.R(g, C.yellow, x + 10, y - 3, 4, 1); A.P(g, C.red, x + 12, y - 3);
      if (up) { A.R(g, OL, x - 4, y - 10, 8, 8); A.R(g, C.greyL, x - 3, y - 9, 6, 7); A.R(g, C.greyD, x - 3, y - 9, 6, 2); }
      else { A.R(g, OL, x - 4, y + 2, 8, 7); A.R(g, C.greyL, x - 3, y + 2, 6, 6); A.R(g, C.greyD, x - 3, y + 7, 6, 1); }
    }
    function drawSnack(g, s, t) {
      var x = s.x | 0, y = (s.y + Math.sin(t / 250 + s.ph) * 1.5) | 0;
      if (s.k === 'chips') { A.R(g, C.ink, x - 4, y - 2, 9, 7); A.R(g, C.paper, x - 3, y - 1, 7, 5); A.R(g, C.yellow, x - 3, y - 5, 1, 4); A.R(g, C.yellow, x - 1, y - 6, 1, 5); A.R(g, C.yellow, x + 1, y - 5, 1, 4); A.R(g, C.yellowL, x + 3, y - 4, 1, 3); }
      else if (s.k === 'wafer') { A.R(g, C.ink, x - 6, y - 3, 13, 7); A.R(g, C.red, x - 5, y - 2, 11, 5); A.R(g, C.yellow, x - 5, y, 11, 1); A.R(g, C.paper, x - 2, y - 2, 4, 2); }
      else { A.R(g, C.ink, x - 3, y - 6, 7, 12); A.R(g, C.orange, x - 2, y - 5, 5, 10); A.R(g, C.greyL, x - 2, y - 5, 5, 1); A.R(g, '#2c6fb0', x - 2, y - 2, 5, 3); A.R(g, C.paper, x - 1, y - 1, 3, 1); }
    }
    function draw(t) {
      if (!cv) return;
      var g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
      var off = clock * 70;
      var grd = g.createLinearGradient(0, 0, 0, H); grd.addColorStop(0, '#24305f'); grd.addColorStop(0.6, '#b35a5a'); grd.addColorStop(1, '#f0a25a');
      g.fillStyle = grd; g.fillRect(0, 0, W, H);
      A.Disc(g, 'rgba(255,230,170,0.85)', 236, 46, 7);
      far.forEach(function (b) { var x = ((b.x - off * 0.2) % (W + 40) + W + 40) % (W + 40) - 20; A.R(g, '#5a3a5e', x, GROUND - 30 - b.h, 18, b.h + 30); });
      sky.forEach(function (b) {
        var x = ((b.x - off * 0.45) % (W + 40) + W + 40) % (W + 40) - 20;
        A.R(g, '#2c2440', x, GROUND - 14 - b.h, b.w, b.h + 14);
        if (b.lit > 0.4) A.R(g, C.glass, x + 3, GROUND - 6 - b.h, 2, 2);
        if (b.lit > 0.7) A.R(g, C.glass, x + 3, GROUND - b.h + 2, 2, 2);
      });
      A.R(g, '#1d4d6b', 0, GROUND, W, H - GROUND);
      for (var k = 0; k < 16; k++) A.R(g, '#3b7ea3', ((k * 29 - off) % W + W) % W, GROUND + 4 + (k % 4) * 4, 6, 1);
      obs.forEach(function (o) {
        var x = o.x | 0;
        if (o.kind === 'chimney') {
          A.R(g, C.ink, x - 1, o.y0 - 1, o.w + 2, o.y1 - o.y0 + 1); A.R(g, C.red, x, o.y0, o.w, o.y1 - o.y0);
          for (var yy = o.y0 + 4; yy < o.y1; yy += 5) A.R(g, C.redD, x, yy, o.w, 1);
          A.R(g, C.ink, x - 2, o.y0 - 4, o.w + 4, 4); A.R(g, C.stoneD, x + 3, o.y0 - 8, 4, 4); A.R(g, C.stoneD, x + 9, o.y0 - 7, 4, 3);
        } else {
          A.R(g, C.greyD, x + o.w / 2 - 1, 0, 2, o.y1 - 8);
          A.R(g, C.ink, x - 1, o.y1 - 10, o.w + 2, 10); A.R(g, C.yellow, x, o.y1 - 9, o.w, 8); A.R(g, C.ink, x + 2, o.y1 - 6, o.w - 4, 2);
        }
      });
      snacks.forEach(function (s) { drawSnack(g, s, t); });
      if (gull) drawGull(g, 60, gull.y | 0, t, clock - hurtT < 1.3);
      pops.forEach(function (p) { A.Text(g, C.yellowL, p.txt, p.x | 0, p.y | 0); });
      if (!G_reduce()) for (var r = 0; r < 26; r++) { var rx = (r * 47 + t / 6) % W, ry = (r * 61 + t / 3) % GROUND; A.R(g, 'rgba(200,220,255,0.35)', W - rx, ry, 1, 3); }
      A.R(g, 'rgba(7,10,28,0.65)', 0, 0, W, 12);
      A.Text(g, C.yellowL, 'SCORE ' + (score || 0) + ' / ' + TARGET, 4, 3);
      A.Text(g, C.paper, 'TIME ' + Math.max(0, Math.ceil(LENGTH - (clock || 0))), 140, 3);
      for (var f = 0; f < 3; f++) A.R(g, f < lives ? C.paper : C.greyD, 250 + f * 12, 3, 8, 5);
    }
    function G_reduce() { return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches; }

    function end() {
      ended = true; holding = false;
      var win = score >= TARGET, newBest = score > best;
      if (newBest) { best = score; try { localStorage.setItem('ooh-gullrun-best', String(best)); } catch (e) { /* ignore */ } }
      G.sfx(win ? 'win' : 'nope');
      setTimeout(function () {
        running = false; cancelAnimationFrame(raf);
        finish(G, root, close, win, win ? 'The Golden Seagull is yours' : (lives <= 0 ? 'Grounded' : 'Time\'s up'),
          '<p>You scored <strong>' + score + '</strong>' + (newBest ? ', a new personal best' : ' (your best is ' + best + ')') + '. ' +
          (win ? 'That is more snacks than any seagull on Sauchiehall Street has managed, and they have been training for years.</p><p>James has a golden prize for you, and your certificate now carries the Golden Seagull seal.' :
            'The Golden Seagull needs ' + TARGET + '. Tip: stay low between chimneys, and go out of your way for the Irn-Bru.') + '</p>',
          []);
        var foot = root.querySelector('.lg-card-foot');
        if (foot && !win) { var again = btn('Fly again', 'lg-btn-ghost'); again.addEventListener('click', intro); foot.insertBefore(again, foot.firstChild); }
      }, 700);
    }

    intro();
    return function () { running = false; cancelAnimationFrame(raf); document.removeEventListener('keydown', onKey); document.removeEventListener('keyup', onKey); };
  };

  window.LedgerGames = games;
})();
