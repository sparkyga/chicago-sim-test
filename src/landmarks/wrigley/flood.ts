/** Strength of the floodlights: 0 by day, 1 at night. */
export const FLOOD = { value: 0 };
/** Light at a world position with normal n: from the towers, full on the field, less under the decks, none behind the stands;
 *  from the lamps in the covered gallery behind the stands, and a little in the right field yard. */
export const FLOOD_GLSL = /* glsl */ `
uniform float uFlood;
/** Below the walkway of the bleachers: the hall of the bleacher gate, apart from the opening over its stair, and the drive with the passage beside it. */
bool under(vec3 p) {
  if (p.x > -376.4 && p.x < -367.3 && p.z > -3122.4 && p.z < -3113.55 && p.y < 9.5) return true; // up to the inside of the street wall
  vec2 g = p.xz - vec2(-377.2, -3215.9), h = vec2(dot(g, vec2(-0.659, 0.752)), dot(g, vec2(-0.752, -0.659)));
  return h.x > 0.25 && h.x < 13.7 && abs(h.y) < 3.15 && p.y < 12.6 && !(h.x > 3.4 && h.x < 8.7 && h.y < -0.2 && p.y > 9.0);
}
vec3 flood(vec3 p, vec3 n) {
  if (uFlood <= 0.0) return vec3(0.0);
  if (under(p)) return vec3(1.0, 0.87, 0.68) * (uFlood * (0.4 + 0.08 * n.y));
  float s = p.x < -490.34 && p.z > -3091.73 ? length(p.xz - vec2(-490.34, -3091.73)) - 28.8 : max(-519.4 - p.x, p.x < -457.7 ? p.z + 3063.3 : dot(p.xz - vec2(-457.7, -3063.7), vec2(0.351, 0.9365)));
  bool yard = p.x > -376.2 && p.y < 16.0;
  if (s > 17.7 && !yard) {
    if (p.y < 15.6 || p.y > 24.2 || n.y > 0.3 && p.y > 19.0 || p.z < -3209.0) return vec3(0.0);
    return vec3(1.0, 0.87, 0.68) * (uFlood * (0.34 + 0.08 * n.y) * (1.0 - smoothstep(0.1, 0.5, dot(n.xz, normalize(p.xz - vec2(-470.0, -3112.0))))));
  }
  float inside = 1.0 - 0.38 * smoothstep(-2.0, 9.0, s) - 0.22 * smoothstep(9.0, 17.0, s);
  inside *= step(-3223.6, p.z) * step(p.x, -363.7) * (1.0 - smoothstep(31.9, 32.2, p.y) * step(-0.5, s));
  // Beyond the outfield, what faces the street stays dark, and so does the underside of the walkway.
  if (p.z < -3207.5 || p.x > -376.0) inside *= abs(n.y) < 0.7 ? mix(0.12, 1.0, smoothstep(-0.35, 0.1, dot(n.xz, normalize(vec2(-450.0, -3130.0) - p.xz)))) : n.y < 0.0 && p.y < 12.9 ? 0.12 : 1.0;
  // The towers stand to the west and south, so what faces them is brighter.
  vec3 to = normalize(vec3(-528.0, 44.0, -3055.0) - p);
  return vec3(1.0, 0.985, 0.93) * (uFlood * inside * (0.62 + 0.48 * max(dot(n, to), 0.0)));
}
/** Is there a roof over it? Then rain and snow stay away. The dugouts lie below the field. */
float roofed(vec3 p, vec3 n) {
  if (under(p)) return 1.0;
  if (p.x > -376.2 || p.z < -3209.0) return 0.0;
  if (p.y < 5.6) return 1.0;
  float s = p.x < -490.34 && p.z > -3091.73 ? length(p.xz - vec2(-490.34, -3091.73)) - 28.8 : max(-519.4 - p.x, p.x < -457.7 ? p.z + 3063.3 : dot(p.xz - vec2(-457.7, -3063.7), vec2(0.351, 0.9365)));
  return step(0.4, s) * step(p.y, 31.9) * (s > 17.7 && n.y > 0.3 && p.y > 19.0 ? 0.0 : 1.0);
}
`;
