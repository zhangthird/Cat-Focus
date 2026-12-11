package com.catfocus.app;

import android.content.Context;
import android.content.SharedPreferences;
import android.media.AudioManager;
import android.os.Bundle;
import android.os.PowerManager;
import android.webkit.JavascriptInterface;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        if (this.bridge != null && this.bridge.getWebView() != null) {
            this.bridge.getWebView().addJavascriptInterface(new WidgetJsBridge(this), "CatWidgetBridge");
        }
    }

    @Override
    protected void onUserLeaveHint() {
        super.onUserLeaveHint();
        if (this.bridge == null) return;

        // Detect incoming/active phone or VoIP call without requiring READ_PHONE_STATE
        AudioManager am = (AudioManager) getSystemService(Context.AUDIO_SERVICE);
        if (am != null) {
            int audioMode = am.getMode();
            if (audioMode == AudioManager.MODE_RINGTONE
                    || audioMode == AudioManager.MODE_IN_CALL
                    || audioMode == AudioManager.MODE_IN_COMMUNICATION) {
                this.bridge.triggerWindowJSEvent("catfocus-call-pause");
                return;
            }
        }

        PowerManager pm = (PowerManager) getSystemService(Context.POWER_SERVICE);
        boolean screenOn = pm != null && pm.isInteractive();
        if (screenOn) {
            this.bridge.triggerWindowJSEvent("catfocus-app-left");
        }
    }

    private static class WidgetJsBridge {
        private final Context appContext;

        WidgetJsBridge(Context ctx) {
            this.appContext = ctx.getApplicationContext();
        }

        @JavascriptInterface
        public void syncWidget(String day, int waterMl, int goalMl, int focusMinutes) {
            SharedPreferences prefs = appContext.getSharedPreferences(
                    CatWaterWidgetProvider.PREFS_NAME, Context.MODE_PRIVATE);
            prefs.edit()
                    .putString(CatWaterWidgetProvider.KEY_DAY, day)
                    .putInt(CatWaterWidgetProvider.KEY_WATER, Math.max(0, waterMl))
                    .putInt(CatWaterWidgetProvider.KEY_GOAL, Math.max(500, goalMl))
                    .putInt(CatWaterWidgetProvider.KEY_FOCUS, Math.max(0, focusMinutes))
                    .apply();
            CatWaterWidgetProvider.refreshAllWidgets(appContext);
        }

        @JavascriptInterface
        public int consumePendingWater(String day) {
            SharedPreferences prefs = appContext.getSharedPreferences(
                    CatWaterWidgetProvider.PREFS_NAME, Context.MODE_PRIVATE);
            String savedDay = prefs.getString(CatWaterWidgetProvider.KEY_DAY, "");
            if (!day.equals(savedDay)) return 0;
            int pending = prefs.getInt(CatWaterWidgetProvider.KEY_PENDING_WATER, 0);
            if (pending > 0) {
                prefs.edit().putInt(CatWaterWidgetProvider.KEY_PENDING_WATER, 0).apply();
            }
            return pending;
        }
    }
}
