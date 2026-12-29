package io.github.theoneabovell.semsix;

import android.app.Activity;
import android.app.NotificationManager;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.Window;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

/** Shows the bundled web app and handles saving and picking files for it. */
public class MainActivity extends Activity {
    private static final int SAVE = 1;
    private static final int PICK = 2;

    private WebView web;
    private String pendingContent;
    private String pendingMime;
    private ValueCallback<Uri[]> fileCallback;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        web = new WebView(this);
        web.setBackgroundColor(Color.rgb(11, 13, 18));
        setContentView(web);

        WebSettings settings = web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);

        web.addJavascriptInterface(new Bridge(), "AndroidApp");
        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri url = request.getUrl();
                if ("file".equals(url.getScheme())) return false;
                open(new Intent(Intent.ACTION_VIEW, url));
                return true;
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback, FileChooserParams params) {
                if (fileCallback != null) fileCallback.onReceiveValue(null);
                fileCallback = callback;
                Intent intent = new Intent(Intent.ACTION_GET_CONTENT);
                intent.addCategory(Intent.CATEGORY_OPENABLE);
                intent.setType("*/*");
                startActivityForResult(intent, PICK);
                return true;
            }
        });

        if (state == null) web.loadUrl("file:///android_asset/index.html");
        else web.restoreState(state);
    }

    @Override
    protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        web.saveState(out);
    }

    private void open(Intent intent) {
        try {
            startActivity(intent);
        } catch (ActivityNotFoundException e) {
            Toast.makeText(this, "No app can open this", Toast.LENGTH_LONG).show();
        }
    }

    private class Bridge {
        /** Match the system bars to the theme chosen in the app. */
        @JavascriptInterface
        public void theme(final boolean dark) {
            runOnUiThread(() -> {
                Window window = getWindow();
                int colour = dark ? Color.rgb(11, 13, 18) : Color.rgb(243, 244, 247);
                window.setStatusBarColor(colour);
                window.setNavigationBarColor(colour);
                web.setBackgroundColor(colour);
                int flags = View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR;
                View view = window.getDecorView();
                view.setSystemUiVisibility(dark ? view.getSystemUiVisibility() & ~flags : view.getSystemUiVisibility() | flags);
            });
        }

        /** The classes and evenings to raise a notification for, as JSON. */
        @JavascriptInterface
        public void remind(final String plan) {
            Reminder.save(MainActivity.this, plan);
            if (plan.length() > 2) runOnUiThread(() -> askToNotify());
        }

        /** Marks given on notifications while the app was closed. */
        @JavascriptInterface
        public String marksWaiting() {
            return Reminder.waiting(MainActivity.this);
        }

        @JavascriptInterface
        public void marksSaved(final String keys) {
            Reminder.saved(MainActivity.this, keys);
        }

        @JavascriptInterface
        public void save(final String name, final String mime, final String content) {
            runOnUiThread(() -> {
                pendingContent = content;
                pendingMime = mime;
                Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT);
                intent.addCategory(Intent.CATEGORY_OPENABLE);
                intent.setType(mime);
                intent.putExtra(Intent.EXTRA_TITLE, name);
                startActivityForResult(intent, SAVE);
            });
        }
    }

    /** The app lists whatever is unmarked, so its notifications can go. */
    @Override
    protected void onResume() {
        super.onResume();
        NotificationManager manager = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
        if (manager != null) manager.cancelAll();
    }

    /** Lets the page pick up marks given on a notification while it was away. */
    @Override
    public void onWindowFocusChanged(boolean focused) {
        super.onWindowFocusChanged(focused);
        if (focused && web != null) web.evaluateJavascript("window.dispatchEvent(new Event('appresume'))", null);
    }

    /** Asked once, when there is first something to remind about. */
    private void askToNotify() {
        if (Build.VERSION.SDK_INT < 33) return;
        if (checkSelfPermission("android.permission.POST_NOTIFICATIONS") == PackageManager.PERMISSION_GRANTED) return;
        SharedPreferences asked = getSharedPreferences("asked", MODE_PRIVATE);
        if (asked.getBoolean("notify", false)) return;
        asked.edit().putBoolean("notify", true).apply();
        requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"}, 1);
    }

    @Override
    protected void onActivityResult(int request, int result, Intent data) {
        Uri uri = result == RESULT_OK && data != null ? data.getData() : null;
        if (request == PICK && fileCallback != null) {
            fileCallback.onReceiveValue(uri == null ? null : new Uri[]{uri});
            fileCallback = null;
        } else if (request == SAVE && uri != null && pendingContent != null) {
            try (OutputStream out = getContentResolver().openOutputStream(uri)) {
                out.write(pendingContent.getBytes(StandardCharsets.UTF_8));
            } catch (Exception e) {
                Toast.makeText(this, "Could not save the file", Toast.LENGTH_LONG).show();
                return;
            }
            if ("text/calendar".equals(pendingMime)) {
                Intent view = new Intent(Intent.ACTION_VIEW);
                view.setDataAndType(uri, pendingMime);
                view.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                open(view);
            }
        }
    }

    @Override
    public void onBackPressed() {
        if (web.canGoBack()) web.goBack();
        else super.onBackPressed();
    }
}
