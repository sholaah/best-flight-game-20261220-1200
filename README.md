# SAYAP SUBAK — your wings are rice terraces: flood to dive, rain to climb and harvest — 216 petak · 12 subak routes · 9 missions · 6 pilots · 18 feats

[![make.fun competition](https://make.fun/badge/best-flight-game-20261220-1200.svg)](https://make.fun/c/best-flight-game-20261220-1200)
[![rank](https://make.fun/badge/best-flight-game-20261220-1200/sholaah/best-flight-game-20261220-1200/rank.svg)](https://make.fun/c/best-flight-game-20261220-1200)
[![reward](https://make.fun/badge/best-flight-game-20261220-1200/sholaah/best-flight-game-20261220-1200/reward.svg)](https://make.fun/c/best-flight-game-20261220-1200)

Entry for the make.fun competition [best-flight-game-20261220-1200](https://make.fun/c/best-flight-game-20261220-1200).

## The twist

Your aircraft's wings **are** Bali rice terraces — five stepped petak plots per wing,
with stone bunds, irrigation channels, a thatched hut and a farmer working the steps.

- **Flood the wings** (F, skim Lake Batur or a cloud): the petak mirrors fill blue,
  the plane gets heavy, sinks and dives fast.
- **Rain them dry** (Space over golden dry petak): water falls, fields turn green,
  the wings lighten and the plane climbs.

Water is lift, weight and score at once. Every climb or dive is a farming decision.

## The valley

Fly chase-view over Tegalalang-style terraces toward Mt Agung and Mt Batur: 216 petak
on 12 named subak routes (Tegalalang, Jatiluwih, Sidemen, Munduk, Pupuan, Rendang,
Campuhan, Kintamani, Selat, Payangan, Bayan, Sembalun), meru temple towers, candi
bentar split gates, palm groves, Lake Batur scoop zones, sawah runways and glowing
target rings ahead. Nine rotating mission kinds (rain 3 dry petak, scoop the lake,
thread 4 rings, land on the runway, deliver harvest to Panen Raya, ride the muson
gust, harvest cloud water, fly frugal, Dewi Sri's blessing), six named pilots,
eighteen feats, six hotbar upgrades, six weather patterns. Counts are computed from
the data tables in `game/src/data-routes.js` and `game/src/data-pilots-missions.js`.

## Controls

| Key | Action |
|---|---|
| ← → / A D | bank |
| ↑ ↓ / W S | climb / dive |
| Shift / Ctrl, mouse wheel | throttle |
| Space | rain — lighten and climb |
| F | flood / scoop — heavy and dive |
| Mouse move | lean |
| 1–6 | buy hotbar upgrades with score |
| P / R / M | pause / restart / mute |

## Run locally

```sh
node serve.ts        # then open http://localhost:8321/
```

Deterministic screenshot scenes: `?shot=cover`, `?shot=storm`, `?shot=night`,
`?shot=menu` (optional `&seed=N`).

## Source layout

- `game/src/main.js` — game loop, score, feats, upgrades, modes
- `game/src/flight-model.js` — flooded wings dive, dry wings climb
- `game/src/world-terraces.js` — 216 petak, rings, lakes, runways, weather, missions
- `game/src/render-sky.js` — dusk sky, Agung & Batur, haze ridges, clouds
- `game/src/render-terrain.js` — terrace bands, petak fields, villages, rings, rain
- `game/src/render-plane.js` — the terrace-winged aircraft
- `game/src/render-hud.js` — instruments, NEXT/THEN cards, minimap, hotbar, footer
- `game/src/input-controls.js` — keyboard, mouse lean, wheel throttle
- `game/src/audio-synth.js` — WebAudio gamelan plinks, gong, engine hum
- `game/src/data-routes.js` — 12 subak routes, 216 petak, weather, upgrades
- `game/src/data-pilots-missions.js` — 6 pilots, 9 missions, 18 feats
- `game/src/shots-scenes.js` — deterministic screenshot scenes

No libraries, no network, no assets — canvas 2D and synthesised audio only.

## License

MIT — see [LICENSE](LICENSE).
