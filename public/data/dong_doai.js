/* =====================================================================
   dong_doai.js — CHIẾN TRƯỜNG ĐÔNG ĐOÀI (Hội Võ Đông Đoài: hai phe tranh tài như Tống–Kim)
   - Hai phe: PHE ĐÔNG (Thanh Long, cờ xanh, phía mặt trời mọc) · PHE ĐOÀI (Bạch Hổ, cờ trắng; "Đoài" là phía Tây).
     Không gắn với chính trị hay lịch sử: hai bên của một hội võ, không bên nào thiện hay ác.
   - Mở chọn phe: xong nhiệm vụ chính cuối cùng của bản đồ Hoa Lư (chương 6) → hiện BẢNG CHỌN PHE cỡ lớn.
     "Để sau" thì chọn lại ở Chủ Hội Võ. Đổi phe: 7 ngày một lần, mất một nửa công trạng.
     (Chương 6 chưa có trong game: chỉ "Chế độ thử" trong Cài đặt mới mở được — để chủ dự án chạy thử.)
   - Vào trận: cấp ≥ 50, đã có phe, đúng giờ. Chủ Hội Võ đứng ở Kinh thành Thăng Long (bản đồ 'thanglong');
     khi chưa có Thăng Long thì tạm đứng ở bản đồ đầu tiên có trong CFG.hubs.
   - Lịch: 12:00 và 21:00 hằng ngày (giờ Việt Nam): 10 phút báo danh (đứng trong hậu doanh) → 25 phút giao chiến → 3 phút yết bảng.
     "Đánh thử một mình": 15 giây chuẩn bị, 10 phút giao chiến, nửa phần thưởng, không lên bảng xếp hạng.
   - Trận (bản đồ maps/dongdoai.js): ba cột cờ lau trên ba gò giữa Sông Ranh; quân phe địch (quái) giữ cờ, kéo từng đợt sang
     chiếm lại; phút 8 Hắc Vân Thích Khách quấy phá, phút 15 Đại Tướng phe địch xuất trận, phút 20 Hắc Vân Lôi Tướng.
     Hào kiệt cùng phe thấy nhau qua phòng trực tuyến 'dongdoai-<mã trận>'; điểm phe = điểm quân NPC (máy chủ phòng tính, phe ít
     người được quân NPC gánh nhiều hơn) + tổng điểm mọi hào kiệt trong phe. Hạ Đại Tướng địch khi phe đang dẫn từ 500 điểm: thắng sớm.
     Chưa có đánh nhau trực tiếp giữa người chơi (cần máy chủ trận) — xem tài liệu Project chien_truong_dong_doai.md.
   - Cấp bậc trong trận: Tráng Đinh → Ngũ Trưởng → Đội Trưởng → Cai Đội → Đô Úy → Chủ Tướng (chỉ hiển thị + nhân thưởng).
   - Thưởng: kinh nghiệm, bạc, CÔNG TRẠNG (đổi đồ ở Quan Trại / Chủ Hội). Bảng xếp hạng tuần ghi vào db bangvang/<id> (trường dd*).
   - Lưu: S.phe = { id, t, ct, tong, th, thang, lich }, S.pheAsk, S.dd = { sid, ph, pts, … } (trận đang dự), S.ddGo, S.ddSolo.
   - API: HK.DD = { CFG, PHE, open(), pick(), card(), board(), shop(), hubMap(), current(), phaseOf(), soloTest(), regionOn() … }
   ===================================================================== */
(function (HK) {
  'use strict';
  const MAP = 'dongdoai';
  const CFG = Object.assign({
    slots: [[12, 0], [21, 0]], reg: 10, fight: 25, show: 3, minLv: 50,
    hubs: ['thanglong', 'hoalu', 'bachdang', 'vanlang'], unlockMap: 'hoalu', unlockQ: null,
    swapDays: 7, swapLoss: 0.5, solo: { reg: 0.25, fight: 10, show: 3 },
    capSec: 8, capR: 300, holdSec: 10, ai: [40, 140], earlyLead: 500, allies: 2, troops: 3
  }, HK.DD_CFG || {});
  const PHE = {
    dong: { id: 'dong', name: 'Phe Đông', short: 'Đông', up: 'ĐÔNG', beast: 'Thanh Long', col: '#3d7fd6', hex: 0x3d7fd6, motto: 'Đông phương khởi nhật · Thanh Long hộ hội', dir: 'phía mặt trời mọc' },
    doai: { id: 'doai', name: 'Phe Đoài', short: 'Đoài', up: 'ĐOÀI', beast: 'Bạch Hổ', col: '#e9e4d6', hex: 0xe9e4d6, motto: 'Đoài phương tà dương · Bạch Hổ trấn sơn', dir: 'phía mặt trời lặn (phía Tây)' }
  };
  const other = p => p === 'dong' ? 'doai' : 'dong';
  const RANKS = [[0, 'Tráng Đinh', 1], [300, 'Ngũ Trưởng', 1.1], [1000, 'Đội Trưởng', 1.2], [2000, 'Cai Đội', 1.3], [4000, 'Đô Úy', 1.4], [6000, 'Chủ Tướng', 1.5]];
  const rankOf = pts => { let r = 0; for (let i = 0; i < RANKS.length; i++) if (pts >= RANKS[i][0]) r = i; return r; };
  const PTS = { linh: 10, cung: 12, cap: 40, hold: 3, tuong: 300, hvtk: 20, hvlt: 150, streak: { 3: 20, 5: 50, 10: 150 } };
  const SHOP = [
    { id: 'ngua', s: 'ngua', q: 3, c: 1500, n: { dong: 'Chiến Mã Thanh Long', doai: 'Chiến Mã Bạch Hổ' }, d: 'Thú cưỡi phẩm Lạc Hồng, theo cấp hiện tại.' },
    { id: 'lenh', s: 'lenh', q: 3, c: 900, n: { dong: 'Lệnh Bài Thanh Long', doai: 'Lệnh Bài Bạch Hổ' }, d: 'Lệnh bài phẩm Lạc Hồng.' },
    { id: 'an', s: 'an', q: 2, c: 500, n: { dong: 'Binh Thư Hội Võ', doai: 'Binh Thư Hội Võ' }, d: 'Bí kíp phẩm Bạc.' },
    { id: 'phu', s: 'phu', q: 2, c: 300, n: { dong: 'Bùa Cờ Lau', doai: 'Bùa Cờ Lau' }, d: 'Bùa chú phẩm Bạc.' },
    { id: 'bac', c: 60, n: { dong: '1.000 bạc', doai: '1.000 bạc' }, d: 'Đổi công trạng lấy bạc.' }
  ];

  // ======================= QUÁI: QUÂN HAI PHE + HẮC VÂN HỘI =======================
  HK.MOBDEF = Object.assign(HK.MOBDEF || {}, {
    dd_linh_dong: { name: 'Tráng Đinh Phe Đông', outfit: 'phudong', sex: 'M', tint: 0x7f9fe0, sc: 64, hp: 2.1, atk: 1.6, reach: 140, speed: 0.11, rad: 40, aggro: 520, trail: 0x6fa8ff },
    dd_cung_dong: { name: 'Cung Thủ Phe Đông', outfit: 'thanco', sex: 'F', tint: 0x8aa8e8, sc: 62, hp: 1.5, atk: 1.85, reach: 155, speed: 0.12, rad: 36, aggro: 560, trail: 0x9cc8ff },
    dd_tuong_dong: { name: 'Đại Tướng Phe Đông', outfit: 'xichquy', sex: 'M', tint: 0x5c80d8, emis: 0x061636, sc: 82, hp: 26, atk: 2.4, reach: 165, speed: 0.1, rad: 52, elite: true, boss: true, aggro: 620, respawn: 1e9, trail: 0x4a9aff,
      skill: { name: 'Thanh Long Xuất Hải', r: 360, warn: 1200, cd: 5600, k: 2.6, kind: 'water', color: 0x4a9aff, color2: 0x061a40 } },
    dd_linh_doai: { name: 'Tráng Đinh Phe Đoài', outfit: 'lackiem', sex: 'M', tint: 0xf2eee4, sc: 64, hp: 2.1, atk: 1.6, reach: 140, speed: 0.11, rad: 40, aggro: 520, trail: 0xf0f0ff },
    dd_cung_doai: { name: 'Cung Thủ Phe Đoài', outfit: 'bachthao', sex: 'F', tint: 0xf4f0e6, sc: 62, hp: 1.5, atk: 1.85, reach: 155, speed: 0.12, rad: 36, aggro: 560, trail: 0xffffff },
    dd_tuong_doai: { name: 'Đại Tướng Phe Đoài', outfit: 'thanhphu', sex: 'M', tint: 0xeeeae0, emis: 0x24201a, sc: 82, hp: 26, atk: 2.4, reach: 165, speed: 0.1, rad: 52, elite: true, boss: true, aggro: 620, respawn: 1e9, trail: 0xffffff,
      skill: { name: 'Bạch Hổ Hạ Sơn', r: 360, warn: 1200, cd: 5600, k: 2.6, kind: 'steel', color: 0xf4f0ff, color2: 0x2a2a3a } },
    dd_hvtk: { name: 'Hắc Vân Thích Khách', outfit: 'thanco', sex: 'M', tint: 0x2c2a38, sc: 64, hp: 1.9, atk: 1.9, reach: 150, speed: 0.13, rad: 38, aggro: 600, respawn: 1e9, trail: 0xa070ff },
    dd_hvlt: { name: 'Hắc Vân Lôi Tướng', outfit: 'tranlinh', sex: 'M', tint: 0x2a2236, emis: 0x1a0830, sc: 80, hp: 24, atk: 2.5, reach: 160, speed: 0.1, rad: 50, elite: true, boss: true, aggro: 640, respawn: 1e9, trail: 0xc080ff,
      skill: { name: 'Lôi Vân Trận', r: 380, warn: 1200, cd: 5200, k: 2.8, kind: 'arcane', color: 0xc0a0ff, color2: 0x200a40 } }
  });

  // ======================= TIỆN ÍCH =======================
  const G = () => HK.game;
  const getS = () => (HK.game && HK.game.dbg && HK.game.dbg.save && HK.game.dbg.save()) || null;
  const api = () => HK.SQ && HK.SQ.api;
  const save = () => { const a = api(); if (a && a.save) a.save(); };
  const heroName = () => { const a = api(); return (a && a.heroName && a.heroName()) || 'Hào kiệt'; };
  const toast = (t, ms) => HK.hud && HK.hud.toast(t, ms || 2400);
  const log = (t, c) => HK.hud && HK.hud.log(t, c || 'q');
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const fmtN = n => Math.round(n || 0).toLocaleString('vi-VN');
  const mapId = () => (HK.net && HK.net.mapId) || (getS() && getS().map) || '';
  const inBF = () => mapId() === MAP && !!(G() && G().started);
  const hubMap = () => CFG.hubs.find(id => HK.MAPS && HK.MAPS[id]) || 'vanlang';
  const hubName = () => { const id = hubMap(); return id === 'thanglong' ? 'Kinh thành Thăng Long' : ((HK.MAPS[id] && HK.MAPS[id].name) || id); };
  const testMode = () => !!(HK.CFG && HK.CFG.test);
  function sfx(name) {
    if (name === 'coin' || name === 'click' || name === 'quest' || name === 'lvup') { if (HK.audio && HK.audio.play) HK.audio.play(name); return; }
    const A = HK.audio; if (!A || !A.ctx || A.on === false) return; const c = A.ctx, out = A.sfx || A.master || c.destination, t = c.currentTime + 0.01;
    try { for (let k = 0; k < (name === 'drum3' ? 3 : 1); k++) { const o = c.createOscillator(), g = c.createGain(), t0 = t + k * 0.38; o.frequency.setValueAtTime(150, t0); o.frequency.exponentialRampToValueAtTime(46, t0 + 0.32); g.gain.setValueAtTime(0.9, t0); g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.42); o.connect(g); g.connect(out); o.start(t0); o.stop(t0 + 0.45); } } catch (e) {}
  }

  // ======================= LỊCH =======================
  const VN = 7 * 3600e3, pad = n => String(n).padStart(2, '0');
  const DOW = ['Chủ nhật', 'thứ Hai', 'thứ Ba', 'thứ Tư', 'thứ Năm', 'thứ Sáu', 'thứ Bảy'];
  const vn = ts => { const d = new Date(ts + VN); return { y: d.getUTCFullYear(), mo: d.getUTCMonth(), d: d.getUTCDate(), dow: d.getUTCDay(), h: d.getUTCHours(), mi: d.getUTCMinutes() }; };
  const fmtClock = ts => { const p = vn(ts); return pad(p.h) + ':' + pad(p.mi); };
  const fmtDay = ts => { const p = vn(ts); return DOW[p.dow] + ' ' + pad(p.d) + '/' + pad(p.mo + 1); };
  const fmtLeft = ms => { ms = Math.max(0, ms); const s = Math.ceil(ms / 1000), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), ss = s % 60; return h ? h + ' giờ ' + pad(m) + ' phút' : pad(m) + ':' + pad(ss); };
  function mk(id, open, o) {
    o = o || {}; const reg = (o.reg != null ? o.reg : CFG.reg) * 60e3, fight = (o.fight != null ? o.fight : CFG.fight) * 60e3, show = (o.show != null ? o.show : CFG.show) * 60e3;
    return { id, open, start: open + reg, end: open + reg + fight, fight, show, close: open + reg + fight + show, solo: !!o.solo };
  }
  function scheduledOn(dayTs) {
    const p = vn(dayTs);
    return CFG.slots.map(([h, m]) => mk(p.y + '-' + pad(p.mo + 1) + '-' + pad(p.d) + '-' + pad(h) + pad(m), Date.UTC(p.y, p.mo, p.d, h, m) - VN));
  }
  function nextScheduled(now) {
    for (let k = 0; k < 3; k++) { const L = scheduledOn(now + k * 864e5).filter(s => s.open > now); if (L.length) return L[0]; }
    return null;
  }
  const soloOf = o => mk(o.id, o.open, Object.assign({}, CFG.solo, { solo: true }));
  function current(now) {
    const S = getS(), c = [];
    if (S && S.ddSolo) { const s = soloOf(S.ddSolo); if (now < effClose(s)) c.push(s); else delete S.ddSolo; }
    for (const k of [-1, 0]) for (const s of scheduledOn(now + k * 864e5)) if (now >= s.open - 30 * 60e3 && now < effClose(s)) c.push(s);
    c.sort((a, b) => (b.solo - a.solo) || (a.open - b.open)); return c[0] || null;
  }
  // thắng sớm: trận kết thúc lúc có người (mình hoặc người cùng trận) báo thắng sớm
  function winOf(s) {
    const S = getS(); let w = null;
    if (S && S.dd && S.dd.sid === s.id && S.dd.win) w = S.dd.win;
    for (const P of peerPres()) if (P.sid === s.id && P.win && P.win.at && (!w || P.win.at < w.at)) w = P.win;
    return w && w.at > s.start && w.at < s.end ? w : null;
  }
  const effEnd = s => { const w = winOf(s); return w ? w.at : s.end; };
  const effClose = s => effEnd(s) + s.show;
  function phaseOf(s, now) {
    if (!s) return 'none';
    if (now < s.open) return 'cho'; if (now < s.start) return 'baodanh'; const e = effEnd(s); if (now < e) return 'danh'; if (now < e + s.show) return 'yetbang'; return 'xong';
  }
  const tFight = (s, now) => now - s.start;
  const evAt = s => ({ tk: s.fight * 8 / 25, gen: s.fight * 15 / 25, lt: s.fight * 20 / 25, wave: Math.max(30e3, s.fight / 20), wave0: Math.min(45e3, s.fight * 0.05) });
  function weekKey(ts) {
    const d = new Date(ts + VN), day = (d.getUTCDay() + 6) % 7; d.setUTCDate(d.getUTCDate() - day + 3);
    const y = d.getUTCFullYear(), f = new Date(Date.UTC(y, 0, 4)), w = 1 + Math.round(((d - f) / 864e5 - 3 + ((f.getUTCDay() + 6) % 7)) / 7);
    return y + '-T' + pad(w);
  }

  // ======================= MỞ KHÓA, PHE =======================
  function unlocked(S) {
    if (testMode()) return true; if (!S || !S.q || !HK.QUESTS) return false;
    const Q = HK.QUESTS; let idx = -1;
    if (CFG.unlockQ) idx = Q.findIndex(q => q.id === CFG.unlockQ);
    else for (let i = 0; i < Q.length; i++) if (Q[i].map === CFG.unlockMap) idx = i;
    return idx >= 0 && S.q.i > idx;
  }
  const lvOk = S => testMode() || (S && (S.lv || 1) >= CFG.minLv);
  const myPhe = () => { const S = getS(); return S && S.phe && S.phe.id ? S.phe.id : null; };

  // ---- máy chủ lưu chung (Bảng vàng: bangvang/<id>, trường dd*) ----
  const BVx = { db: null, uid: null, ok: null, p: null };
  function bvInit() {
    if (BVx.p) return BVx.p;
    BVx.p = (async () => {
      try {
        const B = HK.THI && HK.THI.BV; if (B && B.init) { await B.init(); BVx.db = B.db; BVx.uid = B.uid; BVx.ok = B.can !== false; return; }
        if (!window.claude || !claude.use) return;
        const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]); if (!db || !user) return;
        BVx.db = db; BVx.uid = await user.id(); BVx.ok = await user.can('data.write');
      } catch (e) { console.warn('dongdoai bv', e); }
    })();
    return BVx.p;
  }
  async function bvPatch(fn) {
    await bvInit(); if (!BVx.db || !BVx.uid || BVx.ok === false) return false;
    try { const ref = BVx.db.doc('bangvang/' + BVx.uid), sn = await ref.get(), old = sn.exists ? (sn.data() || {}) : {}; const doc = Object.assign({}, old, fn(old)); doc.t = Date.now(); await ref.set(doc); return true; }
    catch (e) { if (e && (e.code === 'invalid_argument' || e.code === 'not_granted')) BVx.ok = false; console.warn('dongdoai bv write', e); return false; }
  }
  let countsP = null, counts = null;
  function pheCounts(force) {
    if (countsP && !force) return countsP;
    countsP = (async () => {
      await bvInit(); if (!BVx.db) return null;
      try {
        const col = BVx.db.collection('bangvang'), out = {};
        for (const p of ['dong', 'doai']) { const sn = await col.where('ddPh', '==', p).limit(500).get(); out[p] = sn.docs.length; }
        return counts = out;
      } catch (e) { console.warn('dongdoai đếm phe', e); return null; }
    })();
    return countsP;
  }
  function choose(id) {
    const S = getS(); if (!S || !PHE[id]) return;
    const old = S.phe && S.phe.id;
    S.phe = Object.assign({ ct: 0, tong: 0, th: 0, thang: 0, lich: [] }, S.phe || {}, { id, t: Date.now() });
    delete S.pheAsk; save();
    bvPatch(() => ({ ddPh: id, ddN: heroName() })).then(() => pheCounts(true));
    const P = PHE[id];
    HK.hud.banner('Hào kiệt ' + heroName() + ' gia nhập ' + P.name + '!', P.beast + ' · ' + P.motto, 4200); sfx('drum3');
    log((old ? 'Đã đổi sang ' : 'Đã theo ') + P.name + '. Chiến trường Đông Đoài mở 12:00 và 21:00 mỗi ngày — gặp Chủ Hội Võ ở ' + hubName() + '.', 'lv');
    const g = G(); if (g && g.hero) { try { HK.fx.ring(g.hero.x, g.hero.z, { r: 320, dur: 1400, color: P.hex, color2: 0xffe2a0, grow: 0.6 }); } catch (e) {} }
  }

  // ======================= GIAO DIỆN: CSS =======================
  const CSS = `
#ddPick{position:fixed;inset:0;z-index:40;display:flex;flex-direction:column;background:radial-gradient(ellipse at 50% 40%,rgba(30,14,8,.55),rgba(8,4,2,.92));animation:ddIn .45s ease-out;font-family:var(--f-body)}
@keyframes ddIn{from{opacity:0}to{opacity:1}}
#ddPick .dpHead{text-align:center;padding:clamp(10px,3vh,26px) 12px 6px;color:#ffe2a0}
#ddPick .dpHead h2{margin:0;font:800 clamp(22px,4.2vw,44px)/1.1 var(--f-disp);letter-spacing:.04em;text-shadow:0 3px 18px rgba(0,0,0,.6)}
#ddPick .dpHead p{margin:6px auto 0;max-width:760px;font:400 clamp(12.5px,1.6vw,15px)/1.5 var(--f-body);color:#e8d2a6}
#ddPick .dpMain{position:relative;align-self:center;width:min(96vw,calc((100vh - 170px) * 3));aspect-ratio:2172/724;margin:clamp(4px,1.5vh,12px) auto;border-radius:12px;overflow:hidden;background:#1a0e08 center/100% 100% no-repeat;box-shadow:0 0 0 2px rgba(217,164,65,.55),0 0 0 6px rgba(18,10,8,.7),0 20px 60px rgba(0,0,0,.6)}
#ddPick .dpSide{position:absolute;top:0;bottom:0;width:50%;border:0;padding:0;margin:0;background:transparent;cursor:pointer;color:inherit;font:inherit}
#ddPick .dpSide.doai{left:0}#ddPick .dpSide.dong{right:0}
#ddPick .dpSide::before{content:"";position:absolute;inset:0;background:rgba(6,3,2,.5);opacity:0;transition:opacity .3s ease;pointer-events:none}
#ddPick .dpMain:hover .dpSide::before{opacity:1}
#ddPick .dpMain .dpSide:hover::before,#ddPick .dpMain .dpSide:focus-visible::before{opacity:0}
#ddPick .dpSide::after{content:"";position:absolute;left:16%;width:32.5%;top:76.2%;height:9.2%;border-radius:999px;box-shadow:0 0 0 2px rgba(255,226,150,0),0 0 26px 6px rgba(255,210,120,0);transition:box-shadow .3s ease;pointer-events:none}
#ddPick .dpSide.doai::after{left:33.1%}#ddPick .dpSide.dong::after{left:34.4%}
#ddPick .dpSide:hover::after,#ddPick .dpSide:focus-visible::after{box-shadow:0 0 0 2px rgba(255,226,150,.9),0 0 26px 6px rgba(255,210,120,.55);animation:ddGlow 1.6s ease-in-out infinite}
@keyframes ddGlow{50%{box-shadow:0 0 0 2px rgba(255,236,170,1),0 0 40px 12px rgba(255,210,120,.75)}}
#ddPick .dpSide:focus-visible{outline:3px solid #ffe2a0;outline-offset:-6px}
#ddPick:focus{outline:none}
#ddPick .dpCur{position:absolute;top:4.2%;left:50%;transform:translateX(-50%);padding:3px 12px;border-radius:999px;background:rgba(20,10,6,.82);color:#ffe2a0;font:700 clamp(11px,1.2vw,13px) var(--f-body);box-shadow:0 0 0 1px rgba(217,164,65,.7);white-space:nowrap;pointer-events:none}
#ddPick .dpTag{display:inline-block;margin-left:6px;font:700 12.5px var(--f-body);padding:4px 12px;border-radius:999px;background:#ffe08a;color:#3a2208}
#ddPick .dpFoot{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:10px 18px;padding:4px 12px clamp(10px,2.4vh,22px);color:#d8c094;font:400 13px/1.5 var(--f-body);text-align:center}
#ddPick .dpLater{border:1px solid rgba(217,164,65,.6);background:rgba(40,16,10,.8);color:#f1d08a;border-radius:999px;padding:8px 18px;font:600 13.5px var(--f-body)}
#ddConfirm{position:fixed;inset:0;z-index:41;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.55)}
#ddConfirm .lac{padding:18px 20px;max-width:min(440px,92vw);text-align:center}
#ddConfirm h3{margin:0 0 8px;font:800 22px var(--f-disp);color:#ffe2a0}
#ddConfirm p{margin:0 0 14px;font:400 14px/1.55 var(--f-body);color:#ead8b4}
#ddConfirm .row{display:flex;gap:10px;justify-content:center}
@media (orientation:portrait){#ddPick .dpMain{width:98vw}}

#ddCard{position:fixed;inset:0;z-index:30;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.45);font-family:var(--f-body)}
#ddCard .ddBox{width:min(560px,94vw);max-height:88vh;display:flex;flex-direction:column;padding:16px 18px 14px}
#ddCard .ddTop{display:flex;align-items:center;gap:10px;margin-bottom:8px}
#ddCard h3{margin:0;font:800 clamp(19px,2.6vw,24px) var(--f-disp);color:#ffe2a0}
#ddCard .ddX{margin-left:auto;border:0;background:none;color:#f1d08a;font-size:22px;line-height:1;padding:2px 6px}
#ddCard .ddBody{overflow:auto;min-height:0;padding-right:2px}
#ddCard p{margin:0 0 8px;font:400 14px/1.55 var(--f-body);color:#ecdcbc}
#ddCard .ddSt{display:block;margin:0 0 8px;padding:8px 10px;border-radius:6px;background:rgba(0,0,0,.25);font:600 13.5px/1.45 var(--f-body);color:#ffe8b0}
#ddCard .ddSt.no{color:#e8b0a0}
#ddCard .ddBadge{display:inline-flex;align-items:center;gap:6px;padding:3px 10px;border-radius:999px;font:700 12.5px var(--f-body)}
#ddCard .ddBadge.dong,#ddHud .dong,#ddRes .dong{background:#24508f;color:#e6f0ff}
#ddCard .ddBadge.doai,#ddHud .doai,#ddRes .doai{background:#e9e4d6;color:#3a2a1a}
#ddCard .ddRow{display:flex;flex-wrap:wrap;gap:8px;margin:6px 0 2px}
#ddCard .ddRow .btn{padding:8px 14px;font-size:13.5px}
#ddCard .btn[disabled]{opacity:.45;cursor:default}
#ddCard table{width:100%;border-collapse:collapse;font:13px var(--f-body);color:#ecdcbc}
#ddCard td{padding:4px 6px;border-bottom:1px solid rgba(217,164,65,.18)}
#ddCard td.n{text-align:right;font-variant-numeric:tabular-nums}
#ddCard .ddShop{display:grid;gap:8px}
#ddCard .ddItem{display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:6px;background:rgba(0,0,0,.22)}
#ddCard .ddItem b{font:700 14px var(--f-body);color:#ffe2a0}
#ddCard .ddItem small{display:block;color:#cdb890;font-size:12px}
#ddCard .ddItem .btn{margin-left:auto;white-space:nowrap}
#ddCard ul{margin:0 0 8px;padding-left:20px;font:400 13.5px/1.55 var(--f-body);color:#ecdcbc}

#ddHud{position:fixed;top:max(6px,env(safe-area-inset-top,0px));left:50%;transform:translateX(-50%);z-index:16;width:min(470px,calc(100vw - 230px));min-width:250px;pointer-events:none;font-family:var(--f-body);text-align:center;filter:drop-shadow(0 4px 10px rgba(0,0,0,.5))}
#ddHud .dhSc{display:flex;align-items:stretch;justify-content:center;border-radius:8px;overflow:hidden;box-shadow:0 0 0 1px rgba(217,164,65,.7)}
#ddHud .dhT{flex:1;display:flex;align-items:center;gap:6px;padding:4px 10px;font:800 clamp(12px,1.6vw,15px) var(--f-disp);letter-spacing:.06em}
#ddHud .dhT b{font:800 clamp(16px,2.2vw,21px) var(--f-body);font-variant-numeric:tabular-nums}
#ddHud .dhT.doai{justify-content:flex-start}#ddHud .dhT.dong{justify-content:flex-end}
#ddHud .dhT.me{box-shadow:inset 0 -3px 0 #ffd060}
#ddHud .dhClk{padding:4px 10px;background:linear-gradient(180deg,#4a1e10,#2a0f0b);color:#ffe2a0;font:800 clamp(14px,1.9vw,18px) var(--f-body);font-variant-numeric:tabular-nums;min-width:62px;display:flex;align-items:center;justify-content:center}
#ddHud .dhBar{display:flex;height:5px;margin:3px 6px 0;border-radius:3px;overflow:hidden;background:#2a1a10}
#ddHud .dhBar i{display:block;height:100%;transition:width .5s}#ddHud .dhBar i.doai{background:#f0ece0}#ddHud .dhBar i.dong{background:#3d7fd6;margin-left:auto}
#ddHud .dhFl{display:flex;justify-content:center;gap:6px;margin-top:4px}
#ddHud .dhFl span{padding:2px 8px;border-radius:999px;font:700 11.5px var(--f-body);background:#6a5a30;color:#ffeec0;box-shadow:0 0 0 1px rgba(0,0,0,.35)}
#ddHud .dhFl span.mine{box-shadow:0 0 0 2px #ffd060}
#ddHud .dhFl span.dong{background:#24508f;color:#e6f0ff}#ddHud .dhFl span.doai{background:#e9e4d6;color:#3a2a1a}
#ddHud .dhMe{margin-top:4px;display:inline-block;padding:3px 10px;border-radius:999px;background:rgba(30,12,8,.8);color:#ffe8b0;font:600 12.5px var(--f-body)}
#ddHud .dhMsg{margin-top:4px;display:inline-block;padding:3px 12px;border-radius:999px;background:rgba(120,30,16,.88);color:#fff0d0;font:700 12.5px var(--f-body)}

#ddRes{position:fixed;inset:0;z-index:31;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.5);font-family:var(--f-body)}
#ddRes .lac{width:min(520px,94vw);max-height:88vh;overflow:auto;padding:18px 20px 14px;text-align:center}
#ddRes h2{margin:0;font:800 clamp(24px,4vw,36px) var(--f-disp);color:#ffe2a0;letter-spacing:.04em}
#ddRes .rsSc{display:flex;justify-content:center;gap:10px;margin:10px 0}
#ddRes .rsSc div{padding:8px 16px;border-radius:8px;font:800 18px var(--f-disp)}
#ddRes .rsSc b{display:block;font:800 26px var(--f-body);font-variant-numeric:tabular-nums}
#ddRes p{margin:0 0 8px;font:400 14px/1.55 var(--f-body);color:#ecdcbc}
#ddRes table{width:100%;border-collapse:collapse;font:13px var(--f-body);color:#ecdcbc;margin:6px 0 10px;text-align:left}
#ddRes td{padding:3px 6px;border-bottom:1px solid rgba(217,164,65,.18)}#ddRes td.n{text-align:right}
#ddRes tr.me td{color:#ffe08a;font-weight:700}
#ddRes .row{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}
`;
  let cssOn = false;
  const css = () => { if (cssOn) return; cssOn = true; const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st); };
  const stopIn = el => { for (const ev of ['pointerdown', 'mousedown', 'touchstart', 'wheel']) el.addEventListener(ev, e => e.stopPropagation(), { passive: true }); };

  // ======================= BẢNG CHỌN PHE CỠ LỚN =======================
  let pickEl = null;
  function openPick(first) {
    css(); if (pickEl) return; const S = getS(); if (!S) return;
    const cur = myPhe();
    const el = pickEl = HK.mk('div'); el.id = 'ddPick'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Chọn phe Hội Võ Đông Đoài');
    // tranh vẽ tay của chủ dự án (assets/ui/dd/chon_phe.webp): chữ, huy hiệu, nút đã vẽ sẵn — hai nửa tranh là hai nút bấm
    const side = id => '<button class="dpSide ' + id + '" type="button" data-p="' + id + '" aria-label="' + (cur === id ? PHE[id].name + ' (phe hiện tại)' : 'Theo ' + PHE[id].name + ' · ' + PHE[id].beast) + '">' + (cur === id ? '<span class="dpCur">Phe hiện tại</span>' : '') + '</button>';
    el.innerHTML = '<div class="dpHead"><h2>Hội Võ Đông Đoài</h2><p>' + (first ? 'Trẻ chăn trâu chia bên Đông bên Đoài mà tập trận cờ lau. Hào kiệt thiên hạ cũng thế: mỗi ngày hai trận ở Bãi Hội, chia hai bên mà tranh tài. ' : '') +
      'Đông là phía mặt trời mọc, <b>Đoài là phía Tây</b>. Không bên nào thiện hay ác — chọn bên mình thích.</p></div>' +
      '<div class="dpMain" style="background-image:url(&quot;' + esc(((HK.VL && HK.VL.base) || 'assets/') + 'ui/dd/chon_phe.webp') + '&quot;)">' + side('doai') + side('dong') + '</div>' +
      '<div class="dpFoot"><span>Trận mở 12:00 và 21:00 mỗi ngày, từ cấp ' + CFG.minLv + '. Chủ Hội Võ ở ' + esc(hubName()) + '. Đổi phe: ' + CFG.swapDays + ' ngày một lần, mất một nửa công trạng.<span class="dpTag" data-t hidden></span></span><button class="dpLater" type="button" data-k="later">' + (cur ? 'Đóng' : 'Để sau') + '</button></div>';
    document.body.appendChild(el); stopIn(el);
    el.addEventListener('click', e => {
      const b = e.target.closest('[data-p],[data-k]'); if (!b) return;
      if (b.dataset.k === 'later') { closePick(); if (!myPhe()) { const S2 = getS(); if (S2) { S2.pheAsk = Date.now(); save(); } log('Bạn có thể chọn phe sau, ở Chủ Hội Võ (' + hubName() + ').', 'dim'); } return; }
      confirmPick(b.dataset.p);
    });
    el.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); el.querySelector('[data-k=later]').click(); } });
    el.tabIndex = -1; setTimeout(() => el.focus(), 60);   // không tự chọn sẵn nửa nào
    sfx('drum3');
    pheCounts(true).then(c => {
      if (!pickEl || !c) return;
      const a = c.dong || 0, b = c.doai || 0, need = a < b * 0.9 ? 'dong' : b < a * 0.9 ? 'doai' : null, t = pickEl.querySelector('[data-t]');
      if (need && t) { t.textContent = PHE[need].name + ' đang cần người · thưởng +20%'; t.hidden = false; }
    });
  }
  function closePick() { if (pickEl) { pickEl.remove(); pickEl = null; } }
  function confirmPick(id) {
    const S = getS(), cur = myPhe(), P = PHE[id]; if (!S || !P) return;
    if (cur === id) { closePick(); return; }
    let sub = 'Muốn đổi phe sau này phải tới Chủ Hội Võ, ' + CFG.swapDays + ' ngày một lần và mất một nửa công trạng.';
    if (cur) {
      const why = swapBlock(S); if (why) { toast(why, 3600); return; }
      sub = 'Đổi từ ' + PHE[cur].name + ' sang ' + P.name + ': mất ' + fmtN(Math.floor((S.phe.ct || 0) * CFG.swapLoss)) + ' công trạng (một nửa), ' + CFG.swapDays + ' ngày sau mới đổi lại được.';
    }
    css(); const box = HK.mk('div'); box.id = 'ddConfirm';
    box.innerHTML = '<div class="lac band"><h3>Theo ' + P.name + '?</h3><p>' + esc(sub) + '</p><div class="row"><button class="btn pri" type="button" data-y="1">Theo ' + P.name + '</button><button class="btn ghost" type="button" data-y="0">Nghĩ lại</button></div></div>';
    document.body.appendChild(box); stopIn(box);
    const done = ok => { box.remove(); if (!ok) return; if (cur) { S.phe.ct = Math.floor((S.phe.ct || 0) * (1 - CFG.swapLoss)); } closePick(); choose(id); if (cardEl) openCard(); };
    box.addEventListener('click', e => { const b = e.target.closest('[data-y]'); if (b) done(b.dataset.y === '1'); else if (e.target === box) done(false); });
    setTimeout(() => box.querySelector('[data-y="1"]').focus(), 40);
  }
  function swapBlock(S) {
    const s = current(Date.now());
    if (s && S.dd && S.dd.sid === s.id && ['baodanh', 'danh'].includes(phaseOf(s, Date.now()))) return 'Đang trong trận, không đổi phe được.';
    const left = (S.phe.t || 0) + CFG.swapDays * 864e5 - Date.now();
    if (left > 0 && !testMode()) return 'Còn ' + Math.ceil(left / 864e5) + ' ngày nữa mới được đổi phe.';
    return '';
  }

  // ======================= CHỦ HỘI VÕ (bản đồ trung tâm) =======================
  function wrapHub() {
    for (const id of CFG.hubs) {
      const M = HK.MAPS && HK.MAPS[id]; if (!M || M._dd) continue;
      if (id !== hubMap()) continue;
      M._dd = true; const b0 = M.build;
      M.build = async function (WD) {
        const r = await b0.apply(this, arguments);
        try {
          const base = WD.spawn || { x: WD.W / 2, z: WD.H / 2 }, npcs = WD.npcs || (WD.npcs = []);
          const okAt = (x, z) => !WD.blocked(x, z) && !WD.blocked(x + 120, z) && !WD.blocked(x, z + 160) && npcs.every(n => Math.hypot(n.x - x, n.z - z) > 260);
          let at = null; for (let k = 3; k < 80 && !at; k++) { const a = k * 2.399, d = 120 + k * 22, x = base.x + Math.cos(a) * d, z = base.z + Math.sin(a) * d; if (okAt(x, z)) at = { x, z }; }
          at = at || { x: base.x + 240, z: base.z + 120 };
          npcs.push({ id: 'dd_chuhoi', name: 'Chủ Hội Võ Đông Đoài', x: at.x, z: at.z, face: 0, body: 'glb/tuongngua', q: 1 });
          let ent = null; for (let k = 0; k < 40 && !ent; k++) { const a = k * 2.4, d = 160 + k * 14, x = at.x + Math.cos(a) * d, z = at.z + Math.abs(Math.sin(a)) * d; if (!WD.blocked(x, z)) ent = { x, z }; }
          WD.entries = Object.assign({}, WD.entries || {}, { dongdoai: ent || { x: at.x, z: at.z + 200 } });
          if (WD.objs || WD.drumPos) { /* giữ nguyên vật chạm của bản đồ */ }
        } catch (e) { console.warn('dongdoai: Chủ Hội', e); }
        return r;
      };
    }
  }
  wrapHub(); document.addEventListener('DOMContentLoaded', wrapHub); setTimeout(wrapHub, 0);
  HK.NPC_TALK = Object.assign(HK.NPC_TALK || {}, {
    dd_chuhoi: [['Chủ Hội Võ Đông Đoài', 'Hội Võ mở mỗi ngày hai trận: mười hai giờ trưa và chín giờ tối.']]
  });

  let cardEl = null, cardView = 'main';
  function closeCard() { if (cardEl) { cardEl.remove(); cardEl = null; } }
  function openCard(view) {
    css(); const S = getS(); if (!S) return; cardView = view || cardView || 'main';
    if (!cardEl) {
      cardEl = HK.mk('div'); cardEl.id = 'ddCard'; cardEl.setAttribute('role', 'dialog'); cardEl.setAttribute('aria-modal', 'true'); cardEl.setAttribute('aria-label', 'Hội Võ Đông Đoài');
      document.body.appendChild(cardEl); stopIn(cardEl);
      cardEl.addEventListener('click', onCardClick);
      cardEl.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); closeCard(); } });
    }
    const ph = myPhe(), P = ph && PHE[ph], now = Date.now(), s = current(now), sp = phaseOf(s, now), nx = nextScheduled(now);
    const B = (k, t, pri, dis) => '<button class="btn' + (pri ? ' pri' : '') + '" type="button" data-k="' + k + '"' + (dis ? ' disabled' : '') + '>' + t + '</button>';
    let body = '';
    const badge = P ? '<span class="ddBadge ' + ph + '">' + P.name + ' · ' + P.beast + '</span>' : '<span class="ddBadge" style="background:#5a4a2a;color:#ffe8b0">Chưa chọn phe</span>';
    if (cardView === 'main') {
      const unl = unlocked(S), lv = lvOk(S), mine = s && S.dd && S.dd.sid === s.id;
      let st = '', go = '';
      if (s && !s.solo && sp === 'baodanh') st = 'Đang báo danh · giao chiến lúc ' + fmtClock(s.start) + ' (còn ' + fmtLeft(s.start - now) + ')';
      else if (s && !s.solo && sp === 'danh') st = 'Đang giao chiến · còn ' + fmtLeft(effEnd(s) - now);
      else if (s && sp === 'yetbang') st = 'Đang yết bảng trận ' + (s.solo ? 'đánh thử' : fmtClock(s.open));
      else if (s && sp === 'cho') st = 'Trận ' + fmtClock(s.open) + ' mở báo danh sau ' + fmtLeft(s.open - now);
      else if (nx) st = 'Trận tới: ' + fmtClock(nx.open) + ' ' + fmtDay(nx.open) + ' (còn ' + fmtLeft(nx.open - now) + ')';
      const live = s && !s.solo && (sp === 'baodanh' || (sp === 'danh' && effEnd(s) - now > 3 * 60e3));
      const why = !unl ? 'Hội Võ chỉ nhận hào kiệt đã qua đất Hoa Lư (xong chương 6).' : !ph ? 'Hãy chọn phe trước.' : !lv ? 'Cần đạt cấp ' + CFG.minLv + ' (bạn đang cấp ' + (S.lv || 1) + ').' : '';
      if (live) go = why ? '' : B('go', mine ? 'Quay lại Bãi Hội' : 'Vào chiến trường', 1);
      body = '<p>' + badge + (P ? ' &nbsp;Công trạng: <b>' + fmtN(S.phe.ct) + '</b> · ' + (S.phe.th || 0) + ' trận, thắng ' + (S.phe.thang || 0) : '') + '</p>' +
        '<p>Mỗi ngày hai trận lúc <b>12:00</b> và <b>21:00</b>: ' + CFG.reg + ' phút báo danh trong hậu doanh, ' + CFG.fight + ' phút giao chiến, rồi yết bảng. Từ cấp ' + CFG.minLv + '.</p>' +
        '<span class="ddSt' + (live ? '' : ' no') + '">' + esc(st) + '</span>' + (why ? '<span class="ddSt no">' + esc(why) + '</span>' : '') +
        (testMode() ? '<span class="ddSt">Chế độ thử đang bật: bỏ qua điều kiện chương 6 và cấp ' + CFG.minLv + '.</span>' : '') +
        '<div class="ddRow">' + go + (unl ? (ph ? B('swap', 'Đổi phe') : B('pick', 'Chọn phe', !go)) : '') +
        (unl && ph && lv && !(s && !s.solo && (sp === 'baodanh' || sp === 'danh') && mine) ? B('solo', 'Đánh thử một mình') : '') + '</div>' +
        '<div class="ddRow">' + B('shop', 'Đổi công trạng', 0, !ph) + B('board', 'Xếp hạng tuần') + B('rule', 'Luật chơi') + '</div>';
    } else if (cardView === 'rule') {
      body = '<ul><li><b>Hậu doanh</b> là đất của phe mình: phe địch bước vào bị đẩy ra và mất máu. Giờ báo danh phải đứng trong hậu doanh.</li>' +
        '<li>Ba <b>cột cờ lau</b> trên ba gò giữa Sông Ranh: Gò Đa và Bến Lau (cầu tre), Bãi Đình (chỗ lội). Bãi Hội rộng: nhờ <b>Lính Dẫn Đường</b> ở cổng hậu doanh đưa ra Đồn Tiền Tiêu. Hạ hết quân giữ cờ rồi đứng trong vòng cờ ' + CFG.capSec + ' giây để chiếm: +' + PTS.cap + ' điểm; mỗi ' + CFG.holdSec + ' giây giữ cờ: +' + PTS.hold + ' điểm mỗi cờ.</li>' +
        '<li>Quân phe địch kéo sang từng đợt để chiếm lại cờ. Hạ tráng đinh +' + PTS.linh + ', cung thủ +' + PTS.cung + '. Liên trảm 3 / 5 / 10 mạng: +' + PTS.streak[3] + ' / +' + PTS.streak[5] + ' / +' + PTS.streak[10] + '.</li>' +
        '<li>Phút 8: Hắc Vân Thích Khách quấy phá ở Bãi Đình (+' + PTS.hvtk + '). Phút 15: <b>Đại Tướng phe địch</b> xuất trận ở tiền doanh bên kia (+' + PTS.tuong + '). Phút 20: Hắc Vân Lôi Tướng (+' + PTS.hvlt + ').</li>' +
        '<li>Điểm phe = điểm quân NPC + điểm mọi hào kiệt trong phe. Phe ít người được quân NPC gánh nhiều hơn. Hạ Đại Tướng địch khi phe đang dẫn từ ' + CFG.earlyLead + ' điểm: <b>thắng sớm</b>.</li>' +
        '<li>Cấp bậc: ' + RANKS.map(r => r[1] + ' (' + fmtN(r[0]) + ')').join(' → ') + '. Cấp bậc càng cao thưởng càng nhiều.</li>' +
        '<li>Thưởng cuối trận: kinh nghiệm, bạc, <b>công trạng</b>. Phe thắng ×1,5; phe ít người hơn ×1,2. Rời trận giữa chừng thì giữ điểm nhưng không nhận thưởng thắng. Đánh thử một mình: nửa phần thưởng, không xếp hạng.</li>' +
        '<li>Đánh trực tiếp giữa người chơi hai phe sẽ mở ở bản sau.</li></ul><div class="ddRow">' + B('main', '‹ Quay lại') + '</div>';
    } else if (cardView === 'shop') {
      body = '<p>' + badge + ' &nbsp;Công trạng: <b>' + fmtN(S.phe && S.phe.ct) + '</b></p><div class="ddShop">' + SHOP.map(it => '<div class="ddItem"><div><b>' + esc(it.n[ph || 'dong']) + '</b><small>' + esc(it.d) + '</small></div>' +
        B('buy:' + it.id, fmtN(it.c) + ' công trạng', 0, !ph || (S.phe.ct || 0) < it.c) + '</div>').join('') + '</div><div class="ddRow">' + B('main', '‹ Quay lại') + '</div>';
    } else if (cardView === 'board') {
      body = '<p>Bảng xếp hạng tuần ' + esc(weekKey(now).split('-T')[1]) + ' (tính từ thứ Hai).</p><div data-board><p>Đang tải…</p></div><div class="ddRow">' + B('main', '‹ Quay lại') + '</div>';
      loadBoard().then(html => { const el = cardEl && cardEl.querySelector('[data-board]'); if (el) el.innerHTML = html; });
    }
    cardEl.innerHTML = '<div class="lac band ddBox"><div class="ddTop"><h3>Hội Võ Đông Đoài</h3><button class="ddX" type="button" data-k="close" aria-label="Đóng">×</button></div><div class="ddBody">' + body + '</div></div>';
    const f = cardEl.querySelector('.btn.pri:not([disabled])') || cardEl.querySelector('.btn:not([disabled])'); if (f) setTimeout(() => f.focus(), 30);
  }
  function onCardClick(e) {
    if (e.target === cardEl) { closeCard(); return; }
    const b = e.target.closest('[data-k]'); if (!b || b.disabled) return; const k = b.dataset.k, S = getS(); if (!S) return;
    if (k === 'close') closeCard();
    else if (k === 'main' || k === 'rule' || k === 'shop' || k === 'board') openCard(k);
    else if (k === 'pick' || k === 'swap') { if (k === 'swap') { const why = swapBlock(S); if (why) { toast(why, 3600); return; } } closeCard(); openPick(false); }
    else if (k === 'go') { const s = current(Date.now()); if (!s) return; S.ddGo = s.id; save(); closeCard(); travelBF(); }
    else if (k === 'solo') { const o = soloTest(); if (!o) return; closeCard(); if (inBF()) toast('Trận đánh thử bắt đầu sau ít giây.'); else travelBF(); }
    else if (k.startsWith('buy:')) buy(k.slice(4));
  }
  function travelBF() { const g = G(), ph = myPhe(); if (g && g.dbg && g.dbg.travel && HK.MAPS[MAP]) { save(); g.dbg.travel(MAP, ph || 'cong'); } }
  function travelHub() { const g = G(); if (g && g.dbg && g.dbg.travel) { save(); g.dbg.travel(hubMap(), 'dongdoai'); } }
  function soloTest() {
    const S = getS(); if (!S || !myPhe()) return null;
    const o = { id: 'solo-' + Date.now(), open: Date.now() + 4000 }; S.ddSolo = o; S.ddGo = o.id; save(); return o;
  }
  function buy(id) {
    const S = getS(), a = api(), it = SHOP.find(x => x.id === id), ph = myPhe(); if (!S || !it || !ph || !a) return;
    if ((S.phe.ct || 0) < it.c) { toast('Chưa đủ công trạng.'); return; }
    if (it.s) {
      if ((S.bag || []).length >= (a.BAG_MAX || 25)) { toast('Hành trang đã đầy.'); return; }
      const g = a.genItem(it.s, S.lv || 1, it.q); g.n = it.n[ph]; g.dd = ph; g.lk = 1; S.bag.push(g);
    } else S.silver = (S.silver || 0) + 1000;
    S.phe.ct -= it.c; save(); sfx('coin'); log('Đổi ' + fmtN(it.c) + ' công trạng lấy ' + it.n[ph] + '.', 'loot'); openCard('shop');
  }
  async function loadBoard() {
    await bvInit(); const S = getS(), wk = weekKey(Date.now());
    const mine = S && S.phe && S.phe.wk === wk ? S.phe.wpts || 0 : 0;
    let rows = null;
    if (BVx.db) {
      try { const sn = await BVx.db.collection('bangvang').where('ddWk', '==', wk).limit(200).get(); rows = sn.docs.map(d => d.data() || {}).filter(d => d.ddPh && d.ddWpts > 0).sort((a, b) => b.ddWpts - a.ddWpts); }
      catch (e) { console.warn('dongdoai bảng', e); }
    }
    if (!rows) return '<p>Chưa nối được máy chủ. Điểm tuần này của bạn: <b>' + fmtN(mine) + '</b>.</p>';
    const tot = { dong: 0, doai: 0 }; for (const r of rows) tot[r.ddPh] = (tot[r.ddPh] || 0) + r.ddWpts;
    const list = ph => { const L = rows.filter(r => r.ddPh === ph).slice(0, 10); return L.length ? '<table>' + L.map((r, i) => '<tr><td>' + (i + 1) + '</td><td>' + esc(String(r.ddN || r.name || 'Hào kiệt').slice(0, 20)) + (i === 0 ? ' · ' + PHE[ph].beast + ' Chủ Tướng' : '') + '</td><td class="n">' + fmtN(r.ddWpts) + '</td></tr>').join('') + '</table>' : '<p>Chưa có ai.</p>'; };
    return '<p><span class="ddBadge doai">Phe Đoài ' + fmtN(tot.doai) + '</span> &nbsp; <span class="ddBadge dong">Phe Đông ' + fmtN(tot.dong) + '</span></p>' +
      '<p><b>Phe Đoài</b></p>' + list('doai') + '<p><b>Phe Đông</b></p>' + list('dong') + '<p>Điểm tuần này của bạn: <b>' + fmtN(mine) + '</b>.</p>';
  }

  // ======================= NPC TRONG BÃI HỘI, CỜ =======================
  function hookSQ() {
    const SQ = HK.SQ; if (!SQ) return;
    if (!SQ._dd) {
      SQ._dd = true; const i0 = SQ.interact;
      SQ.interact = function (n) {
        try { if (n && typeof n.id === 'string' && n.id.startsWith('dd_') && npcClick(n)) return true; } catch (e) { console.warn('dongdoai npc', e); }
        return i0.apply(this, arguments);
      };
    }
    if (!SQ._ddK) {
      SQ._ddK = true; const k0 = SQ.kill;
      SQ.kill = function (m) { try { onKill(m); } catch (e) { console.warn('dongdoai kill', e); } return k0.apply(this, arguments); };
    }
  }
  hookSQ(); setInterval(hookSQ, 2000);
  function npcClick(n) {
    const g = G(), S = getS(); const free = () => { if (g) { g.dlgFocus = null; g.dlgWho = null; } };
    if (n.id === 'dd_chuhoi') {
      if (!myPhe() && unlocked(S)) { HK.hud.dialog(HK.NPC_TALK.dd_chuhoi, () => openPick(false)); return true; }
      free(); openCard('main'); return true;
    }
    const m = /^dd_(quany|quantrai|linhtrai|daituong|danduong|linhdon)_(dong|doai)$/.exec(n.id);
    if (m && m[2] !== myPhe() && m[1] !== 'linhtrai') { HK.hud.dialog([[n.name, 'Người của ' + (myPhe() ? PHE[myPhe()].name : 'phe khác') + ' sang đây làm gì, về trại mình đi!']]); return true; }
    if (m && m[1] === 'quany') {
      const st = g && g.dbg && g.dbg.stats ? g.dbg.stats() : null;
      HK.hud.dialog([[n.name, 'Đắp lá thuốc này vào, nghỉ một hơi rồi ra trận tiếp.']], () => { if (st && S) { S.hp = st.maxHp; save(); HK.hud.float(g.hero.x, 200, g.hero.z, 'Hồi đầy sinh lực', '#8dff8a'); } });
      return true;
    }
    if (m && m[1] === 'quantrai') { free(); openCard('shop'); return true; }
    if (m && (m[1] === 'danduong' || m[1] === 'linhdon')) {   // bản đồ rộng: đưa ra đồn tiền tiêu / về hậu doanh
      const MP = HK.DDMAP, s = current(Date.now()), ph = phaseOf(s, Date.now()), out = m[1] === 'danduong';
      if (!MP || !MP.OUT) return false;
      if (out && ph !== 'danh') { HK.hud.dialog([[n.name, ph === 'baodanh' ? 'Nổi trống lệnh rồi ta mới đưa ngươi ra Đồn Tiền Tiêu.' : 'Hết trận rồi, đồn tiền tiêu đã thu quân.']]); return true; }
      const to = out ? (MP.OUTP || MP.OUT)[m[2]] : (MP.SPAWNP || MP.SPAWN)[m[2]];
      HK.hud.dialog([[n.name, out ? 'Theo ta ra Đồn Tiền Tiêu, ba gò cờ lau ngay trước mặt.' : 'Về hậu doanh nghỉ một hơi nhé, ta đưa ngươi về.']], () => {
        const h = g && g.hero; if (!h || h.dead) return;
        try { HK.fx.ring(h.x, h.z, { r: 200, dur: 700, color: 0xffe2a0, grow: 0.4 }); } catch (e) {}
        h.x = to.x; h.z = to.z; g.moveTo = null; g.path = [];
        try { HK.fx.ring(h.x, h.z, { r: 220, dur: 900, color: PHE[m[2]].hex, grow: 0.5 }); } catch (e) {}
      });
      return true;
    }
    const f = /^dd_co_(\d)$/.exec(n.id);
    if (f) {
      const i = +f[1], I = HK.DDMAP && HK.DDMAP.ISL[i], o = S && S.dd && S.dd.fl ? S.dd.fl[i] : null;
      HK.hud.dialog([['Cột Cờ Lau', (I ? I.name + ': ' : '') + (o ? 'đang là cờ ' + PHE[o].name + '.' : 'chưa phe nào giữ.') + ' Hạ quân giữ cờ, đứng trong vòng ' + CFG.capSec + ' giây để chiếm.']]);
      return true;
    }
    return false;
  }

  // ======================= PHÒNG TRẬN TRỰC TUYẾN =======================
  const RM = { room: null, name: '', peers: [], joining: false };
  async function joinRoom(sid) {
    const name = ('dongdoai-' + sid).toLowerCase().replace(/[^a-z0-9_.-]/g, '-').slice(0, 48);
    if (RM.room && RM.name === name) return RM.room; if (RM.joining) return null; RM.joining = true;
    try {
      if (!window.claude || !claude.use) return null;
      const lobby = await claude.use('room'); if (!lobby || !lobby.join) return null;
      const r = await lobby.join(name); RM.room = r; RM.name = name;
      r.onPeers(ch => { RM.peers = ch.peers.filter(p => !p.sameTab && p.kind === 'viewer'); }, () => { RM.room = null; RM.peers = []; });
      return r;
    } catch (e) { console.warn('dongdoai room', e); return null; }
    finally { RM.joining = false; }
  }
  function peerPres() { return RM.peers.map(p => p.presence && p.presence.dd).filter(P => P && typeof P === 'object' && PHE[P.ph]); }
  let presT = 0, presJ = '';
  function pushPres(force) {
    const S = getS(), D = S && S.dd; if (!RM.room || !D) return;
    const P = { sid: D.sid, ph: D.ph, n: heroName().slice(0, 20), lv: S.lv || 1, pts: Math.round(D.pts || 0), rk: rankOf(D.pts || 0), t0: D.t0, k: D.kills || 0, win: D.win || null, ai: D.aiMaster ? D.ai : null };
    const j = JSON.stringify(P); if (!force && j === presJ && Date.now() - presT < 4000) return; presJ = j; presT = Date.now();
    RM.room.presence({ dd: P }).catch(() => {});
  }
  // người trong trận (cùng mã trận), kể cả mình
  function roster(s) {
    const S = getS(), L = peerPres().filter(P => P.sid === s.id);
    if (S && S.dd && S.dd.sid === s.id) L.push({ me: true, ph: S.dd.ph, n: heroName(), lv: S.lv || 1, pts: Math.round(S.dd.pts || 0), k: S.dd.kills || 0, t0: S.dd.t0 });
    return L;
  }
  const nPhe = (s, ph) => roster(s).filter(P => P.ph === ph).length;
  // điểm quân NPC: người vào phòng sớm nhất tính và phát lại, người khác đọc theo
  function aiTick(s, now, dt) {
    const S = getS(), D = S.dd; if (!D.ai) D.ai = { dong: 0, doai: 0, at: now };
    const ps = peerPres().filter(P => P.sid === s.id), master = ps.filter(P => P.t0 && P.t0 < D.t0).sort((a, b) => a.t0 - b.t0)[0];
    const rate = ph => (CFG.ai[0] + CFG.ai[1] / (1 + nPhe(s, ph))) / 60e3;
    const until = Math.min(now, effEnd(s));
    if (master && master.ai && master.ai.at) {
      D.aiMaster = false; const k = Math.max(0, until - master.ai.at);
      D.ai = { dong: master.ai.dong + rate('dong') * k, doai: master.ai.doai + rate('doai') * k, at: until };
    } else {
      D.aiMaster = true; const k = Math.max(0, until - (D.ai.at || until)); D.ai.dong += rate('dong') * k; D.ai.doai += rate('doai') * k; D.ai.at = until;
    }
  }
  function scores(s) {
    const S = getS(), D = S && S.dd, out = { dong: 0, doai: 0 }; if (!D) return out;
    out.dong = (D.ai && D.ai.dong) || 0; out.doai = (D.ai && D.ai.doai) || 0;
    for (const P of roster(s)) out[P.ph] += P.pts || 0;
    out.dong = Math.round(out.dong); out.doai = Math.round(out.doai); return out;
  }

  // ======================= TRẬN: SINH QUÂN, CỜ, ĐIỂM =======================
  const ALLOW = {}, PEND = {};
  HK.DD_regionOn = id => (ALLOW[id] || 0) > 0;
  const region = id => (HK.world.regions || []).find(r => r.id === id);
  const alive = id => (G().mobs || []).filter(m => m.alive && m.region && m.region.id === id).length + (PEND[id] || 0);
  function spawnN(id, n) {
    const r = region(id), a = api(); if (!r || !a || !a.spawnMob || n <= 0) return;
    ALLOW[id] = (ALLOW[id] || 0) + 1;
    for (let k = 0; k < n; k++) { PEND[id] = (PEND[id] || 0) + 1; Promise.resolve(a.spawnMob(r)).catch(e => console.warn(e)).finally(() => { PEND[id] = Math.max(0, (PEND[id] || 0) - 1); }); }
    ALLOW[id]--;
  }
  const B = { sid: null, phase: 'none', wasDead: false, capT: [0, 0, 0], ecapT: [0, 0, 0], holdT: 0, refillT: {}, waveT: 0, waveN: 0, allies: false, msg: '', msgT: 0, lastPh: {}, notified: {} };
  function resetB(sid) { Object.assign(B, { sid, wasDead: false, capT: [0, 0, 0], ecapT: [0, 0, 0], holdT: 0, refillT: {}, waveT: 0, waveN: 0, allies: false, msg: '', msgT: 0 }); }
  const say = (t, ms) => { B.msg = t; B.msgT = Date.now() + (ms || 4000); };
  function addPts(n, why, x, z) {
    const S = getS(), D = S && S.dd; if (!D || !n) return; const r0 = rankOf(D.pts || 0);
    D.pts = (D.pts || 0) + n; const r1 = rankOf(D.pts);
    const g = G(); if (why && g && g.hero) HK.hud.float(x != null ? x : g.hero.x, 260, z != null ? z : g.hero.z, '+' + n + ' ' + why, '#ffd36a');
    if (r1 > r0) { HK.hud.banner('Thăng cấp bậc: ' + RANKS[r1][1], PHE[D.ph].name + ' · ' + fmtN(D.pts) + ' điểm', 2600); sfx('drum'); }
  }
  function onKill(m) {
    const S = getS(), D = S && S.dd, s = current(Date.now()); if (!D || !s || D.sid !== s.id || !inBF() || phaseOf(s, Date.now()) !== 'danh') return;
    const id = m.id || '';
    if (/^dd_(linh|cung)_/.test(id)) {
      addPts(id.includes('_cung_') ? PTS.cung : PTS.linh, '', m.x, m.z); D.kills = (D.kills || 0) + 1; D.streak = (D.streak || 0) + 1; D.best = Math.max(D.best || 0, D.streak);
      const b = PTS.streak[D.streak]; if (b) { addPts(b, 'liên trảm ' + D.streak); if (D.streak >= 5) HK.hud.banner('Liên trảm ' + D.streak + '!', heroName() + ' · ' + PHE[D.ph].name, 2200); }
    } else if (/^dd_tuong_/.test(id)) {
      D.gen = 2; addPts(PTS.tuong, 'Đại Tướng', m.x, m.z); sfx('drum3');
      HK.hud.banner('Đã hạ Đại Tướng ' + PHE[other(D.ph)].name + '!', heroName() + ' lập công đầu', 4000);
      const sc = scores(s); if (sc[D.ph] - sc[other(D.ph)] >= CFG.earlyLead && !D.win) { D.win = { ph: D.ph, at: Date.now() }; pushPres(true); }
    } else if (id === 'dd_hvtk') addPts(PTS.hvtk, '', m.x, m.z);
    else if (id === 'dd_hvlt') { addPts(PTS.hvlt, 'Lôi Tướng', m.x, m.z); HK.hud.banner('Hắc Vân Lôi Tướng đã ngã!', '+' + PTS.hvlt + ' điểm cho ' + PHE[D.ph].name, 3000); }
    save();
  }
  function register(s) {
    const S = getS(), ph = myPhe(); if (!S || !ph) return false;
    if (S.dd && S.dd.sid === s.id) return true;
    S.dd = { sid: s.id, ph, pts: 0, kills: 0, streak: 0, best: 0, deaths: 0, fl: [null, null, null], t0: Date.now(), gen: 0, hv: {}, done: false, solo: !!s.solo, ai: { dong: 0, doai: 0, at: s.start } };
    save(); return true;
  }
  function mobsNear(x, z, r, test) { let n = 0; for (const m of G().mobs) if (m.alive && Math.hypot(m.x - x, m.z - z) < r && (!test || test(m))) n++; return n; }
  const isEnemyUnit = m => /^dd_(linh|cung)_/.test(m.id || '');
  function battleTick(s, now, dt) {
    const S = getS(), D = S.dd, g = G(), h = g.hero, MP = HK.DDMAP; if (!MP) return;
    const ME = D.ph, EN = other(ME), tf = tFight(s, now), EV = evAt(s);
    // đồng minh: tráng đinh cùng phe theo hộ
    if (!B.allies && g.dbg && g.dbg.addBot) {
      B.allies = true; const want = Math.min(8, (CFG.allies + (nPhe(s, ME) < nPhe(s, EN) ? 1 : 0) + (nPhe(s, ME) <= 1 ? 1 : 0)) * CFG.troops);   // trong game đội tối đa 8 (điện thoại 5)
      const facs = Object.keys(HK.FACTIONS || {}); ALLY_LOG = Date.now() + 20000;
      for (let k = (g.bots || []).length; k < want; k++) { try { g.dbg.addBot(facs[(Math.random() * facs.length) | 0]); const b = g.bots[g.bots.length - 1]; if (b && b.lb) { b.name = 'Tráng Đinh ' + PHE[ME].short + ' · ' + b.name; b.lb.firstChild.textContent = b.name; } } catch (e) { console.warn(e); } }
      log(want + ' tráng đinh ' + PHE[ME].name + ' theo hộ bạn ra trận.', 'lv');
    }
    // chết: mất chuỗi liên trảm
    if (h.dead && !B.wasDead) { B.wasDead = true; D.deaths = (D.deaths || 0) + 1; if (D.streak >= 3) log('Chuỗi liên trảm ' + D.streak + ' bị cắt.', 'dim'); D.streak = 0; }
    if (!h.dead) B.wasDead = false;
    // quân giữ cờ, tiền doanh địch: bù quân dần
    for (let i = 0; i < 3; i++) { const id = 'dd_g' + i, na = alive(id); if (D.fl[i] !== ME && na < 3 * CFG.troops && now > (B.refillT[id] || 0)) { spawnN(id, na === 0 ? CFG.troops : 1); B.refillT[id] = now + (na === 0 ? 2500 : 9000 / CFG.troops); } }
    if (alive('dd_tien') < 4 * CFG.troops && now > (B.refillT.tien || 0)) { spawnN('dd_tien', 1); B.refillT.tien = now + 7000 / CFG.troops; }
    // các đợt quân tiến
    if (tf > EV.wave0 && now > B.waveT && alive('dd_wave') < 9 * CFG.troops) {
      B.waveT = now + EV.wave; B.waveN++; const n = (3 + (nPhe(s, ME) > nPhe(s, EN) ? 1 : 0)) * CFG.troops;
      B.waveTgt = [0, 1, 2].sort((a, b) => ((D.fl[a] === ME) ? 0 : D.fl[a] == null ? 1 : 2) - ((D.fl[b] === ME) ? 0 : D.fl[b] == null ? 1 : 2) || Math.random() - 0.5)[0];
      spawnN('dd_wave', n); say('Quân ' + PHE[EN].name + ' kéo sang ' + MP.ISL[B.waveTgt].name + '!', 4500);
    }
    // sự kiện theo phút
    if (tf >= EV.tk && !D.hv.tk) { D.hv.tk = 1; spawnN('dd_hvtk', 4); HK.hud.banner('Hắc Vân Hội trà trộn quấy phá!', 'Thích khách xuất hiện ở ' + MP.ISL[1].name, 3200); sfx('drum'); }
    if (tf >= EV.gen && !D.gen) { D.gen = 1; spawnN('dd_tuong', 1); HK.hud.banner('Đại Tướng ' + PHE[EN].name + ' xuất trận!', 'Ở tiền doanh bên kia sông · hạ được +' + PTS.tuong + ' điểm', 3800); sfx('drum3'); }
    if (D.gen === 1 && alive('dd_tuong') === 0 && tf > EV.gen + 8000 && now > (B.refillT.tuong || 0)) { spawnN('dd_tuong', 1); B.refillT.tuong = now + 20000; }   // tải lại trang giữa chừng
    if (tf >= EV.lt && !D.hv.lt) { D.hv.lt = 1; spawnN('dd_hvlt', 1); HK.hud.banner('Hắc Vân Lôi Tướng giáng trận!', MP.ISL[1].name + ' · phe nào hạ được lấy +' + PTS.hvlt + ' điểm', 3800); sfx('drum3'); }
    // gắn đường hành quân cho quân tiến mới
    for (const m of g.mobs) if (m.alive && m.region && m.region.id === 'dd_wave' && m.ddW == null) { m.ddW = B.waveTgt != null ? B.waveTgt : 1; m.ddK = 1; m.ddP = MP.LANES[EN][m.ddW]; }
    // cờ: chiếm, bị chiếm lại, giữ cờ
    const dts = dt / 1000;
    for (let i = 0; i < 3; i++) {
      const I = MP.ISL[i], o = D.fl[i], dh = h.dead ? 1e9 : Math.hypot(h.x - I.x, h.z - I.z);
      const foes = mobsNear(I.x, I.z, CFG.capR + 40, m => isEnemyUnit(m) || /^dd_hv/.test(m.id || ''));
      let k = 0, by = null;
      if (dh < CFG.capR && o !== ME) {
        if (foes) { B.capT[i] = Math.max(0, B.capT[i] - dts * 2); if (now > (B.hintT || 0)) { B.hintT = now + 3000; say('Còn ' + foes + ' quân giữ cờ ' + I.name + ' — hạ hết mới chiếm được.'); } }
        else B.capT[i] += dts;
        k = B.capT[i] / CFG.capSec; by = ME;
        if (B.capT[i] >= CFG.capSec) { D.fl[i] = ME; B.capT[i] = 0; B.ecapT[i] = 0; addPts(PTS.cap, 'chiếm cờ', I.x, I.z); HK.hud.banner(PHE[ME].name + ' chiếm ' + I.name + '!', heroName() + ' cắm cờ ' + PHE[ME].beast, 2600); sfx('drum'); save(); }
      } else B.capT[i] = Math.max(0, B.capT[i] - dts);
      if (o !== EN) {
        const holders = mobsNear(I.x, I.z, CFG.capR - 30, isEnemyUnit);
        if (holders && dh > CFG.capR + 150) { B.ecapT[i] += dts; if (!k) { k = B.ecapT[i] / CFG.capSec; by = EN; } if (B.ecapT[i] >= CFG.capSec) { D.fl[i] = EN; B.ecapT[i] = 0; say(PHE[EN].name + ' đã chiếm ' + I.name + '!', 5000); sfx('drum'); save(); } }
        else B.ecapT[i] = Math.max(0, B.ecapT[i] - dts);
      }
      MP.setFlag(i, D.fl[i], k, by);
    }
    B.holdT += dts; if (B.holdT >= CFG.holdSec) { B.holdT -= CFG.holdSec; const n = D.fl.filter(f => f === ME).length; if (n) addPts(PTS.hold * n, ''); }
    aiTick(s, now, dt);
  }
  // mỗi khung (maps/dongdoai.js gọi): hành quân, vùng cấm, giữ trong hậu doanh lúc báo danh
  let lastFrame = 0, hurtT = 0, ALLY_LOG = 0;
  function frame(dt) {
    const g = G(), S = getS(), MP = HK.DDMAP; if (!g || !g.started || !S || !MP) return;
    const h = g.hero, now = Date.now(), s = current(now), ph = phaseOf(s, now), D = S.dd && s && S.dd.sid === s.id ? S.dd : null;
    const ME = (D && D.ph) || myPhe() || MP.me, EN = other(ME);
    // vùng cấm: hậu doanh phe địch
    if (!h.dead && MP.backD(EN, h.x, h.z) < 0) {
      const o = MP.pushOut(EN, h.x, h.z, 60); h.x = o.x; h.z = o.z; g.moveTo = null; g.path = [];
      if (now > hurtT) { hurtT = now + 1000; const st = g.dbg.stats(); S.hp = Math.max(1, S.hp - st.maxHp * 0.06); toast('Hậu doanh ' + PHE[EN].name + ' là vùng cấm!'); }
    }
    // giờ báo danh: đứng trong hậu doanh phe mình
    if (D && ph === 'baodanh' && !h.dead) {
      const m = 90;
      if (MP.backD(ME, h.x, h.z) > -m) { const c = MP.clampBack(ME, h.x, h.z, m); h.x = c.x; h.z = c.z; g.moveTo = null; g.path = []; if (now - lastFrame > 1500) { lastFrame = now; toast('Chưa tới giờ giao chiến — chờ trống lệnh trong hậu doanh.'); } }
    }
    // quân tiến theo đường hành quân tới cờ (quái ở xa nhân vật thì game không cho chạy: tự đẩy đi)
    if (D && ph === 'danh') for (const m of g.mobs) {
      if (!m.alive || !m.ddP || m.aggro) continue;
      const wp = m.ddP[Math.min(m.ddK, m.ddP.length - 1)], last = m.ddK >= m.ddP.length - 1;
      const tx = last ? wp.x + Math.cos(m.ddW * 2.1 + (m.lvl || 0)) * 120 : wp.x, tz = last ? wp.z + Math.sin(m.ddW * 2.1 + (m.lvl || 0)) * 120 : wp.z;
      const d = Math.hypot(tx - m.x, tz - m.z);
      if (d < 40) { if (!last) m.ddK++; else { m.hx = m.tx = tx; m.hz = m.tz = tz; m.ddP = null; } continue; }
      m.hx = tx; m.hz = tz; m.tx = tx; m.tz = tz;
      if (Math.hypot(h.x - m.x, h.z - m.z) > 3200) { HK.world.stepToward(m, tx, tz, (HK.mobRunSp ? HK.mobRunSp(m) : m.D.speed * 3) * dt); if (m.model) { m.model.face(m.theta); m.model.root.position.set(m.x, 0, m.z); } }
      else if (m.model && m.model.cur && m.model.cur.name !== 'move' && m.model.cur.name !== 'run' && m.model.cur.name !== 'walk' && !(m.busy > HK.now)) m.model.play(HK.mobRunAnim ? HK.mobRunAnim(m) : 'move', true);
    }
  }

  // ======================= HUD TRẬN =======================
  let hud = null, hudJ = '';
  function drawHud(s, now) {
    css(); const S = getS(), D = S && S.dd && s && S.dd.sid === s.id ? S.dd : null, ph = phaseOf(s, now);
    const show = inBF() && s && D && ph !== 'cho' && ph !== 'xong' && ph !== 'none';
    if (!hud) { hud = HK.mk('div'); hud.id = 'ddHud'; hud.setAttribute('aria-live', 'polite'); document.body.appendChild(hud); }
    hud.hidden = !show; if (!show) return;
    const sc = scores(s), tot = Math.max(1, sc.dong + sc.doai), MP = HK.DDMAP;
    const clk = ph === 'baodanh' ? fmtLeft(s.start - now) : ph === 'danh' ? fmtLeft(effEnd(s) - now) : 'Hết giờ';
    const fl = (D.fl || []).map((o, i) => '<span class="' + (o || '') + (o === D.ph ? ' mine' : '') + '">' + ((MP && MP.ISL[i] && MP.ISL[i].name) || ['Bắc', 'Giữa', 'Nam'][i]) + '</span>').join('');
    const rk = RANKS[rankOf(D.pts || 0)][1];
    const me = ph === 'baodanh' ? 'Chờ trống lệnh trong hậu doanh · ' + nPhe(s, 'doai') + ' Đoài · ' + nPhe(s, 'dong') + ' Đông' : 'Điểm <b>' + fmtN(D.pts) + '</b> · ' + rk + (D.streak >= 2 ? ' · Liên trảm ' + D.streak : '') + ' · ' + (D.kills || 0) + ' mạng';
    const msg = B.msg && now < B.msgT ? '<div class="dhMsg">' + esc(B.msg) + '</div>' : '';
    const html = '<div class="dhSc"><span class="dhT doai' + (D.ph === 'doai' ? ' me' : '') + '">ĐOÀI <b>' + fmtN(sc.doai) + '</b></span><span class="dhClk">' + clk + '</span><span class="dhT dong' + (D.ph === 'dong' ? ' me' : '') + '"><b>' + fmtN(sc.dong) + '</b> ĐÔNG</span></div>' +
      '<div class="dhBar"><i class="doai" style="width:' + (sc.doai / tot * 100).toFixed(1) + '%"></i><i class="dong" style="width:' + (sc.dong / tot * 100).toFixed(1) + '%"></i></div>' +
      (ph === 'danh' ? '<div class="dhFl">' + fl + '</div>' : '') + '<div><span class="dhMe">' + me + '</span></div>' + msg;
    if (html !== hudJ) { hud.innerHTML = html; hudJ = html; }
    void MP;
  }

  // ======================= YẾT BẢNG, THƯỞNG =======================
  let resEl = null;
  function award(s) {
    const S = getS(), D = S && S.dd; if (!D || D.done || D.sid !== s.id) return; const a = api(); if (!a) return;
    const sc = scores(s), ME = D.ph, EN = other(ME), res = sc[ME] > sc[EN] ? 'thang' : sc[ME] < sc[EN] ? 'thua' : 'hoa';
    const rk = rankOf(D.pts || 0), under = nPhe(s, ME) < nPhe(s, EN) ? 1.2 : 1, wm = D.left ? 1 : res === 'thang' ? 1.5 : res === 'hoa' ? 1.2 : 1, half = s.solo ? 0.5 : 1;
    const lv = S.lv || 1, pts = Math.round(D.pts || 0);
    const exp = Math.round(pts * (2 + lv * 0.12) * RANKS[rk][2] * wm * under * half), silver = Math.round(pts / 3 * wm * half), ct = Math.round(pts / 10 * wm * under * half);
    D.done = true; D.res = { res, sc, exp, silver, ct, rk, under: under > 1, solo: s.solo, left: !!D.left };
    if (exp) a.gainExp(exp); S.silver = (S.silver || 0) + silver;
    const P = S.phe || (S.phe = { id: ME, t: Date.now(), ct: 0, tong: 0, th: 0, thang: 0, lich: [] });
    P.ct = (P.ct || 0) + ct; P.tong = (P.tong || 0) + pts; P.th = (P.th || 0) + 1; if (res === 'thang') P.thang = (P.thang || 0) + 1;
    P.lich = [{ sid: s.id, ph: ME, pts, res, rk }].concat(P.lich || []).slice(0, 10);
    const wk = weekKey(Date.now());
    if (!s.solo) { P.wpts = (P.wk === wk ? P.wpts || 0 : 0) + pts; P.wk = wk; bvPatch(old => ({ ddPh: ME, ddN: heroName(), ddWk: wk, ddWpts: (old.ddWk === wk ? old.ddWpts || 0 : 0) + pts, ddTong: (old.ddTong || 0) + pts, ddTh: (old.ddTh || 0) + 1, ddThang: (old.ddThang || 0) + (res === 'thang' ? 1 : 0) })); }
    save(); sfx(res === 'thang' ? 'drum3' : 'drum');
    log('Hội Võ Đông Đoài: ' + PHE[ME].name + (res === 'thang' ? ' thắng' : res === 'thua' ? ' thua' : ' hòa') + ' ' + fmtN(sc[ME]) + '–' + fmtN(sc[EN]) + '. +' + fmtN(exp) + ' kinh nghiệm, +' + fmtN(silver) + ' bạc, +' + fmtN(ct) + ' công trạng.', 'loot');
    showRes(s);
  }
  function showRes(s) {
    css(); const S = getS(), D = S && S.dd; if (!D || !D.res) return; if (resEl) resEl.remove();
    const R0 = D.res, ME = D.ph, EN = other(ME), win = R0.res === 'thang' ? ME : R0.res === 'thua' ? EN : null;
    const L = roster(s).sort((a, b) => (b.pts || 0) - (a.pts || 0)).slice(0, 12);
    resEl = HK.mk('div'); resEl.id = 'ddRes'; resEl.setAttribute('role', 'dialog'); resEl.setAttribute('aria-modal', 'true');
    resEl.innerHTML = '<div class="lac band"><h2>' + (win ? PHE[win].up + ' THẮNG' : 'HAI PHE HÒA') + '</h2><p>' + (s.solo ? 'Trận đánh thử một mình' : 'Trận ' + fmtClock(s.open) + ' ' + fmtDay(s.open)) + (winOf(s) ? ' · thắng sớm' : '') + '</p>' +
      '<div class="rsSc"><div class="doai">PHE ĐOÀI<b>' + fmtN(R0.sc.doai) + '</b></div><div class="dong">PHE ĐÔNG<b>' + fmtN(R0.sc.dong) + '</b></div></div>' +
      '<p>Bạn (' + PHE[ME].name + '): <b>' + fmtN(D.pts) + '</b> điểm · ' + RANKS[R0.rk][1] + ' · hạ ' + (D.kills || 0) + ' · liên trảm cao nhất ' + (D.best || 0) + '</p>' +
      '<p>Thưởng: <b>+' + fmtN(R0.exp) + '</b> kinh nghiệm · <b>+' + fmtN(R0.silver) + '</b> bạc · <b>+' + fmtN(R0.ct) + '</b> công trạng' + (R0.under ? ' (phe ít người +20%)' : '') + (R0.left ? ' (rời trận giữa chừng: không có thưởng thắng)' : '') + (R0.solo ? ' (đánh thử: nửa phần)' : '') + '</p>' +
      (L.length > 1 ? '<table>' + L.map((P, i) => '<tr class="' + (P.me ? 'me' : '') + '"><td>' + (i + 1) + '</td><td>' + esc(String(P.n || '').slice(0, 18)) + '</td><td>' + PHE[P.ph].short + '</td><td>' + RANKS[rankOf(P.pts || 0)][1] + '</td><td class="n">' + fmtN(P.pts) + '</td></tr>').join('') + '</table>' : '') +
      '<div class="row"><button class="btn pri" type="button" data-k="home">Về ' + esc(hubName()) + '</button><button class="btn" type="button" data-k="stay">Ở lại Bãi Hội</button></div></div>';
    document.body.appendChild(resEl); stopIn(resEl);
    resEl.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b) return; resEl.remove(); resEl = null; if (b.dataset.k === 'home' && inBF()) travelHub(); });
    setTimeout(() => { const b = resEl && resEl.querySelector('.btn.pri'); if (b) b.focus(); }, 40);
  }

  // ======================= NHỊP CHÍNH =======================
  let lastT = Date.now(), hubShown = false;
  function tick() {
    const g = G(); if (!g || !g.started) return; const S = getS(); if (!S) return;
    const now = Date.now(), dt = Math.min(1000, now - lastT); lastT = now;
    const s = current(now), ph = phaseOf(s, now), bf = inBF(), ME = myPhe();
    // mở khóa sau chương 6: bảng chọn phe cỡ lớn (một lần; "Để sau" thì nhắc lại khi tới chỗ Chủ Hội)
    if (!ME && unlocked(S) && !pickEl && !HK.hud.dlgOpen && !HK.hud.askOpen && !cardEl) {
      if (!S.pheAsk) openPick(true);
      else if (!hubShown && mapId() === hubMap()) { hubShown = true; openPick(false); }
    }
    // nhắc giờ trận
    const ok = ME && unlocked(S) && lvOk(S);
    if (s && !s.solo && ok && !bf) {
      const k = s.id + ph;
      if (ph === 'cho' && s.open - now < 15 * 60e3 && !B.notified[s.id + 'n']) { B.notified[s.id + 'n'] = 1; log('Chiến trường Đông Đoài mở báo danh lúc ' + fmtClock(s.open) + '. Gặp Chủ Hội Võ ở ' + hubName() + '.'); }
      if (ph === 'baodanh' && !B.notified[k]) { B.notified[k] = 1; HK.hud.banner('Chiến trường Đông Đoài mở báo danh', 'Chủ Hội Võ ở ' + hubName() + ' · giao chiến lúc ' + fmtClock(s.start), 4200); sfx('drum3'); }
    }
    // vào Bãi Hội
    if (bf && s && S.ddGo === s.id && (ph === 'baodanh' || ph === 'danh' || ph === 'cho')) { delete S.ddGo; if (register(s)) { const P = PHE[S.dd.ph]; HK.hud.banner('Bãi Hội Đông Đoài', P.name + ' · ' + (ph === 'danh' ? 'đang giao chiến' : 'giao chiến lúc ' + fmtClock(s.start)), 3200); sfx('drum'); } }
    else if (S.ddGo && (!s || S.ddGo !== s.id)) delete S.ddGo;
    const D = S.dd && s && S.dd.sid === s.id ? S.dd : null;
    if (D && B.sid !== s.id) resetB(s.id);
    if (D && bf && !s.solo) { if (!RM.room) joinRoom(s.id); pushPres(); }
    if (D && !bf && ph === 'danh' && !D.left) D.left = true;
    if (D && bf && ph !== B.lastPh[s.id]) {
      if (ph === 'danh') { HK.hud.banner('Trống lệnh! Giao chiến!', 'Tranh ba cột cờ lau giữa Sông Ranh', 3000); sfx('drum3'); D.left = false; }
      if (ph === 'yetbang') { HK.hud.banner('Thu quân!', 'Yết bảng Hội Võ Đông Đoài', 2600); sfx('drum3'); }
      B.lastPh[s.id] = ph;
    }
    if (D && bf && ph === 'danh') battleTick(s, now, dt);
    else if (D && bf && HK.DDMAP) for (let i = 0; i < 3; i++) HK.DDMAP.setFlag(i, D.fl[i], 0, null);
    if (D && (ph === 'yetbang' || ph === 'xong') && !D.done && now > effEnd(s) + 3000) award(s);
    // trận đánh thử đã xong: dọn
    if (S.ddSolo && (!s || s.id !== S.ddSolo.id)) delete S.ddSolo;
    drawHud(s, now);
  }
  setInterval(() => { try { tick(); } catch (e) { console.warn('dongdoai', e); } }, 250);

  // tên trên đầu người chơi khác trong Bãi Hội: phe + cấp bậc; lọc lời "nhận thẻ GM" khi gọi tráng đinh
  function hookNet() {
    const N = HK.net; if (!N || N._dd || !N.myState) return; N._dd = true; const ms0 = N.myState;
    N.myState = function () { const P = ms0.apply(this, arguments); try { const S = getS(); if (P && S && S.dd && mapId() === MAP) P.f = PHE[S.dd.ph].name + ' · ' + RANKS[rankOf(S.dd.pts || 0)][1]; else if (P && S && S.phe && S.phe.id) P.ph = S.phe.id; } catch (e) {} return P; };
    const H = HK.hud; if (H && !H._dd) { H._dd = true; const l0 = H.log; H.log = function (t) { if (Date.now() < ALLY_LOG && /nhận thẻ GM/.test(String(t))) return; return l0.apply(this, arguments); }; }
  }
  hookNet(); setInterval(hookNet, 2000);

  // vào lại game khi đang ở Bãi Hội (văng, tải lại trang) → về bản đồ Chủ Hội; vào lại trận qua Chủ Hội (điểm giữ nguyên, tính như rời trận giữa chừng)
  if (HK.MAPS && HK.MAPS[MAP]) HK.MAPS[MAP].instance = () => ({ map: hubMap(), entry: 'dongdoai' });
  HK.DD = { CFG, PHE, RANKS, PTS, SHOP, open: openPick, pick: openPick, choose, card: openCard, board: () => openCard('board'), shop: () => openCard('shop'), hubMap, hubName, current, nextScheduled, phaseOf, effEnd,
    soloTest, travelBF, travelHub, scores, roster, weekKey, unlocked, regionOn: id => (ALLOW[id] || 0) > 0, frame, award, showRes, _B: B, _RM: RM };
})(window.HK);
