/**
 * Scrittura e pronuncia del giapponese: kana ↔ romaji (Hepburn), furigana, more,
 * note di pronuncia. Logica pura, testabile in Node.
 *
 * Formato dei testi sorgente: parole separate da spazi e furigana tra parentesi quadre
 * dopo i kanji, come nelle carte di Anki:  私[わたし] は 学生[がくせい] です 。
 * Gli spazi servono solo a dividere le parole: nell'app il testo è mostrato senza spazi.
 */

const HIRA_START = 0x3041;
const HIRA_END = 0x3096;
const KATA_OFFSET = 0x60;

export const isKanji = (ch) => /[一-鿿㐀-䶿々〆ヶ]/.test(ch);
export const isHiragana = (ch) => /[ぁ-ゟ]/.test(ch);
export const isKatakana = (ch) => /[゠-ヿ]/.test(ch);
export const hasKanji = (s) => /[一-鿿㐀-䶿々]/.test(s);
export const hasKatakana = (s) => /[ァ-ヺ]/.test(s);
export const JA_PUNCT = /^[。、！？「」『』（）・…〜～,.!?:;()"'\-—]+$/;

export function toHiragana(s) {
  let out = '';
  for (const ch of String(s)) {
    const c = ch.codePointAt(0);
    out += c >= HIRA_START + KATA_OFFSET && c <= HIRA_END + KATA_OFFSET ? String.fromCodePoint(c - KATA_OFFSET) : ch;
  }
  return out;
}

export function toKatakana(s) {
  let out = '';
  for (const ch of String(s)) {
    const c = ch.codePointAt(0);
    out += c >= HIRA_START && c <= HIRA_END ? String.fromCodePoint(c + KATA_OFFSET) : ch;
  }
  return out;
}

// ---------------------------------------------------------------- romaji → kana
const ROMA = {
  a: 'あ', i: 'い', u: 'う', e: 'え', o: 'お',
  ka: 'か', ki: 'き', ku: 'く', ke: 'け', ko: 'こ', ga: 'が', gi: 'ぎ', gu: 'ぐ', ge: 'げ', go: 'ご',
  sa: 'さ', si: 'し', shi: 'し', su: 'す', se: 'せ', so: 'そ', za: 'ざ', zi: 'じ', ji: 'じ', zu: 'ず', ze: 'ぜ', zo: 'ぞ',
  ta: 'た', ti: 'ち', chi: 'ち', tu: 'つ', tsu: 'つ', te: 'て', to: 'と', da: 'だ', di: 'ぢ', du: 'づ', de: 'で', do: 'ど',
  na: 'な', ni: 'に', nu: 'ぬ', ne: 'ね', no: 'の',
  ha: 'は', hi: 'ひ', hu: 'ふ', fu: 'ふ', he: 'へ', ho: 'ほ', ba: 'ば', bi: 'び', bu: 'ぶ', be: 'べ', bo: 'ぼ', pa: 'ぱ', pi: 'ぴ', pu: 'ぷ', pe: 'ぺ', po: 'ぽ',
  ma: 'ま', mi: 'み', mu: 'む', me: 'め', mo: 'も', ya: 'や', yu: 'ゆ', yo: 'よ',
  ra: 'ら', ri: 'り', ru: 'る', re: 'れ', ro: 'ろ', la: 'ら', li: 'り', lu: 'る', le: 'れ', lo: 'ろ',
  wa: 'わ', wo: 'を', we: 'うぇ', wi: 'うぃ', nn: 'ん', "n'": 'ん',
  kya: 'きゃ', kyu: 'きゅ', kyo: 'きょ', gya: 'ぎゃ', gyu: 'ぎゅ', gyo: 'ぎょ',
  sha: 'しゃ', shu: 'しゅ', she: 'しぇ', sho: 'しょ', sya: 'しゃ', syu: 'しゅ', syo: 'しょ',
  ja: 'じゃ', ju: 'じゅ', je: 'じぇ', jo: 'じょ', jya: 'じゃ', jyu: 'じゅ', jyo: 'じょ', zya: 'じゃ', zyu: 'じゅ', zyo: 'じょ',
  cha: 'ちゃ', chu: 'ちゅ', che: 'ちぇ', cho: 'ちょ', tya: 'ちゃ', tyu: 'ちゅ', tyo: 'ちょ',
  nya: 'にゃ', nyu: 'にゅ', nyo: 'にょ', hya: 'ひゃ', hyu: 'ひゅ', hyo: 'ひょ', bya: 'びゃ', byu: 'びゅ', byo: 'びょ',
  pya: 'ぴゃ', pyu: 'ぴゅ', pyo: 'ぴょ', mya: 'みゃ', myu: 'みゅ', myo: 'みょ', rya: 'りゃ', ryu: 'りゅ', ryo: 'りょ',
  fa: 'ふぁ', fi: 'ふぃ', fe: 'ふぇ', fo: 'ふぉ', ti_: 'てぃ', thi: 'てぃ', dhi: 'でぃ', tsa: 'つぁ', va: 'ゔぁ', vi: 'ゔぃ', vu: 'ゔ', ve: 'ゔぇ', vo: 'ゔぉ',
  xa: 'ぁ', xi: 'ぃ', xu: 'ぅ', xe: 'ぇ', xo: 'ぉ', xya: 'ゃ', xyu: 'ゅ', xyo: 'ょ', xtu: 'っ', xtsu: 'っ', '-': 'ー'
};
const MACRON = { ā: 'aa', ī: 'ii', ū: 'uu', ē: 'ee', ō: 'ou', â: 'aa', î: 'ii', û: 'uu', ê: 'ee', ô: 'ou' };

/** Converte romaji (Hepburn o Kunrei, anche con macron) in hiragana. Le parti non convertibili restano invariate. */
export function romajiToKana(input) {
  let s = String(input).normalize('NFC').toLowerCase().replace(/[āīūēōâîûêô]/g, (m) => MACRON[m]);
  let out = '';
  let i = 0;
  while (i < s.length) {
    const ch = s[i];
    if (!/[a-z'\-]/.test(ch)) { out += ch; i++; continue; }
    // consonante doppia → っ (tranne nn)
    if (i + 1 < s.length && ch === s[i + 1] && /[bcdfghjkmpqrstvwxyz]/.test(ch)) { out += 'っ'; i++; continue; }
    if (ch === 't' && s[i + 1] === 'c' && s[i + 2] === 'h') { out += 'っ'; i++; continue; }
    // "nn" + vocale: konnichiwa → こんにちわ (ん + に)
    if (ch === 'n' && s[i + 1] === 'n' && /[aeiouy]/.test(s[i + 2] || '')) { out += 'ん'; i++; continue; }
    let matched = false;
    for (const len of [4, 3, 2, 1]) {
      const seg = s.slice(i, i + len);
      if (ROMA[seg]) {
        out += ROMA[seg];
        i += len;
        matched = true;
        break;
      }
    }
    if (matched) continue;
    if (ch === 'n') { out += 'ん'; i++; continue; }
    out += ch;
    i++;
  }
  return out;
}

// ---------------------------------------------------------------- kana → romaji
const KANA_ROMA = {};
for (const [r, k] of Object.entries(ROMA)) {
  if (r.length && !['si', 'zi', 'ti', 'tu', 'hu', 'di', 'du', 'la', 'li', 'lu', 'le', 'lo', 'sya', 'syu', 'syo', 'jya', 'jyu', 'jyo', 'zya', 'zyu', 'zyo', 'tya', 'tyu', 'tyo', "n'", 'nn', '-', 'ti_', 'thi', 'xtsu', 'xa', 'xi', 'xu', 'xe', 'xo', 'xya', 'xyu', 'xyo', 'xtu'].includes(r) && !KANA_ROMA[k]) KANA_ROMA[k] = r;
}
Object.assign(KANA_ROMA, { ぢ: 'ji', づ: 'zu', ん: 'n', ぁ: 'a', ぃ: 'i', ぅ: 'u', ぇ: 'e', ぉ: 'o', ゃ: 'ya', ゅ: 'yu', ょ: 'yo', てぃ: 'ti', でぃ: 'di', ゔ: 'vu' });

/**
 * Romanizzazione Hepburn modificata: vocali lunghe scritte doppie (ou, uu) per essere digitabili;
 * con {macron:true} si usano ō, ū. ん davanti a vocale o y diventa n'.
 */
export function kanaToRomaji(kana, { macron = false } = {}) {
  const s = toHiragana(kana);
  let out = '';
  for (let i = 0; i < s.length; i++) {
    const two = s.slice(i, i + 2);
    const ch = s[i];
    if (ch === 'っ') {
      const next = kanaToRomaji(s.slice(i + 1, i + 3)).slice(0, 2);
      out += next.startsWith('ch') ? 't' : (next[0] && /[a-z]/.test(next[0]) && !/[aeiou]/.test(next[0]) ? next[0] : '');
      continue;
    }
    if (ch === 'ー') { const v = out.match(/[aeiou]$/); out += v ? v[0] : '-'; continue; }
    if (KANA_ROMA[two] && two.length === 2) { out += KANA_ROMA[two]; i++; continue; }
    if (ch === 'ん') {
      const nx = s[i + 1] ? (KANA_ROMA[s.slice(i + 1, i + 3)] || KANA_ROMA[s[i + 1]] || '') : '';
      out += /^[aeiouy]/.test(nx) ? "n'" : 'n';
      continue;
    }
    out += KANA_ROMA[ch] ?? ch;
  }
  if (macron) out = out.replace(/ou/g, 'ō').replace(/oo/g, 'ō').replace(/uu/g, 'ū').replace(/aa/g, 'ā').replace(/ee/g, 'ē');
  return out;
}

/** Particelle con lettura speciale (Hepburn): は → wa, へ → e, を → o. */
export const PARTICLE_ROMAJI = { は: 'wa', へ: 'e', を: 'o' };

// ---------------------------------------------------------------- furigana e token
const RUBY_RE = /([一-鿿㐀-䶿々〆ヶ]+)\[([^\]]+)\]/g;

/** Analizza una parola sorgente "食[た]べる" → {surface:'食べる', reading:'たべる', ruby:[['食','た'],['べる',null]]}. */
export function parseRuby(word) {
  const ruby = [];
  let last = 0;
  let reading = '';
  let surface = '';
  RUBY_RE.lastIndex = 0;
  let m;
  while ((m = RUBY_RE.exec(word))) {
    if (m.index > last) { const t = word.slice(last, m.index); ruby.push([t, null]); surface += t; reading += t; }
    ruby.push([m[1], m[2]]);
    surface += m[1];
    reading += m[2];
    last = m.index + m[0].length;
  }
  if (last < word.length) { const t = word.slice(last); ruby.push([t, null]); surface += t; reading += t; }
  return { surface, reading: toHiragana(reading) === reading ? reading : reading, ruby };
}

/**
 * Divide un testo sorgente in token: {w, r, ruby} per le parole, {p} per la punteggiatura.
 * w = forma scritta (con kanji), r = lettura in kana.
 */
export function parseJa(text) {
  const out = [];
  for (const chunk of String(text || '').trim().split(/\s+/)) {
    if (!chunk) continue;
    // separa la punteggiatura attaccata all'inizio o alla fine
    const m = chunk.match(/^([。、！？「」『』（）…〜,.!?"]*)(.*?)([。、！？「」『』（）…〜,.!?"]*)$/);
    if (m[1]) out.push({ p: m[1] });
    if (m[2]) {
      if (JA_PUNCT.test(m[2])) out.push({ p: m[2] });
      else { const r = parseRuby(m[2]); out.push({ w: r.surface, r: r.reading, ruby: r.ruby }); }
    }
    if (m[3]) out.push({ p: m[3] });
  }
  return out;
}

/** Forma scritta senza spazi né furigana: "私[わたし] は 学生[がくせい] です 。" → "私は学生です。" */
export function plain(text) {
  return parseJa(text).map((t) => t.w ?? t.p).join('');
}

/** Lettura completa in kana. */
export function readingOf(text) {
  return parseJa(text).map((t) => t.r ?? t.p).join('');
}

/** Romaji con spazi tra le parole e particelle lette correttamente (は wa, を o, へ e). */
export function romajiOf(text, opts = {}) {
  return parseJa(text).filter((t) => t.w).map((t) => (PARTICLE_ROMAJI[t.w] && t.w === t.r ? PARTICLE_ROMAJI[t.w] : kanaToRomaji(t.r, opts))).join(' ');
}

/** Forma con le parole separate da spazi (senza furigana), usata nei blocchi da riordinare. */
export function spaced(text) {
  return parseJa(text).filter((t) => t.w).map((t) => t.w);
}

// ---------------------------------------------------------------- more (mora)
const SMALL = 'ゃゅょぁぃぅぇぉャュョァィゥェォ';
/** Divide una parola in kana in more: きょう → [きょ, う]; がっこう → [が, っ, こ, う]. */
export function morae(kana) {
  const out = [];
  for (const ch of String(kana)) {
    if (SMALL.includes(ch) && out.length) out[out.length - 1] += ch;
    else out.push(ch);
  }
  return out;
}

export function moraDisplay(kana) {
  return morae(kana).join('·');
}

// Compatibilità con i moduli condivisi (l'accento tonale non è indicato in questa versione).
export const segments = (word) => morae(word);
export const stressIndex = () => -1;
export const stressDisplay = (w) => moraDisplay(w);
export const foldDiacritics = (s) => toHiragana(String(s).normalize('NFC'));

// ---------------------------------------------------------------- diacritici kana
const DAKU = { が: 'か', ぎ: 'き', ぐ: 'く', げ: 'け', ご: 'こ', ざ: 'さ', じ: 'し', ず: 'す', ぜ: 'せ', ぞ: 'そ', だ: 'た', ぢ: 'ち', づ: 'つ', で: 'て', ど: 'と', ば: 'は', び: 'ひ', ぶ: 'ふ', べ: 'へ', ぼ: 'ほ', ぱ: 'は', ぴ: 'ひ', ぷ: 'ふ', ぺ: 'へ', ぽ: 'ほ', ゔ: 'う' };
/** Toglie dakuten (゛) e handakuten (゜). */
export function stripDakuten(s) {
  return [...toHiragana(s)].map((c) => DAKU[c] || c).join('');
}
export const hasHandakuten = (s) => /[ぱぴぷぺぽパピプペポ]/.test(s);

/** Chiave per confrontare le vocali lunghe: toglie ー e le vocali che allungano la precedente. */
export function longVowelKey(kana) {
  const r = kanaToRomaji(kana).replace(/-/g, '');
  return r.replace(/([aeiou])\1/g, '$1').replace(/ou/g, 'o').replace(/ei/g, 'e');
}

export function bigYouon(s) {
  return toHiragana(s).replace(/ゃ/g, 'や').replace(/ゅ/g, 'ゆ').replace(/ょ/g, 'よ');
}

// ---------------------------------------------------------------- note di pronuncia
/**
 * Note sui fenomeni notevoli di una parola (in kana o kanji+lettura).
 * @returns {{id:string, label:string, note:string}[]}
 */
export function soundNotes(reading, surface = reading) {
  const k = toHiragana(reading);
  const notes = [];
  const add = (id, label, note) => { if (!notes.find((n) => n.id === id)) notes.push({ id, label, note }); };
  if (/っ/.test(k)) add('sokuon', 'っ piccolo (consonante doppia)', 'La piccola っ raddoppia la consonante successiva con una breve pausa: がっこう = gak-kō. Conta come una mora.');
  if (/[ゃゅょ]/.test(k)) add('youon', 'ゃ ゅ ょ piccoli (suoni contratti)', 'き + ゃ piccolo forma una sola mora: きゃ = kya. Con la ゃ grande (きや) sarebbero due more: ki-ya.');
  if (/[がぎぐげござじずぜぞだぢづでどばびぶべぼ]/.test(k)) add('dakuten', 'dakuten ゛', 'I due trattini ゛ rendono sonora la consonante: か ka → が ga, さ sa → ざ za, た ta → だ da, は ha → ば ba.');
  if (/[ぱぴぷぺぽ]/.test(k)) add('handakuten', 'handakuten ゜', 'Il cerchietto ゜ sulla riga は trasforma h in p: は ha → ぱ pa.');
  if (/ー/.test(surface) || /[おこそとのほもよろごぞどぼぽ]う|ゅう|ょう|うう|いい|ああ|[えけせてねへめれげぜでべぺ]い|ええ|おお/.test(k)) {
    add('chouon', 'vocale lunga', 'Alcune vocali durano il doppio e contano come due more: おばさん (zia) ≠ おばあさん (nonna). In hiragana si allunga con う o い (こう = kō, せんせい = sensē); in katakana con ー.');
  }
  if (/ん/.test(k)) add('n', 'ん (n)', 'ん è una mora a sé. Davanti a b, m, p suona quasi come m (しんぶん shimbun); davanti a vocale si scrive n\' in romaji (きんえん kin\'en).');
  if (/す$|し[たてと]/.test(k) || /です|ます/.test(k)) add('devoicing', 'vocali sorde', 'Le vocali i e u tra consonanti sorde o a fine frase si sentono appena: です ≈ "des", した ≈ "shta".');
  if (/[ふ]/.test(k)) add('fu', 'ふ (fu)', 'ふ non è la f italiana: le labbra non toccano i denti, si soffia piano tra le labbra.');
  if (/[らりるれろ]/.test(k)) add('r', 'riga ら (r giapponese)', 'La r giapponese è un solo tocco della lingua dietro i denti, a metà tra r e l: mai vibrata.');
  if (hasKatakana(surface)) add('katakana', 'katakana', 'Il katakana si usa per le parole straniere, i nomi stranieri, le onomatopee e per dare enfasi. Le vocali lunghe si scrivono con ー.');
  return notes;
}

/** Coppie di confusione tipiche (usate dal correttore, dalle lacune e dagli esercizi). */
export const SOUND_PAIRS = [
  { id: 'dakuten', label: 'dakuten ゛ (か/が, た/だ…)', note: 'Controlla i due trattini ゛: cambiano il suono (か ka → が ga) e il significato (かき cachi → かぎ chiave).' },
  { id: 'handakuten', label: 'handakuten ゜ (は/ぱ)', note: 'Il cerchietto ゜ trasforma la riga は in p: は ha → ぱ pa, ひ → ぴ.' },
  { id: 'sokuon', label: 'っ piccolo (consonante doppia)', note: 'La っ piccola indica una pausa e il raddoppio della consonante: きて (vieni) ≠ きって (francobollo).' },
  { id: 'chouon', label: 'vocali lunghe', note: 'Le vocali lunghe cambiano il significato: おばさん (zia) ≠ おばあさん (nonna), ここ (qui) ≠ こうこう (liceo).' },
  { id: 'youon', label: 'ゃ ゅ ょ piccoli', note: 'きゃ (kya, una mora) ≠ きや (ki-ya, due more). Scrivi piccoli ゃ ゅ ょ quando fanno parte della sillaba precedente.' },
  { id: 'particella', label: 'particelle は/わ, を/お, へ/え', note: 'Le particelle si scrivono は, を, へ anche se si leggono wa, o, e.' },
  { id: 'particella-errata', label: 'scelta della particella', note: 'Ogni particella ha una funzione: は tema, が soggetto, を oggetto, に destinazione/tempo, で luogo dell\'azione o mezzo.' },
  { id: 'katakana', label: 'hiragana / katakana', note: 'Le parole straniere si scrivono in katakana: テレビ, コーヒー.' },
  { id: 'kana-simili', label: 'kana dalla forma simile', note: 'Attenzione ai kana che si somigliano: シ shi / ツ tsu, ソ so / ン n, ぬ nu / め me, わ wa / れ re / ね ne, さ sa / ち chi.' },
  { id: 'n', label: 'ん (n)', note: 'ん è una mora a sé: かに (granchio) ≠ かんい (semplice).' },
  { id: 'lettura', label: 'lettura dei kanji', note: 'Molti kanji hanno più letture: lettura on (di origine cinese, nei composti) e kun (giapponese, spesso con okurigana).' }
];

/** Kana dall'aspetto simile (per esercizi di riconoscimento). */
export const CONFUSABLE_KANA = [
  ['シ', 'ツ'], ['ソ', 'ン'], ['ぬ', 'め'], ['わ', 'れ', 'ね'], ['さ', 'ち'], ['る', 'ろ'], ['は', 'ほ'], ['き', 'さ'], ['あ', 'お'], ['ク', 'ケ'], ['コ', 'ユ'], ['ウ', 'ワ'], ['チ', 'テ'], ['シ', 'ン'], ['ツ', 'ソ'], ['ま', 'も']
];

// Compatibilità: nessuna grafia "superata" in giapponese.
export const OLD_SPELLINGS = new Set();
