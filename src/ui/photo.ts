import { audio } from '../core/audio';
import type { Stage } from '../render/stage';
import { el } from './dom';

/** Save what the camera sees, without the interface: to the share sheet on phones, else as a download. */
export async function photo(stage: Stage, say: (t: string) => void) {
  // The canvas can only be read in the same task that drew it. Light and shadows stay as they are on the screen.
  stage.renderer.render(stage.scene, stage.camera);
  const blob = await new Promise<Blob | null>((done) => stage.renderer.domElement.toBlob(done, 'image/png'));
  if (!blob) { say('That did not work'); return; }
  const flash = el('div', 'flash');
  document.body.append(flash);
  setTimeout(() => flash.remove(), 420);
  audio.play('shutter');
  const p = new Date(), two = (n: number) => String(n).padStart(2, '0');
  const file = new File([blob], `chicago-${p.getFullYear()}-${two(p.getMonth() + 1)}-${two(p.getDate())}-${two(p.getHours())}${two(p.getMinutes())}${two(p.getSeconds())}.png`, { type: 'image/png' });
  if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file] }); return; } catch (e) { if ((e as Error).name === 'AbortError') return; }
  }
  const a = el('a');
  a.href = URL.createObjectURL(blob);
  a.download = file.name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
  say('Picture saved');
}
