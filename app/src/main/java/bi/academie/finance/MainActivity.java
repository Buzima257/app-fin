package bi.academie.finance;

import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.print.PrintAttributes;
import android.print.PrintDocumentAdapter;
import android.print.PrintManager;
import android.view.ViewGroup;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;

public class MainActivity extends Activity {
    private static final int BACKGROUND = 0xFF10243A;
    private static final int MAX_SHARE_CHARS = 200000;
    private WebView webView;

    @SuppressWarnings("deprecation")
    @Override public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        getWindow().setStatusBarColor(BACKGROUND);
        getWindow().setNavigationBarColor(Color.WHITE);

        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(BACKGROUND);
        // Android 15 (targetSdk 35) impose l'affichage bord à bord : on réserve la place des barres système et du clavier.
        root.setOnApplyWindowInsetsListener((v, insets) -> {
            v.setPadding(insets.getSystemWindowInsetLeft(), insets.getSystemWindowInsetTop(),
                         insets.getSystemWindowInsetRight(), insets.getSystemWindowInsetBottom());
            return insets;
        });

        webView = new WebView(this);
        webView.setBackgroundColor(Color.parseColor("#F3F6F8"));
        root.addView(webView, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));

        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);           // localStorage : progression, portefeuille, notes
        settings.setAllowFileAccess(false);            // les assets restent lisibles via file:///android_asset
        settings.setAllowFileAccessFromFileURLs(false);
        settings.setAllowUniversalAccessFromFileURLs(false);
        settings.setAllowContentAccess(false);
        settings.setJavaScriptCanOpenWindowsAutomatically(false);

        webView.setWebChromeClient(new WebChromeClient());
        webView.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return openExternalUrl(request.getUrl());
            }
            @Override public boolean shouldOverrideUrlLoading(WebView view, String url) {
                return openExternalUrl(Uri.parse(url));
            }
        });
        webView.addJavascriptInterface(new PrintBridge(), "AndroidPrint");
        webView.addJavascriptInterface(new ShareBridge(), "AndroidShare");

        setContentView(root);
        webView.loadUrl("file:///android_asset/index.html");
    }

    private boolean openExternalUrl(Uri uri) {
        String scheme = uri.getScheme();
        if ("http".equalsIgnoreCase(scheme) || "https".equalsIgnoreCase(scheme)) {
            try {
                startActivity(new Intent(Intent.ACTION_VIEW, uri));
            } catch (Exception ignored) {
                // Aucun navigateur compatible : ne rien faire plutôt que planter.
            }
            return true;
        }
        // Les pages locales (file://) restent dans l'application ; tout autre schéma est bloqué.
        return !"file".equalsIgnoreCase(scheme);
    }

    /** Impression native (attestation pédagogique). */
    private class PrintBridge {
        @JavascriptInterface public void printPage() {
            runOnUiThread(() -> {
                if (webView == null) return;
                PrintManager printManager = (PrintManager) getSystemService(Context.PRINT_SERVICE);
                if (printManager == null) return;
                PrintDocumentAdapter adapter = webView.createPrintDocumentAdapter("Academie-Finance-Attestation");
                PrintAttributes attributes = new PrintAttributes.Builder()
                    .setMediaSize(PrintAttributes.MediaSize.ISO_A4)
                    .setResolution(new PrintAttributes.Resolution("af_res", "Académie Finance", 300, 300))
                    .setMinMargins(PrintAttributes.Margins.NO_MARGINS)
                    .build();
                printManager.print("Attestation-Academie-Finance", adapter, attributes);
            });
        }
    }

    /** Partage de texte (export CSV du journal, sauvegarde JSON, plan d'allocation) : le téléchargement par Blob ne fonctionne pas dans un WebView. */
    private class ShareBridge {
        @JavascriptInterface public void shareText(String title, String text) {
            final String t = title == null ? "Académie Finance" : title;
            final String body = text == null ? "" : (text.length() > MAX_SHARE_CHARS ? text.substring(0, MAX_SHARE_CHARS) : text);
            runOnUiThread(() -> {
                try {
                    Intent send = new Intent(Intent.ACTION_SEND);
                    send.setType("text/plain");
                    send.putExtra(Intent.EXTRA_SUBJECT, t);
                    send.putExtra(Intent.EXTRA_TEXT, body);
                    startActivity(Intent.createChooser(send, t));
                } catch (Exception ignored) {
                    // Aucune application de partage disponible.
                }
            });
        }
    }

    /** Le bouton Retour est d'abord géré par l'interface web (retour à l'accueil), puis quitte l'application. */
    @SuppressWarnings("deprecation")
    @Override public void onBackPressed() {
        if (webView == null) { super.onBackPressed(); return; }
        webView.evaluateJavascript(
            "(function(){try{return window.afBack?window.afBack():false}catch(e){return false}})()",
            value -> { if (!"true".equals(value)) finish(); });
    }

    @Override protected void onPause() {
        if (webView != null) webView.onPause();
        super.onPause();
    }

    @Override protected void onResume() {
        super.onResume();
        if (webView != null) webView.onResume();
    }

    @Override protected void onDestroy() {
        if (webView != null) {
            webView.removeJavascriptInterface("AndroidPrint");
            webView.removeJavascriptInterface("AndroidShare");
            webView.destroy();
            webView = null;
        }
        super.onDestroy();
    }
}
