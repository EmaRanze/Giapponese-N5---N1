/**
 * AGENTE 2 — INSEGNANTE JLPT
 * Verifica la coerenza con il livello MCER assegnato:
 * - ogni parola di una storia deve essere spiegabile (lessico o glossario);
 * - copertura lessicale: quota di parole della storia appartenenti a livelli ≤ livello storia;
 * - lunghezza media delle frasi per livello;
 * - lezioni e grammatica non devono anticipare livelli superiori;
 * - ogni lezione ha abbastanza parole, frasi ed esercizi.
 */
import { ContentIndex, LEVELS } from '../../web/js/core/content.js';

const MAX_AVG_WORDS = { N5: 10, N4: 13, N3: 18, N2: 24, N1: 30 };
const MIN_COVERAGE = { N5: 0.55, N4: 0.45, N3: 0.3, N2: 0.15, N1: 0.1 };

export default {
  id: 'insegnante-dele',
  name: 'Agente 2 – Insegnante JLPT',
  covers: ['story', 'lesson', 'grammar', 'lexicon', 'dele'],
  run(data) {
    const out = [];
    const idx = new ContentIndex(data);
    const lv = (l) => LEVELS.indexOf(l);
    for (const st of data.stories) {
      const target = `story:${st.id}`;
      let total = 0;
      let inLevel = 0;
      let words = 0;
      let sentences = 0;
      const unresolved = new Set();
      for (const p of st.paragraphs) {
        for (const s of p) {
          sentences++;
          for (const t of idx.annotate(s.es, st.glossary)) {
            if (!t.w) continue;
            words++;
            total++;
            const lemma = t.lemma || t.expr;
            if (!lemma && !t.gloss && !t.fn) unresolved.add(t.w);
            else if (t.fn || (lemma && lv(lemma.level) <= lv(st.level))) inLevel++;
          }
        }
      }
      if (unresolved.size) out.push({ severity: 'error', target, message: `Parole senza spiegazione nel popup (aggiungere al lessico o al glossario): ${[...unresolved].join(', ')}` });
      const cov = inLevel / Math.max(1, total);
      if (cov < MIN_COVERAGE[st.level]) out.push({ severity: 'warning', target, message: `Copertura lessicale del livello ${st.level} bassa: ${(cov * 100).toFixed(0)}% (minimo consigliato ${(MIN_COVERAGE[st.level] * 100).toFixed(0)}%).` });
      else out.push({ severity: 'info', target, message: `Copertura lessicale ${st.level}: ${(cov * 100).toFixed(0)}%.` });
      const avg = words / Math.max(1, sentences);
      if (avg > MAX_AVG_WORDS[st.level]) out.push({ severity: 'warning', target, message: `Frasi lunghe per il livello ${st.level}: media ${avg.toFixed(1)} parole.` });
      if (!st.questions || st.questions.length < 1) out.push({ severity: 'error', target, message: 'Mancano le domande di comprensione.' });
      for (const q of st.questions || []) if (!q.options.includes(q.answer)) out.push({ severity: 'error', target, message: `Domanda "${q.prompt}": la risposta non è tra le opzioni.` });
      for (const f of st.focus || []) {
        const w = idx.word(f);
        if (!w) out.push({ severity: 'error', target, message: `Parola focus inesistente: ${f}` });
        else if (lv(w.level) > lv(st.level)) out.push({ severity: 'warning', target, message: `Parola focus "${w.es}" di livello superiore (${w.level}).` });
      }
    }
    for (const level of data.course.levels) {
      for (const u of level.units) {
        for (const l of u.lessons) {
          const target = `lesson:${l.id}`;
          if (lv(l.level) !== lv(level.id)) out.push({ severity: 'error', target, message: 'Livello della lezione incoerente.' });
          if ((l.words || []).length < 3) out.push({ severity: 'warning', target, message: `Poche parole nella lezione (${(l.words || []).length}).` });
          if (!(l.sentences || []).length) out.push({ severity: 'warning', target, message: 'Nessuna frase per esercizi di traduzione/riordino.' });
          for (const g of l.grammar || []) {
            const gr = data.grammar.find((x) => x.id === g);
            if (gr && lv(gr.level) > lv(l.level)) out.push({ severity: 'error', target, message: `Grammatica "${gr.title}" (${gr.level}) anticipata in una lezione ${l.level}.` });
          }
        }
      }
    }
    for (const w of data.lexicon) {
      if (!LEVELS.includes(w.level)) out.push({ severity: 'error', target: `lexicon:${w.id}`, message: `Livello non valido: ${w.level}` });
      for (const g of w.grammar || []) {
        const gr = data.grammar.find((x) => x.id === g);
        if (gr && lv(gr.level) > lv(w.level)) out.push({ severity: 'warning', target: `lexicon:${w.id}`, message: `Collegata a grammatica di livello superiore (${gr.level}).` });
      }
    }
    // Copertura dei temi del lessico a livello N5–N4
    const pc = data.meta.pcic;
    const lower = data.lexicon.filter((w) => lv(w.level) <= lv('N4'));
    for (const area of pc.areas) {
      const n = lower.filter((w) => (w.pcic || []).includes(area.id)).length;
      const required = pc.requiredA1A2.includes(area.id);
      if (required && n === 0) out.push({ severity: 'error', target: 'pcic:area-' + area.id, message: `Tema "${area.it}" senza lessico N5–N4.` });
      else if (required && n < 5) out.push({ severity: 'warning', target: 'pcic:area-' + area.id, message: `Tema "${area.it}": solo ${n} voci N5–N4.` });
      out.push({ severity: 'info', target: 'pcic:coverage', message: `${area.it} (${area.es}): ${n} voci N5–N4` });
    }
    for (const w of data.lexicon) for (const a of w.pcic || []) if (!pc.areas.find((x) => x.id === a)) out.push({ severity: 'error', target: `lexicon:${w.id}`, message: `Tema inesistente: ${a}` });
    // Simulazioni JLPT: una per livello, struttura e soglie coerenti con jlpt.jp
    const levels = data.course.levels.map((l) => l.id);
    for (const id of levels) if (!data.dele.levels.find((l) => l.id === id)) out.push({ severity: 'error', target: `dele:${id}`, message: 'Manca la simulazione d\'esame per il livello.' });
    const MINUTES = { N5: 90, N4: 115, N3: 140, N2: 155, N1: 165 };
    for (const l of data.dele.levels) {
      const t = `dele:${l.id}`;
      const p = l.practice;
      if (!l.structure?.length || !l.pass || !l.source) out.push({ severity: 'error', target: t, message: 'Struttura, criteri o fonte mancanti.' });
      const tot = (l.structure || []).reduce((a, x) => a + x.minutes, 0);
      if (tot !== MINUTES[l.id]) out.push({ severity: 'error', target: t, message: `Durata totale ${tot} min diversa da quella ufficiale (${MINUTES[l.id]} min).` });
      for (const k of ['vocab', 'grammar', 'reading', 'listening']) if (!p[k]) out.push({ severity: 'error', target: t, message: `Sezione mancante: ${k}` });
      if (lv(l.id) <= 1) {
        // a livello N5/N4 il testo deve essere spiegabile col lessico fino al livello
        let tot2 = 0; let known = 0;
        for (const line of p.reading.text) for (const tk of idx.annotate(line)) { if (!tk.w) continue; tot2++; const lem = tk.lemma || tk.expr; if (tk.fn || (lem && lv(lem.level) <= lv(l.id))) known++; }
        out.push({ severity: known / tot2 < 0.5 ? 'warning' : 'info', target: t, message: `Testo di lettura ${l.id}: ${Math.round((known / tot2) * 100)}% di parole riconosciute dal lessico del livello.` });
      }
    }
    for (const g of data.grammar) {
      if (!g.explanation?.length) out.push({ severity: 'error', target: `grammar:${g.id}`, message: 'Spiegazione mancante.' });
      if (!(g.examples || []).length) out.push({ severity: 'warning', target: `grammar:${g.id}`, message: 'Nessun esempio.' });
    }
    return out;
  }
};
