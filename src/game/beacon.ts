import * as THREE from 'three';

/** Tall red light over the waypoint, seen from far away. */
export class Beacon {
  readonly mesh: THREE.Mesh;
  constructor() {
    const g = new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0);
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide,
      vertexShader: 'varying vec2 q; void main() { q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `varying vec2 q; void main() { float x = abs(q.x * 2.0 - 1.0), a = (1.0 - smoothstep(0.0, 1.0, x)) * pow(1.0 - q.y, 1.4) * 0.75; gl_FragColor = vec4(mix(vec3(0.78, 0.0, 0.03), vec3(1.0, 0.75, 0.72), smoothstep(0.45, 0.0, x)), a);
        #include <colorspace_fragment>
      }`,
    }));
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 15;
    this.mesh.visible = false;
  }

  show(at: { x: number; z: number } | null, y: number, cam: THREE.Vector3) {
    this.mesh.visible = !!at;
    if (!at) return;
    const d = Math.hypot(at.x - cam.x, at.z - cam.z);
    this.mesh.position.set(at.x, y, at.z);
    this.mesh.scale.set(Math.max(1.4, d * 0.011), 260, 1);
    this.mesh.rotation.y = Math.atan2(cam.x - at.x, cam.z - at.z);
  }
}
