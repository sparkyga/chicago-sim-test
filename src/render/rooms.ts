import * as THREE from 'three';
import { U } from './materials';

/** A lit box: the inside of a building, or a floodlit field. Everything in it, the player included, gets this light. */
export interface Room {
  /** Centre in world metres, and the turn of the box as in Shape.at. */
  x: number; z: number; a?: number;
  /** Half length along the box and half width across it. */
  hx: number; hz: number;
  y0: number; y1: number;
  /** Lamp colour and strength. 0.9 is a bright shop, 0.35 a dim theatre. */
  color?: number; level: number;
  /** Floodlights in the open (keep 1): the light fades out over this many metres inside the sides and the top. */
  soft?: number;
  /** Share of the light outside that still gets in: 0 for a closed room, 1 for floodlights in the open. */
  keep: number;
}

const MAX = 3, col = new THREE.Color();

/** Keeps the shader informed about the nearest lit boxes. */
export class Rooms {
  private list: Room[] = [];

  add(...r: Room[]) { this.list.push(...r); }
  remove(...r: Room[]) { this.list = this.list.filter((q) => !r.includes(q)); }

  /** Distance from a point to the box, 0 inside. */
  private dist(r: Room, x: number, y: number, z: number) {
    const c = Math.cos(r.a ?? 0), s = Math.sin(r.a ?? 0), dx = x - r.x, dz = z - r.z, u = Math.abs(dx * c - dz * s) - r.hx, v = Math.abs(dx * s + dz * c) - r.hz, h = Math.max(r.y0 - y, y - r.y1);
    return Math.hypot(Math.max(0, u), Math.max(0, v), Math.max(0, h));
  }

  /** The closed room around a point, or null. */
  at(x: number, y: number, z: number): Room | null { return this.list.find((r) => r.keep < 0.9 && this.dist(r, x, y, z) === 0) ?? null; }

  update(cam: THREE.Vector3) {
    // Smaller boxes first at equal distance, so a room inside a room keeps its own light.
    const near = this.list.map((r) => ({ r, d: this.dist(r, cam.x, cam.y, cam.z) })).filter((o) => o.d < 260).sort((p, q) => p.d - q.d || p.r.hx * p.r.hz - q.r.hx * q.r.hz).slice(0, MAX);
    // The shader takes the first box that fits, so order by size.
    near.sort((p, q) => p.r.hx * p.r.hz - q.r.hx * q.r.hz);
    U.uRooms.value = near.length;
    near.forEach(({ r }, i) => {
      U.uRoomP.value[i].set(r.x, r.z, Math.cos(r.a ?? 0), Math.sin(r.a ?? 0));
      U.uRoomS.value[i].set(r.hx, r.hz, r.y0, r.y1);
      col.setHex(r.color ?? 0xfff1dc, THREE.SRGBColorSpace);
      U.uRoomL.value[i].set(col.r * r.level, col.g * r.level, col.b * r.level, r.keep + (r.soft ?? 0));
    });
  }
}
