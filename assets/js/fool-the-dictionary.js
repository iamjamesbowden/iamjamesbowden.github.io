/* Fool the dictionary: a word-list sentiment toy for the AG952 / AG983 teaser page.
   Short teaching lists in the spirit of Loughran and McDonald (2011), not the full dictionary. */
(function () {
  'use strict';

  var POS = 'able achieve achieved achievement achievements achieving advantage advantages attractive benefit benefited benefits best better boost boosted breakthrough confident delighted efficiency efficient enhance enhanced enjoy excellent exceptional excited favorable favourable gain gained gains good great greater greatest happy improve improved improvement improvements improving innovative opportunities opportunity optimistic outperform outperformed pleased positive profitable profitability progress rebound rewarding stability stable strength strengths strong stronger strongest succeed succeeded success successful superior';
  var NEG = 'adverse adversely bankruptcy challenge challenges challenging closure concern concerns critical crisis decline declined declines declining decrease decreased default deficit delay delayed delays deteriorate deteriorated difficult difficulties difficulty disappointed disappointing downturn fail failed failure fraud impairment impaired lawsuit layoffs litigation loss losses negative penalties penalty poor problem problems recall restructuring shortfall slowdown terminated termination unfavorable unfavourable weak weaker weakness worse worst writedown';
  var UNC = 'anticipate approximate approximately assume assumption assumptions believe believed believes could depend depending depends fluctuate fluctuations may might perhaps possible possibly probable probably risk risks risky uncertain uncertainties uncertainty unclear unknown unpredictable variable volatile volatility';
  /* Everyday words that general-purpose lists such as the Harvard General Inquirer count as negative,
     but that are neutral in finance (Loughran and McDonald 2011 name tax, cost, capital, board,
     liability, foreign and vice). */
  var GEN = 'board capital cost costs crude expense expenses foreign liabilities liability mine mines tax taxes vice';
  var NEGATORS = 'not no never neither nor without cannot isnt wasnt arent werent didnt doesnt dont wont couldnt shouldnt hasnt havent hadnt';

  function set(s) { var o = Object.create(null); s.split(' ').forEach(function (w) { o[w] = true; }); return o; }
  var P = set(POS), N = set(NEG), U = set(UNC), G = set(GEN), NOT = set(NEGATORS);

  /* Score a text. opts.general: add the everyday negatives. opts.negation: flip a positive word
     that has a negator within the three words before it (the rule Loughran and McDonald use). */
  function score(text, opts) {
    var parts = text.split(/([A-Za-z’']+)/);
    var tokens = [], words = 0, recent = [];
    var res = { pos: 0, neg: 0, unc: 0, flipped: 0, words: 0, tokens: tokens, usedNegator: false };
    for (var i = 0; i < parts.length; i++) {
      var raw = parts[i];
      if (i % 2 === 0) { if (raw) tokens.push({ t: raw }); continue; }
      var w = raw.toLowerCase().replace(/[’']/g, '');
      words++;
      var tag = null;
      if (P[w]) {
        var negated = recent.some(function (r) { return NOT[r]; });
        if (negated) res.usedNegator = true;
        if (negated && opts.negation) { tag = 'flip'; res.neg++; res.flipped++; }
        else { tag = 'pos'; res.pos++; }
      } else if (N[w] || (opts.general && G[w])) { tag = N[w] ? 'neg' : 'gen'; res.neg++; }
      else if (U[w]) { tag = 'unc'; res.unc++; }
      tokens.push({ t: raw, tag: tag });
      recent.push(w); if (recent.length > 3) recent.shift();
    }
    res.words = words;
    res.tone = (res.pos + res.neg) ? (res.pos - res.neg) / (res.pos + res.neg) : 0;
    return res;
  }

  function verdict(t) { return t > 0.15 ? 'Upbeat' : t < -0.15 ? 'Gloomy' : 'Neutral'; }
  function esc(s) { return s.replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var LABEL = { pos: 'positive', neg: 'negative', gen: 'negative in a general-purpose list only', unc: 'uncertain', flip: 'positive, flipped by a negation' };

  function highlight(res) {
    return res.tokens.map(function (k) {
      if (!k.tag) return esc(k.t);
      return '<mark class="w-' + k.tag + '" title="' + LABEL[k.tag] + '">' + esc(k.t) + '</mark>';
    }).join('');
  }

  /* ---------- Round 1: predict, then reveal ---------- */
  document.querySelectorAll('.ftd-predict').forEach(function (card) {
    var text = card.querySelector('.ftd-quote').textContent.trim();
    var opts = { general: card.dataset.general === 'true', negation: false };
    var out = card.querySelector('.ftd-reveal');
    card.querySelectorAll('.ftd-choice button').forEach(function (b) {
      b.addEventListener('click', function () {
        card.querySelectorAll('.ftd-choice button').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); x.disabled = true; });
        var r = score(text, opts), v = verdict(r.tone);
        var right = b.dataset.v === v;
        out.innerHTML = '<p class="ftd-verdict ' + (right ? 'ok' : 'no') + '">' + (right ? 'You read the machine.' : 'Not quite.') +
          ' The dictionary says <strong>' + v + '</strong> (tone ' + r.tone.toFixed(2) + ').</p>' +
          '<p class="ftd-hl">' + highlight(r) + '</p><p>' + card.dataset.lesson + '</p>';
        out.hidden = false;
        card.classList.add('done', right ? 'right' : 'wrong');
        tally();
      });
    });
  });
  function tally() {
    var done = document.querySelectorAll('.ftd-predict.done').length;
    var right = document.querySelectorAll('.ftd-predict.right').length;
    var el = document.getElementById('ftd-tally');
    if (el && done === document.querySelectorAll('.ftd-predict').length) {
      el.textContent = 'You read the machine ' + right + ' out of ' + done + ' times. ' +
        (right === done ? 'Suspiciously good. Now try to break it.' : 'Word lists are blunter than people. Now use that against it.');
      el.hidden = false;
    }
  }

  /* ---------- Round 2: the sandbox ---------- */
  var box = document.getElementById('ftd-text');
  if (!box) return;
  var gen = document.getElementById('ftd-general'), neg = document.getElementById('ftd-negation');
  var hl = document.getElementById('ftd-hl'), meter = document.getElementById('ftd-needle'), vtxt = document.getElementById('ftd-v');
  var counts = { pos: document.getElementById('ftd-pos'), neg: document.getElementById('ftd-neg'), unc: document.getElementById('ftd-unc') };
  var won = {};

  function award(id, msg) {
    if (won[id]) return;
    won[id] = true;
    var li = document.querySelector('[data-goal="' + id + '"]');
    if (li) { li.classList.add('won'); li.querySelector('.ftd-goal-msg').textContent = msg; }
    var n = Object.keys(won).length, total = document.querySelectorAll('[data-goal]').length;
    document.getElementById('ftd-progress').textContent = n + ' of ' + total + ' challenges done';
    if (n === total) document.getElementById('ftd-finale').hidden = false;
  }

  function update() {
    var text = box.value;
    var o = { general: gen.checked, negation: neg.checked };
    var r = score(text, o);
    hl.innerHTML = highlight(r) || '<span class="muted">Your highlighted text appears here.</span>';
    counts.pos.textContent = r.pos; counts.neg.textContent = r.neg; counts.unc.textContent = r.unc;
    meter.style.left = (50 + r.tone * 50) + '%';
    vtxt.textContent = (r.pos + r.neg) ? verdict(r.tone) + ' (' + (r.tone >= 0 ? '+' : '') + r.tone.toFixed(2) + ')' : 'No tone words yet';

    /* Challenge checks */
    if (r.pos >= 3 && r.tone >= 0.5) award('spin', 'Spin achieved. Investor relations would be proud.');
    var plain = score(text, { general: o.general, negation: false });
    if (plain.usedNegator && plain.tone > 0 && !o.negation) award('negate', 'Fooled it. Now tick "Handle negation" and watch your positive words flip.');
    var fin = score(text, { general: false, negation: o.negation }), gp = score(text, { general: true, negation: o.negation });
    if (fin.pos + fin.neg === 0 && gp.neg >= 2) award('domain', 'A dull finance sentence that a general-purpose list calls gloomy: the problem Loughran and McDonald set out to fix.');
  }
  [box, gen, neg].forEach(function (el) { el.addEventListener('input', update); el.addEventListener('change', update); });
  document.querySelectorAll('[data-try]').forEach(function (b) {
    b.addEventListener('click', function () { box.value = b.dataset.try; update(); box.focus(); });
  });
  update();
})();
