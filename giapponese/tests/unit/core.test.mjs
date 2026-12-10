import { test } from 'node:test';
import assert from 'node:assert/strict';
import { romajiToKana, kanaToRomaji, toHiragana, toKatakana, parseJa, plain, readingOf, romajiOf, morae, soundNotes } from '../../web/js/core/phonology.js';
import { conjugate, allForms } from '../../web/js/core/conjugate.js';
import { checkAnswer } from '../../web/js/core/checker.js';
import { newCard, review, buildQueue, consolidation } from '../../web/js/core/srs.js';
import { evaluate } from '../../web/js/ui/dele.js';

test('romaji ↔ kana', () => {
  const cases = { gakkou: 'がっこう', kyou: 'きょう', konnichiwa: 'こんにちわ', shinbun: 'しんぶん', "kin'en": 'きんえん', matcha: 'まっちゃ', tōkyō: 'とうきょう', sensei: 'せんせい', zasshi: 'ざっし' };
  for (const [r, k] of Object.entries(cases)) assert.equal(romajiToKana(r), k, r);
  assert.equal(kanaToRomaji('がっこう'), 'gakkou');
  assert.equal(kanaToRomaji('きんえん'), "kin'en");
  assert.equal(kanaToRomaji('ちょっと'), 'chotto');
  assert.equal(kanaToRomaji('コーヒー'), 'koohii');
  assert.equal(toHiragana('コーヒー'), 'こーひー');
  assert.equal(toKatakana('てれび'), 'テレビ');
});

test('furigana e token', () => {
  const t = parseJa('私[わたし] は 学生[がくせい] です 。');
  assert.equal(t.length, 5);
  assert.deepEqual(t[0], { w: '私', r: 'わたし', ruby: [['私', 'わたし']] });
  assert.equal(t[4].p, '。');
  assert.equal(plain('食[た]べました 。'), '食べました。');
  assert.equal(readingOf('今日[きょう] は 雨[あめ] です'), 'きょうはあめです');
  assert.equal(romajiOf('私[わたし] は 水[みず] を 飲[の]みます 。'), 'watashi wa mizu o nomimasu');
  assert.deepEqual(morae('きょう'), ['きょ', 'う']);
  assert.deepEqual(morae('がっこう'), ['が', 'っ', 'こ', 'う']);
  const ids = soundNotes('がっこう', '学校').map((n) => n.id);
  assert.ok(ids.includes('sokuon') && ids.includes('dakuten') && ids.includes('chouon'));
});

test('coniugazione di verbi e aggettivi', () => {
  const f = (w, vc, kana) => conjugate(w, { vc, kana }).forms;
  assert.equal(f('食べる', 'ichidan', 'たべる').masu.w, '食べます');
  assert.equal(f('食べる', 'ichidan', 'たべる').te.r, 'たべて');
  assert.equal(f('飲む', 'godan', 'のむ').te.w, '飲んで');
  assert.equal(f('飲む', 'godan', 'のむ').nai.w, '飲まない');
  assert.equal(f('書く', 'godan', 'かく').te.w, '書いて');
  assert.equal(f('行く', 'godan', 'いく').te.w, '行って');
  assert.equal(f('買う', 'godan', 'かう').nai.w, '買わない');
  assert.equal(f('待つ', 'godan', 'まつ').ta.w, '待った');
  assert.equal(f('話す', 'godan', 'はなす').te.w, '話して');
  assert.equal(f('帰る', 'godan', 'かえる').masu.w, '帰ります');
  assert.equal(f('来る', 'kuru', 'くる').nai.r, 'こない');
  assert.equal(f('来る', 'kuru', 'くる').masu.r, 'きます');
  assert.equal(f('勉強する', 'suru', 'べんきょうする').pot.w, '勉強できる');
  assert.equal(f('ある', 'godan', 'ある').nai.w, 'ない');
  assert.equal(f('高い', 'i', 'たかい').neg.w, '高くない');
  assert.equal(f('いい', 'i', 'いい').past.w, 'よかった');
  assert.equal(f('静か', 'na', 'しずか').attr.w, '静かな');
  const forms = allForms('食べる', { vc: 'ichidan', kana: 'たべる' });
  assert.ok(forms.includes('食べています') && forms.includes('たべました') && forms.includes('食べたい'));
});

test('correttore: diagnosi degli errori', () => {
  assert.equal(checkAnswer('学生', '学生[がくせい]').correct, true);
  assert.equal(checkAnswer('がくせい', '学生[がくせい]').correct, true);
  assert.equal(checkAnswer('gakusei', '学生[がくせい]').correct, true);
  assert.equal(checkAnswer('watashi wa gakusei desu', '私[わたし] は 学生[がくせい] です 。').correct, true);
  assert.equal(checkAnswer('がっこう'.normalize('NFD'), '学校[がっこう]').correct, true);
  const d = checkAnswer('かくせい', '学生[がくせい]');
  assert.equal(d.correct, false);
  assert.equal(d.near, true);
  assert.equal(d.errors[0].type, 'dakuten');
  assert.equal(checkAnswer('がこう', '学校[がっこう]').errors[0].type, 'sokuon');
  assert.equal(checkAnswer('きよう', '今日[きょう]').errors[0].type, 'youon');
  assert.equal(checkAnswer('obasan', 'おばあさん').errors[0].type, 'chouon');
  assert.equal(checkAnswer('わたしわがくせいです', '私[わたし] は 学生[がくせい] です 。').errors[0].type, 'particella');
  assert.equal(checkAnswer('わたしががくせいです', '私[わたし] は 学生[がくせい] です 。').errors[0].type, 'particella-errata');
  assert.equal(checkAnswer('がくせいですわたしは', '私[わたし] は 学生[がくせい] です 。').errors[0].type, 'ordine');
  assert.equal(checkAnswer('てれび', 'テレビ').errors[0].type, 'katakana');
  assert.equal(checkAnswer('私[わたし] は 学生[がくせい] です', '私[わたし] は 学生[がくせい] です 。').correct, true);
  assert.equal(checkAnswer('libro', ['il libro'], { lang: 'it' }).correct, true);
  assert.equal(checkAnswer('cane', ['gatto'], { lang: 'it' }).correct, false);
});

test('punteggio JLPT con soglie per sezione', () => {
  const ok = evaluate('N5', { vocab: 0.8, grammar: 0.7, reading: 0.6, listening: 0.6 });
  assert.equal(ok.pass, true);
  assert.equal(ok.groups.length, 2);
  // totale sufficiente ma ascolto sotto il minimo (19/60) → non superato
  const lowListening = evaluate('N5', { vocab: 1, grammar: 1, reading: 1, listening: 0.2 });
  assert.equal(lowListening.total >= 80, true);
  assert.equal(lowListening.pass, false);
  const n3 = evaluate('N3', { vocab: 0.6, grammar: 0.6, reading: 0.5, listening: 0.5 });
  assert.equal(n3.groups.length, 3);
  assert.equal(n3.total, 96);
  assert.equal(n3.pass, true);
});

test('SRS: intervalli e stati', () => {
  const t0 = Date.UTC(2026, 0, 1, 12);
  let c = newCard('a', t0);
  c = review(c, 3, t0);
  assert.equal(c.state, 'learning');
  c = review(c, 3, c.due);
  assert.equal(c.state, 'review');
  assert.equal(c.interval, 1);
  const r = { ...c };
  const again = review(r, 1, c.due);
  assert.equal(again.state, 'relearning');
  assert.equal(again.lapses, 1);
  assert.ok(again.ease < r.ease);
  const easy = review(r, 4, c.due);
  const good = review(r, 3, c.due);
  const hard = review(r, 2, c.due);
  assert.ok(easy.interval > good.interval && good.interval >= hard.interval, `${hard.interval} ${good.interval} ${easy.interval}`);
  assert.equal(consolidation({ ...r, interval: 25, history: [] }), 4);
  assert.throws(() => review(r, 5, t0));
});

test('SRS: coda di sessione', () => {
  const now = Date.UTC(2026, 0, 10);
  const cards = [
    { ...newCard('n1', now), order: 2 },
    { ...newCard('n2', now), order: 1 },
    { ...newCard('r1', now), state: 'review', interval: 3, due: now - 1000 },
    { ...newCard('r2', now), state: 'review', interval: 3, due: now + 86400000 },
    { ...newCard('l1', now), state: 'learning', due: now - 10 }
  ];
  const q = buildQueue(cards, { now, newLimit: 1 });
  assert.deepEqual(q.map((c) => c.id), ['l1', 'r1', 'n2']);
});
