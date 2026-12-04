/* =====================================================================
   maps/doban.js — CHƯƠNG 11: THÀNH ĐỒ BÀN (thế kỷ 18, thời Tây Sơn)
   Một tệp gồm cả bản đồ lẫn nội dung (trang game ở giới hạn số tệp).
     Giữa      : thành Hoàng Đế dựng trên nền kinh đô Đồ Bàn xưa của Chămpa — tường đá ong hình thoi (theo góc vẽ của ảnh), trong có Hoàng Thành (tường thứ hai),
                 ba cổng: Cửa Tiền (đông nam, nhìn ra sông Côn), Cửa Tây, Cửa Đông. Trong thành: tháp Cánh Tiên, sân đàn trụ sen,
                 hai điện, đền tháp cổ, hồ bán nguyệt.
     Nam       : sông Côn chảy ngang về đông, bến đò; ruộng lúa nếp Bàu Đá. Bờ nam chỉ để nhìn.
     Tây       : làng võ Kiên Mỹ (võ đường), đồn thuế Hắc Vân trên đường; xa nữa là đèo An Khê (Tây Sơn thượng đạo), buôn làng nhà sàn, hang hổ.
     Bắc       : trại voi của Nữ Tướng, rừng; mỏ đá ong; lò gốm Gò Sành phía đông bắc.
     Đông      : làng nón Phú Gia, rừng dừa, tháp Đôi trên gò, đầm Thị Nại; mũi đá có Hắc Vân thủy tặc; biển ngoài cùng.
   THÀNH DỰNG LẠI THEO NHIỆM VỤ: trước q152 tường đá ong còn là gò đổ nát; sau q152 tường cao, cờ trên cổng.
   Sau q159: đêm lễ đăng quang (trời tối, đuốc quanh sân đàn, máy quay lia từ Cửa Tiền vào tháp).
   Ảnh riêng spr/db_atlas0.webp: tháp Chăm, điện, cổng thành, nhà sàn, lò gốm, đền mái cong, sân trụ sen (tranh của chủ dự án)
   + vân tường đá ong (nắn thẳng từ ảnh cổng) dán lên khối tường 3D. Voi chiến: glb/voi (model của chủ dự án).
   Danh xưng: Anh Cả Tây Sơn (sau là Thái Đức Hoàng Đế), Long Nhương Tướng Quân, Nữ Tướng Tây Sơn, Ông Giáo An Thái.
   Kẻ phá: Hắc Vân Hội (thu thuế hà hiếp, chiếm thành cũ, trộm voi, thủy tặc). Không gọi "giặc ngoại xâm" ở chương này.
   ===================================================================== */
(function (HK) {
  'use strict';
  const W = 40000, H = 40000;   // bản 3: bản đồ 40000², thành Hoàng Đế nội khu gấp bốn bản 2, đường lát gạch như Thăng Long
  const KIT = HK.DTKIT;
  const U = { uT: { value: 0 } };
  const R = HK.seeded(1776), sr = (a, b) => a + R() * (b - a), pick = a => a[(R() * a.length) | 0];
  const TAU = Math.PI * 2, hyp = (a, b) => Math.sqrt(a * a + b * b), sm = (a, b, x) => HK.smooth(a, b, x);
  const LIT = 0.56, WATER_Y = 2;
  const chaikin = (L, n) => { for (let k = 0; k < n; k++) { const o = [L[0]]; for (let i = 0; i < L.length - 1; i++) { const [ax, az] = L[i], [bx, bz] = L[i + 1]; o.push([ax * 0.75 + bx * 0.25, az * 0.75 + bz * 0.25], [ax * 0.25 + bx * 0.75, az * 0.25 + bz * 0.75]); } o.push(L[L.length - 1]); L = o; } return L; };
  const segD = (x, z, ax, az, bx, bz) => { const vx = bx - ax, vz = bz - az, t = HK.clamp(((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz || 1), 0, 1); return hyp(x - ax - vx * t, z - az - vz * t); };
  const plD = (L, x, z) => { let d = 1e9; for (let i = 0; i < L.length - 1; i++) d = Math.min(d, segD(x, z, L[i][0], L[i][1], L[i + 1][0], L[i + 1][1])); return d; };
  const toSegs = L => { const S = []; for (let i = 0; i < L.length - 1; i++) S.push([L[i][0], L[i][1], L[i + 1][0], L[i + 1][1]]); return S; };

  // khoảng cách tới tim sông, chia ô cho nhanh (trả về tối đa CAP; sông hạ lưu rộng nên CAP lớn hơn bộ của chương 4)
  function segIndexC(S, CAP) {
    const B = 800, map = new Map();
    for (const s of S) { const x0 = Math.min(s[0], s[2]) - CAP, x1 = Math.max(s[0], s[2]) + CAP, z0 = Math.min(s[1], s[3]) - CAP, z1 = Math.max(s[1], s[3]) + CAP;
      for (let j = Math.floor(z0 / B); j <= Math.floor(z1 / B); j++) for (let i = Math.floor(x0 / B); i <= Math.floor(x1 / B); i++) { const k = j * 1000 + i; if (!map.has(k)) map.set(k, []); map.get(k).push(s); } }
    return (x, z) => { const L = map.get(Math.floor(z / B) * 1000 + Math.floor(x / B)); if (!L) return CAP; let b = CAP;
      for (const [ax, az, bx, bz] of L) { const dx = bx - ax, dz = bz - az, t = HK.clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1), 0, 1); const d = hyp(x - ax - dx * t, z - az - dz * t); if (d < b) b = d; }
      return b; };
  }
  // ===== 9 mẫu nhân vật Chăm (người dùng gửi, Tripo 1,9 triệu tam giác → 20 nghìn, giữ đường nối UV; ảnh áo 1536) — assets/glb/chp_*.wasm
  //   chp_vua: vua trẻ đội miện áo choàng đỏ · chp_tuong: tướng giáp áo choàng tím cầm giáo · chp_nutuong: nữ chiến binh giáo khiên
  //   chp_tusi: tu sĩ già áo trắng cầm lư hương · chp_gia: cụ già chống gậy · chp_linh: chiến binh giáo khiên
  //   chp_trai: trai làng đeo gùi · chp_gai: thiếu nữ ôm giỏ sen · chp_ba: bà cụ chống gậy
  // h: chiều cao khung (kể cả mũi giáo / miện), người đứng ~170–185.
  if (HK.GLB) { Object.assign(HK.GLB.cfg, { 'glb/chp_vua': { h: 190 }, 'glb/chp_tuong': { h: 228 }, 'glb/chp_nutuong': { h: 215 }, 'glb/chp_tusi': { h: 188 }, 'glb/chp_gia': { h: 178 },
      'glb/chp_linh': { h: 226 }, 'glb/chp_trai': { h: 176 }, 'glb/chp_gai': { h: 168 }, 'glb/chp_ba': { h: 160 } });
    Object.assign(HK.GLB.light, { 'glb/chp_vua': 0.56, 'glb/chp_tuong': 0.56, 'glb/chp_nutuong': 0.56, 'glb/chp_tusi': 0.5, 'glb/chp_gia': 0.56, 'glb/chp_linh': 0.56, 'glb/chp_trai': 0.56, 'glb/chp_gai': 0.56, 'glb/chp_ba': 0.56 }); }
  const DB_SPR = {"db_dien_bl":{"k":"build","w":999.2,"h":1085.0,"ax":0.4991,"ay":0.2258,"fp":[[-498.8,111.3],[-147.4,396.8],[498.8,-111.3],[147.4,-396.8]]},"db_dien_tl":{"k":"build","w":1027.2,"h":1069.2,"ax":0.5051,"ay":0.2038,"fp":[[-506.6,92.8],[-146.9,352.6],[506.6,-92.8],[146.9,-352.6]]},"db_thap_tl":{"k":"build","w":1058.2,"h":1560.0,"ax":0.4988,"ay":0.1558,"fp":[[-527.8,-6.4],[10.4,392.3],[527.8,6.4],[-10.4,-392.3]]},"db_thap_bl":{"k":"build","w":1042.6,"h":1557.4,"ax":0.4988,"ay":0.1603,"fp":[[-520.0,12.7],[0.6,402.9],[520.0,-12.7],[-0.6,-402.9]]},"db_nhasan_bl":{"k":"build","w":781.5,"h":829.4,"ax":0.4666,"ay":0.3628,"fp":[[-364.7,-48.5],[-111.4,488.5],[364.7,48.5],[111.4,-488.5]]},"db_thapsen_tl":{"k":"build","w":690.8,"h":1236.4,"ax":0.4984,"ay":0.1744,"fp":[[-344.3,-7.2],[6.0,348.1],[344.3,7.2],[-6.0,-348.1]]},"db_nhasan_tl":{"k":"build","w":769.9,"h":809.1,"ax":0.4727,"ay":0.3154,"fp":[[-364.0,-111.2],[-70.2,413.9],[364.0,111.2],[70.2,-413.9]]},"db_thapsen_bl":{"k":"build","w":690.8,"h":1207.8,"ax":0.4984,"ay":0.1812,"fp":[[-344.3,30.5],[-31.4,353.5],[344.3,-30.5],[31.4,-353.5]]},"db_cong_bl":{"k":"build","w":1214.0,"h":1076.0,"ax":0.4992,"ay":0.2138,"fp":[[-606.0,248.0],[-329.5,371.9],[606.0,-248.0],[329.5,-371.9]]},"db_cong_tl":{"k":"build","w":1212.0,"h":1062.0,"ax":0.4992,"ay":0.1902,"fp":[[-605.0,189.2],[-403.9,326.3],[605.0,-189.2],[403.9,-326.3]]},"db_den_bl":{"k":"build","w":884.0,"h":901.0,"ax":0.499,"ay":0.2443,"fp":[[-441.2,109.5],[-99.1,356.4],[441.2,-109.5],[99.1,-356.4]]},"db_cot_bl":{"k":"build","w":871.2,"h":934.2,"ax":0.499,"ay":0.2929,"fp":[[-434.7,-161.5],[-74.8,443.4],[434.7,161.5],[74.8,-443.4]]},"db_den_tl":{"k":"build","w":894.2,"h":865.3,"ax":0.499,"ay":0.2662,"fp":[[-446.2,115.1],[-137.1,373.0],[446.2,-115.1],[137.1,-373.0]]},"db_lo_tl":{"k":"build","w":752.0,"h":656.1,"ax":0.4865,"ay":0.2706,"fp":[[-365.8,20.9],[-14.6,287.4],[365.8,-20.9],[14.6,-287.4]]},"db_cot_tl":{"k":"build","w":826.2,"h":855.0,"ax":0.4989,"ay":0.2484,"fp":[[-412.2,-167.4],[36.1,343.6],[412.2,167.4],[-36.1,-343.6]]},"db_lo_bl":{"k":"build","w":745.2,"h":622.4,"ax":0.5082,"ay":0.2863,"fp":[[-365.2,35.2],[-24.7,288.5],[365.2,-35.2],[24.7,-288.5]]}};
  const DB_AT = {"db_dien_bl":[0,0,571,620],"db_dien_tl":[573,0,587,611],"db_thap_tl":[1162,0,407,600],"db_thap_bl":[1571,0,401,599],"db_nhasan_bl":[1974,0,539,572],"db_thapsen_tl":[2515,0,314,562],"db_nhasan_tl":[2831,0,531,558],"db_thapsen_bl":[3364,0,314,549],"db_cong_bl":[0,622,607,538],"db_cong_tl":[609,622,606,531],"db_den_bl":[1217,622,520,530],"db_cot_bl":[1739,622,484,519],"db_nung":[2225,622,512,512],"db_rong":[2739,622,512,512],"db_den_tl":[3253,622,526,509],"db_lo_tl":[0,1162,557,486],"db_cot_tl":[559,1162,459,475],"db_lo_bl":[1020,1162,552,461],"db_tuongvan":[1574,1162,512,256],"db_dat":[2088,1162,256,256],"db_tuongtren":[2346,1162,512,128],"db_vien":[2860,1162,256,128]};
  // ===== ảnh cổng thành: vẽ dẹt hơn các ảnh khác (cạnh đế dốc ±0.25 trên màn hình, điện/tháp ±0.40 đúng lưới thành ±33°)
  // → cánh tường vẽ trong ảnh chạy lệch hướng tường 3D, chỗ nối gãy khúc. Giãn ảnh cổng: cao ×1.22, hẹp ×0.82 (tỉ lệ 1.49 ≈ 0.40/0.27):
  // cánh tường trong ảnh nằm đúng hướng lưới, cột vẫn thẳng đứng; tường 3D nâng cao cho bằng cánh tường (ngoài 520, Hoàng Thành 430).
  const CONG_SX = 0.82, CONG_SY = 1.22, WALL_H = 520, WALL_H2 = 430;
  for (const k of ['db_cong_tl', 'db_cong_bl']) { const e = DB_SPR[k]; e.w *= CONG_SX; e.h *= CONG_SY; e.fp = e.fp.map(([x, z]) => [x * CONG_SX, z * CONG_SY]); }
  // Ảnh cổng tách hai lớp: lớp dưới (cửa, chân cột, cánh tường) ở đường tường như cũ; lớp trên (vòm, mái trên đầu cửa, từ hàng CONG_CUT trở lên)
  // đẩy về phía máy quay CONG_D đv theo hướng nhìn (trên màn hình y nguyên chỗ) → luôn che người đi trong lối cửa / sau cổng,
  // người đứng trước cổng thấp hơn mép vòm nên không bị che. Khóa 'tuong_*': hệ bóng đổ (HK.SHADOW) bỏ qua, không bóng chồng đôi.
  const CONG_CUT = { db_cong_tl: 258, db_cong_bl: 240 }, CONG_D = 450, CONG_TOP = { db_cong_tl: 'tuong_dbcong_tl', db_cong_bl: 'tuong_dbcong_bl' };
  for (const k in CONG_TOP) { DB_SPR[CONG_TOP[k]] = Object.assign({}, DB_SPR[k], { fp: DB_SPR[k].fp.map(p => p.slice()) }); DB_AT[CONG_TOP[k]] = DB_AT[k]; }

  // ===== Ảnh kiến trúc Đồ Bàn (tranh của chủ dự án, mỗi công trình 2 góc: trước tl, sau bl; lật ngang ra 2 góc còn lại)
  //       + vân lát nền lấy từ Thăng Long: db_nung (gạch đất nung 6×6 viên), db_vien (viền gạch hoa sen), db_rong (gạch hoa rồng), db_dat (đất gốc cây) =====
  let atlasP = null;
  const RAWK = { db_tuongtren: 1, db_tuongvan: 1, db_nung: 1, db_vien: 1, db_rong: 1, db_dat: 1 };
  function dbAtlas() {
    if (atlasP) return atlasP;
    return atlasP = new Promise(res => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = HK.VL.base + 'spr/db_atlas0.webp'; }).then(img => {
      const VL = HK.VL;
      for (const k in DB_AT) {
        const [x, y, w, h] = DB_AT[k], path = 'spr/' + k + '.webp';
        if (!img) { console.warn('Không tải được spr/db_atlas0.webp'); delete HK.SP.man[k]; continue; }
        if (VL.tex[path] && VL.tex[path].image) continue;
        const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(img, x, y, w, h, 0, 0, w, h);
        { const top = Object.keys(CONG_TOP).find(b => CONG_TOP[b] === k);   // cổng: lớp dưới xoá phần trên hàng cắt, lớp trên xoá phần dưới
          if (CONG_CUT[k]) c.getContext('2d').clearRect(0, 0, w, CONG_CUT[k] - 4); else if (top) c.getContext('2d').clearRect(0, CONG_CUT[top] + 4, w, h - CONG_CUT[top] - 4); }   // chồng 8 hàng: không lộ đường nối
        if (RAWK[k]) { VL.tex['cv_' + k] = c; continue; }
        const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; VL.tex[path] = t;
      }
      return img;
    });
  }

  // ======================= SÔNG CÔN, ĐẦM THỊ NẠI, BIỂN =======================
  const F = 5 / 3;   // hệ số giãn ngoài thành so với bản 2
  const RIV = { con: chaikin([[-1500, 26625], [4500, 26125], [9000, 27125], [14000, 28625], [19000, 29250], [24000, 28800], [28000, 27625], [31750, 26250]], 2) };
  const RIVD = { con: segIndexC(toSegs(RIV.con), 2200) };
  const HW = { con: (x, z) => 480 + 80 * Math.sin(x / 2250) + 320 * sm(23750, 31500, x) };
  const conZ = x => { const L = RIV.con; for (let i = 0; i < L.length - 1; i++) { const a = L[i], b = L[i + 1]; if (x >= a[0] && x <= b[0]) return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0] || 1); } return 27500; };
  const northBank = x => conZ(x) - HW.con(x, 0);
  const DAM = { x: 33125, z: 24500, rx: 3625, rz: 6250 };
  const damD = (x, z) => { const dx = (x - DAM.x) / DAM.rx, dz = (z - DAM.z) / DAM.rz, a = Math.atan2(dz, dx); return (hyp(dx, dz) - 1 - 0.07 * Math.sin(3 * a + 1) - 0.05 * Math.sin(5 * a + 0.4)) * 3625; };
  const coastX = z => 38250 + 360 * Math.sin(z / 3750) + 200 * Math.sin(z / 1170 + 0.7);
  const seaD = (x, z) => coastX(z) - x;
  const cuaD = (x, z) => segD(x, z, 35750, 29250, 39250, 31250) - 450;   // lạch đầm thông ra biển (đông nam)

  // ======================= THÀNH HOÀNG ĐẾ: hình thoi theo hai hướng vẽ của ảnh (±33°) =======================
  // toạ độ thiết kế (s, t) = đv thế giới dọc AX (xuống phải), BX (lên phải). Thành ngoài |s|,|t| < CL; Hoàng Thành |s − HC.s|,|t − HC.t| < CL2.
  const C = { x: 19000, z: 16250 }, CL = 6800, TH = 33 * Math.PI / 180, AX = [Math.cos(TH), Math.sin(TH)], BX = [Math.cos(TH), -Math.sin(TH)];
  const P = (s, t) => ({ x: C.x + s * AX[0] + t * BX[0], z: C.z + s * AX[1] + t * BX[1] });
  const DET = AX[0] * BX[1] - BX[0] * AX[1];
  const ST = (x, z) => { const dx = x - C.x, dz = z - C.z; return [(dx * BX[1] - BX[0] * dz) / DET, (AX[0] * dz - dx * AX[1]) / DET]; };
  const inCity = (x, z, p) => { const [s, t] = ST(x, z); return Math.max(Math.abs(s), Math.abs(t)) < CL - (p || 0); };
  const AXIS = -1000, HC = { s: -2000, t: AXIS }, CL2 = 3600;   // trục ngự đạo t = AXIS: Cửa Tiền → quảng trường → cửa Hoàng Thành → sân đàn → điện → tháp
  const inHoang = (x, z, p) => { const [s, t] = ST(x, z); return Math.max(Math.abs(s - HC.s), Math.abs(t - HC.t)) < CL2 - (p || 0); };
  // cổng: e = cạnh ('s+' đông nam, 't-' tây nam, 't+' đông bắc), u = vị trí dọc cạnh
  const GS = 1.12, GDOOR = 215 * GS * CONG_SX, GHALF = 560 * GS * CONG_SX, GPASS = 170;
  const XST = 2200;   // đường ngang lớn Cửa Tây – quảng trường – Cửa Đông (s = XST)
  const GATES = [
    { id: 'tien', name: 'Cửa Tiền', e: 's+', u: AXIS, k: 'db_cong_tl', flip: false },
    { id: 'tay', name: 'Cửa Tây', e: 't-', u: XST, k: 'db_cong_tl', flip: true },
    { id: 'dong', name: 'Cửa Đông', e: 't+', u: XST, k: 'db_cong_bl', flip: true }];
  const gatePt = (g, off) => { const o = off || 0; return g.e === 's+' ? P(CL + o, g.u) : g.e === 't-' ? P(g.u, -CL - o) : P(g.u, CL + o); };   // off > 0: ra ngoài thành
  const gateDir = g => g.e === 's+' ? BX : AX;
  const gateSprite = g => { const p = gatePt(g, 0), d = gateDir(g), sg = g.flip ? 1 : -1; return { x: p.x + d[0] * GDOOR * sg, z: p.z + d[1] * GDOOR * sg }; };
  const GS2 = 0.98, GDOOR2 = 215 * GS2 * CONG_SX, GHALF2 = 560 * GS2 * CONG_SX, GPASS2 = 180;
  const GATE2 = { s: HC.s + CL2, t: AXIS };
  const CITY = {
    thap: P(-3600, AXIS), dien: P(-1500, AXIS), san: P(200, AXIS),
    dienL: P(-400, AXIS - 1600), dienR: P(-400, AXIS + 1600), tsL: P(-3600, AXIS - 1600), tsR: P(-3600, AXIS + 1600),
    trong: P(700, AXIS + 750), cuaHoang: P(GATE2.s, AXIS),
    ho1: Object.assign(P(4000, AXIS - 1435), { r: 520 }), ho2: Object.assign(P(4000, AXIS + 1435), { r: 520 })   // hai hồ bán nguyệt hai bên ngự đạo
  };
  // ---- quy hoạch đường lát gạch trong thành: hình chữ nhật [s0, t0, s1, t1] (đv thế giới theo s, t) ----
  const RD = (a, b, c, d) => [Math.min(a, c), Math.min(b, d), Math.max(a, c), Math.max(b, d)];
  const ROADR = [
    RD(GATE2.s, AXIS - 170, CL, AXIS + 170),                 // ngự đạo ngoài: Cửa Tiền → cửa Hoàng Thành
    RD(XST - 150, -CL, XST + 150, CL),                       // đường ngang lớn Cửa Tây – Cửa Đông
    RD(-6200, -5350, XST, -5050), RD(-6200, 3050, XST, 3350), RD(-6350, -5350, -6050, 3350),   // vành đai Hoàng Thành
    RD(XST + 150, -3900, 6600, -3700), RD(XST + 150, 1700, 6600, 1900), RD(4900, -6600, 5100, 6600),   // khu trước: hai đại lộ song song ngự đạo, đường dọc
    RD(-6600, 4900, 6600, 5100), RD(-2100, 3350, -1900, 6600),   // khu bắc
    RD(-6600, -6150, XST - 150, -5950),                        // phố phía nam
    // Hoàng Thành
    RD(-1100, AXIS - 170, GATE2.s, AXIS + 170),              // ngự đạo trong
    RD(-2400, -4400, -2200, 2400), RD(-5400, -3400, 1400, -3200), RD(-5400, 1200, 1400, 1400)
  ];
  const PLAZAR = [
    RD(GATE2.s, AXIS - 1300, 2900, AXIS + 1300),             // quảng trường trước cửa Hoàng Thành
    RD(-700, AXIS - 900, 1100, AXIS + 900),                  // sân chầu quanh sân đàn
    RD(-4500, AXIS - 900, -2700, AXIS + 900),                // sân tháp Cánh Tiên
    RD(-1950, AXIS - 520, -1050, AXIS + 520),                // thềm trước điện
    RD(CL - 300, AXIS - 260, CL + 600, AXIS + 260), RD(XST - 260, -CL - 600, XST + 260, -CL + 300), RD(XST - 260, CL - 300, XST + 260, CL + 600)   // sân lát trước ba cổng
  ];
  const inR = (q, s, t, m) => s > q[0] - (m || 0) && s < q[2] + (m || 0) && t > q[1] - (m || 0) && t < q[3] + (m || 0);
  const onPave = (x, z, m) => { const [s, t] = ST(x, z); return ROADR.some(q => inR(q, s, t, m)) || PLAZAR.some(q => inR(q, s, t, m)); };
  const pond1 = (h, sg, x, z) => { const dx = x - h.x, dz = z - h.z; return Math.max(hyp(dx, dz) - h.r, sg * (dx * BX[0] + dz * BX[1]) - 40); };   // nửa tròn, mặt phẳng quay về ngự đạo
  const pondD = (x, z) => Math.min(pond1(CITY.ho1, 1, x, z), pond1(CITY.ho2, -1, x, z));
  const riverD = (x, z) => RIVD.con(x, z) - HW.con(x, z);
  const waterD = (x, z) => Math.min(riverD(x, z), damD(x, z), seaD(x, z), cuaD(x, z), pondD(x, z));
  const inWater = (x, z, pad) => waterD(x, z) < (pad || 0);

  // ---- các nơi chính (ngoài thành) ----
  const BEN = { x: 22250, z: northBank(22250) - 50 };  // bến đò sông Côn (tới từ Hội An)
  const SPAWN = { x: 22250, z: BEN.z - 300 };
  const KIENMY = { x: 8125, z: 21500, r: 1800 };      // làng võ Kiên Mỹ
  const SANVO = { x: 7250, z: 20375 };                // sân tập võ đường
  const DONTHUE = { x: 12000, z: 24625, r: 1200 };    // đồn thu thuế Hắc Vân
  const BAUDA = { x: 16250, z: 24875, r: 1200 };      // làng rượu Bàu Đá
  const ANKHE = { x: 5250, z: 8500, r: 3000 };        // rừng đèo An Khê
  const BANA = { x: 4750, z: 12250, r: 1300 };        // buôn làng nhà sàn
  const HANGHO = { x: 2875, z: 4750, r: 600 };        // hang hổ
  const GUOM = { x: 2500, z: northBank(2500) - 100 }; // gươm thần thượng nguồn
  const TRAIVOI = { x: 10500, z: 9167, r: 1300 };     // trại voi
  const RUNGVOI = { x: 14750, z: 4500, r: 2000 };     // rừng phía bắc (Hắc Vân trộm voi)
  const VOILAC = { x: 18250, z: 3333 };               // chỗ voi lạc
  const MODA = { x: 23250, z: 6500, r: 1000 };        // mỏ đá ong
  const GOSANH = { x: 29750, z: 9000, r: 1200 };      // lò gốm Gò Sành
  const PHUGIA = { x: 26000, z: 23625, r: 1100 };     // làng nón Phú Gia
  const RUNGDUA = { x: 27875, z: 25375, r: 1100 };    // rừng dừa ven đầm
  const THAPDOI = { x: 32500, z: 13300 };             // tháp Đôi trên gò
  const TRAIDAM = { x: 30167, z: 19500 };             // trại của Long Nhương Tướng Quân ven đầm
  const HAITAC = { x: 34125, z: 15500, r: 1600 };     // bãi thủy tặc bờ bắc đầm
  const MUIHV = { x: 36083, z: 13000, r: 700 };       // mũi đá Hắc Vân
  const CUITU = Object.assign(gatePt(GATES[1], 700));  // cũi tù ngoài Cửa Tây
  const FIELDS = [{ x0: 14000, z0: 25375, x1: 19750, z1: 27375 }, { x0: 24250, z0: 25625, x1: 26250, z1: 27375 }];   // ruộng lúa nếp
  const inField = (x, z, p) => FIELDS.some(f => x > f.x0 - (p || 0) && x < f.x1 + (p || 0) && z > f.z0 - (p || 0) && z < f.z1 + (p || 0));

  // ---- cầu, bến (đi được trên nước) ----
  const BRIDGES = [
    { x0: BEN.x, z0: BEN.z + 20, x1: BEN.x, z1: BEN.z + 640, name: 'Bến Đò Sông Côn', w: 110 },
    { x0: 29300, z0: 23750, x1: 30400, z1: 23650, name: 'Bến Đầm', w: 100 }
  ].map(b => Object.assign(b, { x: (b.x0 + b.x1) / 2, z: (b.z0 + b.z1) / 2 }));
  const onBridge = (x, z, p) => BRIDGES.some(b => segD(x, z, b.x0, b.z0, b.x1, b.z1) < b.w + (p || 0));

  // ---- đường ngoài thành (đất) ----
  const GT = gatePt(GATES[0], 0), GTo = gatePt(GATES[0], 900), GW_ = gatePt(GATES[1], 0), GWo = gatePt(GATES[1], 900), GD = gatePt(GATES[2], 0), GDo = gatePt(GATES[2], 900);
  const GTi = gatePt(GATES[0], -500), GWi = gatePt(GATES[1], -450), GDi = gatePt(GATES[2], -450);
  const ROADS = [
    [[SPAWN.x, SPAWN.z], [22875, 25500], [23750, 23167], [GTo.x, GTo.z]],                                                     // bến → Cửa Tiền
    [[SPAWN.x, SPAWN.z], [19500, 25600], [BAUDA.x, BAUDA.z - 330], [DONTHUE.x, DONTHUE.z - 500], [KIENMY.x + 650, KIENMY.z + 500], [4000, 23750], [GUOM.x + 330, GUOM.z - 500]],   // đường ven sông về tây
    [[GWo.x, GWo.z], [13500, 22200], [11333, 21000], [KIENMY.x + 650, KIENMY.z + 500]],                                     // Cửa Tây → Kiên Mỹ
    [[KIENMY.x - 500, KIENMY.z - 500], [6250, 17000], [BANA.x + 500, BANA.z + 750], [ANKHE.x, ANKHE.z + 500], [HANGHO.x + 750, HANGHO.z + 600]],   // lên An Khê
    [[6500, 17000], [7000, 13000], [TRAIVOI.x, TRAIVOI.z + 900], [RUNGVOI.x - 650, RUNGVOI.z + 1300], [VOILAC.x - 400, VOILAC.z + 500]],   // trại voi, rừng
    [[GDo.x, GDo.z], [26000, 9333], [MODA.x + 650, MODA.z + 800]], [[26000, 9333], [GOSANH.x - 650, GOSANH.z + 750]],         // Cửa Đông → mỏ đá ong, Gò Sành
    [[GTo.x, GTo.z], [26500, 21000], [PHUGIA.x - 400, PHUGIA.z - 500], [RUNGDUA.x - 650, RUNGDUA.z - 650]],                    // Phú Gia, rừng dừa
    [[26500, 21000], [TRAIDAM.x - 400, TRAIDAM.z + 500], [THAPDOI.x - 650, THAPDOI.z + 1100]], [[TRAIDAM.x, TRAIDAM.z], [32250, 17167], [HAITAC.x - 650, HAITAC.z + 500], [MUIHV.x - 650, MUIHV.z + 650]],
    [[GDo.x, GDo.z], [28200, 13000], [THAPDOI.x - 650, THAPDOI.z + 1100]]
  ];
  const LANES = [
    [[GTo.x, GTo.z], [GT.x, GT.z]], [[GWo.x, GWo.z], [GW_.x, GW_.z]], [[GDo.x, GDo.z], [GD.x, GD.z]],
    [[BEN.x, BEN.z - 300], [BEN.x, BEN.z + 20]], [[BRIDGES[1].x0 - 600, 23900], [BRIDGES[1].x0, BRIDGES[1].z0]],
    [[CUITU.x, CUITU.z], [GWo.x, GWo.z]]
  ];
  // đường lát gạch trong thành cũng tính là đường (đặt cây, nhà tránh ra)
  for (const q of ROADR) { const a = (q[2] - q[0]) > (q[3] - q[1]); LANES.push(a ? [[P(q[0], (q[1] + q[3]) / 2).x, P(q[0], (q[1] + q[3]) / 2).z], [P(q[2], (q[1] + q[3]) / 2).x, P(q[2], (q[1] + q[3]) / 2).z]] : [[P((q[0] + q[2]) / 2, q[1]).x, P((q[0] + q[2]) / 2, q[1]).z], [P((q[0] + q[2]) / 2, q[3]).x, P((q[0] + q[2]) / 2, q[3]).z]]); }
  const segs = [], lsegs = [];
  ROADS.forEach(r => toSegs(chaikin(r, 2)).forEach(s => segs.push(s)));
  LANES.forEach(r => toSegs(r).forEach(s => lsegs.push(s)));
  const roadD = KIT.segIndex(segs), laneD = KIT.segIndex(lsegs);
  const pathD = (x, z) => Math.min(roadD(x, z), laneD(x, z) + 30, onPave(x, z) ? 0 : 1e9);
  const PLAY = (x, z) => x > 1250 && z > 1500 && z < northBank(x) + 60 && x < coastX(z) - 500 && !(x > 36500 && z > 20000);

  // ---- núi đồi An Khê (tây, tây bắc), đồi phía bắc: [x, z, r, h] ----
  const TOWERS = [];
  { const T = HK.seeded(1771), tr = (a, b) => a + T() * (b - a);
    for (let z = 1750; z < 19000; z += tr(1300, 1900)) TOWERS.push([tr(250, 1600), z, tr(700, 1000), tr(1500, 2400)]);
    for (let x = 3000; x < 37500; x += tr(1500, 2300)) TOWERS.push([x, tr(-500, 1000), tr(700, 1000), tr(1200, 2000)]);
    for (let i = 0; i < 12; i++) TOWERS.push([tr(6500, 9500), tr(2750, 6500), tr(420, 620), tr(900, 1500)]);
  }
  const towerD = (x, z) => { let d = 1e9; for (const t of TOWERS) if (!t.gone) d = Math.min(d, hyp(x - t[0], z - t[1]) - t[2]); return d; };
  // dải tường chặn đi: quanh cạnh thoi ngoài (±130) và Hoàng Thành (±105), trừ lối qua cổng
  const wallBand = (x, z) => { const [s, t] = ST(x, z), m = Math.max(Math.abs(s), Math.abs(t));
    if (Math.abs(m - CL) < 105) { for (const g of GATES) { const along = g.e === 's+' ? t : s, side = g.e === 's+' ? s : t; if ((g.e === 's+' ? s > 0 : g.e === 't-' ? t < 0 : t > 0) && Math.abs(Math.abs(side) - CL) < 160 && Math.abs(along - g.u) < GPASS) return false; } return true; }
    const s2 = s - HC.s, t2 = t - HC.t, m2 = Math.max(Math.abs(s2), Math.abs(t2));
    if (Math.abs(m2 - CL2) < 85) return !(s2 > CL2 - 140 && Math.abs(t - AXIS) < GPASS2);
    return false; };

  function waterMat(tWM) {
    return new THREE.ShaderMaterial({
      uniforms: Object.assign({ uT: U.uT, uNight: { value: 0 }, tWM: { value: tWM }, uWS: { value: 1 / W } }, THREE.UniformsUtils.clone(THREE.UniformsLib.fog)), fog: true, depthWrite: false, side: THREE.DoubleSide,
      transparent: false, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      vertexShader: 'varying vec3 vW;\n#include <fog_pars_vertex>\nvoid main(){ vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;\n#include <fog_vertex>\n}',
      fragmentShader: ['uniform float uT, uNight; varying vec3 vW;', '#include <fog_pars_fragment>', KIT.WATER_GL, HK.WFX,
        'float rh(vec2 q, float t){ return wn(q * 0.032 + vec2(t * 0.16, t * 0.05)) * 0.6 + wn(q * 0.085 - vec2(t * 0.1, t * 0.27)) * 0.4; }',
        'void main(){ float t = uT * 0.001; vec2 p = vW.xz;',
        '  float d = hkWD(p), en = hkEdgeN(p), ds = d + (en - 0.5) * 34.0;',
        '  float a = smoothstep(-34.0, 26.0, ds); if (a < 0.01) discard;',
        '  float isS = smoothstep(29000.0, 33000.0, p.x + (wn(p * 0.0005) - 0.5) * 2600.0);',   // 0 sông phù sa → 1 biển
        '  vec2 q = p - vec2(t * 30.0, t * 22.0) * (1.0 - isS) - vec2(t * 9.0, t * 6.0) * isS;',
        '  float h0 = rh(q, t), hx = rh(q + vec2(5.0, 0.0), t), hz = rh(q + vec2(0.0, 5.0), t);',
        '  float swl = sin(p.x * 0.006 - t * 0.9 + wn(p * 0.002) * 6.0) * isS;',
        '  vec3 N = normalize(vec3((h0 - hx) * 1.8 + swl * 0.08, 1.0, (h0 - hz) * 1.8)); vec3 V = normalize(cameraPosition - vW);',
        '  float fr = pow(1.0 - max(dot(N, V), 0.0), 2.0);',
        '  vec3 cS = mix(vec3(0.46, 0.40, 0.27), vec3(0.42, 0.47, 0.38), isS);',     // nông: phù sa đỏ nâu / cát biển
        '  vec3 cM = mix(vec3(0.34, 0.31, 0.22), vec3(0.18, 0.33, 0.33), isS);',
        '  vec3 cD = mix(vec3(0.22, 0.22, 0.17), vec3(0.07, 0.20, 0.24), isS);',
        '  vec3 c = mix(cS, cM, smoothstep(0.0, 120.0, d)); c = mix(c, cD, smoothstep(80.0, 360.0, d));',
        '  c *= 0.92 + 0.16 * wn(p * 0.0055 + 2.0);',
        '  float cl = smoothstep(0.42, 0.86, wn(p * 0.0012 + vec2(t * 0.012, t * 0.005)) * 0.7 + wn(p * 0.004 + 3.0) * 0.3);',
        '  vec3 sky = mix(vec3(0.38, 0.52, 0.56), vec3(0.70, 0.77, 0.78), cl);',
        '  c = mix(c, sky, clamp(0.06 + fr * 0.4 + (N.x * 0.6 - N.z * 0.4) * 0.25, 0.0, 0.5));',
        '  float fb = hkWD(p - vec2(0.0, 170.0)); float band = 1.0 - smoothstep(-70.0, 70.0, fb);',
        '  c = mix(c, c * vec3(0.45, 0.58, 0.52), band * 0.45);',
        '  vec3 L = normalize(vec3(-0.4, 0.75, 0.35)); float sp = pow(max(dot(reflect(-L, N), V), 0.0), 80.0);',
        '  c += vec3(1.0, 0.95, 0.8) * sp * 0.55 * (1.0 - uNight) * smoothstep(10.0, 60.0, d);',
        '  float wv = smoothstep(0.82, 1.0, sin(d * 0.08 - t * (1.4 + isS * 0.6) + en * 4.0)) * (1.0 - smoothstep(24.0, 140.0 + isS * 80.0, d)) * smoothstep(4.0, 16.0, d);',
        '  float foam = (1.0 - smoothstep(0.0, 20.0 + isS * 10.0, abs(ds - 8.0 - (5.0 + isS * 6.0) * sin(t * 1.3 + en * 6.0)))) * (0.55 + 0.45 * wn(p * 0.05 + t * 0.2));',
        '  c = mix(c, vec3(0.80, 0.85, 0.82), clamp(wv * (0.13 + isS * 0.12) + foam * (0.26 + isS * 0.14), 0.0, 0.55));',
        '  c += vec3(0.03) * smoothstep(0.62, 0.92, wn(vec2((p.x - t * 50.0) * 0.006, p.y * 0.03))) * (1.0 - isS) * smoothstep(30.0, 120.0, d);',
        '  c = mix(c, c * vec3(0.32, 0.4, 0.62), uNight);',
        '  { float hkA = a * mix(0.62, 0.96, smoothstep(0.0, 150.0, d)); c = hkClear(c, p, t, d, uNight, hkA); gl_FragColor = vec4(c, hkA); }', '#include <fog_fragment>', '}'].join('\n')
    });
  }

  function sparkle(scene, pts) {
    const P3 = [], PH = [], R9 = HK.seeded(4242);
    for (const p of pts) for (let i = 0; i < 16; i++) { const a = R9() * Math.PI * 2, d = 20 + R9() * 70; P3.push(p.x + Math.cos(a) * d, 12 + R9() * 130, p.z + Math.sin(a) * d * 0.7); PH.push(R9()); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P3, 3)); g.setAttribute('aP', new THREE.Float32BufferAttribute(PH, 1));
    const m = new THREE.ShaderMaterial({ uniforms: { uT: U.uT, uScale: { value: 500 }, map: { value: HK.art.glow() } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: 'attribute float aP; uniform float uT, uScale; varying float vF; void main(){ vec3 p = position; p.y += mod(uT * 0.02 + aP * 90.0, 90.0); vec4 mv = modelViewMatrix * vec4(p, 1.0); float f = pow(max(0.0, sin(uT * 0.004 + aP * 37.0)), 6.0); vF = f; gl_PointSize = 90.0 * (0.35 + f) * uScale / -mv.z; gl_Position = projectionMatrix * mv; }',
      fragmentShader: 'uniform sampler2D map; varying float vF; void main(){ vec4 c = texture2D(map, gl_PointCoord); float k = c.a * vF; if (k < 0.01) discard; gl_FragColor = vec4(mix(vec3(1.0, 0.8, 0.35), vec3(1.0, 1.0, 0.9), c.a * c.a) * k, 1.0); }' });
    const pt = new THREE.Points(g, m); pt.frustumCulled = false; pt.renderOrder = 7; scene.add(pt); return m;
  }
  function paddies(A, f, rnd) {
    const M = HK.SP.man, b = M['dc_hl_ruong5']; if (!b || !b.u) return;
    const CLS = { n: [2, 3, 10, 11], m: [4, 5, 6, 12, 13], w: [0, 1, 7, 8, 9, 14, 15] }, YEL = [0, 1, 2, 3];
    const ln = v => Math.hypot(v[0], v[1]), Uu = [b.u[0] / ln(b.u), b.u[1] / ln(b.u)], Vu = [b.v[0] / ln(b.v), b.v[1] / ln(b.v)], lu = ln(b.u);
    const vlen = c => CLS[c].reduce((s, j) => s + ln((M['dc_hl_ruong' + j] || b).v), 0) / CLS[c].length;
    const cx = (f.x0 + f.x1) / 2, cz = (f.z0 + f.z1) / 2, Rr = Math.hypot(f.x1 - f.x0, f.z1 - f.z0) / 2 + 900;
    for (let t = -Rr; t < Rr;) {
      const c = rnd() < 0.18 ? 'n' : rnd() < 0.55 ? 'm' : 'w', vl = vlen(c), tc = t + vl / 2;
      for (let s = -Rr + rnd() * lu * 0.5; s < Rr; s += lu * 0.94) {
        const x = cx + Uu[0] * s + Vu[0] * tc, z = cz + Uu[1] * s + Vu[1] * tc;
        if (x < f.x0 || x > f.x1 || z < f.z0 || z > f.z1 || inWater(x, z, 120) || pathD(x, z) < 60) continue;
        A(c === 'm' && rnd() < 0.35 ? 'dc_hl_ruongy' + YEL[(rnd() * 4) | 0] : 'dc_hl_ruong' + CLS[c][(rnd() * CLS[c].length) | 0], x, z, { block: false, s: 1.0 });
      }
      t += vl * 0.93;
    }
    for (let k = 0; k < 3; k++) { const x = f.x0 - 120 + rnd() * (f.x1 - f.x0 + 240), z = rnd() < 0.5 ? f.z0 - 140 : f.z1 + 120; A(rnd() < 0.5 ? 'hl_rom0' : 'hl_rom1', x, z, { s: 0.9 + rnd() * 0.2, flip: rnd() < 0.5 }); }
  }

  // ======================= DỰNG =======================
  let LIFE = null, MQ = null, SPARK = null, STAGE = null, FEST = null, INIT = null;
  async function build(WD) {
    const scene = HK.R.scene, low = HK.R.GFX.lv === 'thap', SP = HK.SP;
    await SP.load(); SP.clear(); SP.pitch = HK.cam.pitch; WD.skipped = 0;
    if (HK.ML_ATLAS) { Object.assign(SP.man, HK.ML_ATLAS.SPR); await HK.ML_ATLAS.load(); }
    if (KIT.DT_SPR) { Object.assign(SP.man, KIT.DT_SPR); await KIT.dtAtlas(); }
    if (HK.HL && HK.HL.atlas) { Object.assign(SP.man, HK.HL.HL_SPR); await HK.HL.atlas(); }
    if (HK.HA && HK.HA.atlas) { Object.assign(SP.man, HK.HA.HA_SPR); await HK.HA.atlas(); }
    Object.assign(SP.man, DB_SPR); await dbAtlas();
    const V2 = HK.MAP_VL2 ? await HK.MAP_VL2.load() : null;
    if (V2 && V2.A) for (const k in HK.MAP_VL2.MAN.up) { const e = HK.MAP_VL2.MAN.up[k]; SP.man[k] = Object.assign({ k: e.k, w: e.w, h: e.h, ax: e.ax, ay: e.ay }, e.r ? { r: e.r } : {}); }
    const ASP = V2 && V2.B && HK.ASP ? HK.ASP : null; if (ASP) ASP.items = [];
    const has = k => !!SP.man[k];
    const ZONES = [
      { name: 'Bến Đò Sông Côn', x: BEN.x, z: BEN.z, r: 450 }, { name: 'Tháp Cánh Tiên', x: CITY.thap.x, z: CITY.thap.z, r: 1100 }, { name: 'Sân Đàn', x: CITY.san.x, z: CITY.san.z, r: 1000 },
      { name: 'Cửa Tiền', x: GT.x, z: GT.z, r: 500 }, { name: 'Cửa Tây', x: GW_.x, z: GW_.z, r: 500 }, { name: 'Cửa Đông', x: GD.x, z: GD.z, r: 500 },
      { name: 'Quảng Trường Hoàng Thành', x: P(2250, AXIS).x, z: P(2250, AXIS).z, r: 1100 }, { name: 'Hoàng Thành', x: P(HC.s, HC.t).x, z: P(HC.s, HC.t).z, r: 3800 }, { name: 'Ngự Đạo', x: P(4800, AXIS).x, z: P(4800, AXIS).z, r: 1500 },
      { name: 'Phố Đại Lộ', x: P(4500, -3800).x, z: P(4500, -3800).z, r: 1600 }, { name: 'Phố Đại Lộ', x: P(4500, 1800).x, z: P(4500, 1800).z, r: 1600 }, { name: 'Chợ Cửa Tây', x: P(XST + 1300, -6200).x, z: P(XST + 1300, -6200).z, r: 1000 },
      { name: 'Đền Tháp Cổ', x: P(-4300, 4900).x, z: P(-4300, 4900).z, r: 1800 }, { name: 'Trại Lính', x: P(4300, 5000).x, z: P(4300, 5000).z, r: 1700 }, { name: 'Bãi Tập Voi', x: P(0, 5000).x, z: P(0, 5000).z, r: 1400 }, { name: 'Thành Hoàng Đế', x: C.x, z: C.z, r: 8500 },
      { name: 'Làng Võ Kiên Mỹ', x: KIENMY.x, z: KIENMY.z, r: KIENMY.r + 200 }, { name: 'Đồn Thu Thuế', x: DONTHUE.x, z: DONTHUE.z, r: DONTHUE.r + 200 },
      { name: 'Làng Rượu Bàu Đá', x: BAUDA.x, z: BAUDA.z, r: BAUDA.r + 300 }, { name: 'Buôn Làng An Khê', x: BANA.x, z: BANA.z, r: BANA.r + 250 },
      { name: 'Hang Hổ', x: HANGHO.x, z: HANGHO.z, r: HANGHO.r + 300 }, { name: 'Đèo An Khê', x: ANKHE.x, z: ANKHE.z, r: 6000 },
      { name: 'Thượng Nguồn Sông Côn', x: GUOM.x, z: GUOM.z, r: 700 }, { name: 'Trại Voi', x: TRAIVOI.x, z: TRAIVOI.z, r: TRAIVOI.r + 250 },
      { name: 'Rừng Phía Bắc', x: RUNGVOI.x, z: RUNGVOI.z, r: 4000 }, { name: 'Mỏ Đá Ong', x: MODA.x, z: MODA.z, r: MODA.r + 300 },
      { name: 'Lò Gốm Gò Sành', x: GOSANH.x, z: GOSANH.z, r: GOSANH.r + 300 }, { name: 'Làng Nón Phú Gia', x: PHUGIA.x, z: PHUGIA.z, r: PHUGIA.r + 300 },
      { name: 'Rừng Dừa', x: RUNGDUA.x, z: RUNGDUA.z, r: RUNGDUA.r + 200 }, { name: 'Tháp Đôi', x: THAPDOI.x, z: THAPDOI.z, r: 700 },
      { name: 'Trại Ven Đầm', x: TRAIDAM.x, z: TRAIDAM.z, r: 600 }, { name: 'Bãi Thủy Tặc', x: HAITAC.x, z: HAITAC.z, r: HAITAC.r + 300 },
      { name: 'Mũi Đá Hắc Vân', x: MUIHV.x, z: MUIHV.z, r: MUIHV.r + 300 }, { name: 'Đầm Thị Nại', x: DAM.x, z: DAM.z, r: 6500 },
      { name: 'Sông Côn', x: 17500, z: 29500, r: 20000 }, { name: 'Đồ Bàn', x: W / 2, z: H / 2, r: 50000 }
    ];

    // ---- mặt nạ nền ----
    const MS = low ? 640 : 1280, ma = new Uint8ClampedArray(MS * MS * 4), mb = new Uint8ClampedArray(MS * MS * 4);
    const yards = [[BEN.x, BEN.z - 150, 380, 0.45], [KIENMY.x, KIENMY.z, 820, 0.5], [SANVO.x, SANVO.z, 420, 0.75], [DONTHUE.x, DONTHUE.z, 520, 0.6], [BAUDA.x, BAUDA.z - 250, 520, 0.5],
      [BANA.x, BANA.z, 620, 0.55], [TRAIVOI.x, TRAIVOI.z, 680, 0.62], [MODA.x, MODA.z, 600, 0.8], [GOSANH.x, GOSANH.z, 640, 0.6], [PHUGIA.x, PHUGIA.z, 520, 0.45],
      [TRAIDAM.x, TRAIDAM.z, 480, 0.55], [HAITAC.x, HAITAC.z, 650, 0.5], [MUIHV.x, MUIHV.z, 420, 0.45], [HANGHO.x, HANGHO.z, 360, 0.5], [THAPDOI.x, THAPDOI.z, 560, 0.45]];
    const paint = () => {
      for (let j = 0; j < MS; j++) for (let i = 0; i < MS; i++) {
        const x = (i + 0.5) / MS * W, z = (j + 0.5) / MS * H, p = (j * MS + i) * 4;
        const f1 = HK.fbm(x / 1500 + 4, z / 1500 - 2, 3), f2 = HK.fbm(x / 1100 + 13, z / 1100 - 4, 3), f3 = HK.fbm(x / 520 - 3, z / 520 + 11, 2);
        let dark = sm(0.0, 0.36, f1) * 0.6;
        const td = towerD(x, z); dark += 0.5 * sm(500, 60, td);
        if (x < 9500 && z < 17500) dark += 0.3 * sm(9500, 6000, x) * sm(17500, 14000, z);   // rừng An Khê
        if (z < 7000) dark += 0.25 * sm(7000, 4000, z);
        dark += 0.22 * HK.softOut(PLAY, x, z);
        let dry = Math.max(sm(0.15, 0.45, f2) * 0.55, sm(0.3, 0.55, f3) * 0.35);
        let dirt = sm(0.5, 0.7, f3) * 0.18;
        const cx = coastX(z), sand = Math.max(sm(cx - 900, cx - 450, x), sm(-120, -320, -damD(x, z)) * 0.0 + sm(260, 40, damD(x, z)) * 0.55, sm(34300, 37700, x + 1100 * HK.fbm(x / 2400 + 7.3, z / 2400 - 3.1, 3) + 160 * HK.noise(x / 360 + 1.7, z / 360 + 4.4)) * 0.9);   // bản 389: bờ cát phía đông chuyển dần ra thảm cỏ (trước là đường cắt thẳng ở x = 36000)
        dry = Math.max(dry, sand * 0.9); dirt = Math.max(dirt, sand * 0.5);
        const [s, t] = ST(x, z), m = Math.max(Math.abs(s), Math.abs(t));
        if (m < CL + 500) { const kin = sm(CL + 500, CL - 200, m), om = sm(0.35, 0.75, HK.fbm(x / 2600 + 3, z / 2600 - 8, 3)) * 0.55 + 0.1 * HK.noise(x / 500, z / 500);   // cát vàng loang xanh nhẹ
          dry = HK.lerp(dry, HK.lerp(0.92, 0.55, om), kin); dirt = HK.lerp(dirt, HK.lerp(0.55, 0.12, om), kin); dark *= 1 - 0.7 * kin; }                  // trong thành: cỏ khô, đất đỏ
        { const m2 = Math.max(Math.abs(s - HC.s), Math.abs(t - HC.t)); if (m2 < CL2) dirt = Math.max(dirt, 0.5 * sm(CL2, CL2 - 400, m2) * (0.85 + 0.15 * HK.noise(x / 300, z / 300))); dirt = Math.max(dirt, 0.55 * sm(300, 80, Math.abs(m2 - CL2))); }
        dirt = Math.max(dirt, 0.6 * sm(380, 90, Math.abs(m - CL)));                                  // chân tường đá ong
        for (const y of yards) { const d = hyp(x - y[0], (z - y[1]) * 1.2); if (d < y[2]) dirt = Math.max(dirt, sm(y[2], y[2] * 0.4, d) * y[3] * (0.8 + 0.2 * HK.noise(x / 240, z / 240))); }
        { const d = hyp(x - THAPDOI.x, (z - THAPDOI.z + 120) * 1.35) * (1 + 0.08 * HK.noise(x / 420 + 2.1, z / 420 - 5.3));   // tháp Đôi: nền đất nâu vàng dưới chân đế, nhạt dần (ombre) ra thảm cỏ
          if (d < 2100) { const k = sm(2100, 950, d); dirt = Math.max(dirt, 0.78 * k); dry = Math.max(dry, 0.8 * k); dark *= 1 - 0.75 * k; } }
        { const d = hyp(x - CITY.san.x, (z - CITY.san.z) * 1.15); if (d < 1800) dirt = Math.max(dirt, sm(1800, 800, d) * 0.6); }   // quanh sân đàn
        if (inField(x, z, 60)) { dirt = Math.max(dirt, 0.55); dry *= 0.4; }
        dirt = Math.max(dirt, 0.55 * sm(260, 40, td) * (0.6 + 0.4 * HK.noise(x / 200, z / 200)));
        const rd = roadD(x, z), ld = laneD(x, z);
        const rw = 72 + 14 * HK.noise(x / 420 + 1.3, z / 420 - 7.1), lw = 46 + 9 * HK.noise(x / 300 - 4.2, z / 300 + 2.6);
        const rsR = rw - rd, rsL = lw - ld, rs = Math.max(rsR, rsL);
        let mud = 0, wet = 0;
        let wd0 = waterD(x, z); if (wd0 < 320) wd0 += 18 * HK.noise(x / 300 + 3.7, z / 300 - 1.9) + 6 * HK.noise(x / 95 - 8.1, z / 95 + 2.3);
        if (wd0 < 320) { wet = Math.max(wet, sm(320, 0, wd0) * 0.55 * (1 - sand)); mud = Math.max(mud, sm(220, 0, wd0) * 0.65 * (1 - sand * 0.8)); }
        if (wd0 < 0) { mud = 1; wet = 0.8; }
        ma[p] = HK.clamp(dark, 0, 1) * 255; ma[p + 1] = HK.clamp(dry, 0, 1) * 255; ma[p + 2] = HK.clamp(dirt, 0, 1) * 255; ma[p + 3] = HK.clamp((rs + 60) / 180, 0, 1) * 255;
        mb[p] = mud * 255; mb[p + 1] = wet * 255; mb[p + 2] = HK.clamp((120 - waterD(x, z)) / 480, 0, 1) * 255; mb[p + 3] = HK.clamp((rsR - rsL + 25) / 30, 0, 1) * sm(-80, -20, rsR) * 255;
      }
    };
    { const t0 = performance.now(); paint(); WD.paintMs = Math.round(performance.now() - t0); }
    HK.blurMask(ma, MS, W, [0, 1, 2], 110); HK.blurMask(mb, MS, W, [0, 1], 70);   // bản 391: mảng nền loang dần
    const maskA = new THREE.DataTexture(ma, MS, MS, THREE.RGBAFormat), maskB = new THREE.DataTexture(mb, MS, MS, THREE.RGBAFormat);
    for (const t of [maskA, maskB]) { t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; }
    const gpl = new THREE.PlaneGeometry(W, H); gpl.rotateX(-Math.PI / 2); gpl.translate(W / 2, 0, H / 2);
    const ground = new THREE.Mesh(gpl, KIT.groundMaterial(maskA, maskB, { k: W / 512 })); ground.receiveShadow = true; ground.renderOrder = -2; scene.add(ground); WD.ground = ground;
    const far = new THREE.Mesh(new THREE.PlaneGeometry(110000, 110000).rotateX(-Math.PI / 2).translate(W / 2, -6, H / 2), new THREE.MeshLambertMaterial({ color: 0x4a603a, depthWrite: false }));
    far.renderOrder = -3; scene.add(far);
    WD.mask = { a: ma, b: mb, n: MS };

    // ---- nước: sông Côn, đầm, biển, hồ bán nguyệt ----
    const wm = waterMat(maskB); HK.on('night', k => wm.uniforms.uNight.value = k);
    for (const [x0, z0, x1, z1] of [[-2500, 24500, 32000, H + 1500], [28750, 17250, W + 4000, H + 1500], [36000, -2500, W + 4000, 18000], [CITY.ho1.x - 620, CITY.ho1.z - 620, CITY.ho1.x + 620, CITY.ho1.z + 620], [CITY.ho2.x - 620, CITY.ho2.z - 620, CITY.ho2.x + 620, CITY.ho2.z + 620]]) {
      const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0); g.rotateX(-Math.PI / 2); g.translate((x0 + x1) / 2, WATER_Y, (z0 + z1) / 2); const m = new THREE.Mesh(g, wm); m.renderOrder = -1.2; m.frustumCulled = false; scene.add(m); }
    WD.blockFn((x, z) => inWater(x, z, -25) && !onBridge(x, z));
    WD.blockFn((x, z) => !PLAY(x, z) && !onBridge(x, z));
    WD.blockFn(wallBand);

    // ======================= CẢNH VẬT (ảnh) =======================
    const ADJK = { build: 1.0, prop: 1, tree: 0.93, bamboo: 0.93, bush: 0.85, grass: 0.75, flat: 1 };
    const ITEMS = [];
    const TALL = /^(hl_nui|hl_da6)/;
    const KEYP = []; { for (const L of ROADS.concat(LANES)) for (let i = 0; i < L.length - 1; i++) { const n = Math.max(1, Math.ceil(hyp(L[i + 1][0] - L[i][0], L[i + 1][1] - L[i][1]) / 120)); for (let j = 0; j < n; j++) KEYP.push([L[i][0] + (L[i + 1][0] - L[i][0]) * j / n, L[i][1] + (L[i + 1][1] - L[i][1]) * j / n]); }
      for (const v of Object.values(S0)) { if (typeof v[0] === 'number') KEYP.push(v); else for (const p of v) KEYP.push(p); }
      for (const p of [BEN, SPAWN, KIENMY, SANVO, DONTHUE, BAUDA, BANA, HANGHO, GUOM, TRAIVOI, VOILAC, MODA, GOSANH, PHUGIA, TRAIDAM, HAITAC, MUIHV, CUITU, CITY.san, CITY.trong, CITY.cuaHoang]) KEYP.push([p.x, p.z]); }
    const hides = (k, x, z, s) => { const e = SP.man[k]; if (!e) return false; const w = e.w * s * 0.36, d = e.h * s * 0.88 / 0.613; return KEYP.some(p => Math.abs(p[0] - x) < w && p[1] < z - 20 && p[1] > z - d); };
    for (const T of TOWERS) { const k0 = T[3] > 1600 ? 'hl_nui0' : T[3] > 800 ? 'hl_nui4' : 'hl_nui3', e0 = SP.man[k0]; if (e0 && hides(k0, T[0], T[1], HK.clamp(T[3] / e0.h, 0.35, 2.6))) T.gone = 1; }
    const A = (k, x, z, o) => { o = o || {}; if (!has(k)) return null; const e = SP.man[k];
      if ((o.tall || TALL.test(k)) && !o.nohide && hides(k, x, z, o.s || 1)) return null;
      if (!/^(db_cong|tuong_dbcong)/.test(k) && e.k !== 'grass' && e.k !== 'flat' && inCity(x, z, -900)) { const hw = e.w * (o.s || 1) * 0.35; for (const ox of [-hw, 0, hw]) for (let dz = 0; dz <= 420; dz += 35) if (wallBand(x + ox, z + dz)) return null; }   // ảnh nghiêng về phía máy quay không được cắt qua tường 3D
      const raw = /^(hl_|dc_hl_|ha_|dc_ha_|w_ha_|db_)/.test(k), o2 = Object.assign(raw ? { raw: true } : {}, o, { s: (o.s || 1) * (raw ? 1 : ADJK[e.k] || 1) });
      const it = SP.add(k, x, z, o2); if (!it) return null; const d = { key: k, x, z, s: it.s, flip: it.flip, e: it.e, o }; ITEMS.push(d); return d; };
    const FREE = new Map(), cellK = (x, z) => Math.floor(x / 160) + ',' + Math.floor(z / 160);
    const mark = (x, z, r) => { for (let i = Math.floor((x - r) / 160); i <= Math.floor((x + r) / 160); i++) for (let j = Math.floor((z - r) / 160); j <= Math.floor((z + r) / 160); j++) FREE.set(i + ',' + j, 1); };
    const free = (x, z) => !FREE.has(cellK(x, z));
    const KEEP = [[SPAWN.x, SPAWN.z, 380], [BEN.x, BEN.z, 300], [SANVO.x, SANVO.z, 420], [CUITU.x, CUITU.z, 260], [HANGHO.x, HANGHO.z, 360], [VOILAC.x, VOILAC.z, 300], [MUIHV.x, MUIHV.z, 380], [GUOM.x, GUOM.z, 260], [CITY.cuaHoang.x, CITY.cuaHoang.z, 700]];
    for (const [x, z, r] of KEEP) mark(x, z, r);
    for (const b of BRIDGES) { mark(b.x0, b.z0, 140); mark(b.x1, b.z1, 140); }
    for (const g of GATES) { for (const o of [-900, 0, 900]) { const p = gatePt(g, o); mark(p.x, p.z, 520); } }
    
    const okSpot = (x, z, rd) => PLAY(x, z) && !inWater(x, z, 60) && pathD(x, z) > (rd || 90) && towerD(x, z) > 40 && !WD.blocked(x, z) && free(x, z) && !onBridge(x, z, 80) && !wallBand(x, z);
    const D = (k, x, z, s) => A(k, x, z, { block: false, s: s || sr(0.8, 1.15), flip: R() < 0.5 });

    // ======================= THÀNH HOÀNG ĐẾ =======================
    // ---- cổng (ảnh); dải tường chặn hai bên lối qua cổng ----
    // ---- ảnh cổng: khối riêng (không qua SP.build) để mỗi cột ảnh mang độ sâu của đoạn tường tại chỗ đó ----
    // Tấm ảnh phẳng chỉ có MỘT độ sâu (ở điểm neo) nhưng tường chạy chéo: vách trái gần máy quay hơn, vách phải xa hơn → người đứng sau
    // vách (trong thành) bị vẽ đè lên vách. Bẻ tấm ảnh dọc hướng nhìn theo x (cắt xiên Sh): trên màn hình y nguyên, độ sâu = đường tường.
    // Hai lớp: vách + cửa (khóa gốc) và vòm trên đầu cửa (CONG_TOP, đẩy thêm CONG_D về phía máy quay). Tự mờ khi nhân vật đứng sau cổng.
    GATEM = [];
    { const SPm = HK.SP, P0 = SPm.pitch || 0.66, sP = Math.sin(P0), cP = Math.cos(P0), rot = new THREE.Matrix4().makeRotationX(-P0), geo0 = new THREE.PlaneGeometry(1, 1); geo0.translate(0.5, 0.5, 0);
      const mk = (key, x, z, s, flip, dir, fwd) => { const e = SPm.man[key]; if (!e) return null;
        const mat = new THREE.MeshBasicMaterial({ map: HK.VL.T('spr/' + key + '.webp'), alphaTest: 0.5, side: THREE.DoubleSide });
        const k = dir[1] / dir[0] * cP, y0 = WD.height(x, z) + fwd * sP, z0 = z + fwd * cP;
        const Sh = new THREE.Matrix4().set(1, 0, 0, 0, k * sP, 1, 0, 0, k * cP, 0, 1, 0, 0, 0, 0, 1);
        const M = new THREE.Matrix4().makeTranslation(x, y0, z0).multiply(Sh).multiply(rot).multiply(new THREE.Matrix4().makeScale(flip ? -e.w * s : e.w * s, e.h * s, 1)).multiply(new THREE.Matrix4().makeTranslation(-e.ax, -e.ay, 0));
        const m = new THREE.Mesh(geo0, mat); m.matrixAutoUpdate = false; m.matrix.copy(M); m.frustumCulled = false; scene.add(m);
        return { m, mat, x, y0, z0, k, corners: [[0, 0], [1, 0], [0, 1], [1, 1]].map(([u, v]) => new THREE.Vector3(u, v, 0).applyMatrix4(M)) }; };
      const gate = (key, x, z, s, flip, dir) => { const lo = mk(key, x, z, s, flip, dir, 0), hi = mk(CONG_TOP[key], x, z, s, flip, dir, CONG_D); if (lo) GATEM.push({ lo, hi, f: 1, sP, cP });
        ITEMS.push({ key, x, z, s, flip, e: SPm.man[key], o: { block: false } }); };   // ITEMS: bản đồ nhỏ vẫn vẽ chân cổng
      for (const g of GATES) { const p = gateSprite(g); gate(g.k, p.x, p.z, GS, g.flip, gateDir(g)); }
      { const p = CITY.cuaHoang, sp = { x: p.x - BX[0] * GDOOR2, z: p.z - BX[1] * GDOOR2 }; gate('db_cong_tl', sp.x, sp.z, GS2, false, BX); }
      HK.on('night', kk => { for (const G of GATEM) for (const L of [G.lo, G.hi]) if (L) L.mat.color.setRGB(HK.lerp(1, 0.42, kk), HK.lerp(1, 0.47, kk), HK.lerp(1, 0.66, kk)); }); }
    // ---- tường đá ong 3D: hai bộ (đổ nát / dựng lại), đổi theo nhiệm vụ; Hoàng Thành tường thấp hơn ----
    const WALL = { ruin: [], full: [] };
    { const T = HK.VL.tex, cv = T['cv_db_tuongvan'];
      const mkTex = () => { if (!cv) return null; const t = new THREE.CanvasTexture(cv); t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.ClampToEdgeWrapping; t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; return t; };
      const G = () => ({ pos: [], nor: [], uv: [], T: { pos: [], nor: [], uv: [] } });   // T: mặt trên (vân gờ tường lát gạch rêu)
      const LC = h => new THREE.Color(h).convertSRGBToLinear();
      const quad = (g, a, b, c, d, n, ua, va, ub, vb) => { for (const [p, u, v] of [[a, ua, va], [b, ub, va], [c, ub, vb], [a, ua, va], [c, ub, vb], [d, ua, vb]]) { g.pos.push(p[0], p[1], p[2]); g.nor.push(n[0], n[1], n[2]); g.uv.push(u, v); } };
      const box = (g, cx, cz, dx, dz, w, h, d, y0, TU, vb, vt, u0, top) => {
        const nx = -dz, nz = dx, hw = w / 2, hd = d / 2, y1 = y0 + h, V = (a, b, y) => [cx + dx * a + nx * b, y, cz + dz * a + nz * b];
        const ua = u0 - hw / TU, ub = u0 + hw / TU, ta = hd / TU;
        quad(g, V(-hw, hd, y0), V(hw, hd, y0), V(hw, hd, y1), V(-hw, hd, y1), [nx, 0, nz], ua, vb, ub, vt);
        quad(g, V(hw, -hd, y0), V(-hw, -hd, y0), V(-hw, -hd, y1), V(hw, -hd, y1), [-nx, 0, -nz], ua, vb, ub, vt);
        quad(g, V(-hw, -hd, y0), V(-hw, hd, y0), V(-hw, hd, y1), V(-hw, -hd, y1), [-dx, 0, -dz], -ta, vb, ta, vt);
        quad(g, V(hw, hd, y0), V(hw, -hd, y0), V(hw, -hd, y1), V(hw, hd, y1), [dx, 0, dz], -ta, vb, ta, vt);
        quad(g.T, V(-hw, hd, y1), V(hw, hd, y1), V(hw, -hd, y1), V(-hw, -hd, y1), [0, 1, 0], ua, 0, ub, 1); };
      const mesh = (g, mat, ro) => { if (!g.pos.length) return null; const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(g.pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(g.nor, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(g.uv, 2));
        const m = new THREE.Mesh(geo, mat); m.castShadow = m.receiveShadow = true; m.renderOrder = ro; m.visible = false; scene.add(m); return m; };
      const ring = (s0, t0, L, gaps) => { const SEG = [];
        const edge = (e, a0, a1, fixed) => { const gg = gaps.filter(g => g.e === e).map(g => [g.c - g.h, g.c + g.h]); let u = a0; const iv = [];
          for (const [g0, g1] of gg.sort((p, q) => p[0] - q[0])) { if (g0 > u) iv.push([u, g0]); u = Math.max(u, g1); } if (u < a1) iv.push([u, a1]);
          for (const [a, b] of iv) if (b - a > 120) SEG.push(e[0] === 's' ? [P(fixed, a), P(fixed, b)] : [P(a, fixed), P(b, fixed)]); };
        edge('s+', t0 - L, t0 + L, s0 + L); edge('s-', t0 - L, t0 + L, s0 - L); edge('t-', s0 - L, s0 + L, t0 - L); edge('t+', s0 - L, s0 + L, t0 + L); return SEG; };
      const OUT = ring(0, 0, CL, GATES.map(g => ({ e: g.e, c: g.u + GDOOR * (g.flip ? 1 : -1), h: GHALF * 1.08 })));   // tường 3D dừng trước hai cánh tường vẽ sẵn trong ảnh cổng (không cắt ngang ảnh)
      const INN = ring(HC.s, HC.t, CL2, [{ e: 's+', c: AXIS - GDOOR2, h: GHALF2 * 1.08 }]);
      const RR = HK.seeded(1773), gF = G(), gR = G(), gC = G();
      const build1 = (SEGS, WH, WT, TU, corner) => {
        for (const [A0, B0] of SEGS) { const len = hyp(B0.x - A0.x, B0.z - A0.z), dx = (B0.x - A0.x) / len, dz = (B0.z - A0.z) / len, cx = (A0.x + B0.x) / 2, cz = (A0.z + B0.z) / 2;
          box(gF, cx, cz, dx, dz, len, WH, WT, 0, TU, 0, 1, len / 2 / TU);
          for (let a = 0; a < len - 40;) { const L2 = Math.min(len - a, 200 + RR() * 380), h = RR() < 0.18 ? 40 + RR() * 60 : WH * (0.3 + RR() * 0.4), c = a + L2 / 2 - len / 2;
            box(gR, cx + dx * c, cz + dz * c, dx, dz, L2 - 8, h, WT * (0.8 + RR() * 0.25), 0, TU, 0, h / WH, (a + L2 / 2) / TU); a += L2; } }
        for (const k of corner) { const c = P(k[0], k[1]), q = WT * 1.8;
          box(gF, c.x, c.z, AX[0], AX[1], q, WH + 60, q, 0, TU, 0, 1, 0.3);
          box(gR, c.x, c.z, AX[0], AX[1], q * 0.92, WH * 0.55, q * 0.92, 0, TU, 0, 0.55, 0.3); } };
      build1(OUT, WALL_H, 170, 668, [[-CL, -CL], [CL, -CL], [-CL, CL], [CL, CL]]);
      build1(INN, WALL_H2, 130, 537, [[HC.s - CL2, HC.t - CL2], [HC.s + CL2, HC.t - CL2], [HC.s - CL2, HC.t + CL2], [HC.s + CL2, HC.t + CL2]]);
      const tW = mkTex(), mW = new THREE.MeshLambertMaterial(tW ? { map: tW } : { color: LC(0xa0482c) });
      const cvT = T['cv_db_tuongtren'], tT = cvT ? (() => { const t = new THREE.CanvasTexture(cvT); t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.ClampToEdgeWrapping; t.encoding = THREE.sRGBEncoding; t.anisotropy = 8; return t; })() : null, mT = new THREE.MeshLambertMaterial(tT ? { map: tT } : { color: LC(0x8a5a40) });
      WALL.full.push(mesh(gF, mW, -1.15), mesh(gF.T, mT, -1.15)); WALL.ruin.push(mesh(gR, mW, -1.15), mesh(gR.T, mT, -1.15));
      WD.wall3d = WALL.full.concat(WALL.ruin).filter(Boolean); }

    // ---- NỀN LÁT GẠCH (như Thăng Long): đường lát chéo, sân lát thẳng (gạch đất nung 6×6 viên), viền gạch hoa sen, gạch hoa rồng ----
    const MEDS = [];   // [s, t, nửa cạnh]
    for (let s = GATE2.s + 700; s < CL - 500; s += 900) MEDS.push([s, AXIS, 140]);
    MEDS.push([2250, AXIS, 360], [-1000, AXIS, 150], [-3600, AXIS + 680, 0], [XST, 1700 + 900, 0]);
    for (const q of PLAZAR.slice(2)) MEDS.push([(q[0] + q[2]) / 2, (q[1] + q[3]) / 2 + (q === PLAZAR[2] ? 640 : 0), q === PLAZAR[2] ? 200 : 0]);
    { const T = HK.VL.tex, ctex = k => { const c = T['cv_' + k]; if (!c) return null; const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.encoding = THREE.sRGBEncoding; t.anisotropy = 8; return t; };
      const tN = ctex('db_nung');
      if (tN) {
        const FL = { MN: low ? 1024 : 2048, S0: -CL - 700, SP: 2 * CL + 1400 }, MN = FL.MN, k = MN / FL.SP;
        const cv = document.createElement('canvas'); cv.width = cv.height = MN; const g = cv.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, MN, MN);
        const RRc = (q, col) => { g.fillStyle = col; g.fillRect((q[0] - FL.S0) * k, (q[1] - FL.S0) * k, (q[2] - q[0]) * k, (q[3] - q[1]) * k); };
        for (const q of ROADR) RRc(q, '#f00'); for (const q of PLAZAR) RRc(q, '#0f0');
        const im = g.getImageData(0, 0, MN, MN).data, mk = new Uint8Array(MN * MN * 4);
        for (let i = 0; i < MN * MN; i++) { mk[i * 4] = im[i * 4]; mk[i * 4 + 1] = im[i * 4 + 1]; mk[i * 4 + 3] = 255; }
        const mkT = new THREE.DataTexture(mk, MN, MN, THREE.RGBAFormat); mkT.magFilter = mkT.minFilter = THREE.LinearFilter; mkT.needsUpdate = true;
        const c0 = P(-CL - 700, -CL - 700), c1 = P(CL + 700, -CL - 700), c2 = P(CL + 700, CL + 700), c3 = P(-CL - 700, CL + 700), xs = [c0.x, c1.x, c2.x, c3.x], zs = [c0.z, c1.z, c2.z, c3.z];
        const x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs);
        const gg = new THREE.PlaneGeometry(x1 - x0, z1 - z0, 1, 1); gg.rotateX(-Math.PI / 2); gg.translate((x0 + x1) / 2, 1.2, (z0 + z1) / 2);
        const pos = gg.attributes.position, uv = gg.attributes.uv, TILE = 560;   // một viên ≈ 93 đv
        for (let i = 0; i < pos.count; i++) { const [s, t] = ST(pos.getX(i), pos.getZ(i)); uv.setXY(i, s / TILE, t / TILE); }
        const bm = new THREE.MeshLambertMaterial({ map: tN, transparent: false, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor });   // vẽ trong nhóm không trong suốt (trước nhà, tháp): không đè lên chân ảnh kiến trúc nằm dưới mặt đất
        bm.onBeforeCompile = sh => {
          Object.assign(sh.uniforms, { tMk: { value: mkT }, uK: { value: TILE }, uS0: { value: FL.S0 }, uSP: { value: FL.SP } });
          sh.fragmentShader = 'uniform sampler2D tMk; uniform float uK, uS0, uSP;\n' + sh.fragmentShader.replace('#include <map_fragment>', [
            '#include <map_fragment>',
            'vec2 hkST = vUv * uK; vec4 mk = texture2D(tMk, (hkST - uS0) / uSP);',
            'vec2 ud = mat2(0.7071, 0.7071, -0.7071, 0.7071) * vUv * 1.5;',
            'vec3 cD = mapTexelToLinear(texture2D(map, ud)).rgb * vec3(0.7, 0.64, 0.6);',
            'diffuseColor.rgb = mix(diffuseColor.rgb, cD, mk.r * (1.0 - mk.g));',
            'diffuseColor.a = max(mk.r, mk.g);'].join('\n')); };
        bm.customProgramCacheKey = () => 'dbfloor3';
        const fm = new THREE.Mesh(gg, bm); fm.renderOrder = -1.9; fm.receiveShadow = true; scene.add(fm); WD.brick = fm; WD.floorMask = { mk, MN, S0: FL.S0, SP: FL.SP };
      }
      // viền gạch hoa sen: dải phẳng dọc cạnh mỗi đường / sân, cắt chỗ giao nhau
      const cvV = T.cv_db_vien;
      if (cvV) { const tx = new THREE.CanvasTexture(cvV); tx.wrapS = THREE.RepeatWrapping; tx.wrapT = THREE.ClampToEdgeWrapping; tx.encoding = THREE.sRGBEncoding; tx.anisotropy = 8;
        const pos = [], uv = [], nor = [], HOLES = ROADR.concat(PLAZAR), CW = 30;
        const cut = (d, lo, hi, a0, a1) => { let iv = [[a0, a1]];
          for (const [hs0, ht0, hs1, ht1] of HOLES) { const [b0, b1, c0, c1] = d === 's' ? [ht0, ht1, hs0, hs1] : [hs0, hs1, ht0, ht1]; if (b0 >= hi - 0.5 || b1 <= lo + 0.5) continue;
            iv = iv.flatMap(([x0, x1]) => c1 <= x0 || c0 >= x1 ? [[x0, x1]] : [[x0, Math.min(x1, c0)], [Math.max(x0, c1), x1]].filter(([u, v]) => v - u > 1)); }
          return iv; };
        const quad = (d, lo, hi, a0, a1, w, u0) => { const ua = (a0 - u0) / w / 2, ub = (a1 - u0) / w / 2, Cc = d === 's' ? [[a0, lo], [a1, lo], [a1, hi], [a0, hi]] : [[lo, a0], [hi, a0], [hi, a1], [lo, a1]], Uv = d === 's' ? [[ua, 0], [ub, 0], [ub, 1], [ua, 1]] : [[ua, 0], [ua, 1], [ub, 1], [ub, 0]];
          for (const i of [0, 1, 2, 0, 2, 3]) { const p = P(Cc[i][0], Cc[i][1]); pos.push(p.x, 1.6, p.z); uv.push(Uv[i][0], Uv[i][1]); nor.push(0, 1, 0); } };
        const ring = q => { const [s0, t0, s1, t1] = q, w = CW;
          for (const [lo, hi] of [[t0 - w, t0], [t1, t1 + w]]) for (const [a, b] of cut('s', lo, hi, s0 - w, s1 + w)) quad('s', lo, hi, a, b, w, s0 - w);
          for (const [lo, hi] of [[s0 - w, s0], [s1, s1 + w]]) for (const [a, b] of cut('t', lo, hi, t0, t1)) quad('t', lo, hi, a, b, w, t0); };
        for (const q of HOLES) ring(q);
        const gm = new THREE.BufferGeometry(); gm.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); gm.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); gm.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
        const m = new THREE.Mesh(gm, new THREE.MeshLambertMaterial({ map: tx, color: new THREE.Color(0.36, 0.29, 0.26), depthWrite: false, side: THREE.DoubleSide })); m.renderOrder = -1.87; m.receiveShadow = true; scene.add(m); WD.curbs = m; }
      // gạch hoa rồng
      const cvR = T.cv_db_rong;
      if (cvR) { const t = new THREE.CanvasTexture(cvR); t.encoding = THREE.sRGBEncoding; t.anisotropy = 8; const pos = [], uv = [], nor = [];
        for (const [s, tt, r] of MEDS) { if (!r) continue; const q = [P(s - r, tt - r), P(s + r, tt - r), P(s + r, tt + r), P(s - r, tt + r)], U4 = [[0, 0], [1, 0], [1, 1], [0, 1]];
          for (const i of [0, 1, 2, 0, 2, 3]) { pos.push(q[i].x, 1.8, q[i].z); uv.push(U4[i][0], U4[i][1]); nor.push(0, 1, 0); } }
        const gm = new THREE.BufferGeometry(); gm.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); gm.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); gm.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
        const m = new THREE.Mesh(gm, new THREE.MeshLambertMaterial({ map: t, depthWrite: false, side: THREE.DoubleSide })); m.renderOrder = -1.85; m.receiveShadow = true; scene.add(m); WD.medallions = m; }
    }

    const TREEROW0 = ['hoe', 'bang', 'sw_cayto', 'xanh1'].filter(has);
    // ---- công trình: đặt có chừa chỗ (nền móng ảnh chặn đi), không đè đường lát ----
    const KA = 0.5;   // bản 4: kiến trúc trong thành nhỏ lại 50%, tháp Cánh Tiên nhỏ lại 70%
    const PUT = (k, p, s, f, r) => { const sc = k === 'db_thap_tl' && p === CITY.thap ? s * 0.39 : /^db_/.test(k) ? s * KA : s; if (A(k, p.x, p.z, { s: sc, flip: !!f })) mark(p.x, p.z, (r || 500) * (sc / s)); };
    // Hoàng Thành: trục chính
    PUT('db_thap_tl', CITY.thap, 2.0, 0, 900);
    PUT('db_thapsen_tl', CITY.tsL, 1.5, 0, 450); PUT('db_thapsen_tl', CITY.tsR, 1.5, 1, 450);
    PUT('db_dien_tl', CITY.dien, 1.8, 0, 800);
    PUT('db_dien_bl', CITY.dienL, 1.5, 1, 650); PUT('db_dien_bl', CITY.dienR, 1.5, 1, 650);
    PUT('db_thapsen_tl', CITY.san, 1.4 / KA, 0, 750);   // sân đàn: một tháp như cặp tháp Đôi (thay sân trụ sen: ảnh vẽ đế lệch trục lưới gạch)
    A('trong_cai', CITY.trong.x, CITY.trong.z, { s: 1.6 }); mark(CITY.trong.x, CITY.trong.z, 260);
    // Hoàng Thành: hai dãy đền tháp hai bên (sau hai đường ngang trong)
    for (const [s, k, f, sc] of [[-4600, 'db_den_tl', 0, 1.4], [-3000, 'db_thapsen_bl', 0, 1.3], [-1200, 'db_den_tl', 0, 1.4], [600, 'db_lo_tl', 0, 1.0]]) { PUT(k, P(s, -4000), sc, f, 480); }
    for (const [s, k, f, sc] of [[-4600, 'db_den_tl', 1, 1.4], [-3000, 'db_thapsen_bl', 1, 1.3], [-1200, 'db_den_tl', 1, 1.4], [600, 'db_dien_bl', 0, 1.2]]) { PUT(k, P(s, 2000), sc, f, 480); }
    PUT('db_thapsen_tl', P(1000, -2550), 1.2, 0, 420); PUT('db_thapsen_tl', P(1000, 550), 1.2, 1, 420);   // hai tháp nhỏ hai bên cửa Hoàng Thành (phía trong)
    // vườn trong Hoàng Thành: hàng cây hai bên đường ngang trong, cây rải ở chỗ trống
    for (const tt of [-3300, 1300]) for (const sd of [-1, 1]) { let i = 0; for (let s = -5200; s < 1300; s += 420) { const t = tt + sd * 220, p = P(s, t); if (Math.abs(s + 2300) > 260 && okSpot(p.x, p.z, 60) && !PLAZAR.some(q => inR(q, s, t, 40))) { if (i % 2) A(pick(TREEROW0), p.x, p.z, { s: 0.9, flip: R() < 0.5 }); else A('den_da', p.x, p.z, { block: false }); } i++; } }
    for (let n = 0, tr = 0; tr < 4000 && n < (low ? 40 : 80); tr++) { const s = sr(HC.s - CL2 + 300, HC.s + CL2 - 300), t = sr(HC.t - CL2 + 300, HC.t + CL2 - 300), p = P(s, t);
      if (ROADR.some(q => inR(q, s, t, 200)) || PLAZAR.some(q => inR(q, s, t, 220)) || !okSpot(p.x, p.z, 200)) continue; A(pick(['hoe', 'bang', 'xanh1', 'da', 'sw_cayto', 'caynho', 'ml_banglang'].filter(has)), p.x, p.z, { s: sr(0.9, 1.1), flip: R() < 0.5 }); mark(p.x, p.z, 200); n++; }
    // cờ quanh sân chầu, đèn đá dọc ngự đạo trong / ngoài, cây trong ô đất hai bên đường
    for (const [ds, dt] of [[850, -820], [850, 820], [-650, -820], [-650, 820]]) { const p = P(200 + ds, AXIS + dt); A('cohieu', p.x, p.z, { s: 1.4, flip: dt > 0 }); }
    const TREEROW = ['hoe', 'bang', 'sw_cayto', 'xanh1'].filter(has);
    const alongS = (s0, s1, t, step, fn) => { for (let s = s0; s <= s1; s += step) fn(s, t); };
    const lampTree = (s, t, i) => { const p = P(s, t); if (i % 2) A(pick(TREEROW), p.x, p.z, { s: 0.95, flip: R() < 0.5 }); else A('den_da', p.x, p.z, { block: false, s: 1.15 }); };
    { let i = 0; for (const sd of [-1, 1]) { i = 0; alongS(GATE2.s + 350, CL - 350, AXIS + sd * 300, 420, (s, t) => { if (!PLAZAR.some(q => inR(q, s, t, 60))) lampTree(s, t, i); i++; }); } }
    { let i = 0; for (const sd of [-1, 1]) { i = 0; alongS(-900, GATE2.s - 300, AXIS + sd * 300, 380, (s, t) => { if (!PLAZAR.some(q => inR(q, s, t, 40))) { const p = P(s, t); A('den_da', p.x, p.z, { block: false, s: 1.1 }); } i++; }); } }
    for (const [tt, s0, s1] of [[-3800, XST + 300, 6500], [1800, XST + 300, 6500]]) for (const sd of [-1, 1]) { let i = 0; alongS(s0, s1, tt + sd * 230, 440, (s, t) => { if (Math.abs(s - 5000) > 300) lampTree(s, t, i + 1); i++; }); }
    for (const sd of [-1, 1]) { let i = 0; for (let t = -CL + 600; t < CL - 600; t += 460) { const s = XST + sd * 280; if (!PLAZAR.some(q => inR(q, s, t, 80)) && !ROADR.some(q => q !== ROADR[1] && inR(q, s, t, 60))) lampTree(s, t, i + 1); i++; } }
    // hai hồ bán nguyệt, sen; voi chiến đá đứng chầu (folk), cờ quảng trường
    for (const h of [CITY.ho1, CITY.ho2]) for (const [dx, dz, k] of [[-300, 180, 'ha_sen0'], [-120, 260, 'ha_sen2'], [100, 240, 'ha_sen6'], [-240, 40, 'ha_sen3'], [200, 80, 'ha_sen1'], [20, -140, 'ha_sen5'], [300, -60, 'ha_sen4']]) A(k, h.x + dx, h.z + dz * 0.7, { block: false, flip: dx > 0 });
    for (const dt of [-1250, -700, 700, 1250]) { const p = P(2850, AXIS + dt); A('cohieu', p.x, p.z, { s: 1.3, flip: dt > 0 }); }

    // ---- phố phường: nhà hai bên đường lát, có vỉa hè; tránh đường, sân, hồ, công trình lớn ----
    const HOUSES = { pho: ['ha_nha0', 'ha_nha1', 'ha_cua0', 'ha_cua1', 'nha_tu', 'nha_chu_L', 'ha_lau', 'nha_kho_2t'], kho: ['kho_lua', 'nha_kho_dai', 'nha_kho_2t', 'nha_tu'], trai: ['doanh_trai', 'trai_linh', 'doanh_trai', 'leu_go'] };
    const HSPOTS = [];
    const freeLot = (s, t, r) => { if (!inCity(P(s, t).x, P(s, t).z, 300 + r * 0.5) || inHoang(P(s, t).x, P(s, t).z, -260 - r * 0.6)) return false;
      if (ROADR.some(q => inR(q, s, t, r * 0.45 + 40)) || PLAZAR.some(q => inR(q, s, t, r * 0.45 + 60))) return false;
      const p = P(s, t); if (inWater(p.x, p.z, 250) || !free(p.x, p.z) || HSPOTS.some(h => hyp(h[0] - s, h[1] - t) < (h[2] + r) * 0.55)) return false; return true; };
    const street = (q, set, sc, gap) => { const along = (q[2] - q[0]) > (q[3] - q[1]);
      for (const sd of [-1, 1]) { let u = along ? q[0] + 250 : q[1] + 250; const uEnd = along ? q[2] - 250 : q[3] - 250;
        while (u < uEnd) { const k = pick(set.filter(has)); if (!k) break; const e = SP.man[k], w = e.w * sc, r = Math.max(w, e.h * sc * 0.55);
          const off = (along ? (sd < 0 ? q[1] : q[3]) : (sd < 0 ? q[0] : q[2])) + sd * (30 + 150 + r * 0.5);
          const s = along ? u + w / 2 : off, t = along ? off : u + w / 2;
          if (freeLot(s, t, r)) { const p = P(s, t); if (A(k, p.x, p.z, { s: sc, flip: R() < 0.5 })) { HSPOTS.push([s, t, r]); mark(p.x, p.z, r * 0.45); } }
          u += w + gap; } } };
    street(ROADR[5], HOUSES.pho, 0.95, 90); street(ROADR[6], HOUSES.pho, 0.95, 90);           // hai đại lộ khu trước
    street(ROADR[7], HOUSES.pho, 0.9, 110); street(ROADR[1], HOUSES.pho, 0.95, 120);          // đường dọc khu trước, đường ngang lớn
    street(ROADR[10], HOUSES.kho, 0.9, 120); street(ROADR[2], HOUSES.kho, 0.9, 140);          // phố phía nam, vành đai nam
    // khu bắc: phía tây là đền tháp Chăm cổ đổ nát (nơi bọn giữ thành tụ tập), giữa là bãi tập voi, phía đông là trại lính
    for (const [s, t, k, f, sc] of [[-5600, 4200, 'db_den_bl', 0, 1.4], [-4100, 3950, 'db_thapsen_bl', 1, 1.3], [-3000, 4300, 'db_den_bl', 1, 1.3], [-5800, 5900, 'db_thapsen_bl', 0, 1.2], [-4500, 6000, 'db_den_tl', 0, 1.3], [-2900, 5900, 'db_thapsen_tl', 1, 1.1]]) PUT(k, P(s, t), sc, f, 520);
    for (const [s, t] of [[-4800, 4600], [-3600, 4500], [-5200, 5500], [-3500, 5600], [-2700, 4700]]) { const p = P(s, t); A(pick(['hl_da0', 'hl_da0', 'dt_gomuc']), p.x, p.z, { s: 0.65, block: false, flip: R() < 0.5 }); }
    for (const [s, t, k] of [[-700, 4200, 'gia_vk'], [700, 4200, 'gia_vk'], [0, 3800, 'cohieu'], [-900, 5900, 'dong_rom'], [900, 5900, 'dong_rom'], [0, 6000, 'rao_coc'], [-500, 6000, 'rao_coc'], [500, 6000, 'rao_coc']]) { const p = P(s, t); A(k, p.x, p.z, { block: false, flip: R() < 0.5 }); }
    street(ROADR[8], HOUSES.trai, 0.95, 160);
    // khu nam gần Cửa Tây: chợ phiên
    for (let i = 0; i < 8; i++) { const s = XST + 500 + (i % 4) * 520, t = -6450 + ((i / 4) | 0) * 520 + (i % 2) * 40, p = P(s, t); if (freeLot(s, t, 300)) { A(pick(['cho_sap', 'cho_sap', 'ha_hang0', 'ha_hang3'].filter(has)), p.x, p.z, { s: 0.9, flip: R() < 0.5 }); HSPOTS.push([s, t, 300]); } }
    // vườn: cây xanh rải trong lòng các khu còn trống
    for (let n = 0, tr = 0; tr < 9000 && n < (low ? 90 : 180); tr++) { const s = sr(-CL + 400, CL - 400), t = sr(-CL + 400, CL - 400), p = P(s, t);
      if (!freeLot(s, t, 260) || !okSpot(p.x, p.z, 220)) continue; A(pick(['hoe', 'bang', 'xanh1', 'xanh2', 'da', 'sw_cayto', 'caynho', 'chuoi1', 'tre1'].filter(has)), p.x, p.z, { s: sr(0.9, 1.15), flip: R() < 0.5 }); HSPOTS.push([s, t, 220]); mark(p.x, p.z, 160); n++; }

    // ---- bến đò sông Côn ----
    for (const [dx, dz, k] of [[-300, -60, 'thuyen_chai'], [260, 80, 'ha_ca1'], [-480, 120, 'chum_nuoc'], [420, -180, 'ha_hang3']]) A(k, BEN.x + dx, BEN.z + dz, { block: false, flip: dx > 0, s: k.startsWith('ha_ca') ? 0.8 : 1 });
    A('leu_tranh', BEN.x - 620, BEN.z - 360, { s: 0.8 }); mark(BEN.x - 620, BEN.z - 360, 260);
    // ---- làng võ Kiên Mỹ: võ đường (nhà ngói), sân tập, giá binh khí ----
    for (const [dx, dz, k, f, s] of [[-650, -420, 'nha_kho_2t', 0, 0.85], [420, -460, 'mai_tranh', 1, 0.9], [-900, 200, 'kho_lua', 0, 0.85], [760, 160, 'mai_tranh', 0, 0.85], [-260, 520, 'leu_tranh', 1, 0.8]]) { if (A(k, KIENMY.x + dx, KIENMY.z + dz, { s, flip: !!f })) mark(KIENMY.x + dx, KIENMY.z + dz, 260); }
    for (const [dx, dz, k] of [[-260, -120, 'gia_vk'], [260, -140, 'gia_vk'], [0, -260, 'trong_cai'], [-380, 140, 'cohieu'], [380, 140, 'cohieu']]) { A(k, SANVO.x + dx, SANVO.z + dz, { flip: dx > 0 }); }
    for (const [dx, dz, k] of [[300, 260, 'gieng_co'], [-420, 380, 'chum_nuoc'], [560, 420, 'dong_rom'], [-120, -560, 'day_phoi']]) A(k, KIENMY.x + dx, KIENMY.z + dz, { block: false, flip: dx > 0 });
    // ---- đồn thu thuế Hắc Vân ----
    for (const [dx, dz, k, f] of [[-220, -260, 'leu_go', 0], [260, -220, 'doanh_trai', 1], [-480, 80, 'nha_kho_dai', 0]]) { if (A(k, DONTHUE.x + dx, DONTHUE.z + dz, { s: 0.75, flip: !!f })) mark(DONTHUE.x + dx, DONTHUE.z + dz, 220); }
    for (const [dx, dz, k] of [[80, 160, 'ha_hang0'], [-120, 260, 'ha_thung1'], [300, 120, 'rao_coc'], [-320, 260, 'rao_coc'], [420, -40, 'bep_lua']]) A(k, DONTHUE.x + dx, DONTHUE.z + dz, { block: false, flip: dx > 0 });
    // ---- làng rượu Bàu Đá ----
    for (const [dx, dz, k, f] of [[-420, -380, 'mai_tranh', 0], [380, -420, 'nha_san', 1], [-60, -620, 'kho_lua', 0]]) { if (A(k, BAUDA.x + dx, BAUDA.z + dz, { s: 0.85, flip: !!f })) mark(BAUDA.x + dx, BAUDA.z + dz, 240); }
    for (const [dx, dz, k] of [[-200, -100, 'ha_gom5'], [-120, -60, 'ha_gom8'], [-60, -120, 'ha_gom6'], [200, -80, 'chum_nuoc'], [120, -160, 'bep_lua']]) A(k, BAUDA.x + dx, BAUDA.z + dz, { block: false });
    // ---- An Khê: buôn làng nhà sàn, hang hổ ----
    for (const [dx, dz, k, f] of [[-420, -260, 'db_nhasan_tl', 0], [380, -320, 'db_nhasan_tl', 1], [-560, 320, 'db_nhasan_bl', 1], [520, 300, 'db_nhasan_bl', 0], [20, -620, 'db_nhasan_tl', 0]]) { if (A(k, BANA.x + dx * 1.3, BANA.z + dz * 1.3, { s: 1.0, flip: !!f })) mark(BANA.x + dx * 1.3, BANA.z + dz * 1.3, 360); }
    for (const [dx, dz, k] of [[0, 120, 'bep_lua'], [-160, 200, 'chum_nuoc'], [180, 180, 'ha_gom4']]) A(k, BANA.x + dx, BANA.z + dz, { block: false, flip: dx > 0 });
    for (const [dx, dz, k, s] of [[-300, -240, 'hl_da0', 0.8], [260, -260, 'hl_nui3', 0.6], [380, 100, 'hl_da0', 0.6], [-420, 80, 'hl_da0', 0.7]]) A(k, HANGHO.x + dx, HANGHO.z + dz, { s, flip: dx > 0, block: false, nohide: true });
    // ---- trại voi ----
    for (const [dx, dz, k, f] of [[-460, -380, 'doanh_trai', 0], [420, -400, 'doanh_trai', 1], [-700, 160, 'leu_go', 0], [640, 200, 'nt_thapcanh', 1]]) { if (A(k, TRAIVOI.x + dx, TRAIVOI.z + dz, { s: 0.85, flip: !!f })) mark(TRAIVOI.x + dx, TRAIVOI.z + dz, 260); }
    for (const [dx, dz, k] of [[-200, -100, 'cohieu'], [220, -120, 'cohieu'], [0, 480, 'rao_coc'], [-300, 480, 'rao_coc'], [300, 480, 'rao_coc'], [-520, 420, 'dong_rom'], [520, 420, 'dong_rom'], [80, -520, 'gia_vk']]) A(k, TRAIVOI.x + dx, TRAIVOI.z + dz, { block: false, flip: dx > 0 });
    // ---- mỏ đá ong ----
    for (const [dx, dz, k, s] of [[-300, -200, 'hl_da0', 0.9], [260, -260, 'hl_da0', 0.8], [-80, -420, 'hl_nui3', 0.55], [420, 80, 'hl_da0', 0.7], [-460, 100, 'hl_da0', 0.65]]) { A(k, MODA.x + dx, MODA.z + dz, { s, flip: dx > 0, block: false, nohide: true }); WD.blockCircle(MODA.x + dx, MODA.z + dz, 110 * s); }
    for (const [dx, dz, k] of [[100, 260, 'xe_day'], [-200, 300, 'leu_tranh'], [300, 320, 'dt_gomuc']]) A(k, MODA.x + dx, MODA.z + dz, { flip: dx > 0, s: 0.85 });
    // ---- lò gốm Gò Sành ----
    for (const [dx, dz, k, f] of [[-380, -260, 'db_lo_tl', 0], [360, -300, 'db_lo_tl', 1], [-40, 280, 'db_lo_bl', 0], [520, 360, 'mai_tranh', 1]]) { if (A(k, GOSANH.x + dx * 1.3, GOSANH.z + dz * 1.3, { s: 1.1, flip: !!f })) mark(GOSANH.x + dx * 1.3, GOSANH.z + dz * 1.3, 360); }
    for (let n = 0, t = 0; t < 300 && n < 18; t++) { const a = sr(0, TAU), d = sr(200, GOSANH.r), x = GOSANH.x + Math.cos(a) * d, z = GOSANH.z + Math.sin(a) * d * 0.75; if (!okSpot(x, z, 60)) continue; A(pick(['ha_gom3', 'ha_gom4', 'ha_gom5', 'ha_gom6', 'ha_gom7', 'ha_gom8', 'ha_gom9', 'ha_gom10']), x, z, { block: false, flip: R() < 0.5 }); n++; }
    // ---- làng nón Phú Gia ----
    for (const [dx, dz, k, f] of [[-380, -360, 'mai_tranh', 0], [360, -380, 'nha_san', 1], [-560, 200, 'leu_tranh', 1]]) { if (A(k, PHUGIA.x + dx, PHUGIA.z + dz, { s: 0.85, flip: !!f })) mark(PHUGIA.x + dx, PHUGIA.z + dz, 240); }
    for (const [dx, dz] of [[-200, 380], [260, 360]]) A('day_phoi', PHUGIA.x + dx, PHUGIA.z + dz, { flip: dx > 0 });
    // ---- rừng dừa ven đầm ----
    for (let n = 0, t = 0; t < 3000 && n < (low ? 50 : 100); t++) { const a = sr(0, TAU), d = Math.sqrt(R()) * RUNGDUA.r * 1.3, x = RUNGDUA.x + Math.cos(a) * d, z = RUNGDUA.z + Math.sin(a) * d * 0.8; if (!okSpot(x, z, 80)) continue; A(pick(['dua1', 'dua2', 'dua1', 'chuoi1'].filter(has)), x, z, { s: sr(0.85, 1.15), flip: R() < 0.5 }); mark(x, z, 90); n++; }
    // ---- tháp Đôi trên gò ----
    A('db_thapsen_tl', THAPDOI.x - 420, THAPDOI.z, { s: 1.4 }); A('db_thapsen_tl', THAPDOI.x + 420, THAPDOI.z + 50, { s: 1.22, flip: true }); mark(THAPDOI.x, THAPDOI.z, 800);
    // ---- trại ven đầm ----
    for (const [dx, dz, k, f] of [[-360, -300, 'doanh_trai', 0], [360, -320, 'doanh_trai', 1]]) { if (A(k, TRAIDAM.x + dx, TRAIDAM.z + dz, { s: 0.8, flip: !!f })) mark(TRAIDAM.x + dx, TRAIDAM.z + dz, 240); }
    for (const [dx, dz, k] of [[-120, -80, 'cohieu'], [160, -60, 'cohieu'], [300, 200, 'gia_vk']]) A(k, TRAIDAM.x + dx, TRAIDAM.z + dz, { block: false, flip: dx > 0 });
    // ---- bãi thủy tặc, mũi đá ----
    for (const [dx, dz, k, f] of [[-300, -300, 'leu_go', 0], [300, -260, 'leu_tranh', 1], [-560, 100, 'leu_tranh', 0]]) A(k, HAITAC.x + dx, HAITAC.z + dz, { s: 0.75, flip: !!f });
    for (const [dx, dz, k] of [[60, 200, 'ha_hang0'], [-140, 300, 'ha_hang7'], [220, 340, 'ha_thung1'], [380, 80, 'bep_lua'], [-360, 360, 'bd_coden']]) A(k, HAITAC.x + dx, HAITAC.z + dz, { block: false, flip: dx > 0 });
    for (const [dx, dz, k, s] of [[-330, -330, 'ha_dabien', 0.6], [360, -300, 'ha_dabien', 0.55], [-520, 160, 'ha_dabien', 0.45]]) { A(k, MUIHV.x + dx, MUIHV.z + dz, { s, flip: dx > 0, block: false }); WD.blockCircle(MUIHV.x + dx, MUIHV.z + dz, 260 * s); }
    for (const [dx, dz, k] of [[-120, 120, 'ha_dabien2'], [200, 300, 'ha_dabien3'], [420, -60, 'bd_coden']]) A(k, MUIHV.x + dx, MUIHV.z + dz, { block: false, flip: dx > 0, s: 0.8 });
    // ---- thuyền trên đầm, ven sông ----
    for (const [x, z, k, s, f] of [[31500, 24750, 'ha_ca0', 0.8, 0], [33750, 27250, 'ha_ca2', 0.8, 1], [34750, 22250, 'ha_ca3', 0.8, 0], [32250, 28250, 'thuyen_chai', 1, 1], [18000, 29250, 'ha_ca1', 0.8, 0], [26000, 28580, 'thuyen_mai', 1, 1], [10750, 27830, 'ha_ca0', 0.8, 1], [34000, 20330, 'ha_ca1', 0.8, 0], [34300, 25800, 'thuyen_mai', 1, 0], [9000, 27500, 'thuyen_chai', 1, 1]])
      if (inWater(x, z, -80)) A(k, x, z, { block: false, s, flip: !!f, refl: true });
    { const z = MUIHV.z + 250, x = coastX(z) + 420; A('ha_tb0', x, z, { s: 0.5, block: false, refl: true, flip: true }); }
    // ---- bãi cát ven biển, ven đầm ----
    { const CAT = ['dc_ha_cat0', 'dc_ha_cat1', 'dc_ha_cat2', 'dc_ha_cat3', 'dc_ha_cat4', 'dc_ha_so0', 'dc_ha_so1'].filter(has);
      for (let z = 3000; z < 37500; z += sr(260, 420)) { const x = coastX(z) - sr(150, 1000); if (inWater(x, z, 30)) continue; A(pick(CAT), x, z, { block: false, s: sr(0.9, 1.25), flip: R() < 0.5 }); } }

    // ---- rừng An Khê, rừng phía bắc ----
    const FOREST = ['xanh1', 'xanh2', 'xanh3', 'gao', 'da', 'hoe', 'sw_cayto', 'v2_cay0', 'v2_cay1', 'v2_cay2', 'ml_du'].filter(has), TRE = ['ha_tre0', 'ha_tre1', 'ha_tre2', 'ha_tre3', 'tre1', 'tre3'].filter(has);
    const nearSpot = (x, z, d) => [HANGHO, BANA, TRAIVOI, VOILAC, MODA, GOSANH].some(p => hyp(x - p.x, z - p.z) < (p.r || 300) + d);
    for (let n = 0, t = 0; t < 30000 && n < (low ? 500 : 1000); t++) { const x = sr(1500, 35000), z = sr(2000, 18500); const wild = (x < 9750) || z < 7250; if (!wild || !okSpot(x, z, 140) || nearSpot(x, z, 200) || inCity(x, z, -300)) continue;
      A(R() < 0.2 ? pick(TRE) : pick(FOREST), x, z, { s: sr(0.9, 1.2), flip: R() < 0.5 }); mark(x, z, 110); n++; }
    // núi, đồi đá
    { const BIG = ['hl_nui0', 'hl_nui1', 'hl_nui2', 'hl_nui6'], MID = ['hl_nui4', 'hl_nui5', 'hl_nui6', 'hl_nui7', 'hl_nui2'], LOWN = ['hl_nui3', 'hl_nui7', 'hl_nui4', 'hl_da0'];
      const RT = HK.seeded(7731), rr = (a, b) => a + RT() * (b - a), pk = L => L[(RT() * L.length) | 0];
      for (const T of TOWERS) { const [x, z, r, h] = T; if (T.gone) continue; WD.blockCircle(x, z, r * 0.9);
        const L = h > 1600 ? BIG : h > 800 ? MID : LOWN, n = Math.max(1, Math.min(3, Math.round(r / 220)));
        for (let i = 0; i < n; i++) { const a = rr(0, TAU), d = i ? rr(0.25, 0.6) * r : rr(0, 0.15) * r, k = pk(L), e = SP.man[k]; if (!e) continue;
          const hh = h * (i ? rr(0.55, 0.85) : rr(0.9, 1.05)), sc = HK.clamp(hh / e.h, 0.35, 2.6);
          A(k, x + Math.cos(a) * d, z + Math.sin(a) * d * 0.6, { s: sc, flip: RT() < 0.5, block: false, tall: true }); } } }

    // ---- ruộng lúa nếp ----
    for (const f of FIELDS) paddies(A, f, R);
    // ---- cây, hoa khắp nơi ----
    const TREES = ['xanh1', 'xanh2', 'bang', 'hoe', 'caynho', 'v2_cay0', 'v2_cay1', 'sw_cayto', 'ml_banglang', 'chuoi1', 'chuoi2', 'sw_cau', 'dua1'].filter(has);
    for (let n = 0, t = 0; t < 40000 && n < (low ? 350 : 700); t++) { const x = sr(9500, 35500), z = sr(7250, 28000); if (!okSpot(x, z, 150) || inField(x, z, 140) || inCity(x, z, -300) || x > coastX(z) - 600) continue;
      A(pick(TREES), x, z, { s: sr(0.85, 1.12), flip: R() < 0.5 }); mark(x, z, 120); n++; }
    const BUSH = ['bui1', 'bui2', 'bui3', 'v2_bui0', 'v2_bui1', 'ha_hoa1', 'ha_hoa3', 'ha_hoa6'].filter(has);
    const GRASS = ['co1', 'co2', 'co3', 'v2_co0', 'v2_co1', 'hoacuc', 'hoatrang', 'ha_co0', 'ha_co1', 'ha_co3', 'ha_co4', 'ha_co6', 'ha_hoa4', 'ha_hoa7'].filter(has);
    for (let n = 0, t = 0; t < 60000 && n < (low ? 700 : 1400); t++) { const x = sr(1500, 36000), z = sr(2000, 28400); if (!okSpot(x, z, 60) || inField(x, z, 20) || x > coastX(z) - 500) continue; A(R() < 0.25 ? pick(BUSH) : pick(GRASS), x, z, { block: false, s: sr(0.85, 1.15), flip: R() < 0.5 }); n++; }
    // bờ nam sông Côn: xóm, ruộng, tre (chỉ để nhìn)
    for (let n = 0, t = 0; t < 9000 && n < (low ? 130 : 260); t++) { const x = sr(-500, 31300), z = conZ(x) + HW.con(x, 0) + sr(250, 6000); if (z > H + 300 || inWater(x, z, 120)) continue;
      A(R() < 0.3 ? pick(TRE) : R() < 0.15 ? pick(['mai_tranh', 'leu_tranh', 'nha_san'].filter(has)) : pick(TREES), x, z, { s: sr(0.85, 1.15), flip: R() < 0.5, block: false }); n++; }

    // ======================= NHÓM ĐỔI THEO NHIỆM VỤ =======================
    STAGE = makeStage(scene, WALL);
    SP.refl = low ? null : { y: WATER_Y, glsl: KIT.WATER_GL, uniforms: { tWM: { value: maskB }, uWS: { value: 1 / W } }, near: (x, z) => inWater(x, z, 230) };
    if (ASP) {
      let nG = 0, nC = 0;
      for (let z = 17500; z < H - 400; z += 170) for (let x = 400; x < W - 400; x += 170) {
        const jx = x + sr(-50, 50), jz = z + sr(-50, 50), d = waterD(jx, jz); if (d > -50 || d < -1500 || jx > coastX(jz) - 200) continue;
        if (d > -140 && R() < (low ? 0.05 : 0.1) && nG < 320) { ASP.add(R() < 0.5 ? 'a_song0' : 'a_song1', jx, jz, { s: sr(0.7, 1.0), op: 0.55 }); nG++; }
        else if (d < -200 && R() < 0.04 && nC < 16) { ASP.add('a_ca', jx, jz, { s: sr(0.8, 1.0), op: 0.7, flip: R() < 0.5 }); nC++; }
      }
      for (let z = 2500; z < 37500; z += 260) { const x = coastX(z) + sr(-20, 60); ASP.add(R() < 0.5 ? 'a_song0' : 'a_song1', x, z, { s: sr(1.0, 1.4), op: 0.8 }); }
      for (let i = 0; i < 10; i++) ASP.add('a_buom', CITY.ho1.x + sr(-1500, 1500), CITY.ho1.z + sr(-600, 1200), { s: sr(0.8, 1.0) });
      for (const [x, z] of [[DONTHUE.x + 420, DONTHUE.z - 40], [BANA.x, BANA.z + 120], [HAITAC.x + 380, HAITAC.z + 80], [BAUDA.x + 120, BAUDA.z - 160], [GOSANH.x - 380, GOSANH.z - 200]]) { ASP.add('a_lua', x, z, { s: 1.0 }); ASP.add('a_khoi', x, z - 10, { s: 1.0 }); }
      ASP.build(scene, low); WD.asp = { nG, nC };
    }
    // ---- người làm việc (ảnh nhiều khung) ----
    const spot = (x, z, rad) => { for (let t = 0; t < 40; t++) { const a = R() * TAU, d = t ? R() * rad : 0, px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d; if (okSpot(px, pz, 60)) return [px, pz]; } return null; };
    const KD = 1.4;
    { let n = 0; for (let t = 0; t < 4000 && n < 2; t++) { const x = sr(3750, 15000), z = sr(26700, 29000), d = waterD(x, z); if (d > -55 || d < -150) continue; KIT.bill(scene, 'buffalo', x / KD, z / KD); n++; } }
    { const p = spot(BEN.x - 300, BEN.z - 60, 80); if (p) KIT.bill(scene, 'washer', p[0] / KD, p[1] / KD); }
    { const p = spot(BAUDA.x + 160, BAUDA.z - 120, 120); if (p) KIT.bill(scene, 'pounder', p[0] / KD, p[1] / KD); }
    { const p = spot(KIENMY.x - 300, KIENMY.z + 300, 120); if (p) KIT.bill(scene, 'cook', p[0] / KD, p[1] / KD); }

    // ======================= VÙNG QUÁI =======================
    const S = () => HK.game && HK.game.dbg ? HK.game.dbg.save() : null;
    const qAt = (id, st) => { const s = S(); if (!s || !s.q) return false; const i = HK.QUESTS.findIndex(q => q.id === id); return i >= 0 && s.q.i === i && (!st || s.q.st === st); };
    const circ = (Pp, r) => (x, z) => hyp(x - Pp.x, (z - Pp.z) * 1.25) < r;
    const INNER = P(-4300, 4550);
    const REG = [
      { id: 'santap', name: 'Sân Tập Võ Kiên Mỹ', test: (x, z) => hyp(x - SANVO.x, z - SANVO.z) < 420, circle: [SANVO.x, SANVO.z + 60, 300], count: 6, mobs: [['monsinh', 6]], lv: [80, 80], active: () => qAt('q142', 'go') },
      { id: 'donthue', name: 'Đồn Thu Thuế', test: (x, z) => circ(DONTHUE, DONTHUE.r + 150)(x, z) && pathD(x, z) > 40 && !inWater(x, z, 40), circle: [DONTHUE.x, DONTHUE.z + 160, 900], count: 12, mobs: [['hvthue', 8], ['hvcungdb', 4]], lv: [80, 82] },
      { id: 'rungankhe', name: 'Rừng Đèo An Khê', test: (x, z) => circ(ANKHE, 2800)(x, z) && pathD(x, z) > 50, circle: [ANKHE.x + 650, ANKHE.z - 500, 2000], count: 16, mobs: [['hoankhe', 6], ['lonrungdb', 6]], lv: [82, 84] },
      { id: 'hangho', name: 'Hang Hổ', test: (x, z) => hyp(x - HANGHO.x, z - HANGHO.z) < 420, circle: [HANGHO.x + 60, HANGHO.z + 140, 240], count: 1, mobs: [['hodu', 1]], lv: [84, 84], active: () => qAt('q146', 'go') },
      { id: 'trongthanh', name: 'Thành Cũ Đổ Nát', test: (x, z) => inCity(x, z, 300) && !inHoang(x, z, -150) && hyp(x - INNER.x, z - INNER.z) < 1900, circle: [INNER.x, INNER.z, 1300], count: 10, mobs: [['hvgiuthanh', 7], ['hvcungdb', 3]], lv: [84, 85], active: () => qAt('q150', 'go') },
      { id: 'rungvoi', name: 'Rừng Phía Bắc', test: (x, z) => circ(RUNGVOI, RUNGVOI.r)(x, z) && pathD(x, z) > 50, circle: [RUNGVOI.x, RUNGVOI.z, 1300], count: 12, mobs: [['hvtromvoi', 8], ['lonrungdb', 4]], lv: [85, 86] },
      { id: 'haitac', name: 'Bãi Thủy Tặc', test: (x, z) => circ(HAITAC, HAITAC.r)(x, z) && !inWater(x, z, 40) && pathD(x, z) > 40, circle: [HAITAC.x, HAITAC.z + 250, 1100], count: 12, mobs: [['thuytacdb', 8], ['hvcungdb', 4]], lv: [86, 88] },
      { id: 'muihv', name: 'Mũi Đá Hắc Vân', test: (x, z) => circ(MUIHV, MUIHV.r + 120)(x, z) && !inWater(x, z, 40), circle: [MUIHV.x - 80, MUIHV.z + 220, 300], count: 1, mobs: [['chuhvtn', 1]], lv: [89, 89], active: () => qAt('q158', 'go') }
    ];
    WD.regions = REG.map(r => Object.assign({}, r));

    // ======================= NGƯỜI =======================
    const crowned = qPassed('q159'), cityTaken = qPassed('q150'), voiHome = qPassed('q155');
    const ANH = cityTaken ? P(1300, AXIS - 450) : { x: KIENMY.x + 250, z: KIENMY.z + 860 };
    WD.npcs = [
      { id: 'laidodb', name: 'Bà Lái Đò Sông Côn', x: BEN.x - 280, z: BEN.z - 130, face: 0.5, body: 'glb/chp_ba', q: 1 },
      { id: 'thuyenhadb', name: 'Thuyền Ra Hội An', x: BEN.x + 330, z: BEN.z - 110, face: -0.6, body: 'glb/chp_trai',
        travel: { map: 'hoian', entry: 'ben', ask: 'Theo thuyền ra phố cảng Hội An?', sub: 'Thuyền xuôi sông Côn ra đầm Thị Nại rồi ngược biển lên phía bắc. Sương mù dày đặc, mặt trống rung lên; khi sương tan, đã tới Bến Sông Hoài.', yes: 'Lên thuyền',
          lines: [['Thuyền Ra Hội An', 'Ra cửa Thị Nại, thuận gió bấc thì vài ngày là tới Hội An.']] } },
      { id: 'cugiuthap', name: 'Cụ Giữ Tháp', x: P(-2850, AXIS - 850).x, z: P(-2850, AXIS - 850).z, face: 0.3, body: 'glb/chp_tusi', q: 1 },
      { id: 'onggiaodb', name: 'Ông Giáo An Thái', x: KIENMY.x - 120, z: KIENMY.z - 60, face: 0.2, body: 'glb/chp_gia', q: 1 },
      { id: 'anhcadb', name: crowned ? 'Thái Đức Hoàng Đế' : 'Anh Cả Tây Sơn', x: ANH.x, z: ANH.z, face: 0, body: 'glb/chp_vua', q: 1 },
      { id: 'gialangdb', name: 'Già Làng Ba Na', x: BANA.x + 60, z: BANA.z + 330, face: -0.2, body: 'glb/chp_gia', q: 1 },
      { id: 'thodadb', name: 'Thợ Cả Đá Ong', x: MODA.x - 60, z: MODA.z + 420, face: 0.2, body: 'glb/chp_trai', q: 1 },
      { id: 'nutuongdb', name: 'Nữ Tướng Tây Sơn', x: TRAIVOI.x + 40, z: TRAIVOI.z + 300, face: 0.1, body: 'glb/chp_nutuong', q: 1 },
      { id: 'voilacdb', name: 'Voi Chiến Lạc Đàn', x: voiHome ? TRAIVOI.x - 380 : VOILAC.x, z: voiHome ? TRAIVOI.z + 120 : VOILAC.z, face: 0.6, body: 'glb/voi', q: 1 },
      { id: 'longnhuongdb', name: 'Long Nhương Tướng Quân', x: TRAIDAM.x + 30, z: TRAIDAM.z + 160, face: -0.2, body: 'glb/chp_tuong', q: 1 },
      { id: 'badannon', name: 'Bà Đan Nón Phú Gia', x: PHUGIA.x + 120, z: PHUGIA.z + 260, face: -0.3, body: 'glb/chp_ba' },
      { id: 'laoruoudb', name: 'Lão Nấu Rượu Bàu Đá', x: BAUDA.x + 260, z: BAUDA.z + 40, face: -0.2, body: 'glb/chp_gia' },
      { id: 'thosandb', name: 'Thợ Săn An Khê', x: 8750, z: 14750, face: 0.3, body: 'glb/chp_linh' },
      { id: 'coduadb', name: 'Cô Hái Dừa', x: RUNGDUA.x - 420, z: RUNGDUA.z - 520, face: 0.4, body: 'glb/chp_gai' },
      { id: 'thogomdb', name: 'Thợ Gốm Gò Sành', x: GOSANH.x + 60, z: GOSANH.z + 480, face: -0.1, body: 'glb/chp_trai' },
      { id: 'vosudb', name: 'Võ Sư Ẩn Cư', x: SANVO.x - 520, z: SANVO.z + 380, face: 0.4, body: 'glb/chp_linh' },
      { id: 'quantuongdb', name: 'Quản Tượng', x: TRAIVOI.x + 420, z: TRAIVOI.z + 260, face: -0.4, body: 'glb/chp_trai' }
    ];
    WD.folk = [
      { body: 'glb/voi', x: TRAIVOI.x - 150, z: TRAIVOI.z - 60, face: 0.5 }, { body: 'glb/chp_linh', x: SANVO.x - 120, z: SANVO.z + 40, face: 0.4 }, { body: 'glb/chp_linh', x: SANVO.x + 140, z: SANVO.z + 60, face: -0.4 },
      { body: 'glb/chp_gai', x: KIENMY.x + 500, z: KIENMY.z + 300, face: 0.2, wander: true }, { body: 'glb/chp_gia', x: KIENMY.x - 600, z: KIENMY.z + 420, face: 0.4 },
      { body: 'glb/chp_trai', x: 16500, z: 26250, face: -0.2, wander: true }, { body: 'glb/chp_gai', x: 18250, z: 26750, face: 0.3, wander: true }, { body: 'glb/chp_gai', x: 21000, z: 25750, face: 0.2, wander: true },
      { body: 'glb/chp_gai', x: P(4500, -3800).x, z: P(4500, -3800).z, face: 0.2, wander: true }, { body: 'glb/chp_gai', x: P(3800, 1800).x, z: P(3800, 1800).z, face: -0.2, wander: true }, { body: 'glb/chp_trai', x: P(XST, -4500).x, z: P(XST, -4500).z, face: 0.3, wander: true },
      { body: 'glb/chp_ba', x: P(XST + 900, -6200).x, z: P(XST + 900, -6200).z, face: 0.1 }, { body: 'glb/chp_trai', x: P(XST + 1500, -6300).x, z: P(XST + 1500, -6300).z, face: -0.2 }, { body: 'glb/chp_gai', x: P(5000, 600).x, z: P(5000, 600).z, face: 0.2, wander: true },
      { body: 'glb/chp_linh', x: GTo.x + 160, z: GTo.z + 60, face: -0.6 }, { body: 'glb/chp_linh', x: GTo.x - 200, z: GTo.z + 220, face: -0.6 }, { body: 'glb/chp_linh', x: GWo.x - 100, z: GWo.z + 120, face: 0.6 },
      { body: 'glb/chp_linh', x: P(GATE2.s + 250, AXIS - 300).x, z: P(GATE2.s + 250, AXIS - 300).z, face: -0.3 }, { body: 'glb/chp_linh', x: P(GATE2.s + 250, AXIS + 300).x, z: P(GATE2.s + 250, AXIS + 300).z, face: 0.1 },
      { body: 'glb/voi', x: P(GATE2.s + 650, AXIS - 760).x, z: P(GATE2.s + 650, AXIS - 760).z, face: -0.2 }, { body: 'glb/voi', x: P(GATE2.s + 650, AXIS + 760).x, z: P(GATE2.s + 650, AXIS + 760).z, face: 0.2 },
      { body: 'glb/chp_linh', x: P(2600, AXIS - 420).x, z: P(2600, AXIS - 420).z, face: -0.2 }, { body: 'glb/chp_linh', x: P(2600, AXIS + 420).x, z: P(2600, AXIS + 420).z, face: 0.2 }, { body: 'glb/chp_linh', x: P(2500, 2000).x, z: P(2500, 2000).z, face: 0.3, wander: true },
      { body: 'glb/chp_gia', x: BANA.x - 300, z: BANA.z + 260, face: 0.3 }, { body: 'glb/chp_trai', x: BANA.x + 320, z: BANA.z + 200, face: -0.3, wander: true },
      { body: 'glb/chp_ba', x: PHUGIA.x - 260, z: PHUGIA.z + 200, face: 0.4 }, { body: 'glb/chp_gai', x: PHUGIA.x + 380, z: PHUGIA.z + 120, face: -0.4 },
      { body: 'glb/chp_trai', x: GOSANH.x - 260, z: GOSANH.z + 160, face: 0.3 }, { body: 'glb/chp_trai', x: MODA.x + 280, z: MODA.z + 200, face: -0.3 }, { body: 'glb/chp_linh', x: TRAIDAM.x - 300, z: TRAIDAM.z + 200, face: 0.4 },
      { body: 'glb/chp_trai', x: BEN.x + 600, z: BEN.z - 80, face: 0.1 }, { body: 'glb/chp_tusi', x: P(HC.s - 400, AXIS + 1000).x, z: P(HC.s - 400, AXIS + 1000).z, face: -0.3, wander: true }
    ];
    if (voiHome) WD.folk.push({ body: 'glb/voi', x: TRAIVOI.x + 250, z: TRAIVOI.z - 120, face: -0.5 }, { body: 'glb/voi', x: TRAIVOI.x - 560, z: TRAIVOI.z - 180, face: 0.7 });
    if (crowned) for (const [ss, dt, b] of [[1350, -1100, 'glb/voi'], [1350, 1100, 'glb/voi'], [950, -1350, 'glb/voi'], [950, 1350, 'glb/tuongvoi']]) { const p = P(ss, AXIS + dt); WD.folk.push({ body: b, x: p.x, z: p.z, face: dt > 0 ? -0.3 : 0.3 }); }
    WD.objs = [
      { id: 'guomthan', name: 'Gươm Cổ Thượng Nguồn', x: GUOM.x, z: GUOM.z, h: 140 },
      { id: 'cuitu', name: 'Cũi Tù Ngoài Cửa Tây', x: CUITU.x, z: CUITU.z, h: 180 },
      { id: 'daong', name: 'Bãi Đá Ong', x: MODA.x + 120, z: MODA.z + 120, h: 160 },
      { id: 'trongtran', name: 'Trống Trận Tây Sơn', x: CITY.trong.x, z: CITY.trong.z + 140, h: 220 }
    ];
    // dời nhẹ NPC / điểm nhiệm vụ ra chỗ trống (ảnh nhà, tháp không mờ đi khi che người)
    for (const n of WD.npcs.concat(WD.objs, WD.folk)) { if (!WD.blocked(n.x, n.z)) continue;
      for (let t = 1; t < 60; t++) { const a = t * 2.4, d = 30 + t * 18, x = n.x + Math.cos(a) * d, z = n.z + Math.abs(Math.sin(a)) * d; if (!WD.blocked(x, z) && PLAY(x, z) && !inWater(x, z, 40)) { n.x = x; n.z = z; break; } } }

    // ======================= LẤP CHỖ TRỐNG =======================
    { const RF = HK.seeded(9177), rf = (a, b) => a + RF() * (b - a), pf = L => { L = L.filter(has); return L[(RF() * L.length) | 0]; };
      const Sc = 520, n = Math.ceil(W / Sc), occ = new Uint16Array(n * n);
      for (const it of SP.items) { if (!it.e || it.e.k === 'grass' || it.e.k === 'flat') continue; const i = Math.floor(it.x / Sc), j = Math.floor(it.z / Sc); if (i >= 0 && j >= 0 && i < n && j < n) occ[j * n + i]++; }
      const PLACES = [BEN, SPAWN, KIENMY, DONTHUE, BAUDA, BANA, HANGHO, TRAIVOI, MODA, GOSANH, PHUGIA, RUNGDUA, THAPDOI, TRAIDAM, HAITAC, MUIHV, GUOM, VOILAC];
      const NP = WD.npcs.concat(WD.objs); for (const p of NP) KEYP.push([p.x, p.z]);
      for (const r of REG) KEYP.push([r.circle[0], r.circle[1]]);
      const farPl = (x, z, d) => PLACES.every(p => hyp(p.x - x, p.z - z) > d) && NP.every(p => hyp(p.x - x, p.z - z) > 360) && REG.every(r => hyp(r.circle[0] - x, r.circle[1] - z) > r.circle[2] + 150);
      const HOUSE = ['mai_tranh', 'leu_tranh', 'nha_san', 'kho_lua', 'mai_tranh'];
      const FRUIT = ['chuoi1', 'chuoi2', 'sw_chuoi', 'dua1', 'sw_cau', 'caynho', 'xanh3'];
      const BIGT = ['xanh1', 'xanh2', 'gao', 'da', 'hoe', 'sw_cayto', 'bang'];
      const BAMB = ['tre1', 'tre3', 'ha_tre0', 'ha_tre2'];
      const tree = (k, x, z, rd) => { if (!k || !okSpot(x, z, rd || 130)) return false; if (!A(k, x, z, { flip: RF() < 0.5, s: rf(0.85, 1.1) })) return false; mark(x, z, 120); return true; };
      const hamlet = (x, z) => {
        const hk = pf(HOUSE); if (!hk || !okSpot(x, z, 330) || inField(x, z, 260) || hides(hk, x, z, 1)) return false;
        if (!A(hk, x, z, { flip: RF() < 0.5 })) return false; mark(x, z, 380);
        for (const k of [pf(['gieng_co', 'chum_nuoc', 'dong_rom', 'day_phoi']), pf(['chum_nuoc', 'dong_rom', 'xe_day'])]) { const dx = rf(-320, 320), dz = rf(200, 300); if (okSpot(x + dx, z + dz, 110)) { A(k, x + dx, z + dz, { block: false, flip: RF() < 0.5 }); mark(x + dx, z + dz, 80); } }
        for (let i = 0; i < 5; i++) { const a = rf(Math.PI * 0.95, Math.PI * 2.05), d = rf(340, 560); tree(pf(i === 0 ? BAMB : i < 3 ? FRUIT : BIGT), x + Math.cos(a) * d, z + Math.sin(a) * d * 0.8); }
        return true;
      };
      const grove = (x, z) => { let k = 0; for (let i = 0; i < 6; i++) { const a = rf(0, TAU), d = i ? rf(150, 380) : 0; if (tree(pf(RF() < 0.4 ? BAMB : RF() < 0.5 ? BIGT : FRUIT), x + Math.cos(a) * d, z + Math.sin(a) * d * 0.8, 120)) k++; } return k > 0; };
      const cells = []; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { let sN = 0; for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { const a = i + di, b = j + dj; if (a >= 0 && b >= 0 && a < n && b < n) sN += occ[b * n + a]; } if (occ[j * n + i] <= 1 && sN <= 7) cells.push([i, j]); }
      for (let i = cells.length - 1; i > 0; i--) { const j = (RF() * (i + 1)) | 0; [cells[i], cells[j]] = [cells[j], cells[i]]; }
      let nh = 0, nf = 0; const MAXH = low ? 20 : 40, MAXF = low ? 140 : 280;
      for (const [i, j] of cells) { if (nf >= MAXF) break; const x = (i + rf(0.3, 0.7)) * Sc, z = (j + rf(0.3, 0.7)) * Sc;
        if (!PLAY(x, z) || inWater(x, z, 170) || inField(x, z, 120) || inCity(x, z, -500) || !farPl(x, z, 650) || towerD(x, z) < 220 || x > coastX(z) - 900) continue;
        const pd = pathD(x, z), wild = z < 7250 || x < 9750;
        if (!wild && pd > 340 && nh < MAXH && RF() < 0.45 && hamlet(x, z)) { nh++; nf++; continue; }
        if (grove(x, z)) nf++; }
      HK.DB_FILL = { hamlets: nh, spots: nf };
    }
    SP.build(scene, { low });

    // ---- đèn, đuốc ban đêm (đèn đá, đèn lồng, bếp lửa) + đuốc lễ quanh sân đàn ----
    LIFE = { torch: null, fest: null }; WD.life = LIFE;
    { const cp = Math.cos(SP.pitch), spi = Math.sin(SP.pitch), P3 = [], SZ = [], PH = [], R8 = HK.seeded(6803);
      const LAMP = { den_long: 0.8, den_da: 0.78, hl_den1: 0.72, den_tranh: 0.86 };
      for (const it of ITEMS) { const f = LAMP[it.key]; if (!f) continue; const Hh = it.e.h * it.s * (f - it.e.ay); P3.push(it.x, Hh * cp + 4, it.z - Hh * spi); SZ.push(150); PH.push(R8()); }
      for (const [x, z] of [[DONTHUE.x + 420, DONTHUE.z - 40], [BANA.x, BANA.z + 120], [HAITAC.x + 380, HAITAC.z + 80], [BAUDA.x + 120, BAUDA.z - 160], [GOSANH.x - 380, GOSANH.z - 200], [TRAIVOI.x, TRAIVOI.z + 100], [TRAIDAM.x, TRAIDAM.z + 60], [GTo.x + 260, GTo.z], [GTo.x - 140, GTo.z + 260]]) { const Hh = 128; P3.push(x, Hh * cp + 4, z - Hh * spi); SZ.push(170); PH.push(R8()); }
      const mk = (P3, SZ, PH) => { const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(P3, 3)); gg.setAttribute('aS', new THREE.Float32BufferAttribute(SZ, 1)); gg.setAttribute('aP', new THREE.Float32BufferAttribute(PH, 1));
        const tm = new THREE.ShaderMaterial({ uniforms: { uT: U.uT, uN: { value: 0 }, uScale: { value: 500 }, map: { value: HK.art.glow() } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
          vertexShader: 'attribute float aS, aP; uniform float uT, uN, uScale; varying float vF; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); float f = 0.8 + 0.12 * sin(uT * 0.011 + aP * 6.3) + 0.08 * sin(uT * 0.033 + aP * 17.0); vF = f * uN; gl_PointSize = uN < 0.01 ? 0.0 : aS * f * uScale / -mv.z; gl_Position = projectionMatrix * mv; }',
          fragmentShader: 'uniform sampler2D map; varying float vF; void main(){ vec4 c = texture2D(map, gl_PointCoord); float k = c.a * vF; if (k < 0.01) discard; gl_FragColor = vec4(mix(vec3(1.0, 0.42, 0.12), vec3(1.0, 0.85, 0.5), c.a * c.a) * k, 1.0); }' });
        const pts = new THREE.Points(gg, tm); pts.frustumCulled = false; pts.renderOrder = 6; scene.add(pts); return tm; };
      LIFE.torch = mk(P3, SZ, PH);
      // đuốc lễ: vòng quanh sân đàn, hai hàng dọc đường vào từ Cửa Tiền, trên mặt tường cạnh cổng
      const F3 = [], FS = [], FP = [], add = (x, z, h) => { F3.push(x, h * cp + 4, z - h * spi); FS.push(200); FP.push(R8()); };
      for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; add(CITY.san.x + Math.cos(a) * 1450, CITY.san.z + 80 + Math.sin(a) * 1000, 170); }
      for (let s = HC.s + CL2 + 150; s < CL - 150; s += 360) for (const sd of [-1, 1]) { const p = P(s, AXIS + sd * 240); add(p.x, p.z, 160); }
      for (const g of GATES) for (const o of [-1, 1]) { const p = gatePt(g, 0), d = gateDir(g); add(p.x + d[0] * o * 420, p.z + d[1] * o * 420, 500); }
      for (const o of [-1, 1]) { const p = P(GATE2.s, AXIS + o * 330); add(p.x, p.z, 400); }
      LIFE.fest = mk(F3, FS, FP);
    }
    SPARK = sparkle(scene, WD.objs);
    WD.spawn = SPAWN;
    WD.entries = { ben: { x: SPAWN.x, z: SPAWN.z }, thanh: { x: GTo.x + 200, z: GTo.z + 200 }, ankhe: { x: BANA.x + 200, z: BANA.z + 600 } };
    WD.zones = ZONES;
    WD.dbg = Object.assign(WD.dbg || {}, { doban: true, inWater, waterD, pathD, PLAY, ITEMS, wallBand, inCity, ST, P, GATES, gatePt, stage: () => STAGE, startFest: () => startFest(), fest: () => FEST,
      ffFest: ms => { for (let t = 0; t < ms && FEST && FEST.on; t += 50) festStep(50); return FEST && { on: FEST.on, t: FEST.t }; } });
    WD.mini = miniMap(ITEMS);
    MQ = { t: 0 }; INIT = { done: false };
    if (!HK.R._dbCam) { HK.R._dbCam = true; const uc = HK.R.updateCamera; HK.R.updateCamera = function (dt, x, y, z) { if (FEST && FEST.cam && HK.world && HK.world.dbg && HK.world.dbg.doban) { const c = HK.cam, d0 = c.dist, p0 = c.pitch; c.dist = 3800; c.pitch = 0.6; const r = uc.call(this, dt, FEST.cam.x, 0, FEST.cam.z); c.dist = d0; c.pitch = p0; return r; } return uc.call(this, dt, x, y, z); }; }
  }

  // ======================= NHÓM ĐỔI THEO NHIỆM VỤ =======================
  const qPassed = id => { const G = HK.game, S = G && G.dbg ? G.dbg.save() : null; if (!S || !S.q) return false; const i = HK.QUESTS.findIndex(q => q.id === id); return i >= 0 && i < S.q.i; };
  function makeStage(scene, WALL) {
    const SP = HK.SP, geo0 = new THREE.PlaneGeometry(1, 1); geo0.translate(0.5, 0.5, 0);
    const rot = new THREE.Matrix4().makeRotationX(-SP.pitch);
    const grp = {};
    const put = (g, key, x, z, s, flip, y) => {
      const e = SP.man[key]; if (!e) return;
      const tex = HK.VL.T('spr/' + key + '.webp'), mat = new THREE.MeshBasicMaterial({ map: tex, alphaTest: 0.45, side: THREE.DoubleSide });
      const w = e.w * s, h = e.h * s, m = new THREE.Mesh(geo0, mat), M = new THREE.Matrix4();
      M.makeTranslation(x, (y || 0), z).multiply(rot).multiply(new THREE.Matrix4().makeScale(flip ? -w : w, h, 1)).multiply(new THREE.Matrix4().makeTranslation(-e.ax, -e.ay, 0));
      m.matrixAutoUpdate = false; m.matrix.copy(M); m.frustumCulled = false; m.visible = false; scene.add(m); (grp[g] = grp[g] || []).push(m);
    };
    // cờ đỏ Tây Sơn trên mặt tường hai bên mỗi cổng (khi thành đã dựng lại)
    for (const g of GATES) for (const o of [-1, 1]) { const p = gatePt(g, 0), d = gateDir(g); put('thanh', 'cohieu', p.x + d[0] * o * GHALF * 1.15, p.z + d[1] * o * GHALF * 1.15, 1.0, o > 0, WALL_H); }
    for (const o of [-1, 1]) { const p = P(GATE2.s, AXIS + o * GHALF2 * 1.2); put('thanh', 'cohieu', p.x, p.z, 0.9, o > 0, WALL_H2); }
    grp.wallFull = WALL.full.filter(Boolean); grp.wallRuin = WALL.ruin.filter(Boolean);
    const set = (g, v) => { for (const m of grp[g] || []) m.visible = v; };
    return { grp, set, t: 0 };
  }
  function stageUpdate(dt) {
    const S = STAGE; if (!S || (S.t -= dt) > 0) return; S.t = 600;
    const built = qPassed('q152'); S.set('wallFull', built); S.set('wallRuin', !built); S.set('thanh', built);
  }

  // ======================= ĐÊM LỄ ĐĂNG QUANG (cảnh quay) =======================
  function startFest() {
    if (!STAGE || (FEST && FEST.on)) return false;
    const R0 = HK.R, G = HK.game, a = gatePt(GATES[0], 400); FEST = { on: true, t: 0, cam: { x: a.x, z: a.z }, night0: R0.nightTarget || 0, msg: {} };
    if (HK.input) HK.input.enabled = false; if (G) { G.moveTo = null; G.path = []; G.target = null; }
    if (R0.setNight) R0.setNight(1);
    HK.hud && HK.hud.banner('Đêm lễ đăng quang', 'Trống trận Tây Sơn nổi lên trên mặt thành Đồ Bàn…', 4200);
    return true;
  }
  function festStep(dt) {
    const E = FEST; E.t += dt; const t = E.t;
    if (t > 4000 && !E.msg.a) { E.msg.a = 1; HK.hud && HK.hud.banner('Đuốc thắp sáng thành Hoàng Đế', 'Nghĩa quân xếp hàng hai bên đường, voi chiến đứng chầu trước sân đàn', 3600); }
    if (t > 12000 && !E.msg.b) { E.msg.b = 1; HK.hud && HK.hud.banner('Năm 1778', 'Anh Cả Tây Sơn lên ngôi Hoàng đế, niên hiệu Thái Đức, đóng đô ở thành Đồ Bàn', 4200); }
    const g0 = gatePt(GATES[0], 400), g1 = P(-3000, AXIS), k = HK.clamp((t - 4000) / 20000, 0, 1), tx = HK.lerp(g0.x, g1.x, k), tz = HK.lerp(g0.z, g1.z, k);
    E.cam.x += (tx - E.cam.x) * Math.min(1, dt / 900); E.cam.z += (tz - E.cam.z) * Math.min(1, dt / 900);
    if (t > 28000) {
      E.on = false; E.cam = null; if (HK.input) HK.input.enabled = true;
      if (HK.R.setNight && !E.night0) setTimeout(() => HK.R.setNight(0), 9000);
      HK.hud && HK.hud.banner('Thành Hoàng Đế', 'Gặp Thái Đức Hoàng Đế trước sân đàn', 4200);
    }
  }

  // ======================= BẢN ĐỒ NHỎ =======================
  function miniMap(ITEMS) {
    const S = 420, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), k = S / W, img = g.createImageData(S, S);
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
      const x = (i + 0.5) / k, z = (j + 0.5) / k, p = (j * S + i) * 4; let r = 96, gg = 128, b = 66;
      if ((x < 9500 && z < 17500) || z < 7000) { r = 66; gg = 102; b = 54; }
      if (x > coastX(z) - 1400 || x > 36000) { r = 200; gg = 186; b = 136; }
      if (inCity(x, z)) { r = 150; gg = 132; b = 90; } if (inHoang(x, z)) { r = 168; gg = 146; b = 100; } if (onPave(x, z)) { r = 196; gg = 132; b = 96; }
      if (inField(x, z)) { r = 120; gg = 160; b = 80; }
      if (roadD(x, z) < 70 || laneD(x, z) < 45) { r = 186; gg = 160; b = 112; }
      if (!PLAY(x, z)) { r = 74; gg = 92; b = 70; }
      if (towerD(x, z) < 0) { r = 150; gg = 150; b = 136; }
      if (waterD(x, z) < 0 && !onBridge(x, z)) { r = 92; gg = 118; b = 112; if (damD(x, z) < 0 || seaD(x, z) < 0) { r = 70; gg = 112; b = 130; } }
      if (wallBand(x, z)) { r = 160; gg = 70; b = 40; }
      if (onBridge(x, z)) { r = 150; gg = 112; b = 70; }
      img.data[p] = r; img.data[p + 1] = gg; img.data[p + 2] = b; img.data[p + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    g.fillStyle = 'rgba(150,72,40,.95)';
    for (const it of ITEMS) if (it.e.k === 'build' && it.e.fp) { const Pf = HK.SP.foot(it.key, it.x, it.z, it.s, it.flip, 0.8); g.beginPath(); Pf.forEach(([x, z], i) => i ? g.lineTo(x * k, z * k) : g.moveTo(x * k, z * k)); g.closePath(); g.fill(); }
    g.fillStyle = '#d9a441'; for (const Pp of [CITY.thap, KIENMY, BANA, TRAIVOI, MODA, GOSANH, PHUGIA, THAPDOI, BEN]) { g.beginPath(); g.arc(Pp.x * k, Pp.z * k, 4, 0, TAU); g.fill(); }
    return c;
  }

  // ======================= MỖI KHUNG HÌNH =======================
  function mqStep(dt) {
    if ((MQ.t -= dt) > 0) return; MQ.t = 1200;
    const api = HK.SQ && HK.SQ.api, WD = HK.world; if (!api || !api.G || !api.G.started || !api.spawnMob || !WD.regions) return;
    for (const r of WD.regions) { if (!r.active) continue;
      if (!r.active()) { r._done = false; continue; }
      if (api.G.mobs.some(m => m.alive && m.region === r)) r._done = true;
      else if (!r._done) { r._done = true; for (let i = 0; i < r.count; i++) api.spawnMob(r); } }
  }
  // cổng mờ khi nhân vật đứng sau (độ sâu nhân vật < độ sâu tấm cổng tại cùng x) và nằm trong khung cổng trên màn hình
  let GATEM = [];
  function gateFade(dt) {
    const G = HK.game, h = G && G.started && G.hero, Rr = HK.R; if (!h || !GATEM.length) return;
    const hy = HK.world.height(h.x, h.z) + 90, hp = Rr.toScreen(h.x, hy, h.z);
    for (const Q of GATEM) { const L = Q.lo, dH = h.z * Q.cP + hy * Q.sP, dP = L.z0 * Q.cP + L.y0 * Q.sP + L.k * (h.x - L.x);
      let tgt = 1;
      if (dH < dP - 20 && Math.abs(h.x - L.x) < 2500) { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const c of L.corners) { const p = Rr.toScreen(c.x, c.y, c.z); x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); }
        if (hp.x > x0 && hp.x < x1 && hp.y > y0 && hp.y < y1) tgt = 0.4; }
      if (Q.f !== tgt) { Q.f += (tgt - Q.f) * Math.min(1, dt / 120); if (Math.abs(Q.f - tgt) < 0.02) Q.f = tgt;
        for (const X of [Q.lo, Q.hi]) if (X) { const fade = Q.f < 0.99; X.mat.opacity = Q.f; X.mat.transparent = fade; X.mat.depthWrite = !fade; const at = fade ? 0.04 : 0.5; if (X.mat.alphaTest !== at) { X.mat.alphaTest = at; X.mat.needsUpdate = true; } } } }   // mờ thì hạ ngưỡng cắt (không thì ảnh bị cắt sạch)
  }
  function update(dt) {   // cổng thành KHÔNG làm mờ (chủ dự án yêu cầu): bỏ gateFade(dt)
    U.uT.value = HK.now; if (KIT.U) KIT.U.uT.value = HK.now; KIT.billsUpdate(dt); HK.SP.update();
    const G = HK.game, Rr = HK.R;
    if (G && G.started && MQ) mqStep(dt);
    stageUpdate(dt);
    if (G && G.started && INIT && !INIT.done) { INIT.done = true; INIT.passed = qPassed('q159'); }
    if (G && G.started && INIT && INIT.done && !INIT.passed && !(FEST && FEST.on) && qPassed('q159') && !(HK.hud && HK.hud.dlgOpen)) INIT.passed = startFest() !== false;
    if (FEST && FEST.on) festStep(dt);
    const sc = Rr.renderer.domElement.height * 0.5 * Rr.camera.projectionMatrix.elements[5];
    if (SPARK) SPARK.uniforms.uScale.value = sc;
    if (LIFE && LIFE.torch) { LIFE.torch.uniforms.uN.value = HK.smooth(0.12, 0.55, Rr.night || 0); LIFE.torch.uniforms.uScale.value = sc; }
    if (LIFE && LIFE.fest) { const on = (FEST && FEST.on && FEST.t > 2500) || qPassed('q159'); LIFE.fest.uniforms.uN.value = on ? HK.smooth(0.12, 0.55, Rr.night || 0) : 0; LIFE.fest.uniforms.uScale.value = sc; }
  }

  // ---- điểm hái lượm cho nhiệm vụ phụ (đv thế giới) ----
  const S0 = {
    buong: [[-700, -500], [-200, -700], [400, -650], [800, -300], [-800, 200], [700, 300]].map(([dx, dz]) => [PHUGIA.x + dx * F, PHUGIA.z + dz * F]),     // lá buông quanh Phú Gia
    nep: [[14750, 25875], [16250, 26750], [17750, 26000], [19000, 26875], [24750, 26250]],                                                       // lúa nếp
    dua: [[-1000, -250], [-420, 500], [500, -500], [920, 330], [0, -920]].map(([dx, dz]) => [RUNGDUA.x + dx, RUNGDUA.z + dz]),               // dừa
    datset: [[29940, 20500], [29550, 21500], [29250, 22750], [29110, 24100], [29110, 25100]],                                                // đất sét bờ đầm
    mia: [[8250, 10750], [9000, 11750], [12170, 11080], [12920, 10080], [11500, 12170], [9750, 12330]],                                              // mía cho voi
    vosu: [SANVO.x - 300, SANVO.z + 100]
  };
  HK.DB = { W, H, C, CL, HC, CL2, AXIS, XST, ROADR, PLAZAR, onPave, inHoang, P, ST, GATES, CITY, S: S0, P0: { BEN, SPAWN, KIENMY, SANVO, DONTHUE, BAUDA, ANKHE, BANA, HANGHO, GUOM, TRAIVOI, RUNGVOI, VOILAC, MODA, GOSANH, PHUGIA, RUNGDUA, THAPDOI, TRAIDAM, HAITAC, MUIHV, CUITU },
    inWater, pathD, waterD, PLAY, wallBand, inCity, gatePt, onBridge, ROADS, LANES, TOWERS, DB_SPR, atlas: dbAtlas };
  HK.MAPS = HK.MAPS || {};
  HK.MAPS.doban = { id: 'doban', name: 'Thành Đồ Bàn', chapter: 'Chương 11', sub: 'Thế kỷ 18 · Tây Sơn dựng nghiệp', welcome: 'Thành Đồ Bàn', music: 'den',
    W, H, height: () => 0, build, get tex() { return KIT ? KIT.TEX.slice() : []; },
    mobs: [], preload: ['glb/voi', 'glb/chp_vua', 'glb/chp_tusi', 'glb/chp_tuong', 'glb/chp_nutuong', 'glb/chp_linh', 'glb/chp_trai'], reviveText: 'Trọng thương! Dân làng đưa bạn về bến đò sông Côn…', update };
  HK.GLB = HK.GLB || {}; HK.GLB.cfg = HK.GLB.cfg || {}; HK.GLB.cfg['glb/voi'] = { h: 400 }; if (HK.GLB.light) HK.GLB.light['glb/voi'] = 0.55;


  // =====================================================================
  //  NỘI DUNG CHƯƠNG 11 (cùng tệp với bản đồ) — THÀNH ĐỒ BÀN, thế kỷ 18.
  //  Ba anh em áo vải đất Tây Sơn: học võ, dựng cờ, hạ thành, dựng lại thành Hoàng Đế trên nền kinh đô Đồ Bàn xưa, lên ngôi (1778).
  //  Danh xưng: Anh Cả Tây Sơn (về sau là Thái Đức Hoàng Đế), Long Nhương Tướng Quân, Nữ Tướng Tây Sơn, Ông Giáo An Thái.
  //  Kẻ phá là Hắc Vân Hội. Không có "giặc ngoại xâm" ở chương này. Nối sau q138 (chương 10). Chuỗi q139 → q159.
  // =====================================================================
  const SV = t => ['Sử Việt', t];
  HK.MOBDEF = Object.assign(HK.MOBDEF || {}, {
    monsinh: { name: 'Môn Sinh Thách Đấu', model: 'mob/ng_daothu@6a5a40', sc: 60, hp: 3.2, atk: 2.4, reach: 140, speed: 0.12, rad: 40, aggro: 300 },
    hvthue: { name: 'Hắc Vân Thu Thuế', model: 'mob/ng_thichkhach@4a4a58', sc: 60, hp: 3.9, atk: 2.9, reach: 145, speed: 0.12, rad: 40, aggro: 460 },
    hvcungdb: { name: 'Hắc Vân Cung Thủ', model: 'mob/ng_cungthu@4a4a5a', sc: 62, hp: 3.4, atk: 3.0, reach: 160, speed: 0.12, rad: 38, aggro: 480 },
    hoankhe: { name: 'Hổ Rừng An Khê', model: 'q008@b09060', sc: 70, hp: 3.8, atk: 2.9, reach: 140, speed: 0.115, rad: 60, aggro: 400 },
    lonrungdb: { name: 'Lợn Rừng An Khê', model: 'mob/lonrung@8a7058', sc: 64, hp: 3.8, atk: 2.8, reach: 125, speed: 0.1, rad: 50, aggro: 360 },
    hodu: { name: 'Hổ Dữ An Khê', model: 'q008@e0a050', sc: 86, hp: 40, atk: 3.4, reach: 175, speed: 0.12, rad: 70, elite: true, aggro: 620, respawn: 45000,
      skill: { name: 'Mãnh Hổ Vồ Mồi', r: 380, warn: 1200, cd: 5200, k: 3.3, kind: 'steel', color: 0xffc060, color2: 0x301000 } },
    hvgiuthanh: { name: 'Hắc Vân Giữ Thành', model: 'mob/ng_dodoc@4a4a58', sc: 64, hp: 4.1, atk: 3.0, reach: 150, speed: 0.12, rad: 42, aggro: 480 },
    hvtromvoi: { name: 'Hắc Vân Trộm Voi', model: 'mob/ng_lamtac@4a4a58', sc: 62, hp: 4.2, atk: 3.1, reach: 150, speed: 0.12, rad: 42, aggro: 470 },
    thuytacdb: { name: 'Hắc Vân Thủy Tặc', model: 'mob/ng_thuytac@3a3a50', sc: 64, hp: 4.3, atk: 3.2, reach: 150, speed: 0.12, rad: 42, aggro: 470 },
    chuhvtn: { name: 'Chúa Hắc Vân Thị Nại', model: 'mob/ng_haichu@3a3a4a', sc: 78, hp: 46, atk: 3.6, reach: 180, speed: 0.1, rad: 54, elite: true, aggro: 680, respawn: 50000,
      skill: { name: 'Hắc Vân Đảo Hải', r: 400, warn: 1200, cd: 4800, k: 3.6, kind: 'water', color: 0x60c0ff, color2: 0x0a2030 } },
    vosudb: { name: 'Võ Sư Ẩn Cư', model: 'mob/ng_tusi@5a4a3a', sc: 66, hp: 20, atk: 3.0, reach: 160, speed: 0.12, rad: 46, elite: true, aggro: 420, lazy: true,
      skill: { name: 'Côn Pháp Tây Sơn', r: 300, warn: 1150, cd: 6000, k: 2.9, kind: 'steel', color: 0xf0e0b0, color2: 0x201000 } }
  });

  const q138 = HK.QUESTS.find(q => q.id === 'q138');
  if (q138) q138.after = ['Chương 10 đã xong', 'Chương 11: Thành Đồ Bàn đã mở — gặp Ông Cai Phố trước dinh. Hội An vẫn còn việc phụ cho người chịu khó.'];

  const Q11 = [
    { id: 'q139', map: 'hoian', name: 'Trang sách phương nam', from: 'caipho', to: 'caipho', type: 'travel', dest: 'doban', entry: 'ben',
      hint: 'Ông Cai Phố đứng trước dinh, phố Trần Phú.',
      ask: 'Theo trang Thiên Thư xuôi về phương nam?', askSub: 'Thuyền ra Cửa Đại, men biển về phương nam. Sương mù dày đặc, mặt trống rung lên; khi sương tan, thuyền đã vào đầm Thị Nại, hơn trăm năm trôi qua.',
      intro: [['Ông Cai Phố', 'Đêm qua mặt trống lại sáng. Lần này hiện một ngọn tháp gạch đỏ, hai bên có cánh như chim.'],
        ['Ông Cai Phố', 'Người đi biển nói đó là tháp trong thành Đồ Bàn, phía nam, bên sông Côn.'],
        ['Ông Cai Phố', 'Phố này giữ được rồi. Người đi đi, trang thứ sáu đang chờ.']],
      reward: { exp: 40000, silver: 1600 } },
    { id: 'q140', map: 'doban', name: 'Ngọn tháp có cánh', from: 'laidodb', to: 'cugiuthap', type: 'talk',
      hint: 'Bà Lái Đò đứng ngay Bến Đò Sông Côn.',
      goal: 'Theo đường lên Cửa Tiền, đi hết ngự đạo vào Hoàng Thành, gặp Cụ Giữ Tháp cạnh tháp Cánh Tiên',
      intro: [['Bà Lái Đò Sông Côn', 'Khách hỏi ngọn tháp có cánh à? Tháp ấy ở trong Hoàng Thành, giữa thành cũ ngay trên kia.'],
        ['Bà Lái Đò Sông Côn', 'Thành bỏ hoang lâu rồi, tường đổ cả. Chỉ còn ông cụ giữ tháp ở lại quét lá.']],
      done: [['Cụ Giữ Tháp', 'Lâu lắm mới có người lạ vào thành. Người nhìn kỹ đi: tháp gạch không vữa mà mấy trăm năm chưa đổ.'],
        SV('Đồ Bàn (Vijaya) từng là kinh đô của vương quốc Chămpa trong nhiều thế kỷ. Năm 1471, kinh thành bị phá hủy. Ngày nay trên nền thành cũ còn tháp Cánh Tiên, một trong những tháp Chămpa còn khá nguyên vẹn.'),
        ['Cụ Giữ Tháp', 'Người Chăm dựng tháp, người Việt giữ đất. Tháp này là của chung vùng đất này.']],
      reward: { exp: 120000, silver: 4200 } },
    { id: 'q141', map: 'doban', name: 'Thầy dạy võ bên sông', from: 'cugiuthap', to: 'onggiaodb', type: 'talk',
      goal: 'Ra Cửa Tây, theo đường về làng võ Kiên Mỹ gặp Ông Giáo An Thái',
      intro: [['Cụ Giữ Tháp', 'Muốn hỏi chuyện đất này thì tìm Ông Giáo ở làng Kiên Mỹ, phía tây.'],
        ['Cụ Giữ Tháp', 'Ông dạy chữ lại dạy võ. Học trò giỏi nhất của ông là ba anh em nhà nông ở ấp Tây Sơn.']],
      done: [['Ông Giáo An Thái', 'Người ngoài tới đất võ, trước hết phải qua sân tập.']],
      reward: { exp: 124000, silver: 4300 } },
    { id: 'q142', map: 'doban', name: 'Qua sân tập đất võ', from: 'onggiaodb', to: 'onggiaodb', type: 'kill', mob: 'monsinh', n: 6, region: 'santap',
      goal: 'Ra sân tập võ đường phía tây bắc làng, thắng sáu Môn Sinh Thách Đấu',
      intro: [['Ông Giáo An Thái', 'Sáu môn sinh đang chờ ở sân tập. Thắng đủ sáu người thì ta mới nói chuyện.']],
      done: [['Ông Giáo An Thái', 'Tay chân nhanh, lòng không nóng. Được.'],
        SV('Bình Định được gọi là "đất võ". Võ cổ truyền ở đây có từ rất sớm và phát triển mạnh vào thời Tây Sơn. Năm 2012, võ cổ truyền Bình Định được ghi danh di sản văn hóa phi vật thể quốc gia.'),
        ['Ông Giáo An Thái', 'Học võ để giữ mình, giữ làng. Đánh người yếu thì không gọi là võ.']],
      reward: { exp: 132000, silver: 4600 } },
    { id: 'q143', map: 'doban', name: 'Ba anh em áo vải', from: 'onggiaodb', to: 'anhcadb', type: 'talk',
      goal: 'Gặp Anh Cả Tây Sơn ở đầu làng Kiên Mỹ',
      intro: [['Ông Giáo An Thái', 'Anh cả trong ba anh em đang ở đầu làng. Hắn đi buôn trầu khắp vùng, biết dân khổ ra sao.']],
      done: [['Anh Cả Tây Sơn', 'Người lạ mà võ khá. Ta đang cần người như thế.'],
        ['Anh Cả Tây Sơn', 'Thuế má nặng, quan lại tham, dân trong vùng không sống nổi. Bọn Hắc Vân Hội lại nhân đó lập đồn thu thuế riêng.'],
        SV('Năm 1771, ba anh em nhà nông ở ấp Tây Sơn dựng cờ khởi nghĩa, lấy của nhà giàu chia cho dân nghèo. Người theo ngày một đông. Ba người về sau được gọi chung là "Tây Sơn tam kiệt".')],
      reward: { exp: 128000, silver: 4400 } },
    { id: 'q144', map: 'doban', name: 'Đồn thu thuế ven sông', from: 'anhcadb', to: 'anhcadb', type: 'kill', mob: 'hvthue', n: 8, region: 'donthue',
      goal: 'Theo đường ven sông về phía đông nam làng, dẹp tám Hắc Vân Thu Thuế',
      intro: [['Anh Cả Tây Sơn', 'Đồn của chúng ở bên đường ven sông. Người dẹp giúp, thóc gạo chúng thu ta sẽ trả lại dân.']],
      done: [['Anh Cả Tây Sơn', 'Đồn tan rồi. Thóc gạo trả về cho dân, làng nào cũng mừng.'],
        ['Anh Cả Tây Sơn', 'Nhưng muốn làm việc lớn thì phải có chỗ đứng vững. Đất tốt nhất là vùng núi An Khê phía tây.']],
      reward: { exp: 140000, silver: 5000 } },
    { id: 'q145', map: 'doban', name: 'Lên đèo An Khê', from: 'anhcadb', to: 'gialangdb', type: 'talk',
      goal: 'Theo đường núi lên đèo An Khê, gặp Già Làng Ba Na ở buôn làng nhà sàn',
      intro: [['Anh Cả Tây Sơn', 'Ta buôn trầu với buôn làng trên đèo đã lâu. Người mang gói trầu này lên biếu Già Làng.']],
      done: [['Già Làng Ba Na', 'Trầu của anh buôn trầu à? Người trên núi nhớ người tử tế.'],
        SV('Vùng An Khê ngày nay được gọi là "Tây Sơn thượng đạo", nơi nghĩa quân Tây Sơn đóng căn cứ những năm đầu. Nghĩa quân có cả người Kinh lẫn người các dân tộc Tây Nguyên cùng tham gia.')],
      reward: { exp: 136000, silver: 4800 } },
    { id: 'q146', map: 'doban', name: 'Hổ dữ trên đèo', from: 'gialangdb', to: 'gialangdb', type: 'kill', mob: 'hodu', n: 1, region: 'hangho',
      goal: 'Theo đường núi về phía bắc, vào hang hổ hạ Hổ Dữ An Khê',
      intro: [['Già Làng Ba Na', 'Con hổ dữ trong hang phía bắc bắt mất trâu của buôn. Người trẻ không dám vào rừng nữa.'],
        ['Già Làng Ba Na', 'Người hạ được nó thì buôn ta theo anh buôn trầu.']],
      done: [['Già Làng Ba Na', 'Hổ dữ chết rồi! Đêm nay buôn ta đánh cồng mừng.'],
        ['Già Làng Ba Na', 'Còn một chuyện nữa. Ở thượng nguồn sông Côn có một thanh gươm cổ cắm trong đá, người trên núi không ai dám rút.']],
      reward: { exp: 150000, silver: 5400 } },
    { id: 'q147', map: 'doban', name: 'Gươm cổ thượng nguồn', from: 'gialangdb', to: 'guomthan', type: 'touch', glow: 'guomthan',
      goal: 'Xuống thượng nguồn sông Côn phía tây nam, lấy Gươm Cổ trong khe đá',
      intro: [['Già Làng Ba Na', 'Gươm ở mép nước phía tây nam. Người lấy về cho anh buôn trầu.']],
      done: [['', 'Thanh gươm cổ rút ra nhẹ bẫng, lưỡi vẫn sáng như mới rèn. Mặt trống đồng khẽ rung.'],
        ['', 'Truyện kể dân gian: anh buôn trầu đất Tây Sơn có được một thanh cổ kiếm sắc chém được sắt, ở thượng nguồn sông Côn.']],
      reward: { exp: 120000, silver: 4200, item: 'Gươm Cổ Sông Côn' } },
    { id: 'q148', map: 'doban', name: 'Gươm về tay chủ', from: 'gialangdb', to: 'anhcadb', type: 'talk',
      goal: 'Mang Gươm Cổ về cho Anh Cả Tây Sơn',
      intro: [['Già Làng Ba Na', 'Người mang gươm xuống đi. Buôn ta sẽ theo sau.']],
      done: [['Anh Cả Tây Sơn', 'Gươm tốt! Có gươm, có người, giờ chỉ thiếu một tòa thành.'],
        ['Anh Cả Tây Sơn', 'Thành cũ Đồ Bàn đang bị bọn Hắc Vân Hội chiếm làm sào huyệt. Tường cao, đánh thẳng không được. Ta có một mưu.']],
      reward: { exp: 132000, silver: 4600 } },
    { id: 'q149', map: 'doban', name: 'Mưu cũi tù', from: 'anhcadb', to: 'cuitu', type: 'touch', glow: 'cuitu',
      goal: 'Ra ngoài Cửa Tây, mở cửa Cũi Tù để Anh Cả vào cũi',
      intro: [['Anh Cả Tây Sơn', 'Ta sẽ vào cũi. Người cùng anh em giả làm quân đi bắt được ta, khiêng vào nộp cho chúng.'],
        ['Anh Cả Tây Sơn', 'Nửa đêm ta phá cũi, mở cổng. Cũi để sẵn ngoài Cửa Tây.']],
      done: [['', 'Cũi được khiêng vào thành. Nửa đêm, Anh Cả phá cũi, mở toang Cửa Tây.'],
        SV('Năm 1773, thủ lĩnh Tây Sơn tự cho quân trói mình bỏ vào cũi, giả làm tù nhân đem nộp. Vào được thành Quy Nhơn rồi, nửa đêm ông phá cũi, mở cổng cho nghĩa quân đánh vào, chiếm được thành.')],
      reward: { exp: 140000, silver: 5000 } },
    { id: 'q150', map: 'doban', name: 'Đêm mở cổng thành', from: 'anhcadb', to: 'anhcadb', type: 'kill', mob: 'hvgiuthanh', n: 10, region: 'trongthanh',
      goal: 'Vào thành cũ, dẹp mười Hắc Vân Giữ Thành quanh các đền tháp đổ nát phía bắc, sau lưng Hoàng Thành',
      intro: [['Anh Cả Tây Sơn', 'Cổng mở rồi! Bọn giữ thành tụ quanh mấy đền tháp cũ phía bắc, sau lưng Hoàng Thành. Người đánh vào đi!']],
      done: [['Anh Cả Tây Sơn', 'Thành cũ về tay ta rồi. Không tốn một mũi tên của dân.'],
        ['Anh Cả Tây Sơn', 'Nhưng tường đổ nát thế này thì giữ sao được. Phải xây lại.']],
      reward: { exp: 160000, silver: 5800 } },
    { id: 'q151', map: 'doban', name: 'Đá ong xây thành', from: 'anhcadb', to: 'thodadb', type: 'talk',
      goal: 'Ra Cửa Đông, lên mỏ đá ong phía bắc gặp Thợ Cả Đá Ong',
      intro: [['Anh Cả Tây Sơn', 'Thợ đá ở mỏ đá ong phía bắc. Người lên bàn với ông ấy giúp ta.']],
      done: [['Thợ Cả Đá Ong', 'Đá ong mới đào lên thì mềm, cắt bằng dao được. Phơi nắng ít lâu là cứng như sắt.'],
        ['Thợ Cả Đá Ong', 'Muốn xây thành thì phải đào cả bãi. Người ra tay trước, thợ làng theo sau.']],
      reward: { exp: 134000, silver: 4700 } },
    { id: 'q152', map: 'doban', name: 'Thành Hoàng Đế', from: 'thodadb', to: 'daong', type: 'touch', glow: 'daong',
      goal: 'Bổ khối đá ong đầu tiên ở Bãi Đá Ong',
      intro: [['Thợ Cả Đá Ong', 'Bãi đá ở ngay sau lưng ta. Người bổ khối đầu tiên đi.']],
      done: [['', 'Khối đá đầu tiên tách ra. Thợ cả vùng kéo về, đá ong chất lên từng lớp. Hai vòng tường đỏ thẫm dựng lại: thành ngoài và Hoàng Thành quanh tháp Cánh Tiên.'],
        SV('Năm 1776, thủ lĩnh Tây Sơn chọn thành Đồ Bàn làm trung tâm, cho xây lại trên nền thành cũ, tường xây bằng đá ong. Năm 1778 thành xây xong, gọi là thành Hoàng Đế. Thành nội hình chữ nhật, có ba cửa Nam, Đông, Tây.')],
      reward: { exp: 150000, silver: 5400 } },
    { id: 'q153', map: 'doban', name: 'Trại voi phía bắc', from: 'thodadb', to: 'nutuongdb', type: 'talk',
      goal: 'Đi về phía tây bắc ngoài thành, gặp Nữ Tướng Tây Sơn ở trại voi',
      intro: [['Thợ Cả Đá Ong', 'Kéo đá cần voi. Nữ Tướng ở trại voi phía tây bắc đang rối ruột vì chuyện voi mất.']],
      done: [['Nữ Tướng Tây Sơn', 'Đêm qua bọn Hắc Vân lẻn vào trại, dắt mất mấy con voi non. Một con voi chiến hoảng chạy vào rừng.']],
      reward: { exp: 136000, silver: 4800 } },
    { id: 'q154', map: 'doban', name: 'Bọn trộm voi', from: 'nutuongdb', to: 'nutuongdb', type: 'kill', mob: 'hvtromvoi', n: 8, region: 'rungvoi',
      goal: 'Theo đường mòn vào rừng phía bắc, dẹp tám Hắc Vân Trộm Voi',
      intro: [['Nữ Tướng Tây Sơn', 'Chúng còn trong rừng phía bắc. Người đi trước, ta giữ trại.']],
      done: [['Nữ Tướng Tây Sơn', 'Voi non về rồi! Còn con voi chiến kia vẫn trốn sâu trong rừng.']],
      reward: { exp: 162000, silver: 5900 } },
    { id: 'q155', map: 'doban', name: 'Voi chiến lạc đàn', from: 'nutuongdb', to: 'voilacdb', type: 'talk',
      goal: 'Vào sâu trong rừng phía bắc, tìm Voi Chiến Lạc Đàn',
      intro: [['Nữ Tướng Tây Sơn', 'Nó sợ tiếng người lạ. Người lại gần thì nói khẽ, gọi tên nó: "Bạch Ngà".']],
      done: [['', 'Con voi chiến đứng giữa rừng, tai vẫy chậm. Nghe gọi "Bạch Ngà", nó khụy chân trước xuống, vòi hạ thấp.']],
      reward: { exp: 140000, silver: 5000 } },
    { id: 'q156', map: 'doban', name: 'Dắt voi về trại', from: 'voilacdb', to: 'nutuongdb', type: 'talk',
      goal: 'Về trại voi, báo tin cho Nữ Tướng Tây Sơn',
      intro: [['', 'Bạch Ngà bước theo, mỗi bước rung cả mặt đất.']],
      done: [['Nữ Tướng Tây Sơn', 'Bạch Ngà về rồi! Đàn voi đủ cả.'],
        SV('Nghĩa quân Tây Sơn có đội voi chiến (tượng binh) nổi tiếng. Trong quân Tây Sơn có những nữ tướng giỏi võ nghệ, được người đời sau nhắc mãi.'),
        ['Nữ Tướng Tây Sơn', 'Long Nhương Tướng Quân đang ở trại ven đầm Thị Nại. Ngài nhắn tìm người có gươm cổ.']],
      reward: { exp: 150000, silver: 5400 } },
    { id: 'q157', map: 'doban', name: 'Trại ven đầm Thị Nại', from: 'nutuongdb', to: 'longnhuongdb', type: 'talk',
      goal: 'Ra Cửa Tiền, theo đường về phía đông gặp Long Nhương Tướng Quân ở trại ven đầm',
      intro: [['Nữ Tướng Tây Sơn', 'Trại ở bờ tây đầm, gần tháp Đôi. Người đi đường qua làng nón Phú Gia là tới.']],
      done: [['Long Nhương Tướng Quân', 'Người là kẻ mang gươm cổ? Tốt. Ta cần một tay kiếm.'],
        ['Long Nhương Tướng Quân', 'Bọn thủy tặc Hắc Vân đóng ở bờ bắc đầm. Tên cầm đầu giữ một trang sách cổ, đêm đêm phát sáng trên mũi đá.']],
      reward: { exp: 140000, silver: 5000 } },
    { id: 'q158', map: 'doban', name: 'Mũi đá Hắc Vân', from: 'longnhuongdb', to: 'longnhuongdb', type: 'kill', mob: 'chuhvtn', n: 1, region: 'muihv',
      goal: 'Qua bãi thủy tặc bờ bắc đầm, lên mũi đá hạ Chúa Hắc Vân Thị Nại',
      intro: [['Long Nhương Tướng Quân', 'Ta đánh thủy trại, người lên mũi đá. Đánh nhanh, thắng nhanh.']],
      done: [['Long Nhương Tướng Quân', 'Đầm Thị Nại yên rồi. Trang sách này là của người.'],
        ['', 'Trang Thiên Thư thứ sáu rời tay tên cầm đầu, bay về áp lên mặt trống đồng.'],
        ['Long Nhương Tướng Quân', 'Về thành đi. Đêm nay đánh trống trận, anh cả ta lên ngôi.']],
      reward: { exp: 180000, silver: 6600, item: 'Trang Thiên Thư VI' } },
    { id: 'q159', map: 'doban', name: 'Trống trận đêm đăng quang', from: 'longnhuongdb', to: 'trongtran', type: 'touch', glow: 'trongtran',
      goal: 'Về thành Hoàng Đế, theo ngự đạo vào Hoàng Thành, nổi Trống Trận Tây Sơn cạnh sân đàn',
      intro: [['Long Nhương Tướng Quân', 'Trống đặt cạnh sân đàn trong Hoàng Thành. Hồi trống đầu tiên, để người đánh.']],
      done: [['', 'Hồi trống trận vang lên, nối nhau dồn dập như vó ngựa. Đuốc thắp sáng khắp mặt thành.'],
        SV('Năm 1778, thủ lĩnh Tây Sơn lên ngôi Hoàng đế, niên hiệu Thái Đức, đóng đô ở thành Đồ Bàn; từ đó thành còn được gọi là thành Hoàng Đế. Người em út được phong Long Nhương Tướng quân, về sau lập nhiều chiến công lớn.'),
        ['Thái Đức Hoàng Đế', 'Từ ba anh em áo vải tới tòa thành này, là nhờ dân, nhờ đất võ, nhờ cả người phương xa.'],
        ['', 'Trên mặt trống, sáu trang sách đã sáng.']],
      banner: ['Chương 11 hoàn thành', 'Thành Đồ Bàn · Trang Thiên Thư VI đã về mặt trống'],
      after: ['Chương 11 đã xong', 'Các chương sau sẽ mở tiếp. Đồ Bàn vẫn còn việc phụ cho người chịu khó.'],
      reward: { exp: 240000, silver: 9000, item: 'Trống Trận Tây Sơn' } }
  ];
  { const i = HK.QUESTS.findIndex(q => q.id === 'q138'); if (i >= 0 && !HK.QUESTS.some(q => q.id === 'q139')) HK.QUESTS.splice(i + 1, 0, ...Q11); }

  Object.assign(HK.NPC_TALK, {
    laidodb: [['Bà Lái Đò Sông Côn', 'Sông Côn mùa lũ đỏ ngầu phù sa, mùa khô trong vắt thấy cả sỏi.']],
    thuyenhadb: [['Thuyền Ra Hội An', 'Ra cửa Thị Nại, thuận gió bấc thì vài ngày là tới Hội An.']],
    cugiuthap: [['Cụ Giữ Tháp', 'Bốn góc tháp có cánh như chim, nên người làng gọi là tháp Cánh Tiên.']],
    onggiaodb: [['Ông Giáo An Thái', 'Văn để biết lẽ phải, võ để giữ lẽ phải.']],
    anhcadb: [['Anh Cả Tây Sơn', 'Dân có no thì thành mới vững.']],
    gialangdb: [['Già Làng Ba Na', 'Rừng nuôi buôn làng. Ai phá rừng, rừng sẽ giận.']],
    thodadb: [['Thợ Cả Đá Ong', 'Đá ong lỗ chỗ như tổ ong, mà xây tường thì trăm năm chưa mủn.']],
    nutuongdb: [['Nữ Tướng Tây Sơn', 'Voi nhớ người tốt, cũng nhớ kẻ ác. Đối xử với voi phải thật lòng.']],
    voilacdb: [['', 'Bạch Ngà khẽ vẫy tai, vòi quấn nhẹ lấy tay người.']],
    longnhuongdb: [['Long Nhương Tướng Quân', 'Binh quý ở tinh nhuệ, không quý ở đông.']],
    badannon: [['Bà Đan Nón Phú Gia', 'Nón ngựa làng này xưa kia chỉ quan quân mới được đội.']],
    laoruoudb: [['Lão Nấu Rượu Bàu Đá', 'Rượu Bàu Đá nấu bằng nước giếng làng, uống một chén là nhớ cả đời.']],
    thosandb: [['Thợ Săn An Khê', 'Rừng An Khê lắm lợn rừng, phá rẫy dữ lắm.']],
    coduadb: [['Cô Hái Dừa', 'Bánh tráng làng em phải trộn nước cốt dừa mới thơm.']],
    thogomdb: [['Thợ Gốm Gò Sành', 'Gò Sành xưa có cả trăm lò, gốm men nâu, men xanh theo thuyền đi xa.']],
    vosudb: [['Võ Sư Ẩn Cư', 'Côn pháp đất này đánh một chọi mười. Muốn học thì phải qua tay ta.']],
    quantuongdb: [['Quản Tượng', 'Voi ăn mỗi ngày cả trăm cân cỏ mía. Nuôi voi khó hơn nuôi quân.']],
    guomthan: [['', 'Thanh gươm cổ cắm sâu trong khe đá, lưỡi lấp lánh dưới nước.']],
    cuitu: [['', 'Chiếc cũi gỗ chắc chắn, then cài bên trong.']],
    daong: [['', 'Bãi đá ong đỏ sẫm, lỗ chỗ như tổ ong.']],
    trongtran: [['', 'Chiếc trống trận lớn, mặt da căng như mặt nước.']]
  });

  // ---- nhiệm vụ phụ chương 11 ----
  const PS = (HK.DB && HK.DB.S) || {};
  if (HK.SQ && HK.DB) HK.SQ.def([
    { id: 'sq_db_non', map: 'doban', name: 'Lá buông đan nón', giver: 'badannon', need: { mainId: 'q141' },
      offer: [['Bà Đan Nón Phú Gia', 'Nón ngựa đan bằng lá buông, mà lá buông quanh làng phải phơi đủ nắng.'], ['Bà Đan Nón Phú Gia', 'Người cắt giúp bà sáu tàu lá buông quanh làng.']],
      remind: [['Bà Đan Nón Phú Gia', 'Lá buông mọc quanh làng, phía bắc và phía tây.']],
      steps: [{ type: 'gather', item: 'Tàu lá buông', label: 'Lá buông', n: 6, spots: PS.buong || [], spr: 'bui2', color: 0xd0e090, fx: 'leaves', goal: 'Cắt lá buông quanh làng nón Phú Gia' }],
      done: [['Bà Đan Nón Phú Gia', 'Đủ rồi. Chiếc nón ngựa này bà đan ba tháng, người đội cho oai.'], SV('Làng Phú Gia nổi tiếng với nghề làm nón ngựa. Nghề này đã được ghi danh di sản văn hóa phi vật thể quốc gia.')],
      reward: { exp: 110000, silver: 4000, gear: { slot: 'mu', q: 3, n: 'Nón Ngựa Phú Gia' } } },
    { id: 'sq_db_ruou', map: 'doban', name: 'Lúa nếp Bàu Đá', giver: 'laoruoudb', need: { mainId: 'q143' },
      offer: [['Lão Nấu Rượu Bàu Đá', 'Mẻ rượu mừng nghĩa quân cần lúa nếp mới. Người gặt giúp lão năm bó ở ruộng ven sông.']],
      remind: [['Lão Nấu Rượu Bàu Đá', 'Ruộng nếp ở ven sông, ngay trước làng.']],
      steps: [{ type: 'gather', item: 'Bó lúa nếp', label: 'Lúa nếp', n: 5, spots: PS.nep || [], spr: 'hl_rom0', color: 0xf0d080, fx: 'leaves', goal: 'Gặt lúa nếp ở ruộng ven sông Côn' }],
      done: [['Lão Nấu Rượu Bàu Đá', 'Thơm quá! Bầu rượu này người mang theo, đi đường xa đỡ lạnh.']],
      reward: { exp: 114000, silver: 4100, gear: { slot: 'phu', q: 3, n: 'Bầu Rượu Bàu Đá' } } },
    { id: 'sq_db_lon', map: 'doban', name: 'Lợn rừng phá rẫy', giver: 'thosandb', need: { mainId: 'q145' },
      offer: [['Thợ Săn An Khê', 'Lợn rừng xuống phá rẫy của buôn làng. Người đuổi giúp ta tám con.']],
      remind: [['Thợ Săn An Khê', 'Lợn rừng ở rừng đèo An Khê.']],
      steps: [{ type: 'kill', mob: 'lonrungdb', n: 8, region: 'rungankhe', goal: 'Đuổi Lợn Rừng An Khê ở rừng đèo' }],
      done: [['Thợ Săn An Khê', 'Rẫy yên rồi. Đôi giày da này đi đường núi êm lắm.']],
      reward: { exp: 120000, silver: 4300, gear: { slot: 'giay', q: 3, n: 'Giày Da An Khê' } } },
    { id: 'sq_db_vo', map: 'doban', name: 'Thách đấu võ sư', giver: 'vosudb', need: { mainId: 'q148', lv: 84 },
      offer: [['Võ Sư Ẩn Cư', 'Người qua được sân tập, nhưng chưa qua được tay ta.'], ['Võ Sư Ẩn Cư', 'Ra góc sân phía tây, ta chờ.']],
      remind: [['Võ Sư Ẩn Cư', 'Ta chờ ở góc sân phía tây.']],
      steps: [{ type: 'kill', mob: 'vosudb', n: 1, goal: 'Thắng Võ Sư Ẩn Cư ở góc sân tập',
        spawn: { at: PS.vosu || [0, 0], r: 220, count: 1, mobs: [['vosudb', 1]], lv: [86, 86], name: 'Góc Sân Tập' } }],
      done: [['Võ Sư Ẩn Cư', 'Thua tâm phục. Cây côn này theo ta ba mươi năm, nay trao cho người.'], SV('Bình Định còn nổi tiếng với nghệ thuật hát bội (tuồng) và bài chòi. Năm 2017, nghệ thuật Bài chòi Trung Bộ được UNESCO ghi danh di sản văn hóa phi vật thể đại diện của nhân loại.')],
      reward: { exp: 150000, silver: 5200, gear: { slot: 'vk', q: 3, n: 'Côn Tây Sơn' } } },
    { id: 'sq_db_dua', map: 'doban', name: 'Dừa ven đầm', giver: 'coduadb', need: { mainId: 'q151' },
      offer: [['Cô Hái Dừa', 'Em tráng bánh cho nghĩa quân mà thiếu dừa. Người hái giúp em năm trái ở rừng dừa.']],
      remind: [['Cô Hái Dừa', 'Dừa ở ngay rừng dừa ven đầm.']],
      steps: [{ type: 'gather', item: 'Trái dừa', label: 'Trái dừa', n: 5, spots: PS.dua || [], spr: 'dua1', color: 0xc0e0a0, goal: 'Hái dừa ở rừng dừa ven đầm' }],
      done: [['Cô Hái Dừa', 'Bánh tráng nước dừa thơm lừng! Tấm áo vải này em may, người mặc thử.']],
      reward: { exp: 122000, silver: 4400, gear: { slot: 'ao', q: 3, n: 'Áo Vải Tây Sơn' } } },
    { id: 'sq_db_gom', map: 'doban', name: 'Đất sét Gò Sành', giver: 'thogomdb', need: { mainId: 'q152' },
      offer: [['Thợ Gốm Gò Sành', 'Lò ta mới nhóm lại. Người đào giúp ta năm giỏ đất sét ở bờ đầm phía nam.']],
      remind: [['Thợ Gốm Gò Sành', 'Đất sét ở bờ tây đầm Thị Nại.']],
      steps: [{ type: 'gather', item: 'Giỏ đất sét', label: 'Đất sét', n: 5, spots: PS.datset || [], spr: 'ha_gom3', color: 0xe0a070, goal: 'Đào đất sét ở bờ tây đầm Thị Nại' }],
      done: [['Thợ Gốm Gò Sành', 'Đất này nung ra gốm men nâu đẹp lắm. Cái bùa gốm nhỏ này người giữ lấy.']],
      reward: { exp: 126000, silver: 4500, gear: { slot: 'boi', q: 3, n: 'Bùa Gốm Gò Sành' } } },
    { id: 'sq_db_mia', map: 'doban', name: 'Mía cho voi', giver: 'quantuongdb', need: { mainId: 'q156' },
      offer: [['Quản Tượng', 'Bạch Ngà về rồi mà còn sợ, chẳng chịu ăn. Voi thích mía nhất.'], ['Quản Tượng', 'Người chặt giúp ta sáu bó mía ở bãi mía quanh trại.']],
      remind: [['Quản Tượng', 'Bãi mía ở quanh trại voi, phía đông và phía nam.']],
      steps: [{ type: 'gather', item: 'Bó mía', label: 'Mía', n: 6, spots: PS.mia || [], spr: 'lau1', color: 0xb0f080, fx: 'leaves', goal: 'Chặt mía quanh trại voi' }],
      done: [['Quản Tượng', 'Bạch Ngà ăn ngon lành rồi! Chiếc đai da của quản tượng này, người đeo cho chắc.']],
      reward: { exp: 132000, silver: 4700, gear: { slot: 'dai', q: 3, n: 'Đai Quản Tượng' } } }
  ]);

  // ---- Sổ Sử Việt: trang chương 11 ----
  if (HK.SUVIET && HK.SUVIET.add) HK.SUVIET.add([
    { id: 'db_doban', ch: 12, q: 'q140', img: 'goc_da', title: 'Đồ Bàn – kinh đô xưa của Chămpa', era: 'Lịch sử',
      story: ['Đồ Bàn (Vijaya) từng là kinh đô của vương quốc Chămpa trong nhiều thế kỷ.',
        'Năm 1471, kinh thành bị phá hủy; vùng đất dần thuộc về Đại Việt.',
        'Trên nền thành cũ nay còn tháp Cánh Tiên, còn gọi là tháp Đồng hay tháp Con Gái, cùng tượng voi đá, sư tử đá của người Chăm.'],
      fact: 'Năm 1982, tháp Cánh Tiên được công nhận di tích kiến trúc nghệ thuật.', place: 'Thành Đồ Bàn (An Nhơn, nay thuộc tỉnh Gia Lai; trước năm 2025 thuộc Bình Định).' },
    { id: 'db_vo', ch: 12, q: 'q142', img: 'san_trong', title: 'Đất võ Bình Định', era: 'Phong tục',
      story: ['Bình Định được gọi là "đất võ, trời văn". Võ cổ truyền ở đây có từ rất sớm, phát triển mạnh vào thời Tây Sơn.',
        'Làng nào cũng có người học võ; võ đường dạy quyền, côn, kiếm, roi.',
        'Ngày nay tỉnh còn hàng trăm võ đường, câu lạc bộ võ cổ truyền.'],
      fact: 'Năm 2012, võ cổ truyền Bình Định được ghi danh di sản văn hóa phi vật thể quốc gia.', place: 'Làng võ An Thái, Thuận Truyền (Bình Định cũ).' },
    { id: 'db_tayson', ch: 12, q: 'q143', img: 'dong_que', title: 'Ba anh em áo vải đất Tây Sơn', era: 'Lịch sử',
      story: ['Giữa thế kỷ 18, quan lại tham nhũng, thuế má nặng nề, dân nghèo khổ cực.',
        'Năm 1771, ba anh em nhà nông ở ấp Tây Sơn dựng cờ khởi nghĩa, lấy của nhà giàu chia cho dân nghèo.',
        'Người anh cả từng đi buôn trầu khắp vùng nên quen biết rộng, được dân tin theo.'],
      fact: 'Ba anh em về sau được gọi chung là "Tây Sơn tam kiệt".', place: 'Ấp Tây Sơn (Bình Định cũ).' },
    { id: 'db_ankhe', ch: 12, q: 'q145', img: 'trai_linh', title: 'Tây Sơn thượng đạo', era: 'Lịch sử',
      story: ['Những năm đầu, nghĩa quân Tây Sơn đóng căn cứ ở vùng núi An Khê, gọi là Tây Sơn thượng đạo.',
        'Nghĩa quân có người Kinh và người các dân tộc Tây Nguyên cùng tham gia.',
        'Từ căn cứ trên núi, nghĩa quân tiến xuống đồng bằng, gọi là Tây Sơn hạ đạo.'],
      fact: 'Truyện dân gian kể anh cả nhà Tây Sơn có được một thanh cổ kiếm ở thượng nguồn sông Côn khi đi buôn trầu.', place: 'An Khê (Gia Lai).' },
    { id: 'db_cuitu', ch: 12, q: 'q149', img: 'cong_lang', title: 'Mưu cũi tù hạ thành', era: 'Lịch sử', show: 'cuitu',
      story: ['Thành Quy Nhơn tường cao, quân giữ đông, nghĩa quân khó đánh thẳng.',
        'Năm 1773, thủ lĩnh Tây Sơn cho quân trói mình bỏ vào cũi, giả làm tù nhân đem nộp vào thành.',
        'Nửa đêm, ông phá cũi, mở cổng cho nghĩa quân đánh vào, chiếm được thành.'],
      fact: 'Chiếm được thành Quy Nhơn, nghĩa quân Tây Sơn làm chủ cả một vùng rộng lớn.', place: '' },
    { id: 'db_hoangde', ch: 12, q: 'q152', img: 'den_san', title: 'Thành Hoàng Đế', era: 'Lịch sử',
      story: ['Năm 1776, thủ lĩnh Tây Sơn chọn thành Đồ Bàn làm trung tâm và cho xây lại trên nền thành cũ.',
        'Tường thành xây bằng đá ong. Năm 1778 thành xây xong, gọi là thành Hoàng Đế.',
        'Thành nội hình chữ nhật, có ba cửa Nam, Đông, Tây; trong thành có hồ bán nguyệt.'],
      fact: 'Đá ong mới đào lên còn mềm, phơi nắng lâu thì cứng lại, bền hàng trăm năm.', place: 'Thành Hoàng Đế (An Nhơn, Gia Lai).' },
    { id: 'db_voi', ch: 12, q: 'q156', img: 'trai_linh', title: 'Voi chiến Tây Sơn', era: 'Lịch sử',
      story: ['Quân Tây Sơn có đội voi chiến (tượng binh) mạnh, thường đi đầu khi xung trận.',
        'Voi phải được thuần dưỡng nhiều năm, mỗi con có quản tượng riêng chăm sóc.',
        'Trong quân Tây Sơn có những nữ tướng giỏi võ, được người đời sau nhắc mãi.'],
      fact: 'Tượng voi đá của người Chăm vẫn còn đứng trong khu di tích thành Hoàng Đế.', place: '' },
    { id: 'db_trong', ch: 12, q: 'q159', img: 'den_trong', title: 'Trống trận Tây Sơn', era: 'Phong tục',
      story: ['Năm 1778, thủ lĩnh Tây Sơn lên ngôi Hoàng đế, niên hiệu Thái Đức, đóng đô ở thành Đồ Bàn.',
        'Trống trận Tây Sơn gồm nhiều trống lớn nhỏ đánh cùng nhau, tiếng dồn dập như vó ngựa.',
        'Ngày nay trống trận được biểu diễn trong Lễ hội Đống Đa – Tây Sơn mỗi dịp mùng 4, mùng 5 Tết.'],
      fact: 'Lễ hội Đống Đa – Tây Sơn có biểu diễn võ thuật và trống trận để nhớ chiến thắng mùa xuân năm 1789.', place: 'Bảo tàng Quang Trung, Tây Sơn (Gia Lai).' }
  ]);

  const BANK_ADD = [
    ['db_doban', 1, 'Đồ Bàn (Vijaya) từng là kinh đô của vương quốc nào?', 'Chămpa', 'Phù Nam', 'Chân Lạp', 'Ai Lao'],
    ['db_doban', 2, 'Ngọn tháp còn đứng trong khu thành Đồ Bàn tên là gì?', 'Tháp Cánh Tiên', 'Tháp Bình Sơn', 'Tháp Phổ Minh', 'Tháp Báo Thiên'],
    ['db_doban', 3, 'Tháp Cánh Tiên còn có tên gọi nào khác?', 'Tháp Đồng', 'Tháp Bạc', 'Tháp Vàng', 'Tháp Rùa'],
    ['db_vo', 1, 'Bình Định thường được gọi là đất gì?', 'Đất võ', 'Đất học', 'Đất chè', 'Đất cảng'],
    ['db_vo', 2, 'Võ cổ truyền Bình Định được ghi danh di sản phi vật thể quốc gia năm nào?', '2012', '1999', '2005', '2019'],
    ['db_vo', 3, 'Võ cổ truyền Bình Định phát triển mạnh vào thời nào?', 'Thời Tây Sơn', 'Thời Hùng Vương', 'Thời Lý', 'Thời Trần'],
    ['db_tayson', 1, 'Khởi nghĩa Tây Sơn nổ ra năm nào?', '1771', '1418', '1789', '1802'],
    ['db_tayson', 2, 'Khẩu hiệu nổi tiếng của nghĩa quân Tây Sơn là gì?', 'Lấy của nhà giàu chia cho dân nghèo', 'Phá cường địch, báo hoàng ân', 'Sát Thát', 'Bình Ngô'],
    ['db_tayson', 3, 'Ba anh em nhà Tây Sơn được gọi chung là gì?', 'Tây Sơn tam kiệt', 'Tứ bất tử', 'Ngũ hổ tướng', 'Tam nguyên'],
    ['db_ankhe', 1, 'Vùng An Khê được gọi là gì trong lịch sử Tây Sơn?', 'Tây Sơn thượng đạo', 'Tây Sơn hạ đạo', 'Đàng Ngoài', 'Kinh Bắc'],
    ['db_ankhe', 2, 'Theo truyện kể, anh cả Tây Sơn từng làm nghề gì khắp vùng?', 'Buôn trầu', 'Đánh cá', 'Dệt lụa', 'Đúc đồng'],
    ['db_ankhe', 3, 'Dòng sông chảy qua vùng Tây Sơn về đầm Thị Nại là sông nào?', 'Sông Côn', 'Sông Hoài', 'Sông Chu', 'Sông Hồng'],
    ['db_cuitu', 1, 'Thủ lĩnh Tây Sơn dùng mưu gì để vào thành Quy Nhơn?', 'Giả làm tù nhân trong cũi', 'Đào hầm dưới thành', 'Giả làm thương nhân', 'Đốt cổng thành'],
    ['db_cuitu', 2, 'Mưu cũi tù hạ thành Quy Nhơn diễn ra năm nào?', '1773', '1771', '1785', '1428'],
    ['db_cuitu', 3, 'Trong mưu cũi tù, cổng thành được mở vào lúc nào?', 'Nửa đêm', 'Giữa trưa', 'Lúc bình minh', 'Lúc hoàng hôn'],
    ['db_hoangde', 1, 'Thành Hoàng Đế được xây lại trên nền thành nào?', 'Thành Đồ Bàn', 'Thành Cổ Loa', 'Thành Tây Đô', 'Thành Hoa Lư'],
    ['db_hoangde', 2, 'Tường thành Hoàng Đế xây bằng vật liệu gì?', 'Đá ong', 'Gạch men', 'Gỗ lim', 'Đất nện trộn vôi'],
    ['db_hoangde', 3, 'Thành Hoàng Đế xây xong vào năm nào?', '1778', '1776', '1789', '1802'],
    ['db_voi', 1, 'Đội voi chiến trong quân đội xưa còn gọi là gì?', 'Tượng binh', 'Kỵ binh', 'Thủy binh', 'Pháo binh'],
    ['db_voi', 2, 'Người chăm sóc, điều khiển voi gọi là gì?', 'Quản tượng', 'Quản ngựa', 'Quản lĩnh', 'Đô úy'],
    ['db_voi', 3, 'Trong khu di tích thành Hoàng Đế còn tượng con vật nào bằng đá của người Chăm?', 'Voi', 'Rồng', 'Rùa', 'Hạc'],
    ['db_trong', 1, 'Thủ lĩnh Tây Sơn lên ngôi Hoàng đế năm 1778 với niên hiệu gì?', 'Thái Đức', 'Quang Trung', 'Thuận Thiên', 'Cảnh Thịnh'],
    ['db_trong', 2, 'Lễ hội Đống Đa – Tây Sơn diễn ra vào dịp nào?', 'Mùng 4, mùng 5 Tết', 'Rằm tháng Bảy', 'Mùng 10 tháng Ba', 'Tết Đoan Ngọ'],
    ['db_trong', 3, 'Nghệ thuật nào của miền Trung được UNESCO ghi danh năm 2017?', 'Bài chòi', 'Ca trù', 'Quan họ', 'Đờn ca tài tử']
  ];
  const addBank = () => { try { if (HK.THI && Array.isArray(HK.THI.bank) && !HK.THI.bank.some(r => r[0] === 'db_doban')) HK.THI.bank.push(...BANK_ADD); } catch (e) { console.warn('doban: ngân hàng đề', e); } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', addBank); else setTimeout(addBank, 0);

  HK.MAPLV = Object.assign(HK.MAPLV || {}, { doban: 80 });

  // ---- Hội An: thuyền vào Đồ Bàn (mở sau q139) ----
  const HAM = HK.MAPS && HK.MAPS.hoian;
  if (HAM && !HAM._dbBoat) {
    HAM._dbBoat = true; const b0 = HAM.build;
    HAM.build = async function (WD) {
      const r = await b0.apply(this, arguments);
      try {
        const L = (WD.npcs || []).find(n => n.id === 'thuyenvels');
        if (L && !WD.npcs.some(n => n.id === 'thuyendb')) {
          let x = L.x + 320, z = L.z + 20;
          for (let t = 0; t < 40 && WD.blocked(x, z); t++) { const a = t * 2.4, d = 60 + t * 25; x = L.x + 320 + Math.cos(a) * d; z = L.z + 20 + Math.sin(a) * d; }
          WD.npcs.push({ id: 'thuyendb', name: 'Thuyền Vào Đồ Bàn', x, z, face: -Math.PI * 0.4, body: 'glb/chp_trai',
            travel: { map: 'doban', entry: 'ben', need: 'q139', ask: 'Theo thuyền vào đầm Thị Nại, lên thành Đồ Bàn?', sub: 'Thuyền ra Cửa Đại, men biển về phương nam. Sương mù dày đặc, mặt trống rung lên; khi sương tan, đã tới Bến Đò Sông Côn.', yes: 'Lên thuyền',
              lines: [['Thuyền Vào Đồ Bàn', 'Men biển về nam, vào cửa Thị Nại rồi ngược sông Côn.']] } });
          HK.NPC_TALK.thuyendb = [['Thuyền Vào Đồ Bàn', 'Men biển về nam, vào cửa Thị Nại rồi ngược sông Côn.']];
        }
      } catch (e) { console.warn('doban: thuyền Hội An', e); }
      return r;
    };
  }
})(window.HK);
