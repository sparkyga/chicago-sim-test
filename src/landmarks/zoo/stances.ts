import type { Body, Pose } from './motion';

/** How an animal is built to move. */
export type Way = 'grazer' | 'prowler' | 'ape' | 'hopper' | 'strider' | 'waddler' | 'swan' | 'seal';
export type Act = 'stand' | 'graze' | 'browse' | 'lie' | 'sleep' | 'sit' | 'one' | 'preen' | 'swim' | 'float' | 'haul' | 'chew';

/** The pose that goes with an activity. */
export function stance(way: Way, act: Act, q: Body): Partial<Pose> {
  const T = q.breed.frame.tall;
  switch (way) {
    case 'grazer': {
      const low = q.low();
      if (act === 'graze') { const long = q.breed.model.id.neck2 !== undefined, k = long ? 1.12 : 0.62, r = q.reach(0.03 * T, k); return { neck: -r, head: r * k, jaw: 0.04 }; }
      if (act === 'browse') return { neck: 0.05, head: 0.22, jaw: 0.05 };
      if (act === 'lie' || act === 'chew') return { drop: low, fx: -0.12, hx: 0.24, neck: 0.06, head: -0.05, jaw: act === 'chew' ? 0.05 : 0 };
      if (act === 'sleep') { const r = Math.min(1.2, q.reach((q.breed.model.id.neck2 === undefined ? 0.3 : 0.14) * T, 0.7, low)); return { drop: low, fx: -0.12, hx: 0.24, neck: -r * 0.85, head: r * 0.6, nyaw: 0.9, hyaw: 0.35 }; }
      return {};
    }
    case 'prowler': {
      const p = 0.62, low = q.low();
      if (act === 'graze') { const r = q.reach(0.05 * T, 0.3); return { neck: -r, head: r * 0.3 }; }
      if (act === 'sit') return { pitch: p, drop: q.low(p), fx: -0.12, hx: 0.42, neck: -0.42, head: -0.2, tail: -0.7 };
      if (act === 'lie') return { drop: low, fx: 0.34, hx: 0.3, neck: 0.12, head: -0.08, tail: 0.25 };
      if (act === 'sleep') { const r = Math.min(1.1, q.reach(0.1 * T, 0.1, low)); return { drop: low * 0.98, fx: 0.34, hx: 0.36, roll: 0.16, neck: -r, head: r * 0.1, nyaw: 0.5, tail: 0.3 }; }
      return {};
    }
    case 'ape': {
      const p = 0.72;
      if (act === 'sit' || act === 'chew') return { pitch: p, drop: q.low(p), fx: act === 'chew' ? 0 : 0.02, hx: 0.52, neck: -0.35, head: -0.3, jaw: act === 'chew' ? 0.08 : 0, arms: act === 'chew' ? 0.8 : 0, ax: 0.42, ay: -0.15 };
      if (act === 'graze') return { neck: -0.75, head: 0.1, pitch: -0.12 };
      if (act === 'lie' || act === 'sleep') { const s = 0.18; return { pitch: s, drop: q.low(s), fx: 0.4, hx: 0.5, neck: act === 'sleep' ? -0.75 : -0.1, head: act === 'sleep' ? -0.1 : -0.1, nyaw: act === 'sleep' ? 0.5 : 0 }; }
      return {};
    }
    case 'hopper': {
      if (act === 'graze') { const p = -0.72; return { pitch: p, drop: Math.min(0.12, q.low(p)), neck: -0.25, head: 0.1, arms: -0.4, tail: 0.62 }; }
      if (act === 'lie' || act === 'sleep') { const p = -0.62, low = q.low(p); return { pitch: p, drop: low, neck: act === 'sleep' ? -0.4 : 0.35, head: act === 'sleep' ? 0 : 0.2, arms: 0.4, hx: 0.3, tail: 0.5 }; }
      if (act === 'sit') return { pitch: 0.12, drop: 0.04, neck: -0.1, head: -0.02 };
      return {};
    }
    case 'strider': {
      if (act === 'graze') { const r = q.reach(0.03 * T, 0.2); return { neck: -r, head: r * 0.2, pitch: -0.08 }; }
      if (act === 'one') return { one: 1, neck: 0.05 };
      if (act === 'preen') return { neck: 0.7, head: -1.3, nyaw: 1.6, hyaw: 0.6 };
      if (act === 'lie') return { drop: q.low() * 0.98, neck: 0 };
      if (act === 'sleep') return { drop: T > 1 || T < 0.4 ? q.low() * 0.98 : 0, one: T > 1 || T < 0.4 ? 0 : 1, neck: 0.62, head: -1.15, nyaw: 1.9, hyaw: 0.7 };
      return {};
    }
    case 'waddler': return act === 'preen' ? { neck: -0.5, nyaw: 0.8, wing: 0.25 } : act === 'sleep' ? { neck: -0.4, head: -0.35 } : act === 'graze' ? { neck: -0.7, pitch: -0.25 } : {};
    case 'swan': return act === 'graze' ? { neck: -q.reach(-0.08, 0.1), head: 0.2 } : act === 'preen' ? { neck: 0.35, nyaw: 1.5, head: -0.9 } : act === 'sleep' ? { neck: 0.5, nyaw: 2.2, head: -1.0 } : {};
    case 'seal': return act === 'haul' ? { neck: 0.42, head: -0.1, tail: 0.32 } : act === 'sleep' ? { neck: 0.06, tail: 0.06 } : {};
  }
}
