# 🌻 Sunpetal Acres — a gardening game

[![make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/0xtaaaa/gardening-game/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/0xtaaaa/gardening-game/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

An entry for the [make.fun best gardening game bounty](https://make.fun/bounty/best-gardening-game-20261201-2200).

Plant, water, feed, and harvest across four seasons in **Sunpetal Acres**. Four beds, eight crops on different schedules — the quick strawberry in 2 days, the long melon in 8 — soil that stays wet overnight and dries one step a day, a watering can that runs dry and refills at the pond, compost that doubles a plot's growth for two days, and a season calendar where the featured crop pays double — plant for today, or plant for the season?

## How to play

- **1 / 2 / 3 / 4** — Seeds, Watering Can, Harvest Hand, Compost (or click the toolbelt)
- **Click a plot** — plant the selected seed, water the soil, pick a ripe crop, or feed it compost
- **Click the pond** (or press **R**) — refill the watering can
- **Space** — end the day: watered crops grow overnight, dry soil stalls them
- **Sell harvest** — turn the basket into coins; the season's featured crop pays ×2
- **Goal** — earn 300🪙 by the end of Autumn (Day 30); the year runs 40 days

Crops: Strawberry (2 days) · Radish (3) · Lettuce (4) · Sunflower (4) · Carrot (4, hardy all year) · Tomato (5, summer) · Pumpkin (6, autumn prize) · Melon (8, the long bet). Out-of-season crops grow half as fast, a fed plot grows twice as fast for two days, and a plot left dry for three days withers.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

Static files only — no build step, no network. `game/index.html` opens in desktop Chrome and plays offline.

## Layout

- `game/index.html` — page, panels, styles
- `game/src/main.js` — boot, game loop, action wiring
- `game/src/state.js` — plots, soil, seeds, compost, basket, coins, day advancement
- `game/src/crops.js` — crop schedules, growth rates, seasons, prices, compost
- `game/src/seasons.js` — the year's calendar and featured-crop rewards
- `game/src/layout.js` — screen geometry shared by render and input
- `game/src/render.js` — canvas drawing: beds, crops at every stage, pond, can
- `game/src/input.js` — keyboard and mouse
- `game/src/hud.js` — seed pouch, season calendar, harvest basket, toolbelt
- `game/src/audio.js` — synthesized WebAudio sounds
- `game/src/shots.js` — scripted screenshot states (`?shot=beds|watering|harvest|season`)

MIT licensed. Original art, names, and code — no assets borrowed from anywhere.
