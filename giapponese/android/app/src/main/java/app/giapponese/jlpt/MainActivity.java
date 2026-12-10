package app.giapponese.jlpt;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.graphics.Color;
import android.os.Build;
import android.os.Bundle;
import android.speech.tts.TextToSpeech;
import android.util.Log;
import android.webkit.ConsoleMessage;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.view.WindowInsets;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.window.OnBackInvokedCallback;
import android.window.OnBackInvokedDispatcher;
import android.widget.Toast;

import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;

/**
 * Guscio nativo dell'app "Giapponese N5–N1".
 *
 * - Serve l'app web inclusa negli asset (cartella www) da un'origine https locale
 *   (https://appassets.androidplatform.net/), così IndexedDB e i moduli ES funzionano offline.
 * - Espone al JavaScript il ponte "AndroidBridge": sintesi vocale giapponese, copia di sicurezza
 *   atomica dei progressi in memoria interna, esportazione/importazione backup, autodiagnosi.
 * - Nessuna libreria esterna: solo API del framework Android.
 */
public class MainActivity extends Activity {
    private static final String TAG = "Giapponese";
    private static final String SELFTEST_TAG = "GIAPPONESE_SELFTEST";
    private static final String HOST = "appassets.androidplatform.net";
    private static final String START_URL = "https://" + HOST + "/index.html";
    private static final int REQ_EXPORT = 41;
    private static final int REQ_IMPORT = 42;
    private static final Map<String, String> MIME = new HashMap<>();

    static {
        MIME.put("html", "text/html");
        MIME.put("js", "text/javascript");
        MIME.put("mjs", "text/javascript");
        MIME.put("css", "text/css");
        MIME.put("json", "application/json");
        MIME.put("svg", "image/svg+xml");
        MIME.put("png", "image/png");
        MIME.put("woff2", "font/woff2");
    }

    private WebView web;
    private TextToSpeech tts;
    private volatile boolean ttsReady = false;
    private String pendingExport;

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        web = new WebView(this);
        // Da Android 15 (targetSdk >= 35) le app sono sempre a tutto schermo: il contenitore
        // applica i margini delle barre di sistema e della tastiera, così l'interfaccia non finisce sotto.
        FrameLayout root = new FrameLayout(this);
        boolean night = (getResources().getConfiguration().uiMode & android.content.res.Configuration.UI_MODE_NIGHT_MASK) == android.content.res.Configuration.UI_MODE_NIGHT_YES;
        root.setBackgroundColor(night ? Color.parseColor("#141311") : Color.parseColor("#FAF8F5"));
        root.addView(web, new FrameLayout.LayoutParams(FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT));
        root.setOnApplyWindowInsetsListener((v, insets) -> {
            int l, t, rr, b;
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                android.graphics.Insets in = insets.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                l = in.left; t = in.top; rr = in.right; b = in.bottom;
            } else {
                l = insets.getSystemWindowInsetLeft(); t = insets.getSystemWindowInsetTop();
                rr = insets.getSystemWindowInsetRight(); b = insets.getSystemWindowInsetBottom();
            }
            v.setPadding(l, t, rr, b);
            // consumati qui: la WebView non deve applicare di nuovo gli stessi margini
            return Build.VERSION.SDK_INT >= Build.VERSION_CODES.R ? WindowInsets.CONSUMED : insets.consumeSystemWindowInsets();
        });
        setContentView(root);
        registerBack();

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setMediaPlaybackRequiresUserGesture(true);
        s.setSupportMultipleWindows(false);

        web.addJavascriptInterface(new Bridge(), "AndroidBridge");
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onConsoleMessage(ConsoleMessage m) {
                Log.d(TAG, "console: " + m.message() + " (" + m.sourceId() + ":" + m.lineNumber() + ")");
                return true;
            }
        });
        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                Uri u = request.getUrl();
                if (!HOST.equals(u.getHost())) return null; // rete normale (es. API AI facoltativa)
                String path = u.getPath();
                if (path == null || path.equals("/") || path.isEmpty()) path = "/index.html";
                if (path.contains("..")) return notFound();
                try {
                    InputStream in = getAssets().open("www" + path);
                    String ext = path.substring(path.lastIndexOf('.') + 1).toLowerCase(Locale.ROOT);
                    String mime = MIME.containsKey(ext) ? MIME.get(ext) : "application/octet-stream";
                    WebResourceResponse r = new WebResourceResponse(mime, "UTF-8", in);
                    Map<String, String> headers = new HashMap<>();
                    headers.put("Cache-Control", "no-cache");
                    r.setResponseHeaders(headers);
                    return r;
                } catch (IOException e) {
                    return notFound();
                }
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri u = request.getUrl();
                if (HOST.equals(u.getHost())) return false;
                // link esterni (es. DLE) nel browser di sistema
                try {
                    startActivity(new Intent(Intent.ACTION_VIEW, u));
                } catch (Exception e) {
                    Toast.makeText(MainActivity.this, "Impossibile aprire il link", Toast.LENGTH_SHORT).show();
                }
                return true;
            }
        });

        tts = new TextToSpeech(this, status -> {
            if (status == TextToSpeech.SUCCESS) {
                int r = tts.setLanguage(new Locale("ja", "JP"));
                ttsReady = r != TextToSpeech.LANG_MISSING_DATA && r != TextToSpeech.LANG_NOT_SUPPORTED;
                Log.i(TAG, "TTS pronto: " + ttsReady);
            } else {
                Log.w(TAG, "TTS non disponibile: " + status);
            }
        });

        boolean selftest = getIntent() != null && getIntent().getBooleanExtra("selftest", false);
        if (savedInstanceState != null) web.restoreState(savedInstanceState);
        else web.loadUrl(selftest ? START_URL + "#/selftest" : START_URL);
    }

    private static WebResourceResponse notFound() {
        WebResourceResponse r = new WebResourceResponse("text/plain", "UTF-8", new java.io.ByteArrayInputStream(new byte[0]));
        r.setStatusCodeAndReasonPhrase(404, "Not Found");
        return r;
    }

    @Override
    protected void onSaveInstanceState(Bundle outState) {
        super.onSaveInstanceState(outState);
        web.saveState(outState);
    }

    @Override
    protected void onPause() {
        super.onPause();
        // salva subito i progressi quando l'app va in background
        web.evaluateJavascript("window.__ctx && window.__ctx.storage && window.__ctx.storage.flush()", null);
    }

    /** Tasto/gesto "indietro": prima chiede all'app web (chiude popup o torna alla schermata precedente). */
    private void handleBack(Runnable fallback) {
        web.evaluateJavascript("(window.__onAndroidBack && window.__onAndroidBack()) ? 'handled' : 'no'", value -> {
            if (value == null || !value.contains("handled")) fallback.run();
        });
    }

    private void registerBack() {
        // Android 13+ (e obbligatorio per targetSdk >= 36): OnBackInvokedCallback al posto di onBackPressed
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            OnBackInvokedCallback cb = () -> handleBack(this::finish);
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(OnBackInvokedDispatcher.PRIORITY_DEFAULT, cb);
        }
    }

    @SuppressWarnings("deprecation")
    @Override
    public void onBackPressed() {
        // usato solo fino ad Android 12
        handleBack(MainActivity.super::onBackPressed);
    }

    @Override
    protected void onDestroy() {
        if (tts != null) {
            tts.stop();
            tts.shutdown();
        }
        if (web != null) web.destroy();
        super.onDestroy();
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (resultCode != RESULT_OK || data == null || data.getData() == null) return;
        Uri uri = data.getData();
        if (requestCode == REQ_EXPORT && pendingExport != null) {
            try (OutputStream out = getContentResolver().openOutputStream(uri, "wt")) {
                if (out == null) throw new IOException("stream nullo");
                out.write(pendingExport.getBytes(StandardCharsets.UTF_8));
                Toast.makeText(this, "Backup salvato", Toast.LENGTH_SHORT).show();
            } catch (IOException e) {
                Toast.makeText(this, "Errore nel salvataggio del backup", Toast.LENGTH_LONG).show();
            } finally {
                pendingExport = null;
            }
        } else if (requestCode == REQ_IMPORT) {
            try (InputStream in = getContentResolver().openInputStream(uri)) {
                if (in == null) throw new IOException("stream nullo");
                String text = readAll(in);
                web.evaluateJavascript("window.__onNativeImport(" + JSONObject.quote(text) + ")", null);
            } catch (IOException e) {
                Toast.makeText(this, "Impossibile leggere il file", Toast.LENGTH_LONG).show();
            }
        }
    }

    private static String readAll(InputStream in) throws IOException {
        ByteArrayOutputStream bos = new ByteArrayOutputStream();
        byte[] buf = new byte[8192];
        int n;
        while ((n = in.read(buf)) > 0) bos.write(buf, 0, n);
        return new String(bos.toByteArray(), StandardCharsets.UTF_8);
    }

    private File snapshotFile() {
        return new File(getFilesDir(), "progress.json");
    }

    /** Metodi chiamabili dal JavaScript. Tutti i dati restano sul dispositivo. */
    private class Bridge {
        @JavascriptInterface
        public void speak(String text, double rate, String lang) {
            if (tts == null || text == null) return;
            String[] parts = (lang == null ? "ja-JP" : lang).split("-");
            tts.setLanguage(new Locale(parts[0], parts.length > 1 ? parts[1] : ""));
            tts.setSpeechRate((float) Math.max(0.3, Math.min(1.5, rate)));
            tts.speak(text, TextToSpeech.QUEUE_FLUSH, null, "giapponese");
        }

        @JavascriptInterface
        public boolean isTtsReady() {
            return ttsReady;
        }

        /** Scrittura atomica: file temporaneo + rinomina, con copia della versione precedente. */
        @JavascriptInterface
        public synchronized boolean saveSnapshot(String json) {
            File target = snapshotFile();
            File tmp = new File(getFilesDir(), "progress.json.tmp");
            File prev = new File(getFilesDir(), "progress.prev.json");
            try (FileOutputStream out = new FileOutputStream(tmp)) {
                out.write(json.getBytes(StandardCharsets.UTF_8));
                out.getFD().sync();
            } catch (IOException e) {
                Log.e(TAG, "saveSnapshot", e);
                return false;
            }
            if (target.exists()) {
                //noinspection ResultOfMethodCallIgnored
                prev.delete();
                //noinspection ResultOfMethodCallIgnored
                target.renameTo(prev);
            }
            return tmp.renameTo(target);
        }

        @JavascriptInterface
        public String loadSnapshot() {
            for (File f : new File[]{snapshotFile(), new File(getFilesDir(), "progress.prev.json")}) {
                if (!f.exists()) continue;
                try (InputStream in = new java.io.FileInputStream(f)) {
                    String s = readAll(in);
                    new JSONObject(s); // valida il JSON prima di restituirlo
                    return s;
                } catch (Exception e) {
                    Log.w(TAG, "Copia di sicurezza non leggibile: " + f.getName());
                }
            }
            return null;
        }

        @JavascriptInterface
        public void exportBackup(String json, String name) {
            pendingExport = json;
            runOnUiThread(() -> {
                Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT);
                i.addCategory(Intent.CATEGORY_OPENABLE);
                i.setType("application/json");
                i.putExtra(Intent.EXTRA_TITLE, name);
                startActivityForResult(i, REQ_EXPORT);
            });
        }

        @JavascriptInterface
        public void importBackup() {
            runOnUiThread(() -> {
                Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT);
                i.addCategory(Intent.CATEGORY_OPENABLE);
                i.setType("*/*");
                startActivityForResult(i, REQ_IMPORT);
            });
        }

        @JavascriptInterface
        public void selfTestResult(String json) {
            try {
                JSONObject o = new JSONObject(json);
                Log.i(SELFTEST_TAG, "RESULT pass=" + o.optBoolean("pass") + " marker=" + o.optString("marker") + " prev=" + o.optString("prevMarker", "none"));
                org.json.JSONArray arr = o.optJSONArray("results");
                if (arr != null) {
                    for (int i = 0; i < arr.length(); i++) {
                        JSONObject r = arr.getJSONObject(i);
                        Log.i(SELFTEST_TAG, (r.optBoolean("ok") ? "OK   " : "FAIL ") + r.optString("name") + " — " + r.optString("detail"));
                    }
                }
            } catch (Exception e) {
                Log.e(SELFTEST_TAG, "RESULT pass=false parse-error " + e.getMessage());
            }
        }

        @JavascriptInterface
        public void log(String msg) {
            Log.i(TAG, msg);
        }
    }
}
