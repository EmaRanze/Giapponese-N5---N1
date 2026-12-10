/**
 * Generazione degli esercizi a partire dai contenuti (giapponese).
 *
 * Tipi: mc (scelta multipla), reorder (riordino), tr-it-es (italiano → giapponese),
 * tr-es-it (giapponese → italiano), letter (kana mancante o simile), cloze (parola mancante),
 * reading (lettura dei kanji), kanji (scrittura in kanji), particle (particella),
 * form (forme del verbo/aggettivo), listen (ascolto), build (costruzione di frasi),
 * morph (significato dei kanji), dialogue (completamento di dialoghi).
 * Nota: i nomi "tr-it-es"/"tr-es-it" e il campo "es" indicano la lingua di studio
 * (qui il giapponese): sono condivisi con le app di spagnolo e tedesco.
 * I testi giapponesi sono nel formato sorgente con furigana (私[わたし] は …).
 */
import { parseJa, toHiragana, CONFUSABLE_KANA, morae, isKanji } from './phonology.js';
import { conjugate, FORM_LIST, ADJ_FORM_LIST } from './conjugate.js';
import { tokenize, LEVELS } from './content.js';

export const EXERCISE_LABELS = {
  mc: 'Scelta multipla',
  reorder: 'Riordina le parole',
  'tr-it-es': 'Traduci in giapponese',
  'tr-es-it': 'Traduci in italiano',
  letter: 'Kana giusto',
  cloze: 'Parola mancante',
  reading: 'Lettura dei kanji',
  kanji: 'Scrittura in kanji',
  particle: 'Particella',
  form: 'Forma del verbo / aggettivo',
  listen: 'Ascolto',
  build: 'Costruisci la frase',
  morph: 'Significato dei kanji',
  dialogue: 'Completa il dialogo',
  tf: 'Vero o falso',
  stress: 'More'
};

export function rng(seed = Date.now()) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle(arr, r = Math.random) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function pick(arr, n, r, exclude = new Set()) {
  return shuffle([...new Set(arr)].filter((x) => !exclude.has(x)), r).slice(0, n);
}

/** Forma sorgente di un token (con furigana). */
export function tokSrc(t) {
  return (t.ruby || [[t.w, null]]).map(([b, rt]) => (rt ? `${b}[${rt}]` : b)).join('');
}

function wordsSentence(s) {
  return tokenize(s).filter((t) => t.w).map(tokSrc);
}

/** Forma da mostrare di una parola del lessico (con furigana). */
export function displayForm(w) {
  return w.ruby || w.es;
}

function sameKind(content, w) {
  const lvIdx = LEVELS.indexOf(w.level);
  const near = content.lexicon.filter((x) => x.id !== w.id && x.pos === w.pos && Math.abs(LEVELS.indexOf(x.level) - lvIdx) <= 1);
  if (near.length >= 3) return near;
  const samePos = content.lexicon.filter((x) => x.id !== w.id && x.pos === w.pos);
  if (samePos.length >= 3) return samePos;
  return content.lexicon.filter((x) => x.id !== w.id && x.type === w.type);
}

export function mcMeaning(content, w, r) {
  const pool = sameKind(content, w).filter((x) => x.it[0] !== w.it[0]);
  const opts = shuffle([w.it[0], ...pick(pool.map((x) => x.it[0]), 3, r, new Set([w.it[0]]))], r);
  return { type: 'mc', itemKey: w.key, prompt: 'Che cosa significa?', question: displayForm(w), speak: w.es, options: [...new Set(opts)], answer: w.it[0], lang: 'it', explain: w.note || '' };
}

export function mcTarget(content, w, r) {
  const pool = sameKind(content, w);
  const opts = shuffle([displayForm(w), ...pick(pool.map(displayForm), 3, r, new Set([displayForm(w)]))], r);
  return { type: 'mc', itemKey: w.key, prompt: 'Come si dice in giapponese?', question: w.it[0], options: [...new Set(opts)], answer: displayForm(w), lang: 'ja' };
}

export function translateWord(w, dir) {
  if (dir === 'it-es') return { type: 'tr-it-es', itemKey: w.key, prompt: 'Scrivi in giapponese (kana, kanji o romaji)', question: w.it.join(', '), answer: [displayForm(w), ...(w.alt || [])], fullAnswer: displayForm(w), lang: 'ja', speakAnswer: w.es };
  return { type: 'tr-es-it', itemKey: w.key, prompt: 'Scrivi in italiano', question: displayForm(w), speak: w.es, answer: w.it, lang: 'it' };
}

export function translateSentence(s, dir, itemKey) {
  if (dir === 'it-es') return { type: 'tr-it-es', itemKey, prompt: 'Traduci in giapponese (kana, kanji o romaji)', question: s.it, answer: [s.es, ...(s.altEs || [])], fullAnswer: s.es, lang: 'ja', speakAnswer: s.es };
  return { type: 'tr-es-it', itemKey, prompt: 'Traduci in italiano', question: s.es, speak: s.es, answer: [s.it, ...(s.altIt || [])], lang: 'it' };
}

export function reorder(s, r, itemKey) {
  const toks = wordsSentence(s.es);
  if (toks.length < 3 || toks.length > 10) return null;
  return { type: 'reorder', itemKey, prompt: 'Riordina le parole', question: s.it, tokens: shuffle(toks, r), answer: s.es, fullAnswer: s.es, lang: 'ja', speakAnswer: s.es };
}

export function build(content, s, r, itemKey) {
  const toks = wordsSentence(s.es);
  if (toks.length < 3 || toks.length > 10) return null;
  const extra = pick(content.lexicon.filter((w) => w.level === 'N5' && w.type === 'word' && !toks.includes(displayForm(w))).map(displayForm), 2, r);
  return { type: 'build', itemKey, prompt: 'Costruisci la frase in giapponese (ci sono parole in più)', question: s.it, tokens: shuffle([...toks, ...extra], r), answer: s.es, fullAnswer: s.es, lang: 'ja', speakAnswer: s.es };
}

// ---------------------------------------------------------------- kana
const DAKU_PAIRS = { か: 'が', き: 'ぎ', く: 'ぐ', け: 'げ', こ: 'ご', さ: 'ざ', し: 'じ', す: 'ず', せ: 'ぜ', そ: 'ぞ', た: 'だ', ち: 'ぢ', つ: 'づ', て: 'で', と: 'ど', は: 'ば', ひ: 'び', ふ: 'ぶ', へ: 'べ', ほ: 'ぼ' };
const UNDAKU = Object.fromEntries(Object.entries(DAKU_PAIRS).map(([a, b]) => [b, a]));
const HANDAKU = { ぱ: 'ば', ぴ: 'び', ぷ: 'ぶ', ぺ: 'べ', ぽ: 'ぼ' };

/** Varianti sbagliate plausibili di una lettura in kana (dakuten, っ, vocali lunghe, ゃゅょ). */
export function kanaVariants(k) {
  const out = new Set();
  const chars = [...k];
  chars.forEach((c, i) => {
    const sw = DAKU_PAIRS[c] || UNDAKU[c] || HANDAKU[c];
    if (sw) out.add(chars.slice(0, i).join('') + sw + chars.slice(i + 1).join(''));
    if (c === 'っ') out.add(chars.slice(0, i).join('') + chars.slice(i + 1).join(''));
    if ('ゃゅょ'.includes(c)) out.add(chars.slice(0, i).join('') + { ゃ: 'や', ゅ: 'ゆ', ょ: 'よ' }[c] + chars.slice(i + 1).join(''));
    if (c === 'う' && i > 0) out.add(chars.slice(0, i).join('') + chars.slice(i + 1).join(''));
    if (c === 'い' && i > 0 && /[えけせてねへめれげぜでべぺ]/.test(chars[i - 1])) out.add(chars.slice(0, i).join('') + chars.slice(i + 1).join(''));
  });
  // vocale allungata dove non c'è
  if (chars.length >= 2 && /[おこそとのほもよろ]/.test(chars[0]) && chars[1] !== 'う') out.add(chars[0] + 'う' + chars.slice(1).join(''));
  if (chars.length >= 2 && chars[1] !== 'っ' && /[かきくけこさしすせそたちつてとぱぴぷぺぽ]/.test(chars[2] || '')) out.add(chars[0] + 'っ' + chars.slice(1).join(''));
  out.delete(k);
  return [...out];
}

/** Lettura di una parola scritta in kanji. */
export function reading(content, w, r) {
  if (!/[一-鿿]/.test(w.es) || !w.kana) return null;
  const k = toHiragana(w.kana);
  let wrong = kanaVariants(k);
  if (wrong.length < 3) wrong = wrong.concat(sameKind(content, w).filter((x) => x.kana && x.kana.length === k.length).map((x) => toHiragana(x.kana)));
  const opts = shuffle([k, ...pick(wrong, 3, r, new Set([k]))], r);
  if (opts.length < 3) return null;
  return { type: 'reading', itemKey: w.key, prompt: `Come si legge? (${w.it[0]})`, question: w.es, options: opts, answer: k, lang: 'ja', fullAnswer: displayForm(w), speak: w.es, pair: 'lettura', explain: w.note || '' };
}

/** Scegli la grafia in kanji giusta per una lettura. */
export function kanjiWriting(content, w, r) {
  if (!/[一-鿿]/.test(w.es) || !w.kana) return null;
  const myKanji = [...w.es].filter(isKanji);
  const pool = content.lexicon.filter((x) => x.id !== w.id && /[一-鿿]/.test(x.es) && (x.pos === w.pos || [...x.es].some((c) => myKanji.includes(c))));
  const share = pool.filter((x) => [...x.es].some((c) => myKanji.includes(c))).map((x) => x.es);
  const opts = shuffle([w.es, ...pick(share.length >= 3 ? share : pool.map((x) => x.es), 3, r, new Set([w.es]))], r);
  if (opts.length < 3) return null;
  return { type: 'kanji', itemKey: w.key, prompt: `Quale grafia corrisponde a「${toHiragana(w.kana)}」(${w.it[0]})?`, question: '', options: opts, answer: w.es, lang: 'ja', fullAnswer: displayForm(w), speak: w.es, pair: 'lettura' };
}

/** Kana giusto: una kana della parola è nascosta; si sceglie tra kana simili o con/senza dakuten. */
export function letter(w, r) {
  const k = w.kana && !/[一-鿿]/.test(w.es) ? w.es : null; // solo parole scritte in kana
  if (!k || k.length < 2 || /\s/.test(k)) return null;
  const chars = [...k];
  const cands = [];
  chars.forEach((c, i) => {
    const conf = CONFUSABLE_KANA.find((g) => g.includes(c));
    if (conf) cands.push({ i, opts: conf, pair: 'kana-simili' });
    const sw = DAKU_PAIRS[c] || UNDAKU[c] || HANDAKU[c];
    if (sw) cands.push({ i, opts: [c, sw], pair: 'dakuten' });
    if (c === 'っ') cands.push({ i, opts: ['っ', 'つ'], pair: 'sokuon' });
    if ('ゃゅょャュョ'.includes(c)) cands.push({ i, opts: [c, { ゃ: 'や', ゅ: 'ゆ', ょ: 'よ', ャ: 'ヤ', ュ: 'ユ', ョ: 'ヨ' }[c]], pair: 'youon' });
  });
  if (!cands.length) return null;
  const c = cands[Math.floor(r() * cands.length)];
  const orig = chars[c.i];
  const masked = chars.map((x, j) => (j === c.i ? '＿' : x)).join('');
  return { type: 'letter', itemKey: w.key, prompt: `Quale kana manca? (${w.it[0]})`, question: masked, options: shuffle([...new Set([orig, ...c.opts])], r), answer: orig, lang: 'ja', fullAnswer: displayForm(w), pair: c.pair, speak: w.es };
}

const PARTICLE_SET = ['は', 'が', 'を', 'に', 'で', 'へ', 'と', 'も', 'の', 'から', 'まで'];
/** Particella mancante nella frase d'esempio. */
export function particle(w, r) {
  if (!w.ex || !w.ex.es) return null;
  const toks = tokenize(w.ex.es);
  const idxs = toks.map((t, i) => (t.w && PARTICLE_SET.includes(t.w) ? i : -1)).filter((i) => i >= 0);
  if (!idxs.length) return null;
  const idx = idxs[Math.floor(r() * idxs.length)];
  const ans = toks[idx].w;
  const q = toks.map((t, i) => (i === idx ? '（＿）' : t.w ? tokSrc(t) : t.p)).join(' ');
  const wrong = { は: ['が', 'を', 'も'], が: ['は', 'を', 'に'], を: ['が', 'に', 'で'], に: ['で', 'へ', 'を'], で: ['に', 'を', 'へ'], へ: ['に', 'で', 'を'], と: ['に', 'も', 'や'], も: ['は', 'が', 'と'], の: ['が', 'に', 'は'], から: ['まで', 'に', 'で'], まで: ['から', 'に', 'へ'] }[ans] || ['は', 'が', 'を'];
  return { type: 'particle', itemKey: w.key, prompt: `Quale particella manca? (${w.ex.it})`, question: q, options: shuffle([ans, ...wrong], r), answer: ans, lang: 'ja', fullAnswer: w.ex.es, speak: w.ex.es, pair: 'particella-errata' };
}

/** Forma richiesta di un verbo o aggettivo. */
export function form(w, r) {
  if (!w.vc) return null;
  let c;
  try { c = conjugate(w.es, { vc: w.vc, kana: w.kana }); } catch { return null; }
  const isAdj = w.vc === 'i' || w.vc === 'na';
  const lv = LEVELS.indexOf(w.level);
  const wanted = isAdj ? ['neg', 'past', 'pastneg', 'te'] : (lv <= 0 ? ['masu', 'masen', 'mashita', 'te', 'nai'] : ['te', 'ta', 'nai', 'nakatta', 'tai', 'pot', 'vol']);
  const k = wanted[Math.floor(r() * wanted.length)];
  const label = (isAdj ? ADJ_FORM_LIST : FORM_LIST).find((x) => x[0] === k)[1];
  const correct = c.forms[k].w;
  const others = Object.entries(c.forms).filter(([kk, v]) => kk !== k && kk !== 'stem' && v.w !== correct).map(([, v]) => v.w);
  // errori tipici: classe verbale sbagliata
  const trap = [];
  if (!isAdj && w.vc === 'godan' && w.es.endsWith('る')) { try { trap.push(conjugate(w.es, { vc: 'ichidan', kana: w.kana }).forms[k].w); } catch { /* */ } }
  if (!isAdj && w.vc === 'ichidan') { try { trap.push(conjugate(w.es, { vc: 'godan', kana: w.kana }).forms[k].w); } catch { /* */ } }
  const opts = shuffle([correct, ...pick([...trap, ...others].filter((x) => x !== correct), 3, r)], r);
  return { type: 'form', itemKey: w.key, prompt: `${w.es}（${w.it[0]}）: ${label}?`, question: '', options: [...new Set(opts)], answer: correct, lang: 'ja', speak: c.forms[k].w, pair: 'forma', explain: w.vc === 'godan' && w.es.endsWith('る') ? `Attenzione: ${w.es} è un verbo godan anche se finisce in -る.` : '' };
}

export function listen(content, w, r) {
  const k = toHiragana(w.kana || w.es);
  const variants = kanaVariants(k);
  const pool = sameKind(content, w).map((x) => toHiragana(x.kana || x.es));
  const opts = shuffle([k, ...pick(variants.length >= 2 ? variants : pool, 3, r, new Set([k]))], r);
  return { type: 'listen', itemKey: w.key, prompt: 'Ascolta e scegli la parola', question: '', speak: w.es, autoSpeak: true, options: [...new Set(opts)], answer: k, fullAnswer: displayForm(w), lang: 'ja', pair: variants.length >= 2 ? 'chouon' : undefined };
}

export function cloze(w) {
  if (!w.ex || !w.ex.es) return null;
  const toks = tokenize(w.ex.es);
  const forms = new Set([w.es, w.kana]);
  let idx = toks.findIndex((t) => t.w && (forms.has(t.w) || forms.has(t.r)));
  // forma flessa: stessa radice (prima della desinenza)
  if (idx < 0 && w.es.length >= 2) idx = toks.findIndex((t) => t.w && t.w.length >= 2 && t.w.startsWith(w.es.slice(0, Math.max(1, w.es.length - 1))));
  if (idx < 0) return null;
  const ans = tokSrc(toks[idx]);
  const q = toks.map((t, i) => (i === idx ? '＿＿＿' : t.w ? tokSrc(t) : t.p)).join(' ');
  return { type: 'cloze', itemKey: w.key, prompt: `Completa la frase (${w.it[0]})`, question: q, hint: w.ex.it, answer: ans, fullAnswer: ans, lang: 'ja', speakAnswer: w.ex.es };
}

/** Significato di uno dei kanji della parola. */
export function morph(content, w, r) {
  const ks = [...w.es].filter((c) => isKanji(c) && content.get('r:' + c));
  if (!ks.length) return null;
  const kj = content.get('r:' + ks[Math.floor(r() * ks.length)]).data;
  const others = pick(content.elements.roots.filter((x) => x.id !== kj.id && x.meaning !== kj.meaning).map((x) => x.meaning), 3, r);
  return { type: 'morph', itemKey: 'r:' + kj.id, wordKey: w.key, prompt: `Che cosa significa il kanji「${kj.id}」in「${w.es}」(${w.it[0]})?`, question: '', options: shuffle([kj.meaning, ...others], r), answer: kj.meaning, lang: 'it', explain: `${kj.id}: ${kj.meaning}${kj.on ? ' · on: ' + kj.on : ''}${kj.kun ? ' · kun: ' + kj.kun : ''}` };
}

export function dialogueEx(d) {
  return { type: 'dialogue', itemKey: d.itemKey || null, prompt: 'Completa il dialogo', lines: d.lines, options: d.options, answer: d.answer, lang: 'ja', explain: d.explain || '' };
}

// compatibilità con le schermate condivise
export const artikel = (w) => null;
export const stress = (w) => null;
export const plural = (w) => null;

export function lessonExercises(content, lesson, seed = Date.now(), max = 14) {
  const r = rng(seed);
  const words = (lesson.words || []).map((id) => content.word(id)).filter(Boolean);
  const out = [];
  const makers = [
    (w) => mcMeaning(content, w, r),
    (w) => reading(content, w, r),
    (w) => mcTarget(content, w, r),
    (w) => listen(content, w, r),
    (w) => form(w, r),
    (w) => translateWord(w, 'it-es'),
    (w) => particle(w, r),
    (w) => cloze(w),
    (w) => letter(w, r),
    (w) => kanjiWriting(content, w, r),
    (w) => morph(content, w, r),
    (w) => translateWord(w, 'es-it')
  ];
  shuffle(words, r).forEach((w, i) => {
    for (let k = 0; k < makers.length; k++) {
      const ex = makers[(i + k) % makers.length](w);
      if (ex) { out.push(ex); break; }
    }
  });
  for (const s of lesson.sentences || []) {
    const kind = r();
    const ex = kind < 0.35 ? reorder(s, r, s.itemKey) : kind < 0.6 ? build(content, s, r, s.itemKey) : kind < 0.8 ? translateSentence(s, 'it-es', s.itemKey) : translateSentence(s, 'es-it', s.itemKey);
    if (ex) out.push(ex);
  }
  for (const d of lesson.dialogues || []) out.push(dialogueEx(d));
  for (const g of lesson.grammar || []) {
    const gr = content.get('gr:' + g)?.data;
    for (const q of gr?.exercises || []) out.push({ ...q, type: q.type || 'mc', itemKey: 'gr:' + g, lang: q.lang || 'ja' });
  }
  return shuffle(out, r).slice(0, Math.max(max, (lesson.dialogues || []).length + 6));
}

export function unitTest(content, unit, seed = Date.now()) {
  const all = unit.lessons.flatMap((l, i) => lessonExercises(content, l, seed + i, 8));
  return shuffle(all, rng(seed)).slice(0, 15);
}

export function storyExercises(content, story, seed = Date.now()) {
  const r = rng(seed);
  const out = (story.questions || []).map((q) => ({ ...q, type: q.type || 'mc', prompt: q.prompt || 'Comprensione', lang: q.lang || 'it' }));
  const vocab = (story.focus || []).map((id) => content.word(id)).filter(Boolean);
  for (const w of shuffle(vocab, r).slice(0, 3)) out.push(mcMeaning(content, w, r));
  const sentences = story.paragraphs.flat();
  const s = sentences[Math.floor(r() * sentences.length)];
  if (s) {
    const toks = tokenize(s.es);
    const words = toks.map((t, i) => ({ t, i })).filter((x) => x.t.w && x.t.w.length >= 2 && !PARTICLE_SET.includes(x.t.w));
    if (words.length) {
      const target = words[Math.floor(r() * words.length)];
      out.push({ type: 'cloze', itemKey: null, prompt: 'Completa la frase della storia', question: toks.map((t, i) => (i === target.i ? '＿＿＿' : t.w ? tokSrc(t) : t.p)).join(' '), hint: s.it, answer: tokSrc(target.t), fullAnswer: tokSrc(target.t), lang: 'ja', speakAnswer: s.es });
    }
  }
  return out;
}

export { morae };
