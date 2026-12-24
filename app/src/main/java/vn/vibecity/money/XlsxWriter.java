package vn.vibecity.money;

import java.io.IOException;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.zip.ZipEntry;
import java.util.zip.ZipOutputStream;

/** Ghi một bảng ra .xlsx. Giá trị Long là số, còn lại là chữ. */
final class XlsxWriter {
    private static String esc(String s) {
        return s.replaceAll("[\\x00-\\x08\\x0b\\x0c\\x0e-\\x1f]", "").replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace("\"", "&quot;");
    }
    private static void put(ZipOutputStream z, String name, String body) throws IOException {
        z.putNextEntry(new ZipEntry(name));
        z.write(("<?xml version=\"1.0\" encoding=\"UTF-8\" standalone=\"yes\"?>" + body).getBytes(StandardCharsets.UTF_8));
        z.closeEntry();
    }
    static void write(OutputStream out, List<Object[]> rows, int[] widths) throws IOException {
        String m = "http://schemas.openxmlformats.org/spreadsheetml/2006/main", r = "http://schemas.openxmlformats.org/officeDocument/2006/relationships",
            p = "http://schemas.openxmlformats.org/package/2006/", t = "application/vnd.openxmlformats-officedocument.spreadsheetml.";
        ZipOutputStream z = new ZipOutputStream(out);
        put(z, "[Content_Types].xml", "<Types xmlns=\"" + p + "content-types\"><Default Extension=\"rels\" ContentType=\"application/vnd.openxmlformats-package.relationships+xml\"/><Default Extension=\"xml\" ContentType=\"application/xml\"/><Override PartName=\"/xl/workbook.xml\" ContentType=\"" + t + "sheet.main+xml\"/><Override PartName=\"/xl/worksheets/sheet1.xml\" ContentType=\"" + t + "worksheet+xml\"/><Override PartName=\"/xl/styles.xml\" ContentType=\"" + t + "styles+xml\"/></Types>");
        put(z, "_rels/.rels", "<Relationships xmlns=\"" + p + "relationships\"><Relationship Id=\"rId1\" Type=\"" + r + "/officeDocument\" Target=\"xl/workbook.xml\"/></Relationships>");
        put(z, "xl/workbook.xml", "<workbook xmlns=\"" + m + "\" xmlns:r=\"" + r + "\"><sheets><sheet name=\"Giao dịch\" sheetId=\"1\" r:id=\"rId1\"/></sheets></workbook>");
        put(z, "xl/_rels/workbook.xml.rels", "<Relationships xmlns=\"" + p + "relationships\"><Relationship Id=\"rId1\" Type=\"" + r + "/worksheet\" Target=\"worksheets/sheet1.xml\"/><Relationship Id=\"rId2\" Type=\"" + r + "/styles\" Target=\"styles.xml\"/></Relationships>");
        put(z, "xl/styles.xml", "<styleSheet xmlns=\"" + m + "\"><fonts count=\"2\"><font><sz val=\"11\"/><name val=\"Calibri\"/></font><font><b/><sz val=\"11\"/><name val=\"Calibri\"/></font></fonts><fills count=\"2\"><fill><patternFill patternType=\"none\"/></fill><fill><patternFill patternType=\"gray125\"/></fill></fills><borders count=\"1\"><border/></borders><cellStyleXfs count=\"1\"><xf/></cellStyleXfs><cellXfs count=\"3\"><xf xfId=\"0\"/><xf xfId=\"0\" fontId=\"1\" applyFont=\"1\"/><xf xfId=\"0\" numFmtId=\"3\" applyNumberFormat=\"1\"/></cellXfs></styleSheet>");
        StringBuilder b = new StringBuilder("<worksheet xmlns=\"" + m + "\"><sheetViews><sheetView workbookViewId=\"0\"><pane ySplit=\"1\" topLeftCell=\"A2\" activePane=\"bottomLeft\" state=\"frozen\"/></sheetView></sheetViews><cols>");
        for (int i = 0; i < widths.length; i++) b.append("<col min=\"").append(i + 1).append("\" max=\"").append(i + 1).append("\" width=\"").append(widths[i]).append("\" customWidth=\"1\"/>");
        b.append("</cols><sheetData>");
        for (int i = 0; i < rows.size(); i++) {
            b.append("<row r=\"").append(i + 1).append("\">");
            Object[] row = rows.get(i);
            for (int j = 0; j < row.length; j++) {
                String ref = (char) ('A' + j) + "" + (i + 1);
                if (row[j] instanceof Long) b.append("<c r=\"").append(ref).append("\" s=\"2\"><v>").append(row[j]).append("</v></c>");
                else b.append("<c r=\"").append(ref).append("\" t=\"inlineStr\"").append(i == 0 ? " s=\"1\"" : "").append("><is><t xml:space=\"preserve\">").append(esc(String.valueOf(row[j]))).append("</t></is></c>");
            }
            b.append("</row>");
        }
        put(z, "xl/worksheets/sheet1.xml", b.append("</sheetData></worksheet>").toString());
        z.finish();
    }
}
