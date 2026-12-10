/**
 * Percorso didattico N5–N1: livelli → unità → lezioni → test.
 * "Completata" (lezione svolta) è distinto da "consolidata" (ripassi e test riusciti).
 */
import { h, icon, toast, levelTag, statusTag } from './dom.js';
import { speak } from './audio.js';
import * as K from '../core/knowledge.js';
import { lessonExercises, unitTest } from '../core/exercises.js';
import { runExercises } from './player.js';
import { displayForm, stressNode } from './wordview.js';

function unitUnlocked(state, content, unit) {
  const lv = content.course.levels.find((l) => l.id === unit.level);
  const all = content.course.levels.flatMap((l) => l.units);
  const i = all.indexOf(unit);
  if (i <= 0) return true;
  if (state.settings.unlockAll || state.unitUnlocks?.[unit.id]) return true;
  const prev = all[i - 1];
  return (state.unitTests[prev.id]?.best || 0) >= 0.6 || (lv && lv.units.indexOf(unit) === 0 && (state.unitTests[prev.id]?.best || 0) >= 0.6);
}

export function renderPath(view, ctx, levelParam) {
  const { state, content } = ctx;
  ctx.setTitle('Percorso N5 – N1');
  const level = levelParam || state.settings.pathLevel || K.currentLevel(state, content).id;
  const lvl = content.course.levels.find((l) => l.id === level) || content.course.levels[0];
  view.append(h('div', { class: 'chips', style: { marginBottom: '12px' } }, content.course.levels.map((l) => h('a', { class: 'chip' + (l.id === lvl.id ? ' on' : ''), href: `#/percorso/${l.id}`, onclick: () => { state.settings.pathLevel = l.id; ctx.save(); } }, l.id))));
  const p = K.levelProgress(state, content, lvl.id);
  view.append(h('div', { class: 'card' },
    h('h2', {}, lvl.title), h('p', { class: 'muted small' }, lvl.description),
    h('div', { class: 'small' }, `Lessico consolidato: ${p.consolidated}/${p.words}`), h('div', { class: 'progress' }, h('i', { style: { width: `${p.vocab * 100}%` } })),
    h('div', { class: 'small', style: { marginTop: '8px' } }, `Test di unità superati: ${Math.round(p.tests * 100)}% · Lezioni svolte: ${Math.round(p.lessons * 100)}%`),
    h('p', { class: 'tiny muted', style: { marginBottom: 0 } }, 'Un livello è superato solo con l\'80% del lessico consolidato nei ripassi e tutti i test di unità ≥ 80%: completare le lezioni non basta.')));
  const sim = content.dele.levels.find((d) => d.id === lvl.id);
  if (sim) {
    const last = (state.deleSims?.[lvl.id]?.history || []).slice(-1)[0];
    view.append(h('a', { class: 'card li', href: `#/dele/${lvl.id}`, style: { display: 'flex', borderRadius: 'var(--radius)' } }, icon('target'),
      h('div', { class: 'grow' }, h('div', { class: 't' }, `Esame JLPT ${lvl.id}: struttura e simulazione`), h('div', { class: 's' }, last ? `Ultimo tentativo: ${last.pass ? '合格' : '不合格'} (indicativo)${last.total != null ? ' · ' + last.total + '/180' : ''}` : '文字・語彙, 文法・読解, 聴解 con le soglie per sezione'))));
  }
  for (const u of lvl.units) {
    const open = unitUnlocked(state, content, u);
    const test = state.unitTests[u.id];
    const allDone = u.lessons.every((l) => state.lessons[l.id]?.completedAt);
    view.append(h('div', { class: 'section-title' }, `${u.title} · ${u.titleIt}`));
    view.append(h('div', { class: 'list' + (open ? '' : ' locked') },
      u.lessons.map((l) => {
        const m = K.lessonMastery(state, content, l);
        return h(open ? 'a' : 'div', { class: 'li', href: open ? `#/lezione/${l.id}` : undefined },
          h('span', { class: 'status-ic ' + m.status, title: m.status }, m.status === 'consolidata' ? '★' : m.status === 'completata' ? '✓' : open ? '' : icon('lock')),
          h('div', { class: 'grow' }, h('div', { class: 't', lang: 'ja' }, l.title), h('div', { class: 's' }, `${l.titleIt} · ${l.words.length} parole · ${m.status}`)));
      }),
      h(open ? 'a' : 'div', { class: 'li', href: open ? `#/test/${u.id}` : undefined },
        h('span', { class: 'status-ic ' + ((test?.best || 0) >= 0.8 ? 'consolidata' : test ? 'completata' : '') }, (test?.best || 0) >= 0.8 ? '★' : '?'),
        h('div', { class: 'grow' }, h('div', { class: 't' }, 'Test dell\'unità'), h('div', { class: 's' }, test ? `Miglior risultato: ${Math.round(test.best * 100)}%` : allDone ? 'Pronto!' : 'Consigliato dopo tutte le lezioni')))));
    if (!open) view.append(h('button', { class: 'btn small', style: { marginTop: '8px' }, onclick: () => {
      state.unitUnlocks = { ...(state.unitUnlocks || {}), [u.id]: true };
      ctx.save();
      toast('Unità sbloccata.');
      ctx.go(location.hash);
    } }, 'Sblocca comunque (supera il test dell\'unità precedente per sbloccarla automaticamente)'));
  }
}

function grammarBlock(g) {
  const box = h('div', { class: 'card' }, h('div', { class: 'row wrap' }, h('h3', { class: 'grow', style: { margin: 0 } }, g.title), levelTag(g.level), statusTag(g.status)));
  for (const p of g.explanation) box.append(h('p', {}, p));
  if (g.table) {
    const [head, ...rows] = g.table;
    box.append(h('div', { style: { overflowX: 'auto' } }, h('table', { class: 'gtable', lang: 'ja' }, h('tr', {}, head.map((c) => h('th', {}, c))), rows.map((r) => h('tr', {}, r.map((c) => h('td', {}, c)))))));
  }
  for (const e of g.examples || []) box.append(h('div', { class: 'row' }, h('div', { class: 'grow' }, h('div', { class: 'es', lang: 'ja' }, e.es), h('div', { class: 'small muted' }, e.it)), h('button', { class: 'icon-btn', 'aria-label': 'Ascolta', onclick: () => speak(e.es) }, icon('play'))));
  return box;
}

export function renderLesson(view, ctx, id) {
  const { state, content } = ctx;
  const l = content.lessons.get(id);
  if (!l) throw new Error('Lezione non trovata');
  ctx.setTitle(l.title, `#/percorso/${l.level}`);
  const words = l.words.map((w) => content.word(w)).filter(Boolean);
  const m = K.lessonMastery(state, content, l);
  view.append(h('div', { class: 'card' },
    h('div', { class: 'row wrap' }, levelTag(l.level), statusTag(l.status), h('span', { class: 'tag' }, m.status)),
    h('h2', { style: { marginTop: '8px' } }, l.titleIt),
    h('p', { class: 'small muted', style: { margin: 0 } }, `Consolidamento medio del lessico: ${m.avgLevel.toFixed(1)}/5 · Miglior punteggio esercizi: ${Math.round(m.bestScore * 100)}%`)));

  // 1. Vocabolario
  view.append(h('div', { class: 'section-title' }, `Vocabolario (${words.length})`));
  const inMem = words.filter((w) => state.items[w.key]?.inMemory).length;
  view.append(h('div', { class: 'list' }, words.map((w) => h('a', { class: 'li', href: `#/elemento/${encodeURIComponent(w.key)}` },
    h('div', { class: 'grow' }, h('div', { class: 't es', lang: 'ja' }, displayForm(w)), h('div', { class: 's' }, w.it.join(', '))),
    h('button', { class: 'icon-btn', 'aria-label': `Ascolta ${w.es}`, onclick: (e) => { e.preventDefault(); speak(displayForm(w)); } }, icon('play'))))));
  view.append(h('button', { class: 'btn block', style: { marginTop: '8px' }, disabled: inMem === words.length, onclick: (e) => {
    words.forEach((w, k) => K.addToMemory(state, w.key, { order: k, ctx: { src: 'lesson:' + l.id, text: l.title } }));
    ctx.save();
    e.target.disabled = true;
    e.target.textContent = 'Parole aggiunte al ripasso';
    toast(`${words.length - inMem} parole aggiunte al ripasso.`);
  } }, icon('plus'), inMem === words.length ? 'Tutte le parole sono nel ripasso' : `Aggiungi al ripasso (${words.length - inMem})`));

  // 2. Ortografia, accenti, radici e affissi
  const els = (l.elements || []).map((e) => content.get('g:' + e) || content.get('a:' + e) || content.get('r:' + e)).filter(Boolean);
  const graph = els.filter((e) => e.kind === 'grapheme');
  // i kanji delle parole della lezione si aggiungono agli elementi indicati
  const kanjiEls = [...new Set(words.flatMap((w) => [...w.es]))].map((c) => content.get('r:' + c)).filter(Boolean);
  const morph = [...new Set([...els.filter((e) => e.kind !== 'grapheme'), ...kanjiEls])];
  if (graph.length) {
    view.append(h('div', { class: 'section-title' }, 'Scrittura e pronuncia'));
    view.append(h('div', { class: 'list' }, graph.map((e) => h('a', { class: 'li', href: `#/elemento/${encodeURIComponent(e.data.key)}` },
      h('div', { class: 'grow' }, h('div', { class: 't', lang: 'ja' }, e.data.label), h('div', { class: 's' }, e.data.explain)),
      h('button', { class: 'icon-btn', 'aria-label': 'Ascolta gli esempi', onclick: (ev) => { ev.preventDefault(); speak(e.data.examples.join(', ')); } }, icon('play'))))));
  }
  if (morph.length) {
    view.append(h('div', { class: 'section-title' }, 'Kanji, prefissi e suffissi'));
    view.append(h('div', { class: 'list' }, morph.map((e) => {
      const derived = content.derivedFrom(e.data.key).map((k) => content.get(k)?.data.es).filter(Boolean);
      return h('a', { class: 'li', href: `#/elemento/${encodeURIComponent(e.data.key)}` },
        h('div', { class: 'grow' }, h('div', { class: 't', lang: 'ja' }, content.label(e.data.key), h('span', { class: 'muted' }, ' — ', e.data.meaning, e.data.on || e.data.kun ? ` · ${[e.data.on, e.data.kun].filter(Boolean).join(' / ')}` : '')), h('div', { class: 's', lang: 'ja' }, derived.length ? derived.slice(0, 6).join('、') : (e.data.explain || ''))));
    })));
  }

  // 3. Grammatica
  const gr = (l.grammar || []).map((g) => content.get('gr:' + g)?.data).filter(Boolean);
  if (gr.length) {
    view.append(h('div', { class: 'section-title' }, 'Grammatica'));
    gr.forEach((g) => view.append(grammarBlock(g)));
  }

  // 4. Esempi
  if ((l.sentences || []).length) {
    view.append(h('div', { class: 'section-title' }, 'Esempi'));
    view.append(h('div', { class: 'list' }, l.sentences.map((s) => h('div', { class: 'li' }, h('div', { class: 'grow' }, h('div', { class: 'es', lang: 'ja' }, s.es), h('div', { class: 's' }, s.it)), h('button', { class: 'icon-btn', 'aria-label': 'Ascolta', onclick: () => speak(s.es) }, icon('play'))))));
  }

  // 5. Lettura
  if (l.storyId) {
    const st = content.storyById.get(l.storyId);
    view.append(h('div', { class: 'section-title' }, 'Lettura'), h('a', { class: 'list li', href: `#/storie/${st.id}` }, icon('book'), h('div', { class: 'grow' }, h('div', { class: 't', lang: 'ja' }, st.title), h('div', { class: 's' }, st.titleIt))));
  }

  // 6. Esercizi (includono ascolto)
  view.append(h('div', { class: 'section-title' }, 'Esercizi'));
  const area = h('div', {});
  view.append(area, h('button', { class: 'btn primary block', onclick: (e) => {
    e.target.remove();
    const exs = lessonExercises(content, l, Date.now());
    runExercises(area, ctx, exs, { src: 'lesson:' + l.id, level: l.level, onFinish: ({ score }) => {
      const rec = state.lessons[l.id] || { attempts: 0, bestScore: 0 };
      rec.attempts += 1;
      rec.bestScore = Math.max(rec.bestScore, score);
      rec.lastScore = score;
      if (score >= 0.6 && !rec.completedAt) rec.completedAt = Date.now();
      state.lessons[l.id] = rec;
      // le parole esercitate entrano nel ripasso: il consolidamento si misura lì
      words.forEach((w, k) => K.addToMemory(state, w.key, { order: k, ctx: { src: 'lesson:' + l.id, text: l.title } }));
      ctx.save();
      area.append(h('div', { class: 'notice' }, score >= 0.6 ? 'Lezione completata. Diventerà "consolidata" quando le sue parole avranno superato i ripassi e il punteggio sarà almeno 80%.' : 'Serve almeno il 60% per completare la lezione. Riprova!'),
        h('div', { class: 'row', style: { marginTop: '10px' } }, h('a', { class: 'btn', href: `#/percorso/${l.level}` }, 'Torna al percorso'), h('a', { class: 'btn primary', href: '#/ripasso' }, 'Vai al ripasso')));
    } });
  } }, 'Inizia gli esercizi'));
}

export function renderUnitTest(view, ctx, unitId) {
  const { state, content } = ctx;
  const u = content.units.get(unitId);
  if (!u) throw new Error('Unità non trovata');
  ctx.setTitle('Test: ' + u.title, `#/percorso/${u.level}`);
  view.append(h('div', { class: 'card' }, h('h2', {}, u.titleIt), h('p', { class: 'small muted' }, 'Domande da tutte le lezioni dell\'unità. Con l\'80% l\'unità conta come superata; con il 60% si sblocca l\'unità successiva.')));
  const area = h('div', {});
  view.append(area);
  runExercises(area, ctx, unitTest(content, u, Date.now()), { src: 'test:' + u.id, level: u.level, onFinish: ({ score }) => {
    const rec = state.unitTests[u.id] || { attempts: 0, best: 0 };
    rec.attempts += 1;
    rec.best = Math.max(rec.best, score);
    rec.last = score;
    rec.at = Date.now();
    state.unitTests[u.id] = rec;
    ctx.save();
    area.append(h('a', { class: 'btn block', href: `#/percorso/${u.level}` }, 'Torna al percorso'));
  } });
}

export { stressNode };
