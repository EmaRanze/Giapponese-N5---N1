/**
 * Avvio dell'app, router e contesto condiviso tra le schermate.
 */
import { Storage } from './core/storage.js';
import { loadContent } from './core/content.js';
import * as K from './core/knowledge.js';
import { h, hydrateIcons, icon, toast } from './ui/dom.js';
import { configureAudio } from './ui/audio.js';
import { configureJa } from './ui/ja.js';
import { renderHome } from './ui/home.js';
import { renderFlashcards } from './ui/flashcards.js';
import { renderStoryList, renderStory } from './ui/stories.js';
import { renderPath, renderLesson, renderUnitTest } from './ui/path.js';
import { renderArchive, renderItem } from './ui/archive.js';
import { renderSettings } from './ui/settings.js';
import { renderGaps } from './ui/gaps.js';
import { renderSelfTest } from './ui/selftest.js';
import { renderDele } from './ui/dele.js';
import { renderAreas } from './ui/areas.js';

const ctx = {
  state: null,
  storage: new Storage(),
  content: null,
  lastTick: 0,
  /** Salva lo stato (con debounce) e aggiorna il badge dei ripassi. */
  save() {
    this.storage.save();
    updateBadge();
  },
  /** Registra tempo di studio tra due interazioni (max 60 s per intervallo). */
  tick() {
    const now = Date.now();
    if (this.lastTick && now - this.lastTick < 5 * 60000) K.addStudyTime(this.state, Math.min(60000, now - this.lastTick), now);
    this.lastTick = now;
  },
  go(hash) {
    if (location.hash === hash) route();
    else location.hash = hash;
  },
  setTitle(t, back) {
    document.getElementById('title').textContent = t;
    const b = document.getElementById('btn-back');
    if (back) {
      b.hidden = false;
      b.onclick = () => (typeof back === 'string' ? ctx.go(back) : history.back());
    } else b.hidden = true;
  },
  applyTheme() {
    const t = this.state.settings.theme;
    const dark = t === 'dark' || (t === 'auto' && window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    configureAudio(this.state.settings);
    configureJa(this.state.settings);
  }
};
window.__ctx = ctx; // usato dai test end-to-end e dall'autodiagnosi

function updateBadge() {
  const n = K.dueCards(ctx.state).length;
  const b = document.getElementById('due-badge');
  if (!b) return;
  b.hidden = n === 0;
  b.textContent = n > 99 ? '99+' : String(n);
}

const ROUTES = [
  [/^#\/home$/, 'home', () => renderHome],
  [/^#\/ripasso(?:\/(\w+))?$/, 'ripasso', () => renderFlashcards],
  [/^#\/storie$/, 'storie', () => renderStoryList],
  [/^#\/storie\/([\w-]+)$/, 'storie', () => renderStory],
  [/^#\/percorso(?:\/(N[1-5]))?$/, 'percorso', () => renderPath],
  [/^#\/lezione\/([\w-]+)$/, 'percorso', () => renderLesson],
  [/^#\/test\/([\w-]+)$/, 'percorso', () => renderUnitTest],
  [/^#\/archivio$/, 'archivio', () => renderArchive],
  [/^#\/elemento\/(.+)$/, 'archivio', () => renderItem],
  [/^#\/lacune$/, 'home', () => renderGaps],
  [/^#\/dele\/(N[1-5])$/, 'percorso', () => renderDele],
  [/^#\/aree(?:\/([\w-]+))?$/, 'archivio', () => renderAreas],
  [/^#\/impostazioni$/, '', () => renderSettings],
  [/^#\/selftest$/, '', () => renderSelfTest]
];

let currentCleanup = null;
async function route() {
  if (window.__closeSheet) window.__closeSheet();
  const hash = location.hash || '#/home';
  const view = document.getElementById('view');
  if (typeof currentCleanup === 'function') { try { currentCleanup(); } catch { /* ignorato */ } }
  currentCleanup = null;
  for (const [re, tab, get] of ROUTES) {
    const m = hash.match(re);
    if (!m) continue;
    document.querySelectorAll('#nav a').forEach((a) => a.classList.toggle('active', a.dataset.tab === tab));
    view.innerHTML = '';
    ctx.state.session.lastRoute = hash;
    try {
      const params = m.slice(1).map((p) => (p ? decodeURIComponent(p) : p));
      currentCleanup = await get()(view, ctx, ...params);
    } catch (e) {
      console.error(e);
      view.innerHTML = '';
      view.append(h('div', { class: 'card' }, h('h2', {}, 'Si è verificato un errore'), h('p', { class: 'muted' }, String(e.message || e)), h('a', { class: 'btn', href: '#/home' }, 'Torna alla Home')));
    }
    window.scrollTo(0, 0);
    view.focus({ preventScroll: true });
    hydrateIcons(view);
    return;
  }
  location.hash = '#/home';
}

async function boot() {
  hydrateIcons();
  document.getElementById('btn-settings').append(icon('gear'));
  document.getElementById('btn-back').append(icon('back'));
  try {
    ctx.state = await ctx.storage.load();
    ctx.applyTheme();
    ctx.content = await loadContent('content/');
  } catch (e) {
    document.getElementById('view').innerHTML = '';
    document.getElementById('view').append(h('div', { class: 'card' }, h('h2', {}, 'Impossibile avviare l\'app'), h('p', {}, String(e.message || e))));
    return;
  }
  if (ctx.storage.restoredFromNative) toast('Progressi ripristinati dalla copia di sicurezza.');
  if (window.matchMedia) matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', () => ctx.applyTheme());
  const net = () => { document.getElementById('net-badge').hidden = navigator.onLine !== false; };
  window.addEventListener('online', net);
  window.addEventListener('offline', net);
  net();
  window.addEventListener('hashchange', route);
  // salvataggio immediato quando l'app va in background
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') ctx.storage.flush(); });
  window.addEventListener('pagehide', () => ctx.storage.flush());
  // tasto indietro di Android: chiude il popup o torna indietro
  window.__onAndroidBack = () => {
    if (window.__closeSheet) { window.__closeSheet(); return true; }
    if (location.hash && location.hash !== '#/home') { history.back(); return true; }
    return false;
  };
  window.__onNativeImport = async (text) => {
    const r = await ctx.storage.importJson(text);
    if (r.ok) { ctx.state = ctx.storage.state; ctx.applyTheme(); toast('Backup ripristinato.'); route(); }
    else toast('Backup non valido: ' + r.problems.join(' '));
  };
  updateBadge();
  if (!location.hash) location.hash = '#/home';
  else route();
}

boot();
