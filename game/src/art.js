// Twinlight Atelier scene art: three hand-drawn canvas pictures. Each scene is
// painted twice, once plain and once with its difference set applied, so the
// two panels are near-identical by construction. Scene space is 560x560.

export const SCENE = 560;

function mulberry(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const C = (g, x, y, r, fill) => { g.fillStyle = fill; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
const E = (g, x, y, rx, ry, fill, rot = 0) => { g.fillStyle = fill; g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, 7); g.fill(); };
const R = (g, x, y, w, h, fill, r = 0) => {
  g.fillStyle = fill; g.beginPath();
  if (r > 0) g.roundRect(x, y, w, h, r); else g.rect(x, y, w, h);
  g.fill();
};
const P = (g, pts, fill) => {
  g.fillStyle = fill; g.beginPath();
  g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
  g.closePath(); g.fill();
};
const L = (g, x1, y1, x2, y2, stroke, w = 2) => {
  g.strokeStyle = stroke; g.lineWidth = w; g.lineCap = 'round';
  g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
};
function vgrad(g, y0, y1, stops) {
  const gr = g.createLinearGradient(0, y0, 0, y1);
  for (const [at, color] of stops) gr.addColorStop(at, color);
  return gr;
}
function star(g, x, y, r, fill) {
  g.fillStyle = fill; g.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 ? r * 0.45 : r;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    i ? g.lineTo(px, py) : g.moveTo(px, py);
  }
  g.closePath(); g.fill();
}
function bird(g, x, y, s, color) {
  g.strokeStyle = color; g.lineWidth = 2.4; g.lineCap = 'round';
  g.beginPath();
  g.moveTo(x - s, y); g.quadraticCurveTo(x - s * 0.4, y - s * 0.7, x, y);
  g.quadraticCurveTo(x + s * 0.4, y - s * 0.7, x + s, y);
  g.stroke();
}
function cloud(g, x, y, s, fill) {
  E(g, x, y, 44 * s, 15 * s, fill); E(g, x - 30 * s, y + 5 * s, 30 * s, 12 * s, fill);
  E(g, x + 32 * s, y + 5 * s, 32 * s, 12 * s, fill); E(g, x + 4 * s, y - 10 * s, 28 * s, 14 * s, fill);
}
function lantern(g, x, y, r, body, glow = true) {
  if (glow) { const gr = g.createRadialGradient(x, y, 2, x, y, r * 3.2); gr.addColorStop(0, 'rgba(255,214,140,.5)'); gr.addColorStop(1, 'rgba(255,214,140,0)'); C(g, x, y, r * 3.2, gr); }
  E(g, x, y, r * 0.82, r, body);
  g.strokeStyle = 'rgba(90,40,20,.45)'; g.lineWidth = 1.4;
  for (const k of [-0.45, 0, 0.45]) { g.beginPath(); g.ellipse(x, y, Math.abs(r * 0.82 * Math.cos(k * 2.2)) + 1, r, 0, 0, 7); g.stroke(); }
  R(g, x - r * 0.42, y - r - 3, r * 0.84, 5, '#5b3a24', 2);
  R(g, x - r * 0.42, y + r - 2, r * 0.84, 5, '#5b3a24', 2);
  L(g, x, y + r + 3, x, y + r + 13, '#c94f4f', 2.4);
}
function catSitting(g, x, y, s, fill) {
  E(g, x, y, 17 * s, 21 * s, fill);                       // body
  C(g, x, y - 26 * s, 13 * s, fill);                      // head
  P(g, [[x - 12 * s, y - 34 * s], [x - 9 * s, y - 48 * s], [x - 2 * s, y - 37 * s]], fill);
  P(g, [[x + 12 * s, y - 34 * s], [x + 9 * s, y - 48 * s], [x + 2 * s, y - 37 * s]], fill);
  g.strokeStyle = fill; g.lineWidth = 6 * s; g.lineCap = 'round';
  g.beginPath(); g.moveTo(x + 14 * s, y + 14 * s);
  g.quadraticCurveTo(x + 34 * s, y + 16 * s, x + 32 * s, y - 6 * s); g.stroke(); // tail
  E(g, x - 8 * s, y + 19 * s, 8 * s, 4.5 * s, fill);
  E(g, x + 9 * s, y + 19 * s, 8 * s, 4.5 * s, fill);
}
function leaf(g, x, y, len, ang, fill) {
  g.save(); g.translate(x, y); g.rotate(ang);
  g.fillStyle = fill; g.beginPath();
  g.moveTo(0, 0); g.quadraticCurveTo(len * 0.5, -len * 0.34, len, 0);
  g.quadraticCurveTo(len * 0.5, len * 0.34, 0, 0); g.fill();
  L(g, 2, 0, len - 3, 0, 'rgba(20,60,30,.35)', 1.6);
  g.restore();
}
function flower(g, x, y, r, petal, center = '#ffd166') {
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    E(g, x + Math.cos(a) * r * 0.85, y + Math.sin(a) * r * 0.85, r * 0.72, r * 0.5, petal, a);
  }
  C(g, x, y, r * 0.52, center);
}
function crate(g, x, y, w, h, fill = '#a9713f') {
  R(g, x, y, w, h, fill, 3);
  g.strokeStyle = 'rgba(70,40,15,.55)'; g.lineWidth = 2;
  g.strokeRect(x + 3, y + 3, w - 6, h - 6);
  L(g, x + 3, y + 3, x + w - 3, y + h - 3, 'rgba(70,40,15,.4)', 2);
  L(g, x + w - 3, y + 3, x + 3, y + h - 3, 'rgba(70,40,15,.4)', 2);
}

// ---------------------------------------------------------------- Harbor Dusk
function drawHarbor(g, alt) {
  R(g, 0, 0, SCENE, 352, vgrad(g, 0, 352, [[0, '#2e2a63'], [0.45, '#8a5a8e'], [0.78, '#e88ca0'], [1, '#ffd9a0']]));
  const rnd = mulberry(7);
  for (let i = 0; i < 46; i++) C(g, rnd() * 560, rnd() * 150, 1.3, 'rgba(255,255,255,.65)');
  C(g, 440, 152, 62, 'rgba(255,220,160,.28)'); C(g, 440, 152, 40, '#ffe3ae');
  cloud(g, 150, 78, 1, 'rgba(255,183,197,.85)');
  cloud(g, 330, 54, 0.8, 'rgba(255,205,190,.8)');
  cloud(g, 505, 96, 0.7, 'rgba(255,183,197,.75)');
  cloud(g, 90, 150, 0.62, 'rgba(240,170,190,.7)');
  bird(g, 368, 96, 13, '#33305e'); bird(g, 408, 72, 11, '#33305e');
  if (!alt.has('bird')) bird(g, 452, 100, 14, '#33305e');
  bird(g, 498, 64, 10, '#33305e'); bird(g, 330, 126, 10, '#33305e');
  // headland + lighthouse
  P(g, [[0, 352], [0, 300], [70, 272], [150, 300], [190, 352]], '#4a3a6b');
  P(g, [[330, 352], [430, 292], [560, 322], [560, 352]], '#5a4478');
  const lx = 86;
  P(g, [[lx - 20, 330], [lx - 13, 196], [lx + 13, 196], [lx + 20, 330]], '#f4ead8');
  for (let i = 0; i < 3; i++) {
    const y = 214 + i * 40, w = 15.5 + i * 1.6;
    P(g, [[lx - w, y], [lx + w, y], [lx + w + 1.6, y + 20], [lx - w - 1.6, y + 20]], '#c94f4f');
  }
  R(g, lx - 16, 184, 32, 12, '#33305e', 3);
  R(g, lx - 11, 158, 22, 26, alt.has('lamp') ? '#4a4a66' : '#ffd166', 3);
  P(g, [[lx - 15, 158], [lx, 140], [lx + 15, 158]], '#33305e');
  if (!alt.has('lamp')) P(g, [[lx + 11, 164], [300, 128], [300, 196], [lx + 11, 178]], 'rgba(255,224,150,.30)');
  R(g, lx - 6, 292, 12, 22, '#33305e', 5);
  // shore houses
  const houses = [[168, '#f2c6a0', '#8a4a5e'], [228, '#f6e3c2', '#6b4a7a'], [372, '#f2c6a0', '#8a4a5e'], [440, '#e8d8f0', '#54406e'], [500, '#f6e3c2', '#8a4a5e']];
  for (const [hx, wall, roof] of houses) {
    R(g, hx, 306, 52, 46, wall);
    P(g, [[hx - 5, 306], [hx + 26, 282], [hx + 57, 306]], roof);
    R(g, hx + 8, 320, 11, 13, '#ffd166'); R(g, hx + 33, 320, 11, 13, '#ffd166');
    R(g, hx + 21, 330, 11, 22, '#5b3a24');
  }
  // the one window that changes
  R(g, 396, 318, 13, 15, alt.has('window') ? '#3a3a58' : '#ffe9a8');
  g.strokeStyle = '#5b3a24'; g.lineWidth = 2; g.strokeRect(396, 318, 13, 15);
  // water
  R(g, 0, 352, SCENE, 208, vgrad(g, 352, 560, [[0, '#3f7d8c'], [0.4, '#2c5f74'], [1, '#1d4258']]));
  const wr = mulberry(21);
  for (let i = 0; i < 90; i++) {
    const y = 360 + wr() * 150, x = wr() * 540, len = 12 + wr() * 34;
    const nearSun = Math.abs(x - 440) < 46;
    L(g, x, y, x + len, y, nearSun ? 'rgba(255,217,160,.75)' : 'rgba(190,230,240,.4)', 2.2);
  }
  // small boat right
  P(g, [[448, 408], [516, 408], [502, 428], [460, 428]], '#7a4a3a');
  L(g, 482, 408, 482, 348, '#4a3220', 3.4);
  P(g, [[486, 354], [486, 404], [512, 404]], '#f6e3c2');
  P(g, [[478, 362], [478, 404], [456, 404]], '#e8a0a8');
  // buoy
  const buoyStripe = alt.has('buoy') ? '#3a7bd5' : '#e8e3d8';
  P(g, [[158, 470], [194, 470], [186, 436], [166, 436]], '#c94f4f');
  P(g, [[163, 456], [189, 456], [186, 444], [166, 444]], buoyStripe);
  C(g, 176, 430, 7, '#ffd166'); L(g, 176, 436, 176, 430, '#5b3a24', 3);
  E(g, 176, 476, 34, 6, 'rgba(190,230,240,.5)');
  // big sailboat
  E(g, 292, 452, 96, 9, 'rgba(190,230,240,.45)');
  L(g, 292, 436, 292, 238, '#4a3220', 4.4);
  P(g, [[298, 252], [298, 418], [376, 418]], alt.has('sail') ? '#2a9d8f' : '#fdf6e3');
  P(g, [[286, 272], [286, 418], [224, 418]], '#f2c6a0');
  L(g, 298, 300, 352, 418, 'rgba(90,60,30,.35)', 2);
  L(g, 286, 320, 246, 418, 'rgba(90,60,30,.35)', 2);
  P(g, [[292, 238], [326, 247], [292, 258]], alt.has('flag') ? '#ffd166' : '#c94f4f');
  P(g, [[214, 418], [378, 418], [352, 450], [240, 450]], '#8a4a3a');
  R(g, 214, 418, 164, 9, '#a9713f');
  C(g, 262, 437, 6, '#ffd166'); C(g, 296, 437, 6, '#ffd166'); C(g, 330, 437, 6, '#ffd166');
  // dock foreground
  P(g, [[0, 560], [0, 506], [560, 492], [560, 560]], '#5b4030');
  for (let i = 0; i < 9; i++) L(g, 0, 514 + i * 6, 560, 500 + i * 6, 'rgba(40,24,12,.45)', 2);
  for (const px of [40, 190, 360, 520]) R(g, px, 478, 12, 52, '#4a3220', 3);
  crate(g, 74, 470, 66, 48); crate(g, 88, 434, 50, 38, '#b9834f');
  if (!alt.has('cat')) catSitting(g, 113, 414, 0.92, '#2e2440');
  crate(g, 396, 486, 56, 42);
  E(g, 330, 516, 30, 10, '#c9a86a'); E(g, 330, 516, 19, 6, '#a98a52'); // rope coil
  // dock lantern post
  L(g, 500, 512, 500, 438, '#3a2a1c', 5);
  L(g, 500, 438, 476, 438, '#3a2a1c', 4);
  L(g, 476, 438, 476, 452, '#3a2a1c', 2.4);
  lantern(g, 476, 472, 17, alt.has('lantern') ? '#59c2d6' : '#ffb25e');
  // barrels
  for (const bx of [196, 232]) {
    R(g, bx, 486, 32, 42, '#8a5a34', 7);
    L(g, bx + 2, 498, bx + 30, 498, '#5b3a24', 3); L(g, bx + 2, 516, bx + 30, 516, '#5b3a24', 3);
  }
}

// ---------------------------------------------------------- Botanical Glasshouse
function drawGlasshouse(g, alt) {
  R(g, 0, 0, SCENE, SCENE, vgrad(g, 0, 560, [[0, '#dff2e2'], [0.55, '#bfe6cf'], [1, '#8fceaa']]));
  // glass arches
  for (let i = 0; i < 4; i++) {
    const x = 24 + i * 136;
    g.fillStyle = 'rgba(240,255,246,.55)';
    g.beginPath();
    g.moveTo(x, 430); g.lineTo(x, 150); g.quadraticCurveTo(x + 58, 46, x + 116, 150); g.lineTo(x + 116, 430); g.closePath(); g.fill();
    g.strokeStyle = '#3f7d5c'; g.lineWidth = 5; g.stroke();
    L(g, x + 58, 84, x + 58, 430, 'rgba(63,125,92,.6)', 3);
    L(g, x, 250, x + 116, 250, 'rgba(63,125,92,.6)', 3);
  }
  const tr = mulberry(5);
  for (let i = 0; i < 26; i++) C(g, 20 + tr() * 520, 90 + tr() * 300, 16 + tr() * 26, 'rgba(90,170,110,.28)');
  C(g, 492, 84, 30, 'rgba(255,240,180,.9)');
  // floor tiles
  P(g, [[0, 560], [0, 448], [560, 448], [560, 560]], '#d9c9a8');
  for (let i = 0; i <= 8; i++) L(g, i * 70, 448, i * 70 - 40, 560, 'rgba(140,110,70,.5)', 2.4);
  L(g, 0, 486, 560, 486, 'rgba(140,110,70,.5)', 2.4); L(g, 0, 524, 560, 524, 'rgba(140,110,70,.5)', 2.4);
  // hanging lanterns + planters
  const hangs = [[92, 128, '#ffb25e'], [196, 96, '#ff8fa3'], [280, 124, alt.has('hang') ? '#59c2d6' : '#ffd166'], [372, 96, '#ffb25e'], [468, 128, '#ff8fa3']];
  for (const [hx, hy, col] of hangs) { L(g, hx, 0, hx, hy - 22, '#3f7d5c', 2.4); lantern(g, hx, hy, 16, col, false); }
  for (const hx of [144, 420]) {
    L(g, hx, 0, hx, 66, '#3f7d5c', 2.4);
    P(g, [[hx - 24, 66], [hx + 24, 66], [hx + 15, 96], [hx - 15, 96]], '#c96f4a');
    for (let i = 0; i < 6; i++) leaf(g, hx, 68, 34, -0.4 + i * 0.55 - 1.2, i % 2 ? '#2e8b57' : '#3aa655');
  }
  if (!alt.has('butterfly')) {
    const bx = 432, by = 196;
    E(g, bx - 13, by - 7, 15, 9, '#7a5fd0', -0.6); E(g, bx + 13, by - 7, 15, 9, '#9a7fe0', 0.6);
    E(g, bx - 11, by + 8, 12, 8, '#5a45b0', 0.5); E(g, bx + 11, by + 8, 12, 8, '#7a5fd0', -0.5);
    E(g, bx, by, 3.4, 13, '#33305e');
    L(g, bx, by - 12, bx - 9, by - 22, '#33305e', 1.8); L(g, bx, by - 12, bx + 9, by - 22, '#33305e', 1.8);
  }
  // shelves of pots, left and right
  const potRow = (x0, y, cols) => {
    R(g, x0 - 8, y + 34, 150, 9, '#8a5a34', 3);
    cols.forEach((col, i) => {
      const px = x0 + 16 + i * 48;
      P(g, [[px - 15, y + 8], [px + 15, y + 8], [px + 11, y + 34], [px - 11, y + 34]], col);
      for (let k = 0; k < 5; k++) leaf(g, px, y + 10, 27, -2.5 + k * 0.62, k % 2 ? '#2e8b57' : '#46b96a');
    });
  };
  potRow(28, 268, ['#c96f4a', '#3a7bd5', '#c96f4a']);
  potRow(384, 268, ['#3a7bd5', '#c96f4a', '#7a5fd0']);
  // signpost (icon changes)
  L(g, 96, 452, 96, 330, '#6b4a2a', 6);
  R(g, 58, 300, 76, 44, '#f6e3c2', 6);
  g.strokeStyle = '#6b4a2a'; g.lineWidth = 3; g.strokeRect(58, 300, 76, 44);
  if (alt.has('sign')) { C(g, 96, 322, 13, '#8a9bd6'); C(g, 103, 316, 11, '#f6e3c2'); }
  else { C(g, 96, 322, 11, '#ffb25e'); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; L(g, 96 + Math.cos(a) * 15, 322 + Math.sin(a) * 15, 96 + Math.cos(a) * 20, 322 + Math.sin(a) * 20, '#ffb25e', 3); } }
  // big monstera left foreground
  for (let i = 0; i < 7; i++) leaf(g, 66, 500, 92 - Math.abs(i - 3) * 9, -2.7 + i * 0.42, i % 2 ? '#1f7a45' : '#2e9e57');
  P(g, [[36, 496], [96, 496], [86, 548], [46, 548]], '#b85c38');
  // fountain centre
  E(g, 280, 486, 104, 26, '#7fb3c8'); E(g, 280, 480, 104, 26, '#a8d4e6');
  E(g, 280, 480, 88, 19, '#59a8c8');
  R(g, 270, 420, 20, 58, '#8fb8c8');
  E(g, 280, 424, 46, 13, '#a8d4e6'); E(g, 280, 421, 38, 10, '#59a8c8');
  R(g, 275, 386, 10, 34, '#8fb8c8'); C(g, 280, 382, 9, '#a8d4e6');
  if (!alt.has('fountain')) {
    g.strokeStyle = 'rgba(190,235,250,.95)'; g.lineWidth = 3.4; g.lineCap = 'round';
    for (const dx of [-64, -34, 34, 64]) {
      g.beginPath(); g.moveTo(280, 384);
      g.quadraticCurveTo(280 + dx * 0.8, 372, 280 + dx, 472); g.stroke();
    }
    for (const dx of [-40, 40]) {
      g.beginPath(); g.moveTo(280, 420);
      g.quadraticCurveTo(280 + dx * 0.9, 428, 280 + dx * 1.6, 474); g.stroke();
    }
  }
  // flower bed + the bloom that changes colour
  const fr = mulberry(11);
  for (let i = 0; i < 22; i++) {
    const fx = 120 + fr() * 320, fy = 512 + fr() * 36;
    if (Math.abs(fx - 168) < 34 && fy < 536) continue;
    flower(g, fx, fy, 8 + fr() * 4, ['#ff8fa3', '#ffd166', '#c39be0', '#ffffff'][i % 4]);
  }
  L(g, 168, 528, 168, 478, '#2e8b57', 4);
  leaf(g, 168, 512, 30, -0.5, '#2e9e57'); leaf(g, 168, 518, 30, Math.PI + 0.5, '#2e9e57');
  flower(g, 168, 464, 21, alt.has('bloom') ? '#7a5fd0' : '#ff5f8f');
  // cactus right (flower appears)
  R(g, 488, 430, 34, 74, '#2e9e57', 16);
  R(g, 462, 452, 18, 36, '#2e9e57', 9); R(g, 522, 442, 18, 40, '#2e9e57', 9);
  P(g, [[480, 504], [530, 504], [522, 546], [488, 546]], '#c96f4a');
  if (alt.has('cactus')) flower(g, 505, 424, 13, '#ffd166', '#ff8fa3');
  // snail on a leaf
  leaf(g, 330, 528, 84, -0.28, '#3aa655');
  if (!alt.has('snail')) {
    E(g, 372, 506, 20, 8, '#c9b458');
    C(g, 362, 492, 15, '#c96f4a'); C(g, 362, 492, 9, '#e09a5f'); C(g, 362, 492, 4, '#c96f4a');
    L(g, 388, 500, 394, 486, '#c9b458', 3); L(g, 382, 500, 384, 485, '#c9b458', 3);
    C(g, 394, 485, 3, '#33305e'); C(g, 384, 484, 3, '#33305e');
  }
  // watering can (colour changes)
  const can = alt.has('can') ? '#c94f4f' : '#2a9d8f';
  R(g, 424, 492, 52, 40, can, 8);
  P(g, [[424, 504], [392, 478], [402, 470], [430, 492]], can);
  C(g, 398, 472, 9, can);
  g.strokeStyle = can; g.lineWidth = 6;
  g.beginPath(); g.arc(450, 492, 20, Math.PI, 0); g.stroke();
  L(g, 476, 500, 494, 486, can, 6);
}

// ------------------------------------------------------------- Lantern Market
function drawMarket(g, alt) {
  R(g, 0, 0, SCENE, SCENE, vgrad(g, 0, 560, [[0, '#171233'], [0.5, '#2c1e52'], [1, '#3d2766']]));
  const sr = mulberry(31);
  for (let i = 0; i < 90; i++) C(g, sr() * 560, sr() * 260, 1.2 + sr() * 1.2, 'rgba(255,255,255,.8)');
  if (!alt.has('star')) star(g, 118, 72, 13, '#ffe9a8');
  star(g, 210, 44, 8, '#ffe9a8'); star(g, 356, 58, 9, '#ffe9a8');
  // moon: crescent vs full
  C(g, 492, 82, 34, 'rgba(255,240,200,.22)');
  C(g, 492, 82, 26, '#ffeec2');
  if (!alt.has('moon')) C(g, 478, 72, 23, '#1d1540');
  else { C(g, 484, 76, 5, '#e8d8a8'); C(g, 502, 92, 4, '#e8d8a8'); C(g, 496, 70, 3.4, '#e8d8a8'); }
  // rooftops
  P(g, [[0, 250], [0, 190], [60, 158], [130, 190], [130, 250]], '#241a45');
  P(g, [[420, 250], [420, 196], [492, 162], [560, 196], [560, 250]], '#241a45');
  for (const [wx, wy] of [[34, 206], [76, 206], [452, 210], [506, 210]]) R(g, wx, wy, 15, 19, '#ffd166');
  // balloon (present only in the twin)
  if (alt.has('balloon')) {
    E(g, 382, 118, 24, 30, '#ff5f8f');
    P(g, [[366, 96], [382, 88], [398, 96], [392, 146], [372, 146]], 'rgba(255,209,102,.85)');
    P(g, [[378, 148], [386, 148], [382, 156]], '#5b3a24');
    g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 1.8;
    g.beginPath(); g.moveTo(382, 156); g.quadraticCurveTo(372, 190, 384, 224); g.stroke();
  }
  // lantern strings
  const stringRow = (y, sag, cols, flipAt = -1, flipCol = null) => {
    g.strokeStyle = 'rgba(20,14,40,.8)'; g.lineWidth = 2.4;
    g.beginPath(); g.moveTo(-6, y);
    g.quadraticCurveTo(280, y + sag * 2, 566, y); g.stroke();
    cols.forEach((col, i) => {
      const t = (i + 0.5) / cols.length;
      const x = -6 + t * 572;
      const yy = (1 - t) * (1 - t) * y + 2 * (1 - t) * t * (y + sag * 2) + t * t * y;
      L(g, x, yy, x, yy + 12, 'rgba(20,14,40,.8)', 2);
      lantern(g, x, yy + 28, 15, i === flipAt && flipCol ? flipCol : col);
    });
  };
  stringRow(120, 26, ['#ffb25e', '#ff8fa3', '#ffd166', '#59c2d6', '#ff8fa3', '#ffb25e']);
  stringRow(196, 30, ['#59c2d6', '#ffd166', '#ffb25e', '#ff8fa3', '#ffd166', '#59c2d6', '#ffb25e'],
    alt.has('string') ? 3 : -1, '#7ee08a');
  // banner across the street (symbol changes)
  L(g, 196, 268, 364, 268, '#171233', 3);
  R(g, 232, 268, 96, 52, '#c94f4f', 6);
  R(g, 238, 274, 84, 40, '#e0655f', 4);
  if (alt.has('banner')) star(g, 280, 294, 17, '#ffe9a8');
  else {
    E(g, 276, 294, 19, 11, '#ffe9a8');
    P(g, [[292, 294], [306, 284], [306, 304]], '#ffe9a8');
    C(g, 266, 291, 2.6, '#c94f4f');
  }
  // street
  P(g, [[150, 560], [196, 380], [364, 380], [420, 560]], '#4a3570');
  const cr = mulberry(41);
  for (let i = 0; i < 60; i++) {
    const y = 396 + cr() * 156, spread = 60 + (y - 380) * 0.55;
    E(g, 280 + (cr() * 2 - 1) * spread, y, 13 + cr() * 12, 5 + cr() * 3, 'rgba(190,170,230,.22)');
  }
  E(g, 280, 520, 120, 20, 'rgba(255,209,102,.14)');
  // stalls
  const stall = (x, flip, awningA, awningB) => {
    R(g, x, 360, 150, 130, '#5b4030');
    R(g, x - 6, 348, 162, 18, '#8a5a34', 4);
    L(g, x + 8, 348, x + 8, 272, '#4a3220', 6); L(g, x + 142, 348, x + 142, 272, '#4a3220', 6);
    for (let i = 0; i < 6; i++) {
      const sx = x - 12 + i * 29;
      P(g, [[sx, 272], [sx + 29, 272], [sx + 24, 312], [sx + 5, 312]], i % 2 ? awningB : awningA);
      E(g, sx + 14.5, 312, 12, 7, i % 2 ? awningB : awningA);
    }
    R(g, x + 10, 318, 130, 34, '#3a2a4a');
    lantern(g, x + (flip ? 128 : 22), 336, 13, '#ffd166');
  };
  stall(18, false, alt.has('awning') ? '#2a9d8f' : '#c94f4f', '#fdf6e3');
  stall(392, true, '#7a5fd0', '#fdf6e3');
  // left stall goods: fruit pile (colour changes) + jars
  crate(g, 34, 440, 84, 52);
  const fruit = alt.has('fruit') ? '#d64550' : '#ff9f43';
  for (const [fx, fy] of [[52, 436], [74, 430], [96, 436], [63, 420], [85, 420], [74, 408]]) {
    C(g, fx, fy, 12, fruit); leaf(g, fx, fy - 11, 11, -0.9, '#2e9e57');
  }
  R(g, 124, 448, 30, 40, '#ffd166', 6); R(g, 122, 440, 34, 10, '#5b3a24', 3);
  R(g, 124, 396, 30, 36, '#59c2d6', 6); R(g, 122, 388, 34, 10, '#5b3a24', 3);
  // right stall goods: bolts of cloth + drum (lid colour changes)
  const cloth = ['#ff8fa3', '#59c2d6', '#ffd166', '#7ee08a'];
  cloth.forEach((col, i) => { R(g, 408 + i * 26, 392, 20, 66, col, 6); L(g, 408 + i * 26, 404, 428 + i * 26, 404, 'rgba(0,0,0,.2)', 3); });
  E(g, 512, 452, 30, 13, alt.has('drum') ? '#59c2d6' : '#e0655f');
  R(g, 482, 452, 60, 44, '#a9713f');
  E(g, 512, 496, 30, 10, '#8a5a34');
  L(g, 486, 458, 538, 490, 'rgba(70,40,15,.6)', 2.4); L(g, 538, 458, 486, 490, 'rgba(70,40,15,.6)', 2.4);
  // shoppers silhouettes
  const shopper = (x, y, s, robe) => {
    C(g, x, y - 52 * s, 11 * s, '#e8b48c');
    P(g, [[x - 16 * s, y], [x - 9 * s, y - 42 * s], [x + 9 * s, y - 42 * s], [x + 16 * s, y]], robe);
    E(g, x, y - 62 * s, 17 * s, 6 * s, '#c9a86a');
    R(g, x + 12 * s, y - 30 * s, 14 * s, 18 * s, '#a9713f', 3);
  };
  shopper(238, 512, 1, '#3a7bd5');
  shopper(330, 488, 0.86, '#c94f7a');
  // basket with cat (present only in the twin)
  E(g, 428, 532, 42, 17, '#a9713f'); R(g, 386, 508, 84, 27, '#b9834f', 8);
  E(g, 428, 510, 42, 11, '#8a5a34');
  if (alt.has('basketcat')) catSitting(g, 428, 486, 0.8, '#3a2a4a');
  // foreground lanterns on poles
  for (const px of [176, 392]) {
    L(g, px, 560, px, 470, '#241a45', 6);
    lantern(g, px, 452, 16, '#ffb25e');
  }
}

export const LEVELS = [
  {
    id: 'harbor', name: 'Harbor Dusk', sub: 'The lighthouse keeper swears nothing changed.',
    time: 210, draw: drawHarbor,
    diffs: [
      { id: 'sail', x: 336, y: 336, r: 52, label: 'the mainsail changed colour' },
      { id: 'flag', x: 309, y: 248, r: 30, label: 'the mast flag changed colour' },
      { id: 'lamp', x: 120, y: 162, r: 46, label: 'the lighthouse beam went out' },
      { id: 'bird', x: 452, y: 100, r: 32, label: 'a bird flew away' },
      { id: 'window', x: 402, y: 325, r: 26, label: 'a house window went dark' },
      { id: 'buoy', x: 176, y: 452, r: 34, label: 'the buoy stripe changed colour' },
      { id: 'cat', x: 113, y: 408, r: 40, label: 'the dock cat vanished' },
      { id: 'lantern', x: 476, y: 472, r: 32, label: 'the dock lantern changed colour' },
    ],
  },
  {
    id: 'glasshouse', name: 'Botanical Glasshouse', sub: 'Eight quiet changes among the leaves.',
    time: 210, draw: drawGlasshouse,
    diffs: [
      { id: 'hang', x: 280, y: 124, r: 34, label: 'a hanging lantern changed colour' },
      { id: 'butterfly', x: 432, y: 196, r: 36, label: 'the butterfly left' },
      { id: 'sign', x: 96, y: 322, r: 36, label: 'the sign traded sun for moon' },
      { id: 'fountain', x: 280, y: 420, r: 56, label: 'the fountain stopped' },
      { id: 'bloom', x: 168, y: 464, r: 38, label: 'the big bloom changed colour' },
      { id: 'cactus', x: 505, y: 424, r: 32, label: 'the cactus flowered' },
      { id: 'snail', x: 368, y: 498, r: 36, label: 'the snail moved on' },
      { id: 'can', x: 444, y: 500, r: 42, label: 'the watering can changed colour' },
    ],
  },
  {
    id: 'market', name: 'Lantern Market', sub: 'Nine differences hide in the festival glow.',
    time: 240, draw: drawMarket,
    diffs: [
      { id: 'star', x: 118, y: 72, r: 32, label: 'a bright star is missing' },
      { id: 'moon', x: 492, y: 82, r: 40, label: 'the moon filled in' },
      { id: 'balloon', x: 382, y: 122, r: 40, label: 'a balloon drifted in' },
      { id: 'string', x: 280, y: 252, r: 36, label: 'a string lantern changed colour' },
      { id: 'banner', x: 280, y: 294, r: 42, label: 'the banner symbol changed' },
      { id: 'awning', x: 92, y: 292, r: 52, label: 'the left awning changed colour' },
      { id: 'fruit', x: 74, y: 428, r: 42, label: 'the fruit changed' },
      { id: 'drum', x: 512, y: 452, r: 38, label: 'the drum skin changed colour' },
      { id: 'basketcat', x: 428, y: 490, r: 42, label: 'a cat claimed the basket' },
    ],
  },
];
