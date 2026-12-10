/**
 * Assemblaggio dei contenuti grezzi (content/src) in strutture dati.
 * Nessuna verifica qui: i controlli sono compito degli agenti (tools/agents).
 */
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseRuby, toHiragana } from '../../web/js/core/phonology.js';

export const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const SRC = path.join(ROOT, 'content/src');

export function slugId(es) {
  return es.normalize('NFC').toLowerCase().replace(/[?!.,。、！？\[\]]/g, '').trim().replace(/\s+/g, '_');
}

/** Da "学校[がっこう]" (o "お 願[ねが]い します") ricava grafia, lettura e forma con furigana. */
function readJa(src) {
  const words = src.normalize('NFC').trim().split(/\s+/).map(parseRuby);
  return { es: words.map((w) => w.surface).join(''), kana: toHiragana(words.map((w) => w.reading).join('')), ruby: src.normalize('NFC').trim() };
}

function parseExtra(s) {
  const out = {};
  if (!s || s === '-') return out;
  for (const part of s.split(';;')) {
    const k = part.indexOf('=');
    if (k < 0) continue;
    out[part.slice(0, k).trim()] = part.slice(k + 1).trim();
  }
  return out;
}

/** Legge un file di lessico. Restituisce {entries, problems}. */
export function parseLexiconFile(file) {
  const text = fs.readFileSync(file, 'utf8');
  const entries = [];
  const problems = [];
  text.split('\n').forEach((line, i) => {
    const t = line.trim();
    if (!t || t.startsWith('#')) return;
    const cols = t.split(' | ').map((c) => c.trim());
    if (cols.length !== 10) {
      problems.push({ file: path.basename(file), line: i + 1, message: `Attese 10 colonne, trovate ${cols.length}` });
      return;
    }
    const [lesson, jp, pos, g, it, exEs, exIt, , affixes, extraS] = cols;
    const extra = parseExtra(extraS);
    const level = lesson.slice(0, 2).toUpperCase();
    const type = pos === 'expr' ? 'expr' : 'word';
    const r = readJa(jp);
    const e = {
      id: extra.id || slugId(r.es),
      es: r.es,
      kana: r.kana,
      ruby: r.ruby,
      type,
      pos,
      it: it.split(';').map((x) => x.trim()).filter(Boolean),
      level,
      lesson,
      ex: exEs && exEs !== '-' ? { es: exEs, it: exIt } : null,
      affixes: affixes === '-' ? [] : affixes.split(/[;,]+/).map((x) => x.trim()).filter(Boolean),
      src: `${path.basename(file)}:${i + 1}`
    };
    if (g && g !== '-') e.vc = g;
    if (extra.note) e.note = extra.note;
    if (extra.romaji) e.romaji = extra.romaji;
    if (extra.gr) e.grammar = extra.gr.split(',').map((x) => x.trim());
    if (extra.forms) e.forms = extra.forms.split(',').map((x) => x.trim());
    if (extra.alt) e.alt = extra.alt.split(';').map((x) => x.trim());
    if (extra.pcic) e.pcicOwn = extra.pcic.split(',').map((x) => x.trim());
    entries.push(e);
  });
  return { entries, problems };
}

async function importSrc(name) {
  return import(pathToFileURL(path.join(SRC, name)).href + '?t=' + Date.now());
}

export async function assemble() {
  const files = fs.readdirSync(SRC).filter((f) => f.startsWith('lexicon-') && f.endsWith('.txt')).sort();
  const lexicon = [];
  const parseProblems = [];
  for (const f of files) {
    const r = parseLexiconFile(path.join(SRC, f));
    lexicon.push(...r.entries);
    parseProblems.push(...r.problems);
  }
  const { graphemes, roots, affixes } = await importSrc('elements.mjs');
  const { grammar } = await importSrc('grammar.mjs');
  const { course } = await importSrc('course.mjs');
  const { stories } = await importSrc('stories.mjs');
  const { meta } = await importSrc('meta.mjs');
  const { pcic } = await importSrc('pcic.mjs');
  const { dele } = await importSrc('dele.mjs');
  const reviews = JSON.parse(fs.readFileSync(path.join(ROOT, 'content/reviews.json'), 'utf8')).reviews || {};

  // aree tematiche PCIC: quelle proprie della parola + quelle della lezione
  for (const w of lexicon) {
    w.pcic = [...new Set([...(w.pcicOwn || []), ...(pcic.lessonAreas[w.lesson] || [])])];
    delete w.pcicOwn;
  }
  // collega parole → lezioni
  const byLesson = new Map();
  for (const w of lexicon) {
    if (!byLesson.has(w.lesson)) byLesson.set(w.lesson, []);
    byLesson.get(w.lesson).push(w.id);
  }
  const esToId = new Map(lexicon.map((w) => [w.es.toLowerCase().replace(/[?!]/g, ''), w.id]));
  for (const lv of course.levels) {
    for (const u of lv.units) {
      for (const l of u.lessons) {
        l.words = byLesson.get(l.id) || [];
        l.level = lv.id;
        for (const st of stories) if (st.lesson === l.id) l.storyId = st.id;
      }
    }
  }
  for (const st of stories) {
    st.focus = (st.focus || []).map((f) => esToId.get(f.toLowerCase()) || slugId(f));
    // normalizza chiavi del glossario in minuscolo NFC
    const g = {};
    for (const [k, v] of Object.entries(st.glossary || {})) g[k.normalize('NFC').toLowerCase()] = v;
    st.glossary = g;
  }
  return { meta: { ...meta, pcic }, dele, lexicon, elements: { graphemes, roots, affixes }, grammar, course, stories, reviews, parseProblems };
}
