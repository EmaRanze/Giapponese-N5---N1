// Elementi sub-lessicali del giapponese: sistemi di scrittura e fenomeni di pronuncia ("grafemi"),
// kanji (al posto delle radici delle lingue europee) e prefissi/suffissi.
// Contenuti originali. Pronuncia di riferimento: giapponese standard (標準語).
import fs from 'node:fs';
import path from 'node:path';

export const graphemes = [
  { id: 'hiragana', label: 'ひらがな hiragana', ipa: '46 segni di base', level: 'N5', meaning: 'Sillabario per parole giapponesi e desinenze', explain: 'Ogni segno vale una mora (a, ka, shi…). Si usa per le parole native senza kanji, per le particelle (は, を, に…) e per le desinenze dei verbi e degli aggettivi (okurigana): 食べる = 食 + べる.', examples: ['あさ', 'さかな', 'これ', 'です'] },
  { id: 'katakana', label: 'カタカナ katakana', ipa: '46 segni di base', level: 'N5', meaning: 'Sillabario per parole straniere', explain: 'Stessi suoni dell\'hiragana, forme più squadrate. Si usa per prestiti (テレビ, コーヒー), nomi stranieri (イタリア, マリオ), onomatopee ed enfasi. Le vocali lunghe si scrivono con ー.', examples: ['テレビ', 'コーヒー', 'パン', 'イタリア'] },
  { id: 'kanji', label: '漢字 kanji', ipa: 'letture on e kun', level: 'N5', meaning: 'Caratteri di origine cinese', explain: 'Ogni kanji ha un significato e di solito più letture: on (di origine cinese, spesso nei composti: 学生 がくせい) e kun (giapponese, spesso da solo o con okurigana: 学ぶ まなぶ). I furigana sopra i kanji ne indicano la lettura.', examples: ['日本', '学生', '水', '山'] },
  { id: 'okurigana', label: '送り仮名 okurigana', ipa: '—', level: 'N5', meaning: 'Hiragana dopo il kanji', explain: 'La parte in hiragana che segue il kanji in verbi e aggettivi e che cambia con la coniugazione: 高い → 高くない, 食べる → 食べます.', examples: ['食べる', '高い', '行きます', '新しい'] },
  { id: 'dakuten', label: '濁点 dakuten ゛', ipa: '[g z d b]', level: 'N5', meaning: 'Consonante sonora', explain: 'I due trattini ゛ rendono sonora la consonante: か ka → が ga, さ sa → ざ za, た ta → だ da, は ha → ば ba. Cambiano il significato: かき (cachi) ≠ かぎ (chiave).', examples: ['がっこう', 'ご飯', 'でんわ', 'ばんごう'] },
  { id: 'handakuten', label: '半濁点 handakuten ゜', ipa: '[p]', level: 'N5', meaning: 'Suono p', explain: 'Il cerchietto ゜ si mette solo sulla riga は: は ha → ぱ pa, ひ → ぴ, ふ → ぷ, へ → ぺ, ほ → ぽ. Compare spesso dopo ん o っ: さんぽ, いっぱい.', examples: ['パン', 'さんぽ', 'えんぴつ', 'じゅっぷん'] },
  { id: 'youon', label: '拗音 yōon (ゃ ゅ ょ piccoli)', ipa: '[kja] [ʃo] …', level: 'N5', meaning: 'Sillabe contratte', explain: 'Una kana della colonna i (き, し, ち, に, ひ, み, り e sonore) seguita da ゃ, ゅ, ょ piccoli forma una sola mora: きゃ kya, しょ sho, ちゅ chu. Con ゃゅょ grandi le more sono due: きや ki-ya.', examples: ['きょう', 'しゃしん', 'でんしゃ', 'りょこう'] },
  { id: 'sokuon', label: '促音 sokuon (っ piccolo)', ipa: 'consonante doppia', level: 'N5', meaning: 'Pausa e raddoppio', explain: 'La っ piccola non si legge: indica una breve pausa e il raddoppio della consonante seguente. Conta come una mora: がっこう ga-k-kō. In romaji si raddoppia la consonante (gakkō, kitte); davanti a ch si scrive t (matcha).', examples: ['がっこう', 'きって', 'ざっし', 'ちょっと'] },
  { id: 'chouon', label: '長音 chōon (vocali lunghe)', ipa: '[aː iː ɯː eː oː]', level: 'N5', meaning: 'Vocali di due more', explain: 'Una vocale lunga dura il doppio e cambia il significato: おばさん (zia) ≠ おばあさん (nonna). In hiragana: ああ, いい, うう, ええ/えい, おう/おお (せんせい = sensē, こうこう = kōkō). In katakana con il trattino ー (コーヒー).', examples: ['せんせい', 'こうえん', 'おおきい', 'コーヒー'] },
  { id: 'n', label: 'ん (n)', ipa: '[n m ŋ ɴ]', level: 'N5', meaning: 'Nasale finale', explain: 'ん è una mora a sé. Il suono si adatta a ciò che segue: m davanti a b, m, p (しんぶん shimbun), ng davanti a k, g (ぎんこう). Davanti a vocale si scrive n\' in romaji: きんえん kin\'en. Quando scrivi in romaji, usa nn se segue una vocale.', examples: ['ほん', 'しんぶん', 'ぎんこう', 'でんわ'] },
  { id: 'particelle', label: 'particelle は, を, へ', ipa: '[wa] [o] [e]', level: 'N5', meaning: 'Scrittura storica', explain: 'Come particelle, は si legge wa, を si legge o, へ si legge e, ma si scrivono sempre così: 私は (watashi wa), 本を (hon o), 日本へ (Nihon e). Anche こんにちは e こんばんは finiscono con は letto wa.', examples: ['は', 'を', 'へ', 'こんにちは'] },
  { id: 'devoicing', label: 'vocali sorde (i, u)', ipa: '[i̥ ɯ̥]', level: 'N5', meaning: 'Vocali che quasi spariscono', explain: 'Nel giapponese standard le vocali i e u tra consonanti sorde o a fine frase dopo consonante sorda si sentono appena: です ≈ "des", します ≈ "shimas", ちかてつ ≈ "chikatets(u)".', examples: ['です', 'ます', 'すき', 'ひと'] },
  { id: 'r', label: 'riga ら (r giapponese)', ipa: '[ɾ]', level: 'N5', meaning: 'Un solo tocco', explain: 'La r giapponese è un tocco rapido della lingua dietro i denti superiori, a metà tra r e l. Non è mai vibrata come la r italiana di "terra".', examples: ['りんご', 'れんしゅう', 'ろく', 'くるま'] },
  { id: 'fu', label: 'ふ (fu) e つ (tsu)', ipa: '[ɸɯ] [tsɯ]', level: 'N5', meaning: 'Suoni senza equivalente italiano', explain: 'ふ si pronuncia soffiando tra le labbra, senza toccare i denti (non è la f italiana). つ è "tsu" in un solo colpo, come in "zitto" ma sordo.', examples: ['ふゆ', 'ふたつ', 'つくえ', 'なつ'] }
];

// I kanji del corso sono letti da kanji.txt (schede originali)
const here = path.dirname(new URL(import.meta.url).pathname);
export const roots = fs.readFileSync(path.join(here, 'kanji.txt'), 'utf8').split('\n')
  .filter((l) => l.trim() && !l.startsWith('#'))
  .map((l) => {
    const [id, level, meaning, on, kun] = l.split('|').map((x) => x.trim());
    return { id, level, meaning, on: on || '', kun: kun || '', explain: `Lettura on: ${on || '—'} · lettura kun: ${kun || '—'}` };
  });

export const affixes = [
  { id: 'o-', label: 'お〜 (o-)', kind: 'prefisso', meaning: 'prefisso di cortesia', level: 'N5', explain: 'Rende più cortese o gentile una parola di origine giapponese: お茶, お金, お名前. Alcune parole lo hanno quasi sempre (お茶, お腹).' },
  { id: 'go-', label: 'ご〜 (go-)', kind: 'prefisso', meaning: 'prefisso di cortesia (parole sino-giapponesi)', level: 'N5', explain: 'Come お〜 ma per parole di origine cinese: ご家族, ご飯, ご住所.' },
  { id: 'fu-', label: '不〜 (fu-)', kind: 'prefisso', meaning: 'non; negazione', level: 'N4', explain: 'Nega il significato: 便利 (comodo) → 不便 (scomodo), 可能 → 不可能 (impossibile).' },
  { id: 'sai-', label: '再〜 (sai-)', kind: 'prefisso', meaning: 'di nuovo; ri-', level: 'N2', explain: 'Ripetizione: 再利用 (riutilizzo), 再開 (ripresa), 再来週 (fra due settimane).' },
  { id: '-san', label: '〜さん (-san)', kind: 'suffisso', meaning: 'signor/signora (cortesia)', level: 'N5', explain: 'Si aggiunge al nome o al cognome degli altri, mai al proprio: 田中さん. Anche in お父さん, お母さん.' },
  { id: '-jin', label: '〜人 (-jin)', kind: 'suffisso', meaning: 'persona di (nazionalità)', level: 'N5', explain: 'Paese + 人 = abitante: 日本人, イタリア人, 外国人.' },
  { id: '-go', label: '〜語 (-go)', kind: 'suffisso', meaning: 'lingua', level: 'N5', explain: 'Paese + 語 = lingua: 日本語, イタリア語, 英語 (inglese).' },
  { id: '-ji', label: '〜時 (-ji)', kind: 'suffisso', meaning: 'ora (contatore)', level: 'N5', explain: 'Numero + 時 = ora: 一時, 四時 (よじ), 七時 (しちじ), 九時 (くじ).' },
  { id: '-fun', label: '〜分 (-fun/-pun)', kind: 'suffisso', meaning: 'minuti (contatore)', level: 'N5', explain: 'Numero + 分: ふん o ぷん secondo il numero: 一分 (いっぷん), 二分 (にふん), 三分 (さんぷん), 十分 (じゅっぷん).' },
  { id: '-en', label: '〜円 (-en)', kind: 'suffisso', meaning: 'yen (contatore)', level: 'N5', explain: 'Numero + 円: 百円, 五百円, 千円.' },
  { id: '-tsu', label: '〜つ (-tsu)', kind: 'suffisso', meaning: 'contatore generico di oggetti', level: 'N5', explain: 'Numerali giapponesi da 1 a 9: ひとつ, ふたつ, みっつ, よっつ, いつつ, むっつ, ななつ, やっつ, ここのつ; 10 = とお.' },
  { id: '-youbi', label: '〜曜日 (-yōbi)', kind: 'suffisso', meaning: 'giorno della settimana', level: 'N5', explain: 'I giorni prendono il nome dagli elementi: 月 luna, 火 fuoco, 水 acqua, 木 legno, 金 metallo, 土 terra, 日 sole.' },
  { id: '-ya', label: '〜屋 (-ya)', kind: 'suffisso', meaning: 'negozio di', level: 'N5', explain: 'Merce + 屋 = negozio: 本屋 (libreria), パン屋 (panetteria), 花屋 (fioraio).' },
  { id: '-sha', label: '〜者 (-sha)', kind: 'suffisso', meaning: 'persona che (fa)', level: 'N4', explain: 'Attività + 者 = persona: 医者 (medico), 学者 (studioso), 記者 (giornalista).' }
];
