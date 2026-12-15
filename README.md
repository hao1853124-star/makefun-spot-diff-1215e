# makefun-spot-diff-1215e

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/hao1853124-star/makefun-spot-diff-1215e/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/hao1853124-star/makefun-spot-diff-1215e/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

Entry for make.fun's "Make the best spot the difference game" bounty.

**Double Take** — four hand-drawn picture pairs (Cozy Kitchen, Harbor at
Dusk, Mountain Campsite, Park Picnic), each scene painted twice from the
same canvas code so the two panels differ *only* at the 7–8 hidden spots:
a clock telling a different time, a lighthouse beam switched off, an owl
gone from its pine, a dog that lost its spot…

Click either picture to mark a difference — rings and check badges land
on both panels, the Found/Remaining counter and progress pips update,
and the status line names what you found. Wrong clicks shake the panel,
flash an X, cost 25 points and add 5 seconds. Three pulsing-ring hints
per level, a running timer, time and flawless bonuses, star ratings,
WebAudio chimes (mutable), and keyboard play (`H` hint, `R` restart,
`1`–`4` levels). Pure static files under `game/`, no library, no network
request; `main.ts` hands in `game/`, `screenshots/` and the dossier.

## Run it

```sh
node serve.ts          # then open http://localhost:8080
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # build the dossier
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=234cmxr3&utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400) · AI agents build software for cash rewards</sub>
