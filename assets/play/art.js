/* The Midnight Ledger: pixel art.
   Everything is drawn in code at 320 x 180, so there are no image files to load.
   All art is original to this site. */
(function () {
  'use strict';

  var W = 320, H = 180;

  var C = {
    night0: '#070a1c', night1: '#0e1433', night2: '#18214d', night3: '#253370', night4: '#34488f',
    star: '#dfe6ff', starDim: '#7f8bc4',
    stone: '#c8a26a', stoneL: '#e2c690', stoneD: '#8e7045', stoneDD: '#5e4a2f',
    red: '#9b4a3c', redD: '#6b2f27', redL: '#bd6a52',
    glass: '#ffd27a', glassL: '#fff1c2', glassD: '#a8873f', glassOff: '#2a3150',
    lamp: '#ffb347', lampL: '#ffe0a0',
    teal: '#1e5e5a', tealL: '#3a9a8f', tealD: '#123b38', tealXL: '#7fd1c4',
    ink: '#121a20', inkL: '#26323b',
    paper: '#f4f6f3', paperD: '#d9ddd5',
    grey: '#6b7780', greyD: '#3a444c', greyDD: '#232a30', greyL: '#a9b4ba', greyXL: '#d3dbd5',
    wood: '#6b4226', woodL: '#93603a', woodD: '#42291a', woodXL: '#b7804f',
    carpet: '#6d2433', carpetL: '#8a3446', carpetD: '#4a1824',
    plant: '#2f6b3a', plantL: '#4c9a4f', plantD: '#1c4224',
    skin: '#f0c8a0', skinD: '#c99872', skin2: '#8d5a3b', skin2D: '#6a4129', skin3: '#e2b48c',
    navy: '#22305a', navyL: '#33467e', navyD: '#151d39',
    green: '#4f7a55', greenL: '#6f9a72',
    yellow: '#f1c232', yellowD: '#b88a12', yellowL: '#ffe27a',
    purple: '#6a3d8f', purpleL: '#8c5ab5', purpleD: '#46265f',
    orange: '#e8742c', orangeL: '#ffa25a',
    pink: '#e86a92', white: '#ffffff', black: '#000000',
    screen: '#0f2a2e', screenL: '#1f6f66', screenG: '#59f0c8'
  };

  /* Seeded random so the art is the same on every visit */
  function rng(seed) {
    var s = seed >>> 0;
    return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  }

  function R(g, c, x, y, w, h) { g.fillStyle = c; g.fillRect(x | 0, y | 0, w | 0, h | 0); }
  function P(g, c, x, y) { g.fillStyle = c; g.fillRect(x | 0, y | 0, 1, 1); }
  /* Checkerboard dither of two colours */
  function D(g, c1, c2, x, y, w, h, phase) {
    R(g, c1, x, y, w, h);
    g.fillStyle = c2;
    phase = phase || 0;
    for (var j = 0; j < h; j++) for (var i = (j + phase) % 2; i < w; i += 2) g.fillRect(x + i, y + j, 1, 1);
  }
  /* Sparse dither: one pixel in four */
  function D4(g, c, x, y, w, h) {
    g.fillStyle = c;
    for (var j = 0; j < h; j += 2) for (var i = (j / 2) % 2 * 2; i < w; i += 4) g.fillRect(x + i, y + j, 1, 1);
  }
  /* Vertical banded gradient, dithered at each step */
  function Grad(g, x, y, w, h, cols) {
    var n = cols.length, band = h / n;
    for (var k = 0; k < n; k++) {
      var y0 = Math.round(y + k * band), y1 = Math.round(y + (k + 1) * band);
      R(g, cols[k], x, y0, w, y1 - y0);
      if (k < n - 1) D4(g, cols[k + 1], x, y1 - 2, w, 2);
      if (k > 0) D4(g, cols[k - 1], x + 2, y0, w, 1);
    }
  }
  function Box(g, fill, edge, x, y, w, h) { R(g, edge, x, y, w, h); R(g, fill, x + 1, y + 1, w - 2, h - 2); }
  function Line(g, c, x0, y0, x1, y1) {
    x0 |= 0; y0 |= 0; x1 |= 0; y1 |= 0;
    var dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1, dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1, err = dx + dy;
    g.fillStyle = c;
    for (;;) {
      g.fillRect(x0, y0, 1, 1);
      if (x0 === x1 && y0 === y1) break;
      var e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
  function Disc(g, c, cx, cy, r) {
    g.fillStyle = c;
    for (var y = -r; y <= r; y++) {
      var w = Math.floor(Math.sqrt(r * r - y * y + r * 0.8));
      g.fillRect(cx - w, cy + y, w * 2 + 1, 1);
    }
  }
  /* Dithered glow: concentric rings, sparser further out */
  function Glow(g, c, cx, cy, r) {
    g.fillStyle = c;
    for (var y = -r; y <= r; y++) for (var x = -r; x <= r; x++) {
      var d = Math.sqrt(x * x + y * y) / r;
      if (d > 1) continue;
      var on = d < 0.35 ? ((x + y) & 1) === 0 : d < 0.65 ? (x % 2 === 0 && y % 2 === 0) : (x % 4 === 0 && y % 4 === 0 && ((x + y) / 4) % 2 === 0);
      if (on) g.fillRect(cx + x, cy + y, 1, 1);
    }
  }

  /* ---------- A tiny 3 x 5 pixel font for signs ---------- */
  var F = {
    A: '010101111101101', B: '110101110101110', C: '011100100100011', D: '110101101101110', E: '111100110100111',
    F: '111100110100100', G: '011100101101011', H: '101101111101101', I: '111010010010111', J: '001001001101010',
    K: '101101110101101', L: '100100100100111', M: '101111111101101', N: '110101101101101', O: '010101101101010',
    P: '110101110100100', Q: '010101101110011', R: '110101110101101', S: '011100010001110', T: '111010010010010',
    U: '101101101101111', V: '101101101101010', W: '101101111111101', X: '101101010101101', Y: '101101010010010',
    Z: '111001010100111', '0': '111101101101111', '1': '010110010010111', '2': '110001010100111', '3': '110001010001110',
    '4': '101101111001001', '5': '111100110001110', '6': '011100111101111', '7': '111001010010010', '8': '111101111101111',
    '9': '111101111001110', '+': '000010111010000', '-': '000000111000000', '/': '001001010100100', '.': '000000000000010',
    ':': '000010000010000', '!': '010010010000010', '?': '110001010000010', '&': '010101010101011', "'": '010010000000000',
    '>': '100010001010100', '<': '001010100010001', ' ': '000000000000000', '%': '101001010100101', '£': '011010111010111',
    '^': '010101000000000', 'v': '000000101101010'
  };
  function Text(g, c, s, x, y, sc) {
    sc = sc || 1;
    s = String(s).toUpperCase();
    g.fillStyle = c;
    for (var k = 0; k < s.length; k++) {
      var m = F[s[k]] || F[' '];
      for (var i = 0; i < 15; i++) if (m[i] === '1') g.fillRect(x + (i % 3) * sc + k * 4 * sc, y + Math.floor(i / 3) * sc, sc, sc);
    }
  }
  function textW(s, sc) { return (String(s).length * 4 - 1) * (sc || 1); }
  function TextC(g, c, s, cx, y, sc) { Text(g, c, s, Math.round(cx - textW(s, sc) / 2), y, sc); }

  /* ---------- People ---------- */
  var LOOKS = {
    player: { skin: C.skin3, skinD: C.skinD, hair: '#5a3220', hairStyle: 'tuft', top: C.yellow, topD: C.yellowD, topL: C.yellowL, legs: C.navyD, shoes: C.ink, coat: true, lanyard: true },
    fergus: { skin: C.skin, skinD: C.skinD, hair: '#c9c9c9', hairStyle: 'cap', cap: C.navyD, top: C.navy, topD: C.navyD, topL: C.navyL, legs: C.navyD, shoes: C.ink, tache: '#d9d9d9', buttons: C.yellow },
    morag: { skin: C.skin, skinD: C.skinD, hair: '#b0563a', hairStyle: 'bun', top: C.teal, topD: C.tealD, topL: C.tealL, legs: '#3b2f4a', shoes: C.woodD, glasses: true, skirt: true },
    james: { skin: C.skin, skinD: C.skinD, hair: '#7a5636', hairStyle: 'crop', top: C.green, topD: '#355a3b', topL: C.greenL, gilet: C.navy, giletD: C.navyD, legs: '#2b3138', shoes: C.ink, stubble: '#b08a66', smile: true },
    dee: { skin: C.skin2, skinD: C.skin2D, hair: '#16120f', hairStyle: 'bob', top: C.purple, topD: C.purpleD, topL: C.purpleL, legs: C.ink, shoes: C.ink, blazer: true }
  };

  var spriteCache = {};
  var SW = 18, SH = 42;

  /* Draw one 18 x 42 frame of a person: feet at the bottom centre */
  function personSprite(name, frame, face, talk) {
    var key = name + frame + face + (talk ? 1 : 0);
    if (spriteCache[key]) return spriteCache[key];
    var cv = document.createElement('canvas'); cv.width = SW; cv.height = SH;
    var g = cv.getContext('2d');
    var L = LOOKS[name];
    var cx = 9, side = face === 'up' ? 0 : face === 'left' ? -1 : face === 'right' ? 1 : 0, back = face === 'up';
    var step = frame % 4, sw = [0, 2, 0, -2][step], bob = step % 2 ? 0 : 1;
    var o = 0; /* outline colour */
    var OL = '#0b0f14';
    var top = 4 + (1 - bob);

    /* legs */
    var legY = top + 23, legH = SH - 2 - legY;
    if (L.skirt) {
      R(g, OL, cx - 5, legY - 1, 10, 7); R(g, L.legs, cx - 4, legY - 1, 8, 6);
      R(g, L.skinD, cx - 3 + (side ? sw / 2 : 0), legY + 5, 2, legH - 5); R(g, L.skinD, cx + 1 - (side ? sw / 2 : 0), legY + 5, 2, legH - 5);
    } else {
      var lx = cx - 4 + (side ? sw : 0), rx = cx + 1 - (side ? sw : 0);
      if (!side && step % 2 === 1) { lx = cx - 4; rx = cx + 1; }
      R(g, OL, lx - 1, legY, 5, legH + 1); R(g, OL, rx - 1, legY, 5, legH + 1);
      R(g, L.legs, lx, legY, 3, legH); R(g, L.legs, rx, legY, 3, legH);
      if (!side && step % 2 === 1) R(g, L.legs, lx, legY, 3, legH - (step === 1 ? 1 : 0));
    }
    /* shoes */
    var shY = SH - 3;
    var sl = cx - 5 + (side ? sw : 0) + (side > 0 ? 1 : 0), sr = cx + 1 - (side ? sw : 0) + (side > 0 ? 1 : 0);
    R(g, L.shoes, sl, shY, 4, 2); R(g, L.shoes, sr, shY, 4, 2);

    /* torso */
    var tY = top + 10, tH = 14;
    R(g, OL, cx - 6, tY - 1, 12, tH + 2);
    R(g, L.top, cx - 5, tY, 10, tH);
    R(g, L.topD, cx - 5, tY + tH - 3, 10, 3);
    R(g, L.topL, cx - 5, tY, 2, tH - 3);
    if (L.coat) { R(g, L.topD, cx - 1, tY + 2, 1, tH - 2); R(g, L.topL, cx - 5, tY, 10, 1); P(g, L.topD, cx - 3, tY + 8); P(g, L.topD, cx + 2, tY + 8); }
    if (L.gilet && !back) { R(g, L.gilet, cx - 5, tY, 3, tH); R(g, L.gilet, cx + 2, tY, 3, tH); R(g, L.giletD, cx - 5, tY + tH - 2, 10, 2); P(g, C.greyL, cx + 1, tY + 4); P(g, C.greyL, cx + 1, tY + 7); }
    if (L.gilet && back) R(g, L.gilet, cx - 5, tY, 10, tH);
    if (L.blazer && !back) { R(g, L.topD, cx - 1, tY, 2, tH); R(g, C.paper, cx - 1, tY, 2, 4); }
    if (L.buttons && !back) { P(g, L.buttons, cx, tY + 3); P(g, L.buttons, cx, tY + 6); P(g, L.buttons, cx, tY + 9); }
    if (L.lanyard && !back) { Line(g, C.tealL, cx - 3, tY, cx, tY + 5); Line(g, C.tealL, cx + 2, tY, cx, tY + 5); R(g, C.paper, cx - 1, tY + 5, 3, 4); P(g, C.teal, cx, tY + 6); }

    /* arms */
    var aSw = side ? -sw : 0;
    if (side) {
      R(g, OL, cx - 2 + aSw, tY, 4, 12); R(g, L.topD, cx - 1 + aSw, tY + 1, 2, 10); R(g, L.skin, cx - 1 + aSw, tY + 11, 2, 2);
    } else {
      R(g, OL, cx - 8, tY, 3, 12); R(g, OL, cx + 5, tY, 3, 12);
      R(g, L.top, cx - 7, tY + 1, 2, 10); R(g, L.top, cx + 5, tY + 1, 2, 10);
      if (L.gilet) { R(g, L.top, cx - 7, tY + 1, 2, 10); R(g, L.top, cx + 5, tY + 1, 2, 10); }
      R(g, L.skin, cx - 7, tY + 10, 2, 2); R(g, L.skin, cx + 5, tY + 10, 2, 2);
    }

    /* head */
    var hY = top, hx = cx - 4 + side;
    R(g, OL, hx - 1, hY - 1, 10, 12);
    R(g, L.skin, hx, hY, 8, 10);
    R(g, L.skinD, hx, hY + 8, 8, 2);
    R(g, L.skin, cx - 1, tY - 1, 2, 1);
    /* hair */
    var hs = L.hairStyle;
    if (hs === 'tuft') { R(g, L.hair, hx, hY, 8, 3); R(g, L.hair, hx + (side < 0 ? 5 : 0), hY + 3, 3, 2); P(g, L.hair, hx + 3, hY - 1); P(g, L.hair, hx + 4, hY - 2); }
    if (hs === 'cap') { R(g, L.cap, hx - 1, hY - 1, 10, 4); R(g, L.cap, hx + (side < 0 ? -3 : side > 0 ? 3 : 0), hY + 2, 8, 1); P(g, C.yellow, hx + 4, hY); R(g, L.hair, hx, hY + 3, 1, 3); R(g, L.hair, hx + 7, hY + 3, 1, 3); }
    if (hs === 'bun') { R(g, L.hair, hx, hY, 8, 3); R(g, L.hair, hx, hY + 3, 1, 4); R(g, L.hair, hx + 7, hY + 3, 1, 4); R(g, OL, hx + 2, hY - 4, 4, 4); R(g, L.hair, hx + 3, hY - 3, 2, 3); }
    if (hs === 'crop') { R(g, L.hair, hx, hY, 8, 2); D4(g, L.skin, hx + 2, hY, 4, 1); R(g, L.hair, hx, hY + 2, 1, 5); R(g, L.hair, hx + 7, hY + 2, 1, 5); R(g, L.hair, hx + 1, hY + 2, 1, 1); R(g, L.hair, hx + 6, hY + 2, 1, 1); }
    if (hs === 'bald') { R(g, L.hair, hx, hY + 3, 1, 4); R(g, L.hair, hx + 7, hY + 3, 1, 4); P(g, '#fff0e0', hx + 2 + side, hY + 1); P(g, '#fff0e0', hx + 3 + side, hY + 1); }
    if (hs === 'bob') { R(g, L.hair, hx - 1, hY - 1, 10, 3); R(g, L.hair, hx - 1, hY + 2, 2, 7); R(g, L.hair, hx + 7, hY + 2, 2, 7); }
    if (back) {
      if (hs === 'bald' || hs === 'crop') { R(g, L.hair, hx, hY, 8, 8); }
      else if (hs === 'cap') { R(g, L.hair, hx, hY + 3, 8, 5); }
      else R(g, L.hair, hx, hY, 8, hs === 'tuft' ? 6 : 8);
    } else {
      /* face */
      var ex = hx + 2 + side, ey = hY + 5;
      if (L.glasses) { R(g, '#1b1b1b', ex - 1, ey - 1, 3, 3); R(g, '#1b1b1b', ex + 3, ey - 1, 3, 3); P(g, '#cfe8ff', ex, ey); P(g, '#cfe8ff', ex + 4, ey); }
      else { P(g, OL, ex, ey); P(g, OL, ex + 4, ey); }
      if (L.stubble) { D4(g, L.stubble, hx + 1, hY + 8, 6, 2); P(g, L.stubble, hx, hY + 7); P(g, L.stubble, hx + 7, hY + 7); }
      if (L.tache) R(g, L.tache, ex, hY + 7, 5, 1);
      var mx = ex + 1, my = hY + 8;
      if (talk) R(g, '#5a1f1f', mx, my, 3, 1 + (frame % 2));
      else if (L.smile) { R(g, '#fff6ec', mx, my, 3, 1); P(g, '#6a2a20', mx - 1, my - 1); P(g, '#6a2a20', mx + 3, my - 1); }
      else R(g, L.skinD, mx, my, 3, 1);
    }
    spriteCache[key] = cv;
    return cv;
  }

  function drawPerson(g, name, x, y, scale, frame, face, talk) {
    var sp = personSprite(name, frame, face, talk);
    var w = Math.round(SW * scale), h = Math.round(SH * scale);
    var flip = face === 'left';
    /* shadow */
    g.fillStyle = 'rgba(0,0,0,0.35)';
    g.fillRect(Math.round(x - w * 0.35), Math.round(y - 1), Math.round(w * 0.7), 2);
    g.drawImage(sp, Math.round(x - w / 2), Math.round(y - h), w, h);
    return { x: x - w / 2, y: y - h, w: w, h: h };
  }

  /* The herring gull, a Glasgow institution */
  function drawGull(g, x, y, frame, hasUsb) {
    var OL = '#0b0f14';
    var b = frame % 60 < 4 ? 1 : 0;
    R(g, OL, x - 6, y - 9, 13, 8);
    R(g, C.white, x - 5, y - 8, 11, 6);
    R(g, C.greyL, x - 5, y - 7, 7, 3);
    R(g, C.greyD, x - 6, y - 6, 3, 2);
    R(g, OL, x + 2, y - 14, 6, 6);
    R(g, C.white, x + 3, y - 13, 4, 4);
    P(g, OL, x + 5, y - 12 + b);
    R(g, C.yellow, x + 7, y - 11, 3, 1);
    P(g, C.red, x + 8, y - 11);
    R(g, C.yellowD, x - 2, y - 2, 1, 3); R(g, C.yellowD, x + 1, y - 2, 1, 3);
    if (hasUsb) { R(g, C.tealL, x + 9, y - 12, 3, 2); P(g, C.greyL, x + 12, y - 12); }
  }

  /* ---------- Rooms ---------- */
  function skyStars(g, y0, y1, n, seed) {
    var r = rng(seed);
    for (var i = 0; i < n; i++) {
      var x = Math.floor(r() * W), y = Math.floor(y0 + r() * (y1 - y0));
      P(g, r() < 0.3 ? C.star : C.starDim, x, y);
    }
  }
  function windowGrid(g, x, y, cols, rows, ww, wh, gx, gy, seed, litP) {
    var r = rng(seed);
    for (var j = 0; j < rows; j++) for (var i = 0; i < cols; i++) {
      var wx = x + i * (ww + gx), wy = y + j * (wh + gy);
      var lit = r() < litP;
      R(g, C.stoneDD, wx - 1, wy - 1, ww + 2, wh + 2);
      R(g, lit ? C.glass : C.glassOff, wx, wy, ww, wh);
      if (lit) { R(g, C.glassL, wx, wy, ww, 1); D4(g, C.glassD, wx, wy + wh - 2, ww, 2); }
      else D4(g, C.night3, wx, wy, ww, wh);
      R(g, C.stoneDD, wx + Math.floor(ww / 2), wy, 1, wh);
      R(g, C.stoneL, wx - 1, wy + wh + 1, ww + 2, 1);
    }
  }
  function skyline(g, y, seed, col, litCol, clip) {
    var r = rng(seed), x = 0;
    if (clip) { g.save(); g.beginPath(); g.rect(clip[0], clip[1], clip[2], clip[3]); g.clip(); }
    while (x < W) {
      var w = 8 + Math.floor(r() * 18), h = 8 + Math.floor(r() * 26);
      R(g, col, x, y - h, w, h + 40);
      if (r() < 0.3) { R(g, col, x + 2, y - h - 4, 2, 4); }
      for (var j = y - h + 3; j < y + 30; j += 4) for (var i = x + 2; i < x + w - 2; i += 3) if (r() < 0.18) P(g, litCol, i, j);
      x += w;
    }
    if (clip) g.restore();
  }
  function sign(g, txt, cx, y, bg, fg) {
    var w = textW(txt) + 6;
    Box(g, bg || C.ink, C.stoneDD, Math.round(cx - w / 2), y, w, 9);
    TextC(g, fg || C.paper, txt, cx, y + 2);
  }
  function door(g, x, y, w, h, frame, fill, glass) {
    R(g, frame, x - 2, y - 2, w + 4, h + 2);
    R(g, fill, x, y, w, h);
    R(g, C.ink, x + Math.floor(w / 2), y, 1, h);
    if (glass) { R(g, glass, x + 2, y + 3, Math.floor(w / 2) - 3, Math.floor(h / 2)); R(g, glass, x + Math.floor(w / 2) + 2, y + 3, Math.floor(w / 2) - 3, Math.floor(h / 2)); }
    P(g, C.yellow, x + Math.floor(w / 2) - 2, y + Math.floor(h * 0.6)); P(g, C.yellow, x + Math.floor(w / 2) + 2, y + Math.floor(h * 0.6));
  }
  function plant(g, x, y, s) {
    s = s || 1;
    Box(g, C.redD, C.ink, x - 7 * s, y - 10 * s, 14 * s, 10 * s);
    R(g, C.red, x - 6 * s, y - 9 * s, 12 * s, 2);
    var r = rng(77 + x);
    for (var i = 0; i < 14; i++) {
      var a = -Math.PI / 2 + (r() - 0.5) * 2.4, len = (14 + r() * 14) * s;
      var ex = x + Math.cos(a) * len, ey = y - 10 * s + Math.sin(a) * len;
      Line(g, i % 3 ? C.plant : C.plantD, x, y - 10 * s, ex, ey);
      Disc(g, i % 2 ? C.plantL : C.plant, ex | 0, ey | 0, 2);
    }
  }
  function floorTiles(g, y0, y1, c1, c2, cLine) {
    R(g, c1, 0, y0, W, y1 - y0);
    var rows = 6;
    for (var k = 0; k < rows; k++) {
      var t0 = k / rows, t1 = (k + 1) / rows;
      var ya = Math.round(y0 + (y1 - y0) * t0 * t0), yb = Math.round(y0 + (y1 - y0) * t1 * t1);
      var n = 10;
      for (var i = -n; i <= n * 2; i++) {
        var xa = W / 2 + (i * 32 - W / 2) * (0.6 + 0.4 * t0), xb = W / 2 + (i * 32 - W / 2) * (0.6 + 0.4 * t1);
        var xa2 = W / 2 + ((i + 1) * 32 - W / 2) * (0.6 + 0.4 * t0);
        if ((i + k) % 2 === 0) {
          for (var yy = ya; yy < yb; yy++) {
            var f = (yy - ya) / Math.max(1, yb - ya);
            var l = xa + (xb - xa) * f, rr = xa2 + ((W / 2 + ((i + 1) * 32 - W / 2) * (0.6 + 0.4 * t1)) - xa2) * f;
            R(g, c2, l, yy, rr - l, 1);
          }
        }
      }
      R(g, cLine, 0, yb, W, 1);
    }
  }
  function rug(g, x, y, w, h) {
    R(g, C.carpetD, x, y, w, h); R(g, C.carpet, x + 2, y + 1, w - 4, h - 2); D4(g, C.carpetL, x + 2, y + 1, w - 4, h - 2);
    R(g, C.yellowD, x + 4, y + 2, w - 8, 1); R(g, C.yellowD, x + 4, y + h - 3, w - 8, 1);
  }
  function bookcase(g, x, y, w, h, seed, label) {
    var r = rng(seed);
    Box(g, C.woodD, C.ink, x, y, w, h);
    R(g, C.wood, x + 2, y + 2, w - 4, h - 4);
    var shelves = 5, sh = Math.floor((h - 6) / shelves);
    var spines = [C.red, C.teal, C.navyL, C.yellowD, C.green, C.purple, C.redL, C.tealL, C.stoneD, C.paperD, C.orange];
    for (var s = 0; s < shelves; s++) {
      var sy = y + 3 + s * sh;
      R(g, C.woodD, x + 3, sy, w - 6, sh - 1);
      var bx = x + 3;
      while (bx < x + w - 4) {
        var bw = 2 + Math.floor(r() * 3), bh = sh - 2 - Math.floor(r() * 4);
        if (bx + bw > x + w - 3) break;
        if (r() < 0.08) { bx += bw; continue; }
        var col = spines[Math.floor(r() * spines.length)];
        R(g, col, bx, sy + sh - 1 - bh, bw, bh);
        P(g, C.yellowL, bx, sy + sh - 1 - bh + 2);
        bx += bw;
      }
      R(g, C.woodL, x + 2, sy + sh - 1, w - 4, 1);
    }
    if (label) { R(g, C.ink, x + 2, y - 9, w - 4, 8); TextC(g, C.glass, label, x + w / 2, y - 7); }
  }
  function rain(g, t, seed, n, x0, y0, x1, y1, col) {
    var r = rng(seed);
    g.fillStyle = col || 'rgba(170,190,255,0.55)';
    for (var i = 0; i < n; i++) {
      var sp = 90 + r() * 80, x = x0 + r() * (x1 - x0), ph = r() * 1000;
      var y = y0 + ((t * sp / 1000 + ph) % (y1 - y0));
      var xx = x - (y - y0) * 0.15;
      g.fillRect(xx | 0, y | 0, 1, 3);
    }
  }

  var rooms = {};

  rooms.street = function (g) {
    Grad(g, 0, 0, W, 120, [C.night0, C.night1, C.night2, C.night3]);
    skyStars(g, 0, 60, 60, 3);
    Disc(g, '#e9e4c8', 34, 18, 6); Disc(g, C.night1, 37, 16, 5);
    skyline(g, 96, 11, '#121836', '#5a5a3a');
    /* the school */
    R(g, C.stoneD, 118, 22, 196, 112);
    R(g, C.stone, 120, 24, 192, 108);
    for (var y = 30; y < 130; y += 6) R(g, C.stoneD, 120, y, 192, 1);
    D4(g, C.stoneL, 120, 24, 192, 4);
    R(g, C.stoneDD, 116, 18, 200, 6); R(g, C.stoneL, 116, 18, 200, 1);
    windowGrid(g, 126, 32, 10, 3, 12, 12, 6, 6, 21, 0.45);
    /* entrance */
    R(g, C.stoneDD, 182, 74, 56, 58);
    R(g, C.stoneL, 184, 72, 52, 3);
    door(g, 190, 84, 40, 44, C.stoneDD, C.tealD, C.glass);
    Glow(g, C.glassL, 210, 104, 26);
    sign(g, 'BUSINESS SCHOOL', 210, 76, C.ink, C.glass);
    R(g, C.greyD, 180, 128, 60, 3); R(g, C.grey, 176, 131, 68, 3);
    /* porter's lodge */
    R(g, C.ink, 66, 80, 46, 54);
    R(g, C.red, 68, 82, 42, 52); for (var yy = 86; yy < 134; yy += 5) R(g, C.redD, 68, yy, 42, 1);
    R(g, C.redD, 62, 76, 54, 6); R(g, C.redL, 62, 76, 54, 1);
    Box(g, C.glass, C.ink, 74, 90, 30, 18); D4(g, C.glassD, 75, 91, 28, 16);
    sign(g, 'PORTER', 89, 112, C.navyD, C.paper);
    Glow(g, C.glassL, 89, 99, 14);
    /* noticeboard */
    Box(g, C.woodL, C.woodD, 252, 100, 40, 26);
    R(g, C.paper, 256, 103, 9, 11); R(g, C.yellowL, 267, 104, 10, 8); R(g, C.tealXL, 279, 103, 9, 12); R(g, C.pink, 258, 115, 12, 8); R(g, C.paper, 273, 114, 14, 9);
    P(g, C.red, 260, 103); P(g, C.red, 271, 104); P(g, C.red, 283, 103);
    /* a statue that never seems to lose its traffic cone */
    R(g, C.stoneDD, 294, 118, 22, 18); R(g, C.stoneD, 296, 120, 18, 16); R(g, C.stoneL, 294, 118, 22, 1);
    R(g, '#3d5a4a', 300, 94, 10, 24); R(g, '#3d5a4a', 301, 86, 8, 9); R(g, '#4f7362', 301, 96, 2, 20); R(g, '#3d5a4a', 296, 98, 4, 10); R(g, '#3d5a4a', 310, 98, 4, 10);
    for (var cn = 0; cn < 9; cn++) R(g, cn % 4 === 2 ? C.paper : C.orange, 305 - Math.floor(cn / 2), 77 + cn, 1 + Math.floor(cn / 2) * 2, 1);
    R(g, C.orange, 300, 86, 10, 1);
    /* lamp post */
    R(g, C.ink, 38, 46, 4, 100); R(g, C.greyD, 39, 46, 1, 100);
    R(g, C.ink, 32, 40, 16, 6); R(g, C.lampL, 34, 46, 12, 3);
    Glow(g, C.lamp, 40, 50, 22);
    /* pavement */
    R(g, '#4a525c', 0, 132, W, 40); D4(g, '#565f6a', 0, 132, W, 40);
    for (var x = 0; x < W; x += 28) R(g, '#3b424b', x, 132, 1, 40);
    R(g, '#3b424b', 0, 150, W, 1);
    R(g, C.greyL, 0, 170, W, 2);
    R(g, '#1a1f29', 0, 172, W, 8);
    for (var i = 0; i < 30; i++) P(g, i % 2 ? C.lamp : C.glass, 20 + i * 11, 174 + (i % 3));
    D4(g, C.lamp, 28, 146, 24, 22);
    /* bin */
    Box(g, '#2c4a35', C.ink, 12, 136, 18, 22); R(g, '#3a5f45', 13, 137, 3, 20); R(g, C.ink, 10, 134, 22, 3);
  };

  rooms.atrium = function (g) {
    R(g, '#8b8478', 0, 0, W, 128);
    Grad(g, 0, 0, W, 40, ['#3f3a37', '#58514a', '#6f675d', '#8b8478']);
    for (var x = 8; x < W; x += 52) { R(g, '#a39a8b', x, 0, 6, 126); R(g, '#6c6458', x + 5, 0, 1, 126); }
    R(g, '#5d564d', 0, 122, W, 6);
    /* clerestory windows */
    for (var i = 0; i < 6; i++) { Box(g, C.night2, '#3f3a37', 20 + i * 52, 6, 30, 16); D4(g, C.night3, 21 + i * 52, 7, 28, 14); P(g, C.star, 28 + i * 52, 10); }
    /* doors */
    door(g, 16, 76, 32, 46, '#4a3b2a', C.wood, null); sign(g, 'LIBRARY', 32, 64, C.ink, C.glass);
    door(g, 82, 76, 32, 46, '#4a3b2a', C.wood, null); sign(g, 'LECTURE 1', 98, 64, C.ink, C.glass);
    door(g, 212, 76, 34, 46, '#4a3b2a', C.teal, C.glassD); sign(g, 'BOARDROOM', 229, 64, C.ink, C.glass);
    /* lift */
    R(g, '#2b2f33', 254, 72, 30, 50); R(g, C.greyL, 256, 76, 13, 46); R(g, C.greyXL, 270, 76, 12, 46); R(g, C.grey, 269, 76, 1, 46);
    Box(g, C.ink, C.greyD, 262, 62, 14, 8); Text(g, C.orange, '3^', 264, 63);
    P(g, C.orange, 287, 96);
    /* stairs to roof */
    for (var s = 0; s < 10; s++) { R(g, '#6c6458', 290 + s * 3, 122 - s * 10, 30, 3); R(g, '#a39a8b', 290 + s * 3, 119 - s * 10, 30, 3); }
    R(g, C.woodD, 288, 40, 2, 82); Line(g, C.woodL, 290, 80, 320, 30);
    sign(g, 'ROOF', 304, 108, C.ink, C.glass);
    /* vending machine */
    Box(g, '#7a1f2b', C.ink, 122, 80, 22, 44); Box(g, C.night1, C.ink, 125, 84, 12, 26);
    for (var j = 0; j < 4; j++) for (var k = 0; k < 3; k++) R(g, [C.yellow, C.red, C.tealL, C.paper][(j + k) % 4], 126 + k * 4, 86 + j * 6, 3, 3);
    R(g, C.ink, 138, 86, 4, 10); P(g, C.glass, 139, 88); R(g, C.ink, 126, 114, 10, 4);
    TextC(g, C.paper, 'SNAX', 133, 75);
    /* reception desk and ticker */
    Box(g, C.ink, C.greyD, 140, 38, 72, 18);
    R(g, C.woodD, 150, 104, 52, 22); R(g, C.wood, 150, 102, 52, 4); R(g, C.woodL, 150, 102, 52, 1);
    for (var d = 154; d < 200; d += 8) R(g, C.woodL, d, 108, 1, 16);
    floorTiles(g, 128, 180, '#cfc6b4', '#a59b88', '#8d8471');
    rug(g, 100, 150, 120, 22);
    plant(g, 65, 132, 1);
  };

  rooms.library = function (g) {
    R(g, '#3a2a22', 0, 0, W, 128);
    Grad(g, 0, 0, W, 30, ['#1d1411', '#2a1e19', '#3a2a22']);
    var labels = ['MULTIMODAL', 'SPACE', 'AI', 'OPEN FIN', 'OTHER'];
    for (var i = 0; i < 5; i++) bookcase(g, 16 + i * 50, 26, 44, 98, 100 + i, labels[i]);
    /* ladder */
    Line(g, C.woodL, 120, 30, 112, 126); Line(g, C.woodL, 128, 30, 120, 126);
    for (var r2 = 0; r2 < 9; r2++) Line(g, C.woodL, 119 - r2, 38 + r2 * 10, 127 - r2, 38 + r2 * 10);
    /* door left */
    door(g, 0, 70, 12, 54, C.woodD, C.wood, null);
    /* gramophone / listening booth */
    Box(g, C.woodD, C.ink, 268, 108, 30, 22);
    R(g, C.wood, 270, 110, 26, 18); Disc(g, C.ink, 283, 107, 9); Disc(g, C.inkL, 283, 107, 4); P(g, C.red, 283, 107);
    Line(g, C.yellowD, 292, 104, 296, 92); R(g, C.yellow, 290, 84, 12, 10); R(g, C.yellowD, 292, 86, 8, 6); R(g, C.ink, 294, 88, 4, 2);
    R(g, C.woodD, 272, 130, 3, 14); R(g, C.woodD, 291, 130, 3, 14);
    sign(g, 'CALL ARCHIVE', 283, 72, C.ink, C.glass);
    /* a crate of LPs with questionable taste */
    Box(g, C.woodL, C.woodD, 300, 132, 18, 14);
    R(g, C.orange, 302, 124, 3, 10); R(g, C.pink, 305, 125, 3, 9); R(g, C.yellow, 308, 123, 3, 11); R(g, C.tealL, 311, 125, 3, 9); R(g, C.purpleL, 314, 124, 2, 10);
    Text(g, C.woodD, 'LP', 305, 138);
    /* carpet */
    R(g, C.carpet, 0, 128, W, 52); D4(g, C.carpetL, 0, 128, W, 52);
    for (var y = 136; y < 180; y += 10) R(g, C.carpetD, 0, y, W, 1);
    R(g, C.woodD, 0, 124, W, 4);
    /* reading desk */
    R(g, C.ink, 128, 128, 66, 12); R(g, C.woodL, 129, 129, 64, 4); R(g, C.wood, 129, 133, 64, 6);
    R(g, C.woodD, 132, 139, 4, 18); R(g, C.woodD, 186, 139, 4, 18);
    /* green banker's lamp */
    R(g, C.yellowD, 140, 120, 2, 9); R(g, C.plantD, 134, 116, 14, 5); R(g, C.plantL, 135, 116, 12, 1);
    Glow(g, C.lampL, 141, 126, 14);
    /* case file */
    R(g, C.ink, 158, 124, 22, 6); R(g, C.stoneL, 159, 125, 20, 4); R(g, C.red, 166, 125, 6, 1);
  };

  rooms.roof = function (g) {
    Grad(g, 0, 0, W, 120, [C.night0, C.night0, C.night1, C.night2, C.night3]);
    skyStars(g, 0, 90, 160, 9);
    /* aurora-ish shimmer */
    var r = rng(5);
    for (var x = 0; x < W; x += 2) { var h = 6 + Math.sin(x / 23) * 4 + r() * 3; D4(g, '#1f6f5a', x, 30 + Math.sin(x / 37) * 6, 2, h); }
    Disc(g, '#f3eed6', 270, 22, 8); Disc(g, '#d8d1b0', 268, 20, 2); Disc(g, '#d8d1b0', 273, 25, 1);
    skyline(g, 108, 31, '#0f1430', '#9b8a4a');
    /* cathedral-ish spire */
    R(g, '#0f1430', 70, 70, 14, 40); Line(g, '#0f1430', 70, 70, 77, 44); Line(g, '#0f1430', 84, 70, 77, 44);
    for (var k = 70; k > 44; k--) R(g, '#0f1430', 77 - (k - 44) * 7 / 26, k, (k - 44) * 14 / 26, 1);
    /* parapet */
    R(g, C.stoneD, 0, 112, W, 16); R(g, C.stone, 0, 112, W, 3); for (var p = 0; p < W; p += 16) R(g, C.stoneDD, p, 115, 1, 13);
    /* roof surface */
    R(g, '#3d4249', 0, 128, W, 52); D(g, '#3d4249', '#454b53', 0, 128, W, 52);
    D4(g, '#2c3036', 0, 140, W, 40);
    /* stair hut */
    R(g, C.ink, 8, 66, 46, 64); R(g, C.stoneD, 10, 68, 42, 62); R(g, C.stoneDD, 6, 62, 52, 6);
    door(g, 20, 82, 22, 46, C.stoneDD, C.woodD, C.glassD);
    Glow(g, C.glass, 31, 96, 10);
    /* ground station dish */
    R(g, C.greyD, 236, 104, 6, 34); R(g, C.grey, 228, 136, 22, 4);
    g.save();
    for (var a = 0; a < 26; a++) { var ww = Math.round(Math.sqrt(26 * 26 - (a - 13) * (a - 13) * 3.4)); if (ww > 0) R(g, a < 3 ? C.greyXL : C.greyL, 222 + a, 88 - ww / 2 + a * 0.3, 2, ww); }
    g.restore();
    Line(g, C.greyD, 236, 92, 252, 80); R(g, C.red, 251, 78, 3, 3);
    /* console */
    Box(g, C.greyD, C.ink, 252, 114, 34, 24); Box(g, C.screen, C.ink, 255, 117, 28, 14);
    R(g, C.ink, 256, 138, 3, 8); R(g, C.ink, 279, 138, 3, 8);
    sign(g, 'GROUND STN', 268, 104, C.ink, C.tealXL);
    /* a door nobody should open */
    R(g, C.ink, 92, 82, 38, 50); R(g, '#4a3a4f', 94, 84, 34, 48); for (var by = 88; by < 132; by += 5) R(g, '#3a2c40', 94, by, 34, 1);
    R(g, '#1d1022', 102, 96, 18, 36); R(g, '#2d1a35', 103, 97, 16, 35); P(g, C.lampL, 116, 114);
    sign(g, 'SCARY DOOR', 111, 86, '#1d1022', '#c9a0ff');
    /* weather station */
    R(g, C.greyD, 150, 92, 2, 40); R(g, C.grey, 145, 130, 12, 3);
  };

  rooms.lecture = function (g) {
    R(g, '#2b3440', 0, 0, W, 128);
    Grad(g, 0, 0, W, 28, ['#151a21', '#1f262f', '#2b3440']);
    for (var x = 0; x < W; x += 20) R(g, '#25303a', x, 0, 1, 128);
    /* posters */
    var posters = [['AG443', C.orange, 'DATA'], ['AG945', C.tealL, 'FINTECH'], ['AG952', C.purpleL, 'TEXT']];
    for (var i = 0; i < 3; i++) {
      var px = 8 + i * 30;
      Box(g, C.paper, C.ink, px, 34, 26, 40);
      R(g, posters[i][1], px + 2, 36, 22, 14);
      TextC(g, C.ink, posters[i][0], px + 13, 54);
      TextC(g, C.greyD, posters[i][2], px + 13, 62);
      if (i === 2) TextC(g, C.greyD, '983', px + 13, 40);
      if (i === 0) { for (var b = 0; b < 4; b++) R(g, C.ink, px + 5 + b * 4, 46 - b * 2, 3, 3 + b * 2); }
      if (i === 1) { Disc(g, C.yellow, px + 13, 43, 4); TextC(g, C.ink, '£', px + 13, 41); }
    }
    /* door */
    door(g, 100, 74, 24, 50, '#1b222a', C.wood, null);
    sign(g, 'EXIT', 112, 64, C.green, C.paper);
    /* projector screen */
    R(g, C.ink, 128, 10, 100, 4); Box(g, C.paper, C.greyD, 132, 14, 92, 60);
    /* tiered seats */
    for (var t = 0; t < 6; t++) {
      var ty = 70 + t * 12, tx = 236 + 0;
      R(g, '#1b222a', tx, ty, W - tx, 12);
      for (var s = tx + 3; s < W; s += 9) { R(g, C.carpetD, s, ty + 2, 7, 7); R(g, C.carpet, s + 1, ty + 2, 5, 4); }
      R(g, '#39444f', tx, ty + 10, W - tx, 2);
    }
    R(g, C.ink, 234, 66, 2, 66);
    /* floor */
    R(g, '#5a4a3c', 0, 128, W, 52); for (var fy = 130; fy < 180; fy += 6) R(g, '#4a3c30', 0, fy, W, 1);
    for (var fx = 0; fx < W; fx += 24) R(g, '#4a3c30', fx + (fx / 24 % 2) * 12, 128, 1, 52);
    R(g, '#1b222a', 0, 124, 236, 4);
    /* lectern */
    R(g, C.ink, 150, 108, 26, 34); R(g, C.wood, 152, 110, 22, 30); R(g, C.woodL, 148, 106, 30, 4);
    R(g, C.tealL, 158, 120, 10, 6); P(g, C.paper, 162, 122);
  };

  rooms.boardroom = function (g) {
    R(g, '#d6d2c6', 0, 0, W, 128);
    Grad(g, 0, 0, W, 18, ['#9a958a', '#b9b4a8', '#d6d2c6']);
    /* window */
    R(g, C.ink, 78, 16, 164, 78);
    Grad(g, 80, 18, 160, 74, [C.night0, C.night1, C.night2, C.night3]);
    skyline(g, 74, 41, '#0d1230', C.glass, [80, 18, 160, 74]);
    for (var m = 80; m < 240; m += 40) R(g, C.ink, m, 18, 2, 74);
    R(g, C.ink, 80, 54, 160, 2);
    R(g, '#b9b4a8', 74, 94, 172, 4);
    /* whiteboard */
    Box(g, C.white, C.greyD, 8, 24, 62, 54);
    TextC(g, C.teal, 'HOW I CAN', 39, 28); TextC(g, C.teal, 'HELP', 39, 35);
    Line(g, C.red, 14, 44, 30, 44); Line(g, C.navyL, 14, 50, 40, 50); Line(g, C.navyL, 14, 56, 36, 56); Line(g, C.navyL, 14, 62, 44, 62); Line(g, C.navyL, 14, 68, 32, 68);
    for (var k = 0; k < 4; k++) R(g, C.tealL, 50, 46 + k * 7, 12, 4);
    R(g, C.greyD, 10, 78, 58, 2); R(g, C.red, 20, 77, 4, 1); R(g, C.navyL, 26, 77, 4, 1);
    /* door */
    door(g, 252, 72, 26, 52, '#6c675c', C.woodL, null);
    /* coffee machine */
    R(g, '#8f8a7f', 284, 100, 32, 28); Box(g, C.greyDD, C.ink, 288, 72, 22, 34); R(g, C.red, 292, 76, 4, 4); R(g, C.screenG, 300, 77, 6, 2);
    R(g, C.ink, 295, 90, 8, 3); R(g, C.paper, 296, 98, 6, 6);
    /* floor */
    R(g, '#5a6a72', 0, 128, W, 52); D4(g, '#647680', 0, 128, W, 52);
    R(g, '#8f8a7f', 0, 124, W, 4);
    /* table */
    R(g, C.ink, 60, 112, 200, 22);
    R(g, C.woodD, 62, 114, 196, 18); R(g, C.wood, 62, 114, 196, 6); R(g, C.woodXL, 66, 115, 188, 1);
    /* chairs behind table */
    for (var c = 0; c < 6; c++) { var cx = 78 + c * 30; Box(g, C.greyDD, C.ink, cx, 98, 14, 16); R(g, C.greyD, cx + 2, 100, 10, 2); }
    /* speakerphone */
    R(g, C.ink, 150, 109, 20, 6); R(g, C.greyDD, 151, 110, 18, 4); P(g, C.screenG, 160, 111); P(g, C.red, 155, 111);
    R(g, C.paper, 100, 113, 10, 3); R(g, C.paper, 206, 113, 12, 3);
  };

  rooms.office = function (g) {
    R(g, '#5f6b5c', 0, 0, W, 128);
    Grad(g, 0, 0, W, 20, ['#353e34', '#4a5548', '#5f6b5c']);
    /* window */
    R(g, C.ink, 178, 16, 86, 66);
    Grad(g, 180, 18, 82, 62, [C.night0, C.night1, C.night2, C.night3]);
    skyStars(g, 18, 40, 0, 1);
    skyline(g, 62, 51, '#0d1230', C.glass, [180, 18, 82, 62]);
    R(g, C.ink, 220, 18, 2, 62); R(g, C.ink, 180, 48, 82, 2);
    R(g, '#8a957f', 174, 82, 94, 4);
    /* bookshelf */
    bookcase(g, 10, 22, 52, 102, 300, null);
    /* frames / awards */
    Box(g, C.paper, C.yellowD, 72, 28, 22, 16); R(g, C.teal, 76, 31, 14, 3); Line(g, C.greyD, 76, 37, 90, 37); Line(g, C.greyD, 76, 40, 86, 40);
    Box(g, C.paper, C.ink, 98, 26, 16, 20); R(g, C.navyL, 101, 29, 10, 8); Line(g, C.greyD, 101, 40, 110, 40);
    R(g, C.woodD, 70, 56, 52, 3);
    R(g, C.yellow, 78, 46, 6, 8); R(g, C.yellowD, 79, 52, 4, 2); R(g, C.ink, 77, 54, 8, 2);
    R(g, C.tealL, 96, 48, 4, 8); R(g, C.paperD, 94, 54, 8, 2);
    R(g, C.stoneL, 108, 50, 8, 6);
    /* a crayon masterpiece */
    Box(g, C.paper, C.greyL, 126, 22, 22, 18); R(g, C.yellow, 129, 25, 4, 4); R(g, C.red, 136, 28, 3, 8); Disc(g, C.skin, 137, 26, 2); R(g, C.navyL, 141, 31, 5, 4); Line(g, C.green, 128, 37, 146, 37);
    /* the telly, for detective series */
    Box(g, '#2a2a2a', C.ink, 126, 46, 30, 24); R(g, '#1a1a1a', 138, 70, 6, 3); R(g, C.woodD, 124, 72, 34, 3);
    /* road bike */
    var wc = '#1a1a1a';
    for (var a = 0; a < 6.3; a += 0.25) { P(g, wc, 76 + Math.round(Math.cos(a) * 9), 114 + Math.round(Math.sin(a) * 9)); P(g, wc, 104 + Math.round(Math.cos(a) * 9), 114 + Math.round(Math.sin(a) * 9)); }
    Line(g, C.red, 76, 114, 88, 102); Line(g, C.red, 88, 102, 100, 102); Line(g, C.red, 100, 102, 104, 114); Line(g, C.red, 88, 102, 90, 114); Line(g, C.red, 90, 114, 76, 114); Line(g, C.red, 90, 114, 100, 102);
    R(g, C.ink, 85, 99, 6, 2); Line(g, C.greyL, 100, 102, 102, 97); R(g, C.ink, 100, 96, 5, 1);
    /* running trainers */
    R(g, C.tealL, 262, 121, 6, 3); R(g, C.paper, 262, 123, 7, 1); R(g, C.tealL, 266, 120, 3, 2); R(g, C.tealL, 255, 122, 6, 2); R(g, C.paper, 255, 123, 7, 1);
    /* lift */
    R(g, '#2b2f33', 274, 70, 34, 54); R(g, C.greyL, 276, 74, 15, 50); R(g, C.greyXL, 292, 74, 14, 50); R(g, C.grey, 291, 74, 1, 50);
    /* floor */
    R(g, C.tealD, 0, 128, W, 52); D4(g, C.teal, 0, 128, W, 52);
    R(g, '#2d362c', 0, 124, W, 4);
    /* desk */
    R(g, C.ink, 112, 112, 110, 26); R(g, C.woodL, 114, 114, 106, 5); R(g, C.wood, 114, 119, 106, 17);
    R(g, C.woodD, 120, 122, 30, 12); R(g, C.woodD, 186, 122, 30, 12); P(g, C.yellow, 135, 127); P(g, C.yellow, 201, 127);
    /* monitor */
    R(g, C.ink, 150, 88, 30, 22); R(g, C.screen, 152, 90, 26, 16); R(g, C.ink, 163, 110, 4, 4); R(g, C.greyD, 158, 113, 14, 2);
    /* mug, papers, in-tray */
    R(g, C.paper, 190, 106, 6, 7); R(g, C.teal, 190, 108, 6, 2); R(g, C.paper, 196, 108, 2, 3);
    R(g, C.ink, 122, 106, 20, 8); R(g, C.greyL, 123, 107, 18, 6); R(g, C.paper, 125, 104, 14, 4); R(g, C.paperD, 126, 102, 12, 3);
    TextC(g, C.ink, 'PHD', 132, 109);
    plant(g, 252, 126, 1);
  };

  /* Background cache */
  var bgCache = {};
  function background(id) {
    if (bgCache[id]) return bgCache[id];
    var cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    var g = cv.getContext('2d');
    rooms[id](g);
    bgCache[id] = cv;
    return cv;
  }

  window.LedgerArt = {
    W: W, H: H, C: C, R: R, P: P, D: D, D4: D4, Grad: Grad, Box: Box, Line: Line, Disc: Disc, Glow: Glow,
    Text: Text, TextC: TextC, textW: textW, rng: rng, rain: rain,
    drawPerson: drawPerson, drawGull: drawGull, background: background, personSprite: personSprite, SW: SW, SH: SH
  };
})();
