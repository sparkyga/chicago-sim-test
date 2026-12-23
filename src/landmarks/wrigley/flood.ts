/** Strength of the floodlights: 0 by day, 1 at night. */
export const FLOOD = { value: 0 };
/** Light from the towers at a world position with normal n: full on the field, less under the decks, none behind the stands. */
export const FLOOD_GLSL = /* glsl */ `
uniform float uFlood;
vec3 flood(vec3 p, vec3 n) {
  if (uFlood <= 0.0) return vec3(0.0);
  float s = p.x < -490.34 && p.z > -3091.73 ? length(p.xz - vec2(-490.34, -3091.73)) - 28.8 : max(-519.4 - p.x, p.x < -457.7 ? p.z + 3063.3 : dot(p.xz - vec2(-457.7, -3063.7), vec2(0.351, 0.9365)));
  float inside = 1.0 - 0.38 * smoothstep(-2.0, 9.0, s) - 0.22 * smoothstep(9.0, 17.0, s);
  inside *= step(s, 17.7) * step(-3223.6, p.z) * step(p.x, -363.7) * (1.0 - smoothstep(31.9, 32.2, p.y) * step(-0.5, s));
  // Beyond the outfield, what faces the street stays dark, and so does the underside of the walkway.
  if (p.z < -3207.5 || p.x > -376.0) inside *= abs(n.y) < 0.7 ? mix(0.12, 1.0, smoothstep(-0.35, 0.1, dot(n.xz, normalize(vec2(-450.0, -3130.0) - p.xz)))) : n.y < 0.0 && p.y < 12.9 ? 0.12 : 1.0;
  // The towers stand to the west and south, so what faces them is brighter.
  vec3 to = normalize(vec3(-528.0, 44.0, -3055.0) - p);
  return vec3(1.0, 0.985, 0.93) * (uFlood * inside * (0.62 + 0.48 * max(dot(n, to), 0.0)));
}
`;
