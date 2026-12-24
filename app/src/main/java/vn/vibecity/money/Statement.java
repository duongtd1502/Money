package vn.vibecity.money;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.StringReader;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.text.Normalizer;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.TreeMap;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import javax.xml.parsers.SAXParserFactory;
import org.xml.sax.Attributes;
import org.xml.sax.InputSource;
import org.xml.sax.XMLReader;
import org.xml.sax.helpers.DefaultHandler;

/** Đọc sao kê .xlsx: tự tìm dòng tiêu đề, nên không phụ thuộc vị trí cột của một ngân hàng. */
final class Statement {
    static final class Txn { String date = "", party = "", bank = "", memo = "", ref = ""; long out, in, balance; }

    String bank = "Ngân hàng", holder = "", acc4 = "", from = "", to = "";
    boolean checked;
    final List<Txn> txns = new ArrayList<>();

    private static final class Cell { String s = ""; boolean num; }
    private static final Pattern DATE = Pattern.compile("(?<!\\d)(\\d{1,2})[/-](\\d{1,2})[/-](\\d{4})(?!\\d)");
    private static final String[][] BANKS = {
        {"ky thuong", "Techcombank"}, {"techcombank", "Techcombank"}, {"ngoai thuong", "Vietcombank"}, {"vietcombank", "Vietcombank"},
        {"cong thuong", "VietinBank"}, {"vietinbank", "VietinBank"}, {"dau tu va phat trien", "BIDV"}, {"bidv", "BIDV"},
        {"quan doi", "MB"}, {"a chau", "ACB"}, {"tien phong", "TPBank"}, {"viet nam thinh vuong", "VPBank"}, {"vpbank", "VPBank"},
        {"shinhan", "Shinhan"}, {"agribank", "Agribank"}, {"nong nghiep", "Agribank"}, {"sacombank", "Sacombank"}, {"quoc te", "VIB"},
        {"hdbank", "HDBank"}, {"phuong dong", "OCB"}, {"hang hai", "MSB"}};

    static String norm(String s) {
        return Normalizer.normalize(s, Normalizer.Form.NFD).replaceAll("\\p{M}+", "").replace('đ', 'd').replace('Đ', 'D')
            .toLowerCase(Locale.ROOT).replaceAll("\\s+", " ").trim();
    }
    /** Che số tài khoản, số điện thoại, số định danh nằm trong nội dung chuyển khoản. */
    static String mask(String s) {
        Matcher m = Pattern.compile("(?<![A-Za-z0-9])\\d{9,}(?![A-Za-z0-9])").matcher(s);
        StringBuffer b = new StringBuffer();
        while (m.find()) m.appendReplacement(b, "•••" + m.group().substring(m.group().length() - 3));
        return m.appendTail(b).toString();
    }
    private static boolean has(String s, String... keys) {
        for (String k : keys) if (s.contains(k)) return true;
        return false;
    }

    static Statement parse(byte[] xlsx) throws IOException {
        ZipReader z = new ZipReader(xlsx);
        List<String> shared = new ArrayList<>();
        List<ZipReader.Entry> sheets = new ArrayList<>();
        for (ZipReader.Entry e : z.entries()) {
            if (e.name.equals("xl/sharedStrings.xml")) shared = sharedStrings(z.read(e, null));
            else if (e.name.matches("xl/worksheets/[^/]+\\.xml")) sheets.add(e);
        }
        Statement best = null;
        for (ZipReader.Entry e : sheets) {
            Statement s = new Statement();
            s.fill(sheet(z.read(e, null), shared));
            if (best == null || s.txns.size() > best.txns.size()) best = s;
        }
        if (best == null || best.txns.isEmpty())
            throw new IOException("Không tìm thấy bảng giao dịch trong file. App cần các cột ngày, tiền ra (nợ) và tiền vào (có).");
        return best;
    }

    private static void sax(byte[] xml, DefaultHandler h) throws IOException {
        try {
            XMLReader r = SAXParserFactory.newInstance().newSAXParser().getXMLReader();
            r.setContentHandler(h);
            r.setErrorHandler(h);
            r.setEntityResolver((a, b) -> new InputSource(new StringReader("")));
            r.parse(new InputSource(new ByteArrayInputStream(xml)));
        } catch (Exception e) {
            throw new IOException("Không đọc được nội dung Excel", e);
        }
    }
    private static String tag(String local, String q) {
        String s = q == null || q.isEmpty() ? local : q;
        return s.substring(s.indexOf(':') + 1);
    }

    private static List<String> sharedStrings(byte[] xml) throws IOException {
        final List<String> out = new ArrayList<>();
        sax(xml, new DefaultHandler() {
            StringBuilder b; boolean t; int ph;
            @Override public void startElement(String u, String l, String q, Attributes a) {
                String n = tag(l, q);
                if (n.equals("si")) b = new StringBuilder(); else if (n.equals("rPh")) ph++; else if (n.equals("t")) t = ph == 0;
            }
            @Override public void endElement(String u, String l, String q) {
                String n = tag(l, q);
                if (n.equals("si")) out.add(b.toString()); else if (n.equals("rPh")) ph--; else if (n.equals("t")) t = false;
            }
            @Override public void characters(char[] c, int s, int n) { if (t && b != null) b.append(c, s, n); }
        });
        return out;
    }

    private static TreeMap<Integer, TreeMap<Integer, Cell>> sheet(byte[] xml, final List<String> shared) throws IOException {
        final TreeMap<Integer, TreeMap<Integer, Cell>> rows = new TreeMap<>();
        sax(xml, new DefaultHandler() {
            int row, col; String type; StringBuilder b; boolean on;
            @Override public void startElement(String u, String l, String q, Attributes a) {
                String n = tag(l, q);
                if (n.equals("row")) { row = a.getValue("r") == null ? row + 1 : Integer.parseInt(a.getValue("r")); col = 0; }
                else if (n.equals("c")) {
                    String r = a.getValue("r");
                    if (r == null) col++;
                    else { col = 0; for (int i = 0; i < r.length() && r.charAt(i) >= 'A'; i++) col = col * 26 + r.charAt(i) - 64; }
                    type = a.getValue("t"); b = new StringBuilder();
                } else if (n.equals("v") || n.equals("t")) on = true;
            }
            @Override public void characters(char[] c, int s, int n) { if (on && b != null) b.append(c, s, n); }
            @Override public void endElement(String u, String l, String q) {
                String n = tag(l, q);
                if (n.equals("v") || n.equals("t")) on = false;
                else if (n.equals("c")) {
                    String v = b.toString().trim();
                    if (v.isEmpty()) return;
                    Cell c = new Cell();
                    if ("s".equals(type)) { int i = Integer.parseInt(v); v = i < shared.size() ? shared.get(i).trim() : ""; }
                    else c.num = type == null || type.equals("n");
                    if (v.isEmpty()) return;
                    c.s = v;
                    if (!rows.containsKey(row)) rows.put(row, new TreeMap<Integer, Cell>());
                    rows.get(row).put(col, c);
                }
            }
        });
        return rows;
    }

    static long money(String s, boolean num) {
        try {
            if (num) return new BigDecimal(s).setScale(0, RoundingMode.HALF_UP).longValueExact();
            String t = s.replaceAll("(?i)vnd|vnđ|đ|₫|\\s|\\u00a0", "").replace('−', '-');
            boolean neg = t.startsWith("-") || t.startsWith("(");
            t = t.replaceAll("[()+-]", "");
            if (!t.matches("\\d[\\d.,]*")) return 0;
            Matcher dec = Pattern.compile("^(.*)[.,](\\d{1,2})$").matcher(t);
            if (dec.matches()) t = dec.group(1);
            long v = Long.parseLong(t.replaceAll("[.,]", ""));
            return neg ? -v : v;
        } catch (ArithmeticException | NumberFormatException e) {
            return 0;
        }
    }
    static String date(String s, boolean num) {
        if (num) {
            try {
                double v = Double.parseDouble(s);
                if (v < 30000 || v > 80000) return "";
                java.util.Calendar c = new java.util.GregorianCalendar(1899, 11, 30);
                c.add(java.util.Calendar.DATE, (int) v);
                return String.format(Locale.ROOT, "%04d-%02d-%02d", c.get(java.util.Calendar.YEAR), c.get(java.util.Calendar.MONTH) + 1, c.get(java.util.Calendar.DATE));
            } catch (NumberFormatException e) { return ""; }
        }
        Matcher m = DATE.matcher(s);
        if (!m.find()) return "";
        int d = Integer.parseInt(m.group(1)), mo = Integer.parseInt(m.group(2));
        return d < 1 || d > 31 || mo < 1 || mo > 12 ? "" : String.format(Locale.ROOT, "%s-%02d-%02d", m.group(3), mo, d);
    }

    private static Map<String, Integer> header(TreeMap<Integer, Cell> row) {
        Map<String, Integer> h = new TreeMap<>();
        for (Map.Entry<Integer, Cell> e : row.entrySet()) {
            String t = norm(e.getValue().s);
            if (t.length() > 80) continue;
            String k = has(t, "nh doi tac", "remitter bank", "ngan hang doi tac") ? "bank"
                : has(t, "doi tac", "remitter", "nguoi thu huong", "don vi thu huong", "beneficiary") ? "party"
                : has(t, "but toan", "transaction no", "ma giao dich", "tham chieu", "reference", "so ct") ? "ref"
                : has(t, "no tktt", "debit", "ghi no", "phat sinh no", "tien ra") ? "out"
                : has(t, "co tktt", "credit", "ghi co", "phat sinh co", "tien vao") ? "in"
                : has(t, "so du", "balance") ? "bal"
                : has(t, "dien giai", "noi dung", "mo ta", "details", "description", "remark") ? "memo"
                : has(t, "so tien", "amount") ? "amt"
                : has(t, "ngay", "date") ? "date" : null;
            if (k != null && !h.containsKey(k)) h.put(k, e.getKey());
        }
        return h.containsKey("date") && (h.containsKey("out") && h.containsKey("in") || h.containsKey("amt")) ? h : null;
    }
    private static String text(TreeMap<Integer, Cell> r, Map<String, Integer> h, String k) {
        Integer c = h.get(k);
        return c == null || r.get(c) == null ? "" : r.get(c).s.replaceAll("\\s+", " ").trim();
    }
    private static long num(TreeMap<Integer, Cell> r, Map<String, Integer> h, String k) {
        Integer c = h.get(k);
        return c == null || r.get(c) == null ? 0 : money(r.get(c).s, r.get(c).num);
    }

    private void fill(TreeMap<Integer, TreeMap<Integer, Cell>> rows) {
        Map<String, Integer> h = null;
        Long opening = null;
        StringBuilder top = new StringBuilder();
        for (TreeMap<Integer, Cell> r : rows.values()) {
            Map<String, Integer> nh = header(r);
            if (nh != null) { h = nh; continue; }
            if (h == null) { info(r, top); continue; }
            Cell dc = r.get(h.get("date"));
            String day = dc == null || dc.s.length() > 24 ? "" : date(dc.s, dc.num);
            if (day.isEmpty()) {
                StringBuilder b = new StringBuilder();
                for (Cell c : r.values()) b.append(norm(c.s)).append(' ');
                if (opening == null && has(b.toString(), "so du dau ky", "opening balance")) opening = num(r, h, "bal");
                continue;
            }
            Txn t = new Txn();
            t.date = day;
            t.party = text(r, h, "party"); t.bank = text(r, h, "bank"); t.memo = mask(text(r, h, "memo")); t.ref = text(r, h, "ref");
            if (h.containsKey("out")) { t.out = Math.abs(num(r, h, "out")); t.in = Math.abs(num(r, h, "in")); }
            else { long a = num(r, h, "amt"); if (a < 0) t.out = -a; else t.in = a; }
            t.balance = num(r, h, "bal");
            if (t.out != 0 || t.in != 0) txns.add(t);
        }
        if (txns.isEmpty()) return;
        String t = norm(top.toString());
        for (String[] b : BANKS) if (t.contains(b[0])) { bank = b[1]; break; }
        if (txns.get(0).date.compareTo(txns.get(txns.size() - 1).date) > 0) Collections.reverse(txns);
        if (from.isEmpty() || to.isEmpty()) { from = txns.get(0).date; to = txns.get(txns.size() - 1).date; }
        checked = opening != null && h.containsKey("bal");
        long bal = opening == null ? 0 : opening;
        for (Txn x : txns) {
            bal += x.in - x.out;
            if (bal != x.balance) checked = false;
            bal = x.balance;
        }
    }

    private void info(TreeMap<Integer, Cell> r, StringBuilder top) {
        List<Cell> v = new ArrayList<>(r.values());
        for (int i = 0; i < v.size(); i++) {
            String s = v.get(i).s, n = norm(s);
            top.append(s).append(' ');
            String after = s.contains(":") ? s.substring(s.lastIndexOf(':') + 1).trim() : "";
            String next = !after.isEmpty() ? after : i + 1 < v.size() ? v.get(i + 1).s : "";
            if (holder.isEmpty() && has(n, "ten khach hang", "customer name", "chu tai khoan", "account holder", "ten tai khoan")) holder = next;
            if (acc4.isEmpty() && has(n, "so tai khoan", "account no", "account number")) {
                String d = next.replaceAll("\\D", "");
                if (d.length() >= 6) acc4 = d.substring(d.length() - 4);
            }
            Matcher m = DATE.matcher(s);
            while (m.find()) {
                String d = date(m.group(), false);
                if (d.isEmpty()) continue;
                if (from.isEmpty()) from = d; else if (to.isEmpty() && d.compareTo(from) >= 0) to = d;
            }
        }
    }

    static String q(String s) {
        StringBuilder b = new StringBuilder("\"");
        for (char c : s.toCharArray())
            if (c == '"' || c == '\\') b.append('\\').append(c);
            else if (c < 32 || c == 0x2028 || c == 0x2029 || c == '<') b.append(String.format(Locale.ROOT, "\\u%04x", (int) c));
            else b.append(c);
        return b.append('"').toString();
    }
    String json() {
        StringBuilder b = new StringBuilder("{\"bank\":").append(q(bank)).append(",\"holder\":").append(q(holder)).append(",\"acc4\":").append(q(acc4))
            .append(",\"from\":").append(q(from)).append(",\"to\":").append(q(to)).append(",\"checked\":").append(checked).append(",\"txns\":[");
        for (int i = 0; i < txns.size(); i++) {
            Txn t = txns.get(i);
            if (i > 0) b.append(',');
            b.append("{\"d\":").append(q(t.date)).append(",\"p\":").append(q(t.party)).append(",\"b\":").append(q(t.bank)).append(",\"m\":").append(q(t.memo))
                .append(",\"r\":").append(q(t.ref)).append(",\"o\":").append(t.out).append(",\"i\":").append(t.in).append(",\"s\":").append(t.balance).append('}');
        }
        return b.append("]}").toString();
    }
}
