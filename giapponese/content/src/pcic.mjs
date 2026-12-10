// Temi del lessico (organizzazione editoriale per argomenti della vita quotidiana).
// Il JLPT non pubblica liste ufficiali di vocaboli, kanji o grammatica: temi e parole
// sono una scelta originale, coerente con i livelli N5–N1 e con le risorse indicate in meta.mjs.
// Il nome del file e dell'export ("pcic") resta per compatibilità con lo strumento di build.

export const pcic = {
  source: 'https://www.jlpt.jp/e/',
  consulted: '2026-12-09',
  name: 'Temi del lessico (N5–N1)',
  areas: [
    { id: 'persona', es: '自己紹介', it: 'Presentarsi e dati personali', group: 'tema' },
    { id: 'famiglia', es: '家族・友だち', it: 'Famiglia e amici', group: 'tema' },
    { id: 'casa', es: '家・住まい', it: 'Casa', group: 'tema' },
    { id: 'cibo', es: '食べ物・飲み物', it: 'Cibo e bevande', group: 'tema' },
    { id: 'acquisti', es: '買い物・服', it: 'Acquisti e vestiti', group: 'tema' },
    { id: 'quotidiano', es: '毎日の生活', it: 'Vita quotidiana', group: 'tema' },
    { id: 'citta', es: '町・場所', it: 'Città e luoghi', group: 'tema' },
    { id: 'viaggi', es: '交通・旅行', it: 'Trasporti e viaggi', group: 'tema' },
    { id: 'studio', es: '学校・勉強', it: 'Scuola e studio', group: 'tema' },
    { id: 'lavoro', es: '仕事', it: 'Lavoro', group: 'tema' },
    { id: 'tempolibero', es: '趣味・遊び', it: 'Tempo libero e hobby', group: 'tema' },
    { id: 'salute', es: '体・健康', it: 'Corpo e salute', group: 'tema' },
    { id: 'natura', es: '天気・季節・自然', it: 'Tempo atmosferico, stagioni e natura', group: 'tema' },
    { id: 'emozioni', es: '気持ち・意見', it: 'Emozioni e opinioni', group: 'tema' },
    { id: 'servizi', es: '役所・サービス', it: 'Uffici e servizi', group: 'tema' },
    { id: 'societa', es: '社会・ニュース', it: 'Società e notizie', group: 'tema' },
    { id: 'cultura', es: '日本の文化', it: 'Cultura giapponese', group: 'tema' },
    { id: 'saluti', es: 'あいさつ', it: 'Saluti ed espressioni di cortesia', group: 'gruppo' },
    { id: 'numeri', es: '数・助数詞', it: 'Numeri e contatori', group: 'gruppo' },
    { id: 'tempo', es: '時間・曜日', it: 'Ore, giorni e date', group: 'gruppo' },
    { id: 'colori', es: '色', it: 'Colori', group: 'gruppo' },
    { id: 'paesi', es: '国・言葉', it: 'Paesi e lingue', group: 'gruppo' },
    { id: 'posizione', es: '位置', it: 'Posizione nello spazio', group: 'gruppo' }
  ],
  // Temi attesi già a livello N5–N4: l'agente "Insegnante JLPT" ne verifica la copertura.
  requiredA1A2: ['persona', 'famiglia', 'casa', 'cibo', 'acquisti', 'quotidiano', 'citta', 'viaggi', 'studio', 'lavoro', 'tempolibero', 'salute', 'natura', 'emozioni', 'servizi', 'societa', 'cultura', 'saluti', 'numeri', 'tempo', 'colori', 'paesi', 'posizione'],
  lessonAreas: {
    'n5-1-1': ['saluti'], 'n5-1-2': ['persona'],
    'n5-2-1': ['numeri'], 'n5-2-2': ['tempo'],
    'n5-3-1': ['famiglia'], 'n5-3-2': ['famiglia', 'persona'],
    'n5-4-1': ['casa'], 'n5-4-2': ['casa', 'posizione'],
    'n5-5-1': ['cibo'], 'n5-5-2': ['cibo'],
    'n5-6-1': ['quotidiano'], 'n5-6-2': ['tempo', 'quotidiano'],
    'n5-7-1': ['citta'], 'n5-7-2': ['viaggi', 'acquisti'],
    'n5-8-1': ['studio'], 'n5-8-2': ['studio'],
    'n5-9-1': ['tempolibero'], 'n5-9-2': ['natura'],
    'n4-1-1': ['viaggi'], 'n4-1-2': ['viaggi'],
    'n4-2-1': ['acquisti'], 'n4-2-2': ['acquisti'],
    'n4-3-1': ['salute'], 'n4-3-2': ['salute'],
    'n4-4-1': ['tempolibero'], 'n4-4-2': ['tempolibero', 'famiglia'],
    'n4-5-1': ['lavoro'], 'n4-5-2': ['lavoro'],
    'n4-6-1': ['emozioni'], 'n4-6-2': ['emozioni'],
    'n4-7-1': ['casa', 'servizi'], 'n4-7-2': ['servizi'],
    'n4-8-1': ['cultura'], 'n4-8-2': ['cultura', 'tempo'],
    'n4-9-1': ['societa'], 'n4-9-2': ['societa', 'natura'],
    'n3-1-1': ['lavoro'], 'n3-1-2': ['emozioni'], 'n2-1-1': ['societa'], 'n1-1-1': ['societa', 'cultura']
  }
};
