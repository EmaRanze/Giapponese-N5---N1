/**
 * Home / Dashboard: livello, completamento, statistiche, grafici, lacune.
 */
import { h, svg, icon, fmtMinutes, levelTag } from './dom.js';
import * as K from '../core/knowledge.js';

function ring(p) {
  const r = 34;
  const c = 2 * Math.PI * r;
  return svg('svg', { viewBox: '0 0 84 84', class: 'ring', role: 'img', 'aria-label': `Completamento ${Math.round(p * 100)}%` },
    svg('circle', { cx: 42, cy: 42, r, fill: 'none', stroke: 'var(--surface-2)', 'stroke-width': 9 }),
    svg('circle', { cx: 42, cy: 42, r, fill: 'none', stroke: 'var(--primary)', 'stroke-width': 9, 'stroke-linecap': 'round', 'stroke-dasharray': `${c * p} ${c}`, transform: 'rotate(-90 42 42)' }),
    svg('text', { x: 42, y: 47, 'text-anchor': 'middle', 'font-size': 17, 'font-weight': 700, fill: 'var(--text)' }, `${Math.round(p * 100)}%`));
}

export function barChart(data, { valueKey = 'reviews', label = (d) => d.day.slice(8), height = 140 } = {}) {
  const W = 340;
  const H = height;
  const pad = 22;
  const max = Math.max(1, ...data.map((d) => d[valueKey]));
  const bw = (W - pad * 2) / data.length;
  const s = svg('svg', { viewBox: `0 0 ${W} ${H}`, class: 'chart', role: 'img', 'aria-label': 'Ripassi degli ultimi 7 giorni' });
  data.forEach((d, i) => {
    const v = d[valueKey];
    const bh = ((H - pad * 2) * v) / max;
    const x = pad + i * bw + bw * 0.18;
    const y = H - pad - bh;
    s.append(svg('rect', { x, y, width: bw * 0.64, height: Math.max(bh, v ? 2 : 0), rx: 4, fill: i === data.length - 1 ? 'var(--primary)' : 'var(--primary-soft)', stroke: 'var(--primary)', 'stroke-width': i === data.length - 1 ? 0 : 1 }));
    if (v) s.append(svg('text', { x: x + bw * 0.32, y: y - 4, 'text-anchor': 'middle' }, String(v)));
    s.append(svg('text', { x: x + bw * 0.32, y: H - 6, 'text-anchor': 'middle' }, label(d)));
  });
  return s;
}

export function lineChart(data, { valueKey = 'count', height = 140 } = {}) {
  const W = 340;
  const H = height;
  const pad = 24;
  const max = Math.max(1, ...data.map((d) => d[valueKey]));
  const pts = data.map((d, i) => [pad + (i * (W - pad * 2)) / Math.max(1, data.length - 1), H - pad - ((H - pad * 2) * d[valueKey]) / max]);
  const s = svg('svg', { viewBox: `0 0 ${W} ${H}`, class: 'chart', role: 'img', 'aria-label': 'Parole in memoria negli ultimi 30 giorni' });
  s.append(svg('line', { x1: pad, y1: H - pad, x2: W - pad, y2: H - pad, stroke: 'var(--border)' }));
  s.append(svg('path', { d: `M${pts.map((p) => p.join(',')).join(' L')} L${W - pad},${H - pad} L${pad},${H - pad} Z`, fill: 'var(--primary-soft)', opacity: 0.7 }));
  s.append(svg('polyline', { points: pts.map((p) => p.join(',')).join(' '), fill: 'none', stroke: 'var(--primary)', 'stroke-width': 2.5, 'stroke-linejoin': 'round' }));
  s.append(svg('text', { x: pad, y: 14 }, `max ${max}`));
  s.append(svg('text', { x: pad, y: H - 6 }, data[0].day.slice(5)));
  s.append(svg('text', { x: W - pad, y: H - 6, 'text-anchor': 'end' }, 'oggi'));
  return s;
}

export function renderHome(view, ctx) {
  const { state, content } = ctx;
  ctx.setTitle('¡Hola!');
  const st = K.dashboardStats(state, content);
  const lp = st.level.detail || K.levelProgress(state, content, st.level.id);
  const nextLesson = content.lessonList().find((l) => !state.lessons[l.id]?.completedAt);
  const reviewsToday = st.today.reviews || 0;

  view.append(h('div', { class: 'card' },
    h('div', { class: 'level-hero' }, ring(st.level.progress),
      h('div', { class: 'grow' },
        h('div', { class: 'small muted' }, 'Livello attuale (JLPT)'),
        h('div', { style: { fontSize: '26px', fontWeight: '700' } }, st.level.id),
        h('div', { class: 'small muted' }, `Lessico consolidato ${Math.round(lp.vocab * 100)}% · test ${Math.round(lp.tests * 100)}% · lezioni ${Math.round(lp.lessons * 100)}%`))),
    h('div', { class: 'row', style: { marginTop: '14px', gap: '8px' } },
      h('a', { class: 'btn primary grow', href: '#/ripasso' }, icon('cards'), st.due ? `Ripassa (${st.due})` : 'Ripasso'),
      nextLesson ? h('a', { class: 'btn grow', href: `#/lezione/${nextLesson.id}` }, icon('path'), 'Continua') : null)));

  view.append(h('div', { class: 'grid3' },
    tile(st.known, 'parole conosciute'),
    tile(st.learning, 'in apprendimento'),
    tile(st.due, 'da ripassare'),
    tile(`${st.elemsKnown}/${st.elemsTotal}`, 'radici e affissi'),
    tile(reviewsToday, 'ripassi oggi'),
    tile(fmtMinutes(st.today.studyMs || 0), 'studio oggi')));

  view.append(h('div', { class: 'card', style: { marginTop: '12px' } },
    h('div', { class: 'row between' }, h('h2', { style: { margin: 0 } }, 'Serie'), h('span', { style: { fontSize: '22px', fontWeight: '700' } }, `${st.streak} ${st.streak === 1 ? 'giorno' : 'giorni'}`)),
    h('p', { class: 'small muted', style: { margin: '4px 0 10px' } }, reviewsToday ? 'Hai già studiato oggi. がんばって!' : 'Fai almeno un ripasso oggi per mantenere la serie.'),
    h('div', { class: 'small muted' }, 'Progressi settimanali (risposte al giorno)'),
    barChart(st.week)));

  view.append(h('div', { class: 'card' }, h('h2', {}, 'Evoluzione della memoria'), h('div', { class: 'small muted' }, 'Parole ed espressioni in memoria, ultimi 30 giorni'), lineChart(K.growthSeries(state, 30))));

  const g = K.gaps(state, content);
  const gapCount = g.forgotten.length + g.confused.length + g.sounds.length + g.grammar.length;
  view.append(h('a', { class: 'card li', href: '#/lacune', style: { display: 'flex', borderRadius: 'var(--radius)' } },
    icon('target'),
    h('div', { class: 'grow' }, h('div', { class: 't' }, 'Le mie lacune'), h('div', { class: 's' }, gapCount ? `${g.forgotten.length} parole dimenticate spesso · ${g.sounds.length} suoni confusi · ${g.grammar.length} punti di grammatica deboli` : 'Nessuna lacuna rilevata finora.'))));

  view.append(h('p', { class: 'tiny muted', style: { textAlign: 'center' } }, `Percorso basato su ${content.meta.curriculum?.name || ''}. Contenuti originali, non ufficiali.`));
}

function tile(v, l) {
  return h('div', { class: 'tile' }, h('div', { class: 'v' }, String(v)), h('div', { class: 'l' }, l));
}

export { levelTag };
