/* =====================================================================
   maps/melinh.js — CHƯƠNG 3: LĨNH NAM · ĐẤT MÊ LINH (thời Hai Bà Trưng) — bản 1
   Đồng bằng ven sông Hát, quê hương Hai Bà. Nghĩa quân đóng doanh trại giữa đồng, chờ hiệu trống dấy binh.
     Tây     : sông Hát chảy dọc từ bắc xuống nam, Bến Hát Môn (chỗ thuyền từ Cổ Loa cập bến)
     Tây giữa: Đền Hát Môn trên gò, đàn thề của Hai Bà, trống đồng, voi đá
     Giữa    : Doanh Trại Nghĩa Quân (rào cọc, lều, sân tập, tháp canh, trống trận)
     Đông    : Bãi Voi + Ao Voi (voi chiến của nghĩa quân)
     Bắc     : Rừng Cọ (hổ, sói) · Đông bắc: Đồi Sim (Hắc Vân Độc Sư)
     Đông nam: Trại Hắc Vân (Hữu Sứ cầm đầu) · Tây nam: Làng Mê Linh, ruộng, ao làng
   Tỉ lệ như Cổ Loa: toạ độ trong tệp là đv thiết kế, ra thế giới nhân K. Mặt đất, nước, đường dùng chung cách tô với Cổ Loa.
   ===================================================================== */
(function (HK) {
  'use strict';
  const W = 16000, H = 16000, MC = 8000, PLAY_R = 7300;
  const K = 1.4;
  const U = { uT: { value: 0 } };
  const R = HK.seeded(3307), sr = (a, b) => a + R() * (b - a), pick = a => a[(R() * a.length) | 0];
  const TAU = Math.PI * 2;
  const hyp = (a, b) => Math.sqrt(a * a + b * b);

  // ======================= ẢNH CẢNH VẬT RIÊNG CHƯƠNG 3 =======================
  // Lấy từ Võ Lâm 2 (nhà tù trưởng mái tranh, vách đá, cổng đá, rào cọc, đồ trại lính, guồng tơ, nong tằm, cây đa cổ thụ, bằng lăng, cam…)
  // và Nguyệt Ảnh Truyền Thuyết (nhà sàn tre, cầu tàu sàn gỗ, đá rêu, luống màu…). Gói trong spr/ml_atlas0.webp (trang game giới hạn số tệp),
  // dựng bản đồ thì cắt ra từng ảnh như tệp riêng (công cụ: _tools/ml_sprcat.py). Không đụng spr.json chung.
  const ML_SPR = {"ml_nhatruong":{"k":"build","w":634.5,"h":453.7,"ax":0.5017,"ay":0.1757,"px":[482,345],"fp":[[-278.7,37.5],[26.2,128.3],[278.7,-37.5],[-26.2,-128.3]]},"ml_nsan0":{"k":"build","w":531.8,"h":414.1,"ax":0.4789,"ay":0.5233,"px":[379,295],"fp":[[-252.5,86.4],[-117.7,351.7],[252.5,-86.4],[117.7,-351.7]]},"ml_nsan1":{"k":"build","w":533.9,"h":451.5,"ax":0.488,"ay":0.481,"px":[380,322],"fp":[[-253.1,87.3],[-118.2,352.5],[253.1,-87.3],[118.2,-352.5]]},"ml_nsan2":{"k":"build","w":620.6,"h":601.3,"ax":0.3181,"ay":0.2633,"px":[424,411],"fp":[[-182.4,-59.3],[-42.3,254.8],[182.4,59.3],[42.3,-254.8]]},"ml_nsan6":{"k":"build","w":536.1,"h":414.1,"ax":0.478,"ay":0.4444,"px":[367,283],"fp":[[-255.2,-139.6],[115.0,298.4],[255.2,139.6],[-115.0,-298.4]]},"ml_cauca1":{"k":"prop","w":533.9,"h":491.1,"ax":0.5,"ay":0.2,"px":[427,393]},"ml_cauca2":{"k":"prop","w":520.0,"h":447.3,"ax":0.5,"ay":0.2,"px":[416,358]},"ml_rom1":{"k":"prop","w":209.7,"h":115.6,"ax":0.3342,"ay":0.0093,"px":[210,116]},"ml_rom2":{"k":"prop","w":254.7,"h":110.2,"ax":0.2857,"ay":0.0194,"px":[255,110]},"ml_xamay":{"k":"prop","w":100.6,"h":110.2,"ax":0.5,"ay":0.12,"px":[101,110],"r":30},"ml_tam":{"k":"prop","w":453.5,"h":148.8,"ax":0.4387,"ay":0.0187,"px":[453,149]},"ml_cui":{"k":"prop","w":203.3,"h":103.8,"ax":0.5,"ay":0.18,"px":[203,104],"r":40},"ml_romleu":{"k":"prop","w":269.6,"h":273.9,"ax":0.5,"ay":0.1,"px":[243,247],"r":60},"ml_bao1":{"k":"prop","w":140.2,"h":66.3,"ax":0.5,"ay":0.2,"px":[140,66],"r":35},"ml_bao2":{"k":"prop","w":145.5,"h":105.9,"ax":0.5,"ay":0.2,"px":[146,106],"r":35},"ml_ro":{"k":"prop","w":420.5,"h":122.0,"ax":0.7341,"ay":0.0175,"px":[421,122],"r":25},"ml_phoido":{"k":"prop","w":351.0,"h":282.5,"ax":0.5,"ay":0.15,"px":[316,254],"r":30},"ml_phoilua":{"k":"prop","w":192.6,"h":266.4,"ax":0.5,"ay":0.15,"px":[193,266],"r":40},"ml_hopten":{"k":"prop","w":105.9,"h":119.8,"ax":0.2828,"ay":0.0089,"px":[106,120],"r":30},"ml_vukhi":{"k":"flat","w":332.8,"h":141.2,"ax":0.4952,"ay":0.6136,"px":[240,102],"fp":[[-164.8,12.2],[55.6,136.1],[164.8,-12.2],[-55.6,-136.1]]},"ml_vukhi2":{"k":"flat","w":226.8,"h":53.5,"ax":0.4835,"ay":0.68,"px":[181,43],"fp":[[-107.5,-26.2],[30.5,50.6],[107.5,26.2],[-30.5,-50.6]]},"ml_giado":{"k":"prop","w":280.3,"h":199.0,"ax":0.5,"ay":0.15,"px":[252,179],"r":50},"ml_goc":{"k":"prop","w":156.2,"h":111.3,"ax":0.7466,"ay":0.1346,"px":[156,111],"r":40},"ml_cuama":{"k":"prop","w":246.1,"h":252.5,"ax":0.5,"ay":0.15,"px":[221,227],"r":60},"ml_raocao":{"k":"prop","w":267.5,"h":419.4,"ax":0.5,"ay":0.08,"px":[227,357],"r":60},"ml_raogo":{"k":"prop","w":133.8,"h":126.3,"ax":0.5,"ay":0.1,"px":[134,126],"r":30},"ml_raotre":{"k":"prop","w":124.1,"h":151.9,"ax":0.5,"ay":0.1,"px":[124,152],"r":30},"ml_trongsung":{"k":"prop","w":281.4,"h":268.6,"ax":0.5,"ay":0.15,"px":[253,242],"r":70},"ml_thoc":{"k":"flat","w":566.0,"h":59.9,"ax":0.4981,"ay":0.5268,"px":[453,48],"fp":[[-273.4,6.1],[-147.1,44.5],[273.4,-6.1],[147.1,-44.5]]},"ml_dachong":{"k":"prop","w":211.9,"h":184.0,"ax":0.3182,"ay":0.0058,"px":[191,166],"r":60},"ml_dacong":{"k":"prop","w":329.6,"h":196.9,"ax":0.45,"ay":0.22,"px":[280,167],"r":80},"ml_tuongda":{"k":"prop","w":184.0,"h":205.4,"ax":0.5,"ay":0.12,"px":[166,185],"r":60},"ml_vach1":{"k":"build","w":419.4,"h":363.8,"ax":0.5115,"ay":0.3765,"px":[279,242],"fp":[[-197.4,-109.9],[120.4,219.9],[197.4,109.9],[-120.4,-219.9]]},"ml_vach2":{"k":"build","w":393.8,"h":203.3,"ax":0.5068,"ay":0.4579,"px":[281,145],"fp":[[-192.1,96.0],[-158.9,146.6],[192.1,-96.0],[158.9,-146.6]]},"ml_vach3":{"k":"build","w":295.3,"h":431.2,"ax":0.5036,"ay":0.1526,"px":[196,287],"fp":[[-145.5,-88.1],[141.2,100.3],[145.5,88.1],[-141.2,-100.3]]},"ml_mang":{"k":"flat","w":230.1,"h":165.9,"ax":0.5047,"ay":0.5419,"px":[166,119],"fp":[[-111.8,-85.5],[57.2,143.1],[111.8,85.5],[-57.2,-143.1]]},"ml_da1":{"k":"prop","w":297.5,"h":277.1,"ax":0.259,"ay":0.0232,"px":[268,249],"r":85},"ml_da2":{"k":"prop","w":118.8,"h":80.2,"ax":0.3423,"ay":0.0533,"px":[107,72],"r":75},"ml_da3":{"k":"prop","w":331.7,"h":179.8,"ax":0.7,"ay":0.0833,"px":[299,162],"r":55},"ml_da4":{"k":"prop","w":166.9,"h":104.9,"ax":0.4936,"ay":0.0612,"px":[150,94],"r":45},"ml_da5":{"k":"prop","w":168.0,"h":100.6,"ax":0.242,"ay":0.0745,"px":[151,91],"r":50},"ml_da6":{"k":"prop","w":194.7,"h":120.9,"ax":0.5604,"ay":0.0531,"px":[175,109],"r":45},"ml_soi1":{"k":"flat","w":158.4,"h":81.3,"ax":0.5068,"ay":0.5921,"px":[127,65],"fp":[[-74.9,31.4],[38.5,54.1],[74.9,-31.4],[-38.5,-54.1]]},"ml_soi2":{"k":"flat","w":278.2,"h":163.7,"ax":0.4962,"ay":0.5686,"px":[223,131],"fp":[[-131.6,-7.0],[39.6,99.5],[131.6,7.0],[-39.6,-99.5]]},"ml_ruongmau1":{"k":"flat","w":249.3,"h":157.3,"ax":0.5043,"ay":0.4932,"px":[180,113],"fp":[[-121.4,41.0],[-17.7,121.3],[121.4,-41.0],[17.7,-121.3]]},"ml_ruongmau2":{"k":"flat","w":445.1,"h":253.6,"ax":0.5072,"ay":0.5359,"px":[320,183],"fp":[[-212.9,19.2],[-26.8,202.4],[212.9,-19.2],[26.8,-202.4]]},"ml_ruongmau3":{"k":"flat","w":446.2,"h":253.6,"ax":0.5084,"ay":0.5338,"px":[321,183],"fp":[[-212.9,18.3],[-26.8,201.6],[212.9,-18.3],[26.8,-201.6]]},"ml_cau":{"k":"tree","w":439.8,"h":406.6,"ax":0.3747,"ay":0.0684,"px":[299,276],"r":35},"ml_duongxi1":{"k":"grass","w":150.9,"h":100.6,"ax":0.3972,"ay":0.0106,"px":[141,94]},"ml_duongxi2":{"k":"grass","w":112.4,"h":77.0,"ax":0.3524,"ay":0.0278,"px":[105,72]},"ml_lau3":{"k":"grass","w":140.2,"h":177.6,"ax":0.6031,"ay":0.1084,"px":[131,166]},"ml_covang":{"k":"grass","w":333.8,"h":247.2,"ax":0.5577,"ay":0.1299,"px":[312,231]},"ml_sim":{"k":"grass","w":170.1,"h":111.3,"ax":0.2642,"ay":0.1442,"px":[159,104]},"ml_hoatim":{"k":"bush","w":268.6,"h":258.9,"ax":0.6892,"ay":0.0661,"px":[242,233]},"ml_dalon":{"k":"tree","w":1266.5,"h":927.5,"ax":0.3327,"ay":0.0596,"px":[667,489],"r":95},"ml_cam":{"k":"tree","w":420.5,"h":419.4,"ax":0.3562,"ay":0.0383,"px":[268,267],"r":35},"ml_hong":{"k":"tree","w":668.8,"h":481.5,"ax":0.4736,"ay":0.1111,"px":[398,286],"r":40},"ml_dam":{"k":"tree","w":550.0,"h":594.9,"ax":0.5058,"ay":0.0234,"px":[327,354],"r":45},"ml_banglang":{"k":"tree","w":644.1,"h":561.8,"ax":0.412,"ay":0.0133,"px":[383,334],"r":45},"ml_du":{"k":"tree","w":302.8,"h":387.3,"ax":0.4488,"ay":0.047,"px":[193,247],"r":35}};
  const ML_ATLAS = {"ml_dalon":[0,0,0,667,489],"ml_nsan2":[0,669,0,424,411],"ml_cauca1":[0,1095,0,427,393],"ml_cauca2":[0,1524,0,416,358],"ml_raocao":[0,0,491,227,357],"ml_dam":[0,229,491,327,354],"ml_nhatruong":[0,558,491,482,345],"ml_banglang":[0,1042,491,383,334],"ml_nsan1":[0,1427,491,380,322],"ml_nsan0":[0,0,850,379,295],"ml_vach3":[0,1809,491,196,287],"ml_hong":[0,381,850,398,286],"ml_nsan6":[0,781,850,367,283],"ml_cau":[0,1150,850,299,276],"ml_cam":[0,1451,850,268,267],"ml_phoilua":[0,1721,850,193,266],"ml_phoido":[0,0,1147,316,254],"ml_da1":[0,318,1147,268,249],"ml_romleu":[0,588,1147,243,247],"ml_du":[0,833,1147,193,247],"ml_trongsung":[0,1028,1147,253,242],"ml_vach1":[0,1283,1147,279,242],"ml_hoatim":[0,1564,1147,242,233],"ml_covang":[0,0,1403,312,231],"ml_cuama":[0,1808,1147,221,227],"ml_tuongda":[0,314,1403,166,185],"ml_ruongmau2":[0,482,1403,320,183],"ml_ruongmau3":[0,804,1403,321,183],"ml_giado":[0,1127,1403,252,179],"ml_dacong":[0,1381,1403,280,167],"ml_dachong":[0,1663,1403,191,166],"ml_lau3":[0,1856,1403,131,166],"ml_da3":[0,0,1636,299,162],"ml_raotre":[0,1916,850,124,152],"ml_tam":[0,301,1636,453,149],"ml_vach2":[0,756,1636,281,145],"ml_soi2":[0,1039,1636,223,131],"ml_raogo":[0,1264,1636,134,126],"ml_ro":[0,1400,1636,421,122],"ml_hopten":[0,1823,1636,106,120],"ml_mang":[0,0,1800,166,119],"ml_rom1":[0,168,1800,210,116],"ml_ruongmau1":[0,380,1800,180,113],"ml_goc":[0,562,1800,156,111],"ml_rom2":[0,720,1800,255,110],"ml_xamay":[0,1942,0,101,110],"ml_da6":[0,977,1800,175,109],"ml_bao2":[0,1154,1800,146,106],"ml_cui":[0,1302,1800,203,104],"ml_sim":[0,1507,1800,159,104],"ml_vukhi":[0,1668,1800,240,102],"ml_da4":[0,0,1921,150,94],"ml_duongxi1":[0,152,1921,141,94],"ml_da5":[0,295,1921,151,91],"ml_da2":[0,1931,1636,107,72],"ml_duongxi2":[0,1910,1800,105,72],"ml_bao1":[0,448,1921,140,66],"ml_soi1":[0,590,1921,127,65],"ml_thoc":[0,719,1921,453,48],"ml_vukhi2":[0,1174,1921,181,43]};   // khóa: [trang, x, y, rộng, cao]
  async function mlAtlas() {
    const VL = HK.VL, pages = await Promise.all([0].map(i => new Promise(res => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = VL.base + 'spr/ml_atlas' + i + '.webp'; })));
    for (const k in ML_ATLAS) {
      const [p, x, y, w, h] = ML_ATLAS[k], path = 'spr/' + k + '.webp', img = pages[p]; if (!img) { console.warn('Không tải được spr/ml_atlas' + p + '.webp'); delete HK.SP.man[k]; continue; }
      if (VL.tex[path] && VL.tex[path].image) continue;
      const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(img, x, y, w, h, 0, 0, w, h);
      const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; VL.tex[path] = t;
    }
  }
  HK.ML_ATLAS = { SPR: ML_SPR, load: mlAtlas };   // chương 4 (Đầm Dạ Trạch), Vượt Ải dùng lại ảnh chương 3

  // ======================= NƯỚC: SÔNG HÁT, AO VOI, AO LÀNG =======================
  const riverX = z => 1900 + 240 * Math.sin(z / 2400 + 0.7) + 100 * Math.sin(z / 800 - 1.3), RIVER_W = 300;   // RIVER_W: nửa bề rộng
  const inRiver = (x, z, pad) => Math.abs(x - riverX(z)) < RIVER_W + (pad || 0);
  const PONDS = [{ id: 'aovoi', x: 12600, z: 8650, r: 430, ph: 0.4 }, { id: 'aolang', x: 6600, z: 11300, r: 300, ph: 1.7 }];
  const pondR = (p, a) => p.r * (1 + 0.1 * Math.sin(3 * a + p.ph) + 0.06 * Math.sin(5 * a + 2 * p.ph));
  const pondD = (p, x, z) => { const dx = x - p.x, dz = z - p.z; return hyp(dx, dz) - pondR(p, Math.atan2(dz, dx)); };   // âm = trong ao
  const inPond = (x, z, pad) => PONDS.some(p => pondD(p, x, z) < (pad || 0));
  const inWater = (x, z, pad) => inRiver(x, z, pad) || inPond(x, z, pad);
  const WATER_Y = 2;
  const bankN = (x, z) => 21 * HK.noise(x / 300 + 3.7, z / 300 - 1.9) + 7 * HK.noise(x / 95 - 8.1, z / 95 + 2.3);
  // khoảng cách tới bờ gần nhất (dương = trên bờ) — dùng cho mặt nạ nước
  const waterD = (x, z) => { let d = Math.abs(x - riverX(z)) - RIVER_W; for (const p of PONDS) { const dx = x - p.x, dz = z - p.z; if (dx > -900 && dx < 900 && dz > -900 && dz < 900) d = Math.min(d, pondD(p, x, z)); } return d; };

  // ======================= ĐỊA ĐIỂM =======================
  const WHARF = { x: riverX(9400) + RIVER_W + 190, z: 9400 };    // Bến Hát Môn
  const BEN = { x: WHARF.x + 330, z: WHARF.z + 70 };             // chỗ lên bờ khi tới từ Cổ Loa
  const ALTAR = { x: 4300, z: 7150 };                            // Đền Hát Môn
  const OATH = { x: ALTAR.x - 560, z: ALTAR.z + 640 };           // đàn thề trước đền
  const CAMP = { x: 7900, z: 7700 }, CAMP_R = 1200;              // Doanh Trại Nghĩa Quân
  const HQ = { x: CAMP.x + 480, z: CAMP.z - 450 };               // trướng chỉ huy (góc đông bắc trong trại)
  const DRUM = { x: CAMP.x + 200, z: CAMP.z - 230 };             // trống đồng của nghĩa quân (q23), trước trướng
  const SPAWN = { x: CAMP.x + 70, z: CAMP.z + 830 };
  const ELE = { x: 11700, z: 7750 };                             // Bãi Voi
  const TROUGH = { x: ELE.x + 420, z: ELE.z + 380 };             // máng nước voi (q18)
  const PALM = { x: 7300, z: 2950, rx: 3300, rz: 1250 };         // Rừng Cọ
  const inPalm = (x, z, pad) => { const u = (x - PALM.x) / (PALM.rx + (pad || 0)), v = (z - PALM.z) / (PALM.rz + (pad || 0)); return u * u + v * v < 1; };
  const HILL = { x: 12300, z: 4600, r: 1350 };                   // Đồi Sim
  const inHill = (x, z, pad) => hyp(x - HILL.x, (z - HILL.z) / 0.85) < HILL.r + (pad || 0);
  const HVC = { x: 12000, z: 12350 }, HVC_R = 950;               // Trại Hắc Vân
  const VIL = { x: 4900, z: 12150, r: 720 };                     // Làng Mê Linh
  const FIELDS = [{ x0: 4400, z0: 13050, x1: 5500, z1: 13900 }, { x0: 5950, z0: 13250, x1: 7300, z1: 14250 }, { x0: 7800, z0: 12900, x1: 9000, z1: 13850 }];
  const inField = (x, z, pad) => FIELDS.some(f => x > f.x0 - (pad || 0) && x < f.x1 + (pad || 0) && z > f.z0 - (pad || 0) && z < f.z1 + (pad || 0));
  const MULB = { x: 3500, z: 10900 };                            // nương dâu (nuôi tằm, dệt lụa)

  // ======================= ĐƯỜNG =======================
  const ROADS = [
    [[WHARF.x - 40, WHARF.z], [2900, 9260], [3900, 8920], [5000, 8460], [6100, 8020], [CAMP.x - CAMP_R - 120, 7720], [CAMP.x - 280, 7700]],   // bến → cổng tây doanh trại
    [[CAMP.x, CAMP.z + 320], [CAMP.x + 20, CAMP.z + CAMP_R + 200], [7600, 9900], [6900, 10650], [5950, 11450], [VIL.x + 260, VIL.z - 170]],  // cổng nam → làng
    [[CAMP.x + 280, CAMP.z - 20], [CAMP.x + CAMP_R + 150, 7660], [10000, 7620], [ELE.x - 560, ELE.z - 20]],                                   // cổng đông → bãi voi
    [[CAMP.x - 20, CAMP.z - 320], [CAMP.x - 40, CAMP.z - CAMP_R - 200], [7700, 5500], [7450, 4400], [7300, 3550]]                             // cổng bắc → rừng cọ
  ];
  const LANES = [
    [[5000, 8460], [4650, 8120], [ALTAR.x + 30, ALTAR.z + 560]],                                   // rẽ lên đền Hát Môn
    [[4560, 8050], [OATH.x + 120, OATH.z + 160]],                                                   // tới đàn thề
    [[ELE.x + 150, ELE.z - 460], [12000, 6400], [12200, 5550]],                                     // bãi voi → đồi sim
    [[10400, 7630], [10700, 9000], [11200, 10300], [HVC.x - 250, HVC.z - HVC_R - 80]],              // → trại Hắc Vân
    [[VIL.x - 380, VIL.z - 170], [3800, 11300], [3000, 10400], [WHARF.x + 120, WHARF.z + 170]],     // làng → bến
    [[VIL.x + 40, VIL.z + 430], [5000, 12950]],                                                     // làng → ruộng
    [[CAMP.x - 280, CAMP.z], [CAMP.x + 280, CAMP.z]], [[CAMP.x, CAMP.z - 320], [CAMP.x, CAMP.z + 320]]   // lối trong trại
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
  const RIVER_X0 = 3000 * K, RIVER_X1 = 3400 * K;   // Mê Linh: sông Hát ở phía tây (x nhỏ), ao voi / ao làng trong như hồ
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
    mat.customProgramCacheKey = () => 'mlground1' + (opt.hill ? 'h' : '');
    return mat;
  }
  // tường đất: cỏ trên thân, lối đất nện trên đỉnh, chân tường sẫm ẩm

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
    Object.assign(SP.man, ML_SPR); await mlAtlas();
    const ZONES = [
      { name: 'Đàn Thề Hát Môn', x: OATH.x, z: OATH.z, r: 430 }, { name: 'Đền Hát Môn', x: ALTAR.x, z: ALTAR.z + 200, r: 950 },
      { name: 'Bến Hát Môn', x: WHARF.x + 150, z: WHARF.z, r: 620 }, { name: 'Sông Hát', x: riverX(6000), z: 6000, r: 750 },
      { name: 'Trướng Chỉ Huy', x: HQ.x, z: HQ.z, r: 460 }, { name: 'Trống Đồng Nghĩa Quân', x: DRUM.x, z: DRUM.z, r: 200 }, { name: 'Doanh Trại Nghĩa Quân', x: CAMP.x, z: CAMP.z, r: CAMP_R + 160 },
      { name: 'Ao Voi', x: PONDS[0].x, z: PONDS[0].z, r: 560 }, { name: 'Bãi Voi', x: ELE.x + 250, z: ELE.z + 250, r: 1300 },
      { name: 'Rừng Cọ', x: PALM.x, z: PALM.z, r: 2700 }, { name: 'Đồi Sim', x: HILL.x, z: HILL.z, r: HILL.r + 250 },
      { name: 'Trại Hắc Vân', x: HVC.x, z: HVC.z, r: HVC_R + 250 }, { name: 'Nương Dâu', x: MULB.x, z: MULB.z, r: 620 }, { name: 'Ao Làng', x: PONDS[1].x, z: PONDS[1].z, r: 420 },
      { name: 'Làng Mê Linh', x: VIL.x, z: VIL.z, r: VIL.r + 520 }, { name: 'Ruộng Mê Linh', x: 6600, z: 13500, r: 1600 },
      { name: 'Đất Mê Linh', x: MC, z: MC, r: 20000 }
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
        if (inPalm(x, z, 250)) dark += 0.55;
        if (rc > PLAY_R - 400) dark += 0.4;
        const fc = fLerp(FC, x, z); let dry = Math.max(HK.smooth(0.15, 0.45, fLerp(FB, x, z)) * 0.8, HK.smooth(0.3, 0.55, fc) * 0.6);
        const dh = hyp(x - HILL.x, (z - HILL.z) / 0.85); if (dh < HILL.r + 350) dry = Math.max(dry, 0.75 * HK.smooth(HILL.r + 350, HILL.r - 350, dh) * (0.7 + 0.3 * HK.noise(x / 240, z / 240)));
        let dirt = HK.smooth(0.5, 0.7, fc) * 0.32 * HK.smooth(PLAY_R, PLAY_R - 600, rc);
        for (const y of (ybk.get(Math.floor(z / YB) * 100 + Math.floor(x / YB)) || [])) { const ux = (x - y[0]) / y[2]; if (ux > 1 || ux < -1) continue; const uz = (z - y[1]) / (y[2] * 0.8); if (uz > 1 || uz < -1) continue; const d = hyp(ux, uz); if (d < 1) dirt = Math.max(dirt, HK.smooth(1, 0.45, d) * y[3]); }
        // doanh trại, trại Hắc Vân, bãi voi: đất nện bởi người, voi
        const dc = hyp(x - CAMP.x, z - CAMP.z); if (dc < CAMP_R + 160) dirt = Math.max(dirt, 0.6 * HK.smooth(CAMP_R + 160, CAMP_R - 260, dc) * (0.72 + 0.28 * HK.noise(x / 260, z / 260)));
        const dv = hyp(x - HVC.x, z - HVC.z); if (dv < HVC_R + 200) dirt = Math.max(dirt, 0.82 * HK.smooth(HVC_R + 200, HVC_R - 300, dv));
        const de = hyp(x - ELE.x - 200, (z - ELE.z - 200) / 0.8); if (de < 1200) dirt = Math.max(dirt, 0.55 * HK.smooth(1200, 600, de) * (0.6 + 0.4 * HK.noise(x / 300 + 2, z / 300)));
        const rd = roadD(x, z), ld = laneD(x, z);
        const rw = 64 + 16 * HK.noise(x / 420 + 1.3, z / 420 - 7.1), lw = 33 + 9 * HK.noise(x / 300 - 4.2, z / 300 + 2.6);
        const rsR = rw - rd, rsL = lw - ld, rs = Math.max(rsR, rsL);
        let mud = !HK.DONGQUE && inField(x, z, 30) ? 0.9 : 0, wet = 0;
        let wdd = waterD(x, z); if (wdd < 300) wdd += bankN(x, z);
        if (wdd < 230) { wet = Math.max(wet, HK.smooth(230, 0, wdd) * 0.6); mud = Math.max(mud, HK.smooth(150, 0, wdd) * 0.65); }
        { const dp = pondD(PONDS[0], x, z); if (dp > -40 && dp < 460) mud = Math.max(mud, 0.6 * HK.smooth(460, 60, dp) * (0.6 + 0.4 * HK.noise(x / 160, z / 160))); }   // voi tắm: bờ ao lầy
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
      for (const pd of PONDS) { const g2 = new THREE.CircleGeometry(pd.r * 1.18 + WATER_PAD + 40, 56); g2.rotateX(-Math.PI / 2); g2.translate(pd.x, WATER_Y, pd.z); const m = new THREE.Mesh(g2, wm); m.renderOrder = -1.2; scene.add(m); }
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

    // --- Đền Hát Môn trên gò: nơi Hai Bà lập đàn thề trước khi dấy binh ---
    house('dinh_lang', ALTAR.x, ALTAR.z, { s: 0.6, dirt: 0.9 }); yards.push([ALTAR.x, ALTAR.z + 500, 620, 0.85]);
    put('voi_da', ALTAR.x - 360, ALTAR.z + 560, { rd: 50 }); put('voi_da', ALTAR.x + 400, ALTAR.z + 560, { flip: true, rd: 50 });
    put('den_da', ALTAR.x - 560, ALTAR.z + 380, { rd: 50 }); put('den_da', ALTAR.x + 600, ALTAR.z + 380, { rd: 50, flip: true });
    put('hac_dong', ALTAR.x - 250, ALTAR.z + 330, { rd: 40 }); put('hac_dong', ALTAR.x + 300, ALTAR.z + 330, { flip: true, rd: 40 });
    put('cay_neu', ALTAR.x - 180, ALTAR.z + 760, { s: 1.2, rd: 40 }); put('cay_neu', ALTAR.x + 260, ALTAR.z + 780, { s: 1.2, rd: 40 });
    for (const [dx, dz] of [[-700, 120], [720, 160], [-860, 520], [640, 720]]) for (let i = 0; i < 3; i++) put(pick(['hoagiay', 'bui_hoatrang', 'hoahong', 'sw_hoa']), ALTAR.x + dx + sr(-70, 70), ALTAR.z + dz + sr(-40, 40), { block: false, rd: 40, s: sr(0.62, 0.8) });
    // đàn thề: nền đá hoa văn Đông Sơn, trống đồng giữa đàn, cờ bốn góc, cột cờ lớn phía sau
    A('san_ds_lon', OATH.x, OATH.z, { s: 0.72 }); yards.push([OATH.x, OATH.z, 520, 0.8]);
    A('trong_dong', OATH.x, OATH.z - 20, { s: 0.9 });
    for (const [dx, dz] of [[-300, -150], [300, -150], [-300, 170], [300, 170]]) A('cho_co', OATH.x + dx, OATH.z + dz, { s: 0.8, block: false, flip: dx > 0 });
    house('cot_co', OATH.x - 60, OATH.z - 470, { s: 0.5, dirt: 0.75 });
    put('den_da', OATH.x - 460, OATH.z + 60, { rd: 40 }); put('den_da', OATH.x + 470, OATH.z + 60, { rd: 40, flip: true });

    // --- Doanh Trại Nghĩa Quân: rào cọc vòng quanh, bốn cổng, trướng chỉ huy, trống đồng, sân tập, lều ---
    const gateA = [0, Math.PI / 2, Math.PI, -Math.PI / 2];
    const nearGate = (a, w) => gateA.some(g => Math.abs(HK.angWrap(a - g)) < w);
    const CAMP_TORCH = [];
    for (let a = 0, i = 0; a < TAU; a += 0.115, i++) { if (nearGate(a, 0.19)) continue; const r = CAMP_R + sr(-25, 25), x = CAMP.x + Math.cos(a) * r, z = CAMP.z + Math.sin(a) * r; A('rao_coc', x, z, { s: 1.05, flip: R() < 0.5 }); if (i % 4 === 0) CAMP_TORCH.push([x, z]); }
    for (const g of gateA) { const c = Math.cos(g), s = Math.sin(g); for (const sg of [-1, 1]) { const x = CAMP.x + c * (CAMP_R + 40) - s * sg * 240, z = CAMP.z + s * (CAMP_R + 40) + c * sg * 240; A('cho_co', x, z, { s: 0.9, block: false, flip: sg > 0 }); A('den_tranh', x - c * 110, z - s * 110, { flip: sg > 0 }); } }
    for (const [g, sg] of [[Math.PI / 2, -1], [Math.PI, 1], [0, 1]]) { const c = Math.cos(g), s = Math.sin(g), x = CAMP.x + c * (CAMP_R - 230) - s * sg * 380, z = CAMP.z + s * (CAMP_R - 230) + c * sg * 380; near('nt_thapcanh', x, z, 80, { s: 0.6, flip: sg > 0, pad: 60, dirt: 0.6 }); }
    house('ml_nhatruong', HQ.x, HQ.z, { s: 0.85, dirt: 0.9 });   // trướng: nhà lớn mái tranh, nóc cài hoa văn đồng (VLTK2 Tây Nam)
    for (const dx of [-330, 330]) put('cho_co', HQ.x + dx, HQ.z + 300 + dx * 0.15, { s: 0.85, rd: 40, flip: dx > 0 });
    A('lat_da', DRUM.x, DRUM.z + 10, { s: 0.9, block: false }); A('trong_dong', DRUM.x, DRUM.z, { s: 1.05 }); yards.push([DRUM.x, DRUM.z, 300, 0.9]);
    put('trong_cai', HQ.x - 560, HQ.z + 120, { s: 0.85, rd: 40 }); put('gia_vk', CAMP.x - 230, CAMP.z - 200, { rd: 40 }); put('gia_vk', CAMP.x + 230, CAMP.z + 210, { rd: 40, flip: true });
    { const Y = { x: CAMP.x - 480, z: CAMP.z + 470 }; yards.push([Y.x, Y.z, 420, 0.9]);   // sân tập
      put('hinh_nom', Y.x - 150, Y.z - 120, { s: 0.9, rd: 40 }); put('hinh_nom', Y.x + 160, Y.z + 80, { s: 0.85, flip: true, rd: 40 }); put('coc_go', Y.x - 20, Y.z + 160, { rd: 40 });
      for (let i = 0; i < 3; i++) put('bia_tap', Y.x - 300 + i * 90, Y.z + 230 - i * 30, { rd: 40 }); put('gia_vk', Y.x + 260, Y.z - 140, { rd: 40 }); put('bu_nhin', Y.x + 250, Y.z + 230, { rd: 40 }); }
    for (const [a, r, k] of [[-2.75, 640, 'leu_go'], [-2.3, 720, 'nt_congdong'], [-1.9, 620, 'leu_go'], [-2.55, 380, 'leu_tranh'], [0.95, 700, 'leu_go'], [0.42, 770, 'leu_tranh']])
      near(k, CAMP.x + Math.cos(a) * r, CAMP.z + Math.sin(a) * r, 90, { s: HS[k] || 0.85, flip: Math.cos(a) > 0, pad: 55, dirt: 0.7 });
    { const KT = { x: CAMP.x + 330, z: CAMP.z + 300 };   // bếp trại
      put('bep_lua', KT.x, KT.z, { rd: 40 }); put('chum_nuoc', KT.x + 170, KT.z - 40, { rd: 40, s: 0.85 }); put('cho_chum', KT.x - 150, KT.z + 60, { rd: 40 }); put('thung_thoc', KT.x + 60, KT.z + 170, { rd: 40 });
      put('kho_lua', CAMP.x + 760, CAMP.z + 110, { rd: 50 }); put('kho_lua', CAMP.x - 760, CAMP.z + 120, { rd: 50, flip: true }); put('xe_lua', CAMP.x + 520, CAMP.z + 120, { rd: 40 });
      put('ml_cui', KT.x + 150, KT.z + 140, { rd: 40 }); put('ml_bao1', KT.x - 60, KT.z - 150, { rd: 40 }); put('ml_bao1', KT.x - 160, KT.z - 110, { rd: 40, flip: true }); }
    // hòm tên, bao lương cạnh kho; chông chắn ngựa trước bốn cổng; giàn tre phơi đồ sau lều
    put('ml_hopten', CAMP.x + 640, CAMP.z - 110, { rd: 40 }); put('ml_hopten', CAMP.x + 720, CAMP.z - 220, { rd: 40, flip: true }); put('ml_hopten', CAMP.x - 650, CAMP.z + 270, { rd: 40 });
    put('ml_bao1', CAMP.x - 840, CAMP.z + 260, { rd: 40 }); put('ml_giado', CAMP.x - 430, CAMP.z - 700, { rd: 50 }); put('ml_romleu', CAMP.x + 130, CAMP.z - 860, { rd: 50 });
    for (const g of gateA) { const c = Math.cos(g), sn = Math.sin(g); for (const sg of [-1, 1]) put('ml_cuama', CAMP.x + c * (CAMP_R + 260) - sn * sg * 320, CAMP.z + sn * (CAMP_R + 260) + c * sg * 320, { rd: 60, s: 0.9, flip: sg * (c + sn) > 0 }); }

    // --- Bến Hát Môn ---
    A('ml_cauca1', riverX(WHARF.z - 60) + RIVER_W + 30, WHARF.z - 60, { s: 0.72, block: false });   // cầu tàu sàn gỗ trên cọc vươn ra sông
    A('thuyen_mai', riverX(WHARF.z + 120) + 60, WHARF.z + 140, { block: false, s: 0.9 }); A('thuyen_chai', riverX(WHARF.z - 260) + 40, WHARF.z - 260, { block: false, flip: true });
    for (const z of [3600, 6200, 12300, 14800]) A(R() < 0.5 ? 'thuyen_chai' : 'thuyen_mai', riverX(z) + sr(-80, 80), z, { block: false, s: sr(0.75, 0.9), flip: R() < 0.5 });
    near('leu_tranh', WHARF.x + 280, WHARF.z - 430, 60, { s: 0.95, pad: 60 }); put('luoi_ca', WHARF.x + 160, WHARF.z + 420, { s: 0.9, rd: 50 }); put('ro_tre', WHARF.x + 300, WHARF.z + 520, { s: 0.75, rd: 40 });
    put('thung_chai', WHARF.x + 60, WHARF.z - 230, { rd: 40 }); put('den_tranh', WHARF.x + 150, WHARF.z - 170, { rd: 40 }); A('da_giat', riverX(WHARF.z + 300) + RIVER_W - 10, WHARF.z + 300, { block: false });
    yards.push([WHARF.x + 120, WHARF.z, 360, 0.55]); put('ml_rom1', WHARF.x + 380, WHARF.z - 200, { rd: 40 }); put('ml_phoido', WHARF.x + 420, WHARF.z + 300, { rd: 40, s: 0.85 });
    // xóm chài ven sông: nhà sàn tre (Nguyệt Ảnh), cầu tàu nhỏ, thuyền
    for (const [z, k, cz] of [[6700, 'ml_nsan1', 1], [12000, 'ml_nsan0', 2]]) { const x = riverX(z) + RIVER_W + 430;
      if (tryHouse(k, x, z, { s: 0.72, flip: false, pad: 70, dirt: 0.55 })) { A('ml_cauca' + cz, riverX(z + 260) + RIVER_W + 20, z + 260, { s: 0.6, block: false, flip: cz === 1 }   /* bản 94: cầu tàu đủ hai đoạn, đoạn nối thêm chìa ra sông (phía tây) */); put('luoi_ca', x + 300, z + 260, { rd: 40, s: 0.85 }); put('ml_ro', x + 220, z - 260, { rd: 40, s: 0.6 }); A('thuyen_chai', riverX(z + 380) + 60, z + 380, { block: false, s: 0.8 }); } }

    // --- Bãi Voi: chuồng voi mái tranh, đống rơm cỏ, máng nước, rào gỗ ---
    near('mai_tranh', ELE.x - 380, ELE.z - 560, 80, { s: 1.15, pad: 60, dirt: 0.7 }); near('leu_go', ELE.x + 640, ELE.z - 520, 80, { s: 1.0, pad: 60, dirt: 0.7, flip: true });
    for (const [dx, dz, k] of [[-640, -120, 'dong_rom'], [-560, 60, 'dong_rom'], [820, -120, 'chong_rom'], [-700, 300, 'chong_rom'], [760, 120, 'dong_rom']]) put(k, ELE.x + dx, ELE.z + dz, { rd: 50 });
    for (const [dx, dz] of [[-300, 520], [180, 620], [520, 40]]) A('rom_phoi', ELE.x + dx, ELE.z + dz, { block: false, s: sr(0.9, 1.2), flip: R() < 0.5 });
    A('van_go', TROUGH.x, TROUGH.z, { block: false, s: 0.9 }); put('chum_nuoc', TROUGH.x - 150, TROUGH.z - 40, { rd: 30, s: 0.9 }); put('xo_nuoc', TROUGH.x + 140, TROUGH.z + 30, { rd: 30 }); put('cho_chum', TROUGH.x + 40, TROUGH.z - 120, { rd: 30, s: 0.8 });
    for (let a = 0; a < TAU; a += 0.16) { const r = 1080 + sr(-30, 30), x = ELE.x + 200 + Math.cos(a) * r, z = ELE.z + 220 + Math.sin(a) * r * 0.82; if (Math.abs(HK.angWrap(a - Math.PI)) < 0.2 || Math.abs(HK.angWrap(a + 1.75)) < 0.2 || Math.abs(HK.angWrap(a - 2.0)) < 0.22 || inPond(x, z, 120)) continue; put('rao_go', x, z, { s: 0.95, rd: 60, flip: Math.sin(a) * Math.cos(a) > 0 }); }
    yards.push([ELE.x, ELE.z, 520, 0.6]);
    put('ml_romleu', ELE.x - 760, ELE.z - 330, { rd: 50 }); put('ml_romleu', ELE.x + 880, ELE.z + 330, { rd: 50, flip: true });
    for (const [dx, dz, k] of [[-420, 230, 'ml_rom2'], [330, -330, 'ml_rom1'], [700, 520, 'ml_rom2'], [-150, 700, 'ml_rom1']]) put(k, ELE.x + dx, ELE.z + dz, { rd: 50, flip: R() < 0.5 });
    put('ml_cui', ELE.x + 560, ELE.z - 230, { rd: 40 });

    // --- Đồi Sim: đá, sim, lán Hắc Vân phơi thuốc độc ---
    // vách đá rêu (VLTK2 Tây Nam) chạy quanh mép bắc gò, đá rêu cỏ (Nguyệt Ảnh) rải khắp, cổng đá cổ ở lối lên
    for (const [a, rr, k, sc] of [[-2.75, 0.98, 'ml_vach1', 1.0], [-2.2, 1.0, 'ml_vach3', 0.95], [-1.65, 1.04, 'ml_vach2', 1.15], [-1.15, 1.0, 'ml_vach1', 0.9], [-0.6, 0.98, 'ml_vach3', 0.9], [-0.1, 0.96, 'ml_vach2', 1.0], [2.75, 0.96, 'ml_vach1', 0.85]]) {
      const x = HILL.x + Math.cos(a) * HILL.r * rr, z = HILL.z + Math.sin(a) * HILL.r * 0.85 * rr; near(k, x, z, 120, { s: sc, flip: Math.cos(a) > 0, pad: 60, dirt: 0.25 }, 10); }
    const ROCK = ['ml_da1', 'ml_da3', 'ml_da2', 'ml_da4', 'ml_da5', 'ml_da6', 'ml_dachong', 'da_reu', 'ml_da1', 'ml_da3'];
    for (let i = 0; i < (low ? 30 : 46); i++) { const a = sr(0, TAU), r = Math.sqrt(R()) * HILL.r, x = HILL.x + Math.cos(a) * r, z = HILL.z + Math.sin(a) * r * 0.85; put(pick(ROCK), x, z, { rd: 90, s: sr(0.7, 1.05), flip: R() < 0.5, rk: 0.8 }); }
    for (let i = 0; i < (low ? 24 : 40); i++) { const a = sr(0, TAU), r = Math.sqrt(R()) * HILL.r * 1.05, x = HILL.x + Math.cos(a) * r, z = HILL.z + Math.sin(a) * r * 0.85; if (okP(x, z, 50)) A(pick(['ml_sim', 'ml_sim', 'ml_hoatim', 'ml_covang', 'bui4', 'ml_duongxi2']), x, z, { block: false, s: sr(0.8, 1.1), flip: R() < 0.5 }); }
    put('ml_dacong', 12430, 5640, { rd: 60, s: 0.95 }); put('ml_dachong', 11980, 5760, { rd: 60, s: 0.8 });
    { const L = { x: HILL.x + 260, z: HILL.z - 380 }; near('ml_nsan6', L.x, L.z, 120, { s: 0.72, pad: 60, dirt: 0.7 }); yards.push([L.x, L.z + 200, 380, 0.7]);   // lán thuốc: căn nhà sàn đổ nát
      for (const [dx, dz] of [[-440, 120], [460, 160], [-360, 520]]) put('ml_tuongda', L.x + dx, L.z + dz, { rd: 40, s: 0.85, flip: dx > 0 }); put('ml_giado', L.x + 420, L.z + 420, { rd: 40 });
      put('phoi_thuoc', L.x - 280, L.z + 240, { rd: 40 }); put('phoi_thuoc', L.x + 20, L.z + 330, { rd: 40, flip: true }); put('phoi_thuoc', L.x + 290, L.z + 210, { rd: 40 });
      put('cho_chum', L.x - 120, L.z + 420, { rd: 40 }); put('bep_lua', L.x + 160, L.z + 450, { rd: 40 }); put('totem2', L.x - 380, L.z + 60, { rd: 40 }); }

    // --- Trại Hắc Vân (đông nam): rào cọc, lều, đống lửa giữa trại ---
    const HV_GATE = Math.atan2(-HVC_R - 80, -250);
    for (let a = 0; a < TAU; a += 0.15) { if (Math.abs(HK.angWrap(a - HV_GATE)) < 0.24) continue; const r = HVC_R + sr(-40, 40), x = HVC.x + Math.cos(a) * r, z = HVC.z + Math.sin(a) * r * 0.92; if (hyp(x - MC, z - MC) < PLAY_R - 150) A('ml_raocao', x, z, { flip: -Math.sin(a) * Math.cos(a) < 0, s: 0.62 }); }
    for (const sg of [-1, 1]) { const g = HV_GATE + sg * 0.34, x = HVC.x + Math.cos(g) * (HVC_R + 200), z = HVC.z + Math.sin(g) * (HVC_R + 200) * 0.92; put('ml_cuama', x, z, { rd: 50, s: 0.9, flip: sg > 0 }); }
    A('bep_lua', HVC.x, HVC.z, { s: 1.3 });
    for (const [dx, dz, k, s, fl] of [[-520, -400, 'leu_go', 0.9], [470, -470, 'leu_tranh', 1, 1], [-640, 280, 'leu_tranh', 0.95], [560, 340, 'leu_go', 0.85, 1], [60, 660, 'leu_go', 0.8], [-150, -700, 'mai_tranh', 0.85]]) near(k, HVC.x + dx, HVC.z + dz, 70, { s, flip: !!fl, pad: 40, dirt: 0.8 });
    A('gia_vk', HVC.x - 260, HVC.z - 170); A('gia_vk', HVC.x + 290, HVC.z + 140, { flip: true }); A('ml_trongsung', HVC.x + 250, HVC.z - 270, { s: 0.85 });
    A('vo_ruou', HVC.x - 160, HVC.z + 240); A('thung_chai', HVC.x - 330, HVC.z + 80); A('totem1', HVC.x - 420, HVC.z - 120); A('totem1', HVC.x + 420, HVC.z - 60, { flip: true });
    for (const [dx, dz] of [[-300, 520], [330, -560], [-700, -60]]) A('den_tranh', HVC.x + dx, HVC.z + dz);
    for (const [dx, dz, k] of [[-380, 420, 'ml_vukhi'], [420, 300, 'ml_vukhi2'], [180, -520, 'ml_vukhi'], [-600, -280, 'ml_vukhi2']]) A(k, HVC.x + dx, HVC.z + dz, { block: false, flip: R() < 0.5 });
    put('ml_bao1', HVC.x + 120, HVC.z + 380, { rd: 30 }); put('ml_giado', HVC.x - 520, HVC.z + 560, { rd: 40 });

    // --- Làng Mê Linh: nhà sàn quây quanh sân, giếng, khung cửi dệt lụa, vườn rau ---
    yards.push([VIL.x, VIL.z, VIL.r * 0.6, 0.72]);
    { const VK = ['nha_san', 'nt_dan1', 'nha_san', 'nt_dan2', 'nha_san', 'mai_tranh', 'nt_dan1'], vh = [];
      for (let i = 0; i < 7; i++) { const a0 = -Math.PI / 2 + (i + 0.5) / 7 * TAU + 0.25;
        for (let t = 0; t < 18; t++) { const a = a0 + sr(-0.25, 0.25) * (t ? 1 : 0.2), r = VIL.r * sr(0.85, 1.08) + (t > 9 ? 140 : 0), k = t > 12 ? pick(VK) : VK[i], x = VIL.x + Math.cos(a) * r, z = VIL.z + Math.sin(a) * r * 0.85;
          const it = tryHouse(k, x, z, { s: HS[k] || 1, flip: Math.cos(a) < 0, pad: 75, dirt: 0.7 }); if (it) { vh.push(it); break; } } }
      put('gieng_da', VIL.x + 40, VIL.z - 30, { s: 0.95, rd: 50 }); put('chum_nuoc', VIL.x + 170, VIL.z + 110, { rd: 40, s: 0.85 });
      put('khung_cui', VIL.x - 230, VIL.z + 60, { rd: 40 }); put('khung_cui', VIL.x - 120, VIL.z + 200, { rd: 40, flip: true }); put('day_phoi', VIL.x + 260, VIL.z - 120, { rd: 40, s: 0.9 });
      put('dong_rom', VIL.x - 300, VIL.z - 180, { rd: 40 }); put('ro_tre', VIL.x + 80, VIL.z + 250, { rd: 40, s: 0.8 }); put('gian_bau', VIL.x + 330, VIL.z + 240, { rd: 40, s: 0.85 });
      for (const [dx, dz] of [[-420, -360], [380, -380], [-500, 320]]) put('den_tranh', VIL.x + dx, VIL.z + dz, { rd: 40 });
      for (let i = 0, g = 0; i < 12 && g < 2; i++) { const a = sr(0, TAU), r = VIL.r + sr(330, 450); if (garden(VIL.x + Math.cos(a) * r, VIL.z + Math.sin(a) * r * 0.85, sr(160, 200))) g++; }
      // nghề tằm tơ của đất Mê Linh: guồng quay tơ, nong tằm, giá phơi lụa; dây phơi áo, thúng tre
      put('ml_xamay', VIL.x - 340, VIL.z + 140, { rd: 40 }); put('ml_tam', VIL.x - 60, VIL.z + 330, { rd: 40, s: 0.55 }); put('ml_phoilua', VIL.x + 330, VIL.z + 40, { rd: 40 }); put('ml_phoilua', VIL.x + 420, VIL.z - 40, { rd: 40, flip: true });
      put('ml_phoido', VIL.x - 120, VIL.z - 320, { rd: 40, s: 0.85 }); put('ml_ro', VIL.x + 200, VIL.z + 300, { rd: 30, s: 0.55 });
      // luống rau màu quanh rìa làng (Nguyệt Ảnh)
      for (let i = 0, n = 0; i < 30 && n < 5; i++) { const a = sr(0, TAU), r = VIL.r + sr(380, 640), x = VIL.x + Math.cos(a) * r, z = VIL.z + Math.sin(a) * r * 0.85; if (okP(x, z, 90) && free0(x, z) && !inField(x, z, 120)) { A(pick(['ml_ruongmau1', 'ml_ruongmau2', 'ml_ruongmau3', 'ml_ruongmau2']), x, z, { block: false, s: sr(0.9, 1.15), flip: R() < 0.5 }); n++; } }
      WD.vilHouses = vh.length; }
    // nương dâu: hàng dâu thẳng lối, lán nuôi tằm
    { for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { const x = MULB.x - 520 + i * 190 + (j % 2) * 95, z = MULB.z - 300 + j * 170; if (okP(x, z, 60) && free0(x, z)) A(pick(['bui2', 'bui3', 'sw_chuoinho', 'bui2']), x, z, { s: sr(0.8, 1.0), flip: R() < 0.5, block: false }); }
      near('mai_tranh', MULB.x + 520, MULB.z - 380, 80, { s: 0.9, pad: 60, dirt: 0.6 }); put('ro_tre', MULB.x + 300, MULB.z + 280, { rd: 40, s: 0.8 }); put('day_phoi', MULB.x + 560, MULB.z + 120, { rd: 40, s: 0.85 });
      put('ml_tam', MULB.x + 700, MULB.z - 90, { rd: 40, s: 0.6 }); put('ml_phoilua', MULB.x + 360, MULB.z - 120, { rd: 40 }); put('ml_xamay', MULB.x + 760, MULB.z - 260, { rd: 40 }); put('ml_phoilua', MULB.x - 640, MULB.z + 330, { rd: 40, flip: true }); }

    // ======================= ĐỒ ĐẠC QUANH NHÀ =======================
    const NOGROW = ITEMS.filter(it => (it.e.k === 'build' || it.e.k === 'flat') && it.e.fp).map(it => SP.foot(it.key, it.x, it.z, it.s, it.flip, 1.15));
    const free = (x, z) => !NOGROW.some(Pf => SP.inPoly(Pf, x, z));
    const okProp = (x, z, rd) => free(x, z) && !wd.blocked(x, z) && pathD(x, z) > (rd || 110) && !inWater(x, z, 120) && !inField(x, z, 40);
    const prop = (k, x, z, o) => { if (!okProp(x, z, o && o.rd)) return false; A(k, x, z, Object.assign({ flip: R() < 0.5 }, o)); return true; };
    const YARDP = ['dong_rom', 'cui', 'chum_nuoc', 'vo_ruou', 'ro_tre', 'thung_thoc', 'xe_cut_kit', 'khung_cui', 'gian_bau', 'rao_tre', 'goc_cay', 'chong_rom', 'xo_nuoc', 'ml_cui', 'ml_xamay', 'ml_rom1'];
    const YTREE = ['sw_cau', 'sw_chuoi', 'chuoi1', 'sw_cau', 'ml_cam', 'sw_chuoi2', 'ml_cau'];
    for (const h of houses) {
      const Pf = h.P; if (!Pf || ['dinh_lang', 'doanh_trai', 'cot_co', 'nt_thapcanh', 'leu_go', 'leu_tranh', 'ml_nhatruong', 'nt_congdong', 'ml_nsan6'].includes(h.it.key) || h.it.key.startsWith('ml_vach')) continue;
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
    const CLEAR = [[SPAWN.x, SPAWN.z, 600], [BEN.x, BEN.z, 450], [CAMP.x, CAMP.z, CAMP_R + 120], [HVC.x, HVC.z, HVC_R + 60], [OATH.x, OATH.z, 520], [ELE.x + 150, ELE.z + 150, 820]];
    const okTree = (x, z, rd) => !CLEAR.some(c => hyp(x - c[0], z - c[1]) < c[2]) && free(x, z) && !wd.blocked(x, z) && pathD(x, z) > (rd || 130) && !inField(x, z, 60) && !inWater(x, z, 110) && hyp(x - MC, z - MC) < PLAY_R + 500;
    const tree = (k, x, z, o) => { if (!okTree(x, z, o && o.rd)) return false; A(k, x, z, Object.assign({ s: sr(0.85, 1.15), flip: R() < 0.5 }, o)); return true; };
    const TRE = ['tre1', 'tre2', 'tre3', 'tre5', 'tre2'];
    const grove = (cx, cz, n, r, keys, o) => { let got = 0; for (let t = 0; t < n * 6 && got < n; t++) { const a = sr(0, TAU), d = Math.sqrt(R()) * r; if (tree(pick(keys), cx + Math.cos(a) * d, cz + Math.sin(a) * d * 0.8, Object.assign({ rd: 120, s: sr(0.7, 0.92) }, o))) got++; } return got; };
    // đền trên gò: cây đa cổ thụ sau đền, gạo hai bên, lũy tre bọc sau lưng
    tree('ml_dalon', ALTAR.x - 160, ALTAR.z - 760, { s: 0.62, rd: 80 }); tree('ml_banglang', ALTAR.x - 980, ALTAR.z + 420, { s: 0.7 }); tree('ml_banglang', ALTAR.x + 1000, ALTAR.z + 460, { s: 0.66 }); tree('gao', ALTAR.x - 860, ALTAR.z - 120, { s: 0.85 }); tree('gao', ALTAR.x + 880, ALTAR.z - 80, { s: 0.85 });
    for (let a = -Math.PI * 0.95; a < -Math.PI * 0.05; a += sr(0.13, 0.19)) { const r = 1000 + sr(-60, 60); tree(pick(TRE), ALTAR.x + Math.cos(a) * r, ALTAR.z + 150 + Math.sin(a) * r * 0.8, { rd: 120, s: sr(0.66, 0.84) }); }
    grove(OATH.x - 650, OATH.z + 250, 3, 200, ['sw_cau', 'gao', 'hoe']);
    // làng: lũy tre bao quanh (hở lối vào), cây đa đầu làng, cau chuối trong làng
    { const rr = VIL.r + 330; let first = true;
      for (let a = sr(0, 0.3); a < TAU; a += sr(0.17, 0.24)) { const x = VIL.x + Math.cos(a) * (rr + sr(-40, 40)), z = VIL.z + Math.sin(a) * (rr + sr(-40, 40)) * 0.85; if (pathD(x, z) < 200) { if (first && tree('ml_dalon', x + Math.cos(a) * 220, z + Math.sin(a) * 190, { s: 0.5, rd: 150 })) first = false; continue; } tree(pick(TRE), x, z, { rd: 120, s: sr(0.68, 0.86) }); if (R() < 0.4) tree(pick(TRE), x + sr(-70, 70), z + sr(-50, 50), { rd: 120, s: sr(0.6, 0.8) }); }
      for (let i = 0; i < 8; i++) { const a = sr(0, TAU), r = VIL.r * sr(0.4, 0.7); tree(pick(['sw_cau', 'sw_chuoi', 'ml_cam', 'dua1', 'chuoi1', 'ml_hong', 'ml_cau']), VIL.x + Math.cos(a) * r, VIL.z + Math.sin(a) * r * 0.85, { rd: 100, s: sr(0.65, 0.8) }); } }
    // ao làng, ao voi: liễu, lau, sen, súng
    for (const pd of PONDS) {
      for (let i = 0; i < 4; i++) { const a = -Math.PI * 0.9 + i / 3 * Math.PI * 0.8 + sr(-0.1, 0.1), r = pondR(pd, a) + sr(200, 300); { const kk = pick(['lieu', 'lieu', 'ml_dam', 'ml_banglang']); tree(kk, pd.x + Math.cos(a) * r, pd.z + Math.sin(a) * r, { s: kk === 'lieu' ? sr(0.5, 0.6) : sr(0.6, 0.72), rd: 100 }); } }
      for (let i = 0; i < 12; i++) { const a = sr(0, TAU), r = pondR(pd, a) + sr(-80, 30); A(pick(['lau1', 'lau2', 'lau_nuoc', 'ml_lau3']), pd.x + Math.cos(a) * r, pd.z + Math.sin(a) * r, { block: false, flip: R() < 0.5, s: sr(0.8, 1.0) }); }
      for (let i = 0; i < (pd.id === 'aolang' ? 14 : 6); i++) { const a = sr(0, TAU), r = Math.sqrt(R()) * (pondR(pd, a) - 90); A(pick(['sen', 'sen', 'sung', 'beo']), pd.x + Math.cos(a) * r, pd.z + Math.sin(a) * r, { block: false, s: sr(0.9, 1.2), flip: R() < 0.5 }); }
    }
    // bờ sông Hát: liễu, dừa, lau bên này; bờ bên kia rặng tre, cây to, vài nóc nhà (cảnh xa)
    for (let z = 600; z < 15600; z += sr(700, 1100)) { const x = riverX(z) + RIVER_W + sr(170, 360), kk = pick(['lieu', 'dua1', 'ml_dam', 'co', 'lieu', 'ml_cau']); if (Math.abs(z - WHARF.z) > 600) tree(kk, x, z, kk === 'lieu' ? { s: sr(0.55, 0.65) } : kk === 'ml_dam' ? { s: sr(0.6, 0.72) } : { s: sr(0.8, 1.0) }); if (R() < 0.7) A(pick(['lau1', 'lau2', 'lau_nuoc', 'ml_lau3']), riverX(z) + RIVER_W - sr(0, 30), z + sr(-100, 100), { block: false, s: sr(0.8, 1.0), flip: R() < 0.5 }); }
    for (let z = 400; z < 15800; z += sr(380, 620)) A(pick(['xanh1', 'xanh2', 'tre4', 'tre5', 'sw_cayto', 'dua2']), riverX(z) - RIVER_W - sr(200, 620), z, { s: sr(0.75, 0.95), flip: R() < 0.5, block: false });
    for (const z of [5200, 8100, 10900, 12700]) A(pick(['nha_san', 'nt_dan1', 'nt_dan2']), riverX(z) - RIVER_W - sr(560, 700), z, { s: 0.85, flip: R() < 0.5, block: false });
    for (let z = 1200; z < 15000; z += sr(900, 1400)) A(pick(['da_nuoc', 'da_suoi']), riverX(z) + sr(-RIVER_W + 40, RIVER_W - 40), z, { block: false });
    for (let z = 900; z < 15200; z += sr(700, 1200)) { const x = riverX(z) + RIVER_W + sr(10, 60); if (pathD(x, z) > 140 && Math.abs(z - WHARF.z) > 300) A(pick(['ml_soi1', 'ml_soi2']), x, z, { block: false, s: sr(0.7, 1.0), flip: R() < 0.5 }); }
    // Rừng Cọ: những lùm cọ, dừa, cây rừng quanh các bãi trống (giữa rừng thoáng để đánh)
    const PALM_K = ['co', 'sw_co', 'co', 'dua1', 'sw_co', 'ml_cau', 'co', 'xanh3', 'sw_cayto', 'ml_cau', 'ml_dam'];
    for (const [dx, dz, n] of [[-2700, -100, 7], [-2000, 650, 6], [-1700, -560, 7], [-900, -700, 8], [-500, 420, 5], [300, 760, 6], [800, -560, 8], [1500, 330, 6], [2100, -420, 7], [2700, 180, 6], [-80, -80, 3], [1100, 900, 4]]) grove(PALM.x + dx, PALM.z + dz, n, 330, PALM_K, { s: sr(0.75, 0.95) });
    for (let i = 0, n = 0; i < 300 && n < 30; i++) { const a = sr(0, TAU), r = Math.sqrt(R()) * 0.95, x = PALM.x + Math.cos(a) * r * PALM.rx, z = PALM.z + Math.sin(a) * r * PALM.rz; if (tree(pick(PALM_K), x, z, { rd: 140, s: sr(0.75, 0.95) })) n++; }
    for (let i = 0; i < 16; i++) { const a = sr(0, TAU), r = Math.sqrt(R()), x = PALM.x + Math.cos(a) * r * PALM.rx, z = PALM.z + Math.sin(a) * r * PALM.rz; tree(pick(['goday', 'da_reu', 'goc_cay', 'bui1', 'ml_goc', 'ml_da3']), x, z, { rd: 100 }); }
    for (let i = 0; i < (low ? 24 : 40); i++) { const a = sr(0, TAU), r = Math.sqrt(R()), x = PALM.x + Math.cos(a) * r * PALM.rx, z = PALM.z + Math.sin(a) * r * PALM.rz; if (okP(x, z, 70)) A(pick(['ml_duongxi1', 'ml_duongxi2', 'sw_duongxi', 'ml_duongxi1']), x, z, { block: false, s: sr(0.85, 1.15), flip: R() < 0.5 }); }
    // Đồi Sim: cây thấp rải thưa
    grove(HILL.x - 700, HILL.z - 300, 3, 260, ['caynho', 'sw_cay4', 'ml_du']); grove(HILL.x + 800, HILL.z + 300, 3, 260, ['caynho', 'sw_cay4', 'hoe']); grove(HILL.x - 200, HILL.z + 700, 2, 200, ['caynho', 'sw_cay4']);
    // quanh trại Hắc Vân: cây lớn che trại
    grove(HVC.x - 300, HVC.z - HVC_R - 420, 4, 260, ['xanh1', 'bang', 'hoe', 'xanh2']); grove(HVC.x + 800, HVC.z - 700, 3, 240, ['xanh2', 'caynho', 'hoe']); grove(HVC.x - HVC_R - 400, HVC.z + 200, 3, 240, ['xanh1', 'bang']);
    // doanh trại: vài cây bóng mát ngoài rào, bãi voi: cây me, gạo
    grove(CAMP.x - CAMP_R - 450, CAMP.z - 500, 3, 220, ['hoe', 'bang', 'gao']); grove(CAMP.x + CAMP_R + 420, CAMP.z + 520, 3, 220, ['hoe', 'xanh2', 'phuong']);
    grove(ELE.x - 1150, ELE.z + 700, 2, 200, ['gao', 'bang']); grove(ELE.x + 1300, ELE.z - 300, 3, 240, ['xanh1', 'hoe', 'bang']);
    // bờ ruộng: cây gạo, dừa
    for (const f of FIELDS) for (let i = 0; i < 3; i++) { const side = i % 4, x = side < 2 ? sr(f.x0, f.x1) : side === 2 ? f.x0 - 150 : f.x1 + 150, z = side === 0 ? f.z0 - 150 : side === 1 ? f.z1 + 150 : sr(f.z0, f.z1); tree(pick(['gao', 'dua1', 'phuong', 'sw_cau']), x, z, { s: sr(0.75, 0.9) }); }
    for (const f of FIELDS) for (let i = 0; i < 5; i++) A('bolua', sr(f.x0 + 60, f.x1 - 60), (R() < 0.5 ? f.z0 : f.z1) + sr(-30, 30), { block: false, flip: R() < 0.5 });
    // rìa bản đồ: rừng viền ngoài vùng chơi
    for (let i = 0, n = 0; i < 4000 && n < (low ? 200 : 320); i++) { const a = sr(0, TAU), r = PLAY_R + sr(-60, 480), x = MC + Math.cos(a) * r, z = MC + Math.sin(a) * r; if (x < riverX(z) + RIVER_W + 150) continue; if (tree(pick(['xanh1', 'xanh2', 'xanh3', 'bang', 'hoe', 'tre5', 'caynho', 'sw_cayto', 'co']), x, z, { rd: 160, s: sr(0.8, 1.0) })) n++; }
    // bãi cỏ trống: vài lùm cây nhỏ
    for (const [x, z, n] of [[5600, 5200, 4], [9800, 5600, 4], [3300, 5600, 3], [10100, 10300, 4], [8800, 11400, 3], [3300, 9600, 3], [6300, 9800, 3], [13600, 10200, 3], [9600, 3800, 3], [5200, 10000, 3], [14000, 6300, 3]]) grove(x, z, n, 230, ['caynho', 'hoe', 'xanh2', 'sw_cau', 'tre2', 'bang']);
    { const AWAY = [[CAMP.x, CAMP.z, CAMP_R + 600], [HVC.x, HVC.z, HVC_R + 500], [VIL.x, VIL.z, VIL.r + 700], [ELE.x + 200, ELE.z + 200, 1400], [ALTAR.x, ALTAR.z + 300, 1300], [HILL.x, HILL.z, HILL.r + 300], [MULB.x, MULB.z, 800], [WHARF.x, WHARF.z, 700]];
      const GK = [['caynho', 'hoe', 'bang'], ['xanh2', 'ml_du', 'sw_cau'], ['tre2', 'tre5', 'tre1'], ['gao', 'hoe'], ['ml_banglang', 'caynho', 'bang'], ['co', 'ml_cau', 'dua1'], ['ml_dam', 'ml_du', 'hoe']];
      for (let i = 0, n = 0; i < 400 && n < (low ? 12 : 20); i++) { const a = sr(0, TAU), r = Math.sqrt(R()) * (PLAY_R - 700), x = MC + Math.cos(a) * r, z = MC + Math.sin(a) * r;
        if (x < riverX(z) + RIVER_W + 500 || inPalm(x, z, 300) || inField(x, z, 300) || pathD(x, z) < 300 || AWAY.some(c => hyp(x - c[0], z - c[1]) < c[2])) continue;
        if (grove(x, z, 2 + ((R() * 3) | 0), 200, pick(GK))) n++; } }
    // bụi, cỏ hoa (đi xuyên được) — thưa
    const BUSH = ['bui1', 'bui2', 'bui3', 'bui4', 'bui5'];
    const GRASS = ['co1', 'co2', 'co3', 'co4', 'co1', 'co3', 'sw_duongxi', 'hoacuc', 'ml_duongxi1', 'ml_covang', 'ml_sim'];
    const grassOk = (x, z, rd) => hyp(x - MC, z - MC) < PLAY_R - 60 && !inField(x, z, 30) && !inWater(x, z, 30) && pathD(x, z) > (rd || 70) && !wd.blocked(x, z) && free(x, z);
    for (let i = 0, n = 0; i < 9000 && n < (low ? 150 : 260); i++) { const x = sr(600, W - 600), z = sr(600, H - 600); if (!grassOk(x, z)) continue; A(R() < 0.12 ? pick(BUSH) : pick(GRASS), x, z, { block: false, s: sr(0.75, 1.0), flip: R() < 0.5 }); n++; }
    for (const [ax0, az0, bx, bz] of segs0) {
      const L = hyp(bx - ax0, bz - az0); if (L < 1) continue; const nx = -(bz - az0) / L, nz = (bx - ax0) / L;
      for (let t = 0; t < L; t += sr(900, 1400)) { const sd = R() < 0.5 ? -1 : 1, off = sr(110, 170), x = ax0 + (bx - ax0) * t / L + nx * off * sd, z = az0 + (bz - az0) * t / L + nz * off * sd; if (grassOk(x, z, 90)) A(pick(GRASS), x, z, { block: false, s: sr(0.75, 1.0), flip: R() < 0.5 }); }
    }
    // bờ nước: cỏ bờ, bùn loang qua mép
    for (let z = 300; z < 15700; z += sr(260, 460)) { const x = riverX(z) + RIVER_W + sr(-20, 50); if (pathD(x, z) > 120 && Math.abs(z - WHARF.z) > 260) A(pick(['dc_cosong', 'dc_bun2', 'dc_cosong', 'dc_colow', 'dc_bun']), x, z, { block: false, s: sr(0.6, 0.9), flip: R() < 0.5 }); }

    // ======================= MẢNG NỀN MỀM =======================
    const D = (k, x, z, s) => A(k, x, z, { block: false, s: s || sr(0.8, 1.25), flip: R() < 0.5 });
    const dOk = (x, z) => hyp(x - MC, z - MC) < PLAY_R + 200 && !inField(x, z, -20) && !inWater(x, z, 40);
    for (const [ax0, az0, bx, bz] of segs0) {
      const L = hyp(bx - ax0, bz - az0); if (L < 1) continue; const nx = -(bz - az0) / L, nz = (bx - ax0) / L;
      for (let t = 0; t < L; t += sr(480, 820)) { const sd = R() < 0.5 ? -1 : 1, off = sr(88, 140), x = ax0 + (bx - ax0) * t / L + nx * off * sd, z = az0 + (bz - az0) * t / L + nz * off * sd; if (dOk(x, z)) D(pick(['dc_ven', 'dc_soi2', 'dc_dasoi', 'dc_ven', 'dc_comanh']), x, z, sr(0.7, 1.05)); }
    }
    const DG = ['dc_co', 'dc_coluc', 'dc_thamco', 'dc_coxanh', 'dc_cothua', 'dc_comanh', 'dc_colow', 'dc_coluc'];
    for (let i = 0, n = 0; i < 9000 && n < (low ? 70 : 110); i++) { const x = sr(500, W - 500), z = sr(500, H - 500); if (!dOk(x, z) || pathD(x, z) < 230) continue; D(pick(DG), x, z, sr(0.8, 1.2)); n++; }
    for (let i = 0; i < (low ? 30 : 60); i++) { const a = sr(0, TAU), r = Math.sqrt(R()), x = PALM.x + Math.cos(a) * r * PALM.rx, z = PALM.z + Math.sin(a) * r * PALM.rz; if (dOk(x, z)) D(pick(['dc_re', 'dc_la', 'dc_ugo', 'dc_dak', 'dc_coda', 'dc_coda2']), x, z); }
    for (let i = 0; i < (low ? 24 : 40); i++) { const a = sr(0, TAU), r = Math.sqrt(R()) * HILL.r, x = HILL.x + Math.cos(a) * r, z = HILL.z + Math.sin(a) * r * 0.85; if (dOk(x, z)) D(pick(['dc_coda', 'dc_datda', 'dc_coda2', 'dc_covang', 'dc_dasoi']), x, z); }
    for (const pd of PONDS) for (let i = 0; i < 18; i++) { const a = sr(0, TAU), r = pondR(pd, a) + sr(40, 230); D(pick(['dc_cosong', 'dc_bun', 'dc_cosong', 'dc_bun2', 'dc_colow']), pd.x + Math.cos(a) * r, pd.z + Math.sin(a) * r); }
    for (let i = 0; i < (low ? 18 : 34); i++) { const a = sr(0, TAU), r = sr(0, HVC_R), x = HVC.x + Math.cos(a) * r, z = HVC.z + Math.sin(a) * r; if (dOk(x, z)) D(pick(['dc_dat', 'dc_datda', 'dc_soi2', 'dc_bun2']), x, z); }
    for (let i = 0; i < (low ? 16 : 30); i++) { const a = sr(0, TAU), r = sr(0, CAMP_R - 100), x = CAMP.x + Math.cos(a) * r, z = CAMP.z + Math.sin(a) * r; if (dOk(x, z) && pathD(x, z) > 90 && free(x, z)) D(pick(['dc_dat', 'dc_soi', 'dc_dak', 'dc_soi2']), x, z); }
    for (let i = 0; i < (low ? 14 : 24); i++) { const a = sr(0, TAU), r = sr(200, 1000), x = ELE.x + 200 + Math.cos(a) * r, z = ELE.z + 200 + Math.sin(a) * r * 0.8; if (dOk(x, z) && free(x, z)) D(pick(['dc_bun2', 'dc_dat', 'dc_bun', 'dc_datvang']), x, z); }
    for (const f of FIELDS) for (let i = 0; i < 6; i++) { const side = i % 4, x = side < 2 ? sr(f.x0, f.x1) : side === 2 ? f.x0 - 70 : f.x1 + 70, z = side === 0 ? f.z0 - 70 : side === 1 ? f.z1 + 70 : sr(f.z0, f.z1); D(pick(['dc_ruong', 'dc_ruong', 'dc_dat']), x, z); }

    { const t0 = performance.now(); paint(); WD.paintMs = Math.round(performance.now() - t0); }
    maskA.needsUpdate = true; maskB.needsUpdate = true;
    SP.refl = low ? null : { y: WATER_Y * K, glsl: WATER_GL, uniforms: { tWM: { value: maskB }, uWS: { value: 1 / (W * K) } }, near: (x, z) => inWater(x / K, z / K, 230) };
    SP.build(scene0, { low });

    // ---- người làm việc: giặt bên sông, bên ao làng; giã gạo, nấu ăn trong làng, trại; trâu gặm cỏ bờ ruộng ----
    const spot = (x, z, rad, ok) => { for (let t = 0; t < 40; t++) { const a = R() * TAU, d = t ? R() * rad : 0, px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d; if (!wd.blocked(px, pz) && !inWater(px, pz, 25) && pathD(px, pz) > 60 && free(px, pz) && (!ok || ok(px, pz))) return [px, pz]; } return null; };
    for (const z of [WHARF.z + 520, 11300, 7300]) { const p = spot(riverX(z) + RIVER_W + 60, z, 50); if (p) bill(scene0, 'washer', p[0], p[1]); }
    { const pd = PONDS[1], a = -0.6, p = spot(pd.x + Math.cos(a) * (pondR(pd, a) + 50), pd.z + Math.sin(a) * (pondR(pd, a) + 50), 50); if (p) bill(scene0, 'washer', p[0], p[1]); }
    const vhs = houses.filter(h => h.P && ['nha_san', 'nt_dan1', 'nt_dan2', 'mai_tranh'].includes(h.it.key) && hyp(h.it.x - VIL.x, h.it.z - VIL.z) < VIL.r + 400);
    const front = h => { const F = h.P.slice().sort((p, q) => q[1] - p[1])[0]; return [F[0], F[1] + 110]; };
    for (let i = 0; i < Math.min(vhs.length, 4); i++) { const h = vhs[Math.floor(i * vhs.length / 4)], [fx, fz] = front(h), p = spot(fx + sr(-80, 80), fz, 90); if (p) bill(scene0, i % 2 ? 'cook' : 'pounder', p[0], p[1]); }
    { const p = spot(CAMP.x + 430, CAMP.z + 380, 90); if (p) bill(scene0, 'cook', p[0], p[1]); }
    { const p = spot(CAMP.x - 620, CAMP.z - 60, 90); if (p) bill(scene0, 'pounder', p[0], p[1]); }
    for (const [x, z] of [[FIELDS[0].x1 + 220, FIELDS[0].z0 - 160], [FIELDS[2].x0 - 200, FIELDS[2].z1 + 120], [MULB.x - 700, MULB.z + 500]]) { const p = spot(x, z, 150); if (p) { bill(scene0, 'buffalo', p[0], p[1]); wd.blockCircle(p[0], p[1], 70); } }
    // ánh lửa trại Hắc Vân (đốm sáng cộng màu, chập chờn)
    { const fm = new THREE.SpriteMaterial({ map: HK.art.glow(), color: 0xff8a30, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.75 });
      fireGlow = new THREE.Sprite(fm); fireGlow.position.set(HVC.x * K, 90, HVC.z * K); fireGlow.scale.set(520, 520, 1); fireGlow.renderOrder = 6; scene0.add(fireGlow); }

    // ---- sinh khí (như Cổ Loa 2.7): đuốc ban đêm, khói bếp, chim bay; âm thanh trong update() ----
    LIFE = { torch: null, smoke: [], birds: null, t: 0 }; WD.life = LIFE;
    { const R8 = HK.seeded(3808), r8 = (a, b) => a + R8() * (b - a);
      const P3 = [], SZ = [], PH = [], cp = Math.cos(SP.pitch), sp = Math.sin(SP.pitch);
      // đuốc trên đầu cọc rào doanh trại (cứ vài cọc một ngọn)
      for (const [x, z] of CAMP_TORCH) { const Hh = 128 * K; P3.push(x * K, Hh * cp + 4, z * K - Hh * sp); SZ.push(r8(140, 170)); PH.push(R8()); }
      const LAMP = { den_long: 0.8, den_tranh: 0.86, cho_den: 0.72, den_da: 0.78, den_da2: 0.72 };
      for (const it of ITEMS) { const f = LAMP[it.key]; if (!f) continue; const Hh = it.e.h * it.s * K * (f - it.e.ay); P3.push(it.x * K + (it.key === 'den_tranh' ? (it.flip ? -1 : 1) * it.e.w * it.s * K * 0.28 : 0), Hh * cp + 4, it.z * K - Hh * sp); SZ.push(it.key === 'den_long' ? 210 : 170); PH.push(R8()); }
      const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(P3, 3)); gg.setAttribute('aS', new THREE.Float32BufferAttribute(SZ, 1)); gg.setAttribute('aP', new THREE.Float32BufferAttribute(PH, 1));
      const tm = new THREE.ShaderMaterial({ uniforms: { uT: U.uT, uN: { value: 0 }, uScale: { value: 500 }, map: { value: HK.art.glow() } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
        vertexShader: 'attribute float aS, aP; uniform float uT, uN, uScale; varying float vF; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); float f = 0.8 + 0.12 * sin(uT * 0.011 + aP * 6.3) + 0.08 * sin(uT * 0.033 + aP * 17.0); vF = f * uN; gl_PointSize = uN < 0.01 ? 0.0 : aS * f * uScale / -mv.z; gl_Position = projectionMatrix * mv; }',
        fragmentShader: 'uniform sampler2D map; varying float vF; void main(){ vec4 c = texture2D(map, gl_PointCoord); float k = c.a * vF; if (k < 0.004) discard; vec3 col = mix(vec3(1.0, 0.42, 0.1), vec3(1.0, 0.86, 0.55), c.a * c.a); gl_FragColor = vec4(col * k, 1.0); }' });
      const pts = new THREE.Points(gg, tm); pts.frustumCulled = false; pts.renderOrder = 6; scene0.add(pts); LIFE.torch = tm; LIFE.nTorch = SZ.length;
      // khói bếp: nhà trong làng, bếp trại nghĩa quân, lán Hắc Vân trên đồi
      for (let i = 0; i < Math.min(vhs.length, 6); i++) { const h = vhs[Math.floor((i + 0.5) * vhs.length / 6)], cx = h.P.reduce((a, p) => a + p[0], 0) / 4, cz = h.P.reduce((a, p) => a + p[1], 0) / 4; LIFE.smoke.push({ x: cx * K, z: cz * K, y: 175, t: R8() * 3000 }); }
      LIFE.smoke.push({ x: (CAMP.x + 330) * K, z: (CAMP.z + 300) * K, y: 60, t: 0 }, { x: (HILL.x + 420) * K, z: (HILL.z + 70) * K, y: 60, t: 900, poison: true });
      // đàn chim bay ngang trời (ban ngày)
      { const c = document.createElement('canvas'); c.width = 128; c.height = 32; const g = c.getContext('2d'); g.strokeStyle = 'rgba(30,26,22,0.85)'; g.lineWidth = 2.2; g.lineCap = 'round';
        for (let f = 0; f < 4; f++) { const ox = f * 32 + 16, up = [9, 4, -2, 4][f]; g.beginPath(); g.moveTo(ox - 11, 16 - up); g.quadraticCurveTo(ox - 5, 14 - up * 0.3, ox, 17); g.quadraticCurveTo(ox + 5, 14 - up * 0.3, ox + 11, 16 - up); g.stroke(); }
        const tex = new THREE.CanvasTexture(c); const flock = []; for (let i = 0; i < 7; i++) { const m = new THREE.SpriteMaterial({ map: tex.clone(), transparent: true, depthWrite: false, fog: false }); m.map.needsUpdate = true; m.map.repeat.set(0.25, 1); const s2 = new THREE.Sprite(m); s2.scale.set(54, 14, 1); s2.renderOrder = 8; s2.visible = false; scene0.add(s2); flock.push({ sp: s2, dx: r8(-160, 160), dz: r8(-90, 90), ph: R8() * 4 }); }
        LIFE.birds = { flock, x: 0, z: 0, vx: 0, vz: 0, t: 5000, on: false }; }
    }

    // ---- vật cản rìa: ngoài vùng chơi, bờ bên kia sông ----
    wd.blockFn((x, z) => hyp(x - MC, z - MC) > PLAY_R - 120 || x < riverX(z) || x < 250 || z < 250 || x > W - 250 || z > H - 250);

    const ringT = (c, r0, r1) => (x, z) => { const d = hyp(x - c.x, z - c.z); return d > r0 && d < r1; };
    const REG = [
      { id: 'rungco', name: 'Rừng Cọ', test: (x, z) => inPalm(x, z) && pathD(x, z) > 110, circle: [PALM.x, PALM.z, 2300], count: 18, mobs: [['hocoi', 6], ['soicoi', 4]], lv: [16, 19] },
      { id: 'doisim', name: 'Đồi Sim', test: (x, z) => inHill(x, z), circle: [HILL.x, HILL.z, HILL.r], count: 16, mobs: [['docsu', 3], ['ongsim', 1]], lv: [19, 22] },
      { id: 'traihv', name: 'Trại Hắc Vân', test: ringT(HVC, 340, HVC_R + 60), circle: [HVC.x, HVC.z, HVC_R], count: 16, mobs: [['thuongbinh', 6], ['nothu', 4], ['chosan', 2]], lv: [22, 25] },
      { id: 'lua', name: 'Bên đống lửa', test: (x, z) => hyp(x - HVC.x, z - HVC.z) < 300, circle: [HVC.x + 150, HVC.z + 40, 220], count: 1, mobs: [['huusu', 1]], lv: [26, 26] }
    ];
    WD.regions = REG.map(r => Object.assign({}, r, { test: (x, z) => r.test(x / K, z / K), circle: [r.circle[0] * K, r.circle[1] * K, r.circle[2] * K] }));
    // NPC: mẫu .glb (Hai Bà cưỡi voi chiến — mẫu nữ tướng cưỡi voi, đổi màu áo)
    const NPC = [
      { id: 'laido', name: 'Ông Lái Đò Sông Hát', x: WHARF.x + 130, z: WHARF.z + 160, face: -Math.PI * 0.5, body: 'glb/onglai~h60', q: 1,
        travel: { map: 'coloa', entry: 'ben', need: 'q16', ask: 'Xuôi sông về Cổ Loa?', sub: 'Ông lái đò chèo xuôi sông Hát ra sông Cái, đưa bạn về bến Hoàng Giang dưới chân thành Cổ Loa.', yes: 'Lên đò',
          lines: [['Ông Lái Đò Sông Hát', 'Về Cổ Loa à? Ngồi vững nhé.']] } },
      { id: 'lechan', name: 'Nữ Tướng Lê Chân', x: CAMP.x - 170, z: CAMP.z + 170, face: 0.5, body: 'glb/nubinh~h330s0.9', q: 1 },
      { id: 'trungnhi', name: 'Trưng Nhị', x: ELE.x + 60, z: ELE.z - 150, face: -Math.PI * 0.42, body: 'glb/tuongvoi~h200s0.9', q: 1, big: 1 },
      { id: 'trungtrac', name: 'Trưng Trắc', x: OATH.x + 470, z: OATH.z + 70, face: -Math.PI * 0.42, body: 'glb/tuongvoi', q: 1, big: 1 },
      { id: 'quantuong', name: 'Quản Tượng', x: ELE.x - 330, z: ELE.z + 200, face: 0.8, body: 'glb/thachsanh~h60' },
      { id: 'balang', name: 'Bà Lang Thuốc', x: VIL.x + 230, z: VIL.z + 120, face: -0.6, body: 'glb/bacu' },
      { id: 'thodet', name: 'Cô Thợ Dệt', x: MULB.x + 260, z: MULB.z + 230, face: 0.4, body: 'glb/gaisen' },
      { id: 'linhcong', name: 'Lính Gác Doanh Trại', x: CAMP.x + 200, z: CAMP.z + CAMP_R + 120, face: 0.2, body: 'glb/vebinh~h30' }
    ];
    for (const n of NPC) if (n.big) wd.blockCircle(n.x, n.z, 95);   // voi chiếm chỗ: người đi vòng
    WD.npcs = NPC.map(KX);
    WD.objs = [
      { id: 'mangnuoc', name: 'Máng Nước Voi', x: TROUGH.x, z: TROUGH.z, h: 160 },
      { id: 'trongdong', name: 'Trống Đồng Nghĩa Quân', x: DRUM.x, z: DRUM.z + 60, h: 230 },
      { id: 'danthe', name: 'Đàn Thề', x: OATH.x, z: OATH.z + 60, h: 230 }
    ].map(KX);
    const FOLK = [
      // nghĩa quân: lính gác cổng, sân tập, trước trướng
      // (nghĩa quân Hai Bà đông nữ binh: mẫu nữ binh, vệ binh, xạ thủ, Lạc tướng các bộ theo về, tướng cưỡi ngựa)
      { body: 'glb/nubinh~h200', x: CAMP.x - CAMP_R - 120, z: CAMP.z + 230, face: -1.2 }, { body: 'glb/xathu~h120', x: CAMP.x + CAMP_R + 110, z: CAMP.z - 250, face: 1.4 },
      { body: 'glb/vebinh', x: CAMP.x - 230, z: CAMP.z - CAMP_R - 110, face: 2.9 }, { body: 'glb/nubinh', x: CAMP.x - 640, z: CAMP.z + 300, face: 0.6 },
      { body: 'glb/vosinh~h170', x: CAMP.x - 330, z: CAMP.z + 640, face: -0.4 }, { body: 'glb/lactuong', x: HQ.x - 250, z: HQ.z + 420, face: 0.3 },
      { body: 'glb/nubinh~h30', x: HQ.x + 180, z: HQ.z + 430, face: -0.3 }, { body: 'glb/xathu', x: CAMP.x + 560, z: CAMP.z - 200, face: -0.9 },
      { body: 'glb/thoren~h200', x: CAMP.x - 300, z: CAMP.z - 120, face: 0.5 }, { body: 'glb/ganhhang~h30', x: CAMP.x + 430, z: CAMP.z + 350, face: -0.6 },
      { body: 'glb/tuongngua~h200', x: CAMP.x - 420, z: CAMP.z + 200, face: 0.9, big: 1 },
      // voi chiến bên ao, cạnh chuồng
      { body: 'glb/tuongvoi~h120', x: PONDS[0].x - 520, z: PONDS[0].z - 180, face: 1.2, big: 1 }, { body: 'glb/tuongvoi~h300', x: ELE.x + 520, z: ELE.z + 60, face: -1.9, big: 1 },
      // dân Mê Linh
      { body: 'glb/onglai~h120', x: WHARF.x + 300, z: WHARF.z + 300, face: -1.0 }, { body: 'glb/gainon', x: VIL.x - 160, z: VIL.z - 140, face: 0.7 },
      { body: 'glb/ganhhang', x: VIL.x + 120, z: VIL.z + 330, face: -0.3 }, { body: 'glb/quanho~h120', x: MULB.x - 150, z: MULB.z - 380, face: 0.5 },
      { body: 'glb/nongphu', x: FIELDS[1].x0 - 160, z: FIELDS[1].z0 - 140, face: 0.4 }, { body: 'glb/laonong', x: VIL.x - 60, z: VIL.z + 120, face: 0.2 },
      { body: 'glb/thaycung', x: ALTAR.x + 220, z: ALTAR.z + 640, face: -0.2 }, { body: 'glb/mucdong', x: FIELDS[0].x1 + 170, z: FIELDS[0].z0 - 120, face: 2.2 },
      { body: 'glb/gaisen~h120', x: WHARF.x + 520, z: WHARF.z - 260, face: 0.6 }
    ];
    for (const f of FOLK) if (f.big) wd.blockCircle(f.x, f.z, 95);
    WD.folk = FOLK.map(KX);
    const KP = L => L.map(([x, z]) => [x * K, z * K]);
    WD.dbg = { K, roads: ROADS.map(KP), lanes: LANES.map(KP), fields: FIELDS.map(f => ({ x0: f.x0 * K, z0: f.z0 * K, x1: f.x1 * K, z1: f.z1 * K })), inWater: (x, z, p) => inWater(x / K, z / K, p), pathD: (x, z) => pathD(x / K, z / K) * K,
      repaint: () => { const t = performance.now(); paint(); return performance.now() - t; }, river: KP(Array.from({ length: 80 }, (_, i) => { const z = i * 210; return [riverX(z), z]; })), riverW: RIVER_W * K,
      P: { WHARF: KX(WHARF), ALTAR: KX(ALTAR), OATH: KX(OATH), CAMP: KX(CAMP), HQ: KX(HQ), DRUM: KX(DRUM), ELE: KX(ELE), PALM: KX(PALM), HILL: KX(HILL), HVC: KX(HVC), VIL: KX(VIL), MULB: KX(MULB) }, items: ITEMS.length, houses: houses.length };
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
      if (inPalm(x, z)) { r = 70; gg = 108; b = 52; }
      if (inHill(x, z)) { r = 128; gg = 128; b = 80; }
      if (rr > PLAY_R) { const t = HK.clamp((rr - PLAY_R) / 900, 0, 1); r = 96 - 30 * t; gg = 132 - 40 * t; b = 64 - 14 * t; }
      if (inField(x, z)) { r = 150; gg = 168; b = 96; }
      if (hyp(x - CAMP.x, z - CAMP.z) < CAMP_R) { r = 150; gg = 128; b = 92; }
      if (hyp(x - HVC.x, z - HVC.z) < HVC_R) { r = 112; gg = 96; b = 92; }
      if (roadD(x, z) < 70) { r = 176; gg = 150; b = 104; }
      if (inWater(x, z)) { r = 60; gg = 104; b = 116; }
      img.data[p] = r; img.data[p + 1] = gg; img.data[p + 2] = b; img.data[p + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    g.fillStyle = 'rgba(120,80,34,.95)';
    for (const it of ITEMS) if (it.e.k === 'build' && it.e.fp) { const Pf = HK.SP.foot(it.key, it.x, it.z, it.s, it.flip, 0.8); g.beginPath(); Pf.forEach(([x, z], i) => i ? g.lineTo(x * k, z * k) : g.moveTo(x * k, z * k)); g.closePath(); g.fill(); }
    g.fillStyle = '#d9a441'; for (const P of [ALTAR, DRUM]) { g.beginPath(); g.arc(P.x * k, P.z * k, 5, 0, TAU); g.fill(); }
    return c;
  }

  // ---------------- mỗi khung hình ----------------
  let fireT = 0, emberT = 0;
  function update(dt) {
    U.uT.value = HK.now; billsUpdate(dt); HK.SP.update();
    const G = HK.game;
    if (fireGlow) { fireT += dt; const f = 0.62 + 0.18 * Math.sin(fireT * 0.011) + 0.1 * Math.sin(fireT * 0.027 + 1); fireGlow.material.opacity = f * (0.55 + 0.45 * HK.R.night); fireGlow.scale.setScalar(480 + 70 * f); }
    if (LIFE && G && G.started) lifeStep(dt);
    if (G && G.started && (emberT -= dt) < 0) { emberT = 420; if (HK.cam && hyp(HK.cam.tx - HVC.x * K, HK.cam.tz - HVC.z * K) < 2600) HK.fx.embers(HVC.x * K, 50, HVC.z * K, { n: 3, r0: 50, up1: 0.35 }); }
  }
  function lifeStep(dt) {
    const L = LIFE, cx = HK.cam.tx, cz = HK.cam.tz, night = HK.R.night || 0; L.t += dt;
    if (L.torch) { const Rr = HK.R, el = Rr.renderer.domElement; L.torch.uniforms.uN.value = HK.smooth(0.12, 0.55, night); L.torch.uniforms.uScale.value = el.height * 0.5 * Rr.camera.projectionMatrix.elements[5]; }
    for (const k of L.smoke) { if ((k.t -= dt) > 0) continue; k.t = 1100 + Math.random() * 900 + night * 1500; if (Math.abs(k.x - cx) > 1900 || Math.abs(k.z - cz) > 1500 || !HK.fx.cloud) continue;
      HK.fx.cloud(k.x + HK.rnd(-20, 20), k.y, k.z - 30, k.poison ? { kind: 'smoke', n: 2, size: 110, life: 3800, up: 0.04, sp: 0.012, r0: 14, color: 0x9ab07a, color2: 0x5a6a48 } : { kind: 'smoke', n: 2, size: 120, life: 4200, up: 0.045, sp: 0.012, r0: 14, color: 0xb8b4ac, color2: 0x8a8680 }); }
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
  // âm thanh môi trường: gió đồng (mạnh hơn trong rừng cọ, ven sông), lá cọ xào xạc, chim ban ngày, dế ban đêm, voi rống xa ở bãi voi
  const AMB = { on: false, gust: 0, gT: 0, tick: 0, bird: 3000, crick: 2000, ele: 9000 };
  function ambience(dt, night) {
    const A = HK.audio; if (!A || !A.on || !A.ctx || !A.sfx || HK.CFG.sfx === false) return;
    const ctx = A.ctx, t = ctx.currentTime;
    if (!AMB.on) {
      AMB.on = true;
      const src = ctx.createBufferSource(); src.buffer = A.noise; src.loop = true;
      const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 380; bp.Q.value = 0.5;
      const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 2400;
      const g1 = AMB.wind = ctx.createGain(); g1.gain.value = 0; const g2 = AMB.leaf = ctx.createGain(); g2.gain.value = 0;
      src.connect(bp); bp.connect(g1); g1.connect(A.sfx); src.connect(hp); hp.connect(g2); g2.connect(A.sfx); src.start();
    }
    if ((AMB.gT -= dt) < 0) { AMB.gT = HK.rnd(3000, 8000); AMB.gust = HK.rnd(0.25, 1); }
    const x = HK.cam.tx / K, z = HK.cam.tz / K, leafy = inPalm(x, z, 400) || x < riverX(z) + 900 ? 1 : 0.55;
    AMB.wind.gain.setTargetAtTime(0.02 + 0.04 * AMB.gust * leafy, t, 1.2); AMB.leaf.gain.setTargetAtTime(0.004 + 0.014 * AMB.gust * leafy, t, 0.8);
    if ((AMB.tick -= dt) < 0) { AMB.tick = HK.rnd(2200, 7000) / (0.4 + AMB.gust * leafy); if (leafy > 0.9) knock(ctx, A.sfx, t, HK.rnd(240, 420), 0.035); }
    if (night < 0.35 && (AMB.bird -= dt) < 0) { AMB.bird = HK.rnd(2500, 7000); chirp(ctx, A.sfx, t, 0.035 * (1 - night)); }
    if (night > 0.45 && (AMB.crick -= dt) < 0) { AMB.crick = HK.rnd(900, 2600); cricket(ctx, A.sfx, t, 0.02 * night); }
    if ((AMB.ele -= dt) < 0) { AMB.ele = HK.rnd(14000, 30000); const d = hyp(x - ELE.x, z - ELE.z); if (d < 3200) trumpet(ctx, A.sfx, t, 0.05 * HK.smooth(3200, 600, d)); }
  }
  // voi rống: tiếng kèn trầm rồi vút lên, rung
  function trumpet(ctx, out, t, v) {
    const o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain(), lf = ctx.createOscillator(), lg = ctx.createGain(), bp = ctx.createBiquadFilter();
    o.type = 'sawtooth'; o2.type = 'square'; bp.type = 'bandpass'; bp.frequency.value = 900; bp.Q.value = 1.2;
    o.frequency.setValueAtTime(260, t); o.frequency.exponentialRampToValueAtTime(620, t + 0.35); o.frequency.exponentialRampToValueAtTime(480, t + 1.1);
    o2.frequency.setValueAtTime(262, t); o2.frequency.exponentialRampToValueAtTime(626, t + 0.35); o2.frequency.exponentialRampToValueAtTime(470, t + 1.1);
    lf.frequency.value = 23; lg.gain.value = 18; lf.connect(lg); lg.connect(o.frequency); lg.connect(o2.frequency);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.12); g.gain.setValueAtTime(v, t + 0.8); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.3);
    o.connect(bp); o2.connect(bp); bp.connect(g); g.connect(out); for (const n of [o, o2, lf]) { n.start(t); n.stop(t + 1.35); }
  }
  function knock(ctx, out, t, f, v) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 0.7, t + 0.08); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.13); o.connect(g); g.connect(out); o.start(t); o.stop(t + 0.15); }
  function chirp(ctx, out, t, v) { const n = 2 + ((Math.random() * 4) | 0), base = HK.rnd(2600, 4200); for (let i = 0; i < n; i++) { const t0 = t + i * HK.rnd(0.08, 0.16), o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(base * HK.rnd(0.9, 1.1), t0); o.frequency.exponentialRampToValueAtTime(base * HK.rnd(1.25, 1.6), t0 + 0.05); o.frequency.exponentialRampToValueAtTime(base * HK.rnd(0.8, 1.0), t0 + 0.09); g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(v, t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.1); o.connect(g); g.connect(out); o.start(t0); o.stop(t0 + 0.12); } }
  function cricket(ctx, out, t, v) { const f = HK.rnd(4300, 5200), n = 3 + ((Math.random() * 4) | 0); for (let i = 0; i < n; i++) { const t0 = t + i * 0.055, o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(v, t0 + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.04); o.connect(g); g.connect(out); o.start(t0); o.stop(t0 + 0.05); } }

  HK.MAPS = HK.MAPS || {};
  HK.MAPS.melinh = { id: 'melinh', name: 'Đất Mê Linh', chapter: 'Chương 3', sub: 'Lĩnh Nam · Thời Hai Bà Trưng', welcome: 'đất Mê Linh', music: 'lang', W: W * K, H: H * K, height: (x, z) => height(x / K, z / K) * K, build, tex: TEX,
    mobs: ['hocoi', 'soicoi', 'ongsim', 'docsu', 'thuongbinh', 'nothu', 'chosan', 'huusu'], preload: ['glb/onglai', 'glb/nubinh', 'glb/tuongvoi'],
    reviveText: 'Trọng thương! Nghĩa quân khiêng bạn về doanh trại…', update };
})(window.HK);

// ===== Nội dung chương (gộp từ data/melinh_content.js để giữ giới hạn số tệp) =====
/* =====================================================================
   melinh_content.js — NỘI DUNG CHƯƠNG 3: LĨNH NAM (dữ liệu)
   Đất Mê Linh thời Hai Bà Trưng: hơn hai trăm năm sau Âu Lạc, nước bị quân đô hộ cai trị.
   Hai Bà lập đàn thề ở Hát Môn, chiêu mộ nghĩa quân, chờ hồi trống đồng để dấy binh.
   Phản diện: Hắc Vân Hội (hư cấu) theo hầu quan đô hộ — đầu độc voi chiến, lấy trộm dùi trống.
   Nhân vật lịch sử (Hai Bà Trưng, nữ tướng Lê Chân) xuất hiện với vai trò tôn kính (giao việc), không làm quái.
   Lời thề bốn câu trích Thiên Nam ngữ lục (thế kỷ XVII).
   Nạp sau maps/coloa.js và maps/melinh.js, trước data/npc_glb.js.
   ===================================================================== */
(function (HK) {
  'use strict';
  HK.MOBDEF = Object.assign(HK.MOBDEF || {}, {
    hocoi: { name: 'Hổ Rừng Cọ', model: 'q008', sc: 68, hp: 2.0, atk: 1.45, reach: 135, speed: 0.1, rad: 60, aggro: 330 },
    soicoi: { name: 'Sói Rừng Cọ', model: 'q004', sc: 74, hp: 1.3, atk: 1.25, reach: 115, speed: 0.12, rad: 44, aggro: 340 },
    docsu: { name: 'Hắc Vân Độc Sư', outfit: 'xichquy', sex: 'F', tint: 0x4e5a44, sc: 62, hp: 1.4, atk: 1.45, reach: 150, speed: 0.11, rad: 36, aggro: 380, trail: 0x9aff70 },
    thuongbinh: { name: 'Hắc Vân Thương Binh', outfit: 'phudong', sex: 'M', tint: 0x4e4652, sc: 66, hp: 1.8, atk: 1.4, reach: 140, speed: 0.1, rad: 40, aggro: 360, trail: 0xff8a5a },
    nothu: { name: 'Hắc Vân Nỏ Thủ', outfit: 'thanco', sex: 'M', tint: 0x50485a, sc: 62, hp: 1.2, atk: 1.5, reach: 150, speed: 0.12, rad: 36, aggro: 400, trail: 0x9a8aff },
    huusu: { name: 'Hắc Vân Hữu Sứ', outfit: 'thanhphu', sex: 'M', tint: 0x6e4a4a, sc: 72, hp: 11, atk: 2.0, reach: 155, speed: 0.1, rad: 46, elite: true, aggro: 460, respawn: 30000, trail: 0xff7040,
      skill: { name: 'Hắc Hỏa Trảm', r: 300, warn: 1250, cd: 6200, k: 2.5, kind: 'demonfire', color: 0xff6a30, color2: 0x3a0a04 } }
  });

  // ---- cuối chương 2: báo chương 3 đã mở ----
  const q14 = HK.QUESTS.find(q => q.id === 'q14');
  if (q14) {
    q14.banner = ['Chương 2 hoàn thành', 'Đã nhận Mảnh Trống Đồng II · Chương 3: Lĩnh Nam đã mở — gặp Ông Lái Đò ở bến Hoàng Giang'];
    q14.after = ['Chương 2 đã xong', 'Chương 3: Lĩnh Nam đã mở — gặp Ông Lái Đò ở bến Hoàng Giang.'];
  }

  // ---- chuỗi nhiệm vụ chương 3 ----
  HK.QUESTS.push(
    { id: 'q15', map: 'coloa', name: 'Ngược sông theo mảnh trống', from: 'lainuoc', to: 'lainuoc', type: 'travel', dest: 'melinh', entry: 'ben',
      hint: 'Ông Lái Đò đứng ở bến Hoàng Giang, ngoài cổng đông Thành Ngoại (bấm vào bảng nhiệm vụ để tự đi tới).',
      ask: 'Ngược sông Cái theo ánh mảnh trống?', askSub: 'Ông lái đò chèo ngược sông Cái về phía tây. Sương mù phủ kín mặt sông, hai mảnh trống sáng dần trong tay bạn…',
      intro: [['Ông Lái Đò Hoàng Giang', 'Mảnh trống trong tay người đang rung, ánh sáng chỉ ngược sông Cái về phía tây.'],
        ['Ông Lái Đò Hoàng Giang', 'Phía ấy là đất Mê Linh. Lên đò, ta chèo theo ánh sáng. Sương dày, tỉnh dậy có khi đã sang đời khác.']],
      reward: { exp: 400, silver: 60 } },
    { id: 'q16', map: 'melinh', name: 'Bến Hát Môn', from: 'laido', to: 'lechan', type: 'talk',
      hint: 'Ông Lái Đò Sông Hát đứng ngay trên Bến Hát Môn, chỗ bạn vừa lên bờ.',
      goal: 'Theo đường cái về phía đông, tới Doanh Trại Nghĩa Quân gặp Nữ Tướng Lê Chân',
      intro: [['Ông Lái Đò Sông Hát', 'Người ở đâu ra giữa sương thế này? Áo quần kiểu xưa lắm.'],
        ['Ông Lái Đò Sông Hát', 'Đây là bến Hát Môn, đất Mê Linh. Dân ta bị quân đô hộ bắt nộp ngà voi, ngọc trai đã lâu.'],
        ['Ông Lái Đò Sông Hát', 'Hai chị em bà Trưng đang chiêu mộ nghĩa quân, đóng trại giữa đồng phía đông.'],
        ['Ông Lái Đò Sông Hát', 'Người lên doanh trại tìm Nữ Tướng Lê Chân.']],
      done: [['Nữ Tướng Lê Chân', 'Ta là Lê Chân, theo Hai Bà khởi nghĩa. Ai cầm mảnh trống tới thì Hai Bà muốn gặp.'],
        ['Nữ Tướng Lê Chân', 'Nhưng lúc này rừng cọ phía bắc có báo đen, đêm qua vồ mất hai người.']],
      reward: { exp: 900, silver: 100 } },
    { id: 'q17', map: 'melinh', name: 'Báo đen rừng cọ', from: 'lechan', to: 'lechan', type: 'kill', mob: 'hocoi', n: 8, region: 'rungco',
      goal: 'Hạ Báo Đen trong rừng cọ, ngoài cổng bắc doanh trại',
      intro: [['Nữ Tướng Lê Chân', 'Nghĩa quân cần củi và lá cọ, mà báo đen cứ rình ở bìa rừng.'],
        ['Nữ Tướng Lê Chân', 'Người ra cổng bắc, hạ tám con báo giúp ta.']],
      done: [['Nữ Tướng Lê Chân', 'Giỏi lắm! Anh em đã vào rừng chặt cọ rồi.'],
        ['Nữ Tướng Lê Chân', 'Lại có tin dữ: voi chiến bỏ ăn. Người sang Bãi Voi phía đông xem máng nước giúp ta.']],
      reward: { exp: 2600, silver: 240 } },
    { id: 'q18', map: 'melinh', name: 'Voi chiến bỏ ăn', from: 'lechan', to: 'mangnuoc', type: 'touch',
      goal: 'Sang Bãi Voi phía đông, xem máng nước của voi chiến',
      intro: [['Nữ Tướng Lê Chân', 'Không có voi, khó phá nổi thành giặc. Người đi ngay, ra cổng đông.']],
      done: [['', 'Nước trong máng có váng xanh, dưới đáy sót một túi vải thêu mây đen.'],
        ['Quản Tượng', 'Mây đen… dấu của Hắc Vân Hội! Chúng bỏ thuốc độc cho voi chết dần.'],
        ['Quản Tượng', 'May mà người thấy sớm. Người báo ngay cho bà Trưng Nhị bên đàn voi.']],
      reward: { exp: 1200, silver: 120 } },
    { id: 'q19', map: 'melinh', name: 'Lán thuốc trên Đồi Sim', from: 'trungnhi', to: 'trungnhi', type: 'kill', mob: 'docsu', n: 8, region: 'doisim',
      goal: 'Lên Đồi Sim phía đông bắc, hạ Hắc Vân Độc Sư',
      intro: [['Trưng Nhị', 'Bọn Hắc Vân dám hại voi của ta! Chúng dựng lán thuốc độc trên Đồi Sim phía đông bắc.'],
        ['Trưng Nhị', 'Người hạ tám tên Độc Sư, cẩn thận bột độc của chúng.']],
      done: [['Trưng Nhị', 'Lán thuốc tan rồi, voi của ta sẽ khoẻ lại.'],
        ['Trưng Nhị', 'Thư trong lán viết: Hắc Vân Hữu Sứ định đánh úp doanh trại, cướp trống đồng nghĩa quân.'],
        ['Trưng Nhị', 'Người tới Đền Hát Môn phía tây, báo cho chị Trắc ngay.']],
      reward: { exp: 3400, silver: 300 } },
    { id: 'q20', map: 'melinh', name: 'Đàn thề Hát Môn', from: 'trungnhi', to: 'trungtrac', type: 'talk',
      goal: 'Tới Đền Hát Môn phía tây, gặp Trưng Trắc bên đàn thề',
      intro: [['Trưng Nhị', 'Theo đường cái về phía bến sông, gần tới bến thì rẽ lên gò bên phải.']],
      done: [['Trưng Trắc', 'Ta là Trưng Trắc. Người mang mảnh trống tới đúng lúc nước nhà cần người.'],
        ['Trưng Trắc', 'Quân đô hộ bóc lột dân ta đã lâu, chồng ta vì chống lại mà bị giết.'],
        ['Trưng Trắc', 'Ngày lập đàn, chị em ta đã thề trước tổ tiên:'],
        ['Trưng Trắc', '“Một xin rửa sạch nước thù, Hai xin đem lại nghiệp xưa họ Hùng, Ba kẻo oan ức lòng chồng, Bốn xin vẻn vẹn sở công lênh này.”'],
        ['Trưng Trắc', 'Một hồi trống đồng là cả Lĩnh Nam dấy binh. Bọn Hắc Vân muốn cướp trống trước đêm ấy.']],
      reward: { exp: 1600, silver: 200 } },
    { id: 'q21', map: 'melinh', name: 'Phá trại Hắc Vân', from: 'trungtrac', to: 'lechan', type: 'kill', mob: 'thuongbinh', n: 8, region: 'traihv',
      goal: 'Phá Trại Hắc Vân phía đông nam: hạ Hắc Vân Thương Binh',
      intro: [['Trưng Trắc', 'Trại Hắc Vân ở phía đông nam. Chúng chưa kịp đánh úp thì ta đánh trước.'],
        ['Trưng Trắc', 'Người hạ tám tên Thương Binh canh trại, rồi về báo với Lê Chân.']],
      done: [['Nữ Tướng Lê Chân', 'Trại giặc rối loạn rồi! Người đánh một trận bằng trăm quân của ta.'],
        ['Nữ Tướng Lê Chân', 'Nhưng Hắc Vân Hữu Sứ còn giữ dùi trống của nghĩa quân, hắn ngồi giữa trại.']],
      reward: { exp: 4200, silver: 380 } },
    { id: 'q22', map: 'melinh', name: 'Hắc Vân Hữu Sứ', from: 'lechan', to: 'lechan', type: 'kill', mob: 'huusu', n: 1, region: 'lua',
      goal: 'Hạ Hắc Vân Hữu Sứ bên đống lửa giữa trại đông nam',
      intro: [['Nữ Tướng Lê Chân', 'Hữu Sứ dùng đao lửa. Thấy vòng đỏ dưới chân thì tránh ngay.'],
        ['Nữ Tướng Lê Chân', 'Hạ hắn, đem dùi trống về đây.']],
      done: [['', 'Bên hông Hữu Sứ là chiếc dùi trống gỗ lim khắc chim Lạc.'],
        ['Nữ Tướng Lê Chân', 'Dùi trống đây rồi! Người tự tay đánh hồi trống dấy binh trước trướng chỉ huy.']],
      reward: { exp: 5600, silver: 600, item: 'Dùi Trống Đồng' } },
    { id: 'q23', map: 'melinh', name: 'Hồi trống Mê Linh', from: 'lechan', to: 'trongdong', type: 'touch', glow: 'trongdong', take: 'Dùi Trống Đồng',
      goal: 'Đánh trống đồng trước trướng chỉ huy',
      intro: [['Nữ Tướng Lê Chân', 'Hai Bà đã sẵn sàng. Cả Lĩnh Nam chờ hồi trống này.']],
      done: [['', 'Tiếng trống đồng vang rền khắp đồng Mê Linh.'],
        ['', 'Một mảnh đồng hình mũi thuyền bay ra, ghép vào mảnh trống trong tay người.'],
        ['Trưng Trắc', 'Mảnh trống thứ ba! Trống của tổ tiên đã chọn người.'],
        ['Trưng Trắc', 'Nghĩa quân sẽ tiến về Luy Lâu. Mảnh trống sẽ dẫn người đi tiếp. Lĩnh Nam nhớ ơn người.']],
      banner: ['Chương 3 hoàn thành', 'Đã nhận Mảnh Trống Đồng III · Chương 4 sắp mở'],
      after: ['Chương 3 đã xong', 'Mảnh Trống Đồng III đã về tay. Chương 4 sắp mở.'],
      reward: { exp: 4500, silver: 800, item: 'Mảnh Trống Đồng III' } }
  );

  // ---- lời thoại khi không có nhiệm vụ ----
  Object.assign(HK.NPC_TALK, {
    laido: [['Ông Lái Đò Sông Hát', 'Thuyền buôn ngược xuôi giờ phải nộp thuế cho quan đô hộ cả.']],
    lechan: [['Nữ Tướng Lê Chân', 'Đàn bà Lĩnh Nam cầm giáo không kém ai.']],
    trungnhi: [['Trưng Nhị', 'Voi nhớ người, người thương voi, ra trận voi mới không sợ.']],
    trungtrac: [['Trưng Trắc', 'Dân Mê Linh hiền, nhưng bị dồn tới đường cùng thì cũng cầm giáo.']],
    quantuong: [['Quản Tượng', 'Đừng đứng sau đuôi voi, nó đá một cái là gãy xương đấy.']],
    balang: [['Bà Lang Thuốc', 'Ai bị thương thì ghé đây, bà có lá thuốc.']],
    thodet: [['Cô Thợ Dệt', 'Lụa Mê Linh mềm như nước.']],
    linhcong: [['Lính Gác Doanh Trại', 'Trướng chỉ huy ở góc đông bắc doanh trại.']],
    mangnuoc: [['', 'Máng nước cho voi, giờ đã thay nước mới.']],
    trongdong: [['', 'Trống đồng lớn, mặt trống có ngôi sao và vòng chim Lạc bay.']],
    danthe: [['', 'Đàn thề, nơi Hai Bà thề trước tổ tiên trước khi dấy binh.']],
    thuyenhat: [['Lái Thuyền Sông Hát', 'Người muốn lên Mê Linh thì xuống thuyền.']]
  });

  // ---- Cổ Loa: thêm người chở thuyền lên Mê Linh (mở sau khi qua q15), đứng cạnh Ông Lái Đò ở bến Hoàng Giang ----
  const M = HK.MAPS && HK.MAPS.coloa;
  if (M && !M._melinhBoat) {
    M._melinhBoat = true; const b0 = M.build;
    M.build = async function (WD) {
      const r = await b0.apply(this, arguments);
      try {
        const L = (WD.npcs || []).find(n => n.id === 'lainuoc');
        if (L) {
          let x = L.x + 40, z = L.z + 330;
          for (let t = 0; t < 30 && WD.blocked(x, z); t++) { const a = t * 2.4, d = 60 + t * 25; x = L.x + 40 + Math.cos(a) * d; z = L.z + 330 + Math.sin(a) * d; }
          WD.npcs.push({ id: 'thuyenhat', name: 'Lái Thuyền Sông Hát', x, z, face: -Math.PI * 0.5, body: 'glb/onglai~h60',
            travel: { map: 'melinh', entry: 'ben', need: 'q15', ask: 'Ngược sông lên đất Mê Linh?', sub: 'Thuyền ngược sông Cái, rẽ vào sông Hát, cập bến Hát Môn đất Mê Linh.', yes: 'Lên thuyền',
              lines: [['Lái Thuyền Sông Hát', 'Lại lên Mê Linh à? Ngồi vững nhé.']] } });
        }
      } catch (e) { console.warn('melinh: thuyền Cổ Loa', e); }
      return r;
    };
  }
})(window.HK);
