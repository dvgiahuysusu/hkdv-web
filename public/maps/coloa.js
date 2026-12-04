/* =====================================================================
   maps/coloa.js — CHƯƠNG 2: THÀNH CỔ LOA (thời Âu Lạc) — bản 1
   Ba vòng thành đất xoắn như vỏ ốc, mỗi vòng có hào nước bên ngoài;
   cổng các vòng lệch nhau nên đi vào phải vòng qua vòng lại.
     Thành Nội   : hình chữ nhật bo góc, một cổng phía nam — Đền Thượng, Giếng Ngọc
     Thành Trung : vòng méo, cổng đông nam + tây bắc — Lầu Nỏ Cao Lỗ, lò rèn nỏ
     Thành Ngoại : vòng méo lớn, 4 cổng — chợ, xóm, Đầm Cả (Am Kim Quy), kho tên đồng
   Ngoài thành : đông = sông Hoàng Giang + bến đò; bắc = rừng Phong Khê;
                 tây = trại Hắc Vân Hội; tây nam = bãi lau; nam = ruộng.
   Tường thành là lưới 3D (mặt cắt hình thang, trên đỉnh có lối đất,
   tre và cây mọc dọc thân thành); hào là dải nước theo pháp tuyến đường thành.
   ===================================================================== */
(function (HK) {
  'use strict';
  const W = 18000, H = 18000, MC = 9000, PLAY_R = 8300;   // chương 2.2: mở rộng bản đồ thêm 1000 mỗi phía
  // chương 2.3: TỈ LỆ. Mọi toạ độ trong tệp là "đơn vị thiết kế"; ra thế giới nhân K (nhân vật vẫn cao ~185 đv thế giới).
  // Nhờ vậy tường, nhà, cây lớn lên so với nhân vật mà bố cục giữ nguyên. Lưới 3D nằm trong nhóm root (scale K);
  // ảnh cảnh vật, vật cản, NPC, vùng… đổi sang đv thế giới ngay chỗ giao với engine (A, wd, KX).
  const K = 1.4;
  const U = { uT: { value: 0 } };
  const R = HK.seeded(257), sr = (a, b) => a + R() * (b - a), pick = a => a[(R() * a.length) | 0];
  const TAU = Math.PI * 2, aw = HK.angWrap;
  const hyp = (a, b) => Math.sqrt(a * a + b * b);   // nhanh hơn Math.hypot nhiều lần (dùng trong vòng lặp vẽ nền)
  const CC = { x: 8600, z: 8900 };   // tâm thành

  // ======================= BA VÒNG THÀNH =======================
  const rIn = a => { const c = Math.abs(Math.cos(a)) / 1150, s = Math.abs(Math.sin(a)) / 900; return 1 / Math.pow(Math.pow(c, 5) + Math.pow(s, 5), 0.2); };
  const rMid = a => 2650 + 200 * Math.sin(2 * a + 0.4) + 130 * Math.sin(3 * a + 2.1);
  const rOut = a => 4450 + 260 * Math.sin(2 * a) + 170 * Math.sin(3 * a + 1.2) + 110 * Math.sin(5 * a + 4.2);
  // điểm trên đường tâm thành tại góc a, dịch theo pháp tuyến dr (dương = ra ngoài)
  function ringPt(o, a, dr) {
    const e = 1e-3, r = o.rf(a), r1 = o.rf(a + e), r0 = o.rf(a - e);
    const tx = Math.cos(a + e) * r1 - Math.cos(a - e) * r0, tz = Math.sin(a + e) * r1 - Math.sin(a - e) * r0, L = Math.hypot(tx, tz);
    let nx = tz / L, nz = -tx / L; if (nx * Math.cos(a) + nz * Math.sin(a) < 0) { nx = -nx; nz = -nz; }
    return { x: CC.x + Math.cos(a) * r + nx * (dr || 0), z: CC.z + Math.sin(a) * r + nz * (dr || 0), nx, nz, r, c: nx * Math.cos(a) + nz * Math.sin(a) };
  }
  const NT = 2048;
  function mkRing(o) {
    o.tr = new Float32Array(NT + 1); o.tc = new Float32Array(NT + 1);
    for (let i = 0; i <= NT; i++) { const p = ringPt(o, i / NT * TAU - Math.PI, 0); o.tr[i] = p.r; o.tc[i] = p.c; }
    o.gates.forEach(g => { g.a = aw(g.a); const p = ringPt(o, g.a, 0); g.k = p.r / p.c; });   // g.k: độ dài cung trên một radian tại cổng
    return o;
  }
  function look(o, a) { if (a > Math.PI || a < -Math.PI) a = aw(a); const t = (a + Math.PI) / TAU * NT, i = Math.min(NT - 1, Math.floor(t)), f = t - i; return [o.tr[i] + (o.tr[i + 1] - o.tr[i]) * f, o.tc[i] + (o.tc[i + 1] - o.tc[i]) * f]; }
  // khoảng cách có dấu (theo pháp tuyến, gần đúng) tới đường tâm thành
  function ringD(o, x, z) { const dx = x - CC.x, dz = z - CC.z, a = Math.atan2(dz, dx), L = look(o, a); return { d: (Math.sqrt(dx * dx + dz * dz) - L[0]) * L[1], a }; }
  const gateArc = (o, a) => { let b = 1e9; for (const g of o.gates) b = Math.min(b, Math.abs(aw(a - g.a)) * g.k); return b; };
  // w: chân thành, h: cao, mo: tâm hào cách tâm thành, mw: rộng hào, gap: nửa bề rộng cổng
  const RINGS = [
    mkRing({ id: 'noi', name: 'Thành Nội', rf: rIn, w: 360, h: 250, mo: 315, mw: 200, gap: 150, gates: [{ a: Math.PI / 2, name: 'Cổng Thành Nội' }] }),
    mkRing({ id: 'trung', name: 'Thành Trung', rf: rMid, w: 380, h: 240, mo: 335, mw: 230, gap: 160, gates: [{ a: 0.75, name: 'Cổng Đông Nam Thành Trung' }, { a: -2.35, name: 'Cổng Tây Bắc Thành Trung' }] }),
    mkRing({ id: 'ngoai', name: 'Thành Ngoại', rf: rOut, w: 400, h: 230, mo: 355, mw: 260, gap: 170, gates: [{ a: 0.02, name: 'Cổng Đông' }, { a: -1.62, name: 'Cổng Bắc' }, { a: 3.2, name: 'Cổng Tây' }, { a: 1.75, name: 'Cổng Nam' }] })
  ];
  const [RI, RM, RO] = RINGS;
  // chương 2.3: Ụ THÀNH (hoả hồi) — mặt ngoài tường nhô ra thành bệ đất, hào lượn theo, trên bệ đặt lầu nỏ. Nét riêng của Cổ Loa.
  // o.te[i]: độ nhô (đv) theo góc; ex(o, a) tra bảng như look()
  function mkBast(o, list, B, wid) {
    o.bast = list; o.bB = B; o.te = new Float32Array(NT + 1);
    for (let i = 0; i <= NT; i++) { const a = i / NT * TAU - Math.PI, L = o.tr[i] / o.tc[i]; let e = 0; for (const b of list) { const d = Math.abs(aw(a - b)) * L; if (d < wid * 1.7) e = Math.max(e, B * HK.smooth(wid * 1.7, wid * 0.75, d)); } o.te[i] = e; }
  }
  const ex = (o, a) => { if (!o.te) return 0; if (a > Math.PI || a < -Math.PI) a = aw(a); const t = (a + Math.PI) / TAU * NT, i = Math.min(NT - 1, Math.floor(t)), f = t - i; return o.te[i] + (o.te[i + 1] - o.te[i]) * f; };
  const inRamp = (x, z, pad) => { pad = pad || 0; for (const o of RINGS) { const q = ringD(o, x, z); if (q.d > -(o.w / 2 + pad) && q.d < o.w / 2 + ex(o, q.a) + pad && gateArc(o, q.a) > o.gap - pad) return true; } return false; };
  // chương 2.5: khoảng cách có dấu tới bờ hào (dương = trên bờ). Hai đầu hào bên cổng bo tròn (nửa vòng tròn) thay cho mép cắt vuông;
  // tâm nửa tròn lùi ra xa cổng nên giữa hào nước vẫn dừng đúng chỗ cũ, lối đắp qua hào không hẹp lại
  const moatOut = (o, qd, qa, ga) => { const rad = Math.abs(qd - o.mo - ex(o, qa)), ge = o.gap - 10 + o.mw / 2 - ga; return (ge > 0 ? hyp(ge, rad) : rad) - o.mw / 2; };
  const moatD = (o, x, z) => { const q = ringD(o, x, z); return moatOut(o, q.d, q.a, gateArc(o, q.a)); };
  const inMoat = (x, z, pad) => RINGS.some(o => moatD(o, x, z) < (pad || 0));
  // bán kính (theo tia) của mép ngoài hào và chân trong của tường — để vạch lối đi giữa hai vòng
  const radAt = (o, a, dn) => { const L = look(o, a); return L[0] + dn / L[1]; };
  // ụ Thành Trung: nhô vào khoảng giữa hai vòng, cách đều, tránh cổng
  { const L = []; for (const [a0, a1] of arcs(RM, RM.gap + 520)) { const n = Math.max(1, Math.round((a1 - a0) / 0.75)); for (let i = 0; i < n; i++) L.push(a0 + (i + 0.5) / n * (a1 - a0)); } mkBast(RM, L, 210, 165); }

  // ======================= NƯỚC: ĐẦM CẢ, SÔNG HOÀNG GIANG, HỒ BÁN NGUYỆT =======================
  const LAKE_A = 0.95, LAKE = { x: CC.x + Math.cos(LAKE_A) * 3780, z: CC.z + Math.sin(LAKE_A) * 3780 };
  const lakeR = a => 400 + 45 * Math.sin(3 * a + 0.5) + 25 * Math.sin(5 * a + 1.3);
  const inLake = (x, z, pad) => { const dx = x - LAKE.x, dz = z - LAKE.z; return Math.hypot(dx, dz) < lakeR(Math.atan2(dz, dx)) + (pad || 0); };
  const riverX = z => 15600 + 220 * Math.sin(z / 1400) + 110 * Math.sin(z / 560 + 1), RIVER_W = 270;
  const inRiver = (x, z, pad) => Math.abs(x - riverX(z)) < RIVER_W + (pad || 0);
  const HM = { x: CC.x, z: CC.z + 300, r: 215 };   // hồ bán nguyệt trước Đền Thượng (mép thẳng ở phía bắc)
  const inHM = (x, z, pad) => { const p = pad || 0; return z > HM.z - p && Math.hypot(x - HM.x, z - HM.z) < HM.r + p; };
  const inWater = (x, z, pad) => inMoat(x, z, pad) || inLake(x, z, pad) || inRiver(x, z, pad) || inHM(x, z, pad);
  const WATER_Y = 2;
  // chương 2.5: bờ nước lượn nhẹ (thêm vào trường khoảng cách vẽ nước, không đổi vật cản) — hai bờ hào/sông không còn song song như kẻ thước
  const bankN = (x, z) => 21 * HK.noise(x / 300 + 3.7, z / 300 - 1.9) + 7 * HK.noise(x / 95 - 8.1, z / 95 + 2.3);

  // ======================= ĐỊA ĐIỂM =======================
  const P = (o, gi, dr) => ringPt(o, o.gates[gi].a, dr);
  const outerOf = (o, a) => o.mo + o.mw / 2 + (a == null ? 0 : ex(o, a));
  const OE = 0, ON = 1, OW = 2, OS = 3;
  const WHARF = { x: riverX(9000) - RIVER_W - 180, z: 9000 };
  const BEN = { x: WHARF.x - 330, z: WHARF.z + 60 };
  const SPAWN = (p => ({ x: p.x, z: p.z }))(P(RO, OE, -(RO.w / 2 + 300)));
  const polar = (a, r) => ({ x: CC.x + Math.cos(a) * r, z: CC.z + Math.sin(a) * r });
  const TEMPLE = { x: CC.x, z: CC.z - 330 };                   // Đền Thượng
  const WELL = { x: CC.x + 470, z: CC.z + 170 };               // Giếng Ngọc
  const LAUNO = polar(-0.45, 2290);                            // Lầu Nỏ (Thành Trung, đông bắc)
  const NOOTHAN = { x: LAUNO.x + 140, z: LAUNO.z + 400 };
  const FORGE = polar(0.18, 2100);
  const MARKET = polar(0.34, 3900);
  const ARMORY = polar(1.95, 4000);                            // kho tên đồng
  const FOREST = { x: 8600, z: 2500, rx: 2750, rz: 1000 };
  const inForest = (x, z, pad) => { const u = (x - FOREST.x) / (FOREST.rx + (pad || 0)), v = (z - FOREST.z) / (FOREST.rz + (pad || 0)); return u * u + v * v < 1; };
  const CAMP = { x: 2350, z: 8950 }, CAMP_R = 950;
  const REEDS = { x: 4450, z: 13350 }, REEDS_R = 1050;
  const FIELDS = [{ x0: 6300, z0: 14050, x1: 7550, z1: 15750 }, { x0: 8250, z0: 14050, x1: 10400, z1: 15750 }, { x0: 11500, z0: 13650, x1: 12700, z1: 14950 }];
  const inField = (x, z, pad) => FIELDS.some(f => x > f.x0 - (pad || 0) && x < f.x1 + (pad || 0) && z > f.z0 - (pad || 0) && z < f.z1 + (pad || 0));
  // chương 2.2: xóm làng ngoài thành (tâm là sân chung), miếu, vườn cây — đặt trước để vạch đường làng
  const VIL = [
    { id: 'dongbac', x: 12600, z: 4400, r: 660, n: 5 }, { id: 'taybac', x: 4200, z: 4750, r: 640, n: 5 },
    { id: 'chai1', x: 14300, z: 6400, r: 500, n: 3, chai: 1 }, { id: 'chai2', x: 14250, z: 11500, r: 500, n: 3, chai: 1 },
    { id: 'nam', x: 11250, z: 15950, r: 540, n: 4 }, { id: 'taynam', x: 3100, z: 11500, r: 540, n: 4 }
  ];
  const SHRINE = { x: 3100, z: 6400 }, ORCHARD = { x: 13600, z: 13250 };

  // ======================= ĐƯỜNG =======================
  const pt = p => [Math.round(p.x), Math.round(p.z)];
  const gateRoad = (o, gi, outLen, inLen) => [pt(P(o, gi, outerOf(o) + outLen)), pt(P(o, gi, o.mo)), pt(P(o, gi, 0)), pt(P(o, gi, -(o.w / 2 + inLen)))];
  // lối vòng giữa hai lớp thành (bám theo mép ngoài hào vòng trong và chân tường vòng ngoài)
  function laneR(inner, outer, bias, a) {
    const r0 = radAt(inner, a, outerOf(inner, a)), r1 = radAt(outer, a, -outer.w / 2);
    let r = r0 + (r1 - r0) * (bias || 0.5);
    if (outer === RO) { const k = HK.smooth(0.42, 0.16, Math.abs(aw(a - LAKE_A))); r = r + (r0 + 150 - r) * k; }   // vòng qua bờ trong Đầm Cả
    return r;
  }
  function bandLane(inner, outer, bias) {
    const L = [];
    for (let i = 0; i <= 96; i++) { const a = -Math.PI + i / 96 * TAU, r = laneR(inner, outer, bias, a); L.push([Math.round(CC.x + Math.cos(a) * r), Math.round(CC.z + Math.sin(a) * r)]); }
    return L;
  }
  const ROADS = [
    [...gateRoad(RO, OE, 120, 260).reverse(), [WHARF.x, WHARF.z]],
    [[8650, 1800], ...gateRoad(RO, ON, 650, 330)],
    [[CAMP.x + 480, CAMP.z], ...gateRoad(RO, OW, 420, 330)],
    [...gateRoad(RO, OS, 500, 330).reverse(), [7950, 15900]],
    [[7740, 13650], [6600, 13450], [5300, 13400]],
    gateRoad(RM, 0, 330, 300), gateRoad(RM, 1, 330, 300),
    [...gateRoad(RI, 0, 260, 120), [CC.x - 300, CC.z + 560], [CC.x - 400, CC.z + 290], [CC.x - 210, CC.z + 110], [TEMPLE.x, TEMPLE.z + 400]]
  ];
  const LANES = [bandLane(RM, RO, 0.5), bandLane(RI, RM, 0.42),
    [pt(polar(-0.25, 1960)), [NOOTHAN.x - 40, NOOTHAN.z + 200]],
    [[FORGE.x - 40, FORGE.z + 260], [FORGE.x + 260, FORGE.z + 420]],
    [[MARKET.x - 300, MARKET.z - 200], [MARKET.x + 320, MARKET.z + 260]],
    [[WHARF.x, WHARF.z], [WHARF.x - 40, WHARF.z - 900], [WHARF.x - 120, WHARF.z - 2200]],
    // đường làng ngoài thành
    [pt(P(RO, ON, outerOf(RO) + 280)), [10450, 3750], [VIL[0].x - 320, VIL[0].z + 60]],
    [[VIL[0].x + 220, VIL[0].z + 220], [13500, 5500], [VIL[2].x - 60, VIL[2].z - 120], [WHARF.x - 120, WHARF.z - 2200]],
    [pt(P(RO, ON, outerOf(RO) + 280)), [6300, 3450], [VIL[1].x + 320, VIL[1].z]],
    [[VIL[1].x - 40, VIL[1].z + 300], [3650, 5700], [SHRINE.x + 220, SHRINE.z + 320], [3300, 7600], pt(P(RO, OW, outerOf(RO) + 300))],
    [[WHARF.x, WHARF.z], [14800, 10200], [VIL[3].x + 220, VIL[3].z - 40]],
    [[VIL[3].x - 60, VIL[3].z + 260], [ORCHARD.x + 100, ORCHARD.z - 380]],
    [pt(P(RO, OS, outerOf(RO) + 140)), [10950, 13820], [11050, 15500], [VIL[4].x, VIL[4].z - 140]],
    [[5300, 13400], [4300, 12100], [VIL[5].x + 240, VIL[5].z + 20]]
  ];
  // chương 2.5: đường mòn bo cong ở chỗ rẽ (cắt góc kiểu Chaikin, giữ hai đầu) — người, xe đi lâu thành vệt cong chứ không gãy góc.
  // Riêng lối vào Đền Thượng (đường cuối, hai bên có đèn) giữ nét thẳng.
  const chaikin = (L, n) => { for (let k = 0; k < n; k++) { const o = [L[0]]; for (let i = 0; i < L.length - 1; i++) { const [ax0, az0] = L[i], [bx, bz] = L[i + 1]; o.push([ax0 * 0.75 + bx * 0.25, az0 * 0.75 + bz * 0.25], [ax0 * 0.25 + bx * 0.75, az0 * 0.25 + bz * 0.75]); } o.push(L[L.length - 1]); L = o; } return L; };
  // đoạn theo nét gốc: các vòng rải cỏ, mảng nền ven đường dùng cái này (bo cong gấp 4 số đoạn, rải theo đoạn sẽ dày gấp 4, phủ kín lòng đường)
  const segs0 = []; ROADS.forEach(r => { for (let i = 0; i < r.length - 1; i++) segs0.push([r[i][0], r[i][1], r[i + 1][0], r[i + 1][1]]); });
  for (let i = 0; i < ROADS.length - 1; i++) ROADS[i] = chaikin(ROADS[i], 2);
  for (let i = 2; i < LANES.length; i++) LANES[i] = chaikin(LANES[i], 2);
  const segs = [], lsegs = [];
  ROADS.forEach(r => { for (let i = 0; i < r.length - 1; i++) segs.push([r[i][0], r[i][1], r[i + 1][0], r[i + 1][1]]); });
  LANES.forEach(r => { for (let i = 0; i < r.length - 1; i++) lsegs.push([r[i][0], r[i][1], r[i + 1][0], r[i + 1][1]]); });
  // khoảng cách tới đoạn đường gần nhất, chia ô cho nhanh (trả về tối đa CAP)
  const CAP = 420;
  function segIndex(S) {
    const B = 800, map = new Map();
    for (const s of S) {
      const x0 = Math.min(s[0], s[2]) - CAP, x1 = Math.max(s[0], s[2]) + CAP, z0 = Math.min(s[1], s[3]) - CAP, z1 = Math.max(s[1], s[3]) + CAP;
      for (let j = Math.floor(z0 / B); j <= Math.floor(z1 / B); j++) for (let i = Math.floor(x0 / B); i <= Math.floor(x1 / B); i++) { const k = j * 1000 + i; if (!map.has(k)) map.set(k, []); map.get(k).push(s); }
    }
    return (x, z) => {
      const L = map.get(Math.floor(z / B) * 1000 + Math.floor(x / B)); if (!L) return CAP; let b = CAP;
      for (const [ax, az, bx, bz] of L) { const dx = bx - ax, dz = bz - az, t = HK.clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1), 0, 1); const d = hyp(x - ax - dx * t, z - az - dz * t); if (d < b) b = d; }
      return b;
    };
  }
  const roadD = segIndex(segs), laneD = segIndex(lsegs);
  const pathD = (x, z) => Math.min(roadD(x, z), laneD(x, z) + 30);
  // ụ Thành Ngoại: nhô ra ngoài, cách đều; bỏ chỗ gần cổng, đường, ruộng
  { const L = [], B = 250; for (const [a0, a1] of arcs(RO, RO.gap + 650)) { const n = Math.max(1, Math.round((a1 - a0) / 0.5)); for (let i = 0; i < n; i++) { const a = a0 + (i + 0.5) / n * (a1 - a0), q = ringPt(RO, a, RO.mo + RO.mw / 2 + B + 140); if (pathD(q.x, q.z) > 230 && !inField(q.x, q.z, 160)) L.push(a); } } mkBast(RO, L, B, 180); }

  function height(x, z) {
    const d = Math.hypot(x - MC, z - MC) - PLAY_R; if (d <= 0) return 0;
    const t = Math.min(1, d / 700);
    return t * t * 650 * (0.7 + 0.3 * (HK.noise(x / 300, z / 300) * 0.5 + 0.5)) + Math.max(0, d - 720) * 0.18 + HK.noise(x / 900, z / 900) * 90 * t;
  }
  const TEX = ['gt/t_grass.webp', 'gt/t_grass2.webp', 'gt/t_dark.webp', 'gt/t_dry.webp', 'gt/t_dirt.webp', 'gt/t_road.webp', 'gt/t_mud.webp'];
  const tile = n => { const t = HK.VL.T(n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; };
  const m4 = new THREE.Matrix4(), qq = new THREE.Quaternion(), sv = new THREE.Vector3(), pv = new THREE.Vector3(), ax = new THREE.Vector3(0, 1, 0);

  // ---------------- người làm việc (ảnh nhiều khung VLTK2) ----------------
  const SHEETS = {
    buffalo: { fw: 221, fh: 217, n: 25, iv: 100, ox: 0.4977, oy: 0.6544 }, pounder: { fw: 128, fh: 153, n: 16, iv: 110, ox: 0.4844, oy: 0.732 },
    washer: { fw: 100, fh: 88, n: 10, iv: 80, ox: 0.4, oy: 0.659 }, cook: { fw: 93, fh: 117, n: 18, iv: 111, ox: 0.215, oy: 0.667 }
  };
  const bills = [];
  function bill(scene, name, x, z, k) {
    const S = SHEETS[name], base = HK.VL.T(name + '.webp'), tex = base.clone(); tex.needsUpdate = true; tex.magFilter = THREE.LinearFilter;
    const mat = new THREE.SpriteMaterial({ map: tex, alphaTest: 0.3 }), sp = new THREE.Sprite(mat);
    sp.center.set(S.ox, 1 - S.oy); sp.scale.set(S.fw * (k || 1), S.fh * (k || 1), 1); sp.position.set(x * K, 0, z * K); scene.add(sp);   // x, z: đv thiết kế
    bills.push({ S, tex, base, t: Math.random() * 3000, f: -1 });
  }
  function billsUpdate(dt) {
    for (const b of bills) {
      b.t += dt; const img = b.base.image; if (!img || !img.width) continue;
      const f = Math.floor(b.t / b.S.iv) % b.S.n; if (f === b.f) continue; b.f = f;
      const cols = Math.max(1, Math.floor(img.width / b.S.fw));
      if (b.tex.image !== img) { b.tex.image = img; b.tex.needsUpdate = true; }
      b.tex.repeat.set(b.S.fw / img.width, b.S.fh / img.height); b.tex.offset.set((f % cols) * b.S.fw / img.width, 1 - (Math.floor(f / cols) + 1) * b.S.fh / img.height);
    }
  }

  // ---------------- nước (chương 2.5) ----------------
  // Khoảng cách có dấu tới bờ (đv thế giới, dương = trong nước) vẽ sẵn vào kênh B của mặt nạ nền lúc dựng (paint), shader chỉ việc tra:
  // mép bờ mềm lượn, gần bờ nông lộ bùn, giữa sâu sẫm, sóng vỗ bờ, bóng bờ xa, sông chảy, cảnh vật ven nước soi bóng (SP.refl).
  // Cùng lối với nước Văn Lang (bản 9.17) cho hai chương một kiểu. Sông Hoàng Giang (x > 14600) đục phù sa hơn hào, đầm.
  const WATER_GL = [
    'uniform sampler2D tWM; uniform float uWS;',
    'float wh(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }',
    'float wn0(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(wh(i), wh(i + vec2(1.0, 0.0)), f.x), mix(wh(i + vec2(0.0, 1.0)), wh(i + vec2(1.0, 1.0)), f.x), f.y); } float wn(vec2 p){ return 0.5 + (wn0(p) + wn0(mat2(0.8, -0.6, 0.6, 0.8) * p + 19.1) - 1.0) * 0.72; }',
    'float hkWD(vec2 p){ return texture2D(tWM, p * uWS).b * 480.0 - 120.0; }',
    'float hkEdgeN(vec2 p){ return wn(p * 0.02) * 0.6 + wn(p * 0.07) * 0.4; }',
    'float hkWaterA(vec2 p){ float ds = hkWD(p) + (hkEdgeN(p) - 0.5) * 34.0; return smoothstep(-34.0, 26.0, ds) * smoothstep(-20.0, 70.0, ds); }'].join('\n');
  const RIVER_X0 = 14600 * K, RIVER_X1 = 14800 * K;
  function waterMat(tWM) {
    return new THREE.ShaderMaterial({
      uniforms: Object.assign({ uT: U.uT, uNight: { value: 0 }, tWM: { value: tWM }, uWS: { value: 1 / (W * K) } }, THREE.UniformsUtils.clone(THREE.UniformsLib.fog)), fog: true, depthWrite: false, side: THREE.DoubleSide,
      // vẽ trong lượt đặc (trộn tay) trước cảnh vật: thuyền, sen, lau không bị mặt nước phủ mờ nửa dưới
      transparent: false, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      vertexShader: 'varying vec3 vW;\n#include <fog_pars_vertex>\nvoid main(){ vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;\n#include <fog_vertex>\n}',
      fragmentShader: ['uniform float uT, uNight; varying vec3 vW;', '#include <fog_pars_fragment>', WATER_GL, HK.WFX,
        'float rh(vec2 q, float t){ return wn(q * 0.032 + vec2(t * 0.16, t * 0.05)) * 0.6 + wn(q * 0.085 - vec2(t * 0.1, t * 0.27)) * 0.4; }',
        'void main(){ float t = uT * 0.001; vec2 p = vW.xz;',
        '  float d = hkWD(p), en = hkEdgeN(p), ds = d + (en - 0.5) * 34.0;',
        '  float a = smoothstep(-34.0, 26.0, ds); if (a < 0.01) discard;',
        '  float isR = smoothstep(' + RIVER_X0.toFixed(1) + ', ' + RIVER_X1.toFixed(1) + ', p.x);',
        '  vec2 q = p - vec2(0.0, t * 42.0) * isR;',                                   // sông chảy theo trục z
        '  float h0 = rh(q, t), hx = rh(q + vec2(5.0, 0.0), t), hz = rh(q + vec2(0.0, 5.0), t);',
        '  vec3 N = normalize(vec3((h0 - hx) * 1.7, 1.0, (h0 - hz) * 1.7)); vec3 V = normalize(cameraPosition - vW);',
        '  float fr = pow(1.0 - max(dot(N, V), 0.0), 2.0);',
        '  vec3 cS = mix(vec3(0.33, 0.41, 0.28), vec3(0.40, 0.38, 0.26), isR);',      // nông: lộ bùn cát (hào xanh rêu, sông nâu phù sa)
        '  vec3 cM = mix(vec3(0.15, 0.28, 0.24), vec3(0.26, 0.32, 0.25), isR);',
        '  vec3 cD = mix(vec3(0.07, 0.18, 0.17), vec3(0.15, 0.23, 0.2), isR);',
        '  vec3 c = mix(cS, cM, smoothstep(0.0, 120.0, d)); c = mix(c, cD, smoothstep(80.0, 420.0, d));',
        '  c *= 0.92 + 0.16 * wn(p * 0.0055 + 2.0);',                                   // loang rong rêu, đục trong không đều
        '  float cl = smoothstep(0.42, 0.86, wn(p * 0.0012 + vec2(t * 0.012, t * 0.005)) * 0.7 + wn(p * 0.004 + 3.0) * 0.3);',
        '  vec3 sky = mix(vec3(0.36, 0.5, 0.52), vec3(0.68, 0.75, 0.74), cl);',         // trời và mây trôi soi xuống
        '  c = mix(c, sky, clamp(0.06 + fr * 0.38 + (N.x * 0.6 - N.z * 0.4) * 0.25, 0.0, 0.48));',
        '  float fb = hkWD(p - vec2(0.0, 170.0)); float band = 1.0 - smoothstep(-70.0, 70.0, fb);',
        '  c = mix(c, c * vec3(0.42, 0.58, 0.5), band * 0.5);',                         // bờ xa + cây ven bờ đổ bóng xuống nước
        '  vec3 L = normalize(vec3(-0.4, 0.75, 0.35)); float sp = pow(max(dot(reflect(-L, N), V), 0.0), 80.0);',
        '  c += vec3(1.0, 0.95, 0.8) * sp * 0.5 * (1.0 - uNight) * smoothstep(10.0, 60.0, d);',   // nắng lấp lánh
        '  float wv = smoothstep(0.84, 1.0, sin(d * 0.085 - t * 1.4 + en * 4.0)) * (1.0 - smoothstep(24.0, 120.0, d)) * smoothstep(4.0, 16.0, d);',
        '  float foam = (1.0 - smoothstep(0.0, 20.0, abs(ds - 8.0 - 5.0 * sin(t * 1.3 + en * 6.0)))) * (0.55 + 0.45 * wn(p * 0.05 + t * 0.2));',
        '  c = mix(c, vec3(0.78, 0.84, 0.8), clamp(wv * 0.13 + foam * 0.26, 0.0, 0.5));',   // sóng vỗ bờ, bọt trắng mép nước
        '  c += vec3(0.03, 0.035, 0.035) * smoothstep(0.62, 0.92, wn(vec2(p.x * 0.03, (p.y - t * 70.0) * 0.006))) * isR * smoothstep(30.0, 120.0, d);',   // vệt dòng chảy
        '  c = mix(c, c * vec3(0.32, 0.4, 0.62), uNight);',
        '  { float hkA = a * mix(0.6, 0.95, smoothstep(0.0, 150.0, d)); c = hkClear(c, p, t, d, uNight, hkA); gl_FragColor = vec4(c, hkA); }', '#include <fog_fragment>', '}'].join('\n')
    });
  }
  const WATER_PAD = 70;   // lưới nước tràn qua bờ (đv thiết kế) để mép nước mờ dần vào bùn, cỏ

  // ---------------- nền đất (cùng bộ đổ bóng với Văn Lang) ----------------
  const NOISE_GLSL = [
    'float hkH(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }',
    'float hkV(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hkH(i), hkH(i + vec2(1.0, 0.0)), f.x), mix(hkH(i + vec2(0.0, 1.0)), hkH(i + vec2(1.0, 1.0)), f.x), f.y); }',
    'vec4 hkT(sampler2D t, vec2 u){ vec2 u2 = mat2(0.8, -0.6, 0.6, 0.8) * u * 0.83 + vec2(0.37, 0.71); float k = smoothstep(0.32, 0.68, hkV(u * 0.45)); return mix(texture2D(t, u), texture2D(t, u2), k); }'].join('\n');
  // chương 2.6: công thức tô nền (cỏ, cỏ sẫm, cỏ úa, đất sân, đường, bùn, ẩm) gói thành hàm hkGround(tu, mu) — dùng chung cho mặt đất
  // và CHÂN TƯỜNG THÀNH (chân tường tô y hệt mặt đất kề bên rồi chuyển dần sang màu thân thành, nên không còn vệt gãy chỗ tường giáp đất)
  // tu: toạ độ ô vân (đv thế giới / 512, trục z ngược như mặt phẳng nền), mu: toạ độ mặt nạ (0..1). Chèn sau map_pars_fragment (cần sampler map).
  const GROUND_UNI = 'uniform sampler2D tG2, tDark, tDry, tDirt, tRoad, tMud, tMA, tMB;\n';
  const GROUND_GL = ['vec4 hkGround(vec2 tu, vec2 mu){',
        'vec4 ma = texture2D(tMA, mu), mb = texture2D(tMB, mu);',
        'float n1 = hkV(tu * 2.3), n2 = hkV(tu * 9.0 + 3.1), nn = n1 * 0.7 + n2 * 0.3 - 0.5;',
        'vec4 cc = mapTexelToLinear(hkT(map, tu));',
        'cc = mix(cc, mapTexelToLinear(hkT(tG2, tu * 0.9 + 0.2)), smoothstep(0.35, 0.75, hkV(tu * 0.31 + 7.0)) * 0.75);',
        'cc = mix(cc, mapTexelToLinear(hkT(tDark, tu * 0.97)), smoothstep(0.25, 0.75, ma.r + nn * 0.5));',
        'cc = mix(cc, mapTexelToLinear(hkT(tDry, tu * 1.03)), smoothstep(0.3, 0.7, ma.g + nn * 0.6));',
        'vec4 cDt = mapTexelToLinear(hkT(tDirt, tu));',
        'cc = mix(cc, cDt, smoothstep(0.32, 0.62, ma.b + nn * 0.55));',
        // chương 2.5: ĐƯỜNG. ma.a là khoảng cách có dấu tới mép đường (đv thiết kế, dương = trong lòng đường) nên vẽ được ở mọi độ phân giải:
        // mép nham nhở cỏ lấn, viền đất mòn ngoài mép, lòng đường loang hai màu đất, đường cái có hai vệt bánh xe, giữa lưng đường lún phún cỏ
        'float rs = ma.a * 180.0 - 60.0;',
        'float re = rs + (hkV(tu * 13.0) - 0.5) * 18.0 + (hkV(tu * 37.0 + 1.7) - 0.5) * 9.0 + nn * 10.0;',
        'float rC = smoothstep(-5.0, 7.0, re), rM = smoothstep(-34.0, -3.0, re) * (1.0 - rC);',
        'cc = mix(cc, mix(cc, cDt, 0.6) * vec4(0.92, 0.9, 0.82, 1.0), rM * 0.6);',
        'vec4 cR = mix(mapTexelToLinear(hkT(tRoad, tu * 1.1)), cDt * vec4(1.04, 0.95, 0.82, 1.0), smoothstep(0.3, 0.7, hkV(tu * 0.55 + 5.0)) * 0.55) * vec4(0.97, 0.93, 0.86, 1.0);',
        'float rut = smoothstep(11.0, 17.0, re) * smoothstep(31.0, 24.0, re) * mb.a;',
        'cR.rgb *= (1.0 - rut * (0.13 + 0.1 * hkV(tu * 3.0))) * (1.0 + smoothstep(32.0, 48.0, re) * 0.07) * (0.94 + 0.12 * hkV(tu * 1.7 + 2.0));',
        'cR.rgb *= 1.0 - (1.0 - smoothstep(-2.0, 12.0, re)) * 0.18;',   // mép lòng đường hơi trũng, sẫm
        'float gC = smoothstep(40.0, 58.0, re) * smoothstep(0.52, 0.72, hkV(tu * 3.2 + 9.0)) * mb.a;',
        'cc = mix(cc, cR, rC * (1.0 - gC * 0.75));',
        'cc = mix(cc, mapTexelToLinear(hkT(tMud, tu)), smoothstep(0.3, 0.7, mb.r + nn * 0.3));',
        'cc.rgb *= mix(1.0, 0.72, mb.g) * (0.9 + 0.2 * hkV(tu * 0.17 + 11.0));',
        'return cc; }'].join('\n');
  function groundMaterial(maskA, maskB, opt) {
    const T = TEX.map(tile), mat = new THREE.MeshLambertMaterial({ map: T[0], depthWrite: false });
    mat.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, { tG2: { value: T[1] }, tDark: { value: T[2] }, tDry: { value: T[3] }, tDirt: { value: T[4] }, tRoad: { value: T[5] }, tMud: { value: T[6] }, tMA: { value: maskA }, tMB: { value: maskB }, uK: { value: opt.k } });
      sh.fragmentShader = GROUND_UNI + 'uniform float uK;\n' + NOISE_GLSL + '\n' + sh.fragmentShader.replace('#include <map_pars_fragment>', '#include <map_pars_fragment>\n' + GROUND_GL).replace('#include <map_fragment>',
        'vec2 tu = vUv * uK; vec2 mu = vec2(vUv.x, 1.0 - vUv.y);\ndiffuseColor *= hkGround(tu, mu);');
    };
    mat.customProgramCacheKey = () => 'clground9' + (opt.hill ? 'h' : '');
    return mat;
  }
  // tường đất: cỏ trên thân, lối đất nện trên đỉnh, chân tường sẫm ẩm
  const RAMP_U = { uHero: { value: new THREE.Vector3(0, -9999, 0) } };
  const DITH = 'float hkB2(vec2 a){ a = floor(a); return fract(dot(a, vec2(0.5, a.y * 0.75))); }\nfloat hkB4(vec2 a){ return hkB2(0.5 * a) * 0.25 + hkB2(a); }\n';
  const DITH_CODE = 'float hx = abs(vWp.x - uHero.x), hz = vWp.z - uHero.z;\nif (vWp.y > 40.0 && hz > -60.0 && hz < 600.0 && hx < 280.0) { float kf = smoothstep(280.0, 160.0, hx) * smoothstep(600.0, 420.0, hz) * smoothstep(-60.0, 20.0, hz); if (hkB4(gl_FragCoord.xy) < kf * 0.6) discard; }\n';   // vWp: đv thế giới
  // gỗ lũy, cổng: cùng kiểu chấm mờ khi che nhân vật
  // chương 2.4: lũy cọc là dải ảnh vẽ tay (lặp gương theo chiều ngang) dán lên dải đứng chạy dọc đỉnh tường; chấm mờ khi che nhân vật
  function stripMat(tex) {
    const mat = new THREE.MeshBasicMaterial({ map: tex, alphaTest: 0.42, side: THREE.DoubleSide });
    mat.onBeforeCompile = sh => {
      sh.uniforms.uHero = RAMP_U.uHero;
      sh.vertexShader = 'varying vec3 vWp;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvWp = (modelMatrix * vec4(transformed, 1.0)).xyz;');
      sh.fragmentShader = 'uniform vec3 uHero; varying vec3 vWp;\n' + DITH + sh.fragmentShader.replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n' + DITH_CODE);
    };
    mat.customProgramCacheKey = () => 'clstrip';
    HK.on('night', k => mat.color.setRGB(HK.lerp(1, 0.42, k), HK.lerp(1, 0.47, k), HK.lerp(1, 0.66, k)));
    return mat;
  }
  // ảnh vẽ lại gói chung một tệp spr/cl_atlas.webp (trang game giới hạn số tệp): [x, y, rộng, cao, thư mục giả]
  // lúc dựng bản đồ cắt ra từng ảnh, gán vào kho ảnh của engine dưới tên spr/<khoá>.webp, gt/<khoá>.webp như tệp riêng
  const CL_ATLAS = { cl_cong_cheo: [0, 0, 1035, 1027, 'spr'], cl_cong_thang: [1039, 0, 923, 833, 'spr'], cl_cong_ngang: [0, 1031, 721, 957, 'spr'], cl_cong_son: [725, 1031, 906, 849, 'spr'], cl_no_than: [0, 1992, 756, 805, 'spr'], cl_luy_son: [760, 1992, 1024, 512, 'gt'], cl_luy_nau: [760, 2508, 1024, 256, 'gt'] };
  async function clAtlas() {
    const VL = HK.VL, img = await new Promise(res => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = VL.base + 'spr/cl_atlas.webp'; });
    if (!img) { console.warn('Không tải được spr/cl_atlas.webp'); return; }
    for (const k in CL_ATLAS) {
      const [x, y, w, h, dir] = CL_ATLAS[k], path = dir + '/' + k + '.webp'; if (VL.tex[path] && VL.tex[path].image) continue;
      const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(img, x, y, w, h, 0, 0, w, h);
      const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; VL.tex[path] = t;
    }
  }
  // ảnh vẽ lại (người dùng gửi, bản 2.4): lầu cổng 4 kiểu, Nỏ Thần — cỡ theo đv thế giới, neo ở tâm chân (đúng khung ảnh mẫu đã xuất)
  const CL_SPR = { cl_cong_thang: { k: 'build', w: 789.2, h: 712.2, ax: 0.5087, ay: 0.2138 }, cl_cong_ngang: { k: 'build', w: 616.5, h: 818.3, ax: 0.4986, ay: 0.2394 }, cl_cong_cheo: { k: 'build', w: 884.9, h: 878.1, ax: 0.5126, ay: 0.2484 }, cl_cong_son: { k: 'build', w: 774.6, h: 725.9, ax: 0.5017, ay: 0.1791 }, cl_no_than: { k: 'build', w: 525.7, h: 559.8, ax: 0.5357, ay: 0.2722 } };
  function rampMat(low, maskA, maskB) {
    const mat = new THREE.MeshLambertMaterial({ map: tile(TEX[0]), vertexColors: true });
    mat.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, { tDirt: { value: tile(TEX[4]) }, tDark: { value: tile(TEX[2]) }, tDry: { value: tile(TEX[3]) }, uHero: RAMP_U.uHero,
        tG2: { value: tile(TEX[1]) }, tRoad: { value: tile(TEX[5]) }, tMud: { value: tile(TEX[6]) }, tMA: { value: maskA }, tMB: { value: maskB } });
      sh.vertexShader = 'attribute float aK; varying float vK; varying vec3 vWp, vN; varying float vSh;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvK = aK; vN = normalize(objectNormal); vWp = (modelMatrix * vec4(transformed, 1.0)).xyz; vSh = 0.62 + 0.38 * clamp(objectNormal.z * 0.85 + objectNormal.y * 0.45 + 0.1, 0.0, 1.0);');
      // thân thành che nhân vật đứng sau: chấm thưa dần quanh chỗ nhân vật (giống cây, nhà)
      // chương 2.5: thành ĐẤT NỆN — mái dốc lộ từng mảng đất vàng nâu có thớ lớp nện ngang (mỗi lớp ~24 đv), cỏ phủ phần lớn, mép mảng nham nhở,
      // chân thành rêu sẫm ẩm, lối đỉnh đất mòn mép không đều. Nhiễu và vân đất chiếu ba mặt (theo pháp tuyến) để không bị kéo dài trên mái dốc.
      sh.fragmentShader = GROUND_UNI + 'uniform vec3 uHero; varying float vK; varying vec3 vWp, vN; varying float vSh;\n' + DITH + NOISE_GLSL + '\n' +
        // nhiễu xoay lệch trục để mép mảng đất không bị bậc thang vuông góc (trông như xếp gạch)
        'const mat2 hkR1 = mat2(0.8, -0.6, 0.6, 0.8), hkR2 = mat2(0.39, 0.92, -0.92, 0.39);\n' +
        'float tn(vec3 p, vec3 w){ return hkV(hkR1 * p.zy) * w.x + hkV(hkR1 * p.xz) * w.y + hkV(hkR1 * p.xy) * w.z; }\n' +
        'float tn2(vec3 p, vec3 w){ return hkV(hkR2 * p.zy + 3.1) * w.x + hkV(hkR2 * p.xz + 3.1) * w.y + hkV(hkR2 * p.xy + 3.1) * w.z; }\n' + sh.fragmentShader.replace('#include <map_pars_fragment>', '#include <map_pars_fragment>\n' + GROUND_GL).replace('#include <map_fragment>', [
        DITH_CODE,
        'vec3 tw = abs(vN); tw = tw * tw; tw /= (tw.x + tw.y + tw.z);',
        'vec4 cG = mapTexelToLinear(hkT(map, vUv));',
        'cG = mix(cG, mapTexelToLinear(hkT(tDark, vUv * 0.97)), smoothstep(0.3, 0.75, tn(vWp * 0.0018, tw)) * 0.55);',
        'cG = mix(cG, mapTexelToLinear(hkT(tDry, vUv * 1.03)), smoothstep(0.35, 0.8, tn(vWp * 0.001 + 5.0, tw)) * 0.7);',
        'float top = smoothstep(0.93, 0.99, vK + (hkV(vUv * 7.0) - 0.5) * 0.035);',
        'float stp = 1.0 - smoothstep(0.5, 0.86, vN.y);',                                          // 1 = mái dốc đứng
        // đất nện: vàng nâu, mỗi lớp một sắc, đường ranh lớp sẫm, lớp hơi lượn
        'float ly = vWp.y / 24.0 + (hkV(hkR1 * vWp.xz * 0.006) - 0.5) * 1.4 + (hkV(hkR2 * vWp.xz * 0.02) - 0.5) * 0.3, li = floor(ly), lf = fract(ly);',
        'vec3 tp = vWp / 300.0;',
        low ? 'vec4 cE = mapTexelToLinear(hkT(tDirt, vUv * 0.9)) * vec4(1.14, 0.93, 0.7, 1.0);'   // máy yếu: một lần lấy mẫu
          : 'vec4 cE = (mapTexelToLinear(hkT(tDirt, tp.zy * 0.9)) * tw.x + mapTexelToLinear(hkT(tDirt, tp.xz * 0.9)) * tw.y + mapTexelToLinear(hkT(tDirt, tp.xy * 0.9)) * tw.z) * vec4(1.14, 0.93, 0.7, 1.0);',
        'cE.rgb *= 1.0 + (0.22 * hkH(vec2(li, 3.0)) - 0.11) * stp;',
        'cE.rgb *= 1.0 - 0.3 * stp * smoothstep(0.82, 0.96, lf) * smoothstep(0.2, 0.55, hkV(vWp.xz * 0.05 + li));',
        'cE.rgb *= 0.92 + 0.16 * tn(vWp * 0.011 + 4.0, tw) * (0.8 + 0.2 * tn(vWp * 0.05, tw));',
        // chỗ lộ đất: rải từng mảng ở mái dốc giữa thân, ít ở chân và sát đỉnh; mép loang có răng cưa
        // rãnh nước mưa xói dọc trên mảng đất
        'float gul = hkV(vec2(vWp.z * 0.03, vWp.y * 0.004)) * tw.x + hkV(vec2(vWp.x * 0.03, vWp.y * 0.004)) * tw.z + 0.5 * tw.y;',
        'cE.rgb *= 1.0 - smoothstep(0.7, 0.9, gul) * 0.1 * stp;',
        'float bare = tn(vWp * 0.0017 + 2.0, tw) * 0.5 + tn2(vWp * 0.008 + 7.0, tw) * 0.36 + tn(vWp * 0.03, tw) * 0.09 + tn2(vWp * 0.05, tw) * 0.05;',
        'bare += stp * 0.05 - smoothstep(0.8, 0.92, vK) * 0.4 - (1.0 - smoothstep(0.05, 0.3, vK)) * 0.22;',
        'float eM = smoothstep(0.55, 0.63, bare) * (1.0 - top);',   // mép mảng đất mềm, ít răng cưa
        'vec3 wq = vWp + vec3(0.0, 10.0, 0.0); float eT = tn(wq * 0.0017 + 2.0, tw) * 0.5 + tn2(wq * 0.008 + 7.0, tw) * 0.36 + tn(wq * 0.03, tw) * 0.09 + tn2(wq * 0.05, tw) * 0.05;',
        'cE.rgb *= 1.0 - (1.0 - smoothstep(0.5, 0.63, eT + stp * 0.05)) * 0.22;',                  // mép trên mảng đất: cỏ rủ xuống đổ bóng
        'cG.rgb *= 1.0 - smoothstep(0.49, 0.56, bare) * (1.0 - eM) * 0.12 * (1.0 - top);',          // cỏ sẫm, thưa quanh mảng đất
        'cG = mix(cG, cE, eM);',
        'cG.rgb *= vec3(1.0, 0.96, 0.84) * vSh * mix(0.82, 1.0, smoothstep(0.0, 0.3, vK)) * mix(1.0, 0.84, stp);',   // mặt dốc tối hơn đỉnh và nền: nổi khối
        'cG = mix(cG, cG * vec4(0.86, 0.94, 0.8, 1.0), (1.0 - smoothstep(0.0, 0.2, vK)) * 0.5);',   // rêu ẩm chân thành
        'cG = mix(cG, mapTexelToLinear(hkT(tDirt, vUv)) * vec4(1.08, 0.97, 0.84, 1.0) * (0.92 + 0.16 * hkV(vUv * 2.3)), top * (0.8 + 0.2 * hkV(vUv * 1.7)));',
        // chương 2.6: chân tường tô y hệt mặt đất kề bên (cùng hàm, cùng mặt nạ, cùng ô vân), lên cao mới chuyển sang màu thân thành
        'if (vK < 0.24) { vec2 tuW = vec2(vWp.x, ' + (H * K).toFixed(1) + ' - vWp.z) / 512.0, muW = vWp.xz / ' + (W * K).toFixed(1) + '; cG = mix(hkGround(tuW, muW), cG, smoothstep(0.02, 0.22, vK)); }',
        'diffuseColor *= cG;'].join('\n'));
    };
    mat.customProgramCacheKey = () => 'clramp12' + (low ? 'l' : '');
    return mat;
  }
  // mặt cắt thân thành (s: -1..1 ngang thân, y: 0..1 cao) — chương 2.5 thêm điểm cho mái lượn tròn, bóng đổ mượt
  const PROF = [[-1.08, -0.03], [-0.92, 0.12], [-0.78, 0.36], [-0.64, 0.64], [-0.52, 0.84], [-0.42, 0.95], [-0.33, 1], [0.33, 1], [0.42, 0.95], [0.52, 0.84], [0.64, 0.64], [0.78, 0.36], [0.92, 0.12], [1.08, -0.03]];
  const PH = PROF.length / 2;
  // độ cao mặt thành tại s — dùng để đặt cây, cỏ, lũy lên thân thành
  const profY = s => { s = Math.abs(s); if (s <= PROF[PH][0]) return 1; for (let i = PH; i < PROF.length - 1; i++) { const [s0, y0] = PROF[i], [s1, y1] = PROF[i + 1]; if (s <= s1) return Math.max(0, y0 + (y1 - y0) * (s - s0) / (s1 - s0)); } return s < PROF[PH][0] ? 1 : 0; };
  const rampH = (o, a) => o.h * HK.smooth(o.gap + 36, o.gap + 76, gateArc(o, a)) * (1 + 0.08 * HK.noise(a * 7 + o.h, 3.3));
  // các cung giữa hai cổng liền nhau: [a0, a1] (a1 > a0)
  function arcs(o, pad) {
    const gs = o.gates.map(g => g.a).sort((p, q) => p - q), out = [];
    for (let i = 0; i < gs.length; i++) { const g0 = gs[i], g1 = i + 1 < gs.length ? gs[i + 1] : gs[0] + TAU; const k0 = o.gates.find(g => g.a === g0).k, k1 = o.gates.find(g => g.a === (g1 > Math.PI ? g1 - TAU : g1)).k; out.push([g0 + pad / k0, g1 - pad / k1]); }
    return out;
  }

  // ======================= DỰNG =======================
  async function build(WD) {
    const scene0 = HK.R.scene, root = new THREE.Group(), scene = root, low = HK.R.GFX.lv === 'thap', SP = HK.SP, T0 = performance.now();
    root.scale.setScalar(K); scene0.add(root);   // lưới 3D dựng theo đv thiết kế, nhóm root phóng ra đv thế giới
    // vật cản: đổi đv thiết kế ↔ thế giới
    const wd = { blockFn: fn => WD.blockFn((x, z) => fn(x / K, z / K)), blockCircle: (x, z, r) => WD.blockCircle(x * K, z * K, r * K), blocked: (x, z) => WD.blocked(x * K, z * K) };
    const KX = o => Object.assign({}, o, { x: o.x * K, z: o.z * K });
    await SP.load(); SP.clear(); SP.pitch = HK.cam.pitch;
    Object.assign(SP.man, CL_SPR); await clAtlas();
    const gname = (o, i) => o.gates[i].name;
    const ZONES = [
      { name: 'Đền Thượng', x: TEMPLE.x, z: TEMPLE.z, r: 520 }, { name: 'Giếng Ngọc', x: WELL.x, z: WELL.z, r: 260 }, { name: 'Thành Nội', x: CC.x, z: CC.z, r: 1150 },
      { name: 'Lầu Nỏ Cao Lỗ', x: LAUNO.x, z: LAUNO.z + 150, r: 520 }, { name: 'Lò Rèn Nỏ', x: FORGE.x, z: FORGE.z, r: 420 }, { name: 'Thành Trung', x: CC.x, z: CC.z, r: 2750 },
      { name: 'Đầm Cả', x: LAKE.x, z: LAKE.z, r: 720 }, { name: 'Chợ Cổ Loa', x: MARKET.x, z: MARKET.z, r: 620 }, { name: 'Kho Tên Đồng', x: ARMORY.x, z: ARMORY.z, r: 520 },
      { name: 'Thành Ngoại', x: CC.x, z: CC.z, r: 4800 },
      { name: 'Bến Hoàng Giang', x: WHARF.x, z: WHARF.z, r: 620 }, { name: 'Sông Hoàng Giang', x: riverX(6000), z: 6000, r: 600 },
      { name: 'Rừng Phong Khê', x: FOREST.x, z: FOREST.z, r: 1900 }, { name: 'Trại Hắc Vân', x: CAMP.x, z: CAMP.z, r: 1150 },
      { name: 'Bãi Lau Tây Nam', x: REEDS.x, z: REEDS.z, r: 1150 }, { name: 'Ruộng Nam Thành', x: 8800, z: 14700, r: 1700 },
      { name: 'Vùng Cổ Loa', x: MC, z: MC, r: 20000 }
    ];
    for (const o of RINGS) o.gates.forEach((g, i) => { const p = P(o, i, 0); ZONES.push({ name: gname(o, i), x: p.x, z: p.z, r: 300 }); });

    // ---- mặt nạ nền. A: R cỏ sẫm, G cỏ úa, B đất nện, A đường | B: R bùn, G ẩm ven nước ----
    const MS = low ? 512 : 1024, ma = new Uint8ClampedArray(MS * MS * 4), mb = new Uint8ClampedArray(MS * MS * 4);
    const yards = [];
    const paint = () => {
      // sân đất chia ô 1000 đv cho nhanh; ba vòng thành chung một tâm nên chỉ tính góc + bán kính một lần
      const YB = 1000, ybk = new Map();
      for (const y of yards) { const rx = y[2], rz = y[2] * 0.8; for (let bj = Math.floor((y[1] - rz) / YB); bj <= Math.floor((y[1] + rz) / YB); bj++) for (let bi = Math.floor((y[0] - rx) / YB); bi <= Math.floor((y[0] + rx) / YB); bi++) { const k = bj * 100 + bi; if (!ybk.has(k)) ybk.set(k, []); ybk.get(k).push(y); } }
      const ringQ = (o, a, rr) => { const L = look(o, a); return { d: (rr - L[0]) * L[1], a }; };
      // nhiễu nền (cỏ sẫm / cỏ úa) biến đổi chậm: tính trên lưới thô 257² rồi nội suy
      const FN = 256, FS = W / FN, FA = new Float32Array((FN + 1) * (FN + 1)), FB = new Float32Array((FN + 1) * (FN + 1));
      const FC = new Float32Array((FN + 1) * (FN + 1));
      for (let fj = 0; fj <= FN; fj++) for (let fi = 0; fi <= FN; fi++) { const fx = fi * FS, fz = fj * FS, k = fj * (FN + 1) + fi; FA[k] = HK.fbm(fx / 1500, fz / 1500, 3); FB[k] = HK.fbm(fx / 1100 + 9, fz / 1100 - 4, 3); FC[k] = HK.fbm(fx / 520 - 3, fz / 520 + 7, 2); }
      const fLerp = (F, x, z) => { const u = x / FS, v = z / FS, i0 = Math.min(FN - 1, u | 0), j0 = Math.min(FN - 1, v | 0), tu = u - i0, tv = v - j0, k = j0 * (FN + 1) + i0; return (F[k] * (1 - tu) + F[k + 1] * tu) * (1 - tv) + (F[k + FN + 1] * (1 - tu) + F[k + FN + 2] * tu) * tv; };
      for (let j = 0; j < MS; j++) for (let i = 0; i < MS; i++) {
        const x = (i + 0.5) / MS * W, z = (j + 0.5) / MS * H, p = (j * MS + i) * 4;
        const rc = hyp(x - MC, z - MC);
        let dark = HK.smooth(0.0, 0.36, fLerp(FA, x, z));   // chương 2.2: nền loang đậm nhạt rõ hơn cho đỡ phẳng
        if (inForest(x, z, 300)) dark += 0.65;
        if (rc > PLAY_R - 400) dark += 0.4;
        const fc = fLerp(FC, x, z); let dry = Math.max(HK.smooth(0.15, 0.45, fLerp(FB, x, z)) * 0.8, HK.smooth(0.3, 0.55, fc) * 0.6);
        const dr = hyp(x - REEDS.x, z - REEDS.z); if (dr < REEDS_R + 300) dry = Math.max(dry, 0.75 * HK.smooth(REEDS_R + 300, REEDS_R - 200, dr));
        let dirt = HK.smooth(0.5, 0.7, fc) * 0.32 * HK.smooth(PLAY_R, PLAY_R - 600, rc);
        for (const y of (ybk.get(Math.floor(z / YB) * 100 + Math.floor(x / YB)) || [])) { const ux = (x - y[0]) / y[2]; if (ux > 1 || ux < -1) continue; const uz = (z - y[1]) / (y[2] * 0.8); if (uz > 1 || uz < -1) continue; const d = hyp(ux, uz); if (d < 1) dirt = Math.max(dirt, HK.smooth(1, 0.45, d) * y[3]); }
        const dc = hyp(x - CAMP.x, z - CAMP.z); if (dc < CAMP_R + 200) dirt = Math.max(dirt, 0.85 * HK.smooth(CAMP_R + 200, CAMP_R - 300, dc));
        // sân Thành Nội: đất nện phía trước đền
        const ca = Math.atan2(z - CC.z, x - CC.x), cr = hyp(x - CC.x, z - CC.z), Q0 = ringQ(RI, ca, cr), Q1 = ringQ(RM, ca, cr), Q2 = ringQ(RO, ca, cr), QS = [Q0, Q1, Q2], GA = [Math.abs(Q0.d) < 700 ? gateArc(RI, ca) : 1e9, Math.abs(Q1.d) < 700 ? gateArc(RM, ca) : 1e9, Math.abs(Q2.d) < 700 ? gateArc(RO, ca) : 1e9];
        { const q = Q0; if (q.d < -RI.w / 2) dirt = Math.max(dirt, 0.55 * HK.smooth(-RI.w / 2, -RI.w / 2 - 260, q.d) * (0.6 + 0.4 * HK.noise(x / 400, z / 400))); }
        const rd = roadD(x, z), ld = laneD(x, z);
        // chương 2.5: đường lưu khoảng cách có dấu tới mép (shader tự vẽ mép nham nhở, vệt bánh xe); bề rộng đường đổi dần theo nhiễu
        const rw = 64 + 16 * HK.noise(x / 420 + 1.3, z / 420 - 7.1), lw = 33 + 9 * HK.noise(x / 300 - 4.2, z / 300 + 2.6);   // giữ trong khuôn cũ: cây cỏ đặt cách tim đường từ 70–90
        const rsR = rw - rd, rsL = lw - ld, rs = Math.max(rsR, rsL);
        let mud = !HK.DONGQUE && inField(x, z, 30) ? 0.9 : 0, wet = 0;
        // ven nước: hào (hai đầu bo tròn), đầm, sông, hồ bán nguyệt — wd: khoảng cách tới bờ, dương = trên bờ
        const EX = [ex(RI, ca), ex(RM, ca), ex(RO, ca)];
        let wd = 1e9; RINGS.forEach((o, k) => { const rad = Math.abs(QS[k].d - o.mo - EX[k]); if (rad > o.mw / 2 + 600) return; const ge = o.gap - 10 + o.mw / 2 - GA[k]; wd = Math.min(wd, (ge > 0 ? hyp(ge, rad) : rad) - o.mw / 2); });
        { const dx = x - LAKE.x, dz = z - LAKE.z; if (dx > -800 && dx < 800 && dz > -800 && dz < 800) wd = Math.min(wd, hyp(dx, dz) - lakeR(Math.atan2(dz, dx))); }
        wd = Math.min(wd, Math.abs(x - riverX(z)) - RIVER_W);
        { const dx = x - HM.x, dz = z - HM.z; if (dx > -600 && dx < 600 && dz > -600 && dz < 600) wd = Math.min(wd, Math.max(hyp(dx, dz) - HM.r, -dz)); }
        if (wd < 300) wd += bankN(x, z);
        if (wd < 230) { wet = Math.max(wet, HK.smooth(230, 0, wd) * 0.6); mud = Math.max(mud, HK.smooth(150, 0, wd) * 0.65); }
        // chân tường thành: đất trơ, cỏ sẫm
        RINGS.forEach((o, k) => { const dd = QS[k].d, e = dd < 0 ? -dd - o.w / 2 : dd - o.w / 2 - EX[k], ga = GA[k]; if (e < 120 && ga > o.gap - 40) { dark = Math.max(dark, 0.55 * HK.smooth(120, 0, e)); wet = Math.max(wet, 0.3 * HK.smooth(80, 0, e)); } else if (e < 200 && ga < o.gap + 60) dirt = Math.max(dirt, 0.6 * HK.smooth(200, 60, e)); });
        ma[p] = HK.clamp(dark, 0, 1) * 255; ma[p + 1] = HK.clamp(dry, 0, 1) * 255; ma[p + 2] = HK.clamp(dirt, 0, 1) * 255; ma[p + 3] = HK.clamp((rs + 60) / 180, 0, 1) * 255;
        // B: khoảng cách vào trong nước (đv thế giới) cho shader nước; A: độ "đường cái" (có vệt bánh xe, cỏ giữa lưng đường)
        mb[p] = mud * 255; mb[p + 1] = wet * 255; mb[p + 2] = HK.clamp((120 - wd * K) / 480, 0, 1) * 255; mb[p + 3] = HK.clamp((rsR - rsL + 25) / 30, 0, 1) * HK.smooth(-80, -20, rsR) * 255;
      }
    };
    HK.blurMask(ma, MS, W, [0, 1, 2], 110); HK.blurMask(mb, MS, W, [0, 1], 70);   // bản 391: mảng nền loang dần
    const maskA = new THREE.DataTexture(ma, MS, MS, THREE.RGBAFormat), maskB = new THREE.DataTexture(mb, MS, MS, THREE.RGBAFormat);
    for (const t of [maskA, maskB]) { t.magFilter = t.minFilter = THREE.LinearFilter; }
    const groundMat = groundMaterial(maskA, maskB, { k: W * K / 512 });
    const gpl = new THREE.PlaneGeometry(W, H); gpl.rotateX(-Math.PI / 2); gpl.translate(W / 2, 0, H / 2);
    const ground = new THREE.Mesh(gpl, groundMat); ground.receiveShadow = true; ground.renderOrder = -2; scene.add(ground); WD.ground = ground;
    const far = new THREE.Mesh(new THREE.PlaneGeometry(60000, 60000).rotateX(-Math.PI / 2).translate(MC, -6, MC), new THREE.MeshLambertMaterial({ color: 0x4f6a36, depthWrite: false }));
    far.renderOrder = -3; scene.add(far);
    {   // đồi bao quanh
      const g = new THREE.PlaneGeometry(30000, 30000, 200, 200); g.rotateX(-Math.PI / 2); g.translate(MC, 0, MC);
      const p = g.attributes.position, uv = g.attributes.uv, hs = new Float32Array(p.count);
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), h = height(x, z); hs[i] = h; p.setY(i, h); uv.setXY(i, x * K / 512, z * K / 512); }
      { const idx = g.index.array, keep = []; for (let t = 0; t < idx.length; t += 3) if (Math.max(hs[idx[t]], hs[idx[t + 1]], hs[idx[t + 2]]) > 3) keep.push(idx[t], idx[t + 1], idx[t + 2]); g.setIndex(keep); }
      g.computeVertexNormals();
      const n = g.attributes.normal, col = new Float32Array(p.count * 3);
      for (let i = 0; i < p.count; i++) { const y = p.getY(i), rock = Math.min(1, Math.max(0, (1 - n.getY(i)) * 3.2 + (y - 300) / 400)); col[i * 3] = 1 - rock * 0.28; col[i * 3 + 1] = 1 - rock * 0.4; col[i * 3 + 2] = 1 - rock * 0.32; }
      g.setAttribute('color', new THREE.BufferAttribute(col, 3));
      const mat = new THREE.MeshLambertMaterial({ map: tile(TEX[2]), vertexColors: true });
      mat.onBeforeCompile = sh => { sh.uniforms.tG = { value: tile(TEX[0]) }; sh.fragmentShader = 'uniform sampler2D tG;\n' + NOISE_GLSL + '\n' + sh.fragmentShader.replace('#include <map_fragment>', 'vec4 cK = mapTexelToLinear(hkT(map, vUv)); vec4 cG = mapTexelToLinear(hkT(tG, vUv * 1.1)); diffuseColor *= mix(cK, cG, smoothstep(0.3, 0.7, hkV(vUv * 0.5)) * 0.6);'); };
      mat.customProgramCacheKey = () => 'vlhill6';
      const hill = new THREE.Mesh(g, mat); hill.receiveShadow = true; HK.hillFade(hill); scene.add(hill);
    }

    // ======================= TƯỜNG THÀNH + HÀO =======================
    const wm = waterMat(maskB); HK.on('night', k => wm.uniforms.uNight.value = k);
    // điểm mặt cắt: s (-1..1 ngang thân), mặt ngoài (s > 0) dời ra theo ụ; đỉnh giãn rộng thành bệ
    const wallD = (o, a, s) => s * o.w / 2 + (s > 0 ? ex(o, a) * Math.min(1, s / 0.34) : 0);
    {
      const pos = [], uvs = [], col = [], kk = [], idx = []; let v = 0;
      for (const o of RINGS) for (const [a0, a1] of arcs(o, o.gap)) {
        let a = a0, first = true;
        while (true) {
          const q = ringPt(o, a, 0), h = rampH(o, a), sh = 0.86 + 0.14 * HK.noise(a * 23, o.w), taper = HK.smooth(o.gap + 36, o.gap + 76, gateArc(o, a));
          for (const [s, y] of PROF) {
            let d = wallD(o, a, s); const x0 = q.x + q.nx * d, z0 = q.z + q.nz * d;
            // chương 2.5: mái đất lồi lõm, sạt lở nhẹ (nhiễu theo toạ độ nên các đoạn liền mạch); chân và mặt đỉnh giữ nguyên
            const mid = y > 0 && y < 0.99 ? Math.sin(Math.PI * Math.min(1, y / 0.99)) : 0, n1 = HK.noise(x0 / 75 + 1.3, z0 / 75 - 2.1), n2 = HK.noise(x0 / 31 - 4.4, z0 / 31 + 0.7);
            d += Math.sign(s) * mid * (11 * n1 + 4 * n2);
            const x = q.x + q.nx * d, z = q.z + q.nz * d, yy = y < 0 ? y * 100 : y * h + mid * (7 * n2 - 3 * n1);
            pos.push(x, yy, z); uvs.push(x * K / 300, z * K / 300); kk.push(Math.max(0, y) * taper);
            // chương 2.6: chân tường không tối sẫm (màu đỉnh-chân chuyển dần về 1 ở chân, nơi shader tô y như mặt đất); chỗ thoải xuống cổng cũng vậy
            const yk = Math.max(0, y) * taper, c0 = sh * (0.6 + 0.4 * Math.max(0, y)) * (0.94 + 0.12 * HK.noise(x0 / 140, z0 / 140)), c = 1 + (c0 - 1) * HK.smooth(0, 0.3, yk); col.push(c, c, 1 + (c0 * 0.95 - 1) * HK.smooth(0, 0.3, yk));
          }
          if (!first) for (let k = 0; k < PROF.length - 1; k++) { const p0 = v - PROF.length + k, p1 = v + k; idx.push(p0, p1, p0 + 1, p0 + 1, p1, p1 + 1); }
          v += PROF.length; first = false;
          if (a >= a1) break;
          a = Math.min(a1, a + 30 * q.c / q.r);
        }
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
      g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('aK', new THREE.Float32BufferAttribute(kk, 1)); g.setIndex(idx); g.computeVertexNormals();
      // chương 2.6: pháp tuyến ở chân dựng đứng dần (chân = mặt đất phẳng) để ánh sáng chân tường khớp mặt đất, không còn vệt gãy sáng tối
      { const nA = g.attributes.normal, NP = PROF.length, BL = [1, 0.55, 0.18]; for (let i = 0; i < nA.count; i++) { const j = i % NP, r = Math.min(j, NP - 1 - j); if (r > 2) continue; const t = BL[r], nx = nA.getX(i) * (1 - t), ny = nA.getY(i) * (1 - t) + t, nz = nA.getZ(i) * (1 - t), L = Math.hypot(nx, ny, nz) || 1; nA.setXYZ(i, nx / L, ny / L, nz / L); } }
      const mesh = new THREE.Mesh(g, rampMat(low, maskA, maskB)); mesh.receiveShadow = true; mesh.castShadow = true; mesh.frustumCulled = false; scene.add(mesh);
      // hào nước: dải theo pháp tuyến, lượn theo ụ, tràn qua bờ WATER_PAD; hình bờ thật (đầu hào bo tròn, bờ lượn) do shader tra trường khoảng cách
      const wp = [], wi = []; let w = 0;
      for (const o of RINGS) for (const [a0, a1] of arcs(o, o.gap - 10 - WATER_PAD)) {
        let a = a0, first = true;
        while (true) {
          const q = ringPt(o, a, 0), e = ex(o, a);
          const s0 = o.mo + e - o.mw / 2 - WATER_PAD, s1 = o.mo + e + o.mw / 2 + WATER_PAD;
          wp.push(q.x + q.nx * s0, WATER_Y, q.z + q.nz * s0, q.x + q.nx * s1, WATER_Y, q.z + q.nz * s1);
          if (!first) wi.push(w - 2, w, w - 1, w - 1, w, w + 1);
          w += 2; first = false;
          if (a >= a1) break;
          a = Math.min(a1, a + 50 * q.c / (q.r + o.mo + e));
        }
      }
      const wg = new THREE.BufferGeometry(); wg.setAttribute('position', new THREE.Float32BufferAttribute(wp, 3)); wg.setIndex(wi);
      const moat = new THREE.Mesh(wg, wm); moat.renderOrder = -1.2; moat.frustumCulled = false; scene.add(moat);
    }
    // ---- lũy cọc trên mép ngoài đỉnh thành (bám cả quanh ụ): dải ảnh đứng, Thành Nội sơn son, hai vòng ngoài gỗ mộc ----
    {
      const HP = 190, LEN = { son: 190 * 1150 / 605, nau: 190 * 1650 / 388 };   // cao dải (đv thiết kế), dài một lần lặp ảnh theo tỉ lệ ảnh gốc
      const geo = { son: { p: [], u: [], i: [], v: 0 }, nau: { p: [], u: [], i: [], v: 0 } };
      for (const o of RINGS) for (const [a0, a1] of arcs(o, o.gap + 140)) {
        const G = geo[o === RI ? 'son' : 'nau'], L = LEN[o === RI ? 'son' : 'nau'];
        let a = a0, s = 0, px = null, pz = null, first = true;
        while (true) {
          const q = ringPt(o, a, 0), h = rampH(o, a), d = 0.31 * o.w / 2 + ex(o, a), x = q.x + q.nx * d, z = q.z + q.nz * d, y = profY(0.31) * h - 14;
          if (px !== null) s += Math.hypot(x - px, z - pz); px = x; pz = z;
          G.p.push(x, y, z, x, y + HP, z); G.u.push(s / L, 0, s / L, 1);
          if (!first) G.i.push(G.v - 2, G.v, G.v - 1, G.v - 1, G.v, G.v + 1);
          G.v += 2; first = false;
          if (a >= a1) break;
          a = Math.min(a1, a + 16 * q.c / (q.r + d));
        }
      }
      for (const k of ['son', 'nau']) {
        const G = geo[k], g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(G.p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(G.u, 2)); g.setIndex(G.i);
        const t = HK.VL.T('gt/cl_luy_' + k + '.webp'); t.wrapS = THREE.MirroredRepeatWrapping; t.wrapT = THREE.ClampToEdgeWrapping; t.anisotropy = 8;
        const m = new THREE.Mesh(g, stripMat(t)); m.frustumCulled = false; scene.add(m);
      }
    }
    // ---- lầu cổng: ảnh vẽ tay đặt ở KIẾN TRÚC; ở đây chỉ chặn bốn cột ----
    const GATE_D = o => o.w * 0.66;
    for (const o of RINGS) for (const g of o.gates) {
      const q = ringPt(o, g.a, 0), tx = -q.nz, tz = q.nx, half = o.gap - 6, D = GATE_D(o);
      for (const sg of [-1, 1]) for (const fz of [-1, 1]) wd.blockCircle(q.x + tx * sg * (half + 16) + q.nx * fz * D / 2, q.z + tz * sg * (half + 16) + q.nz * fz * D / 2, 28);
    }
    // Đầm Cả, sông, hồ bán nguyệt
    {
      const P2 = WATER_PAD;
      const sh = new THREE.Shape(); for (let i = 0; i <= 72; i++) { const a = i / 72 * TAU, r = lakeR(a) + P2; i ? sh.lineTo(Math.cos(a) * r, Math.sin(a) * r) : sh.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
      const lake = new THREE.Mesh(new THREE.ShapeGeometry(sh, 72), wm); lake.rotation.x = Math.PI / 2; lake.position.set(LAKE.x, WATER_Y, LAKE.z); lake.renderOrder = -1.2; scene.add(lake);
      const hs = new THREE.Shape(); hs.moveTo(-(HM.r + P2), -P2); hs.lineTo(HM.r + P2, -P2); for (let i = 0; i <= 36; i++) { const a = i / 36 * Math.PI; hs.lineTo(Math.cos(a) * (HM.r + P2), Math.sin(a) * (HM.r + P2)); } hs.lineTo(-(HM.r + P2), -P2);
      const hm = new THREE.Mesh(new THREE.ShapeGeometry(hs, 36), wm); hm.rotation.x = Math.PI / 2; hm.position.set(HM.x, WATER_Y, HM.z); hm.renderOrder = -1.2; scene.add(hm);
      const pos = [], idx = []; let v = 0, RW = RIVER_W + P2;
      for (let z = -400; z <= H + 400; z += 100) { const cx = riverX(z); pos.push(cx - RW, WATER_Y, z, cx + RW, WATER_Y, z); if (v) idx.push(v - 2, v, v - 1, v - 1, v, v + 1); v += 2; }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
      const river = new THREE.Mesh(g, wm); river.renderOrder = -1.2; river.frustumCulled = false; scene.add(river);
    }
    wd.blockFn((x, z) => inWater(x, z, -30) || inRamp(x, z, -18));

    // ======================= RUỘNG LÚA (nam thành) =======================
    {
      const paddyMat = new THREE.ShaderMaterial({ uniforms: Object.assign({ uT: U.uT }, THREE.UniformsUtils.clone(THREE.UniformsLib.fog)), fog: true, transparent: true, depthWrite: false,
        vertexShader: 'varying vec3 vW;\n#include <fog_pars_vertex>\nvoid main(){ vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;\n#include <fog_vertex>\n}',
        fragmentShader: 'uniform float uT; varying vec3 vW;\n#include <fog_pars_fragment>\nvoid main(){ float s = sin(vW.x*0.05 + uT*0.002) * sin(vW.z*0.043 - uT*0.0017); vec3 c = mix(vec3(0.30,0.38,0.30), vec3(0.58,0.68,0.66), 0.4 + 0.25*s); gl_FragColor = vec4(c, 0.6);\n#include <fog_fragment>\n}' });
      const bund = [], riceSpots = [];
      for (const f of FIELDS) {
        const pw = 340, pd = 260, nx = Math.floor((f.x1 - f.x0) / pw), nz = Math.floor((f.z1 - f.z0) / pd);
        const plane = new THREE.Mesh(new THREE.PlaneGeometry(f.x1 - f.x0, f.z1 - f.z0), paddyMat); plane.rotation.x = -Math.PI / 2; plane.position.set((f.x0 + f.x1) / 2, 1, (f.z0 + f.z1) / 2); plane.renderOrder = -1; scene.add(plane);
        for (let i = 0; i <= nx; i++) bund.push([f.x0 + i * (f.x1 - f.x0) / nx, (f.z0 + f.z1) / 2, 24, f.z1 - f.z0]);
        for (let j = 0; j <= nz; j++) bund.push([(f.x0 + f.x1) / 2, f.z0 + j * (f.z1 - f.z0) / nz, f.x1 - f.x0, 24]);
        const sp = low ? 66 : 50;
        for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
          const x0 = f.x0 + i * (f.x1 - f.x0) / nx + 22, z0 = f.z0 + j * (f.z1 - f.z0) / nz + 22, x1 = f.x0 + (i + 1) * (f.x1 - f.x0) / nx - 22, z1 = f.z0 + (j + 1) * (f.z1 - f.z0) / nz - 22, ripe = HK.noise(i * 0.7 + f.x0, j * 0.7) * 0.5 + 0.5;
          for (let x = x0; x < x1; x += sp) for (let z = z0; z < z1; z += sp * 0.8) riceSpots.push([x + sr(-6, 6), z + sr(-6, 6), ripe]);
        }
      }
      const bm = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial({ map: tile(TEX[4]), color: 0xd8c8a0 }), bund.length);
      bund.forEach(([x, z, w, d], i) => { m4.makeScale(w, 14, d); m4.setPosition(x, 7, z); bm.setMatrixAt(i, m4); }); bm.receiveShadow = true; scene.add(bm);
      const riceGeo = (() => {
        const pos = [], col = [], idx = []; let v = 0;
        for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI + sr(-0.2, 0.2), lean = sr(0.15, 0.4), ca = Math.cos(a), sa = Math.sin(a);
          for (let s = 0; s <= 4; s++) { const t = s / 4, y = t * 58, off = lean * t * t * 30, w = 4.2 * (1 - t * 0.85);
            for (const e of [-1, 1]) { pos.push(ca * (e * w) + Math.sin(a) * off, y, sa * (e * w) - Math.cos(a) * off); col.push(0.3 + 0.42 * t, 0.46 + 0.3 * t, 0.14 + 0.06 * t); }
            if (s) idx.push(v - 2, v, v - 1, v - 1, v, v + 1); v += 2; } }
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
      })();
      const riceMat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
      riceMat.onBeforeCompile = sh => { sh.uniforms.uT = U.uT; sh.vertexShader = 'uniform float uT;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvec2 ip = vec2(instanceMatrix[3][0], instanceMatrix[3][2]); float sw = sin(uT*0.0016 + ip.x*0.0035 + ip.y*0.0027) * 0.65 + sin(uT*0.0043 + ip.x*0.011) * 0.3; transformed.x += sw * position.y * position.y * 0.0028; transformed.z += sw * 0.45 * position.y * position.y * 0.0028;'); };
      riceMat.customProgramCacheKey = () => 'rice';
      const rice = new THREE.InstancedMesh(riceGeo, riceMat, riceSpots.length), ccol = new THREE.Color();
      riceSpots.forEach(([x, z, ripe], i) => { qq.setFromAxisAngle(ax, sr(0, 6.28)); const s = sr(0.8, 1.2); m4.compose(pv.set(x, 2, z), qq, sv.set(s, s * sr(0.85, 1.15), s)); rice.setMatrixAt(i, m4); ccol.setRGB(1 + ripe * 0.35, 1 + ripe * 0.12, 0.8); rice.setColorAt(i, ccol); });
      if (rice.instanceColor) rice.instanceColor.needsUpdate = true; rice.frustumCulled = false; scene.add(rice);
    }

    // ======================= NỎ THẦN (ảnh vẽ tay đặt ở KIẾN TRÚC) =======================
    // lẫy nỏ (móng Thần Kim Quy): đốm sáng vàng ở chỗ lẫy, chỉ hiện sau khi người chơi gắn lại (q14)
    const noo = new THREE.Group();
    {
      const lay = new THREE.Sprite(new THREE.SpriteMaterial({ map: HK.art.glow(), color: 0xffd060, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
      lay.position.set(NOOTHAN.x * K + 11, 144, NOOTHAN.z * K - 111); lay.scale.set(170, 170, 1); lay.renderOrder = 7; lay.visible = false;
      noo.add(lay); noo.userData.lay = lay; scene0.add(noo);
      wd.blockCircle(NOOTHAN.x, NOOTHAN.z, 150);
    }

    // ======================= KIẾN TRÚC =======================
    // chương 2.3: tỉ lệ ảnh so với nhân vật. Cỡ thế giới = s × adj × K: nhà ×1.75 so với trước, đồ vật ×1.4, cây ×1.3, cỏ giữ nguyên
    const ADJK = { build: 1.25, prop: 1, tree: 0.93, bamboo: 0.93, bush: 0.85, grass: 0.72, flat: 1 };
    const ADJ = { cho_co: 1.35, den_long: 1.2, cho_den: 1.15, rao_tre: 0.92, rao_go: 0.92, bu_nhin: 0.85, thuyen_chai: 0.8, thuyen_mai: 0.8, mai_tranh: 1.05, cho_lan: 1.1, sap_qua: 1.1 };
    for (const k in CL_SPR) ADJ[k] = 1 / K;   // ảnh vẽ lại đã đúng cỡ thế giới
    const adj = k => ADJ[k] || ADJK[(SP.man[k] || {}).k] || 1;
    const ITEMS = [];
    // A: đặt ảnh theo đv thiết kế; trả về bản ghi đv thiết kế (x, z, s đã gồm adj) để tính nền móng, khoảng trống
    const A = (k, x, z, o) => { o = o || {}; const o2 = Object.assign({}, o, { s: (o.s || 1) * adj(k) * K }); if (o.y) o2.y = o.y * K; const it = SP.add(k, x * K, z * K, o2); if (!it) return null; const d = { key: k, x, z, s: it.s / K, flip: it.flip, e: it.e, o }; ITEMS.push(d); return d; };
    const footK = (k, x, z, s, flip, sh) => SP.foot(k, x, z, (s || 1) * adj(k), flip, sh);
    const blockPolyD = Pf => { if (Pf) SP.blockPoly(Pf.map(([x, z]) => [x * K, z * K])); };
    // lầu cổng: chọn ảnh theo hướng tường ở cổng (tường nằm ngang màn hình / dọc / chéo); Thành Nội sơn son
    for (const o of RINGS) for (const g of o.gates) {
      const q = ringPt(o, g.a, 0), tx = Math.abs(q.nz), tz = Math.abs(q.nx), k = o === RI ? 'cl_cong_son' : tx > 0.85 ? 'cl_cong_thang' : tz > 0.85 ? 'cl_cong_ngang' : 'cl_cong_cheo';
      A(k, q.x, q.z, { block: false, flip: k === 'cl_cong_cheo' && q.nx * q.nz < 0 });
    }
    A('cl_no_than', NOOTHAN.x, NOOTHAN.z, { block: false });
    const foot = it => it && it.e.fp ? SP.foot(it.key, it.x, it.z, it.s, it.flip, 1) : null;
    const houses = [];
    const house = (k, x, z, o) => { const it = A(k, x, z, o); if (!it) return null; const Pf = foot(it); houses.push({ it, P: Pf }); if (Pf) { const cx = (Pf[0][0] + Pf[2][0]) / 2, cz = (Pf[0][1] + Pf[2][1]) / 2, rr = Math.max(Math.abs(Pf[2][0] - Pf[0][0]), 300) * 0.75; yards.push([cx, cz + 90, rr, (o && o.dirt) || 0.7]); } return it; };
    const fits = (k, x, z, s, flip, pad) => {   // nền nhà không đè đường, nước, tường, nhà khác
      const Pf = footK(k, x, z, s, flip, 1.12); if (!Pf) return true;
      const pts = [...Pf, [(Pf[0][0] + Pf[1][0]) / 2, (Pf[0][1] + Pf[1][1]) / 2], [(Pf[1][0] + Pf[2][0]) / 2, (Pf[1][1] + Pf[2][1]) / 2], [(Pf[2][0] + Pf[3][0]) / 2, (Pf[2][1] + Pf[3][1]) / 2], [(Pf[3][0] + Pf[0][0]) / 2, (Pf[3][1] + Pf[0][1]) / 2], [x, z]];
      return pts.every(([px, pz]) => !wd.blocked(px, pz) && pathD(px, pz) > (pad || 70) && !inWater(px, pz, 90) && !inRamp(px, pz, 70) && Math.hypot(px - MC, pz - MC) < PLAY_R - 250);
    };
    const tryHouse = (k, x, z, o) => { o = o || {}; const s = o.s || 1; if (!fits(k, x, z, s, !!o.flip, o.pad)) return null; return house(k, x, z, o); };
    const okP = (x, z, rd) => !wd.blocked(x, z) && pathD(x, z) > (rd || 80) && !inRamp(x, z, 60) && !inWater(x, z, 70) && Math.hypot(x - MC, z - MC) < PLAY_R - 200;
    const put = (k, x, z, o) => { if (!okP(x, z, o && o.rd)) { WD.skipped = (WD.skipped || 0) + 1; return null; } return A(k, x, z, o); };
    // tìm chỗ đặt nhà quanh (a, r): thử lệch dần
    const spot = (k, a, r, o, da, dr) => { for (let t = 0; t < 14; t++) { const p = polar(a + (t ? sr(-1, 1) * (da || 0.08) : 0), r + (t ? sr(-1, 1) * (dr || 160) : 0)); const it = tryHouse(k, p.x, p.z, o); if (it) return it; } WD.skipped = (WD.skipped || 0) + 1; return null; };

    // --- Thành Nội: Đền Thượng, Giếng Ngọc, hồ bán nguyệt ---
    house('dinh_lang', TEMPLE.x, TEMPLE.z, { s: 0.68, dirt: 0.9 });
    A('gieng_co', WELL.x, WELL.z, { s: 1.05 }); yards.push([WELL.x, WELL.z + 30, 260, 0.85]);
    put('den_da', TEMPLE.x - 380, TEMPLE.z + 380, { rd: 50 }); put('den_da', TEMPLE.x + 380, TEMPLE.z + 380, { rd: 50 });
    put('voi_da', CC.x - 600, CC.z + 400, { rd: 60 }); put('voi_da', CC.x + 600, CC.z + 400, { flip: true, rd: 60 });
    put('hac_dong', TEMPLE.x - 690, TEMPLE.z + 250, { rd: 50 }); put('hac_dong', TEMPLE.x + 690, TEMPLE.z + 250, { flip: true, rd: 50 });
    // trống đồng Đông Sơn trên bệ đá, đối xứng với Giếng Ngọc qua trục đền
    put('trong_dong', CC.x - 480, CC.z + 170, { s: 0.82, rd: 40 }); yards.push([CC.x - 480, CC.z + 200, 260, 0.8]);
    { const g = P(RI, 0, outerOf(RI) + 170); A('tru_bieu', g.x - 360, g.z, { s: 0.9 }); A('tru_bieu', g.x + 360, g.z, { s: 0.9, flip: true }); }
    put('cay_neu', TEMPLE.x - 780, TEMPLE.z + 520, { s: 1.3, rd: 50 }); put('cay_neu', TEMPLE.x + 780, TEMPLE.z + 520, { s: 1.3, rd: 50 });
    for (const [dx, dz, k] of [[-830, -430, 'da'], [840, -420, 'gao'], [-850, 320, 'hoe'], [850, 330, 'dao'], [-650, 640, 'sw_cau'], [680, 640, 'sw_cau']]) put(k, CC.x + dx, CC.z + dz, { s: k === 'da' ? 0.74 : 0.66, flip: dx > 0, rk: 0.9, rd: 60 });
    // chương 2.2: đèn lồng dọc lối vào đền, bồn hoa hai bên sân
    { const R0 = ROADS[ROADS.length - 1]; for (let i = 3; i < R0.length - 1; i++) { const [ax0, az0] = R0[i], [bx, bz] = R0[i + 1], L = Math.hypot(bx - ax0, bz - az0), nx = -(bz - az0) / L, nz = (bx - ax0) / L; for (let t = 90; t < L - 60; t += 250) for (const sd of [-1, 1]) put('den_long', ax0 + (bx - ax0) * t / L + nx * sd * 115, az0 + (bz - az0) * t / L + nz * sd * 115, { s: 0.62, rd: 50, flip: sd > 0 }); } }
    for (const [dx, dz] of [[-420, 650], [420, 660], [-800, -60], [810, -80]]) for (let i = 0; i < 3; i++) put(pick(['hoagiay', 'bui_hoatrang', 'hoahong', 'sw_hoa']), CC.x + dx + sr(-70, 70), CC.z + dz + sr(-40, 40), { block: false, rd: 40, s: sr(0.62, 0.8) });
    // --- cổng: tháp canh hai bên cổng Thành Ngoại, lầu nỏ hai bên cổng Thành Trung ---
    const flank = (o, i, k, s, off, din) => { const g = P(o, i, -(o.w / 2 + din)), tx = -g.nz, tz = g.nx; for (const sg of [-1, 1]) A(k, g.x + tx * sg * (o.gap + off), g.z + tz * sg * (o.gap + off), { s, flip: sg > 0 }); };
    for (let i = 0; i < RO.gates.length; i++) flank(RO, i, 'nt_thapcanh', 0.62, 190, 170);
    for (let i = 0; i < RM.gates.length; i++) flank(RM, i, 'lau_no', 0.58, 200, 170);
    // chương 2.7: cột đèn lồng hai bên lối vào mỗi cổng (đêm thắp sáng, xem SINH KHÍ)
    for (const o of RINGS) o.gates.forEach((g, i) => { const c = P(o, i, outerOf(o) + 45), tx = -c.nz, tz = c.nx; for (const sg of [-1, 1]) A('den_long', c.x + tx * sg * (o.gap + 25), c.z + tz * sg * (o.gap + 25), { block: false, s: 0.9, flip: sg > 0 }); });
    // chương 2.2: sân đất trong mỗi cổng Thành Ngoại, cờ hai bên; cổng đông (chỗ vào thành) thêm lều lính, giá binh khí
    for (let i = 0; i < RO.gates.length; i++) { const g = P(RO, i, -(RO.w / 2 + 330)), tx = -g.nz, tz = g.nx; yards.push([g.x, g.z, 360, 0.55]); for (const sg of [-1, 1]) put('cho_co', g.x + tx * sg * 250 - g.nx * 60, g.z + tz * sg * 250 - g.nz * 60, { s: 0.85, rd: 60, flip: sg > 0 }); }
    { const g = P(RO, OE, -(RO.w / 2 + 520)); put('leu_go', g.x - 80, g.z - 470, { s: 0.85, rd: 70 }); put('gia_vk', g.x + 60, g.z - 300, { rd: 50 }); put('trong_cai', g.x - 260, g.z - 280, { s: 0.8, rd: 50 }); put('thung_thoc', g.x + 120, g.z + 330, { rd: 50 }); put('kho_lua', g.x - 120, g.z + 420, { rd: 60, flip: true }); }
    // --- Lầu Nỏ Cao Lỗ + xưởng nỏ ---
    house('lau_no', LAUNO.x, LAUNO.z, { s: 1.05, dirt: 0.9 }); yards.push([LAUNO.x, LAUNO.z + 260, 520, 0.85]);
    put('gia_vk', LAUNO.x - 300, LAUNO.z + 60); put('gia_vk', LAUNO.x - 390, LAUNO.z + 170, { flip: true });
    put('trong_cai', LAUNO.x + 260, LAUNO.z + 60, { s: 0.85 });
    for (let i = 0; i < 4; i++) put('bia_tap', LAUNO.x - 560 - i * 90, LAUNO.z - 60 + i * 40, { rd: 60 });
    spot('nt_sanlon', -0.8, 1980, { s: 0.68, dirt: 0.8, pad: 60 }, 0.06, 120);   // kho tên của lầu nỏ
    { const it = spot('nt_loren', 0.18, 2100, { s: 1.05, dirt: 0.95, pad: 50 }, 0.05, 120); if (it) { FORGE.x = it.x; FORGE.z = it.z; } }
    put('cui', FORGE.x + 270, FORGE.z + 160); put('gia_vk', FORGE.x - 250, FORGE.z + 140); put('xe_cut_kit', FORGE.x + 210, FORGE.z - 140);
    put('thung_thoc', FORGE.x - 160, FORGE.z + 240); put('vo_ruou', FORGE.x + 340, FORGE.z + 40);
    // --- Thành Trung: dinh quan, sân luyện binh, nhà kho ---
    { const Y = polar(1.95, 1900); yards.push([Y.x, Y.z, 420, 0.9]);   // sân luyện binh
      put('coc_go', Y.x - 160, Y.z - 120, { rd: 50 }); put('hinh_nom', Y.x + 170, Y.z + 90, { s: 0.9, rd: 50 }); put('hinh_nom', Y.x - 220, Y.z + 150, { s: 0.85, flip: true, rd: 50 });
      for (let i = 0; i < 3; i++) put('bia_tap', Y.x + 260 + i * 80, Y.z - 160 + i * 20, { rd: 50 });
      put('gia_vk', Y.x - 330, Y.z - 30, { rd: 50 }); put('gia_vk', Y.x + 40, Y.z - 260, { flip: true, rd: 50 }); put('trong_cai', Y.x - 60, Y.z + 260, { s: 0.85, rd: 50 });
      // trại lính quanh sân tập: lều gỗ, cờ hiệu
      for (const [da, dr, k] of [[-0.2, -40, 'leu_go'], [0.2, 20, 'leu_tranh'], [-0.32, 60, 'leu_tranh'], [0.33, -50, 'leu_go']]) spot(k, 1.95 + da, 1900 + dr, { s: 0.85, flip: da > 0, pad: 60 }, 0.04, 80);
      for (const [dx, dz] of [[-420, -240], [420, -220], [-380, 300], [400, 290]]) put('cho_co', Y.x + dx, Y.z + dz, { s: 0.85, rd: 40, flip: dx > 0 }); }
    // chương 2.2: Thành Trung là nơi quan lại — dinh thự mái ngói, có đèn lồng trước sân
    const DINH = [];
    for (const [a, r, k, s] of [[2.75, 2000, 'nt_sanlon', 0.7], [-2.95, 2000, 'nha_tu', 0.68], [-2.0, 1920, 'dinh_nho_1', 0.68], [-1.45, 1900, 'nt_congdong', 0.85], [2.35, 2050, 'nha_tu_nho', 0.64], [-2.6, 2000, 'nha_kho_dai', 0.6], [1.15, 2000, 'nha_tu', 0.66], [3.35, 2000, 'dinh_nho_4', 0.62], [-1.05, 1950, 'nha_tu_nho', 0.64], [1.55, 2050, 'nt_dan2', 0.82], [-0.05, 1950, 'dinh_nho_1', 0.64]])
      { const it = spot(k, a, r, { s, flip: R() < 0.5, pad: 60, dirt: 0.8 }, 0.07, 160); if (it && /nha_tu|dinh_nho/.test(k)) DINH.push(it); }
    for (const it of DINH) { const Pf = foot(it); if (!Pf) continue; const F = Pf.slice().sort((p, q) => q[1] - p[1]), fz = (F[0][1] + F[1][1]) / 2 + 70; for (const dx of [-1, 1]) put('cho_den', it.x + dx * Math.abs(F[0][0] - F[1][0]) * 0.42, fz, { s: 0.8, rd: 40, flip: dx > 0 }); put(pick(['hoagiay', 'bui_hoatrang', 'hoahong']), it.x + sr(-1, 1) * 200, fz + 90, { block: false, rd: 40, s: sr(0.7, 0.85) }); }
    for (const [a, r] of [[-1.7, 1950], [2.55, 1950], [3.05, 2000]]) { const p = polar(a, r); put('kho_lua', p.x, p.z, { flip: R() < 0.5 }); }
    // --- Thành Ngoại: chợ, xóm, kho tên đồng ---
    yards.push([MARKET.x, MARKET.z, 640, 0.6]);
    for (const [dx, dz, k, fl] of [[-380, -260, 'cho_lan'], [80, -330, 'sap_qua'], [480, -120, 'mai_tranh'], [-420, 210, 'cho_lan', 1], [40, 300, 'mai_tranh', 1], [460, 330, 'sap_qua', 1]]) put(k, MARKET.x + dx, MARKET.z + dz, { flip: !!fl, s: k === 'mai_tranh' ? 0.8 : 1, rd: 90 });
    put('bep_lua', MARKET.x - 120, MARKET.z - 40, { rd: 40 }); put('chum_nuoc', MARKET.x + 230, MARKET.z + 40, { rd: 40 }); put('ro_tre', MARKET.x - 150, MARKET.z + 120, { s: 0.8, rd: 40 }); put('den_tranh', MARKET.x + 620, MARKET.z + 20);
    { const it = spot('nt_sanlon', 1.95, 4000, { s: 0.74, dirt: 0.9, pad: 60 }, 0.08, 150); if (it) { ARMORY.x = it.x; ARMORY.z = it.z; } }
    for (const zn of ZONES) { if (zn.name === 'Kho Tên Đồng') { zn.x = ARMORY.x; zn.z = ARMORY.z; } if (zn.name === 'Lò Rèn Nỏ') { zn.x = FORGE.x; zn.z = FORGE.z; } }
    for (const [a, r] of [[2.12, 3900], [2.2, 3800], [1.78, 3920]]) { const p = polar(a, r); put('kho_lua', p.x, p.z, { flip: R() < 0.5 }); }
    put('xe_lua', ARMORY.x + 420, ARMORY.z + 140); put('thung_thoc', ARMORY.x - 380, ARMORY.z + 200); put('thung_thoc', ARMORY.x - 300, ARMORY.z + 260); put('xe_day', ARMORY.x + 300, ARMORY.z - 260);
    // ---- chương 2.2: xóm trong Thành Ngoại — nhà hai bên lối vòng, giếng chung, vườn rau rào tre; lũy tre trồng sau ----
    const HS = { nt_dan1: 0.95, nt_dan2: 0.95, nha_san: 0.74, leu_chua: 1.05, nt_congdong: 0.9, nha_tu_nho: 0.72, nha_tu: 0.74, dinh_nho_1: 0.78, nha_kho_dai: 0.7, dinh_nho_4: 0.7, leu_tranh: 0.95, leu_go: 0.9 };
    const HAMLETS = [];
    // rào tre/rào gỗ chéo theo góc nhìn: mảnh rào vẽ chéo nên xếp nối nhau theo đường dốc ±0.55
    const SL = 0.55;
    const fenceLine = (x0, z0, x1, z1, k, gapAt) => { const L = Math.abs(x1 - x0), n = Math.max(1, Math.round(L / 92)); for (let i = 0; i < n; i++) { if (gapAt != null && Math.abs(i - gapAt) < 1) continue; const t = (i + 0.5) / n; put(k || 'rao_tre', x0 + (x1 - x0) * t, z0 + (z1 - z0) * t, { s: 0.85, flip: (z1 - z0) * (x1 - x0) > 0, rd: 40, block: false }); } };
    // vườn rau hình thoi có rào (hợp góc nhìn 2.5D)
    const garden = (cx, cz, hw, kind) => {
      const hz = hw * SL, ok = [[cx, cz], [cx - hw, cz], [cx + hw, cz], [cx, cz - hz], [cx, cz + hz]].every(([x, z]) => okP(x, z, 70) && free0(x, z));
      if (!ok) return false;
      fenceLine(cx - hw, cz, cx, cz - hz); fenceLine(cx, cz - hz, cx + hw, cz); fenceLine(cx + hw, cz, cx, cz + hz, 0, 1); fenceLine(cx, cz + hz, cx - hw, cz);
      const K = kind || pick(['cai', 'ngo', 'cai']);
      for (let u = -0.6; u <= 0.61; u += 0.3) for (let v = -0.5; v <= 0.51; v += 0.5) { const x = cx + (u + v) * hw * 0.62, z = cz + (v - u) * hz * 0.62; A(K, x, z, { block: false, s: sr(0.85, 1.05), flip: R() < 0.5 }); }
      A('dc_dat', cx, cz, { block: false, s: hw / 150, flip: R() < 0.5 });
      return true;
    };
    const free0 = (x, z) => !houses.some(h => h.P && SP.inPoly(h.P, x, z));
    const hamlet = (a0, a1, n, kinds, first) => {
      const hs = [];
      for (let i = 0; i < n; i++) {
        const side = i % 2 ? 1 : -1;
        for (let t = 0; t < 18; t++) {
          const a = a0 + (i + 0.5) / n * (a1 - a0) + sr(-0.03, 0.03) * (t ? 2 : 0.5), lr = laneR(RM, RO, 0.5, a);
          const sd = t > 9 ? -side : side, r = lr + sd * (sr(290, 350) - (t > 4 ? sr(0, 70) : 0)), p = polar(a, r), k = i === 0 && first ? first : pick(kinds);
          const it = tryHouse(k, p.x, p.z, { s: HS[k] || 1, flip: R() < 0.5, pad: 75, dirt: 0.75 });
          if (it) { hs.push({ it, a, side: sd, lr }); break; }
        }
      }
      const am = (a0 + a1) / 2, lm = laneR(RM, RO, 0.5, am);
      for (const sd of [1, -1]) { const g = polar(am + sr(-0.02, 0.02), lm + sd * 170); if (put('gieng_da', g.x, g.z, { s: 0.9, rd: 60 })) { yards.push([g.x, g.z + 20, 220, 0.6]); put('chum_nuoc', g.x + 120, g.z + 40, { s: 0.85, rd: 40 }); break; } }
      for (const [aa, sd] of [[a0 - 0.03, 1], [a1 + 0.03, -1]]) { const q = polar(aa, laneR(RM, RO, 0.5, aa) + sd * 125); put('den_tranh', q.x, q.z, { rd: 50 }); }
      // một hai vườn rau rào tre cạnh nhà
      let gd = 0; for (const h of hs) { if (gd >= 2 || R() < 0.4) continue; const sg = R() < 0.5 ? -1 : 1, aa = h.a + sg * sr(0.07, 0.1), q = polar(aa, laneR(RM, RO, 0.5, aa) + h.side * sr(280, 330)); if (garden(q.x, q.z, sr(150, 190))) gd++; }
      HAMLETS.push({ a0, a1, hs });
      return hs.length;
    };
    const XOM = ['nt_dan1', 'nt_dan2', 'nha_san', 'nt_dan2', 'nt_dan1', 'nha_san'];
    for (const [a0, a1, n, first] of [[-0.62, -0.2, 3], [-1.36, -0.8, 4, 'nt_congdong'], [-2.46, -1.92, 4], [-2.88, -2.56, 3], [2.42, 2.98, 4, 'nt_congdong'], [1.2, 1.56, 2]]) hamlet(a0, a1, n, XOM, first);
    // ---- chương 2.2: chòi canh trên mặt thành, cờ dọc lối tuần tra ----
    const onWall = (o, a, sx) => { const q = ringPt(o, a, sx * o.w / 2); return { x: q.x, z: q.z, y: profY(sx) * rampH(o, a), q }; };
    // lầu nỏ trên mỗi ụ (nỏ liên châu của Cao Lỗ chĩa ra ngoài hào), cờ cắm mép ụ
    for (const [o, s] of [[RO, 0.56], [RM, 0.5]]) for (const b of o.bast || []) { const e = ex(o, b), y = profY(0.1) * rampH(o, b), q = ringPt(o, b, 0.1 * o.w / 2 + e * 0.5); A('lau_no', q.x, q.z, { s, y: y - 4, block: false, flip: R() < 0.5 }); const c = ringPt(o, b, 0.25 * o.w / 2 + e * 0.9); for (const sg of [-1, 1]) A('cho_co', c.x - c.nz * sg * 120, c.z + c.nx * sg * 120, { s: 0.7, y: y - 2, block: false, flip: sg > 0 }); }
    for (const [o, step] of [[RO, 2100], [RM, 1700], [RI, 900]])
      for (const [a0, a1] of arcs(o, o.gap + 160)) for (let a = a0; a < a1;) { const w = onWall(o, a, -0.24); A('cho_co', w.x, w.z, { s: 0.72, y: w.y - 2, block: false, flip: R() < 0.5 }); a += step * w.q.c / w.q.r; }
    // --- Đầm Cả: am thờ Thần Kim Quy, tượng rùa vàng, thuyền ---
    const AM = { x: LAKE.x - lakeR(Math.PI) - 60, z: LAKE.z - 40 };
    A('den_ngoc_son', AM.x, AM.z, { s: 0.55, block: false }); blockPolyD(footK('den_ngoc_son', AM.x, AM.z, 0.55, false, 0.55));
    const TKQ = (a => ({ x: LAKE.x + Math.cos(a) * (lakeR(a) + 230), z: LAKE.z + Math.sin(a) * (lakeR(a) + 230) }))(-2.0);
    A('rua_vang', TKQ.x, TKQ.z, { s: 0.75 });
    A('thuyen_chai', LAKE.x + 80, LAKE.z + 60, { block: false }); A('thuyen_mai', LAKE.x + 180, LAKE.z - 170, { block: false, s: 0.7, flip: true });
    // --- bến Hoàng Giang ---
    A('leu_tranh', WHARF.x - 480, WHARF.z - 480, { s: 0.95 }); A('luoi_ca', WHARF.x - 260, WHARF.z + 380, { s: 0.9 }); A('ro_tre', WHARF.x - 300, WHARF.z + 540, { s: 0.75 });
    A('da_giat', WHARF.x + 160, WHARF.z + 240, { block: false }); A('den_tranh', WHARF.x - 100, WHARF.z - 160);
    A('thuyen_mai', riverX(WHARF.z + 60) + 20, WHARF.z + 60, { block: false, s: 0.9 }); A('thuyen_chai', riverX(6600) - 60, 6600, { block: false, flip: true }); A('thuyen_chai', riverX(11400) + 40, 11400, { block: false }); A('thuyen_mai', riverX(4200) + 30, 4200, { block: false, s: 0.8 }); A('thuyen_chai', riverX(13600) - 40, 13600, { block: false });
    // --- trại Hắc Vân Hội (tây): lều, rào cọc, bếp lửa giữa trại ---
    A('bep_lua', CAMP.x, CAMP.z, { s: 1.3 });
    for (const [dx, dz, k, s, fl] of [[-520, -420, 'leu_go', 0.9], [480, -460, 'leu_tranh', 1, 1], [-620, 300, 'leu_tranh', 0.95], [560, 360, 'leu_go', 0.85, 1], [-80, -720, 'leu_go', 0.8], [40, 690, 'mai_tranh', 0.8]]) A(k, CAMP.x + dx, CAMP.z + dz, { s, flip: !!fl });
    A('gia_vk', CAMP.x - 260, CAMP.z - 170); A('gia_vk', CAMP.x + 290, CAMP.z + 140, { flip: true }); A('trong_cai', CAMP.x + 230, CAMP.z - 260, { s: 0.8 });
    A('vo_ruou', CAMP.x - 160, CAMP.z + 230); A('cui', CAMP.x + 180, CAMP.z + 210); A('thung_chai', CAMP.x - 330, CAMP.z + 80);
    for (let a = 0; a < TAU; a += 0.21) { if (Math.abs(aw(a - 0.05)) < 0.32) continue; const r = CAMP_R + sr(-40, 40), x = CAMP.x + Math.cos(a) * r, z = CAMP.z + Math.sin(a) * r * 0.9; if (Math.hypot(x - MC, z - MC) < PLAY_R - 200) A(R() < 0.7 ? 'rao_coc' : 'rao_go', x, z, { flip: R() < 0.5, s: 1.05 }); }
    for (const [dx, dz] of [[-300, 520], [330, -560], [-700, -60]]) A('den_tranh', CAMP.x + dx, CAMP.z + dz);
    // --- ruộng nam: lều canh, bù nhìn, rơm ---
    A('leu_chua', 7950 - 330, 13450, { s: 0.95 }); for (const [x, z] of [[6800, 14300], [9300, 14200], [9800, 15000], [7100, 15100], [12000, 14000]]) A('bu_nhin', x, z, { block: false, s: 1.15 });
    A('dong_rom', 8100, 13400); A('chong_rom', 8120, 15750); A('dong_rom', 10500, 13500, { flip: true }); A('rom_phoi', 7800, 15250, { block: false }); A('dong_rom', 11200, 14900);
    // ---- chương 2.2: làng ngoài thành — nhà quây quanh sân chung, giếng giữa sân, vườn rau rào, đèn ở lối vào ----
    const VK = ['nt_dan1', 'nt_dan2', 'nha_san', 'nt_dan2', 'nt_dan1'], VKC = ['nt_dan2', 'leu_tranh', 'nha_san', 'leu_go', 'nt_dan1'];
    for (const v of VIL) {
      yards.push([v.x, v.z, v.r * 0.6, 0.72]);
      const ks = v.chai ? VKC : VK; v.hs = [];
      for (let i = 0; i < v.n; i++) {
        const a0 = -Math.PI / 2 + (i + 0.5) / v.n * TAU + 0.3;
        for (let t = 0; t < 16; t++) { const a = a0 + sr(-0.3, 0.3) * (t ? 1 : 0.2), r = v.r * sr(0.85, 1.08) + (t > 8 ? 130 : 0), k = pick(ks), x = v.x + Math.cos(a) * r, z = v.z + Math.sin(a) * r * 0.85; const it = tryHouse(k, x, z, { s: HS[k] || 1, flip: Math.cos(a) < 0, pad: 75, dirt: 0.7 }); if (it) { v.hs.push({ it, a }); break; } }
      }
      put('gieng_da', v.x + sr(-50, 50), v.z + sr(-30, 30), { s: 0.95, rd: 50 });
      put(v.chai ? 'luoi_ca' : 'dong_rom', v.x + 240, v.z - 110, { rd: 50 }); put(v.chai ? 'day_phoi' : 'chong_rom', v.x - 250, v.z + 70, { rd: 50, s: 0.9 });
      put(v.chai ? 'thung_chai' : 'gian_bau', v.x - 120, v.z - 200, { rd: 50, s: 0.85 }); put('chum_nuoc', v.x + 130, v.z + 150, { rd: 40, s: 0.85 });
      for (let i = 0, g = 0; i < 10 && g < (v.chai ? 1 : 2); i++) { const a = sr(0, TAU), r = v.r + sr(330, 430); if (garden(v.x + Math.cos(a) * r, v.z + Math.sin(a) * r * 0.85, sr(160, 200))) g++; }
    }
    // quán nước ven đường cái ngoài cổng đông (chỗ khách sang sông nghỉ chân)
    const QUAN = (p => ({ x: p.x + 60, z: p.z - 300 }))(P(RO, OE, outerOf(RO) + 650));
    put('mai_tranh', QUAN.x, QUAN.z, { s: 0.85, rd: 60 }); put('chum_nuoc', QUAN.x + 210, QUAN.z + 40, { s: 0.85, rd: 40 }); put('vo_ruou', QUAN.x - 190, QUAN.z + 60, { rd: 40 }); put('cho_chum', QUAN.x + 120, QUAN.z - 120, { s: 0.8, rd: 40 }); yards.push([QUAN.x, QUAN.z + 40, 300, 0.6]);
    // miếu thờ ngoài cổng tây: miếu nhỏ, bia đá, cây đa
    { const it = tryHouse('dinh_nho_1', SHRINE.x, SHRINE.z, { s: 0.62, dirt: 0.8, pad: 60 }) || spot('dinh_nho_1', Math.atan2(SHRINE.z - CC.z, SHRINE.x - CC.x), Math.hypot(SHRINE.x - CC.x, SHRINE.z - CC.z), { s: 0.62, dirt: 0.8, pad: 60 }, 0.04, 150);
      if (it) { SHRINE.x = it.x; SHRINE.z = it.z; put('den_da', it.x - 230, it.z + 200, { rd: 40 }); put('den_da', it.x + 230, it.z + 200, { rd: 40, flip: true }); put('cho_co', it.x - 330, it.z + 60, { s: 0.8, rd: 40 }); } }
    // vườn cây ăn trái đông nam: hàng lối thẳng, có nhà vườn
    { const it = tryHouse('nt_dan2', ORCHARD.x - 520, ORCHARD.z - 120, { s: 0.92, flip: true, pad: 70 }); if (it) put('xe_cut_kit', it.x + 260, it.z + 160, { rd: 40 });
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const x = ORCHARD.x - 60 + i * 230 + (j % 2) * 115, z = ORCHARD.z - 330 + j * 200; if (okP(x, z, 60) && free0(x, z)) A(['caynho', 'sw_chuoi', 'dao', 'sw_cau'][(i + j) % 4], x, z, { s: sr(0.62, 0.72), flip: R() < 0.5, rk: 0.8 }); } }
    // bờ bên kia sông: vài nóc nhà, lũy tre (cảnh xa, không tới được)
    for (const z of [5600, 7300, 9900, 11000]) { const x = riverX(z) + RIVER_W + sr(400, 480); tryHouse(pick(['nt_dan1', 'nt_dan2', 'nha_san']), x, z, { s: 0.9, flip: R() < 0.5, pad: 40 }); }

    // ======================= ĐỒ ĐẠC QUANH NHÀ =======================
    const NOGROW = ITEMS.filter(it => (it.e.k === 'build' || it.e.k === 'flat') && it.e.fp).map(it => SP.foot(it.key, it.x, it.z, it.s, it.flip, 1.15));
    const free = (x, z) => !NOGROW.some(Pf => SP.inPoly(Pf, x, z));
    const okProp = (x, z, rd) => free(x, z) && !wd.blocked(x, z) && pathD(x, z) > (rd || 110) && !inWater(x, z, 120) && !inField(x, z, 40) && !inRamp(x, z, 90) && !inHM(x, z, 200);
    const prop = (k, x, z, o) => { if (!okProp(x, z, o && o.rd)) return false; A(k, x, z, Object.assign({ flip: R() < 0.5 }, o)); return true; };
    const YARDP = ['dong_rom', 'cui', 'chum_nuoc', 'vo_ruou', 'ro_tre', 'thung_thoc', 'xe_cut_kit', 'khung_cui', 'gian_bau', 'rao_tre', 'goc_cay', 'chong_rom', 'xo_nuoc', 'rao_go'];
    const YTREE = ['sw_cau', 'sw_chuoi', 'chuoi1', 'sw_cau', 'dao', 'sw_chuoi2'];
    for (const h of houses) {
      const Pf = h.P; if (!Pf || ['lau_no', 'dinh_lang', 'giang_vo_duong'].includes(h.it.key)) continue;
      const cx = Pf.reduce((a, p) => a + p[0], 0) / 4, cz = Pf.reduce((a, p) => a + p[1], 0) / 4;
      const by = f => Pf.slice().sort(f)[0];
      const L = by((a, b) => a[0] - b[0]), Rr = by((a, b) => b[0] - a[0]), F = by((a, b) => b[1] - a[1]), B = by((a, b) => a[1] - b[1]);
      const out = (p, k) => [p[0] + (p[0] - cx) * k, p[1] + (p[1] - cz) * k];
      const mid = (a, b, k) => out([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], k);
      const spots = [mid(L, F, 0.55), mid(F, Rr, 0.55), out(L, 0.28), out(Rr, 0.28)];
      for (let i = 0; i < 2; i++) { const [x, z] = spots[(i + ((R() * 4) | 0)) % 4]; prop(pick(YARDP), x + sr(-40, 40), z + sr(-30, 30), { s: sr(0.85, 1.05) }); }
      for (const p of [out(B, 0.3), mid(L, B, 0.5)]) if (R() < 0.35) prop(pick(YTREE), p[0] + sr(-60, 60), p[1] + sr(-40, 40), { s: sr(0.7, 0.88), rd: 120 });
      A(pick(['dc_dat', 'dc_xam', 'dc_dat']), F[0] + sr(-60, 60), F[1] + sr(40, 120), { block: false, s: sr(1.1, 1.6), flip: R() < 0.5 });
    }

    // ======================= CÂY CỎ =======================
    // chừa trống quanh chỗ hồi sinh và hai đầu mỗi cổng: cây to ở đó che nhân vật ngay lúc vào thành
    const CLEAR = [[SPAWN.x, SPAWN.z, 700]]; for (const o of RINGS) o.gates.forEach((g, i) => { for (const d of [-(o.w / 2 + 260), outerOf(o) + 260]) { const p = P(o, i, d); CLEAR.push([p.x, p.z, 420]); } });
    const okTree = (x, z, rd) => !CLEAR.some(c => hyp(x - c[0], z - c[1]) < c[2]) && free(x, z) && !wd.blocked(x, z) && pathD(x, z) > (rd || 130) && !inField(x, z, 60) && !inWater(x, z, 110) && !inRamp(x, z, 110) && Math.hypot(x - MC, z - MC) < PLAY_R + 500 && !inHM(x, z, 250);
    const tree = (k, x, z, o) => { if (!okTree(x, z, o && o.rd)) return false; A(k, x, z, Object.assign({ s: sr(0.85, 1.15), flip: R() < 0.5 }, o)); return true; };
    const TRE = ['tre1', 'tre2', 'tre3', 'tre1', 'tre2'];
    // chương 2.1: cây trồng thành từng lùm có chủ ý, chừa nhiều bãi cỏ trống cho thoáng (không rải đều khắp nơi)
    const grove = (cx, cz, n, r, keys, o) => { let got = 0; for (let t = 0; t < n * 6 && got < n; t++) { const a = sr(0, TAU), d = Math.sqrt(R()) * r; if (tree(pick(keys), cx + Math.cos(a) * d, cz + Math.sin(a) * d * 0.8, Object.assign({ rd: 120, s: sr(0.7, 0.92) }, o))) got++; } return got; };
    // lùm tre dưới chân trong thành ngoại (thưa, nhỏ)
    for (const [a0, a1] of arcs(RO, RO.gap + 400)) {
      for (let a = a0 + sr(0, 0.1); a < a1; a += sr(0.22, 0.34)) {
        if (R() < 0.45) continue; const q = ringPt(RO, a, -(RO.w / 2 + 110));
        for (let k = 0; k < 2; k++) tree(pick(TRE), q.x + sr(-60, 60), q.z + sr(-40, 40), { rd: 110, s: sr(0.62, 0.82) });
      }
    }
    // chương 2.2: lũy tre, hàng cau sau nhà trong xóm (trồng thành dải, chừa lối)
    for (const H of HAMLETS) for (const h of H.hs) { const r = h.lr + h.side * sr(560, 620); for (const da of [-0.06, 0, 0.06]) { const q = polar(h.a + da + sr(-0.01, 0.01), r + sr(-30, 30)); tree(R() < 0.6 ? pick(TRE) : 'sw_cau', q.x, q.z, { rd: 110, s: sr(0.62, 0.8) }); } }
    // làng ngoài thành: lũy tre bao quanh (hở chỗ đường vào), cây đa đầu làng, cau chuối trong làng
    for (const v of VIL) {
      const rr = v.r + 330; let first = true;
      for (let a = sr(0, 0.3); a < TAU; a += sr(0.2, 0.28)) { const x = v.x + Math.cos(a) * (rr + sr(-40, 40)), z = v.z + Math.sin(a) * (rr + sr(-40, 40)) * 0.85; if (pathD(x, z) < 200) { if (first && tree('da', x + Math.cos(a) * 160, z + Math.sin(a) * 140, { s: 0.5, rd: 150 })) first = false; continue; } tree(pick(TRE), x, z, { rd: 120, s: sr(0.68, 0.86) }); if (R() < 0.35) tree(pick(TRE), x + sr(-70, 70), z + sr(-50, 50), { rd: 120, s: sr(0.6, 0.75) }); }
      for (let i = 0; i < 4; i++) { const a = sr(0, TAU), r = v.r * sr(0.45, 0.7); tree(pick(['sw_cau', 'sw_chuoi', 'sw_cau', 'dua1', 'chuoi1']), v.x + Math.cos(a) * r, v.z + Math.sin(a) * r * 0.85, { rd: 100, s: sr(0.65, 0.8) }); }
      if (v.chai) for (let i = 0; i < 3; i++) tree(pick(['dua1', 'dua2', 'lieu']), v.x + sr(400, 650), v.z + sr(-400, 400), { s: sr(0.6, 0.8) });
    }
    tree('da', QUAN.x - 300, QUAN.z - 160, { s: 0.55, rd: 100 });
    // hàng cây dọc hai lối vòng (so le, thưa) — tạo trục cho mắt, không rải lung tung
    for (const [inner, outer, bias, step, keys, sc] of [[RM, RO, 0.5, 520, ['caynho', 'hoe', 'caynho', 'phuong'], [0.6, 0.72]], [RI, RM, 0.42, 430, ['sw_cau', 'sw_cau', 'dao'], [0.66, 0.78]]]) {
      let side = 1;
      for (let a = -Math.PI; a < Math.PI;) { const r = laneR(inner, outer, bias, a), q = polar(a, r + side * 165); if (gateArc(outer, a) > outer.gap + 480 && gateArc(inner, a) > inner.gap + 480) tree(pick(keys), q.x, q.z, { rd: 110, s: sr(sc[0], sc[1]) }); side = -side; a += step / r; }
    }
    // chương 2.5: dãy ngẫu nhiên riêng cho phần thêm mới (không xáo bố cục cây cối, đồ vật đã có phía sau)
    const R5 = HK.seeded(925), s5 = (a, b) => a + R5() * (b - a), p5 = a => a[(R5() * a.length) | 0];
    // vài khóm cỏ trên mái thân thành cho đỡ trơn
    for (const o of RINGS) for (const [a0, a1] of arcs(o, o.gap + 140)) {
      for (let a = a0; a < a1;) { const q = ringPt(o, a, 0), h = rampH(o, a), sx = -sr(0.45, 0.8); if (R() < 0.6) A(pick(['co1', 'co3', 'co4', 'sw_duongxi', 'co2']), q.x + q.nx * sx * o.w / 2, q.z + q.nz * sx * o.w / 2, { block: false, y: profY(sx) * h - 6, s: sr(0.7, 0.95), flip: R() < 0.5 }); a += sr(260, 460) * q.c / q.r; }
      // chương 2.5: thêm cỏ mái ngoài (mặt nhìn thấy ở nửa nam mỗi vòng) và giữa các khóm cũ
      for (let a = a0 + s5(0, 0.03); a < a1;) { const q = ringPt(o, a, 0), h = rampH(o, a), sx = (R5() < 0.65 ? 1 : -1) * s5(0.45, 0.82), d = wallD(o, a, sx); A(p5(['co1', 'co3', 'co4', 'sw_duongxi', 'co2', 'co3']), q.x + q.nx * d, q.z + q.nz * d, { block: false, y: profY(sx) * h - 6, s: s5(0.7, 0.95), flip: R5() < 0.5 }); a += s5(300, 560) * q.c / q.r; }
    }
    // lau sậy dọc bờ hào (thưa)
    for (const o of RINGS) for (const [a0, a1] of arcs(o, o.gap + 80)) {
      let a = a0;
      while (a < a1) { const q = ringPt(o, a, 0), side = R() < 0.6 ? 1 : -1, sx = o.mo + ex(o, a) + side * (o.mw / 2 - sr(-5, 25)); A(pick(['lau1', 'lau2', 'lau_nuoc', 'lau1']), q.x + q.nx * sx, q.z + q.nz * sx, { block: false, flip: R() < 0.5, s: sr(0.75, 1.0) }); a += sr(520, 950) * q.c / (q.r + o.mo); }
    }
    // chương 2.5: bờ hào không còn là nét kẻ: mảng bùn, cỏ bờ nước loang qua mép
    for (const o of RINGS) for (const [a0, a1] of arcs(o, o.gap + 60)) {
      for (let a = a0 + s5(0, 0.04); a < a1;) {
        const q = ringPt(o, a, 0), e = ex(o, a), side = R5() < 0.7 ? 1 : -1, sx = o.mo + e + side * (o.mw / 2 + s5(-15, 45)), x = q.x + q.nx * sx, z = q.z + q.nz * sx;
        if (pathD(x, z) > 130) A(p5(['dc_cosong', 'dc_bun2', 'dc_cosong', 'dc_colow', 'dc_bun']), x, z, { block: false, s: s5(0.55, 0.85), flip: R5() < 0.5 });
        a += s5(360, 680) * q.c / (q.r + o.mo);
      }
    }
    // ======== chương 2.6: LŨY TRE bọc các vòng thành; cỏ, lau, bụi, đá che các đường cắt cứng của tường ========
    // Ảnh cảnh vật đứng nghiêng ra sau ~52°, mái thành dốc ~66°: cây cao trồng trên mái QUAY VỀ camera sẽ lút vào thân thành.
    // Nên tre trồng (1) dưới chân trong, cách chân ≥ 115 (cao ~450 vẫn không chạm mái), (2) trên mái ngoài quay lưng camera (nửa bắc mỗi vòng).
    // Nhìn từ camera: nửa nam mỗi vòng thấy hào → mái ngoài → lũy cọc → ngọn tre sau lưng; nửa bắc thấy hàng tre trước chân → lũy cọc → tre trên mái sau.
    const bamOk = (x, z) => !CLEAR.some(c => hyp(x - c[0], z - c[1]) < c[2] * 0.85) && free(x, z) && !wd.blocked(x, z) && pathD(x, z) > 150 && !inField(x, z, 60) && !inWater(x, z, 80) && !inHM(x, z, 250) && Math.hypot(x - MC, z - MC) < PLAY_R;
    const BAM = ['tre5', 'tre2', 'tre5', 'tre3', 'tre2', 'tre5', 'tre4', 'tre1'], BS = { tre5: [0.44, 0.58], tre4: [0.5, 0.66], tre3: [0.58, 0.76], tre1: [0.62, 0.8], tre2: [0.75, 0.95] };   // khóm tre rậm (tre5, tre2) là chính
    const bamS = k => s5(BS[k][0], BS[k][1]);
    let nBam = 0;
    for (const o of RINGS) for (const [a0, a1] of arcs(o, o.gap + 330)) {
      for (let a = a0 + s5(0, 0.02); a < a1;) {   // (1) chân trong: hàng tre gần liền, đôi chỗ hai lớp
        const q = ringPt(o, a, 0), rf = Math.max(300, q.r - o.w / 2 - 150);
        if (R5() < 0.92) {
          const d = -(o.w / 2 * 1.08 + s5(115, 165)), x = q.x + q.nx * d + s5(-18, 18), z = q.z + q.nz * d + s5(-18, 18);
          if (bamOk(x, z)) {
            const k1 = p5(BAM); A(k1, x, z, { s: bamS(k1), flip: R5() < 0.5, rk: 0.8 }); nBam++;
            if (R5() < 0.55) { const d2 = d - s5(95, 140), x2 = q.x + q.nx * d2 + s5(-30, 30), z2 = q.z + q.nz * d2 + s5(-30, 30); if (bamOk(x2, z2)) { const k2 = p5(BAM); A(k2, x2, z2, { s: bamS(k2) * 0.9, flip: R5() < 0.5, rk: 0.8 }); nBam++; } }
          }
        }
        a += s5(80, 120) * q.c / rf;
      }
      for (let a = a0 + s5(0, 0.02); a < a1;) {   // (2) mái ngoài quay lưng camera (tránh ụ có lầu nỏ)
        const q = ringPt(o, a, 0);
        if (q.nz < -0.25 && ex(o, a) < 30 && R5() < 0.8) { const sx = s5(0.6, 0.86), h = rampH(o, a), d = wallD(o, a, sx); const k3 = p5(BAM); A(k3, q.x + q.nx * d, q.z + q.nz * d, { block: false, y: profY(sx) * h - 8, s: bamS(k3), flip: R5() < 0.5 }); nBam++; }
        a += s5(85, 130) * q.c / q.r;
      }
    }
    // (3) che đường cắt: chân ngoài (giáp hào), chân trong, hai mép đỉnh — cỏ, lau, bụi thấp, đá rêu; tránh lối cổng
    const FOOT_O = ['lau1', 'co2', 'lau2', 'reu_dan', 'co2', 'lau1', 'co3', 'lau2', 'reu_dan', 'co4', 'co2'];   // cỏ lá dài, lau, đá rêu có dương xỉ
    const FOOT_I = ['co2', 'reu_dan', 'bui4', 'co2', 'sw_duongxi', 'co3', 'reu_dan', 'co2', 'bui5', 'co4'];
    const RIM = ['co3', 'co4', 'co2', 'reu_dan', 'co3', 'sw_duongxi', 'co4'];
    for (const o of RINGS) for (const [a0, a1] of arcs(o, o.gap + 70)) {
      for (let a = a0 + s5(0, 0.01); a < a1;) {
        const q = ringPt(o, a, 0), h = rampH(o, a), e = ex(o, a);
        for (let m = R5() < 0.3 ? 2 : 1; m > 0; m--) { const d = o.w / 2 * 1.06 + e + s5(-8, 14), t = s5(-30, 30); A(p5(FOOT_O), q.x + q.nx * d - q.nz * t, q.z + q.nz * d + q.nx * t, { block: false, s: s5(0.65, 1.0), flip: R5() < 0.5 }); }
        if (R5() < 0.22) { const d = o.w / 2 * 1.05 + e + s5(-4, 10); A('da_reu', q.x + q.nx * d, q.z + q.nz * d, { block: false, s: s5(0.42, 0.68), flip: R5() < 0.5 }); }
        if (R5() < 0.85) { const d = -(o.w / 2 * 1.07 + s5(-6, 34)), x = q.x + q.nx * d, z = q.z + q.nz * d; if (pathD(x, z) > 90 && free(x, z)) A(p5(FOOT_I), x, z, { block: false, s: s5(0.7, 1.0), flip: R5() < 0.5 }); }
        if (R5() < 0.13) { const d = -(o.w / 2 * 1.06 + s5(0, 24)), x = q.x + q.nx * d, z = q.z + q.nz * d; if (pathD(x, z) > 90 && free(x, z)) A('da_reu', x, z, { block: false, s: s5(0.45, 0.72), flip: R5() < 0.5 }); }
        for (const sg of [-1, 1]) if (R5() < (sg * q.nz > 0 ? 0.75 : 0.3)) { const sx = sg * s5(0.36, 0.46), d = wallD(o, a, sx); A(p5(RIM), q.x + q.nx * d, q.z + q.nz * d, { block: false, y: profY(sx) * h - 5, s: s5(0.62, 0.88), flip: R5() < 0.5 }); }
        a += s5(60, 175) * q.c / q.r;
      }
    }
    // (4) hai đầu tường bên cổng (chỗ thân thành thoải xuống): đá rêu, bụi thấp, cỏ ôm lấy, chừa trống lối đi và lầu cổng
    for (const o of RINGS) for (const g of o.gates) for (const sd of [-1, 1]) for (let k = 0; k < 8; k++) {
      const arcD = o.gap + s5(26, 150), a = g.a + sd * arcD / g.k, q = ringPt(o, a, 0), sx = s5(-1.12, 1.12), h = rampH(o, a), d = wallD(o, a, sx), x = q.x + q.nx * d, z = q.z + q.nz * d;
      if (inWater(x, z, 15)) continue;
      const key = k < 2 ? 'da_reu' : p5(['reu_dan', 'co2', 'bui4', 'co2', 'reu_dan', 'sw_duongxi']);
      A(key, x, z, { block: false, y: Math.abs(sx) < 1.06 ? profY(sx) * h - 5 : 0, s: key === 'da_reu' ? s5(0.5, 0.82) : s5(0.7, 1.0), flip: R5() < 0.5 });
    }
    WD.bamboo = nBam;
    // rừng Phong Khê (bắc): các lùm cây quanh bãi trống, giữa rừng thoáng để đánh quái
    const FOR_K = ['xanh1', 'xanh2', 'xanh3', 'bang', 'hoe', 'sw_cayto', 'caynho', 'xanh3'];
    for (const [dx, dz, n] of [[-2350, -150, 7], [-1700, 600, 6], [-1500, -520, 7], [-700, -650, 8], [-400, 380, 5], [350, 700, 6], [700, -500, 8], [1400, 300, 6], [1900, -400, 7], [2400, 150, 6], [-100, -60, 3], [1000, 820, 4]]) grove(FOREST.x + dx, FOREST.z + dz, n, 320, FOR_K, { s: sr(0.68, 0.9) });
    for (let i = 0, n = 0; i < 300 && n < 26; i++) { const a = sr(0, TAU), r = Math.sqrt(R()) * 0.95, x = FOREST.x + Math.cos(a) * r * FOREST.rx, z = FOREST.z + Math.sin(a) * r * FOREST.rz; if (tree(pick(FOR_K), x, z, { rd: 140, s: sr(0.7, 0.9) })) n++; }
    for (let i = 0; i < 14; i++) { const a = sr(0, TAU), r = Math.sqrt(R()), x = FOREST.x + Math.cos(a) * r * FOREST.rx, z = FOREST.z + Math.sin(a) * r * FOREST.rz; tree(pick(['goday', 'da_reu', 'goc_cay']), x, z, { rd: 100 }); }
    // trong thành: vài lùm cây ăn quả / bóng mát gần nhà, không rải khắp
    const FRUIT = ['sw_cau', 'dao', 'sw_chuoi', 'chuoi1', 'sw_cau', 'caynho', 'dua1'];
    for (let i = 0, made = 0; i < 300 && made < 12; i++) {
      const a = sr(-Math.PI, Math.PI), r0 = radAt(RM, a, outerOf(RM, a) + 180), r1 = radAt(RO, a, -RO.w / 2 - 200), p = polar(a, sr(r0, r1));
      if (Math.hypot(p.x - MARKET.x, p.z - MARKET.z) < 800 || inLake(p.x, p.z, 500)) continue;
      if (grove(p.x, p.z, 3, 170, FRUIT, { s: sr(0.72, 0.9) })) made++;
    }
    for (let i = 0, made = 0; i < 200 && made < 6; i++) {
      const a = sr(-Math.PI, Math.PI), r0 = radAt(RI, a, outerOf(RI) + 160), r1 = radAt(RM, a, -RM.w / 2 - 160), p = polar(a, sr(r0, r1));
      if (Math.hypot(p.x - LAUNO.x, p.z - LAUNO.z) < 700) continue;
      if (grove(p.x, p.z, 2, 140, ['dao', 'sw_cau', 'gao', 'caynho', 'phuong'], { s: sr(0.7, 0.85) })) made++;
    }
    // quanh Đầm Cả: liễu, sen, súng, lau
    for (let i = 0; i < 5; i++) { const a = -Math.PI * 0.95 + i / 4 * Math.PI * 0.9 + sr(-0.1, 0.1), r = lakeR(a) + sr(220, 330); tree(pick(['lieu', 'lieu', 'sw_cau']), LAKE.x + Math.cos(a) * r, LAKE.z + Math.sin(a) * r, { s: sr(0.5, 0.6), rd: 100 }); }
    for (let i = 0; i < 16; i++) { const a = sr(0, TAU), r = lakeR(a) + sr(-90, 30); A(pick(['lau1', 'lau2', 'lau_nuoc']), LAKE.x + Math.cos(a) * r, LAKE.z + Math.sin(a) * r, { block: false, flip: R() < 0.5, s: sr(0.8, 1.0) }); }
    for (let i = 0; i < (low ? 16 : 26); i++) { const a = sr(0, TAU), r = Math.sqrt(R()) * (lakeR(a) - 120); A(pick(['sen', 'sen', 'sung']), LAKE.x + Math.cos(a) * r, LAKE.z + Math.sin(a) * r, { block: false, s: sr(0.9, 1.25), flip: R() < 0.5 }); }
    for (let i = 0; i < 8; i++) { const a = sr(0, TAU), r = Math.sqrt(R()) * (lakeR(a) - 100); A('beo', LAKE.x + Math.cos(a) * r, LAKE.z + Math.sin(a) * r, { block: false, s: sr(0.9, 1.3), flip: R() < 0.5 }); }
    for (let i = 0; i < 9; i++) { const a = Math.PI + i / 8 * Math.PI, r = HM.r - sr(30, 90); A(pick(['sen', 'sung', 'sen']), HM.x + Math.cos(a) * r * 0.8, HM.z - Math.sin(a) * r * 0.7, { block: false, s: sr(0.8, 1.1) }); }
    // bờ sông Hoàng Giang: dừa, liễu thưa bên này; bờ bên kia rặng cây
    for (let z = 1500; z < 16500; z += sr(800, 1300)) { const x = riverX(z) - RIVER_W - sr(160, 360), kk = pick(['lieu', 'dua1', 'dua2', 'co', 'dua1']); if (Math.abs(z - WHARF.z) > 500) tree(kk, x, z, kk === 'lieu' ? { s: sr(0.55, 0.65) } : { s: sr(0.8, 1.0) }); if (R() < 0.6) A(pick(['lau1', 'lau2', 'lau_nuoc']), riverX(z) - RIVER_W - sr(-20, 60), z + sr(-100, 100), { block: false }); }
    for (let z = 1500; z < 16500; z += sr(420, 700)) tree(pick(['xanh1', 'xanh2', 'tre4', 'dua2', 'sw_cayto']), riverX(z) + RIVER_W + sr(220, 600), z, { s: sr(0.75, 0.95) });
    for (let z = 1800; z < 16200; z += sr(700, 1200)) A(pick(['da_nuoc', 'da_suoi']), riverX(z) + sr(-RIVER_W + 30, RIVER_W - 30), z, { block: false });
    // bãi lau tây nam
    for (let i = 0; i < (low ? 80 : 120); i++) { const a = sr(0, TAU), r = Math.sqrt(R()) * REEDS_R, x = REEDS.x + Math.cos(a) * r, z = REEDS.z + Math.sin(a) * r * 0.85; if (pathD(x, z) > 90 && !wd.blocked(x, z)) A(pick(['lau1', 'lau2', 'lau_nuoc', 'lau2', 'co1']), x, z, { block: false, s: sr(0.85, 1.2), flip: R() < 0.5 }); }
    grove(REEDS.x - 700, REEDS.z - 500, 3, 200, ['lieu', 'caynho'], { s: sr(0.55, 0.7) }); grove(REEDS.x + 800, REEDS.z + 300, 2, 160, ['lieu', 'sw_cay4'], { s: sr(0.55, 0.7) });
    // quanh trại: vài cây lớn che trại
    grove(CAMP.x - 300, CAMP.z - CAMP_R - 350, 3, 220, ['xanh1', 'bang', 'hoe']); grove(CAMP.x + 200, CAMP.z + CAMP_R + 380, 3, 220, ['xanh2', 'caynho', 'hoe']);
    // bờ ruộng: một hai cây gạo, dừa
    for (const f of FIELDS) for (let i = 0; i < 3; i++) { const side = i % 4, x = side < 2 ? sr(f.x0, f.x1) : side === 2 ? f.x0 - 150 : f.x1 + 150, z = side === 0 ? f.z0 - 150 : side === 1 ? f.z1 + 150 : sr(f.z0, f.z1); tree(pick(['gao', 'dua1', 'phuong', 'sw_cau']), x, z, { s: sr(0.75, 0.9) }); }
    for (const f of FIELDS) for (let i = 0; i < 5; i++) A('bolua', sr(f.x0 + 60, f.x1 - 60), (R() < 0.5 ? f.z0 : f.z1) + sr(-30, 30), { block: false, flip: R() < 0.5 });
    // rìa bản đồ: rừng viền ngoài vùng chơi (khung cảnh), không lấn vào trong
    for (let i = 0, n = 0; i < 4000 && n < (low ? 220 : 340); i++) {
      const a = sr(0, TAU), r = PLAY_R + sr(-60, 480), x = MC + Math.cos(a) * r, z = MC + Math.sin(a) * r;
      if (tree(pick(['xanh1', 'xanh2', 'xanh3', 'bang', 'hoe', 'tre5', 'caynho', 'sw_cayto']), x, z, { rd: 160, s: sr(0.8, 1.0) })) n++;
    }
    // ngoài thành: vài lùm cây nhỏ trên bãi cỏ
    for (const [x, z, n] of [[3200, 3300, 5], [5400, 2600, 4], [12300, 2700, 4], [14600, 3700, 4], [1900, 6300, 4], [2200, 11700, 3], [3300, 14800, 5], [5800, 16000, 4], [13300, 15400, 4], [14700, 14200, 3], [12800, 9600, 3], [4700, 9600, 3], [6100, 14900, 3], [9000, 16700, 3], [11700, 6500, 3], [5600, 6000, 3]]) grove(x, z, n, 240, ['xanh2', 'gao', 'hoe', 'caynho', 'bang', 'xanh1']);
    for (let i = 0, n = 0; i < 400 && n < 24; i++) { const a = sr(0, TAU), r = sr(5400, PLAY_R - 500), x = MC + Math.cos(a) * r, z = MC + Math.sin(a) * r; if (inForest(x, z, 200) || Math.hypot(x - CAMP.x, z - CAMP.z) < CAMP_R + 300 || Math.hypot(x - REEDS.x, z - REEDS.z) < REEDS_R + 200 || VIL.some(v => Math.hypot(x - v.x, z - v.z) < v.r + 520)) continue; if (tree(pick(['xanh2', 'gao', 'hoe', 'caynho', 'bang', 'sw_cayto']), x, z, { rd: 150, s: sr(0.72, 0.92) })) n++; }
    // bụi, cỏ hoa (đi xuyên được) — thưa
    const BUSH = ['bui1', 'bui2', 'bui3', 'bui4', 'bui5'];
    const GRASS = ['co1', 'co2', 'co3', 'co4', 'co1', 'co3', 'sw_duongxi', 'hoacuc'];
    const grassOk = (x, z, rd) => Math.hypot(x - MC, z - MC) < PLAY_R - 60 && !inField(x, z, 30) && !inWater(x, z, 30) && pathD(x, z) > (rd || 70) && !wd.blocked(x, z) && free(x, z) && !inRamp(x, z, 40);
    for (let i = 0, n = 0; i < 9000 && n < (low ? 130 : 230); i++) { const x = sr(600, W - 600), z = sr(600, H - 600); if (!grassOk(x, z)) continue; A(R() < 0.12 ? pick(BUSH) : pick(GRASS), x, z, { block: false, s: sr(0.75, 1.0), flip: R() < 0.5 }); n++; }
    for (const [ax0, az0, bx, bz] of segs0) {
      const L = Math.hypot(bx - ax0, bz - az0); if (L < 1) continue; const nx = -(bz - az0) / L, nz = (bx - ax0) / L;
      for (let t = 0; t < L; t += sr(1000, 1600)) { const sd = R() < 0.5 ? -1 : 1, off = sr(110, 170), x = ax0 + (bx - ax0) * t / L + nx * off * sd, z = az0 + (bz - az0) * t / L + nz * off * sd; if (grassOk(x, z, 90)) A(pick(GRASS), x, z, { block: false, s: sr(0.75, 1.0), flip: R() < 0.5 }); }
    }

    // ======================= MẢNG NỀN MỀM =======================
    const D = (k, x, z, s) => A(k, x, z, { block: false, s: s || sr(0.8, 1.25), flip: R() < 0.5 });
    const dOk = (x, z) => Math.hypot(x - MC, z - MC) < PLAY_R + 200 && !inField(x, z, -20) && !inWater(x, z, 40) && !inRamp(x, z, 20);
    for (const [ax0, az0, bx, bz] of segs0) {
      const L = Math.hypot(bx - ax0, bz - az0); if (L < 1) continue; const nx = -(bz - az0) / L, nz = (bx - ax0) / L;
      for (let t = 0; t < L; t += sr(480, 820)) {
        const sd = R() < 0.5 ? -1 : 1, off = sr(88, 140), x = ax0 + (bx - ax0) * t / L + nx * off * sd, z = az0 + (bz - az0) * t / L + nz * off * sd;
        if (dOk(x, z)) D(pick(['dc_ven', 'dc_soi2', 'dc_dasoi', 'dc_ven', 'dc_comanh']), x, z, sr(0.7, 1.05));
      }
    }
    const DG = ['dc_co', 'dc_coluc', 'dc_thamco', 'dc_coxanh', 'dc_cothua', 'dc_comanh', 'dc_colow', 'dc_coluc'];   // chỉ mảng cỏ dịu, bỏ các vệt vàng/xám tròn
    for (let i = 0, n = 0; i < 9000 && n < (low ? 70 : 110); i++) { const x = sr(500, W - 500), z = sr(500, H - 500); if (!dOk(x, z) || pathD(x, z) < 230) continue; D(pick(DG), x, z, sr(0.8, 1.2)); n++; }
    for (let i = 0; i < (low ? 30 : 60); i++) { const a = sr(0, TAU), r = Math.sqrt(R()), x = FOREST.x + Math.cos(a) * r * FOREST.rx, z = FOREST.z + Math.sin(a) * r * FOREST.rz; if (dOk(x, z)) D(pick(['dc_re', 'dc_la', 'dc_ugo', 'dc_dak', 'dc_coda', 'dc_coda2']), x, z); }
    for (let i = 0; i < 26; i++) { const a = sr(0, TAU), r = lakeR(a) + sr(40, 220); D(pick(['dc_cosong', 'dc_bun', 'dc_cosong', 'dc_bun', 'dc_colow']), LAKE.x + Math.cos(a) * r, LAKE.z + Math.sin(a) * r); }
    for (let z = 1200; z < 16500; z += sr(500, 900)) { const x = riverX(z) - RIVER_W - sr(30, 200); D(pick(['dc_cosong', 'dc_bun', 'dc_bun2', 'dc_cosong']), x, z); }
    for (let i = 0; i < (low ? 18 : 34); i++) { const a = sr(0, TAU), r = sr(0, CAMP_R), x = CAMP.x + Math.cos(a) * r, z = CAMP.z + Math.sin(a) * r; if (dOk(x, z)) D(pick(['dc_dat', 'dc_datda', 'dc_soi2', 'dc_bun2']), x, z); }
    for (let i = 0; i < 16; i++) { const a = sr(0, TAU), r = sr(150, 700), x = CC.x + Math.cos(a) * r, z = CC.z + Math.sin(a) * r * 0.75; if (dOk(x, z) && !inHM(x, z, 60)) D(pick(['dc_xam', 'dc_dak', 'dc_soi']), x, z); }
    for (let i = 0; i < (low ? 16 : 30); i++) { const a = sr(0, TAU), r = Math.sqrt(R()) * REEDS_R, x = REEDS.x + Math.cos(a) * r, z = REEDS.z + Math.sin(a) * r; if (dOk(x, z)) D(pick(['dc_bun', 'dc_cosong', 'dc_cosong', 'dc_colow']), x, z); }
    for (const f of FIELDS) for (let i = 0; i < 6; i++) { const side = i % 4, x = side < 2 ? sr(f.x0, f.x1) : side === 2 ? f.x0 - 70 : f.x1 + 70, z = side === 0 ? f.z0 - 70 : side === 1 ? f.z1 + 70 : sr(f.z0, f.z1); D(pick(['dc_ruong', 'dc_ruong', 'dc_dat']), x, z); }

    { const t0 = performance.now(); paint(); WD.paintMs = Math.round(performance.now() - t0); }
    maskA.needsUpdate = true; maskB.needsUpdate = true;
    // chương 2.5: cảnh vật sát nước (lau, sen, liễu, thuyền, lầu cổng bên hào…) soi bóng xuống mặt nước; không tính đồ đặt trên thân thành
    SP.refl = low ? null : { y: WATER_Y * K, glsl: WATER_GL, uniforms: { tWM: { value: maskB }, uWS: { value: 1 / (W * K) } }, near: (x, z) => inWater(x / K, z / K, 230) && !inRamp(x / K, z / K, 20) };
    SP.build(scene0, { low });

    // ---- người làm việc ----
    bill(scene0, 'buffalo', 6900, 14500); bill(scene0, 'buffalo', 9400, 14700); bill(scene0, 'buffalo', 12100, 14400); wd.blockCircle(6900, 14500, 70); wd.blockCircle(9400, 14700, 70); wd.blockCircle(12100, 14400, 70);
    bill(scene0, 'pounder', MARKET.x + 300, MARKET.z - 420); bill(scene0, 'pounder', ARMORY.x - 120, ARMORY.z + 360);
    bill(scene0, 'washer', LAKE.x + lakeR(-1.2) * Math.cos(-1.2) * 1.02, LAKE.z + lakeR(-1.2) * Math.sin(-1.2) - 30); bill(scene0, 'washer', WHARF.x + 40, WHARF.z + 40);
    bill(scene0, 'cook', MARKET.x - 60, MARKET.z + 30);
    // ánh lửa trại Hắc Vân (đốm sáng cộng màu, chập chờn)
    {
      const fm = new THREE.SpriteMaterial({ map: HK.art.glow(), color: 0xff8a30, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.75 });
      fireGlow = new THREE.Sprite(fm); fireGlow.position.set(CAMP.x * K, 90, CAMP.z * K); fireGlow.scale.set(520, 520, 1); fireGlow.renderOrder = 6; scene0.add(fireGlow);
    }

    // ======================= CHƯƠNG 2.7: SINH KHÍ =======================
    // người làm việc thêm, lính gác trên mặt thành, đuốc ban đêm, khói bếp, chim bay; âm thanh gió tre / chim / dế chạy trong update()
    LIFE = { sentries: [], torch: null, smoke: [], birds: null, t: 0, st: 0 }; WD.life = LIFE;
    {
      const R7 = HK.seeded(2707), r7 = (a, b) => a + R7() * (b - a);
      const spot = (x, z, rad, ok) => { for (let t = 0; t < 40; t++) { const a = R7() * TAU, d = t ? R7() * rad : 0, px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d; if (!wd.blocked(px, pz) && !inWater(px, pz, 25) && pathD(px, pz) > 60 && (!ok || ok(px, pz))) return [px, pz]; } return null; };
      // (1) người giặt bên bờ ngoài hào và bờ sông, giã gạo, nấu ăn trong xóm, trâu gặm cỏ bên sông
      for (const [o, a] of [[RO, 0.62], [RO, 2.45], [RO, -2.55], [RM, 1.25], [RM, -0.35]]) { const e = ex(o, a), q = ringPt(o, a, o.mo + e + o.mw / 2 + 55), p = spot(q.x, q.z, 60); if (p) bill(scene0, 'washer', p[0], p[1]); }
      for (const z of [6300, 11900]) { const p = spot(riverX(z) - RIVER_W - 60, z, 50); if (p) bill(scene0, 'washer', p[0], p[1]); }
      const hs = houses.filter(h => h.P && !['lau_no', 'dinh_lang', 'giang_vo_duong', 'nha_kho_dai', 'nha_kho_2t'].includes(h.it.key));
      const front = h => { const F = h.P.slice().sort((p, q) => q[1] - p[1])[0]; return [F[0], F[1] + 110]; };
      for (let i = 0; i < Math.min(hs.length, 7); i++) { const h = hs[Math.floor(i * hs.length / 7)], [fx, fz] = front(h), p = spot(fx + r7(-80, 80), fz, 90); if (p) bill(scene0, i % 2 ? 'cook' : 'pounder', p[0], p[1]); }
      for (const z of [3900, 14200]) { const p = spot(riverX(z) - RIVER_W - 380, z, 120, (x, zz) => !inForest(x, zz, 100)); if (p) { bill(scene0, 'buffalo', p[0], p[1]); wd.blockCircle(p[0], p[1], 70); } }
      { const p = spot(REEDS.x + 500, REEDS.z - 200, 200); if (p) { bill(scene0, 'buffalo', p[0], p[1]); wd.blockCircle(p[0], p[1], 70); } }
      // (2) lính gác trên mặt thành (mẫu .glb): hai bên mỗi cổng, cạnh lầu nỏ trên ụ — chỉ dựng / hiện khi camera tới gần cho nhẹ máy
      if (HK.GLB) {
        const SB = ['glb/linhgac', 'glb/linhgac~h200', 'glb/linhgac~h120', 'glb/linhgac~h30'];
        const add = (o, a, sx, face) => { const w = onWall(o, a, sx); LIFE.sentries.push({ x: w.x * K, z: w.z * K, y: w.y * K - 3, face: face != null ? face : Math.atan2(w.q.nx, w.q.nz), body: SB[LIFE.sentries.length % SB.length], m: null, busy: false }); };
        // chỉ ở nửa tường mà lũy cọc nằm phía sau lưng lính (mặt ngoài quay lưng camera) — nửa kia lũy cọc cao hơn người, che mất
        const side = (q, sd) => Math.atan2(q.nx, q.nz) + sd * 0.95;   // nhìn chếch ra ngoài, camera thấy ba phần tư người
        for (const [o, step] of [[RO, 1500], [RM, 1250], [RI, 900]]) for (const [a0, a1] of arcs(o, o.gap + 260)) for (let a = a0 + r7(0.02, 0.08); a < a1;) { const q = ringPt(o, a, 0); if (q.nz < -0.2 && ex(o, a) < 20) add(o, a, -0.06, side(q, R7() < 0.5 ? -1 : 1)); a += r7(step * 0.8, step * 1.2) * q.c / q.r; }
        for (const o of [RO, RM]) for (const b of o.bast || []) { const q = ringPt(o, b, 0); if (q.nz > -0.15) continue; const w = ringPt(o, b + 140 / q.r, 0.05 * o.w / 2 + ex(o, b) * 0.4), y = profY(0.05) * rampH(o, b); LIFE.sentries.push({ x: w.x * K, z: w.z * K, y: y * K - 3, face: side(q, 1), body: SB[LIFE.sentries.length % SB.length], m: null, busy: false }); }
      }
      // (3) đuốc trên đầu lũy cọc + chậu lửa hai bên mỗi cổng: một lớp điểm sáng cộng màu, chỉ cháy khi trời tối, chập chờn từng ngọn
      { const P3 = [], SZ = [], PH = [];
        for (const o of RINGS) for (const [a0, a1] of arcs(o, o.gap + 140)) for (let a = a0 + r7(0, 0.02); a < a1;) { const q = ringPt(o, a, 0), d = 0.31 * o.w / 2 + ex(o, a), y = profY(0.31) * rampH(o, a) - 14 + 182; P3.push((q.x + q.nx * d) * K, y * K, (q.z + q.nz * d) * K); SZ.push(r7(135, 165)); PH.push(R7()); a += r7(330, 420) * q.c / (q.r + d); }
        // mọi cột đèn sẵn có (đèn lồng lối vào đền, đèn tranh đầu ngõ, đèn chợ, đèn đá, đèn lồng cổng) cũng thắp: điểm sáng ở đầu đèn
        const LAMP = { den_long: 0.8, den_tranh: 0.86, cho_den: 0.72, den_da: 0.78, den_da2: 0.72 };
        const cp = Math.cos(SP.pitch), sp = Math.sin(SP.pitch);   // ảnh đứng nghiêng theo góc camera: điểm trên ảnh cao Hh nằm ở (y = Hh·cos, z − Hh·sin)
        for (const it of ITEMS) { const f = LAMP[it.key]; if (!f) continue; const Hh = it.e.h * it.s * K * (f - it.e.ay); P3.push(it.x * K + (it.key === 'den_tranh' ? (it.flip ? -1 : 1) * it.e.w * it.s * K * 0.28 : 0), Hh * cp + 4, it.z * K - Hh * sp); SZ.push(it.key === 'den_long' ? 210 : 170); PH.push(R7()); }
        const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(P3, 3)); gg.setAttribute('aS', new THREE.Float32BufferAttribute(SZ, 1)); gg.setAttribute('aP', new THREE.Float32BufferAttribute(PH, 1));
        const tm = new THREE.ShaderMaterial({ uniforms: { uT: U.uT, uN: { value: 0 }, uScale: { value: 500 }, map: { value: HK.art.glow() } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
          vertexShader: 'attribute float aS, aP; uniform float uT, uN, uScale; varying float vF; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); float f = 0.8 + 0.12 * sin(uT * 0.011 + aP * 6.3) + 0.08 * sin(uT * 0.033 + aP * 17.0); vF = f * uN; gl_PointSize = uN < 0.01 ? 0.0 : aS * f * uScale / -mv.z; gl_Position = projectionMatrix * mv; }',
          fragmentShader: 'uniform sampler2D map; varying float vF; void main(){ vec4 c = texture2D(map, gl_PointCoord); float k = c.a * vF; if (k < 0.004) discard; vec3 col = mix(vec3(1.0, 0.42, 0.1), vec3(1.0, 0.86, 0.55), c.a * c.a); gl_FragColor = vec4(col * k, 1.0); }' });
        const pts = new THREE.Points(gg, tm); pts.frustumCulled = false; pts.renderOrder = 6; scene0.add(pts); LIFE.torch = tm; LIFE.nTorch = SZ.length; }
      // (4) khói bếp: vài mái nhà trong xóm (nhả khói khi camera ở gần)
      for (let i = 0; i < Math.min(hs.length, 10); i++) { const h = hs[Math.floor((i + 0.5) * hs.length / 10)], cx = h.P.reduce((a, p) => a + p[0], 0) / 4, cz = h.P.reduce((a, p) => a + p[1], 0) / 4; LIFE.smoke.push({ x: cx * K, z: cz * K, t: R7() * 3000 }); }
      // (5) đàn chim bay ngang trời (ban ngày): nét chữ V vẽ sẵn, vỗ cánh bằng đổi khung
      { const c = document.createElement('canvas'); c.width = 128; c.height = 32; const g = c.getContext('2d'); g.strokeStyle = 'rgba(30,26,22,0.85)'; g.lineWidth = 2.2; g.lineCap = 'round';
        for (let f = 0; f < 4; f++) { const ox = f * 32 + 16, up = [9, 4, -2, 4][f]; g.beginPath(); g.moveTo(ox - 11, 16 - up); g.quadraticCurveTo(ox - 5, 14 - up * 0.3, ox, 17); g.quadraticCurveTo(ox + 5, 14 - up * 0.3, ox + 11, 16 - up); g.stroke(); }
        const tex = new THREE.CanvasTexture(c); const flock = []; for (let i = 0; i < 7; i++) { const m = new THREE.SpriteMaterial({ map: tex.clone(), transparent: true, depthWrite: false, fog: false }); m.map.needsUpdate = true; m.map.repeat.set(0.25, 1); const sp = new THREE.Sprite(m); sp.scale.set(54, 14, 1); sp.renderOrder = 8; sp.visible = false; scene0.add(sp); flock.push({ sp, dx: r7(-160, 160), dz: r7(-90, 90), ph: R7() * 4 }); }
        LIFE.birds = { flock, x: 0, z: 0, vx: 0, vz: 0, t: 6000, on: false }; }
    }
    // ---- vật cản rìa ----
    wd.blockFn((x, z) => Math.hypot(x - MC, z - MC) > PLAY_R - 120 || x < 250 || z < 250 || x > W - 250 || z > H - 250);

    const campRing = (x, z) => { const d = Math.hypot(x - CAMP.x, z - CAMP.z); return d > 330 && d < CAMP_R + 80; };
    const REG = [
      { id: 'rung', name: 'Rừng Phong Khê', test: (x, z) => inForest(x, z) && z > 1400, circle: [FOREST.x, FOREST.z, FOREST.rx], count: 20, mobs: [['thichkhach', 10]], lv: [10, 13] },
      { id: 'trai', name: 'Trại Hắc Vân', test: campRing, circle: [CAMP.x, CAMP.z, CAMP_R], count: 13, mobs: [['daothu', 7], ['thichkhach', 3]], lv: [13, 16] },
      { id: 'sao', name: 'Bên đống lửa', test: (x, z) => Math.hypot(x - CAMP.x, z - CAMP.z) < 300, circle: [CAMP.x + 150, CAMP.z + 40, 220], count: 1, mobs: [['tasu', 1]], lv: [17, 17] },
      { id: 'lau', name: 'Bãi Lau Tây Nam', test: (x, z) => Math.hypot(x - REEDS.x, (z - REEDS.z) / 0.85) < REEDS_R, circle: [REEDS.x, REEDS.z, REEDS_R], count: 14, mobs: [['soihoang', 6], ['gaungua', 4], ['hoxam', 1]], lv: [13, 17] }
    ];
    WD.regions = REG.map(r => Object.assign({}, r, { test: (x, z) => r.test(x / K, z / K), circle: [r.circle[0] * K, r.circle[1] * K, r.circle[2] * K] }));
    const gE = P(RO, OE, outerOf(RO) + 110);
    WD.npcs = [
      { id: 'lainuoc', name: 'Ông Lái Đò Hoàng Giang', x: WHARF.x - 120, z: WHARF.z + 120, face: -Math.PI * 0.5, body: 'npc/vn_nonla', q: 1,
        travel: { map: 'vanlang', entry: 'ben', need: 'q7', ask: 'Về làng Văn Lang?', sub: 'Ông lái đò chèo ngược sông Cái, đưa bạn về bến đò làng Văn Lang.', yes: 'Lên đò', lines: [['Ông Lái Đò Hoàng Giang', 'Về Văn Lang hả? Ngồi vững nhé.']] } },
      { id: 'linhgac', name: 'Lính Gác Cổng', x: gE.x + 40, z: gE.z + 230, face: -Math.PI * 0.6, body: 'npc/vn_linh', q: 1 },
      { id: 'caolo', name: 'Tướng Cao Lỗ', x: NOOTHAN.x - 250, z: NOOTHAN.z + 60, face: Math.PI * 0.75, body: 'npc/vn_lactuong', q: 1 },
      { id: 'anduong', name: 'An Dương Vương', x: TEMPLE.x, z: TEMPLE.z + 420, face: 0, body: 'npc/vn_vuahung', q: 1 },
      { id: 'thoren', name: 'Thợ Rèn Nỏ', x: FORGE.x - 80, z: FORGE.z + 260, face: 0.3, body: 'npc/vn_aulac_nam' },
      { id: 'bahang', name: 'Bà Bán Chè', x: MARKET.x - 140, z: MARKET.z + 60, face: -0.5, body: 'npc/vn_banuoc' },
      { id: 'thuybinh', name: 'Thủy Binh Đầm Cả', x: TKQ.x + 200, z: TKQ.z + 60, face: 2.4, body: 'npc/vn_linh' },
      { id: 'laonong', name: 'Lão Nông', x: 7950 - 150, z: 13650, face: -0.4, body: 'npc/vn_dongson_nam' }
    ].map(KX);
    WD.objs = [
      { id: 'noothan', name: 'Giá Nỏ Thần', x: NOOTHAN.x, z: NOOTHAN.z, h: 210 },
      { id: 'tuongkq', name: 'Tượng Thần Kim Quy', x: TKQ.x, z: TKQ.z + 80, h: 200 },
      { id: 'giengngoc', name: 'Giếng Ngọc', x: WELL.x, z: WELL.z + 60, h: 200 }
    ].map(KX);
    const gN = P(RO, ON, -(RO.w / 2 + 200)), gW = P(RO, OW, -(RO.w / 2 + 200)), gS = P(RO, OS, -(RO.w / 2 + 200)), gM = P(RM, 0, -(RM.w / 2 + 180)), gI = P(RI, 0, outerOf(RI) + 130);
    WD.folk = [
      { body: 'npc/vn_linh', x: SPAWN.x + 60, z: SPAWN.z - 240, face: 1.4 },
      { body: 'npc/vn_linh', x: gN.x + 220, z: gN.z + 60, face: 0.1 }, { body: 'npc/vn_linh', x: gW.x + 40, z: gW.z + 240, face: 1.6 },
      { body: 'npc/vn_linh', x: gS.x - 230, z: gS.z - 40, face: 3.0 }, { body: 'npc/vn_linh', x: gM.x - 200, z: gM.z + 120, face: 2.2 },
      { body: 'npc/vn_linh', x: gI.x - 230, z: gI.z, face: 3.1 }, { body: 'npc/vn_linh', x: gI.x + 230, z: gI.z, face: 3.1 },
      { body: 'npc/vn_linh', x: LAUNO.x - 180, z: LAUNO.z + 420, face: 0.6 },
      // voi chiến ở sân luyện binh Thành Trung, lạc tướng cưỡi ngựa tuần cổng bắc
      { body: 'npc/vn_tuongvoi', x: polar(1.95, 1900).x + 20, z: polar(1.95, 1900).z - 30, face: -2.2 }, { body: 'npc/vn_tuongngua', x: gN.x - 330, z: gN.z + 120, face: 0.4 },
      { body: 'npc/vn_dongson_nu', x: MARKET.x + 200, z: MARKET.z + 160, face: -0.8 }, { body: 'npc/vn_aulac_nam', x: MARKET.x - 420, z: MARKET.z - 20, face: 0.9 },
      { body: 'npc/vn_nonla', x: MARKET.x + 60, z: MARKET.z - 140, face: 2.6, wander: 300 }, { body: 'npc/vn_dongson_nam', x: ARMORY.x + 120, z: ARMORY.z + 330, face: 3.2 },
      { body: 'npc/vn_lacnu', x: AM.x + 380, z: AM.z + 360, face: 2.2 }, { body: 'npc/vn_dongson_nu', x: TEMPLE.x - 420, z: TEMPLE.z + 560, face: 0.4 },
      { body: 'npc/vn_dongson_nam', x: TEMPLE.x + 400, z: TEMPLE.z + 600, face: -0.4 }, { body: 'npc/vn_cuoitrau', x: 7400, z: 13500, face: 0.3 }
    ].map(KX);
    const KP = L => L.map(([x, z]) => [x * K, z * K]);
    WD.dbg = { K, bast: (RO.bast || []).filter(b => b > 0.2 && b < 2.9).map(b => KX(ringPt(RO, b, outerOf(RO, b) + 420))), bastIn: (RM.bast || []).map(b => KX(ringPt(RM, b, -(RM.w / 2 + 380)))), roads: ROADS.map(KP), lanes: LANES.map(KP), fields: FIELDS.map(f => ({ x0: f.x0 * K, z0: f.z0 * K, x1: f.x1 * K, z1: f.z1 * K })), rings: RINGS.map(o => KP(Array.from({ length: 120 }, (_, i) => { const p = ringPt(o, -Math.PI + i / 120 * TAU, 0); return [p.x, p.z]; }))),
      inWater: (x, z, p) => inWater(x / K, z / K, p), inRamp: (x, z, p) => inRamp(x / K, z / K, p), pathD: (x, z) => pathD(x / K, z / K) * K, ringD: (i, x, z) => ringD(RINGS[i], x / K, z / K), gateArc: (i, a) => gateArc(RINGS[i], a), repaint: () => { const t = performance.now(); paint(); return performance.now() - t; },
      lake: KP(Array.from({ length: 48 }, (_, i) => { const a = i / 48 * TAU; return [LAKE.x + Math.cos(a) * lakeR(a), LAKE.z + Math.sin(a) * lakeR(a)]; })), river: KP(Array.from({ length: 80 }, (_, i) => { const z = i * 240; return [riverX(z), z]; })), riverW: RIVER_W * K };
    WD.spawn = KX(SPAWN); WD.drumPos = null; WD.noo = noo;
    WD.entries = { ben: KX(BEN) };
    WD.zones = ZONES.map(z => Object.assign(KX(z), { r: z.r * K }));
    WD.mini = miniMap(ITEMS);
    WD.buildMs = Math.round(performance.now() - T0);
  }
  let fireGlow = null, LIFE = null;

  // ---------------- bản đồ nhỏ (vẽ tay; sau đó game chụp ảnh thật thay vào) ----------------
  function miniMap(ITEMS) {
    const S = 420, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), k = S / W, img = g.createImageData(S, S);
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
      const x = (i + 0.5) / k, z = (j + 0.5) / k, p = (j * S + i) * 4, rr = Math.hypot(x - MC, z - MC); let r = 96, gg = 132, b = 64;
      if (inForest(x, z)) { r = 70; gg = 108; b = 52; }
      if (rr > PLAY_R) { const t = HK.clamp((rr - PLAY_R) / 900, 0, 1); r = 96 - 30 * t; gg = 132 - 40 * t; b = 64 - 14 * t; }
      if (inField(x, z)) { r = 150; gg = 168; b = 96; }
      if (Math.hypot(x - CAMP.x, z - CAMP.z) < CAMP_R) { r = 140; gg = 118; b = 88; }
      if (Math.hypot(x - REEDS.x, z - REEDS.z) < REEDS_R) { r = 150; gg = 150; b = 90; }
      if (roadD(x, z) < 70) { r = 176; gg = 150; b = 104; }
      if (inRamp(x, z, 20)) { r = 92; gg = 112; b = 52; }
      if (inWater(x, z)) { r = 60; gg = 104; b = 116; }
      img.data[p] = r; img.data[p + 1] = gg; img.data[p + 2] = b; img.data[p + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    g.fillStyle = 'rgba(120,80,34,.95)';
    for (const it of ITEMS) if (it.e.k === 'build' && it.e.fp) { const Pf = HK.SP.foot(it.key, it.x, it.z, it.s, it.flip, 0.8); g.beginPath(); Pf.forEach(([x, z], i) => i ? g.lineTo(x * k, z * k) : g.moveTo(x * k, z * k)); g.closePath(); g.fill(); }
    g.fillStyle = '#d9a441'; g.beginPath(); g.arc(TEMPLE.x * k, TEMPLE.z * k, 5, 0, TAU); g.fill();
    return c;
  }

  // ---------------- mỗi khung hình ----------------
  let fireT = 0, emberT = 0;
  function update(dt) {
    U.uT.value = HK.now; billsUpdate(dt); HK.SP.update();
    const WD = HK.world, hh = HK.game && HK.game.hero; if (hh) RAMP_U.uHero.value.set(hh.x, 0, hh.z);
    if (fireGlow) { fireT += dt; const f = 0.62 + 0.18 * Math.sin(fireT * 0.011) + 0.1 * Math.sin(fireT * 0.027 + 1); fireGlow.material.opacity = f * (0.55 + 0.45 * HK.R.night); fireGlow.scale.setScalar(480 + 70 * f); }
    const G = HK.game, S = G && G.dbg && G.dbg.save && G.dbg.save();
    if (WD.noo && S) { const i14 = HK.QUESTS.findIndex(q => q.id === 'q14'); WD.noo.userData.lay.visible = i14 >= 0 && S.q.i > i14; }
    if (LIFE && G && G.started) lifeStep(dt);
    // tàn lửa bay lên khi đứng gần trại
    if (G && G.started && (emberT -= dt) < 0) { emberT = 420; const h = G.hero || null; void h; if (HK.cam && Math.hypot(HK.cam.tx - CAMP.x * K, HK.cam.tz - CAMP.z * K) < 2600) HK.fx.embers(CAMP.x * K, 50, CAMP.z * K, { n: 3, r0: 50, up1: 0.35 }); }
  }

  // ---------------- chương 2.7: sinh khí mỗi khung hình ----------------
  function lifeStep(dt) {
    const L = LIFE, cx = HK.cam.tx, cz = HK.cam.tz, night = HK.R.night || 0; L.t += dt;
    // lính gác: dựng mẫu khi camera tới gần (≤ 2600), ẩn khi xa — không tốn lượt vẽ, lượt đổ bóng
    if ((L.st -= dt) < 0) {
      L.st = 450;
      for (const s of L.sentries) {
        const near = Math.abs(s.x - cx) < 2600 && Math.abs(s.z - cz) < 2200;
        if (near && !s.m && !s.busy) { s.busy = true; HK.VL.actor(s.body).then(m => { HK.R.scene.add(m.root); m.face(s.face); m.yaw = m.wantYaw; m.root.position.set(s.x, s.y, s.z); s.m = m; }).catch(e => { console.warn('lính gác', e); }); }
        if (s.m) s.m.root.visible = near;
      }
    }
    for (const s of L.sentries) if (s.m && s.m.root.visible) { s.m.update(dt); s.m.root.position.set(s.x, s.y, s.z); }
    // đuốc: sáng dần khi trời tối
    if (L.torch) { const R = HK.R, el = R.renderer.domElement; L.torch.uniforms.uN.value = HK.smooth(0.12, 0.55, night); L.torch.uniforms.uScale.value = el.height * 0.5 * R.camera.projectionMatrix.elements[5]; }
    // khói bếp gần camera (thưa hơn ban đêm)
    for (const k of L.smoke) { if ((k.t -= dt) > 0) continue; k.t = 1100 + Math.random() * 900 + night * 1500; if (Math.abs(k.x - cx) > 1900 || Math.abs(k.z - cz) > 1500 || !HK.fx.cloud) continue; HK.fx.cloud(k.x + HK.rnd(-20, 20), 175, k.z - 30, { kind: 'smoke', n: 2, size: 120, life: 4200, up: 0.045, sp: 0.012, r0: 14, color: 0xb8b4ac, color2: 0x8a8680 }); }
    // chim: thỉnh thoảng một đàn bay ngang qua tầm nhìn (ban ngày)
    const B = L.birds;
    if (B) {
      if (!B.on && (B.t -= dt) < 0 && night < 0.3) { const ang = HK.rnd(-0.6, 0.6) + (Math.random() < 0.5 ? 0 : Math.PI), sp = 0.32; B.vx = Math.cos(ang) * sp; B.vz = Math.sin(ang) * sp * 0.5; B.x = cx - Math.cos(ang) * 2400; B.z = cz - 300 - Math.sin(ang) * 1200; B.on = true; B.life = 15000; B.flock.forEach(f => { f.sp.visible = true; f.sp.material.map.repeat.x = (B.vx < 0 ? -1 : 1) * 0.25; }); }
      if (B.on) {
        B.x += B.vx * dt; B.z += B.vz * dt; B.life -= dt;
        for (const f of B.flock) { const fr = Math.floor((L.t * 0.012 + f.ph * 4)) % 4; f.sp.material.map.offset.x = B.vx < 0 ? (fr + 1) * 0.25 : fr * 0.25; f.sp.position.set(B.x + f.dx, 760 + f.dz * 0.4 + Math.sin(L.t * 0.002 + f.ph) * 18, B.z + f.dz); }
        if (B.life < 0) { B.on = false; B.t = HK.rnd(14000, 30000); B.flock.forEach(f => f.sp.visible = false); }
      }
    }
    ambience(dt, night);
  }
  // âm thanh môi trường (WebAudio, đi qua kênh hiệu ứng của game nên theo nút tắt / âm lượng hiệu ứng):
  // gió lùa tre (nhiễu lọc, dâng hạ theo cơn), tre kẽo kẹt / gõ cộc, chim hót ban ngày, dế kêu ban đêm
  const AMB = { on: false, gust: 0, gT: 0, tick: 0, bird: 3000, crick: 2000 };
  function ambience(dt, night) {
    const A = HK.audio; if (!A || !A.on || !A.ctx || !A.sfx || HK.CFG.sfx === false) return;
    const ctx = A.ctx, t = ctx.currentTime;
    if (!AMB.on) {
      AMB.on = true;
      const src = ctx.createBufferSource(); src.buffer = A.noise; src.loop = true;
      const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 420; bp.Q.value = 0.55;
      const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 2600;
      const g1 = AMB.wind = ctx.createGain(); g1.gain.value = 0; const g2 = AMB.leaf = ctx.createGain(); g2.gain.value = 0;
      src.connect(bp); bp.connect(g1); g1.connect(A.sfx); src.connect(hp); hp.connect(g2); g2.connect(A.sfx); src.start();
    }
    // cơn gió: mục tiêu đổi mỗi 3–8 giây
    if ((AMB.gT -= dt) < 0) { AMB.gT = HK.rnd(3000, 8000); AMB.gust = HK.rnd(0.25, 1); }
    const nearWall = RINGS.some(o => { const q = ringD(o, HK.cam.tx / K, HK.cam.tz / K); return Math.abs(q.d) < o.w / 2 + 700; }) ? 1 : 0.55;
    AMB.wind.gain.setTargetAtTime(0.022 + 0.04 * AMB.gust * nearWall, t, 1.2); AMB.leaf.gain.setTargetAtTime(0.004 + 0.012 * AMB.gust * nearWall, t, 0.8);
    // thân tre gõ vào nhau khi gió mạnh
    if ((AMB.tick -= dt) < 0) { AMB.tick = HK.rnd(1800, 6000) / (0.4 + AMB.gust * nearWall); const n = 1 + (Math.random() < 0.4 ? 1 : 0); for (let i = 0; i < n; i++) knock(ctx, A.sfx, t + i * HK.rnd(0.09, 0.22), HK.rnd(260, 520), 0.05 * nearWall); }
    if (night < 0.35 && (AMB.bird -= dt) < 0) { AMB.bird = HK.rnd(2500, 7000); chirp(ctx, A.sfx, t, 0.035 * (1 - night)); }
    if (night > 0.45 && (AMB.crick -= dt) < 0) { AMB.crick = HK.rnd(900, 2600); cricket(ctx, A.sfx, t, 0.02 * night); }
  }
  function knock(ctx, out, t, f, v) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 0.7, t + 0.08); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.13); o.connect(g); g.connect(out); o.start(t); o.stop(t + 0.15); }
  function chirp(ctx, out, t, v) { const n = 2 + ((Math.random() * 4) | 0), base = HK.rnd(2600, 4200); for (let i = 0; i < n; i++) { const t0 = t + i * HK.rnd(0.08, 0.16), o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(base * HK.rnd(0.9, 1.1), t0); o.frequency.exponentialRampToValueAtTime(base * HK.rnd(1.25, 1.6), t0 + 0.05); o.frequency.exponentialRampToValueAtTime(base * HK.rnd(0.8, 1.0), t0 + 0.09); g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(v, t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.1); o.connect(g); g.connect(out); o.start(t0); o.stop(t0 + 0.12); } }
  function cricket(ctx, out, t, v) { const f = HK.rnd(4300, 5200), n = 3 + ((Math.random() * 4) | 0); for (let i = 0; i < n; i++) { const t0 = t + i * 0.055, o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(v, t0 + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.04); o.connect(g); g.connect(out); o.start(t0); o.stop(t0 + 0.05); } }

  HK.MAPS = HK.MAPS || {};
  HK.MAPS.coloa = { id: 'coloa', name: 'Thành Cổ Loa', chapter: 'Chương 2', sub: 'Thời Âu Lạc', welcome: 'Thành Cổ Loa', music: 'lang', W: W * K, H: H * K, height: (x, z) => height(x / K, z / K) * K, build, tex: TEX,
    mobs: ['thichkhach', 'daothu', 'tasu', 'soihoang', 'gaungua', 'hoxam'], preload: ['npc/vn_nonla', 'npc/vn_linh', 'npc/vn_lactuong', 'npc/vn_vuahung'],
    reviveText: 'Trọng thương! Lính thành khiêng bạn về trong cổng đông…', update };
})(window.HK);
;
/* ===== gộp từ data/coloa_side.js (giữ số tệp) ===== */
/* =====================================================================
   coloa_side.js — NHIỆM VỤ PHỤ CHƯƠNG 2 (Thành Cổ Loa, thời Âu Lạc)
   Dựa theo sử, huyền sử và dã sử quanh Loa Thành:
     • Mỵ Châu và tấm áo lông ngỗng (gợi trước, không kể hết bi kịch)
     • Gà trắng nghìn năm núi Thất Diệu phá thành, Thần Kim Quy giúp vua diệt yêu
     • Nỏ liên châu của Cao Lỗ, kho tên đồng hàng vạn mũi, dây nỏ bện gân
     • Đầm Cả nơi neo thuyền chiến, nơi Thần Kim Quy hiện lên
     • Trống đồng Cổ Loa chôn cùng lưỡi cày đồng (tục cầu mùa)
     • Thục Phán nhận ngôi vua Hùng, dựng cột đá thề ở núi Nghĩa Lĩnh
   Nhân vật lịch sử chỉ giao việc; phản diện là yêu tinh huyền sử và Hắc Vân Hội hư cấu.
   need.main = số nhiệm vụ chính đã xong (q7 = 7: vừa tới Cổ Loa … q14 = 14: xong chương 2).
   Thêm 3 NPC (Mỵ Châu, Cụ Từ, Lính Coi Kho) bằng cách bọc HK.MAPS.coloa.build — không sửa maps/coloa.js.
   ===================================================================== */
(function (HK) {
  'use strict';
  // ---- quái huyền sử (tải khi cần) ----
  HK.MOBDEF = Object.assign(HK.MOBDEF || {}, {
    hontd: { name: 'Âm Hồn Thất Diệu', outfit: 'thanthi', sex: 'M', tint: 0x9aa8c8, ghost: 0.62, sc: 60, hp: 1.3, atk: 1.25, reach: 125, speed: 0.12, rad: 34, aggro: 380, trail: 0xb8d0ff },
    bachke: { name: 'Bạch Kê Tinh', outfit: 'bachthao', sex: 'F', tint: 0xd8d4cc, emis: 0x6a6660, sc: 72, hp: 9, atk: 1.9, reach: 150, speed: 0.11, rad: 46, elite: true, aggro: 460, trail: 0xfff2c0,
      skill: { name: 'Gà Gáy Canh Ba', r: 260, warn: 1200, cd: 6500, k: 2.2, kind: 'arcane', color: 0xfff4d0, color2: 0x6a2010 } }
  });

  // ---- toạ độ: tính lại sau khi dựng bản đồ, theo các mốc của maps/coloa.js (vùng, hồ, rừng, ruộng) ----
  // Bản đồ Cổ Loa còn được mở rộng tiếp, nên không ghi cứng toạ độ: mọi điểm = mốc + độ lệch,
  // rồi dời tới chỗ trống gần nhất (đứng được, không dính vật, không bị cây/nhà phía trước che).
  const TAU = Math.PI * 2;
  const ADD = [
    { id: 'mychau', name: 'Công Chúa Mỵ Châu', face: 0.5, body: 'glb/mychau', sex: 'F', dlg: 'den_san', at: ['Thành Nội', -260, 460] },
    { id: 'cutu', name: 'Cụ Từ Đền Thượng', face: 0.7, body: 'npc/vn_gialang', sex: 'M', dlg: 'den_trong', at: ['Thành Nội', -400, -140] },
    { id: 'coikho', name: 'Lính Coi Kho', face: 0.4, body: 'npc/vn_linh', sex: 'M', dlg: 'trai_linh', at: ['Kho Tên Đồng', -200, 180] }
  ];
  if (HK.GLB) HK.GLB.cfg['glb/mychau'] = { h: 177 };   // Mỵ Châu áo lông ngỗng, mẫu dựng bằng Tripo
  // NPC Tripo đợt 2: An Dương Vương, Tướng Cao Lỗ, Lính Gác Cổng, voi chiến sân luyện binh — mẫu Tripo, mỗi người một dáng (đổi body lúc dựng bản đồ, không sửa maps/coloa.js)
  const GLB_BODY = { anduong: 'glb/anduong', caolo: 'glb/caolo', linhgac: 'glb/linhgac' }, GLB_FOLK = { 'npc/vn_tuongvoi': 'glb/tuongvoi' };
  if (HK.GLB) Object.assign(HK.GLB.cfg, { 'glb/anduong': { h: 204 }, 'glb/caolo': { h: 200 }, 'glb/linhgac': { h: 196 }, 'glb/tuongvoi': { h: 420 } });
  const TD_OFF = [-5150, -5250];   // núi Thất Diệu: tây bắc, ngoài Thành Ngoại (so với tâm thành)
  function place(WD, x, z, o) {
    o = o || {};
    const SP = HK.SP, sp = Math.sin(SP.pitch || 0.66), th = o.th || 150, clr = o.clr || 90, gap = o.gap || 80;
    const RM = (o.R || 700) * 2, its = (SP.items || []).filter(it => it.e && it.e.k !== 'flat' && it.e.k !== 'grass' && Math.abs(it.x - x) < RM + 900 && it.z > z - RM - 200 && it.z < z + RM + 2600);
    let lax = 0;   // nới dần: lần 2 tìm xa gấp đôi, lần 3 bỏ điều kiện che khuất
    const ok = (px, pz) => {
      if (WD.blocked(px, pz)) return false;
      for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; if (WD.blocked(px + Math.cos(a) * clr, pz + Math.sin(a) * clr)) return false; }
      if (o.avoid && o.avoid.some(([ax, az]) => Math.hypot(ax - px, az - pz) < (o.sep || 220))) return false;
      for (const it of its) {
        const dx = Math.abs(it.x - px), dz = it.z - pz; if (Math.hypot(dx, dz) < gap) return false;
        if (lax < 2 && dz > 0 && dx < it.e.w * it.s / 2 + 40 && ((it.e.h || it.e.w) * it.s - dz * sp) / th > 0.12) return false;
      }
      return true;
    };
    for (lax = 0; lax < 3; lax++) {
      const RR = (o.R || 700) * (lax ? 2 : 1);
      for (let r = 0; r <= RR; r += 40) { const n = r ? Math.round(r / 20) : 1; for (let k = 0; k < n; k++) { const a = k / n * TAU, px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r; if (ok(px, pz)) return [Math.round(px), Math.round(pz)]; } }
    }
    return [Math.round(x), Math.round(z)];
  }
  function layout(WD) {
    const Z = n => WD.zones.find(z => z.name === n) || { x: 0, z: 0 };
    // chương 2.3: maps/coloa.js dựng theo đv thiết kế rồi nhân K ra thế giới (WD.dbg.K) — độ lệch ở đây là đv thiết kế cũ, nhân theo K
    const KS = (WD.dbg && WD.dbg.K) || 1;
    const at = (n, dx, dz) => { const c = Z(n); return [c.x + dx * KS, c.z + dz * KS]; };
    const CC = Z('Thành Nội'), LK = Z('Đầm Cả'), poly = (WD.dbg && WD.dbg.lake) || [];
    // mép Đầm Cả theo đa giác hồ của bản đồ
    const rim = (a, pad) => { let r = 420; if (poly.length) { const i = Math.round(((a % TAU) + TAU) % TAU / TAU * poly.length) % poly.length; r = Math.hypot(poly[i][0] - LK.x, poly[i][1] - LK.z); } return [LK.x + Math.cos(a) * (r + pad), LK.z + Math.sin(a) * (r + pad)]; };
    // bìa nam rừng Phong Khê
    const rung = WD.regions.find(r => r.id === 'rung'), FZ = Z('Rừng Phong Khê');
    const edge = dx => { const x = FZ.x + dx * KS; let z = FZ.z; if (rung) { while (z < FZ.z + 3000 && rung.test(x, z + 40)) z += 40; } return [x, z - 140]; };
    const F = (WD.dbg && WD.dbg.fields) || [];
    const fld = (i, fx, fz) => { const f = F[Math.min(i, F.length - 1)]; return f ? [f.x0 + (f.x1 - f.x0) * fx, f.z0 + (f.z1 - f.z0) * fz] : [CC.x, CC.z + 5000]; };
    const TD = [CC.x + TD_OFF[0] * KS, CC.z + TD_OFF[1] * KS];
    // điểm trong cùng một nhóm cách nhau ít nhất o.sep (mặc định 160) để vật nhặt không chồng lên nhau
    const P = (p, o) => { o = Object.assign({ sep: 160 }, o); o.avoid = o.avoid || used; const q = place(WD, p[0], p[1], o); used.push(q); return q; };
    let used = [];
    const group = f => { used = []; return f(); };
    const S = (id, i) => SQ.by[id].steps[i];
    S('sq_tuan', 0).spots = group(() => [at('Cổng Tây Bắc Thành Trung', 200, 120), at('Cổng Đông Nam Thành Trung', 0, 0), at('Cổng Thành Nội', 0, 0)].map(p => P(p)));
    S('sq_che', 0).spots = group(() => [[4700, -2300], [4950, -1750], [4380, -2850], [4850, -2650], [4650, -1200]].map(([dx, dz]) => P([CC.x + dx * KS, CC.z + dz * KS])));
    S('sq_che', 1).spots = group(() => [P(at('Giếng Ngọc', -140, 90), { R: 300 })]);
    S('sq_no', 0).spots = group(() => [-1200, -600, 600, 1200].map(dx => P(edge(dx))));
    S('sq_luoicay', 0).spots = group(() => [fld(0, 0.32, 0.29), fld(0, 0.72, 0.71), fld(1, 0.22, 0.35), fld(1, 0.66, 0.74), fld(1, 0.8, 0.23)].map(p => P(p, { clr: 60 })));
    // hai việc ở bờ Đầm Cả dùng chung danh sách tránh nhau
    used = [];
    S('sq_kimquy', 0).spots = [-0.3, 0.6, 1.8].map(a => P(rim(a, 50), { R: 200, clr: 50, sep: 150 }));
    S('sq_longngong', 0).spots = [-1.6, -1.15, 0.15, 1.05, 2.25, 2.7].map(a => P(rim(a, 80), { R: 200, clr: 50, sep: 150 }));
    used = [];
    const kho = P(at('Kho Tên Đồng', 400, -150), { R: 500 });
    S('sq_kho', 0).spawn.at = kho;
    S('sq_thatdieu', 0).spawn.at = P(TD, { R: 500 });
    S('sq_thatdieu', 1).spawn.at = [S('sq_thatdieu', 0).spawn.at[0] + 80, S('sq_thatdieu', 0).spawn.at[1] - 60];
    const avoid = WD.npcs.map(n => [n.x, n.z]).concat((WD.folk || []).map(n => [n.x, n.z]));
    for (const n of ADD) { const [x, z] = place(WD, ...at(...n.at), { avoid, th: 170, R: 500 }); n.x = x; n.z = z; avoid.push([x, z]); }
    return TD;
  }
  HK.SQ.place = place;   // để kiểm thử
  const M = HK.MAPS && HK.MAPS.coloa;
  if (M && !M._side) {
    M._side = true; const b0 = M.build;
    if (HK.GLB && M.preload) M.preload = [...new Set(M.preload.map(k => ({ 'npc/vn_lactuong': 'glb/caolo', 'npc/vn_vuahung': 'glb/anduong' })[k] || k).concat('glb/linhgac'))];
    M.build = async function (WD) {
      const r = await b0.apply(this, arguments);
      try {
        const TD = layout(WD);
        for (const n of ADD) if (!WD.npcs.some(o => o.id === n.id)) { const u = Object.assign({}, n); delete u.at; WD.npcs.push(u); }
        if (HK.GLB) { for (const n of WD.npcs) if (GLB_BODY[n.id]) n.body = GLB_BODY[n.id]; for (const f of WD.folk || []) if (GLB_FOLK[f.body]) f.body = GLB_FOLK[f.body]; }
        const i = WD.zones.findIndex(z => z.r >= 4000); WD.zones.splice(i < 0 ? WD.zones.length : i, 0, { name: 'Núi Thất Diệu', x: TD[0], z: TD[1], r: 650 });
      } catch (e) { console.warn('coloa_side layout', e); }
      return r;
    };
  }
  const SQ = HK.SQ;
  Object.assign(HK.NPC_TALK, {
    mychau: [['Công Chúa Mỵ Châu', 'Ngỗng trời bay về Đầm Cả, đẹp lắm.']],
    cutu: [['Cụ Từ Đền Thượng', 'Lão giữ hương khói Đền Thượng đã ba mươi năm.']],
    coikho: [['Lính Coi Kho', 'Kho này chứa tên đồng cho cả ba vòng thành.']]
  });
  // tên NPC để hiện trong bảng việc khi đang ở bản đồ khác
  Object.assign(SQ.names, { vuahung: 'Vua Hùng', anduong: 'An Dương Vương', caolo: 'Tướng Cao Lỗ', linhgac: 'Lính Gác Cổng', bahang: 'Bà Bán Chè', thoren: 'Thợ Rèn Nỏ',
    laonong: 'Lão Nông', thuybinh: 'Thủy Binh Đầm Cả', mychau: 'Công Chúa Mỵ Châu', cutu: 'Cụ Từ Đền Thượng', coikho: 'Lính Coi Kho', tuongkq: 'Tượng Thần Kim Quy' });

  // điểm nhặt / chỗ sinh quái: [] và [0, 0] là chỗ trống, layout() điền sau khi dựng bản đồ
  SQ.def([
    // ---------------- LÍNH GÁC CỔNG: đi tuần ba vòng thành ----------------
    { id: 'sq_tuan', map: 'coloa', name: 'Tuần ba vòng thành', giver: 'linhgac', need: { main: 8 },
      offer: [['Lính Gác Cổng', 'Thành có bảy cổng lệch nhau. Lính mới phải đi tuần một lượt cho thuộc đường.'],
        ['Lính Gác Cổng', 'Người đốt giúp ta ba đuốc canh: hai cổng Thành Trung và cổng Thành Nội.']],
      remind: [['Lính Gác Cổng', 'Đuốc ở cổng Tây Bắc, Đông Nam Thành Trung và cổng nam Thành Nội.']],
      steps: [{ type: 'gather', item: 'Đuốc canh', label: 'Đuốc canh', n: 3, spots: [], color: 0xffa040, goal: 'Đốt đuốc canh ở ba cổng thành' }],
      done: [['Lính Gác Cổng', 'Ba ngọn đuốc đã sáng. Người thuộc thành hơn khối lính mới.'],
        ['Lính Gác Cổng', 'Đôi giày cỏ lính tuần này, người nhận lấy.']],
      reward: { exp: 400, silver: 100, gear: { slot: 'giay', q: 2, n: 'Giày Lính Tuần' } } },

    // ---------------- BÀ BÁN CHÈ: chè xanh nước Giếng Ngọc ----------------
    { id: 'sq_che', map: 'coloa', name: 'Bát chè xanh Phong Khê', giver: 'bahang', need: { main: 8, lv: 10 },
      early: [['Bà Bán Chè', 'Nương chè có sói lửa lạc đàn. Lên cấp 10 rồi giúp bà nhé.']],
      offer: [['Bà Bán Chè', 'Chè ngon phải hái búp non lúc sương chưa tan.'],
        ['Bà Bán Chè', 'Người hái giúp bà năm búp ở nương chè đông bắc, rồi múc một gàu nước Giếng Ngọc.']],
      remind: [['Bà Bán Chè', 'Nương chè ở bờ sông đông bắc. Giếng Ngọc cạnh Đền Thượng.']],
      steps: [
        { type: 'gather', item: 'Búp chè non', label: 'Búp chè', n: 5, spots: [], color: 0xa8e070, fx: 'leaves', goal: 'Hái búp chè trên nương ven sông' },
        { type: 'gather', item: 'Nước Giếng Ngọc', label: 'Gàu nước', n: 1, spots: [], spr: 'xo_nuoc', color: 0x9fd8ff, goal: 'Múc nước Giếng Ngọc',
          pickSay: [['', 'Nước Giếng Ngọc trong tới mức thấy cả sỏi dưới đáy.']] }],
      done: [['Bà Bán Chè', 'Thơm chưa! Chè Phong Khê nấu nước Giếng Ngọc, vua cũng khen.'],
        ['Bà Bán Chè', 'Chiếc nón lá này người cầm lấy mà che nắng.']],
      reward: { exp: 500, silver: 110, item: 'Chè Xanh Phong Khê', gear: { slot: 'mu', q: 1, n: 'Nón Lá Hái Chè' } } },

    // ---------------- TƯỚNG CAO LỖ: nỏ liên châu ----------------
    { id: 'sq_no', map: 'coloa', name: 'Nỏ liên châu', giver: 'caolo', need: { main: 9, lv: 11 },
      early: [['Tướng Cao Lỗ', 'Ta định chế nỏ mới. Lên cấp 11 rồi ghé lại nhé.']],
      offer: [['Tướng Cao Lỗ', 'Nỏ của ta bóp lẫy một lần bay cả chục mũi, thân nỏ phải bằng gỗ dẻo.'],
        ['Tướng Cao Lỗ', 'Người chặt bốn khúc gỗ ở bìa rừng Phong Khê, mang tới Thợ Rèn Nỏ.']],
      remind: [['Tướng Cao Lỗ', 'Gỗ ở bìa nam rừng Phong Khê. Đủ rồi thì mang tới lò rèn Thành Trung.']],
      steps: [
        { type: 'gather', item: 'Khúc gỗ nỏ', label: 'Gỗ nỏ', n: 4, spots: [], color: 0xd8b070, fx: 'leaves', goal: 'Chặt gỗ ở bìa rừng Phong Khê' },
        { type: 'talk', npc: 'thoren', give: 'Nỏ Liên Châu Thử', goal: 'Mang gỗ tới Thợ Rèn Nỏ',
          say: [['Thợ Rèn Nỏ', 'Gỗ của tướng quân à? Thớ mịn, dẻo mà chắc, đúng loại ta cần.'],
            ['Thợ Rèn Nỏ', '… Xong rồi! Người mang chiếc nỏ thử này về cho tướng quân.']] }],
      done: [['Tướng Cao Lỗ', 'Bóp lẫy một lần, mười mũi tên cùng cắm lên bia!'],
        ['Tướng Cao Lỗ', 'Nỏ liên châu thì ta làm được nghìn chiếc. Chiếc này tặng người.']],
      reward: { exp: 900, silver: 180, gear: { slot: 'vk', q: 2 } } },

    // ---------------- LÍNH COI KHO: kẻ trộm tên đồng ----------------
    { id: 'sq_kho', map: 'coloa', name: 'Kẻ trộm tên đồng', giver: 'coikho', need: { main: 9, lv: 11 },
      early: [['Lính Coi Kho', 'Quanh kho có bóng áo đen. Lên cấp 11 rồi giúp ta.']],
      offer: [['Lính Coi Kho', 'Đêm qua có kẻ khoét vách kho, lấy mất mấy bó tên đồng.'],
        ['Lính Coi Kho', 'Bọn áo đen còn quanh quẩn gần kho. Người đuổi chúng đi giúp ta.']],
      remind: [['Lính Coi Kho', 'Chúng lẩn quanh Kho Tên Đồng, phía tây nam Thành Ngoại.']],
      steps: [{ type: 'kill', mob: 'thichkhach', n: 5, goal: 'Hạ thích khách lẩn quanh Kho Tên Đồng',
        spawn: { at: [0, 0], r: 480, count: 4, mobs: [['thichkhach', 1]], lv: [11, 13], name: 'Quanh Kho Tên' } }],
      done: [['Lính Coi Kho', 'Lấy lại đủ tên rồi, đêm nay ta ngủ yên!'],
        ['Lính Coi Kho', 'Chiếc đai ống tên này ta tặng người.']],
      reward: { exp: 800, silver: 160, gear: { slot: 'dai', q: 2, n: 'Đai Ống Tên Đồng' } } },

    // ---------------- THỢ RÈN NỎ: dây nỏ bện gân ----------------
    { id: 'sq_gan', map: 'coloa', name: 'Dây nỏ bện gân', giver: 'thoren', need: { main: 9, lv: 13 },
      early: [['Thợ Rèn Nỏ', 'Sói lửa ở bãi lau dữ lắm. Lên cấp 13 hẵng đi.']],
      offer: [['Thợ Rèn Nỏ', 'Dây nỏ phải bện bằng gân, mà gân trâu dùng hết rồi.'],
        ['Thợ Rèn Nỏ', 'Người săn giúp ta năm sợi gân sói hoặc nai ở Bãi Lau Tây Nam.']],
      remind: [['Thợ Rèn Nỏ', 'Bãi Lau ở ngoài cổng nam, rẽ về phía tây.']],
      steps: [{ type: 'collect', mob: ['soihoang', 'gaungua'], item: 'Gân thú', n: 5, chance: 0.6, region: 'lau', goal: 'Săn chó sói lửa, nai rừng ở Bãi Lau lấy gân' }],
      done: [['Thợ Rèn Nỏ', 'Gân này bện ba lớp, kéo trăm lần không đứt.'],
        ['Thợ Rèn Nỏ', 'Đôi bao tay da này cho người đỡ rát tay.']],
      reward: { exp: 1000, silver: 200, gear: { slot: 'bao', q: 2, n: 'Bao Tay Gân Trâu' } } },

    // ---------------- LÃO NÔNG: nai phá ruộng ----------------
    { id: 'sq_gaulua', map: 'coloa', name: 'Nai phá ruộng', giver: 'laonong', need: { main: 8, lv: 13 },
      early: [['Lão Nông', 'Nai rừng đá một cái là gãy chân. Lên cấp 13 rồi giúp lão.']],
      offer: [['Lão Nông', 'Lúa sắp trổ bông thì nai rừng mò sang gặm trụi.'],
        ['Lão Nông', 'Người hạ giúp lão bốn con nai nhé.']],
      remind: [['Lão Nông', 'Nai rừng ở Bãi Lau Tây Nam, bên kia đường làng.']],
      steps: [{ type: 'kill', mob: 'gaungua', n: 4, region: 'lau', goal: 'Hạ Nai Rừng ở Bãi Lau Tây Nam' }],
      done: [['Lão Nông', 'Mấy đêm nay không thấy nai phá ruộng nữa. Cảm ơn người!'],
        ['Lão Nông', 'Đôi xà cạp da nai này lão khâu cho người.']],
      reward: { exp: 900, silver: 170, gear: { slot: 'quan', q: 2, n: 'Xà Cạp Da Nai' } } },

    // ---------------- LÃO NÔNG: trống đồng cầu mùa ----------------
    { id: 'sq_luoicay', map: 'coloa', name: 'Trống đồng cầu mùa', giver: 'laonong', need: { main: 8, after: 'sq_gaulua' },
      offer: [['Lão Nông', 'Ở đây có tục chôn trống đồng đựng lưỡi cày ở đầu ruộng để cầu mùa.'],
        ['Lão Nông', 'Người nhặt giúp lão năm lưỡi cày rơi ngoài ruộng, mang tới Cụ Từ làm lễ.']],
      remind: [['Lão Nông', 'Lưỡi cày rơi ở ruộng nam thành. Cụ Từ đứng bên trái Đền Thượng.']],
      steps: [
        { type: 'gather', item: 'Lưỡi cày đồng', label: 'Lưỡi cày đồng', n: 5, spots: [], color: 0xe8b060, goal: 'Nhặt lưỡi cày đồng ngoài ruộng nam thành' },
        { type: 'talk', npc: 'cutu', goal: 'Mang lưỡi cày tới Cụ Từ Đền Thượng',
          say: [['Cụ Từ Đền Thượng', 'Lưỡi cày đồng Đông Sơn, còn in hoa văn sóng nước.'],
            ['Cụ Từ Đền Thượng', 'Lão sẽ xếp vào lòng trống, khấn Thần Nông rồi chôn ở đầu ruộng.'],
            ['Cụ Từ Đền Thượng', 'Người về báo Lão Nông: lễ đã xong.']] }],
      done: [['Lão Nông', 'Lễ xong rồi, năm nay chắc được mùa.'],
        ['Lão Nông', 'Chiếc nhẫn đồng này lão tặng người làm kỷ niệm.']],
      reward: { exp: 700, silver: 150, gear: { slot: 'nhan', q: 2, n: 'Nhẫn Đồng Đông Sơn' } } },

    // ---------------- THỦY BINH ĐẦM CẢ: lễ tạ Thần Kim Quy ----------------
    { id: 'sq_kimquy', map: 'coloa', name: 'Lễ tạ Thần Kim Quy', giver: 'thuybinh', need: { main: 10, lv: 11 },
      early: [['Thủy Binh Đầm Cả', 'Sắp tới lễ tạ thần. Lên cấp 11 rồi ghé lại nhé.']],
      offer: [['Thủy Binh Đầm Cả', 'Lính thủy tin Thần Kim Quy vẫn nằm dưới đáy Đầm Cả, giữ cho thuyền không đắm.'],
        ['Thủy Binh Đầm Cả', 'Người hái giúp ta ba bông sen trắng, đặt trước tượng thần.']],
      remind: [['Thủy Binh Đầm Cả', 'Sen trắng mọc sát mép Đầm Cả, tượng thần ở bên bờ.']],
      steps: [
        { type: 'gather', item: 'Sen trắng Đầm Cả', label: 'Sen trắng', n: 3, spots: [], spr: 'sen', sprScale: 1.2, color: 0xfff0f6, fx: 'petals', goal: 'Hái sen trắng quanh Đầm Cả' },
        { type: 'talk', npc: 'tuongkq', goal: 'Đặt sen trước Tượng Thần Kim Quy',
          say: [['', 'Người đặt sen trước tượng. Mặt đầm bỗng gợn một vòng sóng tròn.']] }],
      done: [['Thủy Binh Đầm Cả', 'Thấy vòng sóng chứ? Thần nhận lễ rồi!'],
        ['Thủy Binh Đầm Cả', 'Mảnh vảy rùa vớt dưới đáy đầm, người giữ lấy.']],
      reward: { exp: 800, silver: 160, gear: { slot: 'boi', q: 3, n: 'Ngọc Bội Vảy Rùa' } } },

    // ---------------- CÔNG CHÚA MỴ CHÂU: áo lông ngỗng ----------------
    { id: 'sq_longngong', map: 'coloa', name: 'Áo lông ngỗng', giver: 'mychau', need: { main: 11, lv: 12 },
      early: [['Công Chúa Mỵ Châu', 'Bờ đầm có thích khách. Lên cấp 12 rồi giúp ta nhé.']],
      offer: [['Công Chúa Mỵ Châu', 'Ta là Mỵ Châu. Mùa này ngỗng trời rụng lông trắng khắp bờ Đầm Cả.'],
        ['Công Chúa Mỵ Châu', 'Người nhặt giúp ta sáu nhúm lông, ta may áo lông ngỗng.']],
      remind: [['Công Chúa Mỵ Châu', 'Lông ngỗng rơi quanh bờ Đầm Cả, phía đông nam Thành Ngoại.']],
      steps: [{ type: 'gather', item: 'Lông ngỗng trắng', label: 'Lông ngỗng', n: 6, spots: [], color: 0xffffff, fx: 'petals', goal: 'Nhặt lông ngỗng quanh bờ Đầm Cả' }],
      done: [['Công Chúa Mỵ Châu', 'Lông mềm quá! Ta khâu ngay một tấm áo.'],
        ['Công Chúa Mỵ Châu', 'Vú nuôi bảo rắc lông ngỗng dọc đường thì người thương sẽ tìm được mình.'],
        ['Công Chúa Mỵ Châu', 'Tấm áo này ta tặng người, mong người đi xa không lạc.']],
      reward: { exp: 800, silver: 150, gear: { slot: 'ao', q: 2, n: 'Áo Lông Ngỗng' } } },

    // ---------------- CỤ TỪ ĐỀN THƯỢNG: gà trắng núi Thất Diệu ----------------
    { id: 'sq_thatdieu', map: 'coloa', name: 'Gà trắng núi Thất Diệu', giver: 'cutu', need: { main: 11, lv: 14 },
      early: [['Cụ Từ Đền Thượng', 'Núi Thất Diệu có thứ không phải người. Lên cấp 14 rồi hãy tới.']],
      offer: [['Cụ Từ Đền Thượng', 'Xưa gà trắng nghìn năm hoá tinh trên núi Thất Diệu, cùng âm hồn phá thành.'],
        
        ['Cụ Từ Đền Thượng', 'Đêm nay lại nghe gà gáy canh ba. Người lên núi xem giúp lão.']],
      remind: [['Cụ Từ Đền Thượng', 'Núi Thất Diệu ở tây bắc ngoài thành. Diệt âm hồn trước, gà tinh sẽ hiện ra.']],
      steps: [
        { type: 'kill', mob: 'hontd', n: 6, goal: 'Diệt âm hồn trên núi Thất Diệu',
          spawn: { at: [0, 0], r: 520, count: 5, mobs: [['hontd', 1]], lv: [13, 15], name: 'Núi Thất Diệu' } },
        { type: 'kill', mob: 'bachke', n: 1, goal: 'Hạ Bạch Kê Tinh',
          spawn: { at: [0, 0], r: 220, count: 1, mobs: [['bachke', 1]], lv: [16, 16], name: 'Đỉnh Thất Diệu' } }],
      done: [['Cụ Từ Đền Thượng', 'Tiếng gà tắt hẳn, chân thành không nứt thêm. Tốt quá!'],
        ['Cụ Từ Đền Thượng', 'Lá bùa mai rùa này giữ người khỏi âm hồn.']],
      reward: { exp: 1600, silver: 260, gear: { slot: 'phu', q: 3, n: 'Bùa Mai Rùa' } } },

    // ---------------- AN DƯƠNG VƯƠNG: cột đá thề (sau chương 2) ----------------
    { id: 'sq_cotda', map: 'coloa', name: 'Cột đá thề', giver: 'anduong', need: { main: 14 },
      offer: [['An Dương Vương', 'Ngày nhận ngôi, ta dựng cột đá thề giữ đền thờ các vua Hùng.'],
        ['An Dương Vương', 'Người mang tấm bia khắc lời thề về dâng Vua Hùng giúp ta.']],
      remind: [['An Dương Vương', 'Vua Hùng ở Gò Đền làng Văn Lang. Ra bến, lái đò sẽ chở người.']],
      steps: [{ type: 'talk', npc: 'vuahung', map: 'vanlang', goal: 'Mang Bia Đá Thề về Đền Hùng, làng Văn Lang (đi đò ở bến Hoàng Giang)',
        say: [['Vua Hùng', 'Bia đá của Thục Phán gửi về à? Lời thề vẫn còn nguyên, nét khắc cứng như đá núi.'],
          ['Vua Hùng', 'Nước có lúc đổi tên, vua có lúc đổi họ, nhưng người giữ lửa thì chẳng đổi. Người về nói với Thục Phán: các vua Hùng nhận tấm lòng ấy.']] }],
      done: [['An Dương Vương', 'Các vua Hùng đã nhận lời thề. Lòng ta thanh thản rồi.'],
        ['An Dương Vương', 'Lệnh bài Âu Lạc này, người giữ lấy.']],
      reward: { exp: 1200, silver: 300, gear: { slot: 'lenh', q: 3, n: 'Lệnh Bài Âu Lạc' } } }
  ]);
})(window.HK);
