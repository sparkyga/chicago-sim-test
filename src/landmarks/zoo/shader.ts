export { SURFACE } from '../../render/glsl';

/** Lamps, lit signs, glass and gloss, by the same codes as the shared prop material. */
export const LAMP_LINES = /* glsl */ `if (k == 1) glow = LAMP * 3.0 * uNight;
      else if (k == 8) glow = c * (0.25 + 1.2 * uNight);
      else if (k == 9 || k == 10) { float f = pow(1.0 - abs(dot(n, V)), 4.0); glow = skyAt(reflect(-V, n)) * (k == 9 ? 0.10 + 0.75 * f : 0.035 + 0.45 * f); }
      else if (k == 12) glow = c * 1.5;
      else if (k == 27) { // fence mesh: fine wires close up, nothing but the posts farther off, so the animals stay visible
        vec3 m = normalize(vON); vec2 t = normalize(vec2(-m.z, m.x) + vec2(1e-5, 0.0)), q = vec2(dot(vOP.xz, t), vOP.y), f = abs(fract(vec2(q.x + q.y, q.x - q.y) / 0.11) - 0.5);
        float px = max(length(fwidth(q)), 1e-4);
        if (max(f.x, f.y) < 0.5 - 0.022 - min(px * 2.4, 0.10) || px > 0.030) discard;
      }`;
