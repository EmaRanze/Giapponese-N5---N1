/**
 * AGENTE 3 — SPECIALISTA DI APPRENDIMENTO
 * - Simula l'algoritmo di ripetizione dilazionata e ne verifica le proprietà.
 * - Genera gli esercizi di ogni lezione e controlla che siano risolvibili e vari.
 */
import { newCard, review, consolidation } from '../../web/js/core/srs.js';
import { ContentIndex } from '../../web/js/core/content.js';
import { lessonExercises, unitTest, storyExercises } from '../../web/js/core/exercises.js';
import { checkAnswer } from '../../web/js/core/checker.js';

const DAY = 86400000;

function srsChecks() {
  const out = [];
  const t0 = Date.UTC(2026, 0, 5, 10);
  // 1. "Ricordato con fatica" ripetuto → intervalli crescenti
  let c = newCard('x', t0);
  let now = t0;
  const ivls = [];
  for (let i = 0; i < 8; i++) {
    c = review(c, 3, now);
    ivls.push(c.interval);
    now = c.due + 1000;
  }
  const growing = ivls.slice(2).every((v, i, a) => i === 0 || v > a[i - 1]);
  if (!growing) out.push({ severity: 'error', target: 'engine:srs', message: `Intervalli non crescenti con valutazione 3: ${ivls.join(', ')}` });
  // 2. Facile > Ricordato con fatica > Difficile
  const base = { ...newCard('y', t0), state: 'review', interval: 10, ease: 2.5, due: t0 };
  const iv = [2, 3, 4].map((r) => review(base, r, t0).interval);
  if (!(iv[0] < iv[1] && iv[1] < iv[2])) out.push({ severity: 'error', target: 'engine:srs', message: `Ordine degli intervalli errato (difficile/fatica/facile): ${iv.join(', ')}` });
  // 3. Errore → rientra in riapprendimento e ease diminuisce
  const lapsed = review(base, 1, t0);
  if (lapsed.state !== 'relearning' || lapsed.ease >= base.ease || lapsed.due - t0 > DAY) out.push({ severity: 'error', target: 'engine:srs', message: 'Dopo "Non conoscevo" la carta non torna presto né riduce la facilità.' });
  // 4. Ease mai sotto il minimo
  let h = { ...base };
  for (let i = 0; i < 20; i++) h = review(h, 1, t0 + i * DAY);
  if (h.ease < 1.3) out.push({ severity: 'error', target: 'engine:srs', message: `Ease sotto il minimo: ${h.ease}` });
  // 5. Le parole difficili tornano più spesso delle facili (simulazione 60 giorni)
  const sim = (rating) => {
    let k = newCard('s', t0);
    let n = 0;
    let tt = t0;
    while (tt < t0 + 60 * DAY) { k = review(k, rating(n), tt); n++; tt = k.due + 1; }
    return n;
  };
  const hard = sim((n) => (n % 3 === 0 ? 1 : 3));
  const easy = sim(() => 4);
  if (!(hard > easy * 2)) out.push({ severity: 'error', target: 'engine:srs', message: `Le carte difficili non ricompaiono abbastanza spesso (${hard} contro ${easy}).` });
  // 6. Consolidamento coerente
  if (consolidation({ ...base, interval: 30 }) < 4) out.push({ severity: 'error', target: 'engine:srs', message: 'Intervallo di 30 giorni non considerato consolidato.' });
  out.push({ severity: 'info', target: 'engine:srs', message: `Simulazione 60 giorni: carta difficile ${hard} ripassi, carta facile ${easy} ripassi.` });
  return out;
}

function exerciseIsSound(ex) {
  if (!ex.prompt) return 'senza consegna';
  if (['mc', 'listen', 'letter', 'accent', 'morph', 'dialogue', 'tf'].includes(ex.type)) {
    if (!Array.isArray(ex.options) || ex.options.length < 2) return 'meno di due opzioni';
    if (!ex.options.includes(ex.answer)) return `risposta "${ex.answer}" non tra le opzioni`;
    if (new Set(ex.options).size !== ex.options.length) return 'opzioni duplicate';
    // la scelta è per selezione esatta: le opzioni devono essere distinguibili a vista
    const norm = ex.options.map((o) => o.trim().toLowerCase());
    if (new Set(norm).size !== norm.length) return 'opzioni indistinguibili';
  }
  if (ex.type === 'stress' && !(Number(ex.answer) >= 0 && Number(ex.answer) < ex.options.length)) return 'sillaba tonica fuori intervallo';
  if (['reorder', 'build'].includes(ex.type)) {
    const ans = ex.answer.split(/[^A-Za-zÄÖÜäöüßéÉ]+/).filter(Boolean);
    for (const a of ans) if (!ex.tokens.includes(a)) return `la parola "${a}" manca tra i blocchi`;
  }
  if (['tr-it-es', 'tr-es-it', 'cloze'].includes(ex.type)) {
    const first = [].concat(ex.answer)[0];
    if (!checkAnswer(first, ex.answer, { lang: ex.lang }).correct) return 'la risposta attesa non supera il correttore';
  }
  return null;
}

export default {
  id: 'specialista-apprendimento',
  name: 'Agente 3 – Specialista di apprendimento',
  covers: ['lesson', 'story', 'engine', 'dele'],
  run(data) {
    const out = srsChecks();
    const idx = new ContentIndex(data);
    for (const l of idx.lessonList()) {
      const target = `lesson:${l.id}`;
      const types = new Set();
      const covered = new Set();
      for (let seed = 1; seed <= 5; seed++) {
        const exs = lessonExercises(idx, l, seed);
        if (exs.length < 4) out.push({ severity: 'warning', target, message: `Solo ${exs.length} esercizi generati (seed ${seed}).` });
        for (const ex of exs) {
          types.add(ex.type);
          if (ex.itemKey) covered.add(ex.itemKey);
          const p = exerciseIsSound(ex);
          if (p) out.push({ severity: 'error', target, message: `Esercizio ${ex.type} non valido (${p}): ${ex.question || ex.prompt}` });
        }
      }
      if (types.size < 4) out.push({ severity: 'warning', target, message: `Poca varietà di esercizi: ${[...types].join(', ')}` });
      const missing = (l.words || []).filter((id) => !covered.has(idx.word(id)?.key));
      if (missing.length > l.words.length / 2) out.push({ severity: 'warning', target, message: `Parole raramente esercitate: ${missing.slice(0, 8).join(', ')}` });
    }
    for (const u of idx.units.values()) {
      const t = unitTest(idx, u, 42);
      if (t.length < 8) out.push({ severity: 'warning', target: `unit:${u.id}`, message: `Test di unità corto (${t.length} domande).` });
    }
    for (const st of data.stories) {
      for (const ex of storyExercises(idx, st, 7)) {
        const p = exerciseIsSound(ex);
        if (p) out.push({ severity: 'error', target: `story:${st.id}`, message: `Esercizio non valido (${p}): ${ex.prompt}` });
      }
    }
    for (const l of data.dele.levels) {
      const pr = l.practice;
      for (const q of [...pr.vocab.questions, ...pr.grammar.questions, ...pr.reading.questions, ...pr.listening.questions]) {
        const p = exerciseIsSound({ type: 'mc', ...q });
        if (p) out.push({ severity: 'error', target: `dele:${l.id}`, message: `Domanda non valida (${p}): ${q.prompt}` });
      }
      for (const k of ['vocab', 'grammar', 'reading', 'listening']) if ((pr[k]?.questions || []).length < 1) out.push({ severity: 'error', target: `dele:${l.id}`, message: `Sezione senza domande: ${k}` });
    }
    return out;
  }
};
