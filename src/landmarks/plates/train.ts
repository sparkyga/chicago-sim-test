import * as THREE from 'three';
import { audio } from '../../core/audio';
import { paint, PROP2 } from '../../game/art';
import { U } from '../../render/materials';
import { geometry } from '../../render/models';
import { Shape } from '../../world/build/shape';
import { cos, ease, hypot, max, min, Once, PI, type Play, sat, sin, type Stage, track } from './stage';

/** The 606, once a railroad: a freight train goes past, all of it but the train. */
/** The trail from the bridge to the bench and on behind it: metres to the west and to the north. */
const LINE: [number, number][] = [[84, -7], [70, -6.2], [58, -5], [45, -3.4], [32, -2.2], [22, -0.6], [15.4, 0.4], [11, 1.5], [8.1, 2.6], [5.5, 4.2], [3.3, 6.2], [1.2, 8.3], [-0.4, 10.9], [-1.4, 13.8], [-1.7, 18.4], [-1.6, 22.9], [0, 27.2], [2.4, 31.1]];
const LEAVES = 260, STILL = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Light with a soft edge that nothing has to be behind. */
export function halo(color: number, core: string, add = true) {
  const map = paint(96, 96, (c, w) => { const m = w / 2, q = c.createRadialGradient(m, m, 0, m, m, m); q.addColorStop(0, core); q.addColorStop(0.16, core); q.addColorStop(0.3, 'rgba(255,255,255,0.35)'); q.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = q; c.fillRect(0, 0, w, w); });
  const m = new THREE.SpriteMaterial({ map, color, transparent: true, depthWrite: false, fog: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending }); m.userData.own = true; return new THREE.Sprite(m);
}

export function train(s: Stage): Play {
  const once = new Once(), P = s.g.player, pts = LINE.map(([f, w]) => { const x = s.x - f, z = s.z - w; return [x, z, s.g.world.floor(x, z, s.y + 2.5).y]; }), D = [0]; for (let i = 1; i < pts.length; i++) D.push(D[i - 1] + hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const ALL = D[D.length - 1], on = (d: number, out = 0): [number, number, number, number, number] => { let i = 0; while (i < pts.length - 2 && D[i + 1] < d) i++; const k = sat((d - D[i]) / (D[i + 1] - D[i])), a = pts[i], b = pts[i + 1], l = D[i + 1] - D[i], u = (b[0] - a[0]) / l, v = (b[1] - a[1]) / l; return [a[0] + (b[0] - a[0]) * k - v * out, a[2] + (b[2] - a[2]) * k, a[1] + (b[1] - a[1]) * k + u * out, u, v]; };
  /** Metres along the line that are beside the bench. */
  const HERE = D[9];
  const lens = halo(0xfff0cc, 'rgba(255,255,255,1)'), wide = halo(0xffdf9a, 'rgba(255,240,205,0.5)'), red = halo(0xff2a14, 'rgba(255,255,255,1)', false); for (const q of [lens, wide, red]) { q.visible = false; s.root.add(q); }
  // Leaves of last fall, and in the snow a few that nobody has swept up.
  const few = s.g.input.touch ? 130 : LEAVES, heaps = [0xb8641c, 0xd29a35, 0x8f3f1c].map((c) => { const S = new Shape(); S.quad([-0.085, 0, 0], [0, 0.012, 0.05], [0.085, 0.02, 0], [0, 0.012, -0.05], c, 0, false); const h = new THREE.InstancedMesh(geometry(S.done()), PROP2, Math.ceil(few / 3)); h.castShadow = false; h.frustumCulled = false; h.instanceMatrix.setUsage(THREE.DynamicDrawUsage); s.root.add(h); return h; });
  const bits = Array.from({ length: few }, () => {
    const d = 20 + s.rnd() * (ALL - 32), out = (s.rnd() - 0.5) * (s.rnd() < 0.7 ? 5 : 11), [x, y, z] = on(d, out), q = { d, out, x, y: y + 0.02, z, vx: 0, vy: 0, vz: 0, a: s.rnd() * 6.3, b: 0, spin: 0, k: 0.8 + s.rnd() * 0.7, wait: s.rnd(), floor: y + 0.02 };
    return q;
  });
  // The shadow of the cars. Of what, one cannot say.
  const N = 90, W0 = 1.55, X5 = 5, rp = new Float32Array((N + 1) * X5 * 3), ru = new Float32Array((N + 1) * X5 * 2), ri: number[] = [];
  for (let i = 0; i <= N; i++) { const d = 14 + ((ALL - 18) * i) / N; for (let k = 0; k < X5; k++) { const e = (k / (X5 - 1)) * 2 - 1, [x, , z] = on(d, e * W0 + 0.35), y = s.g.world.floor(x, z, s.y + 2.5).y, j = i * X5 + k; rp.set([x, y + 0.06, z], j * 3); ru.set([d, e], j * 2); if (i < N && k < X5 - 1) ri.push(j, j + 1, j + X5 + 1, j, j + X5 + 1, j + X5); } }
  const RG = new THREE.BufferGeometry(); RG.setAttribute('position', new THREE.BufferAttribute(rp, 3)); RG.setAttribute('uv', new THREE.BufferAttribute(ru, 2)); RG.setIndex(ri);
  const RM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6, uniforms: { uRun: { value: 0 }, uTail: { value: 0 }, uK: { value: 0 } },
    vertexShader: 'varying vec2 q; void main() { q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform float uRun, uTail, uK; varying vec2 q; float h(float p) { p = fract(p * 0.1031); p *= p + 33.33; return fract(p * (p + p)); }
      void main() { float s = uRun - q.x; if (s < 0.0 || q.x < uTail) discard; // metres behind the front of the engine
        float n = floor(s / 13.2), x = fract(s / 13.2) * 13.2, k = n < 0.5 ? 0.9 : h(n + 3.0), wide = k > 0.72 ? 0.80 : k > 0.42 ? 0.72 : k > 0.2 ? 0.66 - 0.1 * pow(abs(x - 6.6) / 6.6, 4.0) : 0.52;
        float car = smoothstep(0.35, 0.6, x) * (1.0 - smoothstep(12.5, 12.75, x)), body = car * (1.0 - smoothstep(wide - 0.07, wide + 0.05, abs(q.y)));
        float hitch = (1.0 - smoothstep(0.05, 0.11, abs(q.y))); if (k > 0.42 && k < 0.58) body *= 0.55 + 0.45 * step(0.35, fract(x * 0.8)); // a car with slats
        gl_FragColor = vec4(0.05, 0.06, 0.10, uK * max(body, hitch)); }` }); RM.userData.own = true; const shadow = new THREE.Mesh(RG, RM); shadow.renderOrder = 2; shadow.visible = false; shadow.frustumCulled = false; s.root.add(shadow);
  const MM = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), V2 = new THREE.Vector3();
  const TAIL = 25.2, PASS = 14, IN: [number, number][] = [[6.2, 2], [9.5, 13], [12, 38], [PASS, HERE], [15.5, HERE + 26], [17, ALL]];
  let shake = 0, spark = 0, clack = 0;
  return { length: 39, gift: 34, step(t, dt) {
    // -------------------------------------------------------------- the noise --
    const near = ease(t, 0, 12.5) ** 2, by = ease(t, PASS - 1.6, PASS) * (1 - ease(t, TAIL - 0.2, TAIL + 1.5)), gone = 1 - ease(t, TAIL, TAIL + 3);
    audio.loop('hum', 0.22 * min(1, t / 3) * gone * (1 - by * 0.4), 0.55 + 0.2 * near); audio.loop('train', (0.10 * near + 0.62 * by) * gone, 0.86 + 0.18 * near); audio.loop('wind', 0.5 * by, 1);
    for (let i = 0; i < 26; i++) once.at(t, 5.2 + i * 0.62, () => { const l = 0.025 + 0.055 * near; for (const f of [830, 1660, 2490]) audio.tone(f, (l * 830) / f, 0.45, 'sine'); });
    once.at(t, 9.6, () => { audio.play('train-horn', 0.7); }); once.at(t, 11.0, () => { audio.play('train-horn', 0.9); });
    if (by > 0.3 && (clack -= dt) < 0) { clack = 0.66; const l = by * 0.5; for (const [a, k] of [[0, 1], [0.11, 0.8], [0.33, 0.9], [0.44, 0.7]]) { audio.hiss(210, 0.9, 0.42 * l * k, 0.06, a, 0.002, 'lowpass'); audio.tone(1900 + 300 * s.rnd(), 0.018 * l * k, 0.05, 'triangle', a); } if (s.rnd() < 0.4) audio.tone(2600, 0.012, 0.9, 'sawtooth', 0.1, 0.3, 2350, [2600, 9]); }
    // -------------------------------------------------------------- the light --
    const d = track(IN, t), lit = ease(t, 6.2, 7.6) * (1 - ease(t, 15.4, 16.6)), [x, y, z, u, v] = on(d);
    lens.visible = wide.visible = lit > 0.01;
    if (lens.visible) {
      const c = s.g.stage.camera.position, r = hypot(c.x - x, c.z - z), facing = sat(((c.x - x) * u + (c.z - z) * v) / (r || 1) * 1.6 + 0.2), day = 1 - U.uNight.value;
      lens.position.set(x, y + 2.6, z); wide.position.copy(lens.position); lens.scale.setScalar((0.6 + 0.022 * r) * (0.3 + facing) * lit); wide.scale.setScalar((2.2 + 0.11 * r) * facing * lit + 0.01); (lens.material as THREE.SpriteMaterial).opacity = lit; (wide.material as THREE.SpriteMaterial).opacity = lit * (0.55 - 0.2 * day);
      const p = U.uBeamP.value, q = U.uBeamD.value; p.set(x, y + 2.6, z, (1.6 + 2.2 * U.uNight.value) * lit); V.set(u, -0.09, v).normalize(); q.set(V.x, V.y, V.z, 0.93);
    }
    // One hears twenty cars. One sees where the sun does not get through.
    const run = t < PASS ? d : HERE + (t - PASS) * 17, end = t > TAIL - 2.2 ? HERE + (t - TAIL) * 17 : 0; shadow.visible = t > 7 && t < TAIL + 3; RM.uniforms.uRun.value = run; RM.uniforms.uTail.value = end; RM.uniforms.uK.value = (0.24 + 0.26 * (1 - U.uNight.value)) * ease(t, 7, 9);
    if (t > 5.6 && t < PASS + 0.6) s.glance(...on(Math.max(d, 26)).slice(0, 3) as [number, number, number], dt, 0.7);
    // Sparks where the rails were.
    if (by > 0.4) for (spark += dt * 48; spark > 1; spark--) { const [a, b, c, e, g] = on(HERE - 24 + s.rnd() * 46, s.rnd() < 0.5 ? 0.75 : -0.75), k = 5 + s.rnd() * 7; s.g.fx.add(a, b + 0.06, c, e * k + (s.rnd() - 0.5) * 2, 0.6 + s.rnd() * 2.2, g * k + (s.rnd() - 0.5) * 2, 0.25 + s.rnd() * 0.4, 0.06 + 0.05 * s.rnd(), [0xffd27a, 0xffa133, 0xfff3c4][Math.floor(s.rnd() * 3)], 1, 0, 9); if (s.rnd() < 0.3) s.g.fx.add(a, b + 0.3 + 2 * s.rnd(), c, e * 16, 0, g * 16, 0.5, 0.5, 0xcfc6b4, 0.13, 0.7, 0); }
    // ---------------------------------------------------------------- leaves --
    const hum = sat((t - 1.2) / 9) * (t < TAIL ? 1 : 0);
    bits.forEach((q, i) => {
      if (dt > 0) {
        const lies = q.y <= q.floor + 1e-3 && q.vy <= 0;
        if (lies && by < 0.2) { q.y = q.floor; q.vx *= 0.8; q.vz *= 0.8; q.vy = 0; q.spin = 0; q.b *= 0.8; if ((q.wait -= dt * (0.4 + 7 * hum * hum)) < 0 && hum > 0.02) { q.wait = 0.5 + s.rnd(); q.vy = (0.35 + 1.5 * hum) * (0.5 + s.rnd()); q.spin = (s.rnd() - 0.5) * 9; } }
        if (by > 0.05) { // dragged along, up and around what is not there
          const w = by * (0.5 + 0.5 * s.rnd()), k = min(1, dt * 2.6 * w); q.vx += (u0(q)[0] * 11 * q.k - q.vx) * k; q.vz += (u0(q)[1] * 11 * q.k - q.vz) * k; q.vy += dt * w * (9 + 16 * s.rnd() - 5.5 * max(0, q.y - q.floor)); q.vy *= 1 - min(1, 2.4 * dt); q.spin += (s.rnd() - 0.5) * 60 * dt * w; }
        q.vy -= (3.4 + (by > 0.05 ? 3 : 0)) * dt; if (t > TAIL) { q.vx *= 1 - min(1, dt * 1.6); q.vz *= 1 - min(1, dt * 1.6); q.vy = max(q.vy, -0.75); q.vx += sin(t * 3 + i) * dt * 1.2; }
        q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.a += q.spin * dt; q.b += q.spin * 0.7 * dt;
        if (q.y < q.floor) { q.y = q.floor; q.vy = 0; }
        // Those that have gone past come again from the front, as with everything that is long enough.
        if (by > 0.6 && s.z - q.z > 15) { const e = on(18 + s.rnd() * 40, (s.rnd() - 0.5) * (s.rnd() < 0.7 ? 4.4 : 11)); q.x = e[0]; q.z = e[2]; q.floor = e[1] + 0.02; q.y = q.floor + s.rnd() * 2; }
      }
      E.set(q.b, q.a, q.b * 0.6); MM.compose(V2.set(q.x, q.y, q.z), Q.setFromEuler(E), V.setScalar(1.25 * q.k)); heaps[i % 3].setMatrixAt(Math.floor(i / 3), MM);
    });
    for (const h of heaps) h.instanceMatrix.needsUpdate = true;
    if (t > TAIL + 6 && t > 37) for (const h of heaps) h.count = Math.floor((few / 3) * (1 - sat((t - 37) / 2))); // the wind takes them one by one
    // ----------------------------------------------------------------- shake --
    shake = STILL ? 0 : 0.02 * by + 0.004 * near * gone; if (shake > 0.0005 && s.g.act) { P.eyeY += shake * (0.6 * sin(t * 43) + 0.5 * sin(t * 71 + 1)); }
    // ------------------------------------------------------------ and the end --
    const [a, b, c] = on(D[7], 0.3), T = t - 29.6, up = ease(T, 0, 0.5) * (1 - ease(T, 4.05, 4.16)), swing = 0.62 * sin(sat((T - 1.1) / 2.4) * 2 * PI) * (1 - 0.25 * sat((T - 1.1) / 2.4)); red.visible = up > 0.01;
    if (T > -1.5 && T < 4.5) s.glance(a, b + 1.1, c, dt, 0.8);
    if (red.visible) { const o = [-v, u]; void o; const [wx, wz] = [cos(s.yaw), -sin(s.yaw)]; red.position.set(a + wx * sin(swing) * 0.62, b + 1.5 - cos(swing) * 0.62, c + wz * sin(swing) * 0.62); red.scale.setScalar(1.55); (red.material as THREE.SpriteMaterial).opacity = up; }
    once.at(t, 29.7, () => audio.tone(320, 0.02, 0.05, 'triangle')); once.at(t, 31.0, () => audio.tone(1500, 0.012, 0.12, 'triangle', 0, 0.02, 1250)); once.at(t, 32.2, () => audio.tone(1420, 0.012, 0.12, 'triangle', 0, 0.02, 1200)); once.at(t, 33.68, () => audio.play('click', 0.7));
  }, dispose() { for (const h of heaps) h.dispose(); } };

  /** Which way the train goes beside a leaf. */
  function u0(q: { x: number; z: number }) { let i = 0, m = 1e9; for (let k = 4; k + 1 < pts.length; k++) { const e = Math.abs(pts[k][0] - q.x) + Math.abs(pts[k][1] - q.z); if (e < m) { m = e; i = k; } } const a = pts[min(i, pts.length - 2)], b = pts[min(i, pts.length - 2) + 1], l = hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; }
}
