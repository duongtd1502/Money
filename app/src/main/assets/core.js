'use strict';
/* Phần tính toán, không đụng tới giao diện, để chạy thử được bằng Node. */
const I = {
  an: 'M7 3v7M4 3v5a3 3 0 0 0 6 0V3M7 11v10M17 21v-7M17 14c-2 0-3-2-3-5s1-6 3-6z', cho: 'M4 10h16l-2 10H6zM8 10l3-6M16 10l-3-6',
  sam: 'M5 8h14l-1 12H6zM9 8V7a3 3 0 0 1 6 0v1', nha: 'M4 11l8-7 8 7M6 9.5V20h12V9.5M10 20v-6h4v6', di: 'M5 16v-4l2-6h10l2 6v4zM5 12h14M7 16v3M17 16v3',
  be: 'M12 21a8 8 0 1 0 0-16 8 8 0 0 0 0 16M12 5c0-2 1-3 3-2M9 12h.01M15 12h.01M9 15.5c2 1.6 4 1.6 6 0', sk: 'M12 5v14M5 12h14',
  hh: 'M4 10h16v10H4zM3 7h18v3H3zM12 7v13M12 7C8 7 7 3 9.5 3S12 7 12 7s0-4 2.5-4S16 7 12 7', vi: 'M4 7h14a2 2 0 0 1 2 2v9H6a2 2 0 0 1-2-2zM4 7l11-3v3M16 13h.01',
  tim: 'M12 20s-7.5-4.6-7.5-10A4.2 4.2 0 0 1 12 7.5 4.2 4.2 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z', doi: 'M4 9h13l-3-3M20 15H7l3 3', ch: 'M6 12h.01M12 12h.01M18 12h.01',
  hoi: 'M9 9a3 3 0 1 1 4.5 2.6c-1 .6-1.5 1.2-1.5 2.4M12 18h.01', heo: 'M4 11c0-3 3-5 7-5s8 2 8 6c0 2-1 3-2 4v3h-3v-2h-4v2H7v-3c-2-1-3-3-3-5zM15 10h.01', vao: 'M12 5v13M6 12.5l6 6 6-6',
  luong: 'M4 8h16v11H4zM9 8V5h6v3M4 13h16', cafe: 'M5 9h11v6a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4zM16 10h2a2 2 0 0 1 0 5h-2M8 5v1M12 4v2', bia: 'M6 8h9v12H6zM15 11h3v6h-3M6 8c-1-3 2-4 3-3 1-2 5-2 5 1 2 0 2 2 1 2',
  dien: 'M13 3L6 13h5l-1 8 8-11h-6z', nuoc: 'M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11', wifi: 'M4 10c5-4 11-4 16 0M7 13.5c3-2.5 7-2.5 10 0M10 17c1.3-1 2.7-1 4 0', lua: 'M12 3c1 4 5 5 5 11a5 5 0 0 1-10 0c0-2 1-3 2-4 1 1 2 1 2-1 0-2 0-4 1-6',
  khoa: 'M8 15a4 4 0 1 0 0-8 4 4 0 0 0 0 8M12 11h9M18 11v4', ghe: 'M6 4v9h12V4M4 13h16v4H4zM6 17v3M18 17v3', sua: 'M14 6a4 4 0 0 1 5 5l-9 9-4-4 9-9M14 6l3 3', xang: 'M5 20V5h9v15M4 20h11M8 9h3M14 10h2v6a2 2 0 0 0 4 0V9l-3-3',
  pbai: 'M5 4h14v16H5zM10 16V8h3a2.5 2.5 0 0 1 0 5h-3', bay: 'M3 13l18-8-6 15-3-6zM12 14l9-9', hoc: 'M3 9l9-4 9 4-9 4zM7 11v5c3 2 7 2 10 0v-5', binh: 'M9 8h6v12H9zM10 8V5h4v3M9 12h3M9 16h3', nguoi: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M5 20c1-4 4-5 7-5s6 1 7 5',
  cun: 'M8 11a1 1 0 1 0 0-2M12 9a1 1 0 1 0 0-2M16 11a1 1 0 1 0 0-2M12 12c-3 0-5 3-5 5s2 2 5 2 5 0 5-2-2-5-5-5', ao: 'M8 4L3 8l2 4 2-1v9h10v-9l2 1 2-4-5-4c-1 3-7 3-8 0', son: 'M9 11h6v9H9zM10 11V6l4-2v7', keo: 'M6 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4M6 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4M8 7l12 10M8 17L20 7',
  ta: 'M4 9v6M7 7v10M17 7v10M20 9v6M7 12h10', may: 'M4 5h16v11H4zM9 20h6M12 16v4', sach: 'M12 6c-2-2-5-2-8-1v13c3-1 6-1 8 1 2-2 5-2 8-1V5c-3-1-6-1-8 1zM12 6v13', phim: 'M4 6h16v12H4zM10 9.5v5l4-2.5z', game: 'M7 8h10a4 4 0 0 1 4 4v3a2 2 0 0 1-4 1l-1-1H8l-1 1a2 2 0 0 1-4-1v-3a4 4 0 0 1 4-4M8 11v2M7 12h2M16 12h.01',
  tay: 'M12 19s-6-4-6-8a3 3 0 0 1 6-1 3 3 0 0 1 6 1c0 4-6 8-6 8M4 21h16', khien: 'M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z', phan: 'M7 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4M17 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4M18 5L6 19', bank: 'M4 10l8-6 8 6zM6 10v7M10 10v7M14 10v7M18 10v7M4 20h16', giay: 'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6',
  len: 'M4 17l6-6 4 4 6-8M15 7h5v5', cua: 'M4 10l1-5h14l1 5M5 10v10h14V10M4 10h16M10 20v-5h4v5', sao: 'M12 4l2.5 5 5.5.8-4 3.9 1 5.5-5-2.7-5 2.7 1-5.5-4-3.9 5.5-.8z'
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
/* Các mục chi tiêu hay dùng, chia nhóm, để người dùng tick chọn */
const LIB = [
  ['Ăn uống', [['an'], ['cafe', 'Cà phê, trà sữa', '#8A5A2B', 'cafe'], ['cho'], ['nhau', 'Nhậu, liên hoan', '#A86400', 'bia']]],
  ['Nhà cửa', [['nha'], ['thuenha', 'Tiền thuê nhà', '#2F62C9', 'khoa'], ['dien', 'Tiền điện', '#A86400', 'dien'], ['nuoc', 'Tiền nước', '#1F7A8C', 'nuoc'], ['net', 'Internet, điện thoại', '#5B4BC4', 'wifi'], ['gas', 'Gas', '#C2500F', 'lua'], ['chungcu', 'Phí chung cư', '#4E6472', 'cua'], ['dodung', 'Đồ gia dụng', '#3F7A1E', 'ghe'], ['suanha', 'Sửa chữa nhà', '#62626A', 'sua']]],
  ['Đi lại', [['di'], ['xang', 'Xăng xe', '#B3261E', 'xang'], ['taxi', 'Taxi, xe công nghệ', '#3F7A1E', 'di'], ['guixe', 'Gửi xe, cầu đường', '#2F62C9', 'pbai'], ['suaxe', 'Sửa, bảo dưỡng xe', '#62626A', 'sua'], ['ve', 'Vé tàu, xe, máy bay', '#1F7A8C', 'bay']]],
  ['Gia đình', [['be'], ['bim', 'Bỉm, sữa', '#A8326E', 'binh'], ['hoc', 'Học phí', '#5B4BC4', 'hoc'], ['bome', 'Biếu bố mẹ', '#B8420A', 'tim'], ['giupviec', 'Giúp việc, trông trẻ', '#1F7A8C', 'nguoi'], ['thucung', 'Thú cưng', '#8A5A2B', 'cun']]],
  ['Cá nhân', [['sam'], ['quanao', 'Quần áo, giày dép', '#7A45B8', 'ao'], ['lamdep', 'Mỹ phẩm, làm đẹp', '#A8326E', 'son'], ['toc', 'Cắt tóc', '#4E6472', 'keo'], ['sk'], ['thuoc', 'Thuốc, khám bệnh', '#B3261E', 'sk'], ['gym', 'Thể thao, gym', '#3F7A1E', 'ta'], ['dientu', 'Đồ công nghệ', '#2F62C9', 'may'], ['sach', 'Sách, khóa học', '#5B4BC4', 'sach']]],
  ['Giải trí', [['dulich', 'Du lịch', '#1F7A8C', 'bay'], ['phim', 'Phim, vui chơi', '#7A45B8', 'phim'], ['game', 'Game', '#5B4BC4', 'game'], ['dangky', 'Gói app, thuê bao', '#4E6472', 'may']]],
  ['Quan hệ', [['hh'], ['qua', 'Quà tặng, lì xì', '#B3261E', 'hh'], ['tuthien', 'Từ thiện', '#A8326E', 'tay']]],
  ['Tài chính', [['baohiem', 'Bảo hiểm', '#2F62C9', 'khien'], ['tragop', 'Trả góp, lãi vay', '#A86400', 'phan'], ['phinh', 'Phí ngân hàng', '#4E6472', 'bank'], ['thue', 'Thuế, lệ phí', '#62626A', 'giay'], ['kinhdoanh', 'Kinh doanh', '#8A5A2B', 'cua'], ['dautu', 'Đầu tư', '#0A6B5D', 'len', 'ra'], ['vo'], ['vay'], ['minh']]]
];
for (const [, L] of LIB) for (const x of L) if (x[1]) C[x[0]] = [x[1], x[2], I[x[3]], x[4] || 'chi'];
const BASE = Object.keys(C), DEF = ['an', 'cho', 'sam', 'nha', 'di', 'be', 'sk', 'hh', 'vo', 'vay', 'minh'];
const COLORS = ['#0A6B5D', '#2F62C9', '#7A45B8', '#A8326E', '#B3261E', '#C2500F', '#A86400', '#3F7A1E', '#1F7A8C', '#4E6472'];
const ICONS = ['sao', 'tim', 'cafe', 'an', 'sam', 'nha', 'di', 'bay', 'hoc', 'may', 'cua', 'giay', 'nguoi', 'cun', 'ta', 'hh'];
const clean = (n) => String(n || '').replace(/[<>&"'`]/g, '').replace(/\s+/g, ' ').trim().slice(0, 28);
/* Bản 1.1.0 trở về trước tự lấy ngày bắt đầu tháng theo sao kê; từ 1.2.0 tháng theo đúng lịch */
function migrate(d) { if (d && d.set && !d.set.cal) { d.set.start = 1; d.set.cal = true; delete d.set.startSet; } return d; }
/* Nạp các mục tự tạo vào bảng mục; dữ liệu có thể đến từ file sao lưu nên phải lọc */
function useCats(db) {
  for (const k of Object.keys(C)) if (!BASE.includes(k)) delete C[k];
  db.mine = (Array.isArray(db.mine) ? db.mine : []).filter((x) => x && /^u[a-z0-9]{1,16}$/.test(x.id) && clean(x.n)).slice(0, 60)
    .map((x) => ({ id: x.id, n: clean(x.n), co: COLORS.includes(x.co) ? x.co : COLORS[0], ic: ICONS.includes(x.ic) ? x.ic : 'sao', k: x.k === 'ra' ? 'ra' : 'chi' }));
  for (const x of db.mine) C[x.id] = [x.n, x.co, I[x.ic], x.k];
  db.cats = (Array.isArray(db.cats) ? db.cats : DEF.slice()).filter((c) => C[c] && c !== 'khac');
}
/* Mục hiện khi phân loại, theo đúng thứ tự trong danh sách */
function outCats(db) { return LIB.flatMap((g) => g[1].map((x) => x[0])).concat(db.mine.map((x) => x.id)).filter((c) => db.cats.includes(c)).concat('khac'); }
const IN = ['luong', 'vovao', 'minhvao', 'vayvao', 'khacvao'];
/* Thu nhập thật; tiền tất toán tiết kiệm, rút ví, vay... chỉ là tiền chuyển chỗ */
const EARN = ['luong', 'lai', 'khacvao'];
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

const empty = () => ({ v: 1, txns: [], rules: {}, over: {}, notes: {}, budget: {}, cats: DEF.slice(), mine: [], holder: '', set: { start: 1, cal: true, unit: 'month', voChi: false, lock: false, remind: false, keep: true, pass: '' } });

const KW = [
  ['cho', /bach hoa xanh|winmart|vinmart|co\.?op ?mart|lotte mart|aeon|big ?c\b|mega market|sieu thi|tap hoa/], ['be', /con cung|bibo mart|kids ?plaza|ta sua|mam non/],
  ['an', /highlands|coffee|ca ?phe|\bcafe|phuc long|starbucks|kfc|lotteria|jollibee|pizza|nha hang|quan an|tra sua|an uong/],
  ['di', /petrolimex|xang dau|\bgrab|xanh sm|\bbe group|vetc|epass|gui xe|taxi|ve tau|vietjet|vietnam airlines/],
  ['nha', /dien luc|\bevn|tien dien|tien nuoc|cap nuoc|internet|viettel|vnpt|fpt telecom|mobifone|vinaphone|tien nha|chung cu/],
  ['sk', /pharmacity|long chau|an khang|nha thuoc|benh vien|phong kham|nha khoa/], ['hh', /hanh phuc|mung cuoi|dam cuoi|phung vieng|phung dieu|chia buon|thoi noi/],
  ['sam', /shopee|lazada|tiki|the gioi di dong|dien may|fpt shop|uniqlo/]
];
/* Mục chi tiết hơn, chỉ dùng khi người dùng đã chọn mục đó */
const FINE = [
  ['cafe', /highlands|coffee|ca ?phe|\bcafe|phuc long|starbucks|tra sua|katinat/], ['xang', /petrolimex|xang dau|pvoil/], ['taxi', /\bgrab|xanh sm|\bbe group|taxi/], ['guixe', /vetc|epass|gui xe/], ['ve', /ve tau|vietjet|vietnam airlines|bamboo airways|ve xe/],
  ['dien', /dien luc|\bevn|tien dien/], ['nuoc', /tien nuoc|cap nuoc|nuoc sach/], ['net', /internet|viettel|vnpt|fpt telecom|mobifone|vinaphone/], ['thuenha', /tien nha|thue nha|tien phong/], ['chungcu', /chung cu|phi quan ly/],
  ['bim', /ta sua|\bbim\b/], ['hoc', /hoc phi/], ['thuoc', /pharmacity|long chau|an khang|nha thuoc|benh vien|phong kham/], ['quanao', /uniqlo|canifa|\bzara/], ['dientu', /the gioi di dong|dien may|fpt shop|cellphones/], ['baohiem', /bao hiem|prudential|manulife|dai-ichi/], ['phinh', /phi (sms|dich vu|duy tri|chuyen tien|thuong nien)/]
];
/* Người ở đầu bên kia: cột Đối tác, hoặc tên người gửi nằm trong nội dung */
function who(t) {
  if (t.p) return t.p;
  const m = /^(.{4,60}?)\s+(chuyen tien|chuyen khoan|chuyen|ck)\b/i.exec(t.m || '');
  return m ? m[1].replace(/^.*,/, '').trim() : '';
}
function wallet(t) { const m = /(shopeepay|momo|zalopay|vnpay|viettelpay)/.exec(norm(t.m + ' ' + t.p)); return m ? m[1] : ''; }
function auto(t, holder, cats) {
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
  if (cats) for (const [c, re] of FINE) if (cats.includes(c) && re.test(all)) return c;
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
    let c = db.over[id] || pair[k] || (rule && rule[side]) || auto(t, db.holder, db.cats);
    if (!C[c]) c = t.i ? 'khacvao' : 'no';
    return Object.assign({}, t, { id, key, c, who: who(t), note: String((db.notes && db.notes[id]) || ''), spend: !t.i && (C[c][3] === 'chi' || (c === 'vo' && db.set.voChi)), earn: !!t.i && (EARN.includes(c) || (c === 'vovao' && db.set.voChi)) });
  });
}
function setRule(db, key, name, side, c) {
  const r = Object.assign({ n: name }, db.rules[key]);
  r[side] = c;
  if (side === 'o') { if (PAIR[c]) r.i = PAIR[c]; else if (Object.values(PAIR).includes(r.i)) delete r.i; }
  db.rules[key] = r;
}
/* Hai dòng có phải cùng một giao dịch không: 2 = chắc chắn, 1 = nghi ngờ, 0 = không */
const refOf = (t) => String(t.r || '').split('\\')[0].trim().toUpperCase();
function same(x, y) {
  if (x.o !== y.o || x.i !== y.i || (x.a && y.a && x.a !== y.a)) return 0;
  const p = refOf(x), q = refOf(y);
  if (p && q) return p !== q ? 0 : x.s === y.s || !x.s || !y.s ? 2 : 1;
  if (x.d !== y.d) return 0;
  if (x.s && x.s === y.s) return 2;
  return norm(x.m) === norm(y.m) && norm(who(x)) === norm(who(y)) ? 1 : 0;
}
function byAmount(txns) { const g = new Map(); txns.forEach((t, k) => { const a = t.o + '|' + t.i; if (!g.has(a)) g.set(a, []); g.get(a).push(k); }); return g; }
/* Quét dữ liệu đang có, trả về những dòng thừa */
function findDups(db) {
  const out = [];
  for (const g of byAmount(db.txns).values()) {
    const keep = [];
    for (const k of g) {
      let best = 0, w = -1;
      for (const j of keep) { const v = same(db.txns[k], db.txns[j]); if (v > best) { best = v; w = j; } }
      if (best) out.push({ k, of: w, sure: best === 2 });
      if (best < 2) keep.push(k);
    }
  }
  return out.sort((a, b) => b.sure - a.sure || b.k - a.k);
}
function dropTxns(db, ks) {
  const x = new Set(ks);
  /* ghi chú ở dòng bị xóa thì chuyển sang dòng được giữ */
  for (const f of findDups(db)) if (x.has(f.k) && !x.has(f.of)) { const a = txId(db.txns[f.k]), b = txId(db.txns[f.of]); if (db.notes && db.notes[a] && !db.notes[b]) db.notes[b] = db.notes[a]; }
  db.txns = db.txns.filter((t, k) => !x.has(k)); }
/* Trộn sao kê mới vào dữ liệu cũ. Mỗi dòng cũ chỉ khớp với một dòng mới, nên hai lần mua giống hệt nhau không bị mất. */
function merge(db, st) {
  const g = byAmount(db.txns), used = new Set(), add = [];
  let dup = 0;
  for (const t0 of st.txns) {
    const t = Object.assign({}, t0, st.acc4 ? { a: st.acc4 } : {});
    const free = (g.get(t.o + '|' + t.i) || []).filter((k) => !used.has(k)), eq = (k) => txId(db.txns[k]) === txId(t) && norm(db.txns[k].m) === norm(t.m) && same(db.txns[k], t);
    let k = free.find(eq);
    if (k === undefined) k = free.find((j) => same(db.txns[j], t) === 2);
    if (k !== undefined) { used.add(k); dup++; } else add.push(t);
  }
  const n = Object.assign({}, db, { txns: db.txns.concat(add).map((t, i) => [t, i]).sort((a, b) => a[0].d < b[0].d ? -1 : a[0].d > b[0].d ? 1 : a[1] - b[1]).map((x) => x[0]), holder: db.holder || st.holder, set: Object.assign({}, db.set) });
  return { db: n, added: add.length, dup };
}
function periodOf(d, start) { const x = at(d); if (x.getDate() < start) x.setMonth(x.getMonth() - 1, start); else x.setDate(start); return iso(x); }
function periodEnd(p) { const x = at(p); x.setMonth(x.getMonth() + 1); x.setDate(x.getDate() - 1); return iso(x); }
function periods(db) { return [...new Set(db.txns.map((t) => periodOf(t.d, db.set.start)))].sort().reverse(); }
const UNITS = [['day', 'Ngày'], ['week', 'Tuần'], ['month', 'Tháng'], ['quarter', 'Quý'], ['year', 'Năm'], ['all', 'Tất cả'], ['custom', 'Tùy chọn']];
const plus = (d, n) => { const x = at(d); x.setDate(x.getDate() + n); return iso(x); };
const monday = (d) => plus(d, -((at(d).getDay() + 6) % 7));
/* Khoảng [from, to] chứa ngày `d`. Tháng tính theo ngày bắt đầu kỳ; quý và năm theo lịch. */
function range(unit, d, db, cus) {
  const y = Number(d.slice(0, 4)), m = Number(d.slice(5, 7)), T = db.txns;
  if (unit === 'day') return { from: d, to: d, name: WD[at(d).getDay()] + ', ' + dmy(d) };
  if (unit === 'week') { const f = monday(d), t = plus(f, 6); return { from: f, to: t, name: dm(f) + ' – ' + dmy(t) }; }
  if (unit === 'quarter') { const q = Math.ceil(m / 3); return { from: iso(new Date(y, q * 3 - 3, 1)), to: iso(new Date(y, q * 3, 0)), name: 'Quý ' + q + '/' + y }; }
  if (unit === 'year') return { from: y + '-01-01', to: y + '-12-31', name: 'Năm ' + y };
  if (unit === 'all') { const f = T.length ? T[0].d : d, t = T.length ? T[T.length - 1].d : d; return { from: f, to: t, name: dmy(f) + ' – ' + dmy(t) }; }
  if (unit === 'custom' && cus) return { from: cus[0], to: cus[1], name: dmy(cus[0]) + ' – ' + dmy(cus[1]) };
  const f = periodOf(d, db.set.start), t = periodEnd(f);
  return { from: f, to: t, name: db.set.start === 1 ? 'Tháng ' + m + '/' + y : dm(f) + ' – ' + dmy(t) };
}
/* Các tab liên tiếp từ giao dịch đầu tiên đến hôm nay: ..., 10/2026, Tháng trước, Tháng này */
function tabs(unit, db, today) {
  const T = db.txns, L = [], W = { week: ['Tuần này', 'Tuần trước'], month: ['Tháng này', 'Tháng trước'], quarter: ['Quý này', 'Quý trước'], year: ['Năm nay', 'Năm trước'] }[unit];
  const lastD = T.length && T[T.length - 1].d > today ? T[T.length - 1].d : today, first = T.length && T[0].d < today ? T[0].d : today;
  const cur = range(unit, today, db), prev = range(unit, plus(cur.from, -1), db);
  for (let g = range(unit, lastD, db); L.length < 600; g = range(unit, plus(g.from, -1), db)) {
    const y = g.from.slice(0, 4), m = Number(g.from.slice(5, 7));
    const t = g.from === cur.from ? W[0] : g.from === prev.from ? W[1] : unit === 'week' ? dm(g.from) + ' – ' + dm(g.to) : unit === 'year' ? y : unit === 'quarter' ? 'Quý ' + Math.ceil(m / 3) + '/' + y : db.set.start === 1 ? m + '/' + y : dm(g.from) + ' – ' + dm(g.to);
    L.push({ from: g.from, to: g.to, t });
    if (g.from <= first) break;
  }
  return L.reverse();
}
/* Phần của biểu đồ tròn: tối đa 6 mục lớn, còn lại gộp vào một phần */
function slices(list) {
  const L = list.filter((x) => x.sum > 0).sort((a, b) => b.sum - a.sum), tot = L.reduce((a, x) => a + x.sum, 0);
  let big = L.filter((x, i) => i < 6 && x.sum / tot >= 0.02);
  if (L.length - big.length === 1) big = L;
  const rest = L.slice(big.length), out = big.map((x) => ({ c: x.c, sum: x.sum }));
  if (rest.length) out.push({ c: 'khac', sum: rest.reduce((a, x) => a + x.sum, 0) });
  let a = 0;
  for (const x of out) { x.p = x.sum / tot; x.a0 = a; a += x.p * 360; x.a1 = a; x.at = (x.a0 + x.a1) / 2; }
  /* đẩy các nhãn ra xa nhau để không đè lên nhau */
  const gap = Math.min(36, 330 / out.length);
  for (let k = 0; k < 80 && out.length > 1; k++) out.forEach((x, i) => { const y = out[(i + 1) % out.length], d = ((y.at - x.at) % 360 + 360) % 360, e = i + 1 === out.length && out.length === 2 ? gap : d; if (e < gap) { x.at -= (gap - e) / 2; y.at += (gap - e) / 2; } });
  return out;
}
/* Chia khoảng thành các cột của biểu đồ: theo ngày, tuần, tháng hoặc năm */
function buckets(unit, r) {
  const n = Math.round((at(r.to) - at(r.from)) / 864e5) + 1, out = [];
  if (unit === 'day') { const f = monday(r.from); for (let i = 0; i < 7; i++) { const d = plus(f, i); out.push({ from: d, to: d, t: ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'][i] }); } return out; }
  const step = n <= 35 ? 'day' : n <= 125 ? 'week' : n <= 1100 ? 'month' : 'year';
  for (let f = r.from; f <= r.to;) {
    const y = Number(f.slice(0, 4)), m = Number(f.slice(5, 7));
    let t = step === 'day' ? f : step === 'week' ? plus(monday(f), 6) : step === 'month' ? iso(new Date(y, m, 0)) : y + '-12-31';
    if (t > r.to) t = r.to;
    out.push({ from: f, to: t, t: unit === 'week' ? ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'][at(f).getDay()] : step === 'month' ? (unit === 'year' ? '' + m : m + '/' + String(y).slice(2)) : step === 'year' ? '' + y : dm(f) });
    f = plus(t, 1);
  }
  return out;
}
function summary(all, r, bars) {
  const tx = all.filter((t) => t.d >= r.from && t.d <= r.to), cat = {};
  let spend = 0, earn = 0, out = 0, inn = 0, bal = 0, open = null;
  for (const t of all) { if (t.d > r.to) break; if (t.man) continue; if (t.d < r.from) open = t.s; else if (open === null) open = t.s - t.i + t.o; bal = t.s; }
  for (const t of tx) {
    const x = cat[t.c] = cat[t.c] || { c: t.c, n: 0, sum: 0 };
    x.n++; x.sum += t.o + t.i; out += t.o; inn += t.i;
    if (t.spend) spend += t.o;
    if (t.earn) earn += t.i;
  }
  for (const b of bars || []) b.n = all.reduce((a, t) => t.spend && t.d >= b.from && t.d <= b.to ? a + t.o : a, 0);
  return { tx, bars, cat, spend, earn, open: open || 0, out, in: inn, bal };
}
/* Khoản tự nhập, ví dụ tiền mặt: không có số dư ngân hàng nên không tham gia tính số dư */
function addManual(db, x) {
  const t = { d: x.d, p: '', b: '', m: '', r: 'TAY' + x.key, o: x.t === 'o' ? x.amt : 0, i: x.t === 'i' ? x.amt : 0, s: 0, man: 1 }, id = txId(t);
  let k = db.txns.length; while (k > 0 && db.txns[k - 1].d > t.d) k--;
  db.txns.splice(k, 0, t); db.over[id] = x.c; if (x.note) db.notes[id] = x.note;
  return id;
}
function dropManual(db, id) { db.txns = db.txns.filter((t) => !(t.man && txId(t) === id)); delete db.over[id]; delete db.notes[id]; }
/* Các khoản lớn chưa có ghi chú, mới nhất trước */
const BIG = 500000;
function unnoted(all, r) { return all.filter((t) => t.o + t.i > BIG && !t.note && t.d >= r.from && t.d <= r.to).reverse(); }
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
  if (t.man) return t.note || 'Nhập tay';
  if (t.c === 'tk' || t.c === 'tkve' || t.c === 'lai' || t.c === 'hoan' || t.c === 'hoanvao') return C[t.c][0] + (t.c[0] === 'h' ? ' ' + nice(t.p) : '');
  if (t.c === 'luong' && !t.p) return 'Lương';
  return nice(t.who || t.m);
}
if (typeof module !== 'undefined') module.exports = { C, I, LIB, ICONS, IN, UNITS, useCats, outCats, findDups, dropTxns, addManual, dropManual, range, buckets, tabs, unnoted, BIG, slices, migrate, same, norm, fmt, empty, tag, merge, setRule, periods, periodOf, periodEnd, summary, queue, nice, title, txId, who, auto };
