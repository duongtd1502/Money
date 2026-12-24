'use strict';
/* Phần tính toán, không đụng tới giao diện, để chạy thử được bằng Node. */
const I = {
  an: 'M7 3v7M4 3v5a3 3 0 0 0 6 0V3M7 11v10M17 21v-7M17 14c-2 0-3-2-3-5s1-6 3-6z', cho: 'M4 10h16l-2 10H6zM8 10l3-6M16 10l-3-6',
  sam: 'M5 8h14l-1 12H6zM9 8V7a3 3 0 0 1 6 0v1', nha: 'M4 11l8-7 8 7M6 9.5V20h12V9.5M10 20v-6h4v6', di: 'M5 16v-4l2-6h10l2 6v4zM5 12h14M7 16v3M17 16v3',
  be: 'M12 21a8 8 0 1 0 0-16 8 8 0 0 0 0 16M12 5c0-2 1-3 3-2M9 12h.01M15 12h.01M9 15.5c2 1.6 4 1.6 6 0', sk: 'M12 5v14M5 12h14',
  hh: 'M4 10h16v10H4zM3 7h18v3H3zM12 7v13M12 7C8 7 7 3 9.5 3S12 7 12 7s0-4 2.5-4S16 7 12 7', vi: 'M4 7h14a2 2 0 0 1 2 2v9H6a2 2 0 0 1-2-2zM4 7l11-3v3M16 13h.01',
  tim: 'M12 20s-7.5-4.6-7.5-10A4.2 4.2 0 0 1 12 7.5 4.2 4.2 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z', doi: 'M4 9h13l-3-3M20 15H7l3 3', ch: 'M6 12h.01M12 12h.01M18 12h.01',
  hoi: 'M9 9a3 3 0 1 1 4.5 2.6c-1 .6-1.5 1.2-1.5 2.4M12 18h.01', heo: 'M4 11c0-3 3-5 7-5s8 2 8 6c0 2-1 3-2 4v3h-3v-2h-4v2H7v-3c-2-1-3-3-3-5zM15 10h.01', vao: 'M12 5v13M6 12.5l6 6 6-6',
  luong: 'M4 8h16v11H4zM9 8V5h6v3M4 13h16'
};
/* k: chi = tính vào chi tiêu, ra = tiền ra nhưng không phải chi tiêu, vao = tiền vào */
const C = {
  an: ['Ăn uống', '#C2500F', I.an, 'chi'], cho: ['Đi chợ', '#3F7A1E', I.cho, 'chi'], sam: ['Mua sắm', '#B8420A', I.sam, 'chi'],
  nha: ['Nhà, hóa đơn', '#2F62C9', I.nha, 'chi'], di: ['Đi lại', '#1F7A8C', I.di, 'chi'], be: ['Cho bé', '#B0502F', I.be, 'chi'],
  sk: ['Sức khỏe', '#B3261E', I.sk, 'chi'], hh: ['Hiếu hỷ', '#7A45B8', I.hh, 'chi'], shopee: ['Ví ShopeePay', '#B8420A', I.sam, 'chi'],
  momo: ['Ví MoMo', '#A8326E', I.vi, 'chi'], vi: ['Ví khác', '#2F62C9', I.vi, 'chi'], khac: ['Khác', '#62626A', I.ch, 'chi'], no: ['Chưa phân loại', '#A86400', I.hoi, 'chi'],
  vo: ['Chuyển cho vợ', '#A8326E', I.tim, 'ra'], vay: ['Vay, trả nợ', '#62626A', I.doi, 'ra'], minh: ['Tài khoản của mình', '#1F7A8C', I.doi, 'ra'],
  tk: ['Gửi tiết kiệm', '#2F62C9', I.heo, 'ra'], hoan: ['Nạp rồi rút lại', '#77777F', I.doi, 'ra'],
  luong: ['Lương', '#0A6B5D', I.luong, 'vao'], vovao: ['Vợ chuyển', '#A8326E', I.tim, 'vao'], tkve: ['Tất toán tiết kiệm', '#2F62C9', I.heo, 'vao'],
  virut: ['Rút từ ví', '#7A45B8', I.vi, 'vao'], hoanvao: ['Rút lại ví', '#77777F', I.doi, 'vao'], minhvao: ['Từ tài khoản của mình', '#1F7A8C', I.doi, 'vao'],
  vayvao: ['Vay, được trả nợ', '#62626A', I.doi, 'vao'], lai: ['Lãi số dư', '#0A6B5D', I.vao, 'vao'], khacvao: ['Người khác chuyển đến', '#0A6B5D', I.vao, 'vao']
};
const OUT = ['an', 'cho', 'sam', 'nha', 'di', 'be', 'sk', 'hh', 'vo', 'vay', 'minh', 'khac'];
const IN = ['luong', 'vovao', 'minhvao', 'vayvao', 'khacvao'];
const PAIR = { vo: 'vovao', minh: 'minhvao', vay: 'vayvao' };

const norm = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().replace(/\s+/g, ' ').trim();
const fmt = (n) => String(Math.abs(Math.round(n))).replace(/\B(?=(\d{3})+$)/g, '.');
const pad = (n) => String(n).padStart(2, '0');
const iso = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const at = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const dm = (s) => Number(s.slice(8)) + '/' + Number(s.slice(5, 7));
const dmy = (s) => dm(s) + '/' + s.slice(0, 4);
const WD = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
const txId = (t) => [t.d, t.o, t.i, t.s, t.r].join('|');

const empty = () => ({ v: 1, txns: [], rules: {}, over: {}, budget: {}, holder: '', set: { start: 1, startSet: false, voChi: false, lock: false, remind: false, keep: true, pass: '' } });

const KW = [
  ['cho', /bach hoa xanh|winmart|vinmart|co\.?op ?mart|lotte mart|aeon|big ?c\b|mega market|sieu thi|tap hoa/], ['be', /con cung|bibo mart|kids ?plaza|ta sua|mam non/],
  ['an', /highlands|coffee|ca ?phe|\bcafe|phuc long|starbucks|kfc|lotteria|jollibee|pizza|nha hang|quan an|tra sua|an uong/],
  ['di', /petrolimex|xang dau|\bgrab|xanh sm|\bbe group|vetc|epass|gui xe|taxi|ve tau|vietjet|vietnam airlines/],
  ['nha', /dien luc|\bevn|tien dien|tien nuoc|cap nuoc|internet|viettel|vnpt|fpt telecom|mobifone|vinaphone|tien nha|chung cu/],
  ['sk', /pharmacity|long chau|an khang|nha thuoc|benh vien|phong kham|nha khoa/], ['hh', /hanh phuc|mung cuoi|dam cuoi|phung vieng|phung dieu|chia buon|thoi noi/],
  ['sam', /shopee|lazada|tiki|the gioi di dong|dien may|fpt shop|uniqlo/]
];
/* Người ở đầu bên kia: cột Đối tác, hoặc tên người gửi nằm trong nội dung */
function who(t) {
  if (t.p) return t.p;
  const m = /^(.{4,60}?)\s+(chuyen tien|chuyen khoan|chuyen|ck)\b/i.exec(t.m || '');
  return m ? m[1].replace(/^.*,/, '').trim() : '';
}
function wallet(t) { const m = /(shopeepay|momo|zalopay|vnpay|viettelpay)/.exec(norm(t.m + ' ' + t.p)); return m ? m[1] : ''; }
function auto(t, holder) {
  const m = norm(t.m), p = norm(t.p), all = m + ' ' + p, w = wallet(t);
  if (t.i) {
    if (/tiet kiem/.test(m)) return 'tkve';
    if (/tra lai|lai so du|lai nhap goc|interest/.test(m)) return 'lai';
    if (/rut vi|rut tien/.test(m) && w) return 'virut';
    if (/\bluong\b|salary/.test(m) || (holder && norm(who(t)) === norm(holder))) return 'luong';
    return 'khacvao';
  }
  if (/tiet kiem/.test(m)) return 'tk';
  if (w === 'shopeepay') return 'shopee';
  if (w === 'momo') return 'momo';
  if (w) return 'vi';
  if (holder && p && p === norm(holder)) return 'minh';
  for (const [c, re] of KW) if (re.test(all)) return c;
  return 'no';
}
/* Gắn mục cho từng giao dịch. Thứ tự ưu tiên: sửa riêng, nạp rồi rút lại, quy tắc theo người, tự nhận biết. */
function tag(db) {
  const used = new Set(), pair = {};
  db.txns.forEach((t, k) => {
    if (!t.i || !/rut vi/.test(norm(t.m))) return;
    const w = wallet(t), lim = at(t.d) - 3 * 864e5;
    for (let j = k - 1; j >= 0 && at(db.txns[j].d) >= lim; j--) {
      const u = db.txns[j];
      if (u.o === t.i && !used.has(j) && /nap vi/.test(norm(u.m)) && wallet(u) === w) { used.add(j); pair[j] = 'hoan'; pair[k] = 'hoanvao'; break; }
    }
  });
  return db.txns.map((t, k) => {
    const id = txId(t), key = norm(who(t)), rule = db.rules[key], side = t.i ? 'i' : 'o';
    let c = db.over[id] || pair[k] || (rule && rule[side]) || auto(t, db.holder);
    if (!C[c]) c = t.i ? 'khacvao' : 'no';
    return Object.assign({}, t, { id, key, c, who: who(t), spend: !t.i && (C[c][3] === 'chi' || (c === 'vo' && db.set.voChi)) });
  });
}
function setRule(db, key, name, side, c) {
  const r = Object.assign({ n: name }, db.rules[key]);
  r[side] = c;
  if (side === 'o') { if (PAIR[c]) r.i = PAIR[c]; else if (Object.values(PAIR).includes(r.i)) delete r.i; }
  db.rules[key] = r;
}
/* Trộn sao kê mới vào dữ liệu cũ, bỏ giao dịch đã có */
function merge(db, st) {
  const have = new Set(db.txns.map(txId)), add = [];
  let dup = 0;
  for (const t of st.txns) { const id = txId(t); if (have.has(id)) dup++; else { have.add(id); add.push(t); } }
  const n = Object.assign({}, db, { txns: db.txns.concat(add).map((t, i) => [t, i]).sort((a, b) => a[0].d < b[0].d ? -1 : a[0].d > b[0].d ? 1 : a[1] - b[1]).map((x) => x[0]), holder: db.holder || st.holder, set: Object.assign({}, db.set) });
  if (!n.set.startSet && st.from) {
    const d = Number(st.from.slice(8));
    if (d <= 28 && (at(st.to) - at(st.from)) / 864e5 >= 25) n.set.start = d;
    n.set.startSet = true;
  }
  return { db: n, added: add.length, dup };
}
function periodOf(d, start) { const x = at(d); if (x.getDate() < start) x.setMonth(x.getMonth() - 1, start); else x.setDate(start); return iso(x); }
function periodEnd(p) { const x = at(p); x.setMonth(x.getMonth() + 1); x.setDate(x.getDate() - 1); return iso(x); }
function periods(db) { return [...new Set(db.txns.map((t) => periodOf(t.d, db.set.start)))].sort().reverse(); }
function summary(all, p) {
  const end = periodEnd(p), tx = all.filter((t) => t.d >= p && t.d <= end), days = [], cat = {};
  for (let d = at(p); iso(d) <= end; d.setDate(d.getDate() + 1)) days.push({ d: iso(d), n: 0 });
  const ix = {}; days.forEach((x, i) => { ix[x.d] = i; });
  let spend = 0, out = 0, inn = 0;
  for (const t of tx) {
    const x = cat[t.c] = cat[t.c] || { c: t.c, n: 0, sum: 0 };
    x.n++; x.sum += t.o + t.i; out += t.o; inn += t.i;
    if (t.spend) { spend += t.o; days[ix[t.d]].n += t.o; }
  }
  return { p, end, tx, days, cat, spend, out, in: inn, bal: tx.length ? tx[tx.length - 1].s : 0 };
}
/* Những người nhận chưa rõ mục, khoản lớn trước */
function queue(all) {
  const g = {};
  for (const t of all) if (t.c === 'no') {
    const k = t.key || t.id, x = g[k] = g[k] || { key: t.key, id: t.id, name: t.who, memo: t.m, n: 0, sum: 0, min: Infinity, max: 0, days: [], inN: 0, inSum: 0 };
    x.n++; x.sum += t.o; x.min = Math.min(x.min, t.o); x.max = Math.max(x.max, t.o); x.days.push(t.d);
  }
  for (const t of all) if (t.i && t.key && g[t.key]) { g[t.key].inN++; g[t.key].inSum += t.i; }
  return Object.values(g).sort((a, b) => b.sum - a.sum);
}
const SHORT = /^(cong ty|cty|ngan hang|ho kinh doanh|ctcp)/;
function nice(s) {
  if (!s) return 'Không rõ người nhận';
  if (/^m service/i.test(s)) return 'MoMo';
  if (/^shopeepay/i.test(s)) return 'ShopeePay';
  if (s !== s.toUpperCase() && !/^[a-z ]+$/.test(s)) return s;
  const t = s.toLowerCase().replace(/(^|[\s.])\S/g, (c) => c.toUpperCase()).replace(/[^\s]+/g, (w) => /^[^aeiouy\d]{2,}$/i.test(w) && w.length < 6 ? w.toUpperCase() : w);
  return SHORT.test(norm(s)) ? t.replace(/^(Cong Ty|Cty) (Co Phan|Cp|Tnhh Mtv|Tnhh)( Thuong Mai| Tm\b)?\s*/i, '').replace(/^Ho Kinh Doanh\s*/, 'Hộ KD ') : t;
}
function title(t) {
  if (t.c === 'tk' || t.c === 'tkve' || t.c === 'lai' || t.c === 'hoan' || t.c === 'hoanvao') return C[t.c][0] + (t.c[0] === 'h' ? ' ' + nice(t.p) : '');
  if (t.c === 'luong' && !t.p) return 'Lương';
  return nice(t.who || t.m);
}
if (typeof module !== 'undefined') module.exports = { C, OUT, IN, norm, fmt, empty, tag, merge, setRule, periods, periodOf, periodEnd, summary, queue, nice, title, txId, who, auto };
