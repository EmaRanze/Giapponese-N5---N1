#!/usr/bin/env node
/**
 * Pipeline dei contenuti + AGENTE 7 — COORDINATORE.
 *
 * 1. Assembla i contenuti grezzi (content/src).
 * 2. Esegue in modo INDIPENDENTE gli agenti 1-6: ognuno riceve una copia profonda
 *    dei dati e non vede i risultati degli altri.
 * 3. Il coordinatore incrocia i risultati:
 *    - "non-verificato": almeno un errore da qualsiasi agente → il contenuto NON viene pubblicato;
 *    - "da-revisionare": supera tutti i controlli automatici delle competenze richieste;
 *    - "verificato": come sopra + revisione umana registrata in content/reviews.json con fonte.
 *    Controllo incrociato: ogni tipo di contenuto deve essere stato esaminato da tutte le
 *    competenze richieste (es. lessico: linguista + traduzioni + JLPT + database).
 * 4. Pubblica i JSON in web/content/ e il rapporto in reports/.
 *    Uscita con codice 1 se ci sono errori strutturali o test falliti.
 *
 * Uso: node tools/build-content.mjs [--skip-tests] [--strict]
 */
import fs from 'node:fs';
import path from 'node:path';
import { assemble, ROOT } from './lib/assemble.mjs';
import linguista from './agents/1-linguista.mjs';
import dele from './agents/2-insegnante-dele.mjs';
import apprendimento from './agents/3-specialista-apprendimento.mjs';
import traduzioni from './agents/4-verificatore-traduzioni.mjs';
import database from './agents/5-database-memoria.mjs';
import qa from './agents/6-qa-testing.mjs';

const args = new Set(process.argv.slice(2));
const AGENTS = [linguista, dele, apprendimento, traduzioni, database, qa];
const REQUIRED = {
  lexicon: ['linguista', 'verificatore-traduzioni', 'insegnante-dele', 'database-memoria'],
  story: ['linguista', 'verificatore-traduzioni', 'insegnante-dele', 'specialista-apprendimento', 'database-memoria'],
  lesson: ['linguista', 'insegnante-dele', 'specialista-apprendimento', 'database-memoria'],
  grammar: ['linguista', 'insegnante-dele', 'verificatore-traduzioni', 'database-memoria'],
  element: ['linguista', 'database-memoria'],
  dele: ['linguista', 'insegnante-dele', 'specialista-apprendimento', 'database-memoria']
};
const STRUCTURAL = /^(source|unicode|engine:)/;

const data = await assemble();
const findings = [];
const coverage = {};
for (const a of AGENTS) {
  const copy = structuredClone(data);
  const t0 = Date.now();
  let res;
  try {
    res = a.run(copy, { skipTests: args.has('--skip-tests') });
  } catch (e) {
    res = [{ severity: 'error', target: 'engine:agent', message: `${a.name} si è interrotto: ${e.stack}` }];
  }
  for (const f of res) findings.push({ agent: a.id, ...f });
  for (const c of a.covers) (coverage[c] ||= []).push(a.id);
  console.log(`✓ ${a.name}: ${res.filter((f) => f.severity === 'error').length} errori, ${res.filter((f) => f.severity === 'warning').length} avvisi (${Date.now() - t0} ms)`);
}

// ---- AGENTE 7: COORDINATORE
const byTarget = new Map();
for (const f of findings) {
  if (!byTarget.has(f.target)) byTarget.set(f.target, []);
  byTarget.get(f.target).push(f);
}
const conflicts = [];
for (const [kind, req] of Object.entries(REQUIRED)) {
  const missing = req.filter((r) => !(coverage[kind] || []).includes(r));
  if (missing.length) conflicts.push({ severity: 'error', agent: 'coordinatore', target: `coverage:${kind}`, message: `Competenze mancanti per "${kind}": ${missing.join(', ')}` });
}
// conflitti: stesso contenuto, un agente segnala errore e un altro lo considera conforme con nota informativa contraria
for (const [target, list] of byTarget) {
  const errAgents = new Set(list.filter((f) => f.severity === 'error').map((f) => f.agent));
  if (errAgents.size > 1) conflicts.push({ severity: 'info', agent: 'coordinatore', target, message: `Problema confermato da più agenti indipendenti: ${[...errAgents].join(', ')}` });
}
findings.push(...conflicts);

function statusFor(target) {
  const list = byTarget.get(target) || [];
  if (list.some((f) => f.severity === 'error')) return 'non-verificato';
  const rev = data.reviews[target];
  if (rev && rev.status === 'verificato' && rev.source && rev.reviewer) return 'verificato';
  return 'da-revisionare';
}
function notesFor(target) {
  return (byTarget.get(target) || []).filter((f) => f.severity !== 'info').map((f) => `[${f.agent}] ${f.message}`);
}

const excluded = [];
const lexicon = [];
for (const w of data.lexicon) {
  const target = `lexicon:${w.id}`;
  const status = statusFor(target);
  const pub = { ...w, status, qa: notesFor(target) };
  delete pub.src; delete pub.artOverride;
  if (data.reviews[target]) pub.review = data.reviews[target];
  if (status === 'non-verificato') excluded.push(target);
  else lexicon.push(pub);
}
const stories = [];
for (const st of data.stories) {
  const target = `story:${st.id}`;
  const status = statusFor(target);
  if (status === 'non-verificato') { excluded.push(target); continue; }
  stories.push({ ...st, status, qa: notesFor(target) });
}
const grammar = data.grammar.map((g) => ({ ...g, status: statusFor(`grammar:${g.id}`), qa: notesFor(`grammar:${g.id}`) }));
for (const g of grammar) if (g.status === 'non-verificato') excluded.push(`grammar:${g.id}`);
const course = structuredClone(data.course);
const publishedIds = new Set(lexicon.map((w) => w.id));
for (const lv of course.levels) for (const u of lv.units) for (const l of u.lessons) {
  l.words = l.words.filter((id) => publishedIds.has(id));
  l.status = statusFor(`lesson:${l.id}`);
  l.qa = notesFor(`lesson:${l.id}`);
  if (!stories.find((s) => s.id === l.storyId)) delete l.storyId;
}
const deleOut = { ...data.dele, levels: data.dele.levels.map((l) => ({ ...l, status: statusFor(`dele:${l.id}`), qa: notesFor(`dele:${l.id}`) })) };
for (const l of deleOut.levels) if (l.status === 'non-verificato') excluded.push(`dele:${l.id}`);
deleOut.levels = deleOut.levels.filter((l) => l.status !== 'non-verificato');
const elements = {
  graphemes: data.elements.graphemes.map((g) => ({ ...g, status: statusFor(`element:grapheme:${g.id}`) })),
  roots: data.elements.roots.map((r) => ({ ...r, status: statusFor(`element:root:${r.id}`) })),
  affixes: data.elements.affixes.map((a) => ({ ...a, status: statusFor(`element:affix:${a.id}`) }))
};

const structuralErrors = findings.filter((f) => f.severity === 'error' && STRUCTURAL.test(f.target));
const contentErrors = findings.filter((f) => f.severity === 'error' && !STRUCTURAL.test(f.target));
const count = (arr, s) => arr.filter((x) => x.status === s).length;
const summary = {
  generatedAt: new Date().toISOString(),
  agents: AGENTS.map((a) => ({ id: a.id, name: a.name })).concat([{ id: 'coordinatore', name: 'Agente 7 – Coordinatore' }]),
  totals: {
    lexicon: { total: data.lexicon.length, published: lexicon.length, 'da-revisionare': count(lexicon, 'da-revisionare'), verificato: count(lexicon, 'verificato') },
    stories: { total: data.stories.length, published: stories.length },
    grammar: { total: grammar.length },
    errors: findings.filter((f) => f.severity === 'error').length,
    warnings: findings.filter((f) => f.severity === 'warning').length
  },
  excluded,
  structuralErrors: structuralErrors.length,
  authorized: structuralErrors.length === 0 && (!args.has('--strict') || contentErrors.length === 0)
};

const outDir = path.join(ROOT, 'web/content');
fs.mkdirSync(outDir, { recursive: true });
const meta = { ...data.meta, qa: summary };
const write = (name, obj) => fs.writeFileSync(path.join(outDir, name + '.json'), JSON.stringify(obj));
if (summary.authorized) {
  write('meta', meta);
  write('lexicon', lexicon);
  write('elements', elements);
  write('grammar', grammar);
  write('course', course);
  write('stories', stories);
  write('dele', deleOut);
}
const repDir = path.join(ROOT, 'reports');
fs.mkdirSync(repDir, { recursive: true });
fs.writeFileSync(path.join(repDir, 'qa-report.json'), JSON.stringify({ summary, findings }, null, 1));
const md = [
  '# Rapporto di controllo qualità dei contenuti', '',
  `Generato: ${summary.generatedAt}`, '',
  `- Lessico: ${summary.totals.lexicon.published}/${summary.totals.lexicon.total} pubblicati (da revisionare: ${summary.totals.lexicon['da-revisionare']}, verificati da revisione umana: ${summary.totals.lexicon.verificato})`,
  `- Storie: ${summary.totals.stories.published}/${summary.totals.stories.total} pubblicate`,
  `- Errori: ${summary.totals.errors} · Avvisi: ${summary.totals.warnings}`,
  `- Pubblicazione autorizzata dal coordinatore: **${summary.authorized ? 'SÌ' : 'NO'}**`, '',
  '## Copertura dei temi del lessico (N5–N4)', '', ...findings.filter((f) => f.target === 'pcic:coverage').map((f) => `- ${f.message}`), '',
  '## Esclusi dalla pubblicazione', '', ...(excluded.length ? excluded.map((e) => `- ${e}`) : ['Nessuno']), '',
  '## Errori', '', ...findings.filter((f) => f.severity === 'error').map((f) => `- **${f.agent}** · ${f.target} · ${f.message}`), '',
  '## Avvisi', '', ...findings.filter((f) => f.severity === 'warning').map((f) => `- ${f.agent} · ${f.target} · ${f.message}`), '',
  '## Note', '', ...findings.filter((f) => f.severity === 'info').map((f) => `- ${f.agent} · ${f.target} · ${f.message}`)
].join('\n');
fs.writeFileSync(path.join(repDir, 'qa-report.md'), md);

console.log(`\nLessico pubblicato: ${lexicon.length}/${data.lexicon.length} · Storie: ${stories.length}/${data.stories.length}`);
console.log(`Errori: ${summary.totals.errors} (strutturali: ${structuralErrors.length}) · Avvisi: ${summary.totals.warnings}`);
if (excluded.length) console.log('Esclusi:', excluded.join(', '));
console.log(summary.authorized ? '✅ Coordinatore: pubblicazione autorizzata.' : '❌ Coordinatore: pubblicazione NON autorizzata.');
if (!summary.authorized) process.exit(1);
