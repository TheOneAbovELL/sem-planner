package io.github.theoneabovell.semsix;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
import android.os.Build;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.util.HashMap;
import java.util.Iterator;
import java.util.Map;

/**
 * Asks "were you there?" as each class ends, with Present and Absent on the
 * notification, and nudges once in the evening if anything is still open.
 * Answers wait here until the app has saved them.
 */
public class Reminder extends BroadcastReceiver {
    private static final String CLASS = "io.github.theoneabovell.semsix.CLASS";
    private static final String DAY = "io.github.theoneabovell.semsix.DAY";
    private static final String MARK = "io.github.theoneabovell.semsix.MARK";
    private static final String STORE = "reminders";
    private static final int EVENING_ID = 1;

    private static SharedPreferences store(Context context) {
        return context.getSharedPreferences(STORE, Context.MODE_PRIVATE);
    }

    private static JSONObject read(Context context, String name) {
        try {
            return new JSONObject(store(context).getString(name, "{}"));
        } catch (JSONException e) {
            return new JSONObject();
        }
    }

    /** Takes over from the previous plan. An empty object turns everything off. */
    static synchronized void save(Context context, String plan) {
        Map<String, Intent> before = alarmsIn(context, read(context, "plan"));
        store(context).edit().putString("plan", plan).commit();
        schedule(context, before);
    }

    /** Marks given on notifications, as [{"key":…,"v":"P"}]. */
    static synchronized String waiting(Context context) {
        JSONObject marks = read(context, "waiting");
        JSONArray out = new JSONArray();
        Iterator<String> keys = marks.keys();
        while (keys.hasNext()) {
            String key = keys.next();
            try {
                out.put(new JSONObject().put("key", key).put("v", marks.optString(key)));
            } catch (JSONException ignored) {
                // Neither value can be rejected.
            }
        }
        return out.toString();
    }

    /** Forgets the marks the app says it has saved. */
    static synchronized void saved(Context context, String list) {
        JSONObject marks = read(context, "waiting");
        try {
            JSONArray keys = new JSONArray(list);
            for (int i = 0; i < keys.length(); i++) marks.remove(keys.getString(i));
        } catch (JSONException e) {
            return;
        }
        store(context).edit().putString("waiting", marks.toString()).commit();
    }

    private static synchronized void keep(Context context, String key, String mark) {
        JSONObject marks = read(context, "waiting");
        try {
            marks.put(key, mark);
        } catch (JSONException e) {
            return;
        }
        store(context).edit().putString("waiting", marks.toString()).commit();
    }

    private static Intent about(Context context, String action, String path) {
        return new Intent(context, Reminder.class).setAction(action).setData(Uri.parse("semplanner://" + path));
    }

    /** One intent for each alarm the plan asks for, keyed by its address. */
    private static Map<String, Intent> alarmsIn(Context context, JSONObject plan) {
        Map<String, Intent> out = new HashMap<>();
        JSONArray classes = plan.optJSONArray("classes");
        for (int i = 0; classes != null && i < classes.length(); i++) {
            JSONObject c = classes.optJSONObject(i);
            if (c == null) continue;
            Intent intent = about(context, CLASS, "class/" + Uri.encode(c.optString("key")))
                    .putExtra("at", c.optLong("at")).putExtra("key", c.optString("key"))
                    .putExtra("title", c.optString("title")).putExtra("when", c.optString("when"));
            out.put(intent.getDataString(), intent);
        }
        JSONArray days = plan.optJSONArray("days");
        for (int i = 0; days != null && i < days.length(); i++) {
            JSONObject d = days.optJSONObject(i);
            JSONArray keys = d == null ? null : d.optJSONArray("keys");
            if (keys == null) continue;
            String[] list = new String[keys.length()];
            for (int k = 0; k < list.length; k++) list[k] = keys.optString(k);
            Intent intent = about(context, DAY, "day/" + d.optLong("at"))
                    .putExtra("at", d.optLong("at")).putExtra("keys", list);
            out.put(intent.getDataString(), intent);
        }
        return out;
    }

    private static PendingIntent later(Context context, Intent intent) {
        return PendingIntent.getBroadcast(context, 0, intent, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    private static void schedule(Context context, Map<String, Intent> before) {
        AlarmManager alarms = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
        if (alarms == null) return;
        Map<String, Intent> next = alarmsIn(context, read(context, "plan"));
        for (Map.Entry<String, Intent> old : before.entrySet()) {
            if (!next.containsKey(old.getKey())) alarms.cancel(later(context, old.getValue()));
        }
        long now = System.currentTimeMillis();
        for (Intent intent : next.values()) {
            long at = intent.getLongExtra("at", 0);
            // A time just past is left alone: Android may still be about to deliver it.
            if (at > now) alarms.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, later(context, intent));
        }
    }

    @Override
    public void onReceive(Context context, Intent intent) {
        String action = intent.getAction();
        if (CLASS.equals(action)) ask(context, intent);
        else if (MARK.equals(action)) answer(context, intent);
        else if (DAY.equals(action)) nudge(context, intent);
        else schedule(context, new HashMap<>()); // Alarms are lost on restart and on update.
    }

    private Notification.Builder builder(Context context, String channel, String name, int importance) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return new Notification.Builder(context);
        NotificationManager manager = context.getSystemService(NotificationManager.class);
        manager.createNotificationChannel(new NotificationChannel(channel, name, importance));
        return new Notification.Builder(context, channel);
    }

    private static PendingIntent openApp(Context context) {
        return PendingIntent.getActivity(context, 0, new Intent(context, MainActivity.class), PendingIntent.FLAG_IMMUTABLE);
    }

    private static void show(Context context, int id, Notification notification) {
        NotificationManager manager = (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);
        if (manager == null) return;
        try {
            manager.notify(id, notification);
        } catch (SecurityException ignored) {
            // Notifications were not allowed.
        }
    }

    private Notification.Action button(Context context, String label, String mark, Intent about) {
        Intent intent = about(context, MARK, "mark/" + mark + "/" + Uri.encode(about.getStringExtra("key")))
                .putExtra("key", about.getStringExtra("key")).putExtra("v", mark)
                .putExtra("title", about.getStringExtra("title"));
        return new Notification.Action.Builder(null, label, later(context, intent)).build();
    }

    private void ask(Context context, Intent intent) {
        String key = intent.getStringExtra("key");
        if (key == null || read(context, "waiting").has(key)) return;
        show(context, key.hashCode(), builder(context, "classes", "After each class", NotificationManager.IMPORTANCE_DEFAULT)
                .setSmallIcon(android.R.drawable.ic_popup_reminder)
                .setContentTitle(intent.getStringExtra("title"))
                .setContentText(intent.getStringExtra("when") + ". Were you there?")
                .setContentIntent(openApp(context))
                .setAutoCancel(true)
                .addAction(button(context, "Present", "P", intent))
                .addAction(button(context, "Absent", "A", intent))
                .build());
    }

    private void answer(Context context, Intent intent) {
        String key = intent.getStringExtra("key");
        String mark = intent.getStringExtra("v");
        if (key == null || mark == null) return;
        keep(context, key, mark);
        // Say what was recorded, then get out of the way.
        Notification.Builder done = builder(context, "classes", "After each class", NotificationManager.IMPORTANCE_DEFAULT)
                .setSmallIcon(android.R.drawable.ic_popup_reminder)
                .setContentTitle(intent.getStringExtra("title"))
                .setContentText("P".equals(mark) ? "Marked present." : "Marked absent.")
                .setContentIntent(openApp(context))
                .setOnlyAlertOnce(true)
                .setAutoCancel(true);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) done.setTimeoutAfter(5000);
        show(context, key.hashCode(), done.build());
    }

    private void nudge(Context context, Intent intent) {
        String[] keys = intent.getStringArrayExtra("keys");
        JSONObject answered = read(context, "waiting");
        boolean open = false;
        if (keys != null) for (String key : keys) open = open || !answered.has(key);
        if (!open) return;
        show(context, EVENING_ID, builder(context, "attendance", "Evening reminder", NotificationManager.IMPORTANCE_DEFAULT)
                .setSmallIcon(android.R.drawable.ic_popup_reminder)
                .setContentTitle("Mark today's attendance")
                .setContentText("Some classes are not marked yet.")
                .setContentIntent(openApp(context))
                .setAutoCancel(true)
                .build());
    }
}
