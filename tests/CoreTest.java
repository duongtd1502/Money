package vn.vibecity.money;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.ArrayList;
import java.util.Base64;
import java.util.List;

/** Dữ liệu trong bài kiểm tra này là bịa. */
public class CoreTest {
    static final String AES = "UEsDBDMAAQBjAAAAAAAAAAAAMQAAAEAAAAAIAAsAdGh1Lnhsc3gBmQcAAgBBRQMIAAABAgMEBQYHCAkKCwwNDg+siHgkO5GnPthW1LPYt9RJb9TquKJ4AMKTd/c6iVGmnfhQSwECMwAzAAEAYwAAAAAAAAAAADEAAABAAAAACAALAAAAAAAAAAAAAAAAAAAAdGh1Lnhsc3gBmQcAAgBBRQMIAFBLBQYAAAAAAQABAEEAAABiAAAAAAA=";
    static final String CLASSIC = "UEsDBBQACQAIAOV1mF0Nb6yMIQAAAEAAAAAIABwAdGh1Lnhsc3hVVAkAA/7NLGv+zSxrdXgLAAEEAAAAAAQAAAAA19tIldKJkqjDPDy/bmoP4toTfWPgeTONwN9otZfNUYxWUEsHCA1vrIwhAAAAQAAAAFBLAQIeAxQACQAIAOV1mF0Nb6yMIQAAAEAAAAAIABgAAAAAAAEAAACkgQAAAAB0aHUueGxzeFVUBQAD/s0sa3V4CwABBAAAAAAEAAAAAFBLBQYAAAAAAQABAE4AAABzAAAAAAA=";
    static void ok(boolean b, String m) { if (!b) throw new AssertionError(m); }
    static void zip(String b64, String label) throws Exception {
        byte[] z = Base64.getDecoder().decode(b64);
        ok(new String(ZipReader.findXlsx(z, "mat-khau")).startsWith("PK-noi-dung-thu"), label);
        try { ZipReader.findXlsx(z, ""); ok(false, label + ": phải hỏi mật khẩu"); } catch (ZipReader.NeedPassword e) { }
        try { ZipReader.findXlsx(z, "sai"); ok(false, label + ": phải báo sai"); } catch (ZipReader.BadPassword e) { }
        for (int cut = 0; cut < z.length; cut += 7)
            try { ZipReader.findXlsx(java.util.Arrays.copyOf(z, cut), "mat-khau"); ok(false, label + ": file cụt"); } catch (IOException e) { }
    }
    static byte[] book(Object[]... rows) throws Exception {
        List<Object[]> l = new ArrayList<>(java.util.Arrays.asList(rows));
        ByteArrayOutputStream o = new ByteArrayOutputStream();
        XlsxWriter.write(o, l, new int[]{12, 12});
        return o.toByteArray();
    }
    public static void main(String[] a) throws Exception {
        zip(AES, "AES");
        if (!CLASSIC.isEmpty()) zip(CLASSIC, "ZipCrypto");
        Statement s = Statement.parse(book(
            new Object[]{"NGÂN HÀNG TMCP KỸ THƯƠNG VIỆT NAM"}, new Object[]{"Từ ngày/ From:", "01/02/2026", "Đến ngày/ To:", "28/02/2026"},
            new Object[]{"Tên khách hàng/ Customer name:", "NGUYEN VAN THU"}, new Object[]{"Số tài khoản/ Account no.:", "0000001234"},
            new Object[]{"Ngày giao dịch (1)\nTransaction Date", "Đối tác\nRemitter", "NH Đối tác\nRemitter Bank", "Diễn giải\nDetails", "Số bút toán\nTransaction No", "Nợ TKTT\nDebit", "Có TKTT\nCredit", "Số dư (2)\nBalance"},
            new Object[]{"Số dư đầu kỳ/ Opening balance", "", "", "", "", "", "", "1,000,000"},
            new Object[]{"02/02/2026", "QUAN A & B", "NH X", "thanh toan 0900000000 <b>", "FT1", "200,000", "", "800,000"},
            new Object[]{"03/02/2026", "", "", "luong", "FT2", "", 500000L, 1300000L}));
        ok(s.txns.size() == 2 && s.checked && s.bank.equals("Techcombank") && s.acc4.equals("1234") && s.holder.equals("NGUYEN VAN THU"), "sao kê: " + s.json());
        ok(s.from.equals("2026-02-01") && s.to.equals("2026-02-28"), "kỳ");
        ok(s.txns.get(0).memo.contains("•••000") && !s.json().contains("0900000000") && s.txns.get(0).party.equals("QUAN A & B"), "che số");
        Statement g = Statement.parse(book(new Object[]{"STT", "Ngày", "Nội dung", "Số tiền", "Số dư"},
            new Object[]{1L, "05/03/2026 10:00", "mua do", "-50.000 VND", "150.000"}, new Object[]{2L, "04/03/2026", "nhan tien", "+200.000", "200.000"}));
        ok(g.txns.get(0).in == 200000 && g.txns.get(1).out == 50000 && !g.checked, "mẫu một cột tiền: " + g.json());
        try { Statement.parse(book(new Object[]{"không có gì"})); ok(false, "phải báo lỗi"); } catch (IOException e) { }
        ok(Statement.money("1,234.56", false) == 1234 && Statement.money("1.234.567", false) == 1234567 && Statement.money("1.2E6", true) == 1200000 && Statement.money("abc", false) == 0, "số tiền");
        ok(Statement.date("45700", true).equals("2025-02-12"), "ngày Excel " + Statement.date("45700", true));
        byte[] b = Backup.seal("{\"xin\":\"chào\"}", "mật khẩu");
        ok(Backup.open(b, "mật khẩu").equals("{\"xin\":\"chào\"}"), "sao lưu");
        try { Backup.open(b, "khác"); ok(false, "sai mật khẩu sao lưu"); } catch (ZipReader.BadPassword e) { }
        System.out.println("Java: đạt");
    }
}
