/* TWINLIGHT ATELIER — feel & finish layer.
   Paper grain, a soft vignette and ground shadows give every scene the
   same printed-paper warmth; warm/cold near-miss rings and floating
   score labels answer every click. Grain is one fixed deterministic
   tile, drawn identically on both twins, so it can never fake a
   difference where the pictures agree. */
'use strict';

/* ---- paper grain: a seeded speckle tile, identical on both panels ---- */
let grainTile = null;
function paperGrainTexture(ctx, w, h) {
  if (!grainTile) {
    grainTile = document.createElement('canvas');
    grainTile.width = grainTile.height = 180;
    const g = grainTile.getContext('2d');
    const rng = mulberry(20261215);
    for (let i = 0; i < 2600; i++) {
      const x = rng() * 180, y = rng() * 180, r = .5 + rng() * 1.1;
      g.fillStyle = rng() > .5 ? 'rgba(120,90,40,.10)' : 'rgba(255,255,255,.12)';
      g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
    }
    for (let i = 0; i < 130; i++) { /* faint paper fibres */
      const x = rng() * 180, y = rng() * 180, a = rng() * Math.PI;
      g.strokeStyle = 'rgba(120,90,40,.07)'; g.lineWidth = 1;
      g.beginPath(); g.moveTo(x, y);
      g.lineTo(x + Math.cos(a) * 7, y + Math.sin(a) * 7); g.stroke();
    }
  }
  ctx.save();
  ctx.fillStyle = ctx.createPattern(grainTile, 'repeat');
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
}

/* ---- soft vignette: darkens the corners, identical on both panels ---- */
function vignetteOverlay(ctx, w, h) {
  const grad = ctx.createRadialGradient(w / 2, h / 2, h * .42, w / 2, h / 2, w * .72);
  grad.addColorStop(0, 'rgba(60,40,10,0)');
  grad.addColorStop(1, 'rgba(60,40,10,.20)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);
}

/* ---- ground shadow: grounds each object so scenes stop floating ---- */
const SKY_KINDS = ['sun', 'moon', 'cloud', 'star', 'bird', 'balloon', 'kite',
  'wave', 'bee', 'butterfly', 'planet', 'rocket'];
function objectGroundShadow(ctx, o) {
  if (SKY_KINDS.includes(o.k) || o.s < 30) return;
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(o.x + o.s * .05, o.y + o.s * .5, o.s * .38, o.s * .1, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(50,35,15,.18)';
  ctx.fill();
  ctx.restore();
}

/* ---- warm near-miss: an amber ring when a wrong click lands close ---- */
function warmNearMissRing(ctx, x, y, ageMs) {
  const pulse = 30 + Math.sin(ageMs / 130) * 4;
  ctx.save();
  ctx.beginPath(); ctx.arc(x, y, pulse, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(233,140,20,.95)'; ctx.lineWidth = 5; ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, pulse + 9, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(233,161,59,.5)'; ctx.lineWidth = 3; ctx.stroke();
  ctx.font = '900 15px Georgia, serif';
  const label = 'WARM';
  const tw = ctx.measureText(label).width + 18;
  const lx = Math.max(6, Math.min(PW - tw - 6, x - tw / 2));
  const ly = Math.max(6, y - pulse - 34);
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(lx, ly, tw, 24, 12); else ctx.rect(lx, ly, tw, 24);
  ctx.fillStyle = '#e98c14'; ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#fffaf0'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(label, lx + tw / 2, ly + 13);
  ctx.restore();
}

/* ---- floating score label: +points drifts up from a fresh find ---- */
function floatingScoreLabel(ctx, x, y, text, ageMs) {
  const life = 1600;
  if (ageMs < 0 || ageMs > life) return;
  const t = ageMs / life;
  const rise = 46 * (1 - Math.pow(1 - t, 2));
  const alpha = t < .65 ? 1 : 1 - (t - .65) / .35;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = '900 24px Georgia, serif';
  const tw = ctx.measureText(text).width + 24;
  const lx = Math.max(6, Math.min(PW - tw - 6, x - tw / 2));
  const ly = Math.max(6, y - 58 - rise);
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(lx, ly, tw, 34, 17); else ctx.rect(lx, ly, tw, 34);
  ctx.fillStyle = '#2e9e5b'; ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.fillStyle = '#fffaf0'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, lx + tw / 2, ly + 18);
  ctx.restore();
}

/* Distance from a click to the nearest still-hidden difference. */
function nearestUnfoundDistance(diffs, side, x, y) {
  let best = Infinity;
  diffs.forEach(d => {
    if (d.found) return;
    const dx = (side === 'left' ? d.x : d.rx) - x;
    const dy = (side === 'left' ? d.y : d.ry) - y;
    best = Math.min(best, Math.hypot(dx, dy));
  });
  return best;
}
