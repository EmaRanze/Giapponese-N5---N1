/**
 * AGENTE 1 — LINGUISTA GIAPPONESE
 * Controlla la scrittura: sintassi dei furigana (letture solo in kana, subito dopo i kanji),
 * caratteri ammessi, punteggiatura giapponese, letture del lessico, classi di verbi e aggettivi
 * coerenti con la forma del dizionario, forme della parola presenti negli esempi.
 * Lavora solo sui dati grezzi: non legge i risultati degli altri agenti.
 */
import { parseJa, toHiragana } from '../../web/js/core/phonology.js';
import { allForms } from '../../web/js/core/conjugate.js';

const JA_CHARS = /^[぀-ヿ一-鿿㐀-䶿々〆ヶー０-９0-9A-Za-zＡ-Ｚａ-ｚ\s。、！？「」『』（）・…〜～：:,.!?()\[\]\-—＿【】%％/'’]+$/;
const KANA_ONLY = /^[ぁ-ゟ゠-ヿー]+$/;
// verbi godan in -iru/-eru (eccezioni note)
const GODAN_ERU = new Set(['帰る', '入る', '走る', '知る', '切る', '要る', '減る', '限る', '喋る', '滑る', '蹴る', '照る', '参る', '握る', '散る', '練る', '焦る', '茂る', 'しゃべる']);

function checkText(text, target, out, { sentence = true } = {}) {
  if (!text) return;
  if (text !== text.normalize('NFC')) out.push({ severity: 'error', target, message: `Testo non normalizzato NFC: "${text}"` });
  if (/[¿¡]/.test(text)) out.push({ severity: 'error', target, message: `Segni ¿ ¡ non ammessi: "${text}"` });
  if (!JA_CHARS.test(text)) out.push({ severity: 'warning', target, message: `Caratteri insoliti in "${text}"` });
  const open = (text.match(/\[/g) || []).length;
  const close = (text.match(/\]/g) || []).length;
  if (open !== close) { out.push({ severity: 'error', target, message: `Parentesi dei furigana non bilanciate: "${text}"` }); return; }
  for (const t of parseJa(text)) {
    if (!t.w) continue;
    if (/[[\]]/.test(t.w)) out.push({ severity: 'error', target, message: `Furigana non attaccati a un kanji in "${text}" (token "${t.w}")` });
    for (const [base, rt] of t.ruby || []) {
      if (rt && !KANA_ONLY.test(rt)) out.push({ severity: 'error', target, message: `Lettura non in kana "${rt}" per "${base}" in "${text}"` });
      if (rt && rt.length < base.length) out.push({ severity: 'warning', target, message: `Lettura "${rt}" più corta dei kanji "${base}": verificare.` });
    }
    // kanji senza lettura: ammessi solo se il testo è volutamente senza furigana (domande di lettura)
    if (/[一-鿿]/.test(t.ruby.filter(([, rt]) => !rt).map(([b]) => b).join(''))) out.push({ severity: 'warning', target, message: `Kanji senza furigana: "${t.w}" in "${text}"` });
  }
  if (/\s{2,}/.test(text)) out.push({ severity: 'warning', target, message: `Doppio spazio in "${text}"` });
  if (sentence && !/[。？！?!」]\s*$/.test(text.trim())) out.push({ severity: 'info', target, message: `Frase senza punteggiatura finale: "${text}"` });
}

export default {
  id: 'linguista',
  name: 'Agente 1 – Linguista giapponese',
  covers: ['lexicon', 'story', 'grammar', 'lesson', 'element', 'dele'],
  run(data) {
    const out = [];
    for (const w of data.lexicon) {
      const target = `lexicon:${w.id}`;
      checkText(w.ruby, target, out, { sentence: false });
      if (!w.kana || !KANA_ONLY.test(w.kana.replace(/\s/g, ''))) out.push({ severity: 'error', target, message: `Lettura in kana mancante o non valida per "${w.es}" (${w.kana}).` });
      if (w.ex) checkText(w.ex.es, target, out);
      else out.push({ severity: 'warning', target, message: 'Nessun esempio.' });
      // classe e forma del dizionario
      if (w.pos === 'verbo') {
        const k = toHiragana(w.kana || '');
        if (!['godan', 'ichidan', 'suru', 'kuru'].includes(w.vc)) out.push({ severity: 'error', target, message: `Verbo senza classe valida: ${w.vc}` });
        else if (w.vc === 'suru' && !w.es.endsWith('する')) out.push({ severity: 'error', target, message: 'Classe suru ma la parola non finisce in する.' });
        else if (w.vc === 'kuru' && !/(来る|くる)$/.test(w.es)) out.push({ severity: 'error', target, message: 'Classe kuru non valida.' });
        else if (w.vc === 'ichidan' && !/[いきぎしじちにひびみりえけげせぜてでねへべめれ]る$/.test(k)) out.push({ severity: 'error', target, message: `Verbo ichidan che non finisce in -iru/-eru: ${w.es} (${k}).` });
        else if (w.vc === 'godan' && !/[うくぐすつぬぶむる]$/.test(k)) out.push({ severity: 'error', target, message: `Verbo godan con terminazione non valida: ${w.es}.` });
        else if (w.vc === 'godan' && /[いきぎしじちにひびみりえけげせぜてでねへべめれ]る$/.test(k)) {
          const known = GODAN_ERU.has(w.es) || /(帰る|入る|走る|知る|切る|減る|要る|限る)$/.test(w.es);
          out.push({ severity: known ? 'info' : 'warning', target, message: `${w.es}: verbo godan in -iru/-eru${known ? ' (eccezione nota)' : ': verificare la classe'}.` });
        }
      }
      if (w.pos === 'agg') {
        if (!['i', 'na'].includes(w.vc)) out.push({ severity: 'error', target, message: 'Aggettivo senza tipo (i/na).' });
        if (w.vc === 'i' && !w.es.endsWith('い')) out.push({ severity: 'error', target, message: `Aggettivo in -い che non finisce in い: ${w.es}.` });
        if (w.vc === 'na' && /い$/.test(w.es) && !['きれい', '嫌い', '有名', 'ゆうめい'].includes(w.es)) out.push({ severity: 'info', target, message: `Aggettivo in -な che finisce in い (${w.es}): verificare.` });
      }
      // la parola (o una sua forma) compare nell'esempio?
      if (w.ex) {
        const toks = parseJa(w.ex.es).filter((t) => t.w);
        const forms = new Set([w.es, toHiragana(w.kana || '')]);
        if (w.vc === 'suru') forms.add(w.es.replace(/する$/, ''));
        if (w.vc) { try { for (const f of allForms(w.es, { vc: w.vc, kana: w.kana })) forms.add(f); } catch (e) { out.push({ severity: 'error', target, message: `Impossibile coniugare "${w.es}": ${e.message}` }); } }
        const surface = toks.map((t) => t.w).join('');
        const found = toks.some((t) => forms.has(t.w) || forms.has(toHiragana(t.r))) || surface.includes(w.es);
        if (!found) out.push({ severity: 'warning', target, message: `"${w.es}" non riconosciuta nell'esempio "${w.ex.es}".` });
      }
    }
    for (const st of data.stories) st.paragraphs.forEach((p) => p.forEach((s) => checkText(s.es, `story:${st.id}`, out)));
    for (const g of data.grammar) for (const e of g.examples || []) checkText(e.es, `grammar:${g.id}`, out);
    for (const lv of data.course.levels) for (const u of lv.units) for (const l of u.lessons) {
      for (const s of l.sentences || []) checkText(s.es, `lesson:${l.id}`, out);
      for (const d of l.dialogues || []) { for (const x of d.lines) checkText(x, `lesson:${l.id}`, out, { sentence: false }); if (!d.options.includes(d.answer)) out.push({ severity: 'error', target: `lesson:${l.id}`, message: `Dialogo: la risposta non è tra le opzioni (${d.answer}).` }); }
    }
    for (const lvl of data.dele.levels) {
      const t = `dele:${lvl.id}`;
      for (const line of lvl.practice.reading.text) checkText(line, t, out, { sentence: false });
      for (const l of lvl.practice.listening.lines) checkText(l.es, t, out, { sentence: false });
    }
    for (const k of data.elements.roots || []) {
      if (!/^[一-鿿々]$/.test(k.id)) out.push({ severity: 'error', target: `element:root:${k.id}`, message: 'Scheda kanji con carattere non valido.' });
      if (k.on && !/^[゠-ヿ・]+$/.test(k.on)) out.push({ severity: 'error', target: `element:root:${k.id}`, message: `Lettura on non in katakana: ${k.on}` });
      if (k.kun && !/^[ぁ-ゟ.・]+$/.test(k.kun)) out.push({ severity: 'error', target: `element:root:${k.id}`, message: `Lettura kun non in hiragana: ${k.kun}` });
    }
    return out;
  }
};
