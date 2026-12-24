// The list for reading: node .v2/tools/words/list.mjs | node .v2/tools/words/sheet.mjs. Same words once per file, short ones on one line, no numbers.
import { readFileSync } from 'node:fs'
const NO = /^(addEventListener|setAttribute|font|vBegin|warn|error|update|replace|once|id|key[A-Z]\w*|closest|querySelector\w*|fetch|import|includes|has|test|startsWith|createElement|className|class|append[A-Z]\w*|vMain|chunk)$/
let row = '', seen = new Set()
const flush = () => { if (row) console.log(row); row = '' }
for (const l of readFileSync(0, 'utf8').split('\n')) {
  if (l.startsWith('## ')) { flush(); seen = new Set(); console.log(l.slice(1)); continue }
  const m = l.match(/^\d+ (\S*): (.*)$/); if (!m || NO.test(m[1]) || seen.has(m[2])) continue
  seen.add(m[2])
  if (row.length + m[2].length > 400) flush()
  row += (row ? ' | ' : '') + m[2]
}
flush()
