/**
 * Ripetizione dilazionata (variante dell'algoritmo SM-2 usato da Anki).
 *
 * Valutazioni (in ordine di difficoltà percepita):
 *   1 = "Non conoscevo la risposta"   (Again)
 *   2 = "Difficile"                    (Hard)
 *   3 = "Ricordato con fatica"         (Good)
 *   4 = "Facile"                       (Easy)
 *
 * Stati: new → learning → review ⇄ relearning.
 * - In apprendimento la carta passa per brevi passi (1 min, 10 min) prima di "laurearsi".
 * - In revisione l'intervallo cresce moltiplicando per il fattore di facilità (ease).
 * - Gli errori riducono l'ease: le carte difficili tornano più spesso.
 * Tutti i tempi sono in millisecondi (timestamp), gli intervalli di revisione in giorni.
 */

export const RATING = { AGAIN: 1, HARD: 2, GOOD: 3, EASY: 4 };
export const RATING_LABELS = {
  1: 'Non conoscevo la risposta',
  2: 'Difficile',
  3: 'Ricordato con fatica',
  4: 'Facile'
};

const MIN = 60 * 1000;
const DAY = 24 * 60 * MIN;

export const DEFAULTS = {
  learningSteps: [1 * MIN, 10 * MIN],
  relearningSteps: [10 * MIN],
  graduatingInterval: 1, // giorni
  easyInterval: 4,
  startingEase: 2.5,
  minEase: 1.3,
  easyBonus: 1.3,
  hardFactor: 1.2,
  lapseFactor: 0.3, // nuovo intervallo dopo un errore = vecchio × 0.3 (min 1 giorno)
  maxInterval: 3650
};

/** Crea una nuova carta. */
export function newCard(id, now = Date.now()) {
  return {
    id,
    state: 'new',
    ease: DEFAULTS.startingEase,
    interval: 0,
    step: 0,
    due: now,
    reps: 0,
    lapses: 0,
    created: now,
    lastReview: null,
    history: [] // [{t, r, ivl}] ultime 20 valutazioni
  };
}

function dayStart(ts) {
  const d = new Date(ts);
  d.setHours(4, 0, 0, 0); // il "giorno di studio" inizia alle 4 come in Anki
  if (ts < d.getTime()) d.setDate(d.getDate() - 1);
  return d.getTime();
}

function dueFromDays(now, days) {
  return dayStart(now) + Math.round(days) * DAY;
}

/**
 * Applica una valutazione e restituisce una NUOVA carta (immutabile).
 * @param {object} card
 * @param {1|2|3|4} rating
 * @param {number} [now]
 * @param {object} [opts] parametri (default DEFAULTS)
 */
export function review(card, rating, now = Date.now(), opts = DEFAULTS) {
  if (![1, 2, 3, 4].includes(rating)) throw new Error('Valutazione non valida: ' + rating);
  const c = { ...card, history: [...(card.history || [])] };
  c.reps += 1;
  c.lastReview = now;

  if (c.state === 'new' || c.state === 'learning' || c.state === 'relearning') {
    const steps = c.state === 'relearning' ? opts.relearningSteps : opts.learningSteps;
    if (c.state === 'new') c.state = 'learning';
    if (rating === RATING.AGAIN) {
      c.step = 0;
      c.due = now + steps[0];
    } else if (rating === RATING.HARD) {
      // ripete il passo corrente con un tempo intermedio
      const cur = steps[c.step] ?? steps[steps.length - 1];
      const next = steps[c.step + 1] ?? cur * 1.5;
      c.due = now + Math.round((cur + next) / 2);
    } else if (rating === RATING.GOOD) {
      if (c.step + 1 < steps.length) {
        c.step += 1;
        c.due = now + steps[c.step];
      } else {
        graduate(c, now, c.state === 'relearning' ? Math.max(1, c.interval) : opts.graduatingInterval);
      }
    } else {
      // EASY
      const ivl = c.state === 'relearning' ? Math.max(1, c.interval) + 1 : opts.easyInterval;
      graduate(c, now, ivl);
    }
  } else {
    // review
    const prev = Math.max(1, c.interval);
    if (rating === RATING.AGAIN) {
      c.lapses += 1;
      c.ease = Math.max(opts.minEase, c.ease - 0.2);
      c.interval = Math.max(1, Math.round(prev * opts.lapseFactor));
      c.state = 'relearning';
      c.step = 0;
      c.due = now + opts.relearningSteps[0];
    } else {
      const goodIvl = Math.max(prev + 1, Math.round(prev * c.ease));
      let ivl;
      if (rating === RATING.HARD) {
        c.ease = Math.max(opts.minEase, c.ease - 0.15);
        ivl = Math.min(goodIvl - 1 > prev ? goodIvl - 1 : prev + 1, Math.max(prev + 1, prev * opts.hardFactor));
      } else if (rating === RATING.GOOD) {
        ivl = goodIvl;
      } else {
        ivl = Math.max(goodIvl + 1, prev * c.ease * opts.easyBonus);
        c.ease = c.ease + 0.15;
      }
      c.interval = Math.min(opts.maxInterval, Math.round(ivl));
      c.due = dueFromDays(now, c.interval);
    }
  }
  c.history.push({ t: now, r: rating, ivl: c.interval });
  if (c.history.length > 20) c.history.shift();
  return c;
}

function graduate(c, now, days) {
  c.state = 'review';
  c.step = 0;
  c.interval = Math.max(1, Math.round(days));
  c.due = dueFromDays(now, c.interval);
}

/** Anteprima del prossimo intervallo per ciascuna valutazione (testo breve). */
export function previewIntervals(card, now = Date.now()) {
  const out = {};
  for (const r of [1, 2, 3, 4]) {
    const n = review(card, r, now);
    out[r] = formatDelay(n.due - now);
  }
  return out;
}

export function formatDelay(ms) {
  if (ms < 60 * MIN) return `${Math.max(1, Math.round(ms / MIN))} min`;
  if (ms < DAY) return `${Math.round(ms / (60 * MIN))} h`;
  const d = Math.round(ms / DAY);
  if (d < 31) return `${d} g`;
  if (d < 365) return `${Math.round(d / 30)} mesi`;
  return `${(d / 365).toFixed(1)} anni`;
}

export function isDue(card, now = Date.now()) {
  return card.state !== 'new' && card.due <= now;
}

/**
 * Livello di consolidamento 0-5 a partire dalla carta.
 * 0 = mai studiata, 1 = in apprendimento, 2 = intervallo < 7 g, 3 = < 21 g,
 * 4 = ≥ 21 g (consolidata), 5 = ≥ 60 g con buona accuratezza.
 */
export function consolidation(card) {
  if (!card || card.state === 'new') return 0;
  if (card.state === 'learning' || card.state === 'relearning') return 1;
  if (card.interval < 7) return 2;
  if (card.interval < 21) return 3;
  const hist = card.history || [];
  const ok = hist.filter((h) => h.r >= 2).length / Math.max(1, hist.length);
  if (card.interval >= 60 && ok >= 0.85) return 5;
  return 4;
}

/**
 * Costruisce la coda di una sessione: prima le carte in (ri)apprendimento scadute,
 * poi le revisioni scadute (le più in ritardo e con ease più bassa prima),
 * infine fino a `newLimit` carte nuove.
 */
export function buildQueue(cards, { now = Date.now(), newLimit = 10, reviewLimit = 200 } = {}) {
  const learning = cards.filter((c) => (c.state === 'learning' || c.state === 'relearning') && c.due <= now + 20 * MIN);
  const reviews = cards
    .filter((c) => c.state === 'review' && c.due <= now)
    .sort((a, b) => a.due - b.due || a.ease - b.ease)
    .slice(0, reviewLimit);
  const fresh = cards.filter((c) => c.state === 'new').sort((a, b) => (a.order ?? 0) - (b.order ?? 0) || a.created - b.created).slice(0, newLimit);
  return [...learning.sort((a, b) => a.due - b.due), ...reviews, ...fresh];
}

export const _internal = { dayStart, DAY, MIN };
