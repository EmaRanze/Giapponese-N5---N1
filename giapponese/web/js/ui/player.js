/**
 * Esecutore di esercizi: mostra un esercizio alla volta, corregge subito,
 * spiega l'errore e registra il risultato nella memoria personale.
 */
import { h, icon, accentKeyboard, toast } from './dom.js';
import { speak } from './audio.js';
import { checkAnswer } from '../core/checker.js';
import { EXERCISE_LABELS } from '../core/exercises.js';
import * as K from '../core/knowledge.js';
import { aiAvailable, explainError } from '../core/ai.js';
import { SOUND_PAIRS } from '../core/phonology.js';

const CHOICE_TYPES = new Set(['mc', 'listen', 'letter', 'reading', 'kanji', 'particle', 'form', 'morph', 'dialogue', 'tf']);
const TEXT_TYPES = new Set(['tr-it-es', 'tr-es-it', 'cloze']);

/**
 * @param {HTMLElement} root
 * @param {object} ctx contesto app
 * @param {object[]} exercises
 * @param {{title?:string, src?:string, level?:string, onFinish?:(r:{score:number, correct:number, total:number, results:any[]})=>void}} opts
 */
export function runExercises(root, ctx, exercises, opts = {}) {
  let i = 0;
  const results = [];
  const total = exercises.length;
  if (!total) {
    root.append(h('div', { class: 'empty' }, 'Nessun esercizio disponibile.'));
    return;
  }

  function record(ex, res, ms) {
    const st = ctx.state;
    const c = { src: opts.src || 'esercizio', text: ex.question || ex.prompt };
    if (ex.itemKey) K.recordAnswer(st, ex.itemKey, { correct: res.correct, ms, errors: res.errors, ctx: c }, ctx.content);
    if (ex.wordKey) K.recordExposure(st, ex.wordKey, c);
    if (ex.pair && res.correct) {
      // conoscenza diretta del grafema / dell'accento
      const map = { dakuten: ['dakuten'], handakuten: ['handakuten'], sokuon: ['sokuon'], chouon: ['chouon'], youon: ['youon'], 'kana-simili': ['hiragana', 'katakana'], 'particella-errata': ['particelle'], lettura: ['kanji'] };
      for (const g of map[ex.pair] || []) {
        if (!ctx.content.get('g:' + g)) continue;
        const it = K.ensureItem(st, 'g:' + g);
        it.correct += 1;
        it.exposures += 1;
        it.lastReview = Date.now();
      }
    }
    ctx.tick();
    ctx.save();
  }

  function show() {
    root.innerHTML = '';
    if (i >= total) return finish();
    const ex = exercises[i];
    const t0 = Date.now();
    let answered = false;
    const body = h('div', { class: 'card' });
    const head = h('div', { class: 'ex-head' },
      h('span', { class: 'tag' }, EXERCISE_LABELS[ex.type] || 'Esercizio'),
      h('div', { class: 'progress', role: 'progressbar', 'aria-valuenow': String(i), 'aria-valuemax': String(total) }, h('i', { style: { width: `${(i / total) * 100}%` } })),
      h('span', { class: 'small muted' }, `${i + 1}/${total}`));
    root.append(head, body);
    body.append(h('div', { class: 'ex-prompt' }, ex.prompt));
    if (ex.speak && ex.type !== 'listen') {
      body.append(h('div', { class: 'row' }, h('div', { class: 'ex-q es grow', lang: 'ja' }, ex.question || ''), h('button', { class: 'icon-btn', 'aria-label': 'Ascolta', onclick: () => speak(ex.speak) }, icon('play'))));
    } else if (ex.type === 'listen') {
      body.append(h('div', { class: 'row', style: { justifyContent: 'center', margin: '10px 0 18px' } },
        h('button', { class: 'btn primary', onclick: () => speak(ex.speak) }, icon('play'), 'Ascolta'),
        h('button', { class: 'btn', onclick: () => speak(ex.speak, { slow: true }) }, 'Lento')));
      if (ex.autoSpeak) setTimeout(() => speak(ex.speak), 250);
    } else if (ex.type === 'dialogue') {
      body.append(h('div', { class: 'dialogue es', lang: 'ja' }, ex.lines.map((l) => h('p', {}, l))));
    } else if (ex.question) {
      body.append(h('div', { class: 'ex-q', lang: ex.type === 'tr-it-es' || ex.type === 'reorder' || ex.type === 'build' ? 'it' : 'ja' }, ex.question));
    }
    if (ex.hint) body.append(h('p', { class: 'muted small' }, 'Traduzione: ', ex.hint));

    const done = (userAnswer, res) => {
      if (answered) return;
      answered = true;
      const ms = Date.now() - t0;
      results.push({ ex, userAnswer, correct: res.correct, near: res.near });
      record(ex, res, ms);
      body.append(feedback(ex, userAnswer, res));
    };

    if (CHOICE_TYPES.has(ex.type)) {
      const opts = h('div', { class: 'opts' });
      for (const o of ex.options) {
        const b = h('button', { class: 'opt', 'data-v': o, lang: ex.lang === 'it' ? 'it' : 'ja', onclick: () => {
          if (answered) return;
          const ok = o === ex.answer;
          b.classList.add(ok ? 'ok' : 'ko');
          if (!ok) [...opts.children].find((x) => x.dataset.v === ex.answer)?.classList.add('ok');
          const errors = [];
          if (!ok && ex.pair) errors.push({ type: ex.type === 'particle' ? 'particella-errata' : ex.type === 'reading' || ex.type === 'kanji' ? 'lettura' : ex.type === 'form' ? 'forma' : 'kana-simili', pair: ex.pair });
          done(o, { correct: ok, errors, message: ok ? '' : `La risposta corretta è "${ex.answer}".` });
        } }, o === '' ? '(nessuna)' : o);
        opts.append(b);
      }
      body.append(opts);
    } else if (ex.type === 'stress') {
      const wrap = h('div', { class: 'syl', lang: 'ja' });
      ex.options.forEach((s, k) => {
        const b = h('button', { class: 'opt', onclick: () => {
          if (answered) return;
          const ok = String(k) === ex.answer;
          b.classList.add(ok ? 'ok' : 'ko');
          if (!ok) wrap.children[Number(ex.answer)].classList.add('ok');
          done(String(k), { correct: ok, errors: ok ? [] : [{ type: 'accento', pair: 'accento' }], message: ok ? '' : SOUND_PAIRS.find((p) => p.id === 'accento').note });
        } }, s);
        wrap.append(b);
      });
      body.append(wrap);
    } else if (ex.type === 'reorder' || ex.type === 'build') {
      const answerBox = h('div', { class: 'tokens', 'aria-label': 'La tua frase', lang: 'ja' });
      const pool = h('div', { class: 'tokens pool', lang: 'ja' });
      const chosen = [];
      ex.tokens.forEach((t, k) => {
        const tok = h('button', { class: 'tok', lang: 'ja', onclick: () => {
          if (answered || tok.classList.contains('used')) return;
          tok.classList.add('used');
          const a = h('button', { class: 'tok', lang: 'ja', 'data-v': t, onclick: () => {
            if (answered) return;
            a.remove();
            tok.classList.remove('used');
            chosen.splice(chosen.indexOf(entry), 1);
          } }, t);
          const entry = { k, t, a };
          chosen.push(entry);
          answerBox.append(a);
        } }, t);

        pool.append(tok);
      });
      const check = h('button', { class: 'btn primary block', onclick: () => {
        if (answered) return;
        const ans = [...answerBox.children].map((x) => x.dataset.v).join(' ');
        const res = checkAnswer(ans, ex.answer, { lang: 'ja' });
        check.disabled = true;
        done(ans, res);
      } }, 'Controlla');
      body.append(answerBox, pool, check);
    } else if (TEXT_TYPES.has(ex.type)) {
      const input = h('input', { type: 'text', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', lang: ex.lang, 'aria-label': 'Risposta', placeholder: ex.lang === 'it' ? 'Scrivi in italiano…' : 'Scrivi in giapponese (kana o romaji)…' });
      const check = h('button', { class: 'btn primary block', style: { marginTop: '10px' }, onclick: () => {
        if (answered || !input.value.trim()) return;
        const res = checkAnswer(input.value, ex.answer, { lang: ex.lang, checkInverted: ex.checkInverted });
        input.disabled = true;
        check.disabled = true;
        done(input.value, res);
      } }, 'Controlla');
      input.addEventListener('keydown', (e) => { if (e.key === 'Enter') check.click(); });
      body.append(input);
      if (ex.lang !== 'it') body.append(accentKeyboard(input));
      body.append(check);
      setTimeout(() => input.focus(), 50);
    }
  }

  function feedback(ex, userAnswer, res) {
    const cls = res.correct ? 'ok' : res.near ? 'near' : 'ko';
    const right = ex.type === 'stress' ? ex.options[Number(ex.answer)] : [].concat(ex.answer)[0];
    const box = h('div', { class: `feedback ${cls}`, role: 'status' },
      h('h3', {}, res.correct ? 'Corretto! 正解' : res.near ? 'Quasi!' : 'Non è corretto'),
      !res.correct ? h('p', {}, 'Risposta corretta: ', h('b', { lang: ex.lang }, ex.fullAnswer || res.best || right)) : null,
      res.message && !(res.correct && res.message === 'Corretto!') ? h('p', { class: 'small' }, res.message) : null,
      ex.explain ? h('p', { class: 'small muted' }, ex.explain) : null);
    const actions = h('div', { class: 'row wrap', style: { marginTop: '8px' } });
    const say = ex.speakAnswer || (ex.lang !== 'it' ? ex.fullAnswer || right : ex.speak);
    if (say) actions.append(h('button', { class: 'btn small', onclick: () => speak(say) }, icon('play'), 'Ascolta'));
    if (!res.correct && res.uncertain) {
      actions.append(h('button', { class: 'btn small', onclick: (e) => {
        const last = results[results.length - 1];
        last.correct = true;
        if (ex.itemKey) {
          const it = ctx.state.items[ex.itemKey];
          if (it) { it.wrong = Math.max(0, it.wrong - 1); it.correct += 1; }
          ctx.save();
        }
        e.target.disabled = true;
        toast('Segnata come corretta.');
      } }, 'La mia era giusta'));
    }
    if (!res.correct && aiAvailable(ctx.state.settings)) {
      const out = h('div', {});
      actions.append(h('button', { class: 'btn small', onclick: async (e) => {
        e.target.disabled = true;
        out.textContent = 'Sto chiedendo una spiegazione…';
        try {
          const txt = await explainError(ctx.state.settings, { prompt: ex.prompt, question: ex.question || (ex.lines || []).join(' '), answer: userAnswer, expected: right, level: opts.level });
          out.innerHTML = '';
          out.append(h('span', { class: 'tag ai' }, 'Generato da AI — non verificato'), h('div', { class: 'ai-out' }, txt));
        } catch (err) {
          out.textContent = String(err.message || err);
        }
      } }, icon('spark'), 'Spiega con AI'));
      box.append(actions, out);
    } else box.append(actions);
    const next = h('button', { class: 'btn primary block', style: { marginTop: '12px' }, onclick: () => { i++; show(); } }, i + 1 < total ? 'Continua' : 'Vedi il risultato');
    box.append(next);
    setTimeout(() => next.focus({ preventScroll: true }), 30);
    return box;
  }

  function finish() {
    const correct = results.filter((r) => r.correct).length;
    const score = correct / total;
    root.innerHTML = '';
    root.append(h('div', { class: 'card', style: { textAlign: 'center' } },
      h('h2', {}, score >= 0.8 ? 'Ottimo! すばらしい' : score >= 0.5 ? 'Buon lavoro' : 'Continua a esercitarti'),
      h('div', { style: { fontSize: '40px', fontWeight: '700' } }, `${Math.round(score * 100)}%`),
      h('p', { class: 'muted' }, `${correct} risposte corrette su ${total}`)));
    const wrong = results.filter((r) => !r.correct);
    if (wrong.length) {
      root.append(h('div', { class: 'section-title' }, 'Da rivedere'), h('div', { class: 'list' }, wrong.map((r) => h('div', { class: 'li' },
        h('div', { class: 'grow' }, h('div', { class: 't', lang: 'ja' }, r.ex.fullAnswer || (r.ex.type === 'stress' ? r.ex.question : [].concat(r.ex.answer)[0])), h('div', { class: 's' }, r.ex.prompt))))));
    }
    opts.onFinish && opts.onFinish({ score, correct, total, results });
  }

  show();
}
