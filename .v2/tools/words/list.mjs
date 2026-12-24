// Every string in src that could be read by a player, one line each: file:line, key it stands under, text.
// node .v2/tools/words/list.mjs [part of path …]   ALL=1 leaves nothing out
import { readFileSync, readdirSync } from 'node:fs'
import { parseSync } from 'rolldown/utils'
const want = process.argv.slice(2), out = []
const files = readdirSync('src', { recursive: true }).filter((f) => f.endsWith('.ts') && !f.endsWith('.d.ts') && (!want.length || want.some((w) => f.includes(w)))).sort()
const code = /gl_|vec[234]|uniform |float |#include|=>|\bvar\(--|^\s*[.#]?[\w-]+\s*\{|^M ?-?\d|^\w+\/|^[a-z]+[A-Z]\w*$|^#[0-9a-f]{3,8}$|^rgba?\(|px |^\.\.?\//
const reads = (s) => /[A-Za-z]{2}/.test(s) && !code.test(s) && (/[A-Z]/.test(s) || /[a-z]\W* [\w'’“"(]/.test(s) || /[.?!…]$/.test(s))
const SKIP = new Set(['ImportDeclaration', 'ExportAllDeclaration', 'TSLiteralType', 'TSTypeAnnotation', 'TSTypeAliasDeclaration', 'TSInterfaceDeclaration'])
let bad = 0
for (const f of files) {
  const src = readFileSync('src/' + f, 'utf8'); let ast
  try { ast = parseSync(f, src, { lang: 'ts' }) } catch (e) { bad++; console.error(f, String(e).slice(0, 200)); continue }
  const at = [0]; for (let i = 0; i < src.length; i++) if (src[i] === '\n') at.push(i + 1)
  const line = (p) => { let a = 0, b = at.length - 1; while (a < b) { const m = (a + b + 1) >> 1; at[m] <= p ? a = m : b = m - 1 } return a + 1 }
  const put = (n, key, s) => { s = s.replace(/\s*\n\s*/g, ' ⏎ '); if (process.env.ALL || reads(s)) out.push([f, line(n.start), key, s]) }
  const walk = (n, key) => {
    if (!n || typeof n !== 'object') return
    if (Array.isArray(n)) { for (const x of n) walk(x, key); return }
    if (SKIP.has(n.type)) return
    if (n.type === 'Literal') { if (typeof n.value === 'string') put(n, key, n.value); return }
    if (n.type === 'TemplateLiteral') {
      put(n, key, n.quasis.map((q, i) => (q.value.cooked ?? '') + (n.expressions[i] ? '{' + src.slice(n.expressions[i].start, n.expressions[i].end).slice(0, 60) + '}' : '')).join(''))
      walk(n.expressions, key); return
    }
    if (n.type === 'Property') { walk(n.computed ? n.key : null); if (n.key.type === 'Literal' && !n.computed) put(n.key, 'key', String(n.key.value)); walk(n.value, n.key.name ?? key); return }
    if (n.type === 'CallExpression') { const c = n.callee, k = c.property?.name ?? c.name ?? key; walk(c, key); walk(n.arguments, k); return }
    for (const k in n) if (k !== 'type' && k !== 'start' && k !== 'end') walk(n[k], key)
  }
  walk(ast.program, '')
}
let last = ''
for (const [f, l, k, s] of out) { if (f !== last) console.log('## ' + (last = f)); console.log(`${l} ${k}: ${s}`) }
if (bad) process.exitCode = 1
