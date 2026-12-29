/** What the walls at the sides and at the back are like, and the roofs: old brick that has been mended for a hundred years, pipes, vents, seams, tar. All of it is painted on, none of it is built. Part of walls.ts. */
export const BACKS = /* glsl */ `
/** A flat roof: rolls of felt with their seams, a border of tar or silver paint along the walls, patches, the drain and where water stands before it. F: along the longest wall and in from it, and how far that goes. */
void roofing(inout vec3 col, vec4 F, float st, float sd, vec3 wp, float px) {
  float k = 1.0 - smoothstep(0.05, 0.32, px), m = 1.0 - smoothstep(0.25, 0.9, px), sheet = st > 5.5 && st < 6.5 || st > 7.5 && st < 8.5 || st > 10.5 && st < 12.5 ? 0.45 : 1.0, lum = dot(col, vec3(0.3, 0.6, 0.1)), pale = smoothstep(0.22, 0.45, lum);
  vec2 q = F.z > 0.5 ? F.xy : wp.xz, w = wp.xz + sd * 3.7;
  float n = nz(w * 0.31), n2 = nz(w * vec2(1.3, 0.9));
  col *= 0.90 + 0.18 * n + sheet * 0.06 * m * (n2 - 0.5);
  // The paint has worn off here and there, and the felt shows.
  col = mix(col, vec3(0.13, 0.125, 0.12), sheet * m * pale * 0.42 * smoothstep(0.60, 0.80, nz(w * 0.55 + 17.0) * 0.72 + n2 * 0.28) * step(0.35, fract(sd * 0.37)));
  vec2 c = floor(q / vec2(3.1, 2.3)), f = fract(q / vec2(3.1, 2.3)); float r = h21(c + sd); // mended, square by square
  col = mix(col, r > 0.93 ? vec3(0.055, 0.055, 0.058) : col * 1.0 + 0.10, sheet * m * step(0.86, r) * band(f.x, 0.08, 0.35 + 0.5 * fract(r * 37.0), px / 3.1 + 0.004) * band(f.y, 0.1, 0.4 + 0.45 * fract(r * 91.0), px / 2.3 + 0.004) * 0.75);
  float a = fract(sd * 0.61) < 0.5 ? q.x : q.y, b = fract(sd * 0.61) < 0.5 ? q.y : q.x, row = floor(a / 0.97); // the rolls lie side by side, and end somewhere
  col *= 1.0 + k * 0.05 * (h11(row + sd) - 0.5) - k * (0.13 + 0.10 * pale) * max(band(fract(a / 0.97), 0.0, 0.045, px / 0.97), band(fract(b / 9.8 + h11(row * 1.7 + sd)), 0.0, 0.005, px / 9.8));
  if (F.z > 2.0 && F.w > 2.0) {
    float d = min(min(q.x, F.z - q.x), min(q.y, F.w - q.y)) + 0.10 * (nz(q * 2.3 + sd) - 0.5); vec3 edge = fract(sd * 0.23) < 0.5 ? vec3(0.09, 0.09, 0.095) : vec3(0.42, 0.42, 0.41);
    col = mix(col, edge, m * 0.62 * (1.0 - smoothstep(0.34, 0.40 + px, d)) * step(-0.3, d));
    vec2 z = q - vec2(F.z * (fract(sd * 0.41) < 0.5 ? 0.30 : 0.66), F.w * (0.35 + 0.3 * fract(sd * 0.17))); float l = length(z), pool = 1.0 + 1.6 * fract(sd * 0.53);
    float wet = smoothstep(pool, pool * 0.55, l + 0.9 * (nz(w * 0.8) - 0.5));
    col = mix(col, col * vec3(0.70, 0.68, 0.64), m * wet * 0.8); col *= 1.0 - 0.10 * m * sheet * smoothstep(0.1, 0.5, wet) * (1.0 - smoothstep(0.5, 0.9, wet)); // the rim that dries last
    col = mix(col, vec3(0.03), k * 0.8 * (1.0 - smoothstep(0.08, 0.10 + px, l)));
  }
  col *= 1.0 + (1.0 - smoothstep(0.02, 0.09, px)) * sheet * 0.14 * (nz(w * 9.0) - 0.5);
}

/** Walls that do not look at the street. brick: common brick, as cheap as it was and never two alike. clear: no window here. */
vec3 backside(vec3 c, float u, float v, float L, float H, float sd, float kind, float brick, float clear, float px, float e, float g) {
  float m = 1.0 - smoothstep(0.12, 0.45, px), fine = 1.0 - smoothstep(0.02, 0.06, px), s2 = sd + floor(L * 3.0);
  if (brick > 0.5) {
    #ifndef LITE
    // From across the yard single bricks run together, but the pale and the burnt ones still show.
    float pairs = floor(v / 0.15), soft_ = smoothstep(0.012, 0.034, px) * (1.0 - smoothstep(0.045, 0.10, px));
    c *= 1.0 + soft_ * 0.36 * (h21(vec2(floor(u / 0.215 + pairs * 0.5), pairs + s2)) - 0.5); // where the joints fade the bricks stay, two courses in one, so that the wall does not turn plain at a line
    float speck = nz(vec2(u / 0.23, v / 0.078) + s2), cloud = nz(vec2(u * 0.55, v * 1.1) + s2);
    c *= 1.0 + (1.0 - smoothstep(0.03, 0.14, px)) * smoothstep(0.008, 0.03, px) * 0.62 * (speck - 0.5) + m * 0.30 * (cloud - 0.5);
    #endif
    c = mix(c, c * vec3(1.13, 0.98, 0.93), 0.7 * smoothstep(0.42, 0.75, nz(vec2(u * 0.23, v * 0.31) + s2 * 1.7)));
    // The top was laid anew when the roof was, in other brick and with fresh joints; below it the soot of the chimneys.
    float up = 0.7 + 1.1 * fract(sd * 0.71), ragged = 0.15 * floor(4.0 * h11(floor(u / 0.8) + s2));
    c = mix(c, fract(sd * 0.47) < 0.5 ? c * vec3(1.20, 1.12, 1.05) : c * vec3(0.92, 0.76, 0.68), 0.75 * m * step(0.42, fract(sd * 0.19)) * from(v, H - up - ragged, g));
    c *= 1.0 - 0.20 * smoothstep(H - 4.5, H - up - 0.3, v) * (1.0 - smoothstep(H - up - 0.2, H - up, v)) * nz(vec2(u * 0.6, v * 0.25) + s2);
    // Holes that somebody has closed: a window bricked up, a square of new brick, mortar smeared over cracks.
    vec2 q = vec2(u / 4.3, v / 3.1), i = floor(q), f = (fract(q) - 0.5) * vec2(4.3, 3.1); float r = h21(i * 1.9 + s2), ok = clear * step(1.0, i.y * 3.1 + 1.0) * step(v, H - 1.2);
    if (r < 0.16 && kind < 0.5) { float k = band(f.x, -0.48, 0.48, e) * band(f.y, -0.85, 0.85, g); c = mix(c, r < 0.08 ? c * vec3(0.74, 0.68, 0.66) : c * 1.22, m * ok * k * 0.8); c *= 1.0 - 0.35 * m * ok * band(f.x, -0.55, 0.55, e) * band(f.y, -0.99, -0.85, g); }
    else if (r > 0.86) { float w = 0.5 + 1.1 * fract(r * 53.0), h = 0.4 + 0.9 * fract(r * 97.0), st_ = 0.1 * floor(3.0 * h11(floor(v / 0.225) + r * 90.0)); c = mix(c, mix(vec3(0.42, 0.34, 0.27), c, 0.45), m * ok * (kind < 0.5 ? 0.75 : 0.3) * band(f.x, -w - st_, w - st_, e) * band(f.y, -h, h, g)); }
// Rain has washed lime out of the joints under the top and left pale streaks.
    c = mix(c, vec3(0.46, 0.43, 0.38), m * 0.18 * step(0.6, fract(sd * 0.83)) * smoothstep(0.55, 0.85, nz(vec2(u * 2.1, v * 0.17) + s2 * 0.3)) * smoothstep(H - 6.0, H - 1.5, v));
  }
  // Mouths of vents, with the trail under them, and the pipe that brings the rain down.
  vec2 t = vec2(u / 3.7 + 0.31 * fract(sd * 0.29), v / 3.3), j = floor(t), o = (fract(t) - 0.5) * vec2(3.7, 3.3); float r2 = h21(j * 2.3 + s2 + 7.0);
  if (r2 < 0.30) { o -= vec2((fract(r2 * 41.0) - 0.5) * 1.8, 0.6); float d = max(abs(o.x) - 0.11, abs(o.y) - 0.10), dirt = band(o.x, -0.14, 0.14, 0.12) * smoothstep(-1.5, -0.1, o.y) * step(o.y, -0.1); c *= 1.0 - 0.22 * m * clear * dirt; c = mix(c, r2 < 0.12 ? vec3(0.42, 0.42, 0.40) : vec3(0.05), fine * clear * (1.0 - smoothstep(-g, g, d))); }
  if (kind < 1.5 && L > 5.0 && fract(sd * 0.37 + L) < 0.55) {
    float x = u - (fract(sd * 0.59) < 0.5 ? 0.5 : L - 0.5); vec3 tin = pick(fract(sd * 0.43), vec3(0.47, 0.46, 0.43), vec3(0.16, 0.10, 0.075), vec3(0.25, 0.27, 0.27), vec3(0.09, 0.09, 0.09));
    c *= 1.0 - 0.14 * m * band(x, -0.30, 0.30, 0.3) * clear; c = mix(c, tin, m * clear * band(x, -0.055, 0.055, e) * band(v, 0.2, H - 0.45, g)); c = mix(c, tin * 0.85, m * clear * band(x, -0.14, 0.14, e) * band(v, H - 0.62, H - 0.40, g));
  }
  return c;
}

/** Long walls at the sides and the back of schools, stores and factories: piers that carry the roof, a foot, sunk panels between the piers where there are no windows, louvers up high. step_: the bays that the wall has already, or 0. clear: no window here. */
vec3 piers(vec3 c, float u, float v, float L, float H, float sd, float step_, float blind, float clear, float px, float e, float g) {
  float m = 1.0 - smoothstep(0.14, 0.5, px), w = step_ > 0.0 ? step_ : L / floor(L / (6.4 + 2.2 * fract(sd * 0.21))), i = floor(u / w), x = abs(u - (i + 0.5) * w), in_ = w * 0.5 - 0.34, r = h21(vec2(i * 2.7, sd));
  float pier = step_ > 0.0 ? 0.0 : from(x, in_, e) * upto(v, H - 0.9, g);
  c *= 1.0 + m * (0.08 * pier - (step_ > 0.0 ? 0.0 : 0.30) * band(x, in_ - 0.10, in_, e) * upto(v, H - 0.9, g));
  c *= 1.0 - m * 0.16 * upto(v, 0.95, g); c = mix(c, c * 1.18 + 0.02, m * band(v, 0.95, 1.10, g));
  if (H > 5.5) { c *= 1.0 - 0.22 * m * band(v, H - 1.02, H - 0.9, g); if (fract(sd * 0.37) < 0.5) c = mix(c, c * 1.22 + 0.02, m * clear * band(v, H - 1.75, H - 1.5, g)); }
  if (blind > 0.5 && fract(sd * 0.57) < 0.6) { float a = in_ - 0.75, y1 = H - 2.1, k = band(x, -1.0, a, e) * band(v, 1.75, y1, g); c *= 1.0 - m * (0.09 * k + 0.22 * k * (1.0 - band(x, -1.0, a - 0.09, e) * upto(v, y1 - 0.12, g))); }
  if (r < 0.28 && H > 4.4) { float y = v - (H - 2.9), k = clear * m * band(x, -1.0, 0.75, e) * band(y, 0.0, 0.7, g); c = mix(c, vec3(0.30, 0.30, 0.29) * (1.0 - 0.45 * (1.0 - smoothstep(0.02, 0.07, px)) * band(fract(y / 0.1), 0.0, 0.4, g / 0.1)), k); c *= 1.0 - 0.2 * m * clear * band(x, -1.0, 0.7, 0.2) * smoothstep(-1.8, 0.0, y) * step(y, 0.0); }
  return c;
}

/** The ground floor of a shop or a hall toward the alley: no windows, but a steel door with a lamp, meters with their pipes, a small window of glass blocks or behind bars, the mouth of the kitchen's fan, now and then a roll door. One thing to five metres, and always one door.
 *  cell: number and width of the column of windows that is missing here, or 0 and 0 where there are none at all. There only meters and such hang, no doors. */
vec3 service(vec3 c, inout vec3 glow, float u, float v, float L, vec2 cell, float sd, float kind, float px, float e, float g) {
  if (v > 4.2 || L < 5.0) return c;
  bool gap = cell.y > 0.0; float n = floor(L / 5.2), w = gap ? cell.y : L / n, i = gap ? cell.x : floor(u / w), s2 = sd + L * 1.7, r = h21(vec2(i * 3.1 + 0.7, s2)), x = u - (i + 0.5) * w - (fract(r * 61.0) - 0.5) * 0.9, m = 1.0 - smoothstep(0.10, 0.4, px), fine = 1.0 - smoothstep(0.02, 0.07, px), k;
  if (gap) r = 0.36 + r * 0.8; else if (i == floor(n * fract(s2 * 0.31))) r = kind > 2.5 ? r * 0.30 : 0.25; else if (kind < 1.5) r = 0.33 + r * 0.9;
  vec3 tin = pick(fract(s2 * 0.43), vec3(0.17, 0.18, 0.18), vec3(0.11, 0.07, 0.05), vec3(0.30, 0.29, 0.27), vec3(0.05, 0.08, 0.07)), stone = vec3(0.40, 0.38, 0.34);
  if (r < 0.06 && w > 4.4) { // a roll door
    k = band(x, -1.35, 1.35, e) * upto(v, 2.75, g); c = mix(c, tin * 0.7, m * band(x, -1.45, 1.45, e) * upto(v, 2.95, g)); c = mix(c, vec3(0.33, 0.33, 0.32) * (1.0 - 0.35 * fine * band(fract(v / 0.11), 0.0, 0.25, g / 0.11)), k);
  } else if (r < 0.36) {
    c = mix(c, tin * 0.6, m * band(x, -0.57, 0.57, e) * upto(v, 2.2, g)); c = mix(c, tin * (0.9 + 0.2 * nz(vec2(u, v) * 1.3 + sd)), band(x, -0.49, 0.49, e) * upto(v, 2.12, g));
    c = mix(c, vec3(0.45), fine * band(x, 0.31, 0.41, e) * band(v, 0.95, 1.13, g)); c = mix(c, stone, m * band(x, -0.62, 0.62, e) * upto(v, 0.13, g));
    k = band(x, -0.13, 0.13, e) * band(v, 2.48, 2.72, g); c = mix(c, vec3(0.62, 0.60, 0.52), m * k);
    if (fract(r * 83.0) < 0.6) { vec2 z = vec2(x, (v - 2.45) * (v > 2.45 ? 2.2 : 0.75)); glow += uNight * vec3(1.0, 0.80, 0.52) * (k * 1.1 + 0.42 * c * exp(-dot(z, z) * 1.5)); }
  } else if (r < 0.54) { // meters side by side, with a pipe up the wall
    float q = floor(fract(r * 37.0) * 3.0) + 2.0, a = q * 0.17, f = fract((x + a) / 0.34) * 0.34 - 0.17;
    c = mix(c, vec3(0.27, 0.28, 0.28), m * band(x, -a - 0.03, a + 0.03, e) * band(v, 1.02, 1.12, g)); c = mix(c, vec3(0.30, 0.31, 0.31), m * band(x, a * 0.4, a * 0.4 + 0.06, e) * step(1.6, v));
    c = mix(c, vec3(0.38, 0.39, 0.38), m * band(x, -a, a, e) * band(f, -0.13, 0.13, e) * band(v, 1.15, 1.72, g)); c = mix(c, vec3(0.08), fine * band(x, -a, a, e) * (1.0 - smoothstep(0.075, 0.075 + g + e, length(vec2(f, v - 1.5)))));
  } else if (r < 0.70) { // glass blocks, or bars before a pane
    float bars = step(0.5, fract(r * 53.0)); k = band(x, -0.65, 0.65, e) * band(v, 1.55, 2.4, g); c = mix(c, stone, m * band(x, -0.75, 0.75, e) * band(v, 1.43, 1.55, g));
    vec3 pane = bars > 0.5 ? mix(vec3(0.045, 0.05, 0.055), vec3(0.13), fine * band(fract(x / 0.13), 0.0, 0.2, e / 0.13)) : vec3(0.27, 0.32, 0.33) * (1.0 - 0.35 * fine * max(band(fract(x / 0.2), 0.0, 0.08, e / 0.2), band(fract(v / 0.2), 0.0, 0.08, g / 0.2)));
    c = mix(c, pane, k);
  } else if (r < 0.80) { // the fan of a kitchen, and what it leaves on the wall
    float y = v - 2.75; c *= 1.0 - 0.4 * m * band(x, -0.36, 0.36, 0.2) * smoothstep(-2.0, -0.3, y) * step(y, -0.3);
    c = mix(c, vec3(0.34, 0.34, 0.33) * (1.0 - 0.5 * fine * band(fract(y / 0.1), 0.0, 0.4, g / 0.1)), m * band(x, -0.38, 0.38, e) * band(y, -0.33, 0.33, g));
  }
  return c;
}
`;
