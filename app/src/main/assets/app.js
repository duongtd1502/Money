'use strict';
const N = window.Native;
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
const svg = (d, w, s) => `<svg aria-hidden="true" width="${w || 24}" height="${w || 24}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${s || 2}" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
const CHEV = `<span class="chev">${svg('M9 5l7 7-7 7', 18)}</span>`;
const sq = (c) => `<span class="sq" style="background:${C[c][1]};color:#fff">${svg(C[c][2])}</span>`;

const BLUE = '#0066D6', fmtS = (n) => (n < 0 ? '−' : '') + fmt(n);
let db = null, all = [], info = {};
const S = { scr: 'home', back: [], at: '', cus: null, sel: -1, tab: 'all', q: '', cat: '', file: null, pass: '', show: false, busy: '', lim: 300, hl: 80, cal: false, big: [], bigKey: '', nt: 'all', day: '', st: null, up: null, upMsg: '', skip: new Set(), pick: '' };
let sheet = null;

function toast(m) { const t = $('toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 3200); }
function call(name, ...a) { try { return N[name](...a); } catch (e) { toast('Có lỗi khi gọi hệ thống'); return ''; } }
function refresh() { useCats(db); all = tag(db); if (!UNITS.some((u) => u[0] === db.set.unit)) db.set.unit = 'month'; if (all.length && !S.at) S.at = all.some((t) => t.d >= range('month', today(), db).from) ? today() : last(); }
const today = () => iso(new Date());
const last = () => (all.length ? all[all.length - 1].d : iso(new Date()));
const unit = () => (db.set.unit === 'custom' && !S.cus ? 'month' : db.set.unit);
const rng = () => range(unit(), S.at || last(), db, S.cus);
/* Dải tab trượt ngang; riêng Ngày dùng mũi tên vì có quá nhiều ngày */
function strip(u) {
  const g = range(u, S.at || today(), db);
  const T = tabs(u, db, today()), now = range(u, today(), db).from;
  return `<div class="swrap"><div class="strip" role="group" aria-label="Chọn khoảng">${T.map((x) => `<button class="${x.from === g.from ? 'on' : ''}" aria-pressed="${x.from === g.from}" data-a="per" data-v="${x.from}">${x.t}</button>`).join('')}</div>${g.from !== now ? `<button class="now" data-a="per" data-v="${now}" aria-label="Về hiện tại">${svg('M4 6l7 6-7 6zM12 6l7 6-7 6zM21 6v12', 20, 1.8)}</button>` : ''}</div>`;
}
function ranger() {
  const u = unit(), g = rng(), end = last() > today() ? last() : today();
  const ar = (on, v, n, d) => u === 'day' ? `<button class="ic" ${on ? '' : 'disabled'} data-a="step" data-v="${v}" aria-label="${n}">${svg(d, 20, 2.4)}</button>` : '';
  return `${['week', 'month', 'quarter', 'year'].includes(u) ? strip(u) : `<div class="step">${ar(g.from > all[0].d, -1, 'Ngày trước', 'M15 5l-7 7 7 7')}<button class="pill" data-a="period"><span class="cut">${g.name}</span>${u === 'all' ? '' : svg('M6 9l6 6 6-6', 14, 2.6)}</button>${ar(g.to < end, 1, 'Ngày sau', 'M9 5l7 7-7 7')}</div>`}`;
}
const unitPill = () => `<button class="pill" data-a="units" aria-label="Xem theo">${svg('M5 5h14v15H5zM5 10h14M9 3v4M15 3v4', 17)}${UNITS.find((x) => x[0] === unit())[1]}${svg('M8 10l4-4 4 4M8 14l4 4 4-4', 15, 2.2)}</button>`;
/* Biểu đồ tròn có biểu tượng và phần trăm quanh vòng */
function donut(list, name) {
  const L = slices(list), P = (r, a, w) => { const x = (a - 90) * Math.PI / 180; return [98 + (w || r) * Math.cos(x), 92 + r * Math.sin(x)].map((v) => v.toFixed(1)); };
  if (!L.length) return `<svg viewBox="0 0 196 184" role="img" aria-label="${name}: chưa có"><circle cx="98" cy="92" r="29" fill="none" stroke="#E5E5EA" stroke-width="16"/></svg>`;
  const arc = (x) => { if (x.p > 0.999) return `<circle cx="98" cy="92" r="29" fill="none" stroke="${C[x.c][1]}" stroke-width="16"/>`; const [a, b] = [P(29, x.a0), P(29, x.a1)]; return `<path d="M${a} A29 29 0 ${x.p > 0.5 ? 1 : 0} 1 ${b}" fill="none" stroke="${C[x.c][1]}" stroke-width="16"/>`; };
  const pc = (p) => (p < 0.01 ? '<1' : Math.round(p * 100)) + '%';
  return `<svg viewBox="0 0 196 184" role="img" aria-label="${name}: ${L.map((x) => C[x.c][0] + ' ' + pc(x.p)).join(', ')}">${L.map(arc).join('')}${L.length > 1 ? L.map((x) => { const [a, b] = [P(20, x.a0), P(38, x.a0)]; return `<path d="M${a} L${b}" stroke="#fff" stroke-width="1.5"/>`; }).join('') : ''}${L.map((x) => { const m = P(37, (x.a0 + x.a1) / 2), e = P(47, x.at), i = P(56, x.at), t = P(77, x.at, 83), k = C[x.c]; return `<path d="M${m} L${e}" stroke="${k[1]}" stroke-width="1.5"/><circle cx="${i[0]}" cy="${i[1]}" r="11" fill="${k[1]}"/><g transform="translate(${i[0] - 7} ${i[1] - 7}) scale(.583)" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="${k[2]}"/></g><text x="${t[0]}" y="${+t[1] + 4}" text-anchor="middle" font-size="13" font-weight="600" fill="${k[1]}">${pc(x.p)}</text>`; }).join('')}</svg>`;
}
function save() { refresh(); if (call('save', JSON.stringify(db)) !== 'ok') toast('Chưa lưu được dữ liệu. Kiểm tra dung lượng máy.'); }
function go(scr, keep) { if (keep !== false && scr !== S.scr) S.back.push(S.scr); S.scr = scr; S.sel = -1; closeSheet(); $('toast').classList.remove('on'); render(); $('view').scrollTop = 0; }
function root(scr) { S.back = scr === 'home' ? [] : ['home']; S.scr = scr; S.sel = -1; S.day = ''; render(); $('view').scrollTop = 0; }
function goBack() {
  if (sheet) { closeSheet(); return true; }
  if (!S.back.length) return false;
  const b = S.back.pop(); S.scr = b; if (b !== 'file') S.st = null; render(); $('view').scrollTop = 0; return true;
}

/* Ghi chú gõ trong danh sách được lưu ngay, gộp lại mỗi 0,4 giây */
function flush() { clearTimeout(flush.t); if (!flush.on || !db) return; flush.on = false; save(); }
function typeNote(id, v) { const n = v.replace(/\s+/g, ' ').trim(); if (n) db.notes[id] = n; else delete db.notes[id]; flush.on = true; clearTimeout(flush.t); flush.t = setTimeout(flush, 400); }
const bigLeft = () => S.big.filter((id) => !db.notes[id]).length;
const bigHead = () => { const n = bigLeft(); return n ? 'Còn ' + n + ' khoản chưa ghi chú' : 'Đã ghi chú hết'; };
const V = {
  notes() {
    const g = rng(), key = g.from + g.to + S.nt;
    /* giữ nguyên danh sách khi đang gõ, để dòng vừa ghi không biến mất dưới tay */
    if (S.bigKey !== key) { S.bigKey = key; S.big = unnoted(all, g).filter((t) => S.nt === 'all' || (S.nt === 'in' ? t.i : t.o)).map((t) => t.id); }
    const by = new Map(all.map((t) => [t.id, t])), L = S.big.map((id) => by.get(id)).filter(Boolean);
    return `<div class="pg full"><div class="top"><button class="ic" data-a="back" aria-label="Quay lại">${svg('M15 5l-7 7 7 7', 22, 2.4)}</button>${unitPill()}</div><div><h1>Chưa ghi chú</h1><p class="mute s15" style="padding:2px 4px 0">Các khoản trên ${fmt(BIG)} ₫. Gõ xong là tự lưu.</p></div>${ranger()}
<div class="seg" style="grid-template-columns:repeat(3,minmax(0,1fr))">${[['all', 'Tất cả'], ['out', 'Tiền ra'], ['in', 'Tiền vào']].map(([k, n]) => `<button class="${S.nt === k ? 'on' : ''}" aria-pressed="${S.nt === k}" data-a="ntab" data-v="${k}">${n}</button>`).join('')}</div>
${L.length ? `<div id="bigHead" class="b s15" role="status" style="padding:0 6px">${bigHead()}</div>${L.slice(0, 200).map((t) => `<div class="card bn${t.note ? ' ok' : ''}"><button data-a="tx" data-v="${esc(t.id)}" style="width:100%;display:flex;align-items:center;gap:12px"><span class="sq" style="width:40px;height:40px;border-radius:20px;background:${C[t.c][1]};color:#fff">${svg(C[t.c][2])}</span><span style="flex:1;min-width:0"><span class="cut b" style="font-size:16px">${esc(title(t))}</span><span class="cut mute s14">${dm(t.d)}, ${C[t.c][0]}</span></span><span class="b num" style="font-size:16px;color:${t.i ? BLUE : RED}">${t.i ? '+' : '−'}${fmt(t.o + t.i)}</span></button><label class="box"><input data-note="${esc(t.id)}" maxlength="200" autocomplete="off" enterkeyhint="next" aria-label="Ghi chú cho ${esc(title(t))}" placeholder="Ghi chú khoản này" value="${esc(t.note)}"><span class="ck">${svg('M5 12l5 5 9-10', 16, 3)}</span></label></div>`).join('')}${L.length > 200 ? '<p class="mute s14" style="padding:0 6px">Đang hiện 200 khoản mới nhất. Chọn khoảng ngắn hơn để xem các khoản cũ.</p>' : ''}` : '<p class="mute s15" style="text-align:center;padding:36px 20px">Khoảng này không còn khoản nào trên 500.000 ₫ thiếu ghi chú.</p>'}</div>`;
  },
  err: () => `<div class="pg full"><div class="sp"></div><h1>Không mở được dữ liệu</h1><p class="mute s15" style="padding:0 4px">Dữ liệu trên máy không giải mã được. Bạn có thể khôi phục từ file sao lưu, hoặc xóa đi và nhập lại sao kê.</p><button class="btn" data-a="restore">Khôi phục từ file sao lưu</button><button class="btn bad" data-a="wipeAsk">Xóa và bắt đầu lại</button><div class="sp"></div></div>`,
  lock: () => `<div class="pg full" style="text-align:center"><div class="sp"></div><h1>Money đang khóa</h1><div class="sp"></div><button class="btn" data-a="unlock">Mở khóa</button></div>`,
  home() {
    if (!db.txns.length) return `<div class="pg"><h1>Tổng quan</h1><div class="card" style="padding:26px 20px;display:flex;flex-direction:column;gap:12px"><h2 style="padding:0">Chưa có sao kê nào</h2><p class="mute s15">Tải sao kê dạng Excel từ app ngân hàng, rồi chọn file ZIP hoặc XLSX ở đây.</p><button class="btn" data-a="go" data-v="file">Nhập sao kê</button><button class="link" data-a="restore">Khôi phục từ file sao lưu</button></div></div>`;
    const u = unit(), g = rng(), s = summary(all, g), q = queue(all).length, days = Math.round((at(g.to) - at(g.from)) / 864e5) + 1, can = days > 1 && days <= 31, big = unnoted(all, g).length, cal = S.cal && can;
    const tx = S.day && cal ? s.tx.filter((t) => t.d === S.day) : s.tx, net = s.in - s.out;
    return `<div class="pg"><div class="top">${unitPill()}<button class="ic" data-a="find" aria-label="Tìm giao dịch">${svg('M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14M20 20l-4-4', 21, 2.2)}</button></div>
<div style="text-align:center"><div class="mute s15">Số dư</div><div class="num" style="font-size:25px;line-height:32px;font-weight:700">${fmtS(s.bal)} ₫</div></div>${ranger()}
<div class="card" style="padding:0"><div style="padding:16px 18px 13px"><div class="kv"><span class="mute">Tiền vào</span><span class="num">${s.in ? '+' : ''}${fmt(s.in)} ₫</span></div><div class="kv"><span class="mute">Tiền ra</span><span class="num">${s.out ? '−' : ''}${fmt(s.out)} ₫</span></div><div class="kv s14"><span class="mute">Trong đó chi tiêu</span><span class="num mute">${fmt(s.spend)} ₫</span></div><div class="kv" style="justify-content:flex-end"><span class="num b" style="border-top:1px solid #C9C9CF;padding:7px 0 0 48px">${net < 0 ? '−' : net ? '+' : ''}${fmt(net)} ₫</span></div></div>
<div class="acts"><button data-a="go" data-v="report">${svg('M4 20v-7h4v7zM10 20V9h4v11zM16 20V4h4v16z', 20, 1.8)}Xem báo cáo</button>${can ? `<button data-a="cal" aria-expanded="${cal}">${svg('M5 5h14v15H5zM5 10h14M9 3v4M15 3v4', 20, 1.8)}${cal ? 'Ẩn lịch' : 'Hiện lịch'}${svg(cal ? 'M6 15l6-6 6 6' : 'M6 9l6 6 6-6', 15, 2.4)}</button>` : ''}</div></div>
${cal ? calendar(g, s) : ''}${q ? `<button class="card warn b s15" style="padding:15px 16px;display:flex;align-items:center;justify-content:space-between" data-a="classify"><span>${q} người nhận cần phân loại</span>${CHEV}</button>` : ''}${big ? `<button class="card b s15" style="padding:15px 16px;display:flex;align-items:center;justify-content:space-between" data-a="openNotes"><span>${big} khoản trên ${fmt(BIG)} ₫ chưa ghi chú</span>${CHEV}</button>` : ''}${book(tx)}</div>`;
  },
  report() {
    const u = unit(), g = rng(), s = summary(all, g, buckets(u, g)), B = s.bars, mx = Math.max(1, ...B.map((d) => d.n)), sel = B[S.sel];
    const rows = Object.values(s.cat).filter((c) => C[c.c][3] === 'chi' || (c.c === 'vo' && db.set.voChi)).sort((a, b) => b.sum - a.sum);
    const n = B.length, each = n <= 7 || u === 'year', ax = n < 5 ? B.map((_, i) => i) : [0, Math.round((n - 1) / 4), Math.round((n - 1) / 2), Math.round((n - 1) * 3 / 4), n - 1];
    const lit = (d, i) => !d.n ? '#D5D5DB' : (u === 'day' ? d.from === g.from : S.sel < 0 || S.sel === i) ? '#0066D6' : '#AFCDF1';
    const when = (d) => d.from === d.to ? WD[at(d.from).getDay()] + ', ' + dm(d.from) : dm(d.from) + ' – ' + dm(d.to);
    const net = s.earn - s.spend, top = Math.max(s.earn, s.spend, 1), skip = s.out - s.spend + s.in - s.earn;
    const inc = Object.values(s.cat).filter((c) => s.tx.some((t) => t.earn && t.c === c.c));
    const line = (n, v, k, co) => `<div class="b num" style="margin-top:14px;font-size:18px;color:${co}">${fmt(v)}</div><div class="hb"><i style="width:${Math.max(1, v / top * 100)}%;background:${co}"></i><span style="${v / top < 0.4 ? 'color:var(--ink);left:' + (v / top * 100 + 2) + '%' : ''}">${n}</span></div>`;
    const tile = (n, v, k, co) => `<button class="tile" data-a="cat" data-v="${k}"><span class="g"><span class="mute s14">${n}</span><span class="b num" style="display:block;color:${co}">${fmt(v)}</span></span>${CHEV}</button>`;
    return `<div class="pg"><div class="top"><button class="ic" data-a="back" aria-label="Đóng báo cáo">${svg('M6 6l12 12M18 6L6 18', 20, 2.4)}</button><span class="b">Báo cáo</span>${unitPill()}</div>${ranger()}
<div class="bal"><div><span class="mute">Số dư đầu</span><span class="num">${fmtS(s.open)} ₫</span></div><div><span class="mute">Số dư cuối</span><span class="num b">${fmtS(s.bal)} ₫</span></div></div>
${s.tx.length ? `<div class="card"><div class="top"><span class="b">Thu nhập ròng</span><button class="pos b s15" style="min-height:32px" data-a="go" data-v="flow">Xem chi tiết</button></div><div class="big" style="font-size:30px;line-height:38px;color:${net < 0 ? 'var(--red)' : BLUE}">${net < 0 ? '−' : '+'}${fmt(net)} ₫</div>${line('Khoản thu', s.earn, 'thu', BLUE)}${line('Khoản chi', s.spend, 'chi', 'var(--red)')}${skip ? `<p class="mute s13" style="margin-top:12px">Chưa tính ${fmt(skip)} ₫ tiền chuyển chỗ, như gửi tiết kiệm${db.set.voChi ? '' : ', chuyển qua lại với vợ'} và rút ví.</p>` : ''}</div>
<div class="card"><div class="b">Báo cáo theo nhóm</div><div class="tiles">${tile('Khoản thu', s.earn, '*thu', BLUE)}${tile('Khoản chi', s.spend, '*chi', 'var(--red)')}</div><div class="pies">${donut(inc, 'Khoản thu')}${donut(rows, 'Khoản chi')}</div></div>` : '<p class="mute s15" style="text-align:center;padding:24px 20px">Không có giao dịch trong khoảng này.</p>'}
${s.tx.length || u === 'day' ? `<div class="card"><div class="mute s15">Khoản chi${sel ? ' ' + when(sel) : u === 'day' ? ' ' + when(g) : ''}</div><div class="big" style="font-size:30px;line-height:38px">${fmt(sel ? sel.n : s.spend)} ₫</div>
<div class="bars" style="gap:${n > 14 ? 3 : 6}px">${B.map((d, i) => `<button data-a="bar" data-v="${i}" aria-label="${when(d)}: ${fmt(d.n)} đồng"><i style="height:${Math.max(3, Math.round(d.n / mx * 108))}px;background:${lit(d, i)}"></i></button>`).join('')}</div>
<div class="axis${each ? ' each' : ''}">${each ? B.map((d) => `<span>${d.t}</span>`).join('') : ax.map((i) => `<span>${B[i].t}</span>`).join('')}</div></div>` : ''}
${rows.length ? `<h2>Tiền đi đâu</h2><div class="list">${rows.map((c) => `<button class="row" style="border:0" data-a="cat" data-v="${c.c}">${sq(c.c)}<span class="g"><span style="display:flex;justify-content:space-between;gap:8px"><span class="cut">${C[c.c][0]}</span><span class="b num">${fmt(c.sum)} ₫</span></span><span class="track"><i style="width:${Math.max(1, c.sum / rows[0].sum * 100)}%;background:${C[c.c][1]}"></i></span></span></button>`).join('')}</div>` : ''}</div>`;
  },
  flow() {
    const s = summary(all, rng());
    const card = (t, total, rows) => `<div class="card" style="padding-bottom:6px"><div class="mute s15">${t}</div><div class="big" style="font-size:30px;line-height:38px">${fmt(total)} ₫</div><div class="flow" aria-hidden="true">${rows.map((r) => `<i style="flex:${r[1]} 1 0;background:${r[3]}"></i>`).join('')}</div>${rows.map((r) => `<button class="row" style="border-bottom:1px solid var(--line)" data-a="cat" data-v="${r[4]}"><span class="dot" style="background:${r[3]}"></span><span class="g">${r[0]}<span class="mute s13" style="display:block">${r[2]} giao dịch</span></span><span class="b num">${fmt(r[1])}</span></button>`).join('')}</div>`;
    const rs = (k) => Object.values(s.cat).filter((c) => C[c.c][3] === k && !(c.c === 'vo' && db.set.voChi)).map((c) => [C[c.c][0], c.sum, c.n, C[c.c][1], c.c]).sort((a, b) => b[1] - a[1]);
    const chi = s.tx.filter((t) => t.spend).length;
    const out = (chi ? [['Chi tiêu', s.spend, chi, RED, '*chi']] : []).concat(rs('ra')).sort((a, b) => b[1] - a[1]);
    return `<div class="pg"><div class="top" style="justify-content:flex-start"><button class="ic" data-a="back" aria-label="Quay lại">${svg('M15 5l-7 7 7 7', 22, 2.4)}</button><h1>Dòng tiền</h1><span class="sp"></span>${unitPill()}</div>${ranger()}${card('Tiền ra', s.out, out)}${card('Tiền vào', s.in, rs('vao'))}</div>`;
  },
  tx() {
    return `<div class="pg"><div class="top"><h1>Giao dịch</h1>${all.length ? unitPill() : ''}</div>${all.length ? ranger() : ''}
<label class="search">${svg('M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14M20 20l-4-4', 18, 2.4)}<input id="q" type="search" enterkeyhint="search" autocomplete="off" aria-label="Tìm giao dịch" placeholder="Tìm tên, nội dung hoặc số tiền" value="${esc(S.q)}"></label>
<div class="seg">${[['all', 'Tất cả'], ['chi', 'Chi tiêu'], ['ra', 'Không tính'], ['vao', 'Tiền vào']].map(([k, n]) => `<button class="${S.tab === k ? 'on' : ''}" aria-pressed="${S.tab === k}" data-a="tab" data-v="${k}">${n}</button>`).join('')}</div>
${S.cat ? `<button class="pill" style="align-self:flex-start" data-a="uncat">${S.cat === '*thu' ? 'Khoản thu' : C[S.cat][0]}${svg('M6 6l12 12M18 6L6 18', 14, 2.6)}</button>` : ''}<div id="txs" style="display:flex;flex-direction:column;gap:12px">${txList()}</div></div>`;
  },
  budget() {
    const mo = range('month', S.at || last(), db), s = summary(all, mo), B = db.budget, L = B.all || 0;
    const bar = (a, b, h) => `<span class="track" style="height:${h}px;border-radius:${h}px;background:var(--soft)"><i style="width:${Math.min(100, a / b * 100)}%;background:${a > b ? 'var(--red)' : 'var(--acc)'}"></i></span>`;
    const left = (a, b) => `<span class="b num ${a > b ? 'neg' : 'pos'}">${a > b ? 'Vượt ' : 'Còn '}${fmt(b - a)}</span>`;
    const ids = Object.keys(C).filter((c) => C[c][3] === 'chi' && c !== 'no' && (B[c] || s.cat[c])).sort((a, b) => (s.cat[b] ? s.cat[b].sum : 0) - (s.cat[a] ? s.cat[a].sum : 0));
    return `<div class="pg"><h1>Ngân sách</h1>${all.length ? strip('month') : ''}<button class="card" style="width:100%" data-a="limit" data-v="all"><span class="mute s15">Hạn mức chi mỗi tháng</span><span class="big" style="display:block;font-size:30px">${L ? fmt(L) + ' ₫' : 'Chưa đặt'}</span>${L ? bar(s.spend, L, 14) : ''}<span class="s14" style="display:flex;justify-content:space-between;gap:8px;margin-top:9px"><span class="mute">Đã chi ${fmt(s.spend)}</span>${L ? left(s.spend, L) : '<span class="b pos">Đặt mức</span>'}</span></button>
<h2>Hạn mức từng mục</h2>${ids.length ? `<div class="list">${ids.map((c) => { const a = s.cat[c] ? s.cat[c].sum : 0, b = B[c]; return `<button class="row" data-a="limit" data-v="${c}">${sq(c)}<span class="g">${C[c][0]}<span class="mute s13" style="display:block">Đã chi ${fmt(a)}${b ? ' trên ' + fmt(b) : ''}</span>${b ? bar(a, b, 6) : ''}</span>${b ? `<span class="s14">${left(a, b)}</span>` : '<span class="b pos s14">Đặt mức</span>'}</button>`; }).join('')}</div>` : '<p class="mute s15" style="padding:0 4px">Nhập sao kê và phân loại để đặt hạn mức cho từng mục.</p>'}</div>`;
  },
  file() {
    const f = S.file;
    return `<div class="pg full"><button class="ic" data-a="back" aria-label="Đóng">${svg('M6 6l12 12M18 6L6 18', 20, 2.4)}</button><h1>Nhập sao kê</h1><p class="mute s15" style="padding:0 4px">Chọn file ZIP hoặc Excel (.xlsx) ngân hàng gửi cho bạn.</p>
<button class="card" style="display:flex;align-items:center;gap:14px" data-a="pick"><span class="sq" style="width:44px;height:44px;border-radius:13px;background:var(--soft);color:var(--acc)">${svg('M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h4')}</span><span class="g" style="flex:1;min-width:0"><span class="b cut" style="font-size:16px">${f ? esc(f.name) : 'Chọn file sao kê'}</span>${f ? `<span class="mute s14">${f.size < 1048576 ? Math.max(1, Math.round(f.size / 1024)) + ' KB' : (f.size / 1048576).toFixed(1) + ' MB'}${f.locked ? ', có mật khẩu' : ''}</span>` : ''}</span><span class="b pos s15">${f ? 'Đổi file' : ''}</span></button>
${f && f.locked ? `<div class="list"><label class="field"><span style="width:84px;flex:none">Mật khẩu</span><input id="pass" type="${S.show ? 'text' : 'password'}" autocomplete="off" autocapitalize="off" placeholder="Mật khẩu file" value="${esc(S.pass)}"><button class="ic" style="margin-right:-10px" data-a="eye" aria-label="${S.show ? 'Ẩn' : 'Hiện'} mật khẩu">${svg('M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6')}</button></label><button class="row" role="switch" aria-checked="${db.set.keep}" style="border-top:1px solid var(--line)" data-a="keep"><span class="g">Nhớ mật khẩu cho lần sau</span><span class="sw"></span></button></div>` : ''}
<p class="mute s13" style="padding:0 14px">Sao kê và mật khẩu chỉ nằm trên điện thoại này, được mã hóa, không gửi đi đâu.</p><div class="sp"></div>
<button class="btn ${f && !S.busy ? '' : 'off'}" data-a="read">${S.busy ? 'Đang đọc…' : 'Đọc sao kê'}</button></div>`;
  },
  result() {
    const { st, m } = S, t = tag(m.db), fresh = new Set(st.txns.map(txId)), mine = t.filter((x) => fresh.has(x.id)), un = mine.filter((x) => x.c === 'no'), q = new Set(un.map((x) => x.key || x.id)).size;
    const sum = (k) => st.txns.reduce((a, x) => a + x[k], 0), last = st.txns[st.txns.length - 1];
    const r = (a, b, cl) => `<div class="row"><span class="g">${a}</span><span class="b num ${cl || ''}">${b}</span></div>`;
    return `<div class="pg full"><button class="ic" data-a="back" aria-label="Quay lại">${svg('M15 5l-7 7 7 7', 22, 2.4)}</button><h1>${m.added ? 'Có ' + st.txns.length + ' giao dịch' : 'Sao kê đã nhập rồi'}</h1><p class="mute s15" style="padding:0 4px">${esc(st.bank)}${st.acc4 ? ', tài khoản •••' + esc(st.acc4) : ''}<br>${dm(st.from)} đến ${dmy(st.to)}</p>
<div class="list">${r('Tiền vào', '+' + fmt(sum('i')) + ' ₫', 'pos')}${r('Tiền ra', '−' + fmt(sum('o')) + ' ₫')}${r(st.checked ? 'Số dư cuối, đã khớp' : 'Số dư cuối', fmt(last.s) + ' ₫')}</div>
${st.checked ? '' : '<div class="card warn s14">Số dư từng dòng không khớp với tiền ra và tiền vào. Bạn nên đối chiếu lại với app ngân hàng sau khi nhập.</div>'}
<div class="list">${r('Đã tự nhận biết', mine.length - un.length)}${r('Cần bạn phân loại', un.length)}${r('Trùng, tự bỏ qua', m.dup)}</div>
${q ? `<p class="mute s13" style="padding:0 14px">${un.length} giao dịch chưa rõ mục thuộc ${q} người nhận. Bạn chọn mục cho từng người, app áp dụng cho mọi lần chuyển.</p>` : ''}<div class="sp"></div>
<button class="btn" data-a="add">${m.added ? 'Thêm ' + m.added + ' giao dịch' : 'Không có gì mới, quay về'}</button></div>`;
  },
  classify() {
    const q = queue(all).filter((x) => !S.skip.has(x.key || x.id)), x = q[0];
    const head = `<div class="top"><button class="ic" data-a="home" aria-label="Đóng">${svg('M6 6l12 12M18 6L6 18', 20, 2.4)}</button><span class="b">Phân loại</span><span class="mute s15" style="min-width:44px;text-align:right">${q.length ? 'Còn ' + q.length : ''}</span></div>`;
    if (!x) return `<div class="pg full">${head}<div class="sp"></div><h1 style="text-align:center">${S.skip.size ? 'Còn ' + S.skip.size + ' người để sau' : 'Đã phân loại hết'}</h1><div class="sp"></div><button class="btn" data-a="home">Về Tổng quan</button></div>`;
    const c = S.pick;
    return `<div class="pg full" style="gap:12px">${head}<div class="card" style="text-align:center;padding:16px"><div style="font-size:21px;line-height:27px;font-weight:700">${esc(nice(x.name))}</div><div class="s15" style="margin-top:5px">Đã chuyển đi ${fmt(x.sum)} ₫${x.n > 1 ? ' trong ' + x.n + ' lần' : ''}</div><div class="mute s14">${x.inN ? 'Đã nhận về ' + fmt(x.inSum) + ' ₫ trong ' + x.inN + ' lần' : x.n > 1 ? (x.min === x.max ? 'Mỗi lần ' + fmt(x.min) + ' ₫' : 'Mỗi lần từ ' + fmt(x.min) + ' ₫ đến ' + fmt(x.max) + ' ₫') : 'Ngày ' + dmy(x.days[0])}</div>${x.memo && x.n === 1 ? `<div class="mute s13 cut" style="margin-top:4px">${esc(x.memo)}</div>` : ''}</div>
<h2 style="padding-top:0">Tiền chuyển để làm gì?</h2>${grid(outCats(db), c, 1)}<p class="mute s13" style="padding:0 6px;min-height:18px">${c && C[c][3] === 'ra' && !(c === 'vo' && db.set.voChi) ? 'Mục này không tính vào chi tiêu.' : x.n > 1 ? 'Áp dụng cho cả ' + x.n + ' lần và những lần sau.' : 'Áp dụng cho cả những lần chuyển sau.'}</p><div class="sp"></div>
<div class="foot"><button class="btn ${c ? '' : 'off'}" data-a="saveClass">${c ? 'Lưu vào ' + C[c][0] : 'Chọn một mục'}</button><button class="link" data-a="later">Để sau</button></div></div>`;
  },
  cats() {
    const row = (c, mine) => `<div class="row"><button class="g" style="display:flex;align-items:center;gap:12px;min-height:44px" role="checkbox" aria-checked="${db.cats.includes(c)}" data-a="tick" data-v="${c}">${sq(c)}<span class="g">${C[c][0]}${C[c][3] === 'ra' ? '<span class="mute s13" style="display:block">Không tính vào chi tiêu</span>' : ''}</span><span class="ck">${svg('M5 12l5 5 9-10', 18, 3)}</span></button>${mine ? `<button class="ic" style="margin-right:-8px;color:var(--red)" data-a="delCat" data-v="${c}" aria-label="Xóa mục ${C[c][0]}">${svg('M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13', 20)}</button>` : ''}</div>`;
    return `<div class="pg full"><div class="top"><button class="ic" data-a="back" aria-label="Quay lại">${svg('M15 5l-7 7 7 7', 22, 2.4)}</button><button class="pill" data-a="newCat">${svg('M12 5v14M5 12h14', 16, 2.6)}Tự tạo mục</button></div><h1>Mục chi tiêu</h1><p class="mute s15" style="padding:0 4px">Tick những mục bạn hay dùng. Chúng sẽ hiện khi phân loại. Bỏ tick chỉ ẩn mục, không mất dữ liệu cũ.</p>
${db.mine.length ? `<h2>Mục của bạn</h2><div class="list">${db.mine.map((x) => row(x.id, 1)).join('')}</div>` : ''}${LIB.map(([n, L]) => `<h2>${n}</h2><div class="list">${L.map((x) => row(x[0])).join('')}</div>`).join('')}<div style="position:sticky;bottom:12px"><button class="btn" data-a="back">Xong, đang chọn ${outCats(db).length} mục</button></div></div>`;
  },
  set() {
    const sw = (k, n, sub) => `<button class="row" role="switch" aria-checked="${!!db.set[k]}" data-a="sw" data-v="${k}"><span class="g">${n}${sub ? `<span class="mute s13" style="display:block">${sub}</span>` : ''}</span><span class="sw"></span></button>`;
    const li = (a, n, v) => `<button class="row" data-a="${a}"><span class="g">${n}</span><span class="mute s15">${v || ''}</span>${CHEV}</button>`;
    const u = S.up;
    return `<div class="pg"><h1>Cài đặt</h1><div class="card"><div class="b">${u ? 'Có bản cập nhật ' + esc(u.name) : 'Money ' + esc(info.version)}</div><div class="mute s14" style="margin-top:4px;white-space:pre-line">${esc(S.upMsg || (u ? u.notes : info.trial ? 'Đây là bản thử, không tự cập nhật.' : 'Bản mới được tải từ GitHub.'))}</div>${info.trial ? '' : `<button class="btn ${u ? '' : 'soft'}" style="height:48px;margin-top:14px;font-size:16px" data-a="${u ? 'install' : 'check'}">${S.busy === 'up' ? 'Đang xử lý…' : u ? 'Tải và cài đặt' : 'Kiểm tra cập nhật'}</button>`}</div>
<div class="list">${sw('lock', 'Khóa app', 'Mở bằng vân tay hoặc mã khóa máy')}${sw('remind', 'Nhắc nhập sao kê', 'Ngày 1 và 15 hàng tháng, 9 giờ sáng')}${sw('voChi', 'Tính tiền chuyển cho vợ vào chi tiêu')}</div>
<div class="list">${li('openCats', 'Mục chi tiêu', outCats(db).length)}${li('rules', 'Quy tắc phân loại', Object.keys(db.rules).length || '')}${li('dups', 'Tìm và xóa giao dịch trùng')}${li('start', 'Ngày bắt đầu tháng', db.set.start)}${db.set.pass ? li('forget', 'Quên mật khẩu sao kê đã nhớ') : ''}</div>
<div class="list">${li('export', 'Xuất ra Excel')}${li('backup', 'Sao lưu')}${li('restore', 'Khôi phục')}${li('wipeAsk', '<span class="neg">Xóa toàn bộ dữ liệu</span>')}</div></div>`;
  }
};
const grid = (ids, on, more) => `<div class="grid">${ids.map((c) => `<button class="${on === c ? 'on' : ''}" aria-pressed="${on === c}" data-a="cho" data-v="${c}">${sq(c)}${C[c][0]}</button>`).join('')}${more ? `<button data-a="go" data-v="cats"><span class="sq" style="background:var(--soft);color:var(--acc)">${svg('M12 5v14M5 12h14')}</span>Thêm mục</button>` : ''}</div>`;

const RED = '#C62F2B';
/* Số gọn cho ô lịch: 729K, 1,67Tr, 10,7Tr, 120Tr */
const short = (n) => { if (n < 999500) return n < 1000 ? String(n) : Math.round(n / 1000) + 'K'; const m = n / 1e6; return String(Number(m.toFixed(m < 9.995 ? 2 : m < 99.95 ? 1 : 0))).replace('.', ',') + 'Tr'; };
/* Lịch: mỗi ô là tiền vào và tiền ra của ngày đó */
function calendar(g, s) {
  const D = {}, real = db.set.calReal, now = today();
  for (const t of s.tx) { if (real && !t.spend && !t.earn) continue; const x = D[t.d] = D[t.d] || [0, 0]; x[0] += t.i; x[1] += t.o; }
  const out = (d) => `<span class="out">${Number(d.slice(8))}</span>`;
  let h = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((x) => `<span class="wd">${x}</span>`).join('');
  for (let d = monday(g.from); d < g.from; d = plus(d, 1)) h += out(d);
  for (let d = g.from; d <= g.to; d = plus(d, 1)) { const x = D[d], any = s.tx.some((t) => t.d === d); h += `<button class="${S.day === d ? 'on' : ''}${d === now ? ' now-d' : ''}" ${any ? '' : 'disabled'} aria-pressed="${S.day === d}" aria-label="${dmy(d)}${x ? ': vào ' + fmt(x[0]) + ', ra ' + fmt(x[1]) : ''}" data-a="calDay" data-v="${d}"><b>${Number(d.slice(8))}</b>${x && x[0] ? `<i style="color:${BLUE}">+${short(x[0])}</i>` : ''}${x && x[1] ? `<i style="color:${RED}">-${short(x[1])}</i>` : ''}</button>`; }
  for (let d = plus(g.to, 1), e = plus(monday(g.to), 6); d <= e; d = plus(d, 1)) h += out(d);
  return `<div class="card" style="padding:8px 10px 12px"><div style="display:flex;align-items:center;justify-content:space-between"><span class="mute s13" style="padding-left:4px">${real ? 'Chỉ khoản thu và chi' : 'Mọi khoản tiền vào, ra'}</span><button class="ic" data-a="calSet" aria-label="Chọn khoản hiện trên lịch">${svg('M4 7h10M18 7h2M4 12h2M10 12h10M4 17h8M16 17h4M14 7a2 2 0 1 0 4 0 2 2 0 0 0-4 0M6 12a2 2 0 1 0 4 0 2 2 0 0 0-4 0M12 17a2 2 0 1 0 4 0 2 2 0 0 0-4 0', 23, 1.8)}</button></div><div class="cal">${h}</div></div>`;
}
/* Sổ giao dịch theo ngày trên Tổng quan */
function book(L) {
  if (!L.length) return '<p class="mute s15" style="text-align:center;padding:24px 20px">Không có giao dịch trong khoảng này.</p>';
  const G = [], from = Math.max(0, L.length - S.hl);
  for (let i = L.length - 1; i >= from; i--) { const t = L[i]; if (!G.length || G[G.length - 1].d !== t.d) G.push({ d: t.d, x: [] }); G[G.length - 1].x.push(t); }
  const net = {}; for (const t of L) net[t.d] = (net[t.d] || 0) + t.i - t.o;
  return G.map((g) => `<section class="list" style="padding:8px 16px"><div class="dhead"><span class="dn">${g.d.slice(8)}</span><span class="g"><span class="b s14" style="display:block">${g.d === today() ? 'Hôm nay' : g.d === plus(today(), -1) ? 'Hôm qua' : WD[at(g.d).getDay()]}</span><span class="mute s14">tháng ${Number(g.d.slice(5, 7))} ${g.d.slice(0, 4)}</span></span><span class="b num">${net[g.d] < 0 ? '−' : '+'}${fmt(net[g.d])}</span></div>${g.x.map((t) => `<button class="row" style="border:0" data-a="tx" data-v="${esc(t.id)}"><span class="sq" style="width:40px;height:40px;border-radius:20px;background:${C[t.c][1]};color:#fff">${svg(C[t.c][2])}</span><span class="g"><span class="cut b">${C[t.c][0]}</span><span class="cut mute s14">${esc(sub(t))}</span>${noteLine(t)}</span><span class="num" style="color:${t.earn ? BLUE : t.spend ? RED : 'var(--mute)'}">${t.i ? '+' : '−'}${fmt(t.o + t.i)}</span></button>`).join('')}</section>`).join('') + (from ? `<button class="btn soft" data-a="moreHome">Xem thêm ${from} giao dịch</button>` : '');
}
/* Dòng phụ: tên người ở đầu bên kia; nếu trùng với tên mục thì hiện nội dung */
function sub(t) { const n = title(t); return norm(n) === norm(C[t.c][0]) || t.c === 'luong' ? t.m || n : n; }

function txList() {
  const q = norm(S.q), num = S.q.replace(/[.,\s₫đ]/g, '');
  const g = rng(), L = all.filter((t) => t.d >= g.from && t.d <= g.to && (S.tab === 'all' || (S.tab === 'chi' ? t.spend : S.tab === 'vao' ? t.i : !t.i && !t.spend)) && (!S.cat || (S.cat === '*thu' ? t.earn : t.c === S.cat))
    && (!q || norm(title(t) + ' ' + t.who + ' ' + t.m + ' ' + t.note + ' ' + C[t.c][0]).includes(q) || (/^\d+$/.test(num) && String(t.o + t.i).includes(num))));
  if (!L.length) return `<p class="mute s15" style="text-align:center;padding:36px 20px">${db.txns.length ? 'Không có giao dịch nào khớp. Thử từ khóa ngắn hơn hoặc chọn khoảng thời gian dài hơn.' : 'Chưa có giao dịch. Bấm dấu cộng để nhập sao kê.'}</p>`;
  const G = [], from = Math.max(0, L.length - S.lim);
  for (let i = L.length - 1; i >= from; i--) { const t = L[i]; if (!G.length || G[G.length - 1].d !== t.d) G.push({ d: t.d, x: [], s: 0 }); const g = G[G.length - 1]; g.x.push(t); if (t.spend) g.s += t.o; }
  return G.map((g) => `<section><div class="day"><span class="b">${WD[at(g.d).getDay()]}, ${dm(g.d)}</span><span class="num">${g.s ? 'Chi ' + fmt(g.s) : ''}</span></div><div class="list">${g.x.map((t) => `<button class="row" style="border:0" data-a="tx" data-v="${esc(t.id)}">${sq(t.c)}<span class="g"><span class="cut">${esc(title(t))}</span><span class="s13 cut" style="color:${t.c === 'no' ? '#8A5200' : 'var(--mute)'}">${C[t.c][0]}</span>${noteLine(t)}</span><span class="b num ${t.i ? 'pos' : t.spend ? '' : 'mute'}">${t.i ? '+' : '−'}${fmt(t.o + t.i)}</span></button>`).join('')}</div></section>`).join('') + (from ? `<button class="btn soft" data-a="moreTx">Xem thêm ${from} giao dịch</button>` : '');
}

function render() {
  flush();
  const v = $('view'), y = v.scrollTop;
  v.innerHTML = V[S.scr](); v.scrollTop = y;
  v.querySelectorAll('.strip .on').forEach((on) => { on.parentNode.scrollLeft = on.offsetLeft - (on.parentNode.clientWidth - on.offsetWidth) / 2; });
  const T = [['home', 'Tổng quan', 'M5 20v-7M12 20V4M19 20v-10'], ['tx', 'Giao dịch', 'M4 6h.01M9 6h11M4 12h.01M9 12h11M4 18h.01M9 18h11'], ['budget', 'Ngân sách', 'M12 3a9 9 0 1 0 9 9M12 3v9h9a9 9 0 0 0-9-9'], ['set', 'Cài đặt', 'M4 7h9M19 7h1M4 17h1M11 17h9M16 4.5v5M8 14.5v5']];
  $('nav').innerHTML = ['home', 'report', 'flow', 'tx', 'budget', 'set'].includes(S.scr) ? `<div class="tabs">${T.map(([k, n, d]) => { const on = k === S.scr || (k === 'home' && ['flow', 'report'].includes(S.scr)); return `<button class="${on ? 'on' : ''}" ${on ? 'aria-current="page"' : ''} data-a="root" data-v="${k}">${svg(d, 23)}${n}</button>`; }).join('')}</div><button class="add" data-a="go" data-v="file" aria-label="Nhập sao kê">${svg('M12 5v14M5 12h14', 26, 2.4)}</button>` : '';
}

/* ---- Tấm trượt ---- */
function openSheet(o) { sheet = o; drawSheet(); }
function closeSheet() { if (sheet) { sheet = null; $('sheet').innerHTML = ''; } }
function drawSheet() { $('sheet').innerHTML = `<div class="sheet" role="dialog" aria-modal="true">${sheet.html()}</div>`; }
const noteLine = (t) => t.note ? `<span class="nt">${svg('M5 19l1-4L16 5l3 3L9 18z', 14, 2)}<span class="cut">${esc(t.note)}</span></span>` : '';
const sTitle = (t) => `<div class="top"><span style="font-size:20px;line-height:26px;font-weight:700">${t}</span><button class="ic" style="background:var(--bg)" data-a="closeSheet" aria-label="Đóng">${svg('M6 6l12 12M18 6L6 18', 18, 2.4)}</button></div>`;
function ask(title, text, btn, bad, fn) { openSheet({ html: () => `${sTitle(title)}<p class="mute s15">${text}</p><button class="btn ${bad ? 'bad' : ''}" data-a="ok">${btn}</button>`, ok: fn }); }
function askPass(title, text, btn, twice, fn) {
  openSheet({ html: () => `${sTitle(title)}<p class="mute s15">${text}</p><div class="box"><label class="field"><input id="p1" type="password" autocomplete="off" placeholder="Mật khẩu"></label>${twice ? '<label class="field" style="border-top:1px solid var(--line)"><input id="p2" type="password" autocomplete="off" placeholder="Nhập lại mật khẩu"></label>' : ''}</div><button class="btn" data-a="ok">${btn}</button>`,
    ok() { const p = $('p1').value; if (p.length < (twice ? 6 : 1)) return toast(twice ? 'Mật khẩu cần ít nhất 6 ký tự' : 'Nhập mật khẩu của file'); if (twice && p !== $('p2').value) return toast('Hai mật khẩu chưa giống nhau'); fn(p); } });
}
function txSheet(id) {
  const t = all.find((x) => x.id === id); if (!t) return;
  const o = { c: t.c, note: t.note, one: !t.key || ['hoan', 'hoanvao'].includes(t.c), html() {
    const ids = t.i ? IN : outCats(db).concat(C[t.c][3] !== 'vao' && t.c !== 'no' && !outCats(db).includes(t.c) ? [t.c] : []), n = all.filter((x) => x.key === t.key && !!x.i === !!t.i).length;
    const line = (a, b) => b ? `<div class="row" style="min-height:44px;font-size:15px"><span class="mute" style="width:84px;flex:none">${a}</span><span class="g" style="overflow-wrap:anywhere">${esc(b)}</span></div>` : '';
    return `${sTitle(esc(title(t)))}<div class="big ${t.i ? 'pos' : ''}" style="font-size:30px;line-height:36px">${t.i ? '+' : '−'}${fmt(t.o + t.i)} ₫</div><div class="box"><label class="field"><span style="color:var(--acc)">${svg('M5 19l1-4L16 5l3 3L9 18z', 19)}</span><input id="note" maxlength="200" autocomplete="off" enterkeyhint="done" aria-label="Ghi chú" placeholder="Thêm ghi chú" value="${esc(o.note)}"></label></div><div class="list">${line('Ngày', WD[at(t.d).getDay()] + ', ' + dmy(t.d))}${line('Mục', C[t.c][0])}${line('Nội dung', t.m)}${line('Ngân hàng', t.b)}${line('Số dư sau', fmt(t.s) + ' ₫')}</div>
<div class="b">Đổi mục</div>${grid(ids, o.c, !t.i)}${t.key && n > 1 ? `<button class="row" role="switch" aria-checked="${!o.one}" data-a="scope"><span class="g">Áp dụng cho mọi lần<span class="mute s13" style="display:block">${n} giao dịch với ${esc(nice(t.who))} và những lần sau</span></span><span class="sw"></span></button>` : ''}<button class="btn" style="position:sticky;bottom:0" data-a="ok">Lưu</button>`; },
  pick(c) { o.c = c; drawKeep(); }, scope() { o.one = !o.one; drawKeep(); },
  ok() {
    const n = o.note.replace(/\s+/g, ' ').trim(), noted = n !== t.note;
    if (noted) { if (n) db.notes[id] = n; else delete db.notes[id]; }
    if (o.c === t.c) { if (noted) { save(); render(); toast(n ? 'Đã lưu ghi chú' : 'Đã xóa ghi chú'); } return closeSheet(); }
    if (o.one) db.over[id] = o.c; else { delete db.over[id]; setRule(db, t.key, t.who, t.i ? 'i' : 'o', o.c); } save(); closeSheet(); render(); toast('Đã chuyển sang ' + C[o.c][0]); } };
  openSheet(o);
}
function drawKeep() { const e = $('sheet').firstChild, y = e.scrollTop; drawSheet(); const n = $('sheet').firstChild; n.style.animation = 'none'; n.scrollTop = y; }
function limitSheet(k) {
  const cur = k === 'all' ? db.budget.all : db.budget[k];
  openSheet({ html: () => `${sTitle(k === 'all' ? 'Hạn mức chi mỗi tháng' : 'Hạn mức ' + C[k][0])}<div class="box"><label class="field" style="min-height:64px"><input id="lim" inputmode="numeric" autocomplete="off" aria-label="Số tiền" placeholder="0" style="font-size:26px;font-weight:700" value="${cur ? fmt(cur) : ''}"><span class="mute">₫</span></label></div><button class="btn" data-a="ok">Lưu hạn mức</button>${cur ? '<button class="link" data-a="dropLimit">Bỏ hạn mức</button>' : ''}`,
    ok() { const n = Number($('lim').value.replace(/\D/g, '')); if (!n) return toast('Nhập số tiền lớn hơn 0'); db.budget[k] = n; save(); closeSheet(); render(); }, drop() { delete db.budget[k]; save(); closeSheet(); render(); } });
  $('lim').focus();
}
function newCatSheet() {
  const o = { n: '', co: COLORS[0], ic: 'sao', k: 'chi', html: () => `${sTitle('Tự tạo mục')}<div class="box"><label class="field"><input id="cn" maxlength="28" autocomplete="off" aria-label="Tên mục" placeholder="Tên mục, ví dụ Cá cảnh" value="${esc(o.n)}"></label></div>
<div style="display:grid;grid-template-columns:repeat(8,1fr);gap:8px">${ICONS.map((i) => `<button class="pk" aria-pressed="${o.ic === i}" aria-label="Biểu tượng ${i}" data-a="cset" data-v="ic:${i}" style="${o.ic === i ? `background:${o.co};color:#fff` : ''}">${svg(I[i], 20)}</button>`).join('')}</div>
<div style="display:grid;grid-template-columns:repeat(10,1fr);gap:6px">${COLORS.map((c, i) => `<button aria-pressed="${o.co === c}" aria-label="Màu ${i + 1}" data-a="cset" data-v="co:${c}" style="height:40px;display:grid;place-items:center"><span style="width:26px;height:26px;border-radius:13px;background:${c};${o.co === c ? 'box-shadow:0 0 0 3px #fff,0 0 0 5px ' + c : ''}"></span></button>`).join('')}</div>
<button class="row" role="switch" aria-checked="${o.k === 'chi'}" data-a="cset" data-v="k:${o.k === 'chi' ? 'ra' : 'chi'}"><span class="g">Tính vào chi tiêu</span><span class="sw"></span></button><button class="btn" data-a="ok">Thêm mục</button>`,
    set(v) { o.n = $('cn').value; const i = v.indexOf(':'); o[v.slice(0, i)] = v.slice(i + 1); drawKeep(); },
    ok() {
      const n = clean($('cn').value); if (!n) return toast('Nhập tên mục');
      if (Object.keys(C).some((c) => C[c][3] !== 'vao' && norm(C[c][0]) === norm(n))) return toast('Đã có mục tên này');
      const id = 'u' + Date.now().toString(36); db.mine.push({ id, n, co: o.co, ic: o.ic, k: o.k }); db.cats.push(id); save(); closeSheet(); render(); $('view').scrollTop = 0; toast('Đã thêm mục ' + n);
    } };
  openSheet(o); $('cn').focus();
}
function dupSheet() {
  const L = findDups(db), on = new Set(L.filter((x) => x.sure).map((x) => x.k)), few = L.slice(0, 200);
  openSheet({ html: () => !L.length ? `${sTitle('Không có giao dịch trùng')}<p class="mute s15">App đã so ${db.txns.length} giao dịch theo mã bút toán, ngày, số tiền và số dư. Khi nhập sao kê, các dòng trùng cũng được tự bỏ qua.</p><button class="btn" data-a="closeSheet">Xong</button>`
    : `${sTitle('Tìm thấy ' + L.length + ' dòng trùng')}<p class="mute s15">Mỗi giao dịch vẫn được giữ lại một dòng. Dòng nghi ngờ chưa được tick, bạn xem kỹ trước khi chọn.</p><div class="list">${few.map((x) => { const t = all[x.k]; return `<button class="row" role="checkbox" aria-checked="${on.has(x.k)}" data-a="dtick" data-v="${x.k}"><span class="g"><span class="cut">${esc(title(t))}</span><span class="mute s13" style="display:block">${dmy(t.d)}, ${x.sure ? 'chắc chắn trùng' : 'nghi trùng'}</span></span><span class="b num">${t.i ? '+' : '−'}${fmt(t.o + t.i)}</span><span class="ck">${svg('M5 12l5 5 9-10', 18, 3)}</span></button>`; }).join('')}</div><button class="btn ${on.size ? 'bad' : 'off'}" style="position:sticky;bottom:0" data-a="ok">${on.size ? 'Xóa ' + on.size + ' dòng trùng' : 'Chọn dòng cần xóa'}</button>`,
    tick(k) { if (on.has(k)) on.delete(k); else on.add(k); drawKeep(); },
    ok() { if (!on.size) return; const n = on.size; dropTxns(db, on); save(); closeSheet(); render(); toast('Đã xóa ' + n + ' dòng trùng'); } });
}
function rangeSheet() {
  const u = unit();
  if (u === 'all') return;
  const f = (id, n, v) => `<label class="field"><span style="width:92px;flex:none">${n}</span><input id="${id}" type="date" value="${v}"></label>`;
  if (u === 'custom') return customSheet();
  openSheet({ html: () => `${sTitle('Chọn ngày')}<div class="box">${f('d1', 'Ngày', S.at || last())}</div><button class="btn" data-a="ok">Xem</button>`, ok() { const v = $('d1').value; if (!v) return toast('Chọn một ngày'); S.at = v; S.sel = -1; closeSheet(); render(); } });
}
function customSheet() {
  const g = S.cus ? { from: S.cus[0], to: S.cus[1] } : rng(), f = (id, n, v) => `<label class="field"><span style="width:92px;flex:none">${n}</span><input id="${id}" type="date" value="${v}"></label>`;
  openSheet({ html: () => `${sTitle('Tùy chọn khoảng')}<div class="box">${f('d1', 'Từ ngày', g.from)}<div style="border-top:1px solid var(--line)">${f('d2', 'Đến ngày', g.to)}</div></div><button class="btn" data-a="ok">Xem khoảng này</button>`,
    ok() { let a = $('d1').value, b = $('d2').value; if (!a || !b) return toast('Chọn đủ hai ngày'); if (a > b) [a, b] = [b, a]; S.cus = [a, b]; S.sel = -1; S.day = ''; db.set.unit = 'custom'; save(); closeSheet(); render(); } });
}
function rulesSheet() {
  openSheet({ html() { const k = Object.keys(db.rules).sort(); return `${sTitle('Quy tắc phân loại')}<p class="mute s15">${k.length ? 'Bấm Xóa để app hỏi lại bạn về người đó.' : 'Chưa có quy tắc nào. Khi bạn phân loại một người nhận, app sẽ ghi nhớ ở đây.'}</p><div class="list">${k.map((x) => { const r = db.rules[x]; return `<div class="row"><span class="g"><span class="cut">${esc(nice(r.n))}</span><span class="mute s13">${[r.o, r.i].filter((c) => C[c]).map((c) => C[c][0]).join(', ')}</span></span><button class="pill neg" style="background:#FBE9E7;color:var(--red)" data-a="delRule" data-v="${esc(x)}">Xóa</button></div>`; }).join('')}</div>`; } });
}

/* ---- Hành động ---- */
const A = {
  go: (v) => { if (v === 'file') { S.st = null; S.pass = db.set.pass || ''; } go(v); }, root, back: () => goBack(), home: () => { S.skip.clear(); S.pick = ''; root('home'); },
  bar: (v) => { if (unit() === 'day') { const g = rng(), d = buckets('day', g)[v].from; S.at = d; return render(); } S.sel = S.sel === +v ? -1 : +v; render(); }, tab: (v) => { S.tab = v; render(); }, uncat: () => { S.cat = ''; render(); },
  cat: (v) => { S.q = ''; S.cat = v === '*chi' ? '' : v; S.tab = v === '*chi' ? 'chi' : 'all'; go('tx'); },
  classify: () => { S.skip.clear(); S.pick = ''; go('classify'); },
  period: rangeSheet, per: (v) => { S.at = v; S.sel = -1; S.day = ''; S.lim = 300; S.hl = 80; render(); },
  units: () => openSheet({ html: () => `${sTitle('Xem theo')}<div class="list">${UNITS.map(([k, n]) => `<button class="row" data-a="unit" data-v="${k}"><span class="g">${n}</span>${k === unit() ? `<span class="pos">${svg('M5 12l5 5 9-10', 22, 2.6)}</span>` : ''}</button>`).join('')}</div>` }),
  calSet: () => openSheet({ html: () => `${sTitle('Lịch hiển thị')}<div class="list">${[[0, 'Mọi khoản', 'Gồm cả tiết kiệm, chuyển cho vợ, nạp và rút ví'], [1, 'Chỉ khoản thu và chi', 'Bỏ qua tiền chỉ chuyển chỗ']].map(([v, n, d]) => `<button class="row" data-a="calReal" data-v="${v}"><span class="g">${n}<span class="mute s13" style="display:block">${d}</span></span>${+!!db.set.calReal === v ? `<span class="pos">${svg('M5 12l5 5 9-10', 22, 2.6)}</span>` : ''}</button>`).join('')}</div>` }),
  calReal: (v) => { db.set.calReal = v === '1'; save(); closeSheet(); render(); },
  cal: () => { S.cal = !S.cal; S.day = ''; render(); }, calDay: (v) => { S.day = S.day === v ? '' : v; render(); if (S.day) document.querySelector('.dhead').scrollIntoView({ block: 'center' }); }, moreHome: () => { S.hl += 100; render(); },
  unit: (v) => {
    closeSheet();
    if (v === 'custom') return customSheet();
    const g = rng(), t = today(), here = all.filter((x) => x.d >= g.from && x.d <= g.to);
    if (v !== 'day' && t >= g.from && t <= g.to) S.at = t; else if (here.length) S.at = here[here.length - 1].d; else S.at = g.to < t ? g.to : t;
    S.sel = -1; S.day = ''; S.lim = 300; S.hl = 80; db.set.unit = v; save(); render();
  },
  step: (v) => { const g = rng(); S.at = +v < 0 ? plus(g.from, -1) : plus(g.to, 1); S.sel = -1; S.day = ''; S.lim = 300; S.hl = 80; render(); },
  moreTx: () => { S.lim += 300; render(); },
  openNotes: () => { S.bigKey = ''; S.nt = 'all'; go('notes'); }, ntab: (v) => { S.nt = v; render(); },
  find: () => { S.cat = ''; S.tab = 'all'; go('tx'); $('q').focus(); },
  openCats: () => go('cats'), newCat: newCatSheet, cset: (v) => sheet.set(v), dups: dupSheet, dtick: (v) => sheet.tick(+v),
  tick: (c) => { if (db.cats.includes(c)) db.cats = db.cats.filter((x) => x !== c); else db.cats.push(c); if (S.pick === c) S.pick = ''; save(); render(); },
  delCat: (c) => { const n = all.filter((t) => t.c === c).length; ask('Xóa mục ' + C[c][0] + '?', n ? n + ' giao dịch đang ở mục này sẽ trở về trạng thái tự nhận biết hoặc chưa phân loại.' : 'Chưa có giao dịch nào ở mục này.', 'Xóa mục', true, () => { db.mine = db.mine.filter((x) => x.id !== c); db.cats = db.cats.filter((x) => x !== c); delete db.budget[c]; for (const k of Object.keys(db.rules)) { if (db.rules[k].o === c) delete db.rules[k].o; if (!db.rules[k].o && !db.rules[k].i) delete db.rules[k]; } for (const k of Object.keys(db.over)) if (db.over[k] === c) delete db.over[k]; if (S.cat === c) S.cat = ''; if (S.pick === c) S.pick = ''; save(); closeSheet(); render(); }); },
  tx: txSheet, limit: limitSheet, rules: rulesSheet, closeSheet, ok: () => sheet.ok(), dropLimit: () => sheet.drop(), scope: () => sheet.scope(),
  cho: (v) => { if (sheet) sheet.pick(v); else { S.pick = v; render(); } },
  saveClass: () => { const x = queue(all).filter((y) => !S.skip.has(y.key || y.id))[0]; if (!S.pick || !x) return; if (x.key) setRule(db, x.key, x.name, 'o', S.pick); else db.over[x.id] = S.pick; S.pick = ''; save(); render(); $('view').scrollTop = 0; },
  later: () => { const x = queue(all).filter((y) => !S.skip.has(y.key || y.id))[0]; if (x) S.skip.add(x.key || x.id); S.pick = ''; render(); $('view').scrollTop = 0; },
  delRule: (v) => { delete db.rules[v]; save(); drawKeep(); render(); },
  pick: () => call('pickFile'), eye: () => { S.show = !S.show; render(); }, keep: () => { db.set.keep = !db.set.keep; if (!db.set.keep) db.set.pass = ''; save(); render(); },
  read: () => { if (!S.file) return call('pickFile'); if (S.busy) return; S.busy = 'read'; render(); call('readStatement', S.file.locked ? S.pass : ''); },
  add: () => { const n = S.m.added; db = S.m.db; if (S.file && S.file.locked && db.set.keep) db.set.pass = S.pass; const t = S.st.to; S.st = S.m = S.file = null; S.pass = ''; call('dropFile'); save(); S.at = t < last() ? t : last(); S.cat = ''; if (db.set.unit === 'custom') db.set.unit = 'month'; S.back = ['home']; S.skip.clear(); S.scr = 'home'; if (n && queue(all).length) { S.scr = 'classify'; } render(); $('view').scrollTop = 0; if (n) toast('Đã thêm ' + n + ' giao dịch'); },
  sw: (k) => { const on = !db.set[k]; if (k === 'lock') return call('setLock', on); if (k === 'remind') return call('setReminder', on); db.set[k] = on; save(); render(); },
  start: () => openSheet({ html: () => `${sTitle('Ngày bắt đầu tháng')}<p class="mute s15">Để số 1 nếu muốn tháng theo đúng lịch. Chọn ngày khác nếu bạn muốn tính tháng theo ngày nhận lương.</p><div style="display:grid;grid-template-columns:repeat(7,1fr);gap:6px">${Array.from({ length: 28 }, (_, i) => `<button data-a="day" data-v="${i + 1}" style="height:44px;border-radius:22px;text-align:center;font-weight:600;background:${db.set.start === i + 1 ? 'var(--acc);color:#fff' : 'var(--bg)'}">${i + 1}</button>`).join('')}</div>` }),
  day: (v) => { db.set.start = +v; S.sel = -1; save(); closeSheet(); render(); },
  forget: () => { db.set.pass = ''; save(); render(); toast('Đã quên mật khẩu sao kê'); },
  check: () => { if (S.busy) return; S.busy = 'up'; S.upMsg = ''; render(); call('checkUpdate', true); }, install: () => { if (S.busy) return; S.busy = 'up'; S.upMsg = 'Đang tải bản mới…'; render(); call('downloadUpdate'); },
  export: () => { if (!all.length) return toast('Chưa có giao dịch để xuất'); call('exportXlsx', JSON.stringify(all.map((t) => [dmy(t.d), title(t), C[t.c][0], t.o, t.i, t.s, t.spend ? 'Có' : 'Không', t.m, t.note]))); },
  backup: () => askPass('Sao lưu', 'File sao lưu được mã hóa bằng mật khẩu bạn đặt. Quên mật khẩu này thì không mở lại được file.', 'Tạo file sao lưu', true, (p) => { const d = JSON.parse(JSON.stringify(db)); d.set.pass = ''; closeSheet(); call('backup', p, JSON.stringify(d)); }),
  restore: () => call('pickBackup'),
  wipeAsk: () => ask('Xóa toàn bộ dữ liệu?', 'Giao dịch, quy tắc và ngân sách trên máy sẽ mất. Không hoàn tác được nếu bạn chưa sao lưu.', 'Xóa hết', true, () => { call('wipe'); db = empty(); S.at = ''; S.cus = null; closeSheet(); save(); S.file = null; root('home'); toast('Đã xóa dữ liệu'); }),
  unlock: () => call('unlock')
};
document.addEventListener('click', (e) => {
  if (e.target.id === 'sheet') return closeSheet();
  const b = e.target.closest('[data-a]'); if (!b) return;
  if (b.closest('label')) e.preventDefault();
  A[b.dataset.a](b.dataset.v);
});
document.addEventListener('input', (e) => {
  const x = e.target;
  if (x.id === 'q') { S.q = x.value; $('txs').innerHTML = txList(); }
  else if (x.dataset.note) { typeNote(x.dataset.note, x.value); x.closest('.bn').classList.toggle('ok', !!x.value.trim()); $('bigHead').textContent = bigHead(); }
  else if (x.id === 'note') sheet.note = x.value;
  else if (x.id === 'pass') S.pass = x.value;
  else if (x.id === 'lim') { const n = x.value.replace(/\D/g, '').slice(0, 12); x.value = n ? fmt(Number(n)) : ''; }
});
document.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.tagName === 'INPUT') {
  if (e.target.dataset.note) { const L = [...document.querySelectorAll('[data-note]')], n = L.slice(L.indexOf(e.target) + 1).find((x) => !x.value.trim()); e.preventDefault(); if (n) n.focus(); else e.target.blur(); return; }
  e.target.blur(); if (e.target.id === 'pass') A.read(); else if (sheet && sheet.ok) sheet.ok(); } });

/* Bàn phím bật lên có thể che ô đang gõ */
document.addEventListener('focusin', (e) => { if (e.target.dataset.note) setTimeout(() => e.target.scrollIntoView({ block: 'center' }), 260); });

/* ---- Hệ thống gọi ngược lại ---- */
const E = {
  file: (f) => { S.file = f; S.st = null; if (!S.pass) S.pass = db.set.pass || ''; if (S.scr !== 'file') go('file'); else render(); },
  statement: (st) => { S.busy = ''; S.st = st; S.m = merge(db, st); go('result'); },
  readError: (e) => { S.busy = ''; if (e.password && S.file) S.file.locked = true; render(); toast(e.message); },
  lock: (r) => { if (r.ok) { db.set.lock = r.on; save(); } render(); if (r.message) toast(r.message); },
  remind: (r) => { const was = db.set.remind; db.set.remind = r.on; save(); render(); if (r.message) toast(r.message); else if (r.on && !was) toast('Đã bật nhắc ngày 1 và 15 hàng tháng'); },
  update: (u) => { S.busy = ''; S.up = u.name ? u : null; S.upMsg = u.message || ''; if (S.scr === 'set') render(); else if (u.name) toast('Có bản cập nhật ' + u.name + ' trong Cài đặt'); },
  message: (m) => toast(m.message),
  backupFile: () => askPass('Khôi phục', 'Dữ liệu đang có trên máy sẽ được thay bằng dữ liệu trong file sao lưu.', 'Khôi phục', false, (p) => call('restore', p)),
  restored: (d) => { if (!d || d.v !== 1 || !Array.isArray(d.txns)) return toast('File sao lưu không hợp lệ'); migrate(d); const e = empty(); db = Object.assign(e, d, { set: Object.assign(e.set, d.set, { lock: false, remind: false }) }); S.at = ''; S.cus = null; closeSheet(); save(); root('home'); toast('Đã khôi phục ' + db.txns.length + ' giao dịch'); },
  locked: () => { closeSheet(); db = null; all = []; S.st = S.m = null; S.scr = 'lock'; S.back = []; render(); },
  open: () => boot(true)
};
window.nat = (ev, data) => { if (!db && !['locked', 'open'].includes(ev)) { if (S.scr !== 'err') return; db = empty(); } E[ev](data); };
window.onBack = () => (db ? goBack() : false);

function boot(opened) {
  info = JSON.parse(call('info') || '{}');
  const r = call('load');
  if (r === 'locked') { S.scr = 'lock'; render(); if (!opened) call('unlock'); return; }
  if (r === 'error') { db = null; S.scr = 'err'; render(); return; }
  const e = empty();
  try { const d = r ? migrate(JSON.parse(r)) : e; db = Object.assign(empty(), d, { set: Object.assign(e.set, d.set) }); } catch (x) { S.scr = 'err'; render(); return; }
  S.at = ''; refresh(); S.scr = 'home'; S.back = []; render(); call('ready'); askRemind();
}
/* Hỏi một lần để bật nhắc, vì Android cần người dùng cho phép thông báo */
function askRemind() {
  if (!db.txns.length || db.set.remind || db.set.asked) return;
  db.set.asked = true; save();
  ask('Nhắc nhập sao kê?', 'App sẽ nhắc bạn lúc 9 giờ sáng ngày 1 và 15 hàng tháng. Bạn tắt được bất cứ lúc nào trong Cài đặt.', 'Bật nhắc', false, () => { closeSheet(); call('setReminder', true); });
}
boot();
