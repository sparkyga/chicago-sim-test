import * as THREE from 'three';
import { PALETTE } from '../world/classes';

/** Uniforms shared by every material. */
export const U = {
  time: { value: 0 },
  /** One texel per chunk: 1 where the full-detail chunk is on screen. */
  mask: { value: null as THREE.DataTexture | null },
  grid: { value: new THREE.Vector4() }, // x0, z0, chunk size, columns
  pal: { value: PALETTE.map((h) => new THREE.Color().setHex(h, THREE.SRGBColorSpace)).map((c) => new THREE.Vector3(c.r, c.g, c.b)) },
};

/** Ground: colour comes from the class id stored on each vertex. */
export function groundMaterial() {
  const m = new THREE.MeshLambertMaterial();
  m.onBeforeCompile = (s) => {
    s.uniforms.uPal = U.pal;
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float cls;\nuniform vec3 uPal[48];\nvarying vec3 vPal;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvPal = uPal[int(cls + 0.5)];');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vPal;')
      .replace('#include <color_fragment>', 'diffuseColor.rgb *= vPal;');
  };
  return m;
}

export function waterMaterial() {
  const m = new THREE.MeshLambertMaterial();
  m.onBeforeCompile = (s) => {
    s.uniforms.uPal = U.pal;
    s.uniforms.uTime = U.time;
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float cls;\nuniform vec3 uPal[48];\nvarying vec3 vPal;\nvarying vec2 vW;')
      .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = vec3(0.0, 1.0, 0.0);')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvPal = uPal[int(cls + 0.5)];\nvW = (modelMatrix * vec4(position, 1.0)).xz;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vPal;\nvarying vec2 vW;\nuniform float uTime;')
      .replace('#include <color_fragment>', `
        float w = sin(vW.x * 0.31 + uTime * 0.7 + sin(vW.y * 0.17)) * sin(vW.y * 0.27 - uTime * 0.5 + sin(vW.x * 0.13));
        diffuseColor.rgb *= vPal * (1.0 + 0.06 * smoothstep(0.55, 0.75, w));`);
  };
  return m;
}

export const boxMaterial = () => new THREE.MeshLambertMaterial({ vertexColors: true });

/** Distant buildings hide themselves wherever the detailed chunk is present. */
export function farMaterial() {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true });
  m.onBeforeCompile = (s) => {
    s.uniforms.uMask = U.mask;
    s.uniforms.uGrid = U.grid;
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float ch;\nuniform sampler2D uMask;\nuniform vec4 uGrid;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        int c = int(ch + 0.5), n = int(uGrid.w);
        if (texelFetch(uMask, ivec2(c % n, c / n), 0).r > 0.5) transformed = vec3(0.0, -9999.0, 0.0);`);
  };
  return m;
}

/** Distant ground: coloured from the 2 m class map, and past its edge from the
 *  coarse lake / land map that carries the shoreline to the horizon. */
export function farGroundMaterial(classes: THREE.DataTexture, res: number, outer: THREE.DataTexture, half: number) {
  const m = new THREE.MeshLambertMaterial();
  m.onBeforeCompile = (s) => {
    s.uniforms.uGrid = U.grid;
    s.uniforms.uPal = U.pal;
    s.uniforms.uCls = { value: classes };
    s.uniforms.uOuter = { value: outer };
    s.uniforms.uRes = { value: new THREE.Vector2(res, half) };
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vW;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvW = (modelMatrix * vec4(position, 1.0)).xz;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vW;\nuniform sampler2D uCls;\nuniform sampler2D uOuter;\nuniform vec4 uGrid;\nuniform vec2 uRes;\nuniform vec3 uPal[48];')
      .replace('#include <color_fragment>', `
        ivec2 c = ivec2(floor((vW - uGrid.xy) / uRes.x));
        ivec2 n = textureSize(uCls, 0);
        int k = 0;
        if (c.x >= 0 && c.y >= 0 && c.x < n.x && c.y < n.y) k = int(texelFetch(uCls, c, 0).r * 255.0 + 0.5);
        if (k == 0) k = int(texture(uOuter, vW / (2.0 * uRes.y) + 0.5).r * 255.0 + 0.5);
        diffuseColor.rgb *= uPal[k];`);
  };
  return m;
}
