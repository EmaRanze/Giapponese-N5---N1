import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { ContentIndex } from '../../web/js/core/content.js';
import * as K from '../../web/js/core/knowledge.js';
import { lessonExercises, unitTest } from '../../web/js/core/exercises.js';

const dir = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../../web/content');
const load = (n) => JSON.parse(fs.readFileSync(path.join(dir, n + '.json'), 'utf8'));
const content = new ContentIndex({ meta: load('meta'), lexicon: load('lexicon'), elements: load('elements'), grammar: load('grammar'), course: load('course'), stories: load('stories') });

test('contenuti caricati e indicizzati', () => {
  assert.ok(content.lexicon.length > 300);
  assert.ok(content.lessons.size >= 20);
  assert.equal(content.lookup('食べました').lemma.id, '食べる');
  assert.equal(content.lookup('行って').lemma.id, '行く');
  assert.equal(content.lookup('がっこう').lemma.id, '学校');
  assert.equal(content.lookup('高くない').lemma.id, '高い');
  assert.equal(content.lookup('勉強').lemma.id, '勉強する');
  assert.equal(content.lookup('宇宙船'), null); // non nel lessico
  assert.ok(content.lookup('は').fn);
  const ann = content.annotate('どうぞ よろしく お願[ねが]い します 。');
  assert.equal(ann.find((t) => t.w === 'よろしく').expr.id, 'どうぞよろしくお願いします');
});

test('relazioni radice → parole derivate', () => {
  const gaku = content.derivedFrom('r:学');
  assert.ok(gaku.includes('w:学生') && gaku.includes('w:学校') && gaku.includes('w:大学'));
  const comps = content.componentsOf('w:日本人');
  assert.ok(comps.includes('r:日') && comps.includes('r:本') && comps.includes('r:人') && comps.includes('a:-jin'));
});

test('memoria: elemento distinto dalla parola', () => {
  const s = K.createState(1000);
  K.addToMemory(s, 'w:学生', { ctx: { src: 'story:x', text: '私は学生です。' } }, content, 1000);
  assert.ok(s.cards['w:学生|rec'] && s.cards['w:学生|prod']);
  K.rateCard(s, 'w:学生|rec', 3, { ms: 2000 }, content, 2000);
  const word = s.items['w:学生'];
  const root = s.items['r:学'];
  assert.equal(word.correct, 1);
  assert.equal(root.correct, 0, 'la radice non riceve risposte dirette');
  assert.equal(root.indirect.correct, 1, 'ma registra la conoscenza indiretta');
  assert.deepEqual(root.indirect.words, ['w:学生']);
  assert.equal(word.contexts.find((c) => c.src === 'story:x').text, '私は学生です。');
});

test('memoria: errori di grafia alimentano le lacune', () => {
  const s = K.createState(1000);
  K.addToMemory(s, 'w:学校', {}, content, 1000);
  K.recordAnswer(s, 'w:学校', { correct: false, errors: [{ type: 'sokuon', pair: 'sokuon' }] }, content, 2000);
  K.recordAnswer(s, 'w:学校', { correct: false, errors: [{ type: 'sokuon', pair: 'sokuon' }] }, content, 3000);
  K.recordAnswer(s, 'w:学校', { correct: false, errors: [{ type: 'sokuon', pair: 'sokuon' }] }, content, 4000);
  const g = K.gaps(s, content);
  assert.equal(g.sounds[0].pair, 'sokuon');
  assert.equal(g.sounds[0].n, 3);
  assert.ok(g.forgotten.some((f) => f.key === 'w:学校'));
  assert.equal(s.items['g:sokuon'].wrong, 3);
});

test('colori di riconoscimento', () => {
  const s = K.createState(1000);
  assert.equal(K.recognitionStatus(s, 'w:家'), null);
  K.addToMemory(s, 'w:家', { unknown: true }, content, 1000);
  assert.equal(K.recognitionStatus(s, 'w:家'), 'unknown');
  K.addToMemory(s, 'w:犬', { known: true }, content, 1000);
  assert.equal(K.recognitionStatus(s, 'w:犬'), 'known');
  K.addToMemory(s, 'w:猫', {}, content, 1000);
  K.rateCard(s, 'w:猫|rec', 3, {}, content, 1000);
  assert.equal(K.recognitionStatus(s, 'w:猫'), 'learning');
});

test('lezione completata ≠ consolidata', () => {
  const s = K.createState(1000);
  const lesson = content.lessons.get('n5-1-1');
  s.lessons[lesson.id] = { completedAt: 2000, bestScore: 1, attempts: 1 };
  assert.equal(K.lessonMastery(s, content, lesson).status, 'completata');
});

test('livello attuale richiede test e lessico consolidato', () => {
  const s = K.createState(1000);
  for (const l of content.course.levels[0].units.flatMap((u) => u.lessons)) s.lessons[l.id] = { completedAt: 1, bestScore: 1 };
  assert.equal(K.currentLevel(s, content).id, 'N5');
});

test('serie di giorni consecutivi', () => {
  const s = K.createState(0);
  const now = new Date(2026, 5, 10, 12).getTime();
  for (let i = 0; i < 3; i++) s.daily[K.dayKey(now - i * 86400000)] = { reviews: 5, correct: 5, wrong: 0, studyMs: 0, newItems: 0 };
  assert.equal(K.streak(s, now), 3);
});

test('esercizi generati per tutte le lezioni', () => {
  for (const l of content.lessonList()) {
    const ex = lessonExercises(content, l, 3);
    assert.ok(ex.length >= 3, l.id);
    for (const e of ex) if (e.options && e.type !== 'stress') assert.ok(e.options.includes(e.answer), `${l.id} ${e.type}`);
  }
  for (const u of content.units.values()) assert.ok(unitTest(content, u, 1).length >= 5, u.id);
});

test('migrazione e validazione dello stato', () => {
  const m = K.migrate({ schema: 1, items: { 'w:x': { key: 'w:x', contexts: [], errors: {} } } });
  assert.equal(m.schema, K.SCHEMA_VERSION);
  assert.ok(m.items['w:x'].indirect);
  assert.ok(K.validateState({ schema: 2, cards: { a: { due: 'x' } } }).length > 0);
});
