/**
 * Scheda di una parola/espressione giapponese: grafia con furigana, lettura in kana e romaji,
 * more, kanji che la compongono, traduzione, esempio, note di pronuncia, forme e coniugazione, tema JLPT.
 */
import { h, icon, levelTag, statusTag } from './dom.js';
import { speak } from './audio.js';
import { soundNotes, moraDisplay, kanaToRomaji, toHiragana, isKanji, stressDisplay } from '../core/phonology.js';
import { conjugate, VERB_CLASS_IT } from '../core/conjugate.js';

const POS_IT = { sust: 'sostantivo', verbo: 'verbo', agg: 'aggettivo', avv: 'avverbio', pron: 'pronome', cong: 'congiunzione', num: 'numero', cont: 'contatore', inter: 'interiezione', expr: 'espressione', part: 'particella', suff: 'suffisso', pref: 'prefisso' };

export function displayForm(w) {
  return w.ruby || w.es;
}

/** Lettura divisa in more: き·ょ·う → "きょ·う". */
export function stressNode(word) {
  return h('span', { class: 'stress-word', lang: 'ja' }, moraDisplay(toHiragana(word)));
}

export function romajiOfWord(w) {
  return w.romaji || kanaToRomaji(w.kana || w.es, { macron: true });
}

export function conjugationTable(w) {
  let c;
  try { c = conjugate(w.es, { vc: w.vc, kana: w.kana }); } catch { return null; }
  const table = h('table', { class: 'detail-table' });
  for (const [k, label] of c.list) {
    const f = c.forms[k];
    if (!f) continue;
    table.append(h('tr', {}, h('th', {}, label), h('td', { lang: 'ja' }, h('b', {}, f.w), f.r !== f.w ? h('div', { class: 'tiny muted' }, f.r) : null)));
  }
  return h('div', {}, table, h('p', { class: 'small muted' }, VERB_CLASS_IT[w.vc] || ''));
}

/** Forme principali: 食べる – 食べます – 食べて – 食べない. */
export function principalParts(w) {
  try {
    const c = conjugate(w.es, { vc: w.vc, kana: w.kana });
    if (w.vc === 'i' || w.vc === 'na') return `${c.forms.dict.w} – ${c.forms.neg.w} – ${c.forms.past.w}`;
    return `${w.es} – ${c.forms.masu.w} – ${c.forms.te.w} – ${c.forms.nai.w}`;
  } catch { return ''; }
}

export function wordDetails(w, ctx, { showMeaning = true, compact = false } = {}) {
  const s = ctx.state.settings;
  const box = h('div', { class: 'stack' });
  box.append(h('div', { class: 'row' },
    h('div', { class: 'grow' }, h('div', { lang: 'ja', style: { fontSize: '30px', fontWeight: '700' } }, displayForm(w))),
    h('button', { class: 'icon-btn', 'aria-label': 'Ascolta la pronuncia', onclick: () => speak(w.es) }, icon('play'))));
  box.append(h('div', { class: 'row wrap small' }, levelTag(w.level), statusTag(w.status), h('span', { class: 'muted' }, POS_IT[w.pos] || w.pos, w.vc ? ' · ' + (VERB_CLASS_IT[w.vc] || w.vc) : '')));
  box.append(h('div', { class: 'row wrap' },
    h('span', { class: 'small muted' }, 'Lettura:'), h('b', { lang: 'ja' }, toHiragana(w.kana || w.es)),
    h('span', { class: 'small muted' }, '· romaji:'), h('span', { class: 'romaji-inline' }, romajiOfWord(w))));
  if (!w.es.includes(' ')) box.append(h('div', { class: 'row wrap' }, h('span', { class: 'small muted' }, 'More:'), stressNode(w.kana || w.es)));
  if (w.vc) box.append(h('div', { lang: 'ja', class: 'small' }, 'Forme principali: ', h('b', {}, principalParts(w))));
  if (showMeaning) box.append(h('div', { style: { fontSize: '20px' } }, w.it.join(', ')));
  // kanji della parola
  const kanji = [...new Set([...w.es])].filter(isKanji).map((k) => ctx.content.get('r:' + k)?.data).filter(Boolean);
  if (kanji.length) {
    box.append(h('div', { class: 'chips', style: { flexWrap: 'wrap' } }, h('span', { class: 'small muted' }, 'Kanji:'),
      kanji.map((k) => h('a', { class: 'chip', href: `#/elemento/${encodeURIComponent('r:' + k.id)}` }, h('b', { lang: 'ja' }, k.id), ' ', k.meaning))));
  }
  if (w.ex) {
    box.append(h('div', { class: 'card', style: { margin: '6px 0 0', padding: '12px' } },
      h('div', { class: 'row' }, h('div', { class: 'grow es', lang: 'ja' }, w.ex.es), h('button', { class: 'icon-btn', 'aria-label': 'Ascolta l\'esempio', onclick: () => speak(w.ex.es) }, icon('play'))),
      h('div', { class: 'small muted' }, w.ex.it)));
  }
  if (w.note) box.append(h('div', { class: 'notice small' }, w.note));
  if (s.showIpa !== false && !compact) {
    const notes = soundNotes(w.kana || w.es, w.es);
    if (notes.length) box.append(h('details', {}, h('summary', { class: 'small' }, 'Note di pronuncia e scrittura'), h('ul', { class: 'small' }, notes.map((n) => h('li', {}, h('b', {}, n.label), ': ', n.note)))));
  }
  const areas = (w.pcic || []).map((id) => (ctx.content.meta.pcic?.areas || []).find((a) => a.id === id)).filter(Boolean);
  if (areas.length && !compact) box.append(h('div', { class: 'chips', style: { flexWrap: 'wrap' } }, h('span', { class: 'small muted' }, 'Tema:'), areas.map((a) => h('a', { class: 'chip', href: `#/aree/${a.id}` }, a.it))));
  if (!compact && w.vc) {
    const t = conjugationTable(w);
    if (t) box.append(h('details', {}, h('summary', { class: 'small' }, w.vc === 'i' || w.vc === 'na' ? 'Forme dell\'aggettivo' : 'Coniugazione'), t));
  }
  return box;
}

export function speakBtn(text, label = 'Ascolta') {
  return h('button', { class: 'icon-btn', 'aria-label': label, onclick: (e) => { e.stopPropagation(); speak(text); } }, icon('play'));
}

export { stressDisplay };
