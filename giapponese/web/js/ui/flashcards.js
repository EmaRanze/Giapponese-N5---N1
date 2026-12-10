/**
 * Flashcard / Ripasso con ripetizione dilazionata.
 * Modalità: A) Giapponese → Italiano, B) Italiano → Giapponese, C) Parola → Pronuncia,
 * D) Ascolto → Riconoscimento, E) Completamento. "Misto" sceglie la modalità adatta alla carta.
 */
import { h, icon, toast, accentKeyboard, levelTag } from './dom.js';
import { speak, audioAvailable } from './audio.js';
import { buildQueue, previewIntervals, RATING_LABELS } from '../core/srs.js';
import * as K from '../core/knowledge.js';
import { checkAnswer } from '../core/checker.js';
import { tokenize } from '../core/content.js';
import { tokSrc } from '../core/exercises.js';
import { wordDetails, displayForm, stressNode } from './wordview.js';

const MODES = [
  ['misto', 'Misto'],
  ['es-it', 'Giapponese → Italiano'],
  ['it-es', 'Italiano → Giapponese'],
  ['pron', 'Pronuncia'],
  ['ascolto', 'Ascolto'],
  ['compl', 'Completamento']
];

function modeFor(card, mode, w, r) {
  const dir = card.id.endsWith('|prod') ? 'prod' : 'rec';
  if (mode === 'misto') {
    if (dir === 'rec') return r < 0.6 ? 'es-it' : r < 0.85 ? 'ascolto' : 'pron';
    return w && w.ex && r < 0.35 ? 'compl' : 'it-es';
  }
  return mode;
}

function clozeOf(w) {
  if (!w.ex) return null;
  const toks = tokenize(w.ex.es);
  let idx = toks.findIndex((t) => t.w && (t.w === w.es || t.r === w.kana));
  if (idx < 0 && w.es.length >= 2) idx = toks.findIndex((t) => t.w && t.w.startsWith(w.es.slice(0, Math.max(1, w.es.length - 1))));
  if (idx < 0) return null;
  return { text: toks.map((t, i) => (i === idx ? '＿＿＿' : t.w ? tokSrc(t) : t.p)).join(' '), answer: tokSrc(toks[idx]) };
}

export function renderFlashcards(view, ctx, sessionKind) {
  const { state, content } = ctx;
  ctx.setTitle('Ripasso');
  let mode = state.settings.lastMode || 'misto';

  const cardsAll = () => Object.values(state.cards).filter((c) => content.get(c.id.split('|')[0]));
  const newToday = () => (state.daily[K.dayKey()]?.newStudied || 0);

  function start(kind) {
    let queue;
    if (kind === 'lacune') queue = K.gapSessionCards(state, content);
    else {
      const allowNew = Math.max(0, state.settings.dailyNew - newToday());
      queue = buildQueue(cardsAll(), { newLimit: allowNew });
    }
    if (!queue.length) { toast('Niente da ripassare adesso.'); return; }
    session(queue, kind);
  }

  function home() {
    view.innerHTML = '';
    const cards = cardsAll();
    const due = cards.filter((c) => c.state !== 'new' && c.due <= Date.now()).length;
    const fresh = cards.filter((c) => c.state === 'new').length;
    const allowNew = Math.max(0, state.settings.dailyNew - newToday());
    view.append(h('div', { class: 'card' },
      h('div', { class: 'grid3' },
        h('div', { class: 'tile' }, h('div', { class: 'v' }, due), h('div', { class: 'l' }, 'da ripassare')),
        h('div', { class: 'tile' }, h('div', { class: 'v' }, Math.min(fresh, allowNew)), h('div', { class: 'l' }, 'nuove oggi')),
        h('div', { class: 'tile' }, h('div', { class: 'v' }, cards.length), h('div', { class: 'l' }, 'carte totali'))),
      h('div', { class: 'section-title' }, 'Modalità'),
      h('div', { class: 'chips', role: 'radiogroup' }, MODES.map(([k, label]) => h('button', { class: 'chip' + (k === mode ? ' on' : ''), role: 'radio', 'aria-checked': String(k === mode), onclick: () => { mode = k; state.settings.lastMode = k; ctx.save(); home(); } }, label))),
      h('p', { class: 'small muted' }, {
        misto: 'Alterna le modalità in base al tipo di carta.',
        'es-it': 'Vedi la parola giapponese e ricordi il significato.',
        'it-es': 'Vedi l\'italiano e ricordi (o scrivi) il giapponese, in kana, kanji o romaji.',
        pron: 'Vedi la parola, la pronunci ad alta voce, poi confronti con l\'audio e la sillaba tonica.',
        ascolto: 'Ascolti l\'audio e riconosci la parola.',
        compl: 'Completi una frase con la parola mancante.'
      }[mode]),
      h('button', { class: 'btn primary block', disabled: due + Math.min(fresh, allowNew) === 0, onclick: () => start('normale') }, icon('cards'), 'Inizia il ripasso'),
      h('button', { class: 'btn block', style: { marginTop: '8px' }, onclick: () => start('lacune') }, icon('target'), 'Ripasso mirato sulle lacune')));
    if (!audioAvailable()) view.append(h('div', { class: 'notice warn' }, 'Sintesi vocale giapponese non disponibile su questo dispositivo: installa la voce "Giapponese" nelle impostazioni di sintesi vocale di Android per le modalità Ascolto e Pronuncia.'));
    if (!cards.length) {
      view.append(h('div', { class: 'card empty' },
        h('p', {}, 'La tua memoria è vuota.'),
        h('p', { class: 'small' }, 'Aggiungi parole dalle lezioni del Percorso o toccando le parole nelle Storie.'),
        h('button', { class: 'btn primary', onclick: () => {
          const l = content.lessons.get('a1-1-1');
          (l.words || []).forEach((id, k) => K.addToMemory(state, content.word(id).key, { order: k, ctx: { src: 'lesson:' + l.id, text: l.title } }));
          ctx.save();
          toast(`${l.words.length} parole aggiunte.`);
          home();
        } }, icon('plus'), 'Inizia con la prima lezione N5')));
    }
  }

  function session(queue, kind) {
    let idx = 0;
    let reviewed = 0;
    const seenThisSession = new Map();
    const next = () => {
      // le carte valutate "Non conoscevo" tornano in coda nella stessa sessione
      if (idx >= queue.length) {
        const again = Object.values(state.cards).filter((c) => seenThisSession.has(c.id) && (c.state === 'learning' || c.state === 'relearning') && c.due <= Date.now() + 60000);
        if (again.length && kind !== 'lacune') { queue.push(...again); }
        else return done();
      }
      showCard(queue[idx++]);
    };

    function done() {
      view.innerHTML = '';
      view.append(h('div', { class: 'card', style: { textAlign: 'center' } },
        h('h2', {}, 'Sessione terminata! おつかれさま'),
        h('p', {}, `Hai ripassato ${reviewed} carte.`),
        h('button', { class: 'btn primary', onclick: home }, 'Torna al ripasso'),
        ' ',
        h('a', { class: 'btn', href: '#/home' }, 'Home')));
    }

    function showCard(card0) {
      const card = state.cards[card0.id] || card0;
      const key = card.id.split('|')[0];
      const entry = content.get(key);
      if (!entry) return next();
      const w = entry.data;
      const isWord = entry.kind === 'word' || entry.kind === 'expression';
      const m = isWord ? modeFor(card, mode, w, Math.random()) : 'element';
      const t0 = Date.now();
      let typedResult = null;
      view.innerHTML = '';
      const remaining = queue.length - idx;
      view.append(h('div', { class: 'row between small muted', style: { marginBottom: '8px' } },
        h('span', {}, `Ripassate: ${reviewed}`), h('span', {}, `Restanti: ${remaining}`),
        h('button', { class: 'btn small', onclick: done }, 'Termina')));
      const front = h('div', { class: 'card fc' });
      const form = isWord ? displayForm(w) : content.label(key);
      let typeBox = null;
      if (m === 'es-it') {
        front.append(h('div', { class: 'hint' }, 'Che cosa significa?'), h('div', { class: 'big', lang: 'ja' }, /[\u4e00-\u9fff]/.test(w.es) && state.settings.furigana !== 'always' ? w.es : form), h('button', { class: 'btn small', onclick: () => speak(w.es) }, icon('play'), 'Ascolta'));
      } else if (m === 'it-es') {
        front.append(h('div', { class: 'hint' }, 'Come si dice in giapponese?'), h('div', { class: 'big' }, w.it.join(', ')));
        typeBox = h('input', { type: 'text', lang: 'ja', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', placeholder: 'Scrivi in kana, kanji o romaji (facoltativo)…', 'aria-label': 'Risposta in giapponese' });
      } else if (m === 'pron') {
        front.append(h('div', { class: 'hint' }, 'Pronuncia ad alta voce, poi controlla'), h('div', { class: 'big es', lang: 'ja' }, form));
      } else if (m === 'ascolto') {
        front.append(h('div', { class: 'hint' }, 'Ascolta e riconosci la parola'), h('button', { class: 'btn primary', onclick: () => speak(form) }, icon('play'), 'Ascolta'), h('button', { class: 'btn small', style: { marginTop: '8px' }, onclick: () => speak(form, { slow: true }) }, 'Più lento'));
        setTimeout(() => speak(form), 200);
      } else if (m === 'compl') {
        const cz = clozeOf(w);
        if (cz) {
          front.append(h('div', { class: 'hint' }, 'Completa la frase'), h('div', { class: 'mid es', lang: 'ja' }, cz.text), h('div', { class: 'hint' }, w.ex.it));
          typeBox = h('input', { type: 'text', lang: 'ja', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', placeholder: 'Parola mancante…', 'aria-label': 'Parola mancante' });
          typeBox.dataset.answer = cz.answer;
        } else {
          front.append(h('div', { class: 'hint' }, 'Come si dice in giapponese?'), h('div', { class: 'big' }, w.it.join(', ')));
        }
      } else {
        // carta di un elemento (radice, affisso, grafema, grammatica)
        front.append(h('div', { class: 'hint' }, { root: 'Che cosa significa questo kanji? Come si legge?', affix: 'Che cosa indica questo prefisso/suffisso?', grapheme: 'Ricordi la regola di scrittura?', grammar: 'Ricordi la regola?' }[entry.kind] || ''), h('div', { class: 'big es', lang: 'ja' }, form));
      }
      view.append(front);
      if (typeBox) {
        view.append(typeBox, accentKeyboard(typeBox));
        typeBox.addEventListener('keydown', (e) => { if (e.key === 'Enter') revealBtn.click(); });
        setTimeout(() => typeBox.focus(), 50);
      }
      const revealBtn = h('button', { class: 'btn primary block', style: { marginTop: '12px' }, onclick: reveal }, 'Mostra la risposta');
      view.append(revealBtn);

      function reveal() {
        revealBtn.remove();
        const back = h('div', { class: 'card' });
        if (typeBox && typeBox.value.trim()) {
          const expected = typeBox.dataset.answer || [form, ...(w.alt || [])];
          typedResult = checkAnswer(typeBox.value, expected, { lang: 'ja' });
          typeBox.disabled = true;
          back.append(h('div', { class: `feedback ${typedResult.correct ? 'ok' : typedResult.near ? 'near' : 'ko'}`, style: { marginTop: 0, marginBottom: '12px' } },
            h('b', {}, typedResult.correct ? 'Corretto!' : typedResult.near ? 'Quasi!' : 'Non corretto'), ' ', typedResult.correct ? '' : typedResult.message));
        }
        if (isWord) {
          back.append(wordDetails(w, ctx));
          if (m === 'pron') speak(w.es);
        } else {
          back.append(h('div', { style: { fontSize: '20px' } }, content.meaning(key)), w.explain ? h('p', { class: 'small' }, w.explain) : null, w.on || w.kun ? h('p', { lang: 'ja' }, w.on ? 'on: ' + w.on + '  ' : '', w.kun ? 'kun: ' + w.kun : '') : null, w.ipa ? h('p', { class: 'ipa' }, w.ipa) : null);
        }
        view.append(back);
        const prev = previewIntervals(card);
        const suggested = typedResult ? (typedResult.correct ? 3 : typedResult.near ? 2 : 1) : null;
        const rate = h('div', { class: 'rate', role: 'group', 'aria-label': 'Quanto è stato facile ricordare?' },
          [1, 2, 3, 4].map((r) => h('button', { class: `r${r}`, 'aria-pressed': String(suggested === r), style: suggested === r ? { outline: '2px solid currentColor' } : null, onclick: () => rateIt(r) }, RATING_LABELS[r], h('small', {}, prev[r]))));
        view.append(h('p', { class: 'small muted', style: { margin: '14px 0 0' } }, 'Come è andata?'), rate);
      }

      function rateIt(r) {
        const wasNew = card.state === 'new';
        const errors = typedResult && !typedResult.correct ? typedResult.errors : [];
        K.rateCard(state, card.id, r, { ms: Date.now() - t0, errors, ctx: { src: 'flashcard', text: m } }, content);
        if (wasNew) {
          const d = state.daily[K.dayKey()];
          d.newStudied = (d.newStudied || 0) + 1;
        }
        seenThisSession.set(card.id, true);
        reviewed++;
        ctx.tick();
        ctx.save();
        next();
      }
    }
    next();
  }

  if (sessionKind === 'lacune') start('lacune');
  else home();
}

export { levelTag, stressNode };
