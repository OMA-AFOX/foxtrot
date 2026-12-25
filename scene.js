// Draws the clearing and everyone in it. It's told what happens and never decides anything itself.
import { AdditiveBlending, CanvasTexture, CircleGeometry, Color, DirectionalLight, DoubleSide, Fog, HemisphereLight, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, MeshStandardMaterial, NeutralToneMapping, PerspectiveCamera, PlaneGeometry, Quaternion, Scene, Sprite, SpriteMaterial, Vector3, WebGLRenderer } from './vendor/three.js';
import { PAINT, dice, mesh } from './kit.js';
import { makeCrow, makeDen, makeFeather, makeFence, makeFox, makeSnowman, makeTree, trot } from './models.js';
import { DOOR, H, W } from './rules.js';
const X = (x) => x - (W - 1) / 2, Z = (y) => y - (H - 1) / 2, near = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)), smooth = (t) => t * t * (3 - 2 * t), pop = (t) => (t >= 1 ? 1 : 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2);
const turnTo = (a, b, k, dt) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * (1 - Math.exp(-k * dt));

// The light changes as more cubs get home: morning, afternoon, sunset, night with snow falling, and round again
const HOURS = [
  { sky: '#bfe3ff', snow: '#ffffff', alt: '#e3efff', sun: '#fffaf2', power: 2.9, up: '#eaf4ff', down: '#b9c9ee', fill: 1.75, dir: [-6, 11, 5], fall: 0, glow: 0.35 },
  { sky: '#ffe9c4', snow: '#fffdf8', alt: '#fbeedd', sun: '#ffe9c0', power: 2.9, up: '#fff3e0', down: '#e0c8d8', fill: 1.55, dir: [7, 8.5, 4], fall: 0, glow: 0.45 },
  { sky: '#ffc3cc', snow: '#fff1f4', alt: '#f8dbe8', sun: '#ffc6a8', power: 2.5, up: '#ffdfe8', down: '#b09ad6', fill: 1.5, dir: [9, 6, 3], fall: 0.35, glow: 0.8 },
  { sky: '#25356f', snow: '#a3b6ea', alt: '#8da2dc', sun: '#ffe9d6', power: 2.0, up: '#c3d0ff', down: '#7b74b4', fill: 1.7, dir: [-5, 11, 4], fall: 1, glow: 1.25 },
].map((h) => ({ ...h, ...Object.fromEntries(['sky', 'snow', 'alt', 'sun', 'up', 'down'].map((k) => [k, new Color(h[k])])) }));

export function makeScene(canvas) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); renderer.toneMapping = NeutralToneMapping; renderer.shadowMap.enabled = true;
  const scene = new Scene(), camera = new PerspectiveCamera(30, 1, 0.5, 120); scene.background = new Color(); scene.fog = new Fog('#ffffff', 30, 60);
  const hemi = new HemisphereLight('#fff', '#fff', 1), sun = new DirectionalLight('#fff', 2); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, near: 1, far: 40 }); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.035; scene.add(hemi, sun, sun.target);

  // ---------- the clearing ----------
  const tiles = document.createElement('canvas'); tiles.width = W * 32; tiles.height = H * 32; const paint = tiles.getContext('2d'); paint.fillStyle = '#ffffff'; paint.fillRect(0, 0, W * 32, H * 32); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if ((x + y) % 2) { paint.fillStyle = '#eaf1fd'; paint.beginPath(); paint.roundRect(x * 32 + 1, y * 32 + 1, 30, 30, 9); paint.fill(); }
  const map = new CanvasTexture(tiles); map.colorSpace = 'srgb'; map.anisotropy = 8; const floorPaint = new MeshStandardMaterial({ map, roughness: 1 }), floor = new Mesh(new PlaneGeometry(W, H).rotateX(-Math.PI / 2), floorPaint); floor.receiveShadow = true;
  const landPaint = new MeshStandardMaterial({ roughness: 1 }), land = new Mesh(new PlaneGeometry(120, 90).rotateX(-Math.PI / 2), landPaint); land.position.y = -0.03; land.receiveShadow = true; scene.add(land, floor);
  const den = makeDen(); den.root.position.set(X(DOOR), 0, Z(-1) + 0.35); scene.add(den.root);
  const many = (g, places, shadow = true) => { const m = new InstancedMesh(g, PAINT, places.length), q = new Quaternion(), up = new Vector3(0, 1, 0); places.forEach(([x, z, turn, size], i) => m.setMatrixAt(i, new Matrix4().compose(new Vector3(x, 0, z), q.setFromAxisAngle(up, turn), new Vector3(size, size, size)))); m.castShadow = m.receiveShadow = shadow; m.frustumCulled = false; scene.add(m); return m; };
  const fence = [], hw = W / 2 + 0.12, hh = H / 2 + 0.12; for (let x = 0; x < W; x++) { fence.push([X(x), hh, 0, 1]); if (Math.abs(x - DOOR) > 1) fence.push([X(x), -hh, 0, 1]); } for (let y = 0; y < H; y++) fence.push([-hw, Z(y), Math.PI / 2, 1], [hw, Z(y), Math.PI / 2, 1]); fence.push([hw + 0.5, hh, 0, 1].map((v, i) => (i ? v : v)));
  many(makeFence(), fence.slice(0, -1));
  const roll = dice(23), woods = [[], [], []]; for (let i = 0; i < 420; i++) { const x = (roll() - 0.5) * 52, z = -30 + roll() * 47, front = z > hh; if (Math.abs(x) < hw + 1.15 && z > -hh - 1.3 && z < hh + 1.2) continue; if (Math.abs(x) < 4 && z > -hh - 3.6 && z < 0) continue; if (front && z < hh + 2.4) continue; if (woods.flat().some(([a, b]) => Math.hypot(a - x, b - z) < 1.55)) continue; woods[i % 3].push([x, z, roll() * 6, front ? 0.62 : 0.8 + roll() * 0.55]); }
  woods.forEach((w, i) => many(makeTree(i * 7 + 3), w));

  // ---------- soft round pictures for puffs, sparks and glows ----------
  const soft = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#ffffffff'); r.addColorStop(0.45, '#ffffffaa'); r.addColorStop(1, '#ffffff00'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new CanvasTexture(c); })();
  const halo = new Sprite(new SpriteMaterial({ map: soft, color: '#ffb14a', blending: AdditiveBlending, transparent: true, depthWrite: false, depthTest: false, fog: false })); halo.scale.setScalar(3); halo.position.set(X(DOOR), 0.65, Z(-1) + 0.6); scene.add(halo);
  const bits = [], spare = []; function bit(x, y, z, vx, vy, vz, size, life, colour, grow = 0, fall = 5) { let s = spare.pop(); if (!s) { s = new Sprite(new SpriteMaterial({ map: soft, transparent: true, depthWrite: false })); s.visible = false; scene.add(s); } s.material.color.set(colour); s.position.set(x, y, z); s.visible = true; bits.push({ s, vx, vy, vz, size, life, full: life, grow, fall }); }
  const puff = (x, z, n, colour = '#ffffff', force = 1) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, v = (0.5 + Math.random()) * force; bit(x, 0.12, z, Math.cos(a) * v, 0.6 + Math.random() * 1.2 * force, Math.sin(a) * v, 0.28 + Math.random() * 0.2, 0.45 + Math.random() * 0.25, colour, 0.7, 3); } };
  const sparkle = (x, z, n, colour) => { for (let i = 0; i < n; i++) { const a = (i / n) * 6.3 + Math.random(); bit(x, 0.5, z, Math.cos(a) * 1.7, 1.8 + Math.random() * 1.6, Math.sin(a) * 1.7, 0.2, 0.6, colour); } };

  // Footprints, oldest replaced first
  const PRINTS = 700, prints = new InstancedMesh(new CircleGeometry(0.052, 7).rotateX(-Math.PI / 2), new MeshBasicMaterial({ color: '#7f9bd0', transparent: true, opacity: 0.42, depthWrite: false }), PRINTS), M = new Matrix4(), NONE = new Matrix4().makeScale(0, 0, 0); prints.frustumCulled = false; for (let i = 0; i < PRINTS; i++) prints.setMatrixAt(i, NONE); scene.add(prints); let printAt = 0;
  function step(x, z, turn, small) { const s = small ? 0.8 : 1.15, side = 0.1 * s; for (const [a, b] of [[-0.12, side], [0.16, -side]]) { M.makeScale(s, 1, s); M.setPosition(x + Math.cos(turn) * a + Math.sin(turn) * b, 0.012, z - Math.sin(turn) * a + Math.cos(turn) * b); prints.setMatrixAt(printAt = (printAt + 1) % PRINTS, M); } prints.instanceMatrix.needsUpdate = true; }

  // Falling snow
  const FLAKES = 260, flakes = new InstancedMesh(new CircleGeometry(0.05, 6), new MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.9, side: DoubleSide, fog: false }), FLAKES), fl = Array.from({ length: FLAKES }, () => [(Math.random() - 0.5) * 24, Math.random() * 10, (Math.random() - 0.5) * 22, 0.7 + Math.random() * 0.8]); flakes.frustumCulled = false; scene.add(flakes);

  // ---------- the cast ----------
  // Everyone walks from one square to the next. `from` and `to` are places on the ground
  let clock = 0, beat = 0, moving = 0; const cast = new Map(), fox = actor(makeFox(), 1.12);
  function actor(model, size) { scene.add(model.root); const a = { ...model, size, x: 0, z: 0, from: [0, 0], to: [0, 0], turn: -Math.PI / 2, born: clock, sit: false, seen: 1 }; return a; }
  const cub = (id) => { if (!cast.has(id)) { const a = actor(makeFox(id), 1.02); a.id = id; a.tail.children[0].castShadow = false; a.legs.forEach((l) => l.children.forEach((h) => { h.children[0].castShadow = false; })); cast.set(id, a); } return cast.get(id); };
  const men = new Map(); let feather = null, wanted = [], hour = 0, shade = null, shake = 0, flight = null, bumped = null, march = null; const home = [];
  const lane = new Mesh(new PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new MeshBasicMaterial({ color: '#c2255c', transparent: true, opacity: 0, depthWrite: false })); lane.position.y = 0.02; lane.renderOrder = 1; scene.add(lane);
  // The stripe fills up from the crow's end, so you can see how long is left, and any cub still on it gets a "!"
  const fill = new Mesh(new PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new MeshBasicMaterial({ color: '#a3123f', transparent: true, opacity: 0.45, depthWrite: false })); fill.position.y = 0.025; fill.renderOrder = 2; fill.visible = false; scene.add(fill);
  const markMap = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(64, 64, 62, 0, 7); g.fill(); g.fillStyle = '#d6173f'; g.beginPath(); g.arc(64, 64, 52, 0, 7); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(55, 26, 18, 48, 8); g.fill(); g.beginPath(); g.arc(64, 91, 10.5, 0, 7); g.fill(); const t = new CanvasTexture(c); t.colorSpace = 'srgb'; return t; })(), marks = [];
  const king = makeCrow(); king.root.visible = false; king.root.scale.setScalar(1.15); scene.add(king.root); const kingShade = new Mesh(new CircleGeometry(1, 24).rotateX(-Math.PI / 2), new MeshBasicMaterial({ color: '#1d1440', transparent: true, opacity: 0.35, depthWrite: false })); kingShade.position.y = 0.03; kingShade.visible = false; scene.add(kingShade);
  const rings = new Map(); const ringPaint = new MeshBasicMaterial({ map: soft, color: '#ffb52e', transparent: true, opacity: 0.55, depthWrite: false });

  /** Takes the game as it is after a step. Anyone who moved walks there over the next beat. */
  function sync(g, jump = false) {
    const put = (a, x, y) => { const to = [X(x), Z(y)]; a.from = jump ? to : [...a.to]; a.to = to; if (jump) { a.x = to[0]; a.z = to[1]; } };
    put(fox, g.fox.x, g.fox.y); for (const c of g.line) { const a = cub(c.id); a.sit = false; put(a, c.x, c.y); }
    if (g.joining) { const a = cub(g.joining.id); a.sit = false; put(a, g.joining.x, g.joining.y); }
    for (const c of g.lost) { const isNew = !cast.has(c.id), a = cub(c.id); if (isNew) { a.born = clock; a.turn = Math.random() * 6.3; a.to = [X(c.x), Z(c.y)]; puff(a.to[0], a.to[1], 5); } a.sit = true; a.from = a.to = [X(c.x), Z(c.y)]; }
    for (const id of [...cast.keys()]) { const live = g.line.some((c) => c.id === id) || g.lost.some((c) => c.id === id) || g.joining?.id === id || flight?.carry === id || march?.ids.includes(id); if (!live) { scene.remove(cast.get(id).root); cast.delete(id); } }
    for (const [k, m] of men) if (!g.men.some((c) => `${c.x},${c.y}` === k)) { puff(m.root.position.x, m.root.position.z, 22, '#ffffff', 2.1); scene.remove(m.root); men.delete(k); }
    g.men.forEach((c) => { const k = `${c.x},${c.y}`; if (men.has(k)) return; const root = makeSnowman(men.size + c.x + c.y * 3); root.position.set(X(c.x), 0, Z(c.y)); root.rotation.y = -Math.PI / 2 + (Math.random() - 0.5) * 0.7; scene.add(root); men.set(k, { root, born: clock }); puff(X(c.x), Z(c.y), 9); });
    if (g.feather && !feather) { feather = makeFeather(); feather.scale.setScalar(1.15); scene.add(feather); } if (feather) { if (g.feather) { feather.position.set(X(g.feather.x), 0, Z(g.feather.y)); feather.userData.left = g.feather.left; } else { scene.remove(feather); feather = null; } }
    wanted = g.lost; hour = g.home / 16;
  }

  /** The line trots in through the front door. Calls `each` as every cub gets in. Resolves by the clock in draw. */
  function homecoming(ids, each, done) { const spots = ids.map((id) => [...cub(id).to]), path = [[X(DOOR), Z(-1) - 0.15], ...spots]; march = { ids: [...ids], path, each, done, t: 0, got: 0, gap: Math.max(0.045, Math.min(0.13, 1.7 / Math.max(1, ids.length))) }; }
  function warn(c) { shade = { ...c, t: 0, part: 0, want: 0, safe: false }; }
  /** `part` is how much of the warning has gone, and `safe` is whether everyone is off the stripe */
  function danger(part, safe) { if (shade) { shade.want = part; shade.safe = safe; } }
  function swoop(c, carry) { shade = null; flight = { ...c, t: 0, carry: carry?.id ?? -1, at: carry ? (c.row ? X(carry.x) : Z(carry.y)) : 99, got: false }; }
  function bump(x, y) { bumped = { x: X(x), z: Z(y), t: 0 }; shake = 1; puff((fox.to[0] + X(x)) / 2, (fox.to[1] + Z(y)) / 2, 16, '#ffffff', 1.6); }
  function clear() { for (const m of marks) m.visible = false; march = flight = shade = bumped = null; king.root.visible = kingShade.visible = false; for (const a of cast.values()) scene.remove(a.root); cast.clear(); for (const m of men.values()) scene.remove(m.root); men.clear(); for (const r of rings.values()) scene.remove(r); rings.clear(); if (feather) scene.remove(feather); feather = null; for (let i = 0; i < PRINTS; i++) prints.setMatrixAt(i, NONE); prints.instanceMatrix.needsUpdate = true; fox.root.visible = true; }

  // ---------- the camera ----------
  const view = { title: true, pos: new Vector3(), look: new Vector3(), set: false, w: 1, h: 1, room: [70, 20] };
  function frame() {
    const tall = camera.aspect < 0.8, tilt = tall ? 1.16 : 1.0, dir = new Vector3(0, Math.sin(tilt), Math.cos(tilt)), probe = camera.clone(), pts = [[-hw - 0.2, 0, hh + 0.2], [hw + 0.2, 0, hh + 0.2], [-hw - 0.2, 0.5, -hh], [hw + 0.2, 0.5, -hh], [0, 1.7, -hh - 1.1]], top = 1 - (2 * view.room[0]) / view.h, low = -1 + (2 * view.room[1]) / view.h, side = 1 - 16 / view.w; let lo = 8, hi = 90, z = 0;
    for (let k = 0; k < 30; k++) { const d = (lo + hi) / 2; let a = 0, b = 0, w = 0; for (let j = 0; j < 8; j++) { probe.position.set(0, 0, z).addScaledVector(dir, d); probe.lookAt(0, 0, z); probe.updateMatrixWorld(); probe.updateProjectionMatrix(); a = -9; b = 9; w = 0; for (const q of pts) { const v = new Vector3(...q).project(probe); a = Math.max(a, v.y); b = Math.min(b, v.y); w = Math.max(w, Math.abs(v.x)); } z -= ((a + b) / 2 - (top + low) / 2) * d * 0.28; } if (a - b > top - low || w > side) lo = d; else hi = d; }
    view.play = { pos: new Vector3(0, 0, z).addScaledVector(dir, hi), look: new Vector3(0, 0, z) }; const back = tall ? 19 : 14.5; view.menu = { pos: new Vector3(tall ? 0 : 0.4, back * 0.52, back * 0.86 - 1), look: new Vector3(0, 0, tall ? 1.2 : -0.3) };
  }
  function resize(w, h) { const small = Math.min(w, h) < 520; renderer.setPixelRatio(Math.min(small ? 2.5 : 2, devicePixelRatio || 1, Math.sqrt(3.4e6 / (w * h)))); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); view.w = w; view.h = h; view.room = w < 700 ? [150, 90] : [62, 66]; frame(); view.set = false; }

  // ---------- every frame ----------
  const mix = { sky: new Color(), a: new Color() };
  function light(dt) {
    const n = HOURS.length, h = ((view.now = near(view.now ?? hour, hour, 1.2, dt)) % n + n) % n, i = Math.floor(h), a = HOURS[i], b = HOURS[(i + 1) % n], t = smooth(Math.max(0, (h - i - 0.55) / 0.45)), l = (k) => a[k] + (b[k] - a[k]) * t, c = (k, to) => to.copy(a[k]).lerp(b[k], t);
    c('sky', scene.background); c('sky', scene.fog.color); c('snow', floorPaint.color); c('alt', landPaint.color); c('up', hemi.color); c('down', hemi.groundColor); hemi.intensity = l('fill'); c('sun', sun.color); sun.intensity = l('power'); sun.position.set(l('dir') || 0, 0, 0); sun.position.set(...a.dir.map((v, j) => v + (b.dir[j] - v) * t)); halo.material.opacity = l('glow') * (0.5 + Math.sin(clock * 6) * 0.03); view.fall = l('fall'); prints.material.opacity = 0.3 + 0.2 * (1 - t);
  }
  const walk = (a, k) => { const x = a.from[0] + (a.to[0] - a.from[0]) * k, z = a.from[1] + (a.to[1] - a.from[1]) * k; if (a.from[0] !== a.to[0] || a.from[1] !== a.to[1]) a.want = Math.atan2(-(a.to[1] - a.from[1]), a.to[0] - a.from[0]); a.x = x; a.z = z; };

  /** `k` is how far through the current step we are, and `speed` is how many steps a second */
  function draw(dt, k, speed, show = true) {
    clock += dt; light(dt); moving = near(moving, speed > 0 ? 1 : 0, 14, dt); beat += (speed || 3) * dt * 0.5;
    if (march) {
      march.t += dt; const { path, gap, ids } = march; fox.root.visible = march.t < gap * 0.6; ids.forEach((id, i) => { const a = cub(id), s = i + 1 - march.t / gap; if (s <= 0) { if (a.root.visible) { a.root.visible = false; puff(X(DOOR), Z(-1) + 0.7, 3); march.each(i); march.got++; } return; } const j = Math.floor(s), p = path[Math.min(j, path.length - 1)], q = path[Math.min(j + 1, path.length - 1)], f = s - j; a.to = a.from = [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f]; if (p !== q) a.want = Math.atan2(-(p[1] - q[1]), p[0] - q[0]); });
      if (march.t > gap * ids.length + 0.3) { const { done } = march; march = null; fox.root.visible = true; done(); }
    }
    walk(fox, k); fox.turn = turnTo(fox.turn, fox.want ?? fox.turn, 22, dt); fox.root.position.set(fox.x, 0, fox.z); fox.root.rotation.y = fox.turn; fox.root.scale.setScalar(fox.size); trot(fox, beat, moving, dt, clock);
    if (bumped) { bumped.t += dt; const b = Math.min(1, bumped.t / 0.5), dx = bumped.x - fox.to[0], dz = bumped.z - fox.to[1], push = bumped.t < 0.08 ? (bumped.t / 0.08) * 0.35 : 0.35 - 0.55 * smooth(Math.min(1, (bumped.t - 0.08) / 0.3)); fox.root.position.set(fox.to[0] + dx * push, Math.sin(b * Math.PI) * 0.35, fox.to[1] + dz * push); fox.hop.rotation.z = Math.min(1, b * 1.4) * 0.5; fox.body.rotation.x = b * 0.25; if (Math.random() < dt * 9) sparkle(fox.root.position.x, fox.root.position.z, 1, '#ffd34d'); } else { fox.hop.rotation.z = near(fox.hop.rotation.z, 0, 12, dt); fox.body.rotation.x = 0; }
    let n = 0; for (const a of cast.values()) {
      if (flight?.carry === a.id && flight.got) continue; const grown = pop(Math.min(1, (clock - a.born) / 0.4));
      if (a.sit) { a.root.position.set(a.to[0], Math.max(0, Math.sin(clock * 5 + a.id * 1.7)) * 0.12, a.to[1]); a.turn = turnTo(a.turn, Math.atan2(-(fox.z - a.to[1]), fox.x - a.to[0]), 5, dt); a.root.rotation.y = a.turn; a.root.scale.setScalar(a.size * grown); trot(a, 0, 0, dt, clock + a.id); a.tail.rotation.y = Math.sin(clock * 11 + a.id) * 0.5; continue; }
      walk(a, march ? 1 : k); a.turn = turnTo(a.turn, a.want ?? a.turn, 22, dt); a.root.position.set(a.x, 0, a.z); a.root.rotation.y = a.turn; a.root.scale.setScalar(a.size); trot(a, beat + ++n * 0.17, march ? 1 : moving, dt, clock); if (bumped) a.hop.position.y = Math.max(0, Math.sin(clock * 9 + n)) * 0.1;
    }
    for (const m of men.values()) { const t = Math.min(1, (clock - m.born) / 0.5); m.root.scale.set(0.92 * pop(t), 0.92 * pop(Math.min(1, t * 0.8 + 0.2 * t)), 0.92 * pop(t)); }
    // A warm glow under each lost cub, so they're easy to spot
    for (const c of wanted) if (!rings.has(c.id)) { const r = new Mesh(new PlaneGeometry(1.9, 1.9).rotateX(-Math.PI / 2), ringPaint); r.position.set(X(c.x), 0.016, Z(c.y)); scene.add(r); rings.set(c.id, r); } for (const [id, r] of rings) if (!wanted.some((c) => c.id === id)) { scene.remove(r); rings.delete(id); } ringPaint.opacity = 0.5 + Math.sin(clock * 5) * 0.14;
    if (feather) { feather.position.y = 0.42 + Math.sin(clock * 4) * 0.08; feather.rotation.set(0.5, clock * 2.4, 0.3); feather.visible = feather.userData.left > 9 || Math.sin(clock * 26) > -0.3; }
    crow(dt);
    for (let i = bits.length - 1; i >= 0; i--) { const p = bits[i]; p.life -= dt; if (p.life <= 0) { p.s.visible = false; spare.push(p.s); bits.splice(i, 1); continue; } p.vy -= p.fall * dt; p.s.position.x += p.vx * dt; p.s.position.y = Math.max(0.05, p.s.position.y + p.vy * dt); p.s.position.z += p.vz * dt; const f = p.life / p.full; p.s.material.opacity = Math.min(1, f * 1.6); p.s.scale.setScalar(p.size * (1 + p.grow * (1 - f)) ); }
    if (Math.random() < dt * 2.2) bit(den.root.position.x + den.smoke[0], den.smoke[1], den.root.position.z + den.smoke[2], 0.15, 0.7, -0.1, 0.35, 2.4, '#ffffff', 2.2, -0.05);
    flakes.visible = view.fall > 0.02; if (flakes.visible) { flakes.count = Math.floor(FLAKES * view.fall); fl.forEach((f, i) => { f[1] -= f[3] * dt * 1.5; f[0] += Math.sin(clock + i) * dt * 0.3; if (f[1] < 0) f[1] = 10; M.copy(camera.matrixWorld).setPosition(f[0], f[1], f[2]); flakes.setMatrixAt(i, M); }); flakes.instanceMatrix.needsUpdate = true; }
    const w = view.title ? view.menu : view.play; if (!view.set) { view.pos.copy(w.pos); view.look.copy(w.look); view.set = true; } const s = view.title ? 1.6 : 3.4; view.pos.lerp(w.pos, 1 - Math.exp(-s * dt)); view.look.lerp(w.look, 1 - Math.exp(-s * dt)); shake = near(shake, 0, 7, dt); camera.position.copy(view.pos); if (view.title) camera.position.x += Math.sin(clock * 0.2) * 0.6; camera.position.x += Math.sin(clock * 61) * shake * 0.16; camera.position.y += Math.sin(clock * 47) * shake * 0.12; camera.lookAt(view.look); const away = view.pos.distanceTo(view.look); scene.fog.near = away + 6; scene.fog.far = away + 34;
    camera.updateMatrixWorld(); if (show) renderer.render(scene, camera);
  }
  function crow(dt) {
    lane.material.opacity = near(lane.material.opacity, shade ? 0.3 + (shade.safe ? 0 : 0.07 * Math.sin(clock * 14)) : 0, 14, dt); lane.visible = lane.material.opacity > 0.01; fill.visible = Boolean(shade); if (shade) { shade.part = near(shade.part, shade.want, 9, dt); lane.material.color.set(shade.safe ? '#8a93ad' : '#e0245e'); fill.material.color.set(shade.safe ? '#6d7694' : '#c2103f'); }
    const at = shade ? [...cast.values()].filter((a) => !a.sit && (shade.row ? Math.abs(a.to[1] - Z(shade.lane)) : Math.abs(a.to[0] - X(shade.lane))) < 0.1) : []; while (marks.length < at.length) { const m = new Sprite(new SpriteMaterial({ map: markMap, depthTest: false, depthWrite: false, fog: false })); m.renderOrder = 9; scene.add(m); marks.push(m); } marks.forEach((m, i) => { m.visible = i < at.length; if (m.visible) { m.position.set(at[i].x, 1.35, at[i].z); m.scale.setScalar(0.72 + Math.sin(clock * 14) * 0.08); } }); const c = shade ?? flight; king.root.visible = kingShade.visible = Boolean(c); if (!c) return;
    const span = (c.row ? W : H) / 2, way = c.back ? -1 : 1, out = c.row && view.w < 700 ? 0.2 : 1.5, off = c.row ? Z(c.lane) : X(c.lane); if (shade) { lane.scale.set(c.row ? W : 1, 1, c.row ? 1 : H); lane.position.set(c.row ? 0 : off, 0.02, c.row ? off : 0); const len = Math.max(0.01, shade.part * span * 2), mid = (-span + len / 2) * way; fill.scale.set(c.row ? len : 1, 1, c.row ? 1 : len); fill.position.set(c.row ? mid : off, 0.025, c.row ? off : mid); }
    c.t += dt; let along, high; if (shade) { along = -span - out + Math.sin(c.t * 3) * 0.15; high = 1.7 + Math.max(0, 1 - c.t * 2.5) * 5; king.flap(clock * 13); } else { const u = c.t / 0.62; along = -span - out + u * (span * 2 + 3 + u * 5); high = 0.75 + Math.max(0, u - 0.75) * 7 + Math.max(0, 0.3 - u) * 3; king.flap(clock * 9, 0.35); }
    const p = along * way, x = c.row ? p : off, z = c.row ? off : p; king.root.position.set(x, high, z); king.root.rotation.set(0, c.row ? (way > 0 ? 0 : Math.PI) : way > 0 ? -Math.PI / 2 : Math.PI / 2, 0); king.jaw.rotation.z = shade ? -0.25 - Math.max(0, Math.sin(clock * 9)) * 0.3 : -0.1; kingShade.position.set(x, 0.03, z); kingShade.scale.setScalar(1.15 / (1 + high * 0.12)); kingShade.material.opacity = 0.34 / (1 + high * 0.35);
    if (flight) { if (!c.got && c.carry >= 0 && (p - c.at) * way >= 0) { c.got = true; puff(x, z, 14, '#ffffff', 1.5); } const a = cast.get(c.carry); if (c.got && a) { a.root.position.set(x, high - 0.85, z); a.root.rotation.y += dt * 5; a.root.scale.setScalar(a.size); trot(a, clock * 3, 1, dt, clock); } if (Math.random() < dt * 60) bit(x, high * 0.4, z, 0, 0.6, 0, 0.3, 0.4, '#ffffff', 1, 1); if (c.t > 1.5) { if (a) { scene.remove(a.root); cast.delete(c.carry); } flight = null; king.root.visible = kingShade.visible = false; } }
  }
  const probe = new Vector3(), place = (x, y, up = 0.9) => { probe.set(X(x), up, Z(y)).project(camera); return [((probe.x + 1) / 2) * view.w, ((1 - probe.y) / 2) * view.h]; };
  return { draw, resize, sync, homecoming, warn, danger, swoop, bump, clear, puff: (x, y, n, c, f) => puff(X(x), Z(y), n, c, f), sparkle: (x, y, n, c) => sparkle(X(x), Z(y), n, c), print() { const last = [...cast.values()].filter((a) => !a.sit); step(fox.to[0], fox.to[1], fox.want ?? fox.turn, false); for (const a of last) step(a.to[0], a.to[1], a.want ?? a.turn, true); }, place, title(on) { view.title = on; }, get busy() { return Boolean(march); }, setHour(h) { hour = h; view.now = h; }, renderer, scene, camera, view, fox, cast };
}
