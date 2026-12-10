/**
 * Correzione delle risposte con diagnosi dell'errore (offline, a regole) — giapponese.
 *
 * Le risposte in giapponese possono essere scritte in kana, in kanji o in romaji (convertito in kana).
 * Errori riconosciuti: dakuten ゛ / handakuten ゜, っ piccolo, vocali lunghe, ゃゅょ piccoli,
 * scrittura delle particelle (は/わ, を/お, へ/え), particella sbagliata, hiragana al posto del katakana,
 * ordine delle parole, refusi.
 */
import { toHiragana, romajiToKana, kanaToRomaji, plain, readingOf, parseJa, stripDakuten, longVowelKey, bigYouon, hasKatakana, SOUND_PAIRS } from './phonology.js';

export const ERROR_LABELS = {
  dakuten: 'Dakuten ゛ / handakuten ゜',
  sokuon: 'っ piccolo (consonante doppia)',
  chouon: 'Vocale lunga',
  youon: 'ゃ ゅ ょ piccoli',
  particella: 'Scrittura della particella (は/を/へ)',
  'particella-errata': 'Particella sbagliata',
  katakana: 'Hiragana al posto del katakana',
  'kana-simili': 'Kana dalla forma simile',
  lettura: 'Lettura dei kanji',
  refuso: 'Errore di battitura',
  'parola-errata': 'Parola errata',
  ordine: 'Ordine delle parole',
  forma: 'Forma del verbo o dell\'aggettivo'
};

const IT_ARTICLES = /^(il|lo|la|i|gli|le|un|uno|una|l'|un')\s*/;
const PARTICLES = ['は', 'が', 'を', 'に', 'で', 'へ', 'と', 'も', 'の', 'から', 'まで', 'より', 'や', 'か', 'ね', 'よ'];
const PUNCT = /[。、！？!?,.「」『』\s]/g;
const surfOf = (a) => plain(a).replace(PUNCT, '');
const readOf = (a) => toHiragana(readingOf(a)).replace(PUNCT, '');
const note = (id) => (SOUND_PAIRS.find((p) => p.id === id) || {}).note || '';

export function normalize(s, { keepCase = false } = {}) {
  let t = String(s || '').normalize('NFC');
  if (!keepCase) t = t.toLowerCase();
  return t
    .replace(/[“”„«»"「」『』]/g, '')
    .replace(/’/g, "'")
    .replace(/[.!?,;:…。、！？]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function levenshtein(a, b) {
  if (a === b) return 0;
  const m = a.length;
  const n = b.length;
  if (!m) return n;
  if (!n) return m;
  let prev = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[n];
}

export function expandAlternatives(list) {
  const out = [];
  for (const item of [].concat(list)) {
    for (const alt of String(item).split(/\s+\/\s+/)) {
      const clean = alt.replace(/\([^)]*\)/g, '').replace(/（[^）]*）/g, '').replace(/\s+/g, ' ').trim();
      if (clean) out.push(clean);
    }
  }
  return out;
}

/** Riduce una risposta giapponese a kana senza spazi né punteggiatura (il romaji viene convertito). */
export function toKanaAnswer(s) {
  let t = String(s || '').normalize('NFC').replace(/[\s。、！？!?,.「」・]/g, '');
  if (/[a-zA-Zāīūēō]/.test(t)) t = romajiToKana(t);
  return toHiragana(t);
}

/** Diagnostica la differenza tra due stringhe in kana (risposta, attesa). */
export function diagnoseKana(u, e, { expectedSurface = '' } = {}) {
  if (u === e) return [];
  if (stripDakuten(u) === stripDakuten(e)) {
    const hand = /[ぱぴぷぺぽ]/.test(u + e);
    return [{ type: 'dakuten', pair: hand ? 'handakuten' : 'dakuten', message: `Controlla ${hand ? 'il cerchietto ゜' : 'i trattini ゛'}: si scrive「${e}」. ${note(hand ? 'handakuten' : 'dakuten')}` }];
  }
  if (u.replace(/っ/g, '') === e.replace(/っ/g, '')) return [{ type: 'sokuon', pair: 'sokuon', message: `Attenzione alla っ piccola: si scrive「${e}」. ${note('sokuon')}` }];
  if (bigYouon(u) === bigYouon(e)) return [{ type: 'youon', pair: 'youon', message: `ゃ ゅ ょ devono essere piccoli: si scrive「${e}」. ${note('youon')}` }];
  if (longVowelKey(u) === longVowelKey(e)) return [{ type: 'chouon', pair: 'chouon', message: `Vocale lunga: si scrive「${e}」. ${note('chouon')}` }];
  const partSwap = (x) => x.replace(/わ/g, 'は').replace(/お/g, 'を').replace(/え/g, 'へ');
  if (partSwap(u) === partSwap(e)) return [{ type: 'particella', pair: 'particella', message: `Le particelle si scrivono は, を, へ (lette wa, o, e): 「${e}」.` }];
  if (u.replace(/ん/g, '') === e.replace(/ん/g, '') ) return [{ type: 'refuso', pair: 'n', message: `Controlla la ん: si scrive「${e}」. ${note('n')}` }];
  const d = levenshtein(u, e);
  if (d === 1 && e.length >= 3) return [{ type: 'refuso', message: `Quasi: si scrive「${e}」${expectedSurface && expectedSurface !== e ? `（${expectedSurface}）` : ''}.` }];
  return [{ type: 'parola-errata', message: `La forma attesa è「${expectedSurface || e}」${expectedSurface && expectedSurface !== e ? `（${e}）` : ''}.` }];
}

/** Prova a sostituire una particella dell'attesa: se così si ottiene la risposta, l'errore è la particella. */
function particleError(uk, expected) {
  const toks = parseJa(expected).filter((t) => t.w);
  for (let i = 0; i < toks.length; i++) {
    if (!PARTICLES.includes(toks[i].w)) continue;
    if (toks.filter((_, j) => j !== i).map((t) => toHiragana(t.r)).join('') === uk) return { type: 'particella-errata', pair: 'particella-errata', message: `Manca la particella「${toks[i].w}」. ${note('particella-errata')}` };
    for (const p of PARTICLES) {
      if (p === toks[i].w) continue;
      const alt = toks.map((t, j) => (j === i ? p : toHiragana(t.r))).join('');
      if (alt === uk) return { type: 'particella-errata', pair: 'particella-errata', message: `Particella sbagliata: qui serve「${toks[i].w}」, non「${p}」. ${note('particella-errata')}` };
    }
  }
  return null;
}

function orderError(uk, expected) {
  const toks = parseJa(expected).filter((t) => t.w).map((t) => toHiragana(t.r));
  if (toks.length < 3) return null;
  if ([...uk].sort().join('') !== [...toks.join('')].sort().join('')) return null;
  // la risposta è composta dagli stessi blocchi?
  const pieces = [...toks].sort((a, b) => b.length - a.length);
  let rest = uk;
  const used = [];
  const tryTake = (s, avail) => {
    if (!s) return true;
    for (let k = 0; k < avail.length; k++) if (s.startsWith(avail[k])) { const n = avail.slice(0, k).concat(avail.slice(k + 1)); if (tryTake(s.slice(avail[k].length), n)) return true; }
    return false;
  };
  return tryTake(rest, pieces) && !used.length ? { type: 'ordine', message: 'Le parole sono giuste ma l\'ordine no. In giapponese il verbo va alla fine e le particelle seguono la parola a cui si riferiscono.' } : null;
}

/**
 * @param {string} answer
 * @param {string|string[]} expected testo/i atteso/i (formato sorgente con furigana ammesso)
 * @param {{lang?: 'ja'|'it'}} opts
 */
export function checkAnswer(answer, expected, { lang = 'ja' } = {}) {
  const alts = expandAlternatives(expected);
  const ua = normalize(answer);
  if (!ua) return { correct: false, near: false, best: alts[0], errors: [], message: 'Nessuna risposta.' };

  if (lang === 'it') {
    const strip = (s) => (normalize(String(s).replace(/\([^)]*\)/g, ' '))).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(IT_ARTICLES, '').replace(/'/g, ' ').replace(/\s+/g, ' ').trim();
    const uu = strip(answer);
    let best = alts[0];
    let bestD = Infinity;
    for (const a of alts) { const dd = levenshtein(uu, strip(a)); if (dd < bestD) { bestD = dd; best = a; } }
    if (bestD === 0) return { correct: true, near: false, best, errors: [], message: 'Corretto!' };
    if (bestD <= 1 && strip(best).length >= 5) return { correct: true, near: true, best, errors: [{ type: 'refuso' }], message: `Corretto (piccolo refuso): "${best}".` };
    return { correct: false, near: false, best, errors: [], uncertain: true, message: `Risposta prevista: "${alts.join('" oppure "')}". Se la tua traduzione ha lo stesso significato puoi segnarla come giusta.` };
  }

  // ---- giapponese
  if (/\[/.test(answer)) answer = plain(answer);
  const userRaw = String(answer).normalize('NFC').replace(/[\s。、！？!?,.「」]/g, '');
  const uk = toKanaAnswer(answer);
  const romajiTyped = /[a-zA-Z]/.test(answer);
  let best = alts[0];
  let bestD = Infinity;
  for (const a of alts) {
    const surf = surfOf(a);
    const read = readOf(a);
    if (userRaw === surf || uk === read || (!romajiTyped && toHiragana(userRaw) === toHiragana(surf))) {
      // corretto; segnala hiragana usato al posto del katakana
      if (hasKatakana(surf) && !romajiTyped && userRaw !== surf && !/[\u30a0-\u30ff]/.test(userRaw)) {
        return { correct: true, near: true, best: a, errors: [{ type: 'katakana', pair: 'katakana', message: `Corretto, ma di solito si scrive in katakana: 「${surf}」.` }], message: `Quasi perfetto: si scrive in katakana「${surf}」.` };
      }
      return { correct: true, near: false, best: a, errors: [], message: 'Corretto!' };
    }
    // risposta in romaji con particelle scritte come si leggono (wa, o, e)
    if (romajiTyped) {
      const ru = String(answer).toLowerCase().replace(/[^a-zāīūēō']/g, '');
      const toksR = parseJa(a).filter((t) => t.w).map((t) => (['は', 'を', 'へ'].includes(t.w) && t.w === t.r ? { は: 'wa', を: 'o', へ: 'e' }[t.w] : kanaToRomaji(t.r))).join('');
      if (romajiToKana(ru) === romajiToKana(toksR) || ru === toksR) return { correct: true, near: false, best: a, errors: [], message: 'Corretto!' };
    }
    const d = levenshtein(uk, read);
    if (d < bestD) { bestD = d; best = a; }
  }
  const surf = surfOf(best);
  const read = readOf(best);
  const pe = particleError(uk, best);
  if (pe) return { correct: false, near: false, best, errors: [pe], message: pe.message };
  const oe = orderError(uk, best);
  if (oe) return { correct: false, near: false, best, errors: [oe], message: `${oe.message} Corretto: 「${surf}」.` };
  // risposta con kanji diversa dall'attesa: confronto sulla grafia
  const errors = /[\u4e00-\u9fff]/.test(userRaw) ? [{ type: 'parola-errata', message: `La forma attesa è「${surf}」（${read}）.` }] : diagnoseKana(uk, read, { expectedSurface: surf });
  const onlyMinor = errors.length > 0 && errors.every((x) => ['dakuten', 'sokuon', 'chouon', 'youon', 'particella', 'refuso', 'katakana'].includes(x.type)) && levenshtein(uk, read) <= 2;
  return { correct: false, near: onlyMinor, best, errors, message: (onlyMinor ? 'Quasi corretto. ' : '') + errors.map((x) => x.message).join(' ') };
}
