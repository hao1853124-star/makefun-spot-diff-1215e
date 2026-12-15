'use strict';
/* Double Take — hand-drawn canvas scenes.
   Every scene is drawn twice from the same code: draw(ctx, false) is the
   original, draw(ctx, true) applies that level's differences. All
   pseudo-random detail uses a seeded generator reset on each draw, so
   the two panels differ ONLY at the listed difference spots. */

function rng(seed) {
  let s = seed >>> 0;
  return function () {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function rr(ctx, x, y, w, h, r, fill, stroke) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2.5; ctx.stroke(); }
}

function circ(ctx, x, y, r, fill, stroke) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2.5; ctx.stroke(); }
}

function ell(ctx, x, y, rx, ry, fill) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = fill; ctx.fill();
}

function poly(ctx, pts, fill, stroke) {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2.5; ctx.stroke(); }
}

function seg(ctx, x1, y1, x2, y2, color, width) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.strokeStyle = color; ctx.lineWidth = width || 3; ctx.lineCap = 'round'; ctx.stroke();
}

function grad(ctx, x, y, w, h, stops) {
  const g = ctx.createLinearGradient(x, y, x, y + h);
  for (const [o, c] of stops) g.addColorStop(o, c);
  ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
}

function shadow(ctx, x, y, rx, ry) { ell(ctx, x, y, rx, ry, 'rgba(40,30,20,0.18)'); }

/* ---------------- Level 1: Cozy Kitchen ---------------- */

function drawKitchen(ctx, alt) {
  const R = rng(101);
  grad(ctx, 0, 0, 640, 480, [[0, '#f7e8c9'], [0.7, '#f3dcae'], [1, '#eecf9b']]);
  // wallpaper dots
  ctx.fillStyle = 'rgba(214,164,96,0.25)';
  for (let x = 18; x < 640; x += 36) for (let y = 16; y < 330; y += 36) {
    ctx.beginPath(); ctx.arc(x + (y % 72 === 16 ? 0 : 18), y, 3, 0, Math.PI * 2); ctx.fill();
  }
  // floor
  grad(ctx, 0, 408, 640, 72, [[0, '#b07a45'], [1, '#8a5a30']]);
  ctx.strokeStyle = 'rgba(90,55,25,0.5)'; ctx.lineWidth = 2;
  for (let x = -40; x < 680; x += 72) { ctx.beginPath(); ctx.moveTo(x, 480); ctx.lineTo(x + 26, 408); ctx.stroke(); }
  seg(ctx, 0, 408, 640, 408, '#7c4f27', 3);

  /* window with curtains (difference: curtain pattern) */
  rr(ctx, 46, 42, 200, 218, 10, '#8a5a30');
  grad(ctx, 58, 54, 176, 194, [[0, '#aee3f5'], [1, '#e8f7d9']]);
  circ(ctx, 196, 96, 24, '#ffd93b'); circ(ctx, 196, 96, 32, 'rgba(255,217,59,0.35)');
  ell(ctx, 105, 92, 34, 13, '#ffffff'); ell(ctx, 128, 84, 24, 11, '#ffffff');
  poly(ctx, [[58, 248], [120, 178], [176, 248]], '#7fbf5f');
  poly(ctx, [[140, 248], [196, 190], [234, 248]], '#68a94e');
  for (const [tx, ty] of [[92, 222], [160, 232], [212, 220]]) {
    seg(ctx, tx, ty, tx, ty - 16, '#6b4423', 5);
    circ(ctx, tx, ty - 26, 14, '#4e8f3a'); circ(ctx, tx - 10, ty - 16, 10, '#5da347'); circ(ctx, tx + 10, ty - 16, 10, '#5da347');
  }
  seg(ctx, 146, 54, 146, 248, '#8a5a30', 7); seg(ctx, 58, 150, 234, 150, '#8a5a30', 7);
  for (const cx of [46, 208]) {
    rr(ctx, cx, 42, 38, 218, 8, alt ? '#2a9d8f' : '#e4572e');
    if (!alt) {
      ctx.fillStyle = '#fff3e0';
      for (let y = 62; y < 250; y += 26) for (let x = cx + 9; x < cx + 36; x += 13) {
        ctx.beginPath(); ctx.arc(x, y + ((x + y) % 26 === 0 ? 6 : 0), 3.4, 0, Math.PI * 2); ctx.fill();
      }
    } else {
      ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 3;
      for (let y = 66; y < 250; y += 30) { ctx.beginPath(); ctx.moveTo(cx + 4, y); ctx.lineTo(cx + 34, y); ctx.stroke(); }
    }
    rr(ctx, cx - 2, 196, 42, 12, 5, '#ffd166');
  }
  seg(ctx, 38, 38, 254, 38, '#6b4423', 6);
  circ(ctx, 36, 38, 7, '#ffd166'); circ(ctx, 256, 38, 7, '#ffd166');
  // plant on the sill
  poly(ctx, [[118, 262], [146, 262], [141, 284], [123, 284]], '#c1443c');
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI / 2 + (i - 3) * 0.42;
    ell(ctx, 132 + Math.cos(a) * 17, 258 + Math.sin(a) * 15, 6, 11, i % 2 ? '#4e8f3a' : '#68a94e');
  }

  /* hanging plant (difference: pot colour) */
  seg(ctx, 298, 0, 298, 58, '#6b4423', 3);
  seg(ctx, 298, 34, 278, 66, '#6b4423', 2.5); seg(ctx, 298, 34, 318, 66, '#6b4423', 2.5);
  poly(ctx, [[272, 66], [324, 66], [315, 104], [281, 104]], alt ? '#3a6ea5' : '#c1443c');
  rr(ctx, 270, 60, 56, 12, 4, alt ? '#2c557f' : '#9c352f');
  for (let i = 0; i < 11; i++) {
    const a = -Math.PI / 2 + (i - 5) * 0.34, len = 24 + R() * 20;
    ell(ctx, 298 + Math.cos(a) * len, 62 + Math.sin(a) * len * 0.8, 6, 12, i % 2 ? '#4e8f3a' : '#68a94e');
  }
  for (const vx of [278, 318]) {
    ctx.beginPath(); ctx.moveTo(vx, 92);
    ctx.quadraticCurveTo(vx + (vx < 298 ? -8 : 8), 126, vx, 152);
    ctx.strokeStyle = '#4e8f3a'; ctx.lineWidth = 3; ctx.stroke();
    for (let i = 0; i < 4; i++) ell(ctx, vx + (i % 2 ? 6 : -6), 108 + i * 13, 5, 8, '#5da347');
  }

  /* wall clock (difference: the time) */
  circ(ctx, 545, 100, 46, '#fffaf0', '#6b4423');
  circ(ctx, 545, 100, 38, 'none', '#e8d9b8');
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    seg(ctx, 545 + Math.sin(a) * 31, 100 - Math.cos(a) * 31,
             545 + Math.sin(a) * 36, 100 - Math.cos(a) * 36, '#6b4423', i % 3 === 0 ? 4 : 2);
  }
  const hourA = (alt ? 4.72 : 10.17) * Math.PI / 6;
  const minA = (alt ? 43 : 2) * Math.PI / 30;
  seg(ctx, 545, 100, 545 + Math.sin(hourA) * 21, 100 - Math.cos(hourA) * 21, '#22304f', 6);
  seg(ctx, 545, 100, 545 + Math.sin(minA) * 31, 100 - Math.cos(minA) * 31, '#22304f', 4);
  circ(ctx, 545, 100, 5, '#e4572e');

  /* shelf with jars (difference: middle jar) */
  rr(ctx, 338, 196, 262, 12, 4, '#8a5a30');
  poly(ctx, [[356, 208], [356, 228], [376, 208]], '#6b4423');
  poly(ctx, [[582, 208], [582, 228], [562, 208]], '#6b4423');
  const jars = [
    { x: 366, body: '#f2c14e', lid: '#c1443c', label: 'OATS' },
    { x: 446, body: alt ? '#7fb069' : '#e4572e', lid: '#6b4423', label: alt ? 'PEAS' : 'JAM' },
    { x: 526, body: '#a8dadc', lid: '#3a6ea5', label: 'RICE' },
  ];
  for (const j of jars) {
    rr(ctx, j.x - 27, 140, 54, 58, 9, j.body, 'rgba(90,55,25,0.35)');
    rr(ctx, j.x - 20, 156, 40, 26, 4, '#fffaf0');
    ctx.fillStyle = '#6b4423'; ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center'; ctx.fillText(j.label, j.x, 173);
    rr(ctx, j.x - 29, 128, 58, 14, 5, j.lid);
  }
  // mugs hanging under the shelf
  for (const [mx, mc] of [[392, '#e4572e'], [452, '#2a9d8f'], [512, '#f2c14e']]) {
    seg(ctx, mx, 208, mx, 220, '#6b4423', 3);
    rr(ctx, mx - 13, 220, 26, 24, 5, mc);
    ctx.beginPath(); ctx.arc(mx + 16, 232, 8, -1.2, 1.2);
    ctx.strokeStyle = mc; ctx.lineWidth = 4; ctx.stroke();
  }

  /* counter + cabinets */
  rr(ctx, 30, 326, 580, 18, 6, '#6b4423');
  rr(ctx, 38, 344, 564, 74, 6, '#2a9d8f');
  for (let i = 0; i < 4; i++) {
    rr(ctx, 56 + i * 140, 356, 118, 52, 6, '#238276', 'rgba(0,0,0,0.25)');
    circ(ctx, 164 + i * 140, 382, 5, '#ffd166');
  }

  /* stove + kettle (difference: kettle colour) */
  rr(ctx, 120, 312, 170, 16, 5, '#3d405b');
  for (const bx of [152, 205, 258]) ell(ctx, bx, 320, 20, 5, '#22223b');
  shadow(ctx, 205, 322, 44, 7);
  poly(ctx, [[168, 318], [178, 272], [232, 272], [242, 318]], alt ? '#3a6ea5' : '#e4572e');
  rr(ctx, 186, 258, 38, 16, 6, alt ? '#2c557f' : '#b83a1c');
  circ(ctx, 205, 254, 7, '#22304f');
  ctx.beginPath(); ctx.arc(205, 272, 34, Math.PI * 1.08, Math.PI * 1.92);
  ctx.strokeStyle = '#22304f'; ctx.lineWidth = 7; ctx.stroke();
  poly(ctx, [[240, 292], [268, 268], [274, 278], [246, 306]], alt ? '#2c557f' : '#b83a1c');
  ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (const sx of [262, 276]) {
    ctx.beginPath(); ctx.moveTo(sx, 258);
    ctx.bezierCurveTo(sx - 8, 240, sx + 8, 228, sx, 210); ctx.stroke();
  }
  // saucepan beside the kettle
  rr(ctx, 300, 292, 62, 30, 6, '#9aa5b1'); rr(ctx, 296, 284, 70, 12, 5, '#6c757d');
  circ(ctx, 331, 280, 6, '#3d405b'); seg(ctx, 362, 300, 392, 288, '#3d405b', 7);

  /* fruit bowl (difference: one apple missing) */
  shadow(ctx, 452, 328, 52, 8);
  ctx.beginPath(); ctx.arc(452, 296, 50, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.closePath(); ctx.fillStyle = '#3a6ea5'; ctx.fill();
  rr(ctx, 428, 322, 48, 8, 3, '#2c557f');
  const fruit = alt
    ? [[428, 288, '#e63946'], [476, 288, '#f2c14e'], [452, 272, '#e63946']]
    : [[424, 290, '#e63946'], [452, 296, '#f77f00'], [480, 290, '#e63946'], [438, 272, '#f2c14e'], [466, 272, '#e63946']];
  for (const [fx, fy, fc] of fruit) {
    circ(ctx, fx, fy, 15, fc);
    seg(ctx, fx, fy - 14, fx + 3, fy - 22, '#6b4423', 3);
    ell(ctx, fx + 9, fy - 19, 7, 4, '#4e8f3a');
    circ(ctx, fx - 5, fy - 5, 4, 'rgba(255,255,255,0.55)');
  }

  /* toaster (difference: toast popped or not) */
  shadow(ctx, 552, 328, 42, 7);
  if (!alt) {
    rr(ctx, 528, 252, 48, 42, 14, '#f2c14e', '#c98f2d');
    rr(ctx, 536, 262, 32, 26, 9, '#f7d774');
  } else {
    rr(ctx, 528, 278, 48, 20, 10, '#f2c14e', '#c98f2d');
  }
  rr(ctx, 516, 292, 72, 36, 10, '#e63946');
  rr(ctx, 516, 292, 72, 12, 6, '#b81f30');
  circ(ctx, 574, 314, 6, '#ffd166');
  seg(ctx, 588, 300, 588, 314, '#3d405b', 5);

  /* rug + cat (difference: collar bell and tail) */
  ell(ctx, 320, 448, 272, 30, '#c1443c');
  ell(ctx, 320, 448, 238, 24, '#e4572e');
  ell(ctx, 320, 448, 196, 18, '#f2c14e');
  shadow(ctx, 168, 462, 58, 10);
  // tail
  ctx.beginPath();
  if (!alt) { ctx.moveTo(196, 452); ctx.quadraticCurveTo(244, 448, 238, 408); }
  else { ctx.moveTo(140, 452); ctx.quadraticCurveTo(92, 448, 98, 408); }
  ctx.strokeStyle = '#f08c3c'; ctx.lineWidth = 15; ctx.lineCap = 'round'; ctx.stroke();
  ctx.beginPath();
  if (!alt) { ctx.moveTo(238, 416); ctx.quadraticCurveTo(240, 404, 236, 398); }
  else { ctx.moveTo(98, 416); ctx.quadraticCurveTo(96, 404, 100, 398); }
  ctx.strokeStyle = '#fff3e0'; ctx.lineWidth = 15; ctx.stroke();
  // body, head, ears
  ell(ctx, 168, 436, 40, 30, '#f5a04e');
  ell(ctx, 168, 444, 24, 20, '#fde8d0');
  poly(ctx, [[140, 392], [148, 366], [164, 388]], '#f5a04e');
  poly(ctx, [[196, 392], [188, 366], [172, 388]], '#f5a04e');
  poly(ctx, [[146, 388], [150, 374], [159, 386]], '#f2a7bb');
  poly(ctx, [[190, 388], [186, 374], [177, 386]], '#f2a7bb');
  circ(ctx, 168, 398, 30, '#f5a04e');
  for (const sx of [152, 168, 184]) seg(ctx, sx, 372, sx, 382, '#d97b2b', 4);
  circ(ctx, 157, 398, 4.5, '#22304f'); circ(ctx, 179, 398, 4.5, '#22304f');
  circ(ctx, 158.5, 396.5, 1.6, '#fff'); circ(ctx, 180.5, 396.5, 1.6, '#fff');
  poly(ctx, [[163, 406], [173, 406], [168, 412]], '#e4572e');
  ctx.beginPath(); ctx.arc(168, 412, 7, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.strokeStyle = '#8a4b1d'; ctx.lineWidth = 2.5; ctx.stroke();
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++)
    seg(ctx, 168 + s * 16, 404 + i * 5, 168 + s * 36, 400 + i * 7, 'rgba(90,55,25,0.6)', 2);
  // collar (+ bell in the original only)
  ctx.beginPath(); ctx.arc(168, 416, 24, 0.25 * Math.PI, 0.75 * Math.PI);
  ctx.strokeStyle = '#2a9d8f'; ctx.lineWidth = 8; ctx.stroke();
  if (!alt) { circ(ctx, 168, 440, 8, '#ffd166', '#c79a2e'); circ(ctx, 168, 443, 2.4, '#8a6d1f'); }
  ell(ctx, 146, 462, 14, 7, '#f5a04e'); ell(ctx, 190, 462, 14, 7, '#f5a04e');
}

/* ---------------- Level 2: Harbor at Dusk ---------------- */

function drawHarbor(ctx, alt) {
  const R = rng(202);
  grad(ctx, 0, 0, 640, 480, [[0, '#2b2a5e'], [0.45, '#7b4b94'], [0.68, '#e76f51'], [0.78, '#f4a261']]);
  // stars fade in near the top
  for (let i = 0; i < 70; i++) {
    const sx = R() * 640, sy = R() * 170;
    circ(ctx, sx, sy, R() * 1.7 + 0.6, 'rgba(255,255,255,' + (0.85 - sy / 220) + ')');
  }
  /* sun vs moon (difference) */
  if (!alt) {
    circ(ctx, 128, 118, 58, 'rgba(255,183,3,0.30)');
    circ(ctx, 128, 118, 44, '#ffb703');
    circ(ctx, 128, 118, 36, '#ffd166');
  } else {
    circ(ctx, 128, 118, 42, '#f4f1de');
    circ(ctx, 112, 104, 8, '#ddd6bd'); circ(ctx, 142, 132, 6, '#ddd6bd'); circ(ctx, 128, 140, 5, '#e6dfc9');
    circ(ctx, 150, 100, 36, '#4a3a78');
  }
  // clouds
  for (const [cx, cy, s, cc] of [[300, 84, 1, 'rgba(70,50,110,0.85)'], [452, 130, 0.8, 'rgba(90,55,110,0.8)'], [180, 190, 0.7, 'rgba(120,70,110,0.75)']]) {
    ell(ctx, cx, cy, 52 * s, 15 * s, cc); ell(ctx, cx + 34 * s, cy + 5 * s, 38 * s, 12 * s, cc);
    ell(ctx, cx - 36 * s, cy + 6 * s, 34 * s, 11 * s, cc);
  }
  /* seagulls (difference: one missing) */
  const gulls = alt ? [[318, 92], [372, 116]] : [[292, 78], [338, 104], [388, 82]];
  ctx.strokeStyle = '#f4f1de'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
  for (const [gx, gy] of gulls) {
    ctx.beginPath(); ctx.arc(gx - 11, gy, 11, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
    ctx.beginPath(); ctx.arc(gx + 11, gy, 11, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
  }
  // distant headland
  poly(ctx, [[0, 330], [90, 286], [210, 322], [300, 330]], '#3d348b');
  poly(ctx, [[430, 332], [540, 300], [640, 326], [640, 340], [430, 340]], '#463a8f');

  /* shore houses (difference: lit windows) */
  const houses = [
    { x: 26, w: 62, h: 54, wall: '#5e548e', roof: '#3d348b' },
    { x: 98, w: 54, h: 68, wall: '#6d639e', roof: '#463a8f' },
    { x: 162, w: 58, h: 48, wall: '#5e548e', roof: '#3d348b' },
  ];
  houses.forEach((hs, hi) => {
    const top = 338 - hs.h;
    rr(ctx, hs.x, top, hs.w, hs.h, 3, hs.wall);
    poly(ctx, [[hs.x - 6, top], [hs.x + hs.w / 2, top - 26], [hs.x + hs.w + 6, top]], hs.roof);
    for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) {
      const lit = alt ? (hi + r + c) % 3 === 0 : (hi + r * 2 + c) % 4 !== 3;
      rr(ctx, hs.x + 9 + c * (hs.w - 30), top + 10 + r * 24, 13, 16, 2, lit ? '#ffd166' : '#2b2a5e');
    }
  });

  /* sea */
  grad(ctx, 0, 336, 640, 144, [[0, '#35507a'], [1, '#1d3557']]);
  // sun/moon glitter path
  for (let i = 0; i < 46; i++) {
    const gy = 344 + R() * 124, spread = 14 + (gy - 336) * 0.55;
    const gx = 128 + (R() - 0.5) * 2 * spread;
    seg(ctx, gx - 8 - R() * 10, gy, gx + 8 + R() * 10, gy,
        alt ? 'rgba(244,241,222,0.5)' : 'rgba(255,183,3,0.55)', 3);
  }
  ctx.strokeStyle = 'rgba(168,218,220,0.5)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (let i = 0; i < 26; i++) {
    const wx = R() * 620 + 8, wy = 348 + R() * 120;
    ctx.beginPath(); ctx.arc(wx, wy, 9 + R() * 8, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
  }

  /* sailboat (difference: sail colour) */
  shadow(ctx, 262, 392, 62, 9);
  seg(ctx, 262, 384, 262, 252, '#5e4126', 6);
  poly(ctx, [[270, 258], [270, 374], [326, 374]], alt ? '#e63946' : '#f4f1de', 'rgba(60,40,20,0.35)');
  if (alt) {
    poly(ctx, [[270, 292], [270, 322], [300, 322]], '#f4f1de');
    poly(ctx, [[270, 340], [270, 366], [316, 366]], '#f4f1de');
  }
  poly(ctx, [[254, 266], [254, 374], [208, 374]], alt ? '#f4f1de' : '#ffd166', 'rgba(60,40,20,0.35)');
  poly(ctx, [[196, 378], [334, 378], [314, 404], [218, 404]], '#9c6644', '#6b4423');
  rr(ctx, 196, 372, 138, 10, 4, '#c1443c');
  circ(ctx, 246, 390, 6, '#ffd166'); circ(ctx, 276, 390, 6, '#ffd166');
  poly(ctx, [[262, 252], [292, 260], [262, 270]], '#06d6a0');

  /* fishing boat (difference: flag) */
  shadow(ctx, 420, 428, 56, 8);
  poly(ctx, [[366, 404], [478, 404], [460, 430], [384, 430]], '#2a9d8f', '#1d6f64');
  rr(ctx, 366, 396, 112, 11, 4, '#f4f1de');
  rr(ctx, 402, 366, 44, 32, 4, '#f4f1de', 'rgba(60,40,20,0.3)');
  rr(ctx, 410, 374, 13, 13, 2, '#ffd166'); rr(ctx, 428, 374, 13, 13, 2, '#35507a');
  poly(ctx, [[398, 366], [450, 366], [440, 352], [408, 352]], '#c1443c');
  seg(ctx, 462, 396, 462, 348, '#5e4126', 5);
  if (!alt) poly(ctx, [[462, 348], [494, 357], [462, 368]], '#ffd166');
  else poly(ctx, [[462, 348], [490, 357], [462, 368]], '#e63946');
  circ(ctx, 392, 416, 7, '#f4f1de', '#c1443c'); circ(ctx, 452, 416, 7, '#f4f1de', '#c1443c');

  /* buoy (difference: colour) */
  ell(ctx, 104, 448, 30, 7, 'rgba(168,218,220,0.45)');
  poly(ctx, [[86, 446], [122, 446], [112, 412], [96, 412]], alt ? '#06d6a0' : '#e63946');
  rr(ctx, 92, 424, 24, 9, 3, '#f4f1de');
  seg(ctx, 104, 412, 104, 396, '#5e4126', 5);
  circ(ctx, 104, 390, 8, alt ? '#ffd166' : '#ffb703');
  circ(ctx, 104, 390, 14, 'rgba(255,209,102,0.35)');

  /* lighthouse (difference: beam on or off) */
  poly(ctx, [[486, 480], [520, 372], [588, 372], [624, 480]], '#4a4e69');
  poly(ctx, [[520, 372], [588, 372], [600, 420], [508, 420]], '#5b6080');
  const lx = 554;
  poly(ctx, [[lx - 30, 376], [lx - 20, 216], [lx + 20, 216], [lx + 30, 376]], '#f4f1de');
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(lx - 30, 376); ctx.lineTo(lx - 20, 216); ctx.lineTo(lx + 20, 216); ctx.lineTo(lx + 30, 376);
  ctx.closePath(); ctx.clip();
  for (const [sy, sh] of [[238, 30], [298, 34], [356, 26]]) {
    ctx.fillStyle = '#e63946'; ctx.fillRect(lx - 32, sy, 64, sh);
  }
  ctx.restore();
  rr(ctx, lx - 11, 330, 22, 46, 9, '#3d348b');
  circ(ctx, lx, 282, 8, '#ffd166', '#6b4423');
  rr(ctx, lx - 30, 202, 60, 14, 4, '#3d348b');
  for (let i = 0; i < 6; i++) seg(ctx, lx - 26 + i * 10.4, 202, lx - 26 + i * 10.4, 186, '#3d348b', 3.5);
  seg(ctx, lx - 30, 186, lx + 30, 186, '#3d348b', 4);
  rr(ctx, lx - 17, 152, 34, 36, 4, alt ? '#4a4e69' : '#ffe9a8', '#3d348b');
  if (!alt) {
    circ(ctx, lx, 170, 11, '#ffb703');
    poly(ctx, [[lx - 14, 158], [lx - 300, 96], [lx - 300, 210], [lx - 14, 184]], 'rgba(255,233,168,0.30)');
    poly(ctx, [[lx - 14, 164], [lx - 300, 128], [lx - 300, 186], [lx - 14, 178]], 'rgba(255,233,168,0.30)');
  }
  poly(ctx, [[lx - 24, 152], [lx, 120], [lx + 24, 152]], '#c1443c');
  circ(ctx, lx, 116, 6, '#ffd166');
}

/* ---------------- Level 3: Mountain Campsite ---------------- */

function pine(ctx, x, y, s, dark, light) {
  seg(ctx, x, y, x, y - 26 * s, '#5e4126', 7 * s);
  for (let i = 0; i < 3; i++) {
    const w = (52 - i * 13) * s, top = y - (118 - i * 34) * s, base = y - (34 + i * 30) * s;
    poly(ctx, [[x - w, base], [x + w, base], [x, top]], i % 2 ? light : dark);
  }
}

function drawCampsite(ctx, alt) {
  const R = rng(303);
  grad(ctx, 0, 0, 640, 480, [[0, '#0b1d3a'], [0.55, '#16365e'], [0.8, '#1f4d5a']]);
  for (let i = 0; i < 130; i++) {
    const sx = R() * 640, sy = R() * 250;
    circ(ctx, sx, sy, R() * 1.6 + 0.5, 'rgba(255,255,255,' + (0.95 - sy / 320) + ')');
  }
  /* moon (difference: phase) */
  circ(ctx, 556, 76, 52, 'rgba(244,241,222,0.16)');
  circ(ctx, 556, 76, 34, '#f4f1de');
  circ(ctx, 544, 64, 7, '#ddd6bd'); circ(ctx, 568, 90, 5, '#ddd6bd');
  if (!alt) circ(ctx, 576, 62, 29, '#10294d');
  // mountains with snow caps
  poly(ctx, [[-20, 330], [120, 176], [260, 330]], '#22406b');
  poly(ctx, [[92, 210], [120, 176], [148, 210], [132, 200], [120, 212], [106, 200]], '#eaf6fb');
  poly(ctx, [[180, 330], [350, 150], [520, 330]], '#1b3358');
  poly(ctx, [[316, 188], [350, 150], [384, 188], [366, 176], [350, 192], [334, 176]], '#eaf6fb');
  poly(ctx, [[420, 330], [540, 206], [660, 330]], '#22406b');
  poly(ctx, [[516, 232], [540, 206], [564, 232], [550, 222], [540, 234], [528, 222]], '#d8ecf5');
  // far pine band
  for (let x = 8; x < 650; x += 34) pine(ctx, x + R() * 10, 348, 0.55 + R() * 0.25, '#123524', '#175134');
  /* ground */
  grad(ctx, 0, 340, 640, 140, [[0, '#1e5631'], [1, '#123c22']]);
  ell(ctx, 320, 452, 300, 42, 'rgba(255,190,90,0.10)');
  for (let i = 0; i < 90; i++) {
    const gx = R() * 640, gy = 356 + R() * 116;
    seg(ctx, gx, gy, gx - 3, gy - 9 - R() * 7, 'rgba(120,200,130,0.55)', 2.5);
    seg(ctx, gx, gy, gx + 3, gy - 8 - R() * 6, 'rgba(90,170,105,0.55)', 2.5);
  }
  for (let i = 0; i < 16; i++) circ(ctx, R() * 640, 380 + R() * 92, 2.6, ['#ffd166', '#f2a7bb', '#ffffff'][i % 3]);

  /* big pines framing the clearing */
  pine(ctx, 58, 420, 1.9, '#0f3d26', '#175134');
  pine(ctx, 600, 428, 2.05, '#0f3d26', '#175134');
  pine(ctx, 128, 392, 1.25, '#123f2a', '#1a5c3a');

  /* owl in the left pine (difference: present or gone) */
  if (!alt) {
    ell(ctx, 66, 238, 17, 22, '#8a5a30');
    ell(ctx, 66, 246, 11, 14, '#e8d0a9');
    poly(ctx, [[52, 222], [58, 208], [64, 220]], '#8a5a30');
    poly(ctx, [[80, 222], [74, 208], [68, 220]], '#8a5a30');
    circ(ctx, 59, 232, 7.5, '#fffaf0'); circ(ctx, 73, 232, 7.5, '#fffaf0');
    circ(ctx, 59, 232, 3.6, '#22304f'); circ(ctx, 73, 232, 3.6, '#22304f');
    poly(ctx, [[62, 240], [70, 240], [66, 247]], '#f2c14e');
  }

  /* string lights between the trees (difference: bulb colours) */
  ctx.beginPath(); ctx.moveTo(96, 196);
  ctx.quadraticCurveTo(320, 268, 566, 188);
  ctx.strokeStyle = 'rgba(20,20,30,0.8)'; ctx.lineWidth = 2.5; ctx.stroke();
  const bulbCols = ['#ffd166', '#ef476f', '#06d6a0', '#4cc9f0'];
  for (let i = 0; i < 11; i++) {
    const t = (i + 0.5) / 11;
    const bx = (1 - t) * (1 - t) * 96 + 2 * (1 - t) * t * 320 + t * t * 566;
    const by = (1 - t) * (1 - t) * 196 + 2 * (1 - t) * t * 268 + t * t * 188;
    seg(ctx, bx, by, bx, by + 9, '#14141e', 2.5);
    const col = alt ? '#ffd166' : bulbCols[i % 4];
    circ(ctx, bx, by + 17, 11, col.replace(')', ',0.28)').replace('#', 'rgba(') === col ? col : col);
    circ(ctx, bx, by + 17, 6.5, col);
    circ(ctx, bx - 2, by + 14, 2, 'rgba(255,255,255,0.8)');
  }

  /* tent (difference: door open or zipped) */
  shadow(ctx, 196, 428, 104, 13);
  poly(ctx, [[96, 426], [196, 296], [296, 426]], '#f4842c');
  poly(ctx, [[196, 296], [296, 426], [238, 426]], '#e06f1c');
  poly(ctx, [[96, 426], [196, 296], [154, 426]], '#f79b4e');
  seg(ctx, 196, 296, 196, 426, '#b85a12', 4);
  if (!alt) {
    poly(ctx, [[196, 348], [238, 426], [154, 426]], '#5b3a1a');
    poly(ctx, [[196, 348], [238, 426], [196, 426]], '#7a4d20');
    ell(ctx, 196, 412, 26, 12, 'rgba(255,190,90,0.55)');
    poly(ctx, [[196, 348], [160, 420], [146, 426], [188, 356]], '#f79b4e');
    poly(ctx, [[196, 348], [232, 420], [246, 426], [204, 356]], '#e06f1c');
  } else {
    poly(ctx, [[196, 348], [234, 426], [158, 426]], '#e8761f');
    seg(ctx, 196, 348, 196, 426, '#8a4b12', 5);
    for (let y = 362; y < 420; y += 12) seg(ctx, 190, y, 202, y, '#8a4b12', 3);
  }
  seg(ctx, 196, 296, 196, 272, '#5e4126', 4);
  poly(ctx, [[196, 272], [228, 280], [196, 290]], '#06d6a0');
  for (const [gx, gy] of [[104, 424], [288, 424]]) {
    seg(ctx, gx, gy, gx + (gx < 196 ? -34 : 34), gy + 16, 'rgba(255,255,255,0.6)', 2.5);
    circ(ctx, gx + (gx < 196 ? -36 : 36), gy + 17, 4, '#c9ced6');
  }

  /* signpost (difference: arrow direction) */
  seg(ctx, 322, 430, 322, 336, '#6b4423', 9);
  circ(ctx, 322, 332, 7, '#8a5a30');
  if (!alt) {
    poly(ctx, [[322, 344], [386, 344], [400, 358], [386, 372], [322, 372]], '#a9743f', '#6b4423');
    ctx.fillStyle = '#fff3e0'; ctx.font = 'bold 15px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('LAKE →', 356, 364);
  } else {
    poly(ctx, [[322, 344], [258, 344], [244, 358], [258, 372], [322, 372]], '#a9743f', '#6b4423');
    ctx.fillStyle = '#fff3e0'; ctx.font = 'bold 15px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('← LAKE', 288, 364);
  }
  poly(ctx, [[322, 380], [268, 380], [256, 392], [268, 404], [322, 404]], '#8a5a30', '#6b4423');
  ctx.fillStyle = '#ffe9c9'; ctx.font = 'bold 13px sans-serif';
  ctx.fillText('← CAMP', 292, 397);

  /* campfire */
  ell(ctx, 428, 448, 74, 16, 'rgba(255,150,60,0.20)');
  for (let i = 0; i < 9; i++) {
    const a = i / 9 * Math.PI * 2;
    ell(ctx, 428 + Math.cos(a) * 52, 442 + Math.sin(a) * 13, 13, 9, i % 2 ? '#6c757d' : '#868e96');
  }
  seg(ctx, 392, 448, 458, 430, '#6b4423', 13);
  seg(ctx, 462, 448, 398, 430, '#7a4d20', 13);
  circ(ctx, 394, 448, 7, '#e8d0a9'); circ(ctx, 460, 448, 7, '#e8d0a9');
  const flame = (x, y, w, h, c) => {
    ctx.beginPath();
    ctx.moveTo(x - w, y);
    ctx.bezierCurveTo(x - w, y - h * 0.55, x - w * 0.25, y - h * 0.7, x, y - h);
    ctx.bezierCurveTo(x + w * 0.3, y - h * 0.65, x + w, y - h * 0.5, x + w, y);
    ctx.closePath(); ctx.fillStyle = c; ctx.fill();
  };
  flame(428, 442, 34, 84, '#e4572e');
  flame(420, 442, 24, 64, '#f4842c');
  flame(436, 442, 17, 48, '#ffb703');
  flame(428, 442, 10, 32, '#ffe9a8');
  for (let i = 0; i < 12; i++) circ(ctx, 404 + R() * 50, 356 + R() * 60, 2.2, 'rgba(255,190,90,0.9)');
  // log bench + mugs (difference: one mug missing)
  rr(ctx, 316, 448, 92, 20, 9, '#7a4d20');
  circ(ctx, 322, 458, 10, '#e8d0a9'); circ(ctx, 402, 458, 10, '#e8d0a9');
  const mugs = alt ? [[344, '#e63946']] : [[338, '#e63946'], [372, '#4cc9f0']];
  for (const [mx, mc] of mugs) {
    rr(ctx, mx - 11, 424, 22, 24, 4, mc);
    ctx.beginPath(); ctx.arc(mx + 14, 436, 7, -1.2, 1.2);
    ctx.strokeStyle = mc; ctx.lineWidth = 4; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(mx - 3, 418);
    ctx.bezierCurveTo(mx - 8, 408, mx + 4, 402, mx, 392); ctx.stroke();
  }

  /* lantern on a stump (difference: lit or dark) */
  poly(ctx, [[512, 452], [518, 408], [552, 408], [558, 452]], '#7a4d20');
  ell(ctx, 535, 408, 18, 6, '#e8d0a9');
  if (!alt) circ(ctx, 535, 372, 40, 'rgba(255,209,102,0.28)');
  rr(ctx, 518, 352, 34, 42, 6, alt ? '#3d405b' : '#ffe9a8', '#22304f');
  if (!alt) flame(535, 388, 8, 24, '#ffb703');
  rr(ctx, 514, 344, 42, 10, 4, '#22304f');
  ctx.beginPath(); ctx.arc(535, 344, 13, Math.PI, 0);
  ctx.strokeStyle = '#22304f'; ctx.lineWidth = 4; ctx.stroke();
  rr(ctx, 514, 392, 42, 8, 3, '#22304f');

  /* backpack (difference: colour) */
  shadow(ctx, 578, 462, 38, 8);
  rr(ctx, 546, 398, 62, 62, 16, alt ? '#7b4b94' : '#2a9d8f');
  rr(ctx, 560, 382, 34, 24, 10, alt ? '#5e3a73' : '#1d6f64');
  rr(ctx, 558, 424, 38, 30, 8, alt ? '#9d6bb5' : '#35bfa8');
  seg(ctx, 558, 436, 596, 436, 'rgba(0,0,0,0.3)', 4);
  circ(ctx, 577, 436, 5, '#ffd166');
  rr(ctx, 540, 414, 12, 34, 6, alt ? '#5e3a73' : '#1d6f64');
  rr(ctx, 602, 414, 12, 34, 6, alt ? '#5e3a73' : '#1d6f64');
  seg(ctx, 560, 398, 560, 424, 'rgba(0,0,0,0.25)', 5);
  seg(ctx, 594, 398, 594, 424, 'rgba(0,0,0,0.25)', 5);
}

/* ---------------- Level 4: Park Picnic ---------------- */

function drawPark(ctx, alt) {
  const R = rng(404);
  grad(ctx, 0, 0, 640, 480, [[0, '#8fd8f2'], [0.55, '#cdeffd'], [0.72, '#eafbe7']]);
  /* sun + clouds */
  circ(ctx, 74, 72, 40, 'rgba(255,217,59,0.35)');
  circ(ctx, 74, 72, 30, '#ffd93b');
  ctx.strokeStyle = '#ffb703'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4 + 0.4;
    seg(ctx, 74 + Math.cos(a) * 40, 72 + Math.sin(a) * 40,
             74 + Math.cos(a) * 52, 72 + Math.sin(a) * 52, '#ffb703', 5);
  }
  for (const [cx, cy, s] of [[250, 70, 1], [520, 56, 0.85], [400, 120, 0.65]]) {
    ell(ctx, cx, cy, 46 * s, 17 * s, '#ffffff');
    ell(ctx, cx + 32 * s, cy + 6 * s, 34 * s, 14 * s, '#ffffff');
    ell(ctx, cx - 34 * s, cy + 7 * s, 30 * s, 13 * s, '#f2fbff');
    ell(ctx, cx + 4 * s, cy - 12 * s, 30 * s, 16 * s, '#ffffff');
  }
  // distant skyline + hills
  ctx.fillStyle = 'rgba(120,160,200,0.45)';
  for (const [bx, bh] of [[430, 74], [466, 104], [502, 64], [534, 92], [572, 58], [604, 84]])
    ctx.fillRect(bx, 300 - bh, 30, bh);
  poly(ctx, [[0, 318], [150, 272], [330, 318]], '#8fce6e');
  poly(ctx, [[260, 318], [470, 264], [640, 318]], '#7cc45e');
  /* lawn */
  grad(ctx, 0, 310, 640, 170, [[0, '#69b84f'], [1, '#4c9440']]);
  for (let i = 0; i < 110; i++) {
    const gx = R() * 640, gy = 330 + R() * 142;
    seg(ctx, gx, gy, gx - 3, gy - 8 - R() * 6, 'rgba(190,240,160,0.6)', 2.5);
  }
  // winding path
  ctx.beginPath();
  ctx.moveTo(300, 480); ctx.bezierCurveTo(330, 420, 300, 380, 356, 330);
  ctx.lineTo(404, 330); ctx.bezierCurveTo(356, 386, 392, 424, 386, 480);
  ctx.closePath(); ctx.fillStyle = '#e8d8ae'; ctx.fill();
  for (let i = 0; i < 14; i++) ell(ctx, 322 + R() * 52, 346 + R() * 126, 7, 4, 'rgba(190,165,110,0.7)');

  /* kite (difference: colours and tail bows) */
  ctx.beginPath(); ctx.moveTo(398, 150);
  ctx.quadraticCurveTo(430, 230, 470, 300);
  ctx.strokeStyle = 'rgba(60,60,80,0.65)'; ctx.lineWidth = 2; ctx.stroke();
  poly(ctx, [[398, 66], [446, 118], [398, 176], [350, 118]], alt ? '#4cc9f0' : '#ef476f');
  poly(ctx, [[398, 66], [446, 118], [398, 118]], alt ? '#4361ee' : '#ffd166');
  poly(ctx, [[398, 118], [398, 176], [350, 118]], alt ? '#ffd166' : '#06d6a0');
  seg(ctx, 350, 118, 446, 118, 'rgba(60,40,20,0.45)', 3);
  seg(ctx, 398, 66, 398, 176, 'rgba(60,40,20,0.45)', 3);
  ctx.beginPath(); ctx.moveTo(398, 176);
  ctx.bezierCurveTo(372, 216, 428, 238, 396, 282);
  ctx.strokeStyle = 'rgba(60,60,80,0.8)'; ctx.lineWidth = 2.5; ctx.stroke();
  const bows = alt ? 3 : 5;
  for (let i = 0; i < bows; i++) {
    const t = i / 4, bx = 398 + Math.sin(t * 5.2) * 22, by = 192 + t * 82;
    poly(ctx, [[bx, by], [bx - 13, by - 7], [bx - 13, by + 7]], i % 2 ? '#ffd166' : '#ef476f');
    poly(ctx, [[bx, by], [bx + 13, by - 7], [bx + 13, by + 7]], i % 2 ? '#ef476f' : '#ffd166');
  }

  /* apple tree (difference: apples picked) */
  shadow(ctx, 138, 448, 96, 14);
  poly(ctx, [[124, 446], [132, 320], [146, 320], [154, 446]], '#7a4d20');
  seg(ctx, 138, 348, 92, 292, '#7a4d20', 13);
  seg(ctx, 140, 336, 188, 282, '#7a4d20', 12);
  seg(ctx, 139, 322, 140, 262, '#7a4d20', 11);
  for (const [cx, cy, cr, cc] of [
    [138, 206, 76, '#3f9142'], [82, 244, 52, '#4ca653'], [196, 240, 54, '#4ca653'],
    [110, 168, 48, '#57b95e'], [172, 166, 46, '#57b95e'], [138, 238, 56, '#46a04b'],
  ]) circ(ctx, cx, cy, cr, cc);
  for (let i = 0; i < 26; i++) {
    const a = R() * Math.PI * 2, d = R() * 74;
    ell(ctx, 138 + Math.cos(a) * d, 212 + Math.sin(a) * d * 0.82, 9, 6, 'rgba(190,240,160,0.5)');
  }
  const apples = alt
    ? [[96, 210], [182, 196], [140, 262]]
    : [[84, 196], [122, 162], [176, 178], [204, 232], [96, 258], [150, 226], [140, 282]];
  for (const [ax, ay] of apples) {
    circ(ctx, ax, ay, 10, '#e63946');
    seg(ctx, ax, ay - 9, ax + 2, ay - 16, '#6b4423', 3);
    ell(ctx, ax + 7, ay - 13, 6, 3.5, '#2f7d32');
    circ(ctx, ax - 3.5, ay - 3.5, 3, 'rgba(255,255,255,0.6)');
  }
  // swing hanging from a branch
  seg(ctx, 196, 272, 196, 352, '#8a6d3b', 3.5);
  seg(ctx, 232, 262, 232, 352, '#8a6d3b', 3.5);
  rr(ctx, 186, 352, 56, 10, 4, '#a9743f');

  /* fountain (difference: water on or off) */
  shadow(ctx, 92, 446, 62, 10);
  ell(ctx, 92, 430, 58, 16, '#7fb3c8');
  ell(ctx, 92, 426, 58, 16, '#a8dadc');
  ell(ctx, 92, 426, 46, 12, '#caf0f8');
  poly(ctx, [[84, 426], [88, 376], [96, 376], [100, 426]], '#8d99ae');
  ell(ctx, 92, 376, 26, 8, '#a8dadc');
  seg(ctx, 92, 376, 92, 352, '#8d99ae', 8);
  circ(ctx, 92, 346, 8, '#8d99ae');
  if (!alt) {
    ctx.strokeStyle = 'rgba(120,200,240,0.9)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    for (const s of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(92, 348);
      ctx.quadraticCurveTo(92 + s * 34, 356, 92 + s * 42, 420); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(92, 372);
      ctx.quadraticCurveTo(92 + s * 24, 384, 92 + s * 30, 424); ctx.stroke();
    }
    seg(ctx, 92, 346, 92, 322, 'rgba(120,200,240,0.9)', 5);
    for (const [dx, dy] of [[86, 318], [98, 314], [92, 306], [64, 402], [120, 402], [58, 424], [126, 424]])
      circ(ctx, dx, dy, 3.4, 'rgba(120,200,240,0.95)');
  }

  /* bench (difference: book vs sun hat) */
  shadow(ctx, 520, 372, 76, 9);
  for (const by of [306, 324]) rr(ctx, 452, by, 136, 11, 5, '#a9743f');
  rr(ctx, 452, 344, 136, 12, 5, '#b9834c');
  for (const lx of [464, 566]) { rr(ctx, lx, 300, 10, 62, 4, '#5e4126'); }
  if (!alt) {
    poly(ctx, [[496, 344], [522, 336], [522, 320], [496, 328]], '#4361ee');
    poly(ctx, [[522, 336], [548, 344], [548, 328], [522, 320]], '#4cc9f0');
    poly(ctx, [[500, 341], [522, 334], [522, 322], [500, 329]], '#ffffff');
    poly(ctx, [[522, 334], [544, 341], [544, 329], [522, 322]], '#f2fbff');
  } else {
    ell(ctx, 522, 340, 34, 9, '#f2c14e');
    ctx.beginPath(); ctx.arc(522, 340, 19, Math.PI, 0); ctx.closePath();
    ctx.fillStyle = '#ffd166'; ctx.fill();
    ctx.beginPath(); ctx.arc(522, 340, 19, Math.PI * 1.08, Math.PI * 1.92);
    ctx.strokeStyle = '#ef476f'; ctx.lineWidth = 7; ctx.stroke();
  }

  /* butterflies (difference: one missing) */
  const flies = alt ? [[452, 238]] : [[438, 226], [492, 262]];
  for (const [bx, by] of flies) {
    ell(ctx, bx - 11, by - 6, 12, 8, '#b388eb');
    ell(ctx, bx + 11, by - 6, 12, 8, '#b388eb');
    ell(ctx, bx - 9, by + 7, 9, 6, '#9775d6');
    ell(ctx, bx + 9, by + 7, 9, 6, '#9775d6');
    ell(ctx, bx, by, 3.5, 11, '#3d348b');
    seg(ctx, bx, by - 10, bx - 8, by - 20, '#3d348b', 2.5);
    seg(ctx, bx, by - 10, bx + 8, by - 20, '#3d348b', 2.5);
  }

  /* picnic blanket (difference: colour) + basket + cake (difference: cherry) */
  shadow(ctx, 322, 462, 128, 14);
  ctx.save();
  poly(ctx, [[206, 446], [262, 388], [398, 388], [446, 446]], '#ffffff');
  ctx.clip();
  const sq = 24, base = alt ? '#4361ee' : '#e63946';
  for (let y = 380; y < 456; y += sq) for (let x = 196; x < 456; x += sq) {
    if (((x + y) / sq) % 2 === 0) { ctx.fillStyle = base; ctx.fillRect(x, y, sq, sq); }
  }
  ctx.restore();
  poly(ctx, [[206, 446], [262, 388], [398, 388], [446, 446]], null, 'rgba(90,40,40,0.4)');
  // basket
  poly(ctx, [[238, 430], [246, 394], [298, 394], [306, 430]], '#c98f4e');
  for (let i = 0; i < 4; i++) seg(ctx, 242, 402 + i * 8, 302, 402 + i * 8, 'rgba(120,75,30,0.55)', 3);
  rr(ctx, 240, 386, 64, 13, 6, '#a9743f');
  ctx.beginPath(); ctx.arc(272, 388, 24, Math.PI, 0);
  ctx.strokeStyle = '#8a5a30'; ctx.lineWidth = 6; ctx.stroke();
  seg(ctx, 272, 386, 272, 399, '#8a5a30', 5);
  // cake on a plate
  ell(ctx, 356, 430, 34, 9, '#ffffff');
  rr(ctx, 330, 404, 52, 24, 6, '#f2a7bb');
  rr(ctx, 330, 404, 52, 10, 5, '#ffffff');
  for (const dx of [338, 352, 366, 378]) circ(ctx, dx, 416, 4.5, '#ffffff');
  if (!alt) {
    circ(ctx, 356, 396, 8, '#c1121f');
    seg(ctx, 356, 389, 362, 380, '#2f7d32', 3);
    circ(ctx, 353, 393, 2.6, 'rgba(255,255,255,0.7)');
  }
  // lemonade jug + cups
  poly(ctx, [[402, 430], [406, 396], [430, 396], [434, 430]], 'rgba(255,209,102,0.9)');
  ell(ctx, 418, 396, 12, 4, '#ffe9a8');
  circ(ctx, 418, 408, 7, '#ffd93b');
  rr(ctx, 316, 434, 16, 14, 3, '#4cc9f0');
  rr(ctx, 392, 436, 16, 14, 3, '#ef476f');

  /* dog (difference: the spot) */
  shadow(ctx, 540, 456, 62, 10);
  ctx.beginPath(); ctx.moveTo(586, 420);
  ctx.quadraticCurveTo(618, 404, 612, 376);
  ctx.strokeStyle = '#f4f1de'; ctx.lineWidth = 13; ctx.lineCap = 'round'; ctx.stroke();
  ell(ctx, 540, 424, 52, 30, '#fbf8ee');
  if (!alt) ell(ctx, 558, 414, 20, 15, '#b07a45');
  for (const [lx, ly] of [[506, 446], [528, 450], [560, 450], [580, 446]]) {
    rr(ctx, lx - 8, ly - 22, 16, 26, 7, '#fbf8ee');
    ell(ctx, lx + 2, ly + 4, 11, 6, '#fbf8ee');
  }
  circ(ctx, 492, 398, 27, '#fbf8ee');
  ell(ctx, 472, 392, 11, 20, alt ? '#fbf8ee' : '#b07a45');
  ell(ctx, 478, 412, 17, 12, '#fbf8ee');
  circ(ctx, 464, 408, 6, '#22304f');
  circ(ctx, 496, 392, 4.5, '#22304f');
  circ(ctx, 497.5, 390.5, 1.6, '#fff');
  ctx.beginPath(); ctx.arc(478, 416, 9, 0.1 * Math.PI, 0.8 * Math.PI);
  ctx.strokeStyle = '#8a6d5a'; ctx.lineWidth = 3; ctx.stroke();
  ell(ctx, 484, 426, 7, 10, '#f2a7bb');
  ctx.beginPath(); ctx.arc(506, 414, 20, 0.3 * Math.PI, 0.85 * Math.PI);
  ctx.strokeStyle = '#e63946'; ctx.lineWidth = 8; ctx.stroke();
  circ(ctx, 500, 434, 6, '#ffd166', '#c79a2e');

  /* flower beds */
  for (const [fx0, fw] of [[8, 120], [512, 120]]) {
    ell(ctx, fx0 + fw / 2, 468, fw / 2, 15, '#3c7a34');
    for (let i = 0; i < 22; i++) {
      const fx = fx0 + 8 + R() * (fw - 16), fy = 456 + R() * 18;
      circ(ctx, fx, fy, 4.6, ['#ef476f', '#ffd166', '#ffffff', '#b388eb'][i % 4]);
      circ(ctx, fx, fy, 1.8, '#fff3b0');
    }
  }
}

/* Level table: draw function + difference spots (canvas coordinates). */
const LEVELS = [
  {
    name: 'Cozy Kitchen', draw: drawKitchen,
    diffs: [
      { x: 65, y: 150, r: 44, label: 'the curtain pattern' },
      { x: 545, y: 100, r: 48, label: 'the clock time' },
      { x: 298, y: 84, r: 40, label: 'the hanging plant pot' },
      { x: 446, y: 164, r: 40, label: 'the middle jar' },
      { x: 212, y: 288, r: 46, label: 'the kettle colour' },
      { x: 452, y: 292, r: 46, label: 'the missing apple' },
      { x: 552, y: 284, r: 42, label: 'the toast' },
      { x: 168, y: 420, r: 52, label: "the cat's bell and tail" },
    ],
  },
  {
    name: 'Harbor at Dusk', draw: drawHarbor,
    diffs: [
      { x: 128, y: 118, r: 54, label: 'the sun became the moon' },
      { x: 340, y: 92, r: 52, label: 'a missing seagull' },
      { x: 140, y: 302, r: 52, label: 'the lit windows' },
      { x: 282, y: 316, r: 56, label: 'the sail colour' },
      { x: 474, y: 358, r: 40, label: 'the boat flag' },
      { x: 104, y: 420, r: 42, label: 'the buoy colour' },
      { x: 554, y: 170, r: 52, label: 'the lighthouse beam' },
    ],
  },
  {
    name: 'Mountain Campsite', draw: drawCampsite,
    diffs: [
      { x: 556, y: 76, r: 48, label: 'the moon phase' },
      { x: 66, y: 232, r: 44, label: 'the owl' },
      { x: 330, y: 222, r: 64, label: 'the string-light colours' },
      { x: 196, y: 386, r: 56, label: 'the tent door' },
      { x: 330, y: 358, r: 52, label: 'the signpost arrow' },
      { x: 355, y: 432, r: 44, label: 'a missing mug' },
      { x: 535, y: 372, r: 46, label: 'the lantern' },
      { x: 577, y: 424, r: 48, label: 'the backpack colour' },
    ],
  },
  {
    name: 'Park Picnic', draw: drawPark,
    diffs: [
      { x: 138, y: 214, r: 76, label: 'the picked apples' },
      { x: 398, y: 150, r: 66, label: 'the kite colours and tail' },
      { x: 92, y: 384, r: 54, label: 'the fountain water' },
      { x: 522, y: 330, r: 48, label: 'the book became a hat' },
      { x: 465, y: 242, r: 48, label: 'a missing butterfly' },
      { x: 326, y: 418, r: 66, label: 'the blanket colour' },
      { x: 356, y: 404, r: 42, label: 'the cake cherry' },
      { x: 540, y: 420, r: 56, label: "the dog's spot" },
    ],
  },
];
