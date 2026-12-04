/* =====================================================================
   maps/datrach.js — CHƯƠNG 4: ĐẦM DẠ TRẠCH (thời Vạn Xuân, thế kỷ VI) — bản 1
   Đầm lầy mênh mông bên sông Cái, lau sậy um tùm, lạch nước chằng chịt. Năm 545 giặc ngoại xâm sang, Lý Nam Đế giao binh quyền
   cho Triệu Quang Phục; ông đưa nghĩa quân vào đầm Dạ Trạch, ngày ẩn đêm đánh, dân gọi là Dạ Trạch Vương.
   Đất này còn gắn với chuyện Chử Đồng Tử – Tiên Dung (đầm Nhất Dạ: cung điện bay về trời trong một đêm).
     Tây       : sông Cái chảy bắc → nam, đường đê ven sông, Bến Đa Hòa (thuyền từ Mê Linh cập bến), làng Đa Hòa, ruộng
     Tây bắc   : Đền Đa Hòa (thờ Chử Đồng Tử, Tiên Dung)
     Bắc       : Rừng Ven Đầm (trăn, kỳ đà)
     Giữa, đông: Đầm Dạ Trạch — Bãi Màn Trò (căn cứ nghĩa quân), Bãi Lau (thủy tặc Hắc Vân), Gò Nhất Dạ (đàn cầu đảo),
                 nối với bờ và với nhau bằng những bờ đất đắp len giữa lau sậy
     Đông nam  : Đồn Hắc Vân bên bờ đầm (Thủy Sứ cầm đầu)
   Tỉ lệ như Cổ Loa, Mê Linh: toạ độ trong tệp là đv thiết kế, ra thế giới nhân K. Nền đất, nước, đường dùng chung cách tô với Mê Linh.
   Mép nước đầm: trường "ướt" (elip + nhiễu, trừ đảo, trừ bờ đắp) → lưới nhị phân → biến đổi khoảng cách (chamfer) ra khoảng cách tới bờ thật.
   ===================================================================== */
(function (HK) {
  'use strict';
  const W = 16000, H = 16000, MC = 8000, PLAY_R = 7300;
  const K = 1.4;
  const U = { uT: { value: 0 } };
  const R = HK.seeded(4404), sr = (a, b) => a + R() * (b - a), pick = a => a[(R() * a.length) | 0];
  const TAU = Math.PI * 2;
  const hyp = (a, b) => Math.sqrt(a * a + b * b);

  // ======================= ẢNH CẢNH VẬT RIÊNG CHƯƠNG 4 =======================
  // Võ Lâm 2: cây đầm lầy, cây đổ mục, cây chết khô, gốc mục, thuyền mui tranh treo đèn, thuyền nan mui cót, lau nước cao, lau bông vàng, sen.
  // Gói trong spr/dt_atlas0.webp (công cụ: _tools/dt_sprcat.py). Dùng thêm ảnh chương 3 (HK.ML_ATLAS) và bộ ảnh VLTK2 của data/map_vl2.js.
  const DT_SPR = {"dt_sam1":{"k":"tree","w":460.1,"h":552.1,"ax":0.4116,"ay":0.0116,"px":[313,375],"r":40},"dt_sam2":{"k":"tree","w":550.0,"h":594.9,"ax":0.5058,"ay":0.0234,"px":[374,405],"r":40},"dt_sam3":{"k":"tree","w":475.1,"h":531.8,"ax":0.3851,"ay":0.0161,"px":[323,362],"r":35},"dt_gomuc":{"k":"prop","w":501.8,"h":306.0,"ax":0.5,"ay":0.2,"px":[401,245],"r":50},"dt_caykho1":{"k":"tree","w":385.2,"h":441.9,"ax":0.425,"ay":0.0387,"px":[262,300],"r":30},"dt_caykho2":{"k":"tree","w":401.2,"h":463.3,"ax":0.0373,"ay":0.0277,"px":[273,315],"r":30},"dt_gockho":{"k":"prop","w":368.1,"h":232.2,"ax":0.5,"ay":0.18,"px":[313,197],"r":40},"dt_mui0":{"k":"prop","w":655.9,"h":367.0,"ax":0.5,"ay":0.28,"px":[525,294]},"dt_mui1":{"k":"prop","w":690.2,"h":368.1,"ax":0.5,"ay":0.28,"px":[552,294]},"dt_nan0":{"k":"prop","w":317.8,"h":244.0,"ax":0.5,"ay":0.3,"px":[286,220]},"dt_nan1":{"k":"prop","w":463.3,"h":344.5,"ax":0.5,"ay":0.3,"px":[417,310]},"dt_nan2":{"k":"prop","w":452.6,"h":310.3,"ax":0.5,"ay":0.3,"px":[407,279]},"dt_lauv0":{"k":"grass","w":181.9,"h":375.6,"ax":0.4765,"ay":0.3989,"px":[170,351]},"dt_lauv1":{"k":"grass","w":139.1,"h":271.8,"ax":0.3077,"ay":0.5,"px":[130,254]},"dt_lauv2":{"k":"grass","w":82.4,"h":299.6,"ax":0.4935,"ay":0.4679,"px":[77,280]},"dt_lauv3":{"k":"grass","w":100.6,"h":380.9,"ax":0.4043,"ay":0.4298,"px":[94,356]},"dt_lauy0":{"k":"grass","w":107.0,"h":131.6,"ax":0.43,"ay":0.1301,"px":[100,123]},"dt_lauy1":{"k":"grass","w":154.1,"h":146.6,"ax":0.4097,"ay":0.1387,"px":[144,137]},"dt_lauy2":{"k":"grass","w":140.2,"h":177.6,"ax":0.6031,"ay":0.1084,"px":[131,166]},"dt_lauy3":{"k":"grass","w":156.2,"h":172.3,"ax":0.3836,"ay":0.0994,"px":[146,161]},"dt_laux0":{"k":"grass","w":126.3,"h":171.2,"ax":0.4831,"ay":0.0188,"px":[118,160]},"dt_laux1":{"k":"grass","w":154.1,"h":179.8,"ax":0.4097,"ay":0.0893,"px":[144,168]},"dt_sen1":{"k":"grass","w":189.4,"h":170.1,"ax":0.8079,"ay":0.0881,"px":[177,159]},"dt_sen2":{"k":"grass","w":187.2,"h":164.8,"ax":0.3829,"ay":0.1039,"px":[175,154]},"dt_sen3":{"k":"grass","w":160.5,"h":120.9,"ax":0.38,"ay":0.0885,"px":[150,113]},"dt_sen4":{"k":"grass","w":195.8,"h":131.6,"ax":0.5219,"ay":0.0732,"px":[183,123]}};
  const DT_ATLAS = {"dt_sam2":[0,0,0,374,405],"dt_sam1":[0,376,0,313,375],"dt_sam3":[0,691,0,323,362],"dt_lauv3":[0,1016,0,94,356],"dt_lauv0":[0,1112,0,170,351],"dt_caykho2":[0,1284,0,273,315],"dt_nan1":[0,1559,0,417,310],"dt_caykho1":[0,0,407,262,300],"dt_mui0":[0,264,407,525,294],"dt_mui1":[0,791,407,552,294],"dt_lauv2":[0,1345,407,77,280],"dt_nan2":[0,1424,407,407,279],"dt_lauv1":[0,1833,407,130,254],"dt_gomuc":[0,0,709,401,245],"dt_nan0":[0,403,709,286,220],"dt_gockho":[0,691,709,313,197],"dt_laux1":[0,1006,709,144,168],"dt_lauy2":[0,1152,709,131,166],"dt_lauy3":[0,1285,709,146,161],"dt_laux0":[0,1433,709,118,160],"dt_sen1":[0,1553,709,177,159],"dt_sen2":[0,1732,709,175,154],"dt_lauy1":[0,0,956,144,137],"dt_lauy0":[0,1909,709,100,123],"dt_sen4":[0,146,956,183,123],"dt_sen3":[0,331,956,150,113]};   // khóa: [trang, x, y, rộng, cao]
  async function dtAtlas() {
    const VL = HK.VL, pages = await Promise.all([0].map(i => new Promise(res => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = VL.base + 'spr/dt_atlas' + i + '.webp'; })));
    for (const k in DT_ATLAS) {
      const [p, x, y, w, h] = DT_ATLAS[k], path = 'spr/' + k + '.webp', img = pages[p]; if (!img) { console.warn('Không tải được spr/dt_atlas' + p + '.webp'); delete HK.SP.man[k]; continue; }
      if (VL.tex[path] && VL.tex[path].image) continue;
      const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(img, x, y, w, h, 0, 0, w, h);
      const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; VL.tex[path] = t;
    }
  }

  // ======================= NƯỚC: SÔNG CÁI (tây) + ĐẦM DẠ TRẠCH =======================
  const riverX = z => 1450 + 220 * Math.sin(z / 2600 + 0.3) + 90 * Math.sin(z / 900 - 1.0), RIVER_W = 330;
  const inRiver = (x, z, pad) => Math.abs(x - riverX(z)) < RIVER_W + (pad || 0);
  const SWAMP = { x: 9800, z: 8500, rx: 4300, rz: 4100 };
  const ISLES = [
    { id: 'base', x: 9300, z: 6500, r: 1050, ph: 0.6 },    // Bãi Màn Trò: căn cứ nghĩa quân
    { id: 'go', x: 12500, z: 9300, r: 860, ph: 1.9 },      // Gò Nhất Dạ: đàn cầu đảo, nền cung xưa
    { id: 'lau', x: 8900, z: 10300, r: 1150, ph: 2.7 },    // Bãi Lau
    { id: 'i1', x: 11300, z: 6150, r: 380, ph: 0.2 }, { id: 'i2', x: 7000, z: 9200, r: 300, ph: 1.1 }, { id: 'i3', x: 11700, z: 11350, r: 330, ph: 2.2 },
    { id: 'i4', x: 13300, z: 7300, r: 300, ph: 3.1 }, { id: 'i5', x: 6900, z: 5900, r: 260, ph: 0.9 }, { id: 'i6', x: 10700, z: 8300, r: 260, ph: 1.7 }, { id: 'i7', x: 13000, z: 11000, r: 240, ph: 2.6 }
  ];
  const isleR = (s, a) => s.r * (1 + 0.12 * Math.sin(3 * a + s.ph) + 0.07 * Math.sin(5 * a + 2 * s.ph) + 0.035 * Math.sin(9 * a + 3 * s.ph));
  const isleD = (s, x, z) => { const dx = x - s.x, dz = z - s.z; return hyp(dx, dz) - isleR(s, Math.atan2(dz, dx)); };   // âm = trên đảo
  const BASE = ISLES[0], GO = ISLES[1], LAU = ISLES[2];
  const inIsle = (s, x, z, pad) => isleD(s, x, z) < (pad || 0);
  const WATER_Y = 2;
  const bankN = (x, z) => 21 * HK.noise(x / 300 + 3.7, z / 300 - 1.9) + 7 * HK.noise(x / 95 - 8.1, z / 95 + 2.3);

  // ======================= ĐỊA ĐIỂM =======================
  const WHARF = { x: riverX(8300) + RIVER_W + 190, z: 8300 };    // Bến Đa Hòa
  const BEN = { x: WHARF.x + 330, z: WHARF.z + 70 };             // chỗ lên bờ khi tới từ Mê Linh
  const TEMPLE = { x: 3300, z: 6300 };                           // Đền Đa Hòa
  const VIL = { x: 3600, z: 10300, r: 700 };                     // làng Đa Hòa
  const SPAWN = { x: 4250, z: 8550 };
  const LANDING = { x: 4820, z: 8080 };                          // đầu bờ đất vào đầm: Cô Lái Thuyền đợi
  const FIELDS = [{ x0: 2500, z0: 11600, x1: 3700, z1: 12500 }, { x0: 4100, z0: 11800, x1: 5200, z1: 12700 }, { x0: 2500, z0: 4300, x1: 3700, z1: 5150 }];
  const inField = (x, z, pad) => FIELDS.some(f => x > f.x0 - (pad || 0) && x < f.x1 + (pad || 0) && z > f.z0 - (pad || 0) && z < f.z1 + (pad || 0));
  const FOREST = { x: 8600, z: 2900, rx: 3500, rz: 1200 };       // Rừng Ven Đầm
  const inForest = (x, z, pad) => { const u = (x - FOREST.x) / (FOREST.rx + (pad || 0)), v = (z - FOREST.z) / (FOREST.rz + (pad || 0)); return u * u + v * v < 1; };
  const HVD = { x: 11500, z: 13100 }, HVD_R = 820;               // Đồn Hắc Vân
  const DRUM = { x: BASE.x - 160, z: BASE.z + 60 };              // trống đồng nghĩa quân (q35)
  const HQ = { x: BASE.x + 250, z: BASE.z - 360 };               // lán chỉ huy
  const BOAT = { x: LAU.x - 860, z: LAU.z + 120 };               // thuyền thám báo (q30)

  // ======================= ĐƯỜNG =======================
  // bờ đất đắp xuyên đầm (lối của nghĩa quân) — đứng đầu danh sách LANES; mặt nước chừa chúng ra
  const CAUSE = [
    [[LANDING.x - 20, LANDING.z + 20], [5600, 7800], [6400, 7450], [7200, 7120], [7900, 6950], [8520, 6800]],   // bờ tây → Bãi Màn Trò
    [[9250, 7380], [9150, 8150], [9020, 8800], [8950, 9300]],                                                   // Bãi Màn Trò → Bãi Lau
    [[9900, 10100], [10500, 9850], [11200, 9600], [11820, 9400]],                                               // Bãi Lau → Gò Nhất Dạ
    [[9000, 11300], [9150, 11900], [9350, 12500], [9550, 13020]]                                                // Bãi Lau → bờ nam
  ];
  const dyke = []; for (let z = 3000; z <= 13200; z += 1700) dyke.push([riverX(z) + RIVER_W + 260, z]);
  const ROADS = [
    dyke,                                                                                                        // đường đê ven sông Cái
    [[WHARF.x - 40, WHARF.z], [3000, 8450], [SPAWN.x, SPAWN.z], [4600, 8250], [LANDING.x, LANDING.z]],           // bến → ngã ba → đầu bờ đắp
    [[SPAWN.x, SPAWN.z], [4000, 9300], [VIL.x + 250, VIL.z - 380]],                                              // → làng Đa Hòa
    [[SPAWN.x, SPAWN.z], [4000, 7600], [TEMPLE.x + 150, TEMPLE.z + 760]],                                        // → Đền Đa Hòa
    [[TEMPLE.x + 300, TEMPLE.z - 380], [4300, 5200], [5600, 4400], [7000, 3950], [8400, 3700]],                  // đền → Rừng Ven Đầm
    [[VIL.x + 520, VIL.z + 150], [5700, 11000], [6800, 12200], [8100, 12950], [9550, 13050], [HVD.x - HVD_R - 100, HVD.z]]   // làng → bờ nam → Đồn Hắc Vân
  ];
  const LANES = [
    ...CAUSE.map(c => c.slice()),
    [[TEMPLE.x + 150, TEMPLE.z + 760], [TEMPLE.x + 40, TEMPLE.z + 420]],                    // sân đền
    [[VIL.x - 100, VIL.z + 520], [3150, 11550]],                                             // làng → ruộng
    [[8520, 6800], [DRUM.x - 260, DRUM.z + 180], [9250, 7380]],                              // lối trong căn cứ
    [[DRUM.x + 40, DRUM.z - 60], [HQ.x - 60, HQ.z + 260]],                                   // trống → lán chỉ huy
    [[11820, 9400], [GO.x - 260, GO.z + 160]],                                               // lên đàn cầu đảo
    [[8950, 9300], [8900, 10000], [9000, 11300]], [[8900, 10000], [9900, 10100]],            // lối giữa Bãi Lau
    [[8900, 10000], [BOAT.x + 180, BOAT.z]]                                                  // tới thuyền thám báo
  ];

  // đường mòn bo cong ở chỗ rẽ (cắt góc kiểu Chaikin, giữ hai đầu) — như Cổ Loa
  const chaikin = (L, n) => { for (let k = 0; k < n; k++) { const o = [L[0]]; for (let i = 0; i < L.length - 1; i++) { const [ax0, az0] = L[i], [bx, bz] = L[i + 1]; o.push([ax0 * 0.75 + bx * 0.25, az0 * 0.75 + bz * 0.25], [ax0 * 0.25 + bx * 0.75, az0 * 0.25 + bz * 0.75]); } o.push(L[L.length - 1]); L = o; } return L; };
  const segs0 = []; ROADS.forEach(r => { for (let i = 0; i < r.length - 1; i++) segs0.push([r[i][0], r[i][1], r[i + 1][0], r[i + 1][1]]); });
  for (let i = 0; i < ROADS.length; i++) ROADS[i] = chaikin(ROADS[i], 2);
  for (let i = 0; i < LANES.length; i++) if (LANES[i].length > 2) LANES[i] = chaikin(LANES[i], 2);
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

  // ---- mặt nước đầm: trường ướt → lưới → khoảng cách tới bờ ----
  const csegs = []; for (let i = 0; i < CAUSE.length; i++) { const r = LANES[i]; for (let j = 0; j < r.length - 1; j++) csegs.push([r[j][0], r[j][1], r[j + 1][0], r[j + 1][1]]); }
  const causeD = segIndex(csegs);
  const CW = 135;   // nửa bề rộng bờ đắp xuyên đầm (đv thiết kế)
  const SWX0 = 4200, SWX1 = 15300, SWZ0 = 3500, SWZ1 = 13700;   // khung chứa đầm
  function wetRaw(x, z) {   // > 0: trong nước đầm
    const u = (x - SWAMP.x) / SWAMP.rx, v = (z - SWAMP.z) / SWAMP.rz, e = Math.sqrt(u * u + v * v);
    let w = (1 - e) * 3600 + 560 * HK.fbm(x / 1900 + 7.3, z / 1900 - 2.1, 3) + 120 * HK.noise(x / 430 - 3, z / 430 + 5);
    if (w < -500) return w;
    for (const s of ISLES) { const dx = x - s.x, dz = z - s.z; if (dx * dx + dz * dz > s.r * s.r * 3) continue; w = Math.min(w, isleD(s, x, z)); }
    const cd = causeD(x, z); if (cd < 400) w = Math.min(w, cd - CW - 18 * HK.noise(x / 240 + 1, z / 240));
    if (hyp(x - HVD.x, z - HVD.z) < HVD_R + 120) w = Math.min(w, hyp(x - HVD.x, z - HVD.z) - HVD_R - 120);   // nền đồn đắp cao, không ngập
    return w;
  }
  const GC = 32, GW = Math.ceil((SWX1 - SWX0) / GC) + 1, GH = Math.ceil((SWZ1 - SWZ0) / GC) + 1;
  let WG = null;
  function waterGrid() {
    const n = GW * GH, wet = new Uint8Array(n);
    for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) wet[j * GW + i] = wetRaw(SWX0 + i * GC, SWZ0 + j * GC) > 0 ? 1 : 0;
    const dt = inside => {
      const d = new Float32Array(n), a = GC, b = GC * 1.4142; for (let k = 0; k < n; k++) d[k] = wet[k] === (inside ? 1 : 0) ? 1e9 : 0;
      for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) { const k = j * GW + i; let v = d[k]; if (!v) continue;
        if (i > 0) v = Math.min(v, d[k - 1] + a); if (j > 0) { v = Math.min(v, d[k - GW] + a); if (i > 0) v = Math.min(v, d[k - GW - 1] + b); if (i < GW - 1) v = Math.min(v, d[k - GW + 1] + b); } d[k] = v; }
      for (let j = GH - 1; j >= 0; j--) for (let i = GW - 1; i >= 0; i--) { const k = j * GW + i; let v = d[k]; if (!v) continue;
        if (i < GW - 1) v = Math.min(v, d[k + 1] + a); if (j < GH - 1) { v = Math.min(v, d[k + GW] + a); if (i < GW - 1) v = Math.min(v, d[k + GW + 1] + b); if (i > 0) v = Math.min(v, d[k + GW - 1] + b); } d[k] = v; }
      return d;
    };
    const dOut = dt(false), dIn = dt(true), G = new Float32Array(n);
    for (let k = 0; k < n; k++) G[k] = wet[k] ? -(Math.min(dIn[k], 4000) - GC / 2) : Math.min(dOut[k], 4000) - GC / 2;   // dương = trên cạn
    return G;
  }
  const swampD = (x, z) => {
    if (!WG) WG = waterGrid();
    const u = (x - SWX0) / GC, v = (z - SWZ0) / GC; if (u < 0 || v < 0 || u >= GW - 1 || v >= GH - 1) return 3000;
    const i = u | 0, j = v | 0, tu = u - i, tv = v - j, k = j * GW + i;
    return (WG[k] * (1 - tu) + WG[k + 1] * tu) * (1 - tv) + (WG[k + GW] * (1 - tu) + WG[k + GW + 1] * tu) * tv;
  };
  // khoảng cách tới bờ gần nhất (dương = trên bờ) — dùng cho mặt nạ nước, vật cản
  const waterD = (x, z) => Math.min(Math.abs(x - riverX(z)) - RIVER_W, swampD(x, z));
  const inWater = (x, z, pad) => waterD(x, z) < (pad || 0);
  const inSwamp = (x, z, pad) => swampD(x, z) < (pad || 0);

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
  // Cùng lối với nước Văn Lang (bản 9.17) cho hai chương một kiểu. Sông Hát đục phù sa hơn ao.
  const WATER_GL = [
    'uniform sampler2D tWM; uniform float uWS;',
    'float wh(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }',
    'float wn0(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(wh(i), wh(i + vec2(1.0, 0.0)), f.x), mix(wh(i + vec2(0.0, 1.0)), wh(i + vec2(1.0, 1.0)), f.x), f.y); } float wn(vec2 p){ return 0.5 + (wn0(p) + wn0(mat2(0.8, -0.6, 0.6, 0.8) * p + 19.1) - 1.0) * 0.72; }',
    'float hkWD(vec2 p){ return texture2D(tWM, p * uWS).b * 480.0 - 120.0; }',
    'float hkEdgeN(vec2 p){ return wn(p * 0.02) * 0.6 + wn(p * 0.07) * 0.4; }',
    'float hkWaterA(vec2 p){ float ds = hkWD(p) + (hkEdgeN(p) - 0.5) * 34.0; return smoothstep(-34.0, 26.0, ds) * smoothstep(-20.0, 70.0, ds); }'].join('\n');
  const RIVER_X0 = 2500 * K, RIVER_X1 = 3200 * K;   // Dạ Trạch: sông Cái ở phía tây (x nhỏ, chảy, đục phù sa); đầm lặng, xanh rêu sẫm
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
        '  float isR = 1.0 - smoothstep(' + RIVER_X0.toFixed(1) + ', ' + RIVER_X1.toFixed(1) + ', p.x);',
        '  vec2 q = p - vec2(0.0, t * 42.0) * isR;',                                   // sông chảy theo trục z
        '  float h0 = rh(q, t), hx = rh(q + vec2(5.0, 0.0), t), hz = rh(q + vec2(0.0, 5.0), t);',
        '  vec3 N = normalize(vec3((h0 - hx) * 1.7, 1.0, (h0 - hz) * 1.7)); vec3 V = normalize(cameraPosition - vW);',
        '  float fr = pow(1.0 - max(dot(N, V), 0.0), 2.0);',
        '  vec3 cS = mix(vec3(0.31, 0.37, 0.24), vec3(0.40, 0.38, 0.26), isR);',      // nông: lộ bùn cát (hào xanh rêu, sông nâu phù sa)
        '  vec3 cM = mix(vec3(0.16, 0.25, 0.18), vec3(0.26, 0.32, 0.25), isR);',
        '  vec3 cD = mix(vec3(0.08, 0.15, 0.12), vec3(0.15, 0.23, 0.2), isR);',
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
    mat.customProgramCacheKey = () => 'dtground1' + (opt.hill ? 'h' : '');
    return mat;
  }
  function height(x, z) {
    const d = hyp(x - MC, z - MC) - PLAY_R; if (d <= 0) return 0;
    const t = Math.min(1, d / 700);
    let h = t * t * 620 * (0.7 + 0.3 * (HK.noise(x / 300, z / 300) * 0.5 + 0.5)) + Math.max(0, d - 720) * 0.17 + HK.noise(x / 900, z / 900) * 90 * t;
    const rv = Math.abs(x - riverX(z)) - RIVER_W; if (rv < 1100) h *= HK.smooth(40, 1100, rv);   // sông Hát chảy ra giữa thung lũng hai dãy đồi
    return h;
  }


  // ======================= DỰNG =======================
  async function build(WD) {
    const scene0 = HK.R.scene, root = new THREE.Group(), scene = root, low = HK.R.GFX.lv === 'thap', SP = HK.SP, T0 = performance.now();
    root.scale.setScalar(K); scene0.add(root);   // lưới 3D dựng theo đv thiết kế, nhóm root phóng ra đv thế giới
    const wd = { blockFn: fn => WD.blockFn((x, z) => fn(x / K, z / K)), blockCircle: (x, z, r) => WD.blockCircle(x * K, z * K, r * K), blocked: (x, z) => WD.blocked(x * K, z * K) };
    const KX = o => Object.assign({}, o, { x: o.x * K, z: o.z * K });
    await SP.load(); SP.clear(); SP.pitch = HK.cam.pitch; WD.skipped = 0;
    if (HK.ML_ATLAS) { Object.assign(SP.man, HK.ML_ATLAS.SPR); await HK.ML_ATLAS.load(); }
    Object.assign(SP.man, DT_SPR); await dtAtlas();
    // bộ ảnh VLTK2 của data/map_vl2.js: lau, sen, cây (ảnh đứng) + mảng nổi trên nước, ảnh động gợn sóng, ánh nước, sương, cá (HK.ASP)
    const V2 = HK.MAP_VL2 ? await HK.MAP_VL2.load() : null;
    if (V2 && V2.A) for (const k in HK.MAP_VL2.MAN.up) { const e = HK.MAP_VL2.MAN.up[k]; SP.man[k] = Object.assign({ k: e.k, w: e.w, h: e.h, ax: e.ax, ay: e.ay }, e.r ? { r: e.r } : {}); }
    const ASP = V2 && V2.B && HK.ASP ? HK.ASP : null; if (ASP) ASP.items = [];
    const has = k => !!SP.man[k];
    const LAU_K = ['lau1', 'lau2', 'lau_nuoc', 'ml_lau3', 'dt_lauv0', 'dt_lauv1', 'dt_lauv2', 'dt_lauv3', 'dt_lauy0', 'dt_lauy2', 'dt_lauy3', 'dt_laux0', 'dt_laux1', 'dt_lauv0'].concat(has('v2_lau0') ? ['v2_lau0', 'v2_lau1', 'v2_lau2', 'v2_lau3', 'v2_lau4', 'v2_lau5', 'v2_lnuoc0', 'v2_lnuoc1'] : []).filter(has);
    const LAU_DRY = ['dt_lauy0', 'dt_lauy1', 'dt_lauy2', 'dt_lauy3', 'dt_laux0', 'dt_laux1', 'lau1', 'lau2', 'ml_lau3'].concat(has('v2_lau2') ? ['v2_lau2', 'v2_lau3'] : []).filter(has);
    const SEN_K = ['sen', 'sung', 'dt_sen1', 'dt_sen2', 'dt_sen3', 'dt_sen4', 'dt_sen1'].concat(has('v2_sen0') ? ['v2_sen0', 'v2_sen1', 'v2_sen2'] : []).filter(has);
    const SWT = ['ml_dam', 'dt_sam1', 'dt_sam2', 'dt_sam3', 'ml_dam', 'lieu'];   // cây đầm lầy
    const ZONES = [
      { name: 'Trống Đồng Dạ Trạch', x: DRUM.x, z: DRUM.z, r: 220 }, { name: 'Lán Chỉ Huy', x: HQ.x, z: HQ.z, r: 420 }, { name: 'Bãi Màn Trò', x: BASE.x, z: BASE.z, r: BASE.r + 150 },
      { name: 'Đàn Cầu Đảo', x: GO.x, z: GO.z, r: 320 }, { name: 'Gò Nhất Dạ', x: GO.x, z: GO.z, r: GO.r + 150 }, { name: 'Bãi Lau', x: LAU.x, z: LAU.z, r: LAU.r + 150 },
      { name: 'Đền Đa Hòa', x: TEMPLE.x, z: TEMPLE.z + 250, r: 900 }, { name: 'Bến Đa Hòa', x: WHARF.x + 150, z: WHARF.z, r: 620 }, { name: 'Sông Cái', x: riverX(6000), z: 6000, r: 750 },
      { name: 'Làng Đa Hòa', x: VIL.x, z: VIL.z, r: VIL.r + 500 }, { name: 'Ruộng Đa Hòa', x: 3700, z: 12100, r: 1300 },
      { name: 'Đồn Hắc Vân', x: HVD.x, z: HVD.z, r: HVD_R + 250 }, { name: 'Rừng Ven Đầm', x: FOREST.x, z: FOREST.z, r: 2700 },
      { name: 'Bờ Đắp Xuyên Đầm', x: 6600, z: 7400, r: 1500 }, { name: 'Đầm Dạ Trạch', x: SWAMP.x, z: SWAMP.z, r: 4500 },
      { name: 'Đất Dạ Trạch', x: MC, z: MC, r: 20000 }
    ];

    // ---- mặt nạ nền. A: R cỏ sẫm, G cỏ úa, B đất nện, A đường | B: R bùn, G ẩm ven nước, B khoảng cách vào nước, A đường cái ----
    const MS = low ? 512 : 1024, ma = new Uint8ClampedArray(MS * MS * 4), mb = new Uint8ClampedArray(MS * MS * 4);
    const yards = [];   // [x, z, r, độ đất]
    const paint = () => {
      const YB = 1000, ybk = new Map();
      for (const y of yards) { const rx = y[2], rz = y[2] * 0.8; for (let bj = Math.floor((y[1] - rz) / YB); bj <= Math.floor((y[1] + rz) / YB); bj++) for (let bi = Math.floor((y[0] - rx) / YB); bi <= Math.floor((y[0] + rx) / YB); bi++) { const k = bj * 100 + bi; if (!ybk.has(k)) ybk.set(k, []); ybk.get(k).push(y); } }
      const FN = 256, FS = W / FN, FA = new Float32Array((FN + 1) * (FN + 1)), FB = new Float32Array((FN + 1) * (FN + 1)), FC = new Float32Array((FN + 1) * (FN + 1));
      for (let fj = 0; fj <= FN; fj++) for (let fi = 0; fi <= FN; fi++) { const fx = fi * FS, fz = fj * FS, k = fj * (FN + 1) + fi; FA[k] = HK.fbm(fx / 1500 + 4, fz / 1500 - 2, 3); FB[k] = HK.fbm(fx / 1100 + 13, fz / 1100 - 4, 3); FC[k] = HK.fbm(fx / 520 - 3, fz / 520 + 11, 2); }
      const fLerp = (F, x, z) => { const u = x / FS, v = z / FS, i0 = Math.min(FN - 1, u | 0), j0 = Math.min(FN - 1, v | 0), tu = u - i0, tv = v - j0, k = j0 * (FN + 1) + i0; return (F[k] * (1 - tu) + F[k + 1] * tu) * (1 - tv) + (F[k + FN + 1] * (1 - tu) + F[k + FN + 2] * tu) * tv; };
      for (let j = 0; j < MS; j++) for (let i = 0; i < MS; i++) {
        const x = (i + 0.5) / MS * W, z = (j + 0.5) / MS * H, p = (j * MS + i) * 4, rc = hyp(x - MC, z - MC);
        let dark = HK.smooth(0.0, 0.36, fLerp(FA, x, z));
        if (inForest(x, z, 250)) dark += 0.55;
        if (rc > PLAY_R - 400) dark += 0.4;
        const fc = fLerp(FC, x, z); let dry = Math.max(HK.smooth(0.15, 0.45, fLerp(FB, x, z)) * 0.8, HK.smooth(0.3, 0.55, fc) * 0.6);
        let dirt = HK.smooth(0.5, 0.7, fc) * 0.32 * HK.smooth(PLAY_R, PLAY_R - 600, rc);
        for (const y of (ybk.get(Math.floor(z / YB) * 100 + Math.floor(x / YB)) || [])) { const ux = (x - y[0]) / y[2]; if (ux > 1 || ux < -1) continue; const uz = (z - y[1]) / (y[2] * 0.8); if (uz > 1 || uz < -1) continue; const d = hyp(ux, uz); if (d < 1) dirt = Math.max(dirt, HK.smooth(1, 0.45, d) * y[3]); }
        // căn cứ, đồn Hắc Vân: đất nện; gò Nhất Dạ: đất đá bạc màu quanh nền cung xưa
        const db = hyp(x - BASE.x, z - BASE.z); if (db < 760) dirt = Math.max(dirt, 0.5 * HK.smooth(760, 300, db) * (0.7 + 0.3 * HK.noise(x / 240, z / 240)));
        const dv = hyp(x - HVD.x, z - HVD.z); if (dv < HVD_R + 200) dirt = Math.max(dirt, 0.82 * HK.smooth(HVD_R + 200, HVD_R - 300, dv));
        const dg = hyp(x - GO.x, z - GO.z); if (dg < 640) { dirt = Math.max(dirt, 0.42 * HK.smooth(560, 220, dg)); dry = Math.max(dry, 0.55 * HK.smooth(640, 260, dg)); }
        const rd = roadD(x, z), ld = laneD(x, z);
        const rw = 64 + 16 * HK.noise(x / 420 + 1.3, z / 420 - 7.1), lw = 36 + 9 * HK.noise(x / 300 - 4.2, z / 300 + 2.6);
        const rsR = rw - rd, rsL = lw - ld, rs = Math.max(rsR, rsL);
        let mud = !HK.DONGQUE && inField(x, z, 30) ? 0.9 : 0, wet = 0;
        let wdd = waterD(x, z); if (wdd < 320) wdd += bankN(x, z);
        if (wdd < 340) { wet = Math.max(wet, HK.smooth(340, 0, wdd) * 0.72); mud = Math.max(mud, HK.smooth(240, 0, wdd) * 0.78); }
        // đất giữa đầm (đảo, bờ đắp): trũng, ẩm, cỏ sẫm; Bãi Lau lầy lội
        const e = hyp((x - SWAMP.x) / SWAMP.rx, (z - SWAMP.z) / SWAMP.rz);
        if (e < 1.05 && wdd > 0) { wet = Math.max(wet, 0.22); dark += 0.18; }
        if (isleD(LAU, x, z) < 0) mud = Math.max(mud, 0.38 * (0.55 + 0.45 * HK.noise(x / 180, z / 180)));
        ma[p] = HK.clamp(dark, 0, 1) * 255; ma[p + 1] = HK.clamp(dry, 0, 1) * 255; ma[p + 2] = HK.clamp(dirt, 0, 1) * 255; ma[p + 3] = HK.clamp((rs + 60) / 180, 0, 1) * 255;
        mb[p] = mud * 255; mb[p + 1] = wet * 255; mb[p + 2] = HK.clamp((120 - wdd * K) / 480, 0, 1) * 255; mb[p + 3] = HK.clamp((rsR - rsL + 25) / 30, 0, 1) * HK.smooth(-80, -20, rsR) * 255;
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
    {   // đồi bao quanh, sông Hát chảy ra giữa thung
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


    // ======================= NƯỚC =======================
    const wm = waterMat(maskB); HK.on('night', k => wm.uniforms.uNight.value = k);
    {
      const pos = [], idx = []; let v = 0; const RW = RIVER_W + WATER_PAD + 40;
      for (let z = -400; z <= H + 400; z += 80) { const cx = riverX(z); pos.push(cx - RW, WATER_Y, z, cx + RW, WATER_Y, z); if (v) idx.push(v - 2, v, v - 1, v - 1, v, v + 1); v += 2; }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
      const river = new THREE.Mesh(g, wm); river.renderOrder = -1.2; river.frustumCulled = false; scene.add(river);
      const g2 = new THREE.PlaneGeometry(SWX1 - SWX0, SWZ1 - SWZ0); g2.rotateX(-Math.PI / 2); g2.translate((SWX0 + SWX1) / 2, WATER_Y, (SWZ0 + SWZ1) / 2);
      const sw = new THREE.Mesh(g2, wm); sw.renderOrder = -1.2; sw.frustumCulled = false; scene.add(sw);
    }
    wd.blockFn((x, z) => inWater(x, z, -30));

    // ======================= RUỘNG LÚA =======================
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


    // ======================= KIẾN TRÚC =======================
    const ADJK = { build: 1.25, prop: 1, tree: 0.93, bamboo: 0.93, bush: 0.85, grass: 0.72, flat: 1 };
    const ADJ = { cho_co: 1.35, den_long: 1.2, cho_den: 1.15, rao_tre: 0.92, rao_go: 0.92, bu_nhin: 0.85, thuyen_chai: 0.8, thuyen_mai: 0.8, mai_tranh: 1.05, cho_lan: 1.1, sap_qua: 1.1 };
    const adj = k => ADJ[k] || ADJK[(SP.man[k] || {}).k] || 1;
    const ITEMS = [];
    const A = (k, x, z, o) => { o = o || {}; const o2 = Object.assign({}, o, { s: (o.s || 1) * adj(k) * K }); if (o.y) o2.y = o.y * K; const it = SP.add(k, x * K, z * K, o2); if (!it) return null; const d = { key: k, x, z, s: it.s / K, flip: it.flip, e: it.e, o }; ITEMS.push(d); return d; };
    const footK = (k, x, z, s, flip, sh) => SP.foot(k, x, z, (s || 1) * adj(k), flip, sh);
    const foot = it => it && it.e.fp ? SP.foot(it.key, it.x, it.z, it.s, it.flip, 1) : null;
    const houses = [];
    const house = (k, x, z, o) => { const it = A(k, x, z, o); if (!it) return null; const Pf = foot(it); houses.push({ it, P: Pf }); if (Pf) { const cx = (Pf[0][0] + Pf[2][0]) / 2, cz = (Pf[0][1] + Pf[2][1]) / 2, rr = Math.max(Math.abs(Pf[2][0] - Pf[0][0]), 300) * 0.75; yards.push([cx, cz + 90, rr, (o && o.dirt) || 0.7]); } return it; };
    const fits = (k, x, z, s, flip, pad) => {   // nền nhà không đè đường, nước, nhà khác
      const Pf = footK(k, x, z, s, flip, 1.12); if (!Pf) return true;
      const pts = [...Pf, [(Pf[0][0] + Pf[1][0]) / 2, (Pf[0][1] + Pf[1][1]) / 2], [(Pf[1][0] + Pf[2][0]) / 2, (Pf[1][1] + Pf[2][1]) / 2], [(Pf[2][0] + Pf[3][0]) / 2, (Pf[2][1] + Pf[3][1]) / 2], [(Pf[3][0] + Pf[0][0]) / 2, (Pf[3][1] + Pf[0][1]) / 2], [x, z]];
      return pts.every(([px, pz]) => !wd.blocked(px, pz) && pathD(px, pz) > (pad || 70) && !inWater(px, pz, 90) && !inField(px, pz, 40) && hyp(px - MC, pz - MC) < PLAY_R - 250);
    };
    const tryHouse = (k, x, z, o) => { o = o || {}; const s = o.s || 1; if (!fits(k, x, z, s, !!o.flip, o.pad)) return null; return house(k, x, z, o); };
    const near = (k, x, z, rad, o, n) => { for (let t = 0; t < (n || 16); t++) { const a = sr(0, TAU), d = t ? sr(0, rad) : 0, it = tryHouse(k, x + Math.cos(a) * d, z + Math.sin(a) * d * 0.8, o); if (it) return it; } WD.skipped++; return null; };
    const okP = (x, z, rd) => !wd.blocked(x, z) && pathD(x, z) > (rd || 80) && !inWater(x, z, 70) && hyp(x - MC, z - MC) < PLAY_R - 200;
    const put = (k, x, z, o) => { if (!okP(x, z, o && o.rd)) { WD.skipped++; return null; } return A(k, x, z, o); };
    const HS = { nt_dan1: 0.95, nt_dan2: 0.95, nha_san: 0.78, leu_tranh: 0.95, leu_go: 0.9, mai_tranh: 1, nt_congdong: 0.85 };
    const SL = 0.55;   // rào vẽ chéo theo góc nhìn: nối theo đường dốc ±0.55
    const fenceLine = (x0, z0, x1, z1, k, gapAt) => { const L = Math.abs(x1 - x0), n = Math.max(1, Math.round(L / 92)); for (let i = 0; i < n; i++) { if (gapAt != null && Math.abs(i - gapAt) < 1) continue; const t = (i + 0.5) / n; put(k || 'rao_tre', x0 + (x1 - x0) * t, z0 + (z1 - z0) * t, { s: 0.85, flip: (z1 - z0) * (x1 - x0) > 0, rd: 40, block: false }); } };
    const free0 = (x, z) => !houses.some(h => h.P && SP.inPoly(h.P, x, z));
    const garden = (cx, cz, hw, kind) => {
      const hz = hw * SL, ok = [[cx, cz], [cx - hw, cz], [cx + hw, cz], [cx, cz - hz], [cx, cz + hz]].every(([x, z]) => okP(x, z, 70) && free0(x, z));
      if (!ok) return false;
      fenceLine(cx - hw, cz, cx, cz - hz); fenceLine(cx, cz - hz, cx + hw, cz); fenceLine(cx + hw, cz, cx, cz + hz, 0, 1); fenceLine(cx, cz + hz, cx - hw, cz);
      const Kd = kind || pick(['cai', 'ngo', 'cai']);
      for (let u = -0.6; u <= 0.61; u += 0.3) for (let v = -0.5; v <= 0.51; v += 0.5) { const x = cx + (u + v) * hw * 0.62, z = cz + (v - u) * hz * 0.62; A(Kd, x, z, { block: false, s: sr(0.85, 1.05), flip: R() < 0.5 }); }
      A('dc_dat', cx, cz, { block: false, s: hw / 150, flip: R() < 0.5 });
      return true;
    };

    // điểm mép đảo theo hướng a (đi từ tâm ra tới khi gặp nước) — đặt cầu tàu, thuyền
    const shoreAt = (c, a, inset) => { for (let d = 200; d < 2200; d += 20) { const x = c.x + Math.cos(a) * d, z = c.z + Math.sin(a) * d; if (inSwamp(x, z, 0)) return { x: c.x + Math.cos(a) * (d - (inset || 0)), z: c.z + Math.sin(a) * (d - (inset || 0)), d }; } return null; };

    // --- Đền Đa Hòa: thờ Chử Đồng Tử, Tiên Dung ---
    house('dinh_lang', TEMPLE.x, TEMPLE.z, { s: 0.56, dirt: 0.9 }); yards.push([TEMPLE.x, TEMPLE.z + 560, 640, 0.85]);
    put('hac_dong', TEMPLE.x - 260, TEMPLE.z + 380, { rd: 40 }); put('hac_dong', TEMPLE.x + 300, TEMPLE.z + 380, { flip: true, rd: 40 });
    put('den_da', TEMPLE.x - 560, TEMPLE.z + 470, { rd: 50 }); put('den_da', TEMPLE.x + 600, TEMPLE.z + 470, { rd: 50, flip: true });
    put('tru_bieu', TEMPLE.x - 330, TEMPLE.z + 920, { rd: 40 }); put('tru_bieu', TEMPLE.x + 380, TEMPLE.z + 920, { rd: 40, flip: true });
    put('cay_neu', TEMPLE.x - 150, TEMPLE.z + 840, { s: 1.15, rd: 40 });
    for (const [dx, dz] of [[-720, 160], [760, 200], [-820, 640], [700, 760]]) for (let i = 0; i < 3; i++) put(pick(['hoagiay', 'bui_hoatrang', 'hoahong', 'sw_hoa']), TEMPLE.x + dx + sr(-70, 70), TEMPLE.z + dz + sr(-40, 40), { block: false, rd: 40, s: sr(0.62, 0.8) });
    // hồ bán nguyệt trước đền: sen
    for (let i = 0; i < 6; i++) put(pick(['sen', 'dt_sen2', 'dt_sen4']), TEMPLE.x - 620 + sr(-120, 120), TEMPLE.z + 1060 + sr(-60, 60), { block: false, rd: 40 });

    // --- Bến Đa Hòa ---
    A('ml_cauca1', riverX(WHARF.z - 60) + RIVER_W + 30, WHARF.z - 60, { s: 0.72, block: false });   // cầu tàu sàn gỗ trên cọc
    A('dt_mui0', riverX(WHARF.z + 150) + 70, WHARF.z + 170, { block: false, s: 0.8 }); A('thuyen_chai', riverX(WHARF.z - 280) + 40, WHARF.z - 290, { block: false, flip: true });
    for (const z of [4300, 6300, 10700, 12300]) A(pick(['thuyen_chai', 'dt_nan0', 'dt_nan1', 'thuyen_mai', 'dt_mui1']), riverX(z) + sr(-80, 80), z, { block: false, s: sr(0.72, 0.85), flip: R() < 0.5 });
    near('leu_tranh', WHARF.x + 280, WHARF.z - 430, 60, { s: 0.95, pad: 60 }); put('luoi_ca', WHARF.x + 160, WHARF.z + 420, { s: 0.9, rd: 50 }); put('ro_tre', WHARF.x + 300, WHARF.z + 520, { s: 0.75, rd: 40 });
    put('thung_chai', WHARF.x + 60, WHARF.z - 230, { rd: 40 }); put('den_tranh', WHARF.x + 150, WHARF.z - 170, { rd: 40 }); A('da_giat', riverX(WHARF.z + 300) + RIVER_W - 10, WHARF.z + 300, { block: false });
    yards.push([WHARF.x + 120, WHARF.z, 360, 0.55]); put('ml_phoido', WHARF.x + 440, WHARF.z + 300, { rd: 40, s: 0.85 });
    { const T = { x: WHARF.x + 600, z: WHARF.z - 800 };   // xưởng thuyền: thuyền nan úp trên bờ, gỗ mục, củi
      put('dt_nan2', T.x, T.z, { rd: 40, s: 0.75 }); put('ml_cui', T.x + 230, T.z + 140, { rd: 40 }); put('dt_gomuc', T.x - 260, T.z + 90, { rd: 40, s: 0.6 }); put('cui', T.x + 60, T.z + 230, { rd: 40 }); yards.push([T.x, T.z + 80, 320, 0.6]); }
    // xóm chài ven sông
    for (const [z, k, cz] of [[5400, 'ml_nsan1', 1], [11500, 'ml_nsan0', 2]]) { const x = riverX(z) + RIVER_W + 430;
      if (tryHouse(k, x, z, { s: 0.72, flip: false, pad: 70, dirt: 0.55 })) { A('ml_cauca' + cz, riverX(z + 260) + RIVER_W + 20, z + 260, { s: 0.6, block: false, flip: cz === 1 }   /* bản 94: cầu tàu đủ hai đoạn, đoạn nối thêm chìa ra sông (phía tây) */); put('luoi_ca', x + 300, z + 260, { rd: 40, s: 0.85 }); put('ml_ro', x + 220, z - 260, { rd: 40, s: 0.6 }); A('dt_nan0', riverX(z + 380) + 60, z + 380, { block: false, s: 0.8 }); } }

    // --- Làng Đa Hòa: nhà sàn, nhà tranh quây quanh sân, giếng, lưới đánh cá, rơm ---
    yards.push([VIL.x, VIL.z, VIL.r * 0.6, 0.72]);
    { const VK = ['nha_san', 'nt_dan1', 'mai_tranh', 'nt_dan2', 'nha_san', 'mai_tranh', 'nt_dan1'], vh = [];
      for (let i = 0; i < 7; i++) { const a0 = -Math.PI / 2 + (i + 0.5) / 7 * TAU + 0.25;
        for (let t = 0; t < 18; t++) { const a = a0 + sr(-0.25, 0.25) * (t ? 1 : 0.2), r = VIL.r * sr(0.85, 1.08) + (t > 9 ? 140 : 0), k = t > 12 ? pick(VK) : VK[i], x = VIL.x + Math.cos(a) * r, z = VIL.z + Math.sin(a) * r * 0.85;
          const it = tryHouse(k, x, z, { s: HS[k] || 1, flip: Math.cos(a) < 0, pad: 75, dirt: 0.7 }); if (it) { vh.push(it); break; } } }
      put('gieng_da', VIL.x + 40, VIL.z - 30, { s: 0.95, rd: 50 }); put('chum_nuoc', VIL.x + 170, VIL.z + 110, { rd: 40, s: 0.85 });
      put('luoi_ca', VIL.x - 250, VIL.z + 80, { rd: 40 }); put('day_phoi', VIL.x + 260, VIL.z - 120, { rd: 40, s: 0.9 }); put('ml_phoido', VIL.x - 140, VIL.z - 300, { rd: 40, s: 0.85 });
      put('dong_rom', VIL.x - 300, VIL.z - 180, { rd: 40 }); put('ro_tre', VIL.x + 80, VIL.z + 250, { rd: 40, s: 0.8 }); put('gian_bau', VIL.x + 330, VIL.z + 240, { rd: 40, s: 0.85 }); put('ml_ro', VIL.x - 60, VIL.z + 330, { rd: 30, s: 0.55 });
      for (const [dx, dz] of [[-420, -360], [380, -380], [-500, 320]]) put('den_tranh', VIL.x + dx, VIL.z + dz, { rd: 40 });
      for (let i = 0, g = 0; i < 12 && g < 2; i++) { const a = sr(0, TAU), r = VIL.r + sr(330, 450); if (garden(VIL.x + Math.cos(a) * r, VIL.z + Math.sin(a) * r * 0.85, sr(160, 200))) g++; }
      for (let i = 0, n = 0; i < 30 && n < 3; i++) { const a = sr(0, TAU), r = VIL.r + sr(380, 640), x = VIL.x + Math.cos(a) * r, z = VIL.z + Math.sin(a) * r * 0.85; if (okP(x, z, 90) && free0(x, z) && !inField(x, z, 120)) { A(pick(['ml_ruongmau1', 'ml_ruongmau2', 'ml_ruongmau3']), x, z, { block: false, s: sr(0.9, 1.15), flip: R() < 0.5 }); n++; } }
      WD.vilHouses = vh.length; }

    // --- Bãi Màn Trò: căn cứ nghĩa quân giữa đầm (lán tranh, chòi canh, trống đồng, cầu tàu, thuyền) ---
    house('ml_nhatruong', HQ.x, HQ.z, { s: 0.72, dirt: 0.85 });
    A('lat_da', DRUM.x, DRUM.z + 10, { s: 0.9, block: false }); A('trong_dong', DRUM.x, DRUM.z, { s: 1.0 }); yards.push([DRUM.x, DRUM.z, 320, 0.85]);
    house('cot_co', DRUM.x - 360, DRUM.z - 300, { s: 0.42, dirt: 0.7 });
    const BASE_TORCH = [];
    for (const [a, r, k] of [[-2.65, 640, 'leu_tranh'], [-2.1, 700, 'mai_tranh'], [2.45, 640, 'ml_nsan1'], [0.35, 660, 'leu_tranh'], [1.15, 620, 'mai_tranh'], [-0.75, 700, 'leu_go'], [1.85, 700, 'leu_tranh']]) {
      const it = near(k, BASE.x + Math.cos(a) * r, BASE.z + Math.sin(a) * r * 0.85, 90, { s: (HS[k] || 0.8) * 0.85, flip: Math.cos(a) > 0, pad: 55, dirt: 0.6 });
      if (it) BASE_TORCH.push([it.x + 140 * (it.flip ? -1 : 1), it.z + 160]); }
    near('nt_thapcanh', BASE.x + 600, BASE.z + 330, 90, { s: 0.55, pad: 50, dirt: 0.5 });   // chòi canh nhìn ra đầm
    near('nt_thapcanh', BASE.x - 620, BASE.z - 420, 90, { s: 0.5, pad: 50, dirt: 0.5, flip: true });
    { const KT = { x: BASE.x + 400, z: BASE.z + 80 };   // bếp: nồi nấu, chum nước, củi, bao gạo
      put('bep_lua', KT.x, KT.z, { rd: 40 }); put('chum_nuoc', KT.x + 170, KT.z - 40, { rd: 40, s: 0.85 }); put('cho_chum', KT.x - 150, KT.z + 70, { rd: 40 }); put('ml_cui', KT.x + 140, KT.z + 150, { rd: 40 }); put('ml_bao1', KT.x - 70, KT.z - 140, { rd: 40 }); }
    put('gia_vk', DRUM.x - 230, DRUM.z + 250, { rd: 40 }); put('gia_vk', DRUM.x + 340, DRUM.z - 120, { rd: 40, flip: true }); put('ml_hopten', HQ.x + 380, HQ.z + 160, { rd: 40 }); put('ml_hopten', HQ.x - 420, HQ.z + 100, { rd: 40, flip: true });
    put('ml_giado', BASE.x - 300, BASE.z + 560, { rd: 50 }); put('hinh_nom', BASE.x + 130, BASE.z + 520, { s: 0.85, rd: 40 }); put('bia_tap', BASE.x + 300, BASE.z + 560, { rd: 40 });
    { const L = { x: BASE.x - 520, z: BASE.z + 300 }; put('phoi_thuoc', L.x - 110, L.z - 60, { rd: 40 }); put('phoi_thuoc', L.x + 120, L.z - 90, { rd: 40, flip: true }); put('cho_chum', L.x - 160, L.z + 110, { rd: 30, s: 0.8 }); }   // lán thuốc của Bà Lang
    // cầu tàu ẩn phía bắc đảo: thuyền mui, thuyền nan (thuyền nhẹ đi đêm theo lạch)
    for (const [a, k, kb] of [[-1.35, 'ml_cauca2', 'dt_mui0'], [-0.55, null, 'dt_nan1'], [-2.2, null, 'dt_nan0']]) { const s = shoreAt(BASE, a, -40); if (!s) continue;
      if (k) A(k, s.x - Math.cos(a) * 60, s.z - Math.sin(a) * 60, { s: 0.6, block: false, flip: Math.cos(a) < 0 });
      A(kb, s.x + Math.cos(a) * 170, s.z + Math.sin(a) * 120, { block: false, s: 0.75, flip: Math.cos(a) < 0 }); }

    // --- Gò Nhất Dạ: nền cung xưa (tường gạch đổ, tượng đá, cổng đá), đa cổ thụ, đàn cầu đảo ---
    A('san_ds_lon', GO.x, GO.z, { s: 0.6 }); yards.push([GO.x, GO.z, 460, 0.65]);
    A('den_da2', GO.x - 240, GO.z - 120, { s: 0.9 }); A('den_da2', GO.x + 250, GO.z - 110, { s: 0.9, flip: true });
    put('hac_dong', GO.x - 330, GO.z + 210, { rd: 30 }); put('hac_dong', GO.x + 360, GO.z + 220, { rd: 30, flip: true });
    for (const [a, r, k, s] of [[-2.4, 560, 'tuong_gach_1', 0.75], [-1.7, 600, 'tuong_gach_3', 0.8], [-0.9, 560, 'tuong_gach_1', 0.7], [0.5, 620, 'tuong_gach_3', 0.7], [2.9, 600, 'tuong_gach_1', 0.75], [1.9, 640, 'ml_tuongda', 0.85], [-0.2, 680, 'ml_tuongda', 0.8], [2.4, 520, 'ml_dachong', 0.8], [-1.2, 700, 'ml_da3', 0.8]])
      put(k, GO.x + Math.cos(a) * r, GO.z + Math.sin(a) * r * 0.85, { rd: 60, s, flip: Math.cos(a) > 0 });
    put('ml_dacong', GO.x - 470, GO.z + 330, { rd: 70, s: 0.85 });
    for (let i = 0; i < 10; i++) { const a = sr(0, TAU), r = sr(250, 700), x = GO.x + Math.cos(a) * r, z = GO.z + Math.sin(a) * r * 0.85; if (okP(x, z, 60)) A(pick(['dc_datda', 'dc_coda', 'reu_dan', 'dc_soi2', 'dc_coda2']), x, z, { block: false, s: sr(0.8, 1.1), flip: R() < 0.5 }); }

    // --- Bãi Lau: lán đổ của bọn thủy tặc Hắc Vân, cờ dò lạch ---
    { const L = { x: LAU.x + 260, z: LAU.z + 380 }; near('leu_tranh', L.x, L.z, 120, { s: 0.8, pad: 60, dirt: 0.5 }); put('bep_lua', L.x - 240, L.z + 220, { rd: 40 }); put('ml_vukhi2', L.x + 260, L.z + 230, { rd: 40, block: false }); put('dt_gockho', L.x - 420, L.z - 60, { rd: 40, s: 0.7 }); put('ml_bao2', L.x + 120, L.z + 300, { rd: 40 }); }
    // thuyền thám báo mắc cạn ở mép tây Bãi Lau (q30): vật chạm đứng trên bờ, thuyền nằm dưới nước
    const boatS = shoreAt(LAU, Math.PI + 0.12, 90) || { x: BOAT.x, z: BOAT.z }, BOATP = { x: boatS.x, z: boatS.z };
    A('dt_nan1', boatS.x - 240, boatS.z + 30, { block: false, s: 0.8, flip: true });

    // --- Đồn Hắc Vân (đông nam, bên bờ đầm): rào gỗ cao, chòi canh, lều, đống lửa giữa đồn, bến thuyền ---
    const HV_GATE = Math.PI, HV_DOCK = -Math.PI / 2 + 0.25;
    const HVD_TORCH = [];
    for (let a = 0, i = 0; a < TAU; a += 0.15, i++) { if (Math.abs(HK.angWrap(a - HV_GATE)) < 0.24 || Math.abs(HK.angWrap(a - HV_DOCK)) < 0.2) continue; const r = HVD_R + sr(-40, 40), x = HVD.x + Math.cos(a) * r, z = HVD.z + Math.sin(a) * r * 0.92;
      if (hyp(x - MC, z - MC) < PLAY_R - 120 && !inSwamp(x, z, 40)) { A('ml_raocao', x, z, { flip: -Math.sin(a) * Math.cos(a) < 0, s: 0.6 }); if (i % 5 === 0) HVD_TORCH.push([x, z]); } }
    for (const sg of [-1, 1]) { const g = HV_GATE + sg * 0.34, x = HVD.x + Math.cos(g) * (HVD_R + 200), z = HVD.z + Math.sin(g) * (HVD_R + 200) * 0.92; put('ml_cuama', x, z, { rd: 50, s: 0.9, flip: sg > 0 }); }
    A('bep_lua', HVD.x, HVD.z, { s: 1.3 });
    for (const [dx, dz, k, s, fl] of [[-470, -380, 'leu_go', 0.85], [430, -420, 'leu_tranh', 0.95, 1], [-560, 300, 'leu_tranh', 0.9], [500, 330, 'leu_go', 0.8, 1], [40, 600, 'leu_go', 0.78]]) near(k, HVD.x + dx, HVD.z + dz, 70, { s, flip: !!fl, pad: 40, dirt: 0.8 });
    near('nt_thapcanh', HVD.x - 520, HVD.z - 560, 80, { s: 0.52, pad: 40, dirt: 0.6 }); near('nt_thapcanh', HVD.x + 560, HVD.z + 520, 80, { s: 0.52, pad: 40, dirt: 0.6, flip: true });
    A('gia_vk', HVD.x - 260, HVD.z - 170); A('gia_vk', HVD.x + 290, HVD.z + 140, { flip: true }); A('ml_trongsung', HVD.x + 250, HVD.z - 270, { s: 0.8 });
    A('vo_ruou', HVD.x - 160, HVD.z + 240); A('thung_chai', HVD.x - 330, HVD.z + 80); A('totem1', HVD.x - 400, HVD.z - 120); A('totem1', HVD.x + 400, HVD.z - 60, { flip: true });
    for (const [dx, dz, k] of [[-380, 420, 'ml_vukhi'], [420, 300, 'ml_vukhi2'], [180, -500, 'ml_vukhi'], [-600, -260, 'ml_vukhi2']]) A(k, HVD.x + dx, HVD.z + dz, { block: false, flip: R() < 0.5 });
    put('ml_bao1', HVD.x + 120, HVD.z + 380, { rd: 30 }); put('ml_hopten', HVD.x - 520, HVD.z + 120, { rd: 30 });
    { const d = shoreAt({ x: HVD.x, z: HVD.z }, HV_DOCK, -30); if (d) { A('ml_cauca2', d.x, d.z - 40, { s: 0.6, block: false }); A('thuyen_mai', d.x + 120, d.z - 260, { block: false, s: 0.8 }); A('dt_mui1', d.x - 330, d.z - 200, { block: false, s: 0.72, flip: true }); } }

    // ======================= ĐỒ ĐẠC QUANH NHÀ =======================
    const NOGROW = ITEMS.filter(it => (it.e.k === 'build' || it.e.k === 'flat') && it.e.fp).map(it => SP.foot(it.key, it.x, it.z, it.s, it.flip, 1.15));
    const free = (x, z) => !NOGROW.some(Pf => SP.inPoly(Pf, x, z));
    const okProp = (x, z, rd) => free(x, z) && !wd.blocked(x, z) && pathD(x, z) > (rd || 110) && !inWater(x, z, 120) && !inField(x, z, 40);
    const prop = (k, x, z, o) => { if (!okProp(x, z, o && o.rd)) return false; A(k, x, z, Object.assign({ flip: R() < 0.5 }, o)); return true; };
    const YARDP = ['dong_rom', 'cui', 'chum_nuoc', 'vo_ruou', 'ro_tre', 'thung_thoc', 'xe_cut_kit', 'khung_cui', 'gian_bau', 'rao_tre', 'goc_cay', 'chong_rom', 'xo_nuoc', 'ml_cui', 'ml_xamay', 'ml_rom1'];
    const YTREE = ['sw_cau', 'sw_chuoi', 'chuoi1', 'sw_cau', 'ml_cam', 'sw_chuoi2', 'ml_cau', 'lieu'];
    for (const h of houses) {
      const Pf = h.P; if (!Pf || ['dinh_lang', 'den_ngoc_son', 'doanh_trai', 'cot_co', 'nt_thapcanh', 'leu_go', 'leu_tranh', 'ml_nhatruong', 'nt_congdong', 'ml_nsan6'].includes(h.it.key) || h.it.key.startsWith('ml_vach')) continue;
      const cx = Pf.reduce((a, p) => a + p[0], 0) / 4, cz = Pf.reduce((a, p) => a + p[1], 0) / 4;
      const by = f => Pf.slice().sort(f)[0];
      const L = by((a, b) => a[0] - b[0]), Rr = by((a, b) => b[0] - a[0]), F = by((a, b) => b[1] - a[1]), B = by((a, b) => a[1] - b[1]);
      const out = (p, k) => [p[0] + (p[0] - cx) * k, p[1] + (p[1] - cz) * k];
      const mid = (a, b, k) => out([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], k);
      const spots = [mid(L, F, 0.55), mid(F, Rr, 0.55), out(L, 0.28), out(Rr, 0.28)];
      for (let i = 0; i < 2; i++) { const [x, z] = spots[(i + ((R() * 4) | 0)) % 4]; prop(pick(YARDP), x + sr(-40, 40), z + sr(-30, 30), { s: sr(0.85, 1.05) }); }
      for (const p of [out(B, 0.3), mid(L, B, 0.5)]) if (R() < 0.45) prop(pick(YTREE), p[0] + sr(-60, 60), p[1] + sr(-40, 40), { s: sr(0.7, 0.88), rd: 120 });
    }


    // ======================= CÂY CỎ =======================
    const CLEAR = [[SPAWN.x, SPAWN.z, 520], [BEN.x, BEN.z, 450], [LANDING.x, LANDING.z, 300], [DRUM.x, DRUM.z, 420], [GO.x, GO.z, 460], [HVD.x, HVD.z, HVD_R + 60], [BOATP.x, BOATP.z, 220], [TEMPLE.x, TEMPLE.z + 700, 420]];
    const okTree = (x, z, rd) => !CLEAR.some(c => hyp(x - c[0], z - c[1]) < c[2]) && free(x, z) && !wd.blocked(x, z) && pathD(x, z) > (rd || 130) && !inField(x, z, 60) && !inWater(x, z, 110) && hyp(x - MC, z - MC) < PLAY_R + 500;
    const tree = (k, x, z, o) => { if (!okTree(x, z, o && o.rd)) return false; A(k, x, z, Object.assign({ s: sr(0.85, 1.15), flip: R() < 0.5 }, o)); return true; };
    const TRE = ['tre1', 'tre2', 'tre3', 'tre5', 'tre2'];
    const grove = (cx, cz, n, r, keys, o) => { let got = 0; for (let t = 0; t < n * 6 && got < n; t++) { const a = sr(0, TAU), d = Math.sqrt(R()) * r; if (tree(pick(keys), cx + Math.cos(a) * d, cz + Math.sin(a) * d * 0.8, Object.assign({ rd: 120, s: sr(0.7, 0.92) }, o))) got++; } return got; };
    // đền: đa sau đền, gạo hai bên, lũy tre phía sau
    tree('ml_dalon', TEMPLE.x + 80, TEMPLE.z - 820, { s: 0.6, rd: 80 }); tree('gao', TEMPLE.x - 980, TEMPLE.z + 80, { s: 0.85 }); tree('ml_banglang', TEMPLE.x + 1050, TEMPLE.z + 260, { s: 0.66 });
    for (let a = -Math.PI * 0.95; a < -Math.PI * 0.05; a += sr(0.13, 0.19)) { const r = 1080 + sr(-60, 60); tree(pick(TRE), TEMPLE.x + Math.cos(a) * r, TEMPLE.z + 150 + Math.sin(a) * r * 0.8, { rd: 120, s: sr(0.66, 0.84) }); }
    // làng: lũy tre bao quanh, cau chuối trong làng
    { const rr = VIL.r + 330; let first = true;
      for (let a = sr(0, 0.3); a < TAU; a += sr(0.17, 0.24)) { const x = VIL.x + Math.cos(a) * (rr + sr(-40, 40)), z = VIL.z + Math.sin(a) * (rr + sr(-40, 40)) * 0.85; if (pathD(x, z) < 200) { if (first && tree('ml_dalon', x + Math.cos(a) * 220, z + Math.sin(a) * 190, { s: 0.48, rd: 150 })) first = false; continue; } tree(pick(TRE), x, z, { rd: 120, s: sr(0.68, 0.86) }); if (R() < 0.4) tree(pick(TRE), x + sr(-70, 70), z + sr(-50, 50), { rd: 120, s: sr(0.6, 0.8) }); }
      for (let i = 0; i < 8; i++) { const a = sr(0, TAU), r = VIL.r * sr(0.4, 0.7); tree(pick(['sw_cau', 'sw_chuoi', 'ml_cam', 'dua1', 'chuoi1', 'ml_cau']), VIL.x + Math.cos(a) * r, VIL.z + Math.sin(a) * r * 0.85, { rd: 100, s: sr(0.65, 0.8) }); } }
    // bờ sông Cái: liễu, lau bên này; bờ bên kia rặng tre, cây to (cảnh xa)
    for (let z = 600; z < 15600; z += sr(700, 1100)) { const x = riverX(z) + RIVER_W + sr(170, 360), kk = pick(['lieu', 'dua1', 'ml_dam', 'lieu', 'ml_cau']); if (Math.abs(z - WHARF.z) > 600) tree(kk, x, z, kk === 'lieu' ? { s: sr(0.55, 0.65) } : kk === 'ml_dam' ? { s: sr(0.6, 0.72) } : { s: sr(0.8, 1.0) }); if (R() < 0.7) A(pick(LAU_K), riverX(z) + RIVER_W - sr(0, 30), z + sr(-100, 100), { block: false, s: sr(0.8, 1.0), flip: R() < 0.5 }); }
    for (let z = 400; z < 15800; z += sr(380, 620)) A(pick(['xanh1', 'xanh2', 'tre4', 'tre5', 'sw_cayto', 'dua2']), riverX(z) - RIVER_W - sr(200, 620), z, { s: sr(0.75, 0.95), flip: R() < 0.5, block: false });
    for (const z of [5000, 7600, 10200, 12800]) A(pick(['nha_san', 'nt_dan1', 'nt_dan2']), riverX(z) - RIVER_W - sr(560, 700), z, { s: 0.85, flip: R() < 0.5, block: false });
    // căn cứ: lũy tre ven đảo che mắt giặc (hở chỗ bờ đắp, cầu tàu), vài cây đầm lầy
    for (let a = 0; a < TAU; a += sr(0.12, 0.18)) { const s = shoreAt(BASE, a, 170); if (!s) continue; const x = s.x, z = s.z; if (pathD(x, z) < 230) continue; tree(R() < 0.7 ? pick(TRE) : pick(SWT), x, z, { rd: 150, s: sr(0.62, 0.8) }); }
    // Gò Nhất Dạ: đa cổ thụ sau đàn, cây chết khô, cây đầm lầy quanh gò
    tree('ml_dalon', GO.x - 80, GO.z - 620, { s: 0.55, rd: 80 });
    for (let a = 0; a < TAU; a += sr(0.35, 0.55)) { const s = shoreAt(GO, a, 180); if (s) tree(pick(['dt_caykho1', 'dt_caykho2', 'ml_dam', 'dt_sam3', 'dt_sam1', 'lieu']), s.x, s.z, { rd: 140, s: sr(0.7, 0.9) }); }
    // Bãi Lau: cây chết, gốc mục rải rác
    for (let i = 0; i < 7; i++) { const a = sr(0, TAU), r = Math.sqrt(R()) * LAU.r * 0.9, x = LAU.x + Math.cos(a) * r, z = LAU.z + Math.sin(a) * r; tree(pick(['dt_caykho1', 'dt_caykho2', 'dt_gockho', 'dt_gomuc', 'dt_sam3']), x, z, { rd: 140, s: sr(0.7, 0.9) }); }
    // đảo nhỏ giữa đầm: một hai cây đầm lầy, cây chết
    for (const s of ISLES.slice(3)) { tree(pick(SWT), s.x, s.z, { rd: 60, s: sr(0.75, 0.95) }); if (s.r > 280) tree(pick(['dt_caykho1', 'dt_gockho', 'lieu', 'dt_sam2']), s.x + sr(-120, 120), s.z + sr(-80, 80), { rd: 60, s: sr(0.7, 0.85) }); }
    // bờ đầm (đất liền): liễu, cây đầm lầy, cây chết
    for (let i = 0, n = 0; i < 3000 && n < (low ? 40 : 60); i++) { const x = sr(SWX0, SWX1), z = sr(SWZ0, SWZ1), d = swampD(x, z), e = hyp((x - SWAMP.x) / SWAMP.rx, (z - SWAMP.z) / SWAMP.rz); if (d < 120 || d > 420 || e < 0.85) continue; if (tree(pick(SWT.concat(['dt_caykho2', 'dt_gomuc'])), x, z, { rd: 140, s: sr(0.75, 0.95) })) n++; }
    // Rừng Ven Đầm: lùm cây rậm quanh các bãi trống
    const FOR_K = ['xanh1', 'xanh2', 'xanh3', 'bang', 'hoe', 'ml_dam', 'dt_sam1', 'dt_sam2', 'sw_cayto', 'caynho', 'ml_du'].concat(has('v2_cay0') ? ['v2_cay0', 'v2_cay1', 'v2_cay2', 'v2_cayto0'] : []).filter(has);
    for (const [dx, dz, n] of [[-2900, -100, 7], [-2200, 650, 6], [-1800, -560, 7], [-900, -650, 8], [-450, 420, 5], [350, 700, 6], [900, -520, 8], [1600, 330, 6], [2200, -420, 7], [2800, 160, 6], [-80, -60, 3], [1200, 850, 4]]) grove(FOREST.x + dx, FOREST.z + dz, n, 330, FOR_K, { s: sr(0.75, 0.95) });
    for (let i = 0, n = 0; i < 300 && n < 30; i++) { const a = sr(0, TAU), r = Math.sqrt(R()) * 0.95, x = FOREST.x + Math.cos(a) * r * FOREST.rx, z = FOREST.z + Math.sin(a) * r * FOREST.rz; if (tree(pick(FOR_K), x, z, { rd: 140, s: sr(0.75, 0.95) })) n++; }
    for (let i = 0; i < 14; i++) { const a = sr(0, TAU), r = Math.sqrt(R()), x = FOREST.x + Math.cos(a) * r * FOREST.rx, z = FOREST.z + Math.sin(a) * r * FOREST.rz; tree(pick(['goday', 'da_reu', 'dt_gomuc', 'dt_gockho', 'bui1', 'ml_goc']), x, z, { rd: 100 }); }
    for (let i = 0; i < (low ? 24 : 40); i++) { const a = sr(0, TAU), r = Math.sqrt(R()), x = FOREST.x + Math.cos(a) * r * FOREST.rx, z = FOREST.z + Math.sin(a) * r * FOREST.rz; if (okP(x, z, 70)) A(pick(['ml_duongxi1', 'ml_duongxi2', 'sw_duongxi', 'ml_duongxi1']), x, z, { block: false, s: sr(0.85, 1.15), flip: R() < 0.5 }); }
    // quanh đồn Hắc Vân: cây lớn
    grove(HVD.x - 300, HVD.z - HVD_R - 380, 3, 240, ['xanh1', 'bang', 'hoe']); grove(HVD.x - HVD_R - 400, HVD.z + 250, 3, 240, ['xanh2', 'bang', 'ml_dam']);
    // bờ ruộng
    for (const f of FIELDS) for (let i = 0; i < 3; i++) { const side = i % 4, x = side < 2 ? sr(f.x0, f.x1) : side === 2 ? f.x0 - 150 : f.x1 + 150, z = side === 0 ? f.z0 - 150 : side === 1 ? f.z1 + 150 : sr(f.z0, f.z1); tree(pick(['gao', 'dua1', 'sw_cau', 'lieu']), x, z, { s: sr(0.7, 0.88) }); }
    for (const f of FIELDS) for (let i = 0; i < 5; i++) A('bolua', sr(f.x0 + 60, f.x1 - 60), (R() < 0.5 ? f.z0 : f.z1) + sr(-30, 30), { block: false, flip: R() < 0.5 });
    // rìa bản đồ: rừng viền ngoài vùng chơi
    for (let i = 0, n = 0; i < 4000 && n < (low ? 200 : 320); i++) { const a = sr(0, TAU), r = PLAY_R + sr(-60, 480), x = MC + Math.cos(a) * r, z = MC + Math.sin(a) * r; if (x < riverX(z) + RIVER_W + 150) continue; if (tree(pick(['xanh1', 'xanh2', 'xanh3', 'bang', 'hoe', 'tre5', 'caynho', 'sw_cayto', 'ml_dam']), x, z, { rd: 160, s: sr(0.8, 1.0) })) n++; }
    // bãi cỏ trống đất liền: vài lùm cây nhỏ
    for (const [x, z, n] of [[5600, 6100, 3], [4900, 9700, 3], [6100, 10400, 3], [2800, 7300, 3], [6300, 13400, 3], [13900, 12000, 3], [14600, 6400, 3], [12200, 4300, 4], [5200, 5600, 3]]) grove(x, z, n, 230, ['caynho', 'hoe', 'xanh2', 'sw_cau', 'tre2', 'bang', 'lieu']);

    // ======================= LAU SẬY, SEN, NƯỚC ĐẦM =======================
    const nearLane = (x, z) => laneD(x, z) < 95 || roadD(x, z) < 110;
    const PEOPLE = [SPAWN, BEN, LANDING, DRUM, { x: GO.x, z: GO.z }, BOATP, { x: HQ.x, z: HQ.z + 300 }];
    const nearPpl = (x, z, r) => PEOPLE.some(p => hyp(p.x - x, p.z - z) < r);
    let nReed = 0, nSen = 0;
    // mép nước: rặng lau dày từng khoảng (lúc dày lúc thưa theo nhiễu), cả trong nước nông lẫn trên bờ
    for (let z = SWZ0; z < SWZ1; z += 58) for (let x = SWX0; x < SWX1; x += 58) {
      const jx = x + sr(-25, 25), jz = z + sr(-25, 25), d = swampD(jx, jz);
      if (d > 70 || d < -520) continue;
      const nz = HK.noise(jx / 520 + 11, jz / 520 - 4), dens = d > -150 ? 0.55 + nz * 0.6 : (nz > 0.18 ? 0.35 + nz : 0);
      if (R() > dens * (low ? 0.55 : 1)) continue;
      if (nearLane(jx, jz) || nearPpl(jx, jz, 160)) continue;
      A(pick(LAU_K), jx, jz, { block: false, s: sr(0.8, 1.15), flip: R() < 0.5 }); nReed++;
    }
    // Bãi Lau: lau bông vàng mọc kín đảo (đi xuyên được)
    for (let i = 0, n = 0; i < 5000 && n < (low ? 160 : 260); i++) { const a = sr(0, TAU), r = Math.sqrt(R()) * LAU.r * 1.05, x = LAU.x + Math.cos(a) * r, z = LAU.z + Math.sin(a) * r; if (!inIsle(LAU, x, z, -30) || nearLane(x, z) || nearPpl(x, z, 200) || wd.blocked(x, z)) continue; A(pick(LAU_DRY), x, z, { block: false, s: sr(0.85, 1.2), flip: R() < 0.5 }); n++; nReed++; }
    // ven bờ đắp: lau hai bên lối, che lối đi (như lối bí mật)
    for (const [ax0, az0, bx, bz] of csegs) { const L = hyp(bx - ax0, bz - az0); if (L < 1) continue; const nx = -(bz - az0) / L, nz = (bx - ax0) / L;
      for (let t = 0; t < L; t += sr(70, 120)) { const sd = R() < 0.5 ? -1 : 1, off = sr(105, 150), x = ax0 + (bx - ax0) * t / L + nx * off * sd, z = az0 + (bz - az0) * t / L + nz * off * sd; if (!nearPpl(x, z, 160)) { A(pick(LAU_K), x, z, { block: false, s: sr(0.85, 1.15), flip: R() < 0.5 }); nReed++; } } }
    // sen, súng: từng đám ở chỗ nước lặng
    for (let i = 0; i < 9000 && nSen < (low ? 90 : 160); i++) { const x = sr(SWX0, SWX1), z = sr(SWZ0, SWZ1), d = swampD(x, z); if (d > -110 || d < -900) continue; if (HK.noise(x / 700 - 6, z / 700 + 9) < 0.2) continue; A(pick(SEN_K), x, z, { block: false, s: sr(0.85, 1.2), flip: R() < 0.5, y: 2 }); nSen++; }
    for (let i = 0; i < 9000 && nSen < (low ? 110 : 200); i++) { const x = sr(SWX0, SWX1), z = sr(SWZ0, SWZ1), d = swampD(x, z); if (d > -140 || d < -1200) continue; if (HK.noise(x / 900 + 3, z / 900 - 2) < 0.25) continue; A('beo', x, z, { block: false, s: sr(0.7, 1.1), flip: R() < 0.5 }); nSen++; }
    // thuyền nan, thuyền độc mộc thả trôi giữa đầm
    for (const [x, z, k] of [[7400, 8300, 'dt_nan0'], [10400, 7400, 'dt_nan2'], [11900, 8300, 'thuyen_chai'], [10300, 11300, 'dt_nan0'], [7600, 10900, 'dt_nan1'], [13300, 9600, 'thuyen_chai'], [6400, 6600, 'dt_nan2']]) if (inSwamp(x, z, -160)) A(k, x, z, { block: false, s: sr(0.65, 0.8), flip: R() < 0.5 });
    WD.reeds = nReed; WD.lotus = nSen;
    // mảng nổi, ảnh động (bộ VLTK2): bèo, gợn ven bờ, ánh nước, cá, sương sớm trên đầm
    if (ASP) {
      const F = (k, x, z, o) => { o = Object.assign({ flip: R() < 0.5 }, o || {}); o.s = (o.s || 1) * K; return ASP.add(k, x * K, z * K, o); };
      let nG = 0, nL = 0, nC = 0, nS = 0, nB = 0;
      for (let z = SWZ0; z < SWZ1; z += 150) for (let x = SWX0; x < SWX1; x += 150) {
        const jx = x + sr(-50, 50), jz = z + sr(-50, 50), d = swampD(jx, jz); if (d > -40 || d < -1600) continue;
        if (d > -140 && R() < (low ? 0.12 : 0.22) && nG < 160) { let nx = 0, nz = 0; for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; if (swampD(jx + Math.cos(a) * 120, jz + Math.sin(a) * 120) > 0) { nx += Math.cos(a); nz += Math.sin(a); } } const L = hyp(nx, nz); if (L > 0.5) { F(Math.abs(nz / L) > 0.8 ? 'a_gon0' : Math.abs(nx / L) > 0.8 ? 'a_gon1' : 'a_gon2', jx, jz, { s: sr(0.8, 1.1), op: 0.75 }); nG++; } continue; }
        const r = R();
        if (d < -260 && r < 0.05 && nL < 90) { F(R() < 0.5 ? 'a_lan0' : 'a_lan1', jx, jz, { s: sr(0.8, 1.2), op: 0.8 }); nL++; }
        else if (d < -300 && r < 0.075 && nB < 120) { F(pick(['w2_beo0', 'w2_beo1', 'w2_beo2']), jx, jz, { s: sr(0.8, 1.2), op: 0.95, float: 25 }); nB++; }
        else if (d < -400 && r < 0.088 && nC < 24) { F('a_ca', jx, jz, { s: sr(0.8, 1.0), op: 0.7 }); nC++; }
      }
      for (let i = 0; i < 400 && nS < (low ? 8 : 18); i++) { const x = sr(SWX0, SWX1), z = sr(SWZ0, SWZ1); if (swampD(x, z) > -200) continue; F('a_suong', x, z, { s: sr(1.6, 2.4), y: sr(20, 60), op: 0.5, drift: 120 }); nS++; }
      for (const [x, z] of [[HVD.x, HVD.z], [LAU.x + 20, LAU.z + 600]]) F('a_lua', x, z, { s: 1.2 });
      WD.asp = { nG, nL, nC, nS, nB };
    }

    // bụi, cỏ hoa (đi xuyên được) — thưa, trên đất liền và đảo
    const BUSH = ['bui1', 'bui2', 'bui3', 'bui4', 'bui5'];
    const GRASS = ['co1', 'co2', 'co3', 'co4', 'co1', 'co3', 'sw_duongxi', 'hoacuc', 'ml_duongxi1', 'ml_covang'];
    const grassOk = (x, z, rd) => hyp(x - MC, z - MC) < PLAY_R - 60 && !inField(x, z, 30) && !inWater(x, z, 30) && pathD(x, z) > (rd || 70) && !wd.blocked(x, z) && free(x, z);
    for (let i = 0, n = 0; i < 9000 && n < (low ? 150 : 260); i++) { const x = sr(600, W - 600), z = sr(600, H - 600); if (!grassOk(x, z)) continue; A(R() < 0.12 ? pick(BUSH) : pick(GRASS), x, z, { block: false, s: sr(0.75, 1.0), flip: R() < 0.5 }); n++; }
    for (const [ax0, az0, bx, bz] of segs0) {
      const L = hyp(bx - ax0, bz - az0); if (L < 1) continue; const nx = -(bz - az0) / L, nz = (bx - ax0) / L;
      for (let t = 0; t < L; t += sr(900, 1400)) { const sd = R() < 0.5 ? -1 : 1, off = sr(110, 170), x = ax0 + (bx - ax0) * t / L + nx * off * sd, z = az0 + (bz - az0) * t / L + nz * off * sd; if (grassOk(x, z, 90)) A(pick(GRASS), x, z, { block: false, s: sr(0.75, 1.0), flip: R() < 0.5 }); }
    }

    // ======================= MẢNG NỀN MỀM =======================
    const D = (k, x, z, s) => A(k, x, z, { block: false, s: s || sr(0.8, 1.25), flip: R() < 0.5 });
    const dOk = (x, z) => hyp(x - MC, z - MC) < PLAY_R + 200 && !inField(x, z, -20) && !inWater(x, z, 40);
    for (const [ax0, az0, bx, bz] of segs0) {
      const L = hyp(bx - ax0, bz - az0); if (L < 1) continue; const nx = -(bz - az0) / L, nz = (bx - ax0) / L;
      for (let t = 0; t < L; t += sr(480, 820)) { const sd = R() < 0.5 ? -1 : 1, off = sr(88, 140), x = ax0 + (bx - ax0) * t / L + nx * off * sd, z = az0 + (bz - az0) * t / L + nz * off * sd; if (dOk(x, z)) D(pick(['dc_ven', 'dc_soi2', 'dc_dasoi', 'dc_ven', 'dc_comanh']), x, z, sr(0.7, 1.05)); }
    }
    const DG = ['dc_co', 'dc_coluc', 'dc_thamco', 'dc_coxanh', 'dc_cothua', 'dc_comanh', 'dc_colow', 'dc_coluc'];
    for (let i = 0, n = 0; i < 9000 && n < (low ? 70 : 110); i++) { const x = sr(500, W - 500), z = sr(500, H - 500); if (!dOk(x, z) || pathD(x, z) < 230) continue; D(pick(DG), x, z, sr(0.8, 1.2)); n++; }
    for (let i = 0; i < (low ? 30 : 60); i++) { const a = sr(0, TAU), r = Math.sqrt(R()), x = FOREST.x + Math.cos(a) * r * FOREST.rx, z = FOREST.z + Math.sin(a) * r * FOREST.rz; if (dOk(x, z)) D(pick(['dc_re', 'dc_la', 'dc_ugo', 'dc_dak', 'dc_coda', 'dc_coda2']), x, z); }
    // bùn, cỏ bờ ven đầm và trên bờ đắp
    for (let i = 0, n = 0; i < 6000 && n < (low ? 90 : 160); i++) { const x = sr(SWX0, SWX1), z = sr(SWZ0, SWZ1), d = swampD(x, z); if (d < 20 || d > 260 || !dOk(x, z)) continue; D(pick(['dc_cosong', 'dc_bun', 'dc_cosong', 'dc_bun2', 'dc_colow']), x, z); n++; }
    for (let i = 0; i < (low ? 18 : 34); i++) { const a = sr(0, TAU), r = sr(0, HVD_R), x = HVD.x + Math.cos(a) * r, z = HVD.z + Math.sin(a) * r; if (dOk(x, z)) D(pick(['dc_dat', 'dc_datda', 'dc_soi2', 'dc_bun2']), x, z); }
    for (let i = 0; i < (low ? 14 : 26); i++) { const a = sr(0, TAU), r = sr(0, BASE.r * 0.7), x = BASE.x + Math.cos(a) * r, z = BASE.z + Math.sin(a) * r; if (dOk(x, z) && pathD(x, z) > 90 && free(x, z)) D(pick(['dc_dat', 'dc_soi', 'dc_dak', 'dc_bun2']), x, z); }
    for (const f of FIELDS) for (let i = 0; i < 6; i++) { const side = i % 4, x = side < 2 ? sr(f.x0, f.x1) : side === 2 ? f.x0 - 70 : f.x1 + 70, z = side === 0 ? f.z0 - 70 : side === 1 ? f.z1 + 70 : sr(f.z0, f.z1); D(pick(['dc_ruong', 'dc_ruong', 'dc_dat']), x, z); }

    { const t0 = performance.now(); paint(); WD.paintMs = Math.round(performance.now() - t0); }
    maskA.needsUpdate = true; maskB.needsUpdate = true;
    SP.refl = low ? null : { y: WATER_Y * K, glsl: WATER_GL, uniforms: { tWM: { value: maskB }, uWS: { value: 1 / (W * K) } }, near: (x, z) => inWater(x / K, z / K, 230) };
    SP.build(scene0, { low });
    if (ASP) ASP.build(scene0, low);

    // ---- người làm việc: giặt bên sông, nấu ăn, giã gạo trong làng, căn cứ; trâu bờ ruộng ----
    const spot = (x, z, rad, ok) => { for (let t = 0; t < 40; t++) { const a = R() * TAU, d = t ? R() * rad : 0, px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d; if (!wd.blocked(px, pz) && !inWater(px, pz, 25) && pathD(px, pz) > 60 && free(px, pz) && (!ok || ok(px, pz))) return [px, pz]; } return null; };
    for (const z of [WHARF.z + 520, 10900, 6800]) { const p = spot(riverX(z) + RIVER_W + 60, z, 50); if (p) bill(scene0, 'washer', p[0], p[1]); }
    { const s = shoreAt(BASE, 0.9, 60); if (s) { const p = spot(s.x, s.z, 60); if (p) bill(scene0, 'washer', p[0], p[1]); } }
    const vhs = houses.filter(h => h.P && ['nha_san', 'nt_dan1', 'nt_dan2', 'mai_tranh'].includes(h.it.key) && hyp(h.it.x - VIL.x, h.it.z - VIL.z) < VIL.r + 400);
    const front = h => { const F = h.P.slice().sort((p, q) => q[1] - p[1])[0]; return [F[0], F[1] + 110]; };
    for (let i = 0; i < Math.min(vhs.length, 4); i++) { const h = vhs[Math.floor(i * vhs.length / 4)], [fx, fz] = front(h), p = spot(fx + sr(-80, 80), fz, 90); if (p) bill(scene0, i % 2 ? 'cook' : 'pounder', p[0], p[1]); }
    { const p = spot(BASE.x + 470, BASE.z + 200, 90); if (p) bill(scene0, 'cook', p[0], p[1]); }
    { const p = spot(BASE.x - 200, BASE.z + 420, 90); if (p) bill(scene0, 'pounder', p[0], p[1]); }
    for (const [x, z] of [[FIELDS[0].x1 + 220, FIELDS[0].z0 - 160], [FIELDS[1].x1 + 200, FIELDS[1].z1 + 100], [FIELDS[2].x1 + 200, FIELDS[2].z0 + 300]]) { const p = spot(x, z, 150); if (p) { bill(scene0, 'buffalo', p[0], p[1]); wd.blockCircle(p[0], p[1], 70); } }
    // ánh lửa giữa đồn Hắc Vân
    { const fm = new THREE.SpriteMaterial({ map: HK.art.glow(), color: 0xff8a30, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.75 });
      fireGlow = new THREE.Sprite(fm); fireGlow.position.set(HVD.x * K, 90, HVD.z * K); fireGlow.scale.set(520, 520, 1); fireGlow.renderOrder = 6; scene0.add(fireGlow); }

    // ---- sinh khí: đuốc ban đêm, ma trơi lập loè trên Gò Nhất Dạ, khói bếp, đàn cò bay ngang đầm ----
    LIFE = { torch: null, wisp: null, smoke: [], birds: null, t: 0 }; WD.life = LIFE;
    { const R8 = HK.seeded(4808), r8 = (a, b) => a + R8() * (b - a);
      const cp = Math.cos(SP.pitch), sp = Math.sin(SP.pitch);
      const points = (P3, SZ, PH, c0, c1, ro) => {
        const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(P3, 3)); gg.setAttribute('aS', new THREE.Float32BufferAttribute(SZ, 1)); gg.setAttribute('aP', new THREE.Float32BufferAttribute(PH, 1));
        const tm = new THREE.ShaderMaterial({ uniforms: { uT: U.uT, uN: { value: 0 }, uScale: { value: 500 }, map: { value: HK.art.glow() } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
          vertexShader: 'attribute float aS, aP; uniform float uT, uN, uScale; varying float vF; void main(){ vec3 p = position; ' + (ro ? 'p.y += 26.0 * sin(uT * 0.0013 + aP * 9.0); p.x += 30.0 * sin(uT * 0.0007 + aP * 5.0);' : '') + ' vec4 mv = modelViewMatrix * vec4(p, 1.0); float f = ' + (ro ? '0.45 + 0.55 * pow(0.5 + 0.5 * sin(uT * 0.0021 + aP * 13.0), 3.0)' : '0.8 + 0.12 * sin(uT * 0.011 + aP * 6.3) + 0.08 * sin(uT * 0.033 + aP * 17.0)') + '; vF = f * uN; gl_PointSize = uN < 0.01 ? 0.0 : aS * f * uScale / -mv.z; gl_Position = projectionMatrix * mv; }',
          fragmentShader: 'uniform sampler2D map; varying float vF; void main(){ vec4 c = texture2D(map, gl_PointCoord); float k = c.a * vF; if (k < 0.004) discard; vec3 col = mix(vec3(' + c0 + '), vec3(' + c1 + '), c.a * c.a); gl_FragColor = vec4(col * k, 1.0); }' });
        const pts = new THREE.Points(gg, tm); pts.frustumCulled = false; pts.renderOrder = 6; scene0.add(pts); return tm;
      };
      { const P3 = [], SZ = [], PH = [];
        for (const [x, z] of [...BASE_TORCH, ...HVD_TORCH]) { const Hh = 128 * K; P3.push(x * K, Hh * cp + 4, z * K - Hh * sp); SZ.push(r8(140, 170)); PH.push(R8()); }
        const LAMP = { den_long: 0.8, den_tranh: 0.86, cho_den: 0.72, den_da: 0.78, den_da2: 0.72 };
        for (const it of ITEMS) { const f = LAMP[it.key]; if (!f) continue; const Hh = it.e.h * it.s * K * (f - it.e.ay); P3.push(it.x * K + (it.key === 'den_tranh' ? (it.flip ? -1 : 1) * it.e.w * it.s * K * 0.28 : 0), Hh * cp + 4, it.z * K - Hh * sp); SZ.push(it.key === 'den_long' ? 210 : 170); PH.push(R8()); }
        // đèn treo mũi thuyền mui
        for (const it of ITEMS) if (it.key === 'dt_mui0' || it.key === 'dt_mui1') { const Hh = it.e.h * it.s * K * 0.55; P3.push(it.x * K + (it.flip ? 1 : -1) * it.e.w * it.s * K * 0.3, Hh * cp + 4, it.z * K - Hh * sp); SZ.push(120); PH.push(R8()); }
        LIFE.torch = points(P3, SZ, PH, '1.0, 0.42, 0.1', '1.0, 0.86, 0.55', false); LIFE.nTorch = SZ.length; }
      { const P3 = [], SZ = [], PH = [];
        for (let i = 0; i < 16; i++) { const a = r8(0, TAU), r = r8(260, 760), x = GO.x + Math.cos(a) * r, z = GO.z + Math.sin(a) * r * 0.85, Hh = r8(50, 120) * K; P3.push(x * K, Hh * cp + 4, z * K - Hh * sp); SZ.push(r8(70, 110)); PH.push(R8()); }
        for (let i = 0; i < 10; i++) { const x = r8(SWX0 + 800, SWX1 - 800), z = r8(SWZ0 + 600, SWZ1 - 600); if (swampD(x, z) > -150) continue; const Hh = r8(30, 80) * K; P3.push(x * K, Hh * cp + 4, z * K - Hh * sp); SZ.push(r8(60, 90)); PH.push(R8()); }
        LIFE.wisp = points(P3, SZ, PH, '0.2, 0.9, 0.75', '0.75, 1.0, 0.95', true); }
      // khói bếp: nhà trong làng, bếp căn cứ (lúc ẩn ban ngày thì tắt lửa — chỉ khói về đêm), đồn Hắc Vân
      for (let i = 0; i < Math.min(vhs.length, 6); i++) { const h = vhs[Math.floor((i + 0.5) * vhs.length / 6)], cx = h.P.reduce((a, p) => a + p[0], 0) / 4, cz = h.P.reduce((a, p) => a + p[1], 0) / 4; LIFE.smoke.push({ x: cx * K, z: cz * K, y: 175, t: R8() * 3000 }); }
      LIFE.smoke.push({ x: (BASE.x + 400) * K, z: (BASE.z + 80) * K, y: 60, t: 0, night: true }, { x: HVD.x * K, z: HVD.z * K, y: 70, t: 600 });
      // đàn cò trắng bay ngang đầm (ban ngày)
      { const c = document.createElement('canvas'); c.width = 128; c.height = 32; const g = c.getContext('2d'); g.strokeStyle = 'rgba(246,244,236,0.95)'; g.lineWidth = 2.6; g.lineCap = 'round';
        for (let f = 0; f < 4; f++) { const ox = f * 32 + 16, up = [9, 4, -2, 4][f]; g.beginPath(); g.moveTo(ox - 12, 16 - up); g.quadraticCurveTo(ox - 5, 14 - up * 0.3, ox, 17); g.quadraticCurveTo(ox + 5, 14 - up * 0.3, ox + 12, 16 - up); g.stroke(); }
        const tex = new THREE.CanvasTexture(c); const flock = []; for (let i = 0; i < 6; i++) { const m = new THREE.SpriteMaterial({ map: tex.clone(), transparent: true, depthWrite: false, fog: false }); m.map.needsUpdate = true; m.map.repeat.set(0.25, 1); const s2 = new THREE.Sprite(m); s2.scale.set(60, 16, 1); s2.renderOrder = 8; s2.visible = false; scene0.add(s2); flock.push({ sp: s2, dx: r8(-160, 160), dz: r8(-90, 90), ph: R8() * 4 }); }
        LIFE.birds = { flock, x: 0, z: 0, vx: 0, vz: 0, t: 4000, on: false }; }
    }

    // ---- vật cản rìa: ngoài vùng chơi, bờ bên kia sông ----
    wd.blockFn((x, z) => hyp(x - MC, z - MC) > PLAY_R - 120 || x < riverX(z) || x < 250 || z < 250 || x > W - 250 || z > H - 250);

    const ringT = (c, r0, r1) => (x, z) => { const d = hyp(x - c.x, z - c.z); return d > r0 && d < r1; };
    const REG = [
      { id: 'rungven', name: 'Rừng Ven Đầm', test: (x, z) => inForest(x, z) && pathD(x, z) > 110, circle: [FOREST.x, FOREST.z, 2500], count: 16, mobs: [['soidam', 5], ['gaudam', 3]], lv: [27, 29] },
      { id: 'bailau', name: 'Bãi Lau', test: (x, z) => inIsle(LAU, x, z, -70) && pathD(x, z) > 80, circle: [LAU.x, LAU.z, LAU.r], count: 16, mobs: [['thuytac', 5], ['thambao', 3]], lv: [29, 32] },
      { id: 'gonhatda', name: 'Gò Nhất Dạ', test: (x, z) => inIsle(GO, x, z, -70) && hyp(x - GO.x, z - GO.z) > 330, circle: [GO.x, GO.z, GO.r], count: 15, mobs: [['matroi', 5], ['phuthuy', 3], ['oanhon', 3]], lv: [31, 33] },
      { id: 'donhv', name: 'Đồn Hắc Vân', test: ringT(HVD, 330, HVD_R + 60), circle: [HVD.x, HVD.z, HVD_R], count: 14, mobs: [['hvthuybinh', 5], ['cungthu', 3]], lv: [33, 35] },
      { id: 'lothuysu', name: 'Bên đống lửa', test: (x, z) => hyp(x - HVD.x, z - HVD.z) < 300, circle: [HVD.x + 150, HVD.z + 40, 220], count: 1, mobs: [['thuysu', 1]], lv: [36, 36] }
    ];
    WD.regions = REG.map(r => Object.assign({}, r, { test: (x, z) => r.test(x / K, z / K), circle: [r.circle[0] * K, r.circle[1] * K, r.circle[2] * K] }));
    // NPC: mẫu .glb (nhân vật lịch sử ở vai trò tôn kính)
    const NPC = [
      { id: 'laochai', name: 'Lão Chài Đa Hòa', x: WHARF.x + 130, z: WHARF.z + 160, face: -Math.PI * 0.5, body: 'glb/onglai~h200', q: 1,
        travel: { map: 'melinh', entry: 'ben', need: 'q25', ask: 'Ngược sông về Mê Linh?', sub: 'Lão chài chèo thuyền ngược sông Cái, rẽ vào sông Hát, đưa bạn về Bến Hát Môn đất Mê Linh.', yes: 'Lên thuyền',
          lines: [['Lão Chài Đa Hòa', 'Về Mê Linh à? Ngủ một giấc dậy là tới.']] } },
      { id: 'cutu', name: 'Cụ Từ Đền Đa Hòa', x: TEMPLE.x + 260, z: TEMPLE.z + 640, face: 0.3, body: 'glb/cugia', q: 1 },
      { id: 'colai', name: 'Cô Lái Thuyền', x: LANDING.x - 120, z: LANDING.z + 150, face: -0.6, body: 'glb/gaisen~h200', q: 1 },
      { id: 'trieuqp', name: 'Triệu Quang Phục', x: DRUM.x + 170, z: DRUM.z + 230, face: -0.35, body: 'glb/caolo~h40', q: 1 },
      { id: 'photuong', name: 'Phó Tướng Nghĩa Quân', x: HQ.x - 280, z: HQ.z + 360, face: 0.4, body: 'glb/lactuong~h200' },
      { id: 'balangdt', name: 'Bà Lang Nghĩa Quân', x: BASE.x - 520, z: BASE.z + 420, face: 0.5, body: 'glb/bacu~h30' },
      { id: 'thaycungdt', name: 'Thầy Cúng Đền Đa Hòa', x: TEMPLE.x - 380, z: TEMPLE.z + 600, face: -0.3, body: 'glb/thaycung~h200' },
      { id: 'cogaidt', name: 'Cô Gái Làng Đa Hòa', x: VIL.x + 200, z: VIL.z + 140, face: -0.5, body: 'glb/gainon~h120' },
      { id: 'thothuyen', name: 'Thợ Đóng Thuyền', x: WHARF.x + 480, z: WHARF.z - 640, face: 0.6, body: 'glb/thoren~h60' },
      { id: 'banca', name: 'Chị Bán Cá', x: WHARF.x + 420, z: WHARF.z + 120, face: -0.8, body: 'glb/ganhhang~h200' }
    ];
    WD.npcs = NPC.map(KX);
    WD.objs = [
      { id: 'thuyentb', name: 'Thuyền Thám Báo', x: BOATP.x, z: BOATP.z, h: 170 },
      { id: 'dancau', name: 'Đàn Cầu Đảo', x: GO.x, z: GO.z + 70, h: 230 },
      { id: 'trongdt', name: 'Trống Đồng Dạ Trạch', x: DRUM.x, z: DRUM.z + 60, h: 230 }
    ].map(KX);
    const FOLK = [
      // nghĩa quân trên Bãi Màn Trò
      { body: 'glb/vebinh~h120', x: BASE.x - 700, z: BASE.z + 380, face: -1.0 }, { body: 'glb/xathu', x: BASE.x + 640, z: BASE.z + 560, face: 1.0 },
      { body: 'glb/nubinh~h200', x: DRUM.x - 330, z: DRUM.z + 420, face: 0.4 }, { body: 'glb/vosinh~h60', x: BASE.x + 120, z: BASE.z + 640, face: -0.3 },
      { body: 'glb/linhgac~h30', x: HQ.x + 300, z: HQ.z + 330, face: -0.4 }, { body: 'glb/nubinh~h30', x: BASE.x - 260, z: BASE.z - 520, face: 2.6 },
      { body: 'glb/xathu~h200', x: BASE.x + 820, z: BASE.z - 80, face: 1.6 }, { body: 'glb/ganhhang~h30', x: BASE.x + 520, z: BASE.z + 230, face: -0.6 },
      // gác đầu bờ đắp, giữa đường
      { body: 'glb/vebinh', x: 8360, z: 6990, face: 2.2 }, { body: 'glb/linhgac~h200', x: 9300, z: 8020, face: -1.4 },
      // dân Đa Hòa
      { body: 'glb/onglai~h120', x: WHARF.x + 300, z: WHARF.z + 320, face: -1.0 }, { body: 'glb/gainon', x: VIL.x - 170, z: VIL.z - 140, face: 0.7 },
      { body: 'glb/ganhhang', x: VIL.x + 120, z: VIL.z + 340, face: -0.3 }, { body: 'glb/laonong', x: VIL.x - 60, z: VIL.z + 130, face: 0.2 },
      { body: 'glb/nongphu', x: FIELDS[0].x1 + 160, z: FIELDS[0].z0 - 140, face: 0.4 }, { body: 'glb/mucdong', x: FIELDS[1].x0 - 180, z: FIELDS[1].z0 - 120, face: 2.2 },
      { body: 'glb/bacu', x: TEMPLE.x + 520, z: TEMPLE.z + 820, face: -0.4 }, { body: 'glb/gaisen~h300', x: TEMPLE.x - 120, z: TEMPLE.z + 960, face: 0.3 },
      { body: 'glb/onglai~h300', x: riverX(5400) + RIVER_W + 640, z: 5700, face: -1.2 }
    ];
    WD.folk = FOLK.map(KX);
    const KP = L => L.map(([x, z]) => [x * K, z * K]);
    WD.dbg = { K, roads: ROADS.map(KP), lanes: LANES.map(KP), fields: FIELDS.map(f => ({ x0: f.x0 * K, z0: f.z0 * K, x1: f.x1 * K, z1: f.z1 * K })), inWater: (x, z, p) => inWater(x / K, z / K, p), pathD: (x, z) => pathD(x / K, z / K) * K,
      repaint: () => { const t = performance.now(); paint(); return performance.now() - t; }, river: KP(Array.from({ length: 80 }, (_, i) => { const z = i * 210; return [riverX(z), z]; })), riverW: RIVER_W * K,
      P: { WHARF: KX(WHARF), TEMPLE: KX(TEMPLE), VIL: KX(VIL), LANDING: KX(LANDING), BASE: KX(BASE), DRUM: KX(DRUM), HQ: KX(HQ), GO: KX(GO), LAU: KX(LAU), BOAT: KX(BOATP), HVD: KX(HVD), FOREST: KX(FOREST), C1: KX({ x: 6600, z: 7380 }) }, items: ITEMS.length, houses: houses.length };
    WD.spawn = KX(SPAWN); WD.drumPos = KX(DRUM);
    WD.entries = { ben: KX(BEN) };
    WD.zones = ZONES.map(z => Object.assign(KX(z), { r: z.r * K }));
    WD.mini = miniMap(ITEMS);
    WD.buildMs = Math.round(performance.now() - T0);
  }
  let fireGlow = null, LIFE = null;

  // ---------------- bản đồ nhỏ ----------------
  function miniMap(ITEMS) {
    const S = 420, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), k = S / W, img = g.createImageData(S, S);
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
      const x = (i + 0.5) / k, z = (j + 0.5) / k, p = (j * S + i) * 4, rr = hyp(x - MC, z - MC); let r = 96, gg = 132, b = 64;
      if (inForest(x, z)) { r = 70; gg = 108; b = 52; }
      if (hyp((x - SWAMP.x) / SWAMP.rx, (z - SWAMP.z) / SWAMP.rz) < 1.05) { r = 84; gg = 118; b = 62; }
      if (inIsle(LAU, x, z)) { r = 138; gg = 140; b = 86; }
      if (rr > PLAY_R) { const t = HK.clamp((rr - PLAY_R) / 900, 0, 1); r = 96 - 30 * t; gg = 132 - 40 * t; b = 64 - 14 * t; }
      if (inField(x, z)) { r = 150; gg = 168; b = 96; }
      if (hyp(x - HVD.x, z - HVD.z) < HVD_R) { r = 112; gg = 96; b = 92; }
      if (hyp(x - BASE.x, z - BASE.z) < 640) { r = 146; gg = 128; b = 92; }
      if (roadD(x, z) < 70 || laneD(x, z) < 45) { r = 176; gg = 150; b = 104; }
      if (inWater(x, z)) { const d = -waterD(x, z); r = 60 - Math.min(16, d * 0.02); gg = 100 - Math.min(18, d * 0.02); b = 104 - Math.min(10, d * 0.01); }
      img.data[p] = r; img.data[p + 1] = gg; img.data[p + 2] = b; img.data[p + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    g.fillStyle = 'rgba(120,80,34,.95)';
    for (const it of ITEMS) if (it.e.k === 'build' && it.e.fp) { const Pf = HK.SP.foot(it.key, it.x, it.z, it.s, it.flip, 0.8); g.beginPath(); Pf.forEach(([x, z], i) => i ? g.lineTo(x * k, z * k) : g.moveTo(x * k, z * k)); g.closePath(); g.fill(); }
    g.fillStyle = '#d9a441'; for (const P of [TEMPLE, DRUM, GO]) { g.beginPath(); g.arc(P.x * k, P.z * k, 5, 0, TAU); g.fill(); }
    return c;
  }

  // ---------------- mỗi khung hình ----------------
  let fireT = 0, emberT = 0;
  function update(dt) {
    U.uT.value = HK.now; billsUpdate(dt); HK.SP.update();
    const G = HK.game;
    if (fireGlow) { fireT += dt; const f = 0.62 + 0.18 * Math.sin(fireT * 0.011) + 0.1 * Math.sin(fireT * 0.027 + 1); fireGlow.material.opacity = f * (0.55 + 0.45 * HK.R.night); fireGlow.scale.setScalar(480 + 70 * f); }
    if (LIFE && G && G.started) lifeStep(dt);
    if (G && G.started && (emberT -= dt) < 0) { emberT = 420; if (HK.cam && hyp(HK.cam.tx - HVD.x * K, HK.cam.tz - HVD.z * K) < 2600) HK.fx.embers(HVD.x * K, 50, HVD.z * K, { n: 3, r0: 50, up1: 0.35 }); }
  }
  function lifeStep(dt) {
    const L = LIFE, cx = HK.cam.tx, cz = HK.cam.tz, night = HK.R.night || 0; L.t += dt;
    const Rr = HK.R, el = Rr.renderer.domElement, sc = el.height * 0.5 * Rr.camera.projectionMatrix.elements[5];
    if (L.torch) { L.torch.uniforms.uN.value = HK.smooth(0.12, 0.55, night); L.torch.uniforms.uScale.value = sc; }
    if (L.wisp) { L.wisp.uniforms.uN.value = 0.12 + 0.88 * HK.smooth(0.2, 0.6, night); L.wisp.uniforms.uScale.value = sc; }   // ma trơi: ngày mờ, đêm rõ
    for (const k of L.smoke) { if ((k.t -= dt) > 0) continue; k.t = 1100 + Math.random() * 900 + night * 1500; if (k.night && night < 0.4) continue; if (Math.abs(k.x - cx) > 1900 || Math.abs(k.z - cz) > 1500 || !HK.fx.cloud) continue;
      HK.fx.cloud(k.x + HK.rnd(-20, 20), k.y, k.z - 30, { kind: 'smoke', n: 2, size: 120, life: 4200, up: 0.045, sp: 0.012, r0: 14, color: 0xb8b4ac, color2: 0x8a8680 }); }
    const B = L.birds;
    if (B) {
      if (!B.on && (B.t -= dt) < 0 && night < 0.3) { const ang = HK.rnd(-0.6, 0.6) + (Math.random() < 0.5 ? 0 : Math.PI), sp = 0.26; B.vx = Math.cos(ang) * sp; B.vz = Math.sin(ang) * sp * 0.5; B.x = cx - Math.cos(ang) * 2400; B.z = cz - 300 - Math.sin(ang) * 1200; B.on = true; B.life = 18000; B.flock.forEach(f => { f.sp.visible = true; f.sp.material.map.repeat.x = (B.vx < 0 ? -1 : 1) * 0.25; }); }
      if (B.on) {
        B.x += B.vx * dt; B.z += B.vz * dt; B.life -= dt;
        for (const f of B.flock) { const fr = Math.floor((L.t * 0.008 + f.ph * 4)) % 4; f.sp.material.map.offset.x = B.vx < 0 ? (fr + 1) * 0.25 : fr * 0.25; f.sp.position.set(B.x + f.dx, 620 + f.dz * 0.4 + Math.sin(L.t * 0.0016 + f.ph) * 22, B.z + f.dz); }
        if (B.life < 0) { B.on = false; B.t = HK.rnd(12000, 26000); B.flock.forEach(f => f.sp.visible = false); }
      }
    }
    ambience(dt, night);
  }
  // âm thanh môi trường: gió lùa lau sậy (mạnh hơn giữa đầm), chim ban ngày, ếch nhái kêu ban đêm, cá quẫy nước
  const AMB = { on: false, gust: 0, gT: 0, bird: 3000, frog: 1500, splash: 6000 };
  function ambience(dt, night) {
    const A = HK.audio; if (!A || !A.on || !A.ctx || !A.sfx || HK.CFG.sfx === false) return;
    const ctx = A.ctx, t = ctx.currentTime;
    if (!AMB.on) {
      AMB.on = true;
      const src = ctx.createBufferSource(); src.buffer = A.noise; src.loop = true;
      const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 420; bp.Q.value = 0.5;
      const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 2800;
      const g1 = AMB.wind = ctx.createGain(); g1.gain.value = 0; const g2 = AMB.leaf = ctx.createGain(); g2.gain.value = 0;
      src.connect(bp); bp.connect(g1); g1.connect(A.sfx); src.connect(hp); hp.connect(g2); g2.connect(A.sfx); src.start();
    }
    if ((AMB.gT -= dt) < 0) { AMB.gT = HK.rnd(3000, 8000); AMB.gust = HK.rnd(0.25, 1); }
    const x = HK.cam.tx / K, z = HK.cam.tz / K, marsh = swampD(x, z) < 600 ? 1 : 0.5;
    AMB.wind.gain.setTargetAtTime(0.02 + 0.04 * AMB.gust * marsh, t, 1.2); AMB.leaf.gain.setTargetAtTime(0.005 + 0.018 * AMB.gust * marsh, t, 0.8);   // lau sậy xào xạc
    if (night < 0.35 && (AMB.bird -= dt) < 0) { AMB.bird = HK.rnd(2500, 7000); chirp(ctx, A.sfx, t, 0.035 * (1 - night)); }
    if (night > 0.3 && (AMB.frog -= dt) < 0) { AMB.frog = HK.rnd(500, 1800); if (marsh > 0.9) frog(ctx, A.sfx, t, 0.03 * night); else cricket(ctx, A.sfx, t, 0.02 * night); }
    if ((AMB.splash -= dt) < 0) { AMB.splash = HK.rnd(7000, 16000); if (marsh > 0.9) splash(ctx, A.sfx, t, 0.03); }
  }
  // ếch kêu: chuỗi tiếng ồm ộp trầm (sóng vuông qua lọc), mỗi tiếng hạ giọng nhẹ
  function frog(ctx, out, t, v) {
    const n = 2 + ((Math.random() * 3) | 0), f0 = HK.rnd(150, 260);
    for (let i = 0; i < n; i++) { const t0 = t + i * HK.rnd(0.16, 0.24), o = ctx.createOscillator(), g = ctx.createGain(), bp = ctx.createBiquadFilter(); o.type = 'square'; bp.type = 'bandpass'; bp.frequency.value = f0 * 3.2; bp.Q.value = 3;
      o.frequency.setValueAtTime(f0, t0); o.frequency.exponentialRampToValueAtTime(f0 * 0.82, t0 + 0.11);
      g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(v, t0 + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.13);
      o.connect(bp); bp.connect(g); g.connect(out); o.start(t0); o.stop(t0 + 0.15); }
  }
  // cá quẫy: tiếng nước óc ách ngắn
  function splash(ctx, out, t, v) {
    const A = HK.audio, src = ctx.createBufferSource(), g = ctx.createGain(), bp = ctx.createBiquadFilter(); src.buffer = A.noise; bp.type = 'bandpass'; bp.frequency.setValueAtTime(1400, t); bp.frequency.exponentialRampToValueAtTime(500, t + 0.25); bp.Q.value = 1.4;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
    src.connect(bp); bp.connect(g); g.connect(out); src.start(t, Math.random() * 1.5); src.stop(t + 0.32);
  }
  function knock(ctx, out, t, f, v) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 0.7, t + 0.08); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.13); o.connect(g); g.connect(out); o.start(t); o.stop(t + 0.15); }
  function chirp(ctx, out, t, v) { const n = 2 + ((Math.random() * 4) | 0), base = HK.rnd(2600, 4200); for (let i = 0; i < n; i++) { const t0 = t + i * HK.rnd(0.08, 0.16), o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(base * HK.rnd(0.9, 1.1), t0); o.frequency.exponentialRampToValueAtTime(base * HK.rnd(1.25, 1.6), t0 + 0.05); o.frequency.exponentialRampToValueAtTime(base * HK.rnd(0.8, 1.0), t0 + 0.09); g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(v, t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.1); o.connect(g); g.connect(out); o.start(t0); o.stop(t0 + 0.12); } }
  function cricket(ctx, out, t, v) { const f = HK.rnd(4300, 5200), n = 3 + ((Math.random() * 4) | 0); for (let i = 0; i < n; i++) { const t0 = t + i * 0.055, o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(v, t0 + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.04); o.connect(g); g.connect(out); o.start(t0); o.stop(t0 + 0.05); } }


  HK.MAPS = HK.MAPS || {};
  HK.MAPS.datrach = { id: 'datrach', name: 'Đầm Dạ Trạch', chapter: 'Chương 4', sub: 'Vạn Xuân · Đầm Dạ Trạch', welcome: 'Đầm Dạ Trạch', music: 'lang', W: W * K, H: H * K, height: (x, z) => height(x / K, z / K) * K, build, tex: TEX,
    mobs: ['soidam', 'gaudam', 'thuytac', 'thambao', 'matroi', 'phuthuy', 'oanhon', 'hvthuybinh', 'cungthu', 'thuysu'], preload: ['glb/onglai', 'glb/caolo', 'glb/gaisen'],
    reviveText: 'Trọng thương! Dân chài vớt bạn lên thuyền, đưa về Bến Đa Hòa…', update };
  // bộ dựng dùng lại cho bản đồ Vượt Ải (maps/vuotai.js): nền đất, nước, người làm việc
  HK.DTKIT = { U, TEX, tile, groundMaterial, waterMat, WATER_GL, NOISE_GLSL, WATER_PAD, bill, billsUpdate, segIndex, chaikin, DT_SPR, dtAtlas };
  // vị trí chính (đv thế giới) cho tệp nội dung, nhiệm vụ phụ dùng
  HK.DT = { K, P: { WHARF: { x: WHARF.x * K, z: WHARF.z * K }, VIL: { x: VIL.x * K, z: VIL.z * K }, TEMPLE: { x: TEMPLE.x * K, z: TEMPLE.z * K }, BASE: { x: BASE.x * K, z: BASE.z * K }, GO: { x: GO.x * K, z: GO.z * K }, LAU: { x: LAU.x * K, z: LAU.z * K }, HVD: { x: HVD.x * K, z: HVD.z * K }, FOREST: { x: FOREST.x * K, z: FOREST.z * K } },
    inWater: (x, z, pad) => inWater(x / K, z / K, pad),
    // điểm nhặt vật của nhiệm vụ phụ (đv thế giới; sidequest.js tự dời tới ô trống gần nhất)
    S: {
      traps: [7300, 7700, 9100, 9500, 9900].map(z => [(riverX(z) + RIVER_W + 75) * K, z * K]),                                     // lờ cá ven sông Cái
      logs: [[-2100, 350], [-700, 780], [900, -320], [2200, 480]].map(([dx, dz]) => [(FOREST.x + dx) * K, (FOREST.z + dz) * K]),   // gỗ khô trong Rừng Ven Đầm
      herbs: [[BASE.x - 720, BASE.z - 200], [BASE.x + 520, BASE.z - 640], [LAU.x - 300, LAU.z - 720], [LAU.x + 620, LAU.z + 300], [FOREST.x - 1500, FOREST.z + 950], [4900, 6200]].map(([x, z]) => [x * K, z * K]),   // lá ngải
      hat: [[(GO.x + 420) * K, (GO.z - 380) * K]],                                                                                  // nón thờ trên Gò Nhất Dạ
      hophap: [(HVD.x - HVD_R - 480) * K, (HVD.z + 220) * K]
    } };
})(window.HK);

// ===== Nội dung chương (gộp từ data/datrach_content.js để giữ giới hạn số tệp) =====
/* =====================================================================
   datrach_content.js — NỘI DUNG CHƯƠNG 4: ĐẦM DẠ TRẠCH (dữ liệu)
   Thời Vạn Xuân (thế kỷ VI): năm 544 Lý Bí lên ngôi (Lý Nam Đế), đặt quốc hiệu Vạn Xuân; năm sau giặc ngoại xâm kéo sang,
   nhà vua giao binh quyền cho Triệu Quang Phục. Ông đưa nghĩa quân vào đầm Dạ Trạch, ngày ẩn đêm đánh (Dạ Trạch Vương).
   Huyền sử: Chử Đồng Tử – Tiên Dung, đầm Nhất Dạ; thần nhân cưỡi rồng vàng trao móng rồng cài mũ đâu mâu.
   Phản diện: Hắc Vân Hội (hư cấu) dẫn đường cho giặc vào đầm. Nhân vật lịch sử chỉ ở vai trò tôn kính (giao việc).
   Không gọi tên kẻ xâm lược — chỉ "giặc ngoại xâm".
   Nối sau q23 (chương 3). Nhiệm vụ phụ dùng need.mainId (mã nhiệm vụ chính, xem data/su_viet.js).
   ===================================================================== */
(function (HK) {
  'use strict';
  const SV = t => ['Sử Việt', t];
  // ---- quái chương 4 ----
  HK.MOBDEF = Object.assign(HK.MOBDEF || {}, {
    soidam: { name: 'Sói Đói Ven Đầm', model: 'q004', sc: 76, hp: 1.4, atk: 1.3, reach: 118, speed: 0.12, rad: 44, aggro: 350 },
    gaudam: { name: 'Gấu Ven Đầm', model: 'q009', sc: 66, hp: 2.3, atk: 1.45, reach: 125, speed: 0.075, rad: 58, aggro: 300 },
    thuytac: { name: 'Hắc Vân Thủy Tặc', outfit: 'phudong', sex: 'M', tint: 0x3e4c56, sc: 64, hp: 1.6, atk: 1.4, reach: 140, speed: 0.11, rad: 38, aggro: 380, trail: 0x6ab0d0 },
    thambao: { name: 'Hắc Vân Thám Báo', outfit: 'thanco', sex: 'M', tint: 0x4a5848, sc: 62, hp: 1.2, atk: 1.55, reach: 150, speed: 0.12, rad: 36, aggro: 400, trail: 0x9ad070 },
    matroi: { name: 'Ma Trơi Gò Nhất Dạ', outfit: 'thanthi', sex: 'M', tint: 0x5a8a86, ghost: 0.58, emis: 0x0c3a34, sc: 62, hp: 1.3, atk: 1.5, reach: 140, speed: 0.12, rad: 36, aggro: 380, trail: 0x60ffd8 },
    phuthuy: { name: 'Hắc Vân Phù Thủy', outfit: 'tranlinh', sex: 'F', tint: 0x4e3e5e, sc: 66, hp: 1.7, atk: 1.6, reach: 150, speed: 0.1, rad: 38, aggro: 400, trail: 0xc080ff },
    hvthuybinh: { name: 'Hắc Vân Thủy Binh', outfit: 'xichquy', sex: 'M', tint: 0x3a4658, sc: 66, hp: 1.9, atk: 1.5, reach: 140, speed: 0.1, rad: 40, aggro: 380, trail: 0x5aa0ff },
    cungthu: { name: 'Hắc Vân Cung Thủ', outfit: 'thanco', sex: 'F', tint: 0x4a4252, sc: 62, hp: 1.3, atk: 1.6, reach: 150, speed: 0.12, rad: 36, aggro: 420, trail: 0xa090ff },
    thuysu: { name: 'Hắc Vân Thủy Sứ', outfit: 'lackiem', sex: 'M', tint: 0x2e4a5e, sc: 72, hp: 13, atk: 2.1, reach: 155, speed: 0.1, rad: 46, elite: true, aggro: 460, respawn: 30000, trail: 0x40a0ff,
      skill: { name: 'Hắc Thủy Triều', r: 320, warn: 1250, cd: 6000, k: 2.6, kind: 'water', color: 0x40a8ff, color2: 0x061a34 } }
  });

  // ---- chương 3 khép lại: báo mở chương 4 ----
  const q23 = HK.QUESTS.find(q => q.id === 'q23');
  if (q23) {
    q23.banner = ['Chương 3 hoàn thành', 'Đã nhận Mảnh Trống Đồng III · Chương 4: Đầm Dạ Trạch đã mở — gặp Ông Lái Đò ở Bến Hát Môn'];
    q23.after = ['Chương 3 đã xong', 'Chương 4: Đầm Dạ Trạch đã mở — gặp Ông Lái Đò ở Bến Hát Môn.'];
  }

  // ---- chuỗi nhiệm vụ chương 4 (nối sau q23) ----
  const Q4 = [
    { id: 'q24', map: 'melinh', name: 'Xuôi dòng tới Dạ Trạch', from: 'laido', to: 'laido', type: 'travel', dest: 'datrach', entry: 'ben',
      hint: 'Ông Lái Đò Sông Hát ở Bến Hát Môn đang chờ (bấm vào bảng nhiệm vụ để tự đi tới).',
      ask: 'Xuôi dòng tới đầm Dạ Trạch?', askSub: 'Ông lái đò chèo xuôi sông Hát ra sông Cái, theo sương mù trôi về phía đông nam, tới Bến Đa Hòa bên đầm Dạ Trạch.',
      intro: [['Ông Lái Đò Sông Hát', 'Mảnh trống thứ ba đang sáng kìa, nó chỉ về phía đông nam theo sông Cái.'],
        ['Ông Lái Đò Sông Hát', 'Xuôi sông mấy ngày là tới đầm Dạ Trạch, lau sậy cao quá đầu người.'],
        ['Ông Lái Đò Sông Hát', 'Lần nào chở người cầm mảnh trống, sương cũng dày đặc. Cháu lên thuyền đi.']],
      reward: { exp: 3000, silver: 300 } },
    { id: 'q25', map: 'datrach', name: 'Bến Đa Hòa', from: 'laochai', to: 'cutu', type: 'talk',
      hint: 'Lão Chài Đa Hòa đứng ngay chỗ thuyền cập bến.',
      goal: 'Lên Đền Đa Hòa phía bắc bến, gặp Cụ Từ giữ đền',
      intro: [['Lão Chài Đa Hòa', 'Mảnh đồng gì sáng thế? Cất đi, quanh đây tai mắt của giặc nhiều lắm.'],
        ['Lão Chài Đa Hòa', 'Vua Lý Nam Đế dựng nước Vạn Xuân chưa lâu thì giặc kéo sang, quân ta phải lui.'],
        ['Lão Chài Đa Hòa', 'Nghĩa quân đã rút vào đầm. Muốn tìm lối vào, khách lên đền Đa Hòa hỏi Cụ Từ.']],
      done: [['Cụ Từ Đền Đa Hòa', 'Lão Chài gửi khách lên à? Mảnh trống này các cụ đời trước có kể.'],
        ['Cụ Từ Đền Đa Hòa', 'Đền thờ Chử Đồng Tử và công chúa Tiên Dung. Tên đầm ngoài kia có từ chuyện hai ngài.']],
      reward: { exp: 3200, silver: 280 } },
    { id: 'q26', map: 'datrach', name: 'Đầm một đêm', from: 'cutu', to: 'cutu', type: 'talk',
      intro: [['Cụ Từ Đền Đa Hòa', 'Chuyện Chử Đồng Tử gặp Tiên Dung chắc khách biết rồi. Lão kể khúc sau.'],
        ['Cụ Từ Đền Đa Hòa', 'Một đêm mưa bão, Chử Đồng Tử cắm gậy, úp nón thần che cho vợ.'],
        ['Cụ Từ Đền Đa Hòa', 'Sáng ra chỗ ấy hiện thành quách lâu đài. Vua cha ngờ con làm loạn, sai quân tới đánh.'],
        ['Cụ Từ Đền Đa Hòa', 'Hai ngài không chống cha, cả lâu đài bay về trời, đất sụt thành đầm. Dân gọi là Dạ Trạch.']],
      done: [SV('Khu di tích Đa Hòa – Dạ Trạch (Hưng Yên) thờ Chử Đồng Tử cùng hai vị phu nhân, được xếp hạng di tích quốc gia đặc biệt năm 2024. Lễ hội đền Đa Hòa và đền Dạ Trạch mở vào tháng Hai âm lịch, được ghi vào danh mục di sản văn hóa phi vật thể quốc gia năm 2023.'),
        ['Cụ Từ Đền Đa Hòa', 'Có cô lái thuyền đợi ở đầu bờ đất phía đông ngã ba. Khách đưa mảnh trống cho cô xem.']],
      reward: { exp: 3000, silver: 250 } },
    { id: 'q27', map: 'datrach', name: 'Trăn rình ven đầm', from: 'colai', to: 'colai', type: 'kill', mob: 'soidam', n: 8, region: 'rungven',
      goal: 'Hạ Trăn Đầm trong Rừng Ven Đầm, phía bắc',
      intro: [['Cô Lái Thuyền', 'Cụ Từ gửi khách tới à? Trước khi dẫn đường, khách giúp em một việc đã.'],
        ['Cô Lái Thuyền', 'Trăn đầm rình ở Rừng Ven Đầm phía bắc, quấn mất mấy người chặt tre. Khách hạ giúp em tám con.']],
      done: [['Cô Lái Thuyền', 'Giờ thì em tin khách. Em là người của nghĩa quân, đêm chở người vào đầm.'],
        ['Cô Lái Thuyền', 'Cứ theo bờ đất giữa lau sậy, bắt đầu từ chỗ em đứng, tới Bãi Màn Trò là gặp tướng quân.']],
      reward: { exp: 5200, silver: 380 } },
    { id: 'q28', map: 'datrach', name: 'Lối vào Bãi Màn Trò', from: 'colai', to: 'trieuqp', type: 'talk',
      goal: 'Theo bờ đất xuyên đầm vào Bãi Màn Trò, gặp Triệu Quang Phục',
      intro: [['Cô Lái Thuyền', 'Trong đầm ban ngày phải tắt lửa, nói khẽ. Thấy cờ trắng ven lạch thì báo tướng quân.']],
      done: [['Triệu Quang Phục', 'Ta là Triệu Quang Phục, giữ binh quyền nghĩa quân Vạn Xuân.'],
        ['Triệu Quang Phục', 'Lý Bí đánh đuổi giặc, lên ngôi, đặt tên nước là Vạn Xuân.'],
        ['Triệu Quang Phục', 'Giặc lại kéo sang, vua giao quân cho ta. Đầm này bùn sâu lau rậm, voi ngựa giặc không đi nổi.'],
        SV('Năm 544, Lý Bí lên ngôi, xưng Nam Việt Đế (Lý Nam Đế), đặt quốc hiệu Vạn Xuân. Tương truyền ông cho dựng chùa Khai Quốc bên sông Hồng, nay là chùa Trấn Quốc bên Hồ Tây, Hà Nội.'),
        ['Triệu Quang Phục', 'Người mang mảnh trống tới, tốt lắm. Đêm nay ra trận cùng anh em ta.']],
      reward: { exp: 5600, silver: 420 } },
    { id: 'q29', map: 'datrach', name: 'Đêm tập kích Bãi Lau', from: 'trieuqp', to: 'trieuqp', type: 'kill', mob: 'thuytac', n: 8, region: 'bailau',
      goal: 'Theo bờ đất phía nam căn cứ xuống Bãi Lau, hạ Hắc Vân Thủy Tặc',
      intro: [['Triệu Quang Phục', 'Ngày ta im lặng như không có người, đêm mới theo lạch đánh úp trại giặc.'],
        ['Triệu Quang Phục', 'Bọn Hắc Vân cắm cờ trắng dọc lạch nước ở Bãi Lau phía nam, dò đường cho giặc. Hạ giúp ta tám tên.']],
      done: [['Triệu Quang Phục', 'Giỏi! Cờ trắng đã nhổ hết, giặc vào đầm cũng lạc.'],
        ['Triệu Quang Phục', 'Một thuyền của chúng mắc cạn ở mép tây Bãi Lau. Người tới lục xem.']],
      reward: { exp: 8000, silver: 520 } },
    { id: 'q30', map: 'datrach', name: 'Thuyền thám báo', from: 'trieuqp', to: 'thuyentb', type: 'touch',
      goal: 'Lục soát chiếc thuyền mắc cạn ở mép tây Bãi Lau',
      intro: [['Triệu Quang Phục', 'Thuyền mắc cạn ở mép tây Bãi Lau. Cẩn thận, chúng có thể còn quanh đó.']],
      done: [['', 'Trong khoang có tấm da vẽ lạch nước đầm Dạ Trạch, đánh dấu hình mây đen.'],
        ['', 'Góc tấm da khoanh đỏ một gò đất phía đông, ghi hai chữ "móng rồng".'],
        ['', 'Phải mang ngay bản đồ về cho tướng quân.']],
      reward: { exp: 3000, silver: 200, item: 'Bản Đồ Lạch Đầm' } },
    { id: 'q31', map: 'datrach', name: 'Vòng khoanh đỏ', from: 'trieuqp', to: 'trieuqp', type: 'talk', take: 'Bản Đồ Lạch Đầm',
      intro: [['Triệu Quang Phục', 'Chúng đã dò gần hết đường vào. Chỗ khoanh đỏ là Gò Nhất Dạ, nền cung cũ của Chử Đồng Tử.'],
        ['Triệu Quang Phục', 'Đêm qua ta mộng thấy một người cưỡi rồng vàng bay trên mặt đầm.']],
      done: [['Triệu Quang Phục', 'Bọn Hắc Vân muốn chiếm gò, phá dấu thiêng. Ta định lập đàn cầu đảo trên đó.'],
        ['Triệu Quang Phục', 'Nhưng trên gò giờ toàn phù thủy với ma trơi. Người sửa soạn rồi tới nhận việc.']],
      reward: { exp: 3000, silver: 200 } },
    { id: 'q32', map: 'datrach', name: 'Ma trơi Gò Nhất Dạ', from: 'trieuqp', to: 'trieuqp', type: 'kill', mob: 'matroi', n: 8, region: 'gonhatda',
      goal: 'Qua Bãi Lau, theo bờ đất phía đông lên Gò Nhất Dạ, hạ Ma Trơi',
      intro: [['Triệu Quang Phục', 'Phù thủy Hắc Vân gọi ma trơi, lửa xanh lập lòe trên gò cả đêm.'],
        ['Triệu Quang Phục', 'Người lên Gò Nhất Dạ phía đông, dập tám đốm Ma Trơi.']],
      done: [['Triệu Quang Phục', 'Gò đã yên. Người lên trước thắp hương trên đàn, ta theo sau.']],
      reward: { exp: 10000, silver: 600 } },
    { id: 'q33', map: 'datrach', name: 'Đàn cầu đảo', from: 'trieuqp', to: 'dancau', type: 'touch', glow: 'dancau',
      goal: 'Thắp hương ở Đàn Cầu Đảo giữa Gò Nhất Dạ',
      intro: [['Triệu Quang Phục', 'Người đốt hương trên đàn đi. Chử Đồng Tử sẽ chứng lòng ta.']],
      done: [['', 'Khói hương bay thẳng. Mặt đầm nổi gió, lau sậy rạp xuống như sóng.'],
        ['', 'Một bóng người cưỡi rồng vàng hiện trên mây, thả một chiếc móng vàng xuống đàn.'],
        ['', 'Tiếng nói vang như sấm: "Cài móng rồng lên mũ mà ra trận, giặc ắt phải tan."'],
        SV('Theo Đại Việt sử ký toàn thư, Triệu Quang Phục đốt hương cầu đảo giữa đầm, thần nhân Chử Đồng Tử cưỡi rồng vàng hiện xuống, trao cho móng rồng, dặn cài lên mũ đâu mâu khi đánh giặc.'),
        ['', 'Bạn nhặt chiếc móng rồng, vẫn còn ấm.']],
      reward: { exp: 4000, silver: 300, item: 'Móng Rồng Vàng' } },
    { id: 'q34', map: 'datrach', name: 'Mũ đâu mâu', from: 'trieuqp', to: 'trieuqp', type: 'talk', take: 'Móng Rồng Vàng',
      intro: [['Triệu Quang Phục', 'Móng rồng vàng! Thần nhân đã chứng lòng ta.'],
        ['', 'Tướng quân cài móng rồng lên mũ. Cả căn cứ reo vang.']],
      done: [['Triệu Quang Phục', 'Giặc trong đồn đông nam đã đói mệt. Thời cơ tới rồi.'],
        ['Triệu Quang Phục', 'Hắc Vân Thủy Sứ giữ đồn ấy. Phó tướng sẽ giao việc cho người.']],
      reward: { exp: 3000, silver: 300 } },
    { id: 'q35', map: 'datrach', name: 'Phá đồn Hắc Vân', from: 'photuong', to: 'photuong', type: 'kill', mob: 'hvthuybinh', n: 8, region: 'donhv',
      goal: 'Theo bờ đất phía nam Bãi Lau lên bờ nam, đánh vào Đồn Hắc Vân, hạ Thủy Binh',
      intro: [['Phó Tướng Nghĩa Quân', 'Đêm nay toàn quân ra đánh. Người theo bờ đất phía nam Bãi Lau, đánh vào cổng tây đồn.'],
        ['Phó Tướng Nghĩa Quân', 'Hạ tám tên Thủy Binh canh đồn, mở đường cho anh em.']],
      done: [['Phó Tướng Nghĩa Quân', 'Cổng đồn đã vỡ! Thủy Sứ còn ngồi bên đống lửa giữa đồn.']],
      reward: { exp: 12000, silver: 700 } },
    { id: 'q36', map: 'datrach', name: 'Hắc Vân Thủy Sứ', from: 'photuong', to: 'photuong', type: 'kill', mob: 'thuysu', n: 1, region: 'lothuysu',
      goal: 'Hạ Hắc Vân Thủy Sứ bên đống lửa giữa đồn',
      intro: [['Phó Tướng Nghĩa Quân', 'Thủy Sứ gọi nước đen. Thấy vòng đỏ dưới chân thì chạy ngay.']],
      done: [['', 'Thủy Sứ gục xuống, trong tay áo rơi ra một mảnh đồng hoa văn chim Lạc.'],
        ['Phó Tướng Nghĩa Quân', 'Mảnh trống đồng đấy! Người mang về cho tướng quân.']],
      reward: { exp: 16000, silver: 1000, item: 'Mảnh Đồng Hoa Văn' } },
    { id: 'q37', map: 'datrach', name: 'Hồi trống Dạ Trạch', from: 'trieuqp', to: 'trongdt', type: 'touch', glow: 'trongdt', take: 'Mảnh Đồng Hoa Văn',
      goal: 'Đặt mảnh đồng lên Trống Đồng Dạ Trạch giữa căn cứ',
      intro: [['Triệu Quang Phục', 'Đồn giặc tan rồi! Người đặt mảnh đồng lên mặt trống, đánh một hồi cho cả đầm nghe.']],
      done: [['', 'Mảnh đồng sáng rực, ghép liền vào mảnh trống trong tay bạn.'],
        ['Triệu Quang Phục', 'Mảnh trống thứ tư! Nó đợi người ở đầm này.'],
        ['Triệu Quang Phục', 'Từ Dạ Trạch, ta sẽ đưa quân ra lấy lại thành Long Biên.'],
        SV('Khoảng năm 550, nhân lúc giặc rối loạn, Triệu Quang Phục (Triệu Việt Vương) từ đầm Dạ Trạch tiến quân đánh tan giặc, thu lại thành Long Biên. Dân gian gọi ông là Dạ Trạch Vương. Nhân dân Khoái Châu (Hưng Yên) lập đền thờ ông; tương truyền ngày 12 tháng 8 âm lịch là ngày ông tế cờ xuất quân.'),
        ['Triệu Quang Phục', 'Mảnh trống sẽ đưa người tới đời sau. Đi đi, Dạ Trạch nhớ ơn người.']],
      banner: ['Chương 4 hoàn thành', 'Đã nhận Mảnh Trống Đồng IV · Thử sức ở Vượt Ải: gặp Sứ Giả Trống Đồng'],
      after: ['Chương 4 đã xong', 'Mảnh Trống Đồng IV đã về tay. Chương 5 sắp mở · trong lúc chờ, hãy thử sức ở Vượt Ải.'],
      reward: { exp: 8000, silver: 1200, item: 'Mảnh Trống Đồng IV' } }
  ];
  { const i = HK.QUESTS.findIndex(q => q.id === 'q23'); if (i >= 0 && !HK.QUESTS.some(q => q.id === 'q24')) HK.QUESTS.splice(i + 1, 0, ...Q4); }

  // ---- lời thoại khi không có nhiệm vụ ----
  Object.assign(HK.NPC_TALK, {
    laochai: [['Lão Chài Đa Hòa', 'Muốn về Mê Linh thì bảo lão, lão chèo cho.']],
    cutu: [['Cụ Từ Đền Đa Hòa', 'Ai đi sông đi đầm cũng ghé đền thắp nén hương.']],
    colai: [['Cô Lái Thuyền', 'Bờ đất này anh em đắp ban đêm, giặc đi ngang cũng không nhận ra.']],
    trieuqp: [['Triệu Quang Phục', 'Giặc mạnh thì ta tránh, giặc mỏi thì ta đánh.']],
    photuong: [['Phó Tướng Nghĩa Quân', 'Đêm đánh, ngày ngủ. Lính mới ai cũng ngược giờ mất mấy hôm.']],
    balangdt: [['Bà Lang Nghĩa Quân', 'Ở đầm lâu dễ sốt rét, lá thuốc gì bà cũng phải dành.']],
    thaycungdt: [['Thầy Cúng Đền Đa Hòa', 'Lửa xanh trên gò không phải ma đâu, là người xấu làm trò.']],
    cogaidt: [['Cô Gái Làng Đa Hòa', 'Mùa hội, làng em rước kiệu ra bến, thuyền đua kín sông.']],
    banca: [['Chị Bán Cá', 'Cá đầm Dạ Trạch nấu canh chua là ngon nhất vùng!']],
    thothuyen: [['Thợ Đóng Thuyền', 'Thuyền độc mộc phải khoét cả tháng mới xong.']],
    thuyentb: [['', 'Chiếc thuyền nan mắc cạn, mũi buộc dải vải đen.']],
    dancau: [['', 'Đàn đá giữa gò, quanh đàn còn mấy nén hương tàn.']],
    trongdt: [['', 'Trống đồng nghĩa quân, ban ngày phủ lá lau che kín.']],
    lethuyenxuoi: [['Lái Thuyền Xuôi Dòng', 'Người muốn xuống Dạ Trạch thì lên thuyền.']]
  });

  // ---- nhiệm vụ phụ chương 4 (Đầm Dạ Trạch) ----
  const P = (HK.DT && HK.DT.S) || {};
  if (HK.SQ && HK.DT) HK.SQ.def([
    { id: 'sq_dt_lo', map: 'datrach', name: 'Lờ cá ven sông', giver: 'banca', need: { mainId: 'q25' },
      offer: [['Chị Bán Cá', 'Nhà chị đặt mấy cái lờ ven sông, mà anh nhà ốm không ra thăm được.'],
        ['Chị Bán Cá', 'Người kéo giúp chị năm cái lờ quanh bến nhé.']],
      remind: [['Chị Bán Cá', 'Lờ cắm ven bờ sông Cái, quanh bến.']],
      steps: [{ type: 'gather', item: 'Lờ cá', label: 'Lờ tre', n: 5, spots: P.traps || [], spr: 'ro_tre', color: 0x9fd8ff, goal: 'Kéo lờ cá ven sông Cái',
        pickSay: [['', 'Bạn kéo lờ lên, cá rô cá diếc quẫy tanh tách.']] }],
      done: [['Chị Bán Cá', 'Đủ năm lờ rồi! Bát cháo cá này người ăn cho ấm bụng.'],
        ['Chị Bán Cá', 'Đôi dép cói này đi bùn không tuột, người cầm lấy.']],
      reward: { exp: 2600, silver: 220, gear: { slot: 'giay', q: 2, n: 'Dép Cói Đa Hòa' } } },
    { id: 'sq_dt_thuyen', map: 'datrach', name: 'Thuyền cho nghĩa quân', giver: 'thothuyen', need: { mainId: 'q27', lv: 28 },
      early: [['Thợ Đóng Thuyền', 'Trong rừng có kỳ đà dữ. Lên cấp 28 rồi giúp ta.']],
      offer: [['Thợ Đóng Thuyền', 'Nghĩa quân cần thêm thuyền mà ta hết gỗ khô.'],
        ['Thợ Đóng Thuyền', 'Người tìm bốn khúc gỗ ở Rừng Ven Đầm, đuổi giúp lũ kỳ đà.']],
      remind: [['Thợ Đóng Thuyền', 'Gỗ khô ở Rừng Ven Đầm phía bắc, kỳ đà cũng quanh đó.']],
      steps: [{ type: 'gather', item: 'Khúc gỗ khô', label: 'Gỗ khô', n: 4, spots: P.logs || [], spr: 'goc_cay', color: 0xe8c890, fx: 'leaves', goal: 'Tìm khúc gỗ khô trong Rừng Ven Đầm' },
        { type: 'kill', mob: 'gaudam', n: 5, region: 'rungven', goal: 'Đuổi Kỳ Đà Ven Đầm quanh chỗ chặt gỗ' }],
      done: [['Thợ Đóng Thuyền', 'Gỗ tốt lắm! Đủ làm một chiếc thuyền chở mười người.'],
        ['Thợ Đóng Thuyền', 'Đai lưng da trâu này người thắt vào mà chống sào.']],
      reward: { exp: 6000, silver: 420, gear: { slot: 'dai', q: 2, n: 'Đai Da Trâu Chống Sào' } } },
    { id: 'sq_dt_thuoc', map: 'datrach', name: 'Lá ngải cho thương binh', giver: 'balangdt', need: { mainId: 'q28' },
      offer: [['Bà Lang Nghĩa Quân', 'Anh em bị thương lại thêm sốt rét, bà hết lá ngải rồi.'],
        ['Bà Lang Nghĩa Quân', 'Người hái giúp bà sáu nắm ngải ở chỗ đất cao ráo.']],
      remind: [['Bà Lang Nghĩa Quân', 'Ngải mọc quanh Bãi Màn Trò, Bãi Lau, ven rừng và gần đền Đa Hòa.']],
      steps: [{ type: 'gather', item: 'Nắm lá ngải', label: 'Lá ngải', n: 6, spots: P.herbs || [], spr: 'cai', color: 0x9fe88a, fx: 'leaves', goal: 'Hái lá ngải cho Bà Lang' }],
      done: [['Bà Lang Nghĩa Quân', 'Thơm quá! Sắc cho anh em uống là đỡ ngay.'],
        ['Bà Lang Nghĩa Quân', 'Túi thuốc này bà khâu cho người đeo phòng thân.']],
      reward: { exp: 5000, silver: 360, gear: { slot: 'phu', q: 2, n: 'Túi Ngải Nghĩa Quân' } } },
    { id: 'sq_dt_non', map: 'datrach', name: 'Chiếc nón thờ', giver: 'cogaidt', need: { mainId: 'q26', lv: 30 },
      early: [['Cô Gái Làng Đa Hòa', 'Phải sang Gò Nhất Dạ, nguy hiểm lắm. Lên cấp 30 rồi giúp em.']],
      offer: [['Cô Gái Làng Đa Hòa', 'Miếu trên Gò Nhất Dạ thờ chiếc nón lá, nhắc chuyện Chử Đồng Tử che mưa cho Tiên Dung.'],
        ['Cô Gái Làng Đa Hòa', 'Bọn Hắc Vân phá miếu, ném nón xuống bùn. Người tìm giúp em mang về.']],
      remind: [['Cô Gái Làng Đa Hòa', 'Nón ở nền miếu đổ, phía đông bắc đàn cầu đảo.']],
      steps: [{ type: 'gather', item: 'Chiếc nón thờ', label: 'Nón lá cũ', n: 1, spots: P.hat || [], spr: 'rom_phoi', color: 0xffe2a0, goal: 'Tìm chiếc nón thờ trên Gò Nhất Dạ',
        pickSay: [['', 'Giữa đống gạch vỡ là chiếc nón lá cũ. Bạn lau sạch bùn rồi cầm lên.']] }],
      done: [['Cô Gái Làng Đa Hòa', 'Đúng chiếc nón thờ rồi! Làng em sẽ dựng lại miếu.'],
        ['Cô Gái Làng Đa Hòa', 'Viên ngọc này bà em giữ đã lâu, người nhận lấy.']],
      reward: { exp: 8000, silver: 500, gear: { slot: 'boi', q: 2, n: 'Ngọc Bội Bãi Tự Nhiên' } } },
    { id: 'sq_dt_matroi', map: 'datrach', name: 'Lửa xanh trên gò', giver: 'thaycungdt', need: { mainId: 'q31', lv: 31 },
      early: [['Thầy Cúng Đền Đa Hòa', 'Lửa xanh trên gò không phải chuyện đùa. Lên cấp 31 rồi hãy tới.']],
      offer: [['Thầy Cúng Đền Đa Hòa', 'Ma trơi trên Gò Nhất Dạ là trò phù thủy Hắc Vân dọa dân.'],
        ['Thầy Cúng Đền Đa Hòa', 'Người dập sáu đốm ma trơi, rồi báo cho Cụ Từ.']],
      remind: [['Thầy Cúng Đền Đa Hòa', 'Ma trơi bay quanh nền cung cũ trên Gò Nhất Dạ.']],
      steps: [{ type: 'kill', mob: 'matroi', n: 6, region: 'gonhatda', goal: 'Dập Ma Trơi trên Gò Nhất Dạ' },
        { type: 'talk', npc: 'cutu', goal: 'Về kể cho Cụ Từ Đền Đa Hòa',
          say: [['Cụ Từ Đền Đa Hòa', 'Lửa xanh tắt rồi à? Mai thuyền chài lại ra đầm được rồi.']] }],
      done: [['Thầy Cúng Đền Đa Hòa', 'Cuốn sách chép bài khấn trừ tà này, người giữ lấy.']],
      reward: { exp: 10000, silver: 600, gear: { slot: 'an', q: 3, n: 'Bí Kíp Trừ Tà Đa Hòa' } } },
    { id: 'sq_dt_hophap', map: 'datrach', name: 'Hộ Pháp mây đen', giver: 'photuong', need: { mainId: 'q34', lv: 34 },
      early: [['Phó Tướng Nghĩa Quân', 'Có một tên Hộ Pháp Hắc Vân rất mạnh. Lên cấp 34 rồi hãy nhận việc.']],
      offer: [['Phó Tướng Nghĩa Quân', 'Hộ Pháp Hắc Vân rình ở bãi đất phía tây đồn, chờ đánh thuyền lương của ta.'],
        ['Phó Tướng Nghĩa Quân', 'Người hạ hắn trước khi trời sáng.']],
      remind: [['Phó Tướng Nghĩa Quân', 'Hộ Pháp ở bãi đất phía tây Đồn Hắc Vân, bờ nam đầm.']],
      steps: [{ type: 'kill', mob: 'hvhophap', n: 1, goal: 'Hạ Hắc Vân Hộ Pháp ở phía tây Đồn Hắc Vân',
        spawn: { at: P.hophap || [0, 0], r: 360, count: 1, mobs: [['hvhophap', 1]], lv: [36, 36], name: 'Bãi Tây Đồn' } }],
      done: [['Phó Tướng Nghĩa Quân', 'Hộ Pháp cũng gục dưới tay người! Thanh binh khí này người dùng đi.']],
      reward: { exp: 14000, silver: 900, gear: { slot: 'vk', q: 3 } } }
  ]);

  // ---- Sổ Sử Việt (data/so_su_viet.js, phiên khác): trang riêng cho chương 4 ----
  if (HK.SUVIET && HK.SUVIET.add) HK.SUVIET.add([
    { id: 'dt_nhatda', ch: 4, q: 'q26', img: 'ben_song', title: 'Chử Đồng Tử và đầm Nhất Dạ', era: 'Truyền thuyết',
      story: ['Chử Đồng Tử nhà nghèo ở ven sông Cái. Cha mất, chàng nhường chiếc khố duy nhất để liệm cha, còn mình ngày ngâm nước câu cá, đêm vùi cát mà ngủ.',
        'Công chúa Tiên Dung, con gái vua Hùng, đi thuyền dạo chơi, vây màn tắm đúng bãi cát chàng vùi mình. Nước dội trôi cát, lộ ra chàng trai. Tiên Dung cho là duyên trời định, kết làm vợ chồng; bãi cát ấy về sau gọi là bãi Tự Nhiên.',
        'Hai vợ chồng đi buôn. Chử Đồng Tử theo học một bậc cao nhân, được trao cây gậy và chiếc nón. Một đêm mưa bão giữa đồng, chàng cắm gậy, úp nón che cho vợ; sáng ra chỗ ấy hiện lên thành quách lâu đài.',
        'Vua cha ngờ con làm loạn, sai quân tới đánh. Hai vợ chồng không nỡ chống lại cha. Đêm ấy cả lâu đài bay về trời, chỗ đất cũ sụt thành đầm lớn, dân gọi là đầm Nhất Dạ (đầm một đêm), cũng gọi là Dạ Trạch.'],
      fact: 'Chử Đồng Tử là một trong "Tứ bất tử" của tín ngưỡng Việt. Khu di tích Đa Hòa – Dạ Trạch (Hưng Yên) được xếp hạng di tích quốc gia đặc biệt năm 2024; lễ hội đền Đa Hòa và đền Dạ Trạch là di sản văn hóa phi vật thể quốc gia (2023).',
      place: 'Đền Đa Hòa và đền Dạ Trạch (Khoái Châu, Hưng Yên).' },
    { id: 'dt_vanxuan', ch: 4, q: 'q28', img: 'trai_linh', title: 'Nước Vạn Xuân', era: 'Lịch sử',
      story: ['Năm 542, Lý Bí dấy binh đánh đuổi quân đô hộ. Hào kiệt khắp nơi kéo về theo, trong đó có Triệu Túc và con trai là Triệu Quang Phục.',
        'Mùa xuân năm 544, Lý Bí lên ngôi, xưng là Nam Việt Đế, đặt tên nước là Vạn Xuân, mong đất nước bền vững muôn đời.',
        'Năm 545, giặc ngoại xâm kéo sang đánh. Lý Nam Đế lui về động Khuất Lão, giao binh quyền cho Triệu Quang Phục.'],
      fact: 'Lý Nam Đế là người Việt đầu tiên xưng Đế. Tương truyền ông cho dựng chùa Khai Quốc bên sông Hồng, nay là chùa Trấn Quốc bên Hồ Tây.',
      place: 'Chùa Trấn Quốc (Hồ Tây, Hà Nội).' },
    { id: 'dt_datrachvuong', ch: 4, q: 'q29', img: 'thuy_dinh', title: 'Dạ Trạch Vương', era: 'Lịch sử',
      story: ['Triệu Quang Phục đưa nghĩa quân vào đầm Dạ Trạch: đầm lầy rộng, lau sậy um tùm, giữa đầm có bãi đất nổi, chỉ đi được bằng thuyền nhẹ theo các lạch nhỏ.',
        'Ban ngày nghĩa quân tắt hết khói lửa, im lặng như không có người. Đêm đến mới chống thuyền ra đánh úp trại giặc, cướp lương thực rồi rút về đầm.',
        'Giặc đánh mãi không tìm được căn cứ, quân lính ngày càng mỏi mệt. Dân gian gọi ông là Dạ Trạch Vương.'],
      fact: 'Căn cứ của Triệu Quang Phục được cho là ở vùng bãi Màn Trò (Khoái Châu, Hưng Yên), một vùng đầm lầy ven sông Hồng.',
      place: 'Khu di tích Đa Hòa – Dạ Trạch (Khoái Châu, Hưng Yên).' },
    { id: 'dt_mongrong', ch: 4, q: 'q33', img: 'den_trong', title: 'Móng rồng trên mũ đâu mâu', era: 'Huyền sử',
      story: ['Kháng chiến kéo dài, Triệu Quang Phục lập đàn giữa đầm, đốt hương cầu đảo.',
        'Tương truyền thần nhân Chử Đồng Tử cưỡi rồng vàng từ trời xuống, trao cho ông một chiếc móng rồng, dặn cài lên mũ đâu mâu khi ra trận thì giặc sẽ tan.',
        'Chuyện móng rồng, cũng như chuyện móng Rùa Vàng làm lẫy nỏ thời An Dương Vương, cho thấy người xưa tin rằng đất nước luôn được thần linh phù hộ.'],
      fact: 'Chuyện thần nhân trao móng rồng được chép trong Đại Việt sử ký toàn thư (thế kỷ XV).', place: '' },
    { id: 'dt_longbien', ch: 4, q: 'q37', img: 'san_trong', title: 'Thu lại thành Long Biên', era: 'Lịch sử',
      story: ['Năm 548, Lý Nam Đế mất. Triệu Quang Phục xưng là Triệu Việt Vương, tiếp tục lãnh đạo kháng chiến.',
        'Khoảng năm 550, nhân lúc nội bộ giặc rối loạn, nghĩa quân từ đầm Dạ Trạch tiến ra đánh tan quân đô hộ, thu lại thành Long Biên.',
        'Triệu Việt Vương trị vì hơn hai mươi năm. Năm 571, ông bị Lý Phật Tử đánh úp, thua trận, chạy tới cửa biển Đại Nha rồi mất.'],
      fact: 'Nhân dân Khoái Châu (Hưng Yên) lập đền thờ Triệu Việt Vương; tương truyền ngày 12 tháng 8 âm lịch là ngày ông tế cờ xuất quân.',
      place: 'Đền thờ Triệu Việt Vương (Khoái Châu, Hưng Yên).' }
  ]);

  // ---- Mê Linh: thêm người chở thuyền xuôi sông Cái tới Dạ Trạch (mở sau khi qua q24), đứng cạnh Ông Lái Đò ----
  const M = HK.MAPS && HK.MAPS.melinh;
  if (M && !M._datrachBoat) {
    M._datrachBoat = true; const b0 = M.build;
    M.build = async function (WD) {
      const r = await b0.apply(this, arguments);
      try {
        const L = (WD.npcs || []).find(n => n.id === 'laido');
        if (L) {
          let x = L.x + 60, z = L.z + 360;
          for (let t = 0; t < 30 && WD.blocked(x, z); t++) { const a = t * 2.4, d = 60 + t * 25; x = L.x + 60 + Math.cos(a) * d; z = L.z + 360 + Math.sin(a) * d; }
          WD.npcs.push({ id: 'lethuyenxuoi', name: 'Lái Thuyền Xuôi Dòng', x, z, face: -Math.PI * 0.5, body: 'glb/onglai~h300',
            travel: { map: 'datrach', entry: 'ben', need: 'q24', ask: 'Xuôi sông Cái tới đầm Dạ Trạch?', sub: 'Thuyền ra sông Cái, xuôi về phía đông nam, cập Bến Đa Hòa bên đầm Dạ Trạch.', yes: 'Lên thuyền',
              lines: [['Lái Thuyền Xuôi Dòng', 'Lại xuống Dạ Trạch à? Ngồi vững nhé.']] } });
        }
      } catch (e) { console.warn('datrach: thuyền Mê Linh', e); }
      return r;
    };
  }
})(window.HK);
