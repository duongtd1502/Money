// Dữ liệu trong bài kiểm tra này là bịa.
const A = require('assert'), K = require('../app/src/main/assets/core.js');
let bal = 1e7;
const t = (d, p, m, o, i, r) => ({ d, p, b: '', m, r: r || '', o, i, s: (bal += i - o) });
const st = { holder: 'NGUYEN VAN THU', from: '2026-01-25', to: '2026-02-24', txns: [
  t('2026-01-25', '', 'NGUYEN VAN THU CHUYEN KHOAN', 0, 2e7), t('2026-01-26', 'M SERVICE JSC', 'NAP VI MOMO x', 300000, 0), t('2026-01-26', 'M SERVICE JSC', 'RUT VI MOMO x', 0, 300000),
  t('2026-01-27', 'M SERVICE JSC', 'NAP VI MOMO x', 100000, 0), t('2026-01-28', '', 'Gui tiet kiem Online', 5e6, 0), t('2026-01-31', 'LE THI B', 'chuyen tien', 2e6, 0),
  t('2026-02-01', '', 'LE THI B chuyen tien', 0, 1e6), t('2026-02-02', 'TRAN C', 'chuyen tien', 50000, 0), t('2026-02-24', 'HIGHLANDS COFFEE', 'order', 65000, 0)] };
let { db, added, dup } = K.merge(K.empty(), st);
A.deepStrictEqual([added, dup, db.set.start], [9, 0, 1]);
A.deepStrictEqual([K.range('month', '2026-08-15', db).from, K.range('month', '2026-08-15', db).to], ['2026-08-01', '2026-08-31']);
A.strictEqual(K.migrate({ set: { start: 25, startSet: true } }).set.start, 1);
A.strictEqual(K.migrate({ set: { start: 25, cal: true } }).set.start, 25);
A.deepStrictEqual(K.tabs('month', db, '2026-03-05').map((x) => x.t), ['1/2026', 'Tháng trước', 'Tháng này']);
A.deepStrictEqual(K.tabs('week', db, '2026-02-10').map((x) => x.t).slice(-4), ['Tuần trước', 'Tuần này', '16/2 – 22/2', '23/2 – 1/3']);
A.deepStrictEqual(K.tabs('quarter', db, '2026-08-05').map((x) => x.t), ['Quý 1/2026', 'Quý trước', 'Quý này']);
A.deepStrictEqual(K.tabs('year', K.empty(), '2026-08-05').map((x) => x.t), ['Năm nay']);
const sum = (n) => Array.from({ length: n }, (_, i) => ({ c: 'x' + i, sum: i + 1 })), s8 = K.slices(sum(8)), s10 = K.slices(sum(10));
A.deepStrictEqual([s8.length, s8[0].c, s8[7].c, Math.round(s8[7].a1)], [8, 'x7', 'x0', 360]);
A.deepStrictEqual([s10.length, s10[7].c, s10[7].n, s10[7].sum, Math.round(s10[7].a1)], [8, '', 3, 6, 360]);
A.deepStrictEqual(K.slices([]), []);
db.set.start = 25;
A.strictEqual(K.merge(db, st).added, 0);
let a = K.tag(db);
A.deepStrictEqual(a.map((x) => x.c), ['luong', 'hoan', 'hoanvao', 'momo', 'tk', 'no', 'khacvao', 'no', 'an']);
let q = K.queue(a);
A.deepStrictEqual(q.map((x) => [x.name, x.sum, x.inSum]), [['LE THI B', 2e6, 1e6], ['TRAN C', 50000, 0]]);
K.setRule(db, q[0].key, q[0].name, 'o', 'vo');
a = K.tag(db);
A.deepStrictEqual([a[5].c, a[6].c], ['vo', 'vovao']);
A.deepStrictEqual(K.periods(db), ['2026-01-25']);
const R = (u, d, c) => K.range(u, d, db, c), mon = R('month', '2026-02-01');
let s = K.summary(a, mon, K.buckets('month', mon));
A.deepStrictEqual([mon.from, mon.to, s.bars.length, s.spend, s.bal], ['2026-01-25', '2026-02-24', 31, 215000, bal]);
A.strictEqual(s.bars.reduce((x, y) => x + y.n, 0), s.spend);
A.deepStrictEqual([s.open, s.earn, s.open + s.in - s.out], [1e7, 2e7, s.bal]);
const ft = (r) => [r.from, r.to];
A.deepStrictEqual(ft(R('week', '2026-02-01')), ['2026-01-26', '2026-02-01']);
A.deepStrictEqual(ft(R('quarter', '2026-02-01')), ['2026-01-01', '2026-03-31']);
A.deepStrictEqual(ft(R('year', '2026-02-01')), ['2026-01-01', '2026-12-31']);
A.deepStrictEqual(ft(R('all', '2026-02-01')), ['2026-01-25', '2026-02-24']);
for (const [u, n] of [['day', 7], ['week', 7], ['quarter', 14], ['year', 12]]) {
  const r = R(u, '2026-02-02'), b = K.buckets(u, r);
  A.strictEqual(b.length, n, u);
  if (u !== 'day') { A.deepStrictEqual([b[0].from, b[n - 1].to], ft(r)); A.strictEqual(K.summary(a, r, b).bars.reduce((x, y) => x + y.n, 0), K.summary(a, r).spend); }
}
A.strictEqual(K.buckets('all', { from: '2020-01-01', to: '2026-12-31' }).length, 7);
// Trùng: mẫu file khác (thêm đuôi mã, thiếu số dư) vẫn nhận ra; hai lần mua giống nhau thì giữ
const mk = (r, s, d) => ({ d: d || '2026-03-01', p: 'QUAN A', b: '', m: 'x', r, o: 5000, i: 0, s });
let e = K.merge(K.empty(), { txns: [mk('FT1', 100), mk('FT2', 95), mk('', 0), mk('', 0)] });
A.strictEqual(e.added, 4);
A.deepStrictEqual([K.merge(e.db, { txns: [mk('FT1\\BNK', 100), mk('FT2', 0, '2026-03-02'), mk('FT3', 100)] })].map((x) => [x.added, x.dup])[0], [1, 2]);
const dd = Object.assign(K.empty(), { txns: [mk('FT1', 100), mk('FT1\\BNK', 100), mk('FT2', 100), mk('', 90), mk('', 90), mk('', 80)] });
A.deepStrictEqual(K.findDups(dd).filter((x) => x.sure).map((x) => x.k), [4, 1]);
A.deepStrictEqual(K.findDups(dd).filter((x) => !x.sure).map((x) => x.k), [5, 3]);
dd.notes[K.txId(dd.txns[1])] = 'ăn sáng';
K.dropTxns(dd, [4, 1]);
A.strictEqual(K.tag(dd)[0].note, 'ăn sáng');
A.strictEqual(K.tag(dd)[1].note, '');
A.strictEqual(K.findDups(dd).filter((x) => x.sure).length, 0);
{ const w = Object.assign(K.empty(), { txns: [mk('A', 1), mk('B', 2), mk('C', 3), mk('D', 4)] }); w.txns.forEach((x, i) => { x.o = [500000, 500001, 9e5, 7e5][i]; }); w.notes[K.txId(w.txns[2])] = 'x'; A.deepStrictEqual(K.unnoted(K.tag(w), K.range('month', '2026-03-01', w)).map((x) => x.r), ['D', 'B']); }
{ const w = Object.assign(K.empty(), { txns: st.txns.slice() }), b0 = K.summary(K.tag(w), K.range('month', '2026-02-01', w)); const id = K.addManual(w, { t: 'o', d: '2026-02-02', amt: 40000, c: 'an', note: 'Bánh bao', key: 'X' }); const a2 = K.tag(w), b1 = K.summary(a2, K.range('month', '2026-02-01', w)); A.deepStrictEqual([b1.spend - b0.spend, b1.bal, b1.open], [40000, b0.bal, b0.open]); A.strictEqual(K.title(a2.find((x) => x.id === id)), 'Bánh bao'); A.strictEqual(K.merge(w, st).added, 0); A.strictEqual(K.findDups(w).length, 0); K.dropManual(w, id); A.deepStrictEqual([w.txns.length, Object.keys(w.over).length], [st.txns.length, 0]); }
// Mục tự tạo và mục chọn thêm
const u = Object.assign(K.empty(), { txns: st.txns, cats: ['cafe', 'u1', 'zzz'], mine: [{ id: 'u1', n: '<b>Cá cảnh"', co: 'red', ic: 'x' }, { id: '__proto__', n: 'x' }] });
K.useCats(u);
A.deepStrictEqual([K.outCats(u), u.mine.length, K.C.u1[0]], [['cafe', 'u1', 'khac'], 1, 'bCá cảnh']);
A.strictEqual(K.tag(u)[8].c, 'cafe');
K.useCats(K.empty());
A.strictEqual(K.C.u1, undefined);
for (const [k, c] of Object.entries(K.C)) A.ok(c[2] && c[2][0] === 'M', 'thiếu biểu tượng ' + k);
db.set.voChi = true;
A.strictEqual(K.summary(K.tag(db), mon).spend, 2215000);
K.setRule(db, q[0].key, q[0].name, 'o', 'khac');
A.strictEqual(K.tag(db)[6].c, 'khacvao');
db.over[K.txId(db.txns[8])] = 'hh';
A.strictEqual(K.tag(db)[8].c, 'hh');
A.deepStrictEqual([K.periodOf('2026-03-01', 25), K.periodOf('2026-01-05', 25), K.periodEnd('2026-12-01')], ['2026-02-25', '2025-12-25', '2026-12-31']);
A.strictEqual(K.nice('CONG TY CO PHAN THUONG MAI XKZ'), 'XKZ');
console.log('JS: đạt');
