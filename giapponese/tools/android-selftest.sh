#!/usr/bin/env bash
# Collaudo sull'emulatore/dispositivo Android collegato via adb.
# 1) installa l'APK  2) avvia l'autodiagnosi interna  3) riavvia il processo e verifica
#    che i dati salvati al primo avvio siano ancora presenti (persistenza tra riavvii).
set -uo pipefail
APK="${1:-android/app/build/outputs/apk/debug/app-debug.apk}"
PKG=app.giapponese.jlpt
mkdir -p reports

diagnostica () {
  echo "----- DIAGNOSTICA (logcat filtrato) -----"
  adb logcat -d > reports/android-logcat-completo.txt || true
  grep -E "Giapponese|GIAPPONESE|chromium|cr_|WebView|AndroidRuntime|FATAL|$PKG" reports/android-logcat-completo.txt | tail -120 || true
  echo "----- Processo dell'app -----"
  adb shell pidof "$PKG" || echo "processo NON in esecuzione"
  adb exec-out screencap -p > reports/android-screenshot.png || true
}

sblocca () {
  adb shell input keyevent KEYCODE_WAKEUP || true
  adb shell wm dismiss-keyguard || true
  adb shell input keyevent 82 || true
  adb shell settings put system screen_off_timeout 1800000 || true
}

run_selftest () {
  adb logcat -c || true
  sblocca
  adb shell am start -W -n "$PKG/.MainActivity" --ez selftest true
  for i in $(seq 1 120); do
    line=$(adb logcat -d -s GIAPPONESE_SELFTEST:I | grep "RESULT" | tail -1 || true)
    if [ -n "$line" ]; then RESULT="$line"; return 0; fi
    sleep 3
  done
  return 1
}

adb wait-for-device
adb shell 'while [ "$(getprop sys.boot_completed)" != "1" ]; do sleep 2; done'
adb install -r "$APK" || { echo "Installazione fallita"; exit 1; }

echo "== Avvio 1"
RESULT=""
if ! run_selftest; then echo "TIMEOUT: nessun risultato dall'autodiagnosi in 6 minuti"; diagnostica; exit 1; fi
echo "$RESULT"
adb logcat -d -s GIAPPONESE_SELFTEST:I > reports/android-selftest-run1.txt || true
cat reports/android-selftest-run1.txt
m1=$(echo "$RESULT" | sed -n 's/.*marker=\([^ ]*\).*/\1/p')
echo "$RESULT" | grep -q "pass=true" || { echo "Autodiagnosi fallita al primo avvio"; diagnostica; exit 1; }

echo "== Riavvio del processo"
adb shell am force-stop "$PKG"
sleep 3
RESULT=""
if ! run_selftest; then echo "TIMEOUT al secondo avvio"; diagnostica; exit 1; fi
echo "$RESULT"
adb logcat -d -s GIAPPONESE_SELFTEST:I > reports/android-selftest-run2.txt || true
echo "$RESULT" | grep -q "pass=true" || { echo "Autodiagnosi fallita al secondo avvio"; cat reports/android-selftest-run2.txt; diagnostica; exit 1; }
echo "$RESULT" | grep -q "prev=$m1" || { echo "Persistenza tra riavvii NON verificata (atteso prev=$m1)"; diagnostica; exit 1; }
adb exec-out screencap -p > reports/android-screenshot.png || true
echo "✅ Collaudo Android superato: autodiagnosi OK e progressi conservati dopo il riavvio."
