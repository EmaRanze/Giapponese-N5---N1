/**
 * Rendering del testo giapponese: furigana (<ruby>) e romaji facoltativi.
 * Le impostazioni dell'utente (furigana: always | auto | never, romaji: true/false) sono lette dallo stato.
 */
import { parseJa, romajiOf, plain } from '../core/phonology.js';

let settings = { furigana: 'always', romaji: true };
let knownCheck = null;

export function configureJa(s, isKnown) {
  settings = { furigana: s.furigana || 'always', romaji: s.romaji !== false };
  knownCheck = isKnown || null;
}

export const jaSettings = () => settings;

/** Nodi di una parola con furigana. */
export function rubyNodes(tok, { furigana = settings.furigana, known = false } = {}) {
  const show = furigana === 'always' || (furigana === 'auto' && !known);
  const out = [];
  for (const [base, rt] of tok.ruby || [[tok.w, null]]) {
    if (rt && show) {
      const r = document.createElement('ruby');
      r.append(document.createTextNode(base));
      const t = document.createElement('rt');
      t.textContent = rt;
      r.append(t);
      out.push(r);
    } else out.push(document.createTextNode(base));
  }
  return out;
}

/** Frammento DOM di un testo sorgente: parole con furigana, senza spazi. */
export function jaFragment(text, opts = {}) {
  const frag = document.createDocumentFragment();
  for (const t of parseJa(text)) {
    if (t.p) frag.append(document.createTextNode(t.p));
    else for (const n of rubyNodes(t, opts)) frag.append(n);
  }
  return frag;
}

/** Riga di romaji (o null se disattivata). */
export function romajiNode(text, force = false) {
  if (!force && !settings.romaji) return null;
  const r = romajiOf(text);
  // niente romaji se il testo contiene kanji senza lettura o spazi da completare (darebbe la soluzione)
  if (!r || /[^\u0000-\u024f\s'’-]/.test(r)) return null;
  const el = document.createElement('div');
  el.className = 'romaji';
  el.lang = 'ja-Latn';
  el.textContent = r;
  return el;
}

/** Il testo contiene giapponese? */
export const isJa = (s) => /[぀-ヿ一-鿿]/.test(String(s));

export { plain };
