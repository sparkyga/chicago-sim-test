import * as THREE from 'three';
import { SunLight } from 'three/addons/lights/SunLight.js';
import type { Settings } from '../core/settings';

export const SKY = { top: 0x5fa9dc, mid: 0xa9d3ea, low: 0xe9efe9, sun: 0xfff1d6 };

/** Renderer, camera, sun, sky and fog. */
export class Stage {
  readonly renderer: THREE.WebGLRenderer;
  readonly scene = new THREE.Scene();
  readonly camera = new THREE.PerspectiveCamera(72, 1, 0.15, 16000);
  readonly sun = new SunLight(SKY.sun, 2.7);
  private sky: THREE.Mesh;

  constructor(host: HTMLElement, private settings: Settings) {
    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    host.appendChild(this.renderer.domElement);
    this.camera.rotation.order = 'YXZ';

    this.scene.fog = new THREE.Fog(SKY.low, 900, 9000);
    this.scene.add(new THREE.HemisphereLight(0xcfe4f5, 0xb7a98f, 1.75));
    this.sun.position.set(-0.52, 0.74, 0.56);
    this.sun.shadow.mapSize.set(2048, 2048);
    this.sun.shadow.camera.near = 1;
    this.sun.shadow.camera.far = 380;
    this.sun.shadow.normalBias = 0.12;
    this.sun.shadow.bias = -0.0002;
    this.scene.add(this.sun);

    this.sky = new THREE.Mesh(
      new THREE.SphereGeometry(1, 32, 16),
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        depthTest: false,
        uniforms: {
          top: { value: new THREE.Color(SKY.top) }, mid: { value: new THREE.Color(SKY.mid) }, low: { value: new THREE.Color(SKY.low) },
          sun: { value: this.sun.position.clone().normalize() },
        },
        vertexShader: 'varying vec3 d; void main() { d = position; vec4 p = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position, 1.0); gl_Position = p.xyww; }',
        fragmentShader: `varying vec3 d; uniform vec3 top, mid, low, sun;
          void main() {
            vec3 v = normalize(d);
            float h = max(v.y, 0.0);
            vec3 c = mix(low, mid, smoothstep(0.0, 0.16, h));
            c = mix(c, top, smoothstep(0.12, 0.75, h));
            float s = max(dot(v, sun), 0.0);
            c += vec3(1.0, 0.9, 0.7) * (0.10 * pow(s, 24.0) + 0.9 * smoothstep(0.9994, 0.9997, s));
            gl_FragColor = vec4(c, 1.0);
            #include <colorspace_fragment>
          }`,
      }),
    );
    this.sky.frustumCulled = false;
    this.sky.renderOrder = -10;
    this.scene.add(this.sky);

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
    this.camera.fov = this.settings.fov;
    this.camera.updateProjectionMatrix();
  }

  render() { this.renderer.render(this.scene, this.camera); }
}
