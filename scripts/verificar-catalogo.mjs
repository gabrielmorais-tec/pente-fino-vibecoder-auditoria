#!/usr/bin/env node
// Confere a consistência do catálogo: IDs, contagem, as duas formas (SKILL.md e docs/catalogo) e os links relativos.
// Uso: node scripts/verificar-catalogo.mjs   (sai com código 1 se algo divergir)
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs'
import { join, dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const ler = (p) => readFileSync(join(raiz, p), 'utf8')
const erros = []

// 1. A forma compacta: itens numerados dentro de "## 4. O catálogo", agrupados por "### X." (letra do bloco).
const skill = ler('skill/pente-fino/SKILL.md')
const ini = skill.indexOf('## 4. O catálogo')
const fim = skill.indexOf('\n## 5.', ini)
if (ini < 0 || fim < 0) erros.push('SKILL.md: não achei a seção "## 4. O catálogo"')
const compacta = new Map() // número -> letra
let bloco = null
for (const linha of skill.slice(ini, fim).split('\n')) {
  const b = linha.match(/^### ([A-Q])\./)
  if (b) { bloco = b[1]; continue }
  const n = linha.match(/^(\d+)\. /)
  if (n && bloco) {
    const num = Number(n[1])
    if (compacta.has(num)) erros.push(`SKILL.md: o número ${num} aparece duas vezes`)
    compacta.set(num, bloco)
  }
}

// 2. A forma detalhada: "### X123 · " ou linha de tabela "| X123 |" em docs/catalogo.
const detalhada = new Map()
const dirCat = join(raiz, 'docs/catalogo')
for (const arq of readdirSync(dirCat).filter((f) => f.endsWith('.md'))) {
  for (const m of readFileSync(join(dirCat, arq), 'utf8').matchAll(/^(?:### |\| )([A-Q])(\d+)(?: · | \|)/gm)) {
    const num = Number(m[2])
    if (detalhada.has(num)) erros.push(`docs/catalogo: ${m[1]}${num} aparece duas vezes`)
    detalhada.set(num, m[1])
  }
}

// 3. Contínuo de 1 a N, mesmas letras nas duas formas.
const total = compacta.size
for (let i = 1; i <= total; i++) {
  if (!compacta.has(i)) erros.push(`SKILL.md: falta o ponto ${i}`)
  if (!detalhada.has(i)) erros.push(`docs/catalogo: falta o ponto ${compacta.get(i) ?? '?'}${i}`)
  else if (compacta.get(i) !== detalhada.get(i)) erros.push(`ponto ${i}: bloco ${compacta.get(i)} no SKILL.md e ${detalhada.get(i)} no catálogo`)
}
for (const n of detalhada.keys()) if (!compacta.has(n)) erros.push(`docs/catalogo: ${detalhada.get(n)}${n} não existe no SKILL.md`)

// 4. A contagem anunciada bate com a real.
for (const [arq, re] of [['README.md', /\*\*(\d+) pontos/], ['docs/02-catalogo.md', /Os (\d+) pontos/], ['skill/pente-fino/SKILL.md', /## 4\. O catálogo \((\d+) pontos\)/]]) {
  const m = ler(arq).match(re)
  if (!m) erros.push(`${arq}: não achei a contagem anunciada`)
  else if (Number(m[1]) !== total) erros.push(`${arq}: anuncia ${m[1]} pontos, o catálogo tem ${total}`)
}

// 5. O método (docs/01-metodo.md) é cópia das seções 0–3 e 7 do SKILL.md.
const metodo = ler('docs/01-metodo.md')
for (const titulo of ['## 0. Segurança operacional', '## 1. As 10 regras', '## 2. O roteiro', '## 3. Severidade', '## 7. Entregáveis']) {
  const a = skill.indexOf(titulo), b = metodo.indexOf(titulo)
  if (a < 0 || b < 0) { erros.push(`seção "${titulo}" ausente no SKILL.md ou no 01-metodo.md`); continue }
  const corte = (t, i) => t.slice(i, t.indexOf('\n## ', i + 4) < 0 ? undefined : t.indexOf('\n## ', i + 4)).replace(/\n---\s*$/, '').trim()
  if (corte(skill, a) !== corte(metodo, b)) erros.push(`docs/01-metodo.md diverge do SKILL.md em "${titulo}" (regere a cópia)`)
}

// 6. Links relativos em todo .md apontam para arquivo que existe.
const mds = []
const andar = (d) => { for (const f of readdirSync(d)) { if (f.startsWith('.') || f === 'node_modules') continue; const p = join(d, f); statSync(p).isDirectory() ? andar(p) : f.endsWith('.md') && mds.push(p) } }
andar(raiz)
for (const p of mds) {
  for (const m of readFileSync(p, 'utf8').matchAll(/\]\((?!https?:|mailto:|#)([^)\s]+)\)/g)) {
    const alvo = resolve(dirname(p), decodeURIComponent(m[1].split('#')[0]))
    if (!existsSync(alvo)) erros.push(`${p.slice(raiz.length + 1)}: link quebrado → ${m[1]}`)
  }
}

if (erros.length) { console.error(`✗ ${erros.length} problema(s):\n- ` + erros.join('\n- ')); process.exit(1) }
console.log(`✓ catálogo consistente: ${total} pontos (1–${total}), as duas formas batem, a contagem anunciada bate, o método está em dia e ${mds.length} arquivos sem link quebrado.`)
