/**
 * Persistenza dei progressi.
 *
 * Tre livelli, in ordine di priorità:
 * 1. IndexedDB (database locale del WebView/browser, privato dell'app).
 * 2. Copia di sicurezza nativa: file JSON nella memoria interna dell'app Android,
 *    scritto in modo atomico dal guscio nativo (AndroidBridge.saveSnapshot).
 * 3. localStorage come ultimo ripiego se IndexedDB non è disponibile.
 *
 * All'avvio si carica la copia più recente tra IndexedDB e copia nativa
 * (protezione contro la perdita dei progressi se il WebView cancella i dati).
 */
import { createState, migrate, validateState } from './knowledge.js';

const DB_NAME = 'giapponese';
const STORE = 'kv';
const KEY = 'state';
const LS_KEY = 'giapponese.state';

function bridge() {
  return typeof window !== 'undefined' ? window.AndroidBridge : undefined;
}

function openDb() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') return reject(new Error('IndexedDB non disponibile'));
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function idbGet() {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readonly');
    const r = tx.objectStore(STORE).get(KEY);
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
}

async function idbPut(value) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).put(value, KEY);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });
}

function parse(json) {
  if (!json) return null;
  try { return JSON.parse(json); } catch { return null; }
}

export class Storage {
  constructor() {
    this.backend = 'idb';
    this.timer = null;
    this.pending = null;
    this.lastError = null;
    this.saving = Promise.resolve();
  }

  /** Carica lo stato (o ne crea uno nuovo). */
  async load() {
    let fromIdb = null;
    try {
      fromIdb = await idbGet();
    } catch (e) {
      this.backend = 'localStorage';
      this.lastError = String(e);
      try { fromIdb = parse(localStorage.getItem(LS_KEY)); } catch { /* nessun localStorage */ }
    }
    if (typeof fromIdb === 'string') fromIdb = parse(fromIdb);
    let fromNative = null;
    const b = bridge();
    if (b && b.loadSnapshot) {
      try { fromNative = parse(b.loadSnapshot()); } catch (e) { this.lastError = String(e); }
    }
    let chosen = fromIdb;
    if (fromNative && (!chosen || (fromNative.updatedAt || 0) > (chosen.updatedAt || 0))) {
      chosen = fromNative;
      this.restoredFromNative = true;
    }
    try {
      this.state = chosen ? migrate(chosen) : createState();
    } catch {
      this.state = createState();
    }
    // Richiesta di archiviazione persistente: non bloccante (in alcuni WebView la promessa non si risolve mai)
    if (typeof navigator !== 'undefined' && navigator.storage && navigator.storage.persist) {
      try { navigator.storage.persist().then((p) => { this.persisted = p; }, () => {}); } catch { /* ignorato */ }
    }
    return this.state;
  }

  /** Salvataggio con debounce (chiamato dopo ogni modifica). */
  save(delay = 400) {
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.flush(), delay);
  }

  /** Scrive subito su tutti i livelli. */
  async flush() {
    clearTimeout(this.timer);
    const state = this.state;
    state.updatedAt = Date.now();
    const json = JSON.stringify(state);
    this.saving = (async () => {
      try {
        if (this.backend === 'idb') await idbPut(json);
        else localStorage.setItem(LS_KEY, json);
      } catch (e) {
        this.lastError = String(e);
        try { localStorage.setItem(LS_KEY, json); this.backend = 'localStorage'; } catch { /* spazio esaurito */ }
      }
      const b = bridge();
      if (b && b.saveSnapshot) {
        try { b.saveSnapshot(json); } catch (e) { this.lastError = String(e); }
      }
    })();
    return this.saving;
  }

  /** Esporta i progressi come stringa JSON. */
  exportJson() {
    return JSON.stringify({ app: 'giapponese', exportedAt: new Date().toISOString(), state: { ...this.state, settings: { ...this.state.settings, aiKey: '' } } }, null, 1);
  }

  /** Importa un backup. Restituisce {ok, problems}. */
  async importJson(text) {
    const data = parse(text);
    const s = data && data.state ? data.state : data;
    const problems = validateState(s);
    if (problems.length) return { ok: false, problems };
    const keepKey = this.state?.settings?.aiKey || '';
    this.state = migrate(s);
    if (!this.state.settings.aiKey) this.state.settings.aiKey = keepKey;
    await this.flush();
    return { ok: true, problems: [] };
  }

  async reset() {
    this.state = createState();
    await this.flush();
  }
}
