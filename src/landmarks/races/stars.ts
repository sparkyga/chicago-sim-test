import * as THREE from 'three';
import type { Game } from '../../game/game';
import type { Race, Scene } from '../../game/race';
import { U } from '../../render/materials';

/** How bright they are in the sky, in the order one drives: a small number is a bright star. Megrez, where the handle joins the bowl, is the dim one. */
const MAG = [1.86, 2.04, 1.77, 3.31, 2.44, 2.37, 1.79, 1.98];
/** High above Oak Street Beach, looking north. From here the figure lies the way it stands on a star chart. */
export const CHART = { x: 2440, y: 250, z: 1950, look: [2475, 1385] as [number, number] };
const ease = (k: number) => { const t = Math.max(0, Math.min(1, k)); return t * t * (3 - 2 * t); };

/** The Big Dipper on the water. The boat draws it: behind it a line of light stays from star to star, and at the end one sees from above what one has done. */
export function stars(g: Game, r: Race): Scene {
  const p = r.plan.map((l) => [l.x + (l.rx * (l.a + l.b)) / 2, l.z + (l.rz * (l.a + l.b)) / 2]), y = g.world.surface(p[0][0], p[0][1]).y, root = new THREE.Group();
  // One line to every star from the one before, and the side of the bowl that nobody drives. That one comes with the last star of the bowl.
  const A: number[] = [], B: number[] = [], Q: number[] = [], I: number[] = [];
  for (const [i, j, k] of [...p.slice(1).map((_, i) => [i, i + 1, i + 1]), [6, 3, 7]]) { const n = Q.length / 3; for (const [t, s] of [[0, -1], [0, 1], [1, 1], [1, -1]]) { A.push(p[i][0], y + 0.12, p[i][1]); B.push(p[j][0], y + 0.12, p[j][1]); Q.push(t, s, k); } I.push(n, n + 1, n + 2, n, n + 2, n + 3); }
  const lines = new THREE.BufferGeometry(), u = { uK: { value: 0 }, uShow: { value: 1 }, uTime: U.uTime, uNight: U.uNight, uH: { value: 800 } };
  lines.setAttribute('position', new THREE.Float32BufferAttribute(A, 3)); lines.setAttribute('to', new THREE.Float32BufferAttribute(B, 3)); lines.setAttribute('q', new THREE.Float32BufferAttribute(Q, 3)); lines.setIndex(I);
  const lineMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: u,
    vertexShader: `attribute vec3 to, q; varying vec4 v; void main() { vec3 d = to - position, p = position + d * q.x; float l = length(d), far = distance(cameraPosition, p); vec3 s = vec3(-d.z, 0.0, d.x) / l; v = vec4(q.x, q.y, q.z, l); gl_Position = projectionMatrix * viewMatrix * vec4(p + s * q.y * max(0.5, far * 0.0042), 1.0); }`,
    fragmentShader: `uniform float uK, uShow, uTime, uNight; varying vec4 v; void main() {
      float lit = max(uShow, smoothstep(0.0, 0.004, clamp(uK - v.z, 0.0, 1.0) - v.x + 0.004)), x = abs(v.y), m = v.x * v.w;
      float a = pow(1.0 - x, 2.0) * smoothstep(0.0, 6.0, m) * smoothstep(0.0, 6.0, v.w - m) * mix(0.30 * smoothstep(0.35, 0.5, abs(fract(m * 0.09) - 0.5) * 1.4), 1.0, lit); if (a < 0.004) discard;
      gl_FragColor = vec4(mix(vec3(0.35, 0.55, 1.0), vec3(1.0), pow(1.0 - x, 5.0) * lit) , 1.0);
      #include <colorspace_fragment>
      gl_FragColor.rgb *= a * mix(0.35, 1.0, uNight);
    }`,
  }), band = new THREE.Mesh(lines, lineMat);
  // The stars themselves hang a little over the water. Mizar has a small one beside it, Alcor, which used to be a test for good eyes.
  const S = [...p.map(([x, z], i) => [x, y + 5, z, 2.9 - 0.5 * MAG[i], i]), [p[1][0] + 5, y + 7.5, p[1][1] - 3, 0.8, 1]], dots = new THREE.BufferGeometry();
  dots.setAttribute('position', new THREE.Float32BufferAttribute(S.flatMap((s) => s.slice(0, 3)), 3)); dots.setAttribute('s', new THREE.Float32BufferAttribute(S.flatMap((s) => s.slice(3)), 2));
  const dotMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: u,
    vertexShader: `attribute vec2 s; uniform float uH, uK, uShow, uTime; varying vec2 v; void main() { vec4 p = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * p; float d = max(1.0, -p.z), lit = max(uShow, step(s.y + 0.999, uK)); v = vec2(mix(0.5, 1.0, lit) * (0.9 + 0.1 * sin(uTime * 3.1 + s.y * 2.4)), lit);
      gl_PointSize = clamp(uH * projectionMatrix[1][1] * (3.2 + 2.2 * lit) * s.x / d, 14.0 * s.x, 150.0 * s.x) * smoothstep(4.0, 22.0, d); }`,
    fragmentShader: `uniform float uNight; varying vec2 v; void main() { vec2 q = abs(gl_PointCoord - 0.5) * 2.0; float d = length(q), core = pow(max(0.0, 1.0 - d * 3.4), 1.5), glow = pow(max(0.0, 1.0 - d), 3.2) * 0.5, ray = pow(max(0.0, 1.0 - max(q.x, q.y)), 2.5) * smoothstep(0.075, 0.0, min(q.x, q.y));
      gl_FragColor = vec4(mix(vec3(0.62, 0.78, 1.0), vec3(1.0), min(1.0, core * 2.0)), 1.0);
      #include <colorspace_fragment>
      gl_FragColor.rgb *= min(1.0, core + glow + ray * 0.8) * v.x * mix(0.4, 1.0, uNight);
    }`,
  }), points = new THREE.Points(dots, dotMat);
  band.frustumCulled = points.frustumCulled = false; band.renderOrder = 6; points.renderOrder = 16;
  root.add(band, points);

  const from = new THREE.Vector3(), turn = new THREE.Quaternion(), to = new THREE.Object3D(); let up = 0;
  return {
    root,
    update(dt, q) {
      u.uH.value = g.stage.renderer.domElement.height;
      u.uK.value = q.along(q.spot.x, q.spot.z, q.next) * q.total;
      // In full from above, before and after. On the water only as far as one has come.
      const full = q.state === 'fly' || q.state === 'over'; u.uShow.value += ((full ? 1 : 0) - u.uShow.value) * (1 - Math.exp(-(full ? 6 : 1.6) * dt));
      if (q.state !== 'over') up = 0;
    },
    view(cam, q) {
      if (q.state !== 'over' || q.clock < 1.7) return false;
      if (!up) { from.copy(cam.position); turn.copy(cam.quaternion); }
      up = Math.max(1e-6, ease((q.clock - 1.7) / 4));
      cam.position.lerpVectors(from, to.position.set(CHART.x, CHART.y, CHART.z), up);
      to.up.set(0, 1, 0); const m = new THREE.Matrix4().lookAt(to.position, new THREE.Vector3(CHART.look[0], 0, CHART.look[1]), to.up); cam.quaternion.setFromRotationMatrix(m);
      if (cam.aspect > 1) cam.rotateY(-0.36); else cam.rotateX(-0.22); // beside the card
      cam.quaternion.slerpQuaternions(turn, cam.quaternion.clone(), up);
      return true;
    },
    dispose() { lines.dispose(); dots.dispose(); lineMat.dispose(); dotMat.dispose(); },
  };
}
