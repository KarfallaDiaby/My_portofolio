// Rewrites the placeholder asset prefix of a preview export into relative URLs, and moves
// _next/ to assets/ so the export can be hosted where names starting with "_" are reserved.
import { readdirSync, readFileSync, writeFileSync, statSync, renameSync, rmSync } from 'node:fs'
import { join, extname } from 'node:path'

const OUT = 'out'
const P = 'https://kardi-asset.invalid'
const DIR = 'assets'
const walk = d => readdirSync(d).flatMap(f => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]))
let n = 0
for (const f of walk(OUT)) {
  const ext = extname(f)
  if (!['.html', '.js', '.css', '.txt', '.json'].includes(ext)) continue
  let s = readFileSync(f, 'utf8')
  if (!s.includes(P)) continue
  s = ext === '.css' ? s.split(P + '/_next/static/').join('../') : s.split(P + '/_next/').join(`./${DIR}/`).split(P).join('.')
  writeFileSync(f, s)
  n++
}
renameSync(join(OUT, '_next'), join(OUT, DIR))
// files only used for client-side navigation between routes; this export has a single page
for (const f of readdirSync(OUT)) if (f.startsWith('_') || f.startsWith('__')) rmSync(join(OUT, f), { recursive: true })
console.log(`relativized ${n} files`)
