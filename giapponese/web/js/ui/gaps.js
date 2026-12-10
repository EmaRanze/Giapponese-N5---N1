/**
 * "Le mie lacune": parole dimenticate, confuse, errori ricorrenti,
 * grammatica debole, kana, letture e particelle confusi. Avvia ripassi mirati.
 */
import { h, icon } from './dom.js';
import * as K from '../core/knowledge.js';
import { ERROR_LABELS } from '../core/checker.js';
import { SOUND_PAIRS } from '../core/phonology.js';
import { letter, particle, reading, listen, form, shuffle } from '../core/exercises.js';
import { runExercises } from './player.js';

export function renderGaps(view, ctx) {
  const { state, content } = ctx;
  ctx.setTitle('Le mie lacune', '#/home');
  const g = K.gaps(state, content);
  const empty = !g.forgotten.length && !g.confused.length && !g.errors.length && !g.grammar.length && !g.sounds.length;
  const area = h('div', {});
  const sessionCards = K.gapSessionCards(state, content);
  view.append(h('div', { class: 'card' },
    h('p', { class: 'small muted', style: { marginTop: 0 } }, 'Calcolate dalle tue risposte nei ripassi, negli esercizi e nei test.'),
    h('a', { class: 'btn primary block' + (sessionCards.length ? '' : ' disabled'), href: sessionCards.length ? '#/ripasso/lacune' : undefined, 'aria-disabled': String(!sessionCards.length) }, icon('target'), `Ripasso mirato (${sessionCards.length} carte)`),
    g.sounds.length ? h('button', { class: 'btn block', style: { marginTop: '8px' }, onclick: () => soundDrill(g, ctx, area) }, 'Esercizi su kana, letture e particelle') : null));
  view.append(area);
  if (empty) { view.append(h('div', { class: 'empty' }, 'Ancora nessuna lacuna: continua a studiare e qui compariranno i punti deboli.')); return; }

  const section = (title, items) => { if (items.length) view.append(h('div', { class: 'section-title' }, title), h('div', { class: 'list' }, items)); };
  section('Parole dimenticate frequentemente', g.forgotten.map((f) => h('a', { class: 'li', href: `#/elemento/${encodeURIComponent(f.key)}` }, h('div', { class: 'grow' }, h('div', { class: 't', lang: 'ja' }, content.label(f.key)), h('div', { class: 's' }, `${content.meaning(f.key)} · dimenticata ${f.lapses} volte, ${f.wrong} errori`)))));
  section('Parole confuse tra loro', g.confused.map((c) => h('div', { class: 'li' }, h('div', { class: 'grow', lang: 'ja' }, c.keys.map((k, i) => [i ? ' ↔ ' : '', h('a', { href: `#/elemento/${encodeURIComponent(k)}` }, content.label(k))])), h('span', { class: 'tag' }, `${c.n}×`))));
  section('Errori ricorrenti', g.errors.map((e) => h('div', { class: 'li' }, h('div', { class: 'grow' }, ERROR_LABELS[e.type] || e.type), h('span', { class: 'tag' }, `${e.n}×`))));
  section('Grammatica ancora debole', g.grammar.map((x) => h('a', { class: 'li', href: `#/elemento/${encodeURIComponent(x.key)}` }, h('div', { class: 'grow' }, h('div', { class: 't' }, content.label(x.key)), h('div', { class: 's' }, `${Math.round(x.acc * 100)}% di risposte corrette su ${x.n}`)))));
  section('Kana, letture e particelle confusi', g.sounds.map((s) => {
    const info = SOUND_PAIRS.find((p) => p.id === s.pair);
    return h('div', { class: 'li' }, h('div', { class: 'grow' }, h('div', { class: 't', lang: 'ja' }, s.pair), h('div', { class: 's', style: { whiteSpace: 'normal' } }, info ? info.note : '')), h('span', { class: 'tag' }, `${s.n}×`));
  }));
}

/** Esercizi generati sui suoni/accenti più confusi, con parole della memoria o del livello. */
function soundDrill(g, ctx, area) {
  const { state, content } = ctx;
  const pairs = new Set(g.sounds.slice(0, 3).map((s) => s.pair));
  const pool = content.lexicon.filter((w) => w.type === 'word' && (state.items[w.key]?.inMemory || w.level === 'N5'));
  const r = Math.random;
  const exs = [];
  for (const w of shuffle(pool, r)) {
    if (exs.length >= 12) break;
    let e = null;
    if (pairs.has('particella-errata') && exs.filter((x) => x.type === 'particle').length < 5) e = particle(w, r);
    if (!e && ['dakuten', 'handakuten', 'sokuon', 'chouon', 'youon', 'lettura'].some((p) => pairs.has(p))) e = r() < 0.5 ? reading(content, w, r) : listen(content, w, r);
    if (!e && pairs.has('forma')) e = form(w, r);
    if (!e) { const l = letter(w, r); if (l && pairs.has(l.pair)) e = l; }
    if (e) exs.push(e);
  }
  area.innerHTML = '';
  runExercises(area, ctx, exs, { src: 'lacune' });
  area.scrollIntoView({ behavior: 'smooth' });
}
