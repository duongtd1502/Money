package vn.vibecity.money;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.zip.CRC32;
import java.util.zip.Inflater;
import javax.crypto.Cipher;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;

/** Mở file ZIP ngân hàng gửi: không mã hóa, ZipCrypto, hoặc AES (WinZip AE-1/AE-2). */
final class ZipReader {
    static final int MAX = 40 * 1024 * 1024;

    static final class NeedPassword extends IOException {
        NeedPassword() { super("File có mật khẩu"); }
    }
    static final class BadPassword extends IOException {
        BadPassword() { super("Mật khẩu không đúng"); }
    }
    static final class Entry {
        String name; int flag, method, realMethod, strength, time; long csize, usize, crc, offset;
        boolean encrypted() { return (flag & 1) != 0; }
    }

    private final byte[] d;
    ZipReader(byte[] data) { d = data; }

    static boolean isZip(byte[] b) { return b.length > 22 && b[0] == 'P' && b[1] == 'K'; }

    private int u8(long p) throws IOException {
        if (p < 0 || p >= d.length) throw new IOException("File ZIP bị hỏng");
        return d[(int) p] & 255;
    }
    private int u16(long p) throws IOException { return u8(p) | u8(p + 1) << 8; }
    private long u32(long p) throws IOException { return u16(p) | (long) u16(p + 2) << 16; }

    List<Entry> entries() throws IOException {
        long e = -1;
        for (int i = d.length - 22; i >= Math.max(0, d.length - 65557); i--)
            if (u32(i) == 0x06054b50L) { e = i; break; }
        if (e < 0) throw new IOException("File ZIP bị hỏng");
        int n = u16(e + 10);
        long p = u32(e + 16);
        List<Entry> out = new ArrayList<>();
        for (int k = 0; k < n && k < 5000; k++) {
            if (u32(p) != 0x02014b50L) throw new IOException("File ZIP bị hỏng");
            Entry x = new Entry();
            x.flag = u16(p + 8); x.method = x.realMethod = u16(p + 10); x.time = u16(p + 12);
            x.crc = u32(p + 16); x.csize = u32(p + 20); x.usize = u32(p + 24);
            int nl = u16(p + 28), el = u16(p + 30), cl = u16(p + 32);
            x.offset = u32(p + 42);
            u8(p + 46 + nl + el);
            x.name = new String(d, (int) p + 46, nl, StandardCharsets.UTF_8);
            long q = p + 46 + nl, end = q + el;
            while (q + 4 <= end) {
                int id = u16(q), len = u16(q + 2);
                if (id == 0x9901 && len >= 7) { x.strength = u8(q + 8); x.realMethod = u16(q + 9); }
                q += 4 + len;
            }
            out.add(x);
            p = end + cl;
        }
        return out;
    }

    byte[] read(Entry x, String password) throws IOException {
        long o = x.offset;
        if (u32(o) != 0x04034b50L) throw new IOException("File ZIP bị hỏng");
        long start = o + 30 + u16(o + 26) + u16(o + 28);
        if (x.csize > MAX || start + x.csize > d.length) throw new IOException("File ZIP bị hỏng hoặc quá lớn");
        byte[] c = new byte[(int) x.csize];
        System.arraycopy(d, (int) start, c, 0, c.length);
        boolean aes = x.method == 99;
        if (x.encrypted()) {
            if (password == null || password.isEmpty()) throw new NeedPassword();
            c = aes ? aes(c, x.strength, password) : zipCrypto(c, x, password);
        }
        byte[] r;
        try {
            r = x.realMethod == 8 ? inflate(c) : x.realMethod == 0 ? c : null;
        } catch (IOException e) {
            if (x.encrypted() && !aes) throw new BadPassword();
            throw e;
        }
        if (r == null) throw new IOException("Kiểu nén này chưa được hỗ trợ");
        if (!aes) {
            CRC32 crc = new CRC32();
            crc.update(r);
            if (crc.getValue() != x.crc) {
                if (x.encrypted()) throw new BadPassword();
                throw new IOException("File ZIP bị hỏng");
            }
        }
        return r;
    }

    private static byte[] inflate(byte[] c) throws IOException {
        Inflater f = new Inflater(true);
        try {
            f.setInput(c);
            ByteArrayOutputStream out = new ByteArrayOutputStream(c.length * 3);
            byte[] b = new byte[16384];
            while (!f.finished()) {
                int n = f.inflate(b);
                if (n == 0 && (f.needsInput() || f.needsDictionary())) throw new IOException("File ZIP bị hỏng");
                out.write(b, 0, n);
                if (out.size() > MAX) throw new IOException("File quá lớn");
            }
            return out.toByteArray();
        } catch (java.util.zip.DataFormatException e) {
            throw new IOException("File ZIP bị hỏng");
        } finally {
            f.end();
        }
    }

    static byte[] pbkdf2(String algo, byte[] pass, byte[] salt, int rounds, int len) throws Exception {
        Mac m = Mac.getInstance(algo);
        m.init(new SecretKeySpec(pass, algo));
        byte[] out = new byte[len];
        int h = m.getMacLength();
        for (int block = 1, at = 0; at < len; block++, at += h) {
            m.update(salt);
            byte[] u = m.doFinal(new byte[]{(byte) (block >>> 24), (byte) (block >>> 16), (byte) (block >>> 8), (byte) block});
            byte[] t = u.clone();
            for (int i = 1; i < rounds; i++) {
                u = m.doFinal(u);
                for (int j = 0; j < h; j++) t[j] ^= u[j];
            }
            System.arraycopy(t, 0, out, at, Math.min(h, len - at));
        }
        return out;
    }

    private static byte[] aes(byte[] b, int strength, String password) throws IOException {
        if (strength < 1 || strength > 3) throw new IOException("Kiểu mã hóa này chưa được hỗ trợ");
        int k = 8 + strength * 8, sl = k / 2, n = b.length - sl - 12;
        if (n < 0) throw new IOException("File ZIP bị hỏng");
        try {
            byte[] salt = java.util.Arrays.copyOf(b, sl);
            byte[] key = pbkdf2("HmacSHA1", password.getBytes(StandardCharsets.UTF_8), salt, 1000, 2 * k + 2);
            if (key[2 * k] != b[sl] || key[2 * k + 1] != b[sl + 1]) throw new BadPassword();
            Mac m = Mac.getInstance("HmacSHA1");
            m.init(new SecretKeySpec(key, k, k, "HmacSHA1"));
            m.update(b, sl + 2, n);
            byte[] tag = m.doFinal();
            for (int i = 0; i < 10; i++) if (tag[i] != b[sl + 2 + n + i]) throw new BadPassword();
            // CTR với bộ đếm little-endian, bắt đầu từ 1
            byte[] ctr = new byte[(n + 15) / 16 * 16];
            for (int i = 0; i < ctr.length / 16; i++) {
                int v = i + 1;
                for (int j = 0; j < 4; j++) ctr[i * 16 + j] = (byte) (v >>> 8 * j);
            }
            Cipher c = Cipher.getInstance("AES/ECB/NoPadding");
            c.init(Cipher.ENCRYPT_MODE, new SecretKeySpec(key, 0, k, "AES"));
            byte[] ks = c.doFinal(ctr), out = new byte[n];
            for (int i = 0; i < n; i++) out[i] = (byte) (ks[i] ^ b[sl + 2 + i]);
            return out;
        } catch (IOException e) {
            throw e;
        } catch (Exception e) {
            throw new IOException("Không giải mã được file", e);
        }
    }

    private static final int[] CRC = new int[256];
    static {
        for (int i = 0; i < 256; i++) {
            int c = i;
            for (int j = 0; j < 8; j++) c = (c & 1) != 0 ? c >>> 1 ^ 0xEDB88320 : c >>> 1;
            CRC[i] = c;
        }
    }
    private static byte[] zipCrypto(byte[] c, Entry x, String password) throws IOException {
        if (c.length < 12) throw new IOException("File ZIP bị hỏng");
        int[] k = {0x12345678, 0x23456789, 0x34567890};
        for (byte b : password.getBytes(StandardCharsets.UTF_8)) mix(k, b);
        byte[] out = new byte[c.length - 12];
        for (int i = 0; i < c.length; i++) {
            int t = (k[2] | 2) & 0xffff;
            byte p = (byte) (c[i] ^ (t * (t ^ 1) >>> 8));
            mix(k, p);
            if (i == 11) {
                int want = (x.flag & 8) != 0 ? x.time >>> 8 : (int) (x.crc >>> 24);
                if ((p & 255) != (want & 255)) throw new BadPassword();
            }
            if (i >= 12) out[i - 12] = p;
        }
        return out;
    }
    private static void mix(int[] k, byte b) {
        k[0] = k[0] >>> 8 ^ CRC[(k[0] ^ b) & 255];
        k[1] = (k[1] + (k[0] & 255)) * 134775813 + 1;
        k[2] = k[2] >>> 8 ^ CRC[(k[2] ^ k[1] >>> 24) & 255];
    }

    /** Trả về nội dung .xlsx: chính file này, hoặc file .xlsx đầu tiên bên trong ZIP. */
    static byte[] findXlsx(byte[] data, String password) throws IOException {
        if (!isZip(data)) {
            if (data.length > 8 && (data[0] & 255) == 0xD0 && (data[1] & 255) == 0xCF)
                throw new IOException("File này là Excel đời cũ (.xls) hoặc Excel có đặt mật khẩu. Hãy lưu lại thành .xlsx rồi nhập.");
            throw new IOException("App chỉ đọc được file .zip hoặc .xlsx");
        }
        ZipReader z = new ZipReader(data);
        List<Entry> all = z.entries();
        String other = "";
        for (Entry x : all) if (x.name.equals("[Content_Types].xml")) return data;
        for (Entry x : all) {
            if (x.name.startsWith("__MACOSX") || x.name.endsWith("/")) continue;
            if (x.name.toLowerCase(Locale.ROOT).endsWith(".xlsx")) return z.read(x, password);
            other = x.name.substring(x.name.lastIndexOf('.') + 1);
        }
        throw new IOException(other.isEmpty() ? "File ZIP trống" : "Trong ZIP chỉ có file ." + other + ", app cần file .xlsx");
    }
}
