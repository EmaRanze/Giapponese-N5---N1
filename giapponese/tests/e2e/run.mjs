#!/usr/bin/env node
/**
 * Test end-to-end dell'interfaccia (Chromium headless via Playwright).
 * Avvia il server statico, esegue i flussi principali e verifica:
 * navigazione, visualizzazione, flashcard + SRS, storie (popup, colori, traduzioni),
 * esercizi con correzione, persistenza dopo ricarica, backup/ripristino, Unicode.
 * Uso: node tests/e2e/run.mjs   (richiede il pacchetto "playwright")
 */
import { spawn } from 'node:child_process';
import path from 'node:path';
import fs from 'node:fs';
import { chromium } from 'playwright';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const PORT = 8799;
const BASE = `http://localhost:${PORT}/`;
const shots = path.join(ROOT, 'reports/screenshots');
fs.mkdirSync(shots, { recursive: true });

const server = spawn(process.execPath, [path.join(ROOT, 'tools/serve.mjs'), String(PORT)], { stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 600));

const results = [];
let failed = 0;
async function test(name, fn) {
  try { await fn(); results.push(`✓ ${name}`); } catch (e) { failed++; results.push(`✗ ${name}\n    ${String(e.message).split('\n').slice(0,12).join(' | ')}`); }
}
const assert = (c, m) => { if (!c) throw new Error(m); };

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 400, height: 860 }, deviceScaleFactor: 2, locale: 'it-IT' });
const page = await context.newPage();
const pageErrors = [];
page.on('pageerror', (e) => pageErrors.push(e.message));
page.on('console', (m) => { if (m.type() === 'error') pageErrors.push(m.text()); });
const go = async (h, wait = 400) => { await page.goto(BASE + h); await page.waitForTimeout(wait); };
const state = () => page.evaluate(() => window.__ctx.state);

await test('Avvio e Home', async () => {
  await go('#/home', 1200);
  assert(await page.isVisible('text=Livello attuale'), 'dashboard non visibile');
  assert(!(await page.isVisible('#btn-back')), 'pulsante indietro visibile in Home');
  await page.screenshot({ path: path.join(shots, '01-home.png'), fullPage: true });
});

await test('Navigazione dalla barra inferiore', async () => {
  for (const tab of ['ripasso', 'storie', 'percorso', 'archivio', 'home']) {
    await page.click(`#nav a[data-tab="${tab}"]`);
    await page.waitForTimeout(250);
    assert(page.url().includes('#/' + tab), 'URL errato per ' + tab);
    assert(await page.getAttribute(`#nav a[data-tab="${tab}"]`, 'class') === 'active', 'tab non attivo ' + tab);
    assert(!(await page.textContent('#view')).includes('Si è verificato un errore'), 'errore in ' + tab);
  }
});

await test('Lezione: aggiunta parole ed esercizi con correzione', async () => {
  await go('#/lezione/n5-1-2', 500);
  await page.click('text=Aggiungi al ripasso');
  await page.waitForTimeout(200);
  const s = await state();
  assert(s.items['w:私']?.inMemory && s.cards['w:私|rec'] && s.cards['w:私|prod'], 'parole non aggiunte con le due carte');
  await page.click('text=Inizia gli esercizi');
  // risponde a tutti gli esercizi (giusto o sbagliato) fino al risultato
  for (let k = 0; k < 30; k++) {
    if (await page.isVisible('text=risposte corrette su')) break;
    if (await page.isVisible('.opt:not([disabled])')) await page.locator('.opt').first().click();
    else if (await page.isVisible('.tokens.pool .tok')) { for (const t of await page.locator('.tokens.pool .tok').all()) await t.click(); await page.click('text=Controlla'); }
    else if (await page.isVisible('input[aria-label="Risposta"]')) { await page.fill('input[aria-label="Risposta"]', 'gakusei'); await page.click('text=Controlla'); }
    await page.waitForTimeout(80);
    assert(await page.isVisible('.feedback'), 'nessuna correzione immediata');
    await page.locator('.feedback .btn.primary').click();
    await page.waitForTimeout(80);
  }
  assert(await page.isVisible('text=risposte corrette su'), 'riepilogo non mostrato');
  await page.screenshot({ path: path.join(shots, '02-lezione-risultato.png'), fullPage: true });
  const s2 = await state();
  assert(s2.lessons['n5-1-2']?.attempts === 1, 'tentativo non registrato');
});

await test('Flashcard: ripasso con valutazione e intervalli', async () => {
  await go('#/ripasso', 400);
  await page.click('text=Inizia il ripasso');
  await page.waitForTimeout(200);
  await page.screenshot({ path: path.join(shots, '03-flashcard-fronte.png') });
  for (let k = 0; k < 4; k++) {
    await page.click('text=Mostra la risposta');
    await page.waitForTimeout(120);
    assert(await page.isVisible('.rate'), 'pulsanti di valutazione assenti');
    if (k === 0) await page.screenshot({ path: path.join(shots, '04-flashcard-retro.png'), fullPage: true });
    await page.locator(`.rate .r${k % 2 ? 4 : 1}`).click();
    await page.waitForTimeout(120);
  }
  const s = await state();
  const reviewed = Object.values(s.cards).filter((c) => c.reps > 0);
  assert(reviewed.length >= 3, 'carte non valutate');
  assert(reviewed.some((c) => c.state === 'review') || reviewed.some((c) => c.state === 'learning'), 'stati SRS non aggiornati');
  const day = Object.values(s.daily)[0];
  assert(day.reviews >= 4, 'statistiche giornaliere non aggiornate');
});

await test('Storia: traduzioni nascoste, popup, aggiunta alla memoria, colori', async () => {
  await go('#/storie/n5-mario', 500);
  const visibleTr = await page.locator('.tr:visible').count();
  assert(visibleTr === 0, `traduzioni visibili all'inizio: ${visibleTr}`);
  await page.locator('.sent-btn').first().click();
  assert(await page.locator('.tr:visible').count() === 1, 'traduzione della frase non mostrata');
  await page.click('text=Traduci il paragrafo >> nth=1');
  assert(await page.locator('.tr:visible').count() >= 3, 'traduzione del paragrafo non mostrata');
  await page.click('text=Traduzione completa');
  const total = await page.locator('.tr').count();
  assert(await page.locator('.tr:visible').count() === total, 'traduzione completa non mostrata');
  await page.click('text=Nascondi traduzione');
  const w = page.locator('.w', { hasText: '大学' }).first();
  await w.click();
  await page.waitForTimeout(150);
  assert(await page.isVisible('.sheet'), 'popup non aperto');
  await page.screenshot({ path: path.join(shots, '05-storia-popup.png') });
  await page.keyboard.press('Escape');
  const est = page.locator('.w', { hasText: /^勉強/ }).first();
  await est.click();
  await page.waitForTimeout(150);
  const sheetText = await page.textContent('.sheet');
  assert(sheetText.includes('studiare') && sheetText.includes('Forma di'), 'popup senza lemma/significato: ' + sheetText.slice(0, 120));
  await page.click('.sheet >> text=Aggiungi alla memoria');
  await page.waitForTimeout(150);
  const s = await state();
  const it = s.items['w:勉強する'];
  assert(it?.inMemory, 'parola non aggiunta');
  assert(it.contexts.some((c) => c.src === 'story:n5-mario' && c.text.includes('勉強')), 'contesto della storia non registrato');
  const cls = await page.locator('.w', { hasText: /^勉強/ }).first().getAttribute('class');
  assert(cls.includes('unknown'), 'colore della parola sconosciuta non applicato: ' + cls);
  await page.screenshot({ path: path.join(shots, '06-storia-colori.png'), fullPage: true });
  await page.click('text=Ho finito di leggere');
  await page.waitForTimeout(200);
  assert(await page.isVisible('text=Comprensione'), 'domande finali assenti');
});

await test('Correttore: diagnosi dakuten e っ piccolo, romaji e lacune', async () => {
  const r = await page.evaluate(async () => {
    const m = await import('./js/core/checker.js');
    return [m.checkAnswer('かくせい', '学生[がくせい]').errors[0].type, m.checkAnswer('gakou', '学校[がっこう]').errors[0].pair];
  });
  assert(r[0] === 'dakuten' && r[1] === 'sokuon', 'diagnosi errata ' + r);
  await go('#/lacune', 400);
  assert(!(await page.textContent('#view')).includes('Si è verificato'), 'errore nelle lacune');
  await page.screenshot({ path: path.join(shots, '07-lacune.png'), fullPage: true });
});

await test('Memoria personale: elenco e scheda con statistiche', async () => {
  await go('#/archivio', 400);
  assert(await page.locator('.li').count() > 5, 'archivio vuoto');
  await go('#/elemento/' + encodeURIComponent('w:勉強する'), 400);
  const t = await page.textContent('#view');
  for (const k of ['Primo incontro', 'Esposizioni', 'Risposte corrette', 'Prossima revisione', 'Tempo medio di risposta', 'Dove l\'hai incontrato', 'Componenti']) assert(t.includes(k), 'manca ' + k);
  await page.screenshot({ path: path.join(shots, '08-scheda.png'), fullPage: true });
  await go('#/elemento/' + encodeURIComponent('r:学'), 400);
  const t2 = await page.textContent('#view');
  assert(t2.includes('学生') && t2.includes('学校'), 'parole derivate della radice assenti');
  assert(await page.isVisible('svg.map'), 'mappa delle relazioni assente');
});

await test('Persistenza: i progressi sopravvivono alla ricarica', async () => {
  const before = await state();
  await page.evaluate(() => window.__ctx.storage.flush());
  await page.reload();
  await page.waitForTimeout(1000);
  const after = await state();
  assert(Object.keys(after.cards).length === Object.keys(before.cards).length && Object.keys(after.cards).length > 0, 'carte perse');
  assert(after.items['w:勉強する']?.contexts[0]?.text === before.items['w:勉強する'].contexts[0].text, 'contesti alterati');
});

await test('Backup e ripristino', async () => {
  const json = await page.evaluate(() => window.__ctx.storage.exportJson());
  assert(json.includes('"app": "giapponese"') || json.includes('"app":"giapponese"'), 'formato backup');
  const n = await page.evaluate(async (j) => {
    await window.__ctx.storage.reset();
    window.__ctx.state = window.__ctx.storage.state;
    const empty = Object.keys(window.__ctx.state.cards).length;
    const r = await window.__ctx.storage.importJson(j);
    window.__ctx.state = window.__ctx.storage.state;
    return { empty, ok: r.ok, after: Object.keys(window.__ctx.state.cards).length };
  }, json);
  assert(n.empty === 0 && n.ok && n.after > 0, 'ripristino fallito ' + JSON.stringify(n));
  const bad = await page.evaluate(() => window.__ctx.storage.importJson('{"x":1}'));
  assert(!bad.ok, 'backup non valido accettato');
});

await test('Tema scuro', async () => {
  await page.evaluate(() => { window.__ctx.state.settings.theme = 'dark'; window.__ctx.applyTheme(); });
  await go('#/storie/n4-kyoto', 500);
  assert(await page.evaluate(() => document.documentElement.dataset.theme) === 'dark', 'tema non applicato');
  await page.screenshot({ path: path.join(shots, '09-scuro-storia.png') });
  await page.evaluate(() => { window.__ctx.state.settings.theme = 'light'; window.__ctx.applyTheme(); });
});

await test('Percorso e test di unità', async () => {
  await go('#/percorso/N5', 400);
  assert(await page.locator('.li').count() > 10, 'percorso vuoto');
  await page.screenshot({ path: path.join(shots, '10-percorso.png'), fullPage: true });
  await go('#/test/n5-1', 400);
  assert(await page.isVisible('.ex-head'), 'test non avviato');
});

await test('Simulazione JLPT N5 completa (4 sezioni, punteggio con soglie)', async () => {
  await go('#/percorso/N5', 400);
  await page.click('text=Esame JLPT N5');
  await page.waitForTimeout(300);
  const t = await page.textContent('#view');
  for (const k of ['Che cosa certifica', '聴解', '20 min', '0–120', '80']) assert(t.includes(k), 'manca ' + k);
  await page.screenshot({ path: path.join(shots, '11-dele-info.png'), fullPage: true });
  await page.click('text=Inizia la simulazione');
  const answerAll = async () => {
    for (let k = 0; k < 10 && !(await page.isVisible('text=risposte corrette su')); k++) {
      await page.locator('.opt').first().click();
      await page.locator('.feedback .btn.primary').click();
    }
  };
  for (let sec = 0; sec < 3; sec++) { await answerAll(); await page.click('text=Sezione successiva'); }
  await page.click('text=Ascolta');
  await answerAll();
  assert(await page.isVisible('text=Trascrizione'), 'trascrizione non mostrata dopo le domande');
  await page.click('text=Vedi il risultato');
  await page.waitForTimeout(150);
  const res = await page.textContent('#view');
  assert(/\/180/.test(res) && /(合格|不合格)/.test(res) && res.includes('聴解'), 'risultato per sezioni assente');
  await page.screenshot({ path: path.join(shots, '12-dele-risultato.png'), fullPage: true });
  const s = await state();
  assert(s.deleSims.N5.history.length === 1, 'tentativo non salvato');
});

await test('Temi del lessico: elenco, dettaglio e collegamento dalla scheda', async () => {
  await go('#/archivio', 300);
  await page.click('text=Temi (JLPT)');
  await page.waitForTimeout(250);
  assert((await page.locator('.li').count()) >= 21, 'aree mancanti');
  await page.screenshot({ path: path.join(shots, '13-aree.png'), fullPage: true });
  await page.click('text=Corpo e salute');
  await page.waitForTimeout(200);
  const t = await page.textContent('#view');
  assert(t.includes('頭'), 'parole dell\'area assenti');
  await page.click('text=Aggiungi al ripasso le parole N5–N4');
  const st = await state();
  assert(st.items['w:頭']?.inMemory, 'parole dell\'area non aggiunte');
  await go('#/elemento/' + encodeURIComponent('w:頭'), 300);
  assert(await page.isVisible('text=Tema:'), 'tema non indicato nella scheda');
});

await test('Autodiagnosi interna', async () => {
  await go('#/selftest', 2500);
  const r = await page.evaluate(() => window.__selftest);
  assert(r && r.pass, 'autodiagnosi fallita: ' + JSON.stringify(r?.results.filter((x) => !x.ok)));
});

await test('Nessun errore JavaScript durante i test', async () => {
  assert(pageErrors.length === 0, pageErrors.slice(0, 5).join(' | '));
});

await browser.close();
server.kill();
console.log(results.join('\n'));
console.log(`\n${results.length - failed}/${results.length} test end-to-end superati`);
fs.writeFileSync(path.join(ROOT, 'reports/e2e-results.txt'), results.join('\n') + `\n\n${results.length - failed}/${results.length}\n`);
process.exit(failed ? 1 : 0);
