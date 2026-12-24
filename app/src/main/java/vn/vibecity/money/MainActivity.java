package vn.vibecity.money;

import android.Manifest;
import android.app.Activity;
import android.app.KeyguardManager;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.database.Cursor;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.SystemClock;
import android.provider.OpenableColumns;
import android.provider.Settings;
import android.view.WindowInsets;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import org.json.JSONArray;
import org.json.JSONObject;

public class MainActivity extends Activity {
    static final String REPO = "duongtd1502/Money";
    private static final int PICK = 1, PICK_BACKUP = 2, SAVE = 3, UNLOCK = 4, SET_LOCK = 5, NOTIFY = 6;
    private static final long RELOCK_MS = 60000;

    private final ExecutorService work = Executors.newSingleThreadExecutor();
    private WebView web;
    private Store store;
    private volatile boolean unlocked, ready;
    private volatile byte[] statement, backupFile, pending;
    private volatile Ota.Info update;
    private volatile Uri incoming;
    private boolean outside, lockTarget;
    private long leftAt;

    private interface Job { void run() throws Exception; }

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        store = new Store(this);
        unlocked = !lockOn();
        web = new WebView(this);
        web.setBackgroundColor(0xFFF2F2F7);
        web.setOverScrollMode(WebView.OVER_SCROLL_NEVER);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setBlockNetworkLoads(true); // giao diện không có đường ra mạng; chỉ phần cập nhật dùng mạng
        s.setAllowContentAccess(false);
        s.setAllowFileAccess(false);
        s.setTextZoom(100);
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return true; }
        });
        web.addJavascriptInterface(new Bridge(), "Native");
        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(0xFFF2F2F7);
        root.addView(web);
        root.setOnApplyWindowInsetsListener((v, in) -> {
            int l, t, r, bt;
            if (Build.VERSION.SDK_INT >= 30) {
                android.graphics.Insets i = in.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                l = i.left; t = i.top; r = i.right; bt = i.bottom;
            } else { l = in.getSystemWindowInsetLeft(); t = in.getSystemWindowInsetTop(); r = in.getSystemWindowInsetRight(); bt = in.getSystemWindowInsetBottom(); }
            v.setPadding(l, t, r, bt);
            return in;
        });
        setContentView(root);
        if (b == null) take(getIntent());
        web.loadUrl("file:///android_asset/index.html");
        Reminder.schedule(this);
    }
    @Override protected void onDestroy() {
        work.shutdown();
        web.removeJavascriptInterface("Native");
        ((FrameLayout) web.getParent()).removeAllViews();
        web.destroy();
        super.onDestroy();
    }
    @Override protected void onNewIntent(Intent i) { super.onNewIntent(i); take(i); if (ready) openIncoming(); }
    @Override protected void onStop() { super.onStop(); leftAt = SystemClock.elapsedRealtime(); }
    @Override protected void onStart() {
        super.onStart();
        if (leftAt > 0 && !outside && lockOn() && unlocked && SystemClock.elapsedRealtime() - leftAt > RELOCK_MS) {
            unlocked = false; ready = false; statement = null;
            send("locked", null);
            askUnlock(UNLOCK);
        }
        leftAt = 0;
    }
    @Override @SuppressWarnings("deprecation") public void onBackPressed() {
        web.evaluateJavascript("window.onBack&&onBack()", r -> { if (!"true".equals(r)) moveTaskToBack(true); });
    }

    private boolean lockOn() { return Reminder.prefs(this).getBoolean("lock", false); }
    private void send(String event, JSONObject data) {
        String js = "nat(" + JSONObject.quote(event) + "," + (data == null ? "null" : data.toString().replace("\u2028", "\\u2028").replace("\u2029", "\\u2029")) + ")";
        runOnUiThread(() -> { if (!isDestroyed()) web.evaluateJavascript(js, null); });
    }
    private static JSONObject obj(Object... kv) {
        JSONObject o = new JSONObject();
        try { for (int i = 0; i < kv.length; i += 2) o.put((String) kv[i], kv[i + 1]); } catch (org.json.JSONException e) { throw new IllegalStateException(e); }
        return o;
    }
    private void message(String m) { send("message", obj("message", m)); }
    private static String why(Throwable e, String fallback) { return e.getMessage() != null && e instanceof java.io.IOException ? e.getMessage() : fallback; }
    private void run(String fail, Job j) {
        work.execute(() -> { try { j.run(); } catch (Exception | OutOfMemoryError e) { message(why(e, fail)); } });
    }
    private void start(Intent i, int code) {
        runOnUiThread(() -> { try { outside = true; startActivityForResult(i, code); } catch (android.content.ActivityNotFoundException e) { outside = false; message("Máy không có ứng dụng để mở mục này"); } });
    }

    /* ---- File ---- */
    private void take(Intent i) {
        if (i == null) return;
        if (Intent.ACTION_VIEW.equals(i.getAction())) incoming = i.getData();
        else if (Intent.ACTION_SEND.equals(i.getAction())) incoming = i.getParcelableExtra(Intent.EXTRA_STREAM);
        if (incoming != null && !"content".equals(incoming.getScheme())) incoming = null;
    }
    private void openIncoming() {
        Uri u = incoming;
        if (u == null || !unlocked) return;
        incoming = null;
        readFile(u);
    }
    private void readFile(Uri u) {
        run("Không mở được file này", () -> {
            byte[] b;
            try (InputStream in = getContentResolver().openInputStream(u)) { b = Store.readAll(in, ZipReader.MAX); }
            String name = "Sao kê";
            try (Cursor c = getContentResolver().query(u, new String[]{OpenableColumns.DISPLAY_NAME}, null, null, null)) {
                if (c != null && c.moveToFirst() && c.getString(0) != null) name = c.getString(0);
            }
            boolean locked = false;
            if (ZipReader.isZip(b)) for (ZipReader.Entry e : new ZipReader(b).entries()) locked |= e.encrypted();
            statement = b;
            send("file", obj("name", name, "size", b.length, "locked", locked));
        });
    }
    private static Intent openDoc(String type) { return new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType(type); }
    private void saveAs(String name, String type, byte[] data) {
        pending = data;
        start(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType(type).putExtra(Intent.EXTRA_TITLE, name), SAVE);
    }
    private static String today() { return new java.text.SimpleDateFormat("yyyy-MM-dd", java.util.Locale.ROOT).format(new java.util.Date()); }

    /* ---- Khóa ---- */
    @SuppressWarnings("deprecation") private void askUnlock(int code) {
        runOnUiThread(() -> {
            Intent i = getSystemService(KeyguardManager.class).createConfirmDeviceCredentialIntent("Mở khóa Money", "Dùng vân tay hoặc mã khóa máy");
            if (i != null) { start(i, code); return; }
            if (code == SET_LOCK) { send("lock", obj("ok", false, "message", "Hãy đặt khóa màn hình cho máy trước")); return; }
            unlocked = true; // máy đã gỡ khóa màn hình nên không còn gì để xác nhận
            send("open", null);
        });
    }

    @Override protected void onActivityResult(int code, int result, Intent d) {
        super.onActivityResult(code, result, d);
        outside = false;
        boolean ok = result == RESULT_OK;
        Uri u = ok && d != null ? d.getData() : null;
        if (code == UNLOCK) { if (ok) { unlocked = true; send("open", null); } }
        else if (code == SET_LOCK) { if (ok) { Reminder.prefs(this).edit().putBoolean("lock", lockTarget).apply(); send("lock", obj("ok", true, "on", lockTarget)); } }
        else if (code == PICK) { if (u != null) readFile(u); }
        else if (code == PICK_BACKUP) {
            if (u != null) run("Không mở được file này", () -> {
                try (InputStream in = getContentResolver().openInputStream(u)) { backupFile = Store.readAll(in, ZipReader.MAX); }
                send("backupFile", null);
            });
        } else if (code == SAVE) {
            byte[] data = pending; pending = null;
            if (u != null && data != null) run("Không lưu được file", () -> {
                try (OutputStream o = getContentResolver().openOutputStream(u, "wt")) { o.write(data); }
                message("Đã lưu file");
            });
        }
    }
    @Override public void onRequestPermissionsResult(int code, String[] p, int[] r) {
        super.onRequestPermissionsResult(code, p, r);
        if (code != NOTIFY) return;
        outside = false;
        if (r.length > 0 && r[0] == PackageManager.PERMISSION_GRANTED) reminderOn();
        else send("remind", obj("on", false, "message", "Hãy cho phép Money gửi thông báo trong Cài đặt máy"));
    }
    private void reminderOn() {
        Reminder.prefs(this).edit().putBoolean("remind", true).apply();
        Reminder.schedule(this);
        send("remind", obj("on", true));
    }

    /* ---- Cập nhật ---- */
    private void check(boolean manual) {
        work.execute(() -> {
            try {
                Ota.Info i = Ota.check(this, REPO);
                Reminder.prefs(this).edit().putLong("checked", System.currentTimeMillis()).apply();
                update = i;
                if (i != null) send("update", obj("name", i.name, "notes", i.notes));
                else if (manual) send("update", obj("message", "Bạn đang dùng bản mới nhất."));
            } catch (Exception e) {
                if (manual) send("update", obj("message", String.valueOf(e.getMessage()).contains("404") ? "Chưa có bản phát hành nào trên GitHub." : "Chưa kiểm tra được. Hãy xem lại kết nối mạng."));
            }
        });
    }

    final class Bridge {
        @JavascriptInterface public String info() { return obj("version", BuildConfig.VERSION_NAME, "trial", BuildConfig.DEBUG).toString(); }
        @JavascriptInterface public String load() {
            if (!unlocked) return "locked";
            try { return store.load(); } catch (Exception e) { return "error"; }
        }
        @JavascriptInterface public String save(String json) {
            if (!unlocked) return "locked";
            try { store.save(json); return "ok"; } catch (Exception e) { return "error"; }
        }
        @JavascriptInterface public void wipe() {
            if (!unlocked) return;
            store.wipe();
            Reminder.prefs(MainActivity.this).edit().remove("lock").remove("remind").apply();
            Reminder.schedule(MainActivity.this);
        }
        @JavascriptInterface public void ready() {
            ready = true;
            openIncoming();
            if (!BuildConfig.DEBUG && System.currentTimeMillis() - Reminder.prefs(MainActivity.this).getLong("checked", 0) > 86400000L) check(false);
        }
        @JavascriptInterface public void pickFile() { start(openDoc("*/*"), PICK); }
        @JavascriptInterface public void dropFile() { statement = null; }
        @JavascriptInterface public void readStatement(String password) {
            work.execute(() -> {
                try {
                    byte[] b = statement;
                    if (b == null) throw new java.io.IOException("Hãy chọn lại file sao kê");
                    send("statement", new JSONObject(Statement.parse(ZipReader.findXlsx(b, password)).json()));
                } catch (Exception | OutOfMemoryError e) {
                    boolean pass = e instanceof ZipReader.NeedPassword || e instanceof ZipReader.BadPassword;
                    send("readError", obj("message", e instanceof ZipReader.NeedPassword ? "Nhập mật khẩu của file" : why(e, "Không đọc được file này"), "password", pass));
                }
            });
        }
        @JavascriptInterface public void exportXlsx(String json) {
            run("Không tạo được file Excel", () -> {
                JSONArray a = new JSONArray(json);
                List<Object[]> rows = new ArrayList<>();
                rows.add(new Object[]{"Ngày", "Đối tác", "Mục", "Tiền ra", "Tiền vào", "Số dư", "Tính chi tiêu", "Nội dung"});
                for (int i = 0; i < a.length(); i++) {
                    JSONArray r = a.getJSONArray(i);
                    rows.add(new Object[]{r.getString(0), r.getString(1), r.getString(2), r.getLong(3), r.getLong(4), r.getLong(5), r.getString(6), r.getString(7)});
                }
                java.io.ByteArrayOutputStream o = new java.io.ByteArrayOutputStream();
                XlsxWriter.write(o, rows, new int[]{12, 30, 22, 14, 14, 14, 14, 60});
                saveAs("Money_" + today() + ".xlsx", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", o.toByteArray());
            });
        }
        @JavascriptInterface public void backup(String pass, String json) {
            run("Không tạo được file sao lưu", () -> saveAs("Money_" + today() + ".moneybackup", "application/octet-stream", Backup.seal(json, pass)));
        }
        @JavascriptInterface public void pickBackup() { start(openDoc("*/*"), PICK_BACKUP); }
        @JavascriptInterface public void restore(String pass) {
            run("Không khôi phục được file này", () -> {
                byte[] b = backupFile;
                if (b == null) throw new java.io.IOException("Hãy chọn lại file sao lưu");
                JSONObject o = new JSONObject(Backup.open(b, pass));
                backupFile = null;
                Reminder.prefs(MainActivity.this).edit().remove("lock").remove("remind").apply();
                Reminder.schedule(MainActivity.this);
                send("restored", o);
            });
        }
        @JavascriptInterface public void setLock(boolean on) { lockTarget = on; askUnlock(SET_LOCK); }
        @JavascriptInterface public void unlock() { askUnlock(UNLOCK); }
        @JavascriptInterface public void setReminder(boolean on, int day) {
            Reminder.prefs(MainActivity.this).edit().putInt("day", day).apply();
            if (!on) {
                Reminder.prefs(MainActivity.this).edit().putBoolean("remind", false).apply();
                Reminder.schedule(MainActivity.this);
                send("remind", obj("on", false));
            } else runOnUiThread(() -> {
                if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
                    outside = true;
                    requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, NOTIFY);
                } else reminderOn();
            });
        }
        @JavascriptInterface public void checkUpdate(boolean manual) { check(manual); }
        @JavascriptInterface public void downloadUpdate() {
            work.execute(() -> {
                Ota.Info i = update;
                try {
                    if (i == null) throw new java.io.IOException("Hãy kiểm tra cập nhật lại");
                    if (!getPackageManager().canRequestPackageInstalls()) {
                        send("update", obj("name", i.name, "notes", i.notes, "message", "Hãy cho phép Money cài ứng dụng, rồi quay lại bấm Tải và cài đặt."));
                        start(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + getPackageName())), 99);
                        return;
                    }
                    Ota.download(MainActivity.this, REPO, i);
                    send("update", obj("name", i.name, "notes", i.notes));
                    start(Ota.installIntent(MainActivity.this), 99);
                } catch (Exception e) {
                    JSONObject o = obj("message", "Chưa tải được bản mới: " + why(e, "lỗi mạng"));
                    if (i != null) try { o.put("name", i.name).put("notes", i.notes); } catch (org.json.JSONException x) { throw new IllegalStateException(x); }
                    send("update", o);
                }
            });
        }
    }
}
