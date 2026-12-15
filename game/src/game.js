'use strict';
/* Double Take — game logic.
   Two canvases show the same hand-drawn scene; the right one applies the
   level's differences. Clicking either picture at a difference marks it
   on both. Wrong clicks shake the panel, flash an X, and add 5 seconds.
   Hints pulse a ring around one unfound difference (3 per level).
   Screenshot mode: ?shot=play&level=2&found=3&time=83 pre-marks the
   first differences and freezes the clock, so a headless browser can
   capture a real mid-game frame. */

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
const SHOT = params.get('shot');

const state = {
  level: 0,
  found: new Set(),
  mistakes: 0,
  score: 0,
  hintsLeft: 3,
  seconds: 0,
  playing: false,
  finished: new Set(),
  sound: true,
  hintSpot: null,      // {x, y, until} while a hint ring pulses
  wrongMarks: [],      // {x, y, side, until} fading X marks
  popMarks: [],        // {x, y, t0} expanding ring on a fresh find
};

let timerId = null;
let audioCtx = null;

function beep(freq, dur, type, gain, when) {
  if (!state.sound) return;
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const t = audioCtx.currentTime + (when || 0);
    const osc = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(gain || 0.12, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(g).connect(audioCtx.destination);
    osc.start(t); osc.stop(t + dur + 0.02);
  } catch (e) { /* audio is decoration; never break the game for it */ }
}
const sfxFind = () => { beep(880, 0.16, 'sine', 0.14); beep(1318, 0.22, 'sine', 0.12, 0.09); };
const sfxWrong = () => beep(160, 0.2, 'square', 0.06);
const sfxWin = () => [523, 659, 784, 1046].forEach((f, i) => beep(f, 0.3, 'triangle', 0.14, i * 0.13));

function fmtTime(s) {
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
}

function level() { return LEVELS[state.level]; }

function drawScenes() {
  const a = $('canvas-a').getContext('2d');
  const b = $('canvas-b').getContext('2d');
  a.clearRect(0, 0, 640, 480); b.clearRect(0, 0, 640, 480);
  level().draw(a, false);
  level().draw(b, true);
}

function drawMarks(now) {
  for (const side of ['a', 'b']) {
    const ctx = $('marks-' + side).getContext('2d');
    ctx.clearRect(0, 0, 640, 480);
    // found differences: green ring + check badge on both pictures
    level().diffs.forEach((d, i) => {
      if (!state.found.has(i)) return;
      ctx.beginPath(); ctx.arc(d.x, d.y, d.r * 0.72, 0, Math.PI * 2);
      ctx.strokeStyle = '#06d6a0'; ctx.lineWidth = 5; ctx.stroke();
      ctx.beginPath(); ctx.arc(d.x, d.y, d.r * 0.72, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 9;
      ctx.setLineDash([4, 14]); ctx.stroke(); ctx.setLineDash([]);
      const bx = d.x + d.r * 0.52, by = d.y - d.r * 0.52;
      ctx.beginPath(); ctx.arc(bx, by, 14, 0, Math.PI * 2);
      ctx.fillStyle = '#06d6a0'; ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(bx - 6, by); ctx.lineTo(bx - 1.5, by + 5); ctx.lineTo(bx + 7, by - 6);
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 3.5; ctx.lineCap = 'round'; ctx.stroke();
    });
    // expanding pop ring on the newest find
    for (const p of state.popMarks) {
      const t = (now - p.t0) / 550;
      if (t >= 1) continue;
      ctx.beginPath(); ctx.arc(p.x, p.y, 14 + t * 64, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,209,102,' + (1 - t) + ')';
      ctx.lineWidth = 6 - t * 4; ctx.stroke();
    }
    // hint pulse
    if (state.hintSpot && now < state.hintSpot.until) {
      const phase = (now % 700) / 700;
      ctx.beginPath();
      ctx.arc(state.hintSpot.x, state.hintSpot.y, 26 + phase * 34, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,209,102,' + (1 - phase * 0.7) + ')';
      ctx.lineWidth = 5; ctx.stroke();
      ctx.beginPath();
      ctx.arc(state.hintSpot.x, state.hintSpot.y, 26, 0, Math.PI * 2);
      ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3;
      ctx.setLineDash([7, 7]); ctx.stroke(); ctx.setLineDash([]);
    }
    // fading wrong-click X (only on the picture that was clicked)
    for (const w of state.wrongMarks) {
      if (w.side !== side || now > w.until) continue;
      const fade = Math.min(1, (w.until - now) / 350);
      ctx.strokeStyle = 'rgba(230,57,70,' + fade + ')';
      ctx.lineWidth = 7; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(w.x - 15, w.y - 15); ctx.lineTo(w.x + 15, w.y + 15);
      ctx.moveTo(w.x + 15, w.y - 15); ctx.lineTo(w.x - 15, w.y + 15);
      ctx.stroke();
    }
  }
  state.popMarks = state.popMarks.filter((p) => now - p.t0 < 600);
  state.wrongMarks = state.wrongMarks.filter((w) => now < w.until);
  if (state.hintSpot && now >= state.hintSpot.until) state.hintSpot = null;
  if (state.popMarks.length || state.wrongMarks.length || state.hintSpot) {
    requestAnimationFrame(drawMarks);
  }
}
const refreshMarks = () => requestAnimationFrame(drawMarks);

function updateHud() {
  const total = level().diffs.length;
  $('hud-level').textContent = (state.level + 1) + ' · ' + level().name;
  $('hud-found').textContent = state.found.size + ' / ' + total;
  $('hud-remaining').textContent = total - state.found.size;
  $('hud-time').textContent = fmtTime(state.seconds);
  $('hud-score').textContent = state.score;
  $('hud-mistakes').textContent = state.mistakes;
  $('hint-count').textContent = '(' + state.hintsLeft + ')';
  $('btn-hint').disabled = !state.playing || state.hintsLeft === 0;
  const prog = $('progress');
  prog.innerHTML = '';
  level().diffs.forEach((d, i) => {
    const pip = document.createElement('div');
    pip.className = 'pip' + (state.found.has(i) ? ' found' : '');
    prog.appendChild(pip);
  });
  document.querySelectorAll('#level-bar button').forEach((btn, i) => {
    btn.className = i === state.level ? 'current' : '';
    btn.innerHTML = (i + 1) + '. ' + LEVELS[i].name +
      (state.finished.has(i) ? ' <span class="done">★</span>' : '');
  });
}

function setStatus(html) { $('status').innerHTML = html; }

function startLevel(idx, keepScore) {
  state.level = idx;
  state.found = new Set();
  state.mistakes = 0;
  state.hintsLeft = 3;
  state.seconds = 0;
  state.playing = true;
  state.hintSpot = null;
  state.wrongMarks = [];
  if (!keepScore) state.score = 0;
  $('overlay').classList.add('hidden');
  drawScenes();
  updateHud();
  refreshMarks();
  setStatus('Level ' + (idx + 1) + ' — <b>' + level().name + '</b>: find all ' +
    level().diffs.length + ' differences. Click either picture.');
  clearInterval(timerId);
  if (!SHOT) {
    timerId = setInterval(() => { state.seconds++; $('hud-time').textContent = fmtTime(state.seconds); }, 1000);
  }
}

function completeLevel() {
  state.playing = false;
  clearInterval(timerId);
  state.finished.add(state.level);
  const timeBonus = Math.max(0, 300 - state.seconds * 2);
  const cleanBonus = state.mistakes === 0 ? 250 : 0;
  state.score += timeBonus + cleanBonus;
  sfxWin();
  updateHud();
  const stars = state.mistakes === 0 ? '★★★' : state.mistakes <= 3 ? '★★☆' : '★☆☆';
  const last = state.level === LEVELS.length - 1;
  $('overlay-title').textContent = stars + ' ' + level().name + ' complete!';
  $('overlay-text').innerHTML =
    'All ' + level().diffs.length + ' differences found in <b>' + fmtTime(state.seconds) +
    '</b> with ' + state.mistakes + ' mistake' + (state.mistakes === 1 ? '' : 's') +
    '. Time bonus +' + timeBonus + (cleanBonus ? ', flawless bonus +' + cleanBonus : '') +
    '. Score so far: <b>' + state.score + '</b>.' +
    (last ? '<br>That was the last picture pair — replay any level to beat your score.' : '');
  $('overlay-main').textContent = last ? 'Play again · Cozy Kitchen'
    : 'Next · ' + LEVELS[state.level + 1].name;
  $('overlay').classList.remove('hidden');
  setStatus('<b>' + level().name + '</b> complete — ' + stars);
}

function onPictureClick(side, ev) {
  if (!state.playing) return;
  const rect = ev.currentTarget.getBoundingClientRect();
  const x = (ev.clientX - rect.left) * 640 / rect.width;
  const y = (ev.clientY - rect.top) * 480 / rect.height;
  const diffs = level().diffs;
  let hit = -1, hitDist = Infinity;
  diffs.forEach((d, i) => {
    if (state.found.has(i)) return;
    const dist = Math.hypot(x - d.x, y - d.y);
    if (dist <= d.r && dist < hitDist) { hit = i; hitDist = dist; }
  });
  if (hit >= 0) {
    state.found.add(hit);
    state.score += 100;
    state.popMarks.push({ x: diffs[hit].x, y: diffs[hit].y, t0: performance.now() });
    if (state.hintSpot && Math.hypot(state.hintSpot.x - diffs[hit].x, state.hintSpot.y - diffs[hit].y) < 4) {
      state.hintSpot = null;
    }
    sfxFind();
    const left = diffs.length - state.found.size;
    setStatus('Found: <b>' + diffs[hit].label + '</b> (+100). ' +
      (left ? left + ' to go.' : 'That was the last one!'));
    updateHud();
    refreshMarks();
    if (left === 0) setTimeout(completeLevel, 650);
  } else {
    state.mistakes++;
    state.seconds += 5;
    state.score = Math.max(0, state.score - 25);
    state.wrongMarks.push({ x, y, side, until: performance.now() + 800 });
    const wrap = ev.currentTarget.parentElement;
    wrap.classList.remove('shake');
    void wrap.offsetWidth; // restart the animation
    wrap.classList.add('shake');
    sfxWrong();
    setStatus('No difference there — <b>+5 seconds</b>, −25 points. ' +
      (diffs.length - state.found.size) + ' still hiding.');
    updateHud();
    refreshMarks();
  }
}

function useHint() {
  if (!state.playing || state.hintsLeft === 0) return;
  const remaining = level().diffs
    .map((d, i) => i)
    .filter((i) => !state.found.has(i));
  if (!remaining.length) return;
  const pick = level().diffs[remaining[Math.floor(Math.random() * remaining.length)]];
  state.hintsLeft--;
  state.score = Math.max(0, state.score - 40);
  state.hintSpot = { x: pick.x, y: pick.y, until: performance.now() + 2600 };
  setStatus('Hint: look inside the pulsing ring (−40 points).');
  updateHud();
  refreshMarks();
}

function buildLevelBar() {
  const bar = $('level-bar');
  const overlayLevels = $('overlay-levels');
  LEVELS.forEach((lv, i) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = (i + 1) + '. ' + lv.name;
    btn.addEventListener('click', () => startLevel(i, true));
    bar.appendChild(btn);
    const obtn = document.createElement('button');
    obtn.type = 'button';
    obtn.textContent = (i + 1) + '. ' + lv.name + ' · ' + lv.diffs.length;
    obtn.addEventListener('click', () => startLevel(i, true));
    overlayLevels.appendChild(obtn);
  });
}

function init() {
  buildLevelBar();
  $('marks-a').addEventListener('click', (ev) => onPictureClick('a', ev));
  $('marks-b').addEventListener('click', (ev) => onPictureClick('b', ev));
  $('btn-hint').addEventListener('click', useHint);
  $('btn-restart').addEventListener('click', () => startLevel(state.level, true));
  $('btn-sound').addEventListener('click', () => {
    state.sound = !state.sound;
    $('btn-sound').textContent = 'Sound: ' + (state.sound ? 'on' : 'off');
    $('btn-sound').setAttribute('aria-pressed', String(state.sound));
  });
  $('overlay-main').addEventListener('click', () => {
    const next = state.finished.has(state.level) && state.level < LEVELS.length - 1
      ? state.level + 1 : (state.finished.size === LEVELS.length ? 0 : state.level);
    startLevel(next, state.finished.size > 0);
  });
  document.addEventListener('keydown', (ev) => {
    if (ev.key === 'h' || ev.key === 'H') useHint();
    else if (ev.key === 'r' || ev.key === 'R') startLevel(state.level, true);
    else if (ev.key >= '1' && ev.key <= String(LEVELS.length)) startLevel(Number(ev.key) - 1, true);
  });

  if (SHOT === 'play') {
    // Deterministic mid-game frame for screenshots.
    const lv = Math.min(LEVELS.length - 1, Math.max(0, Number(params.get('level') || 1) - 1));
    startLevel(lv, false);
    const foundCount = Math.min(level().diffs.length - 1, Number(params.get('found') || 3));
    for (let i = 0; i < foundCount; i++) state.found.add(i);
    state.seconds = Number(params.get('time') || 83);
    state.mistakes = Number(params.get('mistakes') || 1);
    state.score = foundCount * 100 - state.mistakes * 25;
    state.hintsLeft = Number(params.get('hints') || 2);
    updateHud();
    refreshMarks();
    setStatus('Found <b>' + foundCount + ' of ' + level().diffs.length +
      '</b> — ' + (level().diffs.length - foundCount) + ' differences still hiding. Click either picture!');
  } else {
    // Attract mode behind the start card: level 1, untouched.
    state.level = 0;
    drawScenes();
    updateHud();
    refreshMarks();
  }
}

init();
