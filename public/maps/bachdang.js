/* =====================================================================
   maps/bachdang.js — CHƯƠNG 5: SÔNG BẠCH ĐẰNG (năm 938) — bản 1
   Cửa sông Bạch Đằng đổ ra biển giữa vùng núi đá vôi. Năm 937 Dương Đình Nghệ bị kẻ phản bội giết hại, kẻ ấy cầu cứu giặc ngoại xâm.
   Ngô Quyền kéo quân từ Ái Châu ra, cho đẵn gỗ lim vạt nhọn, bịt sắt, đóng khắp lòng sông: nước lên cọc chìm, nước xuống cọc nhô.
     Tây       : sông chảy vào từ thượng nguồn, Xóm Chài Cửa Sông (bờ nam), bến thuyền — nơi tới từ Dạ Trạch; Miếu Thủy Thần
     Giữa      : cầu phao nối hai bờ; Trại Ngô Quyền (bờ nam), Đài Chỉ Huy trông ra Bãi Cọc giữa lòng sông
     Bờ bắc    : Rừng Lim, Bãi Đẵn Gỗ, Xưởng Cọc (lò rèn bịt sắt), Bến Cọc; đông bắc: Đồi Vọng Hải (chòi canh, lửa hiệu)
     Đông      : rừng sú vẹt hai bờ, bãi bồi, ruộng muối; cửa sông mở ra biển, đảo đá vôi; Hòn Mây (Hắc Vân Hội) nối bờ bằng doi cát lúc nước ròng
   THỦY TRIỀU: mỗi chu kỳ 6 phút (đồng hồ thật). Nước ròng: bãi bồi rộng ra, cọc nhô khỏi mặt nước, doi cát nổi lên đi bộ được sang Hòn Mây.
     Nước lên: bãi bồi ngập, cọc chìm, doi cát ngập (Lính Do Thám chèo thuyền đưa sang). Mặt nước vẫn là một tấm phẳng; cọc, thuyền nâng hạ
     theo con nước, phần dưới mặt nước bị cắt (clipMat).
   TRẬN BẠCH ĐẰNG (sau q50): nước lên, đoàn thuyền giặc vào cửa sông, thuyền nhẹ của ta nhử vào bãi cọc; nước rút, thuyền giặc mắc cọc,
     tên lửa hai bờ bắn ra, thuyền cháy. Xem xong thì Hắc Vân Tử Sĩ nhảy lên bờ (q51), Đô Đốc (q52). Đã đánh xong: xác thuyền nằm lại trên cọc.
   Toạ độ trong tệp là đv thiết kế, ra thế giới nhân K. Dùng lại bộ dựng của chương 4 (HK.DTKIT) và ảnh chương 3, 4.
   ===================================================================== */
(function (HK) {
  'use strict';
  const W = 16000, H = 16000, MC = 8000, PLAY_R = 7300;
  const K = 1.4;
  const KIT = HK.DTKIT;
  const U = { uT: { value: 0 } };
  const R = HK.seeded(5938), sr = (a, b) => a + R() * (b - a), pick = a => a[(R() * a.length) | 0];
  const TAU = Math.PI * 2;
  const hyp = (a, b) => Math.sqrt(a * a + b * b);
  const sm = (a, b, x) => HK.smooth(a, b, x);

  // ======================= ẢNH CẢNH VẬT RIÊNG CHƯƠNG 5 =======================
  // Võ Lâm 2 + Nguyệt Ảnh: thuyền mui có đèn, lán gỗ, lán tranh, lều chữ A, cờ, trống trận, giá chiêng, bếp dã chiến, cọc vạt nhọn,
  // đống ván, bụi sú vẹt, cây đước, đa, đá ven biển, cát, giàn phơi, chòi chân cao, nhà ven biển, lưới căng, đèn giỏ cá.
  // Gói trong spr/bd_atlas0.webp (công cụ _tools/bd_sprcat.py).
  const BD_SPR = {"bd_huian0":{"k":"prop","w":657.0,"h":367.0,"ax":0.5,"ay":0.28,"px":[473,264]},"bd_huian1":{"k":"prop","w":690.2,"h":368.1,"ax":0.5,"ay":0.28,"px":[497,265]},"bd_xuong0":{"k":"build","w":452.6,"h":387.3,"ax":0.5024,"ay":0.6381,"px":[344,294],"fp":[[-223.1,-59.3],[112.9,399.6],[223.1,59.3],[-112.9,-399.6]]},"bd_xuong1":{"k":"build","w":452.6,"h":387.3,"ax":0.4953,"ay":0.6381,"px":[344,294],"fp":[[-223.1,59.3],[-112.9,399.6],[223.1,-59.3],[112.9,-399.6]]},"bd_lan0":{"k":"build","w":391.6,"h":310.3,"ax":0.5205,"ay":0.3931,"px":[298,236],"fp":[[-166.4,73.3],[-82.9,195.5],[166.4,-73.3],[82.9,-195.5]]},"bd_lan1":{"k":"build","w":370.2,"h":311.4,"ax":0.4552,"ay":0.3471,"px":[281,237],"fp":[[-164.2,-87.3],[59.4,169.3],[164.2,87.3],[-59.4,-169.3]]},"bd_kgo0":{"k":"build","w":407.7,"h":282.5,"ax":0.5066,"ay":0.392,"px":[310,215],"fp":[[-164.8,-42.8],[71.7,178.9],[164.8,42.8],[-71.7,-178.9]]},"bd_kgo1":{"k":"build","w":408.7,"h":262.2,"ax":0.4516,"ay":0.4245,"px":[311,199],"fp":[[-171.7,38.4],[-84.0,167.5],[171.7,-38.4],[84.0,-167.5]]},"bd_dinh0":{"k":"build","w":440.8,"h":388.4,"ax":0.4624,"ay":0.6391,"px":[335,295],"fp":[[-192.1,40.1],[-77.6,396.2],[192.1,-40.1],[77.6,-396.2]]},"bd_dinh1":{"k":"build","w":440.8,"h":361.7,"ax":0.4442,"ay":0.7071,"px":[335,275],"fp":[[-192.6,83.8],[-57.8,408.4],[192.6,-83.8],[57.8,-408.4]]},"bd_leu0":{"k":"build","w":281.4,"h":209.7,"ax":0.4867,"ay":0.3622,"px":[227,169],"fp":[[-134.8,-8.7],[-5.4,120.4],[134.8,8.7],[5.4,-120.4]]},"bd_leu1":{"k":"build","w":300.7,"h":210.8,"ax":0.4786,"ay":0.3426,"px":[243,170],"fp":[[-136.4,4.4],[10.2,114.3],[136.4,-4.4],[-10.2,-114.3]]},"bd_co1":{"k":"prop","w":183.0,"h":429.1,"ax":0.2515,"ay":0.0025,"px":[137,322],"r":30},"bd_co3":{"k":"prop","w":203.3,"h":428.0,"ax":0.2,"ay":0.0075,"px":[152,321],"r":30},"bd_coden":{"k":"prop","w":149.8,"h":418.4,"ax":0.2714,"ay":0.0205,"px":[112,314],"r":30},"bd_cotieu0":{"k":"prop","w":155.2,"h":298.5,"ax":0.2138,"ay":0.0179,"px":[124,239],"r":25},"bd_cotieu1":{"k":"prop","w":142.3,"h":294.2,"ax":0.2857,"ay":0.0182,"px":[114,235],"r":25},"bd_chienky0":{"k":"prop","w":195.8,"h":290.0,"ax":0.623,"ay":0.0074,"px":[166,246],"r":20},"bd_chienky1":{"k":"prop","w":97.4,"h":287.8,"ax":0.2527,"ay":0.0074,"px":[83,245],"r":20},"bd_trongtran":{"k":"prop","w":209.7,"h":309.2,"ax":0.2806,"ay":0.0035,"px":[178,263],"r":70},"bd_chieng":{"k":"prop","w":317.8,"h":330.6,"ax":0.7542,"ay":0.0065,"px":[270,281],"r":60},"bd_trongnho":{"k":"prop","w":157.3,"h":180.8,"ax":0.4762,"ay":0.0118,"px":[142,163],"r":40},"bd_bep0":{"k":"prop","w":139.1,"h":161.6,"ax":0.2923,"ay":0.0331,"px":[125,145],"r":40},"bd_bep1":{"k":"prop","w":210.8,"h":126.3,"ax":0.1091,"ay":0.0254,"px":[190,114],"r":45},"bd_bep5":{"k":"prop","w":139.1,"h":149.8,"ax":0.3346,"ay":0.0071,"px":[125,135],"r":40},"bd_bep6":{"k":"prop","w":160.5,"h":149.8,"ax":0.7967,"ay":0.0357,"px":[144,135],"r":40},"bd_coc0":{"k":"prop","w":240.8,"h":140.2,"ax":0.5,"ay":0.15,"px":[217,126],"r":45},"bd_coc1":{"k":"prop","w":125.2,"h":177.6,"ax":0.5,"ay":0.12,"px":[113,160],"r":35},"bd_coc2":{"k":"prop","w":219.4,"h":184.0,"ax":0.5,"ay":0.15,"px":[197,166],"r":45},"bd_coc3":{"k":"prop","w":207.6,"h":184.0,"ax":0.5,"ay":0.15,"px":[187,166],"r":45},"bd_go0":{"k":"prop","w":471.9,"h":203.3,"ax":0.5,"ay":0.25,"px":[425,183],"r":60},"bd_go1":{"k":"prop","w":235.4,"h":115.6,"ax":0.5,"ay":0.25,"px":[212,104],"r":40},"bd_vet0":{"k":"bush","w":241.8,"h":267.5,"ax":0.4558,"ay":0.016,"px":[218,241]},"bd_vet1":{"k":"bush","w":171.2,"h":240.8,"ax":0.45,"ay":0.0089,"px":[154,217]},"bd_duoc0":{"k":"tree","w":830.3,"h":745.8,"ax":0.4304,"ay":0.0129,"px":[388,349],"r":40},"bd_duoc1":{"k":"tree","w":846.4,"h":784.3,"ax":0.4121,"ay":0.0205,"px":[396,367],"r":40},"bd_duoc2":{"k":"tree","w":834.6,"h":764.0,"ax":0.5013,"ay":0.0168,"px":[390,357],"r":40},"bd_duoc3":{"k":"tree","w":924.5,"h":721.2,"ax":0.4271,"ay":0.0341,"px":[432,337],"r":40},"bd_rong0":{"k":"tree","w":579.9,"h":494.3,"ax":0.4954,"ay":0.0563,"px":[306,261],"r":50},"bd_rong1":{"k":"tree","w":582.1,"h":585.3,"ax":0.4816,"ay":0.0658,"px":[307,308],"r":50},"bd_rong3":{"k":"tree","w":577.8,"h":554.3,"ax":0.4685,"ay":0.0907,"px":[305,292],"r":50},"bd_da1":{"k":"prop","w":151.9,"h":107.0,"ax":0.7535,"ay":0.28,"px":[152,107],"r":40},"bd_da5":{"k":"prop","w":123.1,"h":79.2,"ax":0.4087,"ay":0.0135,"px":[123,79],"r":35},"bd_cat1":{"k":"flat","w":164.8,"h":111.3,"ax":0.5162,"ay":0.5865,"px":[132,89],"fp":[[-29.4,12.2],[-11.2,31.4],[29.4,-12.2],[11.2,-31.4]]},"bd_cat7":{"k":"flat","w":184.0,"h":165.9,"ax":0.5494,"ay":0.5839,"px":[147,133],"fp":[[-66.9,-30.5],[-21.9,124.8],[66.9,30.5],[21.9,-124.8]]},"bd_gian1":{"k":"prop","w":416.2,"h":700.9,"ax":0.2159,"ay":0.0092,"px":[266,449],"r":110},"bd_gian2":{"k":"prop","w":444.1,"h":660.2,"ax":0.9277,"ay":0.0097,"px":[284,423],"r":110},"bd_nhachoi1":{"k":"prop","w":454.8,"h":674.1,"ax":0.0871,"ay":0.0175,"px":[300,445],"r":150},"bd_nhachoi2":{"k":"prop","w":505.0,"h":678.4,"ax":0.9153,"ay":0.0189,"px":[333,448],"r":160},"bd_nhabien":{"k":"prop","w":403.4,"h":587.4,"ax":0.9735,"ay":0.0036,"px":[282,411],"r":150},"bd_luoi0":{"k":"prop","w":391.6,"h":211.9,"ax":0.5,"ay":0.2,"px":[352,191],"r":50},"bd_luoi1":{"k":"prop","w":344.5,"h":222.6,"ax":0.5,"ay":0.2,"px":[310,200],"r":50},"bd_luoi3":{"k":"prop","w":377.7,"h":246.1,"ax":0.5,"ay":0.2,"px":[340,221],"r":50},"bd_denca0":{"k":"prop","w":275.0,"h":537.1,"ax":0.0778,"ay":0.006,"px":[220,430],"r":20},"bd_denca1":{"k":"prop","w":220.4,"h":474.0,"ax":0.5534,"ay":0.0135,"px":[176,379],"r":20},"bd_dencd":{"k":"prop","w":151.9,"h":252.5,"ax":0.2394,"ay":0.0254,"px":[129,215],"r":20}};
  const BD_ATLAS = {"bd_gian1":[0,0,0,266,449],"bd_nhachoi2":[0,268,0,333,448],"bd_nhachoi1":[0,603,0,300,445],"bd_denca0":[0,905,0,220,430],"bd_gian2":[0,1127,0,284,423],"bd_nhabien":[0,1413,0,282,411],"bd_denca1":[0,1697,0,176,379],"bd_duoc1":[0,0,451,396,367],"bd_duoc2":[0,398,451,390,357],"bd_duoc0":[0,790,451,388,349],"bd_duoc3":[0,1180,451,432,337],"bd_co1":[0,1875,0,137,322],"bd_co3":[0,1614,451,152,321],"bd_coden":[0,1768,451,112,314],"bd_rong1":[0,0,820,307,308],"bd_dinh0":[0,309,820,335,295],"bd_xuong0":[0,646,820,344,294],"bd_xuong1":[0,992,820,344,294],"bd_rong3":[0,1338,820,305,292],"bd_chieng":[0,1645,820,270,281],"bd_dinh1":[0,0,1130,335,275],"bd_huian1":[0,337,1130,497,265],"bd_huian0":[0,836,1130,473,264],"bd_trongtran":[0,1311,1130,178,263],"bd_rong0":[0,1491,1130,306,261],"bd_chienky0":[0,1799,1130,166,246],"bd_chienky1":[0,1882,451,83,245],"bd_vet0":[0,0,1407,218,241],"bd_cotieu0":[0,1917,820,124,239],"bd_lan1":[0,220,1407,281,237],"bd_lan0":[0,503,1407,298,236],"bd_cotieu1":[0,803,1407,114,235],"bd_luoi3":[0,919,1407,340,221],"bd_vet1":[0,1261,1407,154,217],"bd_kgo0":[0,1417,1407,310,215],"bd_dencd":[0,1729,1407,129,215],"bd_luoi1":[0,0,1650,310,200],"bd_kgo1":[0,312,1650,311,199],"bd_luoi0":[0,625,1650,352,191],"bd_go0":[0,979,1650,425,183],"bd_leu1":[0,1406,1650,243,170],"bd_leu0":[0,1651,1650,227,169],"bd_coc2":[0,0,1852,197,166],"bd_coc3":[0,199,1852,187,166],"bd_trongnho":[0,1860,1407,142,163],"bd_coc1":[0,1880,1650,113,160],"bd_bep0":[0,388,1852,125,145],"bd_bep5":[0,515,1852,125,135],"bd_bep6":[0,642,1852,144,135],"bd_cat7":[0,788,1852,147,133],"bd_coc0":[0,937,1852,217,126],"bd_bep1":[0,1156,1852,190,114],"bd_da1":[0,1348,1852,152,107],"bd_go1":[0,1502,1852,212,104],"bd_cat1":[0,1716,1852,132,89],"bd_da5":[0,1850,1852,123,79]};   // khóa: [trang, x, y, rộng, cao]
  async function bdAtlas() {
    const VL = HK.VL, img = await new Promise(res => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = VL.base + 'spr/bd_atlas0.webp'; });
    for (const k in BD_ATLAS) {
      const [p, x, y, w, h] = BD_ATLAS[k], path = 'spr/' + k + '.webp'; if (!img) { console.warn('Không tải được spr/bd_atlas0.webp'); delete HK.SP.man[k]; continue; }
      if (VL.tex[path] && VL.tex[path].image) continue;
      const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(img, x, y, w, h, 0, 0, w, h);
      const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; VL.tex[path] = t;
    }
  }

  // ======================= SÔNG, BIỂN, ĐẢO =======================
  const rz = x => 7400 + 0.10 * x + 320 * Math.sin(x / 2300 + 0.5) + 90 * Math.sin(x / 760 - 1.1);
  const hw = x => 430 + 80 * Math.sin(x / 1300 + 2) + 260 * sm(3000, 9000, x) + 1500 * Math.pow(sm(10200, 12800, x), 1.3);
  const bankN = x => rz(x) - hw(x), bankS = x => rz(x) + hw(x);
  const CO = [[-3000, 15800], [1000, 15000], [2500, 14300], [3800, 13650], [5000, 13200], [6200, 12850], [7000, 12650], [8000, 12550], [10000, 12250], [10800, 12300], [11600, 12450], [12400, 12750], [13400, 13150], [14600, 13800], [16000, 14600], [19000, 15800]];
  const coastX = z => { if (z <= CO[0][0]) return CO[0][1]; for (let i = 1; i < CO.length; i++) if (z <= CO[i][0]) { const [z0, x0] = CO[i - 1], [z1, x1] = CO[i], t = (z - z0) / (z1 - z0); return x0 + (x1 - x0) * t; } return CO[CO.length - 1][1]; };
  // đảo: Hòn Mây (Hắc Vân Hội), Hòn Cửa ngay cửa sông, núi đá vôi ngoài biển (ngoài vùng chơi chỉ để nhìn)
  const ISLES = [
    { id: 'hm', x: 13380, z: 11300, r: 620, ph: 1.2 },
    { id: 'hc', x: 13250, z: 7650, r: 240, ph: 0.4, tower: 1050 },
    { id: 't1', x: 14500, z: 5500, r: 300, ph: 2.1, tower: 1150 }, { id: 't2', x: 15250, z: 8100, r: 380, ph: 0.9, tower: 1400 }, { id: 't3', x: 14800, z: 12500, r: 280, ph: 3.3, tower: 950 },
    { id: 't4', x: 14050, z: 4100, r: 230, ph: 1.7, tower: 780 }, { id: 't5', x: 15700, z: 10600, r: 420, ph: 2.6, tower: 1500 }, { id: 't6', x: 14450, z: 9300, r: 200, ph: 0.3, tower: 640 }
  ];
  const FAR_T = [[16900, 6500, 480, 1650], [17300, 6950, 300, 1150], [17600, 11900, 520, 1700], [16300, 3300, 380, 1250], [18700, 8900, 640, 2000], [18300, 9500, 360, 1300], [14400, 14800, 300, 1000], [19900, 5000, 700, 2200], [20300, 12700, 760, 2300], [17100, 14700, 470, 1500], [15100, 1700, 360, 1150], [16200, 9800, 300, 1050], [21800, 8200, 900, 2600], [15500, 12950, 260, 900]];
  const isleR = (s, a) => s.r * (1 + 0.12 * Math.sin(3 * a + s.ph) + 0.07 * Math.sin(5 * a + 2 * s.ph) + 0.035 * Math.sin(9 * a + 3 * s.ph));
  const isleD = (s, x, z) => { const dx = x - s.x, dz = z - s.z; return hyp(dx, dz) - isleR(s, Math.atan2(dz, dx)); };
  const HM = ISLES[0];
  const inIsle = (s, x, z, pad) => isleD(s, x, z) < (pad || 0);
  // doi cát nối bờ nam với Hòn Mây (nổi lúc nước ròng)
  const BAR0 = { x: 12200, z: 11350 }, BAR1 = { x: 12960, z: 11310 }, BAR_W = 105;
  const barD = (x, z) => { const ax = BAR1.x - BAR0.x, az = BAR1.z - BAR0.z, t = HK.clamp(((x - BAR0.x) * ax + (z - BAR0.z) * az) / (ax * ax + az * az), 0, 1); return hyp(x - BAR0.x - ax * t, z - BAR0.z - az * t) - BAR_W; };
  const onBar = (x, z, pad) => barD(x, z) < (pad || 0);
  // cầu phao
  const BRX = 5600, BR_HW = 72;
  const brN = () => bankN(BRX) - 90, brS = () => bankS(BRX) + 90;
  const onBridge = (x, z, pad) => Math.abs(x - BRX) < BR_HW + (pad || 0) && z > brN() - (pad || 0) && z < brS() + (pad || 0);
  const WATER_Y = 2;
  const shoreN = (x, z) => 21 * HK.noise(x / 300 + 3.7, z / 300 - 1.9) + 7 * HK.noise(x / 95 - 8.1, z / 95 + 2.3);

  // ---- mặt nước: trường ướt (sông + biển − đảo) → lưới → khoảng cách tới bờ ----
  function wetRaw(x, z) {
    let w = hw(x) - Math.abs(z - rz(x)) + 26 * HK.noise(x / 380 + 2, z / 380 - 7);
    w = Math.max(w, x - coastX(z) + 160 * HK.noise(z / 700, 3.1) + 50 * HK.noise(x / 260, z / 260 + 9));
    if (w < -600) return w;
    for (const s of ISLES) { const dx = x - s.x, dz = z - s.z; if (dx * dx + dz * dz > s.r * s.r * 3) continue; w = Math.min(w, isleD(s, x, z)); }
    return w;
  }
  const GC = 32, GW = Math.ceil(W / GC) + 1, GH = Math.ceil(H / GC) + 1;
  let WG = null;
  function waterGrid() {
    const n = GW * GH, wet = new Uint8Array(n);
    for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) wet[j * GW + i] = wetRaw(i * GC, j * GC) > 0 ? 1 : 0;
    const dt = inside => {
      const d = new Float32Array(n), a = GC, b = GC * 1.4142; for (let k = 0; k < n; k++) d[k] = wet[k] === (inside ? 1 : 0) ? 1e9 : 0;
      for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) { const k = j * GW + i; let v = d[k]; if (!v) continue;
        if (i > 0) v = Math.min(v, d[k - 1] + a); if (j > 0) { v = Math.min(v, d[k - GW] + a); if (i > 0) v = Math.min(v, d[k - GW - 1] + b); if (i < GW - 1) v = Math.min(v, d[k - GW + 1] + b); } d[k] = v; }
      for (let j = GH - 1; j >= 0; j--) for (let i = GW - 1; i >= 0; i--) { const k = j * GW + i; let v = d[k]; if (!v) continue;
        if (i < GW - 1) v = Math.min(v, d[k + 1] + a); if (j < GH - 1) { v = Math.min(v, d[k + GW] + a); if (i < GW - 1) v = Math.min(v, d[k + GW + 1] + b); if (i > 0) v = Math.min(v, d[k + GW - 1] + b); } d[k] = v; }
      return d;
    };
    const dOut = dt(false), dIn = dt(true), G = new Float32Array(n);
    for (let k = 0; k < n; k++) G[k] = wet[k] ? -(Math.min(dIn[k], 4000) - GC / 2) : Math.min(dOut[k], 4000) - GC / 2;
    return G;
  }
  // khoảng cách tới bờ (dương = trên cạn). Ngoài khung: phía đông là biển, phía tây theo lòng sông
  const waterD = (x, z) => {
    if (!WG) WG = waterGrid();
    const u = x / GC, v = z / GC;
    if (u < 0 || v < 0 || u >= GW - 1 || v >= GH - 1) { if (x > W - 40) return -3000; const w = Math.max(hw(x) - Math.abs(z - rz(x)), x - coastX(z)); return w > 0 ? -w : 3000; }
    const i = u | 0, j = v | 0, tu = u - i, tv = v - j, k = j * GW + i;
    return (WG[k] * (1 - tu) + WG[k + 1] * tu) * (1 - tv) + (WG[k + GW] * (1 - tu) + WG[k + GW + 1] * tu) * tv;
  };
  const inWater = (x, z, pad) => waterD(x, z) < (pad || 0);

  // ======================= ĐỊA ĐIỂM =======================
  const VIL = { x: 2900, z: 9520, r: 620 };                              // Xóm Chài Cửa Sông
  const JETTY = { x: 3350, z: bankS(3350) };                             // bến thuyền xóm chài
  const BEN = { x: 3720, z: bankS(3720) + 330 };                         // chỗ lên bờ khi tới từ Dạ Trạch
  const SPAWN = { x: 3900, z: bankS(3900) + 480 };
  const MIEU = { x: 1850, z: 10750 };                                    // Miếu Thủy Thần
  const CAMP = { x: 7250, z: 9800, r: 820 };                             // Trại Ngô Quyền
  const HQT = { x: CAMP.x + 60, z: CAMP.z - 300 };                       // lều chỉ huy
  const DRUM5 = { x: CAMP.x - 90, z: CAMP.z + 210 };                     // trống đồng giữa trại (q53)
  const PLAT = { x: 9300, z: bankS(9300) + 380 };                        // Đài Chỉ Huy trông ra Bãi Cọc
  const WDRUM = { x: PLAT.x + 170, z: PLAT.z + 40 };                     // trống trận (q50)
  const OLDM = { x: 8420, z: bankS(8420) + 190 };                        // Ông Lão Đoán Con Nước
  const FOREST = { x: 4000, z: 3900, rx: 2700, rz: 1300 };               // Rừng Lim
  const inForest = (x, z, pad) => { const u = (x - FOREST.x) / (FOREST.rx + (pad || 0)), v = (z - FOREST.z) / (FOREST.rz + (pad || 0)); return u * u + v * v < 1; };
  const TIMBER = { x: 4950, z: 5650 };                                   // Bãi Đẵn Gỗ
  const FORGE = { x: 7300, z: 6620 };                                    // Xưởng Cọc
  const LANDN = { x: 7750, z: bankN(7750) };                             // Bến Cọc
  const LOOK = { x: 11000, z: 5250 };                                    // Đồi Vọng Hải
  const BEACONS = [[11000 + 380, 5250 + 120], [11000 - 1100, 5250 + 600], [11000 + 900, 5250 + 900]];   // đống lửa hiệu quanh Đồi Vọng Hải
  const SALT = [{ x0: 9300, z0: 11000, x1: 10300, z1: 11650 }, { x0: 10450, z0: 11050, x1: 11200, z1: 11650 }, { x0: 9400, z0: 11850, x1: 10500, z1: 12400 }];
  const FIELDS = [{ x0: 3800, z0: 11050, x1: 5000, z1: 11950 }, { x0: 5300, z0: 11350, x1: 6400, z1: 12250 }, { x0: 2400, z0: 11450, x1: 3400, z1: 12250 }];   // ruộng lúa bờ nam
  const inField = (x, z, pad) => FIELDS.some(f => x > f.x0 - (pad || 0) && x < f.x1 + (pad || 0) && z > f.z0 - (pad || 0) && z < f.z1 + (pad || 0));
  const inSalt = (x, z, pad) => SALT.some(f => x > f.x0 - (pad || 0) && x < f.x1 + (pad || 0) && z > f.z0 - (pad || 0) && z < f.z1 + (pad || 0));
  const DOTHAM = { x: BAR0.x - 170, z: BAR0.z + 150 };                   // Lính Do Thám đầu doi cát
  const COVE = { x: HM.x + 60, z: HM.z - 230 };                          // Hang Mây (trùm Hải Chủ)
  const BUOY = { x: 11880, z: bankS(11880) + 110 };                      // phao tiêu Hắc Vân cắm ven bãi
  const STK_X0 = 8750, STK_X1 = 10550;                                   // Bãi Cọc
  const MANG = [{ x0: 9900, x1: 12100, side: 1 }, { x0: 9000, x1: 12200, side: -1 }];   // rừng sú vẹt: bờ nam (1), bờ bắc (−1)
  const inMang = (x, z) => { for (const m of MANG) { if (x < m.x0 || x > m.x1) continue; const b = m.side > 0 ? bankS(x) : bankN(x), d = (z - b) * m.side; if (d > -40 && d < 380 + 120 * HK.noise(x / 500, m.side * 3)) return m.side; } return 0; };

  // ======================= ĐƯỜNG =======================
  const ROADS = [
    [[BEN.x, BEN.z], [4300, BEN.z + 120], [5100, bankS(5100) + 380], [BRX, brS() + 60]],                                         // bến → đầu cầu phao nam
    [[BRX, brS() + 60], [6200, bankS(6200) + 520], [CAMP.x - 900, CAMP.z - 120]],                                                 // cầu phao → cổng tây trại
    [[CAMP.x + 260, CAMP.z - 800], [8350, bankS(8350) + 470], [PLAT.x - 220, PLAT.z + 110]],                                      // trại → đài chỉ huy
    [[PLAT.x + 120, PLAT.z + 170], [10200, bankS(10200) + 700], [11250, 9900], [DOTHAM.x - 60, DOTHAM.z + 90]],                    // đài → bãi bồi → doi cát
    [[BRX, brN() - 60], [5350, 6050], [TIMBER.x + 250, TIMBER.z + 330]],                                                          // cầu phao bắc → bãi đẵn gỗ
    [[5350, 6050], [6400, 6150], [FORGE.x - 330, FORGE.z + 200]],                                                                  // → xưởng cọc
    [[FORGE.x + 260, FORGE.z + 300], [LANDN.x, LANDN.z - 150]],                                                                    // xưởng → bến cọc
    [[FORGE.x + 360, FORGE.z - 160], [8800, 5300], [10100, 5000], [LOOK.x - 240, LOOK.z + 260]],                                  // → đồi vọng hải
    [[VIL.x + 300, VIL.z - 380], [BEN.x - 120, BEN.z + 60]],                                                                      // làng → bến
    [[VIL.x - 260, VIL.z + 420], [MIEU.x + 240, MIEU.z + 300]],                                                                   // làng → miếu
    [[CAMP.x + 640, CAMP.z + 480], [8700, 10750], [SALT[0].x0 - 120, SALT[0].z0 + 300]],                                           // trại → ruộng muối
    [[VIL.x + 420, VIL.z + 420], [3600, 10700], [FIELDS[0].x0 + 300, FIELDS[0].z0 - 120], [FIELDS[1].x0 - 140, FIELDS[1].z0 + 200], [CAMP.x - 640, CAMP.z + 560]]   // làng → đồng lúa → trại
  ];
  const LANES = [
    [[JETTY.x + 40, JETTY.z + 60], [VIL.x + 300, VIL.z - 380]],
    [[CAMP.x - 900, CAMP.z - 120], [CAMP.x - 300, CAMP.z + 40], [DRUM5.x, DRUM5.z + 160], [CAMP.x + 640, CAMP.z + 480]],
    [[CAMP.x - 300, CAMP.z + 40], [HQT.x - 40, HQT.z + 300], [CAMP.x + 260, CAMP.z - 800]],
    [[OLDM.x, OLDM.z + 60], [8350, bankS(8350) + 470]],
    [[TIMBER.x - 300, TIMBER.z - 200], [TIMBER.x + 250, TIMBER.z + 330]],
    [[LOOK.x - 240, LOOK.z + 260], [LOOK.x + 80, LOOK.z - 40]],
    [[SALT[0].x1 + 60, SALT[0].z0 - 40], [SALT[1].x0 - 60, SALT[1].z1 + 80], [SALT[2].x1 + 80, SALT[2].z0 - 60]],
    [[BUOY.x - 260, BUOY.z + 160], [11250, 9900]],
    [[BAR1.x + 60, BAR1.z - 10], [HM.x - 140, HM.z + 80], [COVE.x - 40, COVE.z + 160]]
  ];
  const chaikin = KIT.chaikin, segIndex = KIT.segIndex;
  const segs0 = []; ROADS.forEach(r => { for (let i = 0; i < r.length - 1; i++) segs0.push([r[i][0], r[i][1], r[i + 1][0], r[i + 1][1]]); });
  for (let i = 0; i < ROADS.length; i++) ROADS[i] = chaikin(ROADS[i], 2);
  for (let i = 0; i < LANES.length; i++) if (LANES[i].length > 2) LANES[i] = chaikin(LANES[i], 2);
  const segs = [], lsegs = [];
  ROADS.forEach(r => { for (let i = 0; i < r.length - 1; i++) segs.push([r[i][0], r[i][1], r[i + 1][0], r[i + 1][1]]); });
  LANES.forEach(r => { for (let i = 0; i < r.length - 1; i++) lsegs.push([r[i][0], r[i][1], r[i + 1][0], r[i + 1][1]]); });
  const roadD = segIndex(segs), laneD = segIndex(lsegs);
  const pathD = (x, z) => Math.min(roadD(x, z), laneD(x, z) + 30, onBridge(x, z) ? 0 : 1e9);

  const TEX = KIT.TEX, tile = KIT.tile;
  const m4 = new THREE.Matrix4(), qq = new THREE.Quaternion(), sv = new THREE.Vector3(), pv = new THREE.Vector3(), ax = new THREE.Vector3(0, 1, 0), eu = new THREE.Euler();

  // ======================= THỦY TRIỀU =======================
  // chu kỳ 360 giây theo đồng hồ thật: 0–150 nước ròng, 150–180 nước lên dần, 180–330 nước lớn, 330–360 nước rút
  const TIDE = { P: 360, low: 1, ov: null, uTO: { value: 0 }, uLow: { value: 1 }, uFlow: { value: 0 }, phase: 0, state: 'low', left: 0, barHigh: null, cells: null };
  function tideNatural() {
    const t = (Date.now() / 1000) % TIDE.P;
    if (t < 150) return { low: 1, st: 'low', left: 150 - t, flow: 0.15 };
    if (t < 180) return { low: 1 - sm(150, 180, t), st: 'rise', left: 180 - t, flow: -1 };
    if (t < 330) return { low: 0, st: 'high', left: 330 - t, flow: -0.15 };
    return { low: sm(330, 360, t), st: 'fall', left: 360 - t, flow: 1 };
  }
  const TIDE_TO = 62;   // nước ròng: mép nước lùi (đv thế giới), nhân thêm ở vùng cửa sông
  const STAKE_TOP = 108;

  // ======================= NƯỚC (sông phù sa, cửa sông, biển) =======================
  const RIVX = 11500 * K, SEAX = 13600 * K;
  const WATER_GL = [
    'uniform sampler2D tWM; uniform float uWS, uTO, uLow;',
    'float wh(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }',
    'float wn0(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(wh(i), wh(i + vec2(1.0, 0.0)), f.x), mix(wh(i + vec2(0.0, 1.0)), wh(i + vec2(1.0, 1.0)), f.x), f.y); } float wn(vec2 p){ return 0.5 + (wn0(p) + wn0(mat2(0.8, -0.6, 0.6, 0.8) * p + 19.1) - 1.0) * 0.72; }',
    'float hkBar(vec2 p){ vec2 a = vec2(' + (BAR0.x * K).toFixed(1) + ', ' + (BAR0.z * K).toFixed(1) + '), b = vec2(' + (BAR1.x * K).toFixed(1) + ', ' + (BAR1.z * K).toFixed(1) + '), ab = b - a;',
    '  float t = clamp(dot(p - a, ab) / dot(ab, ab), 0.0, 1.0); return length(p - a - ab * t) - ' + (BAR_W * K).toFixed(1) + ' - 26.0 * (wn(p * 0.012) - 0.5); }',
    'float hkFlat(vec2 p){ return 1.0 + 2.6 * smoothstep(' + (9000 * K).toFixed(1) + ', ' + (12500 * K).toFixed(1) + ', p.x); }',
    'float hkWD0(vec2 p){ return texture2D(tWM, p * uWS).b * 480.0 - 120.0; }',
    'float hkWD(vec2 p){ float d = hkWD0(p) - uTO * hkFlat(p); return min(d, hkBar(p) + (1.0 - uLow) * 900.0); }',
    'float hkEdgeN(vec2 p){ return wn(p * 0.02) * 0.6 + wn(p * 0.07) * 0.4; }',
    'float hkWaterA(vec2 p){ float ds = hkWD(p) + (hkEdgeN(p) - 0.5) * 34.0; return smoothstep(-34.0, 26.0, ds) * smoothstep(-20.0, 70.0, ds); }'].join('\n');
  function waterMat(tWM) {
    return new THREE.ShaderMaterial({
      uniforms: Object.assign({ uT: U.uT, uNight: { value: 0 }, tWM: { value: tWM }, uWS: { value: 1 / (W * K) }, uTO: TIDE.uTO, uLow: TIDE.uLow, uFlow: TIDE.uFlow }, THREE.UniformsUtils.clone(THREE.UniformsLib.fog)), fog: true, depthWrite: false, side: THREE.DoubleSide,
      transparent: false, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      vertexShader: 'varying vec3 vW;\n#include <fog_pars_vertex>\nvoid main(){ vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;\n#include <fog_vertex>\n}',
      fragmentShader: ['uniform float uT, uNight, uFlow; varying vec3 vW;', '#include <fog_pars_fragment>', WATER_GL, HK.WFX,
        'float rh(vec2 q, float t){ return wn(q * 0.032 + vec2(t * 0.16, t * 0.05)) * 0.6 + wn(q * 0.085 - vec2(t * 0.1, t * 0.27)) * 0.4; }',
        'void main(){ float t = uT * 0.001; vec2 p = vW.xz;',
        '  float d = hkWD(p), en = hkEdgeN(p), ds = d + (en - 0.5) * 34.0;',
        '  float a = smoothstep(-34.0, 26.0, ds); if (a < 0.01) discard;',
        '  float isS = smoothstep(' + RIVX.toFixed(1) + ', ' + SEAX.toFixed(1) + ', p.x + (wn(p * 0.0007) - 0.5) * 1800.0);',   // 0 sông phù sa → 1 biển
        '  vec2 q = p - vec2(t * 46.0 * uFlow, 0.0) * (1.0 - isS) - vec2(t * 9.0, t * 6.0) * isS;',
        '  float h0 = rh(q, t), hx = rh(q + vec2(5.0, 0.0), t), hz = rh(q + vec2(0.0, 5.0), t);',
        '  float swl = sin(p.x * 0.006 - t * 0.9 + wn(p * 0.002) * 6.0) * isS;',
        '  vec3 N = normalize(vec3((h0 - hx) * 1.8 + swl * 0.08, 1.0, (h0 - hz) * 1.8)); vec3 V = normalize(cameraPosition - vW);',
        '  float fr = pow(1.0 - max(dot(N, V), 0.0), 2.0);',
        '  vec3 cS = mix(vec3(0.43, 0.40, 0.28), vec3(0.42, 0.47, 0.38), isS);',     // nông: bùn phù sa / cát biển
        '  vec3 cM = mix(vec3(0.30, 0.33, 0.25), vec3(0.18, 0.33, 0.33), isS);',
        '  vec3 cD = mix(vec3(0.19, 0.24, 0.20), vec3(0.07, 0.20, 0.24), isS);',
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
        '  c += vec3(0.03) * smoothstep(0.62, 0.92, wn(vec2((p.x - t * 60.0 * uFlow) * 0.006, p.y * 0.03))) * (1.0 - isS) * smoothstep(30.0, 120.0, d) * abs(uFlow);',   // vệt dòng chảy theo con nước
        '  c = mix(c, c * vec3(0.32, 0.4, 0.62), uNight);',
        '  { float hkA = a * mix(0.62, 0.96, smoothstep(0.0, 150.0, d)); c = hkClear(c, p, t, d, uNight, hkA); gl_FragColor = vec4(c, hkA); }', '#include <fog_fragment>', '}'].join('\n')
    });
  }

  // ======================= ĐỒI NÚI BAO QUANH =======================
  function height(x, z) {
    const d = hyp(x - MC, z - MC) - PLAY_R; if (d <= 0) return 0;
    const t = Math.min(1, d / 700);
    let h = t * t * 640 * (0.7 + 0.3 * (HK.noise(x / 300, z / 300) * 0.5 + 0.5)) + Math.max(0, d - 720) * 0.18 + HK.noise(x / 900, z / 900) * 90 * t;
    const wd = waterD(x, z); h *= sm(40, 1200, wd);   // không mọc đồi giữa sông, biển
    if (x > coastX(z) - 2500) h *= sm(0, 2500, coastX(z) - x);
    return h;
  }
  const heightK = (x, z) => onBridge(x, z) ? 12 : height(x, z);

  // ======================= 3D: GỘP HÌNH, VẬT LIỆU CẮT NƯỚC =======================
  const LIT = 0.56;   // mẫu 3D tự dựng nhận sáng như mẫu .glb (ánh sáng bản đồ rất mạnh)
  function mergeGeo(parts) {
    const P = [], N = [], C = [], UV = [];
    for (const { g, c } of parts) {
      const gg = g.index ? g.toNonIndexed() : g; gg.computeVertexNormals(); const p = gg.attributes.position, n = gg.attributes.normal, uv = gg.attributes.uv;
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); P.push(x, y, z); N.push(n.getX(i), n.getY(i), n.getZ(i)); const cc = typeof c === 'function' ? c(x, y, z) : c; C.push(cc[0] * LIT, cc[1] * LIT, cc[2] * LIT); UV.push(uv ? uv.getX(i) : 0, uv ? uv.getY(i) : 0); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2)); return g;
  }
  const CLIP = { uSurf: { value: (WATER_Y + 1.5) * K } };
  function clipMat(key, opts) {
    const m = new THREE.MeshLambertMaterial(Object.assign({ vertexColors: true }, opts || {}));
    m.onBeforeCompile = sh => {
      sh.uniforms.uSurf = CLIP.uSurf;
      sh.vertexShader = 'varying float vWY; varying float vLY;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvLY = position.y;\n#ifdef USE_INSTANCING\nvWY = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).y;\n#else\nvWY = (modelMatrix * vec4(transformed, 1.0)).y;\n#endif');
      sh.fragmentShader = 'uniform float uSurf; varying float vWY; varying float vLY;\n' + sh.fragmentShader.replace('void main() {', 'void main() {\nif (vWY < uSurf) discard;')
        .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= mix(0.58, 1.0, smoothstep(uSurf, uSurf + 24.0, vWY));' + (key === 'coc' ? '\ndiffuseColor.rgb *= mix(vec3(0.52, 0.6, 0.42), vec3(1.0), smoothstep(40.0, 92.0, vLY));' : ''));
    };
    m.customProgramCacheKey = () => 'bdclip_' + key;
    return m;
  }
  // vỏ thuyền: các mặt cắt dọc thân (mũi ở +x), đối xứng hai mạn
  function hullGeo(L, B, D, opt) {
    opt = opt || {}; const NS = 16, prof = [[0, -0.9], [0.45, -0.78], [0.85, -0.35], [1, 0], [1.03, 0.25]];
    const pos = [], col = [], uvs = [];
    const sec = i => { const u = i / NS * 2 - 1, hb = B / 2 * (u >= 0 ? (1 - 0.88 * Math.pow(u, 2.2)) : (1 - 0.55 * Math.pow(-u, 3))) + 0.6, sh = D * (0.35 * u * u + (u < 0 ? 0.25 * u * u : 0)) * (opt.flat ? 0.4 : 1);
      return prof.map(([k, y], j) => [u * L / 2, y * D * (j === 4 ? 1 : (1 - 0.45 * Math.pow(Math.abs(u), 3))) + (j === 4 ? sh : sh * 0.3 * j / 3), k * hb]); };
    const S = []; for (let i = 0; i <= NS; i++) S.push(sec(i));
    const cH = y => y < -D * 0.45 ? opt.c0 || [0.34, 0.3, 0.27] : y > D * 0.12 ? opt.c2 || [0.42, 0.34, 0.28] : opt.c1 || [0.95, 0.84, 0.72];
    const tri = (a, b, c) => { pos.push(...a, ...b, ...c); for (const v of [a, b, c]) { const cc = cH(v[1]); col.push(cc[0] * LIT, cc[1] * LIT, cc[2] * LIT); uvs.push(v[0] / 120, v[1] / (D * 0.32) + (v[2] > 0 ? 0 : 0.5)); } };
    for (const sd of [1, -1]) for (let i = 0; i < NS; i++) for (let j = 0; j < 4; j++) {
      const A = S[i][j], Bq = S[i + 1][j], C = S[i + 1][j + 1], Dq = S[i][j + 1], f = v => [v[0], v[1], v[2] * sd];
      if (sd > 0) { tri(f(A), f(Bq), f(C)); tri(f(A), f(C), f(Dq)); } else { tri(f(A), f(C), f(Bq)); tri(f(A), f(Dq), f(C)); }
    }
    const dk = opt.deck || [0.95, 0.88, 0.8];
    for (let i = 0; i < NS; i++) { const a = S[i][4], b = S[i + 1][4]; const P1 = [a[0], a[1] - 2, a[2] * 0.97], P2 = [b[0], b[1] - 2, b[2] * 0.97], P3 = [b[0], b[1] - 2, -b[2] * 0.97], P4 = [a[0], a[1] - 2, -a[2] * 0.97];
      pos.push(...P1, ...P3, ...P2, ...P1, ...P4, ...P3); for (let k = 0; k < 6; k++) col.push(dk[0] * LIT, dk[1] * LIT, dk[2] * LIT); for (const P of [P1, P3, P2, P1, P4, P3]) uvs.push(P[2] / 40, P[0] / 120); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); g.computeVertexNormals(); return g;
  }
  // ván gỗ thuyền: các dải ván dọc thân, mạch đen, đinh, vệt rêu
  const woodTex = (() => { let t = null; return () => { if (t) return t; const c = document.createElement('canvas'); c.width = 256; c.height = 256; const g = c.getContext('2d');
    g.fillStyle = '#b89a78'; g.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 32) { const v = 0.82 + Math.random() * 0.3; g.fillStyle = 'rgba(' + ((176 * v) | 0) + ',' + ((146 * v) | 0) + ',' + ((112 * v) | 0) + ',1)'; g.fillRect(0, y, 256, 30); g.fillStyle = 'rgba(30,20,12,0.85)'; g.fillRect(0, y + 30, 256, 2);
      for (let x = (Math.random() * 60) | 0; x < 256; x += 60 + Math.random() * 60) { g.fillRect(x, y, 2, 30); g.fillStyle = 'rgba(40,30,20,0.7)'; g.fillRect(x + 5, y + 6, 3, 3); g.fillRect(x + 5, y + 21, 3, 3); g.fillStyle = 'rgba(30,20,12,0.85)'; } }
    for (let i = 0; i < 500; i++) { g.fillStyle = 'rgba(' + (Math.random() < 0.5 ? '60,44,30' : '210,190,160') + ',' + (Math.random() * 0.12) + ')'; g.fillRect(Math.random() * 256, Math.random() * 256, 8 + Math.random() * 40, 1 + Math.random() * 2); }
    t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.encoding = THREE.sRGBEncoding; return t; }; })();
  // buồm cánh dơi (buồm có nẹp tre ngang)
  const sailTex = (() => { const cache = {}; return (c0, c1) => { const k = c0 + c1; if (cache[k]) return cache[k];
    const c = document.createElement('canvas'); c.width = 128; c.height = 192; const g = c.getContext('2d');
    g.save(); g.beginPath(); g.moveTo(14, 6); g.lineTo(116, 18); g.quadraticCurveTo(126, 100, 114, 186); g.lineTo(10, 188); g.quadraticCurveTo(4, 96, 14, 6); g.clip();
    const gr = g.createLinearGradient(0, 0, 128, 0); gr.addColorStop(0, c0); gr.addColorStop(0.55, c0); gr.addColorStop(1, '#2a1a10'); g.fillStyle = gr; g.fillRect(0, 0, 128, 192);
    for (let i = 0; i < 260; i++) { g.fillStyle = 'rgba(' + (Math.random() < 0.5 ? '0,0,0' : '255,230,200') + ',' + (Math.random() * 0.06) + ')'; g.fillRect(Math.random() * 128, Math.random() * 192, 1 + Math.random() * 3, 4 + Math.random() * 14); }
    for (let y = 26; y < 186; y += 23) { g.fillStyle = 'rgba(0,0,0,0.22)'; g.fillRect(0, y + 3, 128, 4); g.fillStyle = c1; g.fillRect(0, y, 128, 3); }
    g.restore(); g.strokeStyle = 'rgba(30,18,10,0.6)'; g.lineWidth = 2; g.beginPath(); g.moveTo(14, 6); g.lineTo(116, 18); g.quadraticCurveTo(126, 100, 114, 186); g.lineTo(10, 188); g.quadraticCurveTo(4, 96, 14, 6); g.stroke();
    const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; return cache[k] = t; }; })();
  function makeShip(L, B, D, o) {
    o = o || {}; const gr = new THREE.Group(), body = new THREE.Group(); gr.add(body);
    const hull = new THREE.Mesh(hullGeo(L, B, D, o), clipMat('ship', { map: woodTex() })); body.add(hull);
    const parts = [];
    if (o.cabin !== false) { const cw = L * 0.24, ch = D * 0.8, cd = B * 0.78, cx = -L * 0.3, cy = D * 0.55; const bx = new THREE.BoxGeometry(cw, ch, cd); bx.translate(cx, cy + ch / 2, 0); parts.push({ g: bx, c: [0.92, 0.8, 0.66] });
      const bx2 = new THREE.BoxGeometry(cw * 0.6, ch * 0.7, cd * 0.7); bx2.translate(cx - cw * 0.12, cy + ch + ch * 0.35, 0); parts.push({ g: bx2, c: [0.88, 0.76, 0.62] });
      for (const [w0, y0, d0] of [[cw * 1.25, cy + ch, cd * 1.18], [cw * 0.8, cy + ch * 1.7, cd * 0.86]]) { const rf = new THREE.CylinderGeometry(d0 * 0.6, d0 * 0.6, w0, 12, 1, false, 0, Math.PI); rf.rotateZ(Math.PI / 2); rf.rotateX(Math.PI / 2); rf.scale(1, 0.32, 1); rf.translate(cx, y0, 0); parts.push({ g: rf, c: o.roof || [0.42, 0.34, 0.28] }); }
      for (const sd of [-1, 1]) { const rl = new THREE.BoxGeometry(L * 0.62, D * 0.18, 2.5); rl.translate(L * 0.04, D * 0.45, sd * B * 0.47); parts.push({ g: rl, c: [0.8, 0.68, 0.54] }); } }
    const masts = o.masts || [[0.14, 3.0], [-0.1, 2.4]];
    for (const [mx, mh] of masts) { const m = new THREE.CylinderGeometry(3, 4.6, D * mh, 6); m.translate(L * mx, D * 0.4 + D * mh / 2, 0); parts.push({ g: m, c: [0.85, 0.74, 0.6] }); }
    if (parts.length) body.add(new THREE.Mesh(mergeGeo(parts), clipMat('shipb', { map: woodTex() })));
    const sails = [];
    if (o.sail !== false) for (const [mx, mh] of masts) {
      const sw = L * 0.36 * (mh / 3), shh = D * mh * 0.8, pl = new THREE.PlaneGeometry(sw, shh, 8, 6); pl.translate(-sw * 0.18, D * 0.55 + shh / 2 + D * mh * 0.16, 0);
      { const pp = pl.attributes.position; for (let k = 0; k < pp.count; k++) { const u = (pp.getX(k) + sw * 0.68) / sw, v = (pp.getY(k) - D * 0.55 - D * mh * 0.16) / shh; pp.setZ(k, Math.sin(Math.PI * HK.clamp(u, 0, 1)) * (0.6 + 0.4 * Math.sin(Math.PI * HK.clamp(v, 0, 1))) * sw * 0.12); } pl.computeVertexNormals(); }   // buồm căng gió
      const sm2 = new THREE.MeshLambertMaterial({ map: sailTex(o.sc0 || '#9a5a38', o.sc1 || '#d8c08a'), color: 0xb0aaa4, transparent: true, alphaTest: 0.35, side: THREE.DoubleSide });
      const s = new THREE.Mesh(pl, sm2); s.position.x = L * mx; body.add(s); sails.push(s);
    }
    if (o.flag) { const fg = new THREE.PlaneGeometry(30, 20); fg.translate(15, 0, 0); const f = new THREE.Mesh(fg, new THREE.MeshLambertMaterial({ color: new THREE.Color(o.flag).multiplyScalar(0.7), side: THREE.DoubleSide })); if (masts.length) f.position.set(L * masts[0][0], D * 0.4 + D * masts[0][1] + 6, 0); else f.position.set(-L * 0.42, D * 0.4 + 46, 0); body.add(f); gr.userData.flag = f; }
    gr.userData.body = body; gr.userData.sails = sails; gr.userData.L = L; gr.userData.D = D;
    return gr;
  }
  // người chèo (dáng ngồi đơn giản: thân, đầu, nón lá)
  function rowerGeo() {
    const parts = [];
    const b = new THREE.CylinderGeometry(6, 8, 26, 6); b.translate(0, 13, 0); parts.push({ g: b, c: [0.42, 0.3, 0.22] });
    const h = new THREE.SphereGeometry(5.5, 6, 5); h.translate(0, 31, 0); parts.push({ g: h, c: [0.62, 0.45, 0.32] });
    const n = new THREE.ConeGeometry(12, 9, 10); n.translate(0, 38, 0); parts.push({ g: n, c: [0.78, 0.68, 0.45] });
    const pd = new THREE.BoxGeometry(2, 2, 44); pd.rotateX(0.5); pd.translate(0, 12, 12); parts.push({ g: pd, c: [0.4, 0.3, 0.2] });
    return mergeGeo(parts);
  }
  function makeCanoe(o) {
    o = o || {}; const L = o.L || 170, B = o.B || 40, D = o.D || 17;
    const gr = makeShip(L, B, D, { cabin: false, sail: false, masts: [], flat: true, c1: [0.9, 0.78, 0.64], c2: [0.62, 0.52, 0.42], deck: [0.86, 0.76, 0.64], flag: o.flag });
    if (o.rowers) { const rg = rowerGeo(), rm = new THREE.MeshLambertMaterial({ vertexColors: true }); gr.userData.rowers = [];
      for (let i = 0; i < o.rowers; i++) { const r = new THREE.Mesh(rg, rm); r.position.set(L * (0.22 - i * 0.36), D * 0.2, 0); r.rotation.y = -Math.PI / 2; gr.userData.body.add(r); gr.userData.rowers.push(r); } }
    if (o.flag) gr.userData.flag.position.set(-L * 0.42, D * 0.4 + 46, 0);
    return gr;
  }
  // núi đá vôi: trụ đá dựng đứng, chân khoét vệt sóng, đỉnh tròn phủ cây
  function karstGeo(r, h, seed) {
    const RS = 40, HS = 20, g = new THREE.CylinderGeometry(1, 1, 1, RS, HS, false); const p = g.attributes.position, col = new Float32Array(p.count * 3);
    const n2 = (a, b) => HK.noise(a + seed * 7.1, b - seed * 3.3);
    const lx = n2(1.3, 2.7) * 0.3 * r, lz = n2(4.1, 0.6) * 0.3 * r;   // thân đá hơi nghiêng
    for (let i = 0; i < p.count; i++) {
      const x0 = p.getX(i), z0 = p.getZ(i), L = hyp(x0, z0), y = p.getY(i) + 0.5, cap = y > 0.999 && L < 0.999;
      const a = Math.atan2(z0, x0), ca = Math.cos(a), sa = Math.sin(a), yy = Math.min(y, 1);
      // bán kính theo góc giữ nguyên dọc thân (vách dựng đứng, khe dọc), chỉ đổi chậm theo chiều cao
      const ra = 1 + 0.24 * n2(ca * 1.2 + 3, sa * 1.2 - 2) + 0.08 * n2(ca * 3.6 + 9, sa * 3.6) + 0.035 * Math.sin(a * 11 + seed) + 0.06 * n2(ca * 1.5 + yy * 1.2, sa * 1.5 - yy);
      const prof = (1 - 0.16 * yy) * (1 + 0.07 * Math.sin(yy * 2.6 + seed));
      const notch = 1 - 0.2 * Math.exp(-Math.pow((yy * h - 26) / 15, 2));   // vệt sóng khoét chân đá
      const sh = yy > 0.84 ? Math.sqrt(Math.max(0.0001, 1 - Math.pow((yy - 0.84) / 0.16, 2))) : 1;   // vai đỉnh tròn
      let rr = ra * prof * notch * sh, hh = yy * h;
      if (cap) { rr = ra * prof * 0.02; hh = h; }
      p.setXYZ(i, ca * rr * r + lx * yy, hh, sa * rr * r + lz * yy);
      const streak = HK.clamp(0.45 + 1.1 * n2(a * 7 + 1, yy * 0.7), 0, 1);
      const veg = HK.clamp(sm(0.0, 0.32, n2(ca * 2.2 + 9 + yy * 1.4, sa * 2.2 + yy * 2.2)) * (yy > 0.12 ? 0.9 : 0) + sm(0.62, 0.85, yy) + (cap ? 1 : 0), 0, 1);
      let cr = 0.66 - streak * 0.3, cg = 0.64 - streak * 0.29, cb = 0.58 - streak * 0.26;
      cr = cr * (1 - veg) + 0.24 * veg; cg = cg * (1 - veg) + 0.36 * veg; cb = cb * (1 - veg) + 0.17 * veg;
      const wet = 1 - sm(14, 70, hh); cr *= 1 - wet * 0.45; cg *= 1 - wet * 0.42; cb *= 1 - wet * 0.36;
      col[i * 3] = cr * LIT; col[i * 3 + 1] = cg * LIT; col[i * 3 + 2] = cb * LIT;
    }
    g.translate(0, -18, 0); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals();
    return g;
  }
  function karstMat() {
    const m = new THREE.MeshLambertMaterial({ vertexColors: true });
    m.onBeforeCompile = sh => {
      sh.vertexShader = 'varying vec3 vKW;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvKW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
      sh.fragmentShader = 'varying vec3 vKW;\n' + KIT.NOISE_GLSL + '\n' + sh.fragmentShader.replace('#include <fog_fragment>', '#ifdef USE_FOG\n#ifdef FOG_EXP2\nfloat fogFactor = 1.0 - exp(- fogDensity * fogDensity * fogDepth * fogDepth);\n#else\nfloat fogFactor = smoothstep(fogNear, fogFar, fogDepth);\n#endif\ngl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor, fogFactor * 0.45);\n#endif').replace('#include <color_fragment>', '#include <color_fragment>\nfloat kn = hkV(vec2(vKW.x * 0.035 + vKW.z * 0.035, vKW.y * 0.0035)) * 0.6 + hkV(vKW.xz * 0.02 + vKW.y * 0.01) * 0.4;\ndiffuseColor.rgb *= 0.78 + 0.4 * kn;');
    };
    m.customProgramCacheKey = () => 'bdkarst3';
    return m;
  }

  // ======================= DỰNG =======================
  let LIFE = null, STK = null, FLEET = null, EVT = null, CANOES = [], BRIDGE_BOATS = [];
  async function build(WD) {
    const scene0 = HK.R.scene, root = new THREE.Group(), scene = root, low = HK.R.GFX.lv === 'thap', SP = HK.SP, T0 = performance.now();
    root.scale.setScalar(K); scene0.add(root);
    const wd = { blockFn: fn => WD.blockFn((x, z) => fn(x / K, z / K)), blockCircle: (x, z, r) => WD.blockCircle(x * K, z * K, r * K), blocked: (x, z) => WD.blocked(x * K, z * K) };
    const KX = o => Object.assign({}, o, { x: o.x * K, z: o.z * K });
    await SP.load(); SP.clear(); SP.pitch = HK.cam.pitch; WD.skipped = 0;
    if (HK.ML_ATLAS) { Object.assign(SP.man, HK.ML_ATLAS.SPR); await HK.ML_ATLAS.load(); }
    if (KIT.DT_SPR) { Object.assign(SP.man, KIT.DT_SPR); await KIT.dtAtlas(); }
    Object.assign(SP.man, BD_SPR); await bdAtlas();
    const V2 = HK.MAP_VL2 ? await HK.MAP_VL2.load() : null;
    if (V2 && V2.A) for (const k in HK.MAP_VL2.MAN.up) { const e = HK.MAP_VL2.MAN.up[k]; SP.man[k] = Object.assign({ k: e.k, w: e.w, h: e.h, ax: e.ax, ay: e.ay }, e.r ? { r: e.r } : {}); }
    const ASP = V2 && V2.B && HK.ASP ? HK.ASP : null; if (ASP) ASP.items = [];
    const has = k => !!SP.man[k];
    const LAU_K = ['lau1', 'lau2', 'lau_nuoc', 'ml_lau3', 'dt_lauv0', 'dt_lauv1', 'dt_lauv2', 'dt_laux0', 'dt_laux1'].concat(has('v2_lau0') ? ['v2_lau0', 'v2_lau1', 'v2_lnuoc0', 'v2_lnuoc1'] : []).filter(has);
    const VET = ['bd_vet0', 'bd_vet1', 'bd_vet0'].filter(has), DUOC = ['bd_duoc0', 'bd_duoc1', 'bd_duoc2', 'bd_duoc3'].filter(has);
    const ZONES = [
      { name: 'Đài Chỉ Huy', x: PLAT.x, z: PLAT.z, r: 380 }, { name: 'Bãi Cọc Bạch Đằng', x: (STK_X0 + STK_X1) / 2, z: rz(9650), r: 1000 },
      { name: 'Trại Ngô Quyền', x: CAMP.x, z: CAMP.z, r: CAMP.r + 280 }, { name: 'Cầu Phao', x: BRX, z: rz(BRX), r: 560 },
      { name: 'Xóm Chài Cửa Sông', x: VIL.x, z: VIL.z, r: VIL.r + 420 }, { name: 'Bến Thuyền Xóm Chài', x: JETTY.x + 200, z: JETTY.z + 150, r: 480 },
      { name: 'Miếu Thủy Thần', x: MIEU.x, z: MIEU.z, r: 520 }, { name: 'Rừng Lim', x: FOREST.x, z: FOREST.z, r: 2500 }, { name: 'Bãi Đẵn Gỗ', x: TIMBER.x, z: TIMBER.z, r: 560 },
      { name: 'Xưởng Cọc', x: FORGE.x, z: FORGE.z, r: 600 }, { name: 'Bến Cọc', x: LANDN.x, z: LANDN.z - 120, r: 420 }, { name: 'Đồi Vọng Hải', x: LOOK.x, z: LOOK.z, r: 900 },
      { name: 'Rừng Sú Vẹt', x: 11000, z: bankS(11000) + 200, r: 1300 }, { name: 'Rừng Sú Vẹt', x: 10600, z: bankN(10600) - 150, r: 1600 },
      { name: 'Ruộng Muối', x: 10400, z: 10900, r: 1100 }, { name: 'Doi Cát', x: (BAR0.x + BAR1.x) / 2, z: BAR0.z, r: 380 }, { name: 'Hang Mây', x: COVE.x, z: COVE.z, r: 300 },
      { name: 'Hòn Mây', x: HM.x, z: HM.z, r: HM.r + 160 }, { name: 'Cửa Biển Bạch Đằng', x: 13300, z: 8200, r: 1600 }, { name: 'Sông Bạch Đằng', x: 6500, z: rz(6500), r: 1600 },
      { name: 'Sông Bạch Đằng', x: 2000, z: rz(2000), r: 1500 }, { name: 'Đất Cửa Sông', x: MC, z: MC, r: 20000 }
    ];

    // ---- mặt nạ nền ----
    const MS = low ? 512 : 1024, ma = new Uint8ClampedArray(MS * MS * 4), mb = new Uint8ClampedArray(MS * MS * 4);
    const yards = [];
    const paint = () => {
      const YB = 1000, ybk = new Map();
      for (const y of yards) { const rx = y[2], rz2 = y[2] * 0.8; for (let bj = Math.floor((y[1] - rz2) / YB); bj <= Math.floor((y[1] + rz2) / YB); bj++) for (let bi = Math.floor((y[0] - rx) / YB); bi <= Math.floor((y[0] + rx) / YB); bi++) { const k = bj * 100 + bi; if (!ybk.has(k)) ybk.set(k, []); ybk.get(k).push(y); } }
      const FN = 256, FS = W / FN, FA = new Float32Array((FN + 1) * (FN + 1)), FB = new Float32Array((FN + 1) * (FN + 1)), FC = new Float32Array((FN + 1) * (FN + 1));
      for (let fj = 0; fj <= FN; fj++) for (let fi = 0; fi <= FN; fi++) { const fx = fi * FS, fz = fj * FS, k = fj * (FN + 1) + fi; FA[k] = HK.fbm(fx / 1500 + 4, fz / 1500 - 2, 3); FB[k] = HK.fbm(fx / 1100 + 13, fz / 1100 - 4, 3); FC[k] = HK.fbm(fx / 520 - 3, fz / 520 + 11, 2); }
      const fLerp = (F, x, z) => { const u = x / FS, v = z / FS, i0 = Math.min(FN - 1, u | 0), j0 = Math.min(FN - 1, v | 0), tu = u - i0, tv = v - j0, k = j0 * (FN + 1) + i0; return (F[k] * (1 - tu) + F[k + 1] * tu) * (1 - tv) + (F[k + FN + 1] * (1 - tu) + F[k + FN + 2] * tu) * tv; };
      for (let j = 0; j < MS; j++) for (let i = 0; i < MS; i++) {
        const x = (i + 0.5) / MS * W, z = (j + 0.5) / MS * H, p = (j * MS + i) * 4, rc = hyp(x - MC, z - MC);
        let dark = HK.smooth(0.0, 0.36, fLerp(FA, x, z));
        if (inForest(x, z, 250)) dark += 0.6;
        if (inMang(x, z)) dark += 0.45;
        if (rc > PLAY_R - 400) dark += 0.4;
        const fc = fLerp(FC, x, z); let dry = Math.max(HK.smooth(0.15, 0.45, fLerp(FB, x, z)) * 0.8, HK.smooth(0.3, 0.55, fc) * 0.6);
        let dirt = HK.smooth(0.5, 0.7, fc) * 0.3 * HK.smooth(PLAY_R, PLAY_R - 600, rc);
        for (const y of (ybk.get(Math.floor(z / YB) * 100 + Math.floor(x / YB)) || [])) { const ux = (x - y[0]) / y[2]; if (ux > 1 || ux < -1) continue; const uz = (z - y[1]) / (y[2] * 0.8); if (uz > 1 || uz < -1) continue; const d = hyp(ux, uz); if (d < 1) dirt = Math.max(dirt, HK.smooth(1, 0.45, d) * y[3]); }
        const dcp = hyp(x - CAMP.x, z - CAMP.z); if (dcp < CAMP.r) dirt = Math.max(dirt, 0.62 * HK.smooth(CAMP.r, CAMP.r - 360, dcp) * (0.75 + 0.25 * HK.noise(x / 240, z / 240)));
        const dpl = hyp(x - PLAT.x, z - PLAT.z); if (dpl < 380) dirt = Math.max(dirt, 0.7 * HK.smooth(380, 160, dpl));
        const dtb = hyp(x - TIMBER.x, z - TIMBER.z); if (dtb < 600) dirt = Math.max(dirt, 0.55 * HK.smooth(600, 220, dtb));
        const dfg = hyp(x - FORGE.x, z - FORGE.z); if (dfg < 560) dirt = Math.max(dirt, 0.7 * HK.smooth(560, 200, dfg));
        if (inIsle(HM, x, z, 40)) { dry = Math.max(dry, 0.5); dirt = Math.max(dirt, 0.3 + 0.2 * HK.noise(x / 200, z / 200)); }
        const rd = roadD(x, z), ld = laneD(x, z);
        const rw = 62 + 16 * HK.noise(x / 420 + 1.3, z / 420 - 7.1), lw = 36 + 9 * HK.noise(x / 300 - 4.2, z / 300 + 2.6);
        const rsR = rw - rd, rsL = lw - ld, rs = Math.max(rsR, rsL);
        let mud = !HK.DONGQUE && inField(x, z, 30) ? 0.9 : 0, wet = 0;
        let wdd = waterD(x, z); if (wdd < 320) wdd += shoreN(x, z);
        const flatK = 1 + 2.6 * HK.smooth(9000, 12500, x);   // bãi bồi cửa sông: bùn rộng hơn
        if (wdd < 340 * flatK) { wet = Math.max(wet, HK.smooth(340 * flatK, 0, wdd) * 0.72); mud = Math.max(mud, HK.smooth(240 * flatK, 0, wdd) * 0.8); }
        if (wdd < 0) { mud = 1; wet = 0.8; }   // lòng sông, bãi ngập: lộ bùn khi nước ròng
        if (onBar(x, z, 90)) { mud = Math.max(mud, 0.85 * HK.smooth(90, -40, barD(x, z))); dry = Math.max(dry, 0.35); }
        if (inSalt(x, z, 260)) { const sd = SALT.reduce((m, f) => Math.min(m, Math.max(f.x0 - x, x - f.x1, f.z0 - z, z - f.z1)), 1e9), sk = HK.DONGQUE ? HK.smooth(220 + 70 * HK.noise(x / 260, z / 260), -40, sd) : (sd < 60 ? 1 : 0); mud = Math.max(mud, 0.35 * sk); dry = Math.max(dry, 0.6 * sk); }
        if (x > coastX(z) - 700 && wdd > 0) { dry = Math.max(dry, 0.75 * HK.smooth(coastX(z) - 700, coastX(z) - 200, x)); dirt = Math.max(dirt, 0.25); }   // bờ biển: cát
        ma[p] = HK.clamp(dark, 0, 1) * 255; ma[p + 1] = HK.clamp(dry, 0, 1) * 255; ma[p + 2] = HK.clamp(dirt, 0, 1) * 255; ma[p + 3] = HK.clamp((rs + 60) / 180, 0, 1) * 255;
        mb[p] = mud * 255; mb[p + 1] = wet * 255; mb[p + 2] = HK.clamp((120 - waterD(x, z) * K) / 480, 0, 1) * 255; mb[p + 3] = HK.clamp((rsR - rsL + 25) / 30, 0, 1) * HK.smooth(-80, -20, rsR) * 255;
      }
    };
    HK.blurMask(ma, MS, W, [0, 1, 2], 110); HK.blurMask(mb, MS, W, [0, 1], 70);   // bản 391: mảng nền loang dần
    const maskA = new THREE.DataTexture(ma, MS, MS, THREE.RGBAFormat), maskB = new THREE.DataTexture(mb, MS, MS, THREE.RGBAFormat);
    for (const t of [maskA, maskB]) { t.magFilter = t.minFilter = THREE.LinearFilter; }
    const groundMat = KIT.groundMaterial(maskA, maskB, { k: W * K / 512 });
    const gpl = new THREE.PlaneGeometry(W, H); gpl.rotateX(-Math.PI / 2); gpl.translate(W / 2, 0, H / 2);
    const ground = new THREE.Mesh(gpl, groundMat); ground.receiveShadow = true; ground.renderOrder = -2; scene.add(ground); WD.ground = ground;
    const far = new THREE.Mesh(new THREE.PlaneGeometry(80000, 80000).rotateX(-Math.PI / 2).translate(MC, -6, MC), new THREE.MeshLambertMaterial({ color: 0x3e5a46, depthWrite: false }));
    far.renderOrder = -3; scene.add(far);
    {   // đồi bao quanh (tây, bắc, nam); phía đông là biển
      const g = new THREE.PlaneGeometry(32000, 32000, 210, 210); g.rotateX(-Math.PI / 2); g.translate(MC, 0, MC);
      const p = g.attributes.position, uv = g.attributes.uv, hs = new Float32Array(p.count);
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), h = height(x, z); hs[i] = h; p.setY(i, h); uv.setXY(i, x * K / 512, z * K / 512); }
      { const idx = g.index.array, keep = []; for (let t = 0; t < idx.length; t += 3) if (Math.max(hs[idx[t]], hs[idx[t + 1]], hs[idx[t + 2]]) > 3) keep.push(idx[t], idx[t + 1], idx[t + 2]); g.setIndex(keep); }
      g.computeVertexNormals();
      const n = g.attributes.normal, col = new Float32Array(p.count * 3);
      for (let i = 0; i < p.count; i++) { const y = p.getY(i), rock = Math.min(1, Math.max(0, (1 - n.getY(i)) * 3.4 + (y - 280) / 380)); col[i * 3] = 1 - rock * 0.24; col[i * 3 + 1] = 1 - rock * 0.36; col[i * 3 + 2] = 1 - rock * 0.3; }
      g.setAttribute('color', new THREE.BufferAttribute(col, 3));
      const mat = new THREE.MeshLambertMaterial({ map: tile(TEX[2]), vertexColors: true });
      mat.onBeforeCompile = sh => { sh.uniforms.tG = { value: tile(TEX[0]) }; sh.fragmentShader = 'uniform sampler2D tG;\n' + KIT.NOISE_GLSL + '\n' + sh.fragmentShader.replace('#include <map_fragment>', 'vec4 cK = mapTexelToLinear(hkT(map, vUv)); vec4 cG = mapTexelToLinear(hkT(tG, vUv * 1.1)); diffuseColor *= mix(cK, cG, smoothstep(0.3, 0.7, hkV(vUv * 0.5)) * 0.6);'); };
      mat.customProgramCacheKey = () => 'vlhill6';
      const hill = new THREE.Mesh(g, mat); hill.receiveShadow = true; HK.hillFade(hill); scene.add(hill);
    }

    // ======================= NƯỚC =======================
    const wm = waterMat(maskB); HK.on('night', k => wm.uniforms.uNight.value = k);
    { const g = new THREE.PlaneGeometry(52000, 56000); g.rotateX(-Math.PI / 2); g.translate(-3000 + 26000, WATER_Y, -20000 + 28000);
      const sea = new THREE.Mesh(g, wm); sea.renderOrder = -1.2; sea.frustumCulled = false; scene.add(sea); }
    wd.blockFn((x, z) => inWater(x, z, -30) && !onBridge(x, z, 0) && !onBar(x, z, 20));

    // ======================= RUỘNG MUỐI =======================
    {
      const saltMat = new THREE.ShaderMaterial({ uniforms: Object.assign({ uT: U.uT }, THREE.UniformsUtils.clone(THREE.UniformsLib.fog)), fog: true, transparent: true, depthWrite: false,
        vertexShader: 'varying vec3 vW;\n#include <fog_pars_vertex>\nvoid main(){ vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;\n#include <fog_vertex>\n}',
        fragmentShader: 'uniform float uT; varying vec3 vW;\n#include <fog_pars_fragment>\nfloat h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }\nvoid main(){ vec2 c = floor(vW.xz / 6.0); float s = h(c); float tw = step(0.985, s) * (0.5 + 0.5 * sin(uT * 0.004 + s * 60.0)); float w = 0.5 + 0.5 * sin(vW.x * 0.01 + vW.z * 0.013); vec3 col = mix(vec3(0.70, 0.72, 0.70), vec3(0.86, 0.87, 0.84), w * 0.6 + s * 0.2) + tw * 0.25; gl_FragColor = vec4(col, 0.86);\n#include <fog_fragment>\n}' });
      const bund = [], piles = [];
      for (const f of SALT) {
        const nx = Math.max(1, Math.round((f.x1 - f.x0) / 260)), nz = Math.max(1, Math.round((f.z1 - f.z0) / 200));
        const pl = new THREE.Mesh(new THREE.PlaneGeometry(f.x1 - f.x0, f.z1 - f.z0), saltMat); pl.rotation.x = -Math.PI / 2; pl.position.set((f.x0 + f.x1) / 2, 1, (f.z0 + f.z1) / 2); pl.renderOrder = -1; scene.add(pl);
        for (let i = 0; i <= nx; i++) bund.push([f.x0 + i * (f.x1 - f.x0) / nx, (f.z0 + f.z1) / 2, 22, f.z1 - f.z0]);
        for (let j = 0; j <= nz; j++) bund.push([(f.x0 + f.x1) / 2, f.z0 + j * (f.z1 - f.z0) / nz, f.x1 - f.x0, 22]);
        for (let i = 0; i < 5; i++) piles.push([sr(f.x0 + 40, f.x1 - 40), sr(f.z0 + 40, f.z1 - 40), sr(0.8, 1.3)]);
      }
      const bm = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial({ map: tile(TEX[4]), color: 0xb8a888 }), bund.length);
      bund.forEach(([x, z, w, d], i) => { m4.makeScale(w, 12, d); m4.setPosition(x, 6, z); bm.setMatrixAt(i, m4); }); bm.receiveShadow = true; scene.add(bm);
      const pm = new THREE.InstancedMesh(new THREE.ConeGeometry(26, 30, 9), new THREE.MeshLambertMaterial({ color: 0x9a9a94 }), piles.length);
      piles.forEach(([x, z, s], i) => { m4.compose(pv.set(x, 14 * s, z), qq.identity(), sv.set(s, s, s)); pm.setMatrixAt(i, m4); }); scene.add(pm);
      for (const f of SALT) wd.blockFn((x, z) => false);   // đi được trên bờ ruộng muối
    }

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
    const ADJ = { cho_co: 1.35, den_long: 1.2, cho_den: 1.15, rao_tre: 0.92, rao_go: 0.92, bu_nhin: 0.85, thuyen_chai: 0.8, thuyen_mai: 0.8, mai_tranh: 1.05 };
    const adj = k => ADJ[k] || ADJK[(SP.man[k] || {}).k] || 1;
    const ITEMS = [];
    const A = (k, x, z, o) => { o = o || {}; if (!has(k)) return null; const o2 = Object.assign({}, o, { s: (o.s || 1) * adj(k) * K }); if (o.y) o2.y = o.y * K; const it = SP.add(k, x * K, z * K, o2); if (!it) return null; const d = { key: k, x, z, s: it.s / K, flip: it.flip, e: it.e, o }; ITEMS.push(d); return d; };
    const footK = (k, x, z, s, flip, sh) => SP.foot(k, x, z, (s || 1) * adj(k), flip, sh);
    const foot = it => it && it.e.fp ? SP.foot(it.key, it.x, it.z, it.s, it.flip, 1) : null;
    const houses = [];
    const house = (k, x, z, o) => { const it = A(k, x, z, o); if (!it) return null; const Pf = foot(it); houses.push({ it, P: Pf }); if (Pf) { const cx = (Pf[0][0] + Pf[2][0]) / 2, cz = (Pf[0][1] + Pf[2][1]) / 2, rr = Math.max(Math.abs(Pf[2][0] - Pf[0][0]), 300) * 0.75; yards.push([cx, cz + 90, rr, (o && o.dirt) || 0.7]); } return it; };
    const fits = (k, x, z, s, flip, pad) => {
      const Pf = footK(k, x, z, s, flip, 1.12); if (!Pf) return !wd.blocked(x, z) && !inWater(x, z, 90) && pathD(x, z) > (pad || 70);
      const pts = [...Pf, [(Pf[0][0] + Pf[1][0]) / 2, (Pf[0][1] + Pf[1][1]) / 2], [(Pf[1][0] + Pf[2][0]) / 2, (Pf[1][1] + Pf[2][1]) / 2], [(Pf[2][0] + Pf[3][0]) / 2, (Pf[2][1] + Pf[3][1]) / 2], [(Pf[3][0] + Pf[0][0]) / 2, (Pf[3][1] + Pf[0][1]) / 2], [x, z]];
      return pts.every(([px, pz]) => !wd.blocked(px, pz) && pathD(px, pz) > (pad || 70) && !inWater(px, pz, 90) && !inSalt(px, pz, 40) && !inField(px, pz, 40) && hyp(px - MC, pz - MC) < PLAY_R - 250);
    };
    const tryHouse = (k, x, z, o) => { o = o || {}; const s = o.s || 1; if (!fits(k, x, z, s, !!o.flip, o.pad)) return null; return house(k, x, z, o); };
    const near = (k, x, z, rad, o, n) => { for (let t = 0; t < (n || 16); t++) { const a = sr(0, TAU), d = t ? sr(0, rad) : 0, it = tryHouse(k, x + Math.cos(a) * d, z + Math.sin(a) * d * 0.8, o); if (it) return it; } WD.skipped++; return null; };
    const okP = (x, z, rd) => !wd.blocked(x, z) && pathD(x, z) > (rd || 80) && !inWater(x, z, 70) && !inField(x, z, 30) && hyp(x - MC, z - MC) < PLAY_R - 200;
    const put = (k, x, z, o) => { if (!okP(x, z, o && o.rd)) { WD.skipped++; return null; } return A(k, x, z, o); };
    const HS = { nt_dan1: 0.95, nt_dan2: 0.95, nha_san: 0.78, leu_tranh: 0.95, leu_go: 0.9, mai_tranh: 1 };
    const SL = 0.55;
    const fenceLine = (x0, z0, x1, z1, k, gapAt) => { const L = Math.abs(x1 - x0), n = Math.max(1, Math.round(L / 92)); for (let i = 0; i < n; i++) { if (gapAt != null && Math.abs(i - gapAt) < 1) continue; const t = (i + 0.5) / n; put(k || 'rao_tre', x0 + (x1 - x0) * t, z0 + (z1 - z0) * t, { s: 0.85, flip: (z1 - z0) * (x1 - x0) > 0, rd: 40, block: false }); } };
    const free0 = (x, z) => !houses.some(h => h.P && SP.inPoly(h.P, x, z));

    // --- Xóm Chài Cửa Sông: nhà tranh ven biển, chòi chân cao, giàn phơi cá, lưới căng, đèn giỏ cá ---
    A('ml_cauca1', JETTY.x, JETTY.z - 30, { s: 0.72, block: false });
    A('bd_huian0', JETTY.x + 90, JETTY.z - 230, { block: false, s: 0.75 }); A('thuyen_chai', JETTY.x - 300, JETTY.z - 120, { block: false, flip: true });
    A('dt_nan1', JETTY.x + 520, bankS(JETTY.x + 520) - 90, { block: false, s: 0.78 }); A('dt_mui0', JETTY.x - 700, bankS(JETTY.x - 700) - 150, { block: false, s: 0.78, flip: true });
    // bản 93 — VẼ LẠI XÓM CHÀI: camera nhìn từ phía nam nên mọi vật cao đứng phía nam NPC đều che NPC.
    // Chừa một SÂN BẾN trống từ bến thuyền xuống giữa xóm (x 2600–4250, z bến → VIL.z + 250): trong sân chỉ có đồ thấp
    // (giếng, chum, thúng, lưới phơi thấp); nhà tranh dựng ở hai cánh tây / đông và một dãy xa phía nam; giàn phơi, đèn giỏ cá
    // (cao) đứng ở mép sân. Bỏ hai ảnh mái rời bd_nhachoi1/2 (chỉ là tấm mái, cắt thiếu thân nhà, phóng to trông như lỗi).
    yards.push([VIL.x + 300, VIL.z - 380, 900, 0.62]); yards.push([JETTY.x + 140, JETTY.z + 220, 420, 0.55]);
    { const vh = [], HOUSES = [
        ['bd_nhabien', 1980, 9050, 0.92, false], ['nha_san', 2080, 9620, 0.78, false], ['nt_dan1', 2240, 10180, 0.95, false],
        ['bd_nhabien', 4720, 9150, 0.92, true], ['nt_dan2', 4800, 9760, 0.95, true],
        ['leu_tranh', 2750, 10650, 0.95, false], ['mai_tranh', 3420, 10720, 0.9, true], ['bd_nhabien', 4150, 10600, 0.85, true]];
      for (const [k, x, z, sc, fl] of HOUSES) { const it = near(k, x, z, 160, { s: sc, flip: fl, pad: 70, dirt: 0.68 }, 18); if (it) vh.push(it); }
      // sân bến: đồ thấp
      put('gieng_da', VIL.x + 120, VIL.z - 260, { s: 0.95, rd: 50 }); put('chum_nuoc', VIL.x + 260, VIL.z - 140, { rd: 40, s: 0.85 });
      put('ro_tre', VIL.x + 560, VIL.z - 120, { rd: 40, s: 0.8 }); put('thung_chai', VIL.x + 700, VIL.z - 40, { rd: 30 }); put('luoi_ca', VIL.x - 160, VIL.z - 40, { rd: 40 });
      // mép sân (cao): lưới phơi, giàn phơi cá, đèn giỏ cá — ở hai cánh, không đứng trước NPC
      put('bd_luoi0', 2560, 9300, { rd: 40 }); put('bd_luoi1', 4330, 9420, { rd: 40, flip: true }); near('bd_gian1', 4780, 10650, 160, { s: 0.85, pad: 60, dirt: 0.6 }, 18);   // bản 94: giàn phơi nay đủ hai nửa (to gấp đôi) -> dời ra góc đông nam còn trống (không có nhà đứng trước che, không chen giữa nhà sàn và nhà tranh)
      for (const [x, z] of [[2520, 8920], [4380, 8980], [2600, 10350], [4300, 10300]]) put(pick(['bd_denca0', 'bd_denca1', 'den_tranh']), x, z, { rd: 40, s: 0.85 });
      for (const [x, z] of [[JETTY.x - 560, JETTY.z + 260], [JETTY.x + 980, JETTY.z + 300], [JETTY.x - 820, JETTY.z + 420]]) put(pick(['bd_luoi3', 'bd_luoi0', 'bd_gian2']), x, z, { rd: 40, s: 0.85, flip: R() < 0.5 });
      WD.vilHouses = vh.length; }
    // --- Miếu Thủy Thần ---
    house('nha_tu_nho', MIEU.x, MIEU.z, { s: 0.5, dirt: 0.85 }); yards.push([MIEU.x, MIEU.z + 420, 420, 0.75]);
    put('den_da', MIEU.x - 330, MIEU.z + 380, { rd: 40 }); put('den_da', MIEU.x + 360, MIEU.z + 380, { rd: 40, flip: true }); put('cay_neu', MIEU.x - 120, MIEU.z + 560, { rd: 40, s: 1.05 });
    put('hac_dong', MIEU.x - 200, MIEU.z + 280, { rd: 30 }); put('hac_dong', MIEU.x + 220, MIEU.z + 280, { rd: 30, flip: true });

    // --- Cầu phao: đầu cầu hai bờ ---
    for (const zz of [brN() - 40, brS() + 40]) { put('bd_chienky0', BRX - 120, zz, { rd: 20, s: 0.9 }); put('bd_chienky1', BRX + 120, zz, { rd: 20, s: 0.9, flip: true }); }
    put('bd_dinh1', BRX + 360, brS() + 300, { rd: 60, s: 0.75 });   // quán nước đầu cầu (Bà Hàng Nước)
    put('chum_nuoc', BRX + 220, brS() + 360, { rd: 30, s: 0.8 }); put('cho_chum', BRX + 470, brS() + 420, { rd: 30, s: 0.8 });

    // --- Trại Ngô Quyền ---
    house('doanh_trai', HQT.x, HQT.z, { s: 0.36, dirt: 0.85 });
    A('lat_da', DRUM5.x, DRUM5.z + 10, { s: 0.9, block: false }); A('trong_dong', DRUM5.x, DRUM5.z, { s: 1.0 }); yards.push([DRUM5.x, DRUM5.z, 300, 0.85]);
    house('cot_co', DRUM5.x + 380, DRUM5.z - 120, { s: 0.4, dirt: 0.7 });
    const CAMP_TORCH = [];
    for (const [a, r, k] of [[-2.7, 660, 'bd_leu0'], [-2.25, 700, 'bd_leu1'], [2.55, 640, 'bd_lan0'], [2.05, 690, 'bd_leu0'], [1.55, 650, 'bd_dinh0'], [1.05, 690, 'bd_leu1'], [0.55, 640, 'bd_leu0'], [0.1, 680, 'bd_lan1'], [-0.45, 660, 'bd_leu1'], [-3.1, 620, 'bd_leu0']]) {
      const it = near(k, CAMP.x + Math.cos(a) * r, CAMP.z + Math.sin(a) * r * 0.85, 90, { s: 0.85, flip: Math.cos(a) > 0, pad: 55, dirt: 0.62 });
      if (it) CAMP_TORCH.push([it.x + 110 * (it.flip ? -1 : 1), it.z + 120]); }
    { const KT = { x: CAMP.x + 430, z: CAMP.z + 260 }; put('bd_bep0', KT.x, KT.z, { rd: 40 }); put('bd_bep5', KT.x + 170, KT.z - 50, { rd: 40 }); put('bd_bep1', KT.x - 160, KT.z + 70, { rd: 40 }); put('ml_cui', KT.x + 150, KT.z + 160, { rd: 40 }); put('ml_bao1', KT.x - 80, KT.z - 150, { rd: 40 }); put('chum_nuoc', KT.x + 260, KT.z + 90, { rd: 30, s: 0.85 }); }
    for (const [dx, dz, k, fl] of [[-260, 260, 'gia_vk'], [330, -160, 'gia_vk', 1], [-460, -120, 'ml_hopten'], [420, 80, 'ml_hopten', 1], [-140, 480, 'hinh_nom'], [80, 520, 'bia_tap'], [260, 470, 'hinh_nom', 1]]) put(k, CAMP.x + dx, CAMP.z + dz, { rd: 40, flip: !!fl });
    for (const [dx, dz, k] of [[-560, -420, 'bd_co1'], [560, -440, 'bd_co3'], [-720, 120, 'bd_co3'], [700, 160, 'bd_co1'], [-220, -620, 'bd_cotieu0'], [260, -640, 'bd_cotieu1']]) put(k, CAMP.x + dx, CAMP.z + dz, { rd: 40, s: 0.9 });
    // rào cọc nhọn quanh trại (hở cổng tây, cổng bắc, cổng đông nam)
    for (let a = 0, i = 0; a < TAU; a += 0.14, i++) { const x = CAMP.x + Math.cos(a) * (CAMP.r + 60), z = CAMP.z + Math.sin(a) * (CAMP.r + 60) * 0.88; if (pathD(x, z) < 160 || inWater(x, z, 60)) continue; put(i % 3 ? 'ml_raogo' : 'bd_coc0', x, z, { rd: 30, s: 0.85, flip: -Math.sin(a) * Math.cos(a) < 0 }); }
    // --- Đài Chỉ Huy: chòi cao, trống trận, giá chiêng, cờ ---
    near('nt_thapcanh', PLAT.x - 120, PLAT.z - 120, 40, { s: 0.55, pad: 40, dirt: 0.7 });
    A('bd_trongtran', WDRUM.x, WDRUM.z, { s: 0.95 }); A('bd_chieng', PLAT.x - 330, PLAT.z + 60, { s: 0.85 });
    for (const [dx, dz, k] of [[300, -160, 'bd_co1'], [-430, -140, 'bd_co3'], [140, -260, 'bd_chienky0'], [-180, 220, 'bd_chienky1']]) A(k, PLAT.x + dx, PLAT.z + dz, { s: 0.9 });
    put('gia_vk', PLAT.x + 330, PLAT.z + 160, { rd: 30 }); put('ml_hopten', PLAT.x - 300, PLAT.z + 230, { rd: 30 });
    // bờ sông dưới đài: thuyền nhẹ của ta neo sẵn
    for (const [x, fl] of [[8800, false], [9100, true], [9600, false]]) { const z = bankS(x) - 130; CANOES.push({ x, z, fl }); }
    // Ông Lão Đoán Con Nước: cột đo nước, lều nhỏ
    put('leu_tranh', OLDM.x - 260, OLDM.z + 140, { rd: 50, s: 0.6 }); put('bd_luoi3', OLDM.x + 240, OLDM.z + 80, { rd: 30, s: 0.8 });

    // --- Bãi Đẵn Gỗ ---
    yards.push([TIMBER.x, TIMBER.z, 420, 0.6]);
    near('bd_kgo0', TIMBER.x - 250, TIMBER.z - 230, 60, { s: 0.9, pad: 50, dirt: 0.6 }); near('bd_kgo1', TIMBER.x + 300, TIMBER.z - 180, 60, { s: 0.9, pad: 50, dirt: 0.6, flip: true });
    for (const [dx, dz, k, s] of [[-80, 120, 'bd_go0', 0.9], [260, 200, 'dt_gomuc', 0.7], [-330, 140, 'dt_gomuc', 0.65], [120, -60, 'ml_goc', 1], [380, 40, 'ml_cui', 1], [-200, -40, 'bd_go1', 1], [60, 300, 'xe_day', 0.9]]) put(k, TIMBER.x + dx, TIMBER.z + dz, { rd: 40, s, flip: R() < 0.5 });
    for (let i = 0; i < 9; i++) { const a = sr(0, TAU), r = sr(500, 900); put('ml_goc', TIMBER.x + Math.cos(a) * r, TIMBER.z + Math.sin(a) * r * 0.8, { rd: 50, s: sr(0.8, 1.05) }); }   // gốc cây vừa đẵn
    // --- Xưởng Cọc: lán gỗ, lò rèn, đống cọc vạt nhọn ---
    yards.push([FORGE.x, FORGE.z, 440, 0.72]);
    near('bd_xuong0', FORGE.x - 120, FORGE.z - 200, 50, { s: 0.95, pad: 50, dirt: 0.72 }); near('nt_loren', FORGE.x + 330, FORGE.z + 60, 50, { s: 0.7, pad: 40, dirt: 0.75 });
    for (const [dx, dz, k] of [[-330, 180, 'bd_coc2'], [-120, 260, 'bd_coc3'], [100, 220, 'bd_coc2'], [-420, -40, 'bd_coc1'], [300, 330, 'bd_go0'], [480, -150, 'ml_cui'], [-520, 260, 'bd_coc3'], [180, 420, 'bd_coc0']]) put(k, FORGE.x + dx, FORGE.z + dz, { rd: 40, flip: R() < 0.5 });
    put('chum_nuoc', FORGE.x + 520, FORGE.z + 130, { rd: 30, s: 0.85 }); put('gia_vk', FORGE.x + 200, FORGE.z - 260, { rd: 30 });
    // --- Bến Cọc: cầu tàu, bè cọc chờ chở ra sông ---
    A('ml_cauca2', LANDN.x, LANDN.z + 20, { s: 0.6, block: false, flip: true }); A('dt_nan2', LANDN.x + 300, LANDN.z + 160, { block: false, s: 0.8 });
    put('bd_coc2', LANDN.x - 260, LANDN.z - 140, { rd: 30 }); put('bd_coc3', LANDN.x + 210, LANDN.z - 180, { rd: 30, flip: true }); put('bd_go0', LANDN.x - 60, LANDN.z - 240, { rd: 30, s: 0.8 });
    // --- Đồi Vọng Hải: chòi canh, đống lửa hiệu ---
    near('nt_thapcanh', LOOK.x, LOOK.z, 60, { s: 0.55, pad: 40, dirt: 0.5 }); yards.push([LOOK.x, LOOK.z + 100, 300, 0.5]);
    for (const [x, z] of BEACONS) put('ml_cui', x, z, { rd: 30 });
    // --- Hòn Mây: lều của bọn dẫn đường, cờ đen, thuyền ---
    { const T = { x: HM.x - 180, z: HM.z + 160 }; near('leu_tranh', T.x, T.z, 80, { s: 0.75, pad: 50, dirt: 0.5 }); put('bd_coden', HM.x + 140, HM.z + 120, { rd: 30, s: 0.9 }); put('bd_coden', COVE.x - 260, COVE.z + 80, { rd: 30, s: 0.85 });
      put('bep_lua', T.x + 230, T.z + 150, { rd: 30 }); put('ml_vukhi2', HM.x + 40, HM.z + 260, { rd: 30, block: false }); put('ml_bao2', T.x - 120, T.z + 220, { rd: 30 }); put('bd_da1', HM.x - 420, HM.z + 280, { rd: 30 }); put('bd_da5', HM.x + 380, HM.z + 300, { rd: 30 }); }
    // --- phao tiêu Hắc Vân (q45) ---
    A('bd_chienky1', BUOY.x + 40, BUOY.z - 10, { s: 0.7, block: false });

    // ======================= ĐỒ ĐẠC QUANH NHÀ =======================
    const NOGROW = ITEMS.filter(it => (it.e.k === 'build' || it.e.k === 'flat') && it.e.fp).map(it => SP.foot(it.key, it.x, it.z, it.s, it.flip, 1.15));
    const free = (x, z) => !NOGROW.some(Pf => SP.inPoly(Pf, x, z));
    const okProp = (x, z, rd) => free(x, z) && !wd.blocked(x, z) && pathD(x, z) > (rd || 110) && !inWater(x, z, 120) && !inSalt(x, z, 40) && !inField(x, z, 40);
    const prop = (k, x, z, o) => { if (!okProp(x, z, o && o.rd)) return false; A(k, x, z, Object.assign({ flip: R() < 0.5 }, o)); return true; };
    const YARDP = ['dong_rom', 'cui', 'chum_nuoc', 'ro_tre', 'thung_chai', 'goc_cay', 'xo_nuoc', 'ml_cui', 'ml_ro', 'bd_luoi1'];
    for (const h of houses) {
      const Pf = h.P; if (!Pf || !['bd_nhabien', 'nha_san', 'mai_tranh', 'nt_dan1', 'leu_tranh'].includes(h.it.key)) continue;
      const cx = Pf.reduce((a, p) => a + p[0], 0) / 4, cz = Pf.reduce((a, p) => a + p[1], 0) / 4;
      for (let i = 0; i < 2; i++) { const a = sr(0, TAU), r = sr(260, 340); prop(pick(YARDP), cx + Math.cos(a) * r, cz + Math.sin(a) * r * 0.8, { s: sr(0.85, 1.05) }); }
      if (R() < 0.6) prop(pick(['sw_cau', 'dua1', 'sw_chuoi', 'chuoi1']), cx + sr(-200, 200), cz - sr(220, 320), { s: sr(0.7, 0.88), rd: 120 });
    }

    // ======================= CÂY CỎ =======================
    const CLEAR = [[SPAWN.x, SPAWN.z, 480], [BEN.x, BEN.z, 380], [DRUM5.x, DRUM5.z, 380], [PLAT.x, PLAT.z, 420], [COVE.x, COVE.z, 300], [DOTHAM.x, DOTHAM.z, 260], [BUOY.x, BUOY.z, 240], [OLDM.x, OLDM.z, 220], [MIEU.x, MIEU.z + 400, 380], [BRX, brS() + 200, 300], [BRX, brN() - 200, 300], [PLAT.x + 450, PLAT.z - 120, 700],
      [2950, 9050, 620], [3600, 9150, 620], [3300, 9650, 560], [JETTY.x + 200, JETTY.z + 320, 520]];   // bản 93: sân bến xóm chài để trống, không trồng cây cao
    const okTree = (x, z, rd) => !CLEAR.some(c => hyp(x - c[0], z - c[1]) < c[2]) && free(x, z) && !wd.blocked(x, z) && pathD(x, z) > (rd || 130) && !inSalt(x, z, 60) && !inField(x, z, 60) && !inWater(x, z, 110) && hyp(x - MC, z - MC) < PLAY_R + 500;
    const tree = (k, x, z, o) => { if (!has(k) || !okTree(x, z, o && o.rd)) return false; A(k, x, z, Object.assign({ s: sr(0.85, 1.15), flip: R() < 0.5 }, o)); return true; };
    const grove = (cx, cz, n, r, keys, o) => { let got = 0; for (let t = 0; t < n * 6 && got < n; t++) { const a = sr(0, TAU), d = Math.sqrt(R()) * r; if (tree(pick(keys), cx + Math.cos(a) * d, cz + Math.sin(a) * d * 0.8, Object.assign({ rd: 120, s: sr(0.7, 0.92) }, o))) got++; } return got; };
    const TRE = ['tre1', 'tre2', 'tre3', 'tre5', 'tre2'];
    // xóm chài: lũy tre, đa đầu xóm, dừa, phi lao (liễu)
    { const rr = VIL.r + 330; let first = true;
      for (let a = sr(0, 0.3); a < TAU; a += sr(0.2, 0.28)) { const x = VIL.x + Math.cos(a) * (rr + sr(-40, 40)), z = VIL.z + Math.sin(a) * (rr + sr(-40, 40)) * 0.85; if (pathD(x, z) < 200) { if (first && tree('bd_rong1', x + Math.cos(a) * 220, z + Math.sin(a) * 190, { s: 0.62, rd: 150 })) first = false; continue; } tree(pick(TRE.concat(['dua1', 'dua2'])), x, z, { rd: 120, s: sr(0.68, 0.86) }); } }
    tree('bd_rong0', MIEU.x + 60, MIEU.z - 520, { s: 0.72, rd: 80 }); tree('gao', MIEU.x - 620, MIEU.z + 40, { s: 0.8 });
    // Rừng Lim
    const FOR_K = ['xanh1', 'xanh2', 'xanh3', 'bang', 'hoe', 'bd_duoc1', 'bd_rong3', 'sw_cayto', 'caynho', 'ml_du'].concat(has('v2_cay0') ? ['v2_cay0', 'v2_cay1', 'v2_cay2', 'v2_cayto0'] : []).filter(has);
    for (const [dx, dz, n] of [[-2300, -100, 8], [-1700, 600, 6], [-1300, -620, 8], [-500, -700, 8], [-200, 450, 5], [600, 650, 6], [1100, -560, 8], [1700, 300, 6], [2300, -400, 7], [-2600, 500, 5], [200, -100, 4]]) grove(FOREST.x + dx, FOREST.z + dz, n, 340, FOR_K, { s: sr(0.78, 0.98) });
    for (let i = 0, n = 0; i < 300 && n < 34; i++) { const a = sr(0, TAU), r = Math.sqrt(R()) * 0.95, x = FOREST.x + Math.cos(a) * r * FOREST.rx, z = FOREST.z + Math.sin(a) * r * FOREST.rz; if (tree(pick(FOR_K), x, z, { rd: 140, s: sr(0.78, 0.98) })) n++; }
    for (let i = 0; i < 16; i++) { const a = sr(0, TAU), r = Math.sqrt(R()), x = FOREST.x + Math.cos(a) * r * FOREST.rx, z = FOREST.z + Math.sin(a) * r * FOREST.rz; tree(pick(['goday', 'da_reu', 'dt_gomuc', 'dt_gockho', 'bui1', 'ml_goc']), x, z, { rd: 100 }); }
    for (let i = 0; i < (low ? 24 : 44); i++) { const a = sr(0, TAU), r = Math.sqrt(R()), x = FOREST.x + Math.cos(a) * r * FOREST.rx, z = FOREST.z + Math.sin(a) * r * FOREST.rz; if (okP(x, z, 70)) A(pick(['ml_duongxi1', 'ml_duongxi2', 'sw_duongxi']), x, z, { block: false, s: sr(0.85, 1.15), flip: R() < 0.5 }); }
    // đồi phía bắc, đông bắc: cây thưa, đá
    for (const [x, z, n] of [[8600, 3700, 4], [9800, 3300, 4], [11800, 3900, 3], [10200, 5600, 3], [12100, 5300, 3], [6400, 4200, 4], [8200, 4700, 3]]) grove(x, z, n, 300, ['caynho', 'hoe', 'xanh2', 'bd_rong0', 'bang', 'goday', 'da_reu']);
    // rừng sú vẹt: bụi lá dày sát mép nước (cả trong nước nông), cây đước cao lẫn vào
    let nMang = 0;
    for (const m of MANG) for (let x = m.x0; x < m.x1; x += sr(46, 70)) {
      const b = m.side > 0 ? bankS(x) : bankN(x);
      for (let k = 0; k < 4; k++) { const off = sr(-70, 280) * m.side, xx = x + sr(-20, 20), zz = b + off; const wdd = waterD(xx, zz);
        if (wdd < -120 || pathD(xx, zz) < 90 || CLEAR.some(c => hyp(xx - c[0], zz - c[1]) < c[2])) continue;
        const useT = wdd > 150 && R() < 0.3 && !(m.side > 0 && xx < 11200); A(useT ? pick(DUOC) : pick(VET), xx, zz, { block: false, s: useT ? sr(0.62, 0.82) : sr(0.8, 1.2), flip: R() < 0.5 }); nMang++; } }
    // vật cản rừng sú vẹt trên cạn: lối đi theo đường
    WD.mang = nMang;
    // bờ sông thượng nguồn: lau, liễu; bờ bắc thượng nguồn: tre
    for (let x = 400; x < 8600; x += sr(380, 640)) { for (const sd of [1, -1]) { const b = sd > 0 ? bankS(x) : bankN(x), z = b + sd * sr(150, 330); if (Math.abs(x - BRX) < 380 || Math.abs(x - JETTY.x) < 500 || Math.abs(x - LANDN.x) < 360) continue; tree(pick(sd > 0 ? ['lieu', 'dua1', 'ml_dam', 'tre2'] : ['tre1', 'tre3', 'xanh2', 'lieu']), x, z, { s: sr(0.62, 0.8) }); if (R() < 0.75) A(pick(LAU_K), x + sr(-80, 80), b + sd * sr(-10, 40), { block: false, s: sr(0.8, 1.05), flip: R() < 0.5 }); } }
    // bờ biển: dừa, phi lao thưa; đá ven bờ
    for (let z = 4200; z < 13800; z += sr(420, 700)) { const x = coastX(z) - sr(260, 520); if (inIsle(HM, x, z, 300)) continue; tree(pick(['dua1', 'dua2', 'lieu', 'sw_cau']), x, z, { s: sr(0.66, 0.84), rd: 90 }); if (R() < 0.5) A(pick(['bd_da1', 'bd_da5', 'da_nuoc', 'da_suoi']), coastX(z) - sr(40, 140), z + sr(-80, 80), { block: false, s: sr(0.8, 1.1), flip: R() < 0.5 }); }
    // Hòn Mây: bụi cây, đá
    for (let i = 0; i < 14; i++) { const a = sr(0, TAU), r = Math.sqrt(R()) * HM.r * 0.85, x = HM.x + Math.cos(a) * r, z = HM.z + Math.sin(a) * r; tree(pick(['bd_vet0', 'bd_vet1', 'caynho', 'bd_da1', 'bd_da5', 'bui3']), x, z, { rd: 60, s: sr(0.7, 0.95) }); }
    // trại: vài cây bóng mát; đài chỉ huy: cây đa
    grove(CAMP.x - 1250, CAMP.z + 500, 3, 260, ['xanh1', 'bang', 'hoe']); grove(CAMP.x + 1300, CAMP.z - 200, 3, 240, ['bd_rong1', 'xanh2', 'hoe']);
    tree('bd_rong3', PLAT.x - 620, PLAT.z + 420, { s: 0.7, rd: 90 });
    // rìa bản đồ: rừng viền ngoài vùng chơi (không mọc trên biển)
    for (let i = 0, n = 0; i < 5000 && n < (low ? 200 : 330); i++) { const a = sr(0, TAU), r = PLAY_R + sr(-60, 500), x = MC + Math.cos(a) * r, z = MC + Math.sin(a) * r; if (x > coastX(z) - 500 || inWater(x, z, 200)) continue; if (tree(pick(['xanh1', 'xanh2', 'xanh3', 'bang', 'hoe', 'tre5', 'caynho', 'sw_cayto', 'bd_rong0']), x, z, { rd: 160, s: sr(0.8, 1.0) })) n++; }
    for (const [x, z, n] of [[5200, 9900, 3], [4600, 11600, 3], [6200, 12100, 3], [8200, 11600, 3], [3000, 11600, 3], [1400, 7600, 3], [2200, 5200, 3], [6400, 10800, 2]]) grove(x, z, n, 240, ['caynho', 'hoe', 'xanh2', 'sw_cau', 'tre2', 'bang', 'lieu']);

    for (const f of FIELDS) for (let i = 0; i < 3; i++) { const side = i % 4, x = side < 2 ? sr(f.x0, f.x1) : side === 2 ? f.x0 - 150 : f.x1 + 150, z = side === 0 ? f.z0 - 150 : side === 1 ? f.z1 + 150 : sr(f.z0, f.z1); tree(pick(['gao', 'dua1', 'sw_cau', 'lieu']), x, z, { s: sr(0.7, 0.88) }); }
    for (const f of FIELDS) for (let i = 0; i < 5; i++) A('bolua', sr(f.x0 + 60, f.x1 - 60), (R() < 0.5 ? f.z0 : f.z1) + sr(-30, 30), { block: false, flip: R() < 0.5 });
    // ======================= CỎ, BÙN, MẢNG NỀN =======================
    const BUSH = ['bui1', 'bui2', 'bui3', 'bui4', 'bui5'];
    const GRASS = ['co1', 'co2', 'co3', 'co4', 'co1', 'co3', 'sw_duongxi', 'hoacuc', 'ml_duongxi1', 'ml_covang'];
    const grassOk = (x, z, rd) => hyp(x - MC, z - MC) < PLAY_R - 60 && !inSalt(x, z, 30) && !inField(x, z, 30) && !inWater(x, z, 30) && pathD(x, z) > (rd || 70) && !wd.blocked(x, z) && free(x, z);
    for (let i = 0, n = 0; i < 9000 && n < (low ? 150 : 260); i++) { const x = sr(600, W - 600), z = sr(600, H - 600); if (!grassOk(x, z)) continue; A(R() < 0.12 ? pick(BUSH) : pick(GRASS), x, z, { block: false, s: sr(0.75, 1.0), flip: R() < 0.5 }); n++; }
    const D = (k, x, z, s) => A(k, x, z, { block: false, s: s || sr(0.8, 1.25), flip: R() < 0.5 });
    const dOk = (x, z) => hyp(x - MC, z - MC) < PLAY_R + 200 && !inSalt(x, z, -20) && !inField(x, z, -20) && !inWater(x, z, 40);
    for (const [ax0, az0, bx, bz] of segs0) {
      const L = hyp(bx - ax0, bz - az0); if (L < 1) continue; const nx = -(bz - az0) / L, nz = (bx - ax0) / L;
      for (let t = 0; t < L; t += sr(480, 820)) { const sd = R() < 0.5 ? -1 : 1, off = sr(88, 140), x = ax0 + (bx - ax0) * t / L + nx * off * sd, z = az0 + (bz - az0) * t / L + nz * off * sd; if (dOk(x, z)) D(pick(['dc_ven', 'dc_soi2', 'dc_dasoi', 'dc_ven', 'dc_comanh']), x, z, sr(0.7, 1.05)); }
    }
    const DG = ['dc_co', 'dc_coluc', 'dc_thamco', 'dc_coxanh', 'dc_cothua', 'dc_comanh', 'dc_colow', 'dc_coluc'];
    for (let i = 0, n = 0; i < 9000 && n < (low ? 70 : 110); i++) { const x = sr(500, W - 500), z = sr(500, H - 500); if (!dOk(x, z) || pathD(x, z) < 230) continue; D(pick(DG), x, z, sr(0.8, 1.2)); n++; }
    for (let i = 0; i < (low ? 30 : 60); i++) { const a = sr(0, TAU), r = Math.sqrt(R()), x = FOREST.x + Math.cos(a) * r * FOREST.rx, z = FOREST.z + Math.sin(a) * r * FOREST.rz; if (dOk(x, z)) D(pick(['dc_re', 'dc_la', 'dc_ugo', 'dc_dak', 'dc_coda', 'dc_coda2']), x, z); }
    // bãi bồi: cát, bùn, cỏ bờ, lau thưa
    for (let i = 0, n = 0; i < 8000 && n < (low ? 100 : 180); i++) { const x = sr(8500, 13500), z = sr(5200, 12400), d = waterD(x, z); if (d < 10 || d > 420 || !dOk(x, z) || pathD(x, z) < 80) continue; D(pick(['dc_cosong', 'dc_bun', 'bd_cat1', 'bd_cat7', 'dc_bun2', 'dc_colow']), x, z); n++; }
    for (let i = 0; i < (low ? 18 : 30); i++) { const a = sr(0, TAU), r = sr(0, CAMP.r * 0.8), x = CAMP.x + Math.cos(a) * r, z = CAMP.z + Math.sin(a) * r; if (dOk(x, z) && pathD(x, z) > 90 && free(x, z)) D(pick(['dc_dat', 'dc_soi', 'dc_dak', 'dc_datda']), x, z); }
    for (let i = 0; i < 16; i++) { const a = sr(0, TAU), r = sr(0, 520), x = FORGE.x + Math.cos(a) * r, z = FORGE.z + Math.sin(a) * r; if (dOk(x, z) && free(x, z)) D(pick(['dc_dat', 'dc_soi2', 'ml_vukhi2']), x, z); }

    { const t0 = performance.now(); paint(); WD.paintMs = Math.round(performance.now() - t0); }
    maskA.needsUpdate = true; maskB.needsUpdate = true;
    SP.refl = low ? null : { y: WATER_Y * K, glsl: WATER_GL, uniforms: { tWM: { value: maskB }, uWS: { value: 1 / (W * K) }, uTO: TIDE.uTO, uLow: TIDE.uLow }, near: (x, z) => inWater(x / K, z / K, 230) };
    SP.build(scene0, { low });
    // gợn ven bờ, ánh nước, cá, sương trên sông biển
    if (ASP) {
      const F = (k, x, z, o) => { o = Object.assign({ flip: R() < 0.5 }, o || {}); o.s = (o.s || 1) * K; return ASP.add(k, x * K, z * K, o); };
      let nG = 0, nL = 0, nC = 0, nS = 0;
      for (let z = 4500; z < 13000; z += 150) for (let x = 300; x < 15800; x += 150) {
        const jx = x + sr(-50, 50), jz = z + sr(-50, 50), d = waterD(jx, jz); if (d > -60 || d < -2400) continue;
        if (d > -150 && R() < (low ? 0.08 : 0.15) && nG < 150) { let nx = 0, nz = 0; for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; if (waterD(jx + Math.cos(a) * 120, jz + Math.sin(a) * 120) > 0) { nx += Math.cos(a); nz += Math.sin(a); } } const L = hyp(nx, nz); if (L > 0.5) { F(Math.abs(nz / L) > 0.8 ? 'a_gon0' : Math.abs(nx / L) > 0.8 ? 'a_gon1' : 'a_gon2', jx, jz, { s: sr(0.8, 1.1), op: 0.7 }); nG++; } continue; }
        const r = R();
        if (d < -260 && r < 0.03 && nL < 110) { F(R() < 0.5 ? 'a_lan0' : 'a_lan1', jx, jz, { s: sr(0.9, 1.3), op: 0.8 }); nL++; }
        else if (d < -400 && r < 0.045 && nC < 22 && jx < 12000) { F('a_ca', jx, jz, { s: sr(0.8, 1.0), op: 0.7 }); nC++; }
      }
      for (let i = 0; i < 400 && nS < (low ? 8 : 16); i++) { const x = sr(8000, 15500), z = sr(5000, 12000); if (waterD(x, z) > -300) continue; F('a_suong', x, z, { s: sr(1.8, 2.6), y: sr(20, 60), op: 0.42, drift: 140 }); nS++; }
      F('a_lua', HM.x - 180 + 230, HM.z + 160 + 150, { s: 1.0 });
      WD.asp = { nG, nL, nC, nS };
    }

    // ======================= 3D: BÃI CỌC =======================
    {
      const parts = []; const sh = new THREE.CylinderGeometry(7.5, 9.5, 130, 7, 1); sh.translate(0, 65, 0); parts.push({ g: sh, c: (x, y) => y > 112 ? [0.5, 0.38, 0.25] : [0.42, 0.31, 0.2] });
      const tp = new THREE.ConeGeometry(7.8, 26, 7); tp.translate(0, 143, 0); parts.push({ g: tp, c: [0.2, 0.2, 0.22] });
      const geo = mergeGeo(parts), pos = [];
      for (let x = STK_X0; x <= STK_X1; x += sr(165, 230)) {
        const n = HK.noise(x / 300, 4.2); const b0 = bankN(x) + 50, b1 = bankS(x) - 50;
        for (let z = b0; z < b1; z += sr(58, 88)) { if (HK.noise(x / 260 + 7, z / 180) < -0.42) continue; const jx = x + sr(-26, 26), jz = z + sr(-14, 14); if (waterD(jx, jz) > -30) continue; pos.push([jx, jz, n]); if (R() < 0.35) pos.push([jx + sr(14, 30), jz + sr(-10, 10), n]); }
      }
      for (let i = 0; i < 40; i++) { const x = sr(STK_X0 - 300, STK_X1 + 400), z = sr(bankN(x) + 40, bankS(x) - 40); if (waterD(x, z) < -30) pos.push([x, z, 0]); }
      const im = new THREE.InstancedMesh(geo, clipMat('coc'), pos.length);
      pos.forEach(([x, z], i) => { const lean = sr(0.18, 0.42), dir = Math.PI + sr(-0.7, 0.7); eu.set(Math.sin(dir) * lean, sr(0, TAU), -Math.cos(dir) * lean * 0.9); qq.setFromEuler(eu); const s = sr(0.85, 1.12); m4.compose(pv.set(x, -50 * s, z), qq, sv.set(s, s * sr(0.9, 1.06), s)); im.setMatrixAt(i, m4); });
      im.frustumCulled = false; const g = new THREE.Group(); g.add(im); scene.add(g); STK = { g, n: pos.length, pos };
    }

    // ======================= 3D: NÚI ĐÁ VÔI =======================
    {
      const mat = karstMat(), towers = [];
      for (const s2 of ISLES) if (s2.tower) towers.push([s2.x, s2.z, s2.r * 1.0, s2.tower, s2.ph]);
      for (const [x, z, r, h] of FAR_T) towers.push([x, z, r, h, x * 0.001]);
      // Hòn Mây: một khối đá lớn sừng sững sau lưng (phía bắc, chân ở biển), vách đá vẽ vây quanh hang
      towers.push([HM.x + 60, HM.z - HM.r - 230, 330, 1250, 7.7]);
      for (const [x, z, r, h, seed] of towers) { const m = new THREE.Mesh(karstGeo(r, h, seed), mat); m.position.set(x, 0, z); scene.add(m);
        if (hyp(x - MC, z - MC) < 9000) for (let i = 0; i < 3; i++) { const a = sr(0, TAU), d = sr(0, r * 0.3); A(pick(['bd_vet0', 'bd_vet1', 'caynho']), x + Math.cos(a) * d, z + Math.sin(a) * d * 0.6, { block: false, y: h * sr(0.94, 1.02), s: sr(0.9, 1.3) }); } }
      wd.blockCircle(13250, 7650, 260);
      for (const [a, rr, k, sc] of [[-2.85, 0.96, 'ml_vach1', 0.95], [-2.35, 1.0, 'ml_vach3', 0.95], [-1.9, 1.02, 'ml_vach2', 1.1], [-1.25, 1.02, 'ml_vach2', 1.15], [-0.75, 0.98, 'ml_vach3', 0.9], [-0.2, 0.96, 'ml_vach1', 0.95], [0.35, 0.95, 'ml_vach2', 0.95]])
        house(k, HM.x + Math.cos(a) * HM.r * rr, HM.z + Math.sin(a) * HM.r * rr * 0.9, { s: sc, flip: Math.cos(a) > 0, dirt: 0.4 });
      // cửa hang Mây: vòm tối dưới chân vách bắc
      { const c = document.createElement('canvas'); c.width = 128; c.height = 128; const g = c.getContext('2d'); const gr = g.createRadialGradient(64, 128, 6, 64, 110, 72); gr.addColorStop(0, 'rgba(6,6,8,1)'); gr.addColorStop(0.7, 'rgba(14,14,16,0.92)'); gr.addColorStop(1, 'rgba(20,20,20,0)');
        g.fillStyle = gr; g.beginPath(); g.moveTo(8, 128); g.quadraticCurveTo(10, 20, 64, 14); g.quadraticCurveTo(118, 20, 120, 128); g.fill();
        const t = new THREE.CanvasTexture(c); const pl = new THREE.Mesh(new THREE.PlaneGeometry(200, 190), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, fog: true }));
        pl.position.set(COVE.x + 20, 92, COVE.z - 330); pl.renderOrder = 2; scene.add(pl); }
    }

    // ======================= 3D: CẦU PHAO =======================
    {
      const parts = []; const z0 = brN(), z1 = brS(), len = z1 - z0;
      for (let z = z0; z < z1; z += 22) { const b = new THREE.BoxGeometry(BR_HW * 2 + sr(-6, 6), 7, 17); b.rotateY(sr(-0.03, 0.03)); b.translate(BRX + sr(-3, 3), 10, z); const v = sr(0.8, 1.15); parts.push({ g: b, c: [0.52 * v, 0.4 * v, 0.27 * v] }); }
      for (const sd of [-1, 1]) { for (let z = z0; z <= z1; z += 110) { const p = new THREE.CylinderGeometry(3, 3.5, 46, 5); p.translate(BRX + sd * (BR_HW - 6), 30, z); parts.push({ g: p, c: [0.4, 0.3, 0.2] }); }
        for (let z = z0; z < z1; z += 110) { const r = new THREE.BoxGeometry(2.4, 2.4, Math.min(110, z1 - z)); r.translate(BRX + sd * (BR_HW - 6), 46, z + Math.min(110, z1 - z) / 2); parts.push({ g: r, c: [0.66, 0.58, 0.42] }); } }
      const m = new THREE.Mesh(mergeGeo(parts), new THREE.MeshLambertMaterial({ vertexColors: true })); scene.add(m);
      for (let z = z0 + 50; z < z1 - 30; z += 105) { const b = makeCanoe({ L: 210, B: 50, D: 18 }); b.position.set(BRX, WATER_Y + 9, z); b.rotation.y = sr(-0.04, 0.04); scene.add(b); BRIDGE_BOATS.push(b); }
      WD.bridge = { x: BRX * K, z0: z0 * K, z1: z1 * K, len };
    }
    // thuyền nhẹ của ta neo dưới đài chỉ huy; thuyền đen của bọn dẫn đường ở Hòn Mây
    for (const c of CANOES) { const b = makeCanoe({ flag: 0x9a2018 }); b.position.set(c.x, WATER_Y + 9, c.z); b.rotation.y = c.fl ? 0.25 : -0.2; scene.add(b); c.obj = b; }
    for (const [x, z, ry] of [[HM.x - 520, HM.z + 520, 0.7], [HM.x + 300, HM.z + 640, -0.3]]) { const b = makeCanoe({ flag: 0x181418 }); b.position.set(x, WATER_Y + 9, z); b.rotation.y = ry; scene.add(b); CANOES.push({ x, z, obj: b, hv: true }); }
    // đoàn thuyền giặc (ẩn tới khi trận đánh mở) — xem EVT
    FLEET = makeFleet(scene);

    // ---- người làm việc ----
    const spot = (x, z, rad, ok) => { for (let t = 0; t < 40; t++) { const a = R() * TAU, d = t ? R() * rad : 0, px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d; if (!wd.blocked(px, pz) && !inWater(px, pz, 25) && pathD(px, pz) > 60 && free(px, pz) && (!ok || ok(px, pz))) return [px, pz]; } return null; };
    for (const x of [JETTY.x + 380, 2300]) { const p = spot(x, bankS(x) + 70, 50); if (p) KIT.bill(scene0, 'washer', p[0], p[1]); }
    { const p = spot(CAMP.x + 480, CAMP.z + 140, 80); if (p) KIT.bill(scene0, 'cook', p[0], p[1]); }
    { const p = spot(VIL.x - 150, VIL.z + 180, 90); if (p) KIT.bill(scene0, 'pounder', p[0], p[1]); }
    for (const [x, z] of [[FIELDS[0].x1 + 160, FIELDS[0].z0 - 140], [FIELDS[2].x0 - 180, FIELDS[2].z1 + 60]]) { const p = spot(x, z, 150); if (p) { KIT.bill(scene0, 'buffalo', p[0], p[1]); wd.blockCircle(p[0], p[1], 70); } }

    // ---- sinh khí: đuốc, đèn, khói bếp, lò rèn, hải âu ----
    LIFE = { torch: null, smoke: [], birds: null, t: 0 }; WD.life = LIFE;
    { const R8 = HK.seeded(5808), r8 = (a, b) => a + R8() * (b - a);
      const cp = Math.cos(SP.pitch), spi = Math.sin(SP.pitch);
      const P3 = [], SZ = [], PH = [];
      for (const [x, z] of [...CAMP_TORCH, [PLAT.x - 200, PLAT.z + 140], [PLAT.x + 260, PLAT.z + 120], [HM.x + 40, HM.z + 120], [COVE.x + 160, COVE.z + 120]]) { const Hh = 128 * K; P3.push(x * K, Hh * cp + 4, z * K - Hh * spi); SZ.push(r8(140, 170)); PH.push(R8()); }
      const LAMP = { den_tranh: 0.86, den_da: 0.78, bd_denca0: 0.62, bd_denca1: 0.62, bd_dencd: 0.86 };
      for (const it of ITEMS) { const f = LAMP[it.key]; if (!f) continue; const Hh = it.e.h * it.s * K * (f - it.e.ay); P3.push(it.x * K, Hh * cp + 4, it.z * K - Hh * spi); SZ.push(150); PH.push(R8()); }
      for (const it of ITEMS) if (it.key === 'bd_huian0' || it.key === 'bd_huian1' || it.key === 'dt_mui0') { const Hh = it.e.h * it.s * K * 0.55; P3.push(it.x * K + (it.flip ? 1 : -1) * it.e.w * it.s * K * 0.3, Hh * cp + 4, it.z * K - Hh * spi); SZ.push(120); PH.push(R8()); }
      const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(P3, 3)); gg.setAttribute('aS', new THREE.Float32BufferAttribute(SZ, 1)); gg.setAttribute('aP', new THREE.Float32BufferAttribute(PH, 1));
      const tm = new THREE.ShaderMaterial({ uniforms: { uT: U.uT, uN: { value: 0 }, uScale: { value: 500 }, map: { value: HK.art.glow() } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
        vertexShader: 'attribute float aS, aP; uniform float uT, uN, uScale; varying float vF; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); float f = 0.8 + 0.12 * sin(uT * 0.011 + aP * 6.3) + 0.08 * sin(uT * 0.033 + aP * 17.0); vF = f * uN; gl_PointSize = uN < 0.01 ? 0.0 : aS * f * uScale / -mv.z; gl_Position = projectionMatrix * mv; }',
        fragmentShader: 'uniform sampler2D map; varying float vF; void main(){ vec4 c = texture2D(map, gl_PointCoord); float k = c.a * vF; if (k < 0.004) discard; vec3 col = mix(vec3(1.0, 0.42, 0.1), vec3(1.0, 0.86, 0.55), c.a * c.a); gl_FragColor = vec4(col * k, 1.0); }' });
      const pts = new THREE.Points(gg, tm); pts.frustumCulled = false; pts.renderOrder = 6; scene0.add(pts); LIFE.torch = tm; LIFE.nTorch = SZ.length;
      const vhs = houses.filter(h => h.P && hyp(h.it.x - VIL.x, h.it.z - VIL.z) < VIL.r + 400);
      void vhs;   // bản 93: bỏ khói bếp trên mái nhà xóm chài (nhìn từ trên xuống, cụm khói xám nằm đè lên mái như vết bẩn)
      LIFE.smoke.push({ x: (CAMP.x + 430) * K, z: (CAMP.z + 260) * K, y: 60, t: 0 }, { x: (FORGE.x + 330) * K, z: (FORGE.z + 60) * K, y: 150, t: 400, dark: true }, { x: (HM.x + 50) * K, z: (HM.z + 310) * K, y: 50, t: 900 });
      // hải âu bay trên cửa sông
      { const c = document.createElement('canvas'); c.width = 128; c.height = 32; const g = c.getContext('2d'); g.strokeStyle = 'rgba(250,250,246,0.95)'; g.lineWidth = 2.4; g.lineCap = 'round';
        for (let f = 0; f < 4; f++) { const ox = f * 32 + 16, up = [9, 4, -2, 4][f]; g.beginPath(); g.moveTo(ox - 13, 16 - up); g.quadraticCurveTo(ox - 5, 13 - up * 0.3, ox, 17); g.quadraticCurveTo(ox + 5, 13 - up * 0.3, ox + 13, 16 - up); g.stroke(); }
        const tex = new THREE.CanvasTexture(c); const flock = []; for (let i = 0; i < 5; i++) { const m = new THREE.SpriteMaterial({ map: tex.clone(), transparent: true, depthWrite: false, fog: false }); m.map.needsUpdate = true; m.map.repeat.set(0.25, 1); const s2 = new THREE.Sprite(m); s2.scale.set(64, 17, 1); s2.renderOrder = 8; s2.visible = false; scene0.add(s2); flock.push({ sp: s2, dx: r8(-220, 220), dz: r8(-120, 120), ph: R8() * 4 }); }
        LIFE.birds = { flock, x: 0, z: 0, vx: 0, vz: 0, t: 3000, on: false }; }
    }

    // ---- vật cản rìa ----
    wd.blockFn((x, z) => hyp(x - MC, z - MC) > PLAY_R - 120 || x < 250 || z < 250 || x > W - 250 || z > H - 250);

    // ---- vùng quái ----
    const S = () => HK.game && HK.game.dbg ? HK.game.dbg.save() : null;
    const qAt = (id, st) => { const s = S(); if (!s || !s.q) return false; const i = HK.QUESTS.findIndex(q => q.id === id); return i >= 0 && s.q.i === i && (!st || s.q.st === st); };
    const ringT = (c, r0, r1) => (x, z) => { const d = hyp(x - c.x, z - c.z); return d > r0 && d < r1; };
    const LANDZ = { x: (PLAT.x + 420), z: bankS(PLAT.x + 420) + 170 };
    const REG = [
      { id: 'runglim', name: 'Rừng Lim', test: (x, z) => inForest(x, z) && pathD(x, z) > 110, circle: [FOREST.x, FOREST.z, 2300], count: 18, mobs: [['lamtac', 5], ['horunglim', 3], ['tete', 2]], lv: [37, 39] },
      { id: 'suvet', name: 'Rừng Sú Vẹt', test: (x, z) => inMang(x, z) > 0 && x > 10450 && !inWater(x, z, 30) && pathD(x, z) > 60, circle: [11200, bankS(11200) + 200, 800], count: 16, mobs: [['thuyquy', 5], ['docthuy', 3]], lv: [39, 41] },
      { id: 'honmay', name: 'Hòn Mây', test: (x, z) => inIsle(HM, x, z, -60) && hyp(x - COVE.x, z - COVE.z) > 260 && !onBar(x, z, 60), circle: [HM.x, HM.z + 60, HM.r * 0.8], count: 13, mobs: [['haitac', 5], ['hoatieu', 3], ['doihang', 3]], lv: [41, 43] },
      { id: 'hangmay', name: 'Hang Mây', test: (x, z) => hyp(x - COVE.x, z - COVE.z) < 220, circle: [COVE.x, COVE.z + 30, 160], count: 1, mobs: [['haichu', 1]], lv: [44, 44] },
      { id: 'bodo', name: 'Bờ Sông Dưới Đài', test: (x, z) => hyp(x - LANDZ.x, z - LANDZ.z) < 420 && !inWater(x, z, 40), circle: [LANDZ.x, LANDZ.z, 380], count: 10, mobs: [['tusi', 1]], lv: [43, 43], active: () => qAt('q51', 'go') && (!EVT || !EVT.on) },
      { id: 'dodocr', name: 'Bến Thuyền Giặc', test: (x, z) => hyp(x - LANDZ.x, z - LANDZ.z) < 260 && !inWater(x, z, 40), circle: [LANDZ.x + 60, LANDZ.z + 20, 160], count: 1, mobs: [['dodoc', 1]], lv: [45, 45], active: () => qAt('q52', 'go') }
    ];
    WD.regions = REG.map(r => Object.assign({}, r, { test: (x, z) => r.test(x / K, z / K), circle: [r.circle[0] * K, r.circle[1] * K, r.circle[2] * K] }));
    // ---- NPC (nhân vật lịch sử ở vai trò tôn kính) ----
    const NPC = [
      { id: 'ongchai', name: 'Ông Lão Chài', x: BEN.x - 330, z: BEN.z + 60, face: -0.4, body: 'glb/onglai~h40', q: 1 },
      { id: 'thuyenve', name: 'Thuyền Ngược Dòng', x: JETTY.x + 90, z: JETTY.z + 130, face: -1.2, body: 'glb/onglai~h300',
        travel: { map: 'datrach', entry: 'ben', need: 'q39', ask: 'Theo sương mù trở về đầm Dạ Trạch?', sub: 'Thuyền ngược dòng vào sông Cái. Sương mù dày đặc, mảnh trống rung lên, khi sương tan đã về tới Bến Đa Hòa.', yes: 'Lên thuyền',
          lines: [['Thuyền Ngược Dòng', 'Mảnh trống lại sáng rồi. Ngồi vững, sương sắp xuống.']] } },
      { id: 'photuongbd', name: 'Phó Tướng Giữ Trại', x: CAMP.x - 860, z: CAMP.z + 60, face: 0.6, body: 'glb/lactuong~h30', q: 1 },
      { id: 'ngoquyen', name: 'Ngô Quyền', x: PLAT.x + 20, z: PLAT.z + 120, face: -0.3, body: 'glb/tuongngua~h30', q: 1 },
      { id: 'truongphu', name: 'Trưởng Phu Đẵn Gỗ', x: TIMBER.x + 120, z: TIMBER.z + 160, face: 0.4, body: 'glb/thoren~h120', q: 1 },
      { id: 'thorenbd', name: 'Thợ Rèn Xưởng Cọc', x: FORGE.x + 160, z: FORGE.z + 200, face: -0.5, body: 'glb/thoren~h300', q: 1 },
      { id: 'onglaonuoc', name: 'Ông Lão Đoán Con Nước', x: OLDM.x, z: OLDM.z, face: -0.9, body: 'glb/cugia~h200', q: 1 },
      { id: 'linhdotham', name: 'Lính Do Thám', x: DOTHAM.x, z: DOTHAM.z, face: -1.4, body: 'glb/xathu~h120', q: 1 },
      { id: 'thuyendt', name: 'Thuyền Do Thám', x: BAR1.x + 230, z: BAR1.z + 170, face: -2.2, body: 'glb/vebinh~h120' },
      { id: 'bahangnuoc', name: 'Bà Hàng Nước', x: BRX + 300, z: brS() + 420, face: -0.6, body: 'glb/bacu~h200' },
      { id: 'comongao', name: 'Cô Gái Mò Ngao', x: VIL.x + 330, z: VIL.z - 420, face: -0.5, body: 'glb/gaisen~h80' },
      { id: 'thothuyenbd', name: 'Thợ Thuyền Cửa Sông', x: JETTY.x + 620, z: JETTY.z + 260, face: -0.8, body: 'glb/laonong~h200' },
      { id: 'phugo', name: 'Phu Gỗ', x: TIMBER.x - 300, z: TIMBER.z + 260, face: 0.6, body: 'glb/nongphu~h40' },
      { id: 'linhcanh', name: 'Lính Canh Đồi', x: LOOK.x - 220, z: LOOK.z + 300, face: -0.2, body: 'glb/linhgac~h170' },
      { id: 'thaycungbd', name: 'Thầy Cúng Miếu Thủy Thần', x: MIEU.x + 260, z: MIEU.z + 470, face: 0.3, body: 'glb/thaycung~h120' }
    ];
    WD.npcs = NPC.map(KX);
    WD.objs = [
      { id: 'phaotieu', name: 'Phao Tiêu Mây Đen', x: BUOY.x, z: BUOY.z, h: 150 },
      { id: 'trongtran', name: 'Trống Trận', x: WDRUM.x, z: WDRUM.z + 50, h: 220 },
      { id: 'trongdong5', name: 'Trống Đồng Trong Trại', x: DRUM5.x, z: DRUM5.z + 60, h: 230 }
    ].map(KX);
    const FOLK = [
      { body: 'glb/vebinh~h30', x: CAMP.x - 520, z: CAMP.z + 380, face: -1.0 }, { body: 'glb/xathu', x: CAMP.x + 560, z: CAMP.z + 520, face: 1.0 },
      { body: 'glb/nubinh~h30', x: DRUM5.x - 300, z: DRUM5.z + 360, face: 0.4 }, { body: 'glb/vosinh~h30', x: CAMP.x + 140, z: CAMP.z + 620, face: -0.3 },
      { body: 'glb/linhgac~h30', x: HQT.x + 320, z: HQT.z + 300, face: -0.4 }, { body: 'glb/linhgac~h200', x: HQT.x - 300, z: HQT.z + 300, face: 0.4 },
      { body: 'glb/vebinh~h200', x: PLAT.x - 420, z: PLAT.z + 260, face: 0.3 }, { body: 'glb/xathu~h30', x: PLAT.x + 460, z: PLAT.z - 40, face: -1.2 },
      { body: 'glb/nubinh~h120', x: 9700, z: bankS(9700) + 150, face: -2.6 }, { body: 'glb/vebinh~h120', x: BRX + 160, z: brS() + 130, face: 0.2 },
      { body: 'glb/linhgac', x: BRX - 150, z: brN() - 140, face: 2.8 },
      { body: 'glb/thoren', x: TIMBER.x - 60, z: TIMBER.z - 40, face: 0.7 }, { body: 'glb/nongphu~h120', x: TIMBER.x + 380, z: TIMBER.z + 120, face: -0.8 },
      { body: 'glb/laonong~h30', x: FORGE.x - 260, z: FORGE.z + 320, face: 0.5 }, { body: 'glb/thoren~h200', x: FORGE.x + 420, z: FORGE.z + 220, face: -0.6 },
      { body: 'glb/vebinh', x: LANDN.x - 120, z: LANDN.z - 220, face: 2.4 },
      { body: 'glb/onglai~h120', x: JETTY.x + 120, z: JETTY.z + 330, face: -1.0 }, { body: 'glb/ganhhang', x: VIL.x - 170, z: VIL.z - 140, face: 0.7 },
      { body: 'glb/gainon~h200', x: VIL.x + 120, z: VIL.z + 340, face: -0.3 }, { body: 'glb/laonong', x: VIL.x - 60, z: VIL.z + 130, face: 0.2 },
      { body: 'glb/nongphu~h200', x: SALT[0].x1 + 80, z: SALT[0].z1 + 40, face: 0.4 }, { body: 'glb/ganhhang~h120', x: SALT[2].x0 - 90, z: SALT[2].z0 + 120, face: 2.2 },
      { body: 'glb/nongphu', x: FIELDS[1].x0 + 200, z: FIELDS[1].z0 - 120, face: 0.6 }, { body: 'glb/mucdong', x: FIELDS[0].x1 + 260, z: FIELDS[0].z1 + 120, face: 2.2 }, { body: 'glb/gainon~h120', x: FIELDS[2].x1 + 120, z: FIELDS[2].z0 + 200, face: -1.4 },
      { body: 'glb/bacu', x: MIEU.x - 260, z: MIEU.z + 560, face: -0.4 }, { body: 'glb/xathu~h200', x: LOOK.x + 220, z: LOOK.z + 180, face: -0.8 }
    ];
    WD.folk = FOLK.map(KX);
    const KP = L => L.map(([x, z]) => [x * K, z * K]);
    WD.dbg = { K, roads: ROADS.map(KP), lanes: LANES.map(KP), inWater: (x, z, p) => inWater(x / K, z / K, p), pathD: (x, z) => pathD(x / K, z / K) * K,
      repaint: () => { const t = performance.now(); paint(); return performance.now() - t; },
      P: { BEN: KX(BEN), VIL: KX(VIL), CAMP: KX(CAMP), PLAT: KX(PLAT), WDRUM: KX(WDRUM), DRUM5: KX(DRUM5), TIMBER: KX(TIMBER), FORGE: KX(FORGE), LANDN: KX(LANDN), LOOK: KX(LOOK), OLDM: KX(OLDM), HM: KX(HM), COVE: KX(COVE), BAR0: KX(BAR0), BAR1: KX(BAR1), DOTHAM: KX(DOTHAM), BUOY: KX(BUOY), MIEU: KX(MIEU), BRS: KX({ x: BRX, z: brS() }), BRN: KX({ x: BRX, z: brN() }), STK: KX({ x: 9650, z: rz(9650) }), LANDZ: KX(LANDZ), MOUTH: KX({ x: 12800, z: rz(12800) }), SALT: KX({ x: 10200, z: 10800 }) },
      items: ITEMS.length, houses: houses.length, stakes: STK.n, tide: TIDE, evt: () => EVT, startBattle: () => startBattle(true), ffBattle: ms => { for (let t = 0; t < ms && EVT && EVT.on; t += 50) battleStep(50); return EVT && { on: EVT.on, t: EVT.t }; } };
    WD.spawn = KX(SPAWN); WD.drumPos = KX(DRUM5);
    WD.entries = { ben: KX(BEN) };
    WD.zones = ZONES.map(z => Object.assign(KX(z), { r: z.r * K }));
    WD.mini = miniMap(ITEMS);
    // camera trận đánh: bọc hàm theo dõi để quay cảnh
    if (!HK.R._bdCam) { HK.R._bdCam = true; const uc = HK.R.updateCamera; HK.R.updateCamera = function (dt, x, y, z) { if (EVT && EVT.cam) { const c = HK.cam, d0 = c.dist, p0 = c.pitch; c.dist = 2350; c.pitch = 0.7; const r = uc.call(this, dt, EVT.cam.x, 0, EVT.cam.z); c.dist = d0; c.pitch = p0; return r; } return uc.call(this, dt, x, y, z); }; }
    INIT = { done: false };
    WD.buildMs = Math.round(performance.now() - T0);
  }
  let INIT = null;

  // ======================= ĐOÀN THUYỀN GIẶC =======================
  function makeFleet(scene) {
    const ships = [];
    // vị trí mắc cọc (cố định, để xác thuyền nằm lại giống nhau mỗi lần vào)
    const STOP = [[10350, -170], [10020, 130], [9720, -40], [9480, 220], [10650, 200], [9260, -230], [10900, -60]];
    const R2 = HK.seeded(9381);
    STOP.forEach(([x, dzc], i) => {
      const big = i === 0, L = big ? 470 : 340 + R2() * 70, B = big ? 124 : 96, Dd = big ? 66 : 54;
      const s = makeShip(L, B, Dd, { flag: big ? 0x8a1a12 : 0x6a2a1a, sc0: big ? '#8a3c24' : '#9a5a38', sc1: '#d8c08a', masts: big ? [[0.2, 3.3], [-0.02, 2.8], [-0.42, 1.8]] : undefined });
      s.visible = false; scene.add(s);
      const z = rz(x) + dzc;
      ships.push({ o: s, stop: { x, z }, x: 15800 + i * 260 + R2() * 200, z: rz(13600) + (i % 2 ? 260 : -260) + R2() * 120, rot: 0, roll: 0, pitch: 0, y: 0, stuck: false, fire: 0, big, ph: R2() * 6, tilt: { r: (R2() - 0.5) * 0.5, p: (R2() - 0.5) * 0.18 } });
    });
    // thuyền đen dẫn đường đi đầu
    for (let i = 0; i < 2; i++) { const s = makeCanoe({ L: 200, B: 46, D: 20, flag: 0x181418, rowers: 2 }); s.visible = false; scene.add(s); ships.push({ o: s, guide: true, stop: { x: 11300 + i * 300, z: rz(11300) + (i ? 300 : -200) }, x: 15200 + i * 200, z: rz(13600) + (i ? 200 : -200), rot: 0, roll: 0, pitch: 0, y: 0, stuck: false, fire: 0, ph: i * 2 }); }
    // thuyền nhẹ của ta nhử giặc
    const lure = [];
    for (let i = 0; i < 3; i++) { const s = makeCanoe({ L: 170, B: 40, D: 17, flag: 0x9a2018, rowers: 2 }); s.visible = false; scene.add(s); lure.push({ o: s, x: 12400 + i * 180, z: rz(12400) + (i - 1) * 220, ph: i * 1.7 }); }
    // ánh lửa trên thuyền cháy
    const fireMat = () => new THREE.SpriteMaterial({ map: HK.art.glow(), color: 0xff7a2a, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 });
    for (const sh of ships) { const g = new THREE.Sprite(fireMat()); g.scale.set(520, 520, 1); g.renderOrder = 6; g.visible = false; HK.R.scene.add(g); sh.glow = g; }
    return { ships, lure };
  }
  function placeShip(sh, wl) {
    const o = sh.o; o.visible = true; o.position.set(sh.x, sh.y + WATER_Y + o.userData.D * 0.5, sh.z); o.rotation.set(0, sh.rot, 0);
    const b = o.userData.body; b.rotation.set(sh.roll, 0, sh.pitch);
    if (sh.glow) { sh.glow.visible = sh.fire > 0.02; if (sh.glow.visible) { const f = sh.fire * (0.8 + 0.2 * Math.sin(HK.now * 0.013 + sh.ph) + 0.1 * Math.sin(HK.now * 0.031 + sh.ph * 2)); sh.glow.material.opacity = Math.min(0.95, f * (0.5 + 0.5 * HK.R.night + 0.25)); sh.glow.position.set(sh.x * K, (90 + sh.y) * K, sh.z * K); sh.glow.scale.setScalar((380 + 260 * f) * (sh.big ? 1.3 : 1)); } }
  }
  function wreckState() {
    if (!FLEET) return;
    for (const sh of FLEET.ships) { if (sh.guide) { sh.o.visible = false; continue; } sh.x = sh.stop.x; sh.z = sh.stop.z; sh.rot = Math.PI + (sh.ph - 3) * 0.08; sh.stuck = true; sh.roll = sh.tilt.r; sh.pitch = sh.tilt.p; sh.fire = 0.22; sh.y = 0; placeShip(sh); }
  }

  // ======================= TRẬN BẠCH ĐẰNG (cảnh quay) =======================
  function startBattle(force) {
    if (!FLEET || (EVT && EVT.on)) return;
    const G = HK.game; EVT = { on: true, t: 0, cam: { x: 12400 * K, z: rz(12400) * K }, msg: {}, arrows: [], vol: 0, crack: {} };
    HK.input.enabled = false; if (G) { G.moveTo = null; G.path = []; G.target = null; }
    for (const sh of FLEET.ships) { sh.stuck = false; sh.fire = 0; sh.roll = 0; sh.pitch = 0; sh.y = 0; sh.rot = Math.PI; }
    FLEET.lure.forEach((l, i) => { l.x = 12500 + i * 160; l.z = rz(12500) + (i - 1) * 200; });
    HK.hud.banner('Trận Bạch Đằng', 'Nước triều đang lên… thuyền giặc tiến vào cửa sông', 4200);
    drumRoll(6, 0);
  }
  function battleStep(dt) {
    const E = EVT; E.t += dt; const t = E.t, F = FLEET;
    // con nước: lên thật nhanh, rồi rút
    let low; if (t < 4000) low = Math.max(0, 1 - t / 2500) * (E.low0 == null ? (E.low0 = TIDE.low) : E.low0); else if (t < 15500) low = 0; else low = sm(15500, 24000, t);
    TIDE.ov = { low, flow: t < 15500 ? -1 : 1 };
    const wlRise = low;   // 0 nước lớn → 1 nước ròng
    // thuyền ta nhử giặc: lượn trước mũi thuyền giặc rồi rút ngược dòng, len qua bãi cọc
    F.lure.forEach((l, i) => { const lead = F.ships[0].x - 520 - i * 140; let tx = Math.min(lead, l.x); if (t > 9000) tx = l.x - dt * 0.42; l.x += (tx - l.x) * Math.min(1, dt / 400); l.z = rz(l.x) + (i - 1) * 190 + 40 * Math.sin(t * 0.002 + l.ph);
      const o = l.o; o.visible = l.x > 7600; o.position.set(l.x, WATER_Y + 9, l.z); o.rotation.y = Math.PI + 0.1 * Math.sin(t * 0.003 + l.ph); o.userData.body.rotation.x = 0.06 * Math.sin(t * 0.004 + l.ph);
      for (const r of o.userData.rowers || []) r.rotation.z = 0.35 * Math.sin(t * 0.012 + l.ph); });
    // thuyền giặc: tiến vào tới chỗ dừng (lúc nước lớn), mắc cọc khi nước rút
    for (const sh of F.ships) {
      if (!sh.stuck) {
        const delay = sh.guide ? 0 : 800 + F.ships.indexOf(sh) * 450, sp = sh.guide ? 0.5 : 0.42;
        if (t > delay) { const dx = sh.stop.x - sh.x, dz = sh.stop.z - sh.z, d = hyp(dx, dz); if (d > 6) { const v = Math.min(d, sp * dt * (d < 600 ? 0.4 + 0.6 * d / 600 : 1)); sh.x += dx / d * v; sh.z += dz / d * v; sh.rot = Math.atan2(-dz, dx); } }
        sh.roll = 0.03 * Math.sin(t * 0.0016 + sh.ph); sh.pitch = 0.02 * Math.sin(t * 0.0013 + sh.ph * 2); sh.y = -2 + 2 * Math.sin(t * 0.002 + sh.ph);
        if (!sh.guide && t > 16500 && hyp(sh.stop.x - sh.x, sh.stop.z - sh.z) < 40) { sh.stuck = true; sh.stuckT = t; }
        if (sh.guide && t > 14000) { sh.o.visible = false; continue; }
      } else {
        const k = sm(sh.stuckT, sh.stuckT + 5000, t);   // nước rút: thuyền nghiêng dần trên cọc
        sh.roll += (sh.tilt.r * k - sh.roll) * Math.min(1, dt / 300); sh.pitch += (sh.tilt.p * k - sh.pitch) * Math.min(1, dt / 300); sh.y = 6 * k + 1.5 * Math.sin(t * 0.03 + sh.ph) * (1 - k);
        if (!E.crack[F.ships.indexOf(sh)] && k > 0.15) { E.crack[F.ships.indexOf(sh)] = 1; crack(); HK.cam.shake = 260; HK.cam.amp = 6; }
      }
      if (t > 19000 && !sh.guide) sh.fire = Math.min(1, sh.fire + dt * 0.00012 * (0.7 + sh.ph * 0.1));
      placeShip(sh);
      if (sh.fire > 0.15 && Math.random() < dt * 0.004) HK.fx.embers(sh.x * K, (60 + sh.y) * K, sh.z * K, { n: 4, r0: 80, up1: 0.45 });
      if (sh.fire > 0.3 && Math.random() < dt * 0.0012 && HK.fx.cloud) HK.fx.cloud(sh.x * K, 120, sh.z * K - 30, { kind: 'smoke', n: 2, size: 200, life: 4800, up: 0.05, sp: 0.015, r0: 40, color: 0x3a3430, color2: 0x1a1816 });
    }
    // tên lửa từ hai bờ
    if (t > 17500 && t < 27000 && (E.vol -= dt) < 0) { E.vol = 260; volley(); }
    stepArrows(dt);
    // camera: theo mũi đoàn thuyền, rồi đứng nhìn bãi cọc
    const lead = F.ships[0]; let cx = Math.max(lead.x - 200, 9700), cz = rz(cx) - 60; if (t > 12000) { cx = 9850; cz = rz(9850) - 120; }
    E.cam.x += (cx * K - E.cam.x) * Math.min(1, dt / 900); E.cam.z += (cz * K - E.cam.z) * Math.min(1, dt / 900);
    if (t > 15600 && !E.msg.a) { E.msg.a = 1; HK.hud.banner('Nước triều rút', 'Bãi cọc nhô lên, thuyền giặc mắc cọc, vỡ nát', 3600); drumRoll(10, 0); }
    if (t > 19500 && !E.msg.b) { E.msg.b = 1; HK.hud.banner('Phục binh hai bờ', 'Tên lửa bắn ra từ rừng sú vẹt', 3000); }
    if (t > 29000) {
      E.on = false; E.cam = null; TIDE.ov = null; HK.input.enabled = true; for (const l of F.lure) l.o.visible = false;
      HK.hud.banner('Hắc Vân Tử Sĩ nhảy lên bờ', 'Gặp Ngô Quyền ở Đài Chỉ Huy', 4200);
      for (const sh of F.ships) if (!sh.guide) sh.fire = Math.max(sh.fire, 0.6);
    }
  }
  function volley() {
    const F = FLEET, tg = F.ships.filter(s => !s.guide && s.o.visible); if (!tg.length) return;
    for (let i = 0; i < 4; i++) {
      const s = tg[(Math.random() * tg.length) | 0], north = Math.random() < 0.5, x0 = s.x + HK.rnd(-600, 600), z0 = north ? bankN(x0) - HK.rnd(60, 260) : bankS(x0) + HK.rnd(60, 260);
      EVT.arrows.push({ x0, z0, x1: s.x + HK.rnd(-120, 120), z1: s.z + HK.rnd(-40, 40), t: 0, d: HK.rnd(900, 1300), s, sp: null });
    }
    whoosh();
  }
  const ARROW_SP = [];
  function stepArrows(dt) {
    const L = EVT ? EVT.arrows : []; if (!L) return;
    for (let i = L.length - 1; i >= 0; i--) {
      const a = L[i]; a.t += dt; const u = Math.min(1, a.t / a.d), x = a.x0 + (a.x1 - a.x0) * u, z = a.z0 + (a.z1 - a.z0) * u, y = 40 + Math.sin(u * Math.PI) * 360 + 60 * u;
      if (!a.sp) { a.sp = ARROW_SP.pop() || (() => { const m = new THREE.SpriteMaterial({ map: HK.art.glow(), color: 0xffa040, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }); const s = new THREE.Sprite(m); s.scale.set(60, 60, 1); s.renderOrder = 7; HK.R.scene.add(s); return s; })(); a.sp.visible = true; }
      a.sp.position.set(x * K, y * K, z * K);
      if (u >= 1) { a.sp.visible = false; ARROW_SP.push(a.sp); L.splice(i, 1); if (a.s) { a.s.fire = Math.min(1, a.s.fire + 0.05); HK.fx.embers(x * K, (70) * K, z * K, { n: 6, r0: 40, up1: 0.4 }); } }
    }
  }
  // âm thanh trận đánh (tự tổng hợp)
  function drumRoll(n, delay) { const A = HK.audio; if (!A || !A.on || !A.ctx || HK.CFG.sfx === false) return; const ctx = A.ctx, t0 = ctx.currentTime + (delay || 0);
    for (let i = 0; i < n; i++) { const t = t0 + i * (0.42 - i * 0.012), o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(92, t); o.frequency.exponentialRampToValueAtTime(48, t + 0.32); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.34, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5); o.connect(g); g.connect(A.sfx); o.start(t); o.stop(t + 0.55);
      const src = ctx.createBufferSource(), gn = ctx.createGain(), lp = ctx.createBiquadFilter(); src.buffer = A.noise; lp.type = 'lowpass'; lp.frequency.value = 700; gn.gain.setValueAtTime(0.0001, t); gn.gain.exponentialRampToValueAtTime(0.12, t + 0.005); gn.gain.exponentialRampToValueAtTime(0.0001, t + 0.12); src.connect(lp); lp.connect(gn); gn.connect(A.sfx); src.start(t, Math.random()); src.stop(t + 0.14); } }
  function crack() { const A = HK.audio; if (!A || !A.on || !A.ctx || HK.CFG.sfx === false) return; const ctx = A.ctx, t = ctx.currentTime;
    for (let i = 0; i < 3; i++) { const src = ctx.createBufferSource(), g = ctx.createGain(), bp = ctx.createBiquadFilter(), t0 = t + i * HK.rnd(0.05, 0.12); src.buffer = A.noise; bp.type = 'bandpass'; bp.frequency.value = HK.rnd(500, 1400); bp.Q.value = 2.2; g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.22, t0 + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.18); src.connect(bp); bp.connect(g); g.connect(A.sfx); src.start(t0, Math.random()); src.stop(t0 + 0.2); } }
  function whoosh() { const A = HK.audio; if (!A || !A.on || !A.ctx || HK.CFG.sfx === false) return; const ctx = A.ctx, t = ctx.currentTime, src = ctx.createBufferSource(), g = ctx.createGain(), bp = ctx.createBiquadFilter(); src.buffer = A.noise; bp.type = 'bandpass'; bp.frequency.setValueAtTime(2600, t); bp.frequency.exponentialRampToValueAtTime(700, t + 0.5); bp.Q.value = 1.2; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.05, t + 0.05); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.55); src.connect(bp); bp.connect(g); g.connect(A.sfx); src.start(t, Math.random()); src.stop(t + 0.6); }

  // ======================= BẢN ĐỒ NHỎ =======================
  function miniMap(ITEMS) {
    const S = 420, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), k = S / W, img = g.createImageData(S, S);
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
      const x = (i + 0.5) / k, z = (j + 0.5) / k, p = (j * S + i) * 4, rr = hyp(x - MC, z - MC); let r = 96, gg = 132, b = 64;
      if (inForest(x, z)) { r = 64; gg = 102; b = 50; }
      if (inMang(x, z)) { r = 58; gg = 96; b = 58; }
      if (rr > PLAY_R) { const t = HK.clamp((rr - PLAY_R) / 900, 0, 1); r = 96 - 30 * t; gg = 132 - 40 * t; b = 64 - 14 * t; }
      if (inSalt(x, z)) { r = 206; gg = 208; b = 200; }
      if (inField(x, z)) { r = 150; gg = 168; b = 96; }
      if (hyp(x - CAMP.x, z - CAMP.z) < CAMP.r * 0.9) { r = 150; gg = 128; b = 92; }
      if (roadD(x, z) < 70 || laneD(x, z) < 45) { r = 176; gg = 150; b = 104; }
      const wdd = waterD(x, z);
      if (wdd < 0) { const d = -wdd, sea = HK.clamp((x - 11500) / 2500, 0, 1); r = (74 - 24 * sea) - Math.min(14, d * 0.01); gg = (104 + 4 * sea) - Math.min(16, d * 0.01); b = (96 + 26 * sea) - Math.min(8, d * 0.005); }
      if (onBridge(x, z)) { r = 150; gg = 112; b = 70; }
      if (onBar(x, z)) { r = 168; gg = 156; b = 118; }
      img.data[p] = r; img.data[p + 1] = gg; img.data[p + 2] = b; img.data[p + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    g.fillStyle = 'rgba(120,80,34,.95)';
    for (const it of ITEMS) if (it.e.k === 'build' && it.e.fp) { const Pf = HK.SP.foot(it.key, it.x, it.z, it.s, it.flip, 0.8); g.beginPath(); Pf.forEach(([x, z], i) => i ? g.lineTo(x * k, z * k) : g.moveTo(x * k, z * k)); g.closePath(); g.fill(); }
    g.fillStyle = '#6a5a48'; for (const s of ISLES) if (s.tower) { g.beginPath(); g.arc(s.x * k, s.z * k, s.r * k * 0.9, 0, TAU); g.fill(); }
    g.strokeStyle = 'rgba(60,40,24,.8)'; g.lineWidth = 1; for (let x = STK_X0; x < STK_X1; x += 160) { g.beginPath(); g.moveTo(x * k, (bankN(x) + 60) * k); g.lineTo(x * k, (bankS(x) - 60) * k); g.setLineDash([2, 3]); g.stroke(); } g.setLineDash([]);
    g.fillStyle = '#d9a441'; for (const P of [PLAT, DRUM5, MIEU]) { g.beginPath(); g.arc(P.x * k, P.z * k, 5, 0, TAU); g.fill(); }
    return c;
  }

  // ======================= MỖI KHUNG HÌNH =======================
  let tideEl = null, tideT = 0;
  function tideUI() {
    if (!tideEl) { const mw = document.getElementById('miniWrap'); if (!mw) return; tideEl = document.createElement('div'); tideEl.id = 'bdTide';
      tideEl.style.cssText = 'position:relative;margin:4px auto 0;width:max-content;max-width:190px;padding:3px 10px;border-radius:999px;background:rgba(32,22,12,.72);border:1px solid rgba(232,192,112,.55);color:#f6e2b0;font:700 12px var(--f-body,sans-serif);white-space:nowrap;pointer-events:none;text-align:center';
      mw.insertAdjacentElement('afterend', tideEl); }
    const n = tideNatural(), m = Math.floor(n.left / 60), s = Math.floor(n.left % 60), tt = m + ':' + String(s).padStart(2, '0');
    const txt = EVT && EVT.on ? 'Con nước: trận đánh' : n.st === 'low' ? 'Nước ròng · lên sau ' + tt : n.st === 'rise' ? 'Nước đang lên · ' + tt : n.st === 'high' ? 'Nước lớn · rút sau ' + tt : 'Nước đang rút · ' + tt;
    if (tideEl.textContent !== txt) tideEl.textContent = txt;
  }
  function tideApply(dt) {
    const n = tideNatural(), o = TIDE.ov || n;
    const target = o.low; TIDE.low += (target - TIDE.low) * Math.min(1, dt / (TIDE.ov ? 120 : 600));
    TIDE.state = n.st; TIDE.left = n.left;
    TIDE.uLow.value = TIDE.low; TIDE.uTO.value = TIDE_TO * TIDE.low; TIDE.uFlow.value += ((o.flow != null ? o.flow : n.flow) - TIDE.uFlow.value) * Math.min(1, dt / 1500);
    if (STK) STK.g.position.y = -(1 - TIDE.low) * STAKE_TOP;
    // doi cát: chặn khi nước lên (chỉ đổi khi cần)
    const WD = HK.world; if (!WD || !WD.grid) return;
    if (!TIDE.cells) { TIDE.cells = []; const C = WD.C || 50; for (let j = 0; j < WD.gh; j++) for (let i = 0; i < WD.gw; i++) { const x = (i * C + C / 2) / K, z = (j * C + C / 2) / K; if (onBar(x, z, 20) && inWater(x, z, -30) && WD.grid[j * WD.gw + i] !== 1) TIDE.cells.push(j * WD.gw + i); } }
    const high = TIDE.low < 0.35;
    if (high !== TIDE.barHigh) { TIDE.barHigh = high; for (const k of TIDE.cells) WD.grid[k] = high ? 1 : 0;
      const G = HK.game, h = G && G.hero; if (high && h && onBar(h.x / K, h.z / K, 30) && inWater(h.x / K, h.z / K, -30)) { const to = hyp(h.x / K - BAR0.x, h.z / K - BAR0.z) < hyp(h.x / K - BAR1.x, h.z / K - BAR1.z) ? { x: BAR0.x - 140, z: BAR0.z + 90 } : { x: BAR1.x + 160, z: BAR1.z }; h.x = to.x * K; h.z = to.z * K; G.moveTo = null; G.path = []; HK.fx.dust && HK.fx.dust(h.x, h.z, { n: 10 }); HK.hud && HK.hud.log('Nước lên! Bạn vội lội vào bờ.', 'dim'); } }
  }
  const qPassed = id => { const G = HK.game, S = G && G.dbg ? G.dbg.save() : null; if (!S || !S.q) return false; const i = HK.QUESTS.findIndex(q => q.id === id); return i >= 0 && i < S.q.i; };
  // quái của nhiệm vụ chính (Tử Sĩ, Đô Đốc): nhận việc xong mới sinh, như vùng quái nhiệm vụ của su_viet.js
  let mqT = 0;
  function mqStep(dt) {
    if ((mqT -= dt) > 0) return; mqT = 1200;
    const api = HK.SQ && HK.SQ.api, WD = HK.world; if (!api || !api.G || !api.G.started || !api.spawnMob || !WD.regions) return;
    for (const r of WD.regions) { if (!r.active) continue;
      if (!r.active()) { r._done = false; continue; }
      if (api.G.mobs.some(m => m.alive && m.region === r)) r._done = true;
      else if (!r._done) { r._done = true; for (let i = 0; i < r.count; i++) api.spawnMob(r); } }
  }
  let fireT = 0;
  function update(dt) {
    U.uT.value = HK.now; KIT.billsUpdate(dt); HK.SP.update();
    const G = HK.game;
    tideApply(dt); if ((tideT -= dt) < 0) { tideT = 500; tideUI(); }
    if (G && G.started && INIT && !INIT.done) { INIT.done = true; INIT.passed = qPassed('q50'); if (INIT.passed) wreckState(); }
    if (G && G.started && INIT && INIT.done && !INIT.passed && !EVT && qPassed('q50') && !(HK.hud && HK.hud.dlgOpen)) { INIT.passed = true; startBattle(); }
    if (G && G.started) mqStep(dt);
    if (EVT && EVT.on) battleStep(dt);
    else if (FLEET && INIT && INIT.passed) { fireT += dt; for (const sh of FLEET.ships) if (!sh.guide && sh.o.visible) { sh.fire = Math.max(0.18, sh.fire - dt * 0.00002); placeShip(sh); if (sh.fire > 0.15 && Math.random() < dt * 0.0008 * sh.fire && HK.cam && hyp(HK.cam.tx - sh.x * K, HK.cam.tz - sh.z * K) < 3200) HK.fx.cloud && HK.fx.cloud(sh.x * K, 100, sh.z * K - 30, { kind: 'smoke', n: 1, size: 160, life: 4200, up: 0.045, sp: 0.012, r0: 30, color: 0x5a544e, color2: 0x2a2826 }); } stepArrows(dt); }
    // thuyền cầu phao, thuyền neo: dập dềnh
    const t = HK.now; for (let i = 0; i < BRIDGE_BOATS.length; i++) BRIDGE_BOATS[i].userData.body.rotation.x = 0.03 * Math.sin(t * 0.0015 + i);
    for (let i = 0; i < CANOES.length; i++) { const o = CANOES[i].obj; if (o) { o.userData.body.rotation.x = 0.05 * Math.sin(t * 0.0014 + i * 1.3); o.position.y = WATER_Y + 9 + 1.2 * Math.sin(t * 0.0011 + i); } }
    if (LIFE && G && G.started) lifeStep(dt);
  }
  function lifeStep(dt) {
    const L = LIFE, cx = HK.cam.tx, cz = HK.cam.tz, night = HK.R.night || 0; L.t += dt;
    const Rr = HK.R, el = Rr.renderer.domElement, sc = el.height * 0.5 * Rr.camera.projectionMatrix.elements[5];
    if (L.torch) { L.torch.uniforms.uN.value = HK.smooth(0.12, 0.55, night); L.torch.uniforms.uScale.value = sc; }
    for (const k of L.smoke) { if ((k.t -= dt) > 0) continue; k.t = 1100 + Math.random() * 900 + night * 1500; if (Math.abs(k.x - cx) > 1900 || Math.abs(k.z - cz) > 1500 || !HK.fx.cloud) continue;
      HK.fx.cloud(k.x + HK.rnd(-20, 20), k.y, k.z - 30, { kind: 'smoke', n: 2, size: 120, life: 4200, up: 0.045, sp: 0.012, r0: 14, color: k.dark ? 0x7a746c : 0xb8b4ac, color2: k.dark ? 0x4a4640 : 0x8a8680 }); }
    const B = L.birds;
    if (B) {
      if (!B.on && (B.t -= dt) < 0 && night < 0.35) { const ang = HK.rnd(-0.6, 0.6) + (Math.random() < 0.5 ? 0 : Math.PI), sp = 0.24; B.vx = Math.cos(ang) * sp; B.vz = Math.sin(ang) * sp * 0.5; B.x = cx - Math.cos(ang) * 2400; B.z = cz - 300 - Math.sin(ang) * 1200; B.on = true; B.life = 19000; B.flock.forEach(f => { f.sp.visible = true; f.sp.material.map.repeat.x = (B.vx < 0 ? -1 : 1) * 0.25; }); }
      if (B.on) { B.x += B.vx * dt; B.z += B.vz * dt; B.life -= dt;
        for (const f of B.flock) { const fr = Math.floor((L.t * 0.007 + f.ph * 4)) % 4; f.sp.material.map.offset.x = B.vx < 0 ? (fr + 1) * 0.25 : fr * 0.25; f.sp.position.set(B.x + f.dx + Math.sin(L.t * 0.0008 + f.ph) * 60, 660 + f.dz * 0.4 + Math.sin(L.t * 0.0014 + f.ph) * 28, B.z + f.dz); }
        if (B.life < 0) { B.on = false; B.t = HK.rnd(10000, 22000); B.flock.forEach(f => f.sp.visible = false); } }
    }
    ambience(dt, night);
  }
  // âm thanh: sóng vỗ (mạnh gần biển), gió, hải âu kêu, chim rừng, dế đêm
  const AMB = { on: false, gT: 0, gust: 0, gull: 4000, bird: 3000, cr: 1500 };
  function ambience(dt, night) {
    const A = HK.audio; if (!A || !A.on || !A.ctx || !A.sfx || HK.CFG.sfx === false) return;
    const ctx = A.ctx, t = ctx.currentTime;
    if (!AMB.on) { AMB.on = true;
      const src = ctx.createBufferSource(); src.buffer = A.noise; src.loop = true;
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 480; const g1 = AMB.wave = ctx.createGain(); g1.gain.value = 0;
      const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 900; bp.Q.value = 0.5; const g2 = AMB.wind = ctx.createGain(); g2.gain.value = 0;
      src.connect(lp); lp.connect(g1); g1.connect(A.sfx); src.connect(bp); bp.connect(g2); g2.connect(A.sfx); src.start(); }
    if ((AMB.gT -= dt) < 0) { AMB.gT = HK.rnd(3000, 8000); AMB.gust = HK.rnd(0.25, 1); }
    const x = HK.cam.tx / K, z = HK.cam.tz / K, nearW = HK.clamp(1 - waterD(x, z) / 900, 0, 1), sea = HK.clamp((x - 10000) / 3000, 0, 1);
    const swell = 0.55 + 0.45 * Math.sin(t * 0.9) * Math.sin(t * 0.37 + 1);
    AMB.wave.gain.setTargetAtTime((0.012 + 0.05 * sea) * nearW * swell, t, 0.4); AMB.wind.gain.setTargetAtTime(0.006 + 0.016 * AMB.gust, t, 1);
    if (night < 0.4 && sea > 0.2 && (AMB.gull -= dt) < 0) { AMB.gull = HK.rnd(3500, 9000); gull(ctx, A.sfx, t, 0.03); }
    if (night > 0.3 && (AMB.cr -= dt) < 0) { AMB.cr = HK.rnd(600, 1800); cricket(ctx, A.sfx, t, 0.018 * night); }
  }
  function gull(ctx, out, t, v) { const n = 2 + ((Math.random() * 3) | 0), f0 = HK.rnd(1500, 2100); for (let i = 0; i < n; i++) { const t0 = t + i * HK.rnd(0.22, 0.32), o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sawtooth'; const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f0 * 1.4; bp.Q.value = 4; o.frequency.setValueAtTime(f0 * 1.25, t0); o.frequency.exponentialRampToValueAtTime(f0 * 0.8, t0 + 0.18); g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(v, t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.2); o.connect(bp); bp.connect(g); g.connect(out); o.start(t0); o.stop(t0 + 0.22); } }
  function cricket(ctx, out, t, v) { const f = HK.rnd(4300, 5200), n = 3 + ((Math.random() * 4) | 0); for (let i = 0; i < n; i++) { const t0 = t + i * 0.055, o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(v, t0 + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.04); o.connect(g); g.connect(out); o.start(t0); o.stop(t0 + 0.05); } }

  HK.MAPS = HK.MAPS || {};
  HK.MAPS.bachdang = { id: 'bachdang', name: 'Sông Bạch Đằng', chapter: 'Chương 5', sub: 'Năm 938 · Cửa sông Bạch Đằng', welcome: 'Sông Bạch Đằng', music: 'lang', W: W * K, H: H * K, height: (x, z) => heightK(x / K, z / K) * K, build, tex: TEX,
    mobs: ['lamtac', 'horunglim', 'tete', 'doihang', 'thuyquy', 'docthuy', 'haitac', 'hoatieu', 'haichu', 'tusi', 'dodoc', 'hoatieutr'], preload: ['glb/onglai', 'glb/tuongngua', 'glb/xathu'],
    reviveText: 'Trọng thương! Dân chài vớt bạn lên thuyền, đưa về bến xóm chài…', update };
  // vị trí chính (đv thế giới) cho tệp nội dung
  HK.BD = { K, P: { BEN: { x: BEN.x * K, z: BEN.z * K }, CAMP: { x: CAMP.x * K, z: CAMP.z * K }, PLAT: { x: PLAT.x * K, z: PLAT.z * K }, HM: { x: HM.x * K, z: HM.z * K }, TIMBER: { x: TIMBER.x * K, z: TIMBER.z * K } },
    tide: () => ({ low: TIDE.low, state: TIDE.state, left: TIDE.left }), onBar: (x, z, p) => onBar(x / K, z / K, p), inWater: (x, z, p) => inWater(x / K, z / K, p),
    S: {
      che: [[-900, -300], [-300, -700], [500, -560], [1200, -200], [-1600, 400], [900, 500]].map(([dx, dz]) => [(TIMBER.x + dx) * K, (TIMBER.z + dz) * K]),           // búp chè rừng
      ngao: [[9400, 0], [10100, 0], [10800, 0], [11400, 0], [12000, 0], [8900, 0], [11700, 0]].map(([x]) => { const z = bankS(x) + 40; return [x * K, z * K]; }),   // ngao trên bãi bồi (lúc nước ròng)
      dau: [[-2000, 300], [-1100, -500], [300, 700], [1500, -350], [2200, 250]].map(([dx, dz]) => [(FOREST.x + dx) * K, (FOREST.z + dz) * K]),                    // nhựa cây dầu trong Rừng Lim
      lua: BEACONS.map(([x, z]) => [x * K, z * K]),                                                                                                               // đống lửa hiệu
      dentrang: [[MIEU.x - 260, MIEU.z + 760], [VIL.x + 520, VIL.z + 620], [JETTY.x - 500, JETTY.z + 200]].map(([x, z]) => [x * K, z * K]),                      // nhang đèn (miếu)
      hoatieu: [(11300) * K, (bankS(11300) + 520) * K]
    } };
})(window.HK);
