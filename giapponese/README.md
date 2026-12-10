# Giapponese N5–N1

App Android per imparare il giapponese da italiano, dal livello N5 al N1 del JLPT. Combina:

- **Ripetizione dilazionata** come Anki (variante SM-2, 4 valutazioni);
- un **percorso a livelli** con unità, lezioni e test, come Duolingo;
- **storie graduate** con lettura interattiva, **furigana** sopra i kanji e **romaji** facoltativo;
- una **memoria personale** che segue ogni parola, **kanji**, prefisso/suffisso, fenomeno di scrittura e punto di grammatica;
- **correzione immediata**: si può rispondere in kana, in kanji o in **romaji** (convertito automaticamente), con diagnosi degli errori tipici e spiegazioni AI facoltative (online).

Interfaccia interamente in italiano. Non serve un account: i dati restano sul dispositivo. Stessa struttura delle app *Spagnolo A1–C2* e *Tedesco A1–C2*, con motore linguistico e contenuti riscritti per il giapponese.

---

## Stato del progetto (verificato)

| Componente | Stato | Come è stato verificato |
|---|---|---|
| Motore giapponese (kana/romaji, furigana, coniugazione, correttore) | ✅ | 17 test unitari (`tests/unit`) |
| Ripetizione dilazionata e memoria (parola ≠ kanji) | ✅ | Test unitari + simulazione dell'Agente 3 |
| 5 sezioni, flashcard (5 modalità), storie, percorso, archivio, lacune, impostazioni | ✅ | 15 test end-to-end su Chromium (`tests/e2e`) |
| Simulazioni JLPT N5–N1 con punteggio per sezioni e soglie | ✅ | Test unitari ed end-to-end + controlli degli agenti 2, 3, 5 |
| Persistenza, backup/ripristino, Unicode (kanji, kana, ー, 々) | ✅ | Test end-to-end + autodiagnosi interna |
| Guscio Android, target Android 17 (API 37), minimo Android 8 | ⏳ | Compilato e collaudato in **GitHub Actions** (come per le altre app) |

---

## Come ottenere l'APK

1. Crea un nuovo repository su GitHub (es. `Giapponese-N5-N1`).
2. Carica la cartella **`giapponese`** (Add file → Upload files, trascinando la cartella intera).
3. Crea il file **`.github/workflows/android.yml`** alla radice del repository (Add file → Create new file) e incolla il contenuto del file *android.yml*.
4. In *Actions* parte **"Build e collaudo APK"**: agenti di verifica, test, compilazione e collaudo su emulatore Android 17 e Android 11.
5. Scarica l'APK da *Actions → ultimo run → Artifacts → giapponese-apk*. L'app si chiama **Giapponese N5–N1** (pacchetto `app.giapponese.jlpt`) e convive con le app di spagnolo e tedesco.
6. Per l'audio serve la voce giapponese della sintesi vocale di Android (Impostazioni › Sistema › Lingue › Sintesi vocale).

### Provare l'app nel browser
```bash
node tools/build-content.mjs
node tools/serve.mjs                 # http://localhost:8765
```

---

## Architettura

```
web/                  App (HTML/CSS/JS, moduli ES, nessuna dipendenza), inclusa nell'APK
  js/core/            Logica pura, testabile in Node
    phonology.js        kana ↔ romaji (Hepburn), furigana 漢字[かな], more, note di pronuncia (っ, ゃゅょ, vocali lunghe, ん…)
    conjugate.js        coniugatore di verbi godan/ichidan/する/来る e aggettivi in -い/-な (ます, て, た, ない, potenziale, passivo…)
    checker.js          correzione con risposte in kana, kanji o romaji; diagnosi: dakuten, っ, vocali lunghe, ゃゅょ, particelle, katakana, ordine
    srs.js              ripetizione dilazionata (SM-2: Non conoscevo / Difficile / Con fatica / Facile)
    knowledge.js        memoria personale, statistiche, lacune, livello attuale
    content.js          indice dei contenuti, relazioni radice↔parole, lemmatizzazione delle storie
    exercises.js        12 tipi di esercizio
    storage.js          IndexedDB + copia di sicurezza nativa + backup JSON
    ai.js               assistente AI facoltativo (online, chiave dell'utente)
  js/ui/              Schermate
  content/            Contenuti pubblicati (generati, non modificare a mano)
content/src/          Contenuti sorgente (lessico, grammatica, percorso, storie, elementi)
content/reviews.json  Revisioni umane (unica via per lo stato "Verificato")
tools/                Pipeline dei contenuti e agenti di verifica
tests/                Test unitari (node:test) ed end-to-end (Playwright)
android/              Progetto Gradle: guscio nativo Java (WebView + sintesi vocale + file)
```

### Persistenza
- **IndexedDB** del WebView (database locale privato dell'app);
- **copia di sicurezza** scritta in modo atomico dal codice nativo in `files/progress.json` (+ versione precedente). All'avvio si usa la copia più recente;
- **backup/ripristino** manuale in JSON dalle Impostazioni;
- **sincronizzazione cloud facoltativa**: backup automatico di Android (account Google) per la copia di sicurezza, oppure file di backup su un servizio cloud a scelta.

### Offline e online
| Offline | Online (facoltativo) |
|---|---|
| Flashcard, ripasso, storie, percorso, esercizi, correzione a regole, statistiche, lacune, backup, audio (se la voce giapponese è installata) | "Spiega con AI", "Altri esempi con AI" (chiave API Anthropic dell'utente), link a Jisho |

---

## Contenuti e controllo qualità

### Riferimento
I cinque livelli del **JLPT** (日本語能力試験), da N5 a N1. Il JLPT **non pubblica liste ufficiali** di vocaboli, kanji o grammatica: la scelta per livello è editoriale, guidata dalle descrizioni ufficiali dei livelli e dalle risorse indicate sotto. Tutti i contenuti (parole, frasi, storie, esercizi, schede dei kanji) sono **originali**.

Fonti usate come spunto:
- **Università di Catania (DISUM)**, *Sitografia di giapponese per livelli* (2018): le risorse per livello (Nihongo Ichiban, JLPT Study, JapaneseTest4You, Erin's Challenge, NHK World, Jisho, coniugatore di verbi…) hanno guidato la scelta dei tipi di esercizio (letture dei kanji, particelle, coniugazioni, ascolto) e il link al dizionario Jisho nelle schede.
- **Inku – JLPT**: stime editoriali di vocaboli e kanji per livello (N5 ≈ 800 parole / 100 kanji; N4 ≈ 1500 / 300; N3 ≈ 3750 / 650; N2 ≈ 6000 / 1000; N1 ≈ 10 000 / 2000) e punti grammaticali tipici (N は N です, ます/ません, あります/います, forma in -て, たい, ことができる, てしまう, ように, に違いない, ざるを得ない, を余儀なくされる), mostrati nell'app come stime e non come requisiti.
- **jlpt.jp**: sezioni, durate e soglie dell'esame.

### Volume attuale
- **476 voci** di lessico (N5: 255, N4: 176, N3: 20, N2: 12, N1: 13), ognuna con grafia e furigana, lettura in kana, romaji, classe del verbo o dell'aggettivo, traduzione, esempio e note;
- **422 kanji** con significato in italiano e letture on/kun principali, collegati automaticamente alle parole che li contengono (la memoria personale distingue la conoscenza del kanji da quella della parola);
- **14 fenomeni di scrittura e pronuncia** (hiragana, katakana, kanji, okurigana, dakuten, handakuten, ゃゅょ, っ, vocali lunghe, ん, particelle は/を/へ, vocali sorde, r, ふ/つ) e **14 prefissi e suffissi** (お-, ご-, 不-, -さん, -人, -語, -時, -分, -円, -つ, -曜日, -屋…);
- **40 punti di grammatica** con spiegazioni, tabelle, esempi ed esercizi;
- **5 livelli, 21 unità, 40 lezioni** (N5 e N4: 9 unità ciascuno; N3–N1: contenuti iniziali);
- **12 storie** (4 N5, 4 N4, 2 N3, 1 N2, 1 N1) con furigana, traduzione frase per frase e domande;
- **5 simulazioni JLPT** con domande di lessico, grammatica, lettura e ascolto.

### Esami JLPT
| Livello | Sezioni d'esame (durata) | Sezioni di punteggio (minimo) | Totale per superarlo |
|---|---|---|---|
| N5 | 文字・語彙 20′ · 文法・読解 40′ · 聴解 30′ | 言語知識・読解 0–120 (38) · 聴解 0–60 (19) | 80/180 |
| N4 | 文字・語彙 25′ · 文法・読解 55′ · 聴解 35′ | 言語知識・読解 0–120 (38) · 聴解 0–60 (19) | 90/180 |
| N3 | 文字・語彙 30′ · 文法・読解 70′ · 聴解 40′ | 言語知識, 読解, 聴解 0–60 ciascuna (19) | 95/180 |
| N2 | 言語知識・読解 105′ · 聴解 50′ | 言語知識, 読解, 聴解 0–60 ciascuna (19) | 90/180 |
| N1 | 言語知識・読解 110′ · 聴解 55′ | 言語知識, 読解, 聴解 0–60 ciascuna (19) | 100/180 |

Nell'app, *Percorso › Esame JLPT Nx* mostra struttura e soglie e propone una simulazione breve (lessico, grammatica, lettura, ascolto) con punteggio per sezione e risultato indicativo 合格 / 不合格. Il JLPT non ha prove di scrittura né di parlato.

### I 7 agenti di verifica (`tools/agents`)
| Agente | Controlla |
|---|---|
| 1 Linguista giapponese | sintassi dei furigana (letture solo in kana, attaccate ai kanji), kanji senza lettura, caratteri e punteggiatura, letture del lessico, classe dei verbi (godan/ichidan, eccezioni in -eru/-iru) e degli aggettivi, parola presente nell'esempio, schede dei kanji (on in katakana, kun in hiragana) |
| 2 Insegnante JLPT | ogni parola delle storie spiegabile nel popup, copertura del lessico per livello, lunghezza delle frasi, grammatica non anticipata, copertura dei temi, durate ufficiali delle simulazioni |
| 3 Specialista apprendimento | SRS (simulazione), esercizi risolvibili e vari per ogni lezione, test di unità, domande delle simulazioni |
| 4 Verificatore traduzioni | traduzioni presenti, proporzioni, cifre, falsi amici (マンション, スマート, バイキング…), domande/affermazioni |
| 5 Database e memoria | id unici, duplicati, riferimenti, relazioni kanji ↔ parole, Unicode, persistenza |
| 6 QA e testing | test unitari, Unicode nel correttore (kana, kanji, NFD) |
| 7 Coordinatore | incrocia i risultati, assegna gli stati, **blocca la pubblicazione** in caso di errori |

Esito attuale: **0 errori, 0 avvisi**; 476/476 voci e 12/12 storie pubblicate. Rapporto completo: `reports/qa-report.md`.

**Stati dei contenuti**: *Non verificato* (non pubblicato), *Da revisionare* (supera i controlli automatici: stato attuale di tutto), *Verificato* (in più, revisione di un insegnante o madrelingua registrata in `content/reviews.json`).

---

## Limiti noti
- **Audio**: sintesi vocale del dispositivo (voce ja-JP), non registrazioni di madrelingua.
- **Accento tonale** (高低アクセント): non indicato in questa versione.
- **Ordine dei tratti** dei kanji: non animato; le schede rimandano a Jisho.
- **Correttore**: riconosce varianti di scrittura comuni (kana/kanji/romaji), ma una risposta corretta con un sinonimo o un ordine diverso ma accettabile può risultare sbagliata: in quel caso si può segnare come giusta.
- **N3–N1**: struttura completa, contenuti iniziali da ampliare.
- Tutti i contenuti sono "Da revisionare" finché un insegnante o un madrelingua non li verifica.

## Comandi
```bash
node tools/build-content.mjs     # agenti di verifica + pubblicazione contenuti
npm test                         # test unitari
node tests/e2e/run.mjs           # test end-to-end (richiede playwright)
node tools/serve.mjs             # prova nel browser
bash tools/android-selftest.sh   # collaudo su emulatore/dispositivo collegato (adb)
```
