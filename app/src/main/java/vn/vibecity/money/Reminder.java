package vn.vibecity.money;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import java.util.Calendar;

/** Nhắc nhập sao kê lúc 9 giờ sáng ngày 1 và 15 hàng tháng. */
public class Reminder extends BroadcastReceiver {
    static final String FIRE = "vn.vibecity.money.REMIND";
    static SharedPreferences prefs(Context c) { return c.getSharedPreferences("app", Context.MODE_PRIVATE); }

    static void schedule(Context c) {
        AlarmManager am = c.getSystemService(AlarmManager.class);
        PendingIntent pi = PendingIntent.getBroadcast(c, 1, new Intent(c, Reminder.class).setAction(FIRE), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        am.cancel(pi);
        if (!prefs(c).getBoolean("remind", false)) return;
        long at = next(Calendar.getInstance());
        am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi);
    }
    /** Mốc gần nhất sau `now`: ngày 1 hoặc 15, 9 giờ sáng. */
    static long next(Calendar now) {
        Calendar t = (Calendar) now.clone();
        t.set(Calendar.HOUR_OF_DAY, 9); t.set(Calendar.MINUTE, 0); t.set(Calendar.SECOND, 0); t.set(Calendar.MILLISECOND, 0);
        t.set(Calendar.DAY_OF_MONTH, 1);
        if (t.after(now)) return t.getTimeInMillis();
        t.set(Calendar.DAY_OF_MONTH, 15);
        if (t.after(now)) return t.getTimeInMillis();
        t.set(Calendar.DAY_OF_MONTH, 1);
        t.add(Calendar.MONTH, 1);
        return t.getTimeInMillis();
    }
    @Override public void onReceive(Context c, Intent i) {
        if (FIRE.equals(i.getAction()) && prefs(c).getBoolean("remind", false)) {
            NotificationManager nm = c.getSystemService(NotificationManager.class);
            nm.createNotificationChannel(new NotificationChannel("remind", "Nhắc nhập sao kê", NotificationManager.IMPORTANCE_DEFAULT));
            nm.notify(1, new Notification.Builder(c, "remind").setSmallIcon(R.drawable.ic_note).setColor(0xFF0A6B5D)
                .setContentTitle("Đến ngày nhập sao kê").setContentText("Tải sao kê từ app ngân hàng rồi mở bằng Money.").setAutoCancel(true)
                .setContentIntent(PendingIntent.getActivity(c, 0, new Intent(c, MainActivity.class), PendingIntent.FLAG_IMMUTABLE)).build());
        }
        schedule(c);
    }
}
