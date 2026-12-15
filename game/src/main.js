// Twinlight Atelier — a spot-the-difference game in three painted scenes.
// Click a difference in either picture (the ring mirrors into the twin), or
// move the ring with the arrow keys / WASD and press Enter. H = hint,
// R = restart the scene, M = mute, Esc = level select.
import { LEVELS, SCENE } from './art.js';
import { playFound, playWrong, playHint, playClick, playClear, playTimeUp, setMuted, isMuted } from './audio.js';

const W = 1280, H = 800;
const PANEL_Y = 128, LEFT_X = 36, RIGHT_X = 684;
const canvas = document.getElementById('game');
const statusEl = document.getElementById('status');
const g = canvas.getContext('2d');

const params = new URLSearchParams(location.search);
const shot = params.get('shot');

const state = {
  screen: 'title',           // title | playing | clear | timeup | win
  level: 0,
  found: new Set(),
  score: 0,
  totalScore: 0,
  streak: 0,
  mistakes: 0,
  hints: 3,
  timeLeft: 0,
  message: '',
  messageUntil: 0,
  hintDiff: null,
  hintUntil: 0,
  wrongMarks: [],            // {x, y, until}
  sparkles: [],              // {x, y, vx, vy, born, panel}
  cursor: { x: 280, y: 280, active: false },
  mouse: null,               // {x, y} in scene coords
  shakeUntil: 0,
  cleared: [false, false, false],
  stars: [0, 0, 0],
  lastTick: performance.now(),
};

function level() { return LEVELS[state.level]; }
function remaining() { return level().diffs.length - state.found.size; }
function say(text) { statusEl.textContent = text; }
function flash(text, now) { state.message = text; state.messageUntil = now + 3400; say(text); }

function startLevel(index, keepTotal = true) {
  state.level = index;
  state.screen = 'playing';
  state.found = new Set();
  state.score = 0;
  state.streak = 0;
  state.mistakes = 0;
  state.hints = 3;
  state.timeLeft = level().time;
  state.hintDiff = null;
  state.wrongMarks = [];
  state.sparkles = [];
  state.cursor = { x: 280, y: 280, active: false };
  if (!keepTotal) state.totalScore = 0;
  flash(`${level().name}: find ${level().diffs.length} differences.`, performance.now());
}

function burst(sceneX, sceneY, now) {
  for (const panelX of [LEFT_X, RIGHT_X]) {
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2 + Math.random() * 0.4;
      const sp = 40 + Math.random() * 90;
      state.sparkles.push({
        x: panelX + sceneX, y: PANEL_Y + sceneY,
        vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 26, born: now,
      });
    }
  }
}

function markAt(sceneX, sceneY, now) {
  if (state.screen !== 'playing') return;
  let best = null, bestDist = Infinity;
  for (const diff of level().diffs) {
    if (state.found.has(diff.id)) continue;
    const d = Math.hypot(sceneX - diff.x, sceneY - diff.y);
    if (d <= diff.r && d < bestDist) { best = diff; bestDist = d; }
  }
  if (best) {
    state.found.add(best.id);
    state.streak += 1;
    const gained = 100 + (state.streak - 1) * 25;
    state.score += gained;
    burst(best.x, best.y, now);
    playFound(state.streak);
    if (remaining() === 0) {
      const timeBonus = Math.round(state.timeLeft) * 2;
      state.score += timeBonus;
      state.totalScore += state.score;
      state.cleared[state.level] = true;
      state.stars[state.level] = state.mistakes === 0 ? 3 : state.mistakes <= 3 ? 2 : 1;
      state.screen = state.cleared.every(Boolean) ? 'win' : 'clear';
      playClear();
      say(`${level().name} complete. Score ${state.score}.`);
    } else {
      flash(`Found: ${best.label}. +${gained} — ${remaining()} to go.`, now);
    }
  } else {
    state.mistakes += 1;
    state.streak = 0;
    state.score = Math.max(0, state.score - 25);
    state.timeLeft = Math.max(0, state.timeLeft - 5);
    state.wrongMarks.push({ x: sceneX, y: sceneY, until: now + 900 });
    state.shakeUntil = now + 260;
    playWrong();
    flash('Not a difference. −5 seconds.', now);
  }
}

function useHint(now) {
  if (state.screen !== 'playing' || state.hints <= 0) return;
  const open = level().diffs.filter((d) => !state.found.has(d.id));
  if (!open.length) return;
  state.hints -= 1;
  state.score = Math.max(0, state.score - 50);
  state.hintDiff = open[Math.floor(Math.random() * open.length)];
  state.hintUntil = now + 2600;
  playHint();
  flash(`Hint: look where the ring pulses. ${state.hints} hints left.`, now);
}

// ------------------------------------------------------------------ drawing
function rr(x, y, w, h, r, fill) {
  g.fillStyle = fill; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill();
}
function text(str, x, y, size, fill, align = 'left', weight = 700) {
  g.fillStyle = fill;
  g.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  g.textAlign = align; g.textBaseline = 'middle';
  g.fillText(str, x, y);
}

function drawPanel(panelX, alt, now) {
  g.save();
  g.beginPath(); g.roundRect(panelX, PANEL_Y, SCENE, SCENE, 18); g.clip();
  g.translate(panelX, PANEL_Y);
  level().draw(g, alt);
  g.restore();
  g.strokeStyle = 'rgba(255,217,160,.85)'; g.lineWidth = 3;
  g.beginPath(); g.roundRect(panelX, PANEL_Y, SCENE, SCENE, 18); g.stroke();
  // found markers, mirrored on both pictures
  for (const diff of level().diffs) {
    if (!state.found.has(diff.id)) continue;
    const x = panelX + diff.x, y = PANEL_Y + diff.y;
    const pulse = 1 + Math.sin(now / 320) * 0.05;
    g.strokeStyle = '#7ee08a'; g.lineWidth = 4.5;
    g.beginPath(); g.arc(x, y, Math.min(diff.r, 44) * pulse, 0, 7); g.stroke();
    g.strokeStyle = 'rgba(20,60,30,.85)'; g.lineWidth = 2;
    g.beginPath(); g.arc(x, y, Math.min(diff.r, 44) * pulse + 3.4, 0, 7); g.stroke();
    g.fillStyle = '#7ee08a';
    g.beginPath(); g.arc(x + Math.min(diff.r, 44) * 0.72, y - Math.min(diff.r, 44) * 0.72, 11, 0, 7); g.fill();
    text('✓', x + Math.min(diff.r, 44) * 0.72, y - Math.min(diff.r, 44) * 0.72 + 1, 14, '#14301c', 'center', 900);
  }
  // hint pulse
  if (state.hintDiff && now < state.hintUntil && state.screen === 'playing') {
    const d = state.hintDiff;
    const t = (now % 900) / 900;
    g.strokeStyle = `rgba(255,209,102,${1 - t})`; g.lineWidth = 4;
    g.beginPath(); g.arc(panelX + d.x, PANEL_Y + d.y, 18 + t * 58, 0, 7); g.stroke();
    g.strokeStyle = '#ffd166'; g.lineWidth = 3;
    g.beginPath(); g.arc(panelX + d.x, PANEL_Y + d.y, 16, 0, 7); g.stroke();
  }
  // wrong marks
  for (const mark of state.wrongMarks) {
    if (now > mark.until) continue;
    const x = panelX + mark.x, y = PANEL_Y + mark.y, s = 13;
    g.strokeStyle = '#ff5f6d'; g.lineWidth = 5; g.lineCap = 'round';
    g.beginPath();
    g.moveTo(x - s, y - s); g.lineTo(x + s, y + s);
    g.moveTo(x + s, y - s); g.lineTo(x - s, y + s);
    g.stroke();
  }
}

function drawCursorRing(sceneX, sceneY, color) {
  for (const panelX of [LEFT_X, RIGHT_X]) {
    const x = panelX + sceneX, y = PANEL_Y + sceneY;
    g.strokeStyle = color; g.lineWidth = 2.6;
    g.beginPath(); g.arc(x, y, 21, 0, 7); g.stroke();
    g.fillStyle = color;
    g.beginPath(); g.arc(x, y, 2.6, 0, 7); g.fill();
    for (const [dx, dy] of [[0, -29], [0, 29], [-29, 0], [29, 0]]) {
      g.beginPath();
      g.moveTo(x + dx * 0.78, y + dy * 0.78); g.lineTo(x + dx, y + dy); g.stroke();
    }
  }
}

const buttons = [];
function button(id, x, y, w, h, label, fill = '#3d2766', ink = '#ffe9c9') {
  rr(x, y, w, h, 12, fill);
  g.strokeStyle = 'rgba(255,217,160,.6)'; g.lineWidth = 2;
  g.beginPath(); g.roundRect(x, y, w, h, 12); g.stroke();
  text(label, x + w / 2, y + h / 2 + 1, 19, ink, 'center');
  buttons.push({ id, x, y, w, h });
}

function drawHud(now) {
  text('Twinlight Atelier', 36, 40, 34, '#ffe9c9');
  text(`${state.level + 1} · ${level().name}`, 36, 80, 20, '#cbb8ea', 'left', 400);
  // remaining counter, centre stage
  rr(500, 18, 280, 86, 16, 'rgba(61,39,102,.92)');
  g.strokeStyle = '#ffd166'; g.lineWidth = 2.4;
  g.beginPath(); g.roundRect(500, 18, 280, 86, 16); g.stroke();
  text(`${remaining()}`, 596, 56, 52, '#ffd166', 'center', 900);
  text(remaining() === 1 ? 'difference' : 'differences', 648, 42, 19, '#ffe9c9', 'left', 400);
  text(remaining() === 1 ? 'remains' : 'remain', 648, 68, 19, '#ffe9c9', 'left', 400);
  // found pips
  const total = level().diffs.length;
  for (let i = 0; i < total; i++) {
    const x = 640 - (total - 1) * 15 + i * 30;
    g.fillStyle = i < state.found.size ? '#7ee08a' : 'rgba(255,255,255,.22)';
    g.beginPath(); g.arc(x, 116, 8, 0, 7); g.fill();
    if (i < state.found.size) text('✓', x, 117, 11, '#14301c', 'center', 900);
  }
  // timer + score + hints, right
  const mins = Math.floor(state.timeLeft / 60), secs = Math.floor(state.timeLeft % 60);
  const urgent = state.timeLeft <= 30 && state.screen === 'playing';
  text(`${mins}:${String(secs).padStart(2, '0')}`, 1244, 40, 36, urgent ? '#ff5f6d' : '#ffe9c9', 'right', 900);
  const frac = Math.max(0, state.timeLeft / level().time);
  rr(1004, 66, 240, 12, 6, 'rgba(255,255,255,.16)');
  rr(1004, 66, 240 * frac, 12, 6, urgent ? '#ff5f6d' : '#7ee08a');
  text(`Score ${state.score + (state.screen === 'playing' ? state.totalScore : 0)}`, 1244, 98, 20, '#cbb8ea', 'right', 400);
  text(`Hints ${'●'.repeat(state.hints)}${'○'.repeat(3 - state.hints)}`, 36, 108, 18, '#ffd166', 'left', 400);
  if (state.streak >= 2 && state.screen === 'playing') {
    text(`Streak ×${state.streak}`, 170, 108, 18, '#ffb25e', 'left', 700);
  }
}

function drawFooter(now) {
  const msg = now < state.messageUntil ? state.message : level().sub;
  text(msg, 640, 724, 21, '#ffe9c9', 'center', 400);
  text('Click either picture · Arrows + Enter · H hint · R restart · M mute · Esc scenes', 640, 756, 16, '#9a86c2', 'center', 400);
  if (state.screen === 'playing') {
    button('hint', 36, 706, 150, 46, `Hint (H) · ${state.hints}`);
    button('restart', 1094, 706, 150, 46, 'Restart (R)');
  }
}

function overlayPanel(w, h) {
  g.fillStyle = 'rgba(16,10,34,.72)'; g.fillRect(0, 0, W, H);
  const x = (W - w) / 2, y = (H - h) / 2;
  rr(x, y, w, h, 24, '#241a45');
  g.strokeStyle = '#ffd166'; g.lineWidth = 3;
  g.beginPath(); g.roundRect(x, y, w, h, 24); g.stroke();
  return { x, y };
}

function drawTitle() {
  const { x, y } = overlayPanel(760, 560);
  text('Twinlight Atelier', 640, y + 72, 54, '#ffe9c9', 'center', 900);
  text('Two pictures, almost the same. Find every difference.', 640, y + 122, 21, '#cbb8ea', 'center', 400);
  text('Click in either picture — the ring mirrors into its twin.', 640, y + 156, 19, '#cbb8ea', 'center', 400);
  text('Wrong guesses cost 5 seconds. Hints pulse where to look.', 640, y + 186, 19, '#cbb8ea', 'center', 400);
  LEVELS.forEach((lv, i) => {
    const by = y + 226 + i * 92;
    const stars = state.stars[i] ? ' ' + '★'.repeat(state.stars[i]) + '☆'.repeat(3 - state.stars[i]) : '';
    button(`level-${i}`, x + 90, by, 580, 74,
      `${i + 1} · ${lv.name} — ${lv.diffs.length} differences${stars}`,
      state.cleared[i] ? '#2e5c46' : '#3d2766');
  });
  text('Keyboard: arrows move the ring, Enter marks, H hint, M mute.', 640, y + 524, 17, '#9a86c2', 'center', 400);
}

function drawEndCard(now) {
  const { y } = overlayPanel(640, 420);
  if (state.screen === 'win') {
    text('All three scenes solved!', 640, y + 78, 42, '#ffe9c9', 'center', 900);
    text(`Total score ${state.totalScore}`, 640, y + 138, 28, '#ffd166', 'center');
    text(LEVELS.map((lv, i) => `${lv.name} ${'★'.repeat(state.stars[i])}`).join('   '), 640, y + 188, 19, '#cbb8ea', 'center', 400);
    button('again', 470, y + 240, 340, 62, 'Play again');
    button('scenes', 470, y + 318, 340, 56, 'Choose a scene');
  } else if (state.screen === 'clear') {
    text(`${level().name} complete!`, 640, y + 78, 40, '#ffe9c9', 'center', 900);
    text('★'.repeat(state.stars[state.level]) + '☆'.repeat(3 - state.stars[state.level]), 640, y + 136, 40, '#ffd166', 'center');
    text(`Scene score ${state.score} · ${state.mistakes} wrong guesses · ${Math.round(state.timeLeft)}s to spare`, 640, y + 188, 20, '#cbb8ea', 'center', 400);
    const next = LEVELS.findIndex((_, i) => !state.cleared[i]);
    if (next >= 0) button(`level-${next}`, 450, y + 236, 380, 62, `Next: ${LEVELS[next].name}`);
    button('scenes', 450, y + 314, 380, 56, 'Choose a scene');
  } else if (state.screen === 'timeup') {
    text('Time up!', 640, y + 78, 44, '#ff8fa3', 'center', 900);
    text(`${remaining()} difference${remaining() === 1 ? '' : 's'} still hiding in ${level().name}.`, 640, y + 140, 21, '#cbb8ea', 'center', 400);
    button('retry', 470, y + 210, 340, 62, 'Try again (R)');
    button('scenes', 470, y + 288, 340, 56, 'Choose a scene');
  }
}

function draw(now) {
  buttons.length = 0;
  const bg = g.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#1d1540'); bg.addColorStop(1, '#141021');
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  g.save();
  if (now < state.shakeUntil) {
    const k = (state.shakeUntil - now) / 260;
    g.translate(Math.sin(now / 18) * 5 * k, 0);
  }
  const alt = new Set(level().diffs.map((d) => d.id));
  drawPanel(LEFT_X, new Set(), now);
  drawPanel(RIGHT_X, alt, now);
  g.restore();
  text('ORIGINAL', LEFT_X + SCENE / 2, PANEL_Y - 14, 15, '#9a86c2', 'center', 700);
  text('THE TWIN', RIGHT_X + SCENE / 2, PANEL_Y - 14, 15, '#9a86c2', 'center', 700);
  if (state.screen === 'playing') {
    if (state.mouse) drawCursorRing(state.mouse.x, state.mouse.y, 'rgba(255,233,201,.95)');
    else if (state.cursor.active) drawCursorRing(state.cursor.x, state.cursor.y, '#ffd166');
  }
  // sparkles
  state.sparkles = state.sparkles.filter((s) => now - s.born < 750);
  for (const s of state.sparkles) {
    const t = (now - s.born) / 1000;
    g.fillStyle = `rgba(255,217,102,${1 - t / 0.75})`;
    g.beginPath();
    g.arc(s.x + s.vx * t, s.y + s.vy * t + 130 * t * t, 3.4, 0, 7);
    g.fill();
  }
  drawHud(now);
  drawFooter(now);
  if (state.screen === 'title') drawTitle();
  else if (state.screen !== 'playing') drawEndCard(now);
}

function frame(now) {
  const dt = Math.min(0.1, (now - state.lastTick) / 1000);
  state.lastTick = now;
  if (state.screen === 'playing' && !shot) {
    state.timeLeft -= dt;
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      state.screen = 'timeup';
      playTimeUp();
      say(`Time up. ${remaining()} differences remained.`);
    }
  }
  draw(now);
  requestAnimationFrame(frame);
}

// -------------------------------------------------------------------- input
function toLogical(event) {
  const rect = canvas.getBoundingClientRect();
  const scale = Math.min(rect.width / W, rect.height / H);
  const ox = (rect.width - W * scale) / 2, oy = (rect.height - H * scale) / 2;
  return { x: (event.clientX - rect.left - ox) / scale, y: (event.clientY - rect.top - oy) / scale };
}
function scenePoint(p) {
  for (const panelX of [LEFT_X, RIGHT_X]) {
    const x = p.x - panelX, y = p.y - PANEL_Y;
    if (x >= 0 && x <= SCENE && y >= 0 && y <= SCENE) return { x, y };
  }
  return null;
}

canvas.addEventListener('pointermove', (event) => {
  state.mouse = scenePoint(toLogical(event));
});
canvas.addEventListener('pointerleave', () => { state.mouse = null; });
canvas.addEventListener('pointerdown', (event) => {
  const p = toLogical(event);
  const now = performance.now();
  for (const b of buttons) {
    if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) {
      playClick();
      if (b.id.startsWith('level-')) startLevel(Number(b.id.slice(6)), state.screen !== 'title');
      else if (b.id === 'hint') useHint(now);
      else if (b.id === 'restart' || b.id === 'retry') startLevel(state.level);
      else if (b.id === 'scenes') { state.screen = 'title'; }
      else if (b.id === 'again') { state.cleared = [false, false, false]; state.stars = [0, 0, 0]; startLevel(0, false); }
      return;
    }
  }
  const sp = scenePoint(p);
  if (sp && state.screen === 'playing') {
    state.cursor = { ...sp, active: true };
    markAt(sp.x, sp.y, now);
  }
});

window.addEventListener('keydown', (event) => {
  const now = performance.now();
  const key = event.key.toLowerCase();
  if (key === 'm') { setMuted(!isMuted()); flash(isMuted() ? 'Sound off.' : 'Sound on.', now); return; }
  if (state.screen === 'title') {
    if (['1', '2', '3'].includes(key)) startLevel(Number(key) - 1, false);
    return;
  }
  if (key === 'escape') { state.screen = 'title'; return; }
  if (key === 'r' && state.screen !== 'win') { startLevel(state.level); return; }
  if (state.screen !== 'playing') {
    if (key === 'enter' || key === ' ') {
      const next = LEVELS.findIndex((_, i) => !state.cleared[i]);
      if (state.screen === 'timeup') startLevel(state.level);
      else if (next >= 0) startLevel(next);
      else { state.cleared = [false, false, false]; startLevel(0, false); }
    }
    return;
  }
  const step = event.shiftKey ? 42 : 15;
  const moves = {
    arrowleft: [-step, 0], a: [-step, 0], arrowright: [step, 0], d: [step, 0],
    arrowup: [0, -step], w: [0, -step], arrowdown: [0, step], s: [0, step],
  };
  if (moves[key]) {
    event.preventDefault();
    state.cursor.active = true;
    state.mouse = null;
    state.cursor.x = Math.max(8, Math.min(SCENE - 8, state.cursor.x + moves[key][0]));
    state.cursor.y = Math.max(8, Math.min(SCENE - 8, state.cursor.y + moves[key][1]));
  } else if (key === 'enter' || key === ' ') {
    event.preventDefault();
    state.cursor.active = true;
    markAt(state.cursor.x, state.cursor.y, now);
  } else if (key === 'h') {
    useHint(now);
  }
});

function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(window.innerWidth * dpr);
  canvas.height = Math.round(window.innerHeight * dpr);
  const scale = Math.min(canvas.width / W, canvas.height / H);
  g.setTransform(scale, 0, 0, scale, (canvas.width - W * scale) / 2, (canvas.height - H * scale) / 2);
}
window.addEventListener('resize', resize);
resize();

// Screenshot staging (?shot=...): a real mid-game state, timer frozen.
if (shot) {
  const stage = (index, foundCount, score, timeLeft, cursorAt) => {
    startLevel(index, false);
    state.found = new Set(level().diffs.slice(0, foundCount).map((d) => d.id));
    state.score = score;
    state.timeLeft = timeLeft;
    state.streak = 2;
    state.mouse = cursorAt;
    state.message = '';
    state.messageUntil = 0;
  };
  if (shot === 'play') stage(0, 3, 375, 142, { x: 402, y: 325 });
  else if (shot === 'glass') stage(1, 2, 250, 168, { x: 96, y: 322 });
  else if (shot === 'market') stage(2, 4, 525, 121, { x: 382, y: 122 });
  else if (shot === 'title') { state.screen = 'title'; state.timeLeft = LEVELS[0].time; }
}

requestAnimationFrame(frame);
