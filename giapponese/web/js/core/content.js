/**
 * Indice dei contenuti: lessico, elementi (grafemi, radici, affissi), grammatica,
 * percorso e storie. Costruisce le relazioni elemento ↔ parola ↔ grammatica
 * e l'indice forma flessa → lemma usato nella lettura interattiva.
 */
import { allForms } from './conjugate.js';
import { toHiragana, parseJa, hasKatakana, isKanji } from './phonology.js';
import { FUNCTION_WORDS } from './function-words.js';

export const LEVELS = ['N5', 'N4', 'N3', 'N2', 'N1'];
const FN_FIRST = new Set(['は', 'が', 'を', 'に', 'で', 'へ', 'と', 'も', 'の', 'や', 'か', 'ね', 'よ', 'から', 'まで', 'より', 'です', 'でした', 'だ', 'だった', 'でしょう']);

/** Fenomeni di scrittura/pronuncia presenti in una parola (id coerenti con elements.graphemes). */
export function graphemesOf(word, reading = word) {
  const k = toHiragana(reading);
  const g = new Set();
  if (/[\u3041-\u3096]/.test(word)) g.add('hiragana');
  if (hasKatakana(word)) g.add('katakana');
  if (/[\u4e00-\u9fff]/.test(word)) g.add('kanji');
  if (/[\u4e00-\u9fff][\u3041-\u3096]/.test(word)) g.add('okurigana');
  if (/[がぎぐげござじずぜぞだぢづでどばびぶべぼ]/.test(k)) g.add('dakuten');
  if (/[ぱぴぷぺぽ]/.test(k)) g.add('handakuten');
  if (/[ゃゅょ]/.test(k)) g.add('youon');
  if (/っ/.test(k)) g.add('sokuon');
  if (/ー/.test(word) || /[おこそとのほもよろごぞどぼぽ]う|ゅう|ょう|うう|いい|ああ|[えけせてねへめれげぜでべぺ]い|ええ|おお/.test(k)) g.add('chouon');
  if (/ん/.test(k)) g.add('n');
  return [...g];
}

/** Token di un testo sorgente giapponese: {w, r, ruby} per le parole, {p} per la punteggiatura. */
export function tokenize(text) {
  return parseJa(text);
}

export class ContentIndex {
  /**
   * @param {{lexicon:any[], elements:any, grammar:any[], course:any, stories:any[], meta:any}} data
   */
  constructor(data) {
    this.meta = data.meta || {};
    this.lexicon = data.lexicon || [];
    this.elements = data.elements || { graphemes: [], roots: [], affixes: [] };
    this.grammar = data.grammar || [];
    this.course = data.course || { levels: [] };
    this.stories = data.stories || [];
    this.dele = data.dele || { levels: [] };
    this.words = new Map();
    this.forms = new Map(); // forma minuscola → [id lemma]
    this.byKey = new Map();
    this.derived = new Map(); // chiave elemento → [chiavi parola]
    this.lessons = new Map();
    this.units = new Map();

    for (const w of this.lexicon) {
      const key = (w.type === 'expr' ? 'x:' : 'w:') + w.id;
      w.key = key;
      this.words.set(w.id, w);
      this.byKey.set(key, { kind: w.type === 'expr' ? 'expression' : 'word', data: w });
      const forms = new Set([w.es, toHiragana(w.kana || w.es)]);
      if (w.vc) {
        try { for (const f of allForms(w.es, { vc: w.vc, kana: w.kana })) { forms.add(f); forms.add(toHiragana(f)); } } catch { /* non coniugabile */ }
      }
      if (w.pos === 'sust' && w.vc === undefined) { forms.add(w.es + 'さん'); }
      // verbi in する: anche il nome da solo (勉強, 説明)
      if (w.vc === 'suru' && w.es.length > 2) { forms.add(w.es.replace(/する$/, '')); forms.add(toHiragana(w.kana || '').replace(/する$/, '')); }
      for (const f of w.forms || []) { forms.add(f); forms.add(toHiragana(f)); }
      for (const f of forms) {
        if (!this.forms.has(f)) this.forms.set(f, []);
        this.forms.get(f).push(w.id);
      }
    }
    for (const g of this.elements.graphemes || []) { g.key = 'g:' + g.id; this.byKey.set(g.key, { kind: 'grapheme', data: g }); }
    for (const r of this.elements.roots || []) { r.key = 'r:' + r.id; this.byKey.set(r.key, { kind: 'root', data: r }); }
    for (const a of this.elements.affixes || []) { a.key = 'a:' + a.id; this.byKey.set(a.key, { kind: 'affix', data: a }); }
    for (const g of this.grammar) { g.key = 'gr:' + g.id; this.byKey.set(g.key, { kind: 'grammar', data: g }); }

    for (const w of this.lexicon) {
      for (const c of this.componentsOf(w.key)) {
        if (!this.derived.has(c)) this.derived.set(c, []);
        this.derived.get(c).push(w.key);
      }
    }
    for (const lvl of this.course.levels || []) {
      for (const u of lvl.units) {
        u.level = lvl.id;
        this.units.set(u.id, u);
        for (const l of u.lessons) {
          l.unitId = u.id;
          l.level = lvl.id;
          this.lessons.set(l.id, l);
        }
      }
    }
    this.storyById = new Map(this.stories.map((s) => [s.id, s]));
    // indice delle espressioni multiparola per primo token
    this.exprByFirst = new Map();
    for (const w of this.lexicon) {
      const toks = tokenize(w.ruby || w.es).filter((t) => t.w).map((t) => t.w);
      if (toks.length < 2) continue;
      if (!this.exprByFirst.has(toks[0])) this.exprByFirst.set(toks[0], []);
      this.exprByFirst.get(toks[0]).push({ toks, entry: w });
    }
    for (const list of this.exprByFirst.values()) list.sort((a, b) => b.toks.length - a.toks.length);
  }

  /**
   * Annota un testo: per ogni parola indica lemma, espressione multiparola,
   * voce di glossario o parola funzionale.
   * @returns {{w?:string, p?:string, i:number, lemma?:object, expr?:object, gloss?:object, fn?:object}[]}
   */
  annotate(text, glossary = {}) {
    const toks = tokenize(text).map((t, i) => ({ ...t, i }));
    const words = toks.filter((t) => t.w);
    for (let k = 0; k < words.length; k++) {
      const cands = this.exprByFirst.get(words[k].w) || [];
      for (const c of cands) {
        if (c.toks.every((x, j) => words[k + j] && words[k + j].w === x)) {
          for (let j = 0; j < c.toks.length; j++) if (!words[k + j].expr) words[k + j].expr = c.entry;
          break;
        }
      }
    }
    for (const t of words) {
      const r = this.lookup(t.w, glossary, t.r);
      if (r) Object.assign(t, r);
    }
    return toks;
  }

  get(key) {
    return this.byKey.get(key);
  }

  word(id) {
    return this.words.get(id);
  }

  /** Componenti di una parola: radice, affissi, grafemi notevoli, grammatica. */
  componentsOf(key) {
    const e = this.byKey.get(key);
    if (!e || (e.kind !== 'word' && e.kind !== 'expression')) return [];
    const w = e.data;
    const out = [];
    // i "componenti" di una parola giapponese sono i suoi kanji
    for (const ch of new Set([...w.es])) if (isKanji(ch)) out.push('r:' + ch);
    for (const a of w.affixes || []) out.push('a:' + a);
    for (const g of graphemesOf(w.es, w.kana || w.es)) if (this.byKey.has('g:' + g)) out.push('g:' + g);
    for (const g of w.grammar || []) out.push('gr:' + g);
    return out.filter((k) => this.byKey.has(k));
  }

  /** Parole derivate/composte che usano un elemento. */
  derivedFrom(key) {
    return this.derived.get(key) || [];
  }

  /** Cerca il lemma di una forma incontrata in un testo. */
  lookup(form, glossary = {}, reading = null) {
    const f = String(form).normalize('NFC');
    if (glossary[f]) return { gloss: glossary[f], lemma: glossary[f].lemma ? this.words.get(glossary[f].lemma) : null };
    // particelle e copula hanno la precedenza sulle forme omografe (は non è il "dente" 歯)
    if (FN_FIRST.has(f)) return { fn: FUNCTION_WORDS[f] };
    // la lettura si usa solo per i token senza kanji (evita gli omofoni: 橋/箸/端)
    const ids = this.forms.get(f) || (!/[\u4e00-\u9fff]/.test(f) && this.forms.get(toHiragana(f))) || [];
    if (ids.length) return { lemma: this.words.get(ids[0]), alternatives: ids.slice(1).map((i) => this.words.get(i)) };
    if (FUNCTION_WORDS[f]) return { fn: FUNCTION_WORDS[f] };
    return null;
  }

  wordsOfLevel(level) {
    return this.lexicon.filter((w) => w.level === level);
  }

  lessonList() {
    return [...this.lessons.values()];
  }

  label(key) {
    const e = this.byKey.get(key);
    if (!e) return key;
    const d = e.data;
    switch (e.kind) {
      case 'word': return d.es;
      case 'expression': return d.es;
      case 'grapheme': return d.label || d.id;
      case 'root': return d.id;
      case 'affix': return d.label || d.id;
      case 'grammar': return d.title;
      default: return key;
    }
  }

  meaning(key) {
    const e = this.byKey.get(key);
    if (!e) return '';
    const d = e.data;
    if (e.kind === 'word' || e.kind === 'expression') return d.it.join(', ');
    return d.meaning || d.summary || '';
  }
}

/** Carica i file JSON dei contenuti (browser/WebView). */
export async function loadContent(base = 'content/') {
  const names = ['meta', 'lexicon', 'elements', 'grammar', 'course', 'stories', 'dele'];
  const data = {};
  await Promise.all(names.map(async (n) => {
    const r = await fetch(base + n + '.json');
    if (!r.ok) throw new Error(`Impossibile caricare ${n}.json (${r.status})`);
    data[n] = await r.json();
  }));
  return new ContentIndex(data);
}
