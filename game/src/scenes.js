/* TWINLIGHT ATELIER — twelve hand-composed scenes.
   Each scene paints a backdrop, then places 38–60 inked objects.
   Placement is seeded, so a replay shuffles the small scatter while
   the hero pieces stay composed. Panel space is 600 × 470. */
'use strict';
const PW = 600, PH = 470;
function mulberry(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
const PAL = {
  red: '#d93a2b', coral: '#e4572e', orange: '#e98a2b', gold: '#e9a13b',
  yellow: '#f2c14e', cream: '#fdf3d8', green: '#43a45c', deep: '#2e7d46',
  teal: '#0e7c86', sky: '#4aa3c7', blue: '#3a6ea5', violet: '#7c5cbf',
  pink: '#e87aa1', rose: '#d95d7b', brown: '#8a5a33', white: '#fffaf0',
};
function O(k, x, y, s, c, label, c2) {
  return { k, x, y, s, c, c2, label: label || ('the ' + k), flip: false, rot: 0 };
}
function scatter(rng, list, kind, n, x0, x1, y0, y1, s0, s1, cols, label) {
  for (let i = 0; i < n; i++) {
    list.push(O(kind, x0 + rng() * (x1 - x0), y0 + rng() * (y1 - y0),
      s0 + rng() * (s1 - s0), cols[Math.floor(rng() * cols.length)], label));
  }
}
function flowerRow(rng, list, y, n, cols) {
  for (let i = 0; i < n; i++) {
    const x = 36 + i * (528 / Math.max(1, n - 1)) + (rng() - .5) * 22;
    list.push(O('flower', x, y + (rng() - .5) * 16, 34 + rng() * 14,
      cols[i % cols.length], 'a garden flower', PAL.yellow));
  }
}
function bookRows(rng, list, shelves) {
  const cols = [PAL.red, PAL.teal, PAL.gold, PAL.violet, PAL.green, PAL.blue, PAL.rose, PAL.orange];
  shelves.forEach(([x0, y, n]) => {
    for (let i = 0; i < n; i++) {
      list.push(O('book', x0 + i * 34 + (rng() - .5) * 4, y, 58 + rng() * 10,
        cols[Math.floor(rng() * cols.length)], 'a library book'));
    }
  });
}
function bunting(ctx, y, cols) {
  ctx.beginPath(); ctx.moveTo(-10, y);
  ctx.quadraticCurveTo(PW / 2, y + 64, PW + 10, y);
  ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.stroke();
  for (let i = 0; i < 13; i++) {
    const t = (i + .5) / 13;
    const x = -10 + t * (PW + 20);
    const yy = y + 2 * (1 - t) * t * 64;
    P(ctx, [[x - 15, yy], [x + 15, yy], [x, yy + 34]], cols[i % cols.length], 1.8);
  }
}
function hills(ctx, colA, colB, y) {
  ctx.beginPath(); ctx.moveTo(0, y);
  ctx.quadraticCurveTo(150, y - 74, 310, y - 18);
  ctx.quadraticCurveTo(470, y - 84, PW, y - 26);
  ctx.lineTo(PW, PH); ctx.lineTo(0, PH); ctx.closePath();
  ctx.fillStyle = colA; ctx.fill();
  ctx.beginPath(); ctx.moveTo(0, y + 44);
  ctx.quadraticCurveTo(200, y - 6, 400, y + 30);
  ctx.quadraticCurveTo(520, y + 52, PW, y + 34);
  ctx.lineTo(PW, PH); ctx.lineTo(0, PH); ctx.closePath();
  ctx.fillStyle = colB; ctx.fill();
}
function floorBoards(ctx, col, y) {
  ctx.fillStyle = col; ctx.fillRect(0, y, PW, PH - y);
  ctx.strokeStyle = 'rgba(38,48,63,.28)'; ctx.lineWidth = 2;
  for (let x = 30; x < PW; x += 62) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 26, PH); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(PW, y);
  ctx.strokeStyle = INK; ctx.lineWidth = 2.6; ctx.stroke();
}
function shelf(ctx, x, y, w) {
  R(ctx, x, y, w, 12, '#8a5a33', 3, 2.4);
  P(ctx, [[x + 12, y + 12], [x + 30, y + 12], [x + 12, y + 34]], '#6f4525', 1.8);
  P(ctx, [[x + w - 12, y + 12], [x + w - 30, y + 12], [x + w - 12, y + 34]], '#6f4525', 1.8);
}

const SCENES = [
  {
    id: 'harbor', name: 'Harbor Morning', sub: 'sails, gulls & a striped lighthouse',
    sky: ['#a8dcf0', '#e8f6e9'], diffs: 5, time: 150,
    back(ctx) {
      hills(ctx, '#8fd0a8', '#5fb878', 300);
      ctx.fillStyle = '#3f9db8'; ctx.fillRect(0, 330, PW, PH - 330);
      ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(0, 330, PW, 8);
      ctx.fillStyle = '#e8d8ae'; ctx.fillRect(0, 322, PW, 12);
    },
    build(rng) {
      const a = [];
      a.push(O('sun', 82, 76, 92, PAL.yellow, 'the smiling sun'));
      a.push(O('cloud', 250, 64, 96, PAL.white, 'a puffy cloud'));
      a.push(O('cloud', 468, 96, 78, PAL.white, 'a small cloud'));
      a.push(O('lighthouse', 520, 252, 128, PAL.red, 'the lighthouse'));
      a.push(O('boat', 180, 356, 150, PAL.red, 'the red sailboat', PAL.cream));
      a.push(O('boat', 392, 392, 104, PAL.teal, 'the teal sailboat', PAL.white));
      a.push(O('house', 96, 262, 104, PAL.coral, 'the harbour cottage', PAL.cream));
      a.push(O('house', 238, 278, 84, PAL.teal, 'the teal-roof cottage', '#fff6e0'));
      a.push(O('tree', 338, 272, 92, PAL.green, 'the apple tree'));
      a.push(O('bird', 330, 120, 52, PAL.sky, 'a blue gull'));
      a.push(O('bird', 420, 160, 44, PAL.white, 'a white gull'));
      a.push(O('bird', 150, 150, 42, PAL.rose, 'a rosy gull'));
      a.push(O('lamp', 452, 300, 74, PAL.gold, 'the harbour lamp'));
      a.push(O('bench', 300, 322, 82, PAL.brown, 'the harbour bench'));
      a.push(O('cat', 420, 322, 52, PAL.orange, 'the harbour cat'));
      a.push(O('fish', 96, 428, 62, PAL.orange, 'an orange fish'));
      a.push(O('fish', 300, 442, 54, PAL.violet, 'a violet fish'));
      a.push(O('fish', 508, 436, 58, PAL.gold, 'a golden fish'));
      scatter(rng, a, 'wave', 7, 50, 550, 352, 448, 52, 78, [PAL.white, '#bfe9f2'], 'a wave');
      flowerRow(rng, a, 316, 7, [PAL.rose, PAL.yellow, PAL.violet]);
      return a;
    },
  },
  {
    id: 'bakery', name: 'The Bakery Window', sub: 'cakes, croissants & one sleepy cat',
    sky: ['#fdeeda', '#fbe3c2'], diffs: 6, time: 150,
    back(ctx) {
      ctx.fillStyle = '#f7d9b0'; ctx.fillRect(0, 0, PW, 120);
      for (let i = 0; i < 10; i++) {
        P(ctx, [[i * 62, 0], [i * 62 + 62, 0], [i * 62 + 52, 74], [i * 62 + 10, 74]],
          i % 2 ? '#d93a2b' : '#fff6e0', 1.6);
      }
      floorBoards(ctx, '#d9a86c', 392);
      shelf(ctx, 36, 196, 528); shelf(ctx, 36, 318, 528);
    },
    build(rng) {
      const a = [];
      a.push(O('sign', 300, 118, 96, PAL.red, 'the bakery sign'));
      a[a.length - 1].glyph = '✿';
      a.push(O('cake', 118, 140, 108, PAL.rose, 'the pink layer cake'));
      a.push(O('cake', 300, 146, 92, PAL.teal, 'the teal cake'));
      a.push(O('bread', 472, 156, 104, '#d99a4e', 'the crusty loaf'));
      a.push(O('teapot', 96, 262, 92, PAL.violet, 'the violet teapot', PAL.yellow));
      a.push(O('cup', 214, 268, 76, PAL.red, 'the red teacup'));
      a.push(O('cup', 322, 268, 76, PAL.teal, 'the teal teacup'));
      a.push(O('jar', 438, 256, 84, PAL.gold, 'the biscuit jar', PAL.coral));
      a.push(O('jar', 532, 262, 72, PAL.rose, 'the jam jar', PAL.rose));
      a.push(O('bread', 150, 366, 88, '#e0aa5e', 'a round loaf'));
      a.push(O('cake', 308, 360, 84, PAL.gold, 'the honey cake'));
      a.push(O('apple', 440, 362, 64, PAL.red, 'a shiny apple'));
      a.push(O('apple', 512, 366, 58, PAL.green, 'a green apple'));
      a.push(O('cat', 66, 398, 66, '#5a6b7d', 'the bakery cat'));
      a.push(O('clock', 540, 108, 72, PAL.teal, 'the bakery clock'));
      a.push(O('window', 70, 116, 76, PAL.sky, 'the round window'));
      scatter(rng, a, 'flower', 6, 60, 540, 410, 448, 30, 42, [PAL.rose, PAL.yellow], 'a counter flower');
      scatter(rng, a, 'star', 6, 40, 560, 330, 384, 20, 32, [PAL.gold, PAL.rose], 'a paper star');
      return a;
    },
  },
  {
    id: 'garden', name: 'Garden Party', sub: 'bees, butterflies & a very proud frog',
    sky: ['#b5e3f2', '#eef9e4'], diffs: 6, time: 145,
    back(ctx) {
      hills(ctx, '#9ad67e', '#6fbf5e', 286);
      bunting(ctx, 18, [PAL.red, PAL.gold, PAL.teal, PAL.rose, PAL.violet]);
    },
    build(rng) {
      const a = [];
      a.push(O('sun', 528, 78, 84, PAL.yellow, 'the garden sun'));
      a.push(O('cloud', 130, 84, 88, PAL.white, 'a garden cloud'));
      a.push(O('tree', 96, 252, 150, PAL.green, 'the big apple tree'));
      a.push(O('tree', 508, 262, 122, PAL.deep, 'the shady tree'));
      a.push(O('bench', 300, 356, 118, PAL.brown, 'the garden bench'));
      a.push(O('cat', 300, 300, 62, PAL.white, 'the bench cat'));
      a.push(O('frog', 452, 412, 76, PAL.green, 'the proud frog'));
      a.push(O('mushroom', 168, 408, 72, PAL.red, 'a spotted mushroom'));
      a.push(O('mushroom', 224, 428, 52, PAL.violet, 'a violet mushroom'));
      a.push(O('butterfly', 238, 150, 66, PAL.violet, 'a violet butterfly'));
      a.push(O('butterfly', 392, 196, 56, PAL.coral, 'an orange butterfly'));
      a.push(O('bee', 330, 110, 56, PAL.yellow, 'a busy bee'));
      a.push(O('bee', 176, 210, 48, PAL.yellow, 'a little bee'));
      a.push(O('balloon', 430, 120, 76, PAL.rose, 'a pink balloon'));
      a.push(O('balloon', 478, 168, 62, PAL.teal, 'a teal balloon'));
      a.push(O('bird', 300, 196, 52, PAL.red, 'a red robin'));
      a.push(O('teapot', 376, 398, 70, PAL.rose, 'the picnic teapot', PAL.yellow));
      a.push(O('cup', 330, 420, 56, PAL.sky, 'a picnic cup'));
      flowerRow(rng, a, 442, 11, [PAL.rose, PAL.yellow, PAL.violet, PAL.coral, PAL.white]);
      scatter(rng, a, 'flower', 6, 60, 540, 330, 400, 30, 44, [PAL.rose, PAL.gold], 'a garden flower');
      return a;
    },
  },
  {
    id: 'library', name: 'The Old Library', sub: 'a hundred books & one wide-awake owl',
    sky: ['#f3e2c2', '#eed9b4'], diffs: 7, time: 150,
    back(ctx) {
      floorBoards(ctx, '#b07a45', 404);
      shelf(ctx, 28, 150, 544); shelf(ctx, 28, 262, 544); shelf(ctx, 28, 374, 380);
      R(ctx, 452, 36, 118, 150, '#8a5a33', 6, 2.6);
      R(ctx, 464, 48, 94, 126, '#2c4a73', 3, 2);
    },
    build(rng) {
      const a = [];
      bookRows(rng, a, [[52, 112, 11], [52, 224, 11], [52, 336, 7]]);
      a.push(O('owl', 511, 112, 92, PAL.brown, 'the library owl'));
      a.push(O('planet', 492, 330, 96, PAL.teal, 'the brass globe', PAL.gold));
      a.push(O('candle', 452, 338, 72, PAL.cream, 'a library candle'));
      a.push(O('clock', 92, 66, 78, PAL.red, 'the library clock'));
      a.push(O('lamp', 196, 66, 80, PAL.green, 'the reading lamp'));
      a.push(O('key', 316, 66, 76, PAL.gold, 'the golden key'));
      a.push(O('gem', 404, 66, 62, PAL.violet, 'a violet gem'));
      a.push(O('chair', 470, 424, 84, PAL.brown, 'the reading chair', PAL.rose));
      a.push(O('cat', 330, 428, 60, '#3c4656', 'the library cat'));
      a.push(O('cup', 256, 436, 56, PAL.violet, 'a forgotten teacup'));
      a.push(O('book', 120, 428, 72, PAL.red, 'a fallen red book'));
      a.push(O('book', 176, 432, 64, PAL.teal, 'a fallen teal book'));
      return a;
    },
  },
  {
    id: 'market', name: 'Night Market', sub: 'lanterns, gems & a guitar for sale',
    sky: ['#5a6fb0', '#c97b8a'], diffs: 7, time: 145,
    back(ctx) {
      hills(ctx, '#7a5f8f', '#5d4a73', 330);
      ctx.fillStyle = '#4a3b5e'; ctx.fillRect(0, 396, PW, PH - 396);
      bunting(ctx, 30, [PAL.gold, PAL.rose, PAL.teal, PAL.coral]);
      E(ctx, 300, 450, 252, 18, '#5d4a73', 2);
      E(ctx, 300, 450, 196, 12, '#7a5f8f', 1.5);
      R(ctx, 8, 404, 58, 42, '#6f4525', 3, 2.2);
      L(ctx, 8, 425, 66, 425, '#4a2f18', 3);
      R(ctx, 534, 404, 58, 42, '#6f4525', 3, 2.2);
      L(ctx, 534, 425, 592, 425, '#4a2f18', 3);
      for (let i = 0; i < 3; i++) {
        const x = 24 + i * 196;
        P(ctx, [[x, 238], [x + 88, 196], [x + 176, 238]], i % 2 ? PAL.teal : PAL.red, 2.4);
        R(ctx, x + 10, 238, 156, 162, '#f7e8c8', 4, 2.4);
        R(ctx, x + 10, 368, 156, 32, '#8a5a33', 3, 2.2);
      }
    },
    build(rng) {
      const a = [];
      a.push(O('moon', 536, 70, 80, '#f7d154', 'the market moon'));
      scatter(rng, a, 'star', 9, 30, 520, 26, 150, 22, 38, [PAL.yellow, PAL.white], 'a market star');
      a.push(O('lamp', 112, 300, 84, PAL.coral, 'an orange lantern'));
      a.push(O('lamp', 308, 300, 84, PAL.gold, 'a golden lantern'));
      a.push(O('lamp', 500, 300, 84, PAL.rose, 'a pink lantern'));
      a.push(O('gem', 64, 356, 56, PAL.teal, 'a teal gem'));
      a.push(O('gem', 160, 356, 52, PAL.violet, 'a violet gem'));
      a.push(O('hat', 258, 352, 72, PAL.violet, 'a violet hat', PAL.gold));
      a.push(O('shoe', 356, 356, 78, PAL.red, 'a red shoe'));
      a.push(O('guitar', 462, 330, 104, PAL.coral, 'the market guitar'));
      a.push(O('drum', 540, 362, 72, PAL.teal, 'a market drum'));
      a.push(O('jar', 210, 150, 68, PAL.gold, 'a spice jar', PAL.coral));
      a.push(O('sign', 400, 140, 88, PAL.teal, 'the market sign'));
      a[a.length - 1].glyph = '☾';
      a.push(O('cat', 96, 430, 58, PAL.white, 'the market cat'));
      a.push(O('balloon', 180, 424, 64, PAL.gold, 'a golden balloon'));
      a.push(O('apple', 300, 432, 56, PAL.red, 'a market apple'));
      a.push(O('pumpkin', 420, 430, 72, PAL.orange, 'a market pumpkin'));
      a.push(O('bird', 520, 430, 52, PAL.sky, 'a market bird'));
      return a;
    },
  },
  {
    id: 'station', name: 'The Little Station', sub: 'one train, one clock, no hurry at all',
    sky: ['#a8dcf0', '#fdeed3'], diffs: 8, time: 150,
    back(ctx) {
      hills(ctx, '#a5d68f', '#7cc46a', 300);
      ctx.fillStyle = '#cbb98f'; ctx.fillRect(0, 356, PW, 54);
      ctx.fillStyle = '#8a7a5c'; ctx.fillRect(0, 410, PW, PH - 410);
      L(ctx, 0, 428, PW, 428, '#5a4a36', 5); L(ctx, 0, 452, PW, 452, '#5a4a36', 5);
      for (let x = 16; x < PW; x += 44) L(ctx, x, 420, x, 460, '#6f5a40', 7);
    },
    build(rng) {
      const a = [];
      a.push(O('sun', 70, 70, 80, PAL.yellow, 'the station sun'));
      a.push(O('cloud', 300, 62, 92, PAL.white, 'a station cloud'));
      a.push(O('tower', 512, 210, 150, PAL.red, 'the clock tower', PAL.cream));
      a.push(O('house', 110, 258, 118, PAL.teal, 'the station house', '#fff6e0'));
      a.push(O('train', 268, 372, 190, PAL.red, 'the little red train'));
      a.push(O('sign', 392, 250, 92, PAL.teal, 'the station sign'));
      a[a.length - 1].glyph = '✦';
      a.push(O('bench', 150, 352, 96, PAL.brown, 'the platform bench'));
      a.push(O('lamp', 452, 320, 88, PAL.gold, 'the platform lamp'));
      a.push(O('lamp', 52, 320, 80, PAL.coral, 'a platform lantern'));
      a.push(O('cat', 452, 388, 58, PAL.orange, 'the station cat'));
      a.push(O('bird', 210, 140, 50, PAL.sky, 'a station bird'));
      a.push(O('bird', 420, 120, 46, PAL.rose, 'a rosy station bird'));
      a.push(O('jar', 330, 352, 62, PAL.violet, 'a traveller’s jar', PAL.gold));
      a.push(O('hat', 540, 380, 66, PAL.blue, 'a traveller’s hat', PAL.yellow));
      a.push(O('tree', 330, 262, 96, PAL.green, 'the platform tree'));
      flowerRow(rng, a, 404, 8, [PAL.rose, PAL.yellow, PAL.white]);
      scatter(rng, a, 'flower', 5, 40, 560, 300, 340, 28, 40, [PAL.gold, PAL.rose], 'a platform flower');
      return a;
    },
  },
  {
    id: 'beach', name: 'Beach Day', sub: 'umbrellas, shells & a runaway kite',
    sky: ['#9fdcf2', '#fff3d6'], diffs: 8, time: 145,
    back(ctx) {
      ctx.fillStyle = '#3f9db8'; ctx.fillRect(0, 252, PW, 118);
      ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.fillRect(0, 252, PW, 7);
      ctx.fillStyle = '#f2ddab'; ctx.fillRect(0, 370, PW, PH - 370);
      ctx.beginPath(); ctx.moveTo(0, 370);
      ctx.quadraticCurveTo(200, 352, 400, 368);
      ctx.quadraticCurveTo(520, 378, PW, 366);
      ctx.lineTo(PW, PH); ctx.lineTo(0, PH); ctx.closePath();
      ctx.fillStyle = '#f7e6bc'; ctx.fill();
    },
    build(rng) {
      const a = [];
      a.push(O('sun', 84, 78, 96, PAL.yellow, 'the beach sun'));
      a.push(O('cloud', 330, 66, 92, PAL.white, 'a beach cloud'));
      a.push(O('kite', 478, 118, 96, PAL.rose, 'the runaway kite'));
      a.push(O('boat', 150, 292, 122, PAL.violet, 'the violet boat', PAL.white));
      a.push(O('boat', 452, 316, 92, PAL.coral, 'the coral boat', PAL.cream));
      a.push(O('umbrella', 150, 402, 122, PAL.red, 'the red beach umbrella'));
      a.push(O('umbrella', 420, 410, 104, PAL.teal, 'the teal beach umbrella'));
      a.push(O('cat', 268, 428, 60, PAL.white, 'the beach cat'));
      a.push(O('bird', 270, 150, 52, PAL.white, 'a beach gull'));
      a.push(O('bird', 360, 196, 44, PAL.sky, 'a blue beach gull'));
      a.push(O('shell', 330, 440, 60, PAL.rose, 'a pink shell'));
      a.push(O('shell', 520, 442, 54, PAL.gold, 'a golden shell'));
      a.push(O('shell', 64, 448, 50, PAL.violet, 'a violet shell'));
      a.push(O('fish', 300, 300, 60, PAL.orange, 'a jumping fish'));
      a.push(O('balloon', 556, 220, 64, PAL.gold, 'a beach balloon'));
      a.push(O('hat', 246, 384, 64, PAL.yellow, 'a sun hat', PAL.rose));
      scatter(rng, a, 'wave', 7, 40, 560, 272, 356, 50, 76, [PAL.white, '#bfe9f2'], 'a wave');
      scatter(rng, a, 'star', 5, 40, 560, 396, 452, 26, 40, [PAL.coral, PAL.gold], 'a starfish');
      return a;
    },
  },
  {
    id: 'farm', name: 'Farm Fair', sub: 'a ferris wheel over the pumpkin patch',
    sky: ['#b5e3f2', '#fdf0d0'], diffs: 9, time: 150,
    back(ctx) {
      hills(ctx, '#a5d68f', '#79bd63', 310);
      ctx.strokeStyle = '#a97c50'; ctx.lineWidth = 5;
      L(ctx, 0, 352, PW, 352, '#a97c50', 5); L(ctx, 0, 378, PW, 378, '#a97c50', 5);
      for (let x = 24; x < PW; x += 58) L(ctx, x, 336, x, 394, '#8a5a33', 7);
      bunting(ctx, 16, [PAL.red, PAL.gold, PAL.teal, PAL.rose]);
    },
    build(rng) {
      const a = [];
      a.push(O('sun', 66, 84, 80, PAL.yellow, 'the fair sun'));
      a.push(O('ferris', 452, 208, 210, PAL.red, 'the ferris wheel'));
      a.push(O('house', 128, 262, 140, PAL.red, 'the red barn', '#f7e8c8'));
      a.push(O('tree', 282, 270, 118, PAL.green, 'the orchard tree'));
      a.push(O('tent', 356, 372, 110, PAL.teal, 'the fair tent'));
      a.push(O('pumpkin', 96, 428, 80, PAL.orange, 'a big pumpkin'));
      a.push(O('pumpkin', 186, 442, 62, PAL.gold, 'a golden pumpkin'));
      a.push(O('apple', 268, 436, 58, PAL.red, 'a fair apple'));
      a.push(O('apple', 520, 436, 60, PAL.green, 'a green fair apple'));
      a.push(O('bird', 210, 130, 52, PAL.red, 'a fair robin'));
      a.push(O('balloon', 300, 110, 72, PAL.violet, 'a violet balloon'));
      a.push(O('balloon', 348, 152, 58, PAL.gold, 'a golden balloon'));
      a.push(O('cat', 452, 436, 58, PAL.orange, 'the farm cat'));
      a.push(O('sign', 560, 330, 76, PAL.red, 'the fair sign'));
      a[a.length - 1].glyph = '✿';
      a.push(O('mushroom', 40, 444, 52, PAL.red, 'a fair mushroom'));
      flowerRow(rng, a, 404, 9, [PAL.rose, PAL.yellow, PAL.white, PAL.violet]);
      scatter(rng, a, 'flower', 7, 40, 560, 316, 380, 28, 42, [PAL.rose, PAL.gold, PAL.white], 'a fair flower');
      return a;
    },
  },
  {
    id: 'observatory', name: 'The Observatory', sub: 'a rocket, a ringed planet & patient stars',
    sky: ['#33477e', '#6a7fb8'], diffs: 9, time: 150,
    back(ctx) {
      hills(ctx, '#4a5f8f', '#3a4c73', 350);
      R(ctx, 66, 286, 190, 120, '#e8dfc8', 8, 2.6);
      ctx.beginPath(); ctx.arc(161, 288, 96, Math.PI, 0); ctx.closePath();
      ctx.fillStyle = '#0e7c86'; ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 2.6; ctx.stroke();
      R(ctx, 196, 196, 26, 96, '#26303f', 6, 2);
      ctx.save(); ctx.translate(209, 196); ctx.rotate(-.7);
      R(ctx, -13, -104, 26, 110, '#e9a13b', 8, 2.4); ctx.restore();
    },
    build(rng) {
      const a = [];
      a.push(O('moon', 92, 84, 92, '#f7d154', 'the crescent moon'));
      a.push(O('planet', 430, 118, 140, PAL.violet, 'the ringed planet', PAL.gold));
      a.push(O('rocket', 300, 210, 150, PAL.white, 'the little rocket', PAL.red));
      scatter(rng, a, 'star', 14, 26, 574, 24, 300, 20, 42, [PAL.yellow, PAL.white, PAL.rose], 'a star');
      a.push(O('owl', 150, 360, 76, PAL.brown, 'the observatory owl'));
      a.push(O('lamp', 330, 392, 84, PAL.gold, 'the observatory lamp'));
      a.push(O('pine', 452, 386, 110, '#2e6b4f', 'a dark pine'));
      a.push(O('pine', 536, 400, 88, '#35795a', 'a small pine'));
      a.push(O('cat', 250, 428, 58, '#3c4656', 'the observatory cat'));
      a.push(O('clock', 540, 250, 70, PAL.teal, 'the star clock'));
      a.push(O('gem', 84, 436, 56, PAL.teal, 'a fallen star-gem'));
      a.push(O('book', 396, 438, 64, PAL.violet, 'a star atlas'));
      a.push(O('candle', 500, 444, 58, PAL.cream, 'an observatory candle'));
      return a;
    },
  },
  {
    id: 'toyshop', name: 'The Toy Shop', sub: 'drums, kites & everything that rattles',
    sky: ['#fdeeda', '#fbe3c2'], diffs: 10, time: 155,
    back(ctx) {
      floorBoards(ctx, '#d9a86c', 398);
      shelf(ctx, 30, 188, 540); shelf(ctx, 30, 316, 540);
      bunting(ctx, 8, [PAL.red, PAL.teal, PAL.gold, PAL.rose, PAL.violet]);
    },
    build(rng) {
      const a = [];
      a.push(O('sign', 300, 96, 92, PAL.violet, 'the toy shop sign'));
      a[a.length - 1].glyph = '★';
      a.push(O('drum', 100, 130, 92, PAL.red, 'a red drum'));
      a.push(O('guitar', 212, 118, 108, PAL.teal, 'a teal guitar'));
      a.push(O('kite', 330, 116, 92, PAL.gold, 'a golden kite'));
      a.push(O('balloon', 448, 112, 80, PAL.rose, 'a pink balloon'));
      a.push(O('hat', 540, 140, 76, PAL.green, 'a green party hat', PAL.yellow));
      a.push(O('shoe', 96, 272, 92, PAL.blue, 'a blue shoe'));
      a.push(O('rocket', 216, 248, 108, PAL.white, 'a toy rocket', PAL.teal));
      a.push(O('cat', 330, 268, 76, PAL.orange, 'the toy shop cat'));
      a.push(O('book', 436, 258, 84, PAL.violet, 'a story book'));
      a.push(O('clock', 536, 262, 78, PAL.red, 'the toy clock'));
      a.push(O('train', 140, 382, 150, PAL.teal, 'the toy train'));
      a.push(O('cake', 330, 372, 84, PAL.rose, 'a toy cake'));
      a.push(O('gem', 448, 380, 66, PAL.teal, 'a toy gem'));
      a.push(O('key', 536, 386, 78, PAL.gold, 'the wind-up key'));
      a.push(O('bird', 66, 436, 54, PAL.sky, 'a wind-up bird'));
      a.push(O('apple', 262, 440, 54, PAL.red, 'a wooden apple'));
      a.push(O('frog', 420, 442, 62, PAL.green, 'a toy frog'));
      scatter(rng, a, 'star', 8, 40, 560, 40, 90, 20, 34, [PAL.gold, PAL.rose], 'a paper star');
      scatter(rng, a, 'flower', 5, 40, 560, 408, 452, 28, 40, [PAL.rose, PAL.yellow], 'a shop flower');
      return a;
    },
  },
  {
    id: 'winter', name: 'Winter Village', sub: 'snowmen, lamplight & very cold toes',
    sky: ['#7fa8cf', '#d9ecf7'], diffs: 10, time: 155,
    back(ctx) {
      hills(ctx, '#eaf4fb', '#ffffff', 320);
      ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 402, PW, PH - 402);
    },
    build(rng) {
      const a = [];
      a.push(O('moon', 534, 72, 82, '#f7d154', 'the winter moon'));
      scatter(rng, a, 'star', 10, 26, 500, 22, 170, 18, 34, [PAL.white, PAL.yellow], 'a winter star');
      a.push(O('house', 110, 282, 128, PAL.red, 'the red winter cottage', '#fff6e0'));
      a.push(O('house', 300, 296, 104, PAL.teal, 'the teal winter cottage', '#fff6e0'));
      a.push(O('tower', 478, 256, 138, PAL.violet, 'the winter tower', '#f3e5c3'));
      a.push(O('snowman', 196, 398, 118, INK, 'the tall snowman', PAL.red));
      a.push(O('snowman', 402, 420, 88, PAL.teal, 'the small snowman', PAL.teal));
      a.push(O('pine', 52, 392, 108, '#2e6b4f', 'a snowy pine'));
      a.push(O('pine', 548, 404, 96, '#35795a', 'a small snowy pine'));
      a.push(O('lamp', 316, 392, 84, PAL.gold, 'the winter lamp'));
      a.push(O('bird', 210, 140, 50, PAL.red, 'a winter robin'));
      a.push(O('bird', 392, 110, 44, PAL.sky, 'a winter bluebird'));
      a.push(O('cat', 104, 440, 56, '#5a6b7d', 'the winter cat'));
      a.push(O('candle', 500, 446, 58, PAL.cream, 'a winter candle'));
      a.push(O('hat', 262, 446, 60, PAL.rose, 'a lost woolly hat', PAL.white));
      scatter(rng, a, 'star', 8, 30, 570, 330, 452, 16, 28, [PAL.white, '#bfe3ee'], 'a snowflake');
      return a;
    },
  },
  {
    id: 'atelier', name: 'The Twinlight Atelier', sub: 'the finale — every trick in one room',
    sky: ['#f7ead0', '#f3dcb8'], diffs: 12, time: 170,
    back(ctx) {
      /* wallpaper stripes, wainscot and a rug fill the wall and floor;
         painted identically on both twins, behind every object */
      ctx.fillStyle = 'rgba(138,90,51,.08)';
      for (let x = 14; x < PW; x += 38) ctx.fillRect(x, 0, 17, 400);
      ctx.fillStyle = '#e8c896'; ctx.fillRect(0, 334, PW, 66);
      L(ctx, 0, 334, PW, 334, '#8a5a33', 4);
      ctx.strokeStyle = 'rgba(138,90,51,.45)'; ctx.lineWidth = 2;
      for (let x = 38; x < PW; x += 76) { ctx.beginPath(); ctx.moveTo(x, 342); ctx.lineTo(x, 394); ctx.stroke(); }
      floorBoards(ctx, '#c99a63', 400);
      E(ctx, 300, 443, 242, 24, '#b8543f', 2.2);
      E(ctx, 300, 443, 192, 16, '#d98a5f', 1.6);
      E(ctx, 300, 443, 128, 9, '#e9c46a', 1.4);
      bunting(ctx, 0, [PAL.red, PAL.teal, PAL.gold, PAL.rose, PAL.violet]);
      R(ctx, 326, 36, 56, 68, '#fffaf0', 4, 2.4);
      C(ctx, 354, 60, 13, PAL.rose, 1.8);
      P(ctx, [[332, 98], [354, 72], [376, 98]], '#6fbf5e', 1.8);
      R(ctx, 150, 214, 46, 56, '#fffaf0', 4, 2.2);
      C(ctx, 173, 236, 11, PAL.gold, 1.8);
      P(ctx, [[156, 264], [173, 244], [190, 264]], PAL.teal, 1.6);
      shelf(ctx, 28, 196, 330); shelf(ctx, 392, 196, 180);
      R(ctx, 392, 40, 180, 140, '#8a5a33', 6, 2.6);
      R(ctx, 404, 52, 156, 116, '#a8dcf0', 3, 2);
      C(ctx, 448, 92, 24, PAL.yellow, 2);
      E(ctx, 520, 84, 34, 16, PAL.white, 1.8);
      P(ctx, [[404, 168], [470, 112], [530, 168]], '#6fbf5e', 2);
      P(ctx, [[486, 168], [536, 126], [560, 168]], '#43a45c', 2);
    },
    build(rng) {
      const a = [];
      a.push(O('window', 110, 104, 118, PAL.sky, 'the atelier window'));
      a.push(O('clock', 252, 88, 84, PAL.red, 'the atelier clock'));
      a.push(O('sign', 482, 110, 84, PAL.red, 'the atelier sign'));
      a[a.length - 1].glyph = '✦';
      a.push(O('teapot', 84, 146, 84, PAL.teal, 'the atelier teapot', PAL.yellow));
      a.push(O('cup', 180, 152, 70, PAL.rose, 'a rose teacup'));
      a.push(O('cake', 276, 144, 92, PAL.violet, 'the violet cake'));
      a.push(O('jar', 452, 146, 76, PAL.gold, 'the button jar', PAL.rose));
      a.push(O('book', 66, 278, 84, PAL.red, 'a red sketchbook'));
      a.push(O('book', 140, 282, 76, PAL.teal, 'a teal sketchbook'));
      a.push(O('guitar', 238, 268, 110, PAL.coral, 'the atelier guitar'));
      a.push(O('owl', 340, 272, 82, PAL.brown, 'the atelier owl'));
      a.push(O('lamp', 452, 276, 88, PAL.gold, 'the atelier lamp'));
      a.push(O('gem', 540, 292, 62, PAL.violet, 'an atelier gem'));
      a.push(O('chair', 120, 392, 104, PAL.brown, 'the atelier chair', PAL.teal));
      a.push(O('cat', 252, 416, 72, PAL.white, 'the atelier cat'));
      a.push(O('butterfly', 356, 372, 64, PAL.violet, 'an atelier butterfly'));
      a.push(O('flower', 448, 420, 72, PAL.rose, 'an atelier rose', PAL.yellow));
      a.push(O('key', 540, 420, 80, PAL.gold, 'the atelier key'));
      a.push(O('candle', 330, 436, 62, PAL.cream, 'an atelier candle'));
      scatter(rng, a, 'star', 8, 360, 580, 36, 96, 18, 30, [PAL.gold, PAL.white], 'a paper star');
      scatter(rng, a, 'flower', 5, 40, 560, 404, 452, 28, 40, [PAL.rose, PAL.violet], 'an atelier flower');
      return a;
    },
  },
];

/* Difference kinds: colour swap, vanished, appeared, moved, resized,
   flipped, tilted, faded. Each carries the words the found-log reads. */
const DIFF_TYPES = [
  { id: 'colour', name: 'Colour', icon: '🎨' },
  { id: 'missing', name: 'Vanished', icon: '👻' },
  { id: 'extra', name: 'Appeared', icon: '✨' },
  { id: 'moved', name: 'Moved', icon: '↔' },
  { id: 'size', name: 'Resized', icon: '⤢' },
  { id: 'flip', name: 'Flipped', icon: '🪞' },
  { id: 'tilted', name: 'Tilted', icon: '📐' },
  { id: 'faded', name: 'Faded', icon: '🌫' },
];
const SWAP_COLOURS = ['#d93a2b', '#0e7c86', '#e9a13b', '#7c5cbf', '#43a45c',
  '#e87aa1', '#3a6ea5', '#e4572e', '#f2c14e', '#d95d7b'];
const EXTRA_KINDS = [
  ['star', PAL.gold, 'a new star'], ['flower', PAL.rose, 'a new flower'],
  ['balloon', PAL.teal, 'a new balloon'], ['gem', PAL.violet, 'a new gem'],
  ['apple', PAL.red, 'a new apple'], ['butterfly', PAL.coral, 'a new butterfly'],
  ['mushroom', PAL.red, 'a new mushroom'], ['bird', PAL.sky, 'a new bird'],
  ['shell', PAL.rose, 'a new shell'], ['candle', PAL.cream, 'a new candle'],
];
function colourName(hex) {
  const names = {
    '#d93a2b': 'red', '#0e7c86': 'teal', '#e9a13b': 'golden', '#7c5cbf': 'violet',
    '#43a45c': 'green', '#e87aa1': 'pink', '#3a6ea5': 'blue', '#e4572e': 'orange',
    '#f2c14e': 'yellow', '#d95d7b': 'rose', '#fffaf0': 'white', '#fdf3d8': 'cream',
    '#8a5a33': 'brown', '#2e7d46': 'deep green', '#4aa3c7': 'sky blue',
  };
  return names[hex] || 'another colour';
}
