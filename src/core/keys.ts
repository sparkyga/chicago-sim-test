/** Which letter is printed on which key. Walking belongs to four places on the keyboard, wherever W, A, S and D are
 *  printed; everything else goes by the letter, since the letter is what the game shows: M opens the map on a French
 *  keyboard too, where it lies beside L. */
const HOME = ['KeyW', 'KeyA', 'KeyS', 'KeyD'], SIGNS: Record<string, string> = { '-': 'Minus', '=': 'Equal', '[': 'BracketLeft', ']': 'BracketRight' };
const printed = new Map<string, string>(), US = (code: string) => /^Key[A-Z]$/.test(code) ? code[3].toLowerCase() : Object.keys(SIGNS).find((s) => SIGNS[s] === code) ?? '';
let physical = false;
const heard: (() => void)[] = [];
/** Runs when another layout has shown itself, so that names on the screen can be written again. */
export const onLayout = (f: () => void) => { heard.push(f); };

/** What common keyboards have printed on the keys that are called A to Z here. Browsers that do not tell are found out by the first keys. */
const KNOWN = ['qbcdefghijkl,noparstuvzxyw' /* AZERTY */, "axje.uidchtnmbrl'poygk,qf;" /* Dvorak */, 'abcsftdhuneimky;qprglvwxjz' /* Colemak */], LETTER = (i: number) => `Key${String.fromCharCode(65 + i)}`;

function learn(code: string, name: string) {
  // Greek, Cyrillic and other keyboards have the Latin letters as well, and those are what the game can name.
  if ((!US(code) && !/^[a-z]$/.test(name)) || !/^[\p{Script=Latin}\p{P}\p{S}\d]$/u.test(name) || (printed.get(code) ?? US(code)) === name) return false;
  printed.set(code, name);
  const like = HOME.includes(code) && KNOWN.find((k) => HOME.every((c) => !printed.has(c) || printed.get(c) === k[c.charCodeAt(3) - 65]));
  if (like) for (let i = 0; i < 26; i++) if (!printed.has(LETTER(i)) && like[i] !== US(LETTER(i))) printed.set(LETTER(i), like[i]);
  if (like && !like.includes('m')) printed.set('Semicolon', 'm');
  // Dvorak and the like have other letters of the game where the hand walks. There every key keeps its place.
  physical = HOME.some((c) => !'wasdzq'.includes(printed.get(c) ?? US(c)) && /[a-z]/.test(printed.get(c) ?? ''));
  return true;
}

/** What the game calls the key that was pressed. The digits of the number block count as the ones in the top row. */
export function codeOf(e: { code: string; key: string; shiftKey?: boolean }): string {
  const code = e.code.replace(/^Numpad(\d)$/, 'Digit$1'), k = (e.key ?? '').toLowerCase(); // some keyboards on phones say nothing
  if ((/^[a-z]$/.test(k) || !e.shiftKey) && learn(code, k)) for (const f of heard) f();
  return named(code, k);
}
function named(code: string, k: string) {
  if (physical || HOME.includes(code) || !/^[a-z]$/.test(k)) return code;
  const c = `Key${k.toUpperCase()}`;
  return HOME.includes(c) ? code : c;
}

/** The name on a key as this keyboard has it, for one the game would call "W", "A D" or "[". */
export function cap(name: string): string {
  return name.split(' ').map((n) => {
    const code = /^[A-Z]$/.test(n) ? `Key${n}` : SIGNS[n];
    if (!code) return n;
    if (code in SIGNS || !/^Key/.test(code) || HOME.includes(code) || physical) return (printed.get(code) ?? US(code)).toUpperCase().replace('SS', 'ß');
    // Some key has the letter and does it, or the key in that place does.
    const l = n.toLowerCase(), has = [...printed].some(([c, p]) => p === l && !HOME.includes(c)) || (printed.get(code) ?? l) === l;
    return has ? n : (printed.get(code) ?? l).toUpperCase();
  }).join(' ');
}

/** Ask the browser, where it can tell. Others learn from the first keys that are pressed. */
export async function readLayout() {
  try {
    const m = await (navigator as unknown as { keyboard?: { getLayoutMap?: () => Promise<Map<string, string>> } }).keyboard?.getLayoutMap?.();
    let news = false;
    m?.forEach((name, code) => { news = learn(code, name.toLowerCase()) || news; });
    if (news) for (const f of heard) f();
  } catch { /* not allowed on this page */ }
}
