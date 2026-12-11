package com.catfocus.app;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.widget.RemoteViews;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;

public class CatWaterWidgetProvider extends AppWidgetProvider {
    public static final String ACTION_ADD_WATER = "com.catfocus.app.ACTION_ADD_WATER_200";
    public static final String PREFS_NAME = "CatFocusWidgetPrefs";
    public static final String KEY_DAY = "day";
    public static final String KEY_WATER = "water";
    public static final String KEY_GOAL = "goal";
    public static final String KEY_FOCUS = "focus";
    public static final String KEY_PENDING_WATER = "pending_water";

    public static String todayStr() {
        return new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(new Date());
    }

    @Override
    public void onUpdate(Context context, AppWidgetManager appWidgetManager, int[] appWidgetIds) {
        for (int widgetId : appWidgetIds) {
            updateSingleWidget(context, appWidgetManager, widgetId);
        }
    }

    @Override
    public void onReceive(Context context, Intent intent) {
        super.onReceive(context, intent);
        if (ACTION_ADD_WATER.equals(intent.getAction())) {
            SharedPreferences prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
            String today = todayStr();
            String savedDay = prefs.getString(KEY_DAY, "");
            int curWater = today.equals(savedDay) ? prefs.getInt(KEY_WATER, 0) : 0;
            int curPending = today.equals(savedDay) ? prefs.getInt(KEY_PENDING_WATER, 0) : 0;
            int goal = prefs.getInt(KEY_GOAL, 1800);
            int focus = today.equals(savedDay) ? prefs.getInt(KEY_FOCUS, 0) : 0;

            prefs.edit()
                    .putString(KEY_DAY, today)
                    .putInt(KEY_WATER, curWater + 200)
                    .putInt(KEY_PENDING_WATER, curPending + 200)
                    .putInt(KEY_GOAL, goal)
                    .putInt(KEY_FOCUS, focus)
                    .apply();

            refreshAllWidgets(context);
        }
    }

    public static void refreshAllWidgets(Context context) {
        AppWidgetManager manager = AppWidgetManager.getInstance(context);
        int[] ids = manager.getAppWidgetIds(new ComponentName(context, CatWaterWidgetProvider.class));
        for (int id : ids) {
            updateSingleWidget(context, manager, id);
        }
    }

    private static void updateSingleWidget(Context context, AppWidgetManager manager, int widgetId) {
        SharedPreferences prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
        String today = todayStr();
        String savedDay = prefs.getString(KEY_DAY, "");
        int water = today.equals(savedDay) ? prefs.getInt(KEY_WATER, 0) : 0;
        int goal = Math.max(500, prefs.getInt(KEY_GOAL, 1800));
        int focus = today.equals(savedDay) ? prefs.getInt(KEY_FOCUS, 0) : 0;
        int pct = Math.min(100, (int) Math.round((water * 100.0) / goal));

        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.widget_cat_water);
        views.setTextViewText(R.id.widget_title, pct >= 100 ? "🐾 喵咕喝水 · 已满水 🎉" : "🐾 喵咕喝水 · " + pct + "%");
        views.setTextViewText(R.id.widget_water_amount, water + " / " + goal + " ml");
        views.setProgressBar(R.id.widget_water_bar, 100, pct, false);
        views.setTextViewText(R.id.widget_focus_sub, "今日专注 " + focus + " 分钟");

        // Tap card -> open app
        Intent openIntent = new Intent(context, MainActivity.class);
        openIntent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent openPending = PendingIntent.getActivity(
                context, 0, openIntent, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        views.setOnClickPendingIntent(R.id.widget_root, openPending);

        // Tap +200ml button -> instant sip on home screen
        Intent addIntent = new Intent(context, CatWaterWidgetProvider.class);
        addIntent.setAction(ACTION_ADD_WATER);
        PendingIntent addPending = PendingIntent.getBroadcast(
                context, 1, addIntent, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        views.setOnClickPendingIntent(R.id.widget_add_water_btn, addPending);

        manager.updateAppWidget(widgetId, views);
    }
}
