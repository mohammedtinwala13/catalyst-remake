/*
 * CATALYST particle story: how a person and a startup find each other, told by one field of particles.
 *   0 meet     a person's hand reaches for a startup (the rocket)
 *   1 connect  the startup in the middle of founders, students and investors, each linked to it
 *   2 lift     the startup takes off from an open hand, trailing all three colours
 *   3 mark     the supplied CATALYST mark closes around the startup
 * Plain WebGL 1: no libraries, no network requests. Needs js/shape-data.js (the sculpted shapes).
 */
(function () {
  'use strict';

  // Geometry of assets/icons/catalyst-mark.svg, copied unchanged.
  const MARK_PATH = 'M324,124c.33,1.65,.66,3.3,1,5c-.99,.33-1.98,.66-3,1c0,.66,0,1.32,0,2c-.66,0-1.32,0-2,0c0,.66,0,1.32,0,2c-1.36,1.26-1.36,1.26-3.31,2.79c-3.2,2.7-5.86,5.54-8.44,8.84c-1.88,2.38-3.85,4.66-5.82,6.95c-.98,1.18-1.92,2.38-2.82,3.62c-3.69,5.01-7.57,8.9-13.61,10.8c-5.3,.22-10.53-.13-15.82-.42c-14.71-.72-24.82,.5-36.23,10.37c-6.28,5.78-12.11,11.97-17.85,18.29c-2.65,2.87-5.41,5.63-8.18,8.39c-2.69,2.71-5.33,5.46-7.96,8.22c-1.24,1.3-2.49,2.59-3.75,3.87c-8.08,8.32-11.44,14.53-11.47,26.3c.05,1.99,.15,3.99,.26,5.98c4.61-1.36,5.94-3.04,8.24-7.18c5.74-8.62,12.36-16.07,22.83-18.55c18.08-2.78,36.94-1.57,55.15-.93c7.51,.26,15.02,.39,22.54,.5c15.42,.24,30.83,.64,46.24,1.16c.61,1.78,.61,1.78,1,4c-7.03,13.44-19.15,26.63-33,33c-19.85,5.78-42.5,3.4-62.89,2.43c-7.97-.37-15.95-.53-23.92-.68c-12.38-.25-24.75-.6-37.12-1.11c-1.21-.05-2.43-.1-3.68-.15c-1.1-.05-2.2-.1-3.33-.15c-.96-.04-1.92-.08-2.91-.12C172,260,172,260,171,259c-6.1-23.3-8.48-52.76,3.8-74.39c35.96-58.7,84.65-71.28,149.2-60.61Z';
  const PEOPLE = 9;
  const LABELLED = [0, 4, 8]; // one founder, one student, one investor, spread around the ring

  const VERT = `
attribute vec4 aP0, aP1, aP2, aMark, aSeed;
attribute vec3 aN0, aN1, aN2;
uniform float uStage, uIntro, uTime, uDpr, uUnit, uLight, uReveal;
uniform vec2 uRes, uMouse;
uniform vec4 uReach, uRocket0, uRocket1, uRocket2, uRing, uLift, uMarkF;
uniform mat3 uReachRot, uRot0, uRot1, uRot2, uLiftRot;
uniform vec3 uBlue, uViolet, uSilver, uInk;
varying vec3 vColor; varying float vAlpha;
const float PI = 3.14159265;

vec3 proj(vec3 l, vec4 f){ float k = 1. / (1. - clamp(l.z,-2.,2.) * .12); return vec3(f.xy + l.xy * f.z * k, k); }
float shade(vec3 n){
  float lam = max(dot(n, vec3(-.34,-.69,.63)), 0.);
  float rim = 1. - abs(n.z); rim *= rim;
  return (.2 + .5*lam + .85*rim) * mix(.1, 1., smoothstep(-.3, .3, n.z));
}
vec3 role(float i){ float r = mod(i, 3.); return r < .5 ? uBlue : (r < 1.5 ? uViolet : uSilver); }
vec2 seat(float i){ float a = i * 2. * PI / ${PEOPLE}. + PI * .5; return vec2(cos(a), sin(a)); }
vec2 bezier(vec2 a, vec2 c, vec2 b, float t){ return mix(mix(a, c, t), mix(c, b, t), t); }
float ease(float from){ float t = clamp((uStage - from - aSeed.x * .3) / .7, 0., 1.); return t * t * (3. - 2. * t); }

void main(){
  float phase = aSeed.y, grp = aSeed.z;
  bool isHand = grp < .5, isRocket = grp > .5 && grp < 1.5, isStream = grp > 1.5 && grp < 2.5, isDust = grp > 2.5;

  // dust hangs in the background of every scene
  vec3 dust = vec3(aP0.x * uRes.x + sin(uTime*.13 + phase*6.28) * 20. * aP0.z,
                   aP0.y * uRes.y + cos(uTime*.1 + phase*9.) * 15., 1. + aP0.z * .4);
  vec3 p0 = dust, p1 = dust, p2 = dust;
  vec3 c0 = uSilver, c1 = uSilver, c2 = uSilver;
  float a0 = .11, a1 = .11, a2 = .11;

  if (isHand) {
    p0 = proj(uReachRot * aP0.xyz, uReach);
    a0 = shade(uReachRot * aN0) * aP0.w;
    float near = smoothstep(.9, 0., length(aP0.xyz));
    c0 = mix(uSilver, mix(uBlue, uInk, .5), near * .7);
    a0 *= 1. + near * .7; // lit by the spark at the fingertip

    float i = aP1.w, z = seat(i).y;
    vec2 centre = uRing.xy + seat(i) * uRing.z * vec2(1., .66) + vec2(0., sin(uTime*1.1 + i*2.1) * 4.);
    float s = uRing.w * (1. + .16 * z);
    p1 = vec3(centre + aP1.xy * s, 1. + .16 * z);
    a1 = shade(aN1) * (.88 + .12 * z);
    c1 = role(i);

    p2 = proj(uLiftRot * aP2.xyz, uLift);
    a2 = shade(uLiftRot * aN2) * aP2.w;
    c2 = mix(uSilver, uBlue, smoothstep(1.6, .2, length(aP2.xyz)) * .45);
  }

  if (isRocket) {
    bool window_ = aP0.w > .5;
    p0 = proj(uRot0 * aP0.xyz, uRocket0);
    p1 = proj(uRot1 * aP0.xyz, uRocket1);
    p2 = proj(uRot2 * aP0.xyz, uRocket2);
    a0 = window_ ? max((uRot0 * aN0).z, .05) : shade(uRot0 * aN0);
    a1 = window_ ? max((uRot1 * aN0).z, .05) : shade(uRot1 * aN0);
    a2 = window_ ? max((uRot2 * aN0).z, .05) : shade(uRot2 * aN0);
    c0 = c1 = c2 = window_ ? uBlue : mix(uSilver, uInk, .4);
  }

  if (isStream) {
    float dir = phase < .5 ? 1. : -1.;

    // meet: light passes both ways between the fingertip and the startup, with a spark at the finger
    vec2 tip = uReach.xy;
    vec2 door = proj(uRot0 * vec3(0., -.17, .31), uRocket0).xy;
    if (aSeed.x > .7) {
      float r = aP0.y * aP0.y * 30. * uUnit;
      p0 = vec3(tip + vec2(cos(aP0.x*6.28 + uTime*dir), sin(aP0.x*6.28 + uTime*dir)) * r, 1.);
      c0 = mix(uInk, uBlue, clamp(aP0.y, 0., 1.));
      a0 = .55 + .35 * sin(uTime*2.4 + phase*20.);
    } else {
      float t = fract(aP0.x + dir * uTime * .13);
      vec2 q = bezier(tip, (tip + door) * .5 + vec2(0., -70. * uUnit * dir), door, t);
      p0 = vec3(q + aP0.zw * sin(PI*t) * 15. * uUnit, 1.);
      c0 = mix(uBlue, uViolet, t);
      a0 = .15 + .75 * sin(PI*t);
    }

    // connect: a thread from every person to the startup
    float i = aP1.w;
    vec2 person = uRing.xy + seat(i) * uRing.z * vec2(1., .66);
    vec2 across = vec2(-seat(i).y, seat(i).x);
    float t = fract(aP1.x + dir * uTime * .11);
    float u = mix(.2, .8, t);
    vec2 q = bezier(person, mix(person, uRing.xy, .5) + across * uRing.z * .13, uRing.xy, u);
    p1 = vec3(q + aP1.yz * 5. * uUnit, 1.);
    c1 = mix(role(i), uInk, u * .35);
    a1 = .25 + .7 * sin(PI*t);

    // lift: the trail, fed by all three roles, from the rocket down to the hand
    vec2 nozzle = proj(uRot2 * vec3(0., .82, 0.), uRocket2).xy;
    float f = fract(aP2.x + uTime * .32);
    vec2 line = mix(nozzle, uLift.xy, f);
    vec2 side = normalize(vec2(uLift.y - nozzle.y, nozzle.x - uLift.x));
    float spread = (5. + 62. * f) * uRocket2.z / 170.;
    p2 = vec3(line + side * (aP2.y + sin(f*9. + phase*12. - uTime*3.) * .35) * spread, 1.);
    c2 = mix(uInk, role(aP2.w), smoothstep(0., .25, f));
    a2 = (1. - f) * .85 + .08;
  }

  // mark: the startup becomes the spark held inside the C
  vec3 l3 = aMark.xyz;
  if (aMark.w > 1.5) { float c = cos(uTime*.7), s = sin(uTime*.7); vec2 o = l3.xz - vec2(.34, 0.); l3.xz = vec2(.34, 0.) + vec2(c*o.x - s*o.y, s*o.x + c*o.y); }
  vec3 p3 = proj(l3 + vec3(sin(uTime*.9 + phase*40.), cos(uTime*.8 + phase*33.), 0.) * .006, uMarkF);
  vec3 c3 = aMark.w > 1.5 ? mix(uBlue, uInk, aSeed.x * .5) : mix(uSilver, uInk, .6);
  float a3 = aMark.w > 1.5 ? .42 : (aMark.w > .5 ? .95 : .5);
  if (isDust) { p3 = dust; c3 = uSilver; a3 = .11; }

  float m1 = ease(0.), m2 = ease(1.), m3 = ease(2.);
  vec3 p = mix(mix(mix(p0, p1, m1), p2, m2), p3, m3);
  vec3 col = mix(mix(mix(c0, c1, m1), c2, m2), c3, m3);
  float alpha = mix(mix(mix(a0, a1, m1), a2, m2), a3, m3);

  // loosen the field while it is between two scenes
  float loose = sin(PI*m1) + sin(PI*m2) + sin(PI*m3);
  p.xy += vec2(sin(phase*40. + uTime*.8 + p.y*.012), cos(phase*31. + uTime*.7 + p.x*.012)) * loose * 46. * uUnit;

  // on first load everything gathers from below
  if (!isDust) {
    float g = clamp((uIntro - aSeed.x * .4) / .6, 0., 1.); g = 1. - pow(1. - g, 3.);
    vec2 from = vec2(fract(phase*91.7) * uRes.x, uRes.y * (1.02 + fract(phase*13.3) * .4));
    p.xy = mix(from, p.xy, g) + vec2(sin(phase*30. + g*5.), cos(phase*50. + g*4.)) * sin(PI*g) * 40. * uUnit;
    alpha *= smoothstep(0., .25, g);
  }

  // particles move aside for the pointer
  vec2 d = p.xy - uMouse; float len = length(d);
  p.xy += (d / max(len, .001)) * (1. - smoothstep(0., 100., len)) * 22.;

  gl_Position = vec4(p.x / uRes.x * 2. - 1., 1. - p.y / uRes.y * 2., 0., 1.);
  gl_PointSize = (isDust ? min(aSeed.w, 2.8) : aSeed.w) * p.z * uDpr * (.72 + .28 * uUnit) * (1. + uLight * (isDust ? 0. : .2));

  float twinkle = .82 + .18 * sin(uTime*1.7 + phase*50.);
  float hide = aMark.w > 1.5 ? 0. : uReveal; // the crisp mark takes over from the particles
  float solid = clamp(alpha, 0., 1.);
  if (!isDust) solid = mix(solid, pow(solid, .55), uLight); // ink on a light page needs more weight than light on a dark one
  vAlpha = solid * mix(twinkle, 1., uLight * .7) * (1. - hide);
  vColor = col;
}`;

  const FRAG = `
precision mediump float;
varying vec3 vColor; varying float vAlpha;
void main(){
  float d = length(gl_PointCoord - .5) * 2.;
  if (d > 1.) discard;
  float a = smoothstep(1., .2, d) * vAlpha;
  gl_FragColor = vec4(vColor * a, a); // premultiplied, so transparency is applied once
}`;

  const rand = Math.random;
  const gauss = () => Math.sqrt(-2 * Math.log(rand() || 1e-6)) * Math.cos(6.2831853 * rand());
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const smooth = (v) => { const t = clamp(v); return t * t * (3 - 2 * t); };
  const lerp = (a, b, t) => a + (b - a) * t;

  // Unpack the sculpted shapes: 10 bytes a point.
  function decode(shape) {
    const bin = atob(shape.points), bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const view = new DataView(bytes.buffer), n = bytes.length / 10;
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), fade = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      for (let k = 0; k < 3; k++) { pos[i * 3 + k] = view.getInt16(i * 10 + k * 2, true) / 8000; nor[i * 3 + k] = view.getInt8(i * 10 + 6 + k) / 127; }
      fade[i] = bytes[i * 10 + 9] / 255;
    }
    return { n, pos, nor, fade, tip: shape.tip };
  }

  // Random points on the mark, a third of them on its outline so the edge stays crisp.
  function markPoints() {
    const c = document.createElement('canvas'); c.width = 440; c.height = 320;
    const x = c.getContext('2d', { willReadFrequently: true });
    x.setTransform(2, 0, 0, 2, -300, -220);
    x.fill(new Path2D(MARK_PATH));
    const data = x.getImageData(0, 0, 440, 320).data, fill = [], edge = [];
    const inside = (px, py) => data[(py * 440 + px) * 4 + 3] > 128;
    for (let py = 1; py < 319; py++) for (let px = 1; px < 439; px++) {
      if (!inside(px, py)) continue;
      const rim = !(inside(px - 2 < 0 ? 0 : px - 2, py) && inside(px + 2 > 439 ? 439 : px + 2, py) && inside(px, py < 2 ? 0 : py - 2) && inside(px, py > 317 ? 319 : py + 2));
      (rim ? edge : fill).push(px, py);
    }
    return { fill, edge };
  }

  function buildBuffers(count) {
    const data = window.CatalystShapes;
    const reach = decode(data.reach), lift = decode(data.lift), rocket = decode(data.rocket), person = decode(data.person);
    const palm = [-.12, -.59, 0]; // the point of the lifting hand that the scene is placed by
    const size = { aP0: 4, aN0: 3, aP1: 4, aN1: 3, aP2: 4, aN2: 3, aMark: 4, aSeed: 4 };
    const out = Object.fromEntries(Object.entries(size).map(([k, s]) => [k, [new Float32Array(count * s), s]]));
    const put = (name, i, values) => out[name][0].set(values, i * out[name][1]);
    const mark = markPoints();
    const pickRocket = () => Math.floor(rand() * rocket.n);

    for (let i = 0; i < count; i++) {
      const roll = rand();
      const grp = roll < .51 ? 0 : (roll < .77 ? 1 : (roll < .94 ? 2 : 3));
      put('aSeed', i, [rand(), rand(), grp, 1.7 + rand() * 1.3 + Math.pow(rand(), 16) * 4]);

      if (grp === 0) {
        const h = Math.floor(rand() * reach.n), l = Math.floor(rand() * lift.n), q = Math.floor(rand() * person.n);
        put('aP0', i, [reach.pos[h * 3] - reach.tip[0], reach.pos[h * 3 + 1] - reach.tip[1], reach.pos[h * 3 + 2] - reach.tip[2], reach.fade[h]]);
        put('aN0', i, reach.nor.subarray(h * 3, h * 3 + 3));
        put('aP1', i, [person.pos[q * 3], person.pos[q * 3 + 1], person.pos[q * 3 + 2], i % PEOPLE]);
        put('aN1', i, person.nor.subarray(q * 3, q * 3 + 3));
        put('aP2', i, [lift.pos[l * 3] - palm[0], lift.pos[l * 3 + 1] - palm[1], lift.pos[l * 3 + 2] - palm[2], lift.fade[l]]);
        put('aN2', i, lift.nor.subarray(l * 3, l * 3 + 3));
      } else if (grp === 1) {
        const r = pickRocket();
        put('aP0', i, [rocket.pos[r * 3], rocket.pos[r * 3 + 1], rocket.pos[r * 3 + 2], rocket.fade[r] === 0 ? 1 : 0]);
        put('aN0', i, rocket.nor.subarray(r * 3, r * 3 + 3));
      } else if (grp === 2) {
        put('aP0', i, [rand(), Math.abs(gauss()) * .5, gauss() * .5, gauss() * .5]);
        put('aP1', i, [rand(), gauss() * .5, gauss() * .5, Math.floor(rand() * PEOPLE)]);
        put('aP2', i, [rand(), gauss() * .45, 0, Math.floor(rand() * 3)]);
      } else put('aP0', i, [rand(), rand(), rand() * 2 - 1, 0]);

      if (grp === 1) { // the startup turns into the core of the mark
        const u = rand() * 2 - 1, a = rand() * 6.2831853, s = Math.sqrt(1 - u * u), r = .2 * (rand() < .5 ? 1 : Math.cbrt(rand()));
        put('aMark', i, [.34 + Math.cos(a) * s * r, .07 + u * r, Math.sin(a) * s * r, 2]);
      } else {
        const onEdge = rand() < .45, set = onEdge ? mark.edge : mark.fill, m = Math.floor(rand() * (set.length / 2)) * 2;
        put('aMark', i, [((set[m] + rand()) / 2 + 150 - 260) / 110, ((set[m + 1] + rand()) / 2 + 110 - 190) / 110, (rand() - .5) * .08, onEdge ? 1 : 0]);
      }
    }
    return out;
  }

  // Column-major rotation: roll about z after yaw about y.
  function rotation(yaw, roll) {
    const cy = Math.cos(yaw), sy = Math.sin(yaw), c = Math.cos(roll), s = Math.sin(roll);
    return new Float32Array([c * cy, s * cy, -sy, -s, c, 0, c * sy, s * sy, cy]);
  }

  // Any CSS colour (hex, rgb, color-mix) to 0..1 floats.
  function readColor(ctx, value) {
    ctx.clearRect(0, 0, 1, 1); ctx.fillStyle = '#000'; ctx.fillStyle = value.trim(); ctx.fillRect(0, 0, 1, 1);
    const d = ctx.getImageData(0, 0, 1, 1).data;
    return [d[0] / 255, d[1] / 255, d[2] / 255];
  }

  function mount(root) {
    const stage = root.querySelector('.story-stage'), canvas = root.querySelector('.story-canvas');
    const chapters = [...root.querySelectorAll('.chapter')], intro = chapters[0].querySelector('.chapter-copy');
    const nodes = root.querySelector('.story-nodes'), markEl = root.querySelector('.story-mark'), pause = root.querySelector('.story-pause');
    const glow = root.querySelector('.story-glow'), hint = root.querySelector('.story-hint');
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    const fail = () => { root.classList.add('no-webgl'); return null; };

    const gl = window.CatalystShapes && canvas.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: 'high-performance' });
    if (!gl) return fail();

    const count = innerWidth < 760 ? 17000 : 38000;
    const buffers = buildBuffers(count);
    const names = ['uStage', 'uIntro', 'uTime', 'uDpr', 'uUnit', 'uLight', 'uReveal', 'uRes', 'uMouse', 'uReach', 'uRocket0', 'uRocket1', 'uRocket2',
      'uRing', 'uLift', 'uMarkF', 'uReachRot', 'uRot0', 'uRot1', 'uRot2', 'uLiftRot', 'uBlue', 'uViolet', 'uSilver', 'uInk'];
    let uni = {};

    function setup() {
      const program = gl.createProgram();
      for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
        const sh = gl.createShader(type); gl.shaderSource(sh, src); gl.compileShader(sh);
        if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) { console.warn('CATALYST story shader:', gl.getShaderInfoLog(sh)); return false; }
        gl.attachShader(program, sh);
      }
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { console.warn('CATALYST story shader:', gl.getProgramInfoLog(program)); return false; }
      gl.useProgram(program);
      for (const [name, [data, size]] of Object.entries(buffers)) {
        const loc = gl.getAttribLocation(program, name);
        if (loc < 0) continue;
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
      }
      uni = Object.fromEntries(names.map((n) => [n, gl.getUniformLocation(program, n)]));
      gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.clearColor(0, 0, 0, 0);
      return true;
    }
    if (!setup()) return fail();

    const swatch = document.createElement('canvas'); swatch.width = swatch.height = 1;
    const sctx = swatch.getContext('2d', { willReadFrequently: true });
    let light = false, colors = [];
    function theme() {
      light = document.documentElement.dataset.theme === 'light';
      const css = getComputedStyle(document.body);
      colors = [['uBlue', '--catalyst-blue'], ['uViolet', '--catalyst-violet'],
        ['uSilver', light ? '--catalyst-text-muted' : '--catalyst-metallic'], ['uInk', '--catalyst-text']]
        .map(([u, v]) => [u, readColor(sctx, css.getPropertyValue(v))]);
      if (light) colors[2][1] = colors[2][1].map((c, k) => (c + colors[3][1][k]) / 2); // deeper slate for hands and hull
      if (!light) for (const i of [0, 1]) colors[i][1] = colors[i][1].map((c) => c + (1 - c) * .2); // lift on the dark field
      dirty = true;
    }

    let w = 1, h = 1, dpr = 1, narrow = false, unit = 1, L = {}, tops = [], dirty = true;
    function layout() {
      w = stage.clientWidth; h = stage.clientHeight; narrow = w < 900; unit = clamp(w / 1200, .4, 1);
      dpr = Math.min(devicePixelRatio || 1, narrow ? 1.5 : 2);
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);

      // Scene 0 sits in whatever room the hero copy leaves underneath it.
      const top = intro.getBoundingClientRect().bottom - chapters[0].getBoundingClientRect().top;
      const room = Math.max(h - top, 180);
      const U = Math.max(60, Math.min(room / 1.45, w * (narrow ? .235 : .15), 250));
      const tipY = top + Math.max(.84 * U, room * .5);
      const tipX = w * (narrow ? .45 : .46);
      L.reach = [tipX, tipY, U];
      L.rocket0 = [tipX + U * 1.5, tipY - U * .02, U * .84];

      const col = Math.min(w, 1500), left = w / 2 - col * .23, right = w / 2 + col * .23;
      const R = narrow ? Math.min(w * .38, h * .25) : Math.min(col * .2, h * .44);
      L.ring = [narrow ? w / 2 : left, h * (narrow ? .3 : .5), R, R * .3];
      L.rocket1 = [L.ring[0], L.ring[1], R * .46];
      L.lift = narrow ? [w * .5, h * .46, h * .11] : [right, h * .8, h * .21];
      L.rocket2 = narrow ? [w * .52, h * .16, h * .125] : [right + col * .025, h * .28, h * .2];
      L.mark = [w / 2, h * (narrow ? .3 : .34), narrow ? Math.min(w * .34, h * .2) : Math.min(w * .18, h * .25)];

      const [mx, my, mr] = L.mark;
      Object.assign(markEl.style, { width: `${mr * 2}px`, left: `${mx - mr}px`, top: `${my - mr * 160 / 220}px` });
      [...nodes.children].forEach((li, n) => {
        const a = LABELLED[n] * 2 * Math.PI / PEOPLE + Math.PI / 2, [cx, cy, r, s] = L.ring, z = Math.sin(a);
        li.style.left = `${cx + Math.cos(a) * r}px`;
        li.style.top = `${cy + z * r * .66 + (z < -.1 ? -.64 : .84) * s}px`;
      });
      const base = root.getBoundingClientRect().top;
      tops = chapters.map((c) => c.getBoundingClientRect().top - base);
      dirty = true;
    }

    // Scroll position to a value from 0 to 3; each scene holds for a moment at its chapter.
    function target() {
      const y = (parseFloat(getComputedStyle(stage).top) || 0) - root.getBoundingClientRect().top;
      let i = 0;
      while (i < tops.length - 2 && y >= tops[i + 1]) i++;
      return i + clamp(((y - tops[i]) / (tops[i + 1] - tops[i]) - .14) / .72);
    }

    let shown = -1, time = 6, introT = 0, last = 0, raf = 0, visible = true, paused = false;
    const mouse = { x: -9999, y: -9999, tx: -9999, ty: -9999 };

    function frame(now) {
      raf = requestAnimationFrame(frame);
      const elapsed = Math.min(.25, (now - (last || now)) / 1000), dt = Math.min(.05, elapsed); last = now;
      const still = paused || reduce.matches;
      let goal = target();
      if (reduce.matches) goal = Math.round(goal);
      const prev = shown;
      shown = shown < 0 || reduce.matches ? goal : shown + (goal - shown) * (1 - Math.exp(-dt * 7));
      if (Math.abs(goal - shown) < .0005) shown = goal;
      if (still && !dirty && prev === shown) return;
      if (!still) time += dt;
      introT = still ? 1 : Math.min(1, introT + elapsed / 2.6); // follows the clock, even on slow devices
      dirty = false;

      mouse.x += (mouse.tx - mouse.x) * .18; mouse.y += (mouse.ty - mouse.y) * .18;
      const reveal = smooth((shown - 2.72) / .28);
      const lean = mouse.tx > -999 && !still ? (mouse.tx / w - .5) : 0;
      const bob = Math.sin(time * 1.3);

      gl.blendFunc(gl.ONE, light ? gl.ONE_MINUS_SRC_ALPHA : gl.ONE);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(uni.uStage, shown);
      gl.uniform1f(uni.uIntro, introT);
      gl.uniform1f(uni.uTime, time);
      gl.uniform1f(uni.uDpr, dpr);
      gl.uniform1f(uni.uUnit, unit);
      gl.uniform1f(uni.uLight, light ? 1 : 0);
      gl.uniform1f(uni.uReveal, reveal);
      gl.uniform2f(uni.uRes, w, h);
      gl.uniform2f(uni.uMouse, still ? -9999 : mouse.x, still ? -9999 : mouse.y);
      const vec = (name, v) => gl.uniform4f(uni[name], v[0], v[1], v[2], v[3] || 0);
      vec('uReach', [L.reach[0] + bob * 3, L.reach[1], L.reach[2]]);
      vec('uRocket0', [L.rocket0[0], L.rocket0[1] - bob * 6, L.rocket0[2]]);
      vec('uRocket1', L.rocket1);
      vec('uRocket2', [L.rocket2[0], L.rocket2[1] - bob * 7, L.rocket2[2]]);
      vec('uRing', L.ring); vec('uLift', L.lift); vec('uMarkF', L.mark);
      gl.uniformMatrix3fv(uni.uReachRot, false, rotation(Math.sin(time * .5) * .09 + lean * .25, 0));
      gl.uniformMatrix3fv(uni.uRot0, false, rotation(Math.sin(time * .4) * .18 + lean * .3, .5));
      gl.uniformMatrix3fv(uni.uRot1, false, rotation(Math.sin(time * .45) * .5, 0));
      gl.uniformMatrix3fv(uni.uRot2, false, rotation(Math.sin(time * .6) * .35, .34));
      gl.uniformMatrix3fv(uni.uLiftRot, false, rotation(Math.sin(time * .4) * .2 + lean * .3, 0));
      colors.forEach(([u, c]) => gl.uniform3f(uni[u], c[0], c[1], c[2]));
      gl.drawArrays(gl.POINTS, 0, count);

      // the soft light follows the point of connection from scene to scene
      const spots = [[L.reach[0], L.reach[1], L.reach[2] * 1.5], [L.ring[0], L.ring[1], L.ring[2] * 1.7],
        [L.rocket2[0], L.rocket2[1], L.rocket2[2] * 2.6], [L.mark[0] + L.mark[2] * .34, L.mark[1] + L.mark[2] * .07, L.mark[2] * 1.1]];
      const i = Math.min(2, Math.floor(shown)), t = smooth(shown - i);
      const [gx, gy, gs] = [0, 1, 2].map((k) => lerp(spots[i][k], spots[i + 1][k], t));
      glow.style.width = glow.style.height = `${gs}px`;
      glow.style.transform = `translate(${gx - gs / 2}px, ${gy - gs / 2}px)`;
      glow.style.opacity = smooth(introT * 1.6 - .4).toFixed(3);

      markEl.style.opacity = reveal.toFixed(3);
      nodes.style.opacity = smooth(1 - Math.abs(shown - 1) * 3.2).toFixed(3);
      hint.style.opacity = smooth(1 - shown * 5).toFixed(3);
    }

    const run = () => { if (!raf && visible && !document.hidden) { last = 0; dirty = true; raf = requestAnimationFrame(frame); } };
    const stop = () => { cancelAnimationFrame(raf); raf = 0; };

    const ac = new AbortController(), on = { signal: ac.signal, passive: true };
    if (matchMedia('(pointer: fine)').matches) {
      addEventListener('pointermove', (e) => {
        const r = stage.getBoundingClientRect();
        mouse.tx = e.clientX - r.left; mouse.ty = e.clientY - r.top;
        if (mouse.x < -999) { mouse.x = mouse.tx; mouse.y = mouse.ty; }
      }, on);
      document.documentElement.addEventListener('pointerleave', () => { mouse.tx = mouse.ty = mouse.x = mouse.y = -9999; }, on);
    }
    pause.addEventListener('click', () => {
      paused = !paused; pause.setAttribute('aria-pressed', String(paused));
      pause.textContent = paused ? 'Play motion' : 'Pause motion';
    }, { signal: ac.signal });
    reduce.addEventListener('change', () => { pause.hidden = reduce.matches; dirty = true; }, on);
    pause.hidden = reduce.matches;
    document.addEventListener('visibilitychange', () => (document.hidden ? stop() : run()), on);
    canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); stop(); root.classList.add('no-webgl'); }, { signal: ac.signal });
    canvas.addEventListener('webglcontextrestored', () => { if (setup()) { root.classList.remove('no-webgl'); layout(); run(); } }, { signal: ac.signal });

    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? run() : stop(); });
    io.observe(root);
    const ro = new ResizeObserver(layout); [stage, root, intro].forEach((el) => ro.observe(el));
    document.fonts?.ready.then(() => !ac.signal.aborted && layout());
    const mo = new MutationObserver(theme); mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

    theme(); layout(); run();
    return { destroy() { stop(); ac.abort(); io.disconnect(); ro.disconnect(); mo.disconnect(); gl.getExtension('WEBGL_lose_context')?.loseContext(); } };
  }

  window.CatalystStory = { mount, MARK_PATH };
})();
