package io.github.theoneabovell.semsix;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.os.Build;

/** Raises "mark your attendance" on the days the app says still need it. */
public class Reminder extends BroadcastReceiver {
    private static final String SHOW = "io.github.theoneabovell.semsix.REMIND";
    private static final String STORE = "reminders";
    private static final int MOST = 30;

    /** Replaces every pending reminder with one for each time in the comma separated list. */
    static void save(Context context, String times) {
        context.getSharedPreferences(STORE, Context.MODE_PRIVATE).edit().putString("times", times).apply();
        schedule(context);
    }

    private static void schedule(Context context) {
        AlarmManager alarms = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
        if (alarms == null) return;
        String[] times = context.getSharedPreferences(STORE, Context.MODE_PRIVATE).getString("times", "").split(",");
        long now = System.currentTimeMillis();
        for (int i = 0; i < MOST; i++) {
            PendingIntent pending = PendingIntent.getBroadcast(context, i, new Intent(context, Reminder.class).setAction(SHOW),
                    PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
            alarms.cancel(pending);
            if (i >= times.length) continue;
            try {
                long at = Long.parseLong(times[i]);
                if (at > now) alarms.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pending);
            } catch (NumberFormatException ignored) {
                // An empty list means reminders are off.
            }
        }
    }

    @Override
    public void onReceive(Context context, Intent intent) {
        if (!SHOW.equals(intent.getAction())) {
            // Alarms are lost on restart and on update.
            schedule(context);
            return;
        }
        NotificationManager manager = (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);
        if (manager == null) return;
        Notification.Builder builder;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            manager.createNotificationChannel(new NotificationChannel("attendance", "Attendance reminders", NotificationManager.IMPORTANCE_DEFAULT));
            builder = new Notification.Builder(context, "attendance");
        } else {
            builder = new Notification.Builder(context);
        }
        PendingIntent open = PendingIntent.getActivity(context, 0, new Intent(context, MainActivity.class),
                PendingIntent.FLAG_IMMUTABLE);
        builder.setSmallIcon(android.R.drawable.ic_popup_reminder)
                .setContentTitle("Mark today's attendance")
                .setContentText("Some classes are not marked yet.")
                .setContentIntent(open)
                .setAutoCancel(true);
        try {
            manager.notify(1, builder.build());
        } catch (SecurityException ignored) {
            // Notifications were not allowed.
        }
    }
}
