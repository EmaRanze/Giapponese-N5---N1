/**
 * Funzioni AI ONLINE (facoltative).
 *
 * Si attivano solo se l'utente inserisce una propria chiave API Anthropic nelle
 * Impostazioni. Tutto il resto dell'app funziona offline senza AI.
 * Ogni risposta AI viene mostrata con l'etichetta "Generato da AI — non verificato".
 */

const ENDPOINT = 'https://api.anthropic.com/v1/messages';

export function aiAvailable(settings) {
  return Boolean(settings && settings.aiEnabled && settings.aiKey && typeof navigator !== 'undefined' && navigator.onLine !== false);
}

async function call(settings, system, user, maxTokens = 600) {
  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-api-key': settings.aiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true'
    },
    body: JSON.stringify({
      model: settings.aiModel || 'claude-haiku-5-5',
      max_tokens: maxTokens,
      system,
      messages: [{ role: 'user', content: user }]
    })
  });
  if (!res.ok) {
    let detail = '';
    try { detail = (await res.json()).error?.message || ''; } catch { /* ignorato */ }
    throw new Error(`Errore AI (${res.status}) ${detail}`.trim());
  }
  const data = await res.json();
  return (data.content || []).filter((b) => b.type === 'text').map((b) => b.text).join('\n').trim();
}

const SYSTEM = `Sei un insegnante di giapponese per italofoni, preciso e conciso.
Rispondi in italiano. Usa il giapponese standard (標準語). Quando scrivi in giapponese aggiungi la lettura in kana tra parentesi dopo i kanji e il romaji (Hepburn) se il livello è N5 o N4.
Se non sei sicuro di una regola o di un significato, dillo esplicitamente invece di inventare.
Non presentare mai le tue risposte come ufficiali o verificate.`;

/** Spiega perché una risposta è sbagliata. */
export function explainError(settings, { prompt, question, answer, expected, level }) {
  const user = `Esercizio (${level || 'livello non indicato'}): ${prompt}
Domanda: ${question}
Risposta dello studente: ${answer}
Risposta attesa: ${expected}

Spiega in massimo 6 righe perché la risposta dello studente è sbagliata (o, se è comunque accettabile, dillo), indica la regola coinvolta e dai 2 esempi brevi in giapponese con lettura e traduzione.`;
  return call(settings, SYSTEM, user, 500);
}

/** Genera frasi d'esempio aggiuntive per una parola. */
export function moreExamples(settings, { word, meaning, level }) {
  const user = `Scrivi 3 frasi d'esempio semplici (livello ${level}) con la parola giapponese "${word}" (${meaning}).
Formato: una frase per riga, "giapponese (lettura in kana) — italiano". Niente altro.`;
  return call(settings, SYSTEM, user, 300);
}

/** Commenta un breve testo scritto (esercitazione facoltativa: il JLPT non ha una prova scritta). */
export function evaluateWriting(settings, { level, prompt, text, minWords, maxWords, criteria }) {
  const user = `Esercitazione di scrittura in giapponese, livello JLPT ${level} (non ufficiale). Consegna: ${prompt}
Lunghezza richiesta: ${minWords}-${maxWords} caratteri.
Criteri: ${criteria.join('; ')}.

Testo dello studente (tra <<< e >>>):
<<<
${text}
>>>

In massimo 12 righe: valuta il testo rispetto ai criteri e al livello ${level}, elenca gli errori principali con la correzione e dai un voto indicativo da 0 a 10. Non presentare il voto come ufficiale.`;
  return call(settings, SYSTEM, user, 700);
}

/** Genera un esercizio extra a partire da una lista di parole. */
export function generateExercise(settings, { words, level }) {
  const user = `Crea 3 frasi da completare (livello ${level}) usando queste parole: ${words.join(', ')}.
Formato per ogni riga: frase con ___ al posto della parola | soluzione | traduzione italiana. Niente altro.`;
  return call(settings, SYSTEM, user, 400);
}
