/**
 * AGENTE 4 — VERIFICATORE DELLE TRADUZIONI
 * Confronta originale e traduzione: presenza, proporzioni, numeri, nomi propri,
 * falsi amici noti, traduzioni identiche sospette, coerenza parola/esempio.
 */
import { tokenize } from '../../web/js/core/content.js';
import { foldDiacritics, plain } from '../../web/js/core/phonology.js';
// Nota: in giapponese non ci sono maiuscole, quindi il controllo dei nomi propri
// (usato nell'app di spagnolo) non è applicabile e non viene eseguito.

// Falsi amici (wasei-eigo e prestiti con significato diverso): parola → traduzione italiana SBAGLIATA.
const FALSE_FRIENDS = {
  マンション: 'villa', スマート: 'intelligente', バイキング: 'vichingo', アルバイト: '', コンセント: 'consenso', サービス: '', カンニング: 'astuzia'
};
const NUM_WORDS = {};
const IT_NUM = {};
function numbers(text, dict) {
  const out = [];
  for (const t of tokenize(text.toLowerCase())) if (t.w && dict[t.w] && dict[t.w] > 1) out.push(dict[t.w]);
  for (const m of text.matchAll(/\d+/g)) out.push(Number(m[0]));
  return out.sort((a, b) => a - b).join(',');
}

function checkPair(es, it, target, out) {
  if (!it || !it.trim()) { out.push({ severity: 'error', target, message: `Traduzione mancante per "${es}".` }); return; }
  const le = plain(es).length;
  const li = it.length;
  if (le >= 12 && (li < le * 0.8 || li > le * 9)) out.push({ severity: 'warning', target, message: `Lunghezza sospetta della traduzione: "${es}" → "${it}"` });
  // si confrontano solo le cifre arabe (i numeri giapponesi in kanji hanno letture variabili)
  const ne = numbers(es, NUM_WORDS);
  const ni = numbers(it, IT_NUM);
  if (ne !== ni) out.push({ severity: 'warning', target, message: `Numeri non corrispondenti (${ne || '–'} / ${ni || '–'}): "${es}" → "${it}"` });
  const q1 = /([?？]|か)\s*[。]?\s*$/.test(es.trim());
  const q2 = /\?\s*$/.test(it.trim());
  if (q1 !== q2) out.push({ severity: 'warning', target, message: `Domanda/affermazione non corrispondente: "${es}" → "${it}"` });
}

export default {
  id: 'verificatore-traduzioni',
  name: 'Agente 4 – Verificatore delle traduzioni',
  covers: ['lexicon', 'story', 'grammar', 'lesson', 'dele'],
  run(data) {
    const out = [];
    for (const w of data.lexicon) {
      const target = `lexicon:${w.id}`;
      if (!w.it.length) out.push({ severity: 'error', target, message: 'Nessuna traduzione italiana.' });
      const ff = FALSE_FRIENDS[w.es];
      if (ff && w.it.some((t) => t.toLowerCase() === ff)) out.push({ severity: 'error', target, message: `Falso amico: "${w.es}" non significa "${ff}".` });
      if (ff !== undefined && !(w.note || '').toLowerCase().includes('falso amico') && ff && ff !== w.it[0]) {
        out.push({ severity: 'info', target, message: `Parola a rischio falso amico (${ff}): valutare una nota esplicativa.` });
      }
      if (w.it.some((t) => foldDiacritics(t.toLowerCase()) === foldDiacritics(w.es.toLowerCase())) && w.it.length === 1) {
        out.push({ severity: 'info', target, message: `Traduzione identica all'originale ("${w.es}"): accettabile solo se è un prestito o un cognato perfetto.` });
      }
      if (w.ex) checkPair(w.ex.es, w.ex.it, target, out);
      else out.push({ severity: 'warning', target, message: 'Nessun esempio d\'uso.' });
    }
    for (const st of data.stories) {
      for (const p of st.paragraphs) for (const s of p) checkPair(s.es, s.it, `story:${st.id}`, out);
      if (!st.titleIt) out.push({ severity: 'warning', target: `story:${st.id}`, message: 'Titolo italiano mancante.' });
    }
    for (const g of data.grammar) for (const e of g.examples || []) checkPair(e.es, e.it, `grammar:${g.id}`, out);
    for (const lv of data.course.levels) for (const u of lv.units) for (const l of u.lessons) for (const s of l.sentences || []) checkPair(s.es, s.it, `lesson:${l.id}`, out);
    return out;
  }
};
