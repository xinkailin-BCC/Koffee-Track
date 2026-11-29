package app.koffeetrack.mobile;

import android.app.Activity;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.view.View;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;
import org.json.JSONObject;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

public class MainActivity extends Activity {
    private static final String ORIGIN = "https://app.koffeetrack.local/";
    private static final int CHOOSE_IMAGE = 101, EXPORT_BACKUP = 102, IMPORT_BACKUP = 103;
    private WebView web;
    private ValueCallback<Uri[]> fileCallback;
    private String pendingBackup;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().setStatusBarColor(Color.rgb(245,243,236));
        getWindow().setNavigationBarColor(Color.rgb(245,243,236));
        getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR);
        web = new WebView(this);
        web.setBackgroundColor(Color.rgb(245,243,236));
        web.getSettings().setJavaScriptEnabled(true);
        web.getSettings().setDomStorageEnabled(true);
        web.getSettings().setAllowFileAccess(false);
        web.getSettings().setAllowContentAccess(true);
        web.getSettings().setJavaScriptCanOpenWindowsAutomatically(false);
        web.getSettings().setSupportMultipleWindows(false);
        web.addJavascriptInterface(new Bridge(), "Native");
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                if ("https".equals(uri.getScheme()) && "app.koffeetrack.local".equals(uri.getHost())) return false;
                if ("https".equals(uri.getScheme())) {
                    try { startActivity(new Intent(Intent.ACTION_VIEW, uri)); }
                    catch (Exception e) { toast("No browser available to open this link"); }
                }
                return true;
            }
            @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                if ("data".equals(uri.getScheme()) && uri.toString().startsWith("data:image/")) return null;
                if (!"https".equals(uri.getScheme()) || !"app.koffeetrack.local".equals(uri.getHost())) return blocked();
                String path = uri.getPath();
                if (path == null || path.equals("/")) path = "/index.html";
                if (path.contains("..")) return blocked();
                String file = path.substring(1);
                String mime = file.endsWith(".js") ? "text/javascript" : file.endsWith(".css") ? "text/css" : file.endsWith(".svg") ? "image/svg+xml" : file.endsWith(".webp") ? "image/webp" : file.endsWith(".jpg") ? "image/jpeg" : "text/html";
                try { return new WebResourceResponse(mime, mime.startsWith("image/") ? null : "UTF-8", getAssets().open(file)); }
                catch (Exception ex) { return blocked(); }
            }
            private WebResourceResponse blocked() { return new WebResourceResponse("text/plain", "UTF-8", new java.io.ByteArrayInputStream(new byte[0])); }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> cb, FileChooserParams params) {
                if (fileCallback != null) fileCallback.onReceiveValue(null);
                fileCallback = cb;
                Intent intent = new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("image/*");
                try { startActivityForResult(intent, CHOOSE_IMAGE); return true; }
                catch (Exception ex) { fileCallback = null; cb.onReceiveValue(null); return false; }
            }
        });
        setContentView(web);
        web.loadUrl(ORIGIN + "index.html");
    }
    private final class Bridge {
        @JavascriptInterface public void keepAwake(boolean enabled) {
            runOnUiThread(() -> { if (enabled) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); });
        }
        @JavascriptInterface public void exportBackup(String json) {
            runOnUiThread(() -> {
                pendingBackup = json;
                Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("application/json").putExtra(Intent.EXTRA_TITLE, "KoffeeTrack-backup.json");
                try { startActivityForResult(i, EXPORT_BACKUP); } catch (Exception e) { pendingBackup = null; toast("Could not open the file picker"); }
            });
        }
        @JavascriptInterface public void importBackup() {
            runOnUiThread(() -> {
                Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("application/json");
                try { startActivityForResult(i, IMPORT_BACKUP); } catch (Exception e) { toast("Could not open the file picker"); }
            });
        }
    }
    private void toast(String text) { Toast.makeText(this, text, Toast.LENGTH_LONG).show(); }
    @Override protected void onActivityResult(int request, int result, Intent data) {
        super.onActivityResult(request, result, data);
        if (request == CHOOSE_IMAGE) {
            if (fileCallback != null) { fileCallback.onReceiveValue(result == RESULT_OK && data != null && data.getData() != null ? new Uri[]{data.getData()} : null); fileCallback = null; }
            return;
        }
        if (request == EXPORT_BACKUP) {
            if (result == RESULT_OK && data != null && data.getData() != null && pendingBackup != null) {
                try (OutputStream out = getContentResolver().openOutputStream(data.getData(), "wt")) {
                    if (out == null) throw new Exception();
                    out.write(pendingBackup.getBytes(StandardCharsets.UTF_8)); toast("Backup saved");
                } catch (Exception ex) { toast("Backup could not be saved"); }
            }
            pendingBackup = null; return;
        }
        if (request == IMPORT_BACKUP && result == RESULT_OK && data != null && data.getData() != null) {
            try (InputStream in = getContentResolver().openInputStream(data.getData()); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
                if (in == null) throw new Exception();
                byte[] buffer = new byte[8192]; int n; int size = 0;
                while ((n = in.read(buffer)) != -1) { size += n; if (size > 40 * 1024 * 1024) throw new Exception("Too large"); out.write(buffer, 0, n); }
                String json = new String(out.toByteArray(), StandardCharsets.UTF_8);
                web.evaluateJavascript("window.onBackupImported(" + JSONObject.quote(json) + ")", null);
            } catch (Exception ex) { toast("Backup could not be opened"); }
        }
    }
    @Override public void onBackPressed() { web.evaluateJavascript("window.appBack ? window.appBack() : false", result -> { if ("false".equals(result)) finish(); }); }
}
