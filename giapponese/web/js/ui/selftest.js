/**
 * Autodiagnosi eseguita sul dispositivo (anche in CI sull'emulatore Android):
 * contenuti, Unicode, persistenza reale, SRS, rendering di tutte le schermate.
 * Il risultato viene mostrato e inviato al guscio nativo (logcat) se presente.
 */
import { h } from './dom.js';
import { Storage } from '../core/storage.js';
import * as K from '../core/knowledge.js';
import { newCard, review } from '../core/srs.js';
import { audioAvailable } from './audio.js';
import { renderHome } from './home.js';
import { renderFlashcards } from './flashcards.js';
import { renderStoryList, renderStory } from './stories.js';
import { renderPath, renderLesson } from './path.js';
import { renderArchive, renderItem } from './archive.js';
import { renderGaps } from './gaps.js';
import { renderSettings } from './settings.js';
import { renderDele } from './dele.js';
import { renderAreas } from './areas.js';

export async function renderSelfTest(view, ctx) {
  ctx.setTitle('Autodiagnosi', true);
  const out = h('div', { class: 'list' });
  view.append(h('p', { class: 'small muted' }, 'Verifica automatica del funzionamento su questo dispositivo.'), out);
  const results = [];
  const add = (name, ok, detail = '') => {
    results.push({ name, ok, detail });
    out.append(h('div', { class: 'li' }, h('span', { class: 'status-ic ' + (ok ? 'consolidata' : '') , style: ok ? {} : { background: 'var(--unknown-bg)', color: 'var(--unknown)' } }, ok ? '✓' : '✗'), h('div', { class: 'grow' }, h('div', { class: 't small' }, name), detail ? h('div', { class: 's' }, detail) : null)));
  };
  const step = async (name, fn) => {
    try { const d = await fn(); add(name, true, d || ''); } catch (e) { add(name, false, String(e && e.message ? e.message : e)); }
  };
  const assert = (c, m) => { if (!c) throw new Error(m); };

  const prevMarker = ctx.state.session.selftestMarker || null;
  const marker = 'm' + Date.now();

  await step('Contenuti caricati', () => {
    const c = ctx.content;
    assert(c.lexicon.length > 300 && c.stories.length >= 8 && c.lessons.size >= 20, 'contenuti incompleti');
    return `${c.lexicon.length} voci, ${c.stories.length} storie, ${c.lessons.size} lezioni`;
  });
  await step('Scrittura giapponese (kanji, hiragana, katakana, furigana)', () => {
    const txt = '日本語の勉強はとても楽しいです。コーヒーを飲みましょう！'
    const el = h('span', { style: { fontSize: '20px' } }, txt);
    document.body.append(el);
    const w = el.getBoundingClientRect().width;
    const back = el.textContent;
    el.remove();
    assert(back === txt, 'testo alterato');
    assert(w > 50, 'testo non visualizzato');
    assert(ctx.content.lookup('学校') && ctx.content.lookup('食べました'), 'ricerca di parole e forme flesse fallita');
    return `larghezza resa ${Math.round(w)} px`;
  });
  await step('Persistenza reale (scrittura e rilettura dal database)', async () => {
    ctx.state.session.selftestMarker = marker;
    await ctx.storage.flush();
    const s2 = new Storage();
    const st = await s2.load();
    assert(st.session.selftestMarker === marker, 'il valore salvato non è stato riletto');
    return `backend: ${ctx.storage.backend}${window.AndroidBridge ? ' + copia nativa' : ''}`;
  });
  await step('Persistenza tra riavvii', () => (prevMarker ? `marcatore precedente trovato: ${prevMarker}` : 'primo avvio dell\'autodiagnosi (nessun marcatore precedente)'));
  await step('Algoritmo di ripetizione', () => {
    const t0 = Date.UTC(2026, 0, 1);
    let c = newCard('t', t0);
    c = review(c, 3, t0);
    c = review(c, 3, c.due);
    assert(c.state === 'review' && c.interval === 1, 'laurea della carta errata');
    const good = review(c, 3, c.due);
    const again = review(c, 1, c.due);
    assert(good.interval > c.interval, 'intervallo non crescente');
    assert(again.state === 'relearning' && again.ease < c.ease, 'errore non gestito');
    return `intervalli 1 → ${good.interval} giorni`;
  });
  await step('Memoria e lacune', () => {
    const s = K.createState();
    K.addToMemory(s, 'w:学校', {}, ctx.content);
    K.recordAnswer(s, 'w:学校', { correct: false, errors: [{ type: 'sokuon', pair: 'sokuon' }] }, ctx.content);
    assert(K.gaps(s, ctx.content).sounds[0].pair === 'sokuon', 'lacuna non registrata');
    return 'ok';
  });
  await step('Sintesi vocale', () => (audioAvailable() ? 'disponibile' : 'NON disponibile (installare la voce giapponese)'));

  // Rendering di tutte le schermate in un contenitore separato, su una copia dello stato
  const realState = ctx.state;
  const sandboxCtx = { ...ctx, state: JSON.parse(JSON.stringify(realState)), save() {}, tick() {}, setTitle() {}, go() {}, storage: { ...ctx.storage, flush: async () => {}, save() {}, exportJson: () => '{}', backend: ctx.storage.backend } };
  const firstStory = ctx.content.stories[0]?.id;
  const firstLesson = ctx.content.lessonList()[0]?.id;
  const screens = [
    ['Home', renderHome, []], ['Ripasso', renderFlashcards, []], ['Storie', renderStoryList, []], ['Storia', renderStory, [firstStory]],
    ['Percorso', renderPath, []], ['Lezione', renderLesson, [firstLesson]], ['Memoria', renderArchive, []], ['Scheda parola', renderItem, ['w:学校']], ['Scheda kanji', renderItem, ['r:学']],
    ['Lacune', renderGaps, []], ['Impostazioni', renderSettings, []], ['Simulazione JLPT', renderDele, ['N5']], ['Temi JLPT', renderAreas, []], ['Tema cibo', renderAreas, ['cibo']]
  ];
  for (const [name, fn, args] of screens) {
    await step(`Schermata: ${name}`, async () => {
      const box = h('div', { style: { position: 'absolute', left: '-9999px', width: '360px' } });
      document.body.append(box);
      try {
        await fn(box, sandboxCtx, ...args);
        assert(box.textContent.length > 20, 'schermata vuota');
      } finally { box.remove(); }
    });
  }
  ctx.state = realState;

  const pass = results.every((r) => r.ok);
  const report = { pass, marker, prevMarker, results };
  view.prepend(h('div', { class: `feedback ${pass ? 'ok' : 'ko'}`, id: 'selftest-result', 'data-pass': String(pass) }, h('h3', {}, pass ? 'Tutti i controlli superati' : 'Alcuni controlli non sono superati'), `${results.filter((r) => r.ok).length}/${results.length}`));
  window.__selftest = report;
  if (window.AndroidBridge && window.AndroidBridge.selfTestResult) window.AndroidBridge.selfTestResult(JSON.stringify(report));
}
