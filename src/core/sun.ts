/** Sun and moon positions (low-precision almanac formulas, good to ~0.5 deg). */
const R = Math.PI / 180;
export interface Body { azimuth: number; elevation: number }

function toLocal(ra: number, dec: number, d: number, lat: number, lon: number): Body {
  const gmst = (18.697374558 + 24.06570982441908 * d) * 15 * R, ha = gmst + lon * R - ra;
  const el = Math.asin(Math.sin(lat * R) * Math.sin(dec) + Math.cos(lat * R) * Math.cos(dec) * Math.cos(ha));
  const az = Math.atan2(-Math.sin(ha), Math.tan(dec) * Math.cos(lat * R) - Math.sin(lat * R) * Math.cos(ha));
  return { azimuth: (az + 2 * Math.PI) % (2 * Math.PI), elevation: el };
}
const days = (t: Date) => t.getTime() / 86400000 + 2440587.5 - 2451545;

function sunEcliptic(d: number) {
  const g = (357.529 + 0.98560028 * d) * R, q = 280.459 + 0.98564736 * d;
  return (q + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * R;
}

export function sunAt(t: Date, lat: number, lon: number): Body {
  const d = days(t), L = sunEcliptic(d), e = (23.439 - 3.6e-7 * d) * R;
  return toLocal(Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L)), Math.asin(Math.sin(e) * Math.sin(L)), d, lat, lon);
}

/** Moon position, lit fraction, and whether it is growing: then the right side shines, seen from Chicago. */
export function moonAt(t: Date, lat: number, lon: number): Body & { lit: number; waxing: boolean } {
  const d = days(t), e = 23.439 * R;
  const l = (218.316 + 13.176396 * d) * R, m = (134.963 + 13.064993 * d) * R, f = (93.272 + 13.22935 * d) * R;
  const L = l + 6.289 * R * Math.sin(m), B = 5.128 * R * Math.sin(f);
  const ra = Math.atan2(Math.sin(L) * Math.cos(e) - Math.tan(B) * Math.sin(e), Math.cos(L)), dec = Math.asin(Math.sin(B) * Math.cos(e) + Math.cos(B) * Math.sin(e) * Math.sin(L));
  return { ...toLocal(ra, dec, d, lat, lon), lit: (1 - Math.cos(L - sunEcliptic(d))) / 2, waxing: Math.sin(L - sunEcliptic(d)) > 0 };
}

/** Next (or same day) crossing of the horizon, by scanning the local day. */
export function sunTimes(day: Date, lat: number, lon: number): { rise: number; set: number } {
  let rise = NaN, set = NaN, prev = sunAt(day, lat, lon).elevation;
  for (let m = 2; m <= 1440; m += 2) {
    const t = day.getTime() + m * 60000, e = sunAt(new Date(t), lat, lon).elevation, h = -0.833 * R;
    if (prev < h && e >= h) rise = t;
    if (prev >= h && e < h) set = t;
    prev = e;
  }
  return { rise, set };
}

/** World direction: +x east, +y up, -z north. */
export const direction = (b: Body): [number, number, number] => [Math.cos(b.elevation) * Math.sin(b.azimuth), Math.sin(b.elevation), -Math.cos(b.elevation) * Math.cos(b.azimuth)];
