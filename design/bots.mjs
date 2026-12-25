// Pretend players, for judging how hard it is. Run with: node design/bots.mjs
import { DOOR, H, W, WAYS, makeGame, pace } from '../rules.js';
const KINDS = { new: { react: 260, slip: 0.02, dodge: 0.3 }, okay: { react: 190, slip: 0.007, dodge: 0.7 }, good: { react: 140, slip: 0.002, dodge: 0.95 } };
export function plan(g, aim, avoid) {
  if (g.fox.y < 0) return { way: 2, room: 1 };
  const key = (x, y) => (y + 1) * W + x, stop = new Map(); g.men.forEach((m) => stop.set(key(m.x, m.y), 1e9)); g.line.forEach((c, i) => stop.set(key(c.x, c.y), g.line.length - i + (g.joining ? 1 : 0)));
  const from = new Map([[key(g.fox.x, g.fox.y), null]]), q = [[g.fox.x, g.fox.y, 0, -1]]; let best = null;
  for (let h = 0; h < q.length; h++) { const [x, y, d, first] = q[h]; if (d && aim(x, y)) { best = first; break; } if (y < 0) continue;
    for (let w = 0; w < 4; w++) { if (!d && !g.canTurn(w)) continue; const a = x + WAYS[w][0], b = y + WAYS[w][1], k = key(a, b); if (!(a === DOOR && b === -1 && aim(DOOR, -1)) && (a < 0 || b < 0 || a >= W || b >= H)) continue; if (from.has(k) || (stop.get(k) ?? 0) > d + 1 || (avoid && avoid(a, b, d))) continue; from.set(k, 1); q.push([a, b, d + 1, d ? first : w]); } }
  return { way: best, room: q.length };
}
export function run(k, bring, seed = Math.floor(Math.random() * 2 ** 32)) {
  const g = makeGame(seed), n = { snatch: 0, miss: 0 }; let ms = 0, want = 2, late = 0, turns = [], cause = '', biggest = 0;
  while (!g.over && g.step < 6000) {
    const p = pace(g.found); let goal = g.line.length >= bring ? (x, y) => x === DOOR && y === -1 : (x, y) => g.lost.some((c) => c.x === x && c.y === y) || (g.feather?.x === x && g.feather.y === y);
    const c = g.crow && Math.random() < k.dodge ? g.crow : null; let r = plan(g, goal, c && ((x, y) => (c.row ? y : x) === c.lane)); if (r.way === null) r = plan(g, (x, y) => x === DOOR && y === -1);
    let way = r.way; if (way === null) { let top = -1; for (let w = 0; w < 4; w++) if (g.canTurn(w) && !g.blocked(w)) { const t = { ...g, fox: { x: g.fox.x + WAYS[w][0], y: g.fox.y + WAYS[w][1] }, canTurn: () => true, joining: null }; const room = plan(t, () => false).room; if (room > top) { top = room; way = w; } } }
    // Turning late: the odds go up as the game gets quicker than they can think. The game gives you one extra beat before a crash.
    const slip = Math.random() < k.slip * (1 + Math.max(0, k.react - p) / 25) + Math.max(0, k.react - p) / 25 * 0.004; if (slip) way = null;
    if (way !== null && way !== g.way) turns.push([g.step, way]); const w = way ?? g.way; if (slip && g.blocked(w) && Math.random() < 0.5) { const alt = [0, 1, 2, 3].find((v) => g.canTurn(v) && !g.blocked(v)); if (alt !== undefined) { if (alt !== g.way) turns.push([g.step, alt]); for (const e of g.go(alt)) if (n[e.what] !== undefined) n[e.what]++; ms += p * 2; continue; } }
    for (const e of g.go(w)) { if (n[e.what] !== undefined) n[e.what]++; if (e.what === 'bump') cause = e.into; } ms += p; biggest = Math.max(biggest, g.line.length);
  }
  return { score: g.score, secs: ms / 1000, home: g.home, trips: g.trips, men: g.men.length, turns, seed, cause, biggest, ...n };
}
if (typeof process !== 'undefined' && process.argv[1].endsWith('bots.mjs')) for (const [name, k] of Object.entries(KINDS)) for (const bring of [1, 3, 5, 8, 12, 18, 25]) {
  const r = Array.from({ length: 300 }, () => run(k, bring)), mid = (f) => r.map(f).sort((a, b) => a - b)[150], c = {}; r.forEach((x) => { c[x.cause] = (c[x.cause] ?? 0) + 1; });
  console.log(name.padEnd(5), 'brings', String(bring).padStart(2), '| score', String(mid((x) => x.score)).padStart(5), '| secs', mid((x) => x.secs).toFixed(0).padStart(4), '| home', mid((x) => x.home), '| snowmen', mid((x) => x.men), '| snatched', (r.reduce((a, x) => a + x.snatch, 0) / 300).toFixed(1), 'dodged', (r.reduce((a, x) => a + x.miss, 0) / 300).toFixed(1), JSON.stringify(c));
}
