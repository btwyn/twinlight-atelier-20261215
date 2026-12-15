/* TWINLIGHT ATELIER — hand-drawn scene painters.
   Every picture is built from little inked shapes on canvas: a flat
   colour fill, a darker ink outline, one highlight. The same object
   list paints both twins; the right twin applies the differences. */
'use strict';
const INK = '#26303f';
function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  r = Math.max(0, Math.min(255, Math.round(r * f)));
  g = Math.max(0, Math.min(255, Math.round(g * f)));
  b = Math.max(0, Math.min(255, Math.round(b * f)));
  return '#' + ((r << 16) | (g << 8) | b).toString(16).padStart(6, '0');
}
function P(ctx, pts, fill, lw) {
  ctx.beginPath();
  pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]));
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  ctx.strokeStyle = INK; ctx.lineWidth = lw || 2.2; ctx.lineJoin = 'round'; ctx.stroke();
}
function C(ctx, x, y, r, fill, lw) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  ctx.strokeStyle = INK; ctx.lineWidth = lw || 2.2; ctx.stroke();
}
function E(ctx, x, y, rx, ry, fill, lw) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  ctx.strokeStyle = INK; ctx.lineWidth = lw || 2.2; ctx.stroke();
}
function R(ctx, x, y, w, h, fill, r, lw) {
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(x, y, w, h, r || 3); else ctx.rect(x, y, w, h);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  ctx.strokeStyle = INK; ctx.lineWidth = lw || 2.2; ctx.stroke();
}
function L(ctx, x1, y1, x2, y2, col, lw) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.strokeStyle = col || INK; ctx.lineWidth = lw || 2.2; ctx.lineCap = 'round'; ctx.stroke();
}

/* Each painter draws centred on (0,0), roughly s wide, s tall. */
const PAINT = {
  sun(ctx, o) {
    const s = o.s;
    ctx.strokeStyle = shade(o.c, .85); ctx.lineWidth = 4; ctx.lineCap = 'round';
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4 + .4;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * s * .58, Math.sin(a) * s * .58);
      ctx.lineTo(Math.cos(a) * s * .82, Math.sin(a) * s * .82); ctx.stroke();
    }
    C(ctx, 0, 0, s * .5, o.c, 2.6);
    C(ctx, -s * .16, -s * .05, s * .055, INK, 1); C(ctx, s * .16, -s * .05, s * .055, INK, 1);
    ctx.beginPath(); ctx.arc(0, s * .05, s * .22, .25, Math.PI - .25);
    ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.stroke();
  },
  moon(ctx, o) {
    const s = o.s;
    ctx.beginPath(); ctx.arc(0, 0, s * .5, Math.PI * .32, Math.PI * 1.68);
    ctx.quadraticCurveTo(s * .42, 0, Math.cos(Math.PI * .32) * s * .5, Math.sin(Math.PI * .32) * s * .5);
    ctx.closePath(); ctx.fillStyle = o.c; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.stroke();
    C(ctx, -s * .18, -s * .12, s * .07, shade(o.c, .82), 1.4);
  },
  cloud(ctx, o) {
    const s = o.s;
    E(ctx, -s * .26, s * .1, s * .3, s * .2, o.c); E(ctx, s * .05, -s * .08, s * .34, s * .27, o.c);
    E(ctx, s * .34, s * .12, s * .27, s * .18, o.c);
    R(ctx, -s * .5, s * .08, s, s * .2, o.c, s * .1);
    ctx.fillStyle = o.c; ctx.fillRect(-s * .48, -s * .02, s * .96, s * .18);
  },
  star(ctx, o) {
    const s = o.s, pts = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? s * .22 : s * .52;
      pts.push([Math.cos(a) * r, Math.sin(a) * r]);
    }
    P(ctx, pts, o.c, 2);
  },
  tree(ctx, o) {
    const s = o.s;
    R(ctx, -s * .07, s * .08, s * .14, s * .42, '#8a5a33', 3);
    C(ctx, 0, -s * .22, s * .34, o.c, 2.6);
    C(ctx, -s * .27, -s * .02, s * .24, shade(o.c, 1.12));
    C(ctx, s * .27, -s * .02, s * .24, shade(o.c, .9));
    C(ctx, -s * .12, -s * .3, s * .05, '#e4572e', 1.2);
    C(ctx, s * .16, -s * .14, s * .05, '#e4572e', 1.2);
    C(ctx, s * .02, -s * .42, s * .05, '#f2c14e', 1.2);
  },
  pine(ctx, o) {
    const s = o.s;
    R(ctx, -s * .06, s * .3, s * .12, s * .2, '#8a5a33', 2);
    P(ctx, [[0, -s * .55], [s * .3, -s * .12], [-s * .3, -s * .12]], shade(o.c, 1.1));
    P(ctx, [[0, -s * .34], [s * .38, s * .14], [-s * .38, s * .14]], o.c);
    P(ctx, [[0, -s * .1], [s * .45, s * .36], [-s * .45, s * .36]], shade(o.c, .88));
  },
  flower(ctx, o) {
    const s = o.s;
    L(ctx, 0, s * .5, 0, s * .02, '#2e7d46', 3);
    E(ctx, -s * .16, s * .3, s * .17, s * .08, '#43a45c');
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3;
      E(ctx, Math.cos(a) * s * .2, -s * .18 + Math.sin(a) * s * .2, s * .17, s * .13, o.c, 1.8);
    }
    C(ctx, 0, -s * .18, s * .13, o.c2 || '#f2c14e', 1.8);
  },
  mushroom(ctx, o) {
    const s = o.s;
    R(ctx, -s * .16, -s * .02, s * .32, s * .42, '#f4e6c8', s * .1);
    ctx.beginPath(); ctx.arc(0, 0, s * .48, Math.PI, 0); ctx.closePath();
    ctx.fillStyle = o.c; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.stroke();
    C(ctx, -s * .2, -s * .22, s * .08, '#fff6e0', 1.2);
    C(ctx, s * .14, -s * .32, s * .06, '#fff6e0', 1.2);
    C(ctx, s * .28, -s * .12, s * .05, '#fff6e0', 1.2);
  },
  house(ctx, o) {
    const s = o.s;
    R(ctx, -s * .42, -s * .05, s * .84, s * .55, o.c2 || '#fdf3d8', 3, 2.6);
    P(ctx, [[-s * .52, -s * .05], [0, -s * .52], [s * .52, -s * .05]], o.c, 2.6);
    R(ctx, -s * .11, s * .14, s * .22, s * .36, shade(o.c, .8), 3);
    C(ctx, s * .05, s * .32, s * .028, '#f2c14e', 1);
    R(ctx, -s * .36, s * .08, s * .17, s * .17, '#bfe3ee', 2);
    R(ctx, s * .19, s * .08, s * .17, s * .17, '#bfe3ee', 2);
    L(ctx, -s * .275, s * .08, -s * .275, s * .25, INK, 1.4);
    L(ctx, s * .275, s * .08, s * .275, s * .25, INK, 1.4);
    R(ctx, s * .24, -s * .5, s * .13, s * .26, '#b08968', 2);
  },
  tower(ctx, o) {
    const s = o.s;
    R(ctx, -s * .26, -s * .28, s * .52, s * .78, o.c2 || '#f3e5c3', 3, 2.6);
    P(ctx, [[-s * .36, -s * .28], [0, -s * .62], [s * .36, -s * .28]], o.c, 2.6);
    C(ctx, 0, -s * .02, s * .16, '#fffaf0', 2.2);
    L(ctx, 0, -s * .02, 0, -s * .13, INK, 2.2); L(ctx, 0, -s * .02, s * .09, s * .03, INK, 2.2);
    R(ctx, -s * .1, s * .22, s * .2, s * .28, shade(o.c, .8), 8);
    R(ctx, -s * .09, -s * .24, s * .18, s * .16, '#bfe3ee', 2);
  },
  lamp(ctx, o) {
    const s = o.s;
    L(ctx, 0, s * .5, 0, -s * .28, INK, 4);
    L(ctx, -s * .2, s * .5, s * .2, s * .5, INK, 4);
    P(ctx, [[-s * .2, -s * .28], [s * .2, -s * .28], [s * .13, -s * .52], [-s * .13, -s * .52]], o.c, 2.4);
    C(ctx, 0, -s * .39, s * .09, '#fff3b0', 1.6);
    P(ctx, [[-s * .24, -s * .52], [s * .24, -s * .52], [0, -s * .68]], INK, 2);
  },
  bench(ctx, o) {
    const s = o.s;
    R(ctx, -s * .5, -s * .28, s, s * .13, o.c, 3);
    R(ctx, -s * .5, -s * .08, s, s * .13, shade(o.c, .9), 3);
    R(ctx, -s * .5, s * .16, s, s * .13, o.c, 3);
    L(ctx, -s * .38, s * .29, -s * .38, s * .5, INK, 4);
    L(ctx, s * .38, s * .29, s * .38, s * .5, INK, 4);
  },
  boat(ctx, o) {
    const s = o.s;
    P(ctx, [[-s * .52, s * .12], [s * .52, s * .12], [s * .34, s * .44], [-s * .34, s * .44]], o.c, 2.6);
    L(ctx, 0, s * .12, 0, -s * .55, '#8a5a33', 4);
    P(ctx, [[s * .04, -s * .55], [s * .04, s * .02], [s * .44, s * .02]], o.c2 || '#fff6e0', 2.2);
    P(ctx, [[-s * .04, -s * .46], [-s * .04, s * .02], [-s * .34, s * .02]], shade(o.c2 || '#fff6e0', .92), 2.2);
    P(ctx, [[0, -s * .55], [s * .24, -s * .47], [0, -s * .39]], '#d93a2b', 1.6);
    C(ctx, -s * .2, s * .27, s * .055, '#fff6e0', 1.4);
    C(ctx, s * .05, s * .27, s * .055, '#fff6e0', 1.4);
    C(ctx, s * .28, s * .27, s * .055, '#fff6e0', 1.4);
  },
  wave(ctx, o) {
    const s = o.s;
    ctx.beginPath();
    ctx.moveTo(-s * .55, s * .12);
    ctx.quadraticCurveTo(-s * .28, -s * .28, 0, s * .05);
    ctx.quadraticCurveTo(s * .28, -s * .28, s * .55, s * .12);
    ctx.strokeStyle = o.c; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-s * .4, s * .3);
    ctx.quadraticCurveTo(-s * .15, s * .02, s * .12, s * .26);
    ctx.strokeStyle = shade(o.c, 1.25); ctx.lineWidth = 4; ctx.stroke();
  },
  fish(ctx, o) {
    const s = o.s;
    E(ctx, -s * .05, 0, s * .38, s * .22, o.c, 2.4);
    P(ctx, [[s * .28, 0], [s * .55, -s * .24], [s * .55, s * .24]], shade(o.c, .85), 2.2);
    C(ctx, -s * .24, -s * .04, s * .045, INK, 1);
    ctx.beginPath(); ctx.arc(-s * .05, 0, s * .18, -1.1, 1.1);
    ctx.strokeStyle = shade(o.c, .7); ctx.lineWidth = 2.2; ctx.stroke();
    P(ctx, [[-s * .05, -s * .2], [s * .12, -s * .36], [s * .18, -s * .16]], shade(o.c, 1.15), 1.8);
  },
  bird(ctx, o) {
    const s = o.s;
    E(ctx, 0, s * .05, s * .34, s * .26, o.c, 2.4);
    C(ctx, s * .3, -s * .18, s * .19, shade(o.c, 1.1), 2.4);
    P(ctx, [[s * .46, -s * .18], [s * .66, -s * .1], [s * .46, -s * .04]], '#e9a13b', 1.8);
    C(ctx, s * .34, -s * .22, s * .04, INK, 1);
    E(ctx, -s * .08, s * .02, s * .2, s * .13, shade(o.c, .8), 2);
    P(ctx, [[-s * .3, s * .08], [-s * .58, -s * .08], [-s * .52, s * .24]], shade(o.c, .85), 2);
    L(ctx, -s * .05, s * .3, -s * .05, s * .46, INK, 2.4);
    L(ctx, s * .12, s * .3, s * .12, s * .46, INK, 2.4);
  },
  cat(ctx, o) {
    const s = o.s;
    E(ctx, 0, s * .18, s * .3, s * .3, o.c, 2.4);
    C(ctx, 0, -s * .22, s * .27, shade(o.c, 1.06), 2.4);
    P(ctx, [[-s * .24, -s * .36], [-s * .26, -s * .62], [-s * .02, -s * .44]], o.c, 2.2);
    P(ctx, [[s * .24, -s * .36], [s * .26, -s * .62], [s * .02, -s * .44]], o.c, 2.2);
    P(ctx, [[-s * .2, -s * .42], [-s * .21, -s * .55], [-s * .08, -s * .45]], '#f4a7b9', 1.2);
    P(ctx, [[s * .2, -s * .42], [s * .21, -s * .55], [s * .08, -s * .45]], '#f4a7b9', 1.2);
    C(ctx, -s * .1, -s * .24, s * .04, INK, 1); C(ctx, s * .1, -s * .24, s * .04, INK, 1);
    P(ctx, [[-s * .04, -s * .13], [s * .04, -s * .13], [0, -s * .07]], '#d95d7b', 1.2);
    ctx.beginPath(); ctx.arc(s * .34, s * .34, s * .22, Math.PI * .9, Math.PI * 1.9);
    ctx.strokeStyle = shade(o.c, .85); ctx.lineWidth = s * .11; ctx.lineCap = 'round'; ctx.stroke();
    E(ctx, -s * .16, s * .46, s * .13, s * .07, shade(o.c, .92), 1.8);
    E(ctx, s * .16, s * .46, s * .13, s * .07, shade(o.c, .92), 1.8);
  },
  butterfly(ctx, o) {
    const s = o.s;
    E(ctx, -s * .3, -s * .18, s * .3, s * .22, o.c, 2.2);
    E(ctx, s * .3, -s * .18, s * .3, s * .22, o.c, 2.2);
    E(ctx, -s * .26, s * .2, s * .24, s * .18, shade(o.c, 1.2), 2);
    E(ctx, s * .26, s * .2, s * .24, s * .18, shade(o.c, 1.2), 2);
    C(ctx, -s * .32, -s * .2, s * .07, '#fff6e0', 1.2);
    C(ctx, s * .32, -s * .2, s * .07, '#fff6e0', 1.2);
    E(ctx, 0, 0, s * .09, s * .38, INK, 1.6);
    ctx.beginPath(); ctx.arc(-s * .16, -s * .44, s * .16, Math.PI * .9, Math.PI * 1.7);
    ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
    ctx.beginPath(); ctx.arc(s * .16, -s * .44, s * .16, Math.PI * 1.3, Math.PI * 2.1);
    ctx.stroke();
  },
  balloon(ctx, o) {
    const s = o.s;
    E(ctx, 0, -s * .18, s * .34, s * .4, o.c, 2.5);
    E(ctx, -s * .13, -s * .34, s * .1, s * .17, 'rgba(255,255,255,.55)', 1);
    P(ctx, [[-s * .07, s * .2], [s * .07, s * .2], [0, s * .32]], shade(o.c, .8), 1.8);
    ctx.beginPath(); ctx.moveTo(0, s * .32);
    ctx.quadraticCurveTo(s * .18, s * .48, 0, s * .66);
    ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
  },
  kite(ctx, o) {
    const s = o.s;
    P(ctx, [[0, -s * .55], [s * .38, -s * .05], [0, s * .45], [-s * .38, -s * .05]], o.c, 2.4);
    P(ctx, [[0, -s * .55], [s * .38, -s * .05], [0, -s * .05]], shade(o.c, 1.2), 1.8);
    P(ctx, [[0, s * .45], [-s * .38, -s * .05], [0, -s * .05]], shade(o.c, .82), 1.8);
    ctx.beginPath(); ctx.moveTo(0, s * .45);
    ctx.quadraticCurveTo(s * .3, s * .7, s * .05, s * .95);
    ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
    P(ctx, [[s * .14, s * .62], [s * .3, s * .56], [s * .28, s * .74]], '#f2c14e', 1.4);
    P(ctx, [[s * .02, s * .86], [s * .18, s * .8], [s * .16, s * .98]], '#d93a2b', 1.4);
  },
  umbrella(ctx, o) {
    const s = o.s;
    ctx.beginPath(); ctx.arc(0, s * .05, s * .55, Math.PI, 0);
    ctx.quadraticCurveTo(s * .36, -s * .12, s * .18, s * .05);
    ctx.quadraticCurveTo(0, -s * .12, -s * .18, s * .05);
    ctx.quadraticCurveTo(-s * .36, -s * .12, -s * .55, s * .05);
    ctx.closePath(); ctx.fillStyle = o.c; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
    L(ctx, 0, -s * .5, 0, s * .42, INK, 3.4);
    ctx.beginPath(); ctx.arc(s * .11, s * .42, s * .11, Math.PI, 0, true);
    ctx.strokeStyle = INK; ctx.lineWidth = 3.4; ctx.stroke();
    C(ctx, 0, -s * .56, s * .045, '#f2c14e', 1.4);
  },
  book(ctx, o) {
    const s = o.s;
    R(ctx, -s * .3, -s * .48, s * .6, s * .96, o.c, 4, 2.5);
    R(ctx, -s * .3, -s * .48, s * .13, s * .96, shade(o.c, .75), 4);
    R(ctx, -s * .08, -s * .32, s * .3, s * .2, '#fff6e0', 2);
    L(ctx, -s * .08, s * .02, s * .22, s * .02, 'rgba(255,246,224,.85)', 3);
    L(ctx, -s * .08, s * .16, s * .22, s * .16, 'rgba(255,246,224,.85)', 3);
    C(ctx, s * .07, -s * .22, s * .055, o.c2 || '#f2c14e', 1.2);
  },
  cup(ctx, o) {
    const s = o.s;
    P(ctx, [[-s * .34, -s * .3], [s * .34, -s * .3], [s * .26, s * .34], [-s * .26, s * .34]], o.c, 2.5);
    E(ctx, 0, -s * .3, s * .34, s * .09, shade(o.c, 1.18), 2.2);
    E(ctx, 0, -s * .3, s * .26, s * .06, '#7a4a2b', 1.4);
    ctx.beginPath(); ctx.arc(s * .42, 0, s * .17, -Math.PI / 2, Math.PI / 2);
    ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
    E(ctx, 0, s * .44, s * .44, s * .09, o.c2 || '#f4e6c8', 2);
    ctx.beginPath(); ctx.moveTo(-s * .12, -s * .48);
    ctx.quadraticCurveTo(-s * .2, -s * .62, -s * .1, -s * .74);
    ctx.strokeStyle = 'rgba(38,48,63,.5)'; ctx.lineWidth = 2.4; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(s * .12, -s * .48);
    ctx.quadraticCurveTo(s * .04, -s * .62, s * .14, -s * .74);
    ctx.stroke();
  },
  cake(ctx, o) {
    const s = o.s;
    R(ctx, -s * .48, s * .02, s * .96, s * .4, o.c, 5, 2.5);
    R(ctx, -s * .36, -s * .3, s * .72, s * .34, shade(o.c, 1.16), 5, 2.5);
    for (let i = 0; i < 5; i++) C(ctx, -s * .36 + i * s * .18, s * .02, s * .07, '#fff6e0', 1.4);
    C(ctx, 0, -s * .42, s * .11, '#d93a2b', 2);
    L(ctx, 0, -s * .52, s * .1, -s * .66, '#2e7d46', 2.6);
    C(ctx, -s * .24, s * .22, s * .055, '#fff6e0', 1.2);
    C(ctx, s * .2, s * .22, s * .055, '#fff6e0', 1.2);
    E(ctx, 0, s * .48, s * .56, s * .08, '#d9e6ec', 2);
  },
  bread(ctx, o) {
    const s = o.s;
    E(ctx, 0, s * .05, s * .52, s * .34, o.c, 2.5);
    ctx.beginPath(); ctx.arc(-s * .24, -s * .12, s * .13, Math.PI * 1.05, Math.PI * 1.75);
    ctx.strokeStyle = shade(o.c, .72); ctx.lineWidth = 3.4; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -s * .18, s * .13, Math.PI * 1.05, Math.PI * 1.75); ctx.stroke();
    ctx.beginPath(); ctx.arc(s * .24, -s * .12, s * .13, Math.PI * 1.05, Math.PI * 1.75); ctx.stroke();
  },
  teapot(ctx, o) {
    const s = o.s;
    E(ctx, 0, s * .08, s * .4, s * .34, o.c, 2.5);
    P(ctx, [[-s * .36, -s * .02], [-s * .62, -s * .3], [-s * .5, s * .08]], shade(o.c, .9), 2.2);
    ctx.beginPath(); ctx.arc(s * .46, s * .02, s * .2, -Math.PI / 2, Math.PI / 2);
    ctx.strokeStyle = INK; ctx.lineWidth = 4.4; ctx.stroke();
    E(ctx, 0, -s * .26, s * .2, s * .08, shade(o.c, 1.15), 2);
    C(ctx, 0, -s * .38, s * .07, o.c2 || '#f2c14e', 1.8);
    C(ctx, -s * .14, s * .08, s * .06, '#fff6e0', 1.2);
    C(ctx, s * .14, s * .16, s * .05, '#fff6e0', 1.2);
  },
  clock(ctx, o) {
    const s = o.s;
    C(ctx, 0, 0, s * .5, o.c, 3);
    C(ctx, 0, 0, s * .4, '#fffaf0', 2);
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6;
      L(ctx, Math.cos(a) * s * .33, Math.sin(a) * s * .33,
        Math.cos(a) * s * .38, Math.sin(a) * s * .38, INK, 2.2);
    }
    L(ctx, 0, 0, -s * .14, -s * .2, INK, 3.4);
    L(ctx, 0, 0, s * .24, s * .1, '#d93a2b', 3);
    C(ctx, 0, 0, s * .045, INK, 1);
  },
  sign(ctx, o) {
    const s = o.s;
    L(ctx, 0, s * .55, 0, -s * .1, '#8a5a33', 5);
    R(ctx, -s * .52, -s * .52, s * 1.04, s * .46, o.c, 5, 2.5);
    ctx.fillStyle = '#fff6e0';
    ctx.font = `900 ${Math.round(s * .3)}px Georgia, serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(o.glyph || '★', 0, -s * .28);
  },
  window(ctx, o) {
    const s = o.s;
    R(ctx, -s * .4, -s * .5, s * .8, s, o.c2 || '#8a5a33', 4, 2.5);
    R(ctx, -s * .31, -s * .41, s * .62, s * .82, o.c, 2);
    L(ctx, 0, -s * .41, 0, s * .41, o.c2 || '#8a5a33', 4);
    L(ctx, -s * .31, 0, s * .31, 0, o.c2 || '#8a5a33', 4);
    P(ctx, [[-s * .31, s * .41], [-s * .05, -s * .41], [s * .12, -s * .41], [-s * .14, s * .41]],
      'rgba(255,255,255,.35)', 1);
    R(ctx, -s * .48, s * .5, s * .96, s * .12, '#b08968', 3);
    C(ctx, -s * .28, s * .44, s * .07, '#e4572e', 1.4);
    C(ctx, 0, s * .42, s * .07, '#f2c14e', 1.4);
    C(ctx, s * .28, s * .44, s * .07, '#d95d7b', 1.4);
  },
  apple(ctx, o) {
    const s = o.s;
    ctx.beginPath();
    ctx.moveTo(0, -s * .28);
    ctx.bezierCurveTo(-s * .5, -s * .55, -s * .55, s * .3, -s * .22, s * .48);
    ctx.quadraticCurveTo(0, s * .56, s * .22, s * .48);
    ctx.bezierCurveTo(s * .55, s * .3, s * .5, -s * .55, 0, -s * .28);
    ctx.closePath(); ctx.fillStyle = o.c; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
    L(ctx, 0, -s * .3, s * .06, -s * .52, '#8a5a33', 3.4);
    E(ctx, s * .22, -s * .46, s * .17, s * .09, '#43a45c', 1.8);
    E(ctx, -s * .2, -s * .08, s * .09, s * .18, 'rgba(255,255,255,.5)', 1);
  },
  pumpkin(ctx, o) {
    const s = o.s;
    E(ctx, 0, s * .06, s * .48, s * .4, o.c, 2.5);
    E(ctx, 0, s * .06, s * .3, s * .4, shade(o.c, 1.08), 1.8);
    E(ctx, 0, s * .06, s * .13, s * .4, shade(o.c, 1.16), 1.8);
    R(ctx, -s * .06, -s * .52, s * .13, s * .2, '#2e7d46', 3);
  },
  snowman(ctx, o) {
    const s = o.s;
    C(ctx, 0, s * .28, s * .34, '#ffffff', 2.5);
    C(ctx, 0, -s * .24, s * .24, '#ffffff', 2.5);
    R(ctx, -s * .26, -s * .5, s * .52, s * .09, INK, 3);
    R(ctx, -s * .17, -s * .76, s * .34, s * .28, o.c, 3, 2.2);
    C(ctx, -s * .08, -s * .28, s * .032, INK, 1); C(ctx, s * .08, -s * .28, s * .032, INK, 1);
    P(ctx, [[0, -s * .2], [s * .3, -s * .14], [0, -s * .11]], '#e4572e', 1.6);
    R(ctx, -s * .2, -s * .06, s * .4, s * .13, o.c2 || '#d93a2b', 5);
    C(ctx, 0, s * .18, s * .04, INK, 1); C(ctx, 0, s * .34, s * .04, INK, 1);
    L(ctx, -s * .3, s * .16, -s * .58, -s * .06, '#8a5a33', 3.4);
    L(ctx, s * .3, s * .16, s * .58, -s * .12, '#8a5a33', 3.4);
  },
  shell(ctx, o) {
    const s = o.s;
    ctx.beginPath(); ctx.arc(0, s * .18, s * .48, Math.PI, 0);
    ctx.quadraticCurveTo(s * .3, s * .44, 0, s * .42);
    ctx.quadraticCurveTo(-s * .3, s * .44, -s * .48, s * .18);
    ctx.closePath(); ctx.fillStyle = o.c; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.stroke();
    for (let i = -2; i <= 2; i++)
      L(ctx, 0, s * .4, i * s * .2, -s * .22 + Math.abs(i) * s * .07, shade(o.c, .72), 2.2);
  },
  gem(ctx, o) {
    const s = o.s;
    P(ctx, [[-s * .45, -s * .18], [-s * .2, -s * .45], [s * .2, -s * .45], [s * .45, -s * .18], [0, s * .52]], o.c, 2.4);
    P(ctx, [[-s * .45, -s * .18], [s * .45, -s * .18], [0, s * .52]], shade(o.c, 1.18), 1.8);
    L(ctx, -s * .2, -s * .45, 0, s * .52, shade(o.c, .7), 1.6);
    L(ctx, s * .2, -s * .45, 0, s * .52, shade(o.c, .7), 1.6);
  },
  key(ctx, o) {
    const s = o.s;
    C(ctx, -s * .3, 0, s * .24, o.c, 3);
    C(ctx, -s * .3, 0, s * .11, '#fff6e0', 2);
    L(ctx, -s * .08, 0, s * .52, 0, o.c, 6);
    L(ctx, s * .34, 0, s * .34, s * .24, o.c, 5);
    L(ctx, s * .52, 0, s * .52, s * .3, o.c, 5);
  },
  train(ctx, o) {
    const s = o.s;
    R(ctx, -s * .55, -s * .28, s * .72, s * .5, o.c, 6, 2.6);
    R(ctx, s * .08, -s * .52, s * .42, s * .74, shade(o.c, .88), 6, 2.6);
    R(ctx, s * .17, -s * .42, s * .24, s * .24, '#bfe3ee', 3);
    R(ctx, -s * .48, -s * .52, s * .16, s * .26, INK, 3);
    C(ctx, -s * .4, -s * .66, s * .1, 'rgba(255,255,255,.9)', 1.6);
    C(ctx, -s * .52, -s * .82, s * .13, 'rgba(255,255,255,.75)', 1.6);
    P(ctx, [[-s * .55, s * .22], [-s * .72, s * .44], [-s * .4, s * .44]], shade(o.c, .75), 2.2);
    C(ctx, -s * .34, s * .34, s * .13, INK, 2); C(ctx, s * .02, s * .34, s * .13, INK, 2);
    C(ctx, s * .36, s * .34, s * .15, INK, 2);
    C(ctx, -s * .34, s * .34, s * .05, '#f2c14e', 1.2);
    C(ctx, s * .36, s * .34, s * .06, '#f2c14e', 1.2);
    R(ctx, -s * .5, -s * .12, s * .6, s * .12, '#fff6e0', 3);
  },
  rocket(ctx, o) {
    const s = o.s;
    ctx.beginPath();
    ctx.moveTo(0, -s * .62);
    ctx.quadraticCurveTo(s * .34, -s * .2, s * .3, s * .3);
    ctx.lineTo(-s * .3, s * .3);
    ctx.quadraticCurveTo(-s * .34, -s * .2, 0, -s * .62);
    ctx.closePath(); ctx.fillStyle = o.c; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
    C(ctx, 0, -s * .16, s * .15, '#bfe3ee', 2.2);
    P(ctx, [[-s * .3, s * .05], [-s * .56, s * .48], [-s * .28, s * .44]], o.c2 || '#d93a2b', 2.2);
    P(ctx, [[s * .3, s * .05], [s * .56, s * .48], [s * .28, s * .44]], o.c2 || '#d93a2b', 2.2);
    P(ctx, [[-s * .16, s * .34], [0, s * .78], [s * .16, s * .34]], '#f2a13b', 2);
    P(ctx, [[-s * .08, s * .34], [0, s * .6], [s * .08, s * .34]], '#f7d154', 1.6);
  },
  planet(ctx, o) {
    const s = o.s;
    C(ctx, 0, 0, s * .36, o.c, 2.5);
    ctx.beginPath(); ctx.ellipse(0, s * .06, s * .62, s * .17, -.28, 0, Math.PI * 2);
    ctx.strokeStyle = o.c2 || '#e9a13b'; ctx.lineWidth = s * .09; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, s * .06, s * .62, s * .17, -.28, 0, Math.PI);
    ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.stroke();
    C(ctx, -s * .13, -s * .1, s * .07, shade(o.c, .8), 1.4);
    C(ctx, s * .15, s * .12, s * .05, shade(o.c, 1.2), 1.2);
  },
  guitar(ctx, o) {
    const s = o.s;
    ctx.save(); ctx.rotate(-.6);
    E(ctx, 0, s * .22, s * .34, s * .3, o.c, 2.5);
    E(ctx, 0, -s * .08, s * .26, s * .24, shade(o.c, 1.1), 2.5);
    C(ctx, 0, s * .05, s * .11, '#4a2f1d', 2);
    R(ctx, -s * .07, -s * .72, s * .14, s * .5, '#8a5a33', 3);
    R(ctx, -s * .1, -s * .86, s * .2, s * .16, shade(o.c, .8), 3);
    L(ctx, -s * .04, -s * .7, -s * .04, s * .34, 'rgba(38,48,63,.6)', 1.4);
    L(ctx, s * .04, -s * .7, s * .04, s * .34, 'rgba(38,48,63,.6)', 1.4);
    ctx.restore();
  },
  drum(ctx, o) {
    const s = o.s;
    R(ctx, -s * .46, -s * .26, s * .92, s * .52, o.c, 4, 2.5);
    E(ctx, 0, -s * .26, s * .46, s * .13, '#fff6e0', 2.4);
    P(ctx, [[-s * .46, -s * .1], [0, s * .18], [s * .46, -s * .1], [s * .46, s * .02], [0, s * .3], [-s * .46, s * .02]],
      shade(o.c, 1.25), 1.8);
    L(ctx, -s * .1, -s * .34, -s * .44, -s * .68, '#8a5a33', 4);
    L(ctx, s * .14, -s * .34, s * .5, -s * .62, '#8a5a33', 4);
    C(ctx, -s * .46, -s * .7, s * .06, '#f2c14e', 1.6);
    C(ctx, s * .52, -s * .64, s * .06, '#f2c14e', 1.6);
  },
  hat(ctx, o) {
    const s = o.s;
    E(ctx, 0, s * .26, s * .58, s * .14, o.c, 2.5);
    P(ctx, [[-s * .34, s * .24], [-s * .28, -s * .34], [s * .28, -s * .34], [s * .34, s * .24]], shade(o.c, 1.1), 2.5);
    R(ctx, -s * .32, s * .02, s * .64, s * .16, o.c2 || '#d93a2b', 3);
    C(ctx, 0, -s * .42, s * .09, o.c2 || '#d93a2b', 1.8);
  },
  shoe(ctx, o) {
    const s = o.s;
    P(ctx, [[-s * .5, s * .3], [-s * .5, -s * .28], [-s * .18, -s * .28], [-s * .05, s * .02],
      [s * .34, s * .14], [s * .55, s * .3]], o.c, 2.5);
    R(ctx, -s * .54, s * .3, s * 1.12, s * .14, '#fff6e0', 4, 2.2);
    L(ctx, -s * .3, -s * .12, -s * .12, -s * .02, '#fff6e0', 3);
    L(ctx, -s * .22, s * .02, -s * .04, s * .12, '#fff6e0', 3);
  },
  chair(ctx, o) {
    const s = o.s;
    R(ctx, -s * .36, -s * .55, s * .14, s * .62, o.c, 3);
    R(ctx, s * .22, -s * .55, s * .14, s * .62, o.c, 3);
    R(ctx, -s * .36, -s * .55, s * .72, s * .16, shade(o.c, 1.1), 3);
    R(ctx, -s * .36, -s * .24, s * .72, s * .13, shade(o.c, .92), 3);
    R(ctx, -s * .44, s * .02, s * .88, s * .15, o.c2 || '#d95d7b', 4, 2.4);
    L(ctx, -s * .36, s * .17, -s * .4, s * .55, INK, 4);
    L(ctx, s * .36, s * .17, s * .4, s * .55, INK, 4);
  },
  jar(ctx, o) {
    const s = o.s;
    R(ctx, -s * .34, -s * .34, s * .68, s * .8, 'rgba(191,227,238,.75)', 8, 2.4);
    R(ctx, -s * .38, -s * .5, s * .76, s * .18, o.c, 4, 2.4);
    C(ctx, -s * .14, s * .22, s * .13, o.c2 || '#e4572e', 1.8);
    C(ctx, s * .16, s * .3, s * .12, shade(o.c2 || '#e4572e', 1.15), 1.8);
    C(ctx, s * .02, s * .02, s * .12, shade(o.c2 || '#e4572e', .88), 1.8);
    L(ctx, -s * .24, -s * .2, -s * .24, s * .3, 'rgba(255,255,255,.8)', 4);
  },
  candle(ctx, o) {
    const s = o.s;
    R(ctx, -s * .17, -s * .12, s * .34, s * .58, o.c, 4, 2.4);
    P(ctx, [[0, -s * .62], [s * .13, -s * .3], [0, -s * .16], [-s * .13, -s * .3]], '#f7b731', 1.8);
    P(ctx, [[0, -s * .44], [s * .06, -s * .28], [0, -s * .18], [-s * .06, -s * .28]], '#fff3b0', 1.2);
    E(ctx, 0, s * .5, s * .34, s * .08, '#d9e6ec', 2);
    L(ctx, -s * .17, s * .08, s * .17, s * .08, shade(o.c, .8), 3);
  },
  bee(ctx, o) {
    const s = o.s;
    E(ctx, -s * .12, -s * .3, s * .26, s * .15, 'rgba(220,240,250,.9)', 1.8);
    E(ctx, s * .18, -s * .32, s * .22, s * .13, 'rgba(220,240,250,.9)', 1.8);
    E(ctx, 0, 0, s * .42, s * .3, o.c, 2.4);
    ctx.save();
    ctx.beginPath(); ctx.ellipse(0, 0, s * .42, s * .3, 0, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = INK;
    ctx.fillRect(-s * .2, -s * .32, s * .14, s * .64);
    ctx.fillRect(s * .08, -s * .32, s * .14, s * .64);
    ctx.restore();
    C(ctx, -s * .3, -s * .05, s * .04, INK, 1);
  },
  frog(ctx, o) {
    const s = o.s;
    E(ctx, 0, s * .14, s * .42, s * .32, o.c, 2.5);
    C(ctx, -s * .24, -s * .22, s * .15, shade(o.c, 1.1), 2.2);
    C(ctx, s * .24, -s * .22, s * .15, shade(o.c, 1.1), 2.2);
    C(ctx, -s * .24, -s * .24, s * .07, '#fff', 1.4);
    C(ctx, s * .24, -s * .24, s * .07, '#fff', 1.4);
    C(ctx, -s * .24, -s * .24, s * .035, INK, 1);
    C(ctx, s * .24, -s * .24, s * .035, INK, 1);
    ctx.beginPath(); ctx.arc(0, s * .08, s * .24, .3, Math.PI - .3);
    ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.stroke();
    C(ctx, -s * .3, s * .14, s * .07, 'rgba(244,167,185,.8)', 1);
    C(ctx, s * .3, s * .14, s * .07, 'rgba(244,167,185,.8)', 1);
    E(ctx, -s * .42, s * .42, s * .16, s * .08, shade(o.c, .88), 1.8);
    E(ctx, s * .42, s * .42, s * .16, s * .08, shade(o.c, .88), 1.8);
  },
  owl(ctx, o) {
    const s = o.s;
    E(ctx, 0, 0, s * .36, s * .46, o.c, 2.5);
    P(ctx, [[-s * .3, -s * .34], [-s * .34, -s * .58], [-s * .08, -s * .42]], shade(o.c, .85), 2);
    P(ctx, [[s * .3, -s * .34], [s * .34, -s * .58], [s * .08, -s * .42]], shade(o.c, .85), 2);
    C(ctx, -s * .15, -s * .2, s * .14, '#fff6e0', 2);
    C(ctx, s * .15, -s * .2, s * .14, '#fff6e0', 2);
    C(ctx, -s * .15, -s * .2, s * .06, INK, 1);
    C(ctx, s * .15, -s * .2, s * .06, INK, 1);
    P(ctx, [[-s * .06, -s * .06], [s * .06, -s * .06], [0, s * .04]], '#e9a13b', 1.6);
    E(ctx, 0, s * .24, s * .2, s * .18, shade(o.c, 1.25), 1.8);
    L(ctx, -s * .12, s * .46, -s * .12, s * .56, '#e9a13b', 3);
    L(ctx, s * .12, s * .46, s * .12, s * .56, '#e9a13b', 3);
  },
  tent(ctx, o) {
    const s = o.s;
    P(ctx, [[0, -s * .55], [s * .62, s * .45], [-s * .62, s * .45]], o.c, 2.6);
    P(ctx, [[0, -s * .55], [s * .62, s * .45], [0, s * .45]], shade(o.c, .88), 2);
    P(ctx, [[0, -s * .12], [s * .24, s * .45], [-s * .24, s * .45]], '#4a3b2a', 2.2);
    P(ctx, [[0, -s * .12], [s * .24, s * .45], [0, s * .45]], '#6b543a', 1.8);
    L(ctx, 0, -s * .55, 0, -s * .72, INK, 2.6);
    P(ctx, [[0, -s * .72], [s * .26, -s * .64], [0, -s * .56]], '#d93a2b', 1.6);
  },
  lighthouse(ctx, o) {
    const s = o.s;
    P(ctx, [[-s * .24, s * .55], [-s * .16, -s * .3], [s * .16, -s * .3], [s * .24, s * .55]], '#fff6e0', 2.6);
    P(ctx, [[-s * .21, s * .18], [s * .21, s * .18], [s * .19, -s * .02], [-s * .19, -s * .02]], o.c, 2);
    P(ctx, [[-s * .17, -s * .3], [s * .17, -s * .3], [s * .18, -s * .14], [-s * .18, -s * .14]], o.c, 2);
    R(ctx, -s * .18, -s * .52, s * .36, s * .22, '#f7d154', 3, 2.4);
    P(ctx, [[-s * .26, -s * .52], [0, -s * .76], [s * .26, -s * .52]], INK, 2.2);
    R(ctx, -s * .07, s * .3, s * .14, s * .25, shade(o.c, .8), 6);
    P(ctx, [[s * .18, -s * .46], [s * .85, -s * .62], [s * .85, -s * .24]], 'rgba(247,209,84,.4)', 1);
  },
  ferris(ctx, o) {
    const s = o.s;
    C(ctx, 0, -s * .08, s * .52, null, 3.4);
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      L(ctx, 0, -s * .08, Math.cos(a) * s * .52, -s * .08 + Math.sin(a) * s * .52, INK, 2);
      const gx = Math.cos(a) * s * .52, gy = -s * .08 + Math.sin(a) * s * .52;
      R(ctx, gx - s * .09, gy, s * .18, s * .15,
        ['#d93a2b', '#0e7c86', '#e9a13b', '#7c5cbf'][i % 4], 4, 1.8);
    }
    C(ctx, 0, -s * .08, s * .08, o.c, 2.2);
    L(ctx, 0, -s * .08, -s * .4, s * .62, INK, 4);
    L(ctx, 0, -s * .08, s * .4, s * .62, INK, 4);
  },
};
function drawObject(ctx, o) {
  const fn = PAINT[o.k];
  if (!fn) return;
  ctx.save();
  ctx.translate(o.x, o.y);
  if (o.flip) ctx.scale(-1, 1);
  if (o.rot) ctx.rotate(o.rot);
  if (o.alpha != null) ctx.globalAlpha = o.alpha;
  fn(ctx, o);
  ctx.restore();
}
