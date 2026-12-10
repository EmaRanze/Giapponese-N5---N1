/**
 * Archivio personale / Memoria: elenco di tutti gli elementi conosciuti o incontrati,
 * scheda dettagliata con statistiche, contesti, relazioni e mappa.
 */
import { h, svg, icon, toast, levelTag, statusTag, dots, fmtDate, fmtRelative } from './dom.js';
import { speak } from './audio.js';
import * as K from '../core/knowledge.js';
import { toHiragana, romajiToKana } from '../core/phonology.js';
import { wordDetails } from './wordview.js';
import { aiAvailable, moreExamples } from '../core/ai.js';

const FILTERS = [
  ['tutto', 'Tutto'], ['word', 'Parole'], ['expression', 'Espressioni'], ['root', 'Radici'], ['affix', 'Affissi'], ['grapheme', 'Lettere e suoni'], ['grammar', 'Grammatica']
];
const KIND_IT = { word: 'parola', expression: 'espressione', root: 'radice', affix: 'affisso', grapheme: 'lettera/suono', grammar: 'grammatica' };

export function renderArchive(view, ctx) {
  const { state, content } = ctx;
  ctx.setTitle('Memoria personale');
  let filter = state.settings.archiveFilter || 'tutto';
  let sort = 'recenti';
  let q = '';
  let scope = 'mie';
  const listBox = h('div', {});
  const search = h('input', { type: 'search', placeholder: 'Cerca in giapponese (anche romaji) o in italiano…', 'aria-label': 'Cerca', lang: 'ja', oninput: (e) => { q = e.target.value.trim().toLowerCase(); draw(); } });

  const counts = () => {
    const items = Object.values(state.items);
    return {
      words: items.filter((i) => (i.type === 'word' || i.type === 'expression') && i.inMemory).length,
      elems: items.filter((i) => ['root', 'affix', 'grapheme'].includes(i.type) && (i.correct + i.wrong + i.indirect.exposures) > 0).length
    };
  };
  const c = counts();
  view.append(h('div', { class: 'card' },
    h('div', { class: 'grid2' },
      h('div', { class: 'tile' }, h('div', { class: 'v' }, c.words), h('div', { class: 'l' }, 'parole ed espressioni in memoria')),
      h('div', { class: 'tile' }, h('div', { class: 'v' }, c.elems), h('div', { class: 'l' }, 'radici, affissi e suoni incontrati'))),
    h('div', { style: { marginTop: '12px' } }, search),
    h('div', { class: 'chips', style: { marginTop: '10px' } }, h('button', { class: 'chip on', onclick: (e) => { scope = scope === 'mie' ? 'tutte' : 'mie'; e.target.textContent = scope === 'mie' ? 'Solo la mia memoria' : 'Tutto il corso'; draw(); } }, 'Solo la mia memoria'),
      h('select', { 'aria-label': 'Ordina', style: { width: 'auto', minHeight: '34px', padding: '4px 8px' }, onchange: (e) => { sort = e.target.value; draw(); } },
        h('option', { value: 'recenti' }, 'Più recenti'), h('option', { value: 'ripasso' }, 'Prossimo ripasso'), h('option', { value: 'errori' }, 'Più errori'), h('option', { value: 'alfa' }, 'Alfabetico'))),
    h('div', { class: 'chips', style: { marginTop: '8px' } }, FILTERS.map(([k, l]) => h('button', { class: 'chip' + (k === filter ? ' on' : ''), onclick: (e) => { filter = k; state.settings.archiveFilter = k; e.target.parentElement.querySelectorAll('.chip').forEach((x) => x.classList.toggle('on', x === e.target)); draw(); } }, l))),
    h('div', { class: 'row wrap', style: { marginTop: '10px' } }, h('a', { class: 'btn small', href: '#/lacune' }, icon('target'), 'Le mie lacune'), h('a', { class: 'btn small', href: '#/aree' }, icon('book'), 'Temi (JLPT)'))));
  view.append(listBox);

  function rows() {
    let keys;
    if (scope === 'mie') {
      keys = Object.values(state.items).filter((i) => i.inMemory || i.correct + i.wrong > 0 || (i.indirect && i.indirect.exposures > 0) || i.exposures > 0).map((i) => i.key);
    } else {
      keys = [...content.byKey.keys()];
    }
    keys = keys.filter((k) => content.get(k));
    if (filter !== 'tutto') keys = keys.filter((k) => content.get(k).kind === filter);
    if (q) { const qk = toHiragana(/[a-z]/.test(q) ? romajiToKana(q) : q); keys = keys.filter((k) => content.label(k).toLowerCase().includes(q) || content.meaning(k).toLowerCase().includes(q) || (qk && toHiragana(content.get(k)?.data?.kana || '').includes(qk))); }
    const nextDue = (k) => Math.min(...K.cardIdsFor(k).map((id) => state.cards[id]?.due ?? Infinity));
    const sorters = {
      recenti: (a, b) => (state.items[b]?.lastReview || state.items[b]?.firstSeen || 0) - (state.items[a]?.lastReview || state.items[a]?.firstSeen || 0),
      ripasso: (a, b) => nextDue(a) - nextDue(b),
      errori: (a, b) => (state.items[b]?.wrong || 0) - (state.items[a]?.wrong || 0),
      alfa: (a, b) => content.label(a).localeCompare(content.label(b), 'ja')
    };
    return keys.sort(sorters[sort]);
  }

  function draw() {
    listBox.innerHTML = '';
    const ks = rows();
    if (!ks.length) {
      listBox.append(h('div', { class: 'empty' }, scope === 'mie' ? 'Ancora niente qui. Aggiungi parole dalle lezioni o dalle storie.' : 'Nessun risultato.'));
      return;
    }
    const shown = ks.slice(0, 300);
    listBox.append(h('div', { class: 'list' }, shown.map((k) => {
      const e = content.get(k);
      const lvl = K.itemLevel(state, k);
      const nd = Math.min(...K.cardIdsFor(k).map((id) => state.cards[id]?.due ?? Infinity));
      return h('a', { class: 'li', href: `#/elemento/${encodeURIComponent(k)}` },
        h('div', { class: 'grow' },
          h('div', { class: 't', lang: 'ja' }, content.label(k), ' ', h('span', { class: 'tag' }, KIND_IT[e.kind])),
          h('div', { class: 's' }, content.meaning(k), Number.isFinite(nd) ? ` · ${fmtRelative(nd)}` : '')),
        dots(lvl));
    })));
    if (ks.length > shown.length) listBox.append(h('p', { class: 'small muted' }, `Mostrati ${shown.length} di ${ks.length}. Usa la ricerca per restringere.`));
  }
  draw();
}

/** Mappa delle relazioni: elemento al centro, collegamenti attorno. */
function relationMap(ctx, key) {
  const { state, content } = ctx;
  const comps = content.componentsOf(key);
  const derived = content.derivedFrom(key);
  const siblings = [];
  // per una parola: altre parole con la stessa radice
  const root = comps.find((c) => c.startsWith('r:'));
  if (root) for (const k of content.derivedFrom(root)) if (k !== key && !siblings.includes(k)) siblings.push(k);
  const nodes = [...comps, ...derived, ...siblings].slice(0, 14);
  if (!nodes.length) return null;
  const W = 340;
  const H = 300;
  const cx = W / 2;
  const cy = H / 2;
  const R = 112;
  const color = (k) => {
    const st = K.recognitionStatus(state, k);
    return st === 'known' ? 'var(--known)' : st === 'learning' ? 'var(--learning)' : st === 'unknown' ? 'var(--unknown)' : 'var(--border)';
  };
  const s = svg('svg', { viewBox: `0 0 ${W} ${H}`, class: 'map', role: 'img', 'aria-label': 'Mappa delle relazioni' });
  nodes.forEach((k, i) => {
    const a = (i / nodes.length) * Math.PI * 2 - Math.PI / 2;
    const x = cx + Math.cos(a) * R;
    const y = cy + Math.sin(a) * R;
    const isComp = comps.includes(k);
    s.append(svg('line', { x1: cx, y1: cy, x2: x, y2: y, stroke: 'var(--border)', 'stroke-width': isComp ? 2 : 1, 'stroke-dasharray': isComp ? '' : '4 3' }));
    const g = svg('g', { class: 'node', onclick: () => ctx.go(`#/elemento/${encodeURIComponent(k)}`) });
    g.append(svg('circle', { cx: x, cy: y, r: 7, fill: color(k), stroke: 'var(--surface)', 'stroke-width': 2 }));
    const label = content.label(k);
    g.append(svg('text', { x, y: y + (y > cy ? 20 : -12), 'text-anchor': 'middle' }, label.length > 16 ? label.slice(0, 15) + '…' : label));
    s.append(g);
  });
  s.append(svg('circle', { cx, cy, r: 30, fill: 'var(--primary-soft)', stroke: 'var(--primary)', 'stroke-width': 2 }));
  const lbl = content.label(key);
  s.append(svg('text', { x: cx, y: cy + 4, 'text-anchor': 'middle', 'font-weight': '700' }, lbl.length > 12 ? lbl.slice(0, 11) + '…' : lbl));
  return h('div', {}, s, h('p', { class: 'tiny muted' }, 'Linea continua: componenti (radice, affissi, suoni, grammatica). Tratteggio: parole derivate o della stessa famiglia. Colore: verde consolidata, giallo in apprendimento, rosso sconosciuta, grigio non valutata.'));
}

export function renderItem(view, ctx, key) {
  const { state, content } = ctx;
  const e = content.get(key);
  if (!e) throw new Error('Elemento non trovato: ' + key);
  const d = e.data;
  ctx.setTitle(content.label(key), true);
  const it = state.items[key];
  const isWord = e.kind === 'word' || e.kind === 'expression';

  const top = h('div', { class: 'card' });
  if (isWord) top.append(wordDetails(d, ctx));
  else {
    top.append(h('div', { class: 'row' }, h('div', { class: 'grow' }, h('div', { class: 'es', lang: 'ja', style: { fontSize: '28px', fontWeight: '700' } }, content.label(key)), h('div', { class: 'row wrap small' }, h('span', { class: 'tag' }, KIND_IT[e.kind]), d.level ? levelTag(d.level) : null, statusTag(d.status), d.ipa ? h('span', { class: 'ipa' }, d.ipa) : null)),
      d.examples ? h('button', { class: 'icon-btn', 'aria-label': 'Ascolta gli esempi', onclick: () => speak(d.examples.join(', ')) }, icon('play')) : null));
    top.append(h('p', { style: { fontSize: '19px' } }, d.meaning || d.summary || ''));
    if (d.explain) top.append(h('p', {}, d.explain));
    if (d.examples) top.append(h('p', { class: 'es', lang: 'ja' }, d.examples.join(' · ')));
    if (e.kind === 'grammar') for (const p of d.explanation) top.append(h('p', {}, p));
  }
  view.append(top);

  // azioni
  const inMem = it?.inMemory;
  view.append(h('div', { class: 'row wrap', style: { marginBottom: '12px' } },
    !inMem ? h('button', { class: 'btn primary small', onclick: () => { K.addToMemory(state, key, { ctx: { src: 'archivio', text: '' } }); ctx.save(); toast('Aggiunto al ripasso.'); ctx.go(location.hash); } }, icon('plus'), 'Aggiungi al ripasso')
      : h('button', { class: 'btn small', onclick: () => { if (confirm('Rimuovere dal ripasso? Le statistiche restano.')) { K.removeFromMemory(state, key); ctx.save(); ctx.go(location.hash); } } }, 'Rimuovi dal ripasso'),
    isWord && K.recognitionStatus(state, key) !== 'known' ? h('button', { class: 'btn small', onclick: () => { K.addToMemory(state, key, { known: true }); ctx.save(); toast('Segnata come conosciuta.'); ctx.go(location.hash); } }, 'La conosco già') : null,
    isWord ? h('a', { class: 'btn small', href: `https://jisho.org/search/${encodeURIComponent(d.es)}`, target: '_blank', rel: 'noopener' }, icon('ext'), 'Cerca su Jisho (online)') : null));

  // statistiche
  const lvl = K.itemLevel(state, key);
  const cards = K.cardIdsFor(key).map((id) => state.cards[id]).filter(Boolean);
  const next = cards.length ? Math.min(...cards.map((c) => c.due)) : null;
  const avg = it && it.timed ? (it.totalMs / it.timed / 1000).toFixed(1) + ' s' : '—';
  view.append(h('div', { class: 'section-title' }, isWord ? 'La tua conoscenza della parola' : 'La tua conoscenza dell\'elemento'));
  view.append(h('div', { class: 'card' },
    h('div', { class: 'row between' }, h('span', {}, 'Consolidamento'), dots(lvl)),
    h('table', { class: 'detail-table' },
      h('tr', {}, h('th', {}, 'Primo incontro'), h('td', {}, fmtDate(it?.firstSeen))),
      h('tr', {}, h('th', {}, 'Esposizioni'), h('td', {}, it?.exposures || 0)),
      h('tr', {}, h('th', {}, 'Risposte corrette'), h('td', {}, it?.correct || 0)),
      h('tr', {}, h('th', {}, 'Risposte errate'), h('td', {}, it?.wrong || 0)),
      h('tr', {}, h('th', {}, 'Ultima revisione'), h('td', {}, fmtDate(it?.lastReview))),
      h('tr', {}, h('th', {}, 'Prossima revisione'), h('td', {}, next ? `${fmtDate(next)} (${fmtRelative(next)})` : 'non in ripasso')),
      h('tr', {}, h('th', {}, 'Tempo medio di risposta'), h('td', {}, avg)),
      cards.map((c) => h('tr', {}, h('th', {}, c.id.endsWith('|prod') ? 'Carta italiano → giapponese' : 'Carta riconoscimento'), h('td', {}, `${c.state} · intervallo ${c.interval} g · facilità ${c.ease.toFixed(2)} · errori ${c.lapses}`)))),
    !isWord && it ? h('p', { class: 'small muted' }, `Conoscenza indiretta (da parole che lo contengono): ${it.indirect.correct} corrette, ${it.indirect.wrong} errate in ${it.indirect.words.length} parole diverse. È tenuta separata dalla conoscenza diretta dell'elemento.`) : null,
    it && Object.keys(it.errors).length ? h('p', { class: 'small' }, 'Errori ricorrenti: ', Object.entries(it.errors).map(([t, n]) => `${t} (${n})`).join(', ')) : null));

  // contesti
  if (it?.contexts?.length) {
    view.append(h('div', { class: 'section-title' }, 'Dove l\'hai incontrato'));
    view.append(h('div', { class: 'list' }, it.contexts.filter((c) => c.text || c.src).slice(0, 12).map((c) => {
      const [kind, id] = (c.src || '').split(':');
      const label = kind === 'story' ? `Storia: ${content.storyById.get(id)?.title || id}` : kind === 'lesson' ? `Lezione: ${content.lessons.get(id)?.title || id}` : kind === 'test' ? 'Test di unità' : kind === 'flashcard' ? 'Ripasso' : c.src;
      const href = kind === 'story' ? `#/storie/${id}` : kind === 'lesson' ? `#/lezione/${id}` : null;
      return h(href ? 'a' : 'div', { class: 'li', href },
        h('div', { class: 'grow' }, h('div', { class: 't small' }, label, c.n > 1 ? ` · ${c.n} volte` : ''), c.text && kind !== 'flashcard' ? h('div', { class: 's es', lang: 'ja' }, c.text) : null, h('div', { class: 'tiny muted' }, fmtDate(c.at))));
    })));
  }

  // relazioni
  const comps = content.componentsOf(key);
  const derived = content.derivedFrom(key);
  if (comps.length) {
    view.append(h('div', { class: 'section-title' }, 'Componenti'));
    view.append(h('div', { class: 'chips', style: { flexWrap: 'wrap' } }, comps.map((k) => h('a', { class: 'chip', href: `#/elemento/${encodeURIComponent(k)}` }, content.label(k), ' · ', KIND_IT[content.get(k).kind]))));
  }
  if (derived.length) {
    view.append(h('div', { class: 'section-title' }, `Parole che lo usano (${derived.length})`));
    view.append(h('div', { class: 'list' }, derived.slice(0, 40).map((k) => h('a', { class: 'li', href: `#/elemento/${encodeURIComponent(k)}` }, h('div', { class: 'grow' }, h('div', { class: 't', lang: 'ja' }, content.label(k)), h('div', { class: 's' }, content.meaning(k))), dots(K.itemLevel(state, k))))));
  }
  const map = relationMap(ctx, key);
  if (map) view.append(h('div', { class: 'section-title' }, 'Mappa delle relazioni'), h('div', { class: 'card' }, map));

  // stato del contenuto + revisione
  view.append(h('div', { class: 'section-title' }, 'Controllo qualità del contenuto'));
  const rev = state.contentReviews[key];
  const qa = h('div', { class: 'card small' },
    h('div', { class: 'row wrap' }, statusTag(d.status), rev ? h('span', { class: 'tag st-verificato' }, `Verificato localmente da ${rev.reviewer}`) : null),
    h('p', { class: 'muted' }, d.status === 'verificato' ? `Revisionato da ${d.review?.reviewer} il ${d.review?.date} (fonte: ${d.review?.source}).` : 'Contenuto originale che ha superato i controlli automatici dei 6 agenti di verifica, ma non ancora la revisione di una persona con fonte linguistica. Non è un contenuto ufficiale.'),
    (d.qa || []).length ? h('ul', { class: 'qa-notes' }, d.qa.map((n) => h('li', {}, n))) : null);
  if (state.settings.reviewerName && !rev) {
    const src = h('input', { type: 'text', placeholder: 'Fonte consultata (es. dizionario Daijirin)', 'aria-label': 'Fonte' });
    qa.append(h('hr'), h('div', { class: 'stack' }, h('div', {}, 'Modalità revisore'), src, h('button', { class: 'btn small', onclick: () => {
      if (!src.value.trim()) { toast('Indica la fonte consultata.'); return; }
      state.contentReviews[key] = { status: 'verificato', reviewer: state.settings.reviewerName, date: new Date().toISOString().slice(0, 10), source: src.value.trim() };
      ctx.save();
      toast('Revisione registrata (esportabile dalle Impostazioni).');
      ctx.go(location.hash);
    } }, icon('check'), 'Segna come verificato')));
  }
  view.append(qa);

  if (isWord && aiAvailable(state.settings)) {
    const out = h('div', {});
    view.append(h('button', { class: 'btn small', onclick: async (ev) => {
      ev.target.disabled = true;
      out.textContent = 'Generazione in corso…';
      try {
        const t = await moreExamples(state.settings, { word: d.es, meaning: d.it[0], level: d.level });
        out.innerHTML = '';
        out.append(h('span', { class: 'tag ai' }, 'Generato da AI — non verificato'), h('div', { class: 'ai-out', lang: 'ja' }, t));
      } catch (err) { out.textContent = String(err.message || err); }
    } }, icon('spark'), 'Altri esempi con AI (online)'), out);
  }
}
