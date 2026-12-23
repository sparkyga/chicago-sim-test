import * as THREE from 'three';
import { SunLight } from 'three/addons/lights/SunLight.js';
import type { Settings } from '../core/settings';
import { Atmosphere, CLEAR, type Conditions } from './atmosphere';

/** Renderer, camera, sun and sky. */
export class Stage {
  readonly renderer: THREE.WebGLRenderer;
  readonly scene = new THREE.Scene();
  readonly camera = new THREE.PerspectiveCamera(72, 1, 0.12, 20000);
  readonly sun = new SunLight(0xffffff, 2.7);
  readonly air = new Atmosphere(this.sun);
  conditions: Conditions = { ...CLEAR, time: new Date('2026-06-21T15:40:00-05:00') };
  /** Extra field of view in degrees, for speed. */
  zoom = 0;
  private reach = 0;

  constructor(host: HTMLElement, private settings: Settings) {
    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    host.appendChild(this.renderer.domElement);
    this.camera.rotation.order = 'YXZ';
    this.sun.shadow.mapSize.set(2048, 2048);
    this.sun.shadow.camera.near = 1;
    this.sun.shadow.normalBias = 0.12;
    this.sun.shadow.bias = -0.0002;
    this.scene.add(this.sun, this.air.hemi, this.air.sky, this.air.drops);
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
    const w = innerWidth, h = innerHeight;
    this.renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2) * this.settings.renderScale);
    this.renderer.setSize(w, h);
    this.camera.aspect = w / h;
    this.lens();
  }

  lens() {
    this.camera.fov = this.settings.fov + this.zoom;
    this.camera.updateProjectionMatrix();
  }

  /** `height` is the eye's height above the ground: shadows reach further from up high. */
  render(dt = 0, height = 2) {
    let r = 340;
    while (r < 340 + height * 2.6 && r < 1700) r *= 1.35; // steps, so shadows do not crawl
    if (r !== this.reach) { this.reach = r; this.sun.shadow.camera.far = r; this.sun.shadow.normalBias = 0.12 * Math.min(3, r / 340); }
    this.air.apply(this.conditions, this.camera.position, dt);
    this.renderer.render(this.scene, this.camera);
  }
}
