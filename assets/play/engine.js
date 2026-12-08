/* The Midnight Ledger: the adventure engine.
   Canvas for the pictures, plain HTML for everything you can click, read or hear,
   so the game works with a mouse, a finger, a keyboard or a screen reader. */
(function () {
  'use strict';

  var A = window.LedgerArt, W = A.W, H = A.H;
  var DATA = window.LEDGER_DATA || {};
  var SAVE_KEY = 'out-of-office-hours-v1';
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var $ = function (id) { return document.getElementById(id); };
  var canvas, g, overlay, tip, lineEl, whereEl, chipsEl, choicesEl, invEl, stampsEl, modal, modalBody, live, titleScreen;

  /* ---------- State ---------- */
  var S;
  function fresh() {
    return { room: 'street', x: 150, y: 156, face: 'right', inv: [], stamps: {}, flags: {}, who: null, visited: {}, started: false };
  }
  function save() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) { /* private mode */ } }
  function load() {
    try { var s = JSON.parse(localStorage.getItem(SAVE_KEY)); if (s && s.room) return s; } catch (e) { /* ignore */ }
    return null;
  }

  var player = { x: 150, y: 156, face: 'right', frame: 0, tx: null, ty: null, resolve: null, kx: 0, ky: 0, talk: false };
  var ROOMS = {}, ITEMS = {}, room = null;
  var busy = false, selected = null, hoverHot = null, fade = 0, fadeDir = 0, t0 = performance.now(), now = 0;
  var speaking = {}; /* actor id -> true while talking */
  var effects = [];  /* confetti etc. */
  var started = false;

  /* ---------- Geometry ---------- */
  function walkBox() { return room.walk; }
  function clampWalk(x, y) {
    var w = walkBox();
    y = Math.max(w.y0, Math.min(w.y1, y));
    var f = (y - w.y0) / Math.max(1, w.y1 - w.y0);
    var xl = w.xl0 + (w.xl1 - w.xl0) * f, xr = w.xr0 + (w.xr1 - w.xr0) * f;
    x = Math.max(xl, Math.min(xr, x));
    if (w.block) w.block.forEach(function (b) {
      if (x > b[0] && x < b[0] + b[2] && y > b[1] && y < b[1] + b[3]) {
        var dTop = y - b[1], dBot = b[1] + b[3] - y, dL = x - b[0], dR = b[0] + b[2] - x;
        var m = Math.min(dTop, dBot, dL, dR);
        if (m === dTop) y = b[1]; else if (m === dBot) y = b[1] + b[3]; else if (m === dL) x = b[0]; else x = b[0] + b[2];
      }
    });
    return [x, y];
  }
  function scaleAt(y) {
    var w = room.walk, s = room.scale || [0.85, 1.1];
    var f = (y - w.y0) / Math.max(1, w.y1 - w.y0);
    return s[0] + (s[1] - s[0]) * Math.max(0, Math.min(1, f));
  }
  function npcList() { return (room.npcs || []).filter(function (n) { return !n.show || n.show(S); }); }
  function actorPos(id) {
    if (id === 'player') { var s = scaleAt(player.y); return { x: player.x, y: player.y - A.SH * s - 2 }; }
    var n = npcList().filter(function (k) { return k.id === id; })[0];
    if (n) {
      if (n.head) return { x: n.head[0], y: n.head[1] };
      var sc = n.scale || scaleAt(n.y);
      return { x: n.x, y: n.y - A.SH * sc - 2 };
    }
    return { x: W / 2, y: 30 };
  }
  function hotRect(h) {
    if (h.npc) {
      var n = npcList().filter(function (k) { return k.id === h.npc; })[0];
      if (!n) return null;
      if (n.rect) return n.rect;
      var sc = n.scale || scaleAt(n.y);
      return [n.x - 9 * sc, n.y - A.SH * sc, 18 * sc, A.SH * sc];
    }
    return h.rect;
  }
  function visibleHots() {
    return (room.hotspots || []).filter(function (h) { return (!h.show || h.show(S)) && hotRect(h); });
  }
  function hotAt(x, y) {
    var hs = visibleHots();
    for (var i = hs.length - 1; i >= 0; i--) {
      var r = hotRect(hs[i]);
      if (x >= r[0] && x < r[0] + r[2] && y >= r[1] && y < r[1] + r[3]) return hs[i];
    }
    return null;
  }

  /* ---------- Sound (off until asked for) ---------- */
  var audio = { on: false, ctx: null, music: null };
  function actx() {
    if (!audio.ctx) { var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; audio.ctx = new AC(); }
    if (audio.ctx.state === 'suspended') audio.ctx.resume();
    return audio.ctx;
  }
  function tone(freq, dur, type, vol, when) {
    if (!audio.on) return;
    var c = actx(); if (!c) return;
    var o = c.createOscillator(), v = c.createGain();
    o.type = type || 'square'; o.frequency.value = freq;
    var t = (when || c.currentTime);
    v.gain.setValueAtTime(vol || 0.04, t); v.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(v); v.connect(c.destination); o.start(t); o.stop(t + dur + 0.02);
  }
  var SFX = {
    blip: function () { tone(520 + Math.random() * 180, 0.05, 'square', 0.02); },
    door: function () { tone(140, 0.12, 'triangle', 0.08); tone(90, 0.2, 'triangle', 0.06, actx() && actx().currentTime + 0.08); },
    pickup: function () { [660, 880, 1320].forEach(function (f, i) { tone(f, 0.08, 'square', 0.035, actx() && actx().currentTime + i * 0.07); }); },
    stamp: function () { tone(110, 0.15, 'sawtooth', 0.06); [523, 659, 784, 1047].forEach(function (f, i) { tone(f, 0.12, 'square', 0.035, actx() && actx().currentTime + 0.12 + i * 0.09); }); },
    nope: function () { tone(180, 0.12, 'square', 0.04); tone(140, 0.16, 'square', 0.04, actx() && actx().currentTime + 0.1); },
    win: function () { [523, 659, 784, 1047, 784, 1047, 1319].forEach(function (f, i) { tone(f, 0.14, 'square', 0.035, actx() && actx().currentTime + i * 0.11); }); }
  };
  function sfx(n) { if (audio.on && SFX[n]) try { SFX[n](); } catch (e) { /* ignore */ } }
  /* A small looping tune: bass and arpeggio, original */
  function startMusic() {
    var c = actx(); if (!c || audio.music) return;
    var chords = [[220, 261.6, 329.6], [174.6, 220, 261.6], [196, 246.9, 293.7], [164.8, 207.7, 246.9]];
    var step = 0, next = c.currentTime + 0.1, bpm = 0.21;
    audio.music = setInterval(function () {
      while (next < c.currentTime + 0.3) {
        var ch = chords[Math.floor(step / 8) % 4];
        if (step % 8 === 0) tone(ch[0] / 2, bpm * 7, 'triangle', 0.05, next);
        tone(ch[[0, 1, 2, 1][step % 4]] * 2, bpm * 0.8, 'square', 0.012, next);
        next += bpm; step++;
      }
    }, 100);
  }
  function stopMusic() { if (audio.music) { clearInterval(audio.music); audio.music = null; } }

  /* ---------- Speech ---------- */
  var COLOURS = { player: '#ffe27a', fergus: '#9fc3ff', morag: '#7fe0cf', james: '#c6f08e', dee: '#e7b6ff', gull: '#ffffff', tv: '#ffd27a', narrator: '#f4f6f3', phone: '#9ff0ff', screen: '#59f0c8' };
  var NAMES = { player: 'You', fergus: 'Fergus', morag: 'Morag', james: 'James', dee: 'Dee', gull: 'Seagull', tv: 'TV', narrator: '', phone: 'Phone', screen: 'Screen' };
  var skipSpeech = null;
  function announce(txt) { live.textContent = ''; setTimeout(function () { live.textContent = txt; }, 30); }
  function say(who, text, opts) {
    opts = opts || {};
    return new Promise(function (resolve) {
      var b = document.createElement('div');
      b.className = 'lg-say' + (who === 'narrator' ? ' lg-narr' : '');
      b.style.color = COLOURS[who] || '#fff';
      var subs = document.getElementById('lg-subs');
      var useSubs = subs && window.matchMedia && window.matchMedia('(max-width: 760px)').matches;
      if (useSubs) {
        b.className += ' lg-sub';
        if (NAMES[who]) { var nmEl = document.createElement('span'); nmEl.className = 'lg-sub-name'; nmEl.textContent = NAMES[who] + ':'; b.appendChild(nmEl); }
        b.appendChild(document.createTextNode(text));
        subs.innerHTML = ''; subs.appendChild(b);
      } else {
        b.textContent = text;
        overlay.appendChild(b);
        var pos = who === 'narrator' ? { x: W / 2, y: H * 0.42, centre: true } : actorPos(who);
        placeBubble(b, pos);
      }
      speaking[who] = true;
      if (who === 'player') player.talk = true;
      var nm = NAMES[who];
      announce((nm ? nm + ': ' : '') + text);
      sfx('blip');
      var done = false;
      var ms = reduceMotion ? 99999 : Math.max(1800, 900 + text.length * 55);
      if (opts.wait) ms = 99999;
      var timer = setTimeout(finish, ms);
      function finish() {
        if (done) return; done = true; clearTimeout(timer);
        b.remove(); speaking[who] = false; if (who === 'player') player.talk = false;
        skipSpeech = null; resolve();
      }
      skipSpeech = finish;
      var hint = document.createElement('span'); hint.className = 'lg-say-more'; hint.textContent = '▸'; hint.setAttribute('aria-hidden', 'true');
      b.appendChild(hint);
    });
  }
  function placeBubble(b, pos) {
    var sw = overlay.clientWidth, sh = overlay.clientHeight;
    var px = pos.x / W * sw, py = pos.y / H * sh;
    b.style.left = '0px'; b.style.top = '0px';
    var bw = b.offsetWidth, bh = b.offsetHeight;
    var left = Math.max(4, Math.min(sw - bw - 4, px - bw / 2));
    var top = pos.centre ? Math.max(4, py - bh / 2) : Math.max(4, py - bh - 4);
    b.style.left = left + 'px'; b.style.top = top + 'px';
  }

  /* ---------- Walking ---------- */
  function walkTo(x, y) {
    var p = clampWalk(x, y);
    return new Promise(function (resolve) {
      if (player.resolve) player.resolve();
      player.tx = p[0]; player.ty = p[1]; player.resolve = resolve;
      if (Math.abs(p[0] - player.x) < 1 && Math.abs(p[1] - player.y) < 1) { player.tx = null; player.resolve = null; resolve(); }
    });
  }
  function updatePlayer(dt) {
    var speed = (reduceMotion ? 180 : 62) * scaleAt(player.y);
    var moving = false;
    if (player.kx || player.ky) {
      if (player.resolve) { player.resolve(); player.resolve = null; }
      player.tx = null;
      var nx = player.x + player.kx * speed * dt, ny = player.y + player.ky * speed * dt * 0.6;
      var c = clampWalk(nx, ny); player.x = c[0]; player.y = c[1];
      player.face = Math.abs(player.kx) >= Math.abs(player.ky) ? (player.kx < 0 ? 'left' : 'right') : (player.ky < 0 ? 'up' : 'down');
      moving = true;
      checkEdges();
    } else if (player.tx !== null) {
      var dx = player.tx - player.x, dy = (player.ty - player.y), d = Math.sqrt(dx * dx + dy * dy);
      var stepLen = speed * dt;
      if (d <= stepLen) {
        player.x = player.tx; player.y = player.ty; player.tx = null;
        var r = player.resolve; player.resolve = null; if (r) r();
      } else {
        player.x += dx / d * stepLen; player.y += dy / d * stepLen * 0.8 / 0.8;
        player.face = Math.abs(dx) > Math.abs(dy) * 1.2 ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down');
        moving = true;
      }
    }
    if (moving) player.frame = Math.floor(now / 130) % 4; else player.frame = 0;
  }
  function checkEdges() {
    if (busy || !room.edges) return;
    room.edges.forEach(function (e) {
      if ((e.side === 'left' && player.x <= room.walk.xl0 + 1) || (e.side === 'right' && player.x >= room.walk.xr1 - 1)) {
        player.kx = 0; player.ky = 0;
        var h = (room.hotspots || []).filter(function (k) { return k.id === e.hot; })[0];
        if (h) activate(h);
      }
    });
  }

  /* ---------- Rooms ---------- */
  function enterRoom(id, entry) {
    room = ROOMS[id];
    S.room = id; S.visited[id] = true; track('room-' + id, 'Reached room: ' + id);
    var st = (room.entries && room.entries[entry || 'default']) || room.entries.default;
    player.x = st[0]; player.y = st[1]; player.face = st[2] || 'right'; player.tx = null;
    S.x = player.x; S.y = player.y; S.face = player.face;
    whereEl.textContent = room.name;
    canvas.setAttribute('aria-label', room.name + '. ' + room.desc);
    clearSelection();
    refreshUI();
    save();
    announce(room.name + '. ' + room.desc);
    return room.onEnter ? Promise.resolve(room.onEnter(G)).catch(function (e) { if (window.console) console.error(e); }) : Promise.resolve();
  }
  function go(id, entry) {
    sfx('door');
    return new Promise(function (resolve) {
      if (reduceMotion) { enterRoom(id, entry).then(resolve); return; }
      fadeDir = 1;
      var check = setInterval(function () {
        if (fade >= 1) {
          clearInterval(check);
          fadeDir = -1;
          enterRoom(id, entry).then(resolve);
        }
      }, 16);
    });
  }

  /* ---------- Verbs and hotspots ---------- */
  var VERB_LABEL = { look: 'Look at', talk: 'Talk to', use: 'Use', take: 'Pick up', open: 'Open', read: 'Read', play: 'Play', go: 'Go to', ask: 'Ask about', call: 'Call', push: 'Push', listen: 'Listen to', climb: 'Climb', give: 'Give' };
  var NOPE = ["I don't think that goes there.", "That would be a strange thing to do.", "Interesting idea. No.", "Even I can't make that work.", "Nothing happens. Thankfully."];

  function verbMenu(h) {
    return new Promise(function (resolve) {
      var keys = Object.keys(h.verbs);
      var menu = document.createElement('div');
      menu.className = 'lg-verbs';
      menu.setAttribute('role', 'menu');
      menu.setAttribute('aria-label', h.name);
      var head = document.createElement('p'); head.className = 'lg-verbs-head'; head.textContent = h.name; menu.appendChild(head);
      keys.forEach(function (k, i) {
        var b = document.createElement('button');
        b.type = 'button'; b.setAttribute('role', 'menuitem');
        b.textContent = (h.labels && h.labels[k]) || VERB_LABEL[k] || k;
        b.addEventListener('click', function (ev) { ev.stopPropagation(); close(k); });
        menu.appendChild(b);
      });
      var x = document.createElement('button'); x.type = 'button'; x.className = 'lg-verbs-x'; x.textContent = 'Never mind'; x.setAttribute('role', 'menuitem');
      x.addEventListener('click', function (ev) { ev.stopPropagation(); close(null); });
      menu.appendChild(x);
      overlay.appendChild(menu);
      var r = hotRect(h);
      var sw = overlay.clientWidth, sh = overlay.clientHeight;
      var cx = (r[0] + r[2] / 2) / W * sw, cy = (r[1] + r[3] / 2) / H * sh;
      var mw = menu.offsetWidth, mh = menu.offsetHeight;
      menu.style.left = Math.max(4, Math.min(sw - mw - 4, cx - mw / 2)) + 'px';
      menu.style.top = Math.max(4, Math.min(sh - mh - 4, cy - mh / 2)) + 'px';
      menu.querySelector('button').focus({ preventScroll: true });
      function onKey(ev) {
        if (ev.key === 'Escape') { ev.preventDefault(); close(null); }
        if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') {
          ev.preventDefault();
          var bs = Array.prototype.slice.call(menu.querySelectorAll('button')), i = bs.indexOf(document.activeElement);
          bs[(i + (ev.key === 'ArrowDown' ? 1 : bs.length - 1)) % bs.length].focus();
        }
      }
      function outside(ev) { if (!menu.contains(ev.target)) { ev.stopPropagation(); ev.preventDefault(); close(null); } }
      menu.addEventListener('keydown', onKey);
      setTimeout(function () { document.addEventListener('pointerdown', outside, true); }, 0);
      function close(v) {
        document.removeEventListener('pointerdown', outside, true);
        menu.remove();
        resolve(v);
      }
    });
  }

  function activate(h) {
    if (busy || !started) return;
    busy = true;
    hideTip();
    var item = selected;
    refreshUI();
    var run = (async function () {
      if (h.at) { await walkTo(h.at[0], h.at[1]); }
      if (h.face) player.face = h.face;
      else { var r = hotRect(h); if (r) player.face = (r[0] + r[2] / 2) < player.x - 4 ? 'left' : (r[0] + r[2] / 2) > player.x + 4 ? 'right' : (r[1] + r[3] < player.y - 10 ? 'up' : 'down'); }
      if (item) {
        clearSelection();
        var fn = h.useItem && (h.useItem[item] || h.useItem.any);
        if (fn) await fn(G, item);
        else { sfx('nope'); await say('player', NOPE[Math.floor(Math.random() * NOPE.length)]); }
        return;
      }
      if (h.exit && !h.verbs) { await go(h.exit, h.entry); return; }
      var keys = Object.keys(h.verbs || {});
      var verb = keys.length === 1 ? keys[0] : await verbMenu(h);
      if (verb) await h.verbs[verb](G);
    })();
    run.catch(function (e) { if (window.console) console.error(e); }).then(function () { busy = false; S.x = player.x; S.y = player.y; save(); refreshUI(); });
    return run;
  }

  /* ---------- Inventory ---------- */
  function give(id) { if (S.inv.indexOf(id) < 0) { S.inv.push(id); sfx('pickup'); refreshUI(); save(); announce('You now have: ' + ITEMS[id].name); } }
  function takeAway(id) { var i = S.inv.indexOf(id); if (i >= 0) S.inv.splice(i, 1); if (selected === id) selected = null; refreshUI(); save(); }
  function has(id) { return S.inv.indexOf(id) >= 0; }
  function clearSelection() { selected = null; if (canvas) canvas.classList.remove('lg-using'); }

  function iconCanvas(id) {
    var cv = document.createElement('canvas'); cv.width = 16; cv.height = 16; cv.className = 'lg-icon';
    var it = ITEMS[id]; if (it && it.icon) it.icon(cv.getContext('2d'), A);
    cv.setAttribute('aria-hidden', 'true');
    return cv;
  }

  /* ---------- Stamps ---------- */
  var STAMPS = [
    { id: 'library', label: 'Library', what: 'the tone detective' },
    { id: 'roof', label: 'Roof', what: 'plume patrol' },
    { id: 'lecture', label: 'Lecture 1', what: 'a module taster' },
    { id: 'boardroom', label: 'Boardroom', what: 'the boardroom challenge' }
  ];
  /* Visitor stats: each event counts once per browser session, and nothing is sent unless GoatCounter is set up. */
  var tracked = {};
  function track(name, title) {
    try {
      var key = 'ooh-t-' + name;
      if (tracked[name] || sessionStorage.getItem(key)) return;
      tracked[name] = true; sessionStorage.setItem(key, '1');
    } catch (e) { if (tracked[name]) return; tracked[name] = true; }
    var send = function () { if (window.goatcounter && window.goatcounter.count) window.goatcounter.count({ path: 'game/' + name, title: title || name, event: true }); };
    if (window.goatcounter && window.goatcounter.count) send(); else setTimeout(send, 3000);
  }
  function stamp(id) {
    if (S.stamps[id]) return false;
    S.stamps[id] = true; save(); sfx('stamp'); refreshUI();
    var n = Object.keys(S.stamps).length;
    track('stamp-' + id, 'Stamp won: ' + id); if (n === 4) track('stamps-all-four', 'All four stamps');
    announce('Visitor card stamped: ' + id + '. ' + n + ' of 4.');
    var el = stampsEl.querySelector('[data-stamp="' + id + '"]');
    if (el) { el.classList.add('lg-thunk'); setTimeout(function () { el.classList.remove('lg-thunk'); }, 900); }
    return true;
  }
  function stampCount() { return Object.keys(S.stamps).length; }

  /* ---------- Dialogue choices ---------- */
  function choose(options, prompt) {
    return new Promise(function (resolve) {
      options = options.filter(function (o) { return !o.show || o.show(S); });
      choicesEl.innerHTML = '';
      if (prompt) { var p = document.createElement('p'); p.className = 'lg-choices-head'; p.textContent = prompt; choicesEl.appendChild(p); }
      var ol = document.createElement('ol');
      options.forEach(function (o, i) {
        var li = document.createElement('li'), b = document.createElement('button');
        b.type = 'button'; b.textContent = o.text;
        if (o.seen && S.flags['seen:' + o.seen]) b.classList.add('lg-seen');
        b.addEventListener('click', function () { pick(o); });
        li.appendChild(b); ol.appendChild(li);
      });
      choicesEl.appendChild(ol);
      choicesEl.hidden = false; chipsEl.hidden = true;
      var first = choicesEl.querySelector('button'); if (first) first.focus({ preventScroll: true });
      function onKey(ev) {
        var n = parseInt(ev.key, 10);
        if (n >= 1 && n <= options.length) { ev.preventDefault(); pick(options[n - 1]); }
      }
      document.addEventListener('keydown', onKey);
      function pick(o) {
        document.removeEventListener('keydown', onKey);
        if (o.seen) S.flags['seen:' + o.seen] = true;
        choicesEl.hidden = true; chipsEl.hidden = false; choicesEl.innerHTML = '';
        resolve(o.value !== undefined ? o.value : o.text);
      }
    });
  }

  /* ---------- Cards and mini-games (modal) ---------- */
  var lastFocus = null;
  function openModal(build, opts) {
    opts = opts || {};
    return new Promise(function (resolve) {
      lastFocus = document.activeElement;
      modalBody.innerHTML = '';
      modal.className = 'lg-modal' + (opts.wide ? ' lg-wide' : '') + (opts.kind ? ' lg-' + opts.kind : '');
      modal.hidden = false;
      document.body.classList.add('lg-modal-open');
      var closed = false;
      function close(v) {
        if (closed) return; closed = true;
        modal.hidden = true; document.body.classList.remove('lg-modal-open');
        modal.removeEventListener('keydown', onKey);
        if (cleanup) try { cleanup(); } catch (e) { /* ignore */ }
        modalBody.innerHTML = '';
        if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
        resolve(v);
      }
      function onKey(ev) {
        if (ev.key === 'Escape') { ev.preventDefault(); close(null); }
        if (ev.key === 'Tab') {
          var f = modal.querySelectorAll('button, a[href], input, textarea, select, [tabindex="0"]');
          if (!f.length) return;
          var first = f[0], last = f[f.length - 1];
          if (ev.shiftKey && document.activeElement === first) { ev.preventDefault(); last.focus(); }
          else if (!ev.shiftKey && document.activeElement === last) { ev.preventDefault(); first.focus(); }
        }
      }
      modal.addEventListener('keydown', onKey);
      modal.querySelector('.lg-close').onclick = function () { close(null); };
      var cleanup = build(modalBody, close);
      var h = modalBody.querySelector('h2');
      if (h) { h.id = 'lg-modal-title'; h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
      modal.querySelector('.lg-modal-box').scrollTop = 0;
    });
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function url(u) { return /^https?:|^mailto:/.test(u) ? u : (DATA.base || '/').replace(/\/$/, '') + u; }
  function card(o) {
    return openModal(function (el, close) {
      var h = '';
      if (o.kicker) h += '<p class="lg-kicker">' + esc(o.kicker) + '</p>';
      h += '<h2>' + esc(o.title) + '</h2>';
      h += '<div class="lg-card-body">' + o.html + '</div>';
      if (o.links && o.links.length) {
        h += '<ul class="lg-links">' + o.links.map(function (l) {
          return '<li><a href="' + esc(url(l.href)) + '"' + (/^https?:/.test(l.href) ? ' target="_blank" rel="noopener"' : '') + '>' + esc(l.text) + '</a>' + (l.note ? ' <span>' + esc(l.note) + '</span>' : '') + '</li>';
        }).join('') + '</ul>';
      }
      h += '<p class="lg-card-foot"><button type="button" class="lg-btn" data-close>' + esc(o.button || 'Back to the game') + '</button></p>';
      el.innerHTML = h;
      el.querySelector('[data-close]').addEventListener('click', function () { close(true); });
    }, { kind: o.kind || 'card' });
  }
  function minigame(id, opts) {
    var game = window.LedgerGames && window.LedgerGames[id];
    if (!game) return Promise.resolve(null);
    G.currentGame = id;
    return openModal(function (el, close) { return game(el, close, G, opts || {}); }, { wide: true, kind: 'game' });
  }

  function showFrame(src, title, note) {
    return openModal(function (el, close) {
      el.innerHTML = '<p class="lg-kicker">' + esc(note || 'Now showing') + '</p><h2>' + esc(title) + '</h2>' +
        '<div class="lg-frame-wrap"><iframe src="' + esc(url(src)) + '" title="' + esc(title) + '" allow="microphone; autoplay; fullscreen" allowfullscreen loading="lazy"></iframe></div>' +
        '<p class="lg-card-foot"><button type="button" class="lg-btn" data-close>Back to the game</button> <a class="lg-btn lg-btn-ghost" href="' + esc(url(src)) + '" target="_blank" rel="noopener">Open full screen in a new tab</a></p>';
      el.querySelector('[data-close]').addEventListener('click', function () { close(true); });
    }, { wide: true, kind: 'frame' });
  }

  /* ---------- Effects ---------- */
  function confetti() {
    var cols = ['#f1c232', '#3a9a8f', '#e86a92', '#9fc3ff', '#ffffff', '#e8742c'];
    for (var i = 0; i < 140; i++) effects.push({ x: Math.random() * W, y: -Math.random() * 80, vx: (Math.random() - 0.5) * 30, vy: 20 + Math.random() * 40, c: cols[i % cols.length], life: 6 });
  }

  /* ---------- UI refresh ---------- */
  function refreshUI() {
    if (!room) return;
    /* hotspot chips */
    chipsEl.innerHTML = '';
    var hs = visibleHots().filter(function (h) { return !h.hidden; });
    hs.forEach(function (h) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'lg-chip' + (h.exit ? ' lg-chip-exit' : '') + (h.highlight && h.highlight(S) ? ' lg-chip-hot' : '');
      b.textContent = (h.exit ? '→ ' : '') + h.name;
      b.disabled = busy;
      b.addEventListener('click', function () { activate(h); });
      b.addEventListener('focus', function () { hoverHot = h; });
      b.addEventListener('blur', function () { if (hoverHot === h) hoverHot = null; });
      b.addEventListener('mouseenter', function () { hoverHot = h; });
      b.addEventListener('mouseleave', function () { if (hoverHot === h) hoverHot = null; });
      chipsEl.appendChild(b);
    });
    /* inventory */
    invEl.innerHTML = '';
    if (!S.inv.length) { var e = document.createElement('li'); e.className = 'lg-empty'; e.textContent = 'Empty, apart from fluff.'; invEl.appendChild(e); }
    S.inv.forEach(function (id) {
      var it = ITEMS[id];
      var li = document.createElement('li'), b = document.createElement('button');
      b.type = 'button'; b.className = 'lg-item';
      b.setAttribute('aria-pressed', selected === id ? 'true' : 'false');
      b.title = it.desc;
      b.appendChild(iconCanvas(id));
      var sp = document.createElement('span'); sp.textContent = it.name; b.appendChild(sp);
      b.addEventListener('click', function () { selectItem(id); });
      li.appendChild(b); invEl.appendChild(li);
    });
    /* stamps */
    STAMPS.forEach(function (s) {
      var el = stampsEl.querySelector('[data-stamp="' + s.id + '"]');
      if (el) { el.classList.toggle('lg-stamped', !!S.stamps[s.id]); el.title = s.label + ': ' + (S.stamps[s.id] ? 'stamped' : 'win ' + s.what); el.setAttribute('aria-label', el.title); }
    });
    var cnt = stampsEl.querySelector('.lg-count'); if (cnt) cnt.textContent = stampCount() + ' / 4';
    stampsEl.hidden = !has('badge');
    updateLine();
  }
  function selectItem(id) {
    if (busy) return;
    if (selected === id) { clearSelection(); refreshUI(); return; }
    selected = id;
    canvas.classList.add('lg-using');
    refreshUI();
    announce('Use ' + ITEMS[id].name + ' with what? ' + ITEMS[id].desc);
  }
  function updateLine() {
    var txt;
    if (selected) txt = 'Use ' + ITEMS[selected].name + ' with ' + (hoverHot ? hoverHot.name : '…') ;
    else if (hoverHot) txt = (hoverHot.exit && !hoverHot.verbs ? 'Go to ' : (hoverHot.verb ? hoverHot.verb + ' ' : '')) + hoverHot.name;
    else txt = busy ? '' : 'Walk to';
    lineEl.textContent = txt;
    if (selected) lineEl.title = ITEMS[selected].desc;
  }
  function showTip(x, y, text) { tip.textContent = text; tip.hidden = false; tip.style.left = x + 'px'; tip.style.top = y + 'px'; }
  function hideTip() { tip.hidden = true; }

  /* ---------- Render loop ---------- */
  function frame(tms) {
    var dt = Math.min(0.05, (tms - (frame.last || tms)) / 1000); frame.last = tms;
    now = tms - t0;
    if (room) {
      updatePlayer(dt);
      g.drawImage(A.background(room.id), 0, 0);
      if (room.anim) room.anim(g, now, S, A);
      var actors = [];
      if (started) actors.push({ y: player.y, draw: function () { A.drawPerson(g, 'player', player.x, player.y, scaleAt(player.y), player.frame + (player.talk ? Math.floor(now / 180) % 2 : 0) * 0, player.face, player.talk && Math.floor(now / 150) % 2); } });
      npcList().forEach(function (n) {
        actors.push({ y: n.y, draw: function () {
          if (n.draw) n.draw(g, now, S, A, !!speaking[n.id]);
          else A.drawPerson(g, n.look || n.id, n.x, n.y, n.scale || scaleAt(n.y), n.frame ? n.frame(now) : 0, typeof n.face === 'function' ? n.face(player) : (n.face || 'down'), speaking[n.id] && Math.floor(now / 150) % 2);
        } });
      });
      (room.props || []).forEach(function (p) { if (!p.show || p.show(S)) actors.push({ y: p.y, draw: function () { p.draw(g, now, S, A); } }); });
      actors.sort(function (a, b) { return a.y - b.y; });
      actors.forEach(function (a) { a.draw(); });
      if (room.front) room.front(g, now, S, A);
      /* highlight hovered hotspot */
      if (hoverHot && !busy) {
        var r = hotRect(hoverHot);
        if (r) {
          g.fillStyle = 'rgba(255,226,122,0.9)';
          var bl = Math.floor(now / 250) % 2;
          for (var i = 0; i < r[2]; i += 2) { g.fillRect(r[0] + i + bl, r[1], 1, 1); g.fillRect(r[0] + i + 1 - bl, r[1] + r[3] - 1, 1, 1); }
          for (var j = 0; j < r[3]; j += 2) { g.fillRect(r[0], r[1] + j + bl, 1, 1); g.fillRect(r[0] + r[2] - 1, r[1] + j + 1 - bl, 1, 1); }
        }
      }
      /* walk target marker */
      if (player.tx !== null && !busy) {
        g.fillStyle = 'rgba(255,255,255,0.7)';
        g.fillRect(player.tx - 2, player.ty, 5, 1); g.fillRect(player.tx, player.ty - 2, 1, 5);
      }
      /* effects */
      effects = effects.filter(function (e) {
        e.life -= dt; e.x += e.vx * dt; e.y += e.vy * dt; e.vx *= 0.99;
        g.fillStyle = e.c; g.fillRect(e.x | 0, e.y | 0, 2, 2);
        return e.life > 0 && e.y < H;
      });
      if (fadeDir) {
        fade += fadeDir * dt * 4;
        if (fade >= 1) { fade = 1; }
        if (fade <= 0) { fade = 0; fadeDir = 0; }
      }
      if (fade > 0) { g.fillStyle = 'rgba(0,0,0,' + fade + ')'; g.fillRect(0, 0, W, H); }
    }
    requestAnimationFrame(frame);
  }

  /* ---------- Input ---------- */
  function toGame(ev) {
    var r = canvas.getBoundingClientRect();
    return [(ev.clientX - r.left) / r.width * W, (ev.clientY - r.top) / r.height * H];
  }
  function onPointer(ev) {
    if (!started) return;
    if (skipSpeech) { skipSpeech(); return; }
    if (busy) return;
    var p = toGame(ev);
    var h = hotAt(p[0], p[1]);
    if (h) { activate(h); return; }
    if (selected) { clearSelection(); refreshUI(); return; }
    walkTo(p[0], p[1]);
  }
  function onMove(ev) {
    if (!started || ev.pointerType === 'touch') return;
    var p = toGame(ev);
    var h = hotAt(p[0], p[1]);
    hoverHot = h;
    canvas.style.cursor = h ? 'pointer' : 'crosshair';
    var r = canvas.getBoundingClientRect(), o = overlay.getBoundingClientRect();
    if (h && !busy) showTip(ev.clientX - o.left, ev.clientY - o.top, (selected ? 'Use ' + ITEMS[selected].name + ' with ' : '') + h.name);
    else hideTip();
    updateLine();
  }
  var KEYS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1], a: [-1, 0], d: [1, 0], w: [0, -1], s: [0, 1] };
  var held = {};
  function onKeyDown(ev) {
    if (!started || !modal.hidden) return;
    var tag = (ev.target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea') return;
    if ((ev.key === ' ' || ev.key === 'Enter') && skipSpeech && (ev.target === document.body || ev.target === canvas)) { ev.preventDefault(); skipSpeech(); return; }
    if (ev.key === '.' && skipSpeech) { skipSpeech(); return; }
    if (KEYS[ev.key] && !busy && (ev.target === document.body || ev.target === canvas)) {
      ev.preventDefault(); held[ev.key] = true; updateKeys();
    }
  }
  function onKeyUp(ev) { if (KEYS[ev.key]) { delete held[ev.key]; updateKeys(); } }
  function updateKeys() {
    var x = 0, y = 0;
    Object.keys(held).forEach(function (k) { x += KEYS[k][0]; y += KEYS[k][1]; });
    player.kx = Math.max(-1, Math.min(1, x)); player.ky = Math.max(-1, Math.min(1, y));
  }

  /* ---------- Map, hints and menus ---------- */
  function showMap() {
    if (!started || busy) return;
    var order = ['street', 'atrium', 'library', 'lecture', 'boardroom', 'roof', 'office'];
    openModal(function (el, close) {
      var h = '<p class="lg-kicker">Fast travel</p><h2>Map of the building</h2><p>Jump to any room you have already found. Rooms you have not visited yet are still a mystery.</p><ul class="lg-map">';
      order.forEach(function (id) {
        var r = ROOMS[id], v = S.visited[id];
        h += '<li><button type="button" class="lg-btn lg-btn-ghost" data-room="' + id + '"' + (v ? '' : ' disabled') + '>' + (v ? esc(r.name) : '???') + '</button>' + (v ? '<span>' + esc(r.map) + '</span>' : '') + '</li>';
      });
      h += '</ul><p class="lg-small">Rather read the normal pages? <a href="' + url('/about/') + '">About</a> · <a href="' + url('/research/') + '">Research</a> · <a href="' + url('/publications/') + '">Publications</a> · <a href="' + url('/teaching/') + '">Teaching</a> · <a href="' + url('/knowledge-exchange/') + '">Knowledge exchange</a></p>';
      el.innerHTML = h;
      el.querySelectorAll('[data-room]').forEach(function (b) {
        b.addEventListener('click', function () {
          var id = b.getAttribute('data-room'); close(true);
          if (id !== S.room) { busy = true; go(id, 'map').then(function () { busy = false; refreshUI(); }); }
        });
      });
    }, { kind: 'card' });
  }
  function showHint() {
    if (!started) return;
    var h = window.LedgerHint ? window.LedgerHint(S) : 'Click on things. Talk to people.';
    say('narrator', h);
  }
  function soundPref() { try { return localStorage.getItem('ooh-sound') !== 'off'; } catch (e) { return true; } }
  function setSound(on) {
    audio.on = on;
    try { localStorage.setItem('ooh-sound', on ? 'on' : 'off'); } catch (e) { /* ignore */ }
    var b = $('lg-sound'); b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.textContent = on ? 'Sound on' : 'Sound off';
    if (on) { actx(); startMusic(); sfx('pickup'); } else stopMusic();
  }

  function startGame(resume) {
    var saved = load();
    if (resume && saved) S = saved; else { S = fresh(); }
    S.started = true;
    titleScreen.hidden = true;
    track(resume ? 'continue' : 'start', resume ? 'Game continued' : 'Game started');
    if (soundPref() && !audio.on) setSound(true);
    started = true;
    document.getElementById('ledger').classList.add('lg-playing');
    busy = true;
    var sx = S.x, sy = S.y, sf = S.face;
    enterRoom(S.room, 'default').then(function () { busy = false; refreshUI(); });
    if (resume && saved && sx) { player.x = sx; player.y = sy; player.face = sf || 'right'; }
    canvas.focus({ preventScroll: true });
  }

  /* ---------- The API rooms and games use ---------- */
  var G = {
    track: track, say: say, walk: walkTo, go: go, choose: choose, card: card, frame: showFrame, minigame: minigame, give: give, take: takeAway, has: has,
    stamp: stamp, stamps: stampCount, sfx: sfx, confetti: confetti, esc: esc, url: url, data: DATA,
    get state() { return S; },
    flag: function (k, v) { if (v === undefined) return S.flags[k]; S.flags[k] = v; save(); refreshUI(); return v; },
    face: function (d) { player.face = d; },
    player: player,
    wait: function (ms) { return new Promise(function (r) { setTimeout(r, reduceMotion ? 0 : ms); }); },
    reduceMotion: reduceMotion,
    refresh: function () { refreshUI(); },
    audio: function () { return audio.on ? actx() : null; },
    soundOn: function () { return audio.on; }
  };

  function init() {
    canvas = $('lg-canvas'); g = canvas.getContext('2d'); g.imageSmoothingEnabled = false;
    overlay = $('lg-overlay'); tip = $('lg-tip'); lineEl = $('lg-line'); whereEl = $('lg-where');
    chipsEl = $('lg-chips'); choicesEl = $('lg-choices'); invEl = $('lg-inv'); stampsEl = $('lg-stamps');
    modal = $('lg-modal'); modalBody = $('lg-modal-body'); live = $('lg-live'); titleScreen = $('lg-title');
    ROOMS = window.LedgerRooms.rooms; ITEMS = window.LedgerRooms.items;
    Object.keys(ROOMS).forEach(function (k) { ROOMS[k].id = k; });

    S = load() || fresh();
    room = ROOMS.street;
    player.x = -50;

    canvas.addEventListener('pointerdown', onPointer);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerleave', function () { hoverHot = null; hideTip(); updateLine(); });
    overlay.addEventListener('pointerdown', function (ev) { if (ev.target === overlay || ev.target.classList.contains('lg-say')) onPointer(ev); });
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', function () { held = {}; updateKeys(); });
    window.addEventListener('resize', function () { overlay.querySelectorAll('.lg-verbs').forEach(function (m) { m.remove(); }); });

    $('lg-map').addEventListener('click', showMap);
    $('lg-hint').addEventListener('click', showHint);
    $('lg-sound').addEventListener('click', function () { setSound(!(started ? audio.on : soundPref())); });
    if (!soundPref()) { $('lg-sound').setAttribute('aria-pressed', 'false'); $('lg-sound').textContent = 'Sound off'; }
    $('lg-new').addEventListener('click', function () {
      if (!started) { startGame(false); return; }
      openModal(function (el, close) {
        el.innerHTML = '<h2>Start again?</h2><p>This empties your pockets and wipes your visitor card.</p><p class="lg-card-foot"><button type="button" class="lg-btn" data-y>Yes, start again</button> <button type="button" class="lg-btn lg-btn-ghost" data-n>Keep playing</button></p>';
        el.querySelector('[data-y]').onclick = function () { close(true); try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* ignore */ } effects = []; startGame(false); };
        el.querySelector('[data-n]').onclick = function () { close(false); };
      }, { kind: 'card' });
    });
    $('lg-start').addEventListener('click', function () { startGame(false); });
    var cont = $('lg-continue');
    var saved = load();
    if (saved && saved.started) { cont.hidden = false; cont.addEventListener('click', function () { startGame(true); }); $('lg-start').textContent = 'New game'; }

    refreshUI();
    requestAnimationFrame(frame);
    document.getElementById('ledger').classList.add('lg-ready');
  }

  window.LedgerEngine = { init: init, G: G };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
