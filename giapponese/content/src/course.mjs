// Percorso didattico N5–N1: livelli → unità → lezioni.
// Le parole di ogni lezione vengono collegate automaticamente dal lessico (colonna "lezione").
// Nei campi "es" c'è il testo GIAPPONESE nel formato sorgente (furigana tra [ ], parole separate da spazi).

const d = (lines, options, answer, explain = '') => ({ lines, options, answer, explain });

export const course = {
  levels: [
    {
      id: 'N5', title: 'N5 · Base', description: 'Kana e primi kanji; presentarsi, numeri e ore, famiglia, casa, cibo, routine, città, studio, tempo libero.',
      units: [
        { id: 'n5-1', title: 'あいさつ と 自己紹介', titleIt: 'Saluti e presentazioni', lessons: [
          { id: 'n5-1-1', title: 'あいさつ', titleIt: 'Salutare', grammar: ['kana'], elements: ['hiragana', 'particelle'],
            sentences: [{ es: 'おはよう ございます 。', it: 'Buongiorno.' }, { es: 'ありがとう ございます 。', it: 'Grazie.' }, { es: 'すみません 、 駅[えき] は どこ です か 。', it: 'Mi scusi, dov\'è la stazione?' }],
            dialogues: [d(['A：ありがとう ございます 。', 'B：＿＿＿'], ['どういたしまして', 'いただきます', 'さようなら'], 'どういたしまして', 'A "grazie" si risponde どういたしまして (prego).'), d(['A：はじめまして 。', 'B：はじめまして 。 どうぞ ＿＿＿ 。'], ['よろしく お願[ねが]い します', 'ごちそうさまでした', 'おやすみなさい'], 'よろしく お願[ねが]い します')] },
          { id: 'n5-1-2', title: '自己紹介', titleIt: 'Presentarsi', grammar: ['wa-desu', 'particelle'], elements: ['katakana', 'chouon', '-jin'],
            sentences: [{ es: '私[わたし] は マリオ です 。', it: 'Sono Mario.' }, { es: '私[わたし] は イタリア人[じん] です 。', it: 'Sono italiano.' }, { es: '私[わたし] は 学生[がくせい] じゃありません 。', it: 'Non sono studente.' }],
            dialogues: [d(['A：お 名前[なまえ] は ？', 'B：マリオ ＿＿＿ 。'], ['です', 'ます', 'か'], 'です'), d(['A：学生[がくせい] です か 。', 'B：いいえ 、 会社員[かいしゃいん] ＿＿＿ 。'], ['です', 'じゃありません', 'ません'], 'です')] }
        ] },
        { id: 'n5-2', title: '数 と 時間', titleIt: 'Numeri e ore', lessons: [
          { id: 'n5-2-1', title: '数', titleIt: 'Numeri e prezzi', grammar: ['kudasai'], elements: ['-en', '-tsu', 'youon'],
            sentences: [{ es: 'これ は いくら です か 。', it: 'Quanto costa questo?' }, { es: '三百[さんびゃく] 円[えん] です 。', it: 'Sono trecento yen.' }],
            dialogues: [d(['A：この ペン は いくら です か 。', 'B：百[ひゃく] ＿＿＿ です 。'], ['円[えん]', '時[じ]', '人[にん]'], '円[えん]')] },
          { id: 'n5-2-2', title: '時間', titleIt: 'Ore e giorni', grammar: ['particelle'], elements: ['-ji', '-fun', 'sokuon'],
            sentences: [{ es: '今[いま] 何[なん] 時[じ] です か 。', it: 'Che ore sono adesso?' }, { es: '明日[あした] 、 東京[とうきょう] へ 行[い]きます 。', it: 'Domani vado a Tokyo.' }],
            dialogues: [d(['A：今[いま] 何[なん] 時[じ] です か 。', 'B：七[しち] 時[じ] ＿＿＿ です 。'], ['半[はん]', '分[わ]かる', '円[えん]'], '半[はん]')] }
        ] },
        { id: 'n5-3', title: '家族', titleIt: 'Famiglia', lessons: [
          { id: 'n5-3-1', title: '私の家族', titleIt: 'La mia famiglia', grammar: ['aru-iru'], elements: ['-san', 'o-'],
            sentences: [{ es: '兄弟[きょうだい] が います か 。', it: 'Hai fratelli?' }, { es: '父[ちち] は 銀行[ぎんこう] で 働[はたら]いています 。', it: 'Mio padre lavora in banca.' }],
            dialogues: [d(['A：兄弟[きょうだい] が います か 。', 'B：はい 、 姉[あね] が 一人[ひとり] ＿＿＿ 。'], ['います', 'あります', 'です'], 'います', 'Le persone "ci sono" con います.')] },
          { id: 'n5-3-2', title: '人の説明', titleIt: 'Descrivere le persone', grammar: ['aggettivi'], elements: ['okurigana'],
            sentences: [{ es: '兄[あに] は 背[せ] が 高[たか]い です 。', it: 'Mio fratello maggiore è alto.' }, { es: '田中[たなか] さん は 親切[しんせつ] な 人[ひと] です 。', it: 'Il signor Tanaka è una persona gentile.' }] }
        ] },
        { id: 'n5-4', title: '家', titleIt: 'Casa', lessons: [
          { id: 'n5-4-1', title: '私の部屋', titleIt: 'La mia stanza', grammar: ['aru-iru', 'aggettivi'], elements: ['kanji'],
            sentences: [{ es: '部屋[へや] に ベッド が あります 。', it: 'Nella stanza c\'è un letto.' }, { es: 'この 部屋[へや] は 広[ひろ]い です 。', it: 'Questa stanza è spaziosa.' }] },
          { id: 'n5-4-2', title: 'どこにありますか', titleIt: 'Dove si trova?', grammar: ['ichi', 'kosoado'], elements: ['n'],
            sentences: [{ es: '机[つくえ] の 上[うえ] に 本[ほん] が あります 。', it: 'Sulla scrivania c\'è un libro.' }, { es: 'かぎ は どこ です か 。', it: 'Dov\'è la chiave?' }],
            dialogues: [d(['A：猫[ねこ] は どこ です か 。', 'B：ベッド の ＿＿＿ に います 。'], ['上[うえ]', 'ここ', 'どれ'], '上[うえ]')] }
        ] },
        { id: 'n5-5', title: '食べ物', titleIt: 'Cibo', lessons: [
          { id: 'n5-5-1', title: '食べ物と飲み物', titleIt: 'Cibi e bevande', grammar: ['masu', 'particelle'], elements: ['go-', 'dakuten'],
            sentences: [{ es: '毎朝[まいあさ] パン を 食[た]べます 。', it: 'Ogni mattina mangio il pane.' }, { es: '肉[にく] は あまり 食[た]べません 。', it: 'Non mangio molta carne.' }] },
          { id: 'n5-5-2', title: 'レストランで', titleIt: 'Al ristorante', grammar: ['kudasai', 'suki'], elements: ['-tsu'],
            sentences: [{ es: 'コーヒー を 二[ふた]つ ください 。', it: 'Due caffè, per favore.' }, { es: '私[わたし] は すし が 好[す]き です 。', it: 'Mi piace il sushi.' }],
            dialogues: [d(['店員[てんいん]：ご 注文[ちゅうもん] は ？', '客[きゃく]：ラーメン を 一[ひと]つ ＿＿＿ 。'], ['ください', 'します', 'あります'], 'ください')] }
        ] },
        { id: 'n5-6', title: '毎日の生活', titleIt: 'Vita quotidiana', lessons: [
          { id: 'n5-6-1', title: '一日', titleIt: 'La mia giornata', grammar: ['masu'], elements: ['devoicing'],
            sentences: [{ es: '毎朝[まいあさ] 六[ろく] 時[じ] に 起[お]きます 。', it: 'Ogni mattina mi alzo alle sei.' }, { es: '六[ろく] 時[じ] に 家[いえ] に 帰[かえ]ります 。', it: 'Torno a casa alle sei.' }] },
          { id: 'n5-6-2', title: '一週間', titleIt: 'La settimana', grammar: ['hindo'], elements: ['-youbi'],
            sentences: [{ es: '日曜日[にちようび] は 家[いえ] で 休[やす]みます 。', it: 'La domenica mi riposo a casa.' }, { es: 'ときどき 映画[えいが] を 見[み]ます 。', it: 'A volte guardo un film.' }] }
        ] },
        { id: 'n5-7', title: '町', titleIt: 'In città', lessons: [
          { id: 'n5-7-1', title: '町の中', titleIt: 'Luoghi della città', grammar: ['kosoado', 'ichi'], elements: ['youon'],
            sentences: [{ es: '病院[びょういん] は 駅[えき] の 前[まえ] に あります 。', it: 'L\'ospedale è davanti alla stazione.' }, { es: 'この 道[みち] を まっすぐ 行[い]って ください 。', it: 'Vada dritto per questa strada.' }] },
          { id: 'n5-7-2', title: '乗り物と買い物', titleIt: 'Trasporti e acquisti', grammar: ['de', 'masu'], elements: ['-ya', 'handakuten'],
            sentences: [{ es: '電車[でんしゃ] で 京都[きょうと] へ 行[い]きます 。', it: 'Vado a Kyoto in treno.' }, { es: '本屋[ほんや] で 辞書[じしょ] を 買[か]いました 。', it: 'Ho comprato un dizionario in libreria.' }] }
        ] },
        { id: 'n5-8', title: '学校', titleIt: 'Studio', lessons: [
          { id: 'n5-8-1', title: '日本語の勉強', titleIt: 'Studiare giapponese', grammar: ['te-kudasai'], elements: ['-go', 'kanji'],
            sentences: [{ es: '日本語[にほんご] を 勉強[べんきょう]しています 。', it: 'Sto studiando giapponese.' }, { es: 'すみません 、 分[わ]かりません 。', it: 'Mi scusi, non capisco.' }] },
          { id: 'n5-8-2', title: '話す・聞く', titleIt: 'Parlare e ascoltare', grammar: ['te-kudasai', 'te-iru'], elements: ['r'],
            sentences: [{ es: 'もう 一度[いちど] 言[い]って ください 。', it: 'Lo ripeta ancora una volta, per favore.' }, { es: 'ちょっと 待[ま]って ください 。', it: 'Aspetti un momento, per favore.' }],
            dialogues: [d(['A：分[わ]かりました か 。', 'B：すみません 、 もう 一度[いちど] ＿＿＿ ください 。'], ['言[い]って', '言[い]います', '言[い]う'], '言[い]って', 'Forma in -て + ください.')] }
        ] },
        { id: 'n5-9', title: '趣味 と 天気', titleIt: 'Tempo libero e meteo', lessons: [
          { id: 'n5-9-1', title: '趣味', titleIt: 'Hobby', grammar: ['suki', 'mashou', 'te-mo-ii'], elements: ['fu'],
            sentences: [{ es: '私[わたし] の 趣味[しゅみ] は 料理[りょうり] です 。', it: 'Il mio hobby è cucinare.' }, { es: '一緒[いっしょ]に 行[い]きません か 。', it: 'Perché non andiamo insieme?' }] },
          { id: 'n5-9-2', title: '天気と季節', titleIt: 'Tempo e stagioni', grammar: ['aggettivi', 'tai'], elements: ['chouon'],
            sentences: [{ es: '今日[きょう] は いい 天気[てんき] です ね 。', it: 'Oggi è bel tempo, eh.' }, { es: '冬[ふゆ] は 寒[さむ]い です 。', it: 'L\'inverno è freddo.' }] }
        ] }
      ]
    },
    {
      id: 'N4', title: 'N4 · Elementare', description: 'Forma piana, forma in -て, esperienze, intenzioni, permessi e divieti; viaggi, salute, lavoro, emozioni, servizi.',
      units: [
        { id: 'n4-1', title: '旅行', titleIt: 'Viaggi', lessons: [
          { id: 'n4-1-1', title: '旅行の準備', titleIt: 'Preparare il viaggio', grammar: ['futsuu', 'ta-koto'], elements: ['kanji'],
            sentences: [{ es: 'ホテル を 予約[よやく]しました 。', it: 'Ho prenotato l\'albergo.' }, { es: '外国[がいこく] へ 行[い]った こと が あります か 。', it: 'Sei mai stato all\'estero?' }] },
          { id: 'n4-1-2', title: '駅で', titleIt: 'In stazione', grammar: ['te-kudasai', 'futsuu'], elements: ['sokuon'],
            sentences: [{ es: '新宿[しんじゅく] で 電車[でんしゃ] を 乗[の]り換[か]えます 。', it: 'A Shinjuku cambio treno.' }, { es: '電車[でんしゃ] は 三[さん] 時[じ] に 着[つ]きます 。', it: 'Il treno arriva alle tre.' }] }
        ] },
        { id: 'n4-2', title: '買い物 と 服', titleIt: 'Acquisti e vestiti', lessons: [
          { id: 'n4-2-1', title: '服を買う', titleIt: 'Comprare vestiti', grammar: ['hoshii', 'tai'], elements: ['katakana'],
            sentences: [{ es: '新[あたら]しい 服[ふく] を 買[か]いたい です 。', it: 'Vorrei comprare vestiti nuovi.' }, { es: 'その 服[ふく] 、 よく 似合[にあ]います ね 。', it: 'Quel vestito ti sta proprio bene.' }] },
          { id: 'n4-2-2', title: '色と値段', titleIt: 'Colori e prezzi', grammar: ['sugiru', 'te-mo-ii'], elements: ['dakuten'],
            sentences: [{ es: '値段[ねだん] が 高[たか]すぎます 。', it: 'Il prezzo è troppo alto.' }, { es: 'カード で 払[はら]って も いい です か 。', it: 'Posso pagare con la carta?' }] }
        ] },
        { id: 'n4-3', title: '体 と 健康', titleIt: 'Corpo e salute', lessons: [
          { id: 'n4-3-1', title: '体', titleIt: 'Il corpo', grammar: ['aggettivi'], elements: ['o-'],
            sentences: [{ es: '頭[あたま] が 痛[いた]い です 。', it: 'Ho mal di testa.' }, { es: '手[て] を 洗[あら]って ください 。', it: 'Lavati le mani.' }] },
          { id: 'n4-3-2', title: '病院で', titleIt: 'Dal medico', grammar: ['hou-ga-ii', 'naide-kudasai', 'mae-ni'], elements: ['-sha'],
            sentences: [{ es: '風邪[かぜ] を ひきました 。', it: 'Mi sono raffreddato.' }, { es: '医者[いしゃ] に 行[い]った ほうがいい です よ 。', it: 'Faresti meglio ad andare dal medico.' }],
            dialogues: [d(['A：熱[ねつ] が あります 。', 'B：今日[きょう] は 休[やす]んだ ＿＿＿ です よ 。'], ['ほうがいい', 'つもり', 'こと'], 'ほうがいい')] }
        ] },
        { id: 'n4-4', title: '趣味 と 予定', titleIt: 'Interessi e programmi', lessons: [
          { id: 'n4-4-1', title: 'できること', titleIt: 'Che cosa so fare', grammar: ['koto-ga-dekiru', 'tsumori'], elements: ['kanji'],
            sentences: [{ es: 'ギター を 弾[ひ]く こと が できます 。', it: 'So suonare la chitarra.' }, { es: '夏休[なつやす]み に 日本[にほん] へ 行[い]く つもり です 。', it: 'Nelle vacanze estive ho intenzione di andare in Giappone.' }] },
          { id: 'n4-4-2', title: 'プレゼント', titleIt: 'Regali e inviti', grammar: ['ageru-morau'], elements: ['chouon'],
            sentences: [{ es: '友[とも]だち に 花[はな] を もらいました 。', it: 'Ho ricevuto dei fiori da un amico.' }, { es: '旅行[りょこう] が 楽[たの]しみ です 。', it: 'Non vedo l\'ora del viaggio.' }] }
        ] },
        { id: 'n4-5', title: '仕事', titleIt: 'Lavoro', lessons: [
          { id: 'n4-5-1', title: '会社で', titleIt: 'In ufficio', grammar: ['te-iru', 'futsuu'], elements: ['kanji'],
            sentences: [{ es: '午後[ごご] 二[に] 時[じ] から 会議[かいぎ] が あります 。', it: 'Dalle due del pomeriggio c\'è una riunione.' }, { es: 'インターネット で 調[しら]べました 。', it: 'Ho cercato su internet.' }] },
          { id: 'n4-5-2', title: '面接', titleIt: 'Il colloquio', grammar: ['ba'], elements: ['youon'],
            sentences: [{ es: '急[いそ]げば 間[ま]に合[あ]います 。', it: 'Se ti sbrighi, fai in tempo.' }, { es: '試験[しけん] 、 頑張[がんば]って ください 。', it: 'In bocca al lupo per l\'esame!' }] }
        ] },
        { id: 'n4-6', title: '気持ち', titleIt: 'Emozioni e opinioni', lessons: [
          { id: 'n4-6-1', title: '気持ち', titleIt: 'Sentimenti', grammar: ['aggettivi'], elements: ['okurigana'],
            sentences: [{ es: 'その 映画[えいが] は 悲[かな]しかった です 。', it: 'Quel film era triste.' }, { es: 'みんな が 笑[わら]いました 。', it: 'Tutti hanno riso.' }] },
          { id: 'n4-6-2', title: '意見', titleIt: 'Opinioni', grammar: ['to-omou'], elements: ['particelle'],
            sentences: [{ es: '明日[あした] は 雨[あめ] が 降[ふ]る と 思[おも]います 。', it: 'Penso che domani pioverà.' }, { es: 'その 意見[いけん] に 賛成[さんせい]します 。', it: 'Sono d\'accordo con quell\'opinione.' }] }
        ] },
        { id: 'n4-7', title: '住まい と サービス', titleIt: 'Casa e servizi', lessons: [
          { id: 'n4-7-1', title: '引っ越し', titleIt: 'Il trasloco', grammar: ['te-wa-ikenai'], elements: ['sokuon'],
            sentences: [{ es: '来週[らいしゅう] 、 大阪[おおさか] に 引[ひ]っ越[こ]します 。', it: 'La settimana prossima mi trasferisco a Osaka.' }, { es: 'ここ に ごみ を 捨[す]てて は いけません 。', it: 'Qui non si può buttare la spazzatura.' }] },
          { id: 'n4-7-2', title: '市役所で', titleIt: 'In municipio', grammar: ['te-kudasai'], elements: ['kanji'],
            sentences: [{ es: 'ここ に 住所[じゅうしょ] と 名前[なまえ] を 書[か]いて ください 。', it: 'Scriva qui indirizzo e nome.' }, { es: '荷物[にもつ] が 届[とど]きました 。', it: 'È arrivato il pacco.' }] }
        ] },
        { id: 'n4-8', title: '経験', titleIt: 'Esperienze', lessons: [
          { id: 'n4-8-1', title: '日本の文化', titleIt: 'Cultura giapponese', grammar: ['ta-koto'], elements: ['o-'],
            sentences: [{ es: '一度[いちど] 富士山[ふじさん] に 登[のぼ]った こと が あります 。', it: 'Una volta sono salito sul Fuji.' }, { es: '京都[きょうと] に は お寺[てら] が たくさん あります 。', it: 'A Kyoto ci sono tanti templi.' }] },
          { id: 'n4-8-2', title: '思い出', titleIt: 'Ricordi', grammar: ['toki'], elements: ['chouon'],
            sentences: [{ es: '子[こ]ども の 時[とき] 、 よく 川[かわ] で 遊[あそ]びました 。', it: 'Da bambino giocavo spesso al fiume.' }, { es: '傘[かさ] を 電車[でんしゃ] に 忘[わす]れました 。', it: 'Ho dimenticato l\'ombrello sul treno.' }] }
        ] },
        { id: 'n4-9', title: '社会 と ニュース', titleIt: 'Società e notizie', lessons: [
          { id: 'n4-9-1', title: 'ニュース', titleIt: 'Notizie', grammar: ['sou-densetsu', 'ukemi'], elements: ['kanji'],
            sentences: [{ es: '台風[たいふう] が 来[く]る そう です 。', it: 'Dicono che arrivi un tifone.' }, { es: '駅[えき] の 前[まえ] で 事故[じこ] が ありました 。', it: 'C\'è stato un incidente davanti alla stazione.' }] },
          { id: 'n4-9-2', title: '環境', titleIt: 'Ambiente', grammar: ['futsuu'], elements: ['-jin'],
            sentences: [{ es: '環境[かんきょう] を 守[まも]りましょう 。', it: 'Proteggiamo l\'ambiente.' }, { es: '子[こ]ども の 数[かず] が 減[へ]っています 。', it: 'Il numero di bambini sta diminuendo.' }] }
        ] }
      ]
    },
    {
      id: 'N3', title: 'N3 · Intermedio', description: 'Contenuti iniziali: lavoro, opinioni, completamento e scopo.',
      units: [{ id: 'n3-1', title: '仕事 と 意見', titleIt: 'Lavoro e opinioni', lessons: [
        { id: 'n3-1-1', title: '職場で', titleIt: 'Sul posto di lavoro', grammar: ['te-shimau', 'you-ni', 'ukemi'], elements: [], sentences: [{ es: '新[あたら]しい 仕事[しごと] に もう 慣[な]れました 。', it: 'Mi sono già abituato al nuovo lavoro.' }, { es: '今朝[けさ] は 寝坊[ねぼう]して しまいました 。', it: 'Stamattina ho dormito troppo.' }] },
        { id: 'n3-1-2', title: '意見を言う', titleIt: 'Esprimere opinioni', grammar: ['to-omou'], elements: [], sentences: [{ es: '東京[とうきょう] は 物価[ぶっか] が 高[たか]い です 。', it: 'A Tokyo il costo della vita è alto.' }, { es: '将来[しょうらい] 、 通訳[つうやく] に なりたい です 。', it: 'In futuro vorrei diventare interprete.' }] }
      ] }]
    },
    {
      id: 'N2', title: 'N2 · Intermedio avanzato', description: 'Contenuti iniziali: società, economia e ambiente in registro scritto.',
      units: [{ id: 'n2-1', title: '社会 と 環境', titleIt: 'Società e ambiente', lessons: [
        { id: 'n2-1-1', title: '社会の課題', titleIt: 'Sfide sociali', grammar: ['ni-chigainai', 'ni-yoru-to'], elements: ['sai-'], sentences: [{ es: '少子化[しょうしか] が 進[すす]んでいる 。', it: 'La denatalità sta avanzando.' }, { es: '景気[けいき] が 回復[かいふく]した 。', it: 'L\'economia si è ripresa.' }] }
      ] }]
    },
    {
      id: 'N1', title: 'N1 · Avanzato', description: 'Contenuti iniziali: registro formale, costrizioni ed espressioni idiomatiche.',
      units: [{ id: 'n1-1', title: '論説 と 慣用句', titleIt: 'Testi argomentativi e modi di dire', lessons: [
        { id: 'n1-1-1', title: '慣用句', titleIt: 'Modi di dire e registro formale', grammar: ['zaru-wo-enai', 'yogi-naku', 'kanyouku'], elements: [], sentences: [{ es: '彼[かれ] の 説明[せつめい] は どうも 腑[ふ]に落[お]ちない 。', it: 'La sua spiegazione non mi convince affatto.' }, { es: '病状[びょうじょう] が 悪化[あっか]した 。', it: 'Le condizioni del malato sono peggiorate.' }] }
      ] }]
    }
  ]
};
