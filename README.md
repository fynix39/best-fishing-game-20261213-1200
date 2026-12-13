# Tide Ledger of Port Sable

[![make.fun bounty](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/fynix39/best-fishing-game-20261213-1200/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/fynix39/best-fishing-game-20261213-1200/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)

One harbour day, 06:00 to the 20:00 ledger bell. You fish the tide-turning
water of Port Sable — Sable Pier, the Kelp Steps, Lantern Shoal, Gullmarket
Dock — while Chef Marisol Vane, Old Tam, the critic Ines Quill, Pip of the
Pier and Harbourmaster Odo wait on the market contracts you signed at dawn.

The tide and the weather decide what rises: glass calm brings kelp wrasse,
silver rain stirs the gilded mooncarp, a squall makes rare fish reckless.
Aim the cast, charge its power, strike on the bite, then read the fight —
every species surges to its own rhythm, telegraphed before it runs. Hold to
reel, let go when it gathers, or the line snaps and the ledger records a loss.

## The day

- **14 species**, from Copper Sprat to the King of the Ledger, each with its
  own spots, tide, weather, weight, price and fighting rhythm.
- **10 market contracts** with named buyers, minimum weights and deadlines.
- **8 tackle upgrades** at Tam's shop: rods, lines, bait, an iced creel, a
  storm lantern — gear that changes the cast, the bite and the fight.
- **Tide + weather systems** that move the fish, not just the sky.
- A **catch log and end-of-day ledger** that show exactly what the day was worth.

## How to play

- **A/D or mouse** — aim the cast
- **Hold Space / mouse, release** — charge power and throw
- **Space / click on the bite** — strike
- **Hold to reel, release on the surge** — land it without snapping the line
- **1–4** — fishing spots · **C** contracts · **L** log · **B** shop
- **P** — autopilot fishes the day · **R** — new day
- `?seed=N` replays a harbour day exactly; `?auto=1` demos it;
  `?shot=1..4` poses the four screenshot scenes.

Static files under `game/`, no network, art drawn in code, sound synthesised
with WebAudio. `main.ts` hands the game in; `tools/verify.mjs` audits the
simulation headlessly (autopilot finishes full days on seeds 1–10) and
`tools/shots.mjs` re-renders the screenshots in headless Chrome.
