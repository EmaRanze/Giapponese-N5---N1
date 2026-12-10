// Punti di grammatica giapponese — spiegazioni originali in italiano.
// explanation: paragrafi; table: righe opzionali; exercises: domande a scelta multipla.
// Nei campi "es" degli esempi c'è la frase GIAPPONESE nel formato sorgente (furigana tra [ ], parole separate da spazi).

export const grammar = [
  // ---------------- N5
  {
    id: 'kana', level: 'N5', title: 'Hiragana, katakana e kanji',
    summary: 'Tre sistemi di scrittura che si usano insieme nella stessa frase.',
    explanation: [
      'Il giapponese usa insieme kanji (caratteri con un significato), hiragana (desinenze, particelle, parole native) e katakana (parole straniere). Esempio: 私[わたし]はコーヒーを飲[の]みます = io (kanji) + は (hiragana) + コーヒー (katakana) + を + 飲みます (kanji + hiragana).',
      'Hiragana e katakana sono sillabari: ogni segno vale una mora (ka, shi, n…). I suoni speciali si ottengono con dakuten ゛ (か→が), handakuten ゜ (は→ぱ), ゃゅょ piccoli (きゃ) e っ piccolo (consonante doppia).',
      'Il giapponese non separa le parole con gli spazi. In questa app i furigana mostrano la lettura sopra i kanji e il romaji (opzionale) aiuta all\'inizio: si può disattivare nelle Impostazioni.'
    ],
    table: [['Fenomeno', 'Esempio', 'Romaji'], ['dakuten ゛', 'が, ざ, だ, ば', 'ga, za, da, ba'], ['handakuten ゜', 'ぱ, ぴ, ぷ', 'pa, pi, pu'], ['ゃゅょ piccoli', 'きょう', 'kyō'], ['っ piccolo', 'がっこう', 'gakkō'], ['vocale lunga', 'せんせい, コーヒー', 'sensē, kōhī']],
    examples: [{ es: '私[わたし] は コーヒー を 飲[の]みます 。', it: 'Bevo il caffè.' }, { es: 'これ は 日本語[にほんご] の 本[ほん] です 。', it: 'Questo è un libro di giapponese.' }],
    exercises: [
      { prompt: 'Le parole straniere come "televisione" si scrivono in…', options: ['katakana', 'hiragana', 'kanji'], answer: 'katakana', lang: 'it' },
      { prompt: 'Come si legge「きょう」?', options: ['kyō', 'kiyō', 'kyu'], answer: 'kyō', lang: 'it', explain: 'ょ piccolo: una sola mora "kyo" + u (vocale lunga).' },
      { prompt: 'Quale parola contiene una consonante doppia?', options: ['がっこう', 'がこう', 'かこう'], answer: 'がっこう', lang: 'it' }
    ]
  },
  {
    id: 'wa-desu', level: 'N5', title: 'N は N です (A è B)',
    summary: 'La frase nominale di base con il tema は e la copula です.',
    explanation: [
      'Struttura: tema + は + predicato + です. は (letto wa) indica l\'argomento di cui si parla; です chiude la frase in modo cortese. 私[わたし]は学生[がくせい]です = io sono studente.',
      'Negativo: じゃありません (parlato) o ではありません (più formale). Passato: でした; passato negativo: じゃありませんでした.',
      'Per fare una domanda basta aggiungere か alla fine (il punto interrogativo non è necessario): 学生ですか.'
    ],
    table: [['Forma', 'Cortese'], ['affermativo', '学生です'], ['negativo', '学生じゃありません / ではありません'], ['passato', '学生でした'], ['passato negativo', '学生じゃありませんでした']],
    examples: [{ es: '私[わたし] は イタリア人[じん] です 。', it: 'Sono italiano.' }, { es: '田中[たなか] さん は 先生[せんせい] じゃありません 。', it: 'Il signor Tanaka non è un insegnante.' }],
    exercises: [
      { prompt: '私（＿）学生です。', options: ['は', 'を', 'で'], answer: 'は', lang: 'ja' },
      { prompt: 'Forma negativa cortese di 学生です:', options: ['学生じゃありません', '学生ません', '学生ないです'], answer: '学生じゃありません', lang: 'ja' },
      { prompt: 'Per trasformare una frase in domanda si aggiunge…', options: ['か alla fine', 'は all\'inizio', 'です due volte'], answer: 'か alla fine', lang: 'it' }
    ]
  },
  {
    id: 'particelle', level: 'N5', title: 'Le particelle di base: は, が, を, に, で, へ, と, も, の',
    summary: 'Piccole parole dopo il nome che ne indicano la funzione nella frase.',
    explanation: [
      'Le particelle seguono la parola a cui si riferiscono (sono come preposizioni "messe dopo"). L\'ordine tipico è: tema は – tempo – luogo – oggetto を – verbo.',
      'を indica l\'oggetto (パンを食べる); に la destinazione, il tempo preciso e il luogo dove si trova qualcosa (学校に行く, 七時に, 東京にいる); で il luogo dove si svolge un\'azione e il mezzo (公園で遊ぶ, バスで); へ la direzione; と "con"/"e"; も "anche"; の "di" (私の本).',
      'Attenzione: は si legge wa, を si legge o, へ si legge e.'
    ],
    table: [['Particella', 'Funzione', 'Esempio'], ['を (o)', 'oggetto', 'パンを食べる'], ['に', 'destinazione, ora, esistenza', '学校に行く・七時に'], ['で', 'luogo dell\'azione, mezzo', '図書館で勉強する・バスで'], ['へ (e)', 'direzione', '日本へ行く'], ['と', 'con, e', '友だちと'], ['も', 'anche', '私も'], ['の', 'di', '私の本']],
    examples: [{ es: '図書館[としょかん] で 本[ほん] を 読[よ]みます 。', it: 'Leggo un libro in biblioteca.' }, { es: '友[とも]だち と 公園[こうえん] へ 行[い]きます 。', it: 'Vado al parco con un amico.' }],
    exercises: [
      { prompt: 'レストラン（＿）ご飯を食べます。', options: ['で', 'に', 'を'], answer: 'で', lang: 'ja', explain: 'Luogo dove si svolge un\'azione → で.' },
      { prompt: '七時（＿）起きます。', options: ['に', 'で', 'を'], answer: 'に', lang: 'ja', explain: 'Ora precisa → に.' },
      { prompt: '水（＿）飲みます。', options: ['を', 'に', 'へ'], answer: 'を', lang: 'ja' }
    ]
  },
  {
    id: 'kosoado', level: 'N5', title: 'これ・それ・あれ・どれ (dimostrativi)',
    summary: 'La serie こ-そ-あ-ど: vicino a chi parla, vicino a chi ascolta, lontano, domanda.',
    explanation: [
      'こ = vicino a me, そ = vicino a te, あ = lontano da entrambi, ど = domanda. これ/それ/あれ/どれ sono pronomi ("questo"); この/その/あの/どの vanno davanti a un nome (この本); ここ/そこ/あそこ/どこ indicano un luogo.'
    ],
    table: [['', 'こ', 'そ', 'あ', 'ど'], ['cosa', 'これ', 'それ', 'あれ', 'どれ'], ['+ nome', 'この', 'その', 'あの', 'どの'], ['luogo', 'ここ', 'そこ', 'あそこ', 'どこ']],
    examples: [{ es: 'これ は 私[わたし] の かばん です 。', it: 'Questa è la mia borsa.' }, { es: 'トイレ は どこ です か 。', it: 'Dov\'è il bagno?' }],
    exercises: [
      { prompt: '（＿）本は私のです。(questo libro)', options: ['この', 'これ', 'ここ'], answer: 'この', lang: 'ja', explain: 'Davanti a un nome si usa この.' },
      { prompt: 'Per chiedere "dove?" si dice…', options: ['どこ', 'どれ', 'どの'], answer: 'どこ', lang: 'it' }
    ]
  },
  {
    id: 'masu', level: 'N5', title: 'La forma cortese -ます dei verbi',
    summary: 'Presente/futuro, negativo, passato e passato negativo cortesi.',
    explanation: [
      'I verbi giapponesi non cambiano con la persona: 食べます = mangio, mangi, mangia… Il presente vale anche per il futuro: 明日行きます = domani vado/andrò.',
      'Gruppo 1 (godan): u → i + ます (飲む → 飲みます, 行く → 行きます). Gruppo 2 (ichidan, in -iru/-eru): si toglie る e si aggiunge ます (食べる → 食べます). Irregolari: する → します, 来る → 来ます (きます).',
      'Desinenze: ます (presente), ません (negativo), ました (passato), ませんでした (passato negativo). Attenzione: alcuni verbi in -eru/-iru sono del gruppo 1 (帰る → 帰ります, 入る → 入ります).'
    ],
    table: [['', '食べる (gr. 2)', '飲む (gr. 1)', 'する', '来る'], ['presente', '食べます', '飲みます', 'します', '来ます'], ['negativo', '食べません', '飲みません', 'しません', '来ません'], ['passato', '食べました', '飲みました', 'しました', '来ました'], ['pass. neg.', '食べませんでした', '飲みませんでした', 'しませんでした', '来ませんでした']],
    examples: [{ es: '毎朝[まいあさ] パン を 食[た]べます 。', it: 'Ogni mattina mangio il pane.' }, { es: '昨日[きのう] 、 映画[えいが] を 見[み]ました 。', it: 'Ieri ho visto un film.' }],
    exercises: [
      { prompt: 'Forma -ます di 飲む:', options: ['飲みます', '飲むます', '飲めます'], answer: '飲みます', lang: 'ja' },
      { prompt: 'Forma -ます di 帰る (gruppo 1):', options: ['帰ります', '帰ます', '帰れます'], answer: '帰ります', lang: 'ja', explain: '帰る è godan: る → り + ます.' },
      { prompt: 'Passato negativo cortese di 行く:', options: ['行きませんでした', '行きました', '行きません'], answer: '行きませんでした', lang: 'ja' }
    ]
  },
  {
    id: 'aru-iru', level: 'N5', title: 'あります e います (esserci)',
    summary: 'あります per cose e piante, います per persone e animali.',
    explanation: [
      'Luogo + に + cosa + が + あります: 机の上に本があります (sulla scrivania c\'è un libro). Con persone e animali: 公園に犬がいます.',
      'あります e います servono anche per "avere": 時間があります (ho tempo), 兄弟がいます (ho fratelli).'
    ],
    examples: [{ es: '部屋[へや] に ベッド が あります 。', it: 'Nella stanza c\'è un letto.' }, { es: '公園[こうえん] に 犬[いぬ] が います 。', it: 'Al parco c\'è un cane.' }],
    exercises: [
      { prompt: '庭に猫が（＿）。', options: ['います', 'あります', 'です'], answer: 'います', lang: 'ja', explain: 'Il gatto è un essere vivente → います.' },
      { prompt: 'かばんの中に財布が（＿）。', options: ['あります', 'います', 'いきます'], answer: 'あります', lang: 'ja' }
    ]
  },
  {
    id: 'ichi', level: 'N5', title: 'Posizione: 上・下・中・前・後ろ・横',
    summary: 'Cosa + の + posizione + に + あります/います.',
    explanation: [
      'Per dire dove si trova qualcosa: riferimento + の + parola di posizione + に. テーブルの上に (sul tavolo), 駅の前に (davanti alla stazione), かばんの中に (nella borsa).'
    ],
    examples: [{ es: '机[つくえ] の 上[うえ] に 本[ほん] が あります 。', it: 'Sulla scrivania c\'è un libro.' }, { es: '駅[えき] の 前[まえ] で 待[ま]っています 。', it: 'Ti aspetto davanti alla stazione.' }],
    exercises: [
      { prompt: '"sotto la sedia" =', options: ['いすの下に', 'いすの上に', 'いすの中に'], answer: 'いすの下に', lang: 'ja' },
      { prompt: '"davanti alla stazione" =', options: ['駅の前', '駅の後ろ', '駅の横'], answer: '駅の前', lang: 'ja' }
    ]
  },
  {
    id: 'aggettivi', level: 'N5', title: 'Aggettivi in -い e in -な',
    summary: 'Due tipi di aggettivi con desinenze diverse.',
    explanation: [
      'Aggettivi in -い: 高い, 大きい. Negativo: い → くない (高くない); passato: い → かった (高かった). Davanti al nome restano uguali: 高い時計. Irregolare: いい → よくない, よかった.',
      'Aggettivi in -な: 静か, 元気, きれい. Davanti al nome prendono な: 静かな町. Come predicato si comportano come i nomi: 静かです, 静かじゃありません, 静かでした.',
      'Attenzione: きれい e 嫌い finiscono in い ma sono aggettivi in -な.'
    ],
    table: [['', '高い (-い)', '静か (-な)'], ['davanti al nome', '高い山', '静かな町'], ['negativo', '高くないです', '静かじゃありません'], ['passato', '高かったです', '静かでした'], ['passato negativo', '高くなかったです', '静かじゃありませんでした']],
    examples: [{ es: '大[おお]きい 家[いえ] です ね 。', it: 'È una casa grande, eh.' }, { es: 'ここ は 静[しず]か な 町[まち] です 。', it: 'Questa è una città tranquilla.' }],
    exercises: [
      { prompt: 'Negativo di 高い:', options: ['高くない', '高いじゃない', '高ない'], answer: '高くない', lang: 'ja' },
      { prompt: '（＿）町 (città tranquilla)', options: ['静かな', '静かい', '静かの'], answer: '静かな', lang: 'ja' },
      { prompt: 'Passato di いい:', options: ['よかった', 'いかった', 'いいでした'], answer: 'よかった', lang: 'ja' }
    ]
  },
  {
    id: 'suki', level: 'N5', title: '〜が好きです・〜が上手です',
    summary: 'Gusti e abilità si costruiscono con が.',
    explanation: [
      'Con 好き (piacere), 嫌い, 上手 (bravo), 下手, 分かる, ほしい l\'oggetto prende が, non を: 私はすしが好きです (mi piace il sushi), マリアさんは歌が上手です.',
      'Per dire che piace FARE qualcosa si nominalizza il verbo con の o こと: 本を読むのが好きです.'
    ],
    examples: [{ es: '私[わたし] は すし が 好[す]き です 。', it: 'Mi piace il sushi.' }, { es: 'マリア さん は 歌[うた] が 上手[じょうず] です 。', it: 'Maria canta bene.' }],
    exercises: [
      { prompt: '私は音楽（＿）好きです。', options: ['が', 'を', 'で'], answer: 'が', lang: 'ja' },
      { prompt: '"Sono negato in cucina" =', options: ['料理が下手です', '料理を下手です', '料理が上手です'], answer: '料理が下手です', lang: 'ja' }
    ]
  },
  {
    id: 'de', level: 'N5', title: 'Mezzi di trasporto con で',
    summary: 'Mezzo + で + 行きます / 来ます / 帰ります.',
    explanation: ['Per indicare il mezzo si usa で: 電車で (in treno), バスで (in autobus). "A piedi" invece si dice 歩いて.'],
    examples: [{ es: '電車[でんしゃ] で 京都[きょうと] へ 行[い]きます 。', it: 'Vado a Kyoto in treno.' }, { es: '学校[がっこう] へ 歩[ある]いて 行[い]きます 。', it: 'Vado a scuola a piedi.' }],
    exercises: [
      { prompt: 'バス（＿）学校へ行きます。', options: ['で', 'に', 'を'], answer: 'で', lang: 'ja' },
      { prompt: '"a piedi" =', options: ['歩いて', '足で', '歩くで'], answer: '歩いて', lang: 'ja' }
    ]
  },
  {
    id: 'kudasai', level: 'N5', title: '〜をください (mi dia…)',
    summary: 'Chiedere qualcosa in un negozio o al ristorante.',
    explanation: ['Cosa + を + ください: 水をください (dell\'acqua, per favore). Con la quantità: コーヒーを二つください.'],
    examples: [{ es: 'コーヒー を 二[ふた]つ ください 。', it: 'Due caffè, per favore.' }, { es: '水[みず] を ください 。', it: 'Dell\'acqua, per favore.' }],
    exercises: [{ prompt: 'りんご（＿）ください。', options: ['を', 'が', 'に'], answer: 'を', lang: 'ja' }]
  },
  {
    id: 'mashou', level: 'N5', title: '〜ましょう・〜ませんか (proposte)',
    summary: 'Proporre di fare qualcosa insieme.',
    explanation: ['〜ましょう = "facciamo…!" (行きましょう). 〜ませんか = "perché non…?" invito gentile (一緒に行きませんか). Si forma dalla base in -ます.'],
    examples: [{ es: '一緒[いっしょ]に 行[い]きません か 。', it: 'Perché non andiamo insieme?' }, { es: 'カラオケ で 歌[うた]いましょう 。', it: 'Cantiamo al karaoke!' }],
    exercises: [{ prompt: '"Mangiamo!" =', options: ['食べましょう', '食べません', '食べました'], answer: '食べましょう', lang: 'ja' }]
  },
  {
    id: 'hindo', level: 'N5', title: 'Frequenza: いつも・よく・ときどき・あまり・ぜんぜん',
    summary: 'Avverbi di frequenza; あまり e ぜんぜん vogliono il negativo.',
    explanation: ['いつも (sempre), よく (spesso), ときどき (a volte), あまり〜ません (non molto), ぜんぜん〜ません (per niente). Di solito vanno prima del verbo o dell\'oggetto.'],
    examples: [{ es: 'ときどき 映画[えいが] を 見[み]ます 。', it: 'A volte guardo un film.' }, { es: '肉[にく] は あまり 食[た]べません 。', it: 'Non mangio molta carne.' }],
    exercises: [{ prompt: 'あまり（＿）。', options: ['食べません', '食べます', '食べましょう'], answer: '食べません', lang: 'ja', explain: 'あまり vuole il verbo al negativo.' }]
  },
  {
    id: 'te-kudasai', level: 'N5', title: 'Forma in -て + ください (per favore, faccia…)',
    summary: 'La forma in -て e le richieste cortesi.',
    explanation: [
      'Forma in -て: gruppo 2 → る + て (食べて); gruppo 1 secondo la terminazione: う・つ・る → って (買って, 待って, 帰って); む・ぶ・ぬ → んで (飲んで); く → いて (書いて); ぐ → いで (泳いで); す → して (話して). Eccezione: 行く → 行って. する → して, 来る → 来て.',
      'Forma in -て + ください = "per favore, faccia…": 待ってください (aspetti, per favore).'
    ],
    table: [['Terminazione', 'Forma -て', 'Esempio'], ['う・つ・る', 'って', '買って・待って'], ['む・ぶ・ぬ', 'んで', '飲んで・遊んで'], ['く', 'いて', '書いて (ma 行って)'], ['ぐ', 'いで', '泳いで'], ['す', 'して', '話して'], ['gruppo 2', 'て', '食べて・見て']],
    examples: [{ es: 'ちょっと 待[ま]って ください 。', it: 'Aspetti un momento, per favore.' }, { es: '名前[なまえ] を ここ に 書[か]いて ください 。', it: 'Scriva qui il suo nome, per favore.' }],
    exercises: [
      { prompt: 'Forma in -て di 書く:', options: ['書いて', '書って', '書きて'], answer: '書いて', lang: 'ja' },
      { prompt: 'Forma in -て di 飲む:', options: ['飲んで', '飲みて', '飲って'], answer: '飲んで', lang: 'ja' },
      { prompt: 'Forma in -て di 行く:', options: ['行って', '行いて', '行きて'], answer: '行って', lang: 'ja', explain: '行く è l\'eccezione: 行って.' }
    ]
  },
  {
    id: 'te-iru', level: 'N5', title: '〜ています (azione in corso, stato)',
    summary: 'Forma in -て + います.',
    explanation: ['Azione in corso: 雨が降っています (sta piovendo). Stato risultante o abitudine: 東京に住んでいます (abito a Tokyo), 結婚しています (sono sposato), 銀行で働いています (lavoro in banca).'],
    examples: [{ es: '雨[あめ] が 降[ふ]っています 。', it: 'Sta piovendo.' }, { es: '大阪[おおさか] に 住[す]んでいます 。', it: 'Abito a Osaka.' }],
    exercises: [{ prompt: '"Abito a Tokyo" =', options: ['東京に住んでいます', '東京に住みます', '東京で住んでいます'], answer: '東京に住んでいます', lang: 'ja' }]
  },
  {
    id: 'te-mo-ii', level: 'N5', title: '〜てもいいです (si può…)',
    summary: 'Chiedere e dare un permesso.',
    explanation: ['Forma in -て + も + いいです = "si può": 写真を撮ってもいいですか (posso fare una foto?). Risposta: はい、いいですよ / すみません、ちょっと….'],
    examples: [{ es: 'ここ で 写真[しゃしん] を 撮[と]って も いい です か 。', it: 'Posso fare una foto qui?' }, { es: 'カード で 払[はら]って も いい です か 。', it: 'Posso pagare con la carta?' }],
    exercises: [{ prompt: '"Posso entrare?" =', options: ['入ってもいいですか', '入ってくださいか', '入りましょうか'], answer: '入ってもいいですか', lang: 'ja' }]
  },
  {
    id: 'tai', level: 'N5', title: '〜たい (voglio fare…)',
    summary: 'Desiderio di chi parla.',
    explanation: ['Base in -ます + たい: 行きたい (voglio andare), 食べたい. Si coniuga come un aggettivo in -い: 行きたくない, 行きたかった. L\'oggetto può prendere を o が.'],
    examples: [{ es: '今年[ことし] は 日本[にほん] へ 行[い]きたい です 。', it: 'Quest\'anno vorrei andare in Giappone.' }, { es: '新[あたら]しい 服[ふく] を 買[か]いたい です 。', it: 'Vorrei comprare vestiti nuovi.' }],
    exercises: [{ prompt: '"Voglio bere un tè" =', options: ['お茶が飲みたいです', 'お茶が飲むたいです', 'お茶が飲んでたいです'], answer: 'お茶が飲みたいです', lang: 'ja' }]
  },
  // ---------------- N4
  {
    id: 'futsuu', level: 'N4', title: 'Forma piana (dizionario, -ない, -た)',
    summary: 'Le forme informali usate tra amici e dentro le frasi complesse.',
    explanation: [
      'Forma del dizionario: 食べる, 行く. Negativo -ない: gruppo 1 u → a + ない (行かない, 買う → 買わない), gruppo 2 る → ない (食べない), する → しない, 来る → 来ない (こない), ある → ない.',
      'Passato -た: come la forma in -て con た/だ (食べた, 飲んだ, 行った). Passato negativo: -なかった.',
      'La forma piana serve tra amici e davanti a molte strutture: 〜と思う, 〜つもり, 〜ことがある, 〜ほうがいい.'
    ],
    table: [['', 'cortese', 'piana'], ['presente', '食べます', '食べる'], ['negativo', '食べません', '食べない'], ['passato', '食べました', '食べた'], ['pass. neg.', '食べませんでした', '食べなかった']],
    examples: [{ es: '明日[あした] は 雨[あめ] が 降[ふ]る と 思[おも]います 。', it: 'Penso che domani pioverà.' }, { es: '外国[がいこく] へ 行[い]った こと が あります か 。', it: 'Sei mai stato all\'estero?' }],
    exercises: [
      { prompt: 'Negativo piano di 買う:', options: ['買わない', '買あない', '買いない'], answer: '買わない', lang: 'ja', explain: 'う → わ + ない.' },
      { prompt: 'Negativo piano di 来る:', options: ['来ない (こない)', '来らない', '来ない (きない)'], answer: '来ない (こない)', lang: 'ja' },
      { prompt: 'Passato piano di 飲む:', options: ['飲んだ', '飲みた', '飲った'], answer: '飲んだ', lang: 'ja' }
    ]
  },
  {
    id: 'ta-koto', level: 'N4', title: '〜たことがあります (esperienza)',
    summary: 'Dire che si è fatta (almeno una volta) un\'esperienza.',
    explanation: ['Forma -た + ことがあります: 富士山に登ったことがあります (sono salito sul Fuji). Negativo: 〜たことがありません (non ho mai…).'],
    examples: [{ es: '一度[いちど] 富士山[ふじさん] に 登[のぼ]った こと が あります 。', it: 'Una volta sono salito sul Fuji.' }, { es: '外国[がいこく] へ 行[い]った こと が あります か 。', it: 'Sei mai stato all\'estero?' }],
    exercises: [{ prompt: '"Non ho mai mangiato il sushi" =', options: ['すしを食べたことがありません', 'すしを食べることがありません', 'すしを食べませんでした'], answer: 'すしを食べたことがありません', lang: 'ja' }]
  },
  {
    id: 'tsumori', level: 'N4', title: '〜つもりです (intenzione)',
    summary: 'Forma del dizionario + つもりです.',
    explanation: ['Esprime un\'intenzione già decisa: 来年日本へ行くつもりです. Negativo: 〜ないつもりです.'],
    examples: [{ es: '夏休[なつやす]み に 日本[にほん] へ 行[い]く つもり です 。', it: 'Nelle vacanze estive ho intenzione di andare in Giappone.' }, { es: '旅行[りょこう] の 計画[けいかく] を 立[た]てます 。', it: 'Faccio il piano del viaggio.' }],
    exercises: [{ prompt: '"Ho intenzione di studiare" =', options: ['勉強するつもりです', '勉強しますつもりです', '勉強したつもりです'], answer: '勉強するつもりです', lang: 'ja' }]
  },
  {
    id: 'koto-ga-dekiru', level: 'N4', title: '〜ことができる e la forma potenziale',
    summary: 'Saper fare / poter fare.',
    explanation: [
      'Forma del dizionario + ことができます: ギターを弾くことができます.',
      'Forma potenziale: gruppo 1 u → e + る (話せる, 書ける); gruppo 2 る → られる (食べられる); する → できる; 来る → 来られる (こられる). L\'oggetto spesso prende が: 日本語が話せます.'
    ],
    examples: [{ es: 'ギター を 弾[ひ]く こと が できます 。', it: 'So suonare la chitarra.' }, { es: '日本語[にほんご] が 少[すこ]し できます 。', it: 'So un po\' di giapponese.' }],
    exercises: [
      { prompt: 'Potenziale di 話す:', options: ['話せる', '話られる', '話しれる'], answer: '話せる', lang: 'ja' },
      { prompt: 'Potenziale di 食べる:', options: ['食べられる', '食べれる', '食べせる'], answer: '食べられる', lang: 'ja', explain: 'Nel parlato si sente anche 食べれる, ma la forma standard è 食べられる.' }
    ]
  },
  {
    id: 'ageru-morau', level: 'N4', title: 'あげる・もらう・くれる (dare e ricevere)',
    summary: 'Tre verbi secondo la direzione del dono.',
    explanation: ['あげる: io (o qualcuno) do a un altro. くれる: qualcuno dà a me (o alla mia cerchia). もらう: ricevo da qualcuno (に o から). Con la forma in -て indicano favori: 教えてくれました (me l\'ha insegnato, gentilmente).'],
    table: [['Verbo', 'Direzione', 'Esempio'], ['あげる', 'io → altri', '妹に本をあげた'], ['くれる', 'altri → io', '友だちが本をくれた'], ['もらう', 'ricevo da', '友だちに本をもらった']],
    examples: [{ es: '友[とも]だち に 花[はな] を もらいました 。', it: 'Ho ricevuto dei fiori da un amico.' }, { es: '祖母[そぼ] が セーター を くれました 。', it: 'La nonna mi ha regalato un maglione.' }],
    exercises: [{ prompt: '"Un amico mi ha dato un libro": 友だちが本を（＿）。', options: ['くれました', 'あげました', 'もらいました'], answer: 'くれました', lang: 'ja' }]
  },
  {
    id: 'to-omou', level: 'N4', title: '〜と思います (penso che…)',
    summary: 'Esprimere opinioni e supposizioni.',
    explanation: ['Frase in forma piana + と思います: 明日は雨が降ると思います. Con nomi e aggettivi in -な si usa だ: 先生だと思います, 便利だと思います.'],
    examples: [{ es: '明日[あした] は 雨[あめ] が 降[ふ]る と 思[おも]います 。', it: 'Penso che domani pioverà.' }, { es: 'たぶん 明日[あした] は 晴[は]れる でしょう 。', it: 'Probabilmente domani sarà sereno.' }],
    exercises: [{ prompt: '"Penso che sia comodo" =', options: ['便利だと思います', '便利と思います', '便利なと思います'], answer: '便利だと思います', lang: 'ja' }]
  },
  {
    id: 'hou-ga-ii', level: 'N4', title: '〜たほうがいい (sarebbe meglio…)',
    summary: 'Dare un consiglio.',
    explanation: ['Forma -た + ほうがいいです: 医者に行ったほうがいいですよ. Consiglio negativo: forma -ない + ほうがいい (飲まないほうがいい).'],
    examples: [{ es: '医者[いしゃ] に 行[い]った ほうがいい です よ 。', it: 'Faresti meglio ad andare dal medico.' }, { es: '心配[しんぱい]しないで ください 。', it: 'Non si preoccupi.' }],
    exercises: [{ prompt: '"Faresti meglio a riposare" =', options: ['休んだほうがいいです', '休むほうがいいでした', '休んでほうがいいです'], answer: '休んだほうがいいです', lang: 'ja' }]
  },
  {
    id: 'naide-kudasai', level: 'N4', title: '〜ないでください (per favore non…)',
    summary: 'Chiedere di non fare qualcosa.',
    explanation: ['Forma -ない + でください: 写真を撮らないでください (per favore non fate foto).'],
    examples: [{ es: '心配[しんぱい]しないで ください 。', it: 'Non si preoccupi.' }, { es: 'ここ に ごみ を 捨[す]てて は いけません 。', it: 'Qui non si può buttare la spazzatura.' }],
    exercises: [{ prompt: '"Per favore non entrare" =', options: ['入らないでください', '入ってください', '入りないでください'], answer: '入らないでください', lang: 'ja' }]
  },
  {
    id: 'te-wa-ikenai', level: 'N4', title: '〜てはいけません (è vietato…)',
    summary: 'Esprimere un divieto.',
    explanation: ['Forma in -て + は + いけません: ここでたばこを吸ってはいけません (qui non si può fumare). Nel parlato: 〜ちゃだめ.'],
    examples: [{ es: 'ここ に ごみ を 捨[す]てて は いけません 。', it: 'Qui non si può buttare la spazzatura.' }, { es: '規則[きそく] を 守[まも]って ください 。', it: 'Rispetti le regole, per favore.' }],
    exercises: [{ prompt: '"Qui è vietato fare foto" =', options: ['ここで写真を撮ってはいけません', 'ここで写真を撮ってもいいです', 'ここで写真を撮りましょう'], answer: 'ここで写真を撮ってはいけません', lang: 'ja' }]
  },
  {
    id: 'sugiru', level: 'N4', title: '〜すぎる (troppo)',
    summary: 'Verbo o aggettivo + すぎる.',
    explanation: ['Base -ます del verbo + すぎる (食べすぎる = mangiare troppo); aggettivo senza い/な + すぎる (高すぎる, 静かすぎる). Si coniuga come un verbo del gruppo 2.'],
    examples: [{ es: '値段[ねだん] が 高[たか]すぎます 。', it: 'Il prezzo è troppo alto.' }, { es: 'この 値段[ねだん] は 安[やす]すぎます ね 。', it: 'Questo prezzo è fin troppo basso.' }],
    exercises: [{ prompt: '"Ho mangiato troppo" =', options: ['食べすぎました', '食べるすぎました', '食べてすぎました'], answer: '食べすぎました', lang: 'ja' }]
  },
  {
    id: 'hoshii', level: 'N4', title: '〜がほしい (voglio qualcosa)',
    summary: 'Desiderare un oggetto.',
    explanation: ['Oggetto + が + ほしいです: 新しいパソコンがほしいです. ほしい si coniuga come un aggettivo in -い (ほしくない, ほしかった). Per le azioni si usa 〜たい.'],
    examples: [{ es: '新[あたら]しい パソコン が ほしい です 。', it: 'Vorrei un computer nuovo.' }, { es: '青[あお]い シャツ が ほしい です 。', it: 'Vorrei una camicia blu.' }],
    exercises: [{ prompt: '"Vorrei una macchina" =', options: ['車がほしいです', '車をほしたいです', '車がたいです'], answer: '車がほしいです', lang: 'ja' }]
  },
  {
    id: 'mae-ni', level: 'N4', title: '〜前に・〜てから (prima di, dopo aver)',
    summary: 'Ordinare due azioni nel tempo.',
    explanation: ['Forma del dizionario + 前に = prima di (寝る前に歯をみがく). Forma in -て + から = dopo aver (よく考えてから決めます).'],
    examples: [{ es: '寝[ね]る 前[まえ] に 歯[は] を みがきます 。', it: 'Prima di andare a letto mi lavo i denti.' }, { es: 'よく 考[かんが]えて から 決[き]めます 。', it: 'Decido dopo averci pensato bene.' }],
    exercises: [{ prompt: '"Prima di mangiare" =', options: ['食べる前に', '食べた前に', '食べて前に'], answer: '食べる前に', lang: 'ja' }]
  },
  {
    id: 'ba', level: 'N4', title: 'Il condizionale -ば',
    summary: 'Se…, allora…',
    explanation: ['Gruppo 1: u → e + ば (急げば); gruppo 2: る → れば (食べれば); する → すれば; 来る → 来れば (くれば); aggettivi -い: い → ければ (高ければ). Esprime una condizione generale o necessaria.'],
    examples: [{ es: '急[いそ]げば 間[ま]に合[あ]います 。', it: 'Se ti sbrighi, fai in tempo.' }, { es: '毎日[まいにち] 練習[れんしゅう]すれば 上手[じょうず] に なります 。', it: 'Se ti eserciti ogni giorno, diventi bravo.' }],
    exercises: [{ prompt: 'Forma -ば di 行く:', options: ['行けば', '行きば', '行くば'], answer: '行けば', lang: 'ja' }]
  },
  {
    id: 'toki', level: 'N4', title: '〜とき (quando)',
    summary: 'Frase o nome + とき.',
    explanation: ['Forma piana + とき: 暇なとき (quando sono libero), 子どものとき (da bambino), 日本へ行ったとき (quando sono andato in Giappone).'],
    examples: [{ es: '暇[ひま] な 時[とき] 、 何[なに] を します か 。', it: 'Che cosa fai quando hai tempo libero?' }, { es: '子[こ]ども の 時[とき] 、 よく 川[かわ] で 遊[あそ]びました 。', it: 'Da bambino giocavo spesso al fiume.' }],
    exercises: [{ prompt: '"Da bambino" =', options: ['子どものとき', '子どもなとき', '子どもとき'], answer: '子どものとき', lang: 'ja' }]
  },
  {
    id: 'sou-densetsu', level: 'N4', title: '〜そうです (dicono che…)',
    summary: 'Riferire un\'informazione sentita.',
    explanation: ['Forma piana + そうです: 台風が来るそうです (dicono che arrivi un tifone). Da non confondere con そう dopo la base dei verbi/aggettivi (おいしそう = sembra buono).'],
    examples: [{ es: '台風[たいふう] が 来[く]る そう です 。', it: 'Dicono che arrivi un tifone.' }, { es: '昨日[きのう] 小[ちい]さい 地震[じしん] が ありました 。', it: 'Ieri c\'è stato un piccolo terremoto.' }],
    exercises: [{ prompt: '"Dicono che domani piova" =', options: ['明日は雨が降るそうです', '明日は雨が降りそうです', '明日は雨が降ったそうでした'], answer: '明日は雨が降るそうです', lang: 'ja' }]
  },
  {
    id: 'ukemi', level: 'N4', title: 'Il passivo (〜れる・〜られる)',
    summary: 'Subire un\'azione.',
    explanation: ['Gruppo 1: u → a + れる (書かれる, 言われる); gruppo 2: る → られる; する → される; 来る → 来られる. Chi compie l\'azione prende に: 上司にほめられました (sono stato lodato dal superiore). Esiste anche il "passivo di danno": 雨に降られた (mi ha sorpreso la pioggia).'],
    examples: [{ es: '上司[じょうし] に ほめられました 。', it: 'Sono stato lodato dal mio superiore.' }, { es: '景気[けいき] の 悪化[あっか] が 懸念[けねん] されている 。', it: 'Si teme un peggioramento dell\'economia.' }],
    exercises: [{ prompt: 'Passivo di 言う:', options: ['言われる', '言いられる', '言える'], answer: '言われる', lang: 'ja' }]
  },
  // ---------------- N3
  {
    id: 'te-shimau', level: 'N3', title: '〜てしまう (finire per…; purtroppo)',
    summary: 'Completamento o rammarico.',
    explanation: ['Forma in -て + しまう: completamento (全部食べてしまった = l\'ho mangiato tutto) o rammarico (寝坊してしまった = purtroppo ho dormito troppo). Nel parlato: 〜ちゃう / 〜じゃう.'],
    examples: [{ es: '今朝[けさ] は 寝坊[ねぼう]して しまいました 。', it: 'Stamattina ho dormito troppo.' }, { es: '寝坊[ねぼう]して 、 会社[かいしゃ] に 遅刻[ちこく]して しまいました 。', it: 'Ho dormito troppo e purtroppo sono arrivato tardi in ufficio.' }],
    exercises: [{ prompt: 'Forma colloquiale di 忘れてしまった:', options: ['忘れちゃった', '忘れじゃった', '忘れしまった'], answer: '忘れちゃった', lang: 'ja' }]
  },
  {
    id: 'you-ni', level: 'N3', title: '〜ように (affinché; in modo da)',
    summary: 'Scopo con verbi non volitivi o al negativo.',
    explanation: ['Forma del dizionario o -ない + ように: 間に合うように急ぐ (mi sbrigo per fare in tempo), 忘れないようにメモする. Con verbi volitivi si usa ために.'],
    examples: [{ es: '締[し]め切[き]り に 間[ま]に合[あ]う ように 頑張[がんば]ります 。', it: 'Mi impegno per rispettare la scadenza.' }, { es: '新[あたら]しい 仕事[しごと] に もう 慣[な]れました 。', it: 'Mi sono già abituato al nuovo lavoro.' }],
    exercises: [{ prompt: '"Per non dimenticare" =', options: ['忘れないように', '忘れないために', '忘れるように'], answer: '忘れないように', lang: 'ja' }]
  },
  // ---------------- N2
  {
    id: 'ni-chigainai', level: 'N2', title: '〜に違いない (deve essere; di sicuro)',
    summary: 'Forte certezza basata su indizi.',
    explanation: ['Forma piana (nomi e aggettivi -な senza だ) + に違いない: 彼は日本人に違いない (deve essere giapponese). È più scritto e più sicuro di でしょう.'],
    examples: [{ es: '彼[かれ] は 日本人[にほんじん] に 違[ちが]いない 。', it: 'Lui deve essere giapponese.' }, { es: '環境問題[かんきょうもんだい] は 世界[せかい] 共通[きょうつう] の 課題[かだい] だ 。', it: 'I problemi ambientali sono una sfida comune a tutto il mondo.' }],
    exercises: [{ prompt: '"Deve essere stanco" =', options: ['疲れているに違いない', '疲れているに違う', '疲れて違いない'], answer: '疲れているに違いない', lang: 'ja' }]
  },
  {
    id: 'ni-yoru-to', level: 'N2', title: '〜によると (secondo…)',
    summary: 'Indicare la fonte di un\'informazione.',
    explanation: ['Fonte + によると + informazione + そうだ/らしい: 天気予報によると明日は雪だそうだ.'],
    examples: [{ es: '政府[せいふ] の 発表[はっぴょう] に よる と 、 景気[けいき] は 回復[かいふく]している 。', it: 'Secondo il governo, l\'economia si sta riprendendo.' }, { es: '人口[じんこう] が 減少[げんしょう]している 。', it: 'La popolazione sta diminuendo.' }],
    exercises: [{ prompt: '"Secondo la notizia" =', options: ['ニュースによると', 'ニュースによって', 'ニュースにとって'], answer: 'ニュースによると', lang: 'ja' }]
  },
  // ---------------- N1
  {
    id: 'zaru-wo-enai', level: 'N1', title: '〜ざるを得ない (non poter fare a meno di)',
    summary: 'Costrizione morale o di fatto (registro scritto).',
    explanation: ['Forma -ない senza ない + ざるを得ない: 行かざるを得ない (non posso non andare). Eccezione: する → せざるを得ない.'],
    examples: [{ es: '上司[じょうし] の 命令[めいれい] なら 、 従[したが]わ ざるを得[え]ない 。', it: 'Se è un ordine del superiore, non posso che obbedire.' }, { es: '規則[きそく] に 従[したが]って ください 。', it: 'Seguite le regole.' }],
    exercises: [{ prompt: 'する + ざるを得ない =', options: ['せざるを得ない', 'しざるを得ない', 'すざるを得ない'], answer: 'せざるを得ない', lang: 'ja' }]
  },
  {
    id: 'yogi-naku', level: 'N1', title: '〜を余儀なくされる (essere costretti a)',
    summary: 'Costrizione dovuta a circostanze esterne.',
    explanation: ['Nome d\'azione + を余儀なくされる: 中止を余儀なくされた (è stato necessario annullare). Registro formale, tipico delle notizie.'],
    examples: [{ es: '台風[たいふう] の ため 、 試合[しあい] は 中止[ちゅうし] を 余儀[よぎ]なくされた 。', it: 'A causa del tifone la partita è stata necessariamente annullata.' }, { es: '雨[あめ] で 花火[はなび] 大会[たいかい] が 中止[ちゅうし] に なった 。', it: 'Lo spettacolo pirotecnico è stato annullato per la pioggia.' }],
    exercises: [{ prompt: '"Sono stati costretti a trasferirsi" =', options: ['移転を余儀なくされた', '移転を余儀なくした', '移転に余儀なくされた'], answer: '移転を余儀なくされた', lang: 'ja' }]
  },
  {
    id: 'kanyouku', level: 'N1', title: 'Espressioni idiomatiche e yojijukugo',
    summary: 'Modi di dire (慣用句) e composti di quattro kanji (四字熟語).',
    explanation: ['Molti modi di dire usano parti del corpo o animali: 腑に落ちない (non convincere, lett. "non scendere nelle viscere"). I 四字熟語 sono composti di quattro kanji con un significato fisso: 一石二鳥 (due piccioni con una fava).'],
    examples: [{ es: '彼[かれ] の 説明[せつめい] は どうも 腑[ふ]に落[お]ちない 。', it: 'La sua spiegazione non mi convince affatto.' }, { es: '自転車[じてんしゃ] 通勤[つうきん] は 健康[けんこう] に も 環境[かんきょう] に も いい 、 一石二鳥[いっせきにちょう] だ 。', it: 'Andare al lavoro in bici fa bene alla salute e all\'ambiente: due piccioni con una fava.' }],
    exercises: [{ prompt: '"一石二鳥" significa…', options: ['prendere due piccioni con una fava', 'un sasso e due uccelli in gabbia', 'avere fortuna al gioco'], answer: 'prendere due piccioni con una fava', lang: 'it' }]
  }
];
