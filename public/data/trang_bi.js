/* =====================================================================
   trang_bi.js — KỲ TRÂN: THUỘC TÍNH TRANG BỊ · NGŨ HÀNH · CƯỜNG HOÁ · BỘ ĐỒ ·
                 BINH KHÍ DANH TIẾNG · KHÍ LINH · MẬT TỊCH · THÚ CƯỠI CÓ CHỈ SỐ · THÚ NUÔI
   game.js gọi các móc HK.TB.* (roll, base, extra, dmgMul, onHit, onKill, take, pop, botMul…);
   bảng "Kỳ Trân" mở từ nút rương báu trên thanh chức năng (trước ghi "Kho báu · sắp mở").
   Lưu trong bản lưu nhân vật: món đồ (it.x dòng phụ, it.e cường hoá, it.set bộ, it.dk danh khí, it.k khí linh)
   và S.tb = { ht: Huyền Tinh, dk: [danh khí đã nhận], mt: {mật tịch: tầng}, mc: đang luyện, mp: điểm,
               mx: {thú cưỡi: điểm thuần dưỡng}, pet: { own, cur, lv, xp } }.
   ===================================================================== */
(function () {
  'use strict';
  const HK = window.HK; if (!HK) return;
  const TB = HK.TB = {};
  let A = null;   // các hàm của game.js (TB.bind)
  const G = () => HK.game, S = () => { try { return G() && G().dbg && G().dbg.save(); } catch (e) { return null; } };
  const now = () => HK.now || performance.now();
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pc = v => (Math.round(v * 1000) / 10).toString().replace('.', ',') + '%';
  const fmt = v => (HK.fmt ? HK.fmt(Math.round(v)) : String(Math.round(v)));
  const toast = t => { const h = HK.hud; if (h && h.toast) h.toast(t); };
  const log = (t, c) => { const h = HK.hud; if (h && h.log) h.log(t, c || 'loot'); };
  const T = () => { const s = S(); if (!s) return null; const t = s.tb || (s.tb = {});
    t.ht = t.ht || 0; t.dk = t.dk || []; t.mt = t.mt || {}; t.mp = t.mp || 0; t.mx = t.mx || {};
    t.pet = t.pet || { own: [], cur: null, lv: {}, xp: {} }; t.pet.lv = t.pet.lv || {}; t.pet.xp = t.pet.xp || {}; t.pet.own = t.pet.own || [];
    return t; };

  // ======================= NGŨ HÀNH =======================
  const EL = ['kim', 'moc', 'thuy', 'hoa', 'tho'];
  const ELN = { kim: 'Kim', moc: 'Mộc', thuy: 'Thủy', hoa: 'Hỏa', tho: 'Thổ' };
  const ELC = { kim: '#f3dc7a', moc: '#7fdc7a', thuy: '#6cbcff', hoa: '#ff8a5a', tho: '#d8aa72' };
  const KHAC = { kim: 'moc', moc: 'tho', tho: 'thuy', thuy: 'hoa', hoa: 'kim' };   // Kim khắc Mộc, Mộc khắc Thổ, Thổ khắc Thủy, Thủy khắc Hỏa, Hỏa khắc Kim
  const FAC_EL = { truclam: 'kim', phudong: 'kim', thanco: 'moc', xichquy: 'moc', bachthao: 'thuy', thanthi: 'thuy', thanhphu: 'hoa', tranlinh: 'tho', lackiem: 'tho' };
  TB.EL = { list: EL, name: ELN, color: ELC, khac: KHAC, fac: FAC_EL };
  TB.heroEl = () => FAC_EL[A && A.fac ? A.fac() : ''] || 'kim';
  function mobEl(m) {
    if (m._el) return m._el; const D = m.D || {}; if (D.el && ELN[D.el]) return m._el = D.el;
    const n = (D.name || '').toLowerCase();
    let e = /lửa|hỏa|hoả|viêm|xích|đỏ|thiêu/.test(n) ? 'hoa' : /thủy|thuỷ|nước|sông|biển|hải|thuồng|ngao|cá |tôm|cua/.test(n) ? 'thuy'
      : /cây|rừng|độc|rắn|mang|trúc|mộc|ong|nhện|khỉ/.test(n) ? 'moc' : /đá|thổ|đất|núi|lợn|gấu|hang|voi/.test(n) ? 'tho'
      : /sắt|giáp|kim|binh|tướng|đao|kiếm|thương|lính|quân/.test(n) ? 'kim' : null;
    if (!e) { let h = 0; for (const c of String(m.id || n)) h = (h * 31 + c.charCodeAt(0)) | 0; e = EL[Math.abs(h) % 5]; }
    return m._el = e;
  }
  TB.mobEl = mobEl;

  // ======================= DÒNG PHỤ =======================
  // b: giá trị gốc (phần trăm dạng 0,06 = 6%), cap: trần tổng
  const AF = {
    atkP: { n: 'Tấn công', b: 0.06 }, defP: { n: 'Phòng thủ', b: 0.07 }, hpP: { n: 'Sinh lực', b: 0.07 },
    crit: { n: 'Bạo kích', b: 0.035 }, critD: { n: 'Sát thương bạo kích', b: 0.16 }, boss: { n: 'Sát thương lên tinh anh, trùm', b: 0.09 },
    aspd: { n: 'Tốc đánh', b: 0.045 }, mspd: { n: 'Tốc chạy', b: 0.045 }, leech: { n: 'Hút sinh lực', b: 0.015 },
    dodge: { n: 'Né tránh', b: 0.03 }, dr: { n: 'Giảm sát thương nhận', b: 0.035 }, regen: { n: 'Hồi sinh lực mỗi giây', flat: 1 },
    khac: { n: 'Ngũ hành khắc chế', b: 0.1 }, khang: { n: 'Kháng ngũ hành', b: 0.1 }, exp: { n: 'Kinh nghiệm nhận', b: 0.07 }, silver: { n: 'Bạc nhặt được', b: 0.1 }
  };
  TB.AF = AF;
  const POOL = {
    vk: ['atkP', 'crit', 'critD', 'boss', 'aspd', 'leech', 'khac'], nhan: ['crit', 'critD', 'atkP', 'leech', 'boss', 'khac'],
    boi: ['hpP', 'regen', 'crit', 'khang', 'exp', 'dr'], an: ['atkP', 'critD', 'exp', 'boss'], lenh: ['hpP', 'regen', 'exp', 'silver', 'boss'],
    mu: ['defP', 'hpP', 'dodge', 'khang', 'dr'], ao: ['defP', 'hpP', 'dr', 'regen', 'khang'], quan: ['defP', 'hpP', 'dodge', 'dr'],
    giay: ['mspd', 'dodge', 'defP', 'aspd'], choang: ['hpP', 'dr', 'khang', 'regen', 'dodge'], ngua: ['mspd', 'hpP', 'defP', 'silver']
  };
  const affVal = (k, lv, q) => { const a = AF[k]; const m = (0.45 + 0.55 * Math.random()) * (1 + lv / 80) * (1 + 0.12 * q);
    return a.flat ? Math.round((1 + lv * 0.3) * m) : Math.round(a.b * m * 1000) / 1000; };
  // ---- bộ đồ ----
  const SETS = {
    dongson: { n: 'Đông Sơn', d: 'trống đồng', b: { 2: { hpP: 0.08 }, 4: { defP: 0.1 }, 6: { dr: 0.08 } } },
    vanlang: { n: 'Văn Lang', d: 'cung nỏ Lạc tướng', b: { 2: { atkP: 0.06 }, 4: { crit: 0.05 }, 6: { critD: 0.25 } } },
    bachdang: { n: 'Bạch Đằng', d: 'cọc gỗ lim', b: { 2: { mspd: 0.06 }, 4: { dodge: 0.06 }, 6: { aspd: 0.1 } } }
  };
  TB.SETS = SETS;
  // gắn dòng phụ cho món mới (genItem gọi): phẩm 0 → 0 dòng … phẩm 4 → 4 dòng; phẩm Bạc trở lên có thể thuộc bộ
  // ngoại hình (data/ngoai_hinh.js): nón · áo · quần mang mã bộ để hiện lên người
  function lookItem(it, seed) {
    const NH = HK.NH; if (!NH || !NH.SLOT[it.s] || it.v || it.dk) return;
    if (it.s === 'ao' && (it.q | 0) === 0 && (it.lv | 0) <= 1) return;   // áo tân thủ giữ bộ của phái
    if (it.s === 'ao' && seed == null && Math.random() < 0.4) return;     // áo: 40% vẫn là áo bộ môn phái (it.o)
    const c = NH.pick(it.lv, it.q | 0, seed), nm = NH.NAME[c], qn = (A && A.QN && A.QN[it.q | 0]) || '';
    it.v = 'p:' + c; if (nm) it.n = ({ mu: 'Nón ', ao: 'Áo ', quan: 'Quần ' })[it.s] + nm + (qn ? ' ' + qn : '');
  }
  TB.lookItem = lookItem;
  TB.roll = function (it) {
    if (it && !it.x) lookItem(it);
    if (!it || it.x) return it; const q = it.q | 0, P = POOL[it.s] || POOL.ao, n = Math.min(q, P.length), pick = P.slice().sort(() => Math.random() - 0.5).slice(0, n);
    it.x = pick.map(k => [k, affVal(k, it.lv || 1, q)]);
    if (q >= 2 && it.s !== 'vk' && !it.set && Math.random() < (q >= 4 ? 0.7 : 0.35)) { const ks = Object.keys(SETS); it.set = ks[(Math.random() * ks.length) | 0]; }
    return it;
  };

  // ======================= CƯỜNG HOÁ =======================
  const EMAX = 12, RATE = [1, 1, 1, 1, 1, 1, 0.85, 0.75, 0.65, 0.55, 0.45, 0.35];
  const eMul = e => 1 + 0.06 * (e | 0) + 0.04 * Math.max(0, (e | 0) - 6);
  const htCost = it => Math.ceil(((it.e | 0) + 1) * (1 + (it.q | 0) * 0.5));
  const agCost = it => Math.round(((it.lv || 1) * 8 + 20) * ((it.e | 0) + 1));
  // khí linh: vũ khí đang mang lớn lên theo số quái hạ (40, 160, 360… quái cho cấp 1, 2, 3…)
  const klLv = it => it && it.s === 'vk' ? Math.min(10, Math.floor(Math.sqrt((it.k || 0) / 40))) : 0;
  const klNext = l => 40 * (l + 1) * (l + 1);
  TB.klLv = klLv;
  // chỉ số gốc của món (đã nhân cường hoá, khí linh; danh khí lớn theo cấp nhân vật)
  const ATK_VK = 1;
  TB.base = function (it, k) {
    let v = it[k] || 0;
    if (it.dk && k === 'atk') { const s = S(), lv = s ? s.lv : it.lv || 1; v = Math.round((4 + lv * 1.7) * (1 + 4 * 0.55) * ATK_VK * 1.12); }
    return v * (it.vr || 1) * eMul(it.e) * (1 + 0.03 * klLv(it));
  };
  TB.name = it => it.n + (it.e ? ' +' + it.e : '');


  // ======================= KHUNG TRANG BỊ (bản 253 · đợt 1 hệ thống trang bị mới) =======================
  // bậc theo cấp (10 bậc, mỗi bậc 10 cấp) · tên kiếm hiệp · cấp yêu cầu · chỉ số gốc ±12% (it.vr) · hành của món (it.h)
  // dòng ẩn (it.hx) sáng khi mặc đủ món cùng hành: dòng 1 cần 3 món, dòng 2 cần 5 món · it.lk = khoá (không giao dịch)
  const TIERS = [['Mộc Lan', 1], ['Thanh Đồng', 10], ['Hàn Thiết', 20], ['Tinh Cương', 30], ['Huyền Thiết', 40], ['Bích Ngọc', 50], ['Tử Kim', 60], ['Xích Viêm', 70], ['Thiên Tằm', 80], ['Long Lân', 90]];
  const tierOf = lv => Math.max(0, Math.min(9, Math.floor((lv || 1) / 10)));
  const WEAP = { lackiem: 'Kiếm', thanhphu: 'Đao', xichquy: 'Song Đao', phudong: 'Côn', truclam: 'Trượng', thanthi: 'Phán Quan Bút', tranlinh: 'Phán Quan Bút', bachthao: 'Phiến', thanco: 'Phi Tiêu' };
  const WORD = { mu: t => t >= 5 ? 'Khôi' : 'Quan', ao: t => t >= 3 ? 'Giáp' : 'Bào', quan: () => 'Hộ Thối', giay: () => 'Ngoa', boi: () => 'Bội', nhan: () => 'Giới Chỉ', choang: () => 'Phi Phong', lenh: () => 'Lệnh', an: t => t >= 6 ? 'Chân Kinh' : 'Bí Lục', ngua: () => 'Yên' };
  const LEG = { 'Kiếm': ['Thuận Thiên Kiếm', 'Long Tuyền Kiếm'], 'Đao': ['Đông A Phá Quân Đao'], 'Song Đao': ['Bạch Đằng Song Nhận'], 'Côn': ['Phù Đổng Thiết Trượng'], 'Trượng': ['Phù Đổng Thiết Trượng'],
    'Phán Quan Bút': ['Lạc Thư Thần Bút'], 'Phiến': ['Mê Linh Phượng Vũ Phiến'], 'Phi Tiêu': ['Kim Quy Trảo Tiêu'],
    mu: ['Hùng Vương Kim Khôi'], ao: ['Kim Quy Hộ Thể Giáp'], quan: ['Tản Viên Hộ Thối'], giay: ['Truy Phong Ngoa'], boi: ['Mỵ Châu Ngọc Bội'], nhan: ['Sơn Tinh Hồn Giới'],
    choang: ['Lạc Long Vân Phi Phong'], lenh: ['Hội Thề Lũng Nhai Lệnh'], an: ['Binh Thư Yếu Lược'], ngua: ['Thiết Mã Kim Yên'] };
  const HN = [3, 5];   // số món cùng hành cần để sáng dòng ẩn 1, 2
  const HXN = [0, 0, 1, 1, 2];   // số dòng ẩn theo phẩm
  const QNM = ['Tân Thủ', 'Đồng', 'Bạc', 'Lạc Hồng', 'Truyền Thuyết'];
  const hashOf = s => { let h = 0; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) | 0; return Math.abs(h); };
  const AUTO = /\s(·\s)?(Tân Thủ|Đồng|Bạc|Lạc Hồng|Truyền Thuyết)$/;   // tên do máy đặt (đồ có tên riêng thì giữ)
  TB.TIERS = TIERS; TB.tierOf = tierOf;
  TB.reqOf = it => it && !it.dk ? TIERS[tierOf(it.lv)][1] : 1;
  TB.canWear = it => { const s = S(); return !s || (s.lv || 1) >= TB.reqOf(it); };
  function weapWord(it) { return WEAP[it.f || (A && A.fac ? A.fac() : '')] || 'Kiếm'; }
  TB.autoName = function (it) {
    const t = tierOf(it.lv), w = it.s === 'vk' ? weapWord(it) : (WORD[it.s] || WORD.ao)(t), q = it.q | 0;
    if (q >= 4) { const L = LEG[it.s === 'vk' ? w : it.s] || [TIERS[t][0] + ' ' + w]; return L[hashOf(it.id || it.n) % L.length]; }
    return TIERS[t][0] + ' ' + w + ' · ' + QNM[q];
  };
  // gắn khung cho món: mig = true khi chuyển đồ cũ (giữ chỉ số như cũ, hành theo mã món)
  TB.frame = function (it, mig) {
    if (!it || it.fv) return it; const q = it.q | 0;
    if (!it.h) it.h = EL[mig ? hashOf(it.id || it.n) % 5 : (Math.random() * 5) | 0];
    if (it.vr == null) it.vr = mig || it.dk ? 1 : Math.round((0.88 + Math.random() * 0.24) * 1000) / 1000;
    if (it.dk) { it.hx = []; it.lk = 1; }
    if (!it.hx) { const P0 = POOL[it.s] || POOL.ao, P1 = P0.filter(k => !(it.x || []).some(([a]) => a === k)), P = P1.length >= (HXN[q] || 0) ? P1 : P0, n = Math.min(HXN[q] || 0, P.length);
      const pick = mig ? P.slice(0, n) : P.slice().sort(() => Math.random() - 0.5).slice(0, n); it.hx = pick.map(k => [k, affVal(k, it.lv || 1, q)]); }
    if (!it.dk && (!it.n || AUTO.test(it.n) || it.n === 'Binh khí' || mig === 'all')) it.n = TB.autoName(it);
    it.fv = 1; return it;
  };
  TB.migrate6 = function (s) { for (const it of [...Object.values(s.equip || {}), ...(s.bag || [])]) if (it) TB.frame(it, true); };
  const goodOf = it => Math.round(Math.max(0, Math.min(1, ((it.vr || 1) - 0.88) / 0.24)) * 100);
  // số món đang mặc theo hành
  function elCount(s) { const c = {}; for (const k in (s.equip || {})) { const o = s.equip[k]; if (o && o.h) c[o.h] = (c[o.h] || 0) + 1; } return c; }
  TB.elCount = () => { const s = S(); return s ? elCount(s) : {}; };

  // ======================= TỔNG CHỈ SỐ PHỤ =======================
  let cache = null, cacheT = 0;
  TB.dirty = () => { cache = null; };
  function addTo(o, k, v) { o[k] = (o[k] || 0) + v; }
  function calcExtra(s) {
    const o = {}, eq = s.equip || {}, cnt = {}, ec = elCount(s);
    for (const k in eq) { const it = eq[k]; if (!it) continue;
      for (const [a, v] of (it.x || [])) addTo(o, a, v);
      (it.hx || []).forEach(([a, v], i) => { if (it.h && (ec[it.h] || 0) >= HN[i]) addTo(o, a, v); });   // dòng ẩn: đủ món cùng hành
      if (it.set) cnt[it.set] = (cnt[it.set] || 0) + 1;
      if (it.dk && DK[it.dk] && DK[it.dk].x) for (const a in DK[it.dk].x) addTo(o, a, DK[it.dk].x[a]);
    }
    for (const id in cnt) { const B = SETS[id] && SETS[id].b; if (!B) continue; for (const n in B) if (cnt[id] >= +n) for (const a in B[n]) addTo(o, a, B[n][a]); }
    // mật tịch chung
    const t = s.tb || {};
    for (const id in (t.mt || {})) { const M = MT[id], l = t.mt[id] | 0; if (M && M.x && l) for (const a in M.x) addTo(o, a, M.x[a] * l); }
    // thú cưỡi đang chọn
    const mx = mountStats(s); for (const a in mx) addTo(o, a, mx[a]);
    // thú nuôi đang theo
    const pp = petPassive(s); for (const a in pp) addTo(o, a, pp[a]);
    return o;
  }
  TB.extra = function (s) {
    s = s || S(); if (!s) return {};
    if (!cache || now() - cacheT > 400 || cache.s !== s) { cache = { s, o: calcExtra(s) }; cacheT = now(); }
    const o = Object.assign({}, cache.o);
    // hiệu ứng tạm của danh khí (cờ lau, trượng tre…)
    if (DYN.aspdT > now()) addTo(o, 'aspd', DYN.aspd);
    const w = s.equip && s.equip.vk; if (w && w.dk === 'tredatrach' && DYN.maxHp && s.hp < DYN.maxHp * 0.5) addTo(o, 'atkP', 0.25);
    return o;
  };
  const DYN = { aspd: 0, aspdT: 0, hits: 0, shield: 0, shieldCd: 0, maxHp: 0 };

  // ======================= BINH KHÍ DANH TIẾNG =======================
  // mỗi chương một món (thưởng hoàn thành chương, nhận bù nếu đã qua); phẩm Truyền Thuyết, lớn theo cấp nhân vật
  const CH = [null, 'vanlang', 'coloa', 'melinh', 'datrach', 'bachdang', 'hoalu', 'thanglong', 'vankiep', 'lamson', 'hoian', 'doban', 'linhnam'];
  const DK = {
    riudong: { n: 'Rìu Đồng Đông Sơn', ch: 1, f: 'thanhphu', x: { defP: 0.05 }, d: '12% đòn đánh nổi Trống Đồng: thêm 60% sát thương và choáng 0,6 giây.' },
    nothan: { n: 'Nỏ Thần Kim Quy', ch: 2, f: 'thanco', x: { crit: 0.05 }, d: 'Mỗi đòn thứ năm bắn Tên Thần: 120% sát thương lên tối đa 4 quái quanh mục tiêu.' },
    kiemmelinh: { n: 'Kiếm Mê Linh', ch: 3, f: 'lackiem', x: { atkP: 0.06 }, d: 'Hạ một quái hồi 4% sinh lực.' },
    tredatrach: { n: 'Trượng Tre Dạ Trạch', ch: 4, f: 'truclam', x: { dodge: 0.05 }, d: 'Sinh lực dưới 50%: tấn công +25% (đánh du kích trong đầm lầy).' },
    daongovuong: { n: 'Đao Tiền Ngô Vương', ch: 5, f: 'thanhphu', x: { boss: 0.3 }, d: 'Bạo kích lên tinh anh, trùm gây thêm 50% sát thương.' },
    colau: { n: 'Gậy Cờ Lau', ch: 6, f: 'phudong', x: { mspd: 0.05 }, d: 'Hạ một quái: tốc đánh +4% trong 6 giây, cộng dồn 5 lần.' },
    butdoido: { n: 'Bút Chiếu Dời Đô', ch: 7, f: 'thanthi', x: { critD: 0.2 }, d: 'Đòn bạo kích hồi 2% sinh lực.' },
    kiemtietche: { n: 'Kiếm Quốc Công Tiết Chế', ch: 8, f: 'lackiem', x: { atkP: 0.08 }, d: '12% đòn đánh tung Sát Thát: 80% sát thương lên mọi quái quanh mục tiêu.' },
    thuanthien: { n: 'Gươm Thuận Thiên', ch: 9, f: 'lackiem', x: { hpP: 0.08 }, d: 'Sinh lực dưới 30%: hiện khiên bằng 25% sinh lực tối đa (40 giây một lần).' },
    quatphohoi: { n: 'Quạt Lụa Phố Hội', ch: 10, f: 'bachthao', x: { dodge: 0.08 }, d: 'Né được đòn thì hồi 2% sinh lực.' },
    daodoban: { n: 'Đại Đao Đồ Bàn', ch: 11, f: 'thanhphu', x: { critD: 0.15 }, d: '15% đòn đánh gây thiêu đốt: 30% sát thương mỗi giây trong 3 giây.' },
    dinhba: { n: 'Đinh Ba Long Quân', ch: 12, f: 'truclam', x: { khac: 0.2 }, d: '10% đòn đánh gọi sóng nước: 150% sát thương lên mọi quái quanh mục tiêu.' }
  };
  TB.DK = DK;
  function makeDK(id) {
    const D = DK[id], s = S(); if (!D || !A) return null;
    const it = A.genItem('vk', s ? s.lv : 1, 4); it.dk = id; it.n = D.n; it.f = D.f; it.x = []; it.hx = []; it.lk = 1; it.vr = 1; delete it.set;
    return it;
  }
  TB.makeDK = makeDK;
  function chDone(n) { const TG = HK.THEGIOI, id = CH[n]; return !!(TG && TG.chapterDone && id && TG.chapterDone(id)); }
  TB.chDone = chDone;
  function give(it, what) {
    const s = S(); if (!s || !it) return false;
    if ((s.bag || []).length >= (A ? A.BAG_MAX : 125)) { const t = T(); (t.pend = t.pend || []).push(it); log(what + ' đang chờ — túi đầy, dọn túi để nhận.', 'q'); return false; }
    s.bag.push(it); return true;
  }

  // ======================= MẬT TỊCH =======================
  // x: cộng mỗi tầng · cách nhận: ch (hoàn thành chương) hoặc lv (cấp, mật tịch phái)
  const MT = {
    colau: { n: 'Cờ Lau Tập Trận', ch: 6, x: { mspd: 0.015 }, d: 'Phép tập trận cờ lau của trẻ chăn trâu Hoa Lư.' },
    namquoc: { n: 'Nam Quốc Sơn Hà', ch: 7, x: { dr: 0.012 }, d: 'Sông núi nước Nam vua Nam ở — vững như núi.' },
    binhthu: { n: 'Binh Thư Yếu Lược', ch: 8, x: { boss: 0.03 }, d: 'Phép dụng binh của Quốc Công Tiết Chế.' },
    hichtuong: { n: 'Hịch Tướng Sĩ', ch: 8, bot: 0.05, d: 'Lời hịch khích lệ tướng sĩ: hào kiệt đi cùng mạnh thêm.' },
    binhngo: { n: 'Bình Ngô Sách', ch: 9, x: { crit: 0.012 }, d: 'Sách lược đánh giặc dâng lên chủ tướng Lam Sơn.' },
    chichquai: { n: 'Lĩnh Nam Chích Quái', ch: 12, x: { exp: 0.02 }, d: 'Chép chuyện thần tiên, quái lạ đất Lĩnh Nam.' }
  };
  const MT_LV = [10, 30, 50];   // mật tịch phái: mở ở cấp 10, 30, 50 (sư phụ truyền)
  function facMT() {
    const g = G(); if (!g || !g.skills) return [];
    const at = g.skills.filter(s => s && s.kind === 'atk' && !s.basic).sort((a, b) => (a.learn || 0) - (b.learn || 0));
    if (!at.length) return [];
    const pick = [at[Math.min(at.length - 1, 1)], at[Math.floor(at.length / 2)], at[at.length - 1]].filter((s, i, a) => s && a.indexOf(s) === i);
    return pick.map((s, i) => ({ id: 'sk_' + s.id, sk: s.id, n: 'Bí Truyền · ' + s.name, lv: MT_LV[i], d: 'Chiêu ' + s.name + ': sát thương +5% mỗi tầng.' }));
  }
  const mtAll = () => Object.keys(MT).map(id => Object.assign({ id }, MT[id])).concat(facMT());
  const mtHas = (t, M, s) => M.ch ? chDone(M.ch) : (s.lv || 1) >= M.lv;
  const mtNeed = l => Math.round(20 * Math.pow(l + 1, 1.7));
  TB.MT = MT;
  // hệ số sát thương theo ngũ hành, tinh anh, mật tịch chiêu (game.js nhân vào sát thương của nhân vật / thú nuôi)
  TB.dmgMul = function (m, s, st, src) {
    let k = 1; const he = st.el || TB.heroEl(), me = mobEl(m);
    if (KHAC[he] === me) { k *= 1.2 + (st.khac || 0); if (A && !(m._khT > now())) { m._khT = now() + 4000; A.float(m, 'Khắc ' + ELN[me], ELC[he]); } }
    if (m.D && (m.D.elite || m.D.boss)) k *= 1 + (st.boss || 0);
    const t = T(); if (s && t && t.mt['sk_' + s.id]) k *= 1 + 0.05 * t.mt['sk_' + s.id];
    return k;
  };
  TB.botMul = () => { const t = T(); return t ? 1 + (MT.hichtuong.bot * (t.mt.hichtuong | 0)) : 1; };

  // ======================= ĐÒN ĐÁNH / HẠ QUÁI / BỊ ĐÁNH =======================
  // bản 346 (chủ dự án 12/11): không còn hiện chữ + số sát thương thêm của trang bị (Trống Đồng, Tên Thần, Ngô Vương, Sát Thát, Thiêu đốt, Sóng Long Quân); sát thương vẫn tính
  function extra(m, k, label, color) { if (!m.alive || !A || m.guard) return; const v = Math.max(1, Math.round(k)); m.hp -= v; if (m.hp <= 0) A.kill(m); }
  function aoe(m, r, mult, label, color, base) { if (!A) return; const ms = A.targets(m.x, m.z, r); let i = 0; for (const o of ms) { if (i++ > 7) break; extra(o, base * mult, o === m ? label : '', color); } }
  TB.onHit = function (src, m, dmg, crit, s) {
    if (!A || src.pet || !m) return; const s0 = S(), w = s0 && s0.equip && s0.equip.vk; if (!w || !w.dk) return;
    const st = A.stats0(), base = st.atk, id = w.dk;
    if (id === 'riudong' && Math.random() < 0.12) { HK.later(() => { extra(m, dmg * 0.6, 'Trống Đồng', '#f3c060'); if (m.alive) m.stun = now() + 600; }, 120); }
    else if (id === 'nothan') { if (++DYN.hits % 5 === 0) HK.later(() => { aoe(m, 260, 1.2, 'Tên Thần', '#ffe08a', base); try { HK.fx.shock(m.x, m.z, { r: 280, color: 0xffe08a, color2: 0x6a4a10, w: 0.06 }); } catch (e) {} }, 140); }
    else if (id === 'daongovuong' && crit && m.D && (m.D.elite || m.D.boss)) HK.later(() => extra(m, dmg * 0.5, 'Ngô Vương', '#ffb070'), 120);
    else if (id === 'butdoido' && crit) A.heal(0.02);
    else if (id === 'kiemtietche' && Math.random() < 0.12) HK.later(() => { aoe(m, 220, 0.8, 'Sát Thát', '#ff7a5a', base); try { HK.fx.shock(m.x, m.z, { r: 240, color: 0xff7a5a, color2: 0x501010, w: 0.07 }); } catch (e) {} }, 140);
    else if (id === 'daodoban' && Math.random() < 0.15 && !(m._burnT > now())) { m._burnT = now() + 3000; for (let i = 1; i <= 3; i++) HK.later(() => extra(m, base * 0.3, i === 1 ? 'Thiêu đốt' : '', '#ff8a4a'), i * 1000); }
    else if (id === 'dinhba' && Math.random() < 0.1) HK.later(() => { aoe(m, 300, 1.5, 'Sóng Long Quân', '#7ad0ff', base); try { HK.fx.shock(m.x, m.z, { r: 320, color: 0x7ad0ff, color2: 0x103060, w: 0.08 }); } catch (e) {} }, 150);
  };
  TB.onKill = function (m) {
    const s = S(), t = T(); if (!s || !t) return; const D = m.D || {}, el = D.elite || D.boss;
    // Huyền Tinh (đá cường hoá)
    const p = el ? 0.65 : 0.09; if (Math.random() < p) { const n = el ? 1 + ((Math.random() * (D.boss ? 4 : 3)) | 0) : 1; t.ht += n; if (A) A.float(m, '+' + n + ' Huyền Tinh', '#9fe0ff', 110); }
    // khí linh của vũ khí đang mang
    const w = s.equip && s.equip.vk; if (w) { const l0 = klLv(w); w.k = (w.k || 0) + 1; if (klLv(w) > l0) { log('Khí linh ' + w.n + ' lên cấp ' + klLv(w) + ' — vũ khí mạnh thêm 3%.'); TB.dirty(); } }
    if (w && w.dk === 'kiemmelinh') A && A.heal(0.04);
    if (w && w.dk === 'colau') { DYN.aspd = Math.min(0.2, (DYN.aspdT > now() ? DYN.aspd : 0) + 0.04); DYN.aspdT = now() + 6000; }
    // mật tịch đang luyện
    if (t.mc) { const M = mtAll().find(x => x.id === t.mc); const l = t.mt[t.mc] | 0;
      if (M && l < 10) { t.mp += el ? 5 : 1; const need = mtNeed(l); if (t.mp >= need) { t.mp -= need; t.mt[t.mc] = l + 1; TB.dirty(); log('Mật tịch ' + M.n + ' lên tầng ' + (l + 1) + '.', 'lv'); if (l + 1 >= 10) { log('Đã luyện xong ' + M.n + ' — chọn cuốn khác để luyện tiếp.', 'q'); t.mc = null; t.mp = 0; } draw(); } } }
    // thú nuôi lên cấp
    petGain(el ? 6 : 1);
    // thú nuôi rơi (Hổ Con từ hổ tinh anh)
    if (el && /hổ/i.test(D.name || '') && !t.pet.own.includes('hocon') && Math.random() < 0.06) { t.pet.own.push('hocon'); log('Nhặt được thú nuôi Hổ Con! Mở bảng Kỳ Trân · Thú nuôi để cho đi theo.', 'lv'); toast('Nhận thú nuôi Hổ Con'); }
    if (dlg && !dlg.hidden) draw();
  };
  // nhân vật bị đánh: né, khắc hành, giảm sát thương, khiên — trả 0 nếu né được
  TB.take = function (m, dmg, st) {
    if (!A) return dmg;
    if (Math.random() < (st.dodge || 0)) { A.floatHero('Né', '#cfe8ff'); const w = (S() || {}).equip; if (w && w.vk && w.vk.dk === 'quatphohoi') A.heal(0.02); return 0; }
    let d = dmg; const me = m ? mobEl(m) : null, he = st.el || TB.heroEl();
    if (me && KHAC[me] === he) d *= Math.max(0.85, 1.15 - (st.khang || 0)); else if (me) d *= 1 - Math.min(0.3, (st.khang || 0) * 0.5);
    d *= 1 - (st.dr || 0);
    const s = S(), w = s && s.equip && s.equip.vk;
    if (w && w.dk === 'thuanthien' && s.hp - d < st.maxHp * 0.3 && DYN.shieldCd < now()) { DYN.shield = st.maxHp * 0.25; DYN.shieldCd = now() + 40000; A.floatHero('Khiên Thuận Thiên', '#ffe08a'); try { HK.fx.shock(A.hero.x, A.hero.z, { r: 160, color: 0xffe08a, color2: 0x806010, w: 0.08 }); } catch (e) {} }
    if (DYN.shield > 0) { const ab = Math.min(DYN.shield, d); DYN.shield -= ab; d -= ab; if (d <= 0) return 0; }
    return Math.max(1, Math.round(d));
  };

  // ======================= THÚ CƯỠI CÓ CHỈ SỐ =======================
  // con đang chọn (t.cur của hệ thú cưỡi) cộng chỉ số theo loài + phẩm + cấp thuần dưỡng (cưỡi càng lâu càng lên)
  const MKIND = id => /^voi|bachtuong/.test(id) ? 'voi' : /ho$/.test(id) ? 'ho' : id === 'trau' ? 'trau' : 'ngua';
  const MSTAT = { ngua: { hpP: 0.02, defP: 0.02 }, voi: { dr: 0.015, defP: 0.025 }, ho: { crit: 0.015, atkP: 0.02 }, trau: { silver: 0.05, hpP: 0.025 } };
  const MKN = { ngua: 'Ngựa', voi: 'Voi', ho: 'Hổ', trau: 'Trâu' };
  const MQ = [1, 1.5, 2.2, 3, 4];
  const mxNeed = l => Math.round(120 * Math.pow(l + 1, 1.5));
  const mxLv = v => { let l = 0, s = 0; while (l < 10 && v >= s + mxNeed(l)) { s += mxNeed(l); l++; } return l; };
  function mountStats(s) {
    const tc = s.tc, M = tc && tc.cur && (HK.MOUNTS || []).find(x => x.id === tc.cur); if (!M || !tc.own || !tc.own.includes(M.id)) return {};
    const l = mxLv(((s.tb || {}).mx || {})[M.id] || 0), base = MSTAT[MKIND(M.id)], o = {};
    for (const a in base) o[a] = base[a] * MQ[M.q || 0] * (1 + 0.1 * l);
    return o;
  }
  // giá đổi các con chưa có cách nhận (theo phẩm)
  const MPRICE = { 2: [120, 8000], 3: [300, 25000], 4: [700, 70000] };
  // thưởng chương cho các con trước đây "chưa mở" (hệ thú cưỡi tự trao khi xong chương)
  const MCH = { voingoc: 2, manhho: 4, voichien: 6, kimgiap: 8, voikim: 9, voimenlam: 10, voihuyen: 11, nguasat: 12 };
  function patchMounts() { for (const M of (HK.MOUNTS || [])) if (MCH[M.id] && !M.ch) M.ch = MCH[M.id]; }

  // ======================= THÚ NUÔI =======================
  // tạm dùng mô hình thú có sẵn (thu nhỏ); mẫu riêng (Rùa Vàng, Gà Chín Cựa, Chim Lạc…) thêm khi có .glb
  const PETS = [
    { id: 'chovang', n: 'Chó Vàng', model: 'mob/chohoang@c88458', sc: 40, ch: 2, atk: 0.28, cd: 1300, x: { defP: 0.04 }, d: 'Chó giữ nhà làng Cổ Loa, trung thành, cắn quấn chân giặc.' },
    { id: 'huousao', n: 'Hươu Sao', model: 'mob/hoang@806048', sc: 38, ch: 4, atk: 0, heal: 0.015, cd: 4000, x: { regen: 6 }, d: 'Hươu sao đầm Dạ Trạch, không đánh mà hồi sinh lực cho chủ.' },
    { id: 'khivang', n: 'Khỉ Vàng', model: 'mob/khi', sc: 42, ch: 6, atk: 0.2, cd: 1100, x: { silver: 0.12 }, d: 'Khỉ núi Hoa Lư lanh lợi, nhặt thêm bạc.' },
    { id: 'hocon', n: 'Hổ Con', model: 'q008@e0a050', sc: 36, drop: 'Hổ tinh anh (6%)', atk: 0.4, cd: 1500, x: { crit: 0.03 }, d: 'Hổ con mồ côi theo người cứu nó, vồ mạnh.' },
    { id: 'bachhocon', n: 'Bạch Hổ Con', model: 'q008@c0b0a0', sc: 36, ch: 10, atk: 0.5, cd: 1400, x: { crit: 0.04, critD: 0.1 }, d: 'Hổ trắng nhỏ — điềm lành, trăm năm có một.' }
  ];
  TB.PETS = PETS;
  const PBY = Object.fromEntries(PETS.map(p => [p.id, p]));
  const pNeed = l => Math.round(30 * Math.pow(l, 1.6));
  const pLv = (t, id) => Math.max(1, t.pet.lv[id] || 1);
  function petPassive(s) {
    const t = s.tb, p = t && t.pet && t.pet.cur && PBY[t.pet.cur]; if (!p || !t.pet.own.includes(p.id)) return {};
    const l = pLv(t, p.id), o = {}; for (const a in p.x) o[a] = p.x[a] * (1 + 0.05 * (l - 1)); return o;
  }
  function petGain(n) {
    const t = T(); if (!t || !t.pet.cur) return; const id = t.pet.cur, l = pLv(t, id); if (l >= 30) return;
    t.pet.xp[id] = (t.pet.xp[id] || 0) + n;
    if (t.pet.xp[id] >= pNeed(l)) { t.pet.xp[id] -= pNeed(l); t.pet.lv[id] = l + 1; TB.dirty(); log(PBY[id].n + ' lên cấp ' + (l + 1) + '.', 'lv'); }
  }
  // ---- thú nuôi trong cảnh: đi theo sau lưng, đánh mục tiêu của chủ ----
  const PA = { id: null, a: null, x: 0, z: 0, theta: 0, cd: 0, busy: 0, load: null };
  async function petModel(p) {
    const VL = HK.VL; const d = await VL.loadModel(p.model);
    const a = new VL.Actor(d, { scale: VL.S * p.sc / 60 });
    a.mesh && (a.mesh.castShadow = true); return a;
  }
  function petDrop() { if (PA.a) { try { PA.a.remove(); } catch (e) {} } PA.a = null; PA.id = null; }
  function petTick(dt) {
    const g = G(), s = S(), t = s && s.tb, h = g && g.hero; if (!g || !g.started || !h || !h.model || !A) { if (PA.a && !(g && g.started)) petDrop(); return; }
    const want = t && t.pet && t.pet.cur && t.pet.own.includes(t.pet.cur) ? t.pet.cur : null;
    if (want !== PA.id) { petDrop(); PA.id = want; if (want && !PA.load) { const p = PBY[want]; PA.load = petModel(p).then(a => { PA.load = null; if (PA.id !== want) { a.remove && a.remove(); return; } PA.a = a; HK.R.scene.add(a.root); PA.x = h.x - 80; PA.z = h.z - 80; a.play('idle', true); }).catch(e => { PA.load = null; console.warn('thu_nuoi', e); }); } return; }
    const a = PA.a; if (!a) return; const p = PBY[PA.id], WD = HK.world;
    if (a.root.parent !== HK.R.scene) HK.R.scene.add(a.root);
    const tg = g.target && g.target.alive && Math.hypot(g.target.x - h.x, g.target.z - h.z) < 900 && p.atk ? g.target : null;
    let tx, tz, near;
    if (tg) { tx = tg.x; tz = tg.z; near = (tg.rad || 40) + 70; } else { const bk = h.theta + Math.PI + 0.7; tx = h.x + Math.sin(bk) * 110; tz = h.z + Math.cos(bk) * 110; near = 40; }
    const dx = tx - PA.x, dz = tz - PA.z, d = Math.hypot(dx, dz);
    if (d > 1800) { PA.x = h.x - 60; PA.z = h.z - 60; }
    else if (d > near && !(PA.busy > now())) { const sp = Math.min(d - near, (d > 400 ? 0.62 : 0.4) * dt); PA.x += dx / d * sp; PA.z += dz / d * sp; PA.theta = Math.atan2(dx, dz); a.face(PA.theta); a.play('run', true); }
    else if (!(PA.busy > now())) {
      if (tg && now() > PA.cd) { PA.cd = now() + p.cd; PA.theta = Math.atan2(tg.x - PA.x, tg.z - PA.z); a.face(PA.theta); a.play('atk', false); PA.busy = now() + 500;
        const k = p.atk * (1 + 0.04 * (pLv(T(), p.id) - 1)); HK.later(() => { if (tg.alive && A) A.petHit(tg, k); }, 260); }
      else a.play('idle', true);
    }
    if (p.heal && now() > PA.cd) { PA.cd = now() + p.cd; const st = A.stats0(); if (s.hp < st.maxHp) { A.heal(p.heal * (1 + 0.05 * (pLv(t, p.id) - 1))); try { HK.fx.glitter(PA.x, WD.height(PA.x, PA.z) + 60, PA.z, { color: 0x9fffa0, n: 6, r0: 60, life: 900, size: 26 }); } catch (e) {} } }
    a.update(dt); a.root.position.set(PA.x, WD.height(PA.x, PA.z), PA.z);
  }

  // ======================= THƯỞNG CHƯƠNG (danh khí, thú nuôi) =======================
  function rewards(live) {
    const t = T(), s = S(); if (!t || !s || !A) return;
    for (const id in DK) { const D = DK[id]; if (!t.dk.includes(id) && chDone(D.ch)) { const it = makeDK(id); if (!it) continue; t.dk.push(id); give(it, D.n);
      log('Phần thưởng Chương ' + D.ch + ': binh khí danh tiếng ' + D.n + ' — ' + D.d, 'lv');
      if (live) setTimeout(() => { const h = HK.hud; if (h && h.reward) h.reward({ items: [{ k: 'gear', n: 1, name: D.n, q: 4, html: A.icoOf ? A.icoOf(it) : null }], desc: 'Binh khí danh tiếng · ' + D.d }); else if (h && h.banner) h.banner('Binh khí danh tiếng · ' + D.n, D.d, 5200); }, 12000); } }
    for (const p of PETS) if (p.ch && !t.pet.own.includes(p.id) && chDone(p.ch)) { t.pet.own.push(p.id); if (!t.pet.cur) t.pet.cur = p.id; log('Phần thưởng Chương ' + p.ch + ': thú nuôi ' + p.n + '. Mở bảng Kỳ Trân · Thú nuôi để đổi con đi theo.', 'lv'); }
    for (const M of mtAll()) if (M.ch && !(M.id in t.mt) && chDone(M.ch)) { t.mt[M.id] = 0; log('Nhận mật tịch ' + M.n + ' — mở bảng Kỳ Trân · Mật tịch để luyện.', 'lv'); }
    if (t.pend && t.pend.length) { while (t.pend.length && s.bag.length < A.BAG_MAX) s.bag.push(t.pend.shift()); }
    TB.dirty();
  }
  TB.rewards = rewards;

  // ======================= BẢNG CHI TIẾT MÓN ĐỒ =======================
  TB.pop = function (pop, it, cur, worn) {
    const mk = HK.mk, add = (cls, html) => { const d = mk('div', 'ln tbl ' + (cls || '')); d.innerHTML = html; pop.appendChild(d); return d; };
    const h4 = pop.querySelector('h4'); if (h4 && it.e) h4.textContent = TB.name(it);
    { const s = S(), rq = TB.reqOf(it), ok = !s || s.lv >= rq, t = tierOf(it.lv), ec = s ? elCount(s) : {};
      add('tbr', '<span>Bậc ' + (t + 1) + ' · ' + TIERS[t][0] + '</span><em class="' + (ok ? '' : 'bad') + '">Yêu cầu cấp ' + rq + (ok ? '' : ' (chưa đủ)') + '</em>');
      if (it.h) add('tbh', '<span>Hành <b style="color:' + ELC[it.h] + '">' + ELN[it.h] + '</b></span>' + (it.dk ? '' : '<em>Độ tốt ' + goodOf(it) + '%</em>'));
      if (it.lk) add('tbl2', '<small>Khoá: không giao dịch được ở Chợ Gian Hàng</small>');
      if ((it.hx || []).length) { const n = worn ? (ec[it.h] || 0) : (ec[it.h] || 0) - (cur && cur.h === it.h ? 1 : 0) + 1;
        add('tbhx', '<b>Dòng ẩn · ' + ELN[it.h] + '</b>' + it.hx.map(([a, v], i) => '<small class="' + (n >= HN[i] ? 'on' : '') + '">' + (AF[a] ? AF[a].n : a) + ' +' + (AF[a] && AF[a].flat ? v : pc(v)) + ' — mặc ' + HN[i] + ' món hành ' + ELN[it.h] + ' (' + Math.min(n, HN[i]) + '/' + HN[i] + ')</small>').join('')); } }
    if (it.e || klLv(it)) add('tbe', (it.e ? '<span>Cường hoá +' + it.e + '</span><em>chỉ số gốc ×' + eMul(it.e).toFixed(2).replace('.', ',') + '</em>' : '') + (klLv(it) ? '<span>Khí linh cấp ' + klLv(it) + '</span>' : ''));
    if (it.v && HK.NH) { const c = it.v.slice(2), nm = it.v[0] === 'p' ? HK.NH.NAME[c] : null; if (nm && it.s === 'ao') add('tbv', '<span>Ngoại hình: trọn bộ ' + nm + '</span><em>mặc vào đổi cả nón, áo, quần</em>'); }   // bản 243: chỉ áo đổi hình (trọn bộ)
    if (it.s === 'vk') { const l = klLv(it); add('tbk', '<small>Khí linh: ' + fmt(it.k || 0) + ' / ' + fmt(klNext(l)) + ' quái' + (l >= 10 ? ' (tối đa)' : '') + '</small>'); }
    if (it.dk && DK[it.dk]) { const D = DK[it.dk]; add('tbdk', '<b>Danh khí · Chương ' + D.ch + '</b><small>' + D.d + '</small>');
      for (const a in D.x) add('tbx', '<span>' + AF[a].n + '</span><em>+' + (AF[a].flat ? D.x[a] : pc(D.x[a])) + '</em>'); }
    for (const [a, v] of (it.x || [])) if (AF[a]) add('tbx', '<span>' + AF[a].n + '</span><em>+' + (AF[a].flat ? v : pc(v)) + '</em>');
    if (it.set && SETS[it.set]) { const s = S(), n = s ? Object.values(s.equip || {}).filter(o => o && o.set === it.set).length : 0, B = SETS[it.set];
      add('tbs', '<b>Bộ ' + B.n + ' (' + n + '/6)</b>' + Object.keys(B.b).map(k => '<small class="' + (n >= +k ? 'on' : '') + '">' + k + ' món: ' + Object.keys(B.b[k]).map(a => AF[a].n + ' +' + pc(B.b[k][a])).join(', ') + '</small>').join('')); }
    if (!worn && cur && (cur.x || []).length + (it.x || []).length) {
      const sum = o => { const r = {}; for (const [a, v] of (o.x || [])) r[a] = (r[a] || 0) + v; return r; }, A1 = sum(it), A0 = sum(cur), ks = new Set([...Object.keys(A1), ...Object.keys(A0)]), out = [];
      for (const a of ks) { const d = (A1[a] || 0) - (A0[a] || 0); if (Math.abs(d) > 1e-6 && AF[a]) out.push('<i class="' + (d > 0 ? 'up' : 'dn') + '">' + AF[a].n + ' ' + (d > 0 ? '▲' : '▼') + (AF[a].flat ? Math.abs(d) : pc(Math.abs(d))) + '</i>'); }
      if (out.length) add('tbc', '<small>So với món đang mang:</small>' + out.join(''));
    }
  };

  // ======================= BẢNG KỲ TRÂN =======================
  const css = document.createElement('style'); css.textContent = [
    '.iPop .tbr em.bad{color:#ff7a6a}.iPop .tbhx small{display:block;opacity:.55}.iPop .tbhx small.on{opacity:1;color:#9fe8a0}.iPop .tbhx b{color:#e8d7a8}',
    '.qc4{color:#ffb84a}.u-cell.nolv .u-ico{filter:grayscale(.7) brightness(.7)}.u-cell.nolv em{color:#ff7a6a!important}',
    '#ktDlg{position:fixed;z-index:31;left:50%;top:50%;transform:translate(-50%,-50%);width:min(600px,calc(100% - 20px));max-height:calc(100% - 20px);overflow:auto;padding:18px 16px;display:flex;flex-direction:column;gap:10px;color:var(--paper)}',
    '#ktDlg h3{margin:0;font-family:var(--f-disp);font-size:20px;color:var(--gold2)}',
    '#ktDlg .note{margin:0;font-size:13px;color:var(--muted)}',
    '#ktTabs{display:flex;gap:4px;flex-wrap:wrap}#ktTabs button{flex:1;min-width:84px;padding:6px 4px;border-radius:7px;border:1px solid rgba(217,164,65,.45);background:rgba(10,5,4,.45);color:var(--paper);font:700 13px var(--f-body);cursor:pointer}',
    '#ktTabs button[aria-pressed=true]{background:linear-gradient(180deg,#fff2c4,#e8c070);color:#5a2a00;border-color:#f1d08a}',
    '.ktGrid{display:grid;grid-template-columns:repeat(2,1fr);gap:6px}',
    '.ktCard{display:flex;flex-direction:column;gap:3px;text-align:left;border:1px solid rgba(217,164,65,.35);background:rgba(10,5,4,.45);border-radius:8px;padding:8px 10px;color:var(--paper);font:600 13px var(--f-body)}',
    '.ktCard b{font-size:14px}.ktCard small{font-weight:400;font-size:12px;color:var(--muted);line-height:1.35}.ktCard.on{border-color:#f1d08a;box-shadow:0 0 0 1px #f1d08a inset;background:rgba(80,50,10,.45)}.ktCard.no{opacity:.55}',
    '.ktCard .bar{height:5px;border-radius:3px;background:rgba(255,255,255,.12);overflow:hidden}.ktCard .bar i{display:block;height:100%;background:linear-gradient(90deg,#d9a441,#f1d08a)}',
    '.ktCard .row2{display:flex;gap:6px;flex-wrap:wrap;margin-top:3px}.ktCard button,.ktAct button{padding:5px 10px;border-radius:6px;border:1px solid rgba(255,230,160,.6);background:linear-gradient(180deg,#fff2c4,#e8c070);color:#5a2a00;font:800 12.5px var(--f-disp);cursor:pointer}',
    '.ktCard button:disabled,.ktAct button:disabled{opacity:.45;cursor:default}',
    '.ktList{display:flex;flex-direction:column;gap:5px;max-height:240px;overflow:auto}',
    '.ktItem{display:flex;align-items:center;gap:8px;padding:5px 8px;border-radius:7px;border:1px solid rgba(217,164,65,.25);background:rgba(10,5,4,.35);cursor:pointer;color:var(--paper);font:600 13px var(--f-body);text-align:left}',
    '.ktItem.on{border-color:#f1d08a;background:rgba(80,50,10,.5)}.ktItem .ic{width:34px;height:34px;flex:none;position:relative;border-radius:6px}.ktItem .ic .u-ico{position:absolute;inset:0}',
    '.ktItem span{flex:1}.ktItem small{color:var(--muted);font-weight:400}',
    '.ktAct{display:flex;flex-direction:column;gap:6px;padding:10px;border-radius:8px;border:1px solid rgba(217,164,65,.35);background:rgba(10,5,4,.45)}',
    '.ktAct .rt{display:flex;justify-content:space-between;font-size:13px}.ktAct .rt em{font-style:normal;color:#f1d08a}',
    '.ktHT{display:inline-flex;align-items:center;gap:5px;font-weight:700;color:#9fe0ff}',
    '.qc4{color:#ffb84a}.u-slot.q4,.u-cell.q4{color:#ffb84a;background:radial-gradient(circle at 50% 40%,rgba(170,100,20,.88),rgba(70,30,6,.95));box-shadow:inset 0 0 0 2px #ffb84a,0 0 10px rgba(255,180,70,.5)}',
    '.u-slot .u-enh,.u-cell .u-enh{position:absolute;right:.35cqw;top:.1cqw;font:800 1.05cqw var(--f-body);font-style:normal;color:#9fe0ff;text-shadow:0 0 .2cqw #000}',
    '.iPop .tbl{flex-wrap:wrap;gap:2px 8px}.iPop .tbl em{font-style:normal;color:#ffe08a}.iPop .tbl small{display:block;width:100%;color:#9fc4ec;font-size:12px}.iPop .tbl small.on{color:#8fe89a}',
    '.iPop .tbdk b{color:#ffb84a}.iPop .tbs b{color:#8fe8c8}.iPop .tbc i{font-style:normal;font-size:12px;margin-right:6px}.iPop .tbc i.up{color:#7fe08a}.iPop .tbc i.dn{color:#ff8a7a}',
    '@media (max-width:540px){.ktGrid{grid-template-columns:1fr}}'].join('\n');
  document.head.appendChild(css);

  const dlg = document.createElement('div'); dlg.id = 'ktDlg'; dlg.className = 'lac band'; dlg.hidden = true; dlg.setAttribute('role', 'dialog'); dlg.setAttribute('aria-label', 'Kỳ Trân');
  dlg.innerHTML = '<h3>Kỳ Trân</h3><div id="ktTabs" role="tablist"></div><div id="ktBody"></div><div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><span class="ktHT" id="ktHT"></span><button class="btn pri" id="ktClose" type="button">Đóng</button></div>';
  const TABS = [['cuong', 'Cường hoá'], ['dk', 'Danh khí'], ['mt', 'Mật tịch'], ['tc', 'Thú cưỡi'], ['pet', 'Thú nuôi'], ['nh', 'Ngũ hành']];
  let tab = 'cuong', selIt = null;
  function mount() {
    if (dlg.parentNode) return; document.body.appendChild(dlg);
    const tb = dlg.querySelector('#ktTabs'); tb.innerHTML = TABS.map(([k, n]) => '<button type="button" role="tab" data-k="' + k + '">' + n + '</button>').join('');
    tb.onclick = e => { const b = e.target.closest('[data-k]'); if (b) { tab = b.dataset.k; draw(); } };
    dlg.querySelector('#ktClose').onclick = () => { dlg.hidden = true; };
    dlg.querySelector('#ktBody').addEventListener('click', onBody);
    const mb = document.querySelector('#menu [data-sp="m_vang"]');
    if (mb && !mb._kt) { mb._kt = true; mb.id = mb.id || 'bKyTran'; delete mb.dataset.soon; mb.title = 'Kỳ Trân'; mb.setAttribute('aria-label', 'Kỳ Trân: cường hoá, danh khí, mật tịch, thú cưỡi, thú nuôi'); mb.onclick = () => TB.open(); }
  }
  TB.open = function (k, it) { mount(); if (k) tab = k; if (it) selIt = it; dlg.hidden = false; draw(); };
  const icon = it => A && A.icoOf ? A.icoOf(it) : '';
  function allGear(s) { const out = []; for (const k in (s.equip || {})) if (s.equip[k]) out.push([s.equip[k], true]); for (const it of (s.bag || [])) out.push([it, false]); return out; }
  function draw() {
    if (dlg.hidden) return; const s = S(), t = T(), B = dlg.querySelector('#ktBody'); if (!s || !t) { B.innerHTML = '<p class="note">Vào game để dùng.</p>'; return; }
    dlg.querySelectorAll('#ktTabs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === tab));
    dlg.querySelector('#ktHT').textContent = '◆ Huyền Tinh ' + fmt(t.ht) + ' · Bạc ' + fmt(s.silver || 0);
    let h = '';
    if (tab === 'cuong') {
      const L = allGear(s).filter(([it]) => it.q >= 1 || it.e).sort((a, b) => (b[1] - a[1]) || ((b[0].q - a[0].q) || (b[0].lv - a[0].lv)));
      if (!selIt || !L.some(([it]) => it === selIt)) selIt = (L[0] || [])[0] || null;
      h += '<p class="note">Cường hoá tăng chỉ số gốc của món (tối đa +12). Từ +7 có thể thất bại — chỉ mất Huyền Tinh và bạc, món đồ không hỏng. Huyền Tinh rơi từ quái, nhiều nhất ở quái tinh anh.</p>';
      h += '<div class="ktList">' + (L.length ? L.map(([it, w]) => '<button type="button" class="ktItem' + (it === selIt ? ' on' : '') + '" data-it="' + it.id + '"><i class="ic u-cell has q' + it.q + '">' + icon(it) + '</i><span class="qc' + it.q + '">' + TB.name(it) + '</span><small>' + (w ? 'đang mang · ' : '') + 'cấp ' + it.lv + '</small></button>').join('') : '<p class="note">Chưa có món nào phẩm Đồng trở lên.</p>') + '</div>';
      if (selIt) { const it = selIt, e = it.e | 0, max = e >= EMAX, hc = htCost(it), ac = agCost(it), ok = !max && t.ht >= hc && (s.silver || 0) >= ac;
        h += '<div class="ktAct"><div class="rt"><b class="qc' + it.q + '">' + TB.name(it) + '</b><em>' + (max ? 'Đã tối đa' : '+' + e + ' → +' + (e + 1)) + '</em></div>' +
          (max ? '' : '<div class="rt"><span>Chỉ số gốc</span><em>×' + eMul(e).toFixed(2).replace('.', ',') + ' → ×' + eMul(e + 1).toFixed(2).replace('.', ',') + '</em></div><div class="rt"><span>Tỉ lệ thành công</span><em>' + Math.round(RATE[e] * 100) + '%</em></div><div class="rt"><span>Tốn</span><em>' + hc + ' Huyền Tinh · ' + fmt(ac) + ' bạc</em></div>') +
          '<div><button type="button" data-act="enh"' + (ok ? '' : ' disabled') + '>' + (max ? 'Đã +12' : 'Cường hoá') + '</button></div></div>'; }
    } else if (tab === 'dk') {
      h += '<p class="note">Mỗi chương có một binh khí danh tiếng, nhận khi hoàn thành chương. Danh khí phẩm Truyền Thuyết, tấn công lớn theo cấp nhân vật, có nội tại riêng; phái nào cũng dùng được. Vũ khí đang mang có <b>khí linh</b>: hạ quái thì lớn dần, mỗi cấp +3% chỉ số (tối đa cấp 10).</p><div class="ktGrid">';
      for (const id in DK) { const D = DK[id], got = t.dk.includes(id), wear = s.equip.vk && s.equip.vk.dk === id;
        h += '<div class="ktCard' + (wear ? ' on' : '') + (got ? '' : ' no') + '"><b class="qc4">' + D.n + '</b><small>' + D.d + '</small><small>' + Object.keys(D.x).map(a => AF[a].n + ' +' + pc(D.x[a])).join(', ') + '</small><small style="color:#f1d08a">' + (wear ? 'Đang mang' : got ? 'Đã nhận (trong túi)' : 'Thưởng hoàn thành Chương ' + D.ch) + '</small></div>'; }
      h += '</div>';
    } else if (tab === 'mt') {
      h += '<p class="note">Chọn một cuốn để luyện: hạ quái thì tích điểm (tinh anh ×5), đủ điểm lên tầng (tối đa 10). Tầng đã luyện giữ hiệu quả mãi; luyện xong đổi cuốn khác. Mật tịch phái do sư phụ truyền ở cấp 10, 30, 50; mật tịch sử sách nhận khi hoàn thành chương.</p><div class="ktGrid">';
      for (const M of mtAll()) { const has = mtHas(t, M, s); if (has && !(M.id in t.mt)) t.mt[M.id] = 0; const l = t.mt[M.id] | 0, curr = t.mc === M.id, need = mtNeed(l);
        const eff = M.sk ? 'Hiện tại +' + (l * 5) + '% sát thương chiêu' : M.bot ? 'Hiện tại hào kiệt +' + Math.round(l * M.bot * 100) + '% tấn công' : Object.keys(M.x).map(a => AF[a].n + ' +' + pc(M.x[a] * l) + ' (mỗi tầng +' + pc(M.x[a]) + ')').join(', ');
        h += '<div class="ktCard' + (curr ? ' on' : '') + (has ? '' : ' no') + '"><b>' + M.n + ' · tầng ' + l + '/10</b><small>' + M.d + '</small><small>' + eff + '</small>' +
          (curr && l < 10 ? '<div class="bar"><i style="width:' + Math.min(100, t.mp / need * 100) + '%"></i></div><small>' + t.mp + ' / ' + need + ' điểm</small>' : '') +
          '<div class="row2">' + (!has ? '<small style="color:#f1d08a">' + (M.ch ? 'Hoàn thành Chương ' + M.ch : 'Đạt cấp ' + M.lv) + '</small>' : l >= 10 ? '<small style="color:#8fe89a">Đã luyện xong</small>' : curr ? '<small style="color:#f1d08a">Đang luyện</small>' : '<button type="button" data-mt="' + M.id + '">Luyện cuốn này</button>') + '</div></div>'; }
      h += '</div>';
    } else if (tab === 'tc') {
      patchMounts(); const tc = s.tc || { own: [] }, L = HK.MOUNTS || [];
      h += '<p class="note">Thú cưỡi đang chọn cộng chỉ số cho nhân vật (kể cả lúc không cưỡi) theo loài: ngựa sinh lực + phòng thủ, voi giảm sát thương + phòng thủ, hổ bạo kích + tấn công, trâu bạc + sinh lực. Cưỡi càng lâu càng thuần (cấp 0–10, mỗi cấp +10%). Con chưa có cách nhận thì đổi bằng Huyền Tinh và bạc.</p><div class="ktGrid">';
      for (const M of L) { const own = (tc.own || []).includes(M.id), sel = tc.cur === M.id, v = (t.mx[M.id] || 0), l = mxLv(v), base = MSTAT[MKIND(M.id)], pr = MPRICE[M.q];
        let need = 0, acc = 0; for (let i = 0; i < l; i++) acc += mxNeed(i); need = mxNeed(l);
        h += '<div class="ktCard' + (sel ? ' on' : '') + (own ? '' : ' no') + '"><b>' + M.name + '</b><small>' + MKN[MKIND(M.id)] + ' · tốc độ +' + Math.round((M.spd - 1) * 100) + '% · thuần dưỡng ' + l + '/10</small><small>' +
          Object.keys(base).map(a => AF[a].n + ' +' + pc(base[a] * MQ[M.q || 0] * (1 + 0.1 * l))).join(', ') + '</small>' +
          (own && l < 10 ? '<div class="bar"><i style="width:' + Math.min(100, (v - acc) / need * 100) + '%"></i></div>' : '') +
          '<div class="row2">' + (own ? (sel ? '<small style="color:#f1d08a">Đang chọn</small>' : '<button type="button" data-tc="' + M.id + '">Chọn</button>') : M.ch ? '<small style="color:#f1d08a">Thưởng Chương ' + M.ch + '</small>' : pr ? '<button type="button" data-buy="' + M.id + '"' + (t.ht >= pr[0] && s.silver >= pr[1] ? '' : ' disabled') + '>Đổi ' + pr[0] + ' Huyền Tinh + ' + fmt(pr[1]) + ' bạc</button>' : '') + '</div></div>'; }
      h += '</div>';
    } else if (tab === 'pet') {
      h += '<p class="note">Thú nuôi đi theo sau lưng, tự đánh mục tiêu của bạn và cộng chỉ số. Hạ quái thì thú lên cấp (tối đa 30). Đây là mô hình tạm lấy từ thú có sẵn; Rùa Vàng, Gà Chín Cựa, Chim Lạc sẽ thêm khi có mẫu 3D riêng.</p><div class="ktGrid">';
      for (const p of PETS) { const own = t.pet.own.includes(p.id), sel = t.pet.cur === p.id, l = pLv(t, p.id), xp = t.pet.xp[p.id] || 0;
        h += '<div class="ktCard' + (sel ? ' on' : '') + (own ? '' : ' no') + '"><b>' + p.n + (own ? ' · cấp ' + l : '') + '</b><small>' + p.d + '</small><small>' +
          (p.atk ? 'Đánh ' + Math.round(p.atk * (1 + 0.04 * (l - 1)) * 100) + '% tấn công của chủ' : 'Hồi ' + pc(p.heal * (1 + 0.05 * (l - 1))) + ' sinh lực mỗi ' + (p.cd / 1000) + ' giây') + ' · ' +
          Object.keys(p.x).map(a => AF[a].n + ' +' + (AF[a].flat ? Math.round(p.x[a] * (1 + 0.05 * (l - 1))) : pc(p.x[a] * (1 + 0.05 * (l - 1))))).join(', ') + '</small>' +
          (own && l < 30 ? '<div class="bar"><i style="width:' + Math.min(100, xp / pNeed(l) * 100) + '%"></i></div>' : '') +
          '<div class="row2">' + (own ? (sel ? '<button type="button" data-pet="">Cho nghỉ</button>' : '<button type="button" data-pet="' + p.id + '">Cho đi theo</button>') : '<small style="color:#f1d08a">' + (p.ch ? 'Thưởng Chương ' + p.ch : p.drop) + '</small>') + '</div></div>'; }
      h += '</div>';
    } else if (tab === 'nh') {
      const he = TB.heroEl(), st = A ? A.stats0() : {};
      h += '<p class="note">Mỗi môn phái mang một hành; quái cũng có hành. Đánh vào hành mình khắc: sát thương +20% (cộng thêm dòng "Ngũ hành khắc chế"). Bị quái khắc mình đánh: nhận thêm tới 15% (dòng "Kháng ngũ hành" giảm lại).</p>';
      h += '<div class="ktAct"><div class="rt"><span>Hành của bạn</span><em style="color:' + ELC[he] + '">' + ELN[he] + '</em></div><div class="rt"><span>Khắc</span><em style="color:' + ELC[KHAC[he]] + '">' + ELN[KHAC[he]] + '</em></div><div class="rt"><span>Bị khắc bởi</span><em style="color:' + ELC[EL.find(e => KHAC[e] === he)] + '">' + ELN[EL.find(e => KHAC[e] === he)] + '</em></div>' +
        '<div class="rt"><span>Khắc chế thêm</span><em>+' + pc(st.khac || 0) + '</em></div><div class="rt"><span>Kháng ngũ hành</span><em>' + pc(st.khang || 0) + '</em></div></div>';
      h += '<p class="note">Vòng khắc: Kim → Mộc → Thổ → Thủy → Hỏa → Kim. Các phái: ' + Object.keys(FAC_EL).map(f => ((HK.FACTIONS[f] || {}).name || f) + ' <b style="color:' + ELC[FAC_EL[f]] + '">' + ELN[FAC_EL[f]] + '</b>').join(' · ') + '.</p>';
    }
    B.innerHTML = h;
  }
  TB.draw = draw;
  function onBody(e) {
    const s = S(), t = T(); if (!s || !t) return; let b;
    if ((b = e.target.closest('[data-it]'))) { const id = b.dataset.it; selIt = allGear(s).map(x => x[0]).find(it => it.id === id) || null; draw(); return; }
    if ((b = e.target.closest('[data-act="enh"]'))) { enhance(selIt); return; }
    if ((b = e.target.closest('[data-mt]'))) { t.mc = b.dataset.mt; t.mp = 0; log('Bắt đầu luyện ' + (mtAll().find(x => x.id === t.mc) || {}).n + '.', 'q'); draw(); return; }
    if ((b = e.target.closest('[data-tc]'))) { if (HK.tc && HK.tc.choose) { const was = HK.tc.riding && HK.tc.riding(); (s.tc || {}).cur = b.dataset.tc; if (was) HK.tc.choose(b.dataset.tc); } TB.dirty(); A && A.after(); draw(); return; }
    if ((b = e.target.closest('[data-buy]'))) { const M = (HK.MOUNTS || []).find(x => x.id === b.dataset.buy), pr = M && MPRICE[M.q]; if (!pr || t.ht < pr[0] || s.silver < pr[1]) return;
      t.ht -= pr[0]; s.silver -= pr[1]; if (HK.tc && HK.tc.grant) HK.tc.grant([M.id]); log('Đổi được thú cưỡi ' + M.name + '!', 'lv'); try { HK.audio.play('quest'); } catch (er) {} A && A.save(); draw(); return; }
    if ((b = e.target.closest('[data-pet]'))) { t.pet.cur = b.dataset.pet || null; TB.dirty(); A && A.after(); draw(); return; }
  }
  function enhance(it) {
    const s = S(), t = T(); if (!it || !s || !t || !A) return; const e = it.e | 0; if (e >= EMAX) return;
    const hc = htCost(it), ac = agCost(it); if (t.ht < hc) return toast('Thiếu Huyền Tinh'); if ((s.silver || 0) < ac) return toast('Thiếu bạc');
    t.ht -= hc; s.silver -= ac;
    if (Math.random() < RATE[e]) { it.e = e + 1; log('Cường hoá thành công: ' + TB.name(it) + '!', 'lv'); try { HK.audio.play('lvup'); } catch (er) {} if (it.e >= 7) toast('Thành công · ' + TB.name(it)); }
    else { log('Cường hoá thất bại — ' + it.n + ' vẫn +' + e + '.', 'dim'); try { HK.audio.play('hurt'); } catch (er) {} toast('Thất bại · vẫn +' + e); }
    TB.dirty(); A.after(); draw();
  }

  // ======================= GẮN VÀO GAME =======================
  TB.bind = function (api) { A = api; patchMounts(); mount(); };
  // đổi bản lưu sang dòng phụ (gearV 4): món cũ phẩm Đồng trở lên được gắn dòng phụ; ô "Thú cưỡi" cũ đổi tên "Yên Cương"
  TB.migrate = function (s) {
    for (const it of [...Object.values(s.equip || {}), ...(s.bag || [])]) { if (!it) continue; if (!it.x) TB.roll(it); if (it.s === 'ngua' && /^Thú cưỡi /.test(it.n)) it.n = 'Yên Cương ' + it.n.slice(9); }
  };
  // bản 241 (gearV 5): nón, quần cũ được gắn mã bộ để hiện lên người
  TB.migrate5 = function (s) {
    for (const it of [...Object.values(s.equip || {}), ...(s.bag || [])]) if (it && (it.s === 'mu' || it.s === 'quan') && !it.v) { let h = 0; for (const c of String(it.id || it.n)) h = (h * 31 + c.charCodeAt(0)) | 0; lookItem(it, (Math.abs(h) % 1000) / 1000); }
  };
  // ---- bản 253: Thẻ GM · Thử trang bị (chỉ chèn vào hộp "Công cụ thử" — hộp đó chỉ dựng cho chủ game) ----
  function gmGear() {
    const dlg = document.getElementById('gmDlg'); if (!dlg || dlg._tbGM || !A) return;
    const box = [...dlg.children].find(e => /Công cụ thử · chỉ chủ game thấy/.test(e.textContent || '')); if (!box) return;
    dlg._tbGM = true; const SEL = 'flex:1 1 150px;min-width:130px;background:rgba(10,5,4,.6);color:var(--paper);border:1px solid rgba(241,208,138,.45);border-radius:6px;padding:6px';
    const d = document.createElement('div');
    d.innerHTML = '<div style="font-weight:700;color:#f1d08a;margin:12px 0 6px;padding-top:10px;border-top:1px solid rgba(241,208,138,.25)">Thử trang bị</div>' +
      '<div class="row" style="flex-wrap:wrap;gap:8px;align-items:center"><select id="gmTier" aria-label="Bậc đồ" style="' + SEL + '">' + TIERS.map(([n, l], i) => '<option value="' + (l === 1 ? 5 : l + 5) + '">Bậc ' + (i + 1) + ' · ' + n + ' (cấp ' + l + ')</option>').join('') + '</select>' +
      '<select id="gmQ" aria-label="Phẩm" style="' + SEL + '">' + QNM.map((n, i) => '<option value="' + i + '"' + (i === 3 ? ' selected' : '') + '>' + n + '</option>').join('') + '</select></div>' +
      '<div class="row" style="flex-wrap:wrap;gap:8px;margin-top:8px"><button class="btn" type="button" data-tg="all">Tạo đủ 11 món</button><button class="btn" type="button" data-tg="five">5 món cùng hành</button><button class="btn" type="button" data-tg="ht">+100 Huyền Tinh</button></div>' +
      '<div class="note" style="margin:6px 0 0;font-size:12px;opacity:.85">Đồ thử vào Hành Trang (cần đủ ô trống). "5 món cùng hành": nón, áo, quần, giày, ngọc bội cùng một hành để thử dòng ẩn (mặc 3 món sáng dòng 1, 5 món sáng dòng 2).</div>';
    box.appendChild(d);
    d.addEventListener('click', e => {
      const b = e.target.closest('[data-tg]'), s = S(); if (!b || !s) return; const k = b.dataset.tg;
      if (k === 'ht') { T().ht += 100; A.save(); return toast('+100 Huyền Tinh'); }
      const lv = +document.getElementById('gmTier').value || s.lv, q = +document.getElementById('gmQ').value || 0;
      const sl = k === 'five' ? ['mu', 'ao', 'quan', 'giay', 'boi'] : ['mu', 'ao', 'quan', 'giay', 'boi', 'nhan', 'vk', 'choang', 'lenh', 'an', 'ngua'];
      if ((s.bag || []).length + sl.length > A.BAG_MAX) return toast('Túi không đủ ' + sl.length + ' ô trống');
      const h = EL[(Math.random() * 5) | 0];
      sl.forEach(x => { const it = A.genItem(x, lv, q); if (k === 'five') it.h = h; s.bag.push(it); });
      log('GM: tạo ' + sl.length + ' món ' + QNM[q] + ' cấp đồ ' + lv + (k === 'five' ? ', cùng hành ' + ELN[h] : '') + '. Mở Hành Trang để xem.', 'loot'); A.after();
    });
  }
  setInterval(gmGear, 1500);
  // mỗi khung hình: thú nuôi; mỗi giây: thuần dưỡng thú cưỡi, thưởng chương, phần chờ
  let lastF = performance.now();
  function frame() { const n = performance.now(), dt = Math.min(100, n - lastF); lastF = n; try { const g = G(); if (A && g && g.started) DYN.maxHp = A.stats0().maxHp; petTick(dt); } catch (e) { console.warn('thu_nuoi', e); } requestAnimationFrame(frame); }
  requestAnimationFrame(frame);
  let seenS = null, seenQ = -1;
  setInterval(() => {
    const g = G(), s = S(); if (!g || !g.started || !s || !A) return;
    if (s !== seenS) { seenS = s; seenQ = -2; DYN.shield = 0; TB.dirty(); patchMounts(); setTimeout(() => { if (HK.tc && HK.tc.rewards) HK.tc.rewards(false); }, 1500); }
    const t = T(); if (HK.tc && HK.tc.riding && HK.tc.riding() && s.tc && s.tc.cur) { const id = s.tc.cur, l0 = mxLv(t.mx[id] || 0); t.mx[id] = (t.mx[id] || 0) + 1; if (mxLv(t.mx[id]) > l0) { log('Thú cưỡi thuần thêm: cấp thuần dưỡng ' + mxLv(t.mx[id]) + '.', 'lv'); TB.dirty(); } }
    if (s.q && s.q.i !== seenQ) { const live = seenQ >= 0; seenQ = s.q.i; patchMounts(); rewards(live); }
  }, 1000);
})();

// Bỏ vũ khí cầm tay của Lạc Long Quân và Ngư Tinh (09/11/2026, theo yêu cầu chủ dự án).
// Cây chĩa ba của hai mẫu này là hình khối dựng thêm (rig3.py `prop`): gắn cứng 100% vào xương R_hand
// và tô bằng dải màu thêm dưới đáy ảnh áo (UV v gần 1). Lúc nạp mẫu, bỏ các tam giác có cả 3 đỉnh như thế.
(function (HK) {
  const GLB = HK.GLB; if (!GLB || !GLB.load) return;
  const KEYS = /(^|\/)(lacquan|ngutinh)(\.|~|$)/, V_MIN = 0.965;
  function strip(P) {
    if (!P || P._noWeap) return P; P._noWeap = true;
    const J = P.J, sk = (J.skins || [])[0]; if (!sk) return P;
    const hands = new Set(); sk.joints.forEach((n, i) => { const nm = ((J.nodes[n] || {}).name || '').toLowerCase(); if (/r_?hand|hand_?r|righthand/.test(nm)) hands.add(i); });
    if (!hands.size) return P;
    let cut = 0;
    for (const prims of P.geos) for (const pr of prims || []) {
      if (!pr || !pr.g.index) continue; const g = pr.g, uv = g.attributes.uv, si = g.attributes.skinIndex, sw = g.attributes.skinWeight; if (!uv || !si || !sw) continue;
      const isProp = v => uv.getY(v) > V_MIN && hands.has(si.getX(v)) && sw.getX(v) > 0.98;
      const ix = g.index.array, keep = [];
      for (let t = 0; t < ix.length; t += 3) { const a = ix[t], b = ix[t + 1], c = ix[t + 2]; if (isProp(a) && isProp(b) && isProp(c)) { cut++; continue; } keep.push(a, b, c); }
      if (keep.length < ix.length) { g.setIndex(new THREE.BufferAttribute(ix instanceof Uint32Array ? Uint32Array.from(keep) : Uint16Array.from(keep), 1)); g.computeBoundingSphere(); }
    }
    if (cut) console.info('[bỏ vũ khí] ' + P.key + ': bỏ ' + cut + ' tam giác');
    return P;
  }
  const load0 = GLB.load;
  GLB.load = function (key) { const p = load0.apply(this, arguments); return KEYS.test(String(key)) ? p.then(strip) : p; };
})(window.HK);
