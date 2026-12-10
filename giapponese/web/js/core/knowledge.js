/**
 * Memoria interna della conoscenza.
 *
 * Lo stato utente è un unico oggetto JSON serializzabile (vedi createState).
 * Per ogni elemento linguistico (parola, espressione, radice, affisso, grafema,
 * punto di grammatica) viene tenuto un record con esposizioni, risposte, tempi,
 * contesti ed errori.
 *
 * Conoscenza del singolo elemento ≠ conoscenza della parola:
 * - il record della PAROLA si aggiorna con le risposte sulla parola;
 * - il record di RADICE/AFFISSO/GRAFEMA ha statistiche DIRETTE (esercizi dedicati,
 *   carte proprie) e INDIRETTE (risposte su parole che lo contengono), tenute separate.
 *
 * Tutte le funzioni modificano `state` in place e restituiscono valori utili alla UI.
 */
import { newCard, review, consolidation, isDue, RATING } from './srs.js';

export const SCHEMA_VERSION = 2;
const MAX_CONTEXTS = 20;

export function createState(now = Date.now()) {
  return {
    schema: SCHEMA_VERSION,
    createdAt: now,
    updatedAt: now,
    settings: {
      theme: 'auto',
      dailyNew: 10,
      ttsRate: 0.85,
      variant: 'ja',
      furigana: 'always',
      romaji: true,
      aiEnabled: false,
      aiKey: '',
      aiModel: 'claude-haiku-5-5',
      reviewerName: '',
      showIpa: true
    },
    items: {},
    cards: {},
    lessons: {},
    unitTests: {},
    stories: {},
    daily: {},
    errorTypes: {},
    soundConfusions: {},
    confusions: {},
    contentReviews: {},
    deleSims: {},
    session: { lastRoute: '#/home' }
  };
}

/** Migra stati salvati con versioni precedenti. */
export function migrate(s) {
  if (!s || typeof s !== 'object') throw new Error('Stato non valido');
  const base = createState(s.createdAt || Date.now());
  const out = { ...base, ...s, settings: { ...base.settings, ...(s.settings || {}) } };
  for (const k of ['items', 'cards', 'lessons', 'unitTests', 'stories', 'daily', 'errorTypes', 'soundConfusions', 'confusions', 'contentReviews', 'deleSims']) {
    if (!out[k] || typeof out[k] !== 'object') out[k] = {};
  }
  if ((s.schema || 1) < 2) {
    // v1 → v2: aggiunte le statistiche indirette agli elementi
    for (const it of Object.values(out.items)) if (!it.indirect) it.indirect = { exposures: 0, correct: 0, wrong: 0, words: [] };
  }
  out.schema = SCHEMA_VERSION;
  return out;
}

/** Controlla la coerenza minima di uno stato importato. Restituisce un elenco di problemi. */
export function validateState(s) {
  const problems = [];
  if (!s || typeof s !== 'object') return ['Il file non contiene un oggetto valido.'];
  if (typeof s.schema !== 'number') problems.push('Manca la versione dello schema.');
  if (s.items && typeof s.items !== 'object') problems.push('"items" non valido.');
  for (const [id, c] of Object.entries(s.cards || {})) {
    if (!c || typeof c.due !== 'number' || typeof c.ease !== 'number') { problems.push(`Carta non valida: ${id}`); break; }
  }
  return problems;
}

export function dayKey(ts = Date.now()) {
  const d = new Date(ts);
  if (d.getHours() < 4) d.setDate(d.getDate() - 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function daily(state, now) {
  const k = dayKey(now);
  if (!state.daily[k]) state.daily[k] = { reviews: 0, correct: 0, wrong: 0, studyMs: 0, newItems: 0 };
  return state.daily[k];
}

export function typeOfKey(key) {
  const p = key.split(':')[0];
  return { w: 'word', x: 'expression', r: 'root', a: 'affix', g: 'grapheme', gr: 'grammar' }[p] || 'other';
}

export function ensureItem(state, key, now = Date.now()) {
  let it = state.items[key];
  if (!it) {
    it = state.items[key] = {
      key,
      type: typeOfKey(key),
      firstSeen: now,
      exposures: 0,
      correct: 0,
      wrong: 0,
      lastReview: null,
      totalMs: 0,
      timed: 0,
      contexts: [],
      errors: {},
      inMemory: false,
      markedUnknown: false,
      indirect: { exposures: 0, correct: 0, wrong: 0, words: [] }
    };
  }
  return it;
}

function addContext(it, ctx, now) {
  if (!ctx) return;
  const exists = it.contexts.find((c) => c.src === ctx.src && c.text === ctx.text);
  if (exists) { exists.at = now; exists.n = (exists.n || 1) + 1; return; }
  it.contexts.unshift({ ...ctx, at: now, n: 1 });
  if (it.contexts.length > MAX_CONTEXTS) it.contexts.length = MAX_CONTEXTS;
}

/** Registra che l'utente ha incontrato un elemento (es. letto in una storia). */
export function recordExposure(state, key, ctx, now = Date.now()) {
  const it = ensureItem(state, key, now);
  it.exposures += 1;
  addContext(it, ctx, now);
  return it;
}

export function cardIdsFor(key) {
  const t = typeOfKey(key);
  if (t === 'word' || t === 'expression') return [key + '|rec', key + '|prod'];
  return [key + '|rec'];
}

/**
 * Aggiunge un elemento alla memoria personale (crea le carte di ripasso).
 * @param {{known?: boolean, unknown?: boolean, ctx?: object}} opts
 */
export function addToMemory(state, key, { known = false, unknown = false, ctx = null, order = 0 } = {}, now = Date.now()) {
  const it = ensureItem(state, key, now);
  const wasIn = it.inMemory;
  it.inMemory = true;
  if (ctx) addContext(it, ctx, now);
  if (unknown) it.markedUnknown = true;
  for (const id of cardIdsFor(key)) {
    if (!state.cards[id]) {
      const c = newCard(id, now);
      c.order = order;
      if (known) {
        // dichiarata già nota: entra direttamente in revisione con intervallo lungo
        c.state = 'review';
        c.interval = 21;
        c.due = now + 21 * 86400000;
        c.reps = 1;
        c.history = [{ t: now, r: RATING.EASY, ivl: 21, declared: true }];
      }
      state.cards[id] = c;
    }
  }
  if (known) it.markedUnknown = false;
  if (!wasIn) daily(state, now).newItems += 1;
  state.updatedAt = now;
  return it;
}

export function removeFromMemory(state, key) {
  const it = state.items[key];
  if (it) it.inMemory = false;
  for (const id of cardIdsFor(key)) delete state.cards[id];
}

/**
 * Registra una risposta su un elemento e propaga ai componenti (statistiche indirette).
 * @param {object} state
 * @param {string} key
 * @param {{correct:boolean, ms?:number, errors?:object[], ctx?:object, expectedKey?:string, givenKey?:string}} res
 * @param {import('./content.js').ContentIndex} [content]
 */
export function recordAnswer(state, key, res, content, now = Date.now()) {
  const it = ensureItem(state, key, now);
  it.exposures += 1;
  if (res.correct) it.correct += 1;
  else it.wrong += 1;
  it.lastReview = now;
  if (res.ms && res.ms > 0 && res.ms < 120000) { it.totalMs += res.ms; it.timed += 1; }
  if (res.correct && it.markedUnknown && it.correct >= 2) it.markedUnknown = false;
  addContext(it, res.ctx, now);
  for (const e of res.errors || []) {
    if (!e || !e.type) continue;
    it.errors[e.type] = (it.errors[e.type] || 0) + 1;
    state.errorTypes[e.type] = (state.errorTypes[e.type] || 0) + 1;
    if (e.pair) {
      state.soundConfusions[e.pair] = (state.soundConfusions[e.pair] || 0) + 1;
      // l'errore di grafia pesa anche sul grafema coinvolto (conoscenza diretta dell'elemento)
      for (const g of pairGraphemes(e.pair)) {
        if (content && !content.get('g:' + g)) continue;
        const gi = ensureItem(state, 'g:' + g, now);
        gi.wrong += 1;
        gi.exposures += 1;
        gi.errors[e.pair] = (gi.errors[e.pair] || 0) + 1;
      }
    }
  }
  if (!res.correct && res.givenKey && res.givenKey !== key) {
    const pk = [key, res.givenKey].sort().join('|');
    state.confusions[pk] = (state.confusions[pk] || 0) + 1;
  }
  if (content) {
    for (const comp of content.componentsOf(key)) {
      const ci = ensureItem(state, comp, now);
      ci.indirect.exposures += 1;
      if (res.correct) ci.indirect.correct += 1;
      else ci.indirect.wrong += 1;
      if (!ci.indirect.words.includes(key)) {
        ci.indirect.words.push(key);
        if (ci.indirect.words.length > 200) ci.indirect.words.shift();
      }
    }
  }
  const d = daily(state, now);
  d.reviews += 1;
  if (res.correct) d.correct += 1;
  else d.wrong += 1;
  state.updatedAt = now;
  return it;
}

const PAIR_GRAPHEMES = {
  dakuten: ['dakuten'], handakuten: ['handakuten'], sokuon: ['sokuon'], chouon: ['chouon'], youon: ['youon'],
  particella: ['particelle'], 'particella-errata': ['particelle'], katakana: ['katakana'], 'kana-simili': ['hiragana', 'katakana'], n: ['n'], lettura: ['kanji']
};
function pairGraphemes(pair) {
  return PAIR_GRAPHEMES[pair] || [];
}

/**
 * Valuta una carta (ripasso flashcard) e aggiorna la memoria.
 */
export function rateCard(state, cardId, rating, { ms = 0, ctx = null, errors = [] } = {}, content, now = Date.now()) {
  const card = state.cards[cardId];
  if (!card) throw new Error('Carta inesistente: ' + cardId);
  state.cards[cardId] = review(card, rating, now);
  const key = cardId.split('|')[0];
  recordAnswer(state, key, { correct: rating >= RATING.HARD, ms, ctx: ctx || { src: 'flashcard', text: '' }, errors }, content, now);
  return state.cards[cardId];
}

/** Aggiunge tempo di studio alla giornata. */
export function addStudyTime(state, ms, now = Date.now()) {
  if (ms > 0 && ms < 30 * 60000) daily(state, now).studyMs += ms;
}

/** Livello di consolidamento 0-5 di un elemento. */
export function itemLevel(state, key) {
  const cards = cardIdsFor(key).map((id) => state.cards[id]).filter(Boolean);
  if (cards.length) {
    const lv = cards.map(consolidation);
    return Math.round(lv.reduce((a, b) => a + b, 0) / lv.length - 0.01);
  }
  const it = state.items[key];
  if (!it) return 0;
  // elementi senza carte: stima dalla conoscenza indiretta e diretta
  const d = it.correct + it.wrong;
  const ind = it.indirect.correct + it.indirect.wrong;
  if (!d && !ind) return 0;
  const acc = (it.correct + it.indirect.correct * 0.5) / Math.max(1, d + ind * 0.5);
  const breadth = it.indirect.words.length;
  if (acc >= 0.85 && breadth >= 8) return 4;
  if (acc >= 0.75 && breadth >= 4) return 3;
  if (acc >= 0.6) return 2;
  return 1;
}

/**
 * Stato di riconoscimento per la colorazione nelle storie:
 * 'known' (verde), 'learning' (giallo), 'unknown' (rosso), null (non valutata).
 */
export function recognitionStatus(state, key) {
  const it = state.items[key];
  if (!it || (!it.inMemory && !it.correct && !it.wrong)) return null;
  if (it.markedUnknown) return 'unknown';
  const rec = state.cards[key + '|rec'];
  const lvl = rec ? consolidation(rec) : itemLevel(state, key);
  if (lvl >= 4) return 'known';
  if (rec && rec.state === 'relearning') return 'unknown';
  if (lvl === 0 && !it.inMemory && it.wrong > it.correct) return 'unknown';
  return 'learning';
}

export function dueCards(state, now = Date.now()) {
  return Object.values(state.cards).filter((c) => isDue(c, now));
}

export function streak(state, now = Date.now()) {
  let n = 0;
  const d = new Date(now);
  if (d.getHours() < 4) d.setDate(d.getDate() - 1);
  // se oggi non si è ancora studiato, la serie conta da ieri
  const todayKey = dayKey(now);
  if (!state.daily[todayKey] || !state.daily[todayKey].reviews) d.setDate(d.getDate() - 1);
  for (;;) {
    const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    if (state.daily[k] && state.daily[k].reviews > 0) { n++; d.setDate(d.getDate() - 1); } else break;
  }
  return n;
}

/** Statistiche per la dashboard. */
export function dashboardStats(state, content, now = Date.now()) {
  const words = Object.values(state.items).filter((i) => i.type === 'word' || i.type === 'expression');
  let known = 0;
  let learning = 0;
  for (const w of words) {
    if (!w.inMemory) continue;
    const l = itemLevel(state, w.key);
    if (l >= 4) known++;
    else learning++;
  }
  const elems = Object.values(state.items).filter((i) => i.type === 'root' || i.type === 'affix');
  const elemsKnown = elems.filter((e) => itemLevel(state, e.key) >= 3).length;
  const due = dueCards(state, now).length;
  const today = state.daily[dayKey(now)] || { reviews: 0, studyMs: 0, correct: 0, wrong: 0 };
  const week = [];
  for (let i = 6; i >= 0; i--) {
    const k = dayKey(now - i * 86400000);
    const d = state.daily[k] || { reviews: 0, correct: 0, studyMs: 0 };
    week.push({ day: k, reviews: d.reviews, correct: d.correct, studyMs: d.studyMs });
  }
  const level = currentLevel(state, content);
  return { known, learning, due, elemsKnown, elemsTotal: (content?.elements.roots.length || 0) + (content?.elements.affixes.length || 0), today, week, streak: streak(state, now), level };
}

/**
 * Livello attuale: il primo livello non ancora padroneggiato.
 * Un livello è padroneggiato se ≥ 80% del suo lessico ha consolidamento ≥ 3
 * E tutti i test di unità sono superati (≥ 80%). Completare le lezioni non basta.
 */
export function currentLevel(state, content) {
  if (!content) return { id: 'N5', progress: 0 };
  const levels = (content.course.levels || []).map((l) => l.id);
  for (const lv of levels) {
    const p = levelProgress(state, content, lv);
    if (!p.mastered) return { id: lv, progress: p.progress, detail: p };
  }
  const last = levels[levels.length - 1] || 'N5';
  return { id: last, progress: 1, detail: levelProgress(state, content, last) };
}

export function levelProgress(state, content, lv) {
  const words = content.wordsOfLevel(lv);
  const consolidated = words.filter((w) => itemLevel(state, w.key) >= 3).length;
  const vocab = words.length ? consolidated / words.length : 0;
  const lvl = (content.course.levels || []).find((l) => l.id === lv);
  const units = lvl ? lvl.units : [];
  const passed = units.filter((u) => (state.unitTests[u.id]?.best || 0) >= 0.8).length;
  const tests = units.length ? passed / units.length : 0;
  const lessons = units.flatMap((u) => u.lessons);
  const done = lessons.filter((l) => state.lessons[l.id]?.completedAt).length;
  const lessonsP = lessons.length ? done / lessons.length : 0;
  const progress = 0.5 * vocab + 0.3 * tests + 0.2 * lessonsP;
  return { vocab, tests, lessons: lessonsP, progress, mastered: vocab >= 0.8 && tests >= 1 && units.length > 0, words: words.length, consolidated };
}

/**
 * Stato di padronanza di una lezione: "completata" non implica "consolidata".
 */
export function lessonMastery(state, content, lesson) {
  const rec = state.lessons[lesson.id];
  const keys = (lesson.words || []).map((id) => (content.word(id)?.key)).filter(Boolean);
  const lv = keys.map((k) => itemLevel(state, k));
  const avg = lv.length ? lv.reduce((a, b) => a + b, 0) / lv.length : 0;
  const score = rec?.bestScore || 0;
  let status = 'nuova';
  if (rec?.completedAt) status = 'completata';
  if (rec?.completedAt && score >= 0.8 && avg >= 3) status = 'consolidata';
  return { status, avgLevel: avg, bestScore: score, completed: Boolean(rec?.completedAt) };
}

/** "Le mie lacune". */
export function gaps(state, content) {
  const items = Object.values(state.items);
  const forgotten = items
    .map((i) => ({ i, lapses: cardIdsFor(i.key).reduce((s, id) => s + (state.cards[id]?.lapses || 0), 0) }))
    .filter((x) => x.lapses >= 2 || (x.i.wrong >= 3 && x.i.wrong >= x.i.correct))
    .sort((a, b) => b.lapses - a.lapses || b.i.wrong - a.i.wrong)
    .slice(0, 30)
    .map((x) => ({ key: x.i.key, lapses: x.lapses, wrong: x.i.wrong }));
  const confused = Object.entries(state.confusions)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 20)
    .map(([k, n]) => ({ keys: k.split('|'), n }));
  const errors = Object.entries(state.errorTypes).sort((a, b) => b[1] - a[1]).map(([type, n]) => ({ type, n }));
  const grammar = items
    .filter((i) => i.type === 'grammar')
    .map((i) => {
      const c = i.correct + i.indirect.correct;
      const w = i.wrong + i.indirect.wrong;
      return { key: i.key, acc: c / Math.max(1, c + w), n: c + w };
    })
    .filter((g) => g.n >= 3 && g.acc < 0.75)
    .sort((a, b) => a.acc - b.acc);
  const sounds = Object.entries(state.soundConfusions).sort((a, b) => b[1] - a[1]).map(([pair, n]) => ({ pair, n }));
  return { forgotten, confused, errors, grammar, sounds };
}

/** Carte per una sessione di ripasso mirata alle lacune. */
export function gapSessionCards(state, content, limit = 30) {
  const g = gaps(state, content);
  const keys = new Set(g.forgotten.map((f) => f.key));
  for (const c of g.confused) for (const k of c.keys) keys.add(k);
  // parole che contengono i suoni confusi più spesso
  const soundGraph = PAIR_GRAPHEMES;
  for (const s of g.sounds.slice(0, 3)) {
    for (const gid of soundGraph[s.pair] || []) {
      for (const wk of content?.derivedFrom('g:' + gid) || []) if (state.items[wk]?.inMemory) keys.add(wk);
    }
  }
  for (const gr of g.grammar) for (const wk of content?.derivedFrom(gr.key) || []) if (state.items[wk]?.inMemory) keys.add(wk);
  const out = [];
  for (const k of keys) for (const id of cardIdsFor(k)) if (state.cards[id] && state.cards[id].state !== 'new') out.push(state.cards[id]);
  return out.slice(0, limit);
}

/** Andamento cumulativo: elementi in memoria per giorno (ultimi n giorni). */
export function growthSeries(state, days = 30, now = Date.now()) {
  const out = [];
  const items = Object.values(state.items).filter((i) => i.inMemory && (i.type === 'word' || i.type === 'expression'));
  for (let i = days - 1; i >= 0; i--) {
    const end = now - i * 86400000;
    out.push({ day: dayKey(end), count: items.filter((x) => x.firstSeen <= end).length });
  }
  return out;
}
