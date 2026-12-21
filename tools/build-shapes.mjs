// Sculpts the shapes used by the homepage (two hands, the rocket and a person) and writes js/shape-data.js.
// Each is a smooth signed-distance surface; points are sampled on it with their normals so the browser can
// light them. Run from the project root: node tools/build-shapes.mjs
import { writeFileSync } from 'node:fs';

const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a) => mul(a, 1 / (Math.hypot(...a) || 1));
const sum = (...v) => v.reduce(add, [0, 0, 0]);

let seed = 7;
const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// Capsule with a different radius at each end.
function cone(a, b, ra, rb) { const ab = sub(b, a); return { a, b, ra, rb, ab, len2: dot(ab, ab) }; }
function distCone(p, c) {
  const px = p[0] - c.a[0], py = p[1] - c.a[1], pz = p[2] - c.a[2];
  let t = (px * c.ab[0] + py * c.ab[1] + pz * c.ab[2]) / c.len2; t = t < 0 ? 0 : t > 1 ? 1 : t;
  return Math.hypot(px - c.ab[0] * t, py - c.ab[1] * t, pz - c.ab[2] * t) - (c.ra + (c.rb - c.ra) * t);
}
const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };

/*
 * pose: fwd  = direction from wrist to knuckles      curl = direction the palm faces (fingers bend that way)
 *       side = +1 / -1 (which hand)                  bend = joint angles in degrees per finger
 */
function hand({ fwd, curl, side, bend, spread, thumb, arm }) {
  const F = norm(fwd);
  const P = norm(sub(curl, mul(F, dot(curl, F))));
  const S = mul(norm(cross(F, P)), side);
  const at = (f, s, p = 0) => sum(mul(F, f), mul(S, s), mul(P, p));

  function chain(base, dir, towards, lengths, angles, radii) {
    const parts = []; let p = base, theta = 0;
    const u = norm(sub(towards, mul(dir, dot(towards, dir))));
    lengths.forEach((len, i) => {
      theta += angles[i] * Math.PI / 180;
      const q = add(p, mul(add(mul(dir, Math.cos(theta)), mul(u, Math.sin(theta))), len));
      parts.push(cone(p, q, radii[i], radii[i + 1]));
      p = q;
    });
    return { parts, tip: p };
  }

  const KNUCKLE_S = [.3, .1, -.1, -.29], KNUCKLE_F = [.94, .99, .95, .85];
  const LEN = [[.43, .29, .24], [.48, .32, .25], [.45, .30, .24], [.35, .24, .22]];
  const fingers = LEN.map((len, i) => chain(
    at(KNUCKLE_F[i], KNUCKLE_S[i]), norm(add(F, mul(S, spread[i]))), P, len, bend[i],
    i === 3 ? [.108, .093, .082, .07] : [.122, .104, .092, .078]));

  const thumbChain = chain(at(.2, .24, .03), norm(at(...thumb.dir)), norm(at(...thumb.to)),
    [.48, .34, .28], thumb.bend, [.21, .14, .115, .086]);

  const palm = KNUCKLE_S.map((s, i) => cone(at(.08, s * .55), at(KNUCKLE_F[i], s), .185, .128));
  palm.push(cone(at(.2, .22, .06), at(.6, .38, .02), .17, .1));                 // ball of the thumb
  palm.push(cone(at(.12, -.2, .04), at(.62, -.3, .02), .15, .11));              // heel of the hand
  const armDir = norm(arm);
  palm.push(cone(at(.14, 0), add(at(.1, 0), mul(armDir, 1)), .27, .29));
  palm.push(cone(add(at(.1, 0), mul(armDir, 1)), add(at(.1, 0), mul(armDir, 2.6)), .29, .44));

  const digits = [...fingers, thumbChain];
  const sdf = (p) => {
    let base = 1e9; for (let i = 0; i < palm.length; i++) base = smin(base, distCone(p, palm[i]), .13);
    let d = base;
    for (let j = 0; j < digits.length; j++) {
      const parts = digits[j].parts;
      let f = 1e9; for (let i = 0; i < parts.length; i++) f = smin(f, distCone(p, parts[i]), .035);
      d = Math.min(d, smin(f, base, j === 4 ? .16 : .09)); // fingers never fuse with each other
    }
    return d;
  };
  return { sdf, cones: [...palm, ...digits.flatMap((d) => d.parts)], tip: fingers[0].tip, tips: digits.map((d) => d.tip), armStart: at(.1, 0), armDir };
}

function sample(h, count) {
  const areas = h.cones.map((c) => (c.ra + c.rb) * (Math.sqrt(c.len2) + c.ra + c.rb));
  const total = areas.reduce((a, b) => a + b, 0);
  const out = [], e = .004;
  while (out.length < count) {
    let pick = rand() * total, i = 0; while ((pick -= areas[i]) > 0) i++;
    const c = h.cones[i], t = rand() * 1.16 - .08, r = c.ra + (c.rb - c.ra) * Math.min(1, Math.max(0, t));
    const z = rand() * 2 - 1, a = rand() * 6.2831853, w = Math.sqrt(1 - z * z); // any direction, so round ends get points too
    let p = sum(c.a, mul(c.ab, t), [w * Math.cos(a) * r, w * Math.sin(a) * r, z * r]), n, d;
    for (let k = 0; k < 6; k++) {
      d = h.sdf(p);
      n = norm([h.sdf([p[0] + e, p[1], p[2]]) - d, h.sdf([p[0], p[1] + e, p[2]]) - d, h.sdf([p[0], p[1], p[2] + e]) - d]);
      if (Math.abs(d) < .002) break;
      p = sub(p, mul(n, d));
    }
    if (Math.abs(d) > .006) continue;
    // fade the forearm away so it never ends in a hard edge
    if (h.floor !== undefined && p[1] > h.floor) continue; // flat base
    const fade = h.armStart ? 1 - Math.min(1, Math.max(0, (dot(sub(p, h.armStart), h.armDir) - .5) / 1.9)) : 1;
    if (rand() > .12 + .88 * fade) continue;
    out.push({ p, n, fade });
  }
  return out;
}

export const POSES = {
  // left: open palm offered, index reaching toward the middle
  left: hand({ fwd: [1, -.34, .05], curl: [-.28, -.8, .52], side: -1, arm: [-1, .62, -.1],
    spread: [.2, .03, -.1, -.24],
    bend: [[4, 8, 10], [30, 30, 22], [40, 36, 26], [46, 40, 28]],
    thumb: { dir: [.55, .7, .45], to: [.5, -.6, .6], bend: [0, 22, 24] } }),
  // cup: rising from below, palm up and tilted toward the viewer, ready to hold the core
  cup: hand({ fwd: [-.2, -.98, .02], curl: [.06, -.1, 1], side: 1, arm: [.34, .94, -.06],
    spread: [.34, .08, -.14, -.42],
    bend: [[6, 14, 18], [4, 16, 20], [6, 16, 20], [8, 16, 20]],
    thumb: { dir: [.4, .86, .3], to: [.5, -.5, .7], bend: [0, 14, 18] } })
};

// A closed shape from a list of capsules: 'blend' melts neighbours together.
function solid(cones, blend) {
  return { cones, sdf: (p) => { let d = 1e9; for (let i = 0; i < cones.length; i++) d = smin(d, distCone(p, cones[i]), blend); return d; } };
}

// The startup: an upright rocket, nose towards -y.
function rocket() {
  const cones = [
    cone([0, .5, 0], [0, -.2, 0], .25, .29),
    cone([0, -.2, 0], [0, -.62, 0], .29, .18),
    cone([0, -.62, 0], [0, -1.0, 0], .18, .012),
    cone([0, .58, 0], [0, .72, 0], .12, .18)
  ];
  for (const x of [1, -1]) { // two swept fins
    const at = (r, y) => [x * r, y, 0];
    cones.push(cone(at(.24, .0), at(.66, .56), .055, .04), cone(at(.66, .56), at(.66, .84), .04, .022),
      cone(at(.66, .84), at(.22, .54), .03, .045), cone(at(.22, .22), at(.58, .62), .09, .05), cone(at(.22, .44), at(.56, .66), .07, .04));
  }
  return { ...solid(cones, .035), floor: .8 };
}

// One person: head and shoulders.
const person = () => ({ floor: .46, ...solid([
  cone([0, -.27, 0], [0, -.262, 0], .19, .19),
  cone([-.17, .2, 0], [.17, .2, 0], .15, .15),
  cone([0, .16, 0], [0, .4, 0], .22, .27)
], .07) });

const SHAPES = { reach: [POSES.left, 12000], lift: [POSES.cup, 10000], rocket: [rocket(), 6500], person: [person(), 1800] };

export function build() {
  const data = {};
  for (const [name, [shape, count]] of Object.entries(SHAPES)) {
    const pts = sample(shape, count);
    // the porthole: a bright ring on the front of the rocket, marked with fade = 0
    if (name === 'rocket') for (const [y, r] of [[.36, .275], [-.5, .232]]) for (let i = 0; i < 260; i++) {
      const a = rand() * 6.2831853;
      pts.push({ p: [Math.cos(a) * r, y + (rand() - .5) * .02, Math.sin(a) * r], n: [Math.cos(a), 0, Math.sin(a)], fade: 1 });
    }
    if (name === 'rocket') for (let i = 0; i < 700; i++) {
      const a = rand() * 6.2831853, b = rand() * 6.2831853, r = .135 + Math.cos(b) * .022;
      pts.push({ p: [Math.cos(a) * r, -.17 + Math.sin(a) * r, .31 + Math.sin(b) * .022], n: [0, 0, 1], fade: 0 });
    }
    const buf = Buffer.alloc(pts.length * 10);
    pts.forEach(({ p, n, fade }, i) => {
      for (let k = 0; k < 3; k++) buf.writeInt16LE(Math.round(Math.max(-4, Math.min(4, p[k])) * 8000), i * 10 + k * 2);
      for (let k = 0; k < 3; k++) buf.writeInt8(Math.round(n[k] * 127), i * 10 + 6 + k);
      buf.writeUInt8(Math.round(fade * 255), i * 10 + 9);
    });
    data[name] = { tip: (shape.tip || [0, 0, 0]).map((v) => +v.toFixed(3)), points: buf.toString('base64') };
  }
  return data;
}

const data = build();
writeFileSync(new URL('../js/shape-data.js', import.meta.url),
  `/* Generated by tools/build-shapes.mjs. 10 bytes a point: position (3 x int16, /8000), normal (3 x int8), fade (uint8). */\nwindow.CatalystShapes = ${JSON.stringify(data)};\n`);
