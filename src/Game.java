package io.github.haruzakinatari.aetherfall;
import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import org.json.JSONObject;
import android.os.Build;
import android.view.DisplayCutout;
import android.view.View;
import android.view.Window;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.widget.FrameLayout;
import android.os.Bundle;
import android.webkit.WebView;
import android.webkit.WebViewClient;
public final class Game extends Activity {
    private WebView view;
    private String safeArea = "0,0,0,0";
    private boolean loaded;
    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        Window window = getWindow();
        if (Build.VERSION.SDK_INT >= 28) {
            WindowManager.LayoutParams params = window.getAttributes();
            params.layoutInDisplayCutoutMode = Build.VERSION.SDK_INT >= 30
                    ? WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_ALWAYS
                    : WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            window.setAttributes(params);
        }
        if (Build.VERSION.SDK_INT >= 30) window.setDecorFitsSystemWindows(false);
        if (Build.VERSION.SDK_INT >= 29) window.setNavigationBarContrastEnforced(false);
        window.setStatusBarColor(0);
        window.setNavigationBarColor(0);
        view = new WebView(this);
        view.setBackgroundColor(0xff101927);
        view.getSettings().setJavaScriptEnabled(true);
        view.getSettings().setDomStorageEnabled(true);
        view.getSettings().setAllowFileAccess(false);
        view.getSettings().setAllowContentAccess(false);
        view.getSettings().setBlockNetworkLoads(false);
        view.getSettings().setAllowFileAccessFromFileURLs(false);
        view.getSettings().setAllowUniversalAccessFromFileURLs(false);
        view.addJavascriptInterface(new BackupPicker(), "Backpack");
        view.setWebViewClient(new WebViewClient() {
            @Override public void onPageFinished(WebView v, String url) {
                loaded = true;
                updateControls();
            }
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest request) {
                Uri uri = request.getUrl();
                if (uri.toString().startsWith("file:///android_asset/") ||
                        ("https".equals(uri.getScheme()) && "0.peerjs.com".equals(uri.getHost()))) return null;
                return new WebResourceResponse("text/plain", "UTF-8", new ByteArrayInputStream(new byte[0]));
            }
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest request) { return true; }
            @Override public boolean shouldOverrideUrlLoading(WebView v, String url) { return true; }
        });
        FrameLayout frame = new FrameLayout(this);
        frame.addView(view);
        // Keep the entire surface for the world and cinematics. Only controls need insets.
        frame.setOnApplyWindowInsetsListener((root, insets) -> {
            int left = 0, top = 0, right = 0, bottom = 0;
            if (Build.VERSION.SDK_INT >= 30) {
                android.graphics.Insets pad = insets.getInsets(WindowInsets.Type.displayCutout()
                        | WindowInsets.Type.mandatorySystemGestures());
                left = pad.left; top = pad.top; right = pad.right; bottom = pad.bottom;
            } else if (Build.VERSION.SDK_INT >= 28) {
                DisplayCutout cutout = insets.getDisplayCutout();
                if (cutout != null) {
                    left = cutout.getSafeInsetLeft(); top = cutout.getSafeInsetTop();
                    right = cutout.getSafeInsetRight(); bottom = cutout.getSafeInsetBottom();
                }
                if (Build.VERSION.SDK_INT == 29) {
                    bottom = Math.max(bottom, insets.getMandatorySystemGestureInsets().bottom);
                }
            }
            String next = left + "," + top + "," + right + "," + bottom;
            if (!next.equals(safeArea)) {
                safeArea = next;
                updateControls();
            }
            return insets;
        });
        setContentView(frame);
        immersive();
        view.loadUrl("file:///android_asset/index.html");
    }
    private void updateControls() {
        if (loaded) view.evaluateJavascript("window.setSafeArea && setSafeArea(" + safeArea + ")", null);
    }
    private static final int READ = 41, WRITE = 42, LIMIT = 1500000;
    private byte[] pending;
    private boolean choosing;
    private final class BackupPicker {
        @JavascriptInterface public void chooseGoogle() {
            runOnUiThread(() -> {
                if (choosing) return;
                try {
                    choosing = true;
                    Intent pick = android.accounts.AccountManager.newChooseAccountIntent(
                        null, null, new String[]{"com.google"}, null, null, null, null);
                    startActivityForResult(pick, 43);
                } catch (RuntimeException unavailable) {
                    choosing = false;
                    view.evaluateJavascript("googleChoice(false)", null);
                }
            });
        }
        @JavascriptInterface public void write(String data) {
            runOnUiThread(() -> choose(data));
        }
        @JavascriptInterface public void copyInvite(String code) {
            if (code == null || !code.matches("[A-Z2-9]{10}")) return;
            runOnUiThread(() -> {
                android.content.ClipboardManager clip = getSystemService(android.content.ClipboardManager.class);
                clip.setPrimaryClip(android.content.ClipData.newPlainText("Aetherfall", code));
            });
        }
        @JavascriptInterface public void read() {
            runOnUiThread(() -> choose(null));
        }
    }
    private void choose(String data) {
        if (choosing) return;
        pending = data == null ? null : data.getBytes(StandardCharsets.UTF_8);
        if (pending != null && pending.length > LIMIT) {
            pending = null;
            view.evaluateJavascript("note('ไฟล์ใหญ่เกินไป')", null);
            return;
        }
        Intent pick = new Intent(data == null ? Intent.ACTION_OPEN_DOCUMENT : Intent.ACTION_CREATE_DOCUMENT);
        pick.addCategory(Intent.CATEGORY_OPENABLE);
        pick.setType(data == null ? "*/*" : "application/json");
        if (data != null) pick.putExtra(Intent.EXTRA_TITLE, "Aetherfall-" + System.currentTimeMillis() + ".json");
        try {
            choosing = true;
            startActivityForResult(pick, data == null ? READ : WRITE);
        } catch (RuntimeException failure) {
            choosing = false;
            pending = null;
            view.evaluateJavascript("note('เปิดแอปจัดการไฟล์ไม่ได้')", null);
        }
    }
    @Override protected void onActivityResult(int code, int result, Intent data) {
        super.onActivityResult(code, result, data);
        if (code == 43) {
            choosing = false;
            if (result == RESULT_OK && data != null)
                view.evaluateJavascript("googleChoice(true)", null);
            return;
        }
        if (code != WRITE && code != READ) return;
        byte[] outgoing = pending;
        pending = null;
        choosing = false;
        if (result != RESULT_OK || data == null || data.getData() == null) return;
        Uri uri = data.getData();
        if (!"content".equals(uri.getScheme())) return;
        new Thread(() -> {
            try {
                if (code == WRITE && outgoing != null) {
                    try (OutputStream stream = getContentResolver().openOutputStream(uri, "wt")) {
                        stream.write(outgoing);
                    }
                    postResult("note('ส่งออกเซฟแล้ว')");
                } else if (code == READ) {
                    try (InputStream stream = getContentResolver().openInputStream(uri)) {
                        ByteArrayOutputStream bytes = new ByteArrayOutputStream();
                        byte[] buf = new byte[8192];
                        int count;
                        while ((count = stream.read(buf)) != -1) {
                            if (bytes.size() + count > LIMIT) throw new java.io.IOException();
                            bytes.write(buf, 0, count);
                        }
                        postResult("importText(" + JSONObject.quote(bytes.toString("UTF-8")) + ")");
                    }
                } else throw new java.io.IOException();
            } catch (Exception failure) { postResult("note('ทำรายการไม่ได้ โปรดลองเลือกไฟล์อีกครั้ง')"); }
        }).start();
    }
    private void postResult(String js) {
        runOnUiThread(() -> { if (!isDestroyed()) view.evaluateJavascript(js, null); });
    }
    private void immersive() {
        if (Build.VERSION.SDK_INT >= 30) {
            WindowInsetsController controller = getWindow().getInsetsController();
            if (controller != null) {
                controller.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
                controller.hide(WindowInsets.Type.systemBars());
            }
        } else {
            getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
                | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                | View.SYSTEM_UI_FLAG_FULLSCREEN);
        }
    }
    @Override public void onWindowFocusChanged(boolean focused) {
        super.onWindowFocusChanged(focused);
        if (focused) immersive();
    }
    @Override public void onBackPressed() {
        view.loadUrl("javascript:gameBack()");
    }
    @Override protected void onPause() { view.onPause(); super.onPause(); }
    @Override protected void onResume() { super.onResume(); view.onResume(); immersive(); }
}
