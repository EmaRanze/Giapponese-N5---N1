/**
 * AGENTE 6 — QA E TESTING
 * Esegue la suite di test automatici (node --test tests/unit) e controlli mirati
 * su caratteri Unicode e correttore. I test end-to-end dell'interfaccia
 * (navigazione, visualizzazione, persistenza) sono in tests/e2e e girano in CI.
 */
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import fs from 'node:fs';
import { checkAnswer } from '../../web/js/core/checker.js';
import { ROOT } from '../lib/assemble.mjs';

export default {
  id: 'qa-testing',
  name: 'Agente 6 – QA e testing',
  covers: ['engine'],
  run(data, { skipTests = false } = {}) {
    const out = [];
    // Unicode: ogni carattere speciale deve sopravvivere al correttore
    const specials = ['が', 'ぱ', 'っ', 'きょ', 'コーヒー', '学校', '々', 'ー', 'ヴ'];
    for (const ch of specials) {
      const word = `x${ch}x`;
      const r = checkAnswer(word, word, { lang: 'ja' });
      if (!r.correct) out.push({ severity: 'error', target: 'engine:unicode', message: `Il correttore non riconosce "${word}" come uguale a sé stesso.` });
    }
    // forma decomposta (NFD) deve essere accettata come la composta
    const nfd = 'がっこう'.normalize('NFD');
    if (!checkAnswer(nfd, 'がっこう').correct) out.push({ severity: 'error', target: 'engine:unicode', message: 'Input NFD (dakuten combinati) non normalizzato.' });
    if (skipTests) {
      out.push({ severity: 'info', target: 'engine:tests', message: 'Test unitari saltati (--skip-tests).' });
      return out;
    }
    const dir = path.join(ROOT, 'tests/unit');
    const files = fs.readdirSync(dir).filter((f) => f.endsWith('.test.mjs')).map((f) => path.join(dir, f));
    const r = spawnSync(process.execPath, ['--test', '--test-reporter=tap', ...files], { encoding: 'utf8', cwd: ROOT, env: { ...process.env, SPAGNOLO_QA_CHILD: '1' } });
    const text = (r.stdout || '') + (r.stderr || '');
    const pass = Number((text.match(/# pass (\d+)/) || [])[1] || 0);
    const fail = Number((text.match(/# fail (\d+)/) || [])[1] || 0);
    if (r.status !== 0 || fail > 0) {
      const failed = text.split('\n').filter((l) => /^\s*not ok/.test(l)).slice(0, 10).join(' | ');
      out.push({ severity: 'error', target: 'engine:tests', message: `Test unitari falliti: ${fail} (passati ${pass}). ${failed}` });
    } else {
      out.push({ severity: 'info', target: 'engine:tests', message: `Test unitari superati: ${pass}.` });
    }
    return out;
  }
};
