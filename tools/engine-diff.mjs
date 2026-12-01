// Compara engine/ com a engine viva do MotionTest, para saber se vale recopiar.
//   node tools/engine-diff.mjs [--from ../MotionTest]
//   node tools/engine-diff.mjs --update     copia os arquivos que mudaram e reescreve engine/VERSION.md
import { copyFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2);
const opt = (name, def) => { const i = args.indexOf(`--${name}`); return i >= 0 ? args[i + 1] : def; };
const ROOT = fileURLToPath(new URL('..', import.meta.url));
const FROM = resolve(ROOT, opt('from', '../MotionTest'));
const FILES = ['lib/motion.js', 'render.mjs', 'mix.mjs', 'sfx.mjs', 'check.mjs', 'embed.mjs', 'beats.py'];
const hash = (f) => (existsSync(f) ? createHash('sha256').update(readFileSync(f)).digest('hex').slice(0, 12) : null);

const rows = FILES.map((f) => ({ f, here: hash(join(ROOT, 'engine', f)), there: hash(join(FROM, f)) }));
for (const r of rows) console.log(`${r.here === r.there ? '  igual ' : r.there ? '≠ mudou ' : '? sumiu '} ${r.f}`);
const changed = rows.filter((r) => r.there && r.here !== r.there);
if (!changed.length) { console.log('engine em dia com', FROM); process.exit(0); }
if (!args.includes('--update')) { console.log(`\n${changed.length} arquivo(s) diferente(s). Teste no MotionTest e rode com --update para copiar.`); process.exit(0); }

for (const r of changed) copyFileSync(join(FROM, r.f), join(ROOT, 'engine', r.f));
const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date());
writeFileSync(join(ROOT, 'engine', 'VERSION.md'), ['# Engine (cópia fixa do MotionTest)', '',
  `Copiada de \`Projetos/MotionTest\` em ${today}. Não edite aqui: evolua a engine no MotionTest, teste lá e recopie de propósito, atualizando esta tabela.`, '',
  '| arquivo | sha256 (12) |', '|---|---|', ...FILES.map((f) => `| \`${f}\` | \`${hash(join(ROOT, 'engine', f))}\` |`), '',
  'Para conferir se a cópia está igual à do MotionTest: `node tools/engine-diff.mjs`.', ''].join('\n'));
console.log(`copiados: ${changed.map((r) => r.f).join(', ')} → engine/VERSION.md atualizado`);
