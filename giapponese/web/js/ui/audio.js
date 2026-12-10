/**
 * Pronuncia: sintesi vocale giapponese.
 * - Su Android usa il motore TextToSpeech del sistema tramite il bridge nativo.
 * - Nel browser usa la Web Speech API (speechSynthesis) con voce ja-JP se disponibile.
 * Funziona offline se la voce giapponese è installata sul dispositivo.
 */
import { plain } from '../core/phonology.js';

let rate = 0.85;
let variant = 'ja';

export function configureAudio(settings) {
  rate = settings.ttsRate || 0.85;
  variant = 'ja';
}

function bridge() {
  return window.AndroidBridge && window.AndroidBridge.speak ? window.AndroidBridge : null;
}

export function audioAvailable() {
  if (bridge()) {
    try { return window.AndroidBridge.isTtsReady ? window.AndroidBridge.isTtsReady() : true; } catch { return false; }
  }
  return typeof speechSynthesis !== 'undefined';
}

function pickVoice() {
  if (typeof speechSynthesis === 'undefined') return null;
  const voices = speechSynthesis.getVoices();
  return voices.find((v) => v.lang === 'ja-JP') || voices.find((v) => v.lang && v.lang.startsWith('ja')) || null;
}

export function speak(text, { slow = false } = {}) {
  if (!text) return false;
  const clean = plain(String(text)).replace(/[—«»"]/g, ' ').trim() || String(text);
  const r = slow ? Math.max(0.5, rate - 0.25) : rate;
  const b = bridge();
  if (b) {
    try { b.speak(clean, r, 'ja-JP'); return true; } catch { return false; }
  }
  if (typeof speechSynthesis === 'undefined') return false;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(clean);
  u.lang = 'ja-JP';
  const v = pickVoice();
  if (v) u.voice = v;
  u.rate = r;
  speechSynthesis.speak(u);
  return true;
}
