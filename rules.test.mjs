import assert from 'node:assert/strict';
import { test } from 'node:test';
import { run } from './design/bots.mjs';
import { DOOR, H, SNOWBALL, W, WARN, makeGame, pace, replay, worth } from './rules.js';
const okay = { react: 190, slip: 0.007, dodge: 0.7 };

test('the same seed and turns give the same game, and other turns are refused', () => {
  for (let seed = 1; seed < 150; seed++) { const r = run(okay, 3 + (seed % 14), seed); if (!r.cause) continue; const g = replay(seed, r.turns); assert.equal(g?.score, r.score); assert.equal(replay(seed, [...r.turns, [g.step + 5, 1]]), null, 'turns after the crash'); if (r.turns.length > 4) assert.equal(replay(seed, [r.turns[1], r.turns[0]]), null, 'turns out of order'); }
});
test('nothing ever overlaps, and the line never breaks', () => {
  for (let seed = 1; seed < 60; seed++) {
    const r = run(okay, 6, seed), g = makeGame(seed); let i = 0;
    while (!g.over) {
      const way = r.turns[i]?.[0] === g.step ? r.turns[i++][1] : g.way, before = g.line.length; const news = g.go(way); if (g.over || g.step > 5999) break;
      const spots = [...(g.joining ? [] : [g.fox]), ...g.line, ...g.lost, ...g.men, ...(g.joining ? [g.joining] : [])].map((c) => `${c.x},${c.y}`); assert.equal(new Set(spots).size, spots.length, `seed ${seed} step ${g.step}`);
      let last = g.fox; for (const c of g.line) { assert.equal(Math.abs(c.x - last.x) + Math.abs(c.y - last.y), 1); last = c; } for (const m of g.men) assert.ok(!(Math.abs(m.x - DOOR) < 2 && m.y < 2), 'the door stays clear');
      if (news.some((n) => n.what === 'home')) assert.equal(before > 0 || g.line.length === 0, true);
    }
  }
});
test('every free square can always be reached, whatever the cubs build', () => {
  for (let seed = 1; seed < 40; seed++) {
    const r = run({ react: 90, slip: 0, dodge: 1 }, 1, seed), g = makeGame(seed); let i = 0; while (!g.over && g.step < 3000) g.go(r.turns[i]?.[0] === g.step ? r.turns[i++][1] : g.way);
    const solid = new Set(g.men.map((m) => m.y * W + m.x)), seen = new Set([DOOR]), q = [DOOR]; while (q.length) { const c = q.pop(), x = c % W, y = Math.floor(c / W); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = (y + b) * W + x + a; if (x + a < 0 || y + b < 0 || x + a >= W || y + b >= H || solid.has(k) || seen.has(k)) continue; seen.add(k); q.push(k); } } assert.equal(seen.size, W * H - solid.size);
  }
});
test('the whole line can always get clear of the crow by keeping off his stripe', () => {
  for (let seed = 1; seed < 80; seed++) { const r = run(okay, 14, seed), g = makeGame(seed); let i = 0, c = null, off = true, steps = 0; while (!g.over && g.step < 5999) { const news = g.go(r.turns[i]?.[0] === g.step ? r.turns[i++][1] : g.way); for (const n of news) { if (n.what === 'shadow') { c = n; off = true; steps = 0; } if (n.what === 'snatch') assert.ok(!off, `seed ${seed}`); if (n.what === 'home') c = null; } if (c) { steps++; if ((c.row ? g.fox.y : g.fox.x) === c.lane) off = false; } } }
});
test('longer lines are worth more each, and the crow gives fair warning', () => { assert.deepEqual([1, 2, 3, 4].map(worth), [10, 30, 60, 100]); assert.ok(worth(12) > 12 * worth(1) * 6); assert.ok((WARN * pace(500)) / 1000 > 0.8); assert.ok(SNOWBALL > 6); });
