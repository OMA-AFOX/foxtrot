// The rules, with nothing to do with the screen. The game moves one square at a time, and the same seed and the same turns always give the same game.
export const W = 13, H = 13, DOOR = 6; // the den's door is above the top row, in the middle
export const WAYS = [[0, -1], [1, 0], [0, 1], [-1, 0]]; // up, right, down, left
export const SNOWBALL = 8; // the cubs build a snowman after every trip home but the first, but 8 at once have a snowball fight and knock one down
export const WARN = 13; // how many steps you get to dodge the crow
const FEATHER = 50, STAYS = 34;

/** What a line of cubs is worth at home: 10, 30, 60, 100, 150... */
export const worth = (n) => 5 * n * (n + 1);
/** Milliseconds between steps. It quickens as you find more cubs. */
export const pace = (found) => Math.max(98, 245 - found * 1.3);

export function makeGame(seed) {
  let s = seed >>> 0; const rnd = () => { s = (Math.imul(1664525, s) + 1013904223) >>> 0; return s / 4294967296; }, roll = (n) => Math.floor(rnd() * n);
  const g = { score: 0, found: 0, home: 0, trips: 0, best: 0, step: 0, way: 2, fox: { x: DOOR, y: -1 }, line: [], joining: null, lost: [], men: [], feather: null, crow: null, rest: 30, over: false }; let ids = 0;
  const at = (list, x, y) => list.findIndex((c) => c.x === x && c.y === y), inside = (x, y) => x >= 0 && y >= 0 && x < W && y < H, porch = (x, y) => Math.abs(x - DOOR) < 2 && y < 2;
  const empty = (x, y) => at(g.line, x, y) < 0 && at(g.lost, x, y) < 0 && at(g.men, x, y) < 0 && !(g.fox.x === x && g.fox.y === y) && !(g.feather?.x === x && g.feather.y === y);
  /** Picks a random square that passes the test, or null */
  const find = (ok) => { for (let i = 0; i < 60; i++) { const x = roll(W), y = roll(H); if (empty(x, y) && ok(x, y)) return { x, y }; } return null; };
  const apart = (x, y) => Math.abs(x - g.fox.x) + Math.abs(y - g.fox.y);
  // Snowmen never touch, not even at the corners, or stand at the edge, so there's always a way round
  const roomy = (x, y) => x > 0 && y > 0 && x < W - 1 && y < H - 1 && !porch(x, y) && !(x === DOOR && y < 3) && !g.men.some((m) => Math.abs(m.x - x) < 2 && Math.abs(m.y - y) < 2);
  const spawn = () => { const want = g.found < 4 ? 1 : g.found < 25 ? 2 : 3; while (g.lost.length < want) { const c = find((x, y) => !porch(x, y) && apart(x, y) > 3); if (!c) break; g.lost.push({ ...c, id: ids++ }); } };

  /** Whether the fox would bump into something by going that way */
  g.blocked = (way) => { const x = g.fox.x + WAYS[way][0], y = g.fox.y + WAYS[way][1]; if (x === DOOR && y === -1) return false; if (!inside(x, y) || at(g.men, x, y) >= 0) return true; const i = at(g.line, x, y); return i >= 0 && (Boolean(g.joining) || i < g.line.length - 1); };
  g.canTurn = (way) => (g.fox.y < 0 ? way === 2 : way !== (g.way + 2) % 4 || (!g.line.length && !g.joining));

  /** One step. `way` is where the fox is heading. Returns what happened, in order. */
  g.go = (way = g.way) => {
    const news = []; if (g.over) return news; if (g.canTurn(way)) g.way = way; g.step++;
    if (g.blocked(g.way)) { const x = g.fox.x + WAYS[g.way][0], y = g.fox.y + WAYS[g.way][1]; g.over = true; news.push({ what: 'bump', into: !inside(x, y) ? 'edge' : at(g.men, x, y) >= 0 ? 'snowman' : 'cub', x, y }); return news; }
    const from = { ...g.fox }; g.fox = { x: from.x + WAYS[g.way][0], y: from.y + WAYS[g.way][1] };
    // A new cub drops in right behind the fox, and the others wait a step to let him in
    if (g.joining) { g.line.unshift({ ...from, id: g.joining.id }); g.joining = null; } else for (let i = g.line.length - 1; i >= 0; i--) { const to = i ? g.line[i - 1] : from; g.line[i].x = to.x; g.line[i].y = to.y; }
    if (g.fox.y < 0) { homeTime(news); return news; }
    const i = at(g.lost, g.fox.x, g.fox.y);
    if (i >= 0) { g.joining = g.lost.splice(i, 1)[0]; g.found++; news.push({ what: 'cub', id: g.joining.id, x: g.fox.x, y: g.fox.y }); spawn(); news.push({ what: 'lost' }); }
    if (g.feather) { if (g.feather.x === g.fox.x && g.feather.y === g.fox.y) { g.score += FEATHER; news.push({ what: 'feather', x: g.fox.x, y: g.fox.y, points: FEATHER }); g.feather = null; } else if (!--g.feather.left) g.feather = null; }
    swoop(news); return news;
  };

  function homeTime(news) {
    const n = g.line.length, points = worth(n); g.score += points; g.home += n; g.best = Math.max(g.best, n); const line = g.line.map((c) => c.id); g.line = []; let built = null, broken = null;
    g.fox = { x: DOOR, y: -1 }; g.way = 2; if (n) g.trips++;
    if (n >= SNOWBALL && g.men.length) broken = g.men.splice(roll(g.men.length), 1)[0]; else if (n && g.trips > 1) { built = find((x, y) => roomy(x, y)); if (built) g.men.push(built); }
    if (g.crow) g.crow = null; g.rest = Math.max(g.rest, 14); news.push({ what: 'home', n, points, line, built, broken });
  }

  /** The Crow King picks a row or a column with a cub in it, waits a moment, then swoops along it. It's always one that the whole line can get clear of in time, with a few steps to spare. */
  function swoop(news) {
    if (!g.crow) {
      if (g.rest > 0) { g.rest--; return; } if (g.line.length < 4 || g.trips < 2 || g.found < 12) return;
      const all = [g.fox, ...g.line], n = g.line.length, lanes = []; for (const row of [true, false]) for (const lane of new Set(g.line.map((c) => (row ? c.y : c.x)))) { const first = all.findIndex((c) => (row ? c.y : c.x) === lane); if (first > 0 && n - first < WARN - 5) lanes.push({ row, lane }); }
      if (!lanes.length) return; g.crow = { ...lanes[roll(lanes.length)], back: rnd() < 0.5, left: WARN }; news.push({ what: 'shadow', ...g.crow }); return;
    }
    if (--g.crow.left) return; const { row, lane } = g.crow, hit = g.line.findIndex((c) => (row ? c.y : c.x) === lane); g.rest = Math.max(20, 48 - g.found * 0.3) + roll(14); const flight = { ...g.crow }; g.crow = null;
    if (hit < 0) { const f = find((x, y) => (row ? y : x) === lane && !porch(x, y)); if (f) g.feather = { ...f, left: STAYS }; news.push({ what: 'miss', ...flight, feather: Boolean(f) }); return; }
    // He takes one cub, and the ones behind it close the gap
    const ids = g.line.map((c) => c.id), taken = { ...g.line[hit] }; ids.splice(hit, 1); g.line.pop(); g.line.forEach((c, i) => { c.id = ids[i]; }); news.push({ what: 'snatch', ...flight, id: taken.id, x: taken.x, y: taken.y });
  }
  spawn(); return g;
}

/** Plays a finished game again from its seed and its turns, each one [step, way]. Returns the game, or null if it couldn't have happened. */
export function replay(seed, turns, longest = 40000) {
  const g = makeGame(seed); let i = 0; while (!g.over) { if (g.step >= longest) return null; let way = g.way; if (i < turns.length && turns[i][0] === g.step) { way = turns[i++][1]; if (!g.canTurn(way) || way === g.way) return null; } g.go(way); } return i === turns.length ? g : null;
}
