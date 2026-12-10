/**
 * Simulazione d'esame JLPT (日本語能力試験) per livello: struttura ufficiale (jlpt.jp)
 * e prove di esercitazione originali (文字・語彙, 文法, 読解, 聴解).
 * Punteggio come all'esame: sezioni di punteggio (scoring sections) con soglia minima
 * e soglia complessiva su 180 punti.
 *   N5–N4: [言語知識（文字・語彙・文法）・読解 0–120, min 38] + [聴解 0–60, min 19]
 *   N3–N1: [言語知識（文字・語彙・文法） 0–60, min 19] + [読解 0–60, min 19] + [聴解 0–60, min 19]
 */
import { h, icon, fmtDate } from './dom.js';
import { speak } from './audio.js';
import { runExercises } from './player.js';
import { shuffle } from '../core/exercises.js';

export const PART_IT = { vocab: '文字・語彙 · lessico e kanji', grammar: '文法 · grammatica', reading: '読解 · lettura', listening: '聴解 · ascolto' };
const ORDER = ['vocab', 'grammar', 'reading', 'listening'];

/** Sezioni di punteggio del livello: parti che le compongono e punteggio massimo. */
export function scoringSections(level) {
  if (level === 'N5' || level === 'N4') {
    return [
      { id: 'lk', label: '言語知識・読解 (lessico, grammatica, lettura)', parts: ['vocab', 'grammar', 'reading'], max: 120, min: 38 },
      { id: 'li', label: '聴解 (ascolto)', parts: ['listening'], max: 60, min: 19 }
    ];
  }
  return [
    { id: 'lk', label: '言語知識 (lessico e grammatica)', parts: ['vocab', 'grammar'], max: 60, min: 19 },
    { id: 'rd', label: '読解 (lettura)', parts: ['reading'], max: 60, min: 19 },
    { id: 'li', label: '聴解 (ascolto)', parts: ['listening'], max: 60, min: 19 }
  ];
}

export const PASS_MARK = { N5: 80, N4: 90, N3: 95, N2: 90, N1: 100 };

/**
 * Valuta i risultati (0–1 per parte) come all'esame: punteggio per sezione, soglie minime, totale.
 * Il punteggio reale del JLPT è "scalato": qui la conversione è proporzionale e solo indicativa.
 */
export function evaluate(level, scores) {
  const groups = scoringSections(level).map((s) => {
    const vals = s.parts.map((p) => scores[p] ?? 0);
    const ratio = vals.reduce((a, b) => a + b, 0) / vals.length;
    const points = Math.round(ratio * s.max);
    return { ...s, score: ratio, points, ok: points >= s.min };
  });
  const total = groups.reduce((a, g) => a + g.points, 0);
  const passMark = PASS_MARK[level] ?? 90;
  return { groups, total, passMark, pass: total >= passMark && groups.every((g) => g.ok) };
}

function timer(label) {
  const el = h('span', { class: 'tag' }, `${label} 0:00`);
  const t0 = Date.now();
  const id = setInterval(() => {
    const s = Math.floor((Date.now() - t0) / 1000);
    el.textContent = `${label} ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
    if (!el.isConnected) clearInterval(id);
  }, 1000);
  return el;
}

export function renderDele(view, ctx, levelId) {
  const { state, content } = ctx;
  const lvl = content.dele.levels.find((l) => l.id === levelId);
  if (!lvl) throw new Error('Simulazione non disponibile per ' + levelId);
  ctx.setTitle(`JLPT ${lvl.id} · simulazione`, `#/percorso/${lvl.id}`);
  state.deleSims = state.deleSims || {};
  const hist = state.deleSims[lvl.id]?.history || [];
  const secs = scoringSections(lvl.id);

  view.append(h('div', { class: 'card' },
    h('h2', {}, `Che cosa certifica il JLPT ${lvl.id}`),
    h('p', {}, lvl.certifies),
    lvl.estimate ? h('p', { class: 'small muted' }, lvl.estimate) : null,
    h('h3', {}, 'Struttura dell\'esame'),
    h('div', { style: { overflowX: 'auto' } }, h('table', { class: 'gtable' },
      h('tr', {}, h('th', {}, 'Sezione'), h('th', {}, 'Durata'), h('th', {}, 'Contenuto')),
      lvl.structure.map((s) => h('tr', {}, h('td', { lang: 'ja' }, s.part), h('td', {}, `${s.minutes} min`), h('td', {}, s.desc || ''))))),
    h('h3', {}, 'Punteggio'),
    h('div', { style: { overflowX: 'auto' } }, h('table', { class: 'gtable' },
      h('tr', {}, h('th', {}, 'Sezione di punteggio'), h('th', {}, 'Punti'), h('th', {}, 'Minimo')),
      secs.map((s) => h('tr', {}, h('td', { lang: 'ja' }, s.label), h('td', {}, `0–${s.max}`), h('td', {}, String(s.min)))),
      h('tr', {}, h('td', {}, h('b', {}, 'Totale')), h('td', {}, '0–180'), h('td', {}, h('b', {}, String(PASS_MARK[lvl.id])))))),
    h('p', { class: 'small' }, h('b', {}, 'Per superarlo: '), lvl.pass),
    lvl.note ? h('p', { class: 'small muted' }, lvl.note) : null,
    h('p', { class: 'tiny muted' }, content.dele.disclaimer, ' ', h('a', { href: lvl.source, target: '_blank', rel: 'noopener' }, 'Fonte: jlpt.jp'), ' · ', h('a', { href: content.dele.officialUrl, target: '_blank', rel: 'noopener' }, 'Sito ufficiale'))));

  if (hist.length) {
    view.append(h('div', { class: 'section-title' }, 'I tuoi tentativi'), h('div', { class: 'list' }, hist.slice(-5).reverse().map((r) => h('div', { class: 'li' },
      h('span', { class: 'status-ic ' + (r.pass ? 'consolidata' : '') }, r.pass ? '✓' : '✗'),
      h('div', { class: 'grow' }, h('div', { class: 't small' }, `${fmtDate(r.at)} · ${r.pass ? '合格 superato (indicativo)' : '不合格 non superato (indicativo)'} · ${r.total ?? '–'}/180`), h('div', { class: 's' }, (r.groups || []).map((g) => `${g.label}: ${g.points}/${g.max}`).join(' · ')))))));
  }

  const area = h('div', {});
  view.append(area);
  area.append(h('div', { class: 'notice' }, 'L\'esercitazione contiene alcune domande per ogni sezione (l\'esame vero ne ha molte di più). Il JLPT non ha prove di scrittura né di parlato: si risponde solo a scelta multipla. Il punteggio è convertito in modo proporzionale ed è solo indicativo.'),
    h('button', { class: 'btn primary block', style: { marginTop: '10px' }, onclick: () => run(area) }, icon('target'), 'Inizia la simulazione'));

  function run(root) {
    const scores = {};
    let k = 0;
    const p = lvl.practice;
    const next = () => { k++; step(); window.scrollTo({ top: root.offsetTop - 70, behavior: 'smooth' }); };
    const header = (part) => h('div', { class: 'row between', style: { margin: '6px 0 10px' } }, h('h2', { style: { margin: 0 }, lang: 'ja' }, `${k + 1}/4 · ${PART_IT[part]}`), timer('⏱'));
    const mcs = (qs) => shuffle(qs, Math.random).map((q) => ({ type: 'mc', prompt: q.prompt, question: q.question || '', options: shuffle(q.options, Math.random), answer: q.answer, lang: q.lang || 'ja', itemKey: null, explain: q.explain || '' }));
    const nextBtn = (q, label = 'Sezione successiva') => q.append(h('button', { class: 'btn primary block', onclick: next }, label));

    function step() {
      root.innerHTML = '';
      const part = ORDER[k];
      if (!part) return results();
      root.append(header(part));
      if (part === 'vocab' || part === 'grammar') {
        const q = h('div', {});
        root.append(q);
        runExercises(q, ctx, mcs(p[part].questions), { src: `jlpt:${lvl.id}`, level: lvl.id, onFinish: ({ score }) => { scores[part] = score; nextBtn(q); } });
      } else if (part === 'reading') {
        root.append(h('div', { class: 'card' }, h('h3', { style: { marginTop: 0 }, lang: 'ja' }, p.reading.title), p.reading.text.map((l) => h('p', { class: 'es', lang: 'ja', style: { margin: '6px 0', fontSize: '18px' } }, l))));
        const q = h('div', {});
        root.append(q);
        runExercises(q, ctx, mcs(p.reading.questions), { src: `jlpt:${lvl.id}`, level: lvl.id, onFinish: ({ score }) => { scores.reading = score; nextBtn(q); } });
      } else if (part === 'listening') {
        let plays = 2;
        const left = h('span', { class: 'small muted' }, 'Ascolti disponibili: 2 (all\'esame vero il testo si ascolta una volta sola)');
        const playBtn = h('button', { class: 'btn primary', onclick: () => {
          if (plays <= 0) return;
          plays--;
          speak(p.listening.lines.map((l) => l.es).join(' 。 '));
          left.textContent = `Ascolti disponibili: ${plays}`;
          if (!plays) playBtn.disabled = true;
        } }, icon('play'), 'Ascolta');
        const transcript = h('div', { class: 'card', hidden: true }, h('h3', { style: { marginTop: 0 } }, 'Trascrizione'), p.listening.lines.map((l) => h('div', { style: { margin: '6px 0' } }, h('b', { lang: 'ja' }, l.who + '：'), h('span', { class: 'es', lang: 'ja' }, l.es))));
        root.append(h('div', { class: 'card' }, h('h3', { style: { marginTop: 0 }, lang: 'ja' }, p.listening.title), p.listening.situation ? h('p', { class: 'small' }, p.listening.situation) : null, h('div', { class: 'row wrap' }, playBtn, left), h('p', { class: 'tiny muted' }, 'Audio prodotto dalla sintesi vocale del dispositivo, con una sola voce.')));
        const q = h('div', {});
        root.append(q, transcript);
        runExercises(q, ctx, mcs(p.listening.questions), { src: `jlpt:${lvl.id}`, level: lvl.id, onFinish: ({ score }) => { scores.listening = score; transcript.hidden = false; nextBtn(q, 'Vedi il risultato'); } });
      }
    }

    function results() {
      const r = evaluate(lvl.id, scores);
      const rec = { at: Date.now(), scores, groups: r.groups.map((g) => ({ label: g.label, points: g.points, max: g.max, ok: g.ok })), total: r.total, pass: r.pass };
      state.deleSims[lvl.id] = { history: [...(state.deleSims[lvl.id]?.history || []), rec].slice(-20) };
      ctx.save();
      root.innerHTML = '';
      root.append(h('div', { class: 'card', style: { textAlign: 'center' } },
        h('h2', {}, r.pass ? '合格 · superato (indicativo)' : '不合格 · non superato (indicativo)'),
        h('div', { style: { fontSize: '36px', fontWeight: '700' } }, `${r.total}/180`),
        h('p', { class: 'small muted' }, `Soglia complessiva del JLPT ${lvl.id}: ${r.passMark} punti, e il minimo in ogni sezione di punteggio.`)),
        h('div', { class: 'list' }, r.groups.map((g) => h('div', { class: 'li' },
          h('div', { class: 'grow' }, h('div', { class: 't', lang: 'ja' }, `${g.label}: ${g.points}/${g.max}`), h('div', { class: 's' }, g.parts.map((pp) => `${PART_IT[pp]} ${Math.round((scores[pp] ?? 0) * 100)}%`).join(' · '))),
          h('span', { class: 'tag ' + (g.ok ? 'st-verificato' : 'st-non-verificato') }, g.ok ? `≥ ${g.min}` : `sotto ${g.min}`)))),
        h('p', { class: 'small muted' }, 'Il risultato è solo orientativo: le prove sono più brevi di quelle reali e il JLPT usa punteggi scalati.'),
        h('div', { class: 'row' }, h('a', { class: 'btn', href: `#/percorso/${lvl.id}` }, 'Torna al percorso'), h('a', { class: 'btn primary', href: '#/lacune' }, 'Le mie lacune')));
    }
    step();
  }
}
