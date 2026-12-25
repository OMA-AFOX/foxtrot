# Foxtrot

A snake game with a fox and his cubs. Collect the lost cubs, and lead the line home through the snow.

**Try it:** https://afox.im/experiments/foxtrot/

## How it works

Every cub you find joins the line behind the fox. Take them to the den whenever you like, but a longer line is worth far more: one cub scores 10, five score 150 and ten score 550.

- A marker over the den shows what the line is worth right now.
- After each trip home but the first, the cubs build a snowman, which is one more thing to steer round. Bring 8 at once and they have a snowball fight and knock one down.
- The Crow King goes for long lines. A red stripe shows where he'll swoop and fills up as he gets ready. Get every cub off it and he misses, and may drop a golden feather worth 50. If not, he takes one cub. The stripe is always one the line can get clear of in time.
- It gets quicker as you find more cubs, and the light goes from morning to a snowy night.
- When you're about to crash, you get a moment longer to turn away.

Arrow keys or WASD, or swipe. P pauses.

## Files

HTML, CSS and JavaScript. There is nothing to install or build.

- `rules.js`: the game itself, one square at a time. It knows nothing about the screen, and the same seed and turns always give the same game.
- `rules.test.mjs`: tests for the rules. Run them with `node --test`.
- `design/bots.mjs`: pretend players, for judging how hard it is. Run them with `node design/bots.mjs`.
- `main.js`: the flow of a game, the messages and the controls.
- `scene.js`: the 3D clearing and everything that moves in it. `HOURS` holds the light for each time of day.
- `models.js` and `kit.js`: the foxes, the crow and the scenery, built in code.
- `scores.js`: the Scores button. It's kept in the site's repo, which also checks each run with a copy of `rules.js`, so change both together.
- `sound.js` and `music.js`: the effects and the tune. `tune.mp3` is a real foxtrot, made by `soundtrack/games.py` in [Tailwind](https://github.com/OMA-AFOX/tailwind).
- `design/cover.html`: the thumbnail. Open it at 1200 × 800 and photograph it.
- `vendor/three.js`: a cut-down build of [three.js](https://threejs.org) (MIT licence). `fonts/`: Baloo 2 (Open Font License).

## Run it

```bash
npx serve .
```

## Publishing

This repo has no website of its own. [arthur-fox-consulting](https://github.com/OMA-AFOX/arthur-fox-consulting) copies the `main` branch into `/experiments/foxtrot/` when it is deployed, so changes here go live the next time that site is published. Keep links relative.
