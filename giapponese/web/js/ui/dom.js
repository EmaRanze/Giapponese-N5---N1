/**
 * Utilità DOM minime. I testi vengono SEMPRE inseriti come nodi di testo
 * (mai innerHTML con dati), così anche le risposte AI non possono iniettare markup.
 */

import { jaFragment, romajiNode, isJa } from './ja.js';
import { romajiToKana } from '../core/phonology.js';

export function h(tag, attrs = {}, ...children) {
  const el = document.createElement(tag);
  // Testo giapponese: gli elementi con lang="ja" mostrano i furigana; con classe "es" anche il romaji
  if (attrs && attrs.lang === 'ja') {
    const isSentence = typeof attrs.class === 'string' && /(^|\s)es(\s|$)/.test(attrs.class) && !attrs['data-noromaji'];
    const flat = children.flat(Infinity);
    if (flat.length && flat.every((c) => c === null || c === undefined || c === false || typeof c === 'string' || typeof c === 'number')) {
      const text = flat.filter((c) => c !== null && c !== undefined && c !== false).join('');
      if (isJa(text)) {
        children = [jaFragment(text)];
        if (isSentence) {
          const r = romajiNode(text);
          if (r) children.push(r);
        }
      }
    }
  }
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === undefined || v === null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
    else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
    else if (k === 'html') el.innerHTML = v; // solo per SVG statici dell'app
    else if (v === true) el.setAttribute(k, '');
    else el.setAttribute(k, v);
  }
  append(el, children);
  return el;
}

function append(el, children) {
  for (const c of children.flat(Infinity)) {
    if (c === null || c === undefined || c === false) continue;
    el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
}

export function svg(tag, attrs = {}, ...children) {
  const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === null) continue;
    if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v);
  }
  for (const c of children.flat(Infinity)) {
    if (c === null || c === undefined || c === false) continue;
    el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
  return el;
}

const ICONS = {
  home: '<path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/>',
  cards: '<rect x="3" y="6" width="14" height="14" rx="2"/><path d="M7 3h12a2 2 0 0 1 2 2v12"/>',
  book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5"/><path d="M8 7h7M8 11h7"/>',
  path: '<circle cx="6" cy="18" r="2"/><circle cx="18" cy="6" r="2"/><path d="M8 18h6a4 4 0 0 0 0-8h-4a4 4 0 0 1 0-8h6"/>',
  brain: '<path d="M9 4a3 3 0 0 0-3 3 3 3 0 0 0-2 5 3 3 0 0 0 2 5 3 3 0 0 0 3 3h0a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3z"/><path d="M15 4a3 3 0 0 1 3 3 3 3 0 0 1 2 5 3 3 0 0 1-2 5 3 3 0 0 1-3 3h0a3 3 0 0 1-3-3"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  back: '<path d="M15 18l-6-6 6-6"/>',
  play: '<path d="M11 5 6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  translate: '<path d="M4 5h8M8 3v2M6 5c0 4 3 7 6 8M10 5c0 4-3 7-6 8"/><path d="M13 21l4-9 4 9M14.5 18h5"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/>',
  ext: '<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v6H4V6h6"/>'
};

export function icon(name, cls = '') {
  const s = svg('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', class: cls, 'aria-hidden': 'true' });
  s.innerHTML = ICONS[name] || '';
  return s;
}

export function hydrateIcons(root = document) {
  root.querySelectorAll('[data-icon]').forEach((el) => {
    if (!el.firstChild) el.append(icon(el.dataset.icon));
  });
}

let toastTimer;
export function toast(msg, ms = 2200) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), ms);
}

/** Apre un pannello dal basso. Restituisce la funzione di chiusura. */
export function openSheet(content, { onClose } = {}) {
  const root = document.getElementById('sheet-root');
  root.innerHTML = '';
  const close = () => {
    root.innerHTML = '';
    document.removeEventListener('keydown', esc);
    window.__closeSheet = null;
    onClose && onClose();
  };
  const esc = (e) => { if (e.key === 'Escape') close(); };
  document.addEventListener('keydown', esc);
  const sheet = h('div', { class: 'sheet', role: 'dialog', 'aria-modal': 'true' }, h('div', { class: 'grab' }), content);
  root.append(h('div', { class: 'sheet-backdrop', onclick: close }), sheet);
  window.__closeSheet = close;
  return close;
}

export function levelTag(level) {
  return h('span', { class: 'tag level' }, level);
}

export const STATUS_LABEL = { verificato: 'Verificato', 'da-revisionare': 'Da revisionare', 'non-verificato': 'Non verificato' };
export function statusTag(status) {
  if (!status) return null;
  return h('span', { class: `tag st-${status}`, title: status === 'verificato' ? 'Revisionato da una persona con fonte indicata' : 'Superati i controlli automatici; manca la revisione umana' }, STATUS_LABEL[status] || status);
}

export function dots(n, max = 5) {
  return h('span', { class: 'dots', 'aria-label': `Consolidamento ${n} su ${max}` }, Array.from({ length: max }, (_, i) => h('i', { class: i < n ? 'on' : '' })));
}

export function fmtDate(ts) {
  if (!ts) return '—';
  return new Date(ts).toLocaleDateString('it-IT', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function fmtRelative(ts, now = Date.now()) {
  if (!ts) return '—';
  const d = ts - now;
  const day = 86400000;
  if (Math.abs(d) < 60000) return 'adesso';
  if (d < 0) return 'da ripassare';
  if (d < 3600000) return `tra ${Math.round(d / 60000)} min`;
  if (d < day) return `tra ${Math.round(d / 3600000)} h`;
  return `tra ${Math.round(d / day)} g`;
}

export function fmtMinutes(ms) {
  const m = Math.round(ms / 60000);
  if (m < 60) return `${m} min`;
  return `${Math.floor(m / 60)} h ${m % 60} min`;
}

/** Aiuto alla scrittura giapponese per un campo di testo. */
/** Sotto il campo di risposta: anteprima della conversione romaji → kana e tasti per っ, ー e piccoli kana. */
export function accentKeyboard(input) {
  const preview = h('div', { class: 'small muted', lang: 'ja', 'aria-live': 'polite' });
  const upd = () => {
    const v = input.value;
    preview.textContent = /[a-zA-Z]/.test(v) ? 'Kana: ' + romajiToKana(v) : '';
  };
  input.addEventListener('input', upd);
  const keys = ['っ', 'ー', 'ゃ', 'ゅ', 'ょ', 'ん'];
  const bar = h('div', { class: 'kbd', 'aria-label': 'Caratteri speciali' }, keys.map((k) => h('button', {
    type: 'button',
    onmousedown: (e) => e.preventDefault(),
    onclick: () => {
      const s = input.selectionStart ?? input.value.length;
      const e = input.selectionEnd ?? input.value.length;
      input.value = input.value.slice(0, s) + k + input.value.slice(e);
      input.focus();
      input.setSelectionRange(s + k.length, s + k.length);
      input.dispatchEvent(new Event('input'));
    }
  }, k)));
  return h('div', {}, preview, bar, h('div', { class: 'tiny muted' }, 'Puoi scrivere in kana, in kanji o in romaji (es. gakkou → がっこう; nn per ん).'));
}
