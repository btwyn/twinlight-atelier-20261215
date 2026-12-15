# 🔍 TWINLIGHT ATELIER — 12 scenes · 6 difference types · 4 modes · 36 stars · 12 medals

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/btwyn/twinlight-atelier-20261215/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/btwyn/twinlight-atelier-20261215/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

A complete spot-the-difference game entered in the make.fun competition
[best-spot-the-difference-game-20261215-0400](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400).

Two near-identical pictures hang side by side in a bright paper atelier.
Somewhere between them, objects changed colour, vanished, appeared, moved,
grew, shrank or flipped. Ring every difference before the light runs out.

## How to play

- **Compare the twins** — a big counter shows how many differences remain,
  progress pips fill as you find them, and chips below sort the hunt by type
  (🎨 Colour · 👻 Vanished · ✨ Appeared · ↔ Moved · ⤢ Resized · 🪞 Flipped),
  each with its own found/total count.
- **Click either picture** on a difference and it is ringed green on both,
  with a found-log entry naming the trick ("the red sailboat changed from
  red to teal") and a floating **+points** label. A wrong click shakes the
  panel, breaks your streak and costs **5 seconds** — but it also answers
  **🟠 Warm** (amber ring) when a hidden difference is nearby, or
  **🧊 Cold** when nothing differs near there.
- **Streaks multiply** — consecutive finds pay 100, 125, 150…; finishing
  fast adds a time bonus, a mistake-free run adds 300, hint-free adds 150.
- **Three hints** pulse a shrinking ring around a remaining difference;
  a **magnifying lens** zooms 2.1× under your cursor for the subtle ones.
- **Stars** — 1 for finishing, +1 for ≤2 mistakes, +1 for a perfect,
  unaided run. The gallery keeps your best per scene (36 in all).
- **Keyboard plays too** — arrows move the ring, Enter marks, Tab switches
  picture, H hints, L lens, P pauses, M mutes.

## Modes

- 🎨 **Campaign** — 12 scenes, Harbor Morning → The Twinlight Atelier,
  differences growing 5 → 12 while the tricks tighten: moves shorten,
  resizes approach 1×, colour swaps pick neighbouring hues (red→orange,
  teal→green) instead of jumping the wheel, and appeared objects shrink
  into the crowd.
- 📅 **Daily Twin** — one seeded scene a day, 10 differences.
- ⚡ **Blitz** — a random scene, 12 differences, 90 seconds.
- 🍵 **Zen** — no clock, no penalties.

## What's inside

- **12 hand-composed scenes** — harbor, bakery, garden party, old library,
  night market, little station, beach, farm fair, observatory, toy shop,
  winter village and the atelier finale — each with 26–44 inked objects
  (boats, owls, teapots, ferris wheels, snowmen…) drawn entirely in code
  on canvas; no images, no network, seeded replays shuffle the scatter.
- **6 difference types** with spacing rules so tricks never overlap,
  tolerance-radius click judgement on either panel, warm/cold near-miss
  feedback on every wrong click, and a difficulty curve that shrinks move
  distances, resize factors, colour-swap hue distance and extra-object
  size scene by scene.
- **Printed-paper finish** — a deterministic grain tile, soft vignette
  and ground shadows under every object, drawn identically on both twins
  so texture can never fake a difference (`game/src/feedback.js`).
- **A gallery** of scene cards with live painted thumbnails and star
  ratings, **12 medals** (First Glance → Perfect Gallery), persistent
  records (findings, best streak, best score) in localStorage, pause,
  itemised victory tally, and tiny WebAudio chimes that rise with your
  streak.

## Run it

Static files, no build step: open `game/index.html`, or
`node serve.ts` and visit http://localhost:8080.
Hand-in entry: `MAKEFUN_OUTPUT_DIR=out node main.ts` writes the dossier.
