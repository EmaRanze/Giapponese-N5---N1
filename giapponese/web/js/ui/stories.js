/**
 * Storie interattive: lettura con parole toccabili, colori di conoscenza,
 * traduzioni nascoste (frase, paragrafo, storia), domande finali.
 */
import { h, icon, toast, openSheet, levelTag, statusTag } from './dom.js';
import { speak } from './audio.js';
import { LEVELS } from '../core/content.js';
import * as K from '../core/knowledge.js';
import { storyExercises } from '../core/exercises.js';
import { runExercises } from './player.js';
import { wordDetails, displayForm } from './wordview.js';
import { rubyNodes, romajiNode } from './ja.js';
import { tokSrc } from '../core/exercises.js';

export function renderStoryList(view, ctx) {
  const { state, content } = ctx;
  ctx.setTitle('Storie');
  let level = state.settings.storyLevel || K.currentLevel(state, content).id;
  const draw = () => {
    view.innerHTML = '';
    view.append(h('div', { class: 'chips', role: 'tablist', style: { marginBottom: '12px' } }, LEVELS.map((l) => h('button', { class: 'chip' + (l === level ? ' on' : ''), role: 'tab', 'aria-selected': String(l === level), onclick: () => { level = l; state.settings.storyLevel = l; ctx.save(); draw(); } }, l))));
    const list = content.stories.filter((s) => s.level === level);
    if (!list.length) { view.append(h('div', { class: 'empty' }, 'Nessuna storia per questo livello.')); return; }
    view.append(h('div', { class: 'list' }, list.map((s) => {
      const rec = state.stories[s.id];
      const words = new Set();
      for (const p of s.paragraphs) for (const se of p) for (const t of content.annotate(se.es, s.glossary)) if (t.lemma) words.add(t.lemma.key);
      const unknown = [...words].filter((k) => K.recognitionStatus(state, k) !== 'known').length;
      return h('a', { class: 'li', href: `#/storie/${s.id}` },
        h('span', { class: 'status-ic' + (rec?.quizBest >= 0.8 ? ' consolidata' : rec?.readAt ? ' completata' : '') }, rec?.readAt ? '✓' : ''),
        h('div', { class: 'grow' }, h('div', { class: 't', lang: 'ja' }, s.title), h('div', { class: 's' }, `${s.titleIt} · ${words.size} parole, ${unknown} non consolidate`)),
        statusTag(s.status));
    })));
  };
  draw();
}

export function renderStory(view, ctx, id) {
  const { state, content } = ctx;
  const story = content.storyById.get(id);
  if (!story) throw new Error('Storia non trovata');
  ctx.setTitle(story.title, '#/storie');
  let highlight = state.settings.highlight !== false;
  let showAll = false;
  const start = Date.now();

  const wordClass = (t) => {
    const key = t.lemma?.key || t.expr?.key;
    const st = key ? K.recognitionStatus(state, key) : null;
    return 'w' + (st ? ' ' + st : '');
  };

  function popup(t, sentence) {
    const lemma = t.lemma || null;
    const expr = t.expr || null;
    const content2 = h('div', { class: 'stack' });
    if (!(t.lemma && t.lemma.es === t.w)) content2.append(h('div', { class: 'row' }, h('h2', { class: 'grow', lang: 'ja' }, tokSrc(t)), h('button', { class: 'icon-btn', 'aria-label': 'Ascolta', onclick: () => speak(t.w) }, icon('play'))));
    const ctxRec = { src: 'story:' + story.id, text: sentence.es };
    const actionsFor = (entry) => {
      const key = entry.key;
      const it = state.items[key];
      const inMem = it?.inMemory;
      return h('div', { class: 'row wrap' },
        !inMem ? h('button', { class: 'btn primary small', onclick: () => { K.addToMemory(state, key, { unknown: true, ctx: ctxRec }); ctx.save(); toast('Aggiunta alla memoria.'); redraw(); window.__closeSheet(); } }, icon('plus'), 'Aggiungi alla memoria') : h('span', { class: 'tag' }, 'Nella tua memoria'),
        !inMem || K.recognitionStatus(state, key) !== 'known' ? h('button', { class: 'btn small', onclick: () => { K.addToMemory(state, key, { known: true, ctx: ctxRec }); ctx.save(); toast('Segnata come conosciuta.'); redraw(); window.__closeSheet(); } }, 'La conosco già') : null,
        h('a', { class: 'btn small', href: `#/elemento/${encodeURIComponent(key)}` }, 'Scheda'));
    };
    if (lemma) {
      if (lemma.es !== t.w) content2.append(h('div', { class: 'small muted' }, 'Forma di: ', h('b', { lang: 'ja' }, displayForm(lemma))));
      if (t.gloss) content2.append(h('div', { class: 'notice small' }, 'In questo testo: ', t.gloss.it));
      content2.append(wordDetails(lemma, ctx, { compact: true }), actionsFor(lemma));
    } else if (t.gloss) {
      content2.append(h('div', { style: { fontSize: '20px' } }, t.gloss.it), h('p', { class: 'small muted' }, 'Voce di glossario di questa storia (non è nel lessico del corso).'));
    } else if (t.fn) {
      content2.append(h('div', { style: { fontSize: '20px' } }, t.fn.it), t.fn.note ? h('p', { class: 'small muted' }, t.fn.note) : null, h('p', { class: 'small muted' }, 'Parola grammaticale.'));
    } else {
      content2.append(h('p', { class: 'muted' }, 'Nessuna spiegazione disponibile per questa parola.'));
    }
    if (expr && expr !== lemma) {
      content2.append(h('hr'), h('div', { class: 'small muted' }, 'Fa parte dell\'espressione:'), wordDetails(expr, ctx, { compact: true }), actionsFor(expr));
    }
    content2.append(h('hr'), h('div', { class: 'small muted' }, 'Nella frase:'), h('div', { class: 'es', lang: 'ja' }, sentence.es));
    // registra il contesto dell'incontro anche senza aggiungere la parola
    const k = (lemma || expr)?.key;
    if (k) { K.recordExposure(state, k, ctxRec); ctx.save(); }
    openSheet(content2);
  }

  const body = h('div', {});
  function redraw() {
    body.innerHTML = '';
    const storyEl = h('div', { class: 'story card' + (highlight ? ' hl' : ''), lang: 'ja' });
    story.paragraphs.forEach((par, pi) => {
      const p = h('p', { class: 'par' });
      const trs = [];
      par.forEach((s) => {
        const sentEl = h('span', { class: 'sent' });
        for (const t of content.annotate(s.es, story.glossary)) {
          if (t.p) sentEl.append(t.p);
          else {
            const cls = wordClass(t);
            sentEl.append(h('span', { class: cls, role: 'button', tabindex: '0', onclick: () => popup(t, s), onkeydown: (e) => { if (e.key === 'Enter') popup(t, s); } }, rubyNodes(t, { known: / known/.test(cls) })));
          }
        }
        if (['N5', 'N4'].includes(story.level)) { const rn = romajiNode(s.es); if (rn) { rn.className = 'romaji-s'; sentEl.append(rn); } }
        const tr = h('span', { class: 'tr', lang: 'it', hidden: !showAll }, s.it);
        trs.push(tr);
        sentEl.append(' ', h('button', { class: 'sent-btn', 'aria-label': 'Traduci la frase', title: 'Traduci la frase', onclick: () => { tr.hidden = !tr.hidden; } }, '⇄'), ' ');
        p.append(sentEl, tr);
      });
      storyEl.append(p, h('div', { class: 'par-tools', lang: 'it' },
        h('button', { class: 'btn small', onclick: () => speak(par.map((s) => s.es).join(' ')) }, icon('play'), 'Ascolta'),
        h('button', { class: 'btn small', onclick: () => { const anyHidden = trs.some((x) => x.hidden); trs.forEach((x) => { x.hidden = !anyHidden; }); } }, icon('translate'), 'Traduci il paragrafo')));
    });
    body.append(storyEl);
  }

  view.append(h('div', { class: 'card' },
    h('div', { class: 'row wrap' }, levelTag(story.level), statusTag(story.status), h('span', { class: 'muted small' }, story.titleIt)),
    h('div', { class: 'legend', style: { marginTop: '10px' } },
      h('span', {}, h('i', { style: { background: 'var(--known-bg)' } }), 'consolidata'),
      h('span', {}, h('i', { style: { background: 'var(--learning-bg)' } }), 'in apprendimento'),
      h('span', {}, h('i', { style: { background: 'var(--unknown-bg)' } }), 'sconosciuta'),
      h('span', {}, h('i', {}), 'non ancora valutata')),
    h('div', { class: 'row wrap', style: { marginTop: '10px' } },
      h('label', { class: 'row small' }, h('input', { type: 'checkbox', checked: highlight, onchange: (e) => { highlight = e.target.checked; state.settings.highlight = highlight; ctx.save(); redraw(); } }), 'Colora le parole'),
      h('button', { class: 'btn small', onclick: (e) => { showAll = !showAll; e.target.textContent = showAll ? 'Nascondi traduzione' : 'Traduzione completa'; redraw(); } }, 'Traduzione completa')),
    h('p', { class: 'small muted', style: { margin: '8px 0 0' } }, 'Tocca una parola per vedere significato e pronuncia. Le traduzioni sono nascoste: prova prima a capire da solo.')));
  view.append(body);
  redraw();

  const quiz = h('div', {});
  view.append(h('button', { class: 'btn primary block', style: { marginTop: '6px' }, onclick: (e) => {
    // fine lettura: registra l'incontro di tutte le parole del lessico nella storia
    const seen = new Set();
    for (const p of story.paragraphs) for (const s of p) for (const t of content.annotate(s.es, story.glossary)) {
      const k = t.lemma?.key;
      if (k && !seen.has(k)) { seen.add(k); K.recordExposure(state, k, { src: 'story:' + story.id, text: s.es }); }
    }
    state.stories[story.id] = { ...(state.stories[story.id] || {}), readAt: Date.now() };
    K.addStudyTime(state, Math.min(Date.now() - start, 20 * 60000));
    ctx.save();
    e.target.remove();
    quiz.append(h('div', { class: 'section-title' }, 'Comprensione e vocabolario'));
    const area = h('div', {});
    quiz.append(area);
    runExercises(area, ctx, storyExercises(content, story), { src: 'story:' + story.id, level: story.level, onFinish: ({ score }) => {
      const r = state.stories[story.id];
      r.quizBest = Math.max(r.quizBest || 0, score);
      ctx.save();
      area.append(h('a', { class: 'btn block', href: '#/storie' }, 'Altre storie'));
    } });
    quiz.scrollIntoView({ behavior: 'smooth' });
  } }, 'Ho finito di leggere → domande'));
  view.append(quiz);
}
