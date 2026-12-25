// Foxtrot: the flow of the game and the controls. The rules are in rules.js, and the picture is in scene.js.
import { pausing } from './pause.js';
import { DOOR, WARN, makeGame, pace, worth } from './rules.js';
import { makeScene } from './scene.js';
import { arcade } from './scores.js';
import { fx, isMuted, lively, mute, wake } from './sound.js';
const $ = (id) => document.getElementById(id), store = { get(k) { try { return Number(localStorage.getItem(`foxtrot-${k}`)) || 0; } catch { return 0; } }, set(k, v) { try { localStorage.setItem(`foxtrot-${k}`, v); } catch { /* private mode */ } } };
// A run is its starting number and the turns taken, so the scoreboard can play it again to check it
const board = arcade('foxtrot'); let g = null, playing = false, turns = [], queue = [], since = 0, extra = 0, over = 0, world = null, told = new Set(), show = null, record = false;
try { world = makeScene($('stage')); } catch (e) { console.error(e); $('text').textContent = 'This game needs 3D graphics, and this browser has them switched off.'; $('go').hidden = true; }

let tipUntil = 0; function tip(text, hold = 3, alarm = false) { $('tip').textContent = text; $('tip').classList.toggle('alarm', alarm); $('tip').classList.toggle('on', Boolean(text)); tipUntil = performance.now() + hold * 1000; } const once = (id, text, hold) => { if (told.has(id)) return; told.add(id); tip(text, hold); };
function float(text, x, y, big = false) { const p = document.createElement('div'), [a, b] = world.place(x, y); p.className = big ? 'pop big' : 'pop'; p.textContent = text; p.style.left = `${Math.max(60, Math.min(innerWidth - 60, a))}px`; p.style.top = `${b}px`; document.body.append(p); setTimeout(() => p.remove(), 1300); }
let shown = 0; function hud() { const n = g.line.length + (g.joining ? 1 : 0); $('score').textContent = shown; $('line').textContent = n ? `${n} in line` : 'Find the lost cubs'; $('worth').textContent = `+${worth(n)}`; $('den').classList.toggle('on', n > 0 && playing); }
// The marker over the den follows it as the camera moves
function marker() { const [x, y] = world.place(DOOR, -1, 1.35); $('den').style.left = `${x}px`; $('den').style.top = `${y}px`; }
/** Everyone off the stripe? Says so, or says how many aren't */
let safe = false; function crowWatch() { const c = g.crow; if (!c) return; const on = [g.fox, ...g.line].slice(1).filter((a) => (c.row ? a.y : a.x) === c.lane).length + (g.joining && (c.row ? g.joining.y : g.joining.x) === c.lane ? 1 : 0); world.danger(1 - (c.left - 1) / WARN, !on); if (on) tip('The crow’s coming! Get every cub off the red stripe', 2, true); else { if (!safe) fx.safe(); tip('All clear. Stay off the stripe until he’s gone', 2); } safe = !on; }

function start() {
  wake(); lively(); board.hide(); g = makeGame(board.begin()); turns = []; queue = []; since = 0; extra = 0; over = 0; shown = 0; told = new Set(); playing = true; world.clear(); world.setHour(0); world.sync(g, true); world.title(false); $('panel').hidden = true; document.body.classList.add('playing'); hud(); $('stage').focus({ preventScroll: true });
  once('go', matchMedia('(pointer: coarse)').matches ? 'Swipe to turn. Find a lost cub' : 'Arrow keys to turn. Find a lost cub', 6);
}

/** One step of the game, and everything it sets off */
function step() {
  let way = g.way; if (g.fox.y >= 0) while (queue.length) { const w = queue.shift(); if (w !== g.way && g.canTurn(w)) { way = w; break; } }
  if (way !== g.way) turns.push([g.step, way]); const news = g.go(way), cubs = g.line.length + (g.joining ? 1 : 0); if (!g.over && !news.some((n) => n.what === 'home')) { const hit = news.find((n) => n.what === 'snatch'); if (hit) world.swoop(hit, hit); world.sync(g); world.print(); fx.step(); }
  for (const n of news) {
    if (n.what === 'cub') { fx.cub(cubs - 1); world.sparkle(n.x, n.y, 7, '#ffcf4a'); if (!g.trips && cubs < 3) tip('Now take him home, in through the glowing door', 60); else if (!g.trips) tip('Take them home, in through the glowing door', 60); else if (g.trips === 1 && cubs === 1) once('more', 'This time, find a few before you go home. A longer line is worth far more', 5); }
    if (n.what === 'feather') { fx.feather(); shown += n.points; float(`+${n.points}`, n.x, n.y); world.sparkle(n.x, n.y, 12, '#ffd34d'); }
    if (n.what === 'shadow') { fx.shadow(); world.warn(n); safe = false; }
    if (n.what === 'miss') { fx.swoop(); fx.missed(); world.swoop(n, null); store.set('crow', 1); tip(n.feather ? 'He missed! Grab the golden feather for 50' : 'He missed!', 3); }
    if (n.what === 'snatch') { fx.swoop(); fx.snatch(); if (navigator.vibrate) navigator.vibrate(50); store.set('crow', 1); tip('He got one! Next time, get them all off the stripe', 3.5); }
    if (n.what === 'home') { safe = false; arrive(n); }
    if (n.what === 'bump') { playing = false; over = 1.5; show = n; world.bump(n.x, n.y); fx.bump(); tip(''); if (navigator.vibrate) navigator.vibrate(90); document.body.classList.remove('playing'); $('den').classList.remove('on'); }
  }
  if (playing) crowWatch(); hud();
}
function arrive(n) {
  queue = []; tip(''); if (!n.n) { world.sync(g); return; } world.homecoming(n.line, (i) => { fx.home(i); shown += 10 * (i + 1); $('score').textContent = shown; $('line').textContent = `${n.n - i - 1 || 'All'} ${n.n - i - 1 ? 'to go' : 'home safe'}`; $('den').classList.remove('on'); }, () => {
    shown = g.score; float(`+${n.points}`, DOOR, 0, true); fx.tucked(); world.sync(g, true); if (n.broken) { fx.burst(); tip('Snowball fight! They knocked a snowman down', 3); } else if (n.built) { fx.build(); once('man', `The cubs built a snowman. Mind you don’t run into it`, 5); } hud(); since = 0;
  });
}
function finish() {
  const best = store.get('best'); record = g.score > best; if (record) store.set('best', g.score); const n = g.home, left = g.line.length + (g.joining ? 1 : 0);
  $('title').textContent = record && best ? 'Your best yet' : { edge: 'Into the fence', snowman: 'Into a snowman', cub: 'What a pile-up' }[show.into]; $('text').textContent = `You got ${!n ? 'no cubs' : n === 1 ? '1 cub' : `${n} cubs`} home and scored ${g.score}.${g.best > 2 ? ` Your longest line was ${g.best}.` : ''}${!n ? ' Cubs only count once you’ve led them in through the den’s door.' : left > 2 ? ` The ${left} still in line would have been worth ${worth(left)}.` : ''}`; $('go').textContent = 'Go again'; best_(); $('panel').hidden = false; $('panel').classList.add('after'); board.end(g.score, turns); $('go').focus({ preventScroll: true });
}
const best_ = () => { $('best').textContent = store.get('best') ? `Best score ${store.get('best')}` : ''; };

// ---------- controls ----------
function turn(way) { if (!playing || world.busy) return; const last = queue.at(-1) ?? g.way; if (way === last || (way === (last + 2) % 4 && (g.line.length || g.joining || queue.length))) return; if (queue.length < 2) queue.push(way); else queue[1] = way; }
const KEYS = { ArrowUp: 0, KeyW: 0, ArrowRight: 1, KeyD: 1, ArrowDown: 2, KeyS: 2, ArrowLeft: 3, KeyA: 3 };
addEventListener('keydown', (e) => { const way = KEYS[e.code]; if (way === undefined || !playing) return; e.preventDefault(); if (!e.repeat) turn(way); });
// A swipe counts as soon as it's clear which way it's going, and one long wiggle can make several turns
let touch = null; const stage = $('stage'); stage.addEventListener('pointerdown', (e) => { touch = [e.clientX, e.clientY]; stage.setPointerCapture?.(e.pointerId); }); stage.addEventListener('pointermove', (e) => { if (!touch) return; const dx = e.clientX - touch[0], dy = e.clientY - touch[1]; if (Math.max(Math.abs(dx), Math.abs(dy)) < 22) return; touch = [e.clientX, e.clientY]; if (Math.abs(Math.abs(dx) - Math.abs(dy)) < 5) return; turn(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : dy > 0 ? 2 : 0); }); for (const t of ['pointerup', 'pointercancel']) stage.addEventListener(t, () => { touch = null; });
$('go').addEventListener('click', start); const label = () => { $('sound').textContent = isMuted() ? 'Sound off' : 'Sound on'; }; $('sound').addEventListener('click', () => { mute(!isMuted()); label(); }); label(); best_();

// ---------- behind the title: a line of cubs out for a walk ----------
const loop = []; for (let x = 2; x < 11; x++) loop.push([x, 5]); for (let y = 6; y < 10; y++) loop.push([10, y]); for (let x = 9; x > 1; x--) loop.push([x, 9]); for (let y = 8; y > 5; y--) loop.push([2, y]);
let stroll = 0, strollAt = 0; const parade = (jump) => { const at = (i) => { const [x, y] = loop[((strollAt - i) % loop.length + loop.length) % loop.length]; return { x, y, id: i - 1 }; }, fox = at(0); world.sync({ fox, line: Array.from({ length: 9 }, (_, i) => at(i + 1)), joining: null, lost: [], men: [{ x: 6, y: 7 }], feather: null, home: 0 }, jump); };

if (world) {
  const pause = pausing({ can: () => playing, change: (on) => { if (!on) last = performance.now(); } }); const resize = () => world.resize(innerWidth, innerHeight); addEventListener('resize', resize); resize(); parade(true); let last = 0;
  const tick = (dt, draw = true) => {
    if (!g) { stroll += dt / 0.26; while (stroll >= 1) { stroll--; strollAt++; parade(); } world.draw(dt, stroll, 3.8, draw); return; }
    if (over > 0) { over -= dt; if (over <= 0) finish(); } if (!playing || world.busy) { world.draw(dt, 1, 0, draw); return; }
    const every = (pace(g.found) / 1000) * (g.crow && !store.get('crow') ? 1.5 : 1); /* the first time you ever meet the crow, he comes slowly */ since += dt;
    while (since >= every && playing && !world.busy) {
      // About to crash? You get a moment longer to turn away
      const next = queue.find((w) => w !== g.way && g.canTurn(w)) ?? g.way; if (g.fox.y >= 0 && g.blocked(next) && extra < Math.max(0.2, every)) { if (!extra) { fx.skid(); world.puff(g.fox.x, g.fox.y, 4); } extra += since - every + 1e-6; since = every; break; }
      since -= every; if (extra) since = 0; extra = 0; step();
    }
    world.draw(dt, playing ? Math.min(1, since / every) : 1, playing && !world.busy ? 1 / every : 0, draw);
  };
  const draw = world.draw; world.draw = (...a) => { draw(...a); marker(); };
  const frame = (now) => { if (!window.__still) requestAnimationFrame(frame); const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; try { if (!pause.on) tick(dt); if ($('tip').textContent && now > tipUntil) tip(''); } catch (e) { console.error(e); } }; requestAnimationFrame(frame);
  Object.assign(window, { __fox: { world, tick, turn, start, turns: () => turns, get g() { return g; }, get playing() { return playing; }, get queue() { return queue; } } });
}
