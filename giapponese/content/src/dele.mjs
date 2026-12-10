// Esame JLPT (日本語能力試験): struttura per livello e prove di esercitazione ORIGINALI.
// Struttura, durate e punteggi: dal sito ufficiale jlpt.jp (pagine "Test Sections and Test Times",
// "Scoring Sections" e avviso sulle nuove durate di N4/N5 dal 2020), consultate il 2026-12-09.
// Le prove sotto sono esercitazioni ridotte, non domande d'esame ufficiali.
// Il nome del file e dell'export ("dele") resta per compatibilità con lo strumento di build.

const L = (who, es) => ({ who, es });
const SRC = 'https://www.jlpt.jp/e/guideline/testsections.html';

export const dele = {
  name: 'JLPT',
  disclaimer: 'Simulazione non ufficiale. Struttura, durate e soglie sono riassunte dal sito ufficiale del JLPT (consultato il 9/12/2026); le domande sono esercitazioni originali e ridotte. Per formato aggiornato, domande d\'esempio ufficiali e date fa fede jlpt.jp.',
  officialUrl: 'https://www.jlpt.jp/e/',
  levels: [
    {
      id: 'N5', source: SRC,
      certifies: 'Capacità di capire il giapponese di base: leggere espressioni, frasi e testi tipici scritti in hiragana, katakana e kanji di base; capire conversazioni brevi e lente su temi quotidiani o di classe.',
      estimate: 'Stime editoriali diffuse (non requisiti ufficiali: il JLPT non pubblica liste): circa 800 parole e 100 kanji.',
      structure: [
        { part: '言語知識（文字・語彙）', minutes: 20, desc: 'Lettura dei kanji, scrittura, parole nel contesto, parafrasi.' },
        { part: '言語知識（文法）・読解', minutes: 40, desc: 'Grammatica delle frasi, composizione, grammatica nel testo; brani brevi e medi, ricerca di informazioni.' },
        { part: '聴解', minutes: 30, desc: 'Ascolto con compito, punti chiave, espressioni, risposta rapida.' }
      ],
      pass: 'Totale almeno 80/180 e, in ogni sezione di punteggio, il minimo: 言語知識・読解 ≥ 38/120, 聴解 ≥ 19/60. Basta una sezione sotto il minimo per non superare l\'esame.',
      practice: {
        vocab: { questions: [
          { prompt: 'Come si legge la parola tra 【 】? 【学校】へ行きます。', options: ['がっこう', 'がこう', 'かっこう', 'がっこ'], answer: 'がっこう' },
          { prompt: 'Come si legge? 【今日】はいい天気です。', options: ['きょう', 'こんにち', 'いまひ', 'きよう'], answer: 'きょう' },
          { prompt: 'Come si scrive in kanji? 【やま】にのぼります。', options: ['山', '川', '出', '田'], answer: '山' },
          { prompt: 'Scegli la parola adatta: 「さむいですから、まどを（＿）ください。」', options: ['しめて', 'あけて', 'たべて', 'のんで'], answer: 'しめて' }
        ] },
        grammar: { questions: [
          { prompt: 'わたし（＿）がくせいです。', options: ['は', 'を', 'で', 'へ'], answer: 'は' },
          { prompt: 'としょかん（＿）ほんをよみます。', options: ['で', 'に', 'を', 'が'], answer: 'で' },
          { prompt: 'きのう、えいがを（＿）。', options: ['みました', 'みます', 'みません', 'みましょう'], answer: 'みました' },
          { prompt: 'この へやは（＿）です。', options: ['しずか', 'しずかな', 'しずかに', 'しずかの'], answer: 'しずか' }
        ] },
        reading: {
          title: 'メモ',
          text: ['マリオ さん へ', 'きょう は ごご 六[ろく] 時[じ] まで しごと が あります 。', 'ばんごはん は いっしょに たべましょう 。', 'スーパー で パン と ぎゅうにゅう を かって ください 。', 'ゆき'],
          questions: [
            { prompt: 'Che cosa deve comprare Mario?', options: ['Pane e latte', 'Pane e uova', 'Latte e frutta'], answer: 'Pane e latte', lang: 'it' },
            { prompt: 'Fino a che ora lavora Yuki?', options: ['Fino alle sei del pomeriggio', 'Fino alle sei di mattina', 'Fino alle sette'], answer: 'Fino alle sei del pomeriggio', lang: 'it' }
          ]
        },
        listening: {
          title: 'みせで',
          situation: 'In un negozio. Che cosa compra la donna?',
          lines: [L('おんな', 'すみません 、 この かさ は いくら です か 。'), L('てんいん', 'せんにひゃく えん です 。 あおい の も あります よ 。'), L('おんな', 'じゃあ 、 あおい の を ください 。')],
          questions: [
            { prompt: 'Che cosa compra la donna?', options: ['Un ombrello blu', 'Un ombrello rosso', 'Una borsa blu'], answer: 'Un ombrello blu', lang: 'it' },
            { prompt: 'Quanto costa?', options: ['1200 yen', '2100 yen', '1000 yen'], answer: '1200 yen', lang: 'it' }
          ]
        }
      }
    },
    {
      id: 'N4', source: SRC,
      certifies: 'Capacità di capire il giapponese di base: leggere testi su temi quotidiani e familiari scritti con lessico e kanji di base; capire conversazioni quotidiane parlate piuttosto lentamente.',
      estimate: 'Stime editoriali diffuse (non requisiti ufficiali): circa 1500 parole e 300 kanji.',
      structure: [
        { part: '言語知識（文字・語彙）', minutes: 25, desc: 'Lettura e scrittura dei kanji, parole nel contesto, parafrasi, uso delle parole.' },
        { part: '言語知識（文法）・読解', minutes: 55, desc: 'Grammatica, composizione delle frasi; brani brevi e medi, ricerca di informazioni.' },
        { part: '聴解', minutes: 35, desc: 'Ascolto con compito, punti chiave, espressioni, risposta rapida.' }
      ],
      pass: 'Totale almeno 90/180; minimi: 言語知識・読解 ≥ 38/120, 聴解 ≥ 19/60.',
      practice: {
        vocab: { questions: [
          { prompt: 'Come si legge? 【旅行】の計画を立てます。', options: ['りょこう', 'りょうこう', 'りよこう', 'りょこ'], answer: 'りょこう' },
          { prompt: 'Come si legge? 【医者】に行きました。', options: ['いしゃ', 'いしや', 'いしゃあ', 'いいしゃ'], answer: 'いしゃ' },
          { prompt: 'Scegli la parola adatta: 「電車に かさを（＿）しまいました。」', options: ['わすれて', 'おぼえて', 'しらべて', 'つづけて'], answer: 'わすれて' },
          { prompt: 'Significato più vicino: 「この店は いつも こんでいます。」', options: ['この店は いつも 人が 多いです。', 'この店は いつも しずかです。', 'この店は いつも 安いです。'], answer: 'この店は いつも 人が 多いです。' }
        ] },
        grammar: { questions: [
          { prompt: '富士山に のぼった（＿）が あります。', options: ['こと', 'もの', 'ところ', 'つもり'], answer: 'こと' },
          { prompt: 'ここで しゃしんを（＿）は いけません。', options: ['とって', 'とる', 'とった', 'とり'], answer: 'とって' },
          { prompt: '明日は 雨が ふる（＿）思います。', options: ['と', 'を', 'に', 'が'], answer: 'と' },
          { prompt: '友だちが 本を（＿）。（a me）', options: ['くれました', 'あげました', 'もらいました', 'やりました'], answer: 'くれました' }
        ] },
        reading: {
          title: 'お知らせ',
          text: ['アパート の みなさん へ', '来週[らいしゅう] の 水曜日[すいようび] 、 エレベーター の 点検[てんけん] が あります 。', '午前[ごぜん] 十[じゅう] 時[じ] から 午後[ごご] 二[に] 時[じ] まで エレベーター は 使[つか]えません 。', 'ご迷惑[めいわく] を おかけします が 、 よろしく お願[ねが]い します 。', '管理人[かんりにん]'],
          questions: [
            { prompt: 'Quando non si potrà usare l\'ascensore?', options: ['Mercoledì prossimo dalle 10 alle 14', 'Questo mercoledì tutto il giorno', 'Martedì prossimo dalle 10 alle 12'], answer: 'Mercoledì prossimo dalle 10 alle 14', lang: 'it' },
            { prompt: 'Chi ha scritto l\'avviso?', options: ['L\'amministratore', 'Un vicino', 'Il medico'], answer: 'L\'amministratore', lang: 'it' }
          ]
        },
        listening: {
          title: 'でんわで',
          situation: 'Due amici al telefono. Dove si incontrano?',
          lines: [L('おとこ', 'もしもし 、 明日[あした] の 映画[えいが] 、 何[なん] 時[じ] に しましょう か 。'), L('おんな', '六[ろく] 時[じ] 半[はん] から です から 、 六[ろく] 時[じ] に 駅[えき] の 前[まえ] で 会[あ]いません か 。'), L('おとこ', 'すみません 、 仕事[しごと] が あります から 、 六[ろく] 時[じ] 十五[じゅうご] 分[ふん] に 映画館[えいがかん] の 前[まえ] で いい です か 。'), L('おんな', 'はい 、 いい です よ 。')],
          questions: [
            { prompt: 'Dove si incontrano?', options: ['Davanti al cinema', 'Davanti alla stazione', 'Al ristorante'], answer: 'Davanti al cinema', lang: 'it' },
            { prompt: 'A che ora si incontrano?', options: ['Alle 6:15', 'Alle 6:00', 'Alle 6:30'], answer: 'Alle 6:15', lang: 'it' }
          ]
        }
      }
    },
    {
      id: 'N3', source: SRC,
      certifies: 'Capacità di capire, in una certa misura, il giapponese usato in situazioni quotidiane: leggere testi concreti su temi quotidiani, titoli di giornale, testi un po\' complessi se riformulati; seguire conversazioni coerenti a velocità quasi naturale.',
      estimate: 'Stime editoriali diffuse (non requisiti ufficiali): circa 3750 parole e 650 kanji.',
      structure: [
        { part: '言語知識（文字・語彙）', minutes: 30, desc: 'Lettura e scrittura dei kanji, parole nel contesto, parafrasi, uso delle parole.' },
        { part: '言語知識（文法）・読解', minutes: 70, desc: 'Grammatica; brani brevi, medi e lunghi; ricerca di informazioni.' },
        { part: '聴解', minutes: 40, desc: 'Ascolto con compito, punti chiave, sintesi, espressioni, risposta rapida.' }
      ],
      pass: 'Totale almeno 95/180; minimo 19/60 in ciascuna sezione: 言語知識（文字・語彙・文法）, 読解, 聴解.',
      practice: {
        vocab: { questions: [
          { prompt: 'Come si legge? 【締め切り】に間に合わない。', options: ['しめきり', 'しめぎり', 'ていきり', 'しめきれ'], answer: 'しめきり' },
          { prompt: 'Scegli la parola adatta: 「新しい生活に もう（＿）ました。」', options: ['なれ', 'まかせ', 'くらべ', 'つづけ'], answer: 'なれ' },
          { prompt: 'Significato più vicino: 「彼は 自信が ある。」', options: ['自分の力を 信じている', '時間が たくさん ある', 'お金を たくさん 持っている'], answer: '自分の力を 信じている' }
        ] },
        grammar: { questions: [
          { prompt: '寝坊して、会議に 遅れて（＿）。', options: ['しまった', 'おいた', 'みた', 'あった'], answer: 'しまった' },
          { prompt: '忘れない（＿）、メモを します。', options: ['ように', 'ために', 'ような', 'そうに'], answer: 'ように' },
          { prompt: '部長に しかられて、とても 落ち込んだ。（しかられた = …）', options: ['passivo', 'potenziale', 'causativo'], answer: 'passivo', lang: 'it' }
        ] },
        reading: {
          title: '社内のお知らせ',
          text: ['今月[こんげつ]から、金曜日[きんようび]は 残業[ざんぎょう]を しない 日[ひ]に なりました。', '仕事[しごと]が 終[お]わらない 場合[ばあい]は、木曜日[もくようび]までに 上司[じょうし]に 相談[そうだん]して ください。', 'ただし、締[し]め切[き]りが 近[ちか]い 仕事[しごと]は この 限[かぎ]りでは ありません。'],
          questions: [
            { prompt: 'Che cosa cambia da questo mese?', options: ['Il venerdì non si fanno straordinari', 'Il venerdì si lavora da casa', 'Il giovedì si esce prima'], answer: 'Il venerdì non si fanno straordinari', lang: 'it' },
            { prompt: 'Che cosa bisogna fare se il lavoro non è finito?', options: ['Parlarne con il superiore entro giovedì', 'Fare straordinari venerdì', 'Scrivere al presidente'], answer: 'Parlarne con il superiore entro giovedì', lang: 'it' }
          ]
        },
        listening: {
          title: '会社で',
          situation: 'In ufficio. Che cosa farà prima l\'uomo?',
          lines: [L('女[おんな]', '山田[やまだ] さん 、 明日[あした] の 会議[かいぎ] の 資料[しりょう] 、 もう できました か 。'), L('男[おとこ]', 'すみません 、 まだ です 。 今[いま] から 作[つく]ります 。'), L('女[おんな]', 'その 前[まえ] に 、 部長[ぶちょう] に 会議室[かいぎしつ] の 予約[よやく] を 確認[かくにん]して ください 。'), L('男[おとこ]', 'はい 、 分[わ]かりました 。')],
          questions: [
            { prompt: 'Che cosa farà prima l\'uomo?', options: ['Verificare la prenotazione della sala con il capo', 'Preparare i documenti', 'Andare alla riunione'], answer: 'Verificare la prenotazione della sala con il capo', lang: 'it' }
          ]
        }
      }
    },
    {
      id: 'N2', source: SRC,
      certifies: 'Capacità di capire il giapponese della vita quotidiana e, in una certa misura, di situazioni più ampie: leggere articoli, commenti e critiche chiari; seguire conversazioni, notiziari e lezioni a velocità quasi naturale.',
      estimate: 'Stime editoriali diffuse (non requisiti ufficiali): circa 6000 parole e 1000 kanji.',
      structure: [
        { part: '言語知識（文字・語彙・文法）・読解', minutes: 105, desc: 'Kanji, formazione delle parole, contesto, parafrasi, uso; grammatica; brani di varia lunghezza, lettura integrata, argomentazione, ricerca di informazioni.' },
        { part: '聴解', minutes: 50, desc: 'Compito, punti chiave, sintesi, risposta rapida, comprensione integrata.' }
      ],
      pass: 'Totale almeno 90/180; minimo 19/60 in ciascuna sezione: 言語知識, 読解, 聴解.',
      practice: {
        vocab: { questions: [
          { prompt: 'Come si legge? 【対策】を立てる。', options: ['たいさく', 'たいさっく', 'ついさく', 'たいせき'], answer: 'たいさく' },
          { prompt: 'Scegli la parola adatta: 「景気が（＿）してきた。」', options: ['回復', '発表', '減少', '再利用'], answer: '回復' },
          { prompt: 'Uso corretto di「課題」:', options: ['少子化は 大きな 課題だ。', '課題を 食べた。', '課題で 駅まで 行く。'], answer: '少子化は 大きな 課題だ。' }
        ] },
        grammar: { questions: [
          { prompt: 'あの 落ち着いた 話し方は、ベテランの 先生（＿）。', options: ['に違いない', 'にすぎない', 'わけがない', 'ことはない'], answer: 'に違いない' },
          { prompt: '天気予報（＿）、明日は 雪だそうだ。', options: ['によると', 'について', 'にとって', 'に比べて'], answer: 'によると' }
        ] },
        reading: {
          title: '地方の町と若者',
          text: ['近年[きんねん]、都会[とかい]から 地方[ちほう]へ 移住[いじゅう]する 若者[わかもの]が 少[すこ]しずつ 増[ふ]えている。', 'インターネットの 普及[ふきゅう]で、場所[ばしょ]を 選[えら]ばずに 働[はたら]ける ように なった ことが 大[おお]きい。', 'しかし、交通[こうつう]の 便[べん]や 医療[いりょう]など、解決[かいけつ]すべき 課題[かだい]も 少[すく]なくない。'],
          questions: [
            { prompt: 'Perché alcuni giovani si trasferiscono in provincia?', options: ['Perché grazie a internet possono lavorare ovunque', 'Perché gli affitti in città sono gratuiti', 'Perché il governo li obbliga'], answer: 'Perché grazie a internet possono lavorare ovunque', lang: 'it' },
            { prompt: 'Che cosa dice il testo dei problemi?', options: ['Restano problemi come trasporti e sanità', 'Non ci sono più problemi', 'L\'unico problema è il clima'], answer: 'Restano problemi come trasporti e sanità', lang: 'it' }
          ]
        },
        listening: {
          title: 'ニュース',
          situation: 'Un notiziario. Qual è la notizia principale?',
          lines: [L('アナウンサー', '政府[せいふ] は 今日[きょう] 、 子育[こそだ]て を 支援[しえん]する 新[あたら]しい 対策[たいさく] を 発表[はっぴょう]しました 。'), L('アナウンサー', '来年[らいねん] 四月[しがつ] から 、 保育園[ほいくえん] の 費用[ひよう] を 一部[いちぶ] 無料[むりょう] に する と いう こと です 。')],
          questions: [
            { prompt: 'Qual è la notizia principale?', options: ['Nuove misure di sostegno ai genitori', 'Un aumento delle tasse', 'La chiusura di asili nido'], answer: 'Nuove misure di sostegno ai genitori', lang: 'it' },
            { prompt: 'Da quando valgono le misure?', options: ['Da aprile dell\'anno prossimo', 'Da subito', 'Da aprile di quest\'anno'], answer: 'Da aprile dell\'anno prossimo', lang: 'it' }
          ]
        }
      }
    },
    {
      id: 'N1', source: SRC,
      certifies: 'Capacità di capire il giapponese usato in un\'ampia varietà di situazioni: leggere testi complessi e astratti (editoriali, critiche) e testi su temi diversi cogliendone struttura e intenzioni; seguire conversazioni, notiziari e lezioni a velocità naturale.',
      estimate: 'Stime editoriali diffuse (non requisiti ufficiali): circa 10 000 parole e 2000 kanji.',
      structure: [
        { part: '言語知識（文字・語彙・文法）・読解', minutes: 110, desc: 'Kanji, contesto, parafrasi, uso; grammatica; brani di varia lunghezza, lettura integrata, argomentazione, ricerca di informazioni.' },
        { part: '聴解', minutes: 55, desc: 'Compito, punti chiave, sintesi, risposta rapida, comprensione integrata.' }
      ],
      pass: 'Totale almeno 100/180; minimo 19/60 in ciascuna sezione: 言語知識, 読解, 聴解.',
      practice: {
        vocab: { questions: [
          { prompt: 'Come si legge? 【懸念】が残る。', options: ['けねん', 'けんねん', 'かねん', 'けんえん'], answer: 'けねん' },
          { prompt: 'Scegli la parola adatta: 「大雨のため、試合は 中止を（＿）された。」', options: ['余儀なく', '腑に落ち', '一石二鳥', '命令'], answer: '余儀なく' },
          { prompt: 'Significato di「腑に落ちない」:', options: ['non convincere', 'cadere a terra', 'essere stanchissimi'], answer: 'non convincere', lang: 'it' }
        ] },
        grammar: { questions: [
          { prompt: '上司の 命令なら、従わ（＿）。', options: ['ざるを得ない', 'ずにはいられない', 'ないではない', 'べからず'], answer: 'ざるを得ない' },
          { prompt: 'する + ざるを得ない =', options: ['せざるを得ない', 'しざるを得ない', 'すざるを得ない'], answer: 'せざるを得ない' }
        ] },
        reading: {
          title: '効率と余白',
          text: ['現代[げんだい]の 社会[しゃかい]は 効率[こうりつ]を 何[なに]よりも 重視[じゅうし]する。', 'だが、一見[いっけん] 無駄[むだ]に 見[み]える 時間[じかん]こそが、新[あら]たな 発想[はっそう]を 生[う]む 土壌[どじょう]と なる ことも 少[すく]なくない。', '余白[よはく]を 削[けず]り 続[つづ]ける 社会[しゃかい]は、やがて 創造性[そうぞうせい]を 失[うしな]わざるを得[え]ない だろう。'],
          questions: [
            { prompt: 'Qual è la tesi dell\'autore?', options: ['Il tempo apparentemente inutile favorisce la creatività', 'L\'efficienza è la cosa più importante', 'La società moderna ha troppo tempo libero'], answer: 'Il tempo apparentemente inutile favorisce la creatività', lang: 'it' },
            { prompt: 'Che cosa succede secondo l\'autore a una società senza "margini"?', options: ['Perderà la creatività', 'Diventerà più ricca', 'Lavorerà di meno'], answer: 'Perderà la creatività', lang: 'it' }
          ]
        },
        listening: {
          title: '講演',
          situation: 'Parte di una conferenza. Di che cosa parla il relatore?',
          lines: [L('講師[こうし]', '言葉[ことば] は 時代[じだい] と ともに 変化[へんか]する もの です 。'), L('講師[こうし]', '若者[わかもの] の 言葉遣[ことばづか]い を 乱[みだ]れ と 嘆[なげ]く 声[こえ] も あります が 、 変化[へんか] そのもの を 否定[ひてい]する の は 難[むずか]しい でしょう 。')],
          questions: [
            { prompt: 'Qual è la posizione del relatore?', options: ['Il cambiamento della lingua è naturale e difficile da negare', 'I giovani parlano male e vanno corretti', 'La lingua non cambia mai'], answer: 'Il cambiamento della lingua è naturale e difficile da negare', lang: 'it' }
          ]
        }
      }
    }
  ]
};
