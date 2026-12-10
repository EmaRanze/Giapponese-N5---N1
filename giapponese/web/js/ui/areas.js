/**
 * Aree tematiche del Plan Curricular (Nociones generales e específicas):
 * copertura del corso e conoscenza personale per area.
 */
import { h, icon, toast, dots, levelTag } from './dom.js';
import * as K from '../core/knowledge.js';
import { LEVELS } from '../core/content.js';
import { displayForm } from './wordview.js';

export function renderAreas(view, ctx, areaId) {
  const { state, content } = ctx;
  const pc = content.meta.pcic;
  if (!pc) throw new Error('Mappa dei temi non disponibile');
  const wordsOf = (id) => content.lexicon.filter((w) => (w.pcic || []).includes(id));

  if (!areaId) {
    ctx.setTitle('Temi (JLPT)', '#/archivio');
    view.append(h('div', { class: 'card small' },
      h('p', { style: { marginTop: 0 } }, 'Il lessico del corso è organizzato per temi della vita quotidiana e gruppi di parole (numeri, tempo, contatori…), come nelle risorse di studio per il JLPT. Il JLPT non pubblica liste ufficiali di vocaboli: temi, parole ed esempi sono una scelta editoriale originale.'),
      h('a', { href: pc.source, target: '_blank', rel: 'noopener' }, icon('ext'), ' Sito ufficiale del JLPT (online)')));
    const block = (title, list) => {
      view.append(h('div', { class: 'section-title' }, title), h('div', { class: 'list' }, list.map((a) => {
        const ws = wordsOf(a.id);
        const known = ws.filter((w) => K.itemLevel(state, w.key) >= 3).length;
        return h('a', { class: 'li', href: `#/aree/${a.id}` },
          h('div', { class: 'grow' }, h('div', { class: 't' }, a.it), h('div', { class: 's', lang: 'ja' }, a.es),
            h('div', { class: 'progress', style: { marginTop: '6px' } }, h('i', { style: { width: `${ws.length ? (known / ws.length) * 100 : 0}%` } }))),
          h('span', { class: 'small muted' }, `${known}/${ws.length}`));
      })));
    };
    block('Temi', pc.areas.filter((a) => a.group === 'tema'));
    block('Gruppi di parole', pc.areas.filter((a) => a.group === 'gruppo'));
    return;
  }

  const area = pc.areas.find((a) => a.id === areaId);
  if (!area) throw new Error('Area non trovata');
  ctx.setTitle(area.it, '#/aree');
  const ws = wordsOf(area.id);
  const basic = ws.filter((w) => w.level === 'N5' || w.level === 'N4');
  view.append(h('div', { class: 'card' }, h('div', { class: 'es', lang: 'ja', style: { fontWeight: 600 } }, area.es), h('p', { class: 'small muted' }, `${ws.length} voci nel corso`),
    h('button', { class: 'btn small', disabled: !basic.length, onclick: () => {
      basic.forEach((w, i) => K.addToMemory(state, w.key, { order: i, ctx: { src: 'area:' + area.id, text: area.es } }));
      ctx.save();
      toast(`${basic.length} parole N5–N4 nel ripasso.`);
    } }, icon('plus'), 'Aggiungi al ripasso le parole N5–N4')));
  for (const lv of LEVELS) {
    const list = ws.filter((w) => w.level === lv);
    if (!list.length) continue;
    view.append(h('div', { class: 'section-title' }, lv), h('div', { class: 'list' }, list.map((w) => h('a', { class: 'li', href: `#/elemento/${encodeURIComponent(w.key)}` },
      h('div', { class: 'grow' }, h('div', { class: 't', lang: 'ja' }, displayForm(w)), h('div', { class: 's' }, w.it.join(', '))), dots(K.itemLevel(state, w.key))))));
  }
}

export { levelTag };
