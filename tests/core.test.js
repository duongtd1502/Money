// Dữ liệu trong bài kiểm tra này là bịa.
const A = require('assert'), K = require('../app/src/main/assets/core.js');
let bal = 1e7;
const t = (d, p, m, o, i, r) => ({ d, p, b: '', m, r: r || '', o, i, s: (bal += i - o) });
const st = { holder: 'NGUYEN VAN THU', from: '2026-01-25', to: '2026-02-24', txns: [
  t('2026-01-25', '', 'NGUYEN VAN THU CHUYEN KHOAN', 0, 2e7), t('2026-01-26', 'M SERVICE JSC', 'NAP VI MOMO x', 300000, 0), t('2026-01-26', 'M SERVICE JSC', 'RUT VI MOMO x', 0, 300000),
  t('2026-01-27', 'M SERVICE JSC', 'NAP VI MOMO x', 100000, 0), t('2026-01-28', '', 'Gui tiet kiem Online', 5e6, 0), t('2026-01-31', 'LE THI B', 'chuyen tien', 2e6, 0),
  t('2026-02-01', '', 'LE THI B chuyen tien', 0, 1e6), t('2026-02-02', 'TRAN C', 'chuyen tien', 50000, 0), t('2026-02-24', 'HIGHLANDS COFFEE', 'order', 65000, 0)] };
let { db, added, dup } = K.merge(K.empty(), st);
A.deepStrictEqual([added, dup, db.set.start], [9, 0, 25]);
A.strictEqual(K.merge(db, st).added, 0);
let a = K.tag(db);
A.deepStrictEqual(a.map((x) => x.c), ['luong', 'hoan', 'hoanvao', 'momo', 'tk', 'no', 'khacvao', 'no', 'an']);
let q = K.queue(a);
A.deepStrictEqual(q.map((x) => [x.name, x.sum, x.inSum]), [['LE THI B', 2e6, 1e6], ['TRAN C', 50000, 0]]);
K.setRule(db, q[0].key, q[0].name, 'o', 'vo');
a = K.tag(db);
A.deepStrictEqual([a[5].c, a[6].c], ['vo', 'vovao']);
A.deepStrictEqual(K.periods(db), ['2026-01-25']);
let s = K.summary(a, '2026-01-25');
A.deepStrictEqual([s.end, s.days.length, s.spend, s.bal], ['2026-02-24', 31, 215000, bal]);
A.strictEqual(s.days.reduce((x, y) => x + y.n, 0), s.spend);
db.set.voChi = true;
A.strictEqual(K.summary(K.tag(db), '2026-01-25').spend, 2215000);
K.setRule(db, q[0].key, q[0].name, 'o', 'khac');
A.strictEqual(K.tag(db)[6].c, 'khacvao');
db.over[K.txId(db.txns[8])] = 'hh';
A.strictEqual(K.tag(db)[8].c, 'hh');
A.deepStrictEqual([K.periodOf('2026-03-01', 25), K.periodOf('2026-01-05', 25), K.periodEnd('2026-12-01')], ['2026-02-25', '2025-12-25', '2026-12-31']);
A.strictEqual(K.nice('CONG TY CO PHAN THUONG MAI XKZ'), 'XKZ');
console.log('JS: đạt');
