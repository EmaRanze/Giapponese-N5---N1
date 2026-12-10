/**
 * Impostazioni: tema, ripasso, audio, pronuncia, AI facoltativa, backup, informazioni.
 */
import { h, icon, toast } from './dom.js';
import { speak, audioAvailable } from './audio.js';
import { aiAvailable, explainError } from '../core/ai.js';

export function renderSettings(view, ctx) {
  const { state, content, storage } = ctx;
  const s = state.settings;
  ctx.setTitle('Impostazioni', true);
  const save = () => { ctx.applyTheme(); ctx.save(); };

  const select = (label, key, options) => h('label', { class: 'field' }, h('span', {}, label),
    h('select', { onchange: (e) => { s[key] = e.target.value; save(); } }, options.map(([v, l]) => h('option', { value: v, selected: String(s[key]) === v }, l))));

  view.append(h('div', { class: 'section-title' }, 'Aspetto'), h('div', { class: 'card' },
    select('Tema', 'theme', [['auto', 'Automatico (come il sistema)'], ['light', 'Chiaro'], ['dark', 'Scuro']])));

  view.append(h('div', { class: 'section-title' }, 'Ripasso'), h('div', { class: 'card' },
    h('label', { class: 'field' }, h('span', {}, `Nuove carte al giorno: ${s.dailyNew}`),
      h('input', { type: 'range', min: '0', max: '50', step: '5', value: String(s.dailyNew), style: { width: '100%' }, oninput: (e) => { s.dailyNew = Number(e.target.value); e.target.previousSibling.textContent = `Nuove carte al giorno: ${s.dailyNew}`; save(); } })),
    h('p', { class: 'small muted', style: { margin: 0 } }, 'Algoritmo: variante di SM-2 (come Anki). Le parole difficili tornano più spesso; quelle consolidate a intervalli crescenti.')));

  view.append(h('div', { class: 'section-title' }, 'Pronuncia e audio'), h('div', { class: 'card' },
    h('p', { class: 'small', style: { marginTop: 0 } }, 'Riferimento: giapponese standard (標準語, varietà di Tokyo). Scrittura: kanji, hiragana e katakana, con furigana per le letture.'),
    select('Furigana (lettura sopra i kanji)', 'furigana', [['always', 'Sempre'], ['auto', 'Solo sulle parole non ancora consolidate'], ['never', 'Mai']]),
    h('label', { class: 'switch' }, h('span', {}, 'Mostra il romaji sotto le frasi'), h('input', { type: 'checkbox', checked: s.romaji !== false, onchange: (e) => { s.romaji = e.target.checked; save(); } })),
    h('label', { class: 'field' }, h('span', {}, `Velocità della voce: ${s.ttsRate.toFixed(2)}`),
      h('input', { type: 'range', min: '0.5', max: '1.2', step: '0.05', value: String(s.ttsRate), style: { width: '100%' }, oninput: (e) => { s.ttsRate = Number(e.target.value); e.target.previousSibling.textContent = `Velocità della voce: ${s.ttsRate.toFixed(2)}`; save(); } })),
    h('label', { class: 'switch' }, h('span', {}, 'Mostra le note di pronuncia e scrittura nelle schede'), h('input', { type: 'checkbox', checked: s.showIpa !== false, onchange: (e) => { s.showIpa = e.target.checked; save(); } })),
    h('button', { class: 'btn small', onclick: () => { if (!speak('こんにちは。はじめまして。どうぞよろしくおねがいします。')) toast('Sintesi vocale non disponibile.'); } }, icon('play'), 'Prova la voce'),
    h('p', { class: 'small muted' }, audioAvailable() ? 'L\'audio usa la sintesi vocale giapponese del dispositivo (funziona offline se la voce è installata). Non sono registrazioni di madrelingua.' : 'Sintesi vocale non disponibile: su Android installa la voce "Giapponese" in Impostazioni › Sistema › Lingue › Sintesi vocale.')));

  // AI facoltativa
  const keyInput = h('input', { type: 'password', placeholder: 'sk-ant-…', autocomplete: 'off', value: s.aiKey || '', 'aria-label': 'Chiave API' });
  view.append(h('div', { class: 'section-title' }, 'Assistente AI (facoltativo, online)'), h('div', { class: 'card' },
    h('p', { class: 'small', style: { marginTop: 0 } }, 'Tutte le funzioni principali funzionano OFFLINE senza AI. Se inserisci una tua chiave API Anthropic, compaiono i pulsanti "Spiega con AI" negli esercizi e "Altri esempi con AI" nelle schede. I testi dell\'AI sono sempre etichettati come "non verificati". La chiave resta solo su questo dispositivo e non viene inclusa nei backup.'),
    h('label', { class: 'switch' }, h('span', {}, 'Attiva l\'assistente AI'), h('input', { type: 'checkbox', checked: s.aiEnabled, onchange: (e) => { s.aiEnabled = e.target.checked; save(); } })),
    h('label', { class: 'field' }, h('span', {}, 'Chiave API Anthropic'), keyInput),
    h('div', { class: 'row wrap' },
      h('button', { class: 'btn small', onclick: () => { s.aiKey = keyInput.value.trim(); save(); toast('Chiave salvata.'); } }, 'Salva chiave'),
      h('button', { class: 'btn small', onclick: async () => {
        s.aiKey = keyInput.value.trim(); save();
        if (!aiAvailable(s)) { toast('Attiva l\'AI, inserisci la chiave e controlla la connessione.'); return; }
        try { await explainError(s, { prompt: 'Test', question: 'がっこう', answer: 'がこう', expected: 'がっこう', level: 'N5' }); toast('Connessione AI riuscita.'); } catch (e) { toast(String(e.message || e), 4000); }
      } }, 'Prova connessione'))));

  // Backup
  const fileInput = h('input', { type: 'file', accept: 'application/json,.json', hidden: true, onchange: async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    const r = await storage.importJson(await f.text());
    if (r.ok) { ctx.state = storage.state; ctx.applyTheme(); toast('Backup ripristinato.'); ctx.go('#/home'); } else toast('Backup non valido: ' + r.problems.join(' '), 4000);
  } });
  view.append(h('div', { class: 'section-title' }, 'Backup e ripristino'), h('div', { class: 'card' },
    h('p', { class: 'small muted', style: { marginTop: 0 } }, `Archiviazione: ${storage.backend === 'idb' ? 'database locale (IndexedDB)' : 'localStorage'}${window.AndroidBridge ? ' + copia di sicurezza nell\'app' : ''}. Nessun account richiesto: i dati restano sul dispositivo.`),
    h('div', { class: 'row wrap' },
      h('button', { class: 'btn small', onclick: () => {
        const json = storage.exportJson();
        const name = `giapponese-backup-${new Date().toISOString().slice(0, 10)}.json`;
        if (window.AndroidBridge && window.AndroidBridge.exportBackup) window.AndroidBridge.exportBackup(json, name);
        else {
          const a = h('a', { href: URL.createObjectURL(new Blob([json], { type: 'application/json' })), download: name });
          document.body.append(a); a.click(); a.remove();
        }
      } }, 'Esporta progressi'),
      h('button', { class: 'btn small', onclick: () => { if (window.AndroidBridge && window.AndroidBridge.importBackup) window.AndroidBridge.importBackup(); else fileInput.click(); } }, 'Importa backup'),
      fileInput),
    h('p', { class: 'small muted' }, 'Sincronizzazione cloud: facoltativa e manuale — salva il file di backup sul tuo servizio cloud (Google Drive, ecc.) e importalo su un altro dispositivo.'),
    h('button', { class: 'btn small', style: { color: 'var(--unknown)' }, onclick: async () => {
      if (!confirm('Cancellare TUTTI i progressi? Esporta prima un backup.')) return;
      await storage.reset();
      ctx.state = storage.state;
      ctx.applyTheme();
      toast('Progressi azzerati.');
      ctx.go('#/home');
    } }, 'Azzera i progressi')));

  // Revisore
  view.append(h('div', { class: 'section-title' }, 'Revisione dei contenuti'), h('div', { class: 'card' },
    h('p', { class: 'small muted', style: { marginTop: 0 } }, 'Per insegnanti e madrelingua: inserendo il tuo nome compare nelle schede il pulsante "Segna come verificato" (con fonte obbligatoria). Le revisioni si esportano e vanno unite in content/reviews.json dagli sviluppatori.'),
    h('label', { class: 'field' }, h('span', {}, 'Nome del revisore'), h('input', { type: 'text', value: s.reviewerName || '', onchange: (e) => { s.reviewerName = e.target.value.trim(); save(); } })),
    h('button', { class: 'btn small', onclick: () => {
      const json = JSON.stringify({ reviews: state.contentReviews }, null, 1);
      if (window.AndroidBridge && window.AndroidBridge.exportBackup) window.AndroidBridge.exportBackup(json, 'revisioni.json');
      else { const a = h('a', { href: URL.createObjectURL(new Blob([json], { type: 'application/json' })), download: 'revisioni.json' }); document.body.append(a); a.click(); a.remove(); }
    } }, `Esporta revisioni (${Object.keys(state.contentReviews).length})`)));

  // Informazioni
  const m = content.meta;
  const qa = m.qa || {};
  view.append(h('div', { class: 'section-title' }, 'Informazioni'), h('div', { class: 'card small' },
    h('p', { style: { marginTop: 0 } }, h('b', {}, 'Riferimento curricolare: '), m.curriculum?.name, ' (', m.curriculum?.id, ').'),
    h('p', {}, m.curriculum?.note),
    h('p', {}, m.curriculum?.exams),
    h('p', {}, h('b', {}, 'Pronuncia: '), m.pronunciation),
    h('p', {}, h('b', {}, 'Audio: '), m.audio),
    h('p', {}, h('b', {}, 'Controllo qualità: '), `${qa.totals?.lexicon?.published || 0} voci di lessico pubblicate, ${qa.totals?.lexicon?.verificato || 0} verificate da revisione umana, le altre "da revisionare". ${qa.totals?.stories?.published || 0} storie. Verifiche eseguite da 6 agenti automatici indipendenti + coordinatore (${qa.generatedAt?.slice(0, 10) || ''}).`),
    h('p', {}, h('b', {}, 'Funzioni offline: '), 'flashcard, ripasso, storie, percorso, esercizi, correzione a regole, statistiche, backup. ', h('b', {}, 'Funzioni online: '), 'assistente AI (facoltativo), link al dizionario Jisho.'),
    h('p', {}, h('b', {}, 'Fonti di riferimento: '), m.sources.map((x, i) => [i ? ', ' : '', h('a', { href: x.url, target: '_blank', rel: 'noopener' }, x.name)])),
    h('p', { class: 'muted' }, `Versione contenuti ${m.version}.`),
    h('a', { href: '#/selftest', class: 'btn small' }, 'Autodiagnosi')));
}
