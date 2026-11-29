package com.scholarstack.partner;

import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.WebView;
import androidx.activity.OnBackPressedCallback;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    private static final String SCHEME = "com.scholarstack.partner";

    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(PartnerSetupPlugin.class);
        super.onCreate(savedInstanceState);
        finishSignIn(getIntent());
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                handleBackKey();
            }
        });
        // A new version of the app (/download/*.apk): the phone's browser downloads and installs it,
        // because the app's own WebView can't save files.
        if (bridge != null && bridge.getWebView() != null) {
            bridge.getWebView().setDownloadListener((url, userAgent, disposition, mimeType, length) -> {
                try {
                    startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url)));
                } catch (Exception ignored) {
                    // no browser on the phone: nothing to open
                }
            });
        }
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        finishSignIn(intent);
    }

    /**
     * Google and the email link sign in through the phone's browser (Google refuses sign-in
     * inside apps), which sends the student back to "com.scholarstack.partner://auth/callback?code=…". The
     * code is finished on the site's own /auth/callback inside the app, where the sign-in began
     * (its one-time key is stored there), so the student ends up signed in in the app.
     */
    private void finishSignIn(Intent intent) {
        if (intent == null || bridge == null) return;
        Uri data = intent.getData();
        if (data == null || !SCHEME.equals(data.getScheme()) || !"auth".equals(data.getHost())) return;
        Uri app = Uri.parse(bridge.getAppUrl());
        String query = data.getEncodedQuery();
        String fragment = data.getEncodedFragment();
        String target =
            app.getScheme() + "://" + app.getEncodedAuthority() + "/auth/callback"
                + (query != null ? "?" + query : "")
                + (fragment != null ? "#" + fragment : "");
        // Only once: rotating the screen must not repeat it.
        intent.setData(null);
        bridge.getWebView().post(() -> bridge.getWebView().loadUrl(target));
    }

    /**
     * The phone's Back key. The page decides first (window.__ssBack in back-button.ts): it closes
     * an open chat or sheet, steps back inside a screen, or goes back a page. When there is nowhere
     * left to go, the app goes to the background instead of closing, so it opens again instantly
     * and keeps getting notifications. An older site without the handler: the WebView's history.
     */
    private void handleBackKey() {
        if (bridge == null || bridge.getWebView() == null) {
            moveTaskToBack(true);
            return;
        }
        WebView web = bridge.getWebView();
        web.evaluateJavascript(
            "(function(){try{return window.__ssBack?(window.__ssBack()?'yes':'no'):'none'}catch(e){return 'none'}})()",
            value -> {
                if ("\"yes\"".equals(value)) return;
                if ("\"none\"".equals(value) && web.canGoBack()) {
                    web.goBack();
                    return;
                }
                moveTaskToBack(true);
            }
        );
    }
}
