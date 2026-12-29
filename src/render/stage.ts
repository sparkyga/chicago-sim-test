import * as THREE from 'three';
import { SunLight } from 'three/addons/lights/SunLight.js';
import { handheld, type Settings } from '../core/settings';
import { Atmosphere, CLEAR, type Conditions } from './atmosphere';

/** Hands, handlebars and pages are this close to the eyes. */
const NEAR = 0.12;

/** Renderer, camera, sun and sky. */
export class Stage {
  readonly renderer: THREE.WebGLRenderer;
  readonly scene = new THREE.Scene();
  readonly camera = new THREE.PerspectiveCamera(72, 1, NEAR, 20000);
  readonly sun = new SunLight(0xffffff, 2.7);
  readonly air = new Atmosphere(this.sun);
  conditions: Conditions = { ...CLEAR, time: new Date('2026-06-21T15:40:00-05:00') };
  /** Extra field of view in degrees, for speed. */
  zoom = 0;
  /** Called right before a picture is drawn, when the camera stands still: for things that depend on what is in sight. */
  before: ((cam: THREE.PerspectiveCamera, reach: number) => void)[] = [];
  /** Since when nothing can be drawn because the browser has taken the graphics memory back, or 0. Phones do so while another app is in front;
   *  most return it, and three.js then builds everything again. */
  gone = 0;
  /** Meshes with several materials whose shadow is drawn in one go. */
  readonly split = new Set<THREE.Mesh>();
  /** Everything stands still (`g.hold`): the sky as well. */
  still = false;
  /** Somebody else draws the picture in place of the city: a film camera one looks through. Whoever sets it takes it away again. */
  instead: ((r: THREE.WebGLRenderer, aspect: number) => void) | null = null;
  private reach = 0;

  constructor(host: HTMLElement, private settings: Settings) {
    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    // Walls are drawn in two parts with a material each. Their shadow is one, and three.js would draw the parts one by one.
    const all = this.renderer.shadowMap as unknown as { render(...a: unknown[]): void }, draw = all.render;
    all.render = (...a) => { const M = [...this.split], was = M.map((m) => m.material); for (const m of M) m.material = (m.material as THREE.Material[])[0]; draw.apply(all, a); M.forEach((m, i) => { m.material = was[i]; }); };
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    // The first corner decides a flat colour. The other rule costs extra work for every triangle on Apple and Windows.
    const first = () => { const e = this.renderer.getContext().getExtension('WEBGL_provoking_vertex') as { FIRST_VERTEX_CONVENTION_WEBGL: number; provokingVertexWEBGL(m: number): void } | null; e?.provokingVertexWEBGL(e.FIRST_VERTEX_CONVENTION_WEBGL); };
    first();
    this.renderer.domElement.addEventListener('webglcontextlost', () => { this.gone = performance.now(); });
    this.renderer.domElement.addEventListener('webglcontextrestored', () => { this.gone = 0; first(); });
    host.appendChild(this.renderer.domElement);
    this.camera.rotation.order = 'YXZ';
    const map = handheld() ? 1024 : 2048;
    this.sun.shadow.mapSize.set(map, map);
    this.sun.shadow.camera.near = 1;
    this.sun.shadow.normalBias = 0.12;
    this.sun.shadow.bias = -0.0002;
    // Where the near shadows end depends on where the picture begins (`clip`). For them it always begins at the same place, or all of them would jump by a hair whenever that changes.
    const S = this.sun.shadow, fit = S.updateMatrices.bind(S) as (l: THREE.Light, c: THREE.Camera) => void, same = new THREE.PerspectiveCamera();
    (S as unknown as { updateMatrices: typeof fit }).updateMatrices = (l, c) => {
      if (c !== this.camera || this.camera.near <= NEAR) { fit(l, c); return; }
      const { fov, aspect, far, view, zoom } = this.camera; Object.assign(same, { fov, aspect, far, view, zoom, near: NEAR }); same.updateProjectionMatrix(); same.matrixWorld.copy(c.matrixWorld); same.matrixWorldInverse.copy(c.matrixWorldInverse); fit(l, same);
    };
    this.scene.add(this.sun, this.air.hemi, this.air.sky, this.air.clouds.mesh, this.air.drops);
    addEventListener('resize', () => this.resize());
    this.apply();
  }

  /** Re-read the settings that affect rendering. */
  apply() {
    this.renderer.shadowMap.enabled = this.settings.shadows;
    this.sun.castShadow = this.settings.shadows;
    this.resize();
  }

  resize() {
    const w = Math.max(1, innerWidth), h = Math.max(1, innerHeight);
    this.renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2) * this.settings.renderScale);
    this.renderer.setSize(w, h);
    this.camera.aspect = w / h;
    this.lens();
  }

  /** Set the field of view. Tall screens get more height so there is enough width, very wide ones less. */
  lens() {
    const c = this.camera, R = Math.PI / 180, across = (v: number) => (2 * Math.atan(Math.tan((v * R) / 2) * c.aspect)) / R, up = (h: number) => (2 * Math.atan(Math.tan((h * R) / 2) / c.aspect)) / R;
    let f = this.settings.fov;
    const hi = f + 34; // 16:9 stays as it is
    if (across(f) < 52) f = Math.min(94, up(52)); else if (across(f) > hi) f = up(hi);
    c.fov = (f * (this.settings.fov + this.zoom)) / this.settings.fov;
    c.clearViewOffset();
    c.updateProjectionMatrix();
  }

  /** Where the picture begins, in metres before the eye. Depth is as fine as this is large: what lies 2 cm apart flickers from 200 m on with 0.12, and from 320 m on with 0.3. */
  clip(near = NEAR) { const c = this.camera; if (c.near !== near) { c.near = near; c.updateProjectionMatrix(); } }

  /** `height` is the eye's height above the ground: shadows reach further from up high. */
  render(dt = 0, height = 2) {
    if (this.instead) { this.air.apply(this.conditions, this.camera.position, this.still ? 0 : dt, this.still); this.instead(this.renderer, this.camera.aspect); return; }
    this.place(dt, height);
    this.sun.shadow.autoUpdate = this.sun.intensity > 0.03 && height < 1700; // no light, no shadows to draw, nor from where they do not reach the ground
    this.renderer.render(this.scene, this.camera);
  }
  /** Ask the graphics chip for the programs of everything that would be in the picture now, without drawing it. It works on them in the background; only who draws has to wait. */
  ask(height = 2) { this.place(0, height); this.renderer.compile(this.scene, this.camera); }
  /** Light, weather and season, and what is in sight from here. */
  private place(dt: number, height: number) {
    const near = this.settings.viewRadius < 400 ? 230 : 340; // phones: sharper, and fewer things to draw twice
    let r = near;
    while (r < near + height * 2.6 && r < 1700) r *= 1.35; // steps, so shadows do not crawl
    if (r !== this.reach) { this.reach = r; this.sun.shadow.camera.far = r; this.sun.shadow.normalBias = 0.12 * Math.min(3, r / 340); }
    this.air.lite = this.settings.viewRadius < 400;
    this.air.apply(this.conditions, this.camera.position, this.still ? 0 : dt, this.still);
    this.camera.updateMatrixWorld();
    for (const f of this.before) f(this.camera, r);
  }
}
