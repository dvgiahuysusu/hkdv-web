/* =====================================================================
   maps/dongdoai.js — BÃI HỘI ĐÔNG ĐOÀI · bản 3 (vẽ lại bằng ảnh Võ Lâm 2 + Nguyệt Ảnh)
   Chiến trường Đông Đoài (data/dong_doai.js điều khiển trận).
   BỐ CỤC THEO TRỤC CHÉO như bản đồ Võ Lâm 2: ảnh VL2 vẽ theo hai đường chéo của lưới thế giới (x+z, x−z), nên
   tường, đường, dãy lều đều đặt theo hai trục chéo đó — tường liền mạch, nhà ngay hàng.
     trục a  (hướng đông bắc, ↗ trên màn hình): từ trại Phe Đoài (tây nam, dưới trái) sang trại Phe Đông (đông bắc, trên phải)
     trục b  (hướng đông nam, ↘ trên màn hình): dọc Sông Ranh
   Hai nửa đối xứng xoay 180° quanh tâm (cùng hướng tường, cùng cách đặt).
   Mỗi phe, tính theo (u: từ tâm về phía trại mình, v: ngang):
     HẬU DOANH  u 5600–8400, v ±1900: lũy gỗ chạm (ml_raocao) bốn mặt, chòi canh bốn góc và hai bên cổng; trong có
                Soái trướng, kỳ đài, đường chính cờ đuôi nheo + đèn đá, trống trận + giá chiêng ở sân cổng, dãy lều chữ A,
                bếp dã chiến (lửa, khói), kho lúa, xe lương, bãi tập (bia, hình nộm, giá binh khí).
     TIỀN DOANH u 4200–5600: hai lớp chông gỗ so le, ngựa chông, Đại Tướng đứng trước cổng.
     ĐỒN TIỀN TIÊU u ≈ 3000: rào gỗ vòng, chòi canh, lán, bếp, cờ tiêu.
     GIỮA      : Sông Ranh, ba gò: Gò Đa (cây đa cổ thụ, cầu), Bãi Đình (đình, trống đồng, chỗ lội), Bến Lau (thuyền, lưới, cầu).
                Bờ sông: cụm lau sậy, sen, đá, bèo, gợn sóng, cá, sương.
     HAI CÁNH  : phía bắc (trên trái) rừng tre + cổng đá cổ, đá tảng; phía nam (dưới phải) ruộng lúa, đống rơm, nhà sàn.
   Bản 4: rộng gấp đôi (40000 × 40000, vùng đi được 35200 × 16000 theo hai trục chéo); hậu doanh, tiền doanh, đồn giữ nguyên cỡ, dời ra xa
   (CU, CO); sông rộng hơn, gò to hơn, ruộng 8 × 6 ô, rừng ba vòng; cây cỏ rải theo diện tích.
   Bản 3.2: hai bờ hai cảnh — Đoài đất khô cỏ úa, cây thu (gạo, phượng, sậm vàng), đá tảng; Đông cỏ xanh, bàng, liễu, tre, dừa; mỗi phe một phòng tuyến
   dọc bờ (Đoài cự mã sắt, Đông chông gỗ) chừa ba lối qua, chốt đầu cầu có chòi canh + cờ phe; dấu tích trận trước giữa đồng.
   Bản 3.1: nước sông theo kiểu Đầm Dạ Trạch (shader, soi bóng), ba gò để thoáng (cây cao phía sau, bụi thấp phía trước), đồng cỏ có lùm bụi theo nhiễu.
   Ảnh: vl2_cay / vl2_nen (data/map_vl2.js), ml_atlas0 (HK.ML_ATLAS), bd_atlas0, dt_atlas0 (số liệu chép trong KIT dưới đây),
   cùng vài ảnh lẻ assets/spr. Cờ vải ba gò và cầu tre vẫn dựng bằng khối 3D (chờ tranh vẽ tay của chủ dự án).
   ===================================================================== */
(function (HK) {
  'use strict';
  const W = 40000, H = 40000, CX = 20000, CZ = 20000, S2 = Math.SQRT1_2;
  const AMAX = 17600, BMAX = 8000;
  const CU = 8800, CO = 3000;   // bản 4 (rộng gấp đôi): hậu doanh + tiền doanh dời ra thêm CU, đồn tiền tiêu thêm CO (giữ nguyên cỡ công trình)
  const hyp = Math.hypot, smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const P = (a, b) => ({ x: CX + (a + b) * S2, z: CZ + (b - a) * S2 });
  const AB = (x, z) => { const dx = x - CX, dz = z - CZ; return { a: (dx - dz) * S2, b: (dx + dz) * S2 }; };
  // toạ độ theo phe: u từ tâm về phía trại mình, v ngang. Đoài: (a,b) = (−u, v) · Đông: (u, −v) (xoay 180°)
  const Q = (side, u, v) => side === 'doai' ? P(-u, v) : P(u, -v);
  const UV = (side, x, z) => { const p = AB(x, z); return side === 'doai' ? { u: -p.a, v: p.b } : { u: p.a, v: -p.b }; };
  const SIDES = ['doai', 'dong'];
  const ROT_A = Math.PI / 4, ROT_B = -Math.PI / 4;   // góc xoay cho WD.blockRect: tường dọc trục a / trục b

  // ---------------- vùng đi được: hình chữ nhật xoay ----------------
  const playD = (x, z) => { const p = AB(x, z); return Math.max(Math.abs(p.a) - AMAX, Math.abs(p.b) - BMAX); };   // < 0: trong

  // ---------------- Sông Ranh + ba gò ----------------
  const ra = b => 280 * Math.sin(b / 2600 + 0.4);            // tâm sông theo b (toạ độ a)
  const ISL = [{ id: 'bac', name: 'Gò Đa', b: -5400, r: 620 }, { id: 'giua', name: 'Bãi Đình', b: 0, r: 780 }, { id: 'nam', name: 'Bến Lau', b: 5400, r: 620 }];
  for (const I of ISL) { I.a = ra(I.b); Object.assign(I, P(I.a, I.b)); }
  const RW0 = 480, RING = 330;
  const rw = b => { let w = RW0; for (const I of ISL) w += (I.r + RING - RW0) * Math.exp(-Math.pow((b - I.b) / (I.r * 1.25), 2)); return w; };
  function waterAB(a, b) { let e = rw(b) - Math.abs(a - ra(b)); for (const I of ISL) e = Math.min(e, hyp(a - I.a, b - I.b) - I.r); return e; }
  const waterE = (x, z) => { const p = AB(x, z); return waterAB(p.a, p.b); };
  const FORD_HW = 480, BRIDGE_HW = 140;
  const bridgeAB = (a, b) => (Math.abs(b - ISL[0].b) < BRIDGE_HW || Math.abs(b - ISL[2].b) < BRIDGE_HW) && Math.abs(a - ra(b)) < rw(b) + 110;
  const fordAB = (a, b) => Math.abs(b) < FORD_HW && Math.abs(a - ra(b)) < rw(b) + 60;
  const onBridge = (x, z) => { const p = AB(x, z); return bridgeAB(p.a, p.b); };
  const inFord = (x, z) => { const p = AB(x, z); return fordAB(p.a, p.b); };
  const inWater = (x, z, pad) => waterE(x, z) > -(pad || 0);
  const deep = (x, z) => { const p = AB(x, z); return waterAB(p.a, p.b) > 22 && !bridgeAB(p.a, p.b) && !fordAB(p.a, p.b); };

  // ---------------- hai trại ----------------
  const CAMP = { u0: 5600 + CU, u1: 8400 + CU, v: 1900 }, GATE_HW = 330;
  const backD = (side, x, z) => { const q = UV(side, x, z); return Math.max(CAMP.u0 - q.u, q.u - CAMP.u1, Math.abs(q.v) - CAMP.v); };
  const clampBack = (side, x, z, m) => { const q = UV(side, x, z); return Q(side, HK.clamp(q.u, CAMP.u0 + m, CAMP.u1 - m), HK.clamp(q.v, -CAMP.v + m, CAMP.v - m)); };
  function pushOut(side, x, z, d) {   // điểm trong hậu doanh → đẩy ra mép gần nhất
    const q = UV(side, x, z), e = [[q.u - CAMP.u0, 'u0'], [CAMP.u1 - q.u, 'u1'], [CAMP.v - q.v, 'v1'], [q.v + CAMP.v, 'v0']].sort((A, B) => A[0] - B[0])[0][1];
    const u = e === 'u0' ? CAMP.u0 - d : e === 'u1' ? CAMP.u1 + d : q.u, v = e === 'v1' ? CAMP.v + d : e === 'v0' ? -CAMP.v - d : q.v;
    return Q(side, u, v);
  }
  const PT = f => ({ doai: f('doai'), dong: f('dong') });
  const SPAWN = PT(s => Q(s, 7050 + CU, 0)), GATE = PT(s => Q(s, 5500 + CU, 0)), GEN = PT(s => Q(s, 5000 + CU, 0)), OUT = PT(s => Q(s, 3000 + CO, 0));
  const OUTP = PT(s => Q(s, 3050 + CO, 160)), SPAWNP = PT(s => Q(s, 6950 + CU, 160));
  // đường hành quân (theo thế giới): đồn → giữa đồng → bờ sông → giữa gò
  function bankPt(side, I) { const sg = side === 'doai' ? -1 : 1; return P(I.a + sg * (rw(I.b) + 110), I.b); }
  function lanesOf(s) {
    const o = OUT[s];
    return ISL.map((I, i) => { const mid = Q(s, 3400, s === 'doai' ? [-3800, 0, 3800][i] : [3800, 0, -3800][i]); return [o, mid, bankPt(s, I), { x: I.x, z: I.z }]; });
  }
  const LANES = { doai: lanesOf('doai'), dong: lanesOf('dong') };
  const segD = (x, z, a, b) => { const dx = b.x - a.x, dz = b.z - a.z, L = dx * dx + dz * dz; let t = L ? ((x - a.x) * dx + (z - a.z) * dz) / L : 0; t = Math.max(0, Math.min(1, t)); return hyp(x - a.x - dx * t, z - a.z - dz * t); };
  const ROADS = [];
  for (const s of SIDES) {
    for (const L of LANES[s]) for (let i = 0; i < L.length - 2; i++) ROADS.push([L[i], L[i + 1], 95]);
    ROADS.push([Q(s, 7300 + CU, 0), Q(s, 5300 + CU, 0), 150], [Q(s, 5300 + CU, 0), OUT[s], 120]);
    ROADS.push([Q(s, 7300 + CU, 0), Q(s, 7300 + CU, -1300), 70], [Q(s, 6650 + CU, 0), Q(s, 6650 + CU, 1500), 70], [Q(s, 6650 + CU, 0), Q(s, 6650 + CU, -1500), 70]);   // lối trong trại
  }
  const roadD = (x, z) => { let d = 1e9; for (const [a, b, w] of ROADS) d = Math.min(d, segD(x, z, a, b) - w); return d; };
  // ruộng phía nam (v > 0 bên Đoài, v < 0 bên Đông → cùng là phía dưới phải màn hình… xoay 180° nên mỗi phe một góc)
  const FIELD = { u0: 1800, u1: 4600, v0: 5500, v1: 7300 };
  const inField = (side, x, z, pad) => { const q = UV(side, x, z), p = pad || 0; return q.u > FIELD.u0 - p && q.u < FIELD.u1 + p && q.v > FIELD.v0 - p && q.v < FIELD.v1 + p; };
  const fieldAny = (x, z, pad) => inField('doai', x, z, pad) || inField('dong', x, z, pad);
  const GROVE = { u0: 1400, u1: 6400, v0: -7900, v1: -5400 };   // rừng tre + cổng đá cổ (mỗi phe một góc)
  const inGrove = (side, x, z) => { const q = UV(side, x, z); return q.u > GROVE.u0 && q.u < GROVE.u1 && q.v > GROVE.v0 && q.v < GROVE.v1; };

  const R = HK.seeded(7741), sr = (a, b) => a + R() * (b - a), pick = a => a[(R() * a.length) | 0];
  // Đoài (Bạch Hổ, phía tây, hướng mặt trời lặn): cây thu lá vàng đỏ, gạo, phượng, bằng lăng, cây khô, đá tảng, cỏ úa
  // Đông (Thanh Long, phía đông, hướng mặt trời mọc): cây lá xanh, bàng, liễu, tre, chuối, dừa, dương xỉ, cỏ xanh
  const PAL = {
    doai: { big: ['dt_sam2', 'gao', 'bd_rong0', 'phuong', 'dt_sam1', 'bd_rong1', 'dt_sam2', 'hoe', 'gao', 'bd_rong0', 'dt_sam1', 'hoe', 'dt_sam2', 'bd_rong1'], dead: ['dt_caykho1', 'dt_caykho2'],
      bush: ['v2_bui3', 'v2_bui1', 'v2_bv2', 'v2_co1', 'v2_bui3', 'ml_sim'], grass: ['ml_covang', 'v2_lau2', 'v2_lau3', 'dt_lauy1', 'dt_lauy2', 'v2_co2', 'dt_laux0', 'ml_covang'],
      flower: ['ml_covang', 'v2_hoa1', 'ml_sim'], rock: ['ml_dachong', 'ml_da1', 'ml_da3', 'ml_da5', 'da_reu', 'bd_da1', 'ml_da6'], stump: ['dt_gockho', 'ml_goc', 'goc_cay', 'dt_gomuc'],
      decal: ['dc_v2_ul0', 'dc_v2_ul1', 'dc_v2_ul2', 'dc_v2_vg0', 'dc_v2_vg1', 'dc_v2_yg0', 'dc_v2_yg1', 'dc_v2_soi0', 'dc_v2_soi1', 'dc_v2_ul0', 'dc_v2_yg1', 'dc_v2_hc1', 'dc_v2_dg0', 'dc_v2_yg0'],
      bank: ['dt_lauy0', 'dt_lauy1', 'dt_lauy2', 'dt_lauy3', 'dt_laux0', 'dt_laux1', 'v2_lau2', 'v2_lau3', 'ml_covang'],
      edgeN: [[90, ['v2_bui3', 'v2_bui1', 'ml_hong', 'v2_bv2']], [300, ['dt_sam1', 'bd_rong1', 'dt_caykho1', 'hoe']], [560, ['dt_sam2', 'gao', 'bd_rong0', 'phuong']], [860, ['bd_rong0', 'dt_sam2', 'gao', 'dt_sam1']]],
      edgeS: [[90, ['v2_bui3', 'ml_covang', 'v2_bui1', 'dt_lauy2']], [300, ['ml_hong', 'v2_bui3', 'dt_caykho2', 'v2_bv2']], [560, ['dt_sam1', 'hoe', 'gao']], [860, ['dt_sam2', 'bd_rong1', 'phuong']]] },
    dong: { big: ['v2_cayto0', 'v2_cayto1', 'xanh2', 'bang', 'v2_cay1', 'bd_duoc0', 'sw_cayto', 'bd_duoc2', 'v2_cay0', 'lieu'], dead: ['v2_tre1', 'v2_tre2'],
      bush: ['v2_bui0', 'v2_bui2', 'v2_bv2', 'v2_jn2', 'v2_jn0', 'bd_vet0'], grass: ['v2_co0', 'v2_co2', 'v2_co0', 'v2_bv1', 'v2_bv0', 'v2_co1', 'v2_jn1', 'v2_co0'],
      flower: ['v2_hoa0', 'v2_hoa1', 'v2_bv1'], rock: ['ml_da2', 'ml_da4', 'ml_da5', 'bd_da5', 'da_reu'], stump: ['ml_goc', 'goc_cay'],
      decal: ['dc_v2_cb0', 'dc_v2_cb1', 'dc_v2_cb2', 'dc_v2_cb3', 'dc_v2_gx0', 'dc_v2_gx1', 'dc_v2_xg0', 'dc_v2_xg1', 'dc_v2_xg2', 'dc_v2_hc0', 'dc_v2_gx2'],
      bank: ['v2_lau0', 'v2_lau1', 'v2_lau4', 'v2_lau5', 'v2_co0', 'v2_bv1', 'v2_lau0'],
      edgeN: [[90, ['v2_bui0', 'v2_bui2', 'v2_jn2', 'v2_bv2']], [300, ['v2_tre0', 'v2_tre2', 'v2_jn0', 'xanh2']], [560, ['v2_cayto0', 'v2_cay1', 'v2_tre3', 'bd_duoc1', 'bang']], [860, ['v2_cayto1', 'v2_cayto0', 'bd_duoc3', 'sw_cayto']]],
      edgeS: [[90, ['v2_bui0', 'v2_bv2', 'v2_jn2', 'v2_bui2', 'v2_co1']], [300, ['v2_jn0', 'v2_jn1', 'v2_tre1', 'v2_chuoi0']], [560, ['v2_cay0', 'v2_tre3', 'v2_cay2', 'dua1']], [860, ['v2_cayto0', 'v2_cay1', 'v2_tre2', 'xanh2']]] }
  };
  const sideAt = (x, z) => { const p = AB(x, z); return p.a < ra(p.b) ? 'doai' : 'dong'; };
  function spacer2(r) { const M = new Map(), C = r; const key = (i, j) => j * 100000 + i;
    return { ok(x, z) { const i0 = Math.floor(x / C), j0 = Math.floor(z / C); for (let j = j0 - 1; j <= j0 + 1; j++) for (let i = i0 - 1; i <= i0 + 1; i++) for (const p of M.get(key(i, j)) || []) if (hyp(p[0] - x, p[1] - z) < r) return false; return true; },
      add(x, z) { const k = key(Math.floor(x / C), Math.floor(z / C)); if (!M.has(k)) M.set(k, []); M.get(k).push([x, z]); } }; }

  // ======================= SỐ LIỆU ẢNH GỘP (chép từ bachdang.js / datrach.js) =======================
  const KIT = {"BD_SPR":{"bd_huian0":{"k":"prop","w":657.0,"h":367.0,"ax":0.5,"ay":0.28,"px":[473,264]},"bd_huian1":{"k":"prop","w":690.2,"h":368.1,"ax":0.5,"ay":0.28,"px":[497,265]},"bd_xuong0":{"k":"build","w":452.6,"h":387.3,"ax":0.5024,"ay":0.6381,"px":[344,294],"fp":[[-223.1,-59.3],[112.9,399.6],[223.1,59.3],[-112.9,-399.6]]},"bd_xuong1":{"k":"build","w":452.6,"h":387.3,"ax":0.4953,"ay":0.6381,"px":[344,294],"fp":[[-223.1,59.3],[-112.9,399.6],[223.1,-59.3],[112.9,-399.6]]},"bd_lan0":{"k":"build","w":391.6,"h":310.3,"ax":0.5205,"ay":0.3931,"px":[298,236],"fp":[[-166.4,73.3],[-82.9,195.5],[166.4,-73.3],[82.9,-195.5]]},"bd_lan1":{"k":"build","w":370.2,"h":311.4,"ax":0.4552,"ay":0.3471,"px":[281,237],"fp":[[-164.2,-87.3],[59.4,169.3],[164.2,87.3],[-59.4,-169.3]]},"bd_kgo0":{"k":"build","w":407.7,"h":282.5,"ax":0.5066,"ay":0.392,"px":[310,215],"fp":[[-164.8,-42.8],[71.7,178.9],[164.8,42.8],[-71.7,-178.9]]},"bd_kgo1":{"k":"build","w":408.7,"h":262.2,"ax":0.4516,"ay":0.4245,"px":[311,199],"fp":[[-171.7,38.4],[-84.0,167.5],[171.7,-38.4],[84.0,-167.5]]},"bd_dinh0":{"k":"build","w":440.8,"h":388.4,"ax":0.4624,"ay":0.6391,"px":[335,295],"fp":[[-192.1,40.1],[-77.6,396.2],[192.1,-40.1],[77.6,-396.2]]},"bd_dinh1":{"k":"build","w":440.8,"h":361.7,"ax":0.4442,"ay":0.7071,"px":[335,275],"fp":[[-192.6,83.8],[-57.8,408.4],[192.6,-83.8],[57.8,-408.4]]},"bd_leu0":{"k":"build","w":281.4,"h":209.7,"ax":0.4867,"ay":0.3622,"px":[227,169],"fp":[[-134.8,-8.7],[-5.4,120.4],[134.8,8.7],[5.4,-120.4]]},"bd_leu1":{"k":"build","w":300.7,"h":210.8,"ax":0.4786,"ay":0.3426,"px":[243,170],"fp":[[-136.4,4.4],[10.2,114.3],[136.4,-4.4],[-10.2,-114.3]]},"bd_co1":{"k":"prop","w":183.0,"h":429.1,"ax":0.2515,"ay":0.0025,"px":[137,322],"r":30},"bd_co3":{"k":"prop","w":203.3,"h":428.0,"ax":0.2,"ay":0.0075,"px":[152,321],"r":30},"bd_coden":{"k":"prop","w":149.8,"h":418.4,"ax":0.2714,"ay":0.0205,"px":[112,314],"r":30},"bd_cotieu0":{"k":"prop","w":155.2,"h":298.5,"ax":0.2138,"ay":0.0179,"px":[124,239],"r":25},"bd_cotieu1":{"k":"prop","w":142.3,"h":294.2,"ax":0.2857,"ay":0.0182,"px":[114,235],"r":25},"bd_chienky0":{"k":"prop","w":195.8,"h":290.0,"ax":0.623,"ay":0.0074,"px":[166,246],"r":20},"bd_chienky1":{"k":"prop","w":97.4,"h":287.8,"ax":0.2527,"ay":0.0074,"px":[83,245],"r":20},"bd_trongtran":{"k":"prop","w":209.7,"h":309.2,"ax":0.2806,"ay":0.0035,"px":[178,263],"r":70},"bd_chieng":{"k":"prop","w":317.8,"h":330.6,"ax":0.7542,"ay":0.0065,"px":[270,281],"r":60},"bd_trongnho":{"k":"prop","w":157.3,"h":180.8,"ax":0.4762,"ay":0.0118,"px":[142,163],"r":40},"bd_bep0":{"k":"prop","w":139.1,"h":161.6,"ax":0.2923,"ay":0.0331,"px":[125,145],"r":40},"bd_bep1":{"k":"prop","w":210.8,"h":126.3,"ax":0.1091,"ay":0.0254,"px":[190,114],"r":45},"bd_bep5":{"k":"prop","w":139.1,"h":149.8,"ax":0.3346,"ay":0.0071,"px":[125,135],"r":40},"bd_bep6":{"k":"prop","w":160.5,"h":149.8,"ax":0.7967,"ay":0.0357,"px":[144,135],"r":40},"bd_coc0":{"k":"prop","w":240.8,"h":140.2,"ax":0.5,"ay":0.15,"px":[217,126],"r":45},"bd_coc1":{"k":"prop","w":125.2,"h":177.6,"ax":0.5,"ay":0.12,"px":[113,160],"r":35},"bd_coc2":{"k":"prop","w":219.4,"h":184.0,"ax":0.5,"ay":0.15,"px":[197,166],"r":45},"bd_coc3":{"k":"prop","w":207.6,"h":184.0,"ax":0.5,"ay":0.15,"px":[187,166],"r":45},"bd_go0":{"k":"prop","w":471.9,"h":203.3,"ax":0.5,"ay":0.25,"px":[425,183],"r":60},"bd_go1":{"k":"prop","w":235.4,"h":115.6,"ax":0.5,"ay":0.25,"px":[212,104],"r":40},"bd_vet0":{"k":"bush","w":241.8,"h":267.5,"ax":0.4558,"ay":0.016,"px":[218,241]},"bd_vet1":{"k":"bush","w":171.2,"h":240.8,"ax":0.45,"ay":0.0089,"px":[154,217]},"bd_duoc0":{"k":"tree","w":830.3,"h":745.8,"ax":0.4304,"ay":0.0129,"px":[388,349],"r":40},"bd_duoc1":{"k":"tree","w":846.4,"h":784.3,"ax":0.4121,"ay":0.0205,"px":[396,367],"r":40},"bd_duoc2":{"k":"tree","w":834.6,"h":764.0,"ax":0.5013,"ay":0.0168,"px":[390,357],"r":40},"bd_duoc3":{"k":"tree","w":924.5,"h":721.2,"ax":0.4271,"ay":0.0341,"px":[432,337],"r":40},"bd_rong0":{"k":"tree","w":579.9,"h":494.3,"ax":0.4954,"ay":0.0563,"px":[306,261],"r":50},"bd_rong1":{"k":"tree","w":582.1,"h":585.3,"ax":0.4816,"ay":0.0658,"px":[307,308],"r":50},"bd_rong3":{"k":"tree","w":577.8,"h":554.3,"ax":0.4685,"ay":0.0907,"px":[305,292],"r":50},"bd_da1":{"k":"prop","w":151.9,"h":107.0,"ax":0.7535,"ay":0.28,"px":[152,107],"r":40},"bd_da5":{"k":"prop","w":123.1,"h":79.2,"ax":0.4087,"ay":0.0135,"px":[123,79],"r":35},"bd_cat1":{"k":"flat","w":164.8,"h":111.3,"ax":0.5162,"ay":0.5865,"px":[132,89],"fp":[[-29.4,12.2],[-11.2,31.4],[29.4,-12.2],[11.2,-31.4]]},"bd_cat7":{"k":"flat","w":184.0,"h":165.9,"ax":0.5494,"ay":0.5839,"px":[147,133],"fp":[[-66.9,-30.5],[-21.9,124.8],[66.9,30.5],[21.9,-124.8]]},"bd_gian1":{"k":"prop","w":416.2,"h":700.9,"ax":0.2159,"ay":0.0092,"px":[266,449],"r":110},"bd_gian2":{"k":"prop","w":444.1,"h":660.2,"ax":0.9277,"ay":0.0097,"px":[284,423],"r":110},"bd_nhachoi1":{"k":"prop","w":454.8,"h":674.1,"ax":0.0871,"ay":0.0175,"px":[300,445],"r":150},"bd_nhachoi2":{"k":"prop","w":505.0,"h":678.4,"ax":0.9153,"ay":0.0189,"px":[333,448],"r":160},"bd_nhabien":{"k":"prop","w":403.4,"h":587.4,"ax":0.9735,"ay":0.0036,"px":[282,411],"r":150},"bd_luoi0":{"k":"prop","w":391.6,"h":211.9,"ax":0.5,"ay":0.2,"px":[352,191],"r":50},"bd_luoi1":{"k":"prop","w":344.5,"h":222.6,"ax":0.5,"ay":0.2,"px":[310,200],"r":50},"bd_luoi3":{"k":"prop","w":377.7,"h":246.1,"ax":0.5,"ay":0.2,"px":[340,221],"r":50},"bd_denca0":{"k":"prop","w":275.0,"h":537.1,"ax":0.0778,"ay":0.006,"px":[220,430],"r":20},"bd_denca1":{"k":"prop","w":220.4,"h":474.0,"ax":0.5534,"ay":0.0135,"px":[176,379],"r":20},"bd_dencd":{"k":"prop","w":151.9,"h":252.5,"ax":0.2394,"ay":0.0254,"px":[129,215],"r":20}},"BD_ATLAS":{"bd_gian1":[0,0,0,266,449],"bd_nhachoi2":[0,268,0,333,448],"bd_nhachoi1":[0,603,0,300,445],"bd_denca0":[0,905,0,220,430],"bd_gian2":[0,1127,0,284,423],"bd_nhabien":[0,1413,0,282,411],"bd_denca1":[0,1697,0,176,379],"bd_duoc1":[0,0,451,396,367],"bd_duoc2":[0,398,451,390,357],"bd_duoc0":[0,790,451,388,349],"bd_duoc3":[0,1180,451,432,337],"bd_co1":[0,1875,0,137,322],"bd_co3":[0,1614,451,152,321],"bd_coden":[0,1768,451,112,314],"bd_rong1":[0,0,820,307,308],"bd_dinh0":[0,309,820,335,295],"bd_xuong0":[0,646,820,344,294],"bd_xuong1":[0,992,820,344,294],"bd_rong3":[0,1338,820,305,292],"bd_chieng":[0,1645,820,270,281],"bd_dinh1":[0,0,1130,335,275],"bd_huian1":[0,337,1130,497,265],"bd_huian0":[0,836,1130,473,264],"bd_trongtran":[0,1311,1130,178,263],"bd_rong0":[0,1491,1130,306,261],"bd_chienky0":[0,1799,1130,166,246],"bd_chienky1":[0,1882,451,83,245],"bd_vet0":[0,0,1407,218,241],"bd_cotieu0":[0,1917,820,124,239],"bd_lan1":[0,220,1407,281,237],"bd_lan0":[0,503,1407,298,236],"bd_cotieu1":[0,803,1407,114,235],"bd_luoi3":[0,919,1407,340,221],"bd_vet1":[0,1261,1407,154,217],"bd_kgo0":[0,1417,1407,310,215],"bd_dencd":[0,1729,1407,129,215],"bd_luoi1":[0,0,1650,310,200],"bd_kgo1":[0,312,1650,311,199],"bd_luoi0":[0,625,1650,352,191],"bd_go0":[0,979,1650,425,183],"bd_leu1":[0,1406,1650,243,170],"bd_leu0":[0,1651,1650,227,169],"bd_coc2":[0,0,1852,197,166],"bd_coc3":[0,199,1852,187,166],"bd_trongnho":[0,1860,1407,142,163],"bd_coc1":[0,1880,1650,113,160],"bd_bep0":[0,388,1852,125,145],"bd_bep5":[0,515,1852,125,135],"bd_bep6":[0,642,1852,144,135],"bd_cat7":[0,788,1852,147,133],"bd_coc0":[0,937,1852,217,126],"bd_bep1":[0,1156,1852,190,114],"bd_da1":[0,1348,1852,152,107],"bd_go1":[0,1502,1852,212,104],"bd_cat1":[0,1716,1852,132,89],"bd_da5":[0,1850,1852,123,79]},"DT_SPR":{"dt_sam1":{"k":"tree","w":460.1,"h":552.1,"ax":0.4116,"ay":0.0116,"px":[313,375],"r":40},"dt_sam2":{"k":"tree","w":550.0,"h":594.9,"ax":0.5058,"ay":0.0234,"px":[374,405],"r":40},"dt_sam3":{"k":"tree","w":475.1,"h":531.8,"ax":0.3851,"ay":0.0161,"px":[323,362],"r":35},"dt_gomuc":{"k":"prop","w":501.8,"h":306.0,"ax":0.5,"ay":0.2,"px":[401,245],"r":50},"dt_caykho1":{"k":"tree","w":385.2,"h":441.9,"ax":0.425,"ay":0.0387,"px":[262,300],"r":30},"dt_caykho2":{"k":"tree","w":401.2,"h":463.3,"ax":0.0373,"ay":0.0277,"px":[273,315],"r":30},"dt_gockho":{"k":"prop","w":368.1,"h":232.2,"ax":0.5,"ay":0.18,"px":[313,197],"r":40},"dt_mui0":{"k":"prop","w":655.9,"h":367.0,"ax":0.5,"ay":0.28,"px":[525,294]},"dt_mui1":{"k":"prop","w":690.2,"h":368.1,"ax":0.5,"ay":0.28,"px":[552,294]},"dt_nan0":{"k":"prop","w":317.8,"h":244.0,"ax":0.5,"ay":0.3,"px":[286,220]},"dt_nan1":{"k":"prop","w":463.3,"h":344.5,"ax":0.5,"ay":0.3,"px":[417,310]},"dt_nan2":{"k":"prop","w":452.6,"h":310.3,"ax":0.5,"ay":0.3,"px":[407,279]},"dt_lauv0":{"k":"grass","w":181.9,"h":375.6,"ax":0.4765,"ay":0.3989,"px":[170,351]},"dt_lauv1":{"k":"grass","w":139.1,"h":271.8,"ax":0.3077,"ay":0.5,"px":[130,254]},"dt_lauv2":{"k":"grass","w":82.4,"h":299.6,"ax":0.4935,"ay":0.4679,"px":[77,280]},"dt_lauv3":{"k":"grass","w":100.6,"h":380.9,"ax":0.4043,"ay":0.4298,"px":[94,356]},"dt_lauy0":{"k":"grass","w":107.0,"h":131.6,"ax":0.43,"ay":0.1301,"px":[100,123]},"dt_lauy1":{"k":"grass","w":154.1,"h":146.6,"ax":0.4097,"ay":0.1387,"px":[144,137]},"dt_lauy2":{"k":"grass","w":140.2,"h":177.6,"ax":0.6031,"ay":0.1084,"px":[131,166]},"dt_lauy3":{"k":"grass","w":156.2,"h":172.3,"ax":0.3836,"ay":0.0994,"px":[146,161]},"dt_laux0":{"k":"grass","w":126.3,"h":171.2,"ax":0.4831,"ay":0.0188,"px":[118,160]},"dt_laux1":{"k":"grass","w":154.1,"h":179.8,"ax":0.4097,"ay":0.0893,"px":[144,168]},"dt_sen1":{"k":"grass","w":189.4,"h":170.1,"ax":0.8079,"ay":0.0881,"px":[177,159]},"dt_sen2":{"k":"grass","w":187.2,"h":164.8,"ax":0.3829,"ay":0.1039,"px":[175,154]},"dt_sen3":{"k":"grass","w":160.5,"h":120.9,"ax":0.38,"ay":0.0885,"px":[150,113]},"dt_sen4":{"k":"grass","w":195.8,"h":131.6,"ax":0.5219,"ay":0.0732,"px":[183,123]}},"DT_ATLAS":{"dt_sam2":[0,0,0,374,405],"dt_sam1":[0,376,0,313,375],"dt_sam3":[0,691,0,323,362],"dt_lauv3":[0,1016,0,94,356],"dt_lauv0":[0,1112,0,170,351],"dt_caykho2":[0,1284,0,273,315],"dt_nan1":[0,1559,0,417,310],"dt_caykho1":[0,0,407,262,300],"dt_mui0":[0,264,407,525,294],"dt_mui1":[0,791,407,552,294],"dt_lauv2":[0,1345,407,77,280],"dt_nan2":[0,1424,407,407,279],"dt_lauv1":[0,1833,407,130,254],"dt_gomuc":[0,0,709,401,245],"dt_nan0":[0,403,709,286,220],"dt_gockho":[0,691,709,313,197],"dt_laux1":[0,1006,709,144,168],"dt_lauy2":[0,1152,709,131,166],"dt_lauy3":[0,1285,709,146,161],"dt_laux0":[0,1433,709,118,160],"dt_sen1":[0,1553,709,177,159],"dt_sen2":[0,1732,709,175,154],"dt_lauy1":[0,0,956,144,137],"dt_lauy0":[0,1909,709,100,123],"dt_sen4":[0,146,956,183,123],"dt_sen3":[0,331,956,150,113]}};

  // ======================= ẢNH: bộ VL2 + atlas chương 3, 4, 5 =======================
  const loadImg = src => new Promise(res => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = src; });
  async function kitLoad() {
    const SP = HK.SP, VL = HK.VL;
    Object.assign(SP.man, KIT.BD_SPR, KIT.DT_SPR);
    const jobs = []; let vl2 = null;
    if (HK.ML_ATLAS) { Object.assign(SP.man, HK.ML_ATLAS.SPR); jobs.push(HK.ML_ATLAS.load()); }
    if (HK.MAP_VL2) {
      for (const k in HK.MAP_VL2.MAN.up) { const e = HK.MAP_VL2.MAN.up[k], o = { k: e.k, w: e.w, h: e.h, ax: e.ax, ay: e.ay }; if (e.r) o.r = e.r; SP.man[k] = o; }
      jobs.push(vl2 = HK.MAP_VL2.load());
    }
    const slice = async (file, AT) => {
      const img = await loadImg(VL.base + 'spr/' + file); if (!img) { console.warn('dongdoai: thiếu', file); for (const k in AT) delete SP.man[k]; return; }
      for (const k in AT) {
        const [p, x, y, w, h] = AT[k], path = 'spr/' + k + '.webp'; if (VL.tex[path] && VL.tex[path].image) continue;
        const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(img, x, y, w, h, 0, 0, w, h);
        const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; VL.tex[path] = t;
      }
    };
    jobs.push(slice('bd_atlas0.webp', KIT.BD_ATLAS), slice('dt_atlas0.webp', KIT.DT_ATLAS));
    await Promise.all(jobs);
    const ok = vl2 ? await vl2 : null;
    return { vl2: !!(ok && ok.B) };
  }

  // ======================= CỜ VẢI (canvas; chờ tranh vẽ tay) =======================
  const PHE_COL = { dong: ['#1f56a8', '#9cc8ff', '#f1d08a'], doai: ['#ece7da', '#ffffff', '#8a2a1e'], none: ['#c9b583', '#efe2b8', '#6a5a30'] };
  function clothTex(kind) {
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 168; const c = cv.getContext('2d');
    const [bg, hi, ink] = PHE_COL[kind] || PHE_COL.none;
    const gr = c.createLinearGradient(0, 0, 0, 168); gr.addColorStop(0, hi); gr.addColorStop(0.18, bg); gr.addColorStop(1, bg); c.fillStyle = gr; c.fillRect(0, 0, 256, 168);
    c.strokeStyle = kind === 'dong' ? '#e8b84a' : kind === 'doai' ? '#9a9a9a' : '#8a7444'; c.lineWidth = 10; c.strokeRect(5, 5, 246, 158);
    c.save(); c.translate(128, 76);
    if (kind === 'dong') {
      c.fillStyle = '#ffe08a'; c.beginPath(); c.arc(0, 8, 34, Math.PI, 0); c.fill();
      c.strokeStyle = '#ffe08a'; c.lineWidth = 5; for (let k = 0; k < 7; k++) { const a = Math.PI + (k + 0.5) * Math.PI / 7; c.beginPath(); c.moveTo(Math.cos(a) * 42, 8 + Math.sin(a) * 42); c.lineTo(Math.cos(a) * 58, 8 + Math.sin(a) * 58); c.stroke(); }
      c.strokeStyle = '#d8ecff'; c.lineWidth = 5; for (let r = 0; r < 2; r++) { c.beginPath(); for (let x = -70; x <= 70; x += 4) c.lineTo(x, 18 + r * 14 + Math.sin(x / 9) * 5); c.stroke(); }
    } else if (kind === 'doai') {
      c.fillStyle = '#c0402a'; c.beginPath(); c.arc(0, 6, 28, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#4a4a4a'; c.beginPath(); c.moveTo(-72, 40); c.lineTo(-30, -10); c.lineTo(-8, 14); c.lineTo(22, -22); c.lineTo(72, 40); c.closePath(); c.fill();
      c.fillStyle = '#ece7da'; c.beginPath(); c.moveTo(22, -22); c.lineTo(12, -10); c.lineTo(32, -10); c.closePath(); c.fill();
    } else {
      c.strokeStyle = '#6a5a30'; c.lineWidth = 4; for (let k = -2; k <= 2; k++) { c.beginPath(); c.moveTo(k * 20, 40); c.quadraticCurveTo(k * 20 + 6, 0, k * 26, -30); c.stroke(); }
      c.fillStyle = '#fff6dc'; for (let k = -2; k <= 2; k++) { c.beginPath(); c.ellipse(k * 26, -36, 9, 18, k * 0.2, 0, Math.PI * 2); c.fill(); }
    }
    c.restore();
    c.fillStyle = ink; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '800 34px "Noto Serif Display", Georgia, serif';
    c.fillText(kind === 'dong' ? 'ĐÔNG' : kind === 'doai' ? 'ĐOÀI' : 'CỜ LAU', 128, 140);
    const tx = new THREE.CanvasTexture(cv); tx.encoding = THREE.sRGBEncoding; return tx;
  }
  let TEXC = null;
  const texOf = k => { if (!TEXC) TEXC = { dong: clothTex('dong'), doai: clothTex('doai'), none: clothTex('none') }; return TEXC[k] || TEXC.none; };
  const CLOTHS = [];
  let MAT = null;
  const lin = o => { for (const v of Object.values(o)) for (const m of [].concat(v)) m.color.convertSRGBToLinear(); return o; };
  const mats = () => MAT || (MAT = lin({
    wood: new THREE.MeshLambertMaterial({ color: 0x7a5a34 }), wood2: new THREE.MeshLambertMaterial({ color: 0x4e3820 }), logD: new THREE.MeshLambertMaterial({ color: 0x3e2a16 }),
    pole: new THREE.MeshLambertMaterial({ color: 0x5a3a1a }), gold: new THREE.MeshLambertMaterial({ color: 0xd9a441 }), stone: new THREE.MeshLambertMaterial({ color: 0x8a8476 })
  }));
  function makeFlag(g, x, z, o) {
    o = o || {}; const hh = o.h || 360, cw = o.w || 160, ch = o.ch || 104, y0 = o.y || 0;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(5, 7, hh, 8), MAT.pole); pole.position.set(x, y0 + hh / 2, z); pole.castShadow = true; g.add(pole);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(10, 28, 8), MAT.gold); tip.position.set(x, y0 + hh + 13, z); g.add(tip);
    const geo = new THREE.PlaneGeometry(cw, ch, 10, 2); geo.translate(cw / 2, 0, 0);
    const mat = new THREE.MeshLambertMaterial({ map: texOf(o.kind || 'none'), side: THREE.DoubleSide });
    const cloth = new THREE.Mesh(geo, mat); cloth.position.set(x + 5, y0 + hh - ch / 2 - 10, z); cloth.castShadow = true; g.add(cloth);
    const C = { cloth, mat, geo, base: geo.attributes.position.array.slice(), cw, ph: R() * 6.28, kind: o.kind || 'none' }; CLOTHS.push(C);
    return C;
  }
  const setCloth = (C, kind) => { if (!C || C.kind === kind) return; C.kind = kind; C.mat.map = texOf(kind); C.mat.needsUpdate = true; };
  // cầu gỗ (khối 3D): nhịp từ bờ ra gò, dọc trục a
  function bridgeSpan(g, I, a0, a1) {
    const L = Math.abs(a1 - a0), c = P((a0 + a1) / 2, I.b), grp = new THREE.Group(); grp.position.set(c.x, 0, c.z); grp.rotation.y = Math.PI / 4;   // trục x cục bộ → hướng a
    const deck = new THREE.Mesh(new THREE.BoxGeometry(L, 12, BRIDGE_HW * 2 - 24), MAT.wood); deck.position.y = 10; deck.receiveShadow = true; grp.add(deck);
    for (let x = -L / 2 + 16; x < L / 2; x += 30) { const p = new THREE.Mesh(new THREE.BoxGeometry(7, 2, BRIDGE_HW * 2 - 28), MAT.wood2); p.position.set(x, 17, 0); grp.add(p); }
    for (const s of [-1, 1]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(L, 7, 7), MAT.wood2); rail.position.set(0, 66, s * (BRIDGE_HW - 14)); rail.castShadow = true; grp.add(rail);
      for (let x = -L / 2 + 12; x <= L / 2; x += 80) { const post = new THREE.Mesh(new THREE.CylinderGeometry(5, 6, 80, 6), MAT.wood2); post.position.set(x, 34, s * (BRIDGE_HW - 14)); grp.add(post); }
      for (let x = -L / 2 + 60; x < L / 2 - 40; x += 160) { const pile = new THREE.Mesh(new THREE.CylinderGeometry(9, 10, 90, 6), MAT.logD); pile.position.set(x, -20, s * (BRIDGE_HW - 30)); grp.add(pile); }
    }
    g.add(grp);
  }

  // ======================= NƯỚC SÔNG (theo maps/datrach.js, chảy dọc trục b) =======================
  const WGL = 'uniform sampler2D tWM; uniform float uWS;\n' +
    'float wh(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }\n' +
    'float wn0(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(wh(i), wh(i + vec2(1.0, 0.0)), f.x), mix(wh(i + vec2(0.0, 1.0)), wh(i + vec2(1.0, 1.0)), f.x), f.y); } float wn(vec2 p){ return 0.5 + (wn0(p) + wn0(mat2(0.8, -0.6, 0.6, 0.8) * p + 19.1) - 1.0) * 0.72; }\n' +
    'float hkWD(vec2 p){ return texture2D(tWM, p * uWS).b * 480.0 - 120.0; }\n' +
    'float hkEdgeN(vec2 p){ return wn(p * 0.02) * 0.6 + wn(p * 0.07) * 0.4; }\n';
  function waterMat(tWM) {
    return new THREE.ShaderMaterial({
      uniforms: Object.assign({ uT: HK.SP.U.uT, uNight: { value: 0 }, tWM: { value: tWM }, uWS: { value: 1 / W } }, THREE.UniformsUtils.clone(THREE.UniformsLib.fog)), fog: true, depthWrite: false, side: THREE.DoubleSide,
      transparent: false, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      vertexShader: 'varying vec3 vW;\n#include <fog_pars_vertex>\nvoid main(){ vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;\n#include <fog_vertex>\n}',
      fragmentShader: ['uniform float uT, uNight; varying vec3 vW;', '#include <fog_pars_fragment>', WGL, HK.WFX,
        'float rh(vec2 q, float t){ return wn(q * 0.032 + vec2(t * 0.16, t * 0.05)) * 0.6 + wn(q * 0.085 - vec2(t * 0.1, t * 0.27)) * 0.4; }',
        'void main(){ float t = uT * 0.001; vec2 p = vW.xz;',
        '  float d = hkWD(p), en = hkEdgeN(p), ds = d + (en - 0.5) * 34.0;',
        '  float a = smoothstep(-34.0, 26.0, ds); if (a < 0.01) discard;',
        '  vec2 fd = vec2(0.7071, 0.7071); vec2 q = p - fd * t * 38.0;',                      // sông chảy theo trục b (đông nam)
        '  vec2 pr = vec2(dot(p, vec2(0.7071, -0.7071)), dot(p, fd));',                       // toạ độ (ngang sông, dọc sông)
        '  float h0 = rh(q, t), hx = rh(q + vec2(5.0, 0.0), t), hz = rh(q + vec2(0.0, 5.0), t);',
        '  vec3 N = normalize(vec3((h0 - hx) * 1.7, 1.0, (h0 - hz) * 1.7)); vec3 V = normalize(cameraPosition - vW);',
        '  float fr = pow(1.0 - max(dot(N, V), 0.0), 2.0);',
        '  vec3 cS = vec3(0.38, 0.42, 0.29), cM = vec3(0.22, 0.35, 0.31), cD = vec3(0.13, 0.26, 0.26);',   // nông lộ cát bùn → xanh lục → sâu xanh thẫm
        '  vec3 c = mix(cS, cM, smoothstep(0.0, 110.0, d)); c = mix(c, cD, smoothstep(90.0, 380.0, d));',
        '  c *= 0.92 + 0.16 * wn(p * 0.0055 + 2.0);',
        '  float cl = smoothstep(0.42, 0.86, wn(p * 0.0012 + vec2(t * 0.012, t * 0.005)) * 0.7 + wn(p * 0.004 + 3.0) * 0.3);',
        '  vec3 sky = mix(vec3(0.38, 0.52, 0.56), vec3(0.70, 0.77, 0.78), cl);',
        '  c = mix(c, sky, clamp(0.07 + fr * 0.4 + (N.x * 0.6 - N.z * 0.4) * 0.25, 0.0, 0.5));',
        '  float fb = hkWD(p - vec2(0.0, 170.0)); float band = 1.0 - smoothstep(-70.0, 70.0, fb);',
        '  c = mix(c, c * vec3(0.42, 0.58, 0.5), band * 0.5);',                                // bờ xa + cây ven bờ đổ bóng xuống nước
        '  vec3 L = normalize(vec3(-0.4, 0.75, 0.35)); float sp = pow(max(dot(reflect(-L, N), V), 0.0), 80.0);',
        '  c += vec3(1.0, 0.95, 0.8) * sp * 0.55 * (1.0 - uNight) * smoothstep(10.0, 60.0, d);',
        '  float wv = smoothstep(0.84, 1.0, sin(d * 0.085 - t * 1.4 + en * 4.0)) * (1.0 - smoothstep(24.0, 120.0, d)) * smoothstep(4.0, 16.0, d);',
        '  float foam = (1.0 - smoothstep(0.0, 20.0, abs(ds - 8.0 - 5.0 * sin(t * 1.3 + en * 6.0)))) * (0.55 + 0.45 * wn(p * 0.05 + t * 0.2));',
        '  c = mix(c, vec3(0.80, 0.85, 0.82), clamp(wv * 0.13 + foam * 0.28, 0.0, 0.5));',
        '  c += vec3(0.035, 0.04, 0.04) * smoothstep(0.62, 0.92, wn(vec2(pr.x * 0.03, (pr.y - t * 60.0) * 0.006))) * smoothstep(30.0, 120.0, d);',   // vệt dòng chảy
        '  c = mix(c, c * vec3(0.32, 0.4, 0.62), uNight);',
        '  { float hkA = a * mix(0.55, 0.95, smoothstep(0.0, 150.0, d)); c = hkClear(c, p, t, d, uNight, hkA); gl_FragColor = vec4(c, hkA); }', '#include <fog_fragment>', '}'].join('\n')
    });
  }
  const WATER_GLSL = WGL + 'float hkWaterA(vec2 p){ float ds = hkWD(p) + (hkEdgeN(p) - 0.5) * 34.0; return smoothstep(-34.0, 26.0, ds) * smoothstep(-20.0, 70.0, ds); }';

  // ======================= DỰNG =======================
  let WATER = null, FLAG3D = [];
  async function build(WD) {
    const scene = HK.R.scene, low = HK.R.GFX.lv === 'thap', SP = HK.SP, kit = HK.DTKIT, ASP = HK.ASP; mats();
    const S = (HK.game && HK.game.dbg && HK.game.dbg.save && HK.game.dbg.save()) || {};
    const ME = (S.phe && S.phe.id) || 'doai', EN = ME === 'dong' ? 'doai' : 'dong';
    CLOTHS.length = 0; FLAG3D = [];
    await SP.load(); SP.clear(); SP.pitch = HK.cam.pitch;
    const K = await kitLoad();
    if (ASP) ASP.items = [];
    WD.zones = [
      ...ISL.map(I => ({ name: I.name, x: I.x, z: I.z, r: I.r + 220 })),
      ...SIDES.flatMap(s => { const P2 = s === 'dong' ? 'Phe Đông' : 'Phe Đoài', c = Q(s, 7000 + CU, 0), f = Q(s, 4900 + CU, 0), o = OUT[s];
        return [{ name: 'Hậu Doanh ' + P2, x: c.x, z: c.z, r: 2100 }, { name: 'Tiền Doanh ' + P2, x: f.x, z: f.z, r: 1000 }, { name: 'Đồn Tiền Tiêu ' + P2, x: o.x, z: o.z, r: 800 }]; }),
      ...SIDES.map(s => { const c = Q(s, 3900, -6600); return { name: (s === 'doai' ? 'Rừng Thu' : 'Rừng Tre') + ' · Cổng Đá Cổ', x: c.x, z: c.z, r: 2600 }; }),
      ...SIDES.map(s => { const c = Q(s, 3200, 6400); return { name: 'Ruộng Ven Sông', x: c.x, z: c.z, r: 2000 }; }),
      { name: 'Sông Ranh', x: CX, z: CZ, r: 4200 }, { name: 'Bãi Hội Đông Đoài', x: CX, z: CZ, r: 60000 }
    ];

    // ---- mặt nạ nền (A: R cỏ sẫm, G cỏ úa, B đất nện, A đường · B: R bùn, G ẩm) ----
    const MS = low ? 900 : 1536, ma = new Uint8ClampedArray(MS * MS * 4), mb = new Uint8ClampedArray(MS * MS * 4);
    for (let j = 0; j < MS; j++) for (let i = 0; i < MS; i++) {
      const x = (i + 0.5) / MS * W, z = (j + 0.5) / MS * H, p = (j * MS + i) * 4, ab = AB(x, z);
      const n1 = HK.noise(x / 900 + 3, z / 900 - 1), n2 = HK.noise(x / 260 - 7, z / 260 + 2);
      const dOut = Math.max(Math.abs(ab.a) - AMAX, Math.abs(ab.b) - BMAX), we = waterAB(ab.a, ab.b);
      let dark = 0.12 + 0.22 * n1 + smooth(-500, 700, dOut) * 0.65, dry = 0.25 + 0.3 * n2, dirt = 0, mud = smooth(-130, -10, we), wet = smooth(-240, 0, we);
      for (const s of SIDES) {
        const q = s === 'doai' ? { u: -ab.a, v: ab.b } : { u: ab.a, v: -ab.b };
        const inB = Math.max(CAMP.u0 - q.u, q.u - CAMP.u1, Math.abs(q.v) - CAMP.v);
        dirt = Math.max(dirt, smooth(140, -220, inB) * HK.clamp(0.62 + 0.38 * HK.noise(x / 560 + 9, z / 560), 0, 1));
        dirt = Math.max(dirt, smooth(220, -40, hyp(q.u - 6050 - CU, q.v) - 520) * 0.9);                                      // sân cổng
        dirt = Math.max(dirt, smooth(160, -80, Math.max(Math.abs(q.u - 5150 - CU) - 450, Math.abs(q.v) - 520)) * 0.7);         // trước cổng
        dirt = Math.max(dirt, smooth(160, -80, Math.max(Math.abs(q.u - 3000 - CO) - 600, Math.abs(q.v) - 600)) * 0.8);   // đồn tiền tiêu
        { const fd = Math.max(FIELD.u0 - q.u, q.u - FIELD.u1, FIELD.v0 - q.v, q.v - FIELD.v1); const k = smooth(160, -40, fd); wet = Math.max(wet, 0.55 * k); dry = dry * (1 - k * 0.8); }
        { const gd = Math.max(GROVE.u0 - q.u, q.u - GROVE.u1, GROVE.v0 - q.v, q.v - GROVE.v1); dark = Math.max(dark, (0.45 + 0.2 * n2) * smooth(260, -120, gd + 120 * n1)); }
      }
      for (const I of ISL) dirt = Math.max(dirt, smooth(80, -150, hyp(ab.a - I.a, ab.b - I.b) - I.r) * (0.22 + 0.25 * n2));
      { // hai bờ hai cảnh: Đoài (tây) đất khô cỏ úa, loang đất sỏi · Đông (đông) cỏ xanh mướt, đất ẩm
        const tE = smooth(-350, 350, ab.a - ra(ab.b)), n3 = HK.noise(x / 700 - 5, z / 700 + 3);
        const dD = dark * 0.45, yD = 0.55 + 0.35 * n2, rD = Math.max(dirt, smooth(0.25, 0.65, n3 * 0.5 + 0.5) * 0.32);
        const dE = Math.max(dark, 0.34 + 0.24 * n1), yE = dry * 0.3, wE = Math.max(wet, 0.12 + 0.12 * n3);
        dark = dD + (dE - dD) * tE; dry = yD + (yE - yD) * tE; dirt = rD + (dirt - rD) * tE; wet = wet + (wE - wet) * tE;
      }
      const rd = roadD(x, z) + 14 * HK.noise(x / 400, z / 400);
      ma[p] = HK.clamp(dark, 0, 1) * 255; ma[p + 1] = HK.clamp(dry, 0, 1) * 255; ma[p + 2] = HK.clamp(dirt, 0, 1) * 255; ma[p + 3] = HK.clamp((-rd + 60) / 180, 0, 1) * 255;
      const fk = smooth(FORD_HW + 160, FORD_HW - 180, Math.abs(ab.b)), wv = we > 18 ? we + (18 + 10 * n2 - we) * fk : we;   // chỗ lội: nước nông lộ đáy, chuyển dần
      mb[p] = HK.clamp(mud * 0.85, 0, 1) * 255; mb[p + 1] = HK.clamp(wet * 0.75, 0, 1) * 255; mb[p + 2] = HK.clamp((120 + wv) / 480, 0, 1) * 255; mb[p + 3] = 0;
    }
    HK.blurMask(ma, MS, W, [0, 1, 2], 110); HK.blurMask(mb, MS, W, [0, 1], 70);   // bản 391: mảng nền loang dần
    const maskA = new THREE.DataTexture(ma, MS, MS, THREE.RGBAFormat), maskB = new THREE.DataTexture(mb, MS, MS, THREE.RGBAFormat);
    for (const t of [maskA, maskB]) { t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; }
    const gp = new THREE.PlaneGeometry(W, H); gp.rotateX(-Math.PI / 2); gp.translate(W / 2, 0, H / 2);
    let gmat;
    if (kit && kit.groundMaterial) gmat = kit.groundMaterial(maskA, maskB, { k: W / 512 });
    else { const t = HK.VL.T('gt/t_dirt.webp'); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(W / 512, H / 512); gmat = new THREE.MeshLambertMaterial({ map: t }); }
    const ground = new THREE.Mesh(gp, gmat); ground.receiveShadow = true; ground.renderOrder = -2; scene.add(ground); WD.ground = ground;
    const far = new THREE.Mesh(new THREE.PlaneGeometry(140000, 140000).rotateX(-Math.PI / 2).translate(W / 2, -6, H / 2), new THREE.MeshLambertMaterial({ color: 0x3f5a30, depthWrite: false }));
    far.renderOrder = -3; scene.add(far);

    // ---- mặt nước Sông Ranh: cùng kiểu nước Đầm Dạ Trạch / Văn Lang (mép mềm, nông lộ đáy, sóng vỗ bờ, bọt, nắng, mây soi),
    //      chảy theo trục b; cảnh vật ven sông soi bóng (SP.refl) ----
    WATER = null;
    try {
      const wm = waterMat(maskB); HK.on('night', k => wm.uniforms.uNight.value = k);
      const pos = [], idx = []; let v = 0;
      for (let b = -32000; b <= 32000; b += 90) { const c = ra(b), R2 = rw(b) + 150; const L = P(c - R2, b), Rr = P(c + R2, b); pos.push(L.x, 2, L.z, Rr.x, 2, Rr.z); if (v) idx.push(v - 2, v, v - 1, v - 1, v, v + 1); v += 2; }
      const wg = new THREE.BufferGeometry(); wg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); wg.setIndex(idx);
      const wmesh = new THREE.Mesh(wg, wm); wmesh.renderOrder = -1.2; wmesh.frustumCulled = false; scene.add(wmesh); WATER = { mesh: wmesh };
      if (!low) SP.refl = { y: 2, glsl: WATER_GLSL, uniforms: { tWM: { value: maskB }, uWS: { value: 1 / W } }, near: (x, z) => waterE(x, z) > -240 };
    } catch (e) { console.warn('dongdoai nước', e); }

    WD.blockFn((x, z) => playD(x, z) > 0 || deep(x, z));

    // ======================= ĐẶT CẢNH (theo từng khu, ngay hàng) =======================
    const has = k => !!(SP.man && SP.man[k]);
    const A = (k, x, z, o) => has(k) ? SP.add(k, x, z, o || {}) : null;
    let DUc = 0, DVc = 0;   // dời toạ độ theo khu (hậu doanh +CU, đồn +CO, rừng / ruộng theo tâm mới)
    const AQ = (s, k, u, v, o) => { const p = Q(s, u + DUc, v + DVc); return A(k, p.x, p.z, o); };
    const F = (k, x, z, o) => (ASP ? ASP.add(k, x, z, o || {}) : null);
    const FQ = (s, k, u, v, o) => { const p = Q(s, u + DUc, v + DVc); return F(k, p.x, p.z, o); };
    const people = [];   // điểm phải để trống (NPC, lối vào) — điền sau khi có danh sách NPC
    const npcsAt = SIDES.flatMap(s => [[7300 + CU, -700], [6600 + CU, 650], [6600 + CU, -650], [5850 + CU, 420], [3000 + CO, 150], [7050 + CU, 0], [5000 + CU, -820]].map(([u, v]) => Q(s, u, v)));
    const busy = (x, z, r) => npcsAt.some(p => hyp(p.x - x, p.z - z) < r);

    for (const s of SIDES) {
      DUc = 0; DVc = 0;
      // ---------- LŨY GỖ HẬU DOANH: ml_raocao nối liền, chòi canh góc và hai bên cổng ----------
      const wall = (u0, v0, u1, v1, gap) => {   // một mặt tường theo (u,v); gap: [vA, vB] bỏ trống (cổng)
        const pA = Q(s, u0, v0), pB = Q(s, u1, v1), L = hyp(pB.x - pA.x, pB.z - pA.z), n = Math.max(1, Math.round(L / 255));
        const alongB = u0 === u1;   // tường dọc trục v (= trục b)
        const flip = alongB ? false : true;   // ảnh tường vẽ theo đường chéo "\" (dọc b); lật để thành "/" (dọc a)
        for (let k = 0; k <= n; k++) {
          const t = k / n, u = u0 + (u1 - u0) * t, v = v0 + (v1 - v0) * t;
          if (gap && v > gap[0] && v < gap[1]) continue;
          AQ(s, 'ml_raocao', u, v, { s: 0.82, flip, block: false });
        }
        // vật cản liền theo cả mặt tường (trừ cổng)
        const segs = gap ? [[v0, gap[0]], [gap[1], v1]] : [[v0, v1]];
        for (const [a0, a1] of segs) {
          if (alongB) { const m = Q(s, u0, (a0 + a1) / 2); WD.blockRect(m.x, m.z, Math.abs(a1 - a0), 90, s === 'doai' ? ROT_B : ROT_B); }
          else { const m = Q(s, (u0 + u1) / 2, v0); WD.blockRect(m.x, m.z, Math.abs(u1 - u0), 90, ROT_A); }
        }
      };
      const U0 = CAMP.u0, U1 = CAMP.u1, V = CAMP.v;
      wall(U1, -V, U1, V);                       // mặt sau
      wall(U0, -V, U0, V, [-GATE_HW - 40, GATE_HW + 40]);   // mặt trước, chừa cổng
      wall(U0, -V, U1, -V); wall(U0, V, U1, V);   // hai bên
      for (const [u, v] of [[U1, -V], [U1, V]]) AQ(s, 'nt_thapcanh', u, v, { s: 0.62 });            // chòi canh hai góc sau
      for (const [u, v] of [[U0, -V], [U0, V]]) AQ(s, has('lau_no') ? 'lau_no' : 'nt_thapcanh', u, v, { s: 0.62 });   // lầu nỏ hai góc trước
      for (const v of [-GATE_HW - 150, GATE_HW + 150]) AQ(s, has('lau_no') ? 'lau_no' : 'nt_thapcanh', U0 + 20, v, { s: 0.72, flip: v > 0 });   // lầu nỏ hai bên cổng
      // cổng: chiến kỳ, cờ đuôi nheo trống đồng, đuốc
      AQ(s, 'bd_chienky0', U0 - 170, -GATE_HW + 30, { s: 1.0 }); AQ(s, 'bd_chienky1', U0 - 170, GATE_HW - 30, { s: 1.0 });
      for (const v of [-GATE_HW + 60, GATE_HW - 60]) { const p = Q(s, U0 + 60, v); F('a_coviet', p.x, p.z, { s: 1.25, ph: R() }); WD.blockCircle(p.x, p.z, 24); }
      for (const v of [-GATE_HW - 20, GATE_HW + 20]) { const p = Q(s, U0 - 60, v); F('a_ngon', p.x, p.z, { s: 1.3, y: 150 }); A('den_long', p.x, p.z, { s: 0.85 }); }

      // ---------- TRONG HẬU DOANH ---------- (toạ độ gốc bản 3, dời ra +CU)
      DUc = CU;
      if (has('giang_vo_duong')) AQ(s, 'giang_vo_duong', 7820, 0, { s: 0.82 });      // Soái trướng: điện thao luyện có sân lát đá
      else AQ(s, 'doanh_trai', 7750, 0, { s: 0.6 });
      AQ(s, 'cot_co', 7000, -780, { s: 0.62 });                                  // kỳ đài
      // đường chính: hai hàng cờ, đèn đá
      for (const u of [6650, 6150]) { AQ(s, 'bd_co1', u, -250, { s: 0.85 }); AQ(s, 'bd_co3', u, 250, { s: 0.85, flip: true }); }
      for (const u of [6900, 6400, 5900]) for (const v of [-250, 250]) AQ(s, 'den_da', u, v, { s: 0.9 });
      // sân cổng: trống trận, giá chiêng
      AQ(s, 'bd_trongtran', 6000, -720, { s: 0.95 }); AQ(s, 'bd_chieng', 6050, 760, { s: 0.85 });
      // dãy lều chữ A (mặt v < 0): 2 cột × 4 hàng, cùng hướng
      for (const u of [8100, 7700]) for (const v of [-1560, -1150, -740]) AQ(s, v === -1150 ? 'bd_leu1' : 'bd_leu0', u, v, { s: 1.08 });
      for (const v of [-1560, -1150]) AQ(s, 'bd_leu0', 6950, v, { s: 1.08 });
      // bếp dã chiến (trước dãy lều)
      AQ(s, 'bd_dinh0', 6250, -1420, { s: 0.95 });                                // lán bếp
      AQ(s, 'bd_bep0', 6000, -1150); AQ(s, 'bd_bep5', 6480, -1130); AQ(s, 'ml_cui', 5900, -1700); AQ(s, 'ml_bao1', 6600, -1700); AQ(s, 'ml_bao2', 6680, -1560); AQ(s, 'chum_nuoc', 5850, -1380, { s: 0.9 }); AQ(s, 'chum_nuoc', 5820, -1520, { s: 0.85 });
      for (const [u, v] of [[6000, -1150], [6480, -1130]]) FQ(s, 'a_khoi', u, v, { s: 1.4, y: 70, op: 0.45, drift: 35 });
      // kho, xe lương (mặt v > 0, phía sau)
      AQ(s, 'bd_kgo0', 8050, 1500, { s: 0.95 }); AQ(s, 'bd_kgo1', 8050, 900, { s: 0.95 });   // kho gỗ, kho lương dọc lũy sau
      AQ(s, 'kho_lua', 7550, 1600, { s: 0.95 }); AQ(s, 'kho_lua', 7550, 1150, { s: 0.9, flip: true }); AQ(s, 'ml_rom1', 7600, 700);
      AQ(s, 'xe_lua', 7150, 1450, { s: 0.95 }); AQ(s, 'xe_lua', 7150, 1100, { s: 0.9 });
      // bãi tập (mặt v > 0, phía trước): hàng bia, hình nộm, giá binh khí, hòm tên
      for (const u of [6700, 6400, 6100, 5800]) AQ(s, 'bia_tap', u, 1700, { s: 1.05 });            // hàng bia bắn
      for (const u of [6600, 6150]) AQ(s, 'hinh_nom', u, 1250, { s: 0.85 });
      if (has('coc_go')) AQ(s, 'coc_go', 6380, 1000, { s: 0.85 });
      AQ(s, 'gia_vk', 6750, 820); AQ(s, 'gia_vk', 5950, 820, { flip: true }); AQ(s, 'ml_hopten', 6900, 1450); AQ(s, 'ml_hopten', 5800, 1300);

      // ---------- TIỀN DOANH: hai lớp chông so le, ngựa chông, cờ lệnh ----------
      for (let v = -1750; v <= 1750; v += 250) { if (Math.abs(v) < 520) continue; const kk = (v / 250 | 0) % 2 ? 'bd_coc2' : 'bd_coc3'; AQ(s, kk, 4850, v, { s: 0.95, flip: kk === 'bd_coc3' }); }   // ảnh bd_coc2 vẽ dọc '\\', bd_coc3 dọc '/'
      for (let v = -1625; v <= 1625; v += 250) { if (Math.abs(v) < 650) continue; AQ(s, s === 'doai' ? 'ml_cuama' : 'bd_coc2', 4600, v, { s: s === 'doai' ? 0.82 : 0.92 }); }
      for (const v of [-1950, 1950]) AQ(s, 'ml_cuama', 4750, v, { s: 0.9 });
      AQ(s, 'bd_co1', 5150, -1080, { s: 0.95 }); AQ(s, 'bd_trongnho', 5250, -1250); AQ(s, 'bd_trongnho', 5050, -1300, { flip: true });
      AQ(s, 'bd_lan1', 5000, 1250, { s: 0.9 }); AQ(s, 'bd_go0', 5150, 1600, { s: 0.8 });

      // ---------- ĐỒN TIỀN TIÊU ----------
      DUc = CO;
      AQ(s, 'nt_thapcanh', 3200, -420, { s: 0.62 });
      AQ(s, 'bd_lan0', 3150, 470, { s: 0.85 }); AQ(s, 'bd_bep6', 2850, -120); FQ(s, 'a_khoi', 2850, -120, { s: 1.3, y: 60, op: 0.45, drift: 30 });
      AQ(s, 'bd_cotieu0', 2700, -330, { s: 1 }); AQ(s, 'bd_cotieu1', 2700, 330, { s: 1, flip: true }); AQ(s, 'ml_hopten', 3300, 150);
      { // rào chông vuông (theo hai trục chéo, nối liền), chừa lối các đường hành quân
        const OU0 = 2400 + CO, OU1 = 3600 + CO, OV = 600, st = 160;
        const piece = (u, v, flip) => { const p = Q(s, u, v); if (roadD(p.x, p.z) < 70) return; A('ml_raocao', p.x, p.z, { s: 0.5, flip, block: false }); WD.blockCircle(p.x, p.z, 46); };
        for (let u = OU0; u <= OU1 + 1; u += st) { piece(u, -OV, true); piece(u, OV, true); }
        for (let v = -OV + st; v < OV - 1; v += st) { piece(OU0, v, false); piece(OU1, v, false); }
      }

      // ---------- RỪNG TRE (Đông) / RỪNG THU (Đoài) + CỔNG ĐÁ CỔ (cánh v < 0) ----------
      const GRV = s === 'doai' ? ['dt_sam2', 'gao', 'dt_sam1', 'phuong', 'bd_rong1', 'dt_sam2'] : ['v2_tre0', 'v2_tre1', 'v2_tre2', 'v2_tre3'];
      const gk = k => s === 'doai' ? GRV[(k.charCodeAt(k.length - 1) + 1) % GRV.length] : k;
      DUc = 1950; DVc = -3300;
      AQ(s, 'ml_dacong', 1950, -3250, { s: 1.15 }); AQ(s, 'ml_tuongda', 1600, -3150, { s: 1 }); AQ(s, 'ml_tuongda', 2300, -3420, { s: 0.95, flip: true });
      AQ(s, 'ml_da1', 2550, -3050, { s: 0.9 }); AQ(s, 'ml_da3', 1350, -3550, { s: 0.9 }); AQ(s, 'ml_da5', 2150, -2950, { s: 0.9 });
      for (const [u, v, k, sc] of [[900, -3700, 'v2_tre2', 1], [1250, -3850, 'v2_tre0', 1.05], [2700, -3800, 'v2_tre3', 1], [3050, -3600, 'v2_tre1', 0.95], [1100, -3050, 'v2_tre1', 0.9], [2900, -3150, 'v2_tre2', 0.95], [1700, -3900, 'v2_tre3', 1.05], [2350, -3880, 'v2_tre0', 1]])
        AQ(s, gk(k), u, v, { s: s === 'doai' ? sc * 0.85 : sc, flip: R() < 0.5 });
      for (const [u, v] of [[1500, -2800], [2500, -2750], [1950, -2700]]) AQ(s, pick(['v2_bui0', 'v2_bv2', 'v2_co1']), u, v, { s: 0.95, block: false });
      DUc = 0; DVc = 0;
      for (let k = 0; k < 90; k++) {   // rừng bao quanh khoảng trống có cổng đá (ba vòng)
        const ring = k % 3, a = k / 90 * Math.PI * 2 + ring * 0.07, rr = sr(820, 1000) + ring * 520, u = 3900 + Math.cos(a) * rr * 1.25, v = -6600 + Math.sin(a) * rr * 0.62, p = Q(s, u, v);
        if (Math.sin(a) > 0.55 || playD(p.x, p.z) > -150 || roadD(p.x, p.z) < 140 || waterE(p.x, p.z) > -220) continue;
        A(pick(GRV), p.x, p.z, { s: sr(0.9, 1.08) * (s === 'doai' ? 0.85 : 1), flip: R() < 0.5 });
      }

      // ---------- RUỘNG VEN SÔNG (cánh v > 0): ô ruộng theo lưới chéo, rơm, nhà sàn ----------
      for (let iu = 0; iu < 8; iu++) for (let iv = 0; iv < 6; iv++) {   // ô ruộng ghép liền theo lưới chéo (ô 326 × 261, bờ 18)
        const u = FIELD.u0 + 180 + iu * 344, v = FIELD.v0 + 150 + iv * 279;
        AQ(s, (iu + iv) % 3 ? 'ml_ruongmau2' : 'ml_ruongmau3', u, v, { s: 1, block: false });
      }
      { const F0 = FIELD; AQ(s, 'ml_nsan0', F0.u1 + 450, F0.v0 + 800, { s: 0.75 }); AQ(s, 'ml_nsan0', F0.u0 - 380, F0.v1 - 200, { s: 0.72, flip: true }); AQ(s, 'ml_rom1', F0.u1 + 300, F0.v0 + 150); AQ(s, 'ml_rom2', F0.u0 - 200, F0.v0 + 350, { flip: true }); AQ(s, 'ml_rom1', F0.u1 + 260, F0.v1 - 150);
        for (const [fu, fv] of [[0.3, 0.35], [0.62, 0.6], [0.45, 0.85]]) AQ(s, 'bu_nhin', F0.u0 + (F0.u1 - F0.u0) * fu, F0.v0 + (F0.v1 - F0.v0) * fv, { flip: fu > 0.5 });
        AQ(s, 'v2_chuoi0', F0.u1 + 500, F0.v0 + 500, { s: 0.95 }); AQ(s, 'v2_chuoi1', F0.u1 + 650, F0.v0 + 950, { s: 0.9 }); AQ(s, 'v2_chuoi0', F0.u0 - 450, F0.v1 - 600, { s: 0.9 }); }

    }

    // ======================= GIỮA SÔNG · BỜ SÔNG · ĐỒNG CỎ =======================
    const PEOPLE = [...npcsAt, SPAWN.doai, SPAWN.dong, OUTP.doai, OUTP.dong, SPAWNP.doai, SPAWNP.dong];
    const nearP = (x, z, r) => PEOPLE.some(p => hyp(p.x - x, p.z - z) < r);
    const IL = (I, da, db) => P(I.a + da, I.b + db);
    const AI = (I, k, da, db, o) => { const p = IL(I, da, db); return A(k, p.x, p.z, o); };
    const FI = (I, k, da, db, o) => { const p = IL(I, da, db); return F(k, p.x, p.z, o); };
    // ---------- BA GÒ: gò đất tự nhiên. Cây cao đứng phía sau cột cờ (trên trái màn hình), phía trước chỉ bụi thấp, đá, lau;
    //            lối cầu (Gò Đa, Bến Lau) và chỗ lội (Bãi Đình) chạy dọc trục a để trống ----------
    const ISL_DECO = [
      [['ml_dalon', 40, -330, { s: 0.55 }], ['v2_bui0', -280, -230], ['v2_bv2', 260, -250], ['v2_bui3', -330, -330], ['ml_da1', 300, 200, { s: 0.75 }], ['ml_da5', -330, 240],
        ['v2_co1', -140, 330], ['v2_hoa0', 130, 320], ['v2_co0', 360, -120], ['v2_co2', -380, 150]],
      [['v2_tre1', -120, -560, { s: 0.85 }], ['v2_bui0', 200, -520], ['v2_bui2', -420, -400], ['v2_jn2', 430, -390],
        ['ml_da3', -230, 490, { s: 0.8 }], ['v2_bui1', 170, 520], ['v2_hoa1', 20, 480], ['v2_co0', -470, 400], ['v2_bv1', 470, 390], ['v2_co2', -300, -170], ['v2_co1', 300, 170]],
      [['v2_chuoi0', -140, -330, { s: 0.95 }], ['v2_chuoi1', 130, -370, { s: 0.9 }], ['bd_luoi0', 320, -230, { s: 0.7 }], ['v2_bui2', -340, -220],
        ['dt_laux0', -260, 300], ['dt_lauy1', 220, 330], ['ml_da5', 340, 220], ['v2_co0', -360, 180], ['v2_hoa0', 40, 360]]
    ];
    ISL.forEach((I, i) => { const kr = I.r / (i === 1 ? 660 : 520); for (const [k, da, db, o] of ISL_DECO[i]) { const e = SP.man[k]; if (e && (e.k === 'grass' || e.k === 'bush') && hyp(da, db) * kr < 600) continue; AI(I, k, da * kr, db * kr, Object.assign({ flip: R() < 0.5 }, o || {})); } A('san_ds_lon', I.x, I.z + 6, { s: 0.42, block: false });
      FI(I, pick(['dc_v2_gx1', 'dc_v2_cb1', 'dc_v2_ul0']), -200, 200, { s: 1.2, op: 0.9 }); FI(I, pick(['dc_v2_gx2', 'dc_v2_cb2', 'dc_v2_xg0']), 220, -150, { s: 1.15, op: 0.9 }); });
    FI(ISL[0], 'dc_v2_re1', 40, -300, { s: 1.4 });   // rễ đa nổi
    { const I = ISL[2]; FI(I, 'dc_v2_bun0', -300, 260, { s: 1.1 });
      const b1 = IL(I, -160, I.r + 230); A('dt_mui0', b1.x, b1.z, { s: 0.55, block: false, refl: true }); const b2 = IL(I, 230, -(I.r + 200)); A('dt_nan0', b2.x, b2.z, { s: 0.75, block: false, flip: true }); }
    // lau quanh mép gò (chừa hai đầu cầu / chỗ lội)
    ISL.forEach((I, i) => { const cor = i === 1 ? FORD_HW + 60 : BRIDGE_HW + 90;
      for (let t = 0; t < 26; t++) { const th = t / 26 * Math.PI * 2 + sr(-0.08, 0.08), ca = Math.cos(th), sb = Math.sin(th);
        if (Math.abs(sb * I.r) < cor && Math.abs(ca) > 0.4) continue;
        for (let k = 0; k < 2; k++) { const rr = I.r + sr(-60, 90), p = IL(I, ca * rr + sr(-30, 30), sb * rr + sr(-30, 30)), w = waterE(p.x, p.z);
          if (w > 120 || onBridge(p.x, p.z) || hyp(p.x - I.x, p.z - I.z) < 300) continue;
          A(w > 0 ? pick(['v2_lnuoc0', 'v2_lnuoc1', 'dt_lauv0', 'dt_lauv1', 'dt_lauv3']) : pick(['v2_lau0', 'v2_lau1', 'v2_lau3', 'dt_lauy0', 'dt_lauy2', 'dt_laux1']), p.x, p.z, { s: sr(0.85, 1.1), block: false, flip: R() < 0.5 }); } } });

    // ---------- BỜ SÔNG (chạy hết bản đồ): lau dày từng khóm, sen ở vũng lặng, đá bèo nước nông, bùn ven bờ ----------
    const spots = []; for (const I of ISL) for (const sg of [-1, 1]) spots.push(P(ra(I.b) + sg * (rw(I.b) + 60), I.b));
    const nearX = (x, z, r) => spots.some(p => hyp(p.x - x, p.z - z) < r);
    for (let b = -BMAX - 2200; b <= BMAX + 2200; b += 300) for (const sg of [-1, 1]) {
      const bb = b + sr(-90, 90), e0 = rw(bb), c = P(ra(bb) + sg * e0, bb);
      if (nearX(c.x, c.z, 380) || Math.abs(bb) < FORD_HW + 160 || nearP(c.x, c.z, 260)) continue;
      const n = 3 + ((R() * 4) | 0);
      for (let k = 0; k < n; k++) { const p = P(ra(bb) + sg * (e0 + sr(-110, 90)), bb + sr(-150, 150)), w = waterE(p.x, p.z); if (w > 140) continue;
        A(w > 0 ? pick(['v2_lnuoc0', 'v2_lnuoc1', 'dt_lauv0', 'dt_lauv1', 'dt_lauv2']) : pick(PAL[sg < 0 ? 'doai' : 'dong'].bank), p.x, p.z, { s: sr(0.85, 1.2), block: false, flip: R() < 0.5 }); }
      if (R() < 0.28 && Math.abs(bb) < BMAX + 600) { const t = P(ra(bb) + sg * (e0 + sr(230, 330)), bb + sr(-100, 100)); if (waterE(t.x, t.z) < -180 && !nearP(t.x, t.z, 300) && roadD(t.x, t.z) > 160)   // Đông: liễu rủ ven sông · Đoài: cây khô, đá tảng
        A(sg > 0 ? pick(['lieu', 'lieu', 'dua1', 'v2_cay0']) : pick(['dt_caykho1', 'dt_caykho2', 'ml_dachong', 'da_reu', 'dt_gockho']), t.x, t.z, { s: sr(0.8, 0.95), flip: R() < 0.5 }); }
      const r = R(), q = P(ra(bb) + sg * (e0 - sr(50, 140)), bb + sr(-200, 200)), r2 = P(ra(bb) + sg * (e0 + sr(40, 120)), bb + sr(-200, 200));
      if (r < 0.35) F(pick(['w2_da0', 'w2_da1', 'w2_da2', 'w2_da3', 'w2_suoi0', 'w2_suoi1', 'w2_suoi3', 'w2_song0', 'w2_song1']), q.x, q.z, { s: sr(0.85, 1.2) });
      else if (r < 0.55) F(pick(['w2_beo0', 'w2_beo1', 'w2_beo2']), q.x, q.z, { s: sr(0.8, 1.2), op: 0.95, float: 25 });
      if (R() < 0.6 && waterE(r2.x, r2.z) < -20) F(pick(['dc_v2_bun0', 'dc_v2_bun1', 'dc_v2_bun2', 'dc_v2_hc0', 'dc_v2_hc1', 'dc_v2_ul2']), r2.x, r2.z, { s: sr(0.85, 1.15), op: 0.9 });
    }
    // sen: bốn vũng nước lặng hai bên gò, xa cầu
    for (const [I, sg, db] of [[ISL[0], 1, 560], [ISL[1], -1, -620], [ISL[1], 1, 640], [ISL[2], -1, -560]]) for (let k = 0; k < 9; k++) {
      const p = P(I.a + sg * sr(I.r * 0.4, I.r + 220), I.b + db + sr(-240, 240)); if (waterE(p.x, p.z) < 50 || onBridge(p.x, p.z)) continue;
      A(pick(['dt_sen1', 'dt_sen2', 'dt_sen3', 'dt_sen4', 'v2_sen0', 'v2_sen1', 'v2_sen2']), p.x, p.z, { s: sr(0.85, 1.1), block: false, flip: R() < 0.5 });
    }
    // giữa dòng: ánh nắng, cá, vòng nước, sương, chim nước
    for (let b = -BMAX - 2000, nCa = 0; b <= BMAX + 2000; b += 460) { const p = P(ra(b) + sr(-150, 150), b + sr(-150, 150)); if (waterE(p.x, p.z) < 150) continue; const r = R();
      if (r < 0.4) F(pick(['a_lan0', 'a_lan1']), p.x, p.z, { s: sr(1, 1.5), op: sr(0.45, 0.75) });
      else if (r < 0.55 && nCa++ < 10) F('a_ca', p.x, p.z, { s: sr(0.9, 1.15), op: 0.8, float: 90 });
      else if (r < 0.78) F('a_tron', p.x, p.z, { s: sr(1, 1.5), op: sr(0.5, 0.8) });
      else if (r < 0.88 && !low) F('a_suong', p.x, p.z, { s: sr(1, 1.5), op: 0.2, drift: 120, y: sr(10, 60) });
      else F(pick(['w2_chim0', 'w2_chim1', 'w2_chim2']), p.x, p.z, { op: 0.85 }); }
    for (let b = -BMAX - 1500; b <= BMAX + 1500; b += 260) for (const sg of [-1, 1]) { const p = P(ra(b) + sg * (rw(b) - 60), b); if (waterE(p.x, p.z) < 20 || onBridge(p.x, p.z)) continue; if (R() < 0.5) F(pick(['a_gon0', 'a_gon1', 'a_gon2']), p.x, p.z, { s: sr(0.95, 1.2), op: sr(0.35, 0.55), flip: R() < 0.5 }); }

    // ---------- NỀN TRONG TRẠI: mép đất sát lũy, vệt bánh xe đường chính, cỏ mọc chân lũy ----------
    for (const s of SIDES) {
      for (const v of [-CAMP.v + 120, CAMP.v - 120]) for (let u = 5800; u <= 8200; u += 420) { const p = Q(s, u + sr(-60, 60), v); F(pick(['dc_v2_dg0', 'dc_v2_dg1', 'dc_v2_dg2']), p.x, p.z, { s: sr(0.9, 1.1), op: 0.8 }); }
      for (let u = 5400; u <= 7200; u += 230) { const p = Q(s, u, sr(-40, 40)); F('dc_v2_rut0', p.x, p.z, { s: sr(0.9, 1.1), op: 0.7, flip: s === 'dong' }); }
      for (const [u0, v0, u1, v1] of [[CAMP.u1 - 90, -CAMP.v, CAMP.u1 - 90, CAMP.v], [CAMP.u0, -CAMP.v + 90, CAMP.u1, -CAMP.v + 90], [CAMP.u0, CAMP.v - 90, CAMP.u1, CAMP.v - 90]])
        for (let t = 0; t < 1; t += 0.06) { if (R() < 0.45) continue; const p = Q(s, u0 + (u1 - u0) * t, v0 + (v1 - v0) * t); if (WD.blocked(p.x, p.z) || nearP(p.x, p.z, 120)) continue; A(pick(['v2_co0', 'v2_co2', 'v2_bv1', 'v2_co1']), p.x, p.z, { s: sr(0.7, 0.9), block: false, flip: R() < 0.5 }); }
    }

    // ---------- PHÒNG TUYẾN BỜ SÔNG: mỗi phe một hàng chặn chạy dọc bờ mình, chừa ba lối qua (hai cầu, chỗ lội) ----------
    //   Đoài: cự mã sắt (ml_cuama) · Đông: chông gỗ (bd_coc2 / bd_coc3). Ảnh ml_cuama, bd_coc2 vẽ dọc '\\' (trục b); bd_coc3 vẽ dọc '/' nên lật.
    //   Mỗi lối có chốt canh: chòi canh một mép, cờ phe + hòm tên + giá binh khí + đuốc mép kia.
    const LINE = { doai: { k: ['ml_cuama'], s: 0.8, st: 255 }, dong: { k: ['bd_coc2', 'bd_coc3'], s: 0.92, st: 245 } };
    const GAPS = [[ISL[0].b, 660], [0, FORD_HW + 320], [ISL[2].b, 660]], inGap = b => GAPS.some(([c, h]) => Math.abs(b - c) < h);
    const POSTS = [];
    for (const s of SIDES) {
      const sg = s === 'doai' ? -1 : 1, off = b => ra(b) + sg * (rw(b) + 330), L = LINE[s];
      let acc = L.st, prev = null, k = 0;
      for (let b = -BMAX + 150; b <= BMAX - 150; b += 12) {
        const p = P(off(b), b); if (prev) acc += hyp(p.x - prev.x, p.z - prev.z); prev = p;
        if (acc < L.st) continue; if (inGap(b) || playD(p.x, p.z) > -160 || nearP(p.x, p.z, 200)) { if (inGap(b)) acc = L.st; continue; }
        if (roadD(p.x, p.z) < 110) continue;
        acc = 0; const key = L.k[k++ % L.k.length]; A(key, p.x, p.z, { s: L.s, flip: key === 'bd_coc3' });
      }
      for (const [c, h] of GAPS) {
        const bT = c - (h + 90), bF = c + (h + 90), t = P(off(bT) + sg * 170, bT), f = P(off(bF) + sg * 120, bF);
        if (playD(t.x, t.z) < -250) A('nt_thapcanh', t.x, t.z, { s: 0.5, flip: sg > 0 });
        if (playD(f.x, f.z) < -250) { POSTS.push({ x: f.x, z: f.z, s });
          const c1 = P(off(bF) + sg * 260, bF + 110), c2 = P(off(bF) + sg * 30, bF + 150), c3 = P(off(bF) + sg * 200, bF - 120);
          A('ml_hopten', c1.x, c1.z, { s: 0.9 }); A('gia_vk', c2.x, c2.z, { s: 0.85, flip: sg > 0 }); F('a_ngon', c3.x, c3.z, { s: 1.2, y: 120 }); A('den_long', c3.x, c3.z, { s: 0.75 }); }
      }
    }
    // ---------- ĐỒNG CỎ hai bên sông (sinh theo toạ độ phe, đặt đối xứng cho cả hai phe) ----------
    const outpostD = (s, x, z) => { const q = UV(s, x, z); return Math.max(Math.abs(q.u - 3000 - CO) - 600, Math.abs(q.v) - 600); };
    const frontZ = (s, x, z) => { const q = UV(s, x, z); return q.u > 4250 + CU && q.u < 5650 + CU && Math.abs(q.v) < 2050; };
    const landW = (x, z, rd) => playD(x, z) < -170 && waterE(x, z) < -130 && roadD(x, z) > rd && !fieldAny(x, z, 60) && !nearP(x, z, 170) && !WD.blocked(x, z) && !ISL.some(I => hyp(x - I.x, z - I.z) < I.r + 220) &&
      SIDES.every(s => backD(s, x, z) > 90 && outpostD(s, x, z) > 90 && !frontZ(s, x, z));
    const both = (u, v, rd, extra) => { const a = Q('doai', u, v), b = Q('dong', u, v); return landW(a.x, a.z, rd) && landW(b.x, b.z, rd) && (!extra || (extra(a, 'doai') && extra(b, 'dong'))); };
    const put2 = (fn, u, v) => { for (const s of SIDES) { const p = Q(s, u, v); fn(p.x, p.z, s); } };
    const noGrove = (p, s) => !inGrove(s, p.x, p.z);
    // dấu tích trận trước giữa đồng: binh khí rơi, cự mã / chông gãy, gỗ đổ, đất xới (mỗi phe một kiểu)
    for (const [u, v] of [[4100, -4700], [7800, 3000], [2500, 2300], [8600, -2700], [7000, -5900], [10500, 1400], [9800, -1300], [11800, 4200], [5200, 900], [12400, -4600]]) {
      if (!both(u, v, 180)) continue;
      put2((x, z, sd) => {
        F(pick(['dc_v2_bun0', 'dc_v2_bun1', 'dc_v2_dg1', 'dc_v2_dg2']), x, z, { s: sr(1.1, 1.4), op: 0.9 });
        A(sd === 'doai' ? 'ml_cuama' : 'bd_coc3', x - 90, z - 40, { s: 0.7, flip: sd === 'doai', block: false });
        A(pick(['ml_vukhi', 'ml_vukhi2']), x + 120, z + 60, { block: false }); A(sd === 'doai' ? 'dt_gomuc' : 'bd_go1', x + 60, z - 160, { s: 0.75, block: false });
        if (R() < 0.6) A('ml_hopten', x - 170, z + 90, { s: 0.8, block: false });
      }, u, v);
    }

    // lùm cây: 2–4 cây + bụi dưới tán + rễ
    const pk = (s, role, r) => { const L = PAL[s][role]; return L[(r * L.length) | 0]; };   // cùng một số ngẫu nhiên → mỗi phe một ảnh trong bảng của mình
    const groves = [], veg = (u, v) => HK.noise(u / 1500 + 4.2, v / 1500 - 1.7) + 0.35 * HK.noise(u / 520, v / 520 + 8);   // > 0: đất có lùm bụi
    const farRiver = p => waterE(p.x, p.z) < -900;
    for (let u = 500; u < AMAX - 400; u += 900) for (let v = -BMAX + 500; v < BMAX - 400; v += 900) {
      const cu = u + sr(-280, 280), cv = v + sr(-280, 280); if (veg(cu, cv) < -0.08 || !both(cu, cv, 430, (p, s) => noGrove(p, s) && farRiver(p))) continue;
      groves.push([cu, cv]); const n = 2 + ((R() * 3) | 0), seeds = [];
      for (let k = 0; k < n; k++) seeds.push([cu + sr(-240, 240), cv + sr(-200, 200), R(), sr(0.85, 1.05), R() < 0.5, R() < 0.12]);
      for (const [tu, tv, r, sc, fl, dd] of seeds) { if (!both(tu, tv, 330)) continue; put2((x, z, sd) => { A(pk(sd, dd ? 'dead' : 'big', r), x, z, { s: sc * (sd === 'doai' ? 0.92 : 1), flip: fl }); if (R() < 0.6) F(pick(['dc_v2_re0', 'dc_v2_re1', 'dc_v2_re2']), x + sr(-20, 20), z + sr(5, 30), { s: sr(0.9, 1.2) }); }, tu, tv); }
      for (let k = 0; k < 5; k++) { const bu = cu + sr(-380, 380), bv = cv + sr(-320, 320); if (!both(bu, bv, 150)) continue; const r = R(), sc = sr(0.85, 1.05), fl = R() < 0.5; put2((x, z, sd) => A(pk(sd, 'bush', r), x, z, { s: sc, block: false, flip: fl }), bu, bv); }
      if (R() < 0.55) { const ru = cu + sr(-300, 300), rv = cv + sr(250, 420), r = R(), st = R() < 0.35, sc = sr(0.75, 0.95); if (both(ru, rv, 150)) put2((x, z, sd) => A(pk(sd, st ? 'stump' : 'rock', r), x, z, { s: sc }), ru, rv); }
    }
    // khóm cỏ, hoa dại, cỏ lau cao: theo nhóm 3–6 cây
    const SPL = spacer2(110);
    for (let t = 0, n = 0; t < 32000 && n < (low ? 380 : 700); t++) {
      const cu = sr(150, AMAX - 250), cv = sr(-BMAX + 250, BMAX - 250), vg = veg(cu, cv); if (vg < -0.15 || (vg < 0.1 && R() < 0.6) || !both(cu, cv, 130)) continue; n++;
      const m = vg > 0.2 ? 4 + ((R() * 4) | 0) : 2 + ((R() * 2) | 0), flower = R() < 0.12;
      for (let k = 0; k < m; k++) { const pu = cu + sr(-170, 170), pv = cv + sr(-140, 140); if (!both(pu, pv, 110)) continue; const r = R(), role = flower ? 'flower' : R() < 0.3 ? 'bush' : 'grass', sc = sr(0.8, 1.1), fl = R() < 0.5;
        put2((x, z, sd) => { if (SPL.ok(x, z)) { SPL.add(x, z); A(pk(sd, role, r), x, z, { s: sc, block: false, flip: fl }); } }, pu, pv); }
      if (flower && R() < 0.5) put2((x, z) => F('a_buom', x, z, { s: sr(0.8, 1.05), y: sr(35, 80), drift: sr(40, 75), op: 0.95 }), cu, cv);
    }
    // mảng cỏ loang, đất, sỏi trên nền (phá màu cỏ đều)
    const SGD = spacer2(340);
    for (let t = 0, n = 0; t < 22000 && n < (low ? 380 : 650); t++) {
      const cu = sr(100, AMAX - 150), cv = sr(-BMAX + 150, BMAX - 150), vg = veg(cu, cv), a = Q('doai', cu, cv); if (vg < -0.05 || !SGD.ok(a.x, a.z) || !both(cu, cv, 60)) continue; SGD.add(a.x, a.z); n++;
      const r = R(), sc = sr(0.9, 1.3), op = sr(0.8, 1), fl = R() < 0.5; put2((x, z, sd) => F(pk(sd, 'decal', r), x, z, { s: sc, op, flip: fl }), cu, cv);
    }
    // cỏ mọc hai mép đường
    for (const [a0, b0, w] of ROADS) { if (w < 90) continue; const L = hyp(b0.x - a0.x, b0.z - a0.z), nx = -(b0.z - a0.z) / L, nz = (b0.x - a0.x) / L;
      for (let t = sr(60, 200); t < L; t += sr(170, 280)) { const sg = R() < 0.5 ? -1 : 1, e = w + sr(20, 60), x = a0.x + (b0.x - a0.x) * t / L + nx * sg * e, z = a0.z + (b0.z - a0.z) * t / L + nz * sg * e;
        if (waterE(x, z) > -120 || WD.blocked(x, z) || SIDES.some(s => backD(s, x, z) < 0) || nearP(x, z, 120)) continue; A(pk(sideAt(x, z), 'grass', R()), x, z, { s: sr(0.7, 0.95), block: false, flip: R() < 0.5 }); } }
    // lá rơi dưới vài tán lớn gần đường
    { let nLa = 0; for (const it of SP.items) { if (nLa >= (low ? 6 : 14)) break; if (!it.e || it.e.k !== 'tree' || it.e.w * it.s < 450 || roadD(it.x, it.z) > 700 || playD(it.x, it.z) > -200 || R() > 0.3) continue; F(pick(['a_la0', 'a_la1']), it.x + sr(-60, 60), it.z + 30, { s: sr(0.9, 1.2), y: sr(60, 140), op: 0.95 }); nLa++; } }

    // ---------- RỪNG VIỀN: bốn lớp theo bốn mặt chéo, bụi thấp ở bìa; mặt gần camera (nam) thấp dần ----------
    const edge = (fromA, fromB, alongA, len, outA, outB, south) => {
      for (let t = 0; t <= len; t += sr(170, 240)) {
        const a0 = fromA + (alongA ? t : 0), b0 = fromB + (alongA ? 0 : t);
        const sd = sideAt(P(a0, b0).x, P(a0, b0).z), rows = PAL[sd][south ? 'edgeS' : 'edgeN'];
        for (const [d, L] of rows) { if (R() < 0.12) continue; const p = P(a0 + outA * (d + sr(-60, 60)), b0 + outB * (d + sr(-60, 60))); if (waterE(p.x, p.z) > -200) continue; A(pick(L), p.x, p.z, { s: sr(0.85, 1.05) * (sd === 'doai' && d > 200 ? 0.9 : 1), flip: R() < 0.5, block: d > 200 }); }
        if (sd === 'doai' && R() < 0.07) { const p = P(a0 + outA * 220, b0 + outB * 220); if (waterE(p.x, p.z) < -300) A(pick(['ml_vach1', 'ml_dachong', 'ml_da3']), p.x, p.z, { s: sr(0.8, 1) }); }   // vách đá lộ ở bìa rừng Đoài
      }
    };
    edge(-AMAX - 400, -BMAX, true, 2 * AMAX + 800, 0, -1, false);
    edge(AMAX, -BMAX - 400, false, 2 * BMAX + 800, 1, 0, false);
    edge(-AMAX - 400, BMAX, true, 2 * AMAX + 800, 0, 1, true);
    edge(-AMAX, -BMAX - 400, false, 2 * BMAX + 800, -1, 0, true);

    // ---------- CẦU GỖ (ảnh vẽ sẵn): từ bờ ra Gò Đa / Bến Lau, mỗi bên một nhịp, ghép các tấm dọc trục a ----------
    const BRK = (typeof window !== 'undefined' && window.DD_BRIDGE) || 'cau_go', bridged = has(BRK);
    if (bridged) for (const I of [ISL[0], ISL[2]]) {
      const bW = ra(I.b) - rw(I.b) - 120, bE = ra(I.b) + rw(I.b) + 120;
      for (const [a0, a1] of [[bW, I.a - I.r + 90], [I.a + I.r - 90, bE]]) {
        if (BRK === 'cau_go') { const L = a1 - a0, n = Math.ceil(L / 255), st = L / n;   // tấm cầu 338 × 351 (dọc a × dọc b) ở cỡ 1; cỡ 0.8 vừa lối 280
          for (let k = 0; k < n; k++) { const p = P(a0 + st * (k + 0.5), I.b); A('cau_go', p.x, p.z, { s: 0.8, flip: true, block: false }); } }
        else { const L = a1 - a0, n = Math.ceil(L / 330), st = L / n; for (let k = 0; k < n; k++) { const p = P(a0 + st * (k + 0.5), I.b); A(BRK, p.x, p.z, { s: 0.62, block: false }); } }
      }
    }
    const nScene = (scene.children || []).length;
    SP.build(scene, { low });
    { // cỏ thấp (loại 'grass') nằm dưới mọi thứ: không ghi độ sâu, vẽ ngay sau mặt nước → hiệu ứng chiêu, vòng cờ, nhân vật luôn hiện đè lên cỏ
      const texG = new Set(); for (const k in SP.man) if (SP.man[k].k === 'grass' && HK.VL.tex['spr/' + k + '.webp']) texG.add(HK.VL.tex['spr/' + k + '.webp']);
      const ch = scene.children || []; for (let i = nScene; i < ch.length; i++) { const o = ch[i]; if (o.isInstancedMesh && o.renderOrder !== -1.1 && o.material && texG.has(o.material.map)) { o.material.depthWrite = false; o.renderOrder = -0.9; } }
    }
    if (ASP && K.vl2) ASP.build(scene, low);

    // ======================= KHỐI 3D: CẦU, CỜ BA GÒ, CỜ PHE Ở CỔNG =======================
    const g = new THREE.Group(); g.name = 'dongdoai'; scene.add(g);
    if (!bridged) for (const I of [ISL[0], ISL[2]]) {   // dự phòng khi thiếu ảnh cầu
      const bW = ra(I.b) - rw(I.b) - 110, bE = ra(I.b) + rw(I.b) + 110;
      bridgeSpan(g, I, bW, I.a - I.r + 70); bridgeSpan(g, I, I.a + I.r - 70, bE);
    }
    const ringMat = k => new THREE.MeshBasicMaterial({ color: k === 'dong' ? 0x4a8ae8 : k === 'doai' ? 0xf4efe2 : 0xd9b46a, transparent: true, opacity: 0.55, depthWrite: false, side: THREE.DoubleSide });
    for (const I of ISL) {
      const cloth = makeFlag(g, I.x, I.z, { h: 560, w: 220, ch: 144, kind: 'none' });
      const ring = new THREE.Mesh(new THREE.RingGeometry(282, 300, 72).rotateX(-Math.PI / 2), ringMat('none')); ring.position.set(I.x, 5, I.z); ring.renderOrder = 1; g.add(ring);
      const arc = new THREE.Mesh(new THREE.RingGeometry(304, 330, 72, 1, 0, 0.001).rotateX(-Math.PI / 2), ringMat('none')); arc.position.set(I.x, 6, I.z); arc.renderOrder = 1; arc.visible = false; g.add(arc);
      const stone = new THREE.Mesh(new THREE.CylinderGeometry(48, 62, 30, 10), MAT.stone); stone.position.set(I.x, 15, I.z); g.add(stone);
      FLAG3D.push({ I, cloth, ring, arc, owner: null, prog: 0, pk: null });
      WD.blockCircle(I.x, I.z, 46);
    }
    for (const P0 of POSTS) { makeFlag(g, P0.x, P0.z, { kind: P0.s, h: 420, w: 160, ch: 104 }); WD.blockCircle(P0.x, P0.z, 20); }   // cờ phe ở chốt đầu cầu / chỗ lội
    for (const s of SIDES) {   // cờ phe (vải) hai bên cổng trại và ở đồn tiền tiêu — thấy ngay phe nào
      for (const v of [-GATE_HW - 330, GATE_HW + 330]) { const p = Q(s, CAMP.u0 - 120, v); makeFlag(g, p.x, p.z, { kind: s, h: 470, w: 180, ch: 118 }); WD.blockCircle(p.x, p.z, 20); }
      for (const v of [-260, 260]) { const p = Q(s, 2650 + CO, v); makeFlag(g, p.x, p.z, { kind: s, h: 400 }); WD.blockCircle(p.x, p.z, 20); }
    }

    // ======================= NGƯỜI =======================
    if (HK.GLB) for (const [k, h] of [['tuongngua', 340], ['vebinh', 214], ['linhgac', 196], ['thaycung', 212], ['xathu', 206], ['lactuong', 222]]) if (!HK.GLB.cfg['glb/' + k]) HK.GLB.cfg['glb/' + k] = { h };
    const hub = (HK.DD && HK.DD.hubMap && HK.DD.hubMap()) || 'bachdang', hubName = (HK.MAPS[hub] && HK.MAPS[hub].name) || 'kinh thành';
    const face = s => { const a = Q(s, 7000, 0), b = Q(s, 5000, 0); return Math.atan2(b.x - a.x, b.z - a.z); };   // nhìn về phía cổng
    const npcs = [];
    for (const s of SIDES) {
      const P2 = s === 'dong' ? 'Phe Đông' : 'Phe Đoài', fc = face(s), q = s === ME ? 1 : 0, at = (u, v) => Q(s, u, v);
      npcs.push(Object.assign({ id: 'dd_linhtrai_' + s, name: 'Lính Giữ Trại ' + P2, face: fc, body: 'glb/linhgac', q,
        travel: { map: hub, entry: 'dongdoai', ask: 'Rời Bãi Hội, về ' + hubName + '?', sub: 'Điểm trận này vẫn giữ, nhưng rời giữa trận thì không nhận thưởng thắng.', yes: 'Về ' + hubName,
          lines: [['Lính Giữ Trại ' + P2, 'Muốn về thì ta mở cổng sau cho.']] } }, at(7300 + CU, -700)));
      npcs.push(Object.assign({ id: 'dd_quany_' + s, name: 'Quân Y ' + P2, face: fc, body: 'glb/thaycung', q }, at(6600 + CU, 650)));
      npcs.push(Object.assign({ id: 'dd_quantrai_' + s, name: 'Quan Trại ' + P2, face: fc, body: 'glb/vebinh', q }, at(6600 + CU, -650)));
      npcs.push(Object.assign({ id: 'dd_danduong_' + s, name: 'Lính Dẫn Đường ' + P2, face: fc, body: 'glb/xathu', q }, at(5850 + CU, 420)));
      npcs.push(Object.assign({ id: 'dd_linhdon_' + s, name: 'Lính Đồn ' + P2, face: fc, body: 'glb/lactuong', q }, at(3000 + CO, 150)));
    }
    npcs.push(Object.assign({ id: 'dd_daituong_' + ME, name: 'Đại Tướng ' + (ME === 'dong' ? 'Phe Đông' : 'Phe Đoài'), face: face(ME), body: 'glb/tuongngua', q: 1 }, Q(ME, 5000 + CU, -820)));
    WD.npcs = npcs;
    WD.folk = [];
    for (const s of SIDES) for (const [u, v, b] of [[5450 + CU, -560, 'glb/xathu'], [5450 + CU, 560, 'glb/linhgac'], [2900 + CO, -300, 'glb/linhgac']]) WD.folk.push(Object.assign({ body: b, face: face(s) }, Q(s, u, v)));
    WD.objs = ISL.map((I, i) => ({ id: 'dd_co_' + i, name: 'Cột Cờ Lau · ' + I.name, x: I.x, z: I.z + 80, h: 620 }));

    // ---- vùng quái (dong_doai.js bật / tắt theo trận) ----
    const L = Math.max(1, S.lv || 50), lv = [Math.max(1, L - 1), L + 1];
    const mob = k => 'dd_' + k + '_' + EN;
    const DDr = id => () => !!(HK.DD && HK.DD.regionOn && HK.DD.regionOn(id));
    const onIsl = I => (x, z) => hyp(x - I.x, z - I.z) < I.r - 60 && !onBridge(x, z);
    const free = (x, z) => !deep(x, z);
    const front = (x, z) => { const q = UV(EN, x, z); return q.u > 4300 + CU && q.u < 5500 + CU && Math.abs(q.v) < 900; };
    const wv = Q(EN, 2150 + CO, 0), gn = GEN[EN];   // quân tiến xuất phát ngay trước đồn tiền tiêu địch
    WD.regions = [
      ...ISL.map((I, i) => ({ id: 'dd_g' + i, name: I.name, test: onIsl(I), circle: [I.x, I.z, I.r - 80], count: 0, cap: 9, mobs: [[mob('linh'), 3], [mob('cung'), 2]], lv, active: DDr('dd_g' + i) })),
      { id: 'dd_wave', name: 'Quân tiến', test: free, circle: [wv.x, wv.z, 180], count: 0, mobs: [[mob('linh'), 3], [mob('cung'), 1]], lv, active: DDr('dd_wave') },
      { id: 'dd_tien', name: 'Tiền doanh địch', test: (x, z) => free(x, z) && front(x, z), circle: [gn.x, gn.z, 650], count: 0, cap: 12, mobs: [[mob('linh'), 2], [mob('cung'), 1]], lv, active: DDr('dd_tien') },
      { id: 'dd_tuong', name: 'Đại Tướng', test: free, circle: [gn.x, gn.z, 80], count: 0, mobs: [[mob('tuong'), 1]], lv: [L + 2, L + 2], active: DDr('dd_tuong') },
      { id: 'dd_hvtk', name: 'Hắc Vân quấy phá', test: onIsl(ISL[1]), circle: [ISL[1].x, ISL[1].z, ISL[1].r - 80], count: 0, mobs: [['dd_hvtk', 1]], lv, active: DDr('dd_hvtk') },
      { id: 'dd_hvlt', name: 'Hắc Vân Lôi Tướng', test: onIsl(ISL[1]), circle: [ISL[1].x, ISL[1].z + 200, 140], count: 0, mobs: [['dd_hvlt', 1]], lv: [L + 3, L + 3], active: DDr('dd_hvlt') }
    ];
    WD.spawn = Object.assign({}, SPAWN[ME]);
    WD.entries = { doai: Object.assign({}, SPAWN.doai), dong: Object.assign({}, SPAWN.dong), cong: Object.assign({}, SPAWN[ME]) };
    WD.dbg = Object.assign(WD.dbg || {}, { dongdoai: 3, inWater: (x, z, p) => inWater(x, z, p), items: SP.items.length });
    WD.mini = miniMap();
    DDMAP.me = ME; DDMAP.en = EN;
  }

  function miniMap() {
    const S = 520, c = document.createElement('canvas'); c.width = S; c.height = S; const g = c.getContext('2d'), k = S / W;
    const poly = (pts, fill, stroke) => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p.x * k, p.z * k) : g.moveTo(p.x * k, p.z * k)); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = 2; g.stroke(); } };
    g.fillStyle = '#2f4424'; g.fillRect(0, 0, S, S);
    poly([P(-AMAX, -BMAX), P(AMAX, -BMAX), P(AMAX, BMAX), P(-AMAX, BMAX)], '#5a7440');
    for (const s of SIDES) {
      poly([Q(s, FIELD.u0, FIELD.v0), Q(s, FIELD.u1, FIELD.v0), Q(s, FIELD.u1, FIELD.v1), Q(s, FIELD.u0, FIELD.v1)], '#6a8a5a');
      poly([Q(s, GROVE.u0, GROVE.v0), Q(s, GROVE.u1, GROVE.v0), Q(s, GROVE.u1, GROVE.v1), Q(s, GROVE.u0, GROVE.v1)], '#3e5a2c');
      poly([Q(s, CAMP.u0, -CAMP.v), Q(s, CAMP.u1, -CAMP.v), Q(s, CAMP.u1, CAMP.v), Q(s, CAMP.u0, CAMP.v)], s === 'doai' ? '#a6a090' : '#5a7aa8', '#3a2410');
    }
    const river = []; for (let b = -BMAX - 600; b <= BMAX + 600; b += 120) river.push(P(ra(b) - rw(b), b)); for (let b = BMAX + 600; b >= -BMAX - 600; b -= 120) river.push(P(ra(b) + rw(b), b));
    poly(river, '#4a7e8a');
    g.fillStyle = '#8a9a5a'; for (const I of ISL) { g.beginPath(); g.arc(I.x * k, I.z * k, I.r * k, 0, 6.28); g.fill(); }
    g.strokeStyle = 'rgba(214,190,140,.85)'; g.lineWidth = 2; for (const [a, b] of ROADS) { g.beginPath(); g.moveTo(a.x * k, a.z * k); g.lineTo(b.x * k, b.z * k); g.stroke(); }
    g.fillStyle = '#d9b46a'; for (const s of SIDES) { g.beginPath(); g.arc(OUT[s].x * k, OUT[s].z * k, 4, 0, 6.28); g.fill(); }
    return c;
  }

  function update(dt) {
    const kit = HK.DTKIT; if (kit && kit.U) kit.U.uT.value = HK.now; if (kit && kit.billsUpdate) kit.billsUpdate(dt); HK.SP.update();
    const t = HK.now * 0.001;
    for (const C of CLOTHS) {
      const a = C.geo.attributes.position, b = C.base;
      for (let k = 0; k < a.count; k++) { const x = b[k * 3], u = x / C.cw; a.array[k * 3 + 2] = Math.sin(x * 0.045 - t * 4.2 + C.ph) * 14 * u; a.array[k * 3 + 1] = b[k * 3 + 1] - u * u * 6; }
      a.needsUpdate = true;
    }
    if (HK.DD && HK.DD.frame) { try { HK.DD.frame(dt); } catch (e) { console.warn('dongdoai frame', e); } }
  }
  function setFlag(i, owner, k, by) {
    const F = FLAG3D[i]; if (!F) return;
    if (F.owner !== owner) { F.owner = owner; setCloth(F.cloth, owner || 'none'); F.ring.material.color.setHex(owner === 'dong' ? 0x4a8ae8 : owner === 'doai' ? 0xf4efe2 : 0xd9b46a); }
    const kk = Math.round((k || 0) * 40) / 40;
    if (kk <= 0) { F.arc.visible = false; F.pk = 0; return; }
    if (F.pk !== kk || F.by !== by) {
      F.pk = kk; F.by = by; F.arc.geometry.dispose(); F.arc.geometry = new THREE.RingGeometry(304, 330, 72, 1, Math.PI / 2, kk * Math.PI * 2).rotateX(-Math.PI / 2);
      F.arc.material.color.setHex(by === 'dong' ? 0x6aa8ff : by === 'doai' ? 0xffffff : 0xffe08a);
    }
    F.arc.visible = true;
  }

  const DDMAP = HK.DDMAP = { W, H, CX, CZ, P, AB, Q, UV, CAMP, SPAWN, GATE, GEN, OUT, OUTP, SPAWNP, ISL, FLAGS: ISL, LANES, GATE_HW, BRIDGE_HW,
    ra, rw, waterE, inWater, deep, onBridge, inFord, roadD, playD, backD, clampBack, pushOut, setFlag, clothTex, me: 'doai', en: 'dong' };
  HK.NPC_TALK = Object.assign(HK.NPC_TALK || {}, {
    dd_daituong_dong: [['Đại Tướng Phe Đông', 'Giữ lấy ba cột cờ lau giữa Sông Ranh!']],
    dd_daituong_doai: [['Đại Tướng Phe Đoài', 'Ba gò cờ lau giữa sông là chỗ phân thắng thua!']]
  });
  HK.MAPS.dongdoai = { id: 'dongdoai', name: 'Bãi Hội Đông Đoài', chapter: 'Chiến trường', sub: 'Hội Võ Đông Đoài', welcome: 'Bãi Hội Đông Đoài', music: 'trai', musicAll: true,
    W, H, height: () => 0, build, get tex() { return HK.DTKIT ? HK.DTKIT.TEX : []; },
    mobs: ['dd_linh_dong', 'dd_cung_dong', 'dd_tuong_dong', 'dd_linh_doai', 'dd_cung_doai', 'dd_tuong_doai', 'dd_hvtk', 'dd_hvlt'],
    preload: ['glb/linhgac', 'glb/vebinh', 'glb/tuongngua', 'glb/thaycung', 'glb/xathu', 'glb/lactuong'], reviveText: 'Trọng thương! Quân y khiêng bạn về hậu doanh…', update };
})(window.HK);
