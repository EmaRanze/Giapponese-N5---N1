// Storie graduate originali. Ogni frase ha la sua traduzione italiana.
// Testo giapponese nel formato sorgente: furigana tra [ ], parole separate da spazi (nell'app non si vedono).
// glossary: forme che non sono nel lessico (chiave = forma scritta del token).
// questions: domande di comprensione (mc = scelta multipla, tf = vero/falso).
// focus: parole del lessico su cui la storia insiste.

const s = (es, it) => ({ es, it });

export const stories = [
  // ============================ N5
  {
    id: 'n5-mario', level: 'N5', lesson: 'n5-1-2', title: 'マリオです', titleIt: 'Sono Mario',
    paragraphs: [
      [s('はじめまして 。', 'Piacere.'), s('私[わたし] は マリオ です 。', 'Sono Mario.'), s('イタリア人[じん] です 。', 'Sono italiano.')],
      [s('今[いま] 、 東京[とうきょう] に 住[す]んでいます 。', 'Adesso abito a Tokyo.'), s('大学[だいがく] で 日本語[にほんご] を 勉強[べんきょう]しています 。', 'Studio giapponese all\'università.'), s('日本語[にほんご] は むずかしい です が 、 おもしろい です 。', 'Il giapponese è difficile ma interessante.')],
      [s('友[とも]だち の ゆき さん は 日本人[にほんじん] です 。', 'La mia amica Yuki è giapponese.'), s('ゆき さん は イタリア語[ご] を 勉強[べんきょう]しています 。', 'Yuki studia italiano.'), s('どうぞ よろしく お願[ねが]い します 。', 'Piacere di conoscervi.')]
    ],
    glossary: { マリオ: { it: 'Mario (nome)' }, 東京: { it: 'Tokyo (città)' }, ゆき: { it: 'Yuki (nome)' }, が: { it: 'ma (tra due frasi)' } },
    focus: ['私', '学生', '日本語', '大学', '友だち', 'イタリア人'],
    questions: [
      { type: 'mc', prompt: 'Dove abita Mario?', options: ['A Tokyo', 'A Osaka', 'In Italia'], answer: 'A Tokyo' },
      { type: 'mc', prompt: 'Che cosa studia Yuki?', options: ['Italiano', 'Inglese', 'Giapponese'], answer: 'Italiano' },
      { type: 'tf', prompt: 'Per Mario il giapponese è facile.', options: ['Vero', 'Falso'], answer: 'Falso' }
    ]
  },
  {
    id: 'n5-kazoku', level: 'N5', lesson: 'n5-3-1', title: 'わたしのかぞく', titleIt: 'La mia famiglia',
    paragraphs: [
      [s('私[わたし] の 家族[かぞく] は 四[よ]人[にん] です 。', 'La mia famiglia è di quattro persone.'), s('父[ちち] と 母[はは] と 妹[いもうと] と 私[わたし] です 。', 'Mio padre, mia madre, mia sorella minore e io.')],
      [s('父[ちち] は 会社員[かいしゃいん] です 。', 'Mio padre è impiegato.'), s('母[はは] は 料理[りょうり] が 上手[じょうず] です 。', 'Mia madre è brava a cucinare.'), s('妹[いもうと] は 高校生[こうこうせい] です 。', 'Mia sorella minore è liceale.')],
      [s('家[いえ] に 猫[ねこ] も います 。', 'A casa c\'è anche un gatto.'), s('猫[ねこ] は 小[ちい]さい です が 、 とても 元気[げんき] です 。', 'Il gatto è piccolo ma molto vivace.'), s('日曜日[にちようび] は みんな で ご飯[はん] を 食[た]べます 。', 'La domenica mangiamo tutti insieme.')]
    ],
    glossary: { 四人: { it: 'quattro persone (よにん)' }, 高校生: { it: 'liceale (こうこうせい)' }, みんな: { it: 'tutti' }, が: { it: 'ma (tra due frasi)' } },
    focus: ['家族', '父', '母', '妹', '猫', '料理'],
    questions: [
      { type: 'mc', prompt: 'Quante persone ci sono nella famiglia?', options: ['Quattro', 'Tre', 'Cinque'], answer: 'Quattro' },
      { type: 'mc', prompt: 'In che cosa è brava la madre?', options: ['In cucina', 'Nel canto', 'Nello sport'], answer: 'In cucina' },
      { type: 'tf', prompt: 'Il gatto è grande.', options: ['Vero', 'Falso'], answer: 'Falso' }
    ]
  },
  {
    id: 'n5-ichinichi', level: 'N5', lesson: 'n5-6-1', title: 'さくらさんの一日', titleIt: 'Una giornata di Sakura',
    paragraphs: [
      [s('さくら さん は 毎朝[まいあさ] 六[ろく] 時[じ] に 起[お]きます 。', 'Sakura si alza ogni mattina alle sei.'), s('朝[あさ]ご飯[はん] は パン と コーヒー です 。', 'A colazione pane e caffè.')],
      [s('七[しち] 時[じ] 半[はん] に 電車[でんしゃ] で 会社[かいしゃ] へ 行[い]きます 。', 'Alle sette e mezza va in ufficio in treno.'), s('仕事[しごと] は 九[く] 時[じ] から 五[ご] 時[じ] まで です 。', 'Lavora dalle nove alle cinque.'), s('昼[ひる]ご飯[はん] は 友[とも]だち と 食[た]べます 。', 'Pranza con un\'amica.')],
      [s('夜[よる] は 家[いえ] で 晩[ばん]ご飯[はん] を 作[つく]ります 。', 'La sera prepara la cena a casa.'), s('それから 、 テレビ を 見[み]ます 。', 'Poi guarda la televisione.'), s('十一[じゅういち] 時[じ] に 寝[ね]ます 。', 'Va a letto alle undici.')]
    ],
    glossary: { さくら: { it: 'Sakura (nome)' }, 会社: { it: 'ufficio; azienda' }, 十一: { it: 'undici (じゅういち)' } },
    focus: ['起きる', '寝る', '行く', '仕事', '作る', '電車'],
    questions: [
      { type: 'mc', prompt: 'Come va al lavoro Sakura?', options: ['In treno', 'In autobus', 'A piedi'], answer: 'In treno' },
      { type: 'mc', prompt: 'Con chi pranza?', options: ['Con un\'amica', 'Con sua madre', 'Da sola'], answer: 'Con un\'amica' },
      { type: 'tf', prompt: 'Sakura va a letto alle dieci.', options: ['Vero', 'Falso'], answer: 'Falso' }
    ]
  },
  {
    id: 'n5-resutoran', level: 'N5', lesson: 'n5-5-2', title: 'レストランで', titleIt: 'Al ristorante',
    paragraphs: [
      [s('土曜日[どようび] に 友[とも]だち と レストラン へ 行[い]きました 。', 'Sabato sono andato al ristorante con un amico.'), s('駅[えき] の 近[ちか]く の 小[ちい]さい 店[みせ] です 。', 'È un piccolo locale vicino alla stazione.')],
      [s('私[わたし] は ラーメン を 食[た]べました 。', 'Io ho mangiato il ramen.'), s('友[とも]だち は すし を 食[た]べました 。', 'Il mio amico ha mangiato il sushi.'), s('ラーメン は 少[すこ]し 辛[から]かった です が 、 とても おいしかった です 。', 'Il ramen era un po\' piccante ma buonissimo.')],
      [s('二人[ふたり] で 二千[にせん] 円[えん] でした 。', 'In due abbiamo speso duemila yen.'), s('安[やす]くて おいしい 店[みせ] です 。', 'È un locale economico e buono.'), s('また 行[い]きたい です 。', 'Vorrei tornarci.')]
    ],
    glossary: { ラーメン: { it: 'ramen (spaghetti in brodo)' }, すし: { it: 'sushi' }, 二人: { it: 'in due (ふたり)' }, 二千: { it: 'duemila (にせん)' }, また: { it: 'di nuovo' }, 安くて: { lemma: '安い', it: 'economico e…' }, が: { it: 'ma (tra due frasi)' } },
    focus: ['レストラン', '食べる', 'おいしい', '辛い', '店', '安い'],
    questions: [
      { type: 'mc', prompt: 'Che cosa ha mangiato il narratore?', options: ['Ramen', 'Sushi', 'Curry'], answer: 'Ramen' },
      { type: 'mc', prompt: 'Quanto hanno speso in due?', options: ['Duemila yen', 'Mille yen', 'Tremila yen'], answer: 'Duemila yen' },
      { type: 'tf', prompt: 'Il locale è lontano dalla stazione.', options: ['Vero', 'Falso'], answer: 'Falso' }
    ]
  },
  // ============================ N4
  {
    id: 'n4-kyoto', level: 'N4', lesson: 'n4-1-2', title: '京都旅行', titleIt: 'Viaggio a Kyoto',
    paragraphs: [
      [s('先週[せんしゅう] 、 家族[かぞく] と 京都[きょうと] へ 旅行[りょこう] しました 。', 'La settimana scorsa ho fatto un viaggio a Kyoto con la famiglia.'), s('東京[とうきょう] から 新幹線[しんかんせん] で 二[に] 時間[じかん] ぐらい でした 。', 'Da Tokyo erano circa due ore di shinkansen.')],
      [s('京都[きょうと] で は 有名[ゆうめい] な お寺[てら] を 見[み]ました 。', 'A Kyoto abbiamo visto templi famosi.'), s('人[ひと] が とても 多[おお]かった です 。', 'C\'era moltissima gente.'), s('夜[よる] は 旅館[りょかん] に 泊[と]まりました 。', 'La notte abbiamo dormito in un ryokan.')],
      [s('次[つぎ] の 日[ひ] 、 雨[あめ] が 降[ふ]りました が 、 着物[きもの] を 着[き]て 写真[しゃしん] を 撮[と]りました 。', 'Il giorno dopo ha piovuto, ma abbiamo indossato il kimono e fatto foto.'), s('とても いい 思[おも]い出[で] に なりました 。', 'È diventato un bellissimo ricordo.')]
    ],
    glossary: { 先週: { it: 'la settimana scorsa (せんしゅう)' }, 京都: { it: 'Kyoto (città)' }, 東京: { it: 'Tokyo (città)' }, ぐらい: { it: 'circa' }, 旅館: { it: 'ryokan (locanda tradizionale)' }, 次: { it: 'successivo (つぎ)' }, 日: { it: 'giorno (ひ)' }, 着て: { lemma: '着る', it: 'indossando' }, なりました: { lemma: null, it: 'è diventato (なる)' }, 二時間: { it: 'due ore (にじかん)' }, が: { it: 'ma (tra due frasi)' } },
    focus: ['旅行', '新幹線', '有名', '泊まる', '着物', '思い出'],
    questions: [
      { type: 'mc', prompt: 'Come sono andati a Kyoto?', options: ['In shinkansen', 'In aereo', 'In autobus'], answer: 'In shinkansen' },
      { type: 'mc', prompt: 'Dove hanno dormito?', options: ['In un ryokan', 'In un albergo moderno', 'Da amici'], answer: 'In un ryokan' },
      { type: 'tf', prompt: 'Il secondo giorno c\'era il sole.', options: ['Vero', 'Falso'], answer: 'Falso' }
    ]
  },
  {
    id: 'n4-kaze', level: 'N4', lesson: 'n4-3-2', title: '風邪をひいた日', titleIt: 'Il giorno del raffreddore',
    paragraphs: [
      [s('月曜日[げつようび] の 朝[あさ] 、 頭[あたま] が 痛[いた]くて 、 熱[ねつ] も ありました 。', 'Lunedì mattina avevo mal di testa e anche la febbre.'), s('会社[かいしゃ] に 電話[でんわ]して 、 休[やす]みました 。', 'Ho telefonato in ufficio e sono rimasto a casa.')],
      [s('病院[びょういん] へ 行[い]きました 。', 'Sono andato in ospedale.'), s('医者[いしゃ] は 「 風邪[かぜ] です ね 。 薬[くすり] を 飲[の]んで 、 よく 寝[ね]た ほうがいい です よ 」 と 言[い]いました 。', 'Il medico ha detto: "È un raffreddore. Faresti meglio a prendere la medicina e dormire bene."')],
      [s('三[みっ]日[か] 休[やす]んで 、 風邪[かぜ] は 治[なお]りました 。', 'Dopo tre giorni di riposo il raffreddore è passato.'), s('同僚[どうりょう] が 「 大丈夫[だいじょうぶ] です か 」 と 心配[しんぱい]して くれました 。', 'I colleghi si sono preoccupati per me chiedendomi: "Tutto bene?"')]
    ],
    glossary: { 電話して: { it: 'telefonando (電話する)' }, 痛くて: { lemma: '痛い', it: 'faceva male e…' }, 三日: { it: 'tre giorni (みっか)' }, 同僚: { it: 'collega (どうりょう)' }, 寝た: { lemma: '寝る', it: 'aver dormito' } },
    focus: ['頭', '熱', '風邪', '医者', '薬', '治る'],
    questions: [
      { type: 'mc', prompt: 'Che cosa aveva il narratore?', options: ['Il raffreddore', 'Mal di denti', 'Una gamba rotta'], answer: 'Il raffreddore' },
      { type: 'mc', prompt: 'Quanti giorni ha riposato?', options: ['Tre', 'Uno', 'Sette'], answer: 'Tre' },
      { type: 'tf', prompt: 'È andato al lavoro lunedì.', options: ['Vero', 'Falso'], answer: 'Falso' }
    ]
  },
  {
    id: 'n4-purezento', level: 'N4', lesson: 'n4-4-2', title: '母の誕生日', titleIt: 'Il compleanno della mamma',
    paragraphs: [
      [s('来週[らいしゅう] は 母[はは] の 誕生日[たんじょうび] です 。', 'La settimana prossima è il compleanno di mia madre.'), s('妹[いもうと] と 一緒[いっしょ]に プレゼント を 買[か]う つもり です 。', 'Ho intenzione di comprare un regalo insieme a mia sorella minore.')],
      [s('母[はは] は 花[はな] が 好[す]き です 。', 'A mia madre piacciono i fiori.'), s('去年[きょねん] は 赤[あか]い 花[はな] を あげました 。', 'L\'anno scorso le abbiamo regalato fiori rossi.'), s('母[はは] は とても 嬉[うれ]しそう でした 。', 'Mia madre sembrava felicissima.')],
      [s('今年[ことし] は ケーキ も 作[つく]りたい です 。', 'Quest\'anno vorremmo anche fare una torta.'), s('父[ちち] が 料理[りょうり] を 手伝[てつだ]って くれる そう です 。', 'Pare che papà ci aiuterà a cucinare.'), s('パーティー が 楽[たの]しみ です 。', 'Non vedo l\'ora della festa.')]
    ],
    glossary: { 来週: { it: 'la settimana prossima (らいしゅう)' }, 去年: { it: 'l\'anno scorso (きょねん)' }, 嬉しそう: { lemma: '嬉しい', it: 'sembrava felice' }, ケーキ: { it: 'torta' }, そう: { it: 'pare che (dicono che)' } },
    focus: ['誕生日', 'プレゼント', 'あげる', 'つもり', 'くれる', '楽しみ'],
    questions: [
      { type: 'mc', prompt: 'Che cosa hanno regalato l\'anno scorso?', options: ['Fiori rossi', 'Una torta', 'Un libro'], answer: 'Fiori rossi' },
      { type: 'mc', prompt: 'Chi aiuterà a cucinare?', options: ['Il padre', 'La nonna', 'Un amico'], answer: 'Il padre' },
      { type: 'tf', prompt: 'Il compleanno è oggi.', options: ['Vero', 'Falso'], answer: 'Falso' }
    ]
  },
  {
    id: 'n4-hikkoshi', level: 'N4', lesson: 'n4-7-1', title: '新しいアパート', titleIt: 'Il nuovo appartamento',
    paragraphs: [
      [s('先月[せんげつ] 、 大阪[おおさか] に 引[ひ]っ越[こ]しました 。', 'Il mese scorso mi sono trasferito a Osaka.'), s('新[あたら]しい アパート は 駅[えき] から 近[ちか]くて 、 便利[べんり] です 。', 'Il nuovo appartamento è vicino alla stazione e comodo.')],
      [s('でも 、 家賃[やちん] が 少[すこ]し 高[たか]い です 。', 'Però l\'affitto è un po\' alto.'), s('隣[となり] の 人[ひと] は 親切[しんせつ] で 、 ごみ の 出[だ]し方[かた] を 教[おし]えて くれました 。', 'Il vicino è gentile e mi ha spiegato come si butta la spazzatura.')],
      [s('日本[にほん] で は ごみ を 分[わ]けて 捨[す]てなければ なりません 。', 'In Giappone bisogna dividere la spazzatura prima di buttarla.'), s('最初[さいしょ] は 難[むずか]しかった です が 、 もう 慣[な]れました 。', 'All\'inizio era difficile, ma ormai mi sono abituato.')]
    ],
    glossary: { 先月: { it: 'il mese scorso (せんげつ)' }, 大阪: { it: 'Osaka (città)' }, 近くて: { lemma: '近い', it: 'vicino e…' }, でも: { it: 'però' }, 出し方: { it: 'modo di buttare (だしかた)' }, 分けて: { lemma: null, it: 'dividendo (わける)' }, 捨てなければ: { lemma: '捨てる', it: 'se non si butta → bisogna buttare' }, なりません: { lemma: null, it: '(〜なければなりません = bisogna)' }, 最初: { it: 'all\'inizio (さいしょ)' }, 難しかった: { lemma: 'むずかしい', it: 'era difficile' }, 慣れました: { lemma: null, it: 'mi sono abituato (なれる)' }, が: { it: 'ma (tra due frasi)' } },
    focus: ['引っ越す', 'アパート', '家賃', '隣', 'ごみ', '捨てる'],
    questions: [
      { type: 'mc', prompt: 'Dove si è trasferito il narratore?', options: ['A Osaka', 'A Tokyo', 'A Kyoto'], answer: 'A Osaka' },
      { type: 'mc', prompt: 'Che cosa gli ha spiegato il vicino?', options: ['Come buttare la spazzatura', 'Dove fare la spesa', 'Come pagare l\'affitto'], answer: 'Come buttare la spazzatura' },
      { type: 'tf', prompt: 'L\'affitto è molto economico.', options: ['Vero', 'Falso'], answer: 'Falso' }
    ]
  },
  // ============================ N3
  {
    id: 'n3-shigoto', level: 'N3', lesson: 'n3-1-1', title: '新しい職場', titleIt: 'Il nuovo posto di lavoro',
    paragraphs: [
      [s('去年[きょねん] の 春[はる] 、 大学[だいがく] を 出[で]て 、 東京[とうきょう] の 会社[かいしゃ] に 就職[しゅうしょく]しました 。', 'La primavera scorsa, dopo l\'università, sono stato assunto in un\'azienda di Tokyo.'), s('最初[さいしょ] の 一[いっ]か月[げつ] は 覚[おぼ]える こと が 多[おお]くて 、 大変[たいへん] でした 。', 'Il primo mese c\'erano tante cose da imparare ed è stato faticoso.')],
      [s('ある 朝[あさ] 、 寝坊[ねぼう]して 、 会議[かいぎ] に 遅刻[ちこく]して しまいました 。', 'Una mattina ho dormito troppo e purtroppo sono arrivato tardi alla riunione.'), s('上司[じょうし] に 注意[ちゅうい]されました が 、 その 後[あと] 「 次[つぎ] は 気[き]を つけて ね 」 と 優[やさ]しく 言[い]って くれました 。', 'Il mio superiore mi ha ripreso, ma poi mi ha detto gentilmente: "La prossima volta fai attenzione."')],
      [s('今[いま] は 仕事[しごと] に 慣[な]れて 、 大切[たいせつ] な 仕事[しごと] も 任[まか]されて います 。', 'Ora mi sono abituato al lavoro e mi affidano anche compiti importanti.'), s('締[し]め切[き]り に 間[ま]に合[あ]う ように 、 毎日[まいにち] 計画[けいかく] を 立[た]てて います 。', 'Ogni giorno faccio un piano per rispettare le scadenze.')]
    ],
    glossary: { 去年: { it: 'l\'anno scorso (きょねん)' }, 東京: { it: 'Tokyo' }, 最初: { it: 'primo; all\'inizio (さいしょ)' }, 一か月: { it: 'un mese (いっかげつ)' }, 大変: { it: 'faticoso (たいへん)' }, ある: { it: 'un (certo)' }, 注意されました: { lemma: null, it: 'sono stato ripreso (注意する, passivo)' }, 後: { it: 'dopo (あと)' }, 次: { it: 'la prossima volta (つぎ)' }, 気を: { it: '(気をつける = fare attenzione)' }, つけて: { lemma: null, it: 'fai (attenzione)' }, ね: { it: 'eh (cerca conferma)' }, 優しく: { lemma: '優しい', it: 'gentilmente' }, 任されて: { lemma: '任せる', it: 'mi vengono affidati (passivo)' }, 立てて: { lemma: null, it: 'stabilendo (計画を立てる = fare un piano)' }, 多くて: { lemma: '多い', it: 'tanti, e…' }, が: { it: 'ma (tra due frasi)' } },
    focus: ['就職する', '寝坊する', '遅刻する', '上司', '慣れる', '締め切り'],
    questions: [
      { type: 'mc', prompt: 'Perché è arrivato in ritardo alla riunione?', options: ['Ha dormito troppo', 'Il treno era in ritardo', 'Era malato'], answer: 'Ha dormito troppo' },
      { type: 'mc', prompt: 'Come ha reagito il superiore alla fine?', options: ['Gli ha parlato gentilmente', 'Lo ha licenziato', 'Non ha detto niente'], answer: 'Gli ha parlato gentilmente' },
      { type: 'tf', prompt: 'Oggi il narratore ha ancora molte difficoltà al lavoro.', options: ['Vero', 'Falso'], answer: 'Falso' }
    ]
  },
  {
    id: 'n3-tsuuyaku', level: 'N3', lesson: 'n3-1-2', title: '通訳になりたい', titleIt: 'Voglio diventare interprete',
    paragraphs: [
      [s('私[わたし] は 将来[しょうらい] 、 イタリア語[ご] と 日本語[にほんご] の 通訳[つうやく] に なりたい と 思[おも]っています 。', 'In futuro vorrei diventare interprete di italiano e giapponese.'), s('高校生[こうこうせい] の 時[とき] 、 日本[にほん] の 映画[えいが] を 見[み]て 、 日本語[にほんご] に 興味[きょうみ] を 持[も]ちました 。', 'Da liceale, guardando un film giapponese, mi sono interessato al giapponese.')],
      [s('最初[さいしょ] は 漢字[かんじ] が 覚[おぼ]えられなくて 、 何度[なんど] も やめよう と 思[おも]いました 。', 'All\'inizio non riuscivo a memorizzare i kanji e più volte ho pensato di smettere.'), s('でも 、 毎日[まいにち] 少[すこ]し ずつ 練習[れんしゅう]した ので 、 今[いま] は 新聞[しんぶん] も 読[よ]める ように なりました 。', 'Però, esercitandomi un po\' ogni giorno, ora riesco a leggere anche il giornale.')],
      [s('東京[とうきょう] と 比[くら]べる と 、 ローマ の 物価[ぶっか] は 安[やす]い と 言[い]われます が 、 本当[ほんとう] でしょう か 。', 'Si dice che rispetto a Tokyo il costo della vita a Roma sia basso, ma sarà vero?'), s('いつか 両方[りょうほう] の 町[まち] で 働[はたら]いて 、 確[たし]かめて みたい です 。', 'Un giorno vorrei lavorare in entrambe le città e verificarlo.')]
    ],
    glossary: { 高校生: { it: 'liceale (こうこうせい)' }, 持ちました: { lemma: null, it: 'ho avuto (興味を持つ = interessarsi)' }, 最初: { it: 'all\'inizio (さいしょ)' }, 覚えられなくて: { lemma: '覚える', it: 'non riuscendo a memorizzare' }, 何度: { it: 'più volte (なんど)' }, やめよう: { lemma: null, it: 'smettere (やめる, volitivo)' }, でも: { it: 'però' }, ずつ: { it: 'per volta' }, ので: { it: 'poiché' }, 読める: { lemma: '読む', it: 'riuscire a leggere' }, ように: { it: '(〜ようになる = arrivare a…)' }, なりました: { lemma: null, it: 'sono arrivato a (なる)' }, なりたい: { lemma: null, it: 'vorrei diventare (なる)' }, 東京: { it: 'Tokyo' }, 比べる: { lemma: '比べる', it: 'confrontare' }, ローマ: { it: 'Roma' }, 言われます: { lemma: '言う', it: 'si dice (passivo)' }, 本当: { it: 'vero (ほんとう)' }, いつか: { it: 'un giorno' }, 両方: { it: 'entrambi (りょうほう)' }, 確かめて: { lemma: null, it: 'verificare (確かめる)' }, みたい: { lemma: null, it: 'vorrei provare a (〜てみたい)' }, が: { it: 'ma (tra due frasi)' } },
    focus: ['将来', '通訳', '興味', '練習する', '比べる', '物価'],
    questions: [
      { type: 'mc', prompt: 'Che cosa vuole diventare il narratore?', options: ['Interprete', 'Insegnante', 'Giornalista'], answer: 'Interprete' },
      { type: 'mc', prompt: 'Che cosa gli ha fatto nascere l\'interesse per il giapponese?', options: ['Un film', 'Un viaggio', 'Un amico'], answer: 'Un film' },
      { type: 'tf', prompt: 'Ora riesce a leggere il giornale.', options: ['Vero', 'Falso'], answer: 'Vero' }
    ]
  },
  // ============================ N2
  {
    id: 'n2-shoushika', level: 'N2', lesson: 'n2-1-1', title: '少子化と町の未来', titleIt: 'Denatalità e futuro delle città',
    paragraphs: [
      [s('日本[にほん] で は 少子化[しょうしか] が 進[すす]み 、 地方[ちほう] の 人口[じんこう] が 減少[げんしょう]している 。', 'In Giappone la denatalità avanza e la popolazione delle zone periferiche diminuisce.'), s('政府[せいふ] の 発表[はっぴょう] に よる と 、 この 傾向[けいこう] は 今後[こんご] も 続[つづ]く と いう 。', 'Secondo il governo, questa tendenza continuerà anche in futuro.')],
      [s('ある 町[まち] で は 、 使[つか]われなく なった 学校[がっこう] を 再利用[さいりよう]して 、 図書館[としょかん] や カフェ に した 。', 'In una cittadina hanno riutilizzato una scuola in disuso trasformandola in biblioteca e caffè.'), s('若[わか]い 人[ひと] が 集[あつ]まる 場所[ばしょ] が でき 、 町[まち] に 活気[かっき] が 戻[もど]った 。', 'È nato un luogo di ritrovo per i giovani e la città ha ritrovato vitalità.')],
      [s('この よう な 対策[たいさく] は 、 ほか の 町[まち] に とって も 参考[さんこう] に なる に 違[ちが]いない 。', 'Misure di questo tipo saranno sicuramente utili anche ad altre città.')]
    ],
    glossary: { 続く: { it: 'continuare (つづく, intransitivo)' }, 進み: { lemma: null, it: 'avanza (進む)' }, 地方: { it: 'zone periferiche (ちほう)' }, 傾向: { it: 'tendenza (けいこう)' }, 今後: { it: 'in futuro (こんご)' }, と: { it: 'che (citazione)' }, いう: { it: 'si dice' }, ある: { it: 'un (certo)' }, 使われなく: { lemma: null, it: 'non più usato (使う, passivo)' }, なった: { lemma: null, it: 'diventato (なる)' }, や: { it: 'e (elenco)' }, カフェ: { it: 'caffè (locale)' }, した: { lemma: 'する', it: 'hanno trasformato in' }, 集まる: { lemma: null, it: 'radunarsi (あつまる)' }, 場所: { it: 'luogo (ばしょ)' }, でき: { lemma: 'できる', it: 'è nato, si è creato' }, 活気: { it: 'vitalità (かっき)' }, 戻った: { lemma: null, it: 'è tornata (戻る)' }, この: { it: 'questo' }, よう: { it: 'tipo, modo' }, な: { it: '(attributivo)' }, ほか: { it: 'altro' }, とって: { it: '(〜にとって = per)' }, 参考: { it: 'riferimento, esempio (さんこう)' }, なる: { it: 'diventare' }, に: { it: '(particella)' } },
    focus: ['少子化', '人口', '減少する', '政府', '再利用する', '対策'],
    questions: [
      { type: 'mc', prompt: 'Che cosa è diventata la vecchia scuola?', options: ['Una biblioteca e un caffè', 'Un ospedale', 'Un albergo'], answer: 'Una biblioteca e un caffè' },
      { type: 'mc', prompt: 'Che cosa è successo alla città?', options: ['Ha ritrovato vitalità', 'Si è svuotata', 'È stata chiusa'], answer: 'Ha ritrovato vitalità' },
      { type: 'tf', prompt: 'Secondo il governo la denatalità finirà presto.', options: ['Vero', 'Falso'], answer: 'Falso' }
    ]
  },
  // ============================ N1
  {
    id: 'n1-komorebi', level: 'N1', lesson: 'n1-1-1', title: '木漏れ日の下で', titleIt: 'Sotto la luce tra le foglie',
    paragraphs: [
      [s('記録的[きろくてき] な 大雨[おおあめ] の ため 、 楽[たの]しみ に していた 祭[まつ]り は 中止[ちゅうし] を 余儀[よぎ]なくされた 。', 'A causa di piogge record, il festival tanto atteso è stato inevitabilmente annullato.'), s('主催者[しゅさいしゃ] の 説明[せつめい] は 丁寧[ていねい] だった が 、 どうも 腑[ふ]に落[お]ちない 点[てん] が 残[のこ]った 。', 'La spiegazione degli organizzatori era accurata, ma restava qualcosa che non convinceva.')],
      [s('翌朝[よくあさ] 、 雨[あめ] は 嘘[うそ] の よう に 上[あ]がり 、 森[もり] に は 美[うつく]しい 木漏[こも]れ日[び] が 差[さ]していた 。', 'La mattina dopo la pioggia era cessata come per magia e nel bosco filtrava una bellissima luce tra le foglie.'), s('祭[まつ]り が なくなった の は 残念[ざんねん] だ が 、 静[しず]か な 森[もり] を 歩[ある]く の も 悪[わる]く ない 、 と 認[みと]め ざるを得[え]なかった 。', 'Peccato per il festival, ma dovetti ammettere che anche camminare nel bosco silenzioso non era affatto male.')]
    ],
    glossary: { 記録的: { it: 'da record (きろくてき)' }, 大雨: { it: 'forti piogge (おおあめ)' }, ため: { it: 'a causa di' }, 楽しみ: { it: 'atteso con piacere' }, に: { it: '(particella)' }, していた: { lemma: 'する', it: 'avevamo (atteso)' }, 祭り: { it: 'festival (まつり)' }, 主催者: { it: 'organizzatori (しゅさいしゃ)' }, 丁寧: { it: 'accurato, cortese (ていねい)' }, だった: { it: 'era' }, どうも: { it: 'proprio, in qualche modo' }, 点: { it: 'punto, aspetto (てん)' }, 残った: { lemma: null, it: 'è rimasto (残る)' }, 翌朝: { it: 'la mattina dopo (よくあさ)' }, 嘘: { it: 'bugia (うそ); 嘘のように = come per magia' }, 上がり: { lemma: null, it: 'cessare (della pioggia: 上がる)' }, 森: { it: 'bosco (もり)' }, 差していた: { lemma: null, it: 'filtrava (差す)' }, なくなった: { lemma: null, it: 'è venuto a mancare (なくなる)' }, 残念: { it: 'peccato (ざんねん)' }, 悪く: { lemma: '悪い', it: 'male' }, ない: { it: 'non (è)' }, 認め: { lemma: null, it: 'ammettere (認める)' }, ざるを得なかった: { lemma: 'ざるを得ない', it: 'non potei fare a meno di' }, が: { it: 'ma (tra due frasi)' } },
    focus: ['余儀なくされる', '中止', '腑に落ちない', '木漏れ日', '美しい', 'ざるを得ない'],
    questions: [
      { type: 'mc', prompt: 'Perché il festival è stato annullato?', options: ['Per piogge record', 'Per un terremoto', 'Per mancanza di fondi'], answer: 'Per piogge record' },
      { type: 'mc', prompt: 'Che cosa ha visto il narratore la mattina dopo?', options: ['La luce che filtrava tra le foglie del bosco', 'La neve in montagna', 'Il festival rimandato'], answer: 'La luce che filtrava tra le foglie del bosco' },
      { type: 'tf', prompt: 'Il narratore era pienamente convinto dalla spiegazione degli organizzatori.', options: ['Vero', 'Falso'], answer: 'Falso' }
    ]
  }
];
