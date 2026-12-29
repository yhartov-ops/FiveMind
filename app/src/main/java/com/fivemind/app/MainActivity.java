package com.fivemind.app;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.graphics.Color;
import android.media.AudioManager;
import android.net.Uri;
import android.os.Bundle;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.view.View;
import android.webkit.JavascriptInterface;
import android.webkit.WebSettings;
import android.webkit.WebView;

import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

/** מעטפת דקה: כל המשחק נמצא ב-assets/www ועובד בלי אינטרנט. */
public class MainActivity extends Activity {
    private static final int SAVE = 1, OPEN = 2, MAX = 20_000_000;
    private WebView web;
    private String pending;

    @SuppressLint({"SetJavaScriptEnabled", "JavascriptInterface"})
    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        setVolumeControlStream(AudioManager.STREAM_MUSIC);
        web = new WebView(this);
        web.setBackgroundColor(Color.rgb(27, 23, 56));
        web.setVerticalScrollBarEnabled(false);
        web.setOverScrollMode(WebView.OVER_SCROLL_NEVER);
        web.setHapticFeedbackEnabled(false);
        web.setOnLongClickListener(v -> true);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setTextZoom(100);
        s.setMediaPlaybackRequiresUserGesture(false);
        web.addJavascriptInterface(new Bridge(), "Android");
        setContentView(web);
        web.loadUrl("file:///android_asset/www/index.html");
    }

    @Override
    public void onBackPressed() {
        web.evaluateJavascript("window.onBack ? onBack() : false", r -> {
            if (!"true".equals(r)) finish();
        });
    }

    @Override
    protected void onPause() {
        web.evaluateJavascript("window.keep && keep()", null);
        web.onPause();
        super.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        web.onResume();
    }

    @Override
    protected void onDestroy() {
        web.destroy();
        super.onDestroy();
    }

    private void start(Intent i, int code) {
        try {
            startActivityForResult(i, code);
        } catch (Exception e) {
            if (code == SAVE) js("onSaved(false)");
        }
    }

    private void js(String code) {
        web.evaluateJavascript(code, null);
    }

    @Override
    protected void onActivityResult(int code, int result, Intent data) {
        super.onActivityResult(code, result, data);
        Uri uri = result == RESULT_OK && data != null ? data.getData() : null;
        if (uri == null) return;
        if (code == SAVE) {
            boolean ok = false;
            String text = pending;
            pending = null;
            if (text != null) {
                try (OutputStream out = getContentResolver().openOutputStream(uri, "wt")) {
                    out.write(text.getBytes(StandardCharsets.UTF_8));
                    ok = true;
                } catch (Exception e) {
                    ok = false;
                }
            }
            js("onSaved(" + ok + ")");
        } else if (code == OPEN) {
            String text = "";
            try (InputStream in = getContentResolver().openInputStream(uri)) {
                ByteArrayOutputStream buf = new ByteArrayOutputStream();
                byte[] b = new byte[16384];
                int n;
                while ((n = in.read(b)) > 0 && buf.size() < MAX) buf.write(b, 0, n);
                text = new String(buf.toByteArray(), StandardCharsets.UTF_8);
            } catch (Exception e) {
                text = "";
            }
            js("onRestore(" + JSONObject.quote(text) + ")");
        }
    }

    private class Bridge {
        /** גיבוי: המשתמש בוחר לאן לשמור. */
        @JavascriptInterface
        public void saveFile(String name, String text) {
            runOnUiThread(() -> {
                pending = text;
                start(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("application/json").putExtra(Intent.EXTRA_TITLE, name), SAVE);
            });
        }

        /** שחזור: סוג פתוח, כי חלק ממנהלי הקבצים לא מזהים json. */
        @JavascriptInterface
        public void openFile() {
            runOnUiThread(() -> start(new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*"), OPEN));
        }

        /** צבע הפסים של המערכת לפי ערכת הצבעים. */
        @JavascriptInterface
        public void bar(String color, boolean light) {
            runOnUiThread(() -> {
                int c = Color.parseColor(color);
                getWindow().setStatusBarColor(c);
                getWindow().setNavigationBarColor(c);
                web.setBackgroundColor(c);
                getWindow().getDecorView().setSystemUiVisibility(light ? View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR : 0);
            });
        }


        @JavascriptInterface
        public void vibrate(int ms) {
            Vibrator v = (Vibrator) getSystemService(Context.VIBRATOR_SERVICE);
            if (v != null && v.hasVibrator()) v.vibrate(VibrationEffect.createOneShot(Math.max(1, Math.min(ms, 200)), 90));
        }

        @JavascriptInterface
        public String version() {
            try {
                return getPackageManager().getPackageInfo(getPackageName(), 0).versionName;
            } catch (Exception e) {
                return "";
            }
        }
    }
}
