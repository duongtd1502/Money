package vn.vibecity.money;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.security.SecureRandom;
import java.util.Arrays;
import javax.crypto.AEADBadTagException;
import javax.crypto.Cipher;
import javax.crypto.spec.GCMParameterSpec;
import javax.crypto.spec.SecretKeySpec;

/** File sao lưu: "MONEY1" + salt(16) + iv(12) + AES-256-GCM, khóa lấy từ mật khẩu người dùng đặt. */
final class Backup {
    private static final byte[] HEAD = "MONEY1".getBytes(StandardCharsets.US_ASCII);
    private static final int ROUNDS = 120000;
    private static Cipher cipher(int mode, String pass, byte[] salt, byte[] iv) throws Exception {
        byte[] k = ZipReader.pbkdf2("HmacSHA256", pass.getBytes(StandardCharsets.UTF_8), salt, ROUNDS, 32);
        Cipher c = Cipher.getInstance("AES/GCM/NoPadding");
        c.init(mode, new SecretKeySpec(k, "AES"), new GCMParameterSpec(128, iv));
        c.updateAAD(HEAD);
        return c;
    }
    static byte[] seal(String json, String pass) throws Exception {
        byte[] salt = new byte[16], iv = new byte[12];
        SecureRandom r = new SecureRandom();
        r.nextBytes(salt); r.nextBytes(iv);
        byte[] body = cipher(Cipher.ENCRYPT_MODE, pass, salt, iv).doFinal(json.getBytes(StandardCharsets.UTF_8));
        byte[] out = Arrays.copyOf(HEAD, 34 + body.length);
        System.arraycopy(salt, 0, out, 6, 16);
        System.arraycopy(iv, 0, out, 22, 12);
        System.arraycopy(body, 0, out, 34, body.length);
        return out;
    }
    static String open(byte[] b, String pass) throws Exception {
        if (b.length < 50 || !Arrays.equals(HEAD, Arrays.copyOf(b, 6))) throw new IOException("Đây không phải file sao lưu của Money");
        try {
            return new String(cipher(Cipher.DECRYPT_MODE, pass, Arrays.copyOfRange(b, 6, 22), Arrays.copyOfRange(b, 22, 34)).doFinal(b, 34, b.length - 34), StandardCharsets.UTF_8);
        } catch (AEADBadTagException e) {
            throw new ZipReader.BadPassword();
        }
    }
}
