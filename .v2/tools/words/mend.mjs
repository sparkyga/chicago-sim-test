// Replaces words in src, tests, music, index.html and README.md: node mend.mjs pairs.txt. A pair is two lines, old and new, and an empty line after it. Says where, and what was not found.
import { readFileSync, writeFileSync } from 'node:fs'
import { execSync } from 'node:child_process'
const files = execSync('git ls-files src tests music index.html README.md public/*.webmanifest', { maxBuffer: 1e9 }).toString().split('\n').filter((f) => /\.(ts|mjs|cjs|json|html|md|py|webmanifest)$/.test(f))
const text = new Map(files.map((f) => [f, readFileSync(f, 'utf8')])), touched = new Set()
for (const p of readFileSync(process.argv[2], 'utf8').trim().split(/\n\n+/)) {
  const [old, now, only] = p.split('\n'), at = []
  for (const [f, s] of text) { if (only && !f.includes(only) && !f.startsWith('tests')) continue; const n = s.split(old).length - 1; if (n) { text.set(f, s.split(old).join(now)); touched.add(f); at.push(f.replace(/^src\/(landmarks\/)?/, '') + (n > 1 ? ` x${n}` : '')) } }
  if (!at.length) console.log('NOT FOUND:', old); else if (at.length > 1 || at[0].includes(' x')) console.log(old.slice(0, 60), '=>', at.join(', '))
}
for (const f of touched) writeFileSync(f, text.get(f))
console.log(touched.size, 'files')
