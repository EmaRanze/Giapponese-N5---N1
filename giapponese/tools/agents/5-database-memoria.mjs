/**
 * AGENTE 5 — DATABASE E MEMORIA
 * Coerenza dei dati: identificatori unici, nessun duplicato, riferimenti validi
 * (radici, affissi, grammatica, lezioni, storie), relazioni radice→parole,
 * Unicode normalizzato, persistenza (serializzazione/migrazione dello stato utente).
 */
import { createState, migrate, addToMemory, rateCard, recordAnswer, validateState } from '../../web/js/core/knowledge.js';
import { ContentIndex } from '../../web/js/core/content.js';

function walkStrings(obj, fn, pathS = '') {
  if (typeof obj === 'string') fn(obj, pathS);
  else if (Array.isArray(obj)) obj.forEach((v, i) => walkStrings(v, fn, `${pathS}[${i}]`));
  else if (obj && typeof obj === 'object') for (const [k, v] of Object.entries(obj)) walkStrings(v, fn, pathS ? `${pathS}.${k}` : k);
}

export default {
  id: 'database-memoria',
  name: 'Agente 5 – Database e memoria',
  covers: ['lexicon', 'story', 'lesson', 'grammar', 'element', 'engine', 'dele'],
  run(data) {
    const out = [];
    for (const p of data.parseProblems) out.push({ severity: 'error', target: 'source', message: `${p.file}:${p.line} ${p.message}` });
    // id unici
    const seen = new Map();
    for (const w of data.lexicon) {
      if (seen.has(w.id)) out.push({ severity: 'error', target: `lexicon:${w.id}`, message: `Duplicato: ${w.src} e ${seen.get(w.id)}` });
      seen.set(w.id, w.src);
      if (!w.lesson) out.push({ severity: 'error', target: `lexicon:${w.id}`, message: 'Lezione mancante.' });
    }
    const rootIds = new Set(data.elements.roots.map((r) => r.id));
    const affIds = new Set(data.elements.affixes.map((a) => a.id));
    const grIds = new Set(data.grammar.map((g) => g.id));
    const graphIds = new Set(data.elements.graphemes.map((g) => g.id));
    for (const [name, list] of [['radici', data.elements.roots], ['affissi', data.elements.affixes], ['grafemi', data.elements.graphemes], ['grammatica', data.grammar]]) {
      const s = new Set();
      for (const x of list) { if (s.has(x.id)) out.push({ severity: 'error', target: `element:${name}:${x.id}`, message: 'Id duplicato.' }); s.add(x.id); }
    }
    const lessonIds = new Set();
    for (const lv of data.course.levels) for (const u of lv.units) for (const l of u.lessons) {
      if (lessonIds.has(l.id)) out.push({ severity: 'error', target: `lesson:${l.id}`, message: 'Id lezione duplicato.' });
      lessonIds.add(l.id);
      for (const g of l.grammar || []) if (!grIds.has(g)) out.push({ severity: 'error', target: `lesson:${l.id}`, message: `Grammatica inesistente: ${g}` });
      for (const e of l.elements || []) if (!graphIds.has(e) && !affIds.has(e) && !rootIds.has(e)) out.push({ severity: 'error', target: `lesson:${l.id}`, message: `Elemento inesistente: ${e}` });
    }
    for (const w of data.lexicon) {
      const target = `lexicon:${w.id}`;
      if (w.root && !rootIds.has(w.root)) out.push({ severity: 'error', target, message: `Radice non definita: ${w.root}` });
      for (const a of w.affixes) if (!affIds.has(a)) out.push({ severity: 'error', target, message: `Affisso non definito: ${a}` });
      for (const g of w.grammar || []) if (!grIds.has(g)) out.push({ severity: 'error', target, message: `Grammatica inesistente: ${g}` });
      if (!lessonIds.has(w.lesson)) out.push({ severity: 'error', target, message: `Lezione inesistente: ${w.lesson}` });
    }
    for (const st of data.stories) {
      if (st.lesson && !lessonIds.has(st.lesson)) out.push({ severity: 'error', target: `story:${st.id}`, message: `Lezione collegata inesistente: ${st.lesson}` });
    }
    const lvIds = new Set(data.course.levels.map((l) => l.id));
    const seenD = new Set();
    for (const l of data.dele.levels) {
      if (!lvIds.has(l.id)) out.push({ severity: 'error', target: `dele:${l.id}`, message: 'Livello della simulazione non presente nel percorso.' });
      if (seenD.has(l.id)) out.push({ severity: 'error', target: `dele:${l.id}`, message: 'Livello della simulazione duplicato.' });
      seenD.add(l.id);
    }
    // relazioni radice/affisso → parole
    const idx = new ContentIndex(data);
    for (const r of data.elements.roots) {
      const n = idx.derivedFrom('r:' + r.id).length;
      if (n === 0) out.push({ severity: 'warning', target: `element:root:${r.id}`, message: 'Radice senza parole collegate.' });
    }
    for (const a of data.elements.affixes) {
      if (idx.derivedFrom('a:' + a.id).length === 0) out.push({ severity: 'info', target: `element:affix:${a.id}`, message: 'Affisso senza parole nel lessico attuale (solo teoria).' });
    }
    // Unicode
    walkStrings({ lexicon: data.lexicon, stories: data.stories, grammar: data.grammar, course: data.course, elements: data.elements }, (s, p) => {
      if (s !== s.normalize('NFC')) out.push({ severity: 'error', target: 'unicode', message: `Stringa non NFC in ${p}` });
      if (/[​-‍﻿]/.test(s)) out.push({ severity: 'error', target: 'unicode', message: `Carattere invisibile in ${p}` });
    });
    // persistenza: ciclo completo dello stato utente
    try {
      const st = createState(1);
      const w = data.lexicon[0];
      addToMemory(st, 'w:' + w.id, { ctx: { src: 'test', text: '学校[がっこう]・コーヒー「きょう」ー々！' } }, 1000);
      rateCard(st, 'w:' + w.id + '|rec', 3, { ms: 1500 }, idx, 2000);
      recordAnswer(st, 'w:' + w.id, { correct: false, errors: [{ type: 'tilde-mancante', pair: 'tilde' }] }, idx, 3000);
      const round = migrate(JSON.parse(JSON.stringify(st)));
      if (JSON.stringify(round.items) !== JSON.stringify(st.items)) out.push({ severity: 'error', target: 'engine:persistence', message: 'Lo stato non sopravvive a serializzazione e migrazione.' });
      if (!round.items['w:' + w.id].contexts.some((c) => c.src === 'test' && c.text === '学校[がっこう]・コーヒー「きょう」ー々！')) out.push({ severity: 'error', target: 'engine:persistence', message: 'Caratteri speciali alterati nella serializzazione.' });
      if (validateState(round).length) out.push({ severity: 'error', target: 'engine:persistence', message: 'Lo stato serializzato non supera la validazione.' });
      const old = { schema: 1, items: { 'w:x': { key: 'w:x', type: 'word', exposures: 1, correct: 0, wrong: 0, contexts: [], errors: {} } }, cards: {} };
      const mig = migrate(old);
      if (!mig.items['w:x'].indirect) out.push({ severity: 'error', target: 'engine:persistence', message: 'Migrazione v1→v2 incompleta.' });
    } catch (e) {
      out.push({ severity: 'error', target: 'engine:persistence', message: 'Errore nel ciclo di persistenza: ' + e.message });
    }
    return out;
  }
};
