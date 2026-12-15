/* TWINLIGHT ATELIER — a spot-the-difference game in twelve scenes.
   Two near-identical pictures, a counter of what remains, markers on
   every find. Campaign, daily, blitz, zen and expert modes; blink-compare,
   hints,
   streaks, mistake penalties, stars, a gallery and twelve medals.
   Everything is drawn in code — no images, no network. */
'use strict';
const $app = document.getElementById('app');
const SAVE_KEY = 'twinlight-atelier-v1';
let save = loadSave();
function loadSave() {
  try {
    const s = JSON.parse(localStorage.getItem(SAVE_KEY) || '{}');
    return Object.assign({ stars: {}, unlocked: 1, ach: {}, muted: false,
      stats: { clears: 0, perfect: 0, finds: 0, bestStreak: 0, bestScore: 0, hints: 0 } }, s);
  } catch (e) {
    return { stars: {}, unlocked: 1, ach: {}, muted: false,
      stats: { clears: 0, perfect: 0, finds: 0, bestStreak: 0, bestScore: 0, hints: 0 } };
  }
}
function persist() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) {} }
function esc(s) { return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
function fmtTime(sec) {
  sec = Math.max(0, Math.ceil(sec));
  return Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0');
}

/* ---------------- sound (tiny WebAudio chimes) ---------------- */
let audioCtx = null;
function tone(freq, dur, type, vol, when) {
  if (save.muted) return;
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const t = audioCtx.currentTime + (when || 0);
    const osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
    osc.type = type || 'sine'; osc.frequency.value = freq;
    gain.gain.setValueAtTime(vol || .12, t);
    gain.gain.exponentialRampToValueAtTime(.001, t + dur);
    osc.connect(gain); gain.connect(audioCtx.destination);
    osc.start(t); osc.stop(t + dur + .02);
  } catch (e) {}
}
const sfx = {
  found(streak) { tone(660 + streak * 60, .16, 'sine', .14); tone(990 + streak * 60, .22, 'sine', .1, .07); },
  wrong() { tone(160, .22, 'square', .07); },
  hint() { tone(880, .3, 'triangle', .1); tone(1320, .3, 'triangle', .07, .12); },
  win() { [523, 659, 784, 1046].forEach((f, i) => tone(f, .34, 'triangle', .13, i * .13)); },
  lose() { [392, 330, 262].forEach((f, i) => tone(f, .3, 'triangle', .11, i * .16)); },
  click() { tone(520, .07, 'triangle', .06); },
};

/* ---------------- achievements ---------------- */
const ACHIEVEMENTS = [
  { id: 'first', icon: '👁', t: 'First Glance', d: 'Clear any scene.', test: s => s.clears >= 1 },
  { id: 'sharp', icon: '🔎', t: 'Sharp Eyes', d: 'Clear a scene with no mistakes.', test: s => s.perfect >= 1 },
  { id: 'streak5', icon: '🔥', t: 'On a Roll', d: 'Reach a streak of 5 finds.', test: s => s.bestStreak >= 5 },
  { id: 'streak8', icon: '⚡', t: 'Lightning Looker', d: 'Reach a streak of 8 finds.', test: s => s.bestStreak >= 8 },
  { id: 'finds50', icon: '🎯', t: 'Fifty Differences', d: 'Find 50 differences in all.', test: s => s.finds >= 50 },
  { id: 'finds150', icon: '🏹', t: 'Difference Hunter', d: 'Find 150 differences in all.', test: s => s.finds >= 150 },
  { id: 'half', icon: '🌗', t: 'Half the Atelier', d: 'Clear 6 campaign scenes.', test: () => Object.keys(save.stars).length >= 6 },
  { id: 'all', icon: '🏆', t: 'Master of Twins', d: 'Clear all 12 campaign scenes.', test: () => Object.keys(save.stars).length >= 12 },
  { id: 'stars20', icon: '⭐', t: 'Star Collector', d: 'Earn 20 stars in the gallery.', test: () => totalStars() >= 20 },
  { id: 'stars36', icon: '🌟', t: 'Perfect Gallery', d: 'Earn all 36 stars.', test: () => totalStars() >= 36 },
  { id: 'score', icon: '💎', t: 'High Scorer', d: 'Score 2,500 in one scene.', test: s => s.bestScore >= 2500 },
  { id: 'nohint', icon: '🦉', t: 'Unaided Owl', d: 'Clear 3 scenes without a hint.', test: s => (s.noHintClears || 0) >= 3 },
];
function totalStars() { return Object.values(save.stars).reduce((a, b) => a + b, 0); }
function checkAchievements() {
  const fresh = [];
  ACHIEVEMENTS.forEach(a => {
    if (!save.ach[a.id] && a.test(save.stats)) { save.ach[a.id] = 1; fresh.push(a); }
  });
  if (fresh.length) { persist(); toast('🏅 Medal earned: ' + fresh.map(a => a.t).join(' · ')); }
  return fresh;
}
let toastTimer = null;
function toast(msg) {
  document.querySelectorAll('.toast').forEach(el => el.remove());
  const el = document.createElement('div');
  el.className = 'toast'; el.textContent = msg;
  document.body.appendChild(el);
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.remove(), 3400);
}

/* ---------------- level generation ---------------- */
const FLIPPABLE = ['boat', 'bird', 'cat', 'fish', 'kite', 'train', 'guitar', 'frog', 'owl', 'bee', 'butterfly'];
/* round or radially symmetric pieces look the same tilted — never pick them */
const UNTILTABLE = ['sun', 'moon', 'star', 'cloud', 'gem', 'apple', 'pumpkin',
  'balloon', 'planet', 'wave', 'shell', 'flower'];
function hueOf(hex) {
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
  if (!d) return 0;
  let h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return (h * 60 + 360) % 360;
}
function hueDistance(a, b) {
  const d = Math.abs(hueOf(a) - hueOf(b)) % 360;
  return Math.min(d, 360 - d);
}
function buildLevel(sceneIdx, seed, diffCount) {
  const scene = SCENES[sceneIdx];
  const rng = mulberry(seed);
  const objects = scene.build(rng);
  const right = objects.map(o => Object.assign({}, o));
  const subtle = Math.min(1, sceneIdx / 11);
  /* expert hunts 15: widen the pool to smaller, nearer-edge pieces */
  const expert = diffCount >= 15;
  const candidates = objects
    .map((o, i) => ({ o, i }))
    .filter(({ o }) => expert
      ? o.s >= 34 && o.x > 36 && o.x < PW - 36 && o.y > 32 && o.y < PH - 28
      : o.s >= 46 && o.x > 44 && o.x < PW - 44 && o.y > 40 && o.y < PH - 34)
    .sort(() => rng() - .5);
  const typeBag = [];
  while (typeBag.length < diffCount) {
    DIFF_TYPES.map(t => t.id).sort(() => rng() - .5).forEach(t => typeBag.push(t));
  }
  const diffs = [];
  const used = new Set();
  let guard = 0;
  while (diffs.length < diffCount && guard++ < (expert ? 900 : 400)) {
    let type = typeBag[diffs.length];
    if (type === 'extra') {
      const spot = findEmptySpot(rng, objects, diffs, expert);
      if (!spot) { typeBag[diffs.length] = 'colour'; continue; }
      const [kind, col, label] = EXTRA_KINDS[Math.floor(rng() * EXTRA_KINDS.length)];
      /* late scenes: appeared objects shrink, so they hide in the crowd */
      const extra = O(kind, spot.x, spot.y,
        64 - subtle * 20 + rng() * (18 - subtle * 6), col, label);
      right.push(extra);
      diffs.push({ id: diffs.length, type, x: spot.x, y: spot.y, rx: spot.x, ry: spot.y,
        r: 42, found: false, label, detail: label + ' appeared in the right picture' });
      continue;
    }
    const spacing = diffCount >= 15
      ? (guard > 180 ? 34 : guard > 90 ? 48 : guard > 40 ? 64 : 82)
      : (guard > 240 ? 40 : guard > 120 ? 58 : 82);
    const typeOk = o => (type !== 'flip' || FLIPPABLE.includes(o.k)) &&
      (type !== 'tilted' || !UNTILTABLE.includes(o.k));
    const pick = candidates.find(({ o, i }) => !used.has(i) && typeOk(o) &&
      diffs.every(d => Math.hypot(d.x - o.x, d.y - o.y) > spacing)) ||
      (guard > 240 ? candidates.find(({ o, i }) => !used.has(i) && typeOk(o)) : null);
    if (!pick) {
      /* expert scenes with few big pieces top up with appeared objects */
      if (expert && guard > 100) { typeBag[diffs.length] = 'extra'; continue; }
      if (type === 'flip' || type === 'tilted') { typeBag[diffs.length] = 'colour'; continue; }
      if (guard < 300) continue;
      break;
    }
    const { o, i } = pick;
    used.add(i);
    const r = right[i];
    const d = { id: diffs.length, type, x: o.x, y: o.y, rx: o.x, ry: o.y,
      r: Math.max(36, o.s * .52), found: false, label: o.label, detail: '' };
    if (type === 'colour') {
      /* late scenes swap to a neighbouring hue — red→orange, teal→green —
         instead of jumping across the wheel where the eye catches it */
      const options = SWAP_COLOURS.filter(c => c !== o.c)
        .sort((a, b) => hueDistance(a, o.c) - hueDistance(b, o.c));
      const pool = subtle > .66 ? options.slice(0, 2)
        : subtle > .33 ? options.slice(0, 3) : options;
      r.c = pool[Math.floor(rng() * pool.length)];
      d.detail = o.label + ' changed from ' + colourName(o.c) + ' to ' + colourName(r.c);
    } else if (type === 'missing') {
      r.gone = true;
      d.detail = o.label + ' vanished from the right picture';
    } else if (type === 'moved') {
      const dist = 52 - subtle * 22;
      const ang = rng() * Math.PI * 2;
      r.x = Math.max(40, Math.min(PW - 40, o.x + Math.cos(ang) * dist));
      r.y = Math.max(38, Math.min(PH - 32, o.y + Math.sin(ang) * dist * .7));
      d.rx = r.x; d.ry = r.y;
      d.detail = o.label + ' moved to a new spot';
    } else if (type === 'size') {
      const grow = rng() > .5;
      r.s = o.s * (grow ? 1.42 - subtle * .14 : .64 + subtle * .1);
      d.r = Math.max(38, Math.max(o.s, r.s) * .52);
      d.detail = o.label + (grow ? ' grew bigger' : ' shrank smaller');
    } else if (type === 'flip') {
      r.flip = !o.flip;
      d.detail = o.label + ' flipped to face the other way';
    } else if (type === 'tilted') {
      /* early scenes lean hard; the finale only lists a little */
      r.rot = (o.rot || 0) + (0.34 - subtle * 0.17) * (rng() > .5 ? 1 : -1);
      d.detail = o.label + ' tilted sideways';
    } else if (type === 'faded') {
      /* early fades wash right out; late ones only pale */
      r.alpha = 0.42 + subtle * 0.24;
      d.detail = o.label + ' faded pale';
    }
    diffs.push(d);
  }
  return { scene, sceneIdx, seed, objects, right: right.filter(o => !o.gone), diffs };
}
function findEmptySpot(rng, objects, diffs, relaxed) {
  for (let tries = 0; tries < (relaxed ? 160 : 60); tries++) {
    const m = relaxed ? 48 : 64;
    const x = m + rng() * (PW - m * 2), y = (relaxed ? 52 : 70) + rng() * (PH - (relaxed ? 104 : 140));
    const clear = objects.every(o => Math.hypot(o.x - x, o.y - y) >
        (relaxed ? Math.max(46, o.s * .5) : Math.max(58, o.s * .62))) &&
      diffs.every(d => Math.hypot(d.x - x, d.y - y) > (relaxed ? 58 : 92));
    if (clear) return { x, y };
  }
  return null;
}

/* ---------------- painting a twin ---------------- */
function paintScene(ctx, level, side, opts) {
  opts = opts || {};
  const { scene } = level;
  const grad = ctx.createLinearGradient(0, 0, 0, PH);
  grad.addColorStop(0, scene.sky[0]); grad.addColorStop(1, scene.sky[1]);
  ctx.fillStyle = grad; ctx.fillRect(0, 0, PW, PH);
  scene.back(ctx);
  const list = (side === 'left' ? level.objects : level.right)
    .slice().sort((a, b) => a.y - b.y);
  list.forEach(o => { objectGroundShadow(ctx, o); drawObject(ctx, o); });
  paperGrainTexture(ctx, PW, PH);
  vignetteOverlay(ctx, PW, PH);
  if (opts.markers !== false) {
    level.diffs.forEach(d => {
      const x = side === 'left' ? d.x : d.rx, y = side === 'left' ? d.y : d.ry;
      if (d.found) {
        ctx.beginPath(); ctx.arc(x, y, d.r, 0, Math.PI * 2);
        ctx.strokeStyle = '#2e9e5b'; ctx.lineWidth = 5; ctx.stroke();
        ctx.beginPath(); ctx.arc(x, y, d.r + 6, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(46,158,91,.45)'; ctx.lineWidth = 3; ctx.stroke();
        C(ctx, x + d.r * .72, y - d.r * .72, 13, '#2e9e5b', 2);
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x + d.r * .72 - 6, y - d.r * .72);
        ctx.lineTo(x + d.r * .72 - 1.5, y - d.r * .72 + 5);
        ctx.lineTo(x + d.r * .72 + 7, y - d.r * .72 - 6);
        ctx.stroke();
      } else if (opts.reveal) {
        ctx.beginPath(); ctx.arc(x, y, d.r, 0, Math.PI * 2);
        ctx.setLineDash([8, 7]); ctx.strokeStyle = '#d93a2b'; ctx.lineWidth = 4; ctx.stroke();
        ctx.setLineDash([]);
      }
    });
  }
  if (opts.hintDiff && !opts.hintDiff.found) {
    const d = opts.hintDiff;
    const x = side === 'left' ? d.x : d.rx, y = side === 'left' ? d.y : d.ry;
    const pulse = 54 + Math.sin(Date.now() / 160) * 12;
    ctx.beginPath(); ctx.arc(x, y, pulse, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(217,58,43,.9)'; ctx.lineWidth = 4; ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, pulse * .62, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(233,161,59,.9)'; ctx.lineWidth = 3; ctx.stroke();
  }
  if (opts.floaters) {
    opts.floaters.filter(f => f.side === side).forEach(f =>
      floatingScoreLabel(ctx, f.x, f.y, f.text, Date.now() - f.at));
  }
  if (opts.wrong && opts.wrong.side === side && Date.now() - opts.wrong.at < 1600) {
    const { x, y } = opts.wrong;
    if (opts.wrong.warm) warmNearMissRing(ctx, x, y, Date.now() - opts.wrong.at);
    else {
    ctx.strokeStyle = '#d93a2b'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - 15, y - 15); ctx.lineTo(x + 15, y + 15);
    ctx.moveTo(x + 15, y - 15); ctx.lineTo(x - 15, y + 15);
    ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, 24, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(217,58,43,.5)'; ctx.lineWidth = 3; ctx.stroke();
    }
  }
  if (opts.crosshair && opts.crosshair.side === side) {
    const { x, y } = opts.crosshair;
    ctx.strokeStyle = '#26303f'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(x, y, 20, 0, Math.PI * 2); ctx.stroke();
    L(ctx, x - 30, y, x - 10, y, '#26303f', 2.6); L(ctx, x + 10, y, x + 30, y, '#26303f', 2.6);
    L(ctx, x, y - 30, x, y - 10, '#26303f', 2.6); L(ctx, x, y + 10, x, y + 30, '#26303f', 2.6);
    C(ctx, x, y, 3, '#d93a2b', 1);
  }
}

/* ---------------- header ---------------- */
function header(active) {
  return `<div class="topbar">
    <div class="logo"><span class="twin">TWIN</span>LIGHT ATELIER
      <small>SPOT THE DIFFERENCE</small></div>
    <div class="tagline">Twelve hand-drawn scenes, eight kinds of trick —
      hold Blink to flash the twin against the original.</div>
    <div class="spacer"></div>
    <button class="navbtn ${active === 'menu' ? 'on' : ''}" data-nav="menu">🏠 Menu</button>
    <button class="navbtn ${active === 'ach' ? 'on' : ''}" data-nav="ach">🏅 Medals ${Object.keys(save.ach).length}/12</button>
    <button class="navbtn" data-nav="how">❓ How to play</button>
    <button class="navbtn" data-nav="mute">${save.muted ? '🔇' : '🔊'}</button>
  </div>`;
}
function wireNav() {
  document.querySelectorAll('[data-nav]').forEach(b => b.onclick = () => {
    sfx.click();
    const v = b.dataset.nav;
    if (v === 'menu') showMenu();
    else if (v === 'ach') showAchievements();
    else if (v === 'how') showHowTo();
    else if (v === 'mute') { save.muted = !save.muted; persist(); refreshHeader(); }
  });
}
function refreshHeader() {
  const el = document.querySelector('.topbar');
  if (el) { const active = el.querySelector('.navbtn.on'); el.outerHTML = header(active ? 'menu' : ''); wireNav(); }
}

/* ---------------- menu & gallery ---------------- */
function dailySeed() {
  const d = new Date();
  return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
}
function showMenu() {
  stopBlink();
  stopTimer();
  G = null;
  const cleared = Object.keys(save.stars).length;
  $app.innerHTML = header('menu') + `
  <div class="hero">
    <div class="heroCard">
      <h1>Two pictures.<br><span class="gold">Twelve scenes.</span><br>
      <span class="red">Every difference counts.</span></h1>
      <p>Each scene hides colour swaps, vanished and appeared objects, moves,
      resizes, flips, tilts and fades. Click either picture to mark a find —
      hold <b>Blink</b> to flash the twin against the original, streaks
      multiply your score, wrong clicks answer Warm or Cold, and three hints
      ride in your pocket.</p>
      <div class="heroNums">
        <div class="n"><b>12</b><span>SCENES</span></div>
        <div class="n"><b>8</b><span>DIFFERENCE TYPES</span></div>
        <div class="n"><b>${totalStars()}/36</b><span>STARS EARNED</span></div>
        <div class="n"><b>${cleared}/12</b><span>SCENES CLEARED</span></div>
        <div class="n"><b>${save.stats.finds}</b><span>FINDINGS SO FAR</span></div>
      </div>
    </div>
    <div class="modes">
      <button class="mode" id="m-campaign"><span class="t">🎨 Campaign
        <span class="badge">${cleared >= 12 ? 'COMPLETE' : 'SCENE ' + Math.min(12, save.unlocked) + ' / 12'}</span></span>
        <div class="d">Twelve scenes from Harbor Morning to the Twinlight Atelier.
        Differences grow from 5 to 12; earn up to 3 stars per scene.</div></button>
      <button class="mode" id="m-daily"><span class="t">📅 Daily Twin
        <span class="badge">NEW EVERY DAY</span></span>
        <div class="d">One seeded scene, 10 differences, same for everyone today.
        Come back tomorrow for a fresh pair.</div></button>
      <button class="mode" id="m-blitz"><span class="t">⚡ Blitz
        <span class="badge">90 SECONDS</span></span>
        <div class="d">A random scene with 12 differences and a short fuse.
        Streaks are everything; mistakes still cost five seconds.</div></button>
      <button class="mode" id="m-zen"><span class="t">🍵 Zen
        <span class="badge">NO TIMER</span></span>
        <div class="d">No clock, no penalties — just you, two pictures and a
        cup of tea. Pick any unlocked scene below.</div></button>
      <button class="mode" id="m-expert"><span class="t">🦉 Expert
        <span class="badge">15 · NO HINTS</span></span>
        <div class="d">A random scene, 15 differences, 150 seconds, zero hints
        and no warm/cold answers. Blink-compare is your only friend.</div></button>
    </div>
  </div>
  <div class="sectionTitle">🖼 The Gallery <small>— click an unlocked scene to play it;
    stars show your best</small></div>
  <div class="gallery">${SCENES.map((s, i) => galleryCard(s, i)).join('')}</div>
  <div class="footer">TWINLIGHT ATELIER · every picture drawn in code ·
    click either twin · hold Blink (B) to blink-compare · H hint · P pause ·
    arrows + Enter also play</div>`;
  wireNav();
  document.getElementById('m-campaign').onclick = () =>
    startGame(Math.min(11, save.unlocked - 1), 'campaign');
  document.getElementById('m-daily').onclick = () => {
    const seed = dailySeed();
    startGame(seed % 12, 'daily', seed * 7 + 13, 10);
  };
  document.getElementById('m-blitz').onclick = () =>
    startGame(Math.floor(Math.random() * 12), 'blitz', (Math.random() * 1e9) | 0, 12);
  document.getElementById('m-zen').onclick = () =>
    startGame(Math.min(11, save.unlocked - 1), 'zen');
  document.getElementById('m-expert').onclick = () =>
    startGame(Math.floor(Math.random() * 12), 'expert', (Math.random() * 1e9) | 0, 15);
  document.querySelectorAll('.gcard').forEach(card => {
    const i = +card.dataset.scene;
    const cv = card.querySelector('canvas');
    const ctx = cv.getContext('2d');
    ctx.scale(.5, .5);
    paintScene(ctx, buildLevel(i, 4242 + i * 131, 0), 'left', { markers: false });
    card.onclick = () => {
      if (i < save.unlocked) startGame(i, 'campaign');
      else toast('🔒 Clear the previous scene to unlock ' + SCENES[i].name + '.');
    };
  });
  window.__shotReady = true;
}
function galleryCard(s, i) {
  const stars = save.stars[s.id] || 0;
  const locked = i >= save.unlocked;
  return `<button class="gcard ${locked ? 'locked' : ''}" data-scene="${i}">
    <canvas width="300" height="235"></canvas>
    <div class="meta">
      <div class="name">${i + 1}. ${esc(s.name)} ${locked ? '🔒' : ''}</div>
      <div class="sub">${esc(s.sub)} · ${s.diffs} differences · ${fmtTime(s.time)}</div>
      <div class="stars">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</div>
    </div></button>`;
}
function showAchievements() {
  stopTimer();
  const got = Object.keys(save.ach).length;
  $app.innerHTML = header('ach') + `
  <div class="sectionTitle">🏅 Medals <small>— ${got} of 12 earned ·
    ${save.stats.finds} findings · best streak ${save.stats.bestStreak} ·
    best score ${save.stats.bestScore.toLocaleString()}</small></div>
  <div class="achGrid">${ACHIEVEMENTS.map(a => `
    <div class="ach ${save.ach[a.id] ? 'got' : ''}">
      <div class="medal">${save.ach[a.id] ? a.icon : '·'}</div>
      <div><div class="t">${a.t}</div><div class="d">${a.d}</div></div>
    </div>`).join('')}</div>
  <div class="sectionTitle">🖼 Gallery stars <small>— ${totalStars()} of 36</small></div>
  <div class="gallery">${SCENES.map((s, i) => galleryCard(s, i)).join('')}</div>
  <div class="footer">Medals are kept on this device, beside the teapot.</div>`;
  wireNav();
  document.querySelectorAll('.gcard').forEach(card => {
    const i = +card.dataset.scene;
    const ctx = card.querySelector('canvas').getContext('2d');
    ctx.scale(.5, .5);
    paintScene(ctx, buildLevel(i, 4242 + i * 131, 0), 'left', { markers: false });
    card.onclick = () => { if (i < save.unlocked) startGame(i, 'campaign'); };
  });
  window.__shotReady = true;
}
function showHowTo() {
  const el = document.createElement('div');
  el.className = 'overlay';
  el.innerHTML = `<div class="sheet">
    <h2>How to play</h2>
    <div class="sub">Two pictures, a handful of lies.</div>
    <ul class="howto">
      <li>👁 <b>Compare the twins.</b> The counter tells you how many
        differences remain; the chips below sort them by type.</li>
      <li>🎨 <b>Eight kinds of trick:</b> colour swaps, objects that vanished,
        objects that appeared, moves, resizes, flips, tilts and fades.</li>
      <li>👁 <b>Blink-compare:</b> hold the <b>Blink</b> button (or the
        <b class="kbd">B</b> key) and the right picture flashes between twin
        and original — whatever flickers is a difference.</li>
      <li>🖱 <b>Click either picture</b> on a difference to ring it on both.
        A wrong click costs <b>5 seconds</b> and breaks your streak.</li>
      <li>🟠 <b>Warm or cold:</b> a wrong click near a hidden difference
        rings amber and calls <b>Warm</b>; far away is <b>Cold</b>. Later
        scenes swap colours to neighbouring hues and hide smaller extras,
        so the hunt tightens as the gallery fills.</li>
      <li>🔥 <b>Streaks multiply:</b> consecutive finds are worth more.
        Three <b>hints</b> (H) pulse around a remaining difference.</li>
      <li>🔍 <b>Lens</b> (L) magnifies under your cursor. Keyboard:
        <b class="kbd">←↑→↓</b> move the ring, <b class="kbd">Enter</b> marks,
        <b class="kbd">Tab</b> switches picture, <b class="kbd">P</b> pauses.</li>
      <li>🦉 <b>Expert mode:</b> 15 differences in 150 seconds, no hints and
        no warm/cold answers — wrong clicks just cost five seconds.</li>
      <li>⭐ <b>Stars:</b> finish fast, mistake-free and hint-free for three.</li>
    </ul>
    <div class="btnrow"><button class="act" id="how-close">Back to the pictures</button></div>
  </div>`;
  document.body.appendChild(el);
  el.querySelector('#how-close').onclick = () => el.remove();
  el.onclick = e => { if (e.target === el) el.remove(); };
}

/* ---------------- the game ---------------- */
let G = null;
let timerId = null;
function stopTimer() { if (timerId) { clearInterval(timerId); timerId = null; } }
function startGame(sceneIdx, mode, seed, diffCount) {
  const scene = SCENES[sceneIdx];
  seed = seed || ((Math.random() * 1e9) | 0);
  diffCount = diffCount || scene.diffs;
  const level = buildLevel(sceneIdx, seed, diffCount);
  stopBlink();
  G = {
    level, mode, sceneIdx,
    timeLeft: mode === 'blitz' ? 90 : mode === 'expert' ? 150 : scene.time,
    timeTotal: mode === 'blitz' ? 90 : mode === 'expert' ? 150 : scene.time,
    score: 0, streak: 0, bestStreak: 0, mistakes: 0,
    hints: mode === 'expert' ? 0 : 3, hintsUsed: 0, hintDiff: null, hintUntil: 0,
    blink: false, blinkShowOriginal: false,
    log: [], wrong: null, floaters: [], paused: false, over: false,
    lens: false, lensPos: null,
    crosshair: { side: 'right', x: PW / 2, y: PH / 2 },
    startedAt: Date.now(),
  };
  renderPlay();
  stopTimer();
  if (mode !== 'zen') {
    timerId = setInterval(tick, 200);
  }
}
function tick() {
  if (!G || G.paused || G.over) return;
  G.timeLeft -= .2;
  if (G.hintDiff && Date.now() > G.hintUntil) G.hintDiff = null;
  if (G.timeLeft <= 0) { G.timeLeft = 0; endGame(false); return; }
  updateStats();
  if (G.hintDiff || (G.wrong && Date.now() - G.wrong.at < 1650) ||
      (G.floaters && G.floaters.some(f => Date.now() - f.at < 1650))) paintTwins();
}
function remaining() { return G.level.diffs.filter(d => !d.found).length; }
function modeLabel() {
  return { campaign: 'Campaign', daily: 'Daily Twin', blitz: 'Blitz', zen: 'Zen',
    expert: 'Expert' }[G.mode];
}
function renderPlay() {
  const { scene } = G.level;
  $app.innerHTML = header('') + `
  <div class="stats">
    <div class="stat levelname"><div class="k">${modeLabel().toUpperCase()} ·
      SCENE ${G.sceneIdx + 1} OF 12 · SEED ${G.level.seed}</div>
      <div class="v">${esc(scene.name)}</div></div>
    <div class="stat left"><div class="k">DIFFERENCES LEFT</div>
      <div class="v" id="st-left">${remaining()}</div></div>
    <div class="stat streak"><div class="k">STREAK</div>
      <div class="v" id="st-streak">×0</div></div>
    <div class="stat score"><div class="k">SCORE</div>
      <div class="v" id="st-score">0</div></div>
    <div class="stat timerwrap"><div class="timertext">
      <span id="st-time">${G.mode === 'zen' ? '🍵 no clock' : '⏳ ' + fmtTime(G.timeLeft)}</span>
      <span id="st-mistakes">mistakes 0 · −5s each</span></div>
      <div class="timerbar"><div class="timerfill" id="st-fill" style="width:100%"></div></div>
    </div>
  </div>
  <div class="twins">
    <div class="panel left" id="panel-left"><div class="plabel">◀ ORIGINAL</div>
      <canvas id="cv-left" width="${PW}" height="${PH}"></canvas></div>
    <div class="vs">VS</div>
    <div class="panel right" id="panel-right"><div class="plabel">TWIN ▶</div>
      <canvas id="cv-right" width="${PW}" height="${PH}"></canvas></div>
  </div>
  <div class="bottom">
    <div class="chips" id="chips"></div>
    <div class="log" id="log"><div class="k">FOUND LOG</div>
      <div id="log-body">Click a difference in either picture to ring it on both.</div></div>
    <div class="actions">
      <div class="pips" id="pips"></div>
      <button class="act" id="btn-hint">💡 Hint ×3</button>
      <button class="act alt" id="btn-blink" title="Hold to blink-compare (B)">👁 Blink</button>
      <button class="act alt" id="btn-lens">🔍 Lens</button>
      <button class="act alt" id="btn-pause">⏸</button>
      <button class="act alt" id="btn-restart">↻</button>
    </div>
  </div>
  <div class="footer">${esc(scene.sub)} · wrong click −5s ·
    ${G.mode === 'expert' ? 'no hints, no warm/cold · ' : ''}hold Blink (B)
    to blink-compare · H hint · L lens · P pause · arrows + Enter mark a find</div>`;
  wireNav();
  ['left', 'right'].forEach(side => {
    const cv = document.getElementById('cv-' + side);
    cv.addEventListener('click', e => {
      const p = canvasPos(cv, e);
      G.crosshair = { side, x: p.x, y: p.y };
      guess(side, p.x, p.y);
    });
    cv.addEventListener('mousemove', e => {
      if (!G || !G.lens) return;
      const p = canvasPos(cv, e);
      G.lensPos = { side, x: p.x, y: p.y };
      paintTwins();
    });
    cv.addEventListener('mouseleave', () => { if (G) { G.lensPos = null; paintTwins(); } });
  });
  document.getElementById('btn-hint').onclick = useHint;
  const blinkBtn = document.getElementById('btn-blink');
  blinkBtn.addEventListener('pointerdown', e => { e.preventDefault(); startBlink(); });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev =>
    blinkBtn.addEventListener(ev, stopBlink));
  blinkBtn.addEventListener('contextmenu', e => e.preventDefault());
  document.getElementById('btn-lens').onclick = () => {
    G.lens = !G.lens;
    document.getElementById('btn-lens').textContent = G.lens ? '🔍 Lens on' : '🔍 Lens';
    paintTwins();
  };
  document.getElementById('btn-pause').onclick = togglePause;
  document.getElementById('btn-restart').onclick = () =>
    startGame(G.sceneIdx, G.mode, G.level.seed, G.level.diffs.length);
  updateStats();
  paintTwins();
  window.__shotReady = true;
}
function canvasPos(cv, e) {
  const r = cv.getBoundingClientRect();
  return { x: (e.clientX - r.left) * PW / r.width, y: (e.clientY - r.top) * PH / r.height };
}
function paintTwins() {
  if (!G) return;
  ['left', 'right'].forEach(side => {
    const cv = document.getElementById('cv-' + side);
    if (!cv) return;
    const ctx = cv.getContext('2d');
    /* blink-compare: the right panel flashes the original over the twin */
    const eff = side === 'right' && G.blink && G.blinkShowOriginal ? 'left' : side;
    paintScene(ctx, G.level, eff, {
      hintDiff: G.hintDiff, wrong: G.wrong, floaters: G.floaters,
      reveal: G.over && remaining() > 0,
      crosshair: G.showCross ? G.crosshair : null,
    });
    if (G.lens && G.lensPos && G.lensPos.side === side) {
      const { x, y } = G.lensPos, R0 = 86, zoom = 2.1;
      ctx.save();
      ctx.beginPath(); ctx.arc(x, y, R0, 0, Math.PI * 2); ctx.clip();
      ctx.fillStyle = '#fffaf0'; ctx.fillRect(x - R0, y - R0, R0 * 2, R0 * 2);
      ctx.translate(x, y); ctx.scale(zoom, zoom); ctx.translate(-x, -y);
      paintScene(ctx, G.level, eff, { hintDiff: G.hintDiff });
      ctx.restore();
      ctx.beginPath(); ctx.arc(x, y, R0, 0, Math.PI * 2);
      ctx.strokeStyle = '#26303f'; ctx.lineWidth = 4; ctx.stroke();
      L(ctx, x + R0 * .7, y + R0 * .7, x + R0 * 1.25, y + R0 * 1.25, '#26303f', 9);
    }
  });
}
function updateStats() {
  if (!G) return;
  const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
  set('st-left', remaining());
  set('st-streak', '×' + G.streak);
  set('st-score', G.score.toLocaleString());
  set('st-mistakes', 'mistakes ' + G.mistakes + (G.mode === 'zen' ? ' · no penalty' : ' · −5s each'));
  if (G.mode !== 'zen') {
    set('st-time', '⏳ ' + fmtTime(G.timeLeft));
    const fill = document.getElementById('st-fill');
    if (fill) {
      fill.style.width = Math.max(0, G.timeLeft / G.timeTotal * 100) + '%';
      fill.classList.toggle('low', G.timeLeft < 30);
    }
  }
  const chips = document.getElementById('chips');
  if (chips) {
    chips.innerHTML = DIFF_TYPES.map(t => {
      const all = G.level.diffs.filter(d => d.type === t.id);
      if (!all.length) return '';
      const got = all.filter(d => d.found).length;
      return `<span class="chip ${got === all.length ? 'done' : ''}">${t.icon} ${t.name}
        <b>${got}/${all.length}</b></span>`;
    }).join('');
  }
  const pips = document.getElementById('pips');
  if (pips) pips.innerHTML = G.level.diffs.map(d =>
    `<span class="pip ${d.found ? 'got' : ''}"></span>`).join('');
  const logBody = document.getElementById('log-body');
  if (logBody && G.log.length) {
    logBody.innerHTML = G.log.slice(-3).map(s =>
      `<div class="found">✓ ${esc(s)}</div>`).join('');
  }
  const hintBtn = document.getElementById('btn-hint');
  if (hintBtn) {
    hintBtn.textContent = '💡 Hint ×' + G.hints;
    hintBtn.disabled = G.hints <= 0 || G.over;
  }
}
function guess(side, x, y) {
  if (!G || G.paused || G.over) return;
  const hit = G.level.diffs.find(d => !d.found &&
    Math.hypot((side === 'left' ? d.x : d.rx) - x, (side === 'left' ? d.y : d.ry) - y) <= Math.max(38, d.r));
  if (hit) {
    hit.found = true;
    G.streak++;
    G.bestStreak = Math.max(G.bestStreak, G.streak);
    const gain = 100 + (G.streak - 1) * 25;
    G.score += gain;
    G.log.push(hit.detail + '  (+' + gain + ')');
    G.floaters = (G.floaters || []).filter(f => Date.now() - f.at < 1600);
    G.floaters.push({ side, text: '+' + gain, at: Date.now(),
      x: side === 'left' ? hit.x : hit.rx, y: side === 'left' ? hit.y : hit.ry });
    setTimeout(paintTwins, 1650);
    save.stats.finds++;
    save.stats.bestStreak = Math.max(save.stats.bestStreak, G.bestStreak);
    persist();
    sfx.found(G.streak);
    if (G.hintDiff === hit) G.hintDiff = null;
    paintTwins(); updateStats();
    if (remaining() === 0) endGame(true);
  } else {
    const already = G.level.diffs.some(d => d.found &&
      Math.hypot((side === 'left' ? d.x : d.rx) - x, (side === 'left' ? d.y : d.ry) - y) <= Math.max(38, d.r));
    if (already) return;
    G.mistakes++;
    G.streak = 0;
    if (G.mode !== 'zen') G.timeLeft = Math.max(0, G.timeLeft - 5);
    const warm = G.mode !== 'expert' &&
      nearestUnfoundDistance(G.level.diffs, side, x, y) < 95;
    G.wrong = { side, x, y, at: Date.now(), warm };
    if (warm) { tone(520, .18, 'triangle', .11); tone(700, .2, 'triangle', .08, .08); }
    else sfx.wrong();
    toast(G.mode === 'expert' ? '🧊 No warm/cold in Expert — −5s'
      : warm ? '🟠 Warm — something nearby differs'
      : '🧊 Cold — nothing differs near there');
    const panel = document.getElementById('panel-' + side);
    if (panel) { panel.classList.remove('shake'); void panel.offsetWidth; panel.classList.add('shake'); }
    paintTwins(); updateStats();
    setTimeout(paintTwins, 1650);
    if (G.mode !== 'zen' && G.timeLeft <= 0) endGame(false);
  }
}
function useHint() {
  if (!G || G.paused || G.over || G.hints <= 0) return;
  const left = G.level.diffs.filter(d => !d.found);
  if (!left.length) return;
  G.hints--; G.hintsUsed++;
  G.score = Math.max(0, G.score - 60);
  G.hintDiff = left[Math.floor(Math.random() * left.length)];
  G.hintUntil = Date.now() + 3200;
  save.stats.hints++;
  persist();
  sfx.hint();
  paintTwins(); updateStats();
  const iv = setInterval(() => {
    if (!G || !G.hintDiff || Date.now() > G.hintUntil) {
      clearInterval(iv);
      if (G) { G.hintDiff = null; paintTwins(); }
    } else paintTwins();
  }, 90);
}
function togglePause() {
  if (!G || G.over) return;
  G.paused = !G.paused;
  document.getElementById('btn-pause').textContent = G.paused ? '▶' : '⏸';
  if (G.paused) {
    const el = document.createElement('div');
    el.className = 'overlay'; el.id = 'pause-overlay';
    el.innerHTML = `<div class="sheet"><h2>⏸ Paused</h2>
      <div class="sub">The pictures wait, patiently identical.</div>
      <div class="btnrow">
        <button class="act" id="p-resume">Keep looking</button>
        <button class="act alt" id="p-menu">Menu</button>
      </div></div>`;
    document.body.appendChild(el);
    el.querySelector('#p-resume').onclick = () => { el.remove(); togglePause(); };
    el.querySelector('#p-menu').onclick = () => { el.remove(); showMenu(); };
  } else {
    const el = document.getElementById('pause-overlay');
    if (el) el.remove();
  }
}
function endGame(won) {
  if (!G || G.over) return;
  G.over = true;
  stopBlink();
  stopTimer();
  const scene = G.level.scene;
  const timeBonus = won && G.mode !== 'zen' ? Math.round(G.timeLeft) * 4 : 0;
  const perfectBonus = won && G.mistakes === 0 ? 300 : 0;
  const noHintBonus = won && G.hintsUsed === 0 ? 150 : 0;
  const total = G.score + timeBonus + perfectBonus + noHintBonus;
  let stars = 0;
  if (won) {
    stars = 1 + (G.mistakes <= 2 ? 1 : 0) +
      (G.mistakes === 0 && G.hintsUsed === 0 ? 1 : 0);
    save.stats.clears++;
    if (G.mistakes === 0) save.stats.perfect++;
    if (G.hintsUsed === 0) save.stats.noHintClears = (save.stats.noHintClears || 0) + 1;
    save.stats.bestScore = Math.max(save.stats.bestScore, total);
    if (G.mode === 'campaign') {
      save.stars[scene.id] = Math.max(save.stars[scene.id] || 0, stars);
      save.unlocked = Math.max(save.unlocked, Math.min(12, G.sceneIdx + 2));
    }
    persist();
    sfx.win();
  } else {
    sfx.lose();
  }
  paintTwins(); updateStats();
  const foundCount = G.level.diffs.length - remaining();
  const el = document.createElement('div');
  el.className = 'overlay';
  el.innerHTML = `<div class="sheet">
    <h2>${won ? '🎉 Every difference found!' : '⏳ The light ran out'}</h2>
    <div class="sub">${esc(scene.name)} · ${modeLabel()} ·
      ${foundCount} of ${G.level.diffs.length} differences ·
      ${G.mistakes} mistake${G.mistakes === 1 ? '' : 's'} ·
      best streak ×${G.bestStreak}</div>
    ${won ? `<div class="bigstars">${[1, 2, 3].map(i =>
      `<span class="${i <= stars ? 'on' : ''}">★</span>`).join('')}</div>` : ''}
    <div class="tally">
      <div class="row"><span>Finds & streaks</span><b class="pos">${G.score.toLocaleString()}</b></div>
      ${timeBonus ? `<div class="row"><span>Time bonus (${fmtTime(G.timeLeft)} left)</span><b class="pos">+${timeBonus}</b></div>` : ''}
      ${perfectBonus ? `<div class="row"><span>Perfect — no mistakes</span><b class="pos">+${perfectBonus}</b></div>` : ''}
      ${noHintBonus ? `<div class="row"><span>Unaided — no hints</span><b class="pos">+${noHintBonus}</b></div>` : ''}
      ${G.hintsUsed ? `<div class="row"><span>Hints used</span><b class="neg">${G.hintsUsed}</b></div>` : ''}
      <div class="row total"><span>Score</span><span>${total.toLocaleString()}</span></div>
    </div>
    <div class="btnrow">
      ${won && G.mode === 'campaign' && G.sceneIdx < 11
        ? '<button class="act" id="e-next">Next scene ▶</button>' : ''}
      <button class="act ${won ? 'alt' : ''}" id="e-retry">${won ? '↻ Replay' : '↻ Try again'}</button>
      <button class="act alt" id="e-menu">🏠 Menu</button>
    </div></div>`;
  document.body.appendChild(el);
  const next = el.querySelector('#e-next');
  if (next) next.onclick = () => { el.remove(); startGame(G.sceneIdx + 1, 'campaign'); };
  el.querySelector('#e-retry').onclick = () => {
    el.remove();
    startGame(G.sceneIdx, G.mode, (Math.random() * 1e9) | 0,
      G.mode === 'campaign' || G.mode === 'zen' ? undefined : G.level.diffs.length);
  };
  el.querySelector('#e-menu').onclick = () => { el.remove(); showMenu(); };
  checkAchievements();
  window.__shotReady = true;
}

/* ---------------- blink-compare ---------------- */
let blinkTimer = null;
function startBlink() {
  if (!G || G.paused || G.over || G.blink) return;
  G.blink = true;
  G.blinkShowOriginal = true;
  blinkTimer = setInterval(() => {
    if (!G || !G.blink) return;
    G.blinkShowOriginal = !G.blinkShowOriginal;
    paintTwins(); updateBlinkChrome();
  }, 450);
  paintTwins(); updateBlinkChrome();
}
function stopBlink() {
  if (blinkTimer) { clearInterval(blinkTimer); blinkTimer = null; }
  if (!G || !G.blink) return;
  G.blink = false;
  G.blinkShowOriginal = false;
  paintTwins(); updateBlinkChrome();
}
function updateBlinkChrome() {
  const btn = document.getElementById('btn-blink');
  if (btn) btn.classList.toggle('blinking', !!(G && G.blink));
  const label = document.querySelector('#panel-right .plabel');
  if (label) label.textContent = G && G.blink
    ? (G.blinkShowOriginal ? '◀ ORIGINAL · BLINK' : 'TWIN ▶ · BLINK') : 'TWIN ▶';
}

/* ---------------- keyboard ---------------- */
document.addEventListener('keydown', e => {
  if (!G || document.querySelector('.overlay')) {
    if (e.key === 'Escape') {
      const ov = document.querySelector('.overlay');
      if (ov && ov.id !== 'pause-overlay') ov.remove();
    }
    return;
  }
  const step = e.shiftKey ? 36 : 16;
  const c = G.crosshair;
  if (e.key.startsWith('Arrow')) {
    e.preventDefault();
    G.showCross = true;
    if (e.key === 'ArrowLeft') c.x = Math.max(10, c.x - step);
    if (e.key === 'ArrowRight') c.x = Math.min(PW - 10, c.x + step);
    if (e.key === 'ArrowUp') c.y = Math.max(10, c.y - step);
    if (e.key === 'ArrowDown') c.y = Math.min(PH - 10, c.y + step);
    paintTwins();
  } else if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    G.showCross = true;
    guess(c.side, c.x, c.y);
  } else if (e.key === 'Tab') {
    e.preventDefault();
    c.side = c.side === 'left' ? 'right' : 'left';
    G.showCross = true;
    paintTwins();
  } else if (e.key === 'b' || e.key === 'B') { if (!e.repeat) startBlink(); }
  else if (e.key === 'h' || e.key === 'H') useHint();
  else if (e.key === 'l' || e.key === 'L') document.getElementById('btn-lens')?.click();
  else if (e.key === 'p' || e.key === 'P') togglePause();
  else if (e.key === 'm' || e.key === 'M') { save.muted = !save.muted; persist(); refreshHeader(); }
});

document.addEventListener('keyup', e => {
  if (e.key === 'b' || e.key === 'B') stopBlink();
});

/* ---------------- staged screenshots & boot ---------------- */
function stageSave() {
  /* one consistent mid-campaign save behind every staged shot:
     11 scenes cleared, 26/36 stars, 5/12 medals, scene 12 unlocked */
  save.stars = { harbor: 3, bakery: 3, garden: 2, library: 3, market: 2,
    station: 2, beach: 3, farm: 2, observatory: 2, toyshop: 2, winter: 2 };
  save.unlocked = 12;
  save.ach = { first: 1, sharp: 1, streak5: 1, finds50: 1, half: 1 };
  save.stats = Object.assign(save.stats, { finds: 132, bestStreak: 7,
    bestScore: 2140, clears: 11, perfect: 2, noHintClears: 2, hints: 9 });
}
function stageFound(level, n) {
  /* farthest-point picks, so the green rings spread across the picture */
  const picked = [];
  while (picked.length < n) {
    let best = null, bestScore = -1;
    level.diffs.forEach(d => {
      if (picked.includes(d)) return;
      const score = picked.length
        ? Math.min(...picked.map(p => Math.hypot(p.x - d.x, p.y - d.y)))
        : d.x + d.y;
      if (score > bestScore) { bestScore = score; best = d; }
    });
    picked.push(best);
  }
  picked.forEach(d => { d.found = true; });
  return picked;
}
function stageLog(found) {
  return found.map((d, i) => d.detail + '  (+' + (100 + i * 25) + ')');
}
function stageShot(name) {
  stageSave();
  if (name === 'menu') { showMenu(); return; }
  if (name === 'achievements') { showAchievements(); return; }
  if (name === 'market') {
    /* Night Market mid-hunt: 4 of 7 ringed, a warm near-miss still glowing */
    startGame(4, 'campaign', 20261215);
    const found = stageFound(G.level, 4);
    G.score = 550; G.streak = 4; G.bestStreak = 4; G.mistakes = 1;
    G.timeLeft = 92;
    G.log = stageLog(found);
    const hidden = G.level.diffs.find(d => !d.found);
    for (const [dx, dy] of [[74, 0], [-74, 0], [0, 74], [0, -74], [56, 56], [-56, -56]]) {
      const x = hidden.rx + dx, y = hidden.ry + dy;
      if (x < 40 || x > PW - 40 || y < 44 || y > PH - 36) continue;
      const clear = G.level.diffs.every(d =>
        Math.hypot(d.rx - x, d.ry - y) > Math.max(44, d.r + 8));
      if (clear && nearestUnfoundDistance(G.level.diffs, 'right', x, y) < 95) {
        G.wrong = { side: 'right', x, y, at: Date.now(), warm: true };
        break;
      }
    }
    paintTwins(); updateStats();
    window.__shotReady = true;
    return;
  }
  /* cover: the finale itself — Scene 12, 5 of 12 ringed, 7 still hiding,
     the newest find still floating its +200 over the right twin */
  startGame(11, 'campaign', 20261215);
  const found = stageFound(G.level, 5);
  G.score = 750; G.streak = 5; G.bestStreak = 5; G.mistakes = 1;
  G.timeLeft = 108;
  G.log = stageLog(found);
  const last = found[found.length - 1];
  G.floaters = [{ side: 'right', x: last.rx, y: last.ry, text: '+200', at: Date.now() }];
  paintTwins(); updateStats();
  window.__shotReady = true;
}
(function boot() {
  const q = new URLSearchParams(location.search);
  const shot = q.get('shot');
  if (shot) stageShot(shot);
  else showMenu();
})();
