/* =====================================================================
   khoa_thi.js — KHOA THI HƯƠNG theo lịch (thi chung, cùng đề, cùng giờ)
   - Lịch: 19 giờ thứ Ba, thứ Tư, thứ Năm (giờ Việt Nam). 19:00–19:15 báo danh và chuẩn bị, 19:15 phát đề.
   - Người dự: cấp 20 trở lên. Thầy Đồ ở Làng Văn Lang đưa sĩ tử sang bản đồ riêng Trường Thi Hương (maps/truongthi.js),
     vào tới nơi thì tự báo danh (hoặc báo danh với Quan Chủ Khảo); về làng qua Lính Canh hoặc nút ở bảng kết quả.
   - Báo danh xong: thay áo dài sĩ tử (assets/outfit/aodai.*), ngồi xếp bằng vào chỗ cố định
     (5 dãy A–E × 10 chỗ trước Lầu Chủ Khảo), không đi lại, chờ giờ phát đề.
   - Đề chung: 20 câu chọn theo hạt giống của kỳ thi (mọi người cùng câu, cùng thứ tự đáp án), mỗi câu 25 giây,
     5 giây công bố đáp án. Đồng hồ theo giờ thật nên mọi máy cùng một nhịp.
   - Chấm: đúng 100 điểm + thưởng giây còn lại. Xếp từ cao xuống thấp, chọn 50 người đứng đầu (đúng từ 10 câu)
     là đỗ: từ 15 câu là Cử nhân, còn lại Tú tài; người đầu bảng là Giải nguyên.
     Xếp hạng lấy từ phòng thi trực tuyến (room 'khoathi-<kỳ>', presence), ai đang ở trường thi đều thấy cùng một bảng.
   - Thi Hội (kinh thành Thăng Long) và Thi Đình mở ở chương sau cho người đã đỗ Cử nhân.
   - Lưu: S.kt = { sid, seat, st, ans, sc, r } (kỳ đang dự), S.thi.kt[sid] = kết quả; Bảng vàng chung ghi vào db bangvang/<id>.
   - Thi thử: chủ trang mở một kỳ thử cho mọi người (db khoathi/lich), ai cũng có thể "thi thử một mình". Kỳ thử không trao học vị.
   ===================================================================== */
(function (HK) {
  'use strict';
  const CFG = { days: [2, 3, 4], hh: 19, mm: 0, reg: 15, nQ: 20, qSec: 25, gap: 5, minLv: 20, top: 50, passR: 10, cnR: 15, grace: 8, show: 10 };
  const TEST = { reg: 1, nQ: 10, qSec: 20, gap: 4 };
  const VN = 7 * 3600e3;
  const DOW = ['Chủ nhật', 'thứ Hai', 'thứ Ba', 'thứ Tư', 'thứ Năm', 'thứ Sáu', 'thứ Bảy'];
  const pad = n => String(n).padStart(2, '0');
  const vn = ts => { const d = new Date(ts + VN); return { y: d.getUTCFullYear(), mo: d.getUTCMonth(), d: d.getUTCDate(), dow: d.getUTCDay(), h: d.getUTCHours(), mi: d.getUTCMinutes() }; };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

  // ======================= LỊCH THI =======================
  function mkSession(id, open, o) {
    o = Object.assign({}, CFG, o || {});
    const start = open + o.reg * 60e3, end = start + o.nQ * (o.qSec + o.gap) * 1000;
    return { id, open, start, end, close: end + o.show * 60e3, nQ: o.nQ, qSec: o.qSec, gap: o.gap, test: !!o.test, solo: !!o.solo };
  }
  function scheduledOn(dayTs) {   // kỳ thi của ngày (giờ Việt Nam) chứa dayTs, hoặc null
    const p = vn(dayTs); if (!CFG.days.includes(p.dow)) return null;
    const open = Date.UTC(p.y, p.mo, p.d, CFG.hh, CFG.mm) - VN;
    return mkSession(p.y + '-' + pad(p.mo + 1) + '-' + pad(p.d), open);
  }
  function nextScheduled(now) {
    for (let k = 0; k < 9; k++) { const s = scheduledOn(now + k * 864e5); if (s && s.close > now) return s; }
    return null;
  }
  function lastScheduled(now) {
    for (let k = 0; k < 9; k++) { const s = scheduledOn(now - k * 864e5); if (s && s.end < now) return s; }
    return null;
  }
  const KT = HK.KT = { CFG, shared: null, solo: null, sess: null, phase: 'none', seated: false, seats: [], room: null, peers: [], yard: null };
  function currentSession(now) {
    const c = [KT.solo, KT.shared, scheduledOn(now)].filter(s => s && now >= s.open - 30 * 60e3 && now < s.close);
    c.sort((a, b) => a.open - b.open); return c[0] || null;
  }
  function phaseOf(s, now) {
    if (!s) return 'none';
    if (now < s.open) return 'cho'; if (now < s.start) return 'baodanh'; if (now < s.end) return 'thi'; if (now < s.close) return 'yetbang'; return 'xong';
  }
  const fmtClock = ts => { const p = vn(ts); return pad(p.h) + ':' + pad(p.mi); };
  const fmtDay = ts => { const p = vn(ts); return DOW[p.dow] + ' ' + pad(p.d) + '/' + pad(p.mo + 1); };
  const fmtLeft = ms => { ms = Math.max(0, ms); const s = Math.ceil(ms / 1000), d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60), ss = s % 60; return d ? d + ' ngày ' + h + ' giờ' : h ? h + ' giờ ' + pad(m) + ' phút' : pad(m) + ':' + pad(ss); };

  // ======================= ĐỀ THI CHUNG (hạt giống theo kỳ) =======================
  function rng(seed) { let h = 2166136261; for (const ch of String(seed)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); let s = h >>> 0 || 1; return () => (s = Math.imul(s ^ (s >>> 15), 2246822507) ^ Math.imul(s ^ (s >>> 13), 3266489909), ((s ^= s >>> 16) >>> 0) / 4294967296); }
  function paperFor(sess) {
    if (sess._paper) return sess._paper;
    const R = rng('khoathi:' + sess.id), bank = (HK.THI && HK.THI.bank) || [];
    const pages = HK.SUVIET ? HK.SUVIET.pages() : [], chOf = {}; for (const p of pages) chOf[p.id] = p.ch;
    const pool = bank.filter(c => [1, 2, 9].includes(chOf[c.p]));
    const sh = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const n = sess.nQ, want = [Math.round(n * 0.3), Math.round(n * 0.4)]; want.push(n - want[0] - want[1]);
    const used = new Set(), perPage = {}, out = [];
    for (let k = 1; k <= 3; k++) { const L = sh(pool.filter(c => c.k === k)); let got = 0; for (const c of L) { if (got >= want[k - 1]) break; if ((perPage[c.p] || 0) >= 2) continue; used.add(c.id); perPage[c.p] = (perPage[c.p] || 0) + 1; out.push(c); got++; } }
    for (const c of sh(pool.slice())) { if (out.length >= n) break; if (!used.has(c.id)) { used.add(c.id); out.push(c); } }
    // dễ trước khó sau, trong cùng mức thì theo hạt giống
    out.sort((a, b) => a.k - b.k);
    return sess._paper = out.slice(0, n).map(c => ({ c, opts: sh([c.a, ...c.w]) }));
  }

  // ======================= TRƯỜNG THI: BẢN ĐỒ RIÊNG (maps/truongthi.js) =======================
  const TTMAP = 'truongthi';
  Object.defineProperty(KT, 'seats', { get: () => (HK.TT && HK.TT.seats) || [], configurable: true });
  const inTT = () => (HK.net && HK.net.mapId) === TTMAP;
  function travelTT(entry) { const g = HK.game; if (g && g.dbg && g.dbg.travel && HK.MAPS[TTMAP]) { save(); g.dbg.travel(TTMAP, entry || 'cong'); } }
  function travelHome() { const g = HK.game; if (g && g.dbg && g.dbg.travel) { save(); g.dbg.travel('vanlang', 'truongthi'); } }
  // Làng Văn Lang: chỗ đứng khi từ trường thi về (cạnh Thầy Đồ)
  function wrapVanlang() {
    const M = HK.MAPS && HK.MAPS.vanlang; if (!M || M._kt) return; M._kt = true; const b0 = M.build;
    M.build = async function (WD) {
      const r = await b0.apply(this, arguments);
      try {
        const n = (WD.npcs || []).find(n => n.id === 'thaydo'), base = n ? { x: n.x - 20, z: n.z + 150 } : { x: 7700, z: 7200 };
        let at = null; for (let k = 0; k < 40 && !at; k++) { const a = k * 2.4, d = k * 18, x = base.x + Math.cos(a) * d, z = base.z + Math.abs(Math.sin(a)) * d; if (!WD.blocked(x, z)) at = { x, z }; }
        WD.entries = Object.assign({}, WD.entries || {}, { truongthi: at || base });
      } catch (e) { console.warn('khoa_thi: lối về', e); }
      return r;
    };
  }
  wrapVanlang();
  // Bảng Yết Danh trong trường thi: xem Bảng vàng
  function hookSQ() {
    const SQ = HK.SQ; if (!SQ || SQ._kt) return; SQ._kt = true; const i0 = SQ.interact;
    SQ.interact = function (n) {
      if (n && n.id === 'bangyet' && HK.THI) { const g = HK.game; if (g) { g.dlgFocus = null; g.dlgWho = null; } HK.THI.board('kt'); return true; }
      return i0.apply(this, arguments);
    };
  }
  hookSQ(); setInterval(hookSQ, 2000);

  // ======================= PHÒNG THI TRỰC TUYẾN =======================
  const getS = () => (HK.game && HK.game.dbg && HK.game.dbg.save && HK.game.dbg.save()) || null;
  const api = () => HK.SQ && HK.SQ.api;
  async function joinRoom(sid) {
    if (KT.room && KT.room.name === 'khoathi-' + sid) return KT.room;
    try {
      if (!window.claude || !claude.use) return null;
      const lobby = await claude.use('room'); if (!lobby || !lobby.join) return null;
      const name = ('khoathi-' + sid).toLowerCase().replace(/[^a-z0-9_.-]/g, '-').slice(0, 48);
      const r = await lobby.join(name); KT.room = r;
      r.onPeers(ch => { KT.peers = ch.peers.filter(p => !p.sameTab && p.kind === 'viewer'); onPeers(); }, () => { KT.room = null; KT.peers = []; });
      return r;
    } catch (e) { console.warn('khoathi room', e); return null; }
  }
  function myPres() {
    const S = getS(), k = S && S.kt; if (!k) return null;
    const ms = HK.net && HK.net.myState && HK.net.myState();
    return { sid: k.sid, n: (ms && ms.n) || heroName(), f: (ms && ms.f) || '', lv: S.lv || 1, seat: k.seat, st: k.st, sc: k.sc || 0, r: k.r || 0, k: (k.ans || []).filter(a => a).length, ok: (k.ans || []).map(a => a ? (a.ok ? '1' : '0') : '-').join(''), t: k.t || 0 };
  }
  let presT = 0, lastPres = '';
  function pushPres(force) {
    if (!KT.room) return; const P = myPres(); if (!P) return; const j = JSON.stringify(P);
    if (!force && j === lastPres && Date.now() - presT < 5000) return; lastPres = j; presT = Date.now();
    KT.room.presence({ kt: P }).catch(() => {});
  }
  const peerPres = () => KT.peers.map(p => p.presence && p.presence.kt).filter(P => P && typeof P === 'object' && KT.sess && P.sid === KT.sess.id);
  function onPeers() {
    // tranh chỗ: hai người chọn trùng một chỗ thì người báo danh sau đổi sang chỗ trống
    const S = getS(), k = S && S.kt; if (!k || !KT.sess || k.sid !== KT.sess.id || !KT.seated) { render(); return; }
    const clash = peerPres().find(P => P.seat === k.seat && (P.t || 0) < (k.t || 0));
    if (clash && KT.phase === 'baodanh') { const s = freeSeat(); if (s != null && s !== k.seat) { k.seat = s; seatHero(true); pushPres(true); } }
    render();
  }
  function freeSeat() {
    const used = new Set(peerPres().map(P => P.seat)); for (let i = 0; i < KT.seats.length; i++) if (!used.has(i)) return i; return KT.seats.length ? Math.floor(Math.random() * KT.seats.length) : 0;
  }

  // ======================= SĨ TỬ: ÁO DÀI, NGỒI VÀO CHỖ =======================
  const G = () => HK.game;
  const heroName = () => (api() && api().heroName && api().heroName()) || 'Sĩ tử';
  const strip = m => { try { (m.wpn || []).forEach(w => m.mesh.remove(w.o)); m.wpn = []; m.W = []; } catch (e) {} return m; };
  // động tác 'sit' của gói VLTK2 là cả quá trình đứng → ngồi xếp bằng (11 khung): phát một lần rồi giữ khung cuối
  function sitHold(m) {
    if (!m || m._ktSit || typeof m.play !== 'function') return m; m._ktSit = true; const p0 = m.play;
    m.play = function (n, loop, done, rate) {
      if (n === 'sit') { if (this.cur && this.cur.name === 'sit' && this.cur.hold) return; p0.call(this, 'sit', false, done, rate); if (this.cur) this.cur.hold = true; return; }
      return p0.call(this, n, loop, done, rate);
    };
    return m;
  }
  async function aodaiModel(fac, lp, sx) {
    const F = HK.FACTIONS[fac]; if (!F || !F.routes[lp]) return null; const sex = String(sx || 'M')[0] === 'F' ? 'F' : 'M';
    const m = await HK.VL.actor(F.body[sex] || 'body0', F.routes[lp].vl, { outfit: { fac: 'aodai', sex } }); return sitHold(strip(m));
  }
  let saved = null;
  async function seatHero(moveOnly) {
    const g = G(), h = g && g.hero, S = getS(); if (!h || !S || !S.kt) return;
    const s = KT.seats[S.kt.seat] || KT.seats[0]; if (!s) return;
    h.x = s.x; h.z = s.z; h.theta = Math.PI; g.moveTo = null; g.path = []; g.target = null; g.talkTo = null; g.pending = null; h.busyUntil = HK.now + 1e9;
    if (moveOnly && h.model) { h.model.face(h.theta); h.model.play('sit', true); return; }
    if (!saved) {
      sitHold(h.model);
      saved = { model: h.model, auto: HK.CFG.auto, cam: HK.cam.dist };
      if (HK.CFG.auto) { const b = document.getElementById('bAuto'); if (b) b.click(); }
      document.body.classList.add('ktOn'); KT.seated = true;
      const ms = HK.net && HK.net.myState && HK.net.myState();
      try {
        const m = ms && await aodaiModel(ms.fac, ms.lp, ms.sx);
        if (m && saved && h.model === saved.model) { m.root.scale.setScalar(1); HK.R.scene.add(m.root); saved.model.root.visible = false; h.model = m; }
      } catch (e) { console.warn('khoathi áo dài', e); }
      HK.cam.dist = Math.min(HK.cam.dist, 1500);
    }
    if (h.model) { h.model.face(h.theta); if (h.model.yaw != null) h.model.yaw = h.model.wantYaw; h.model.play('sit', true); }
  }
  function unseat() {
    const g = G(), h = g && g.hero; KT.seated = false; document.body.classList.remove('ktOn');
    if (!h || !saved) { saved = null; return; }
    if (h.model !== saved.model) { try { h.model.remove(); } catch (e) {} saved.model.root.visible = true; h.model = saved.model; }
    h.model.cur = null; h.model.play('idle', true); h.busyUntil = 0; h.z += 40;
    if (saved.auto && !HK.CFG.auto) { const b = document.getElementById('bAuto'); if (b) b.click(); }
    HK.cam.dist = saved.cam || HK.cam.dist; saved = null;
  }
  // người chơi khác mặc áo dài khi họ đang ngồi thi (net.js dựng lại mô hình theo khóa có P.o)
  function hookNet() {
    const N = HK.net; if (!N || N._kt || !N.myState || !N.makePeer) return; N._kt = true;
    const ms0 = N.myState, mp0 = N.makePeer;
    N.myState = function () { const P = ms0.apply(this, arguments); if (P && KT.seated) P.o = 'aodai'; return P; };
    N.makePeer = P => Promise.resolve((P && P.o === 'aodai') ? aodaiModel(P.fac, P.lp, P.sx).catch(() => mp0(P)) : mp0(P)).then(m => sitHold(m));
  }
  // ======================= BÁO DANH, LÀM BÀI, CHẤM =======================
  function canRegister(S) {
    if (!KT.sess || KT.phase !== 'baodanh') return 'Chưa tới giờ báo danh.';
    if (!inTT()) return 'Vào trường thi (Thầy Đồ ở Làng Văn Lang đưa đường) rồi báo danh với Quan Chủ Khảo.';
    if (!KT.sess.test && (S.lv || 1) < CFG.minLv) return 'Cần đạt cấp ' + CFG.minLv + ' mới được dự thi.';
    if (!KT.seats.length) return 'Trường thi chưa dựng xong.';
    return '';
  }
  async function register() {
    const S = getS(); if (!S) return; const why = canRegister(S); if (why) { toast(why); return; }
    if (!(S.kt && S.kt.sid === KT.sess.id)) {
      if (!KT.sess.solo) await joinRoom(KT.sess.id);
      S.kt = { sid: KT.sess.id, seat: freeSeat(), st: 'baodanh', ans: [], sc: 0, r: 0, t: Date.now(), test: KT.sess.test };
    }
    if (HK.THI && HK.THI.close) HK.THI.close();
    await seatHero(); pushPres(true); save();
    const s = KT.seats[S.kt.seat];
    if (HK.hud) { HK.hud.log('Báo danh thành công. Số báo danh ' + sbd(S.kt.seat) + ', ngồi dãy ' + s.row + ' số ' + s.no + '. Chờ giờ phát đề.', 'q'); HK.hud.banner('Đã báo danh', 'Số báo danh ' + sbd(S.kt.seat) + ' · Dãy ' + s.row + ' số ' + s.no, 2600); }
    sfx('drum'); render(true);
  }
  function leave() {
    const S = getS(); if (S && S.kt && KT.phase === 'thi') S.kt.st = 'bo';
    if (S && S.kt && KT.phase === 'baodanh') S.kt = null;
    unseat(); pushPres(true); save(); render(true);
  }
  const sbd = i => String((i || 0) + 1).padStart(3, '0');
  const save = () => { const A = api(); if (A && A.save) A.save(); };
  const toast = t => { if (HK.hud && HK.hud.toast) HK.hud.toast(t, 2400); };
  function qIndex(now) { const s = KT.sess, per = (s.qSec + s.gap) * 1000, i = Math.floor((now - s.start) / per), into = now - s.start - i * per; return { i, into, open: into < s.qSec * 1000, left: Math.max(0, s.qSec * 1000 - into) }; }
  function answer(j) {
    const S = getS(), k = S && S.kt; if (!k || KT.phase !== 'thi' || k.st === 'bo') return;
    const now = Date.now(), q = qIndex(now); if (!q.open || q.i < 0 || q.i >= KT.sess.nQ || k.ans[q.i]) return;
    const P = paperFor(KT.sess)[q.i], ok = P.opts[j] === P.c.a, pts = ok ? 100 + Math.round(q.left / 1000 * 3) : 0;
    k.ans[q.i] = { o: j, ok, p: pts }; k.sc = (k.sc || 0) + pts; if (ok) k.r = (k.r || 0) + 1; k.st = 'thi';
    pushPres(true); save(); sfx(ok ? 'coin' : 'click'); render(true);
  }
  function standings() {
    const S = getS(), k = S && S.kt, list = peerPres().filter(P => P.st !== 'bo' && (P.st !== 'baodanh' || (P.k || 0) > 0)).map(P => Object.assign({ me: false }, P));
    if (k && k.sid === KT.sess.id && k.st !== 'bo') list.push(Object.assign({ me: true }, myPres()));
    list.sort((a, b) => (b.sc || 0) - (a.sc || 0) || (b.r || 0) - (a.r || 0) || String(a.n).localeCompare(String(b.n)));
    list.forEach((P, i) => { P.rank = i + 1; P.pass = i < CFG.top && (P.r || 0) >= CFG.passR * (KT.sess.nQ / CFG.nQ); P.deg = P.pass ? ((P.r || 0) >= CFG.cnR * (KT.sess.nQ / CFG.nQ) ? 2 : 1) : 0; });
    return list;
  }
  function award() {
    const S = getS(), k = S && S.kt; if (!k || k.sid !== KT.sess.id || k.done) return;
    const L = standings(), me = L.find(P => P.me); k.done = true; k.st = 'xong';
    const T = HK.THI, t = T && T.state ? T.state(S) : (S.thi = S.thi || {});
    t.kt = t.kt || {}; t.kt[k.sid] = { rank: me ? me.rank : 0, n: L.length, r: k.r || 0, sc: k.sc || 0, deg: me ? me.deg : 0, test: !!KT.sess.test };
    const A = api(); let exp = (k.r || 0) * 40 * Math.max(1, Math.round((S.lv || 1) / 5)), silver = (k.r || 0) * 6;
    let msg = 'Khoa thi Hương: đúng ' + (k.r || 0) + '/' + KT.sess.nQ + ' câu, hạng ' + (me ? me.rank : '-') + '/' + L.length + '.';
    if (me && me.pass && !KT.sess.test) {
      const DEG = (T && T.DEG) || []; const was = t.deg || 0; if (me.deg > was) t.deg = me.deg;
      exp += me.deg === 2 ? 3000 : 1500; silver += me.deg === 2 ? 600 : 300;
      if (me.rank === 1) { t.giainguyen = (t.giainguyen || 0) + 1; exp += 2000; silver += 500; }
      msg += ' Đỗ ' + (me.rank === 1 ? 'Giải nguyên (' + DEG[me.deg] + ')' : DEG[me.deg]) + '!';
      if (T && T.BV) { const ms = HK.net && HK.net.myState && HK.net.myState(); T.BV.write({ name: heroName(), fac: (ms && ms.f) || '', lv: S.lv || 1, deg: t.deg, degName: DEG[t.deg], degChar: heroName(), ktSid: k.sid, ktSc: k.sc || 0, ktR: k.r || 0, ktRank: me.rank, ktN: L.length }); }
    } else if (KT.sess.test) msg += ' (kỳ thi thử, không trao học vị)';
    if (KT.sess.test) { exp = Math.round(exp / 4); silver = Math.round(silver / 4); }
    if (A && A.gainExp && exp) A.gainExp(exp); S.silver = (S.silver || 0) + silver; save();
    if (HK.hud) HK.hud.log(msg + ' +' + exp + ' kinh nghiệm, +' + silver + ' bạc.', me && me.pass ? 'loot' : 'q');
    pushPres(true);
  }

  // ======================= ÂM THANH =======================
  function sfx(name) {
    if (name === 'coin' || name === 'click') { if (HK.audio && HK.audio.play) HK.audio.play(name); return; }
    const A = HK.audio; if (!A || !A.ctx || A.on === false) return; const c = A.ctx, out = A.sfx || A.master || c.destination, t = c.currentTime + 0.01;
    try { for (let k = 0; k < (name === 'drum3' ? 3 : 1); k++) { const o = c.createOscillator(), g = c.createGain(), t0 = t + k * 0.42; o.frequency.setValueAtTime(140, t0); o.frequency.exponentialRampToValueAtTime(48, t0 + 0.34); g.gain.setValueAtTime(0.9, t0); g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.5); o.connect(g); g.connect(out); o.start(t0); o.stop(t0 + 0.55); } } catch (e) {}
  }

  // ======================= GIAO DIỆN: BẢNG THI GẮN DƯỚI MÀN HÌNH =======================
  const CSS = `
body.ktOn #wheel,body.ktOn #joy,body.ktOn #chat,body.ktOn #quest,body.ktOn #qTab{display:none!important}
#ktDock{position:fixed;left:50%;bottom:max(8px,env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:22;width:min(820px,calc(100vw - 16px));max-height:52vh;display:flex;flex-direction:column;border-radius:6px;background:linear-gradient(180deg,#4a1e10,#2a0f0b);box-shadow:inset 0 0 0 2px #c8923a,inset 0 0 0 5px #2a0f0b,inset 0 0 0 6px rgba(240,200,120,.5),0 14px 40px rgba(0,0,0,.55);padding:8px;color:#2e1a0e;font-family:var(--f-body)}
#ktDock[hidden]{display:none}
#ktDock .kdHead{display:flex;align-items:center;gap:10px;padding:2px 6px 7px;color:#ffe2a0}
#ktDock .kdHead b{font:800 clamp(15px,2vw,19px) var(--f-disp)}
#ktDock .kdHead span{font:600 12.5px var(--f-body);color:#e8c890}
#ktDock .kdHead .kdClk{margin-left:auto;font:800 clamp(15px,2vw,20px) var(--f-body);color:#fff0c8;font-variant-numeric:tabular-nums;white-space:nowrap}
#ktDock .kdBody{flex:1;min-height:0;overflow:auto;border-radius:3px;background:radial-gradient(ellipse at 85% 100%,rgba(190,150,90,.2),transparent 60%),#f3e8cc;padding:12px 14px}
#ktDock p{margin:0 0 .5em;font:400 14.5px/1.55 var(--f-body)}
#ktDock .kdRow{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:8px}
#ktDock .kdBtn{border:1px solid rgba(120,70,20,.45);background:linear-gradient(180deg,#fff4d8,#ead6a6);color:#2e1a0e;border-radius:999px;padding:7px 14px;font:700 13.5px var(--f-body);cursor:pointer;white-space:nowrap}
#ktDock .kdBtn.pri{background:linear-gradient(180deg,#c0301c,#7a1408);color:#fff0c8;border-color:#e8c070}
#ktDock .kdTag{display:inline-block;padding:3px 10px;border-radius:999px;background:#9e2616;color:#ffe9b0;font:800 12px var(--f-body);letter-spacing:.04em}
#ktDock .kdQ{font:700 clamp(15px,2vw,19px)/1.45 var(--f-body);margin:2px 0 10px;text-wrap:pretty}
#ktDock .kdAns{display:grid;grid-template-columns:1fr 1fr;gap:7px}
#ktDock .kdA{display:flex;align-items:center;gap:9px;text-align:left;padding:9px 11px;border-radius:4px;border:1px solid rgba(120,70,20,.35);background:linear-gradient(180deg,#fffaf0,#f4e6c4);color:#2e1a0e;font:600 14.5px/1.3 var(--f-body);cursor:pointer;min-height:44px}
#ktDock .kdA i{flex:none;width:24px;height:24px;border-radius:50%;display:grid;place-items:center;font:800 12px var(--f-body);font-style:normal;color:#fff4dc;background:#8a5a2a}
#ktDock .kdA.pick{border-color:#2a5a9a;background:#e4eefa}#ktDock .kdA.pick i{background:#2a5a9a}
#ktDock .kdA.ok{border-color:#2f7a3a;background:#e6f2d8}#ktDock .kdA.ok i{background:#2f7a3a}
#ktDock .kdA.bad{border-color:#b0301c;background:#f8dcd0}#ktDock .kdA.bad i{background:#b0301c}
#ktDock .kdA:disabled{cursor:default}
#ktDock .kdBar{height:6px;border-radius:3px;background:rgba(110,80,50,.2);overflow:hidden;margin:2px 0 10px}
#ktDock .kdBar i{display:block;height:100%;background:linear-gradient(90deg,#c0301c,#e8b84a)}
#ktDock .kdNote{font:500 13px/1.5 var(--f-body);color:#6a4a2c}
#ktDock .kdList{display:flex;flex-wrap:wrap;gap:4px 10px;margin-top:6px;font:600 12.5px var(--f-body);color:#4a2a14}
#ktDock .kdList span{white-space:nowrap}
#ktDock .kdTbl{width:100%;border-collapse:collapse;font:600 13.5px var(--f-body)}
#ktDock .kdTbl td{padding:5px 6px;border-bottom:1px dashed rgba(120,70,20,.3)}
#ktDock .kdTbl tr.me td{background:rgba(158,38,22,.09)}
#ktDock .kdTbl td.dg{color:#9e2616;font-weight:800;white-space:nowrap;text-align:right}
#ktDock .kdTbl td.rk{width:34px;color:#7a5a2a}
#ktDock .kdGold{background:linear-gradient(180deg,#fff3c4,#f2d98a);box-shadow:inset 0 0 0 2px #b8862a;border-radius:4px;padding:10px}
#ktDock .kdGold h3{margin:0 0 6px;text-align:center;font:800 clamp(18px,2.6vw,26px) var(--f-disp);color:#9e2616;letter-spacing:.1em}
@media (max-width:640px){#ktDock .kdAns{grid-template-columns:1fr}#ktDock{max-height:62vh}}
@media (max-height:460px){#ktDock{max-height:70vh}#ktDock .kdA{min-height:34px;padding:6px 9px}}
`;
  let dock = null, lastHtml = '';
  function ensureDock() {
    if (dock) return dock;
    const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    dock = document.createElement('div'); dock.id = 'ktDock'; dock.hidden = true; dock.setAttribute('role', 'region'); dock.setAttribute('aria-label', 'Trường thi');
    dock.innerHTML = '<div class="kdHead"><b id="kdT"></b><span id="kdS"></span><span class="kdClk" id="kdC"></span></div><div class="kdBody" id="kdB"></div>';
    document.body.appendChild(dock);
    dock.addEventListener('pointerdown', e => e.stopPropagation());
    document.addEventListener('keydown', e => { if (dock.hidden || !KT.seated || KT.phase !== 'thi') return; const m = /^[1-4]$/.exec(e.key) || /^[a-d]$/i.exec(e.key); if (!m) return; const j = /[1-4]/.test(e.key) ? +e.key - 1 : 'abcd'.indexOf(e.key.toLowerCase()); answer(j); e.preventDefault(); e.stopPropagation(); }, true);
    dock.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b) return; const k = b.dataset.k; if (k === 'leave') leave(); else if (k === 'reg') register(); else if (k === 'close' || k === 'home') { KT.hideRes = KT.sess && KT.sess.id; unseat(); render(true); if (k === 'home') travelHome(); } else if (k === 'vq' && HK.MUAROI) { const S = getS(); HK.MUAROI.play('vinhquy', { name: heroName(), deg: (HK.THI && HK.THI.deg()) || '' }); void S; } else if (k === 'bv' && HK.THI) HK.THI.board('kt'); else if (/^a\d$/.test(k)) answer(+k.slice(1)); });
    return dock;
  }
  function render(force) {
    const S = getS(), k = S && S.kt, s = KT.sess, now = Date.now(); ensureDock();
    const mine = k && s && k.sid === s.id;
    const show = mine && (KT.seated || (KT.phase === 'yetbang' && KT.hideRes !== s.id));
    dock.hidden = !show; if (!show) return;
    const seat = KT.seats[k.seat] || {}, T = dock.querySelector('#kdT'), Sb = dock.querySelector('#kdS'), C = dock.querySelector('#kdC'), B = dock.querySelector('#kdB');
    T.textContent = (s.test ? 'Khoa thi thử' : 'Khoa thi Hương') + ' · Trường Thi Hương';
    Sb.textContent = 'SBD ' + sbd(k.seat) + ' · Dãy ' + (seat.row || '?') + ' số ' + (seat.no || '?');
    let html = '';
    if (KT.phase === 'baodanh') {
      C.textContent = 'Phát đề sau ' + fmtLeft(s.start - now);
      const others = peerPres().filter(P => P.st);
      html = '<p><span class="kdTag">Chuẩn bị</span> Sĩ tử <b>' + esc(heroName()) + '</b> đã vào chỗ. Mài mực, trải giấy, chờ trống báo giờ phát đề.</p>' +
        '<p class="kdNote">Đề có ' + s.nQ + ' câu, mọi sĩ tử cùng nhận một câu cùng lúc. Mỗi câu ' + s.qSec + ' giây, trả lời càng nhanh càng được nhiều điểm. Bấm đáp án hoặc phím 1–4.</p>' +
        '<p class="kdNote">Đã có <b>' + (others.length + 1) + '</b> sĩ tử báo danh' + (KT.room ? '' : (s.solo ? ' (thi thử một mình)' : ' (chưa nối được phòng thi chung — bạn vẫn làm bài và được chấm)')) + '.</p>' +
        (others.length ? '<div class="kdList">' + others.slice(0, 24).map(P => '<span>' + esc(String(P.n || '').slice(0, 16)) + ' · ' + sbd(P.seat) + '</span>').join('') + '</div>' : '') +
        '<div class="kdRow"><button class="kdBtn" type="button" data-k="leave">Rời trường thi</button></div>';
    } else if (KT.phase === 'thi') {
      const q = qIndex(now), P = paperFor(s)[Math.min(q.i, s.nQ - 1)], a = k.ans[q.i], bo = k.st === 'bo';
      C.textContent = q.open ? Math.ceil(q.left / 1000) + ' giây' : 'Công bố đáp án';
      if (q.i < 0 || !P) html = '<p>Sắp phát đề…</p>';
      else {
        const reveal = !q.open;
        const cnt = reveal ? peerPres().filter(X => (X.ok || '')[q.i] === '1').length + (a && a.ok ? 1 : 0) : 0;
        html = '<div class="kdRow" style="margin:0 0 6px"><span class="kdTag">Câu ' + (q.i + 1) + '/' + s.nQ + '</span><span class="kdNote">Điểm: <b>' + (k.sc || 0) + '</b> · Đúng ' + (k.r || 0) + '</span></div>' +
          '<div class="kdBar"><i></i></div>' +
          '<div class="kdQ">' + esc(P.c.q) + '</div><div class="kdAns">' + P.opts.map((o, j) => {
            let c = ''; if (reveal) { if (o === P.c.a) c = ' ok'; else if (a && a.o === j) c = ' bad'; } else if (a && a.o === j) c = ' pick';
            return '<button class="kdA' + c + '" type="button" data-k="a' + j + '"' + (a || !q.open || bo ? ' disabled' : '') + '><i>' + 'ABCD'[j] + '</i><span>' + esc(o) + '</span></button>';
          }).join('') + '</div>' +
          '<p class="kdNote" style="margin-top:8px">' + (bo ? 'Bạn đã rời trường thi, bài không được chấm.' : reveal ? (a ? (a.ok ? 'Đúng! +' + a.p + ' điểm.' : 'Chưa đúng.') : 'Hết giờ, câu này bỏ trống.') + ' Đáp án: <b>' + esc(P.c.a) + '</b>' + (KT.room ? ' · ' + cnt + ' sĩ tử trả lời đúng.' : '') : (a ? 'Đã chọn, chờ hết giờ để xem đáp án.' : 'Chọn một đáp án.')) + '</p>';
      }
    } else if (KT.phase === 'yetbang') {
      const L = standings(), me = L.find(X => X.me), wait = now < s.end + CFG.grace * 1000;
      C.textContent = wait ? 'Đang chấm bài…' : 'Yết bảng';
      const DEG = (HK.THI && HK.THI.DEG) || [];
      if (wait) html = '<p>Quan trường đang chấm bài. Sĩ tử giữ yên chỗ ngồi.</p>';
      else {
        const pass = L.filter(X => X.pass);
        html = '<div class="kdGold"><h3>BẢNG VÀNG KHOA THI HƯƠNG</h3><p class="kdNote" style="text-align:center">' + (s.test ? 'Kỳ thi thử · ' : 'Kỳ ' + fmtDay(s.open) + ' · ') + L.length + ' sĩ tử dự thi · ' + pass.length + ' người đỗ</p>' +
          (pass.length ? '<table class="kdTbl">' + pass.slice(0, CFG.top).map(X => '<tr class="' + (X.me ? 'me' : '') + '"><td class="rk">' + X.rank + '</td><td>' + esc(String(X.n || '').slice(0, 20)) + (X.me ? ' (bạn)' : '') + '</td><td class="kdNote">' + (X.r || 0) + ' câu · ' + (X.sc || 0) + ' điểm</td><td class="dg">' + (X.rank === 1 ? 'Giải nguyên' : esc(DEG[X.deg] || '')) + '</td></tr>').join('') + '</table>' : '<p style="text-align:center">Khoa này chưa ai đủ điểm đỗ.</p>') + '</div>' +
          '<p style="margin-top:10px">' + (me ? (me.pass ? '<b>Chúc mừng!</b> Bạn đỗ ' + (me.rank === 1 ? 'Giải nguyên' : esc(DEG[me.deg] || '')) + ', hạng ' + me.rank + '. ' + (s.test ? '(Kỳ thi thử không trao học vị.)' : 'Học vị đã ghi vào hồ sơ nhân vật.') : 'Bạn đúng ' + (me.r || 0) + '/' + s.nQ + ' câu, hạng ' + me.rank + '. Chưa đỗ khoa này, hẹn kỳ sau!') : '') + '</p>' +
          '<div class="kdRow">' + (me && me.pass && HK.MUAROI ? '<button class="kdBtn pri" type="button" data-k="vq">Xem «Vinh quy bái tổ»</button>' : '') + '<button class="kdBtn" type="button" data-k="bv">Bảng vàng</button><button class="kdBtn" type="button" data-k="close">Đứng dậy</button><button class="kdBtn" type="button" data-k="home">Về Làng Văn Lang</button></div>';
      }
    }
    if (force || html !== lastHtml) { B.innerHTML = html; lastHtml = html; }
    const bar = B.querySelector('.kdBar i'); if (bar && KT.phase === 'thi') { const q = qIndex(now); bar.style.width = (q.open ? q.left / (s.qSec * 1000) * 100 : 0).toFixed(1) + '%'; }
  }

  // ======================= NHỊP CHÍNH =======================
  let lastPhase = 'none', lastQ = -1, notified = {};
  async function tick() {
    hookNet(); const g = G(); if (!g || !g.started) return;
    const now = Date.now(), S = getS(); if (!S) return;
    restoreSolo(S, now);
    const s = currentSession(now), tt = inTT();
    if (!s) { if (KT.seated) unseat(); KT.sess = null; KT.phase = 'none'; if (S.ktGo) { delete S.ktGo; } render(); return; }
    if (!KT.sess || KT.sess.id !== s.id) { KT.sess = s; lastPhase = 'none'; lastQ = -1; }
    const ph = phaseOf(s, now); KT.phase = ph;
    // vừa được Thầy Đồ đưa vào trường thi: tự báo danh
    if (tt && S.ktGo && S.ktGo === s.id && ph === 'baodanh' && !(S.kt && S.kt.sid === s.id)) { delete S.ktGo; await register(); }
    else if (S.ktGo && (S.ktGo !== s.id || (ph !== 'baodanh' && ph !== 'cho'))) delete S.ktGo;
    const mine = S.kt && S.kt.sid === s.id;
    // nhắc giờ thi cho người đủ cấp
    const key = s.id + ph, eligible = s.test || (S.lv || 1) >= CFG.minLv, where = tt ? 'Gặp Quan Chủ Khảo trước Lầu Chủ Khảo để báo danh.' : 'Gặp Thầy Đồ ở Làng Văn Lang để vào trường thi.';
    if (ph !== lastPhase) {
      if (ph === 'baodanh' && eligible && !mine && !notified[key] && !s.solo) { notified[key] = 1; HK.hud.banner(s.test ? 'Khoa thi thử đã mở' : 'Khoa thi Hương đã mở', (tt ? 'Báo danh với Quan Chủ Khảo' : 'Thầy Đồ ở Làng Văn Lang đưa sĩ tử vào trường thi') + ' · phát đề lúc ' + fmtClock(s.start), 4200); HK.hud.log((s.test ? 'Khoa thi thử' : 'Khoa thi Hương') + ' mở báo danh tới ' + fmtClock(s.start) + '. ' + where, 'q'); sfx('drum3'); }
      if (ph === 'thi' && mine && KT.seated) { HK.hud.banner('Phát đề', s.nQ + ' câu · mỗi câu ' + s.qSec + ' giây', 2200); sfx('drum3'); }
      if (ph === 'yetbang' && mine) sfx('drum3');
      lastPhase = ph;
    }
    if (ph === 'cho' && eligible && !s.solo && !notified[s.id + 'nhac'] && s.open - now < 15 * 60e3) { notified[s.id + 'nhac'] = 1; HK.hud.log((s.test ? 'Khoa thi thử' : 'Khoa thi Hương') + ' mở báo danh lúc ' + fmtClock(s.open) + '. ' + where, 'q'); }
    // đang dự thi: giữ chỗ ngồi (cả khi tải lại trang giữa chừng)
    if (mine && tt && (ph === 'baodanh' || ph === 'thi' || (ph === 'yetbang' && KT.hideRes !== s.id)) && S.kt.st !== 'bo') {
      if (!KT.room && !s.solo) await joinRoom(s.id);
      if (!KT.seated) await seatHero(); else { const h = g.hero, se = KT.seats[S.kt.seat]; if (h && se && Math.hypot(h.x - se.x, h.z - se.z) > 30) seatHero(true); }
      if (ph === 'thi') { const q = qIndex(now); if (q.i !== lastQ) { lastQ = q.i; if (q.i > 0) sfx('drum'); } }
      if (ph === 'yetbang' && now >= s.end + CFG.grace * 1000) award();
      pushPres();
    } else if (KT.seated && (ph === 'xong' || ph === 'none' || ph === 'cho')) unseat();
    if (ph === 'xong' && mine && !S.kt.done) award();
    render();
  }
  let busy = false;
  setInterval(() => { if (busy) return; busy = true; tick().catch(e => console.warn('khoathi', e)).finally(() => { busy = false; }); }, 400);

  // ---------- kỳ thi thử ----------
  async function sharedTest() {
    try {
      if (!window.claude || !claude.use) return;
      const db = await claude.use('db'); if (!db) return;
      db.doc('khoathi/lich').onSnapshot(sn => { const d = sn.exists ? sn.data() : null, t = d && d.test; KT.shared = t && t.open ? mkSession('thu-' + t.open, t.open, Object.assign({}, TEST, { test: true })) : null; }, () => {});
      KT.db = db;
    } catch (e) {}
  }
  sharedTest();
  async function openSharedTest() {
    if (!KT.db) { toast('Không mở được kỳ thi thử chung lúc này.'); return false; }
    try { await KT.db.doc('khoathi/lich').set({ test: { open: Date.now() + 60e3, by: 'owner', t: Date.now() } }); toast('Đã mở kỳ thi thử: báo danh sau 1 phút.'); return true; }
    catch (e) { toast('Chỉ chủ trang mới mở được kỳ thi thử chung.'); return false; }
  }
  // thi thử một mình: lưu vào nhân vật để còn nguyên khi đi sang bản đồ trường thi (đổi bản đồ là tải lại trang)
  const soloOf = o => mkSession(o.id, o.open, Object.assign({}, TEST, { test: true, solo: true, reg: o.reg }));
  function restoreSolo(S, now) {
    const o = S.ktSolo; if (!o) { return; }
    if (now > o.open + 30 * 60e3) { delete S.ktSolo; if (KT.solo && KT.solo.id === o.id) KT.solo = null; return; }
    if (!KT.solo || KT.solo.id !== o.id) KT.solo = soloOf(o);
    if (now >= KT.solo.close) { delete S.ktSolo; KT.solo = null; }
  }
  function soloTest(delay, reg) {
    const S = getS(); if (!S) return null;
    const o = { id: 'solo-' + Date.now(), open: Date.now() + (delay || 2000), reg: reg || 0.5 };
    S.ktSolo = o; KT.solo = soloOf(o); save(); return o;
  }

  // ---------- thẻ khoa thi trong trường thi (thi_huong.js gọi) ----------
  async function isOwner() { try { const u = window.claude && claude.use && await claude.use('user'); return !!(u && await u.isOwner()); } catch (e) { return false; } }
  function card(hall) {
    const now = Date.now(), S = getS(), s = currentSession(now), ph = phaseOf(s, now), nx = nextScheduled(now);
    const atVL = hall === 'thaydo', atTT = hall === 'quantruong' && inTT(), lvOk = S && (S.lv || 1) >= CFG.minLv, mine = S && S.kt && s && S.kt.sid === s.id;
    const ok = lvOk || (s && s.test), B = (k, t, pri) => '<button class="thBtn' + (pri ? ' pri' : '') + '" type="button" data-kt="' + k + '">' + t + '</button>';
    let st = '', btn = '';
    if (s && ph === 'baodanh') {
      st = (s.test ? 'Kỳ thi thử' : 'Đang báo danh') + ' · phát đề lúc ' + fmtClock(s.start) + ' (còn ' + fmtLeft(s.start - now) + ')';
      if (mine) btn = atVL ? B('back', 'Về chỗ ngồi trong trường thi', 1) : '<span class="st">Bạn đã báo danh.</span>';
      else if (!ok) btn = '';
      else if (atVL) btn = B('go', 'Vào trường thi báo danh', 1);
      else if (atTT) { const why = S ? canRegister(S) : ''; btn = why ? '<span class="st no">' + esc(why) + '</span>' : B('reg', 'Báo danh, vào chỗ ngồi', 1); }
      else btn = '<span class="st no">Về Làng Văn Lang, Thầy Đồ đưa vào trường thi.</span>';
    } else if (s && ph === 'thi') { st = 'Đang thi, đã đóng báo danh.'; if (mine && S.kt.st !== 'bo' && atVL) btn = B('back', 'Về chỗ ngồi trong trường thi', 1); }
    else if (s && ph === 'yetbang') { st = 'Đã yết bảng kỳ ' + (s.test ? 'thi thử' : fmtDay(s.open)) + '.'; btn = B('bv', 'Xem Bảng vàng'); }
    else if (s && ph === 'cho') st = (s.test ? 'Kỳ thi thử' : 'Khoa thi') + ' mở báo danh lúc ' + fmtClock(s.open) + ' (còn ' + fmtLeft(s.open - now) + ')';
    else if (nx) st = 'Kỳ tới: ' + fmtClock(nx.open) + ' ' + fmtDay(nx.open) + ' (còn ' + fmtLeft(nx.open - now) + ')';
    const free = !(s && (ph === 'baodanh' || ph === 'thi'));
    let row = '';
    if (atVL) row = B('visit', 'Vào thăm trường thi') + (free ? B('solo', 'Thi thử một mình') + '<button class="thBtn" type="button" data-kt="shared" hidden>Mở kỳ thi thử cho mọi người</button>' : '');
    else if (atTT) row = (free ? B('solo', 'Thi thử một mình') + '<button class="thBtn" type="button" data-kt="shared" hidden>Mở kỳ thi thử cho mọi người</button>' : '') + (KT.seated ? '' : B('home', 'Về Làng Văn Lang'));
    const html = '<div class="thCard"><h3>Khoa thi Hương</h3><small>19 giờ thứ Ba, thứ Tư, thứ Năm (giờ Việt Nam) tại Trường Thi Hương — Thầy Đồ ở Làng Văn Lang đưa sĩ tử vào. 15 phút báo danh, thay áo dài, vào chỗ; ' + CFG.nQ + ' câu chung cho mọi sĩ tử. Từ cấp ' + CFG.minLv + '. Chọn ' + CFG.top + ' người cao điểm nhất: Tú tài, Cử nhân, người đầu bảng là Giải nguyên.</small>' +
      '<span class="st' + (s && ph === 'baodanh' ? '' : ' no') + '">' + esc(st) + '</span>' + (!lvOk && !(s && s.test) ? '<span class="st no">Bạn cần đạt cấp ' + CFG.minLv + ' mới được dự khoa thi Hương (thi thử thì không cần).</span>' : '') + btn +
      (row ? '<div class="thRow" style="margin-top:4px">' + row + '</div>' : '') + '</div>';
    const closeHall = () => { if (HK.THI && HK.THI.close) HK.THI.close(); };
    const bind = el => {
      el.querySelectorAll('[data-kt]').forEach(b => b.onclick = async () => {
        const k = b.dataset.kt, S2 = getS();
        if (k === 'reg') register();
        else if (k === 'bv' && HK.THI) HK.THI.board('kt');
        else if (k === 'go' && S2 && s) { S2.ktGo = s.id; closeHall(); travelTT('cong'); }
        else if (k === 'back' || k === 'visit') { closeHall(); travelTT(k === 'back' ? 'sanh' : 'cong'); }
        else if (k === 'home') { closeHall(); travelHome(); }
        else if (k === 'solo') {
          const o = soloTest(atVL ? 5000 : 1500, atVL ? 1 : 0.5); if (!o || !S2) return; S2.ktGo = o.id; save(); closeHall();
          if (atVL) travelTT('sanh'); else toast('Kỳ thi thử một mình: Quan Chủ Khảo cho bạn vào chỗ ngay.');
        }
        else if (k === 'shared') { if (await openSharedTest() && HK.THI) setTimeout(() => HK.THI.open(hall), 300); }
      });
      const sh = el.querySelector('[data-kt=shared]'); if (sh) isOwner().then(o => { sh.hidden = !o; });
    };
    return { html, bind };
  }

  Object.assign(KT, { card, register, leave, standings, paperFor, nextScheduled, lastScheduled, currentSession, phaseOf, soloTest, openSharedTest, render, mkSession, fmtDay, seatHero, unseat, travelTT, travelHome, sitHold });
})(window.HK);
