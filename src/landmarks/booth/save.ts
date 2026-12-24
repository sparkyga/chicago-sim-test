import type { Game } from '../../game/game';
import { el } from '../../ui/dom';

/** A picture to keep: to the share sheet on phones, else as a download, as photo mode does it. */
export async function save(g: Game, e: HTMLCanvasElement | null, name = 'four-for-a-quarter', done = 'Strip saved') {
  const blob = e && e.toBlob ? await new Promise<Blob | null>((done) => e.toBlob(done, 'image/png')) : null;
  if (!blob) { g.hud.say('That did not work', 2); return; }
  const n = new Date(), two = (v: number) => String(v).padStart(2, '0'), file = new File([blob], `${name}-${n.getFullYear()}-${two(n.getMonth() + 1)}-${two(n.getDate())}-${two(n.getHours())}${two(n.getMinutes())}${two(n.getSeconds())}.png`, { type: 'image/png' });
  if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file] }); return; } catch (x) { if ((x as Error).name === 'AbortError') return; } }
  const a = el('a'); a.href = URL.createObjectURL(blob); a.download = file.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 10000); g.hud.say(done, 2);
}
