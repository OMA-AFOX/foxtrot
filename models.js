// The foxes, the crow and the snowy clearing, built in code. Animals face along +x.
import { BoxGeometry, ConeGeometry, CylinderGeometry, Group, IcosahedronGeometry, MeshBasicMaterial, SphereGeometry, TorusGeometry, mergeGeometries } from './vendor/three.js';
import { dice, joint, loft, mesh, tint, tower } from './kit.js';
const RUST = '#ff7a2b', DEEP = '#dd5a1e', CREAM = '#fff0dc', SOCK = '#42211a', INK = '#1b1016', SNOW = '#f8fbff', WOOD = '#7a4a2c';
const flat = (g) => { const f = g.index ? g.toNonIndexed() : g; f.deleteAttribute('uv'); f.computeVertexNormals(); return f; }, join = (...g) => mergeGeometries(g.map(flat));
const box = (w, h, d, c, x = 0, y = 0, z = 0) => tint(new BoxGeometry(w, h, d), c).translate(x, y, z), ball = (r, c, x, y, z, d = 1) => tint(new IcosahedronGeometry(r, d), c).translate(x, y, z), lump = (r, c, x, y, z, sx, sy, sz, d = 2) => tint(new IcosahedronGeometry(r, d), c).scale(sx, sy, sz).translate(x, y, z), cone = (r, h, n, c) => tint(new ConeGeometry(r, h, n), c);

const cache = new Map(), once = (key, make) => { if (!cache.has(key)) cache.set(key, make()); return cache.get(key); };
/** Scarves and hats for the cubs */
export const WOOL = [['#e2374f', '#fff3e2'], ['#2f7de0', '#ffd34d'], ['#8a4fd0', '#ffc2e6'], ['#1fa870', '#fff3e2'], ['#f2b21c', '#d8412f'], ['#ee5fa0', '#fff3e2'], ['#22a7b8', '#ff8a3c']];

/** A fox. The cubs are the same animal with a big head and short legs, and each one gets a woolly hat. */
export function makeFox(cub = -1) {
  const small = cub >= 0, [main, second] = small ? WOOL[cub % WOOL.length] : ['#12a596', '#0b7f78'], root = new Group(), hop = joint(0, 0, 0), body = joint(0, small ? 0.3 : 0.5, 0); root.add(hop); hop.add(body);
  const trunk = once(`body${small ? cub % WOOL.length : 'dad'}`, () => small
    ? join(loft([[-0.34, 0.02, 0, 0.1, 0.1, DEEP], [-0.24, 0.01, 0, 0.19, 0.18, RUST], [0, 0, 0, 0.2, 0.185, RUST], [0.2, 0.03, 0, 0.185, 0.17, RUST], [0.31, 0.12, 0, 0.12, 0.12, RUST]], 10), lump(0.15, CREAM, 0.21, -0.01, 0, 1, 1.15, 1.02), tint(new TorusGeometry(0.15, 0.062, 7, 14), main).rotateY(Math.PI / 2).rotateZ(-0.5).translate(0.25, 0.15, 0), loft([[0, 0, 0, 0.03, 0.055, main], [-0.17, 0.02, 0, 0.024, 0.066, main], [-0.22, 0.03, 0, 0.024, 0.066, second]], 5).translate(0.14, 0.17, 0.16))
    : join(loft([[-0.62, 0.05, 0, 0.1, 0.1, DEEP], [-0.5, 0.03, 0, 0.23, 0.21, RUST], [-0.2, 0, 0, 0.255, 0.22, RUST], [0.12, 0, 0, 0.24, 0.2, RUST], [0.38, 0.05, 0, 0.27, 0.215, RUST], [0.54, 0.17, 0, 0.19, 0.16, RUST]], 10), lump(0.2, CREAM, 0.42, -0.02, 0, 0.9, 1.25, 0.98), tint(new TorusGeometry(0.2, 0.09, 8, 16), main).rotateY(Math.PI / 2).rotateZ(-0.55).translate(0.47, 0.24, 0), loft([[0.05, 0, 0, 0.04, 0.09, main], [-0.3, 0.05, 0.03, 0.03, 0.115, main], [-0.52, 0.02, 0.08, 0.024, 0.125, second]], 6).translate(0.3, 0.36, 0.12)));
  body.add(mesh(trunk));
  const k = small ? 0.82 : 1, head = joint(small ? 0.33 : 0.64, small ? 0.3 : 0.44, 0), face = once(`head${small ? cub % WOOL.length : 'dad'}`, () => {
    const ear = (s) => join(cone(0.115, 0.32, 5, RUST).scale(0.6, 1, 1).translate(0, 0.1, 0), cone(0.056, 0.14, 5, SOCK).scale(0.72, 1, 1).translate(0, 0.2, 0), cone(0.066, 0.2, 4, CREAM).scale(0.5, 1, 1).translate(0.036, 0.07, 0)).rotateX(0.26 * s).translate(-0.02, 0.22, 0.16 * s);
    const hat = small ? [tint(new SphereGeometry(0.2, 12, 8, 0, 6.2832, 0, 1.45), main).scale(1, 1.05, 1).translate(-0.05, 0.16, 0), tint(new TorusGeometry(0.185, 0.045, 6, 14), second).rotateX(Math.PI / 2).translate(-0.05, 0.18, 0), ball(0.085, second, -0.05, 0.41, 0)] : [];
    return join(lump(0.25, RUST, 0, 0.04, 0, 1, 0.92, 1.06, 2), lump(0.155, CREAM, 0.08, -0.05, 0.12, 1, 0.8, 0.85), lump(0.155, CREAM, 0.08, -0.05, -0.12, 1, 0.8, 0.85), loft([[0.14, 0.01, 0, 0.12, 0.135, RUST], [0.3, -0.03, 0, 0.07, 0.075, RUST], [0.42, -0.05, 0, 0.04, 0.042, RUST]], 8), loft([[0.14, -0.06, 0, 0.09, 0.14, CREAM], [0.3, -0.07, 0, 0.05, 0.075, CREAM], [0.41, -0.075, 0, 0.028, 0.04, CREAM]], 8), ball(0.05, INK, 0.43, -0.035, 0), lump(0.042, INK, 0.19, 0.07, 0.145, 0.7, 1.25, 1, 1), lump(0.042, INK, 0.19, 0.07, -0.145, 0.7, 1.25, 1, 1), ball(0.014, '#ffffff', 0.215, 0.1, 0.15, 0), ball(0.014, '#ffffff', 0.215, 0.1, -0.14, 0), ear(1), ear(-1), ...hat);
  }); const f = mesh(face); f.scale.setScalar(small ? 0.98 : 1.12); head.add(f); body.add(head);
  const tail = joint(small ? -0.3 : -0.55, 0.08, 0), brush = mesh(once('tail', () => join(loft([[0.05, 0, 0, 0.06, 0.06, RUST], [-0.16, 0.05, 0, 0.13, 0.13, RUST], [-0.4, 0.16, 0, 0.17, 0.17, RUST], [-0.58, 0.28, 0, 0.15, 0.15, RUST]], 9), loft([[-0.57, 0.275, 0, 0.152, 0.152, CREAM], [-0.7, 0.38, 0, 0.1, 0.1, CREAM], [-0.8, 0.5, 0, 0.012, 0.012, CREAM]], 9)))); brush.scale.setScalar(small ? 0.66 : 1.05); tail.add(brush); body.add(tail);
  // Legs move in diagonal pairs, as a trotting fox's do
  const tall = small ? 0.24 : 0.42, wide = small ? 0.1 : 0.13, long = small ? 0.17 : 0.34, legs = [1, -1].map((s) => { const j = joint(0, small ? 0.26 : 0.46, 0); for (const [x, z] of [[long, wide * s], [-long, -wide * s]]) { const hip = joint(x, 0, z, mesh(once(`leg${small}`, () => tower([[0.05, 0, 0, 0.075 * k, 0.07 * k, RUST], [-tall * 0.45, 0, 0, 0.055 * k, 0.05 * k, SOCK], [-tall, 0.0, 0, 0.05 * k, 0.045 * k, SOCK], [-tall - 0.02, 0.02, 0, 0.07 * k, 0.05 * k, SOCK]], 6)))); j.add(hip); } return j; }); hop.add(...legs);
  return { root, hop, body, head, tail, legs, small };
}
/** Trotting: `beat` goes up by one with every step, and `go` is how much it's moving (0 to 1) */
export function trot(f, beat, go, dt, clock) {
  const s = Math.sin(beat * Math.PI * 2), up = Math.abs(Math.sin(beat * Math.PI * 2)); f.legs.forEach((l, i) => l.children.forEach((h, j) => { h.rotation.z = s * (i ? -1 : 1) * 0.75 * go * (j ? 1 : 1); }));
  f.hop.position.y = up * (f.small ? 0.13 : 0.075) * go; f.body.rotation.z = Math.sin(beat * Math.PI * 4 + 0.6) * 0.05 * go; f.head.rotation.z = -f.body.rotation.z * 1.4 + (1 - go) * Math.sin(clock * 2.1) * 0.05; f.tail.rotation.y = Math.sin(beat * Math.PI * 2 + 0.8) * 0.3 * go + (1 - go) * Math.sin(clock * 5) * 0.4; f.tail.rotation.z = -0.1 + up * 0.12 * go;
}

/** The Crow King on the wing, seen mostly from above */
export function makeCrow() {
  const COAT = '#4a3580', DEEP = '#2f2160', GOLD = '#ffc93c', BEAK = '#ffa02e', root = new Group(), body = joint(0, 0, 0), jaw = joint(0.86, 0.06, 0, mesh(cone(0.1, 0.4, 7, '#d97a1c').rotateZ(-Math.PI / 2).translate(0.14, -0.06, 0)));
  body.add(mesh(join(loft([[-0.7, 0, 0, 0.12, 0.16, DEEP], [-0.4, 0, 0, 0.3, 0.33, COAT], [0.05, 0, 0, 0.36, 0.38, COAT], [0.45, 0.08, 0, 0.25, 0.27, COAT]], 11), lump(0.3, '#c22f4e', 0.1, -0.12, 0, 1.4, 0.9, 1), lump(0.32, COAT, 0.62, 0.18, 0, 1, 0.98, 1), loft([[0.8, 0.16, 0, 0.13, 0.14, BEAK], [1.04, 0.13, 0, 0.08, 0.085, BEAK], [1.26, 0.02, 0, 0.015, 0.015, BEAK]], 8), tint(new TorusGeometry(0.29, 0.1, 7, 16), '#fff3e2').rotateY(Math.PI / 2).rotateZ(-0.2).translate(0.38, 0.08, 0),
    ball(0.1, '#ffef9e', 0.82, 0.29, 0.17), ball(0.1, '#ffef9e', 0.82, 0.29, -0.17), ball(0.05, INK, 0.905, 0.3, 0.18), ball(0.05, INK, 0.905, 0.3, -0.18), box(0.08, 0.055, 0.24, INK, 0.86, 0.4, 0.17).rotateX(0.0), box(0.08, 0.055, 0.24, INK, 0.86, 0.4, -0.17),
    tint(new CylinderGeometry(0.25, 0.21, 0.13, 12), GOLD).translate(0.57, 0.52, 0), ...Array.from({ length: 6 }, (_, i) => { const a = i * 1.0472; return join(cone(0.08, 0.2, 4, GOLD).translate(0.57 + Math.cos(a) * 0.2, 0.67, Math.sin(a) * 0.2), ball(0.035, i % 2 ? '#e8374a' : '#3fc2b4', 0.57 + Math.cos(a) * 0.2, 0.79, Math.sin(a) * 0.2)); }),
    ...[-0.24, -0.08, 0.08, 0.24].map((z, i) => loft([[-0.5, 0, z * 0.6, 0.03, 0.09, DEEP], [-1.05, 0.02, z * 1.5, 0.025, 0.13, i % 2 ? COAT : DEEP], [-1.32, 0.02, z * 1.8, 0.01, 0.03, DEEP]], 5)))), jaw);
  const wings = [1, -1].map((s) => { const inner = joint(0.12, 0.12, 0.26 * s), outer = joint(0, 0, 0.85 * s), feather = (z, x, len, c) => loft([[x, 0, z * s, 0.03, 0.1, c], [x - len * 0.6, -0.01, z * s * 1.03, 0.022, 0.125, c], [x - len, -0.02, z * s * 1.05, 0.008, 0.03, c]], 5); inner.add(mesh(join(lump(0.2, COAT, 0.02, 0, 0.4 * s, 1.1, 0.55, 2.6, 1), ...[0, 0.2, 0.4, 0.6, 0.8].map((z, i) => feather(z, 0, 0.85, i % 2 ? COAT : DEEP)))), outer); outer.add(mesh(join(lump(0.15, COAT, 0, 0, 0.3 * s, 1, 0.5, 2.6, 1), ...[0.05, 0.24, 0.42, 0.6].map((z, i) => feather(z, 0.03 - i * 0.02, 0.9 - i * 0.06, i % 2 ? DEEP : COAT))))); return { inner, outer, s }; });
  body.add(...wings.map((w) => w.inner)); root.add(body); return { root, body, jaw, wings, flap(t, big = 1) { const a = Math.sin(t); for (const w of wings) { w.inner.rotation.x = -w.s * a * 0.55 * big; w.outer.rotation.x = -w.s * (Math.sin(t - 0.7) * 0.6 * big); } body.position.y = -a * 0.08 * big; } };
}

export function makeSnowman(i) {
  const [main, second] = WOOL[i % WOOL.length], arm = (s) => join(tint(new CylinderGeometry(0.022, 0.03, 0.42, 5), WOOD).rotateX(1.1 * s).translate(0, 0.72, 0.4 * s), tint(new CylinderGeometry(0.014, 0.018, 0.15, 4), WOOD).rotateX(0.3 * s).translate(0, 0.86, 0.5 * s));
  return mesh(join(ball(0.42, SNOW, 0, 0.32, 0, 2), ball(0.29, SNOW, 0, 0.82, 0, 2), ball(0.21, SNOW, 0, 1.2, 0, 2), cone(0.045, 0.28, 6, '#ff8a2e').rotateZ(-Math.PI / 2).translate(0.29, 1.19, 0), ball(0.032, INK, 0.175, 1.27, 0.08, 0), ball(0.032, INK, 0.175, 1.27, -0.08, 0), ...[0, 1, 2].map((n) => ball(0.032, INK, 0.27 - Math.abs(n - 1) * 0.02, 0.72 + n * 0.1, 0, 0)), tint(new TorusGeometry(0.19, 0.06, 6, 14), main).rotateX(Math.PI / 2).translate(0, 1.03, 0), box(0.05, 0.3, 0.11, main, 0.25, 0.88, 0.12), arm(1), arm(-1),
    ...(i % 2 ? [tint(new CylinderGeometry(0.27, 0.27, 0.04, 12), '#2a2c44').translate(0, 1.36, 0), tint(new CylinderGeometry(0.165, 0.18, 0.26, 12), '#2a2c44').translate(0, 1.5, 0), tint(new CylinderGeometry(0.183, 0.186, 0.06, 12), second).translate(0, 1.42, 0)] : [tint(new SphereGeometry(0.2, 10, 7, 0, 6.2832, 0, 1.5), main).translate(0, 1.27, 0), tint(new TorusGeometry(0.19, 0.045, 6, 14), second).rotateX(Math.PI / 2).translate(0, 1.29, 0), ball(0.075, second, 0, 1.51, 0)])));
}

export function makeTree(seed) {
  const r = dice(seed), h = 2.3 + r() * 1.5, g = [tint(new CylinderGeometry(0.1, 0.17, h * 0.4, 6), '#6b432c').translate(0, h * 0.2, 0)], green = ['#17685a', '#1c7565', '#258370', '#2f927b'];
  for (let i = 0; i < 4; i++) { const w = (1.02 - i * 0.21) * (0.92 + r() * 0.16), y = h * (0.34 + i * 0.18), turn = r() * 3; g.push(cone(w, h * 0.34, 8, green[i]).rotateY(turn).translate(0, y, 0), cone(w * 0.8, h * 0.27, 8, i % 2 ? '#e9f3ff' : SNOW).rotateY(turn).translate(0, y + h * 0.055, 0)); }
  return join(...g);
}
/** One length of fence, a square wide, with snow along the top */
export function makeFence() { return join(box(1.04, 0.09, 0.07, '#9a6238', 0, 0.24, 0), box(1.04, 0.09, 0.07, '#8d5832', 0, 0.44, 0), box(0.13, 0.62, 0.13, WOOD, -0.5, 0.31, 0), ball(0.115, SNOW, -0.5, 0.64, 0).scale(1, 1, 1), box(1.0, 0.055, 0.11, SNOW, 0, 0.505, 0)); }

/** The den: a snowy bank with a round front door. The way in is at z = 0, facing +z */
export function makeDen() {
  const root = new Group(), glow = new MeshBasicMaterial({ color: '#ffc766', toneMapped: false }), dark = new MeshBasicMaterial({ color: '#5a2413', toneMapped: false }), hole = mesh(new SphereGeometry(0.6, 24, 16).scale(1, 1, 0.12), dark, false), light = mesh(new SphereGeometry(0.46, 24, 16).scale(1, 1, 0.12), glow, false); hole.position.set(0, 0.5, -0.28); light.position.set(0, 0.42, -0.22);
  const r = dice(11), bank = [lump(1.5, SNOW, 0, 0.1, -1.65, 1.45, 1.35, 0.95, 3), lump(1, '#eef5ff', -1.75, 0, -1.5, 1.2, 1.0, 0.9), lump(1, '#eef5ff', 1.8, 0, -1.5, 1.2, 1.1, 0.9), lump(0.5, SNOW, -1.05, 0.05, -0.55, 1.1, 0.9, 0.8), lump(0.5, SNOW, 1.05, 0.05, -0.55, 1.1, 0.9, 0.8)];
  const stones = Array.from({ length: 9 }, (_, i) => { const a = -0.12 + (i / 8) * (Math.PI + 0.24); return lump(0.17, ['#8f8fae', '#a4a4c2', '#7d7d9d'][i % 3], Math.cos(a) * 0.72, 0.48 + Math.sin(a) * 0.7, -0.22, 1, 0.85 + r() * 0.3, 0.9, 1); });
  root.add(mesh(join(...bank, ...stones, lump(0.45, SNOW, 0, 1.36, -0.3, 1.7, 0.42, 0.8), tint(new CylinderGeometry(0.17, 0.2, 0.8, 8), '#a4553c').translate(1.0, 2.1, -1.6), tint(new CylinderGeometry(0.23, 0.23, 0.12, 8), SNOW).translate(1.0, 2.52, -1.6), box(0.07, 1.15, 0.07, WOOD, -1.45, 0.55, 0.0), box(0.4, 0.06, 0.06, WOOD, -1.3, 1.1, 0.0), box(0.95, 0.4, 0.07, '#b9793f', 1.62, 0.78, 0.02), box(0.07, 0.8, 0.07, WOOD, 1.62, 0.4, -0.03), box(1.0, 0.07, 0.12, SNOW, 1.62, 1.0, 0.02))), hole, light);
  const lamp = mesh(join(ball(0.13, '#ffd98a', -1.14, 0.93, 0.0)), glow, false); root.add(lamp); return { root, glow, smoke: [1.0, 2.6, -1.6], sign: [1.62, 0.78, 0.06] };
}
export function makeFeather() { return mesh(join(loft([[-0.4, 0, 0, 0.01, 0.02, '#c98a1c'], [-0.18, 0, 0, 0.025, 0.12, '#ffce3a'], [0.12, 0.03, 0, 0.025, 0.16, '#ffd95e'], [0.4, 0.09, 0, 0.008, 0.02, '#fff0b0']], 6), tint(new CylinderGeometry(0.014, 0.014, 0.9, 4), '#c98a1c').rotateZ(Math.PI / 2 + 0.06).translate(-0.05, 0.035, 0))); }
