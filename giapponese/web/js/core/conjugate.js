/**
 * Coniugazione di verbi e aggettivi giapponesi.
 * Classi verbali: godan (verbi in -u, gruppo 1), ichidan (-iru/-eru, gruppo 2), suru e kuru (irregolari).
 * Aggettivi: i (高い) e na (静か).
 * Ogni forma è calcolata sia sulla grafia (con kanji) sia sulla lettura in kana.
 */

const ROWS = {
  う: ['わ', 'い', 'う', 'え', 'お'], く: ['か', 'き', 'く', 'け', 'こ'], ぐ: ['が', 'ぎ', 'ぐ', 'げ', 'ご'],
  す: ['さ', 'し', 'す', 'せ', 'そ'], つ: ['た', 'ち', 'つ', 'て', 'と'], ぬ: ['な', 'に', 'ぬ', 'ね', 'の'],
  ぶ: ['ば', 'び', 'ぶ', 'べ', 'ぼ'], む: ['ま', 'み', 'む', 'め', 'も'], る: ['ら', 'り', 'る', 'れ', 'ろ']
};
const TE = { う: 'って', つ: 'って', る: 'って', む: 'んで', ぶ: 'んで', ぬ: 'んで', く: 'いて', ぐ: 'いで', す: 'して' };
// verbi godan "aru": masu-stem in い (いらっしゃる → いらっしゃいます)
const ARU_VERBS = /(いらっしゃる|おっしゃる|なさる|くださる|ござる)$/;

export const VERB_CLASS_IT = { godan: 'verbo godan (gruppo 1, -u)', ichidan: 'verbo ichidan (gruppo 2, -ru)', suru: 'verbo irregolare する', kuru: 'verbo irregolare 来る', i: 'aggettivo in -i', na: 'aggettivo in -na' };

/** Elenco delle forme mostrate nella tabella, nell'ordine in cui si studiano. */
export const FORM_LIST = [
  ['dict', 'forma del dizionario (piana)'], ['masu', 'presente cortese (-ます)'], ['masen', 'negativo cortese (-ません)'],
  ['mashita', 'passato cortese (-ました)'], ['masendeshita', 'passato negativo cortese'], ['mashou', 'proposta (-ましょう)'],
  ['te', 'forma in -て'], ['ta', 'passato piano (-た)'], ['nai', 'negativo piano (-ない)'], ['nakatta', 'passato negativo piano'],
  ['tai', 'desiderativo (-たい)'], ['pot', 'potenziale'], ['vol', 'volitivo (-よう/-おう)'], ['ba', 'condizionale (-ば)'],
  ['tara', 'condizionale (-たら)'], ['pass', 'passivo'], ['caus', 'causativo'], ['imp', 'imperativo']
];
export const ADJ_FORM_LIST = [
  ['dict', 'forma base'], ['neg', 'negativo'], ['past', 'passato'], ['pastneg', 'passato negativo'], ['te', 'forma in -て (e…)'], ['adv', 'avverbio'], ['ba', 'condizionale'], ['polite', 'cortese (+ です)']
];

function verbForms(base, end, vc, kuruReading) {
  // base = tutto tranne l'ultima kana; end = ultima kana del dizionario
  const f = {};
  if (vc === 'suru') {
    const b = base; // "勉強" per 勉強する, "" per する
    Object.assign(f, {
      dict: b + 'する', masu: b + 'します', masen: b + 'しません', mashita: b + 'しました', masendeshita: b + 'しませんでした', mashou: b + 'しましょう',
      te: b + 'して', ta: b + 'した', nai: b + 'しない', nakatta: b + 'しなかった', tai: b + 'したい', pot: b + 'できる', vol: b + 'しよう',
      ba: b + 'すれば', tara: b + 'したら', pass: b + 'される', caus: b + 'させる', imp: b + 'しろ', stem: b + 'し'
    });
    return f;
  }
  if (vc === 'kuru') {
    // grafia: 来る → 来ます / 来ない (stesso kanji); lettura: くる → きます / こない
    const k = kuruReading ? { i: 'き', o: 'こ', u: 'く' } : { i: '', o: '', u: '' };
    const b = base; // "来" oppure "" (lettura)
    const S = (kana, rest) => b + (kuruReading ? kana : '') + rest;
    Object.assign(f, {
      dict: S(k.u, 'る'), masu: S(k.i, 'ます'), masen: S(k.i, 'ません'), mashita: S(k.i, 'ました'), masendeshita: S(k.i, 'ませんでした'), mashou: S(k.i, 'ましょう'),
      te: S(k.i, 'て'), ta: S(k.i, 'た'), nai: S(k.o, 'ない'), nakatta: S(k.o, 'なかった'), tai: S(k.i, 'たい'), pot: S(k.o, 'られる'), vol: S(k.o, 'よう'),
      ba: S(k.u, 'れば'), tara: S(k.i, 'たら'), pass: S(k.o, 'られる'), caus: S(k.o, 'させる'), imp: S(k.o, 'い'), stem: S(k.i, '')
    });
    return f;
  }
  if (vc === 'ichidan') {
    const b = base;
    Object.assign(f, {
      dict: b + 'る', masu: b + 'ます', masen: b + 'ません', mashita: b + 'ました', masendeshita: b + 'ませんでした', mashou: b + 'ましょう',
      te: b + 'て', ta: b + 'た', nai: b + 'ない', nakatta: b + 'なかった', tai: b + 'たい', pot: b + 'られる', vol: b + 'よう',
      ba: b + 'れば', tara: b + 'たら', pass: b + 'られる', caus: b + 'させる', imp: b + 'ろ', stem: b
    });
    return f;
  }
  // godan
  const row = ROWS[end];
  if (!row) throw new Error('Terminazione godan non valida: ' + end);
  const full = base + end;
  const isIku = /(^|て)いく$|行く$/.test(full);
  const isAru = full.endsWith('ある') && (full === 'ある' || full.endsWith('有る') || full.endsWith('在る'));
  const stem = ARU_VERBS.test(full) ? base + 'い' : base + row[1];
  const te = isIku ? base + 'って' : base + TE[end];
  const ta = te.replace(/て$/, 'た').replace(/で$/, 'だ');
  const nai = isAru ? 'ない' : base + row[0] + 'ない';
  Object.assign(f, {
    dict: full, masu: stem + 'ます', masen: stem + 'ません', mashita: stem + 'ました', masendeshita: stem + 'ませんでした', mashou: stem + 'ましょう',
    te, ta, nai, nakatta: nai.replace(/ない$/, 'なかった'), tai: stem + 'たい', pot: base + row[3] + 'る', vol: base + row[4] + 'う',
    ba: base + row[3] + 'ば', tara: ta + 'ら', pass: base + row[0] + 'れる', caus: base + row[0] + 'せる', imp: ARU_VERBS.test(full) ? base + 'い' : base + row[3], stem
  });
  return f;
}

function adjForms(base, type, word) {
  const f = {};
  if (type === 'i') {
    const irregular = /(いい|良い)$/.test(word) ? word.replace(/(いい|良い)$/, (m) => (m === 'いい' ? 'よ' : '良')) : base;
    const b = irregular; // いい → よ
    Object.assign(f, {
      dict: word, neg: b + 'くない', past: b + 'かった', pastneg: b + 'くなかった', te: b + 'くて', adv: b + 'く', ba: b + 'ければ', polite: word + 'です', stem: base
    });
  } else {
    const b = word;
    Object.assign(f, {
      dict: b + 'だ', neg: b + 'じゃない', past: b + 'だった', pastneg: b + 'じゃなかった', te: b + 'で', adv: b + 'に', ba: b + 'なら', polite: b + 'です', stem: b, attr: b + 'な'
    });
  }
  return f;
}

/**
 * Coniuga un verbo o un aggettivo.
 * @param {string} word grafia del dizionario (食べる, 勉強する, 高い, 静か)
 * @param {{vc:string, kana?:string}} meta vc = godan | ichidan | suru | kuru | i | na; kana = lettura (たべる)
 * @returns {{type:string, forms:Record<string,{w:string,r:string}>, list:[string,string][]}}
 */
export function conjugate(word, meta = {}) {
  const vc = meta.vc;
  const kana = meta.kana || word;
  if (!vc) throw new Error('Classe verbale mancante per ' + word);
  const forms = {};
  if (vc === 'i' || vc === 'na') {
    const ws = adjForms(word.slice(0, -1), vc, word);
    const rs = adjForms(kana.slice(0, -1), vc, kana);
    for (const k of Object.keys(ws)) forms[k] = { w: ws[k], r: rs[k] };
    return { type: vc, forms, list: ADJ_FORM_LIST };
  }
  let wb;
  let rb;
  if (vc === 'suru') {
    wb = word.replace(/する$/, '');
    rb = kana.replace(/する$/, '');
  } else if (vc === 'kuru') {
    wb = word.replace(/(来る|くる)$/, (m) => (m === '来る' ? '来' : ''));
    rb = kana.replace(/くる$/, '');
  } else {
    wb = word.slice(0, -1);
    rb = kana.slice(0, -1);
  }
  const end = word.slice(-1);
  const ws = verbForms(wb, end, vc, vc === 'kuru' && !word.includes('来'));
  const rs = verbForms(rb, kana.slice(-1), vc, vc === 'kuru');
  for (const k of Object.keys(ws)) forms[k] = { w: ws[k], r: rs[k] };
  return { type: vc, forms, list: FORM_LIST };
}

// ausiliari che si attaccano alla forma in -て o -ます nei testi
const TE_AUX = ['', 'いる', 'います', 'いました', 'いません', 'いませんでした', 'いた', 'いない', 'ください', 'しまう', 'しまった', 'しまいました', 'みる', 'みます', 'みたい', 'あげる', 'あげます', 'もらう', 'もらいます', 'くれる', 'くれます', 'から', 'も', 'は', 'おく', 'おきます', 'いて', 'いれば'];
const MASU_AUX = ['', 'か', 'ね', 'よ'];

/** Tutte le forme (grafia e lettura) per riconoscere una parola flessa nei testi. */
export function allForms(word, meta = {}) {
  const c = conjugate(word, meta);
  const set = new Set();
  for (const { w, r } of Object.values(c.forms)) { set.add(w); set.add(r); }
  if (c.type === 'i' || c.type === 'na') {
    if (c.type === 'na') { set.add(word); set.add(meta.kana || word); }
    for (const k of ['dict', 'neg', 'past', 'pastneg']) { set.add(c.forms[k].w + 'です'); set.add(c.forms[k].r + 'です'); }
    if (c.type === 'na') for (const t of ['ではない', 'ではありません', 'じゃありません', 'でした', 'な', 'に']) { set.add(word + t); set.add((meta.kana || word) + t); }
    if (c.type === 'i') for (const t of ['くありません', 'そう', 'さ']) { set.add(c.forms.stem.w + t); set.add(c.forms.stem.r + t); }
    return [...set].filter(Boolean);
  }
  const te = c.forms.te;
  for (const a of TE_AUX) { set.add(te.w + a); set.add(te.r + a); }
  const ta = c.forms.ta;
  for (const a of ['', 'ら', 'り', 'ことがある', 'ほうがいい']) { set.add(ta.w + a); set.add(ta.r + a); }
  for (const k of ['masu', 'masen', 'mashita', 'mashou']) for (const a of MASU_AUX) { set.add(c.forms[k].w + a); set.add(c.forms[k].r + a); }
  for (const x of [c.forms.nai.w, c.forms.nai.r]) {
    const b = x.slice(0, -1); // 食べな
    for (const a of ['い', 'いで', 'いでください', 'ければ', 'くて', 'かった', 'くてもいい', 'ければならない', 'ければなりません']) set.add(b + a);
  }
  for (const a of ['くない', 'かった', 'くなかった', 'です', 'ません']) { set.add(c.forms.tai.w.replace(/い$/, '') + a); set.add(c.forms.tai.r.replace(/い$/, '') + a); }
  for (const k of ['pot', 'pass', 'caus']) {
    const { w, r } = c.forms[k];
    for (const x of [w, r]) { const b = x.slice(0, -1); for (const a of ['る', 'ます', 'ません', 'ました', 'ない', 'た', 'て']) set.add(b + a); }
  }
  set.add(c.forms.stem.w + 'ながら'); set.add(c.forms.stem.r + 'ながら');
  set.add(c.forms.stem.w + 'に'); set.add(c.forms.stem.r + 'に');
  return [...set].filter((x) => x && x.length > 1);
}
