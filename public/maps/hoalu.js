/* =====================================================================
   maps/hoalu.js — CHƯƠNG 6: KINH ĐÔ HOA LƯ (thế kỷ X, loạn mười hai sứ quân → Đại Cồ Việt)
   Thung lũng giữa rừng núi đá vôi. Camera nhìn từ nam lên bắc (bắc ở trên màn hình). Toạ độ là đv thế giới (không nhân K).
     Bắc        : sông Hoàng Long chảy tây → đông; bờ bắc là vách núi đá. Bến Hoàng Long (tới từ Bạch Đằng) ở bờ nam, phía tây.
     Tây bắc    : Xóm Đò ven sông. Suối Sào Khê từ sông chảy xuống đầm phía nam.
     Giữa tây   : Bãi Cờ Lau (bãi cỏ, lau trắng bông, trẻ chăn trâu, trâu gặm cỏ) — nơi Đinh Vương tập hợp quân.
     Tây        : Làng Đại Hữu, ruộng lúa giữa các khối núi (kiểu Tam Cốc).
     Bắc giữa   : Doanh Trại Thập Đạo (Thập Đạo Tướng Quân).
     Đông bắc   : Chùa Nhất Trụ, cột kinh đá tám cạnh.
     Đông       : Thành Hoa Lư — tường thành hình thoi (theo góc vẽ của ảnh tường), cổng ở cạnh tây nam;
                  trong thành: chính điện, sân rồng, Long Sàng đá, vạc dầu, cũi hổ, cột cờ, nhà quan.
     Nam        : Núi Mã Yên (hình yên ngựa) sau thành; Rừng Đá Vôi; Đầm Tràng An (tây nam) với Hang Thiên Thư.
   Ảnh riêng (spr/hl_atlas0.webp): tháp đá vôi, đá tảng, đá cảnh, vụn đá (Võ Lâm 2: 地势/崖壁, 石头) và nhà ngói, tường, cổng thành
   (thư mục vietnam/ của chủ dự án). Dùng thêm ảnh Mê Linh (ML_ATLAS), Dạ Trạch (DT_SPR: lau bông vàng, thuyền mui), bộ Võ Lâm 2 (map_vl2).
   Núi lớn quanh rìa là khối 3D (cùng cách dựng với Bạch Đằng) phủ vân đá cắt từ ảnh tháp đá.
   ===================================================================== */
(function (HK) {
  'use strict';
  const W = 14000, H = 14000;
  const KIT = HK.DTKIT;
  const U = { uT: { value: 0 } };
  const R = HK.seeded(9681), sr = (a, b) => a + R() * (b - a), pick = a => a[(R() * a.length) | 0];
  const TAU = Math.PI * 2, hyp = (a, b) => Math.sqrt(a * a + b * b), sm = (a, b, x) => HK.smooth(a, b, x);
  const LIT = 0.56, WATER_Y = 2;

  // ======================= ẢNH RIÊNG CHƯƠNG 6 =======================
  const HL_SPR = {"hl_nui0":{"k":"prop","w":1500.0,"h":2020.0,"ax":0.4406,"ay":0.0149,"r":300},"hl_nui1":{"k":"prop","w":1000.0,"h":2312.5,"ax":0.5559,"ay":0.013,"r":260},"hl_nui2":{"k":"prop","w":700.0,"h":1968.0,"ax":0.5422,"ay":0.0139,"r":190},"hl_nui3":{"k":"prop","w":650.0,"h":1052.9,"ax":0.4261,"ay":0.0402,"r":200},"hl_nui4":{"k":"prop","w":760.0,"h":1146.5,"ax":0.5945,"ay":0.0,"r":210},"hl_nui5":{"k":"prop","w":560.0,"h":1209.9,"ax":0.5206,"ay":0.017,"r":150},"hl_nui6":{"k":"prop","w":900.0,"h":1298.6,"ax":0.5534,"ay":0.0226,"r":250},"hl_nui7":{"k":"prop","w":650.0,"h":1179.5,"ax":0.5219,"ay":0.0,"r":180},"hl_da0":{"k":"prop","w":640.0,"h":384.0,"ax":0.6156,"ay":0.0168,"r":200},"hl_da1":{"k":"prop","w":400.0,"h":258.7,"ax":0.518,"ay":0.0204,"r":120},"hl_da2":{"k":"prop","w":280.0,"h":147.1,"ax":0.4946,"ay":0.0,"r":70},"hl_da3":{"k":"prop","w":380.0,"h":277.0,"ax":0.4078,"ay":0.0251,"r":110},"hl_da4":{"k":"prop","w":250.0,"h":291.7,"ax":0.3227,"ay":0.0246,"r":60},"hl_da5":{"k":"prop","w":290.0,"h":305.3,"ax":0.3784,"ay":0.0228,"r":70},"hl_da6":{"k":"prop","w":400.0,"h":481.1,"ax":0.42,"ay":0.0056,"r":90},"hl_reu0":{"k":"prop","w":380.0,"h":207.2,"ax":0.5388,"ay":0.0473,"r":100},"hl_reu1":{"k":"prop","w":320.0,"h":161.9,"ax":0.4961,"ay":0.0382,"r":80},"hl_reu2":{"k":"prop","w":300.0,"h":106.2,"ax":0.504,"ay":0.0541,"r":70},"hl_vun0":{"k":"flat","w":420.0,"h":387.1,"ax":0.5,"ay":0.5},"hl_vun1":{"k":"flat","w":400.0,"h":417.9,"ax":0.5,"ay":0.5},"hl_vun2":{"k":"flat","w":360.0,"h":306.8,"ax":0.5,"ay":0.5},"hl_vun3":{"k":"flat","w":420.0,"h":377.9,"ax":0.5,"ay":0.5},"hl_den":{"k":"build","w":1500.0,"h":1406.7,"ax":0.4994,"ay":0.391,"fp":[[-714.2,375.1],[94.2,894.3],[714.2,-375.1],[-94.2,-894.3]]},"hl_dinh":{"k":"build","w":1750.0,"h":1312.5,"ax":0.4991,"ay":0.3121,"fp":[[-833.6,-133.6],[181.4,665.6],[833.6,133.6],[-181.4,-665.6]]},"hl_dien":{"k":"build","w":1550.0,"h":1184.2,"ax":0.499,"ay":0.6054,"fp":[[-737.8,-130.2],[200.0,1164.2],[737.8,130.2],[-200.0,-1164.2]]},"hl_nhaL":{"k":"build","w":1300.0,"h":704.9,"ax":0.4994,"ay":0.1762,"fp":[[-618.9,0.0],[-364.7,200.3],[618.9,0.0],[364.7,-200.3]]},"hl_cong":{"k":"build","w":1550.0,"h":1395.0,"ax":0.499,"ay":0.2417,"fp":[[-737.8,-524.6],[705.2,544.8],[737.8,524.6],[-705.2,-544.8]]},"hl_tuongA":{"k":"build","w":1300.0,"h":851.8,"ax":0.4993,"ay":0.3193,"fp":[[-618.4,-396.2],[573.9,440.8],[618.4,396.2],[-573.9,-440.8]]},"hl_tuongB":{"k":"build","w":1300.0,"h":1127.2,"ax":0.4987,"ay":0.302,"fp":[[-619.2,-454.8],[538.8,549.6],[619.2,454.8],[-538.8,-549.6]]},"hl_den2":{"k":"build","w":1250.0,"h":1173.1,"ax":0.4987,"ay":0.347,"fp":[[-596.2,397.3],[28.8,658.7],[596.2,-397.3],[-28.8,-658.7]]},"hl_bia":{"k":"prop","w":230.0,"h":284.3,"ax":0.5607,"ay":0.0,"r":60},"hl_den1":{"k":"prop","w":120.0,"h":233.5,"ax":0.4914,"ay":0.0,"r":30},"dc_hl_ruong0":{"k":"flat","w":714.0,"h":371.4,"ax":0.4989,"ay":0.5409,"u":[477.1,-352.5],"v":[235.3,198.4]},"dc_hl_ruong1":{"k":"flat","w":723.0,"h":355.1,"ax":0.4989,"ay":0.5405,"u":[463.9,-320.9],"v":[257.5,211.3]},"dc_hl_ruong2":{"k":"flat","w":594.0,"h":293.0,"ax":0.4946,"ay":0.5219,"u":[472.3,-370.8],"v":[115.3,86.2]},"dc_hl_ruong3":{"k":"flat","w":576.0,"h":305.6,"ax":0.4986,"ay":0.4686,"u":[424.0,-414.9],"v":[150.4,114.8]},"dc_hl_ruong4":{"k":"flat","w":640.0,"h":320.0,"ax":0.4988,"ay":0.4625,"u":[484.8,-381.0],"v":[153.6,180.1]},"dc_hl_ruong5":{"k":"flat","w":629.0,"h":321.7,"ax":0.4987,"ay":0.5274,"u":[438.5,-347.2],"v":[188.9,143.6]},"dc_hl_ruong6":{"k":"flat","w":662.0,"h":347.0,"ax":0.4988,"ay":0.4931,"u":[487.7,-370.3],"v":[172.7,203.4]},"dc_hl_ruong7":{"k":"flat","w":670.0,"h":348.6,"ax":0.5,"ay":0.5069,"u":[457.3,-375.6],"v":[209.5,185.2]},"dc_hl_ruong8":{"k":"flat","w":651.0,"h":326.3,"ax":0.4988,"ay":0.5319,"u":[414.3,-336.5],"v":[235.1,161.7]},"dc_hl_ruong9":{"k":"flat","w":638.0,"h":318.2,"ax":0.495,"ay":0.5,"u":[412.5,-341.6],"v":[219.1,177.3]},"dc_hl_ruong10":{"k":"flat","w":536.0,"h":294.4,"ax":0.4985,"ay":0.4946,"u":[401.6,-383.6],"v":[132.8,101.8]},"dc_hl_ruong11":{"k":"flat","w":518.0,"h":262.2,"ax":0.4985,"ay":0.5183,"u":[396.5,-333.8],"v":[119.9,78.2]},"dc_hl_ruong12":{"k":"flat","w":622.0,"h":318.2,"ax":0.4987,"ay":0.5151,"u":[433.3,-370.3],"v":[187.1,133.0]},"dc_hl_ruong13":{"k":"flat","w":570.0,"h":307.4,"ax":0.4986,"ay":0.5,"u":[419.5,-344.7],"v":[148.9,156.7]},"dc_hl_ruong14":{"k":"flat","w":670.0,"h":358.2,"ax":0.4988,"ay":0.5268,"u":[433.3,-370.3],"v":[235.1,182.6]},"dc_hl_ruong15":{"k":"flat","w":634.0,"h":331.4,"ax":0.4987,"ay":0.4831,"u":[419.5,-344.7],"v":[212.9,214.1]},"dc_hl_ruongy0":{"k":"flat","w":640.0,"h":320.0,"ax":0.4988,"ay":0.4625,"u":[484.8,-381.0],"v":[153.6,180.1]},"dc_hl_ruongy1":{"k":"flat","w":629.0,"h":321.7,"ax":0.4987,"ay":0.5274,"u":[438.5,-347.2],"v":[188.9,143.6]},"dc_hl_ruongy2":{"k":"flat","w":670.0,"h":348.6,"ax":0.5,"ay":0.5069,"u":[457.3,-375.6],"v":[209.5,185.2]},"dc_hl_ruongy3":{"k":"flat","w":622.0,"h":318.2,"ax":0.4987,"ay":0.5151,"u":[433.3,-370.3],"v":[187.1,133.0]},"hl_cau":{"k":"flat","w":700.0,"h":448.6,"ax":0.4984,"ay":0.3296},"hl_cau2":{"k":"flat","w":520.0,"h":285.5,"ax":0.4967,"ay":0.5},"hl_cauda":{"k":"flat","w":980.0,"h":419.2,"ax":0.4993,"ay":0.5605},"hl_hang":{"k":"prop","w":1150.0,"h":844.8,"ax":0.2713,"ay":0.0215},"hl_rom0":{"k":"prop","w":300.0,"h":292.4,"ax":0.3755,"ay":0.0,"r":60},"hl_rom1":{"k":"prop","w":340.0,"h":231.5,"ax":0.5545,"ay":0.0188,"r":60},"hl_ma0":{"k":"grass","w":300.0,"h":159.4,"ax":0.5172,"ay":0.0},"hl_ma1":{"k":"grass","w":300.0,"h":178.2,"ax":0.4652,"ay":0.0}};
  const HL_ATLAS = {"hl_nui1":[0,0,0,400,925],"hl_cong":[0,402,0,1000,900],"hl_den":[0,1404,0,900,844],"hl_dinh":[0,2306,0,1100,825],"hl_nui0":[0,3408,0,600,808],"hl_nui2":[0,0,927,281,790],"hl_dien":[0,283,927,1000,764],"hl_den2":[0,1285,927,780,732],"hl_tuongB":[0,2067,927,760,659],"hl_nui6":[0,2829,927,368,531],"hl_tuongA":[0,3199,927,760,498],"hl_nhaL":[0,0,1719,900,488],"hl_nui3":[0,902,1719,292,473],"hl_nui5":[0,1196,1719,218,471],"hl_nui7":[0,1416,1719,259,470],"hl_hang":[0,1677,1719,633,465],"hl_nui4":[0,2312,1719,293,442],"hl_cau":[0,2607,1719,632,405],"hl_da6":[0,3241,1719,296,356],"hl_cauda":[0,0,2209,734,314],"hl_vun1":[0,736,2209,291,304],"hl_da0":[0,1029,2209,495,297],"hl_vun3":[0,1526,2209,329,296],"hl_vun0":[0,1857,2209,306,282],"dc_hl_ruong0":[0,2165,2209,446,232],"hl_vun2":[0,2613,2209,264,225],"dc_hl_ruong14":[0,2879,2209,419,224],"dc_hl_ruong1":[0,3300,2209,452,222],"hl_da5":[0,3754,2209,208,219],"dc_hl_ruong7":[0,0,2525,419,218],"dc_hl_ruongy2":[0,421,2525,419,218],"dc_hl_ruong6":[0,842,2525,414,217],"hl_den1":[0,1258,2525,110,214],"dc_hl_ruong15":[0,1370,2525,396,207],"dc_hl_ruong8":[0,1768,2525,407,204],"hl_da4":[0,2177,2525,174,203],"dc_hl_ruong5":[0,2353,2525,393,201],"dc_hl_ruongy1":[0,2748,2525,393,201],"dc_hl_ruong4":[0,3143,2525,400,200],"dc_hl_ruongy0":[0,3545,2525,400,200],"hl_da3":[0,0,2745,273,199],"dc_hl_ruong9":[0,275,2745,399,199],"dc_hl_ruong12":[0,676,2745,389,199],"dc_hl_ruongy3":[0,1067,2745,389,199],"hl_da1":[0,1458,2745,303,196],"dc_hl_ruong13":[0,1763,2745,356,192],"hl_rom0":[0,2121,2745,197,192],"dc_hl_ruong3":[0,2320,2745,360,191],"dc_hl_ruong10":[0,2682,2745,335,184],"dc_hl_ruong2":[0,3019,2745,371,183],"hl_bia":[0,3392,2745,144,178],"hl_reu0":[0,3538,2745,310,169],"hl_cau2":[0,0,2946,306,168],"dc_hl_ruong11":[0,308,2946,324,164],"hl_rom1":[0,634,2946,235,160],"hl_reu1":[0,871,2946,259,131],"hl_ma1":[0,1132,2946,197,117],"hl_da2":[0,1331,2946,217,114],"hl_ma0":[0,1550,2946,207,110],"hl_reu2":[0,1759,2946,209,74]};   // khóa: [trang, x, y, rộng, cao]
  let atlasP = null;
  function hlAtlas() {
    if (atlasP) return atlasP;
    return atlasP = new Promise(res => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = HK.VL.base + 'spr/hl_atlas0.webp'; }).then(img => {
      const VL = HK.VL;
      for (const k in HL_ATLAS) {
        const [, x, y, w, h] = HL_ATLAS[k], path = 'spr/' + k + '.webp';
        if (!img) { console.warn('Không tải được spr/hl_atlas0.webp'); delete HK.SP.man[k]; continue; }
        if (VL.tex[path] && VL.tex[path].image) continue;
        const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(img, x, y, w, h, 0, 0, w, h);
        const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; VL.tex[path] = t;
      }
      return img;
    });
  }

  // ======================= ĐỊA HÌNH =======================
  const rz = x => 2350 + 240 * Math.sin(x / 1900 + 0.7) + 80 * Math.sin(x / 650 + 1.3);   // tim sông Hoàng Long
  const hw = x => 290 + 50 * Math.sin(x / 1300 + 2);
  const CREEK = [[4300, 2500], [4180, 3250], [3820, 4250], [3480, 5400], [3320, 6600], [3020, 7900], [2760, 9150]];   // Suối Sào Khê
  const LAG = { x: 2500, z: 10350, r: 1050 };                                                                        // Đầm Tràng An
  const lagR = a => LAG.r * (1 + 0.16 * Math.sin(3 * a + 0.8) + 0.08 * Math.sin(5 * a + 2.1) + 0.05 * Math.sin(9 * a));
  const segD = (x, z, ax, az, bx, bz) => { const vx = bx - ax, vz = bz - az, t = HK.clamp(((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz), 0, 1); return hyp(x - ax - vx * t, z - az - vz * t); };
  const plD = (L, x, z) => { let d = 1e9; for (let i = 0; i < L.length - 1; i++) d = Math.min(d, segD(x, z, L[i][0], L[i][1], L[i + 1][0], L[i + 1][1])); return d; };
  const riverD = (x, z) => Math.abs(z - rz(x)) - hw(x);
  const creekD = (x, z) => (x < 2400 || x > 4600 || z < 2300 || z > 9600) ? 1e9 : plD(CREEK, x, z) - (95 + 20 * Math.sin(z / 700));
  const lagD = (x, z) => { const dx = x - LAG.x, dz = z - LAG.z; return hyp(dx, dz) - lagR(Math.atan2(dz, dx)); };
  const waterD = (x, z) => Math.min(riverD(x, z), creekD(x, z), lagD(x, z));   // < 0: trong nước
  const inWater = (x, z, pad) => waterD(x, z) < (pad || 0);

  // ---- các nơi chính ----
  const BEN = { x: 2450, z: rz(2450) + hw(2450) + 200 };            // Bến Hoàng Long (lên bờ)
  const SPAWN = { x: BEN.x + 160, z: BEN.z + 260 };
  const XOMDO = { x: 3350, z: rz(3350) + hw(3350) + 520, r: 520 };  // Xóm Đò
  const CO = { x: 5500, z: 5200, rx: 1350, rz: 820 };              // Bãi Cờ Lau
  const inCo = (x, z, p) => { const u = (x - CO.x) / (CO.rx + (p || 0)), v = (z - CO.z) / (CO.rz + (p || 0)); return u * u + v * v < 1; };
  const VIL = { x: 2050, z: 5650, r: 820 };                         // Làng Đại Hữu
  const FIELDS = [{ x0: 1150, z0: 6750, x1: 2700, z1: 8500 }, { x0: 3650, z0: 6300, x1: 5300, z1: 7500 }, { x0: 4300, z0: 7900, x1: 5600, z1: 8700 }];
  const inField = (x, z, p) => FIELDS.some(f => x > f.x0 - (p || 0) && x < f.x1 + (p || 0) && z > f.z0 - (p || 0) && z < f.z1 + (p || 0));
  const CAMP = { x: 9600, z: 3700, r: 760 };                        // Doanh Trại Thập Đạo
  const CHUA = { x: 12150, z: 4750 };                               // Chùa Nhất Trụ
  const KT = { x: CHUA.x - 420, z: CHUA.z + 520 };                  // cột kinh đá
  // Thành Hoa Lư: hình thoi theo hai hướng tường của ảnh (xuống phải: a, lên phải: b)
  const C = { x: 9700, z: 7800 }, CL = 1900;
  const AX = [0.775, 0.632], BX = [0.775, -0.632], DET = AX[0] * BX[1] - AX[1] * BX[0];
  const cityST = (x, z) => { const dx = x - C.x, dz = z - C.z; return [(dx * BX[1] - dz * BX[0]) / DET, (AX[0] * dz - AX[1] * dx) / DET]; };
  const cityP = (s, t) => ({ x: C.x + AX[0] * s + BX[0] * t, z: C.z + AX[1] * s + BX[1] * t });
  const inCity = (x, z, p) => { const [s, t] = cityST(x, z); return Math.abs(s) < CL - (p || 0) && Math.abs(t) < CL - (p || 0); };
  const GATE = cityP(0, -CL);                                        // giữa cạnh tây nam (s = 0, t = −CL): cạnh "xuống phải"
  // ^ cạnh t = −CL chạy theo hướng a (xuống phải), ở phía tây nam
  const GATE_OUT = { x: GATE.x - 0.632 * 420, z: GATE.z + 0.775 * 420 };
  const GATE_IN = { x: GATE.x + 0.632 * 380, z: GATE.z - 0.775 * 380 };
  const HALL = { x: C.x, z: C.z - 760 };                             // chính điện
  const THRONE = { x: C.x, z: C.z + 260 };                            // Long Sàng đá trước điện
  const VAC = { x: C.x - 580, z: C.z + 460 }, CUI = { x: C.x + 580, z: C.z + 460 };
  const MAYEN = [{ x: 9400, z: 12300, r: 540, h: 1150 }, { x: 10100, z: 12220, r: 500, h: 980 }];   // Núi Mã Yên
  const DONSQ = { x: 4700, z: 9050, r: 820 };                        // Đồn Sứ Quân
  const TRAICUNG = { x: 4250, z: 11450, r: 620 };                    // Trại Cung Thủ bên đầm
  const RUNGDA = { x: 6600, z: 11300, rx: 1250, rz: 950 };            // Rừng Đá Vôi
  const inRungda = (x, z, p) => { const u = (x - RUNGDA.x) / (RUNGDA.rx + (p || 0)), v = (z - RUNGDA.z) / (RUNGDA.rz + (p || 0)); return u * u + v * v < 1; };
  const NUIDONG = { x: 12000, z: 10700, r: 950 };                     // Thung Đá Đông (khỉ, rắn)
  const CAVE = { x: 1650, z: 12250 };                                 // cửa Hang Thiên Thư
  const PAGE = { x: 3560, z: 9800 };                                  // trang sách cháy dở bên bờ đầm

  // ---- đường ----
  const ROADS = [
    [[BEN.x, BEN.z], [3000, 3350], [3500, 3700], [4300, 4050], [5000, 4400], [5600, 4900], [6150, 5500], [6550, 6500], [6900, 7600], [7350, 8650], [GATE_OUT.x, GATE_OUT.z]],
    [[GATE_IN.x, GATE_IN.z], [8800, 8350], [9300, 8100], [C.x, C.z + 280]],
    [[5000, 4400], [6400, 4200], [7900, 3900], [CAMP.x - 500, CAMP.z + 200]],
    [[CAMP.x + 400, CAMP.z + 300], [10800, 3950], [11500, 4300], [CHUA.x - 200, CHUA.z + 380]],
    [[6550, 6500], [5600, 6950], [4600, 7300], [3900, 7700], [3200, 7300], [2400, 6600], [VIL.x + 200, VIL.z + 300]],
    [[3500, 3700], [2800, 4600], [VIL.x + 300, VIL.z - 300]]
  ];
  const LANES = [
    [[3900, 7700], [4400, 8500], [DONSQ.x, DONSQ.z - 200]],
    [[DONSQ.x - 200, DONSQ.z + 500], [4300, 10300], [TRAICUNG.x, TRAICUNG.z - 300]],
    [[TRAICUNG.x - 300, TRAICUNG.z + 200], [3300, 12100], [2400, 12400], [CAVE.x + 250, CAVE.z + 150]],
    [[7350, 8650], [7000, 9800], [6700, 10600]],
    [[CHUA.x, CHUA.z + 380], [12500, 6200], [12750, 8600], [12400, 9900]],
    [[4300, 10300], [3700, 9850]]
  ];
  const chaikin = KIT.chaikin, segIndex = KIT.segIndex;
  const segs = [], lsegs = [];
  ROADS.forEach(r => { const p = chaikin(chaikin(r)); for (let i = 0; i < p.length - 1; i++) segs.push([p[i][0], p[i][1], p[i + 1][0], p[i + 1][1]]); });
  LANES.forEach(r => { const p = chaikin(chaikin(r)); for (let i = 0; i < p.length - 1; i++) lsegs.push([p[i][0], p[i][1], p[i + 1][0], p[i + 1][1]]); });
  const roadD = segIndex(segs), laneD = segIndex(lsegs);
  const pathD = (x, z) => Math.min(roadD(x, z), laneD(x, z) + 30);
  // cầu qua suối: chỗ đường cắt suối
  const BRIDGES = [];
  for (const L of [ROADS[0], ROADS[4], ROADS[5]]) { const p = chaikin(chaikin(L)); for (let i = 0; i < p.length - 1; i++) { const x = (p[i][0] + p[i + 1][0]) / 2, z = (p[i][1] + p[i + 1][1]) / 2; if (creekD(x, z) < 0 && !BRIDGES.some(b => hyp(b.x - x, b.z - z) < 300)) BRIDGES.push({ x, z, a: Math.atan2(p[i + 1][1] - p[i][1], p[i + 1][0] - p[i][0]) }); } }
  const onBridge = (x, z, p) => BRIDGES.some(b => { const ca = Math.cos(b.a), sa = Math.sin(b.a), dx = x - b.x, dz = z - b.z, u = dx * ca + dz * sa, v = -dx * sa + dz * ca; return Math.abs(u) < 240 + (p || 0) && Math.abs(v) < 70 + (p || 0); });

  // ---- núi đá vôi 3D: [x, z, r, h, hạt] ----
  const TOWERS = [];
  { const T = HK.seeded(4411), tr = (a, b) => a + T() * (b - a);
    for (let x = -800; x < W + 900; x += tr(520, 820)) TOWERS.push([x, tr(300, 1500), tr(380, 640), tr(1100, 2300), T() * 9]);   // vách bờ bắc
    for (let x = -600; x < W + 900; x += tr(700, 1100)) TOWERS.push([x, tr(-900, -200), tr(500, 800), tr(1500, 2600), T() * 9]);
    for (let z = 2600; z < H + 800; z += tr(520, 760)) { const hk = z > 11500 ? 0.45 : 1; TOWERS.push([tr(-200, 450), z, tr(380, 620), tr(1100, 2200) * hk, T() * 9]); TOWERS.push([tr(13500, 14250), z, tr(380, 620), tr(1100, 2200) * hk, T() * 9]); }
    for (let x = 300; x < W; x += tr(520, 780)) TOWERS.push([x, tr(13500, 14200), tr(380, 600), tr(350, 720), T() * 9]);
    for (const m of MAYEN) TOWERS.push([m.x, m.z, m.r, m.h, 3.3]);
    TOWERS.push([LAG.x - 150, LAG.z - 250, 300, 900, 1.1], [LAG.x + 520, LAG.z + 420, 220, 680, 2.4], [LAG.x - 620, LAG.z + 380, 260, 820, 5.2], [CAVE.x - 40, CAVE.z - 520, 520, 1350, 6.6]);
    TOWERS.push([1200, 4200, 420, 1300, 7.1], [3950, 5800, 330, 1050, 0.4], [6500, 7900, 380, 1250, 8.8], [7900, 5300, 340, 1150, 2.2], [11700, 6500, 330, 1100, 4.4], [12600, 3200, 420, 1400, 3.7]);
    TOWERS.push([5500, 10200, 330, 1100, 1.9], [7600, 12450, 420, 1000, 6.1], [11200, 12350, 380, 950, 7.7], [12900, 11200, 360, 1200, 2.8], [8200, 10600, 260, 850, 5.5]);
  }
  const isInner = t => t[0] > 700 && t[0] < 13300 && t[1] > 2600 && t[1] < 13300;   // núi đứng giữa thung: mờ đi khi che nhân vật
  { const g0 = { x: 9700 - 0.775 * 1900, z: 7800 + 0.632 * 1900 }; for (let i = TOWERS.length - 1; i >= 0; i--) { const t = TOWERS[i]; if (Math.abs(t[0] - g0.x) < 1300 + t[2] && t[1] > g0.z - 200 && t[1] < g0.z + 3200 + t[2]) TOWERS.splice(i, 1); } }
  const towerD = (x, z) => { let d = 1e9; for (const t of TOWERS) if (!t.gone) d = Math.min(d, hyp(x - t[0], z - t[1]) - t[2]); return d; };
  const PLAY = (x, z) => x > 700 && x < 13300 && z < 12950 && riverD(x, z) > -10 && z > rz(x);   // nam sông, trong vòng núi

  // ======================= NƯỚC (mặt nước riêng: sông chảy theo hướng tây → đông) =======================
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
        '  float isR = 1.0 - smoothstep(3000.0, 3500.0, p.y);',                       // sông Hoàng Long (bắc): chảy theo trục x
        '  vec2 q = p - vec2(t * 38.0, 0.0) * isR;',
        '  float h0 = rh(q, t), hx = rh(q + vec2(5.0, 0.0), t), hz = rh(q + vec2(0.0, 5.0), t);',
        '  vec3 N = normalize(vec3((h0 - hx) * 1.7, 1.0, (h0 - hz) * 1.7)); vec3 V = normalize(cameraPosition - vW);',
        '  float fr = pow(1.0 - max(dot(N, V), 0.0), 2.0);',
        '  vec3 cS = mix(vec3(0.30, 0.40, 0.30), vec3(0.38, 0.40, 0.30), isR);',       // đầm, suối trong xanh ngọc; sông hơi đục
        '  vec3 cM = mix(vec3(0.14, 0.30, 0.26), vec3(0.22, 0.31, 0.25), isR);',
        '  vec3 cD = mix(vec3(0.06, 0.18, 0.17), vec3(0.13, 0.22, 0.19), isR);',
        '  vec3 c = mix(cS, cM, smoothstep(0.0, 110.0, d)); c = mix(c, cD, smoothstep(70.0, 380.0, d));',
        '  c *= 0.92 + 0.16 * wn(p * 0.0055 + 2.0);',
        '  float cl = smoothstep(0.42, 0.86, wn(p * 0.0012 + vec2(t * 0.012, t * 0.005)) * 0.7 + wn(p * 0.004 + 3.0) * 0.3);',
        '  vec3 sky = mix(vec3(0.38, 0.52, 0.54), vec3(0.70, 0.77, 0.76), cl);',
        '  c = mix(c, sky, clamp(0.06 + fr * 0.38 + (N.x * 0.6 - N.z * 0.4) * 0.25, 0.0, 0.48));',
        '  float fb = hkWD(p - vec2(0.0, 170.0)); float band = 1.0 - smoothstep(-70.0, 70.0, fb);',
        '  c = mix(c, c * vec3(0.42, 0.58, 0.5), band * 0.5);',
        '  vec3 L = normalize(vec3(-0.4, 0.75, 0.35)); float sp = pow(max(dot(reflect(-L, N), V), 0.0), 80.0);',
        '  c += vec3(1.0, 0.95, 0.8) * sp * 0.5 * (1.0 - uNight) * smoothstep(10.0, 60.0, d);',
        '  float wv = smoothstep(0.84, 1.0, sin(d * 0.085 - t * 1.4 + en * 4.0)) * (1.0 - smoothstep(24.0, 120.0, d)) * smoothstep(4.0, 16.0, d);',
        '  float foam = (1.0 - smoothstep(0.0, 20.0, abs(ds - 8.0 - 5.0 * sin(t * 1.3 + en * 6.0)))) * (0.55 + 0.45 * wn(p * 0.05 + t * 0.2));',
        '  c = mix(c, vec3(0.78, 0.84, 0.8), clamp(wv * 0.13 + foam * 0.26, 0.0, 0.5));',
        '  c += vec3(0.03, 0.035, 0.035) * smoothstep(0.62, 0.92, wn(vec2((p.x - t * 70.0) * 0.006, p.y * 0.03))) * isR * smoothstep(30.0, 120.0, d);',
        '  c = mix(c, c * vec3(0.32, 0.4, 0.62), uNight);',
        '  { float hkA = a * mix(0.6, 0.95, smoothstep(0.0, 150.0, d)); c = hkClear(c, p, t, d, uNight, hkA); gl_FragColor = vec4(c, hkA); }', '#include <fog_fragment>', '}'].join('\n')
    });
  }

  // ======================= RUỘNG (ô ruộng lúa, bờ ruộng) =======================
  function paddyMat() {
    const tx = n => { const t = HK.VL.T(n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t; };
    const m = new THREE.MeshLambertMaterial({ map: tx('gt/ruong_xanh.webp'), depthWrite: false, transparent: true, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, { tB: { value: tx('gt/ruong_chin.webp') }, tC: { value: tx('gt/ruong_ma.webp') }, tD: { value: tx('gt/t_mud.webp') }, uT: U.uT });
      sh.vertexShader = 'varying vec3 vPW;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvPW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
      sh.fragmentShader = 'uniform sampler2D tB, tC, tD; uniform float uT; varying vec3 vPW;\n' + KIT.NOISE_GLSL + '\n' + sh.fragmentShader.replace('#include <map_fragment>', [
        'vec2 pw = vPW.xz; vec2 cell = floor(pw / vec2(430.0, 300.0)); vec2 f = fract(pw / vec2(430.0, 300.0));',
        'float hsh = hkH(cell + 3.1); vec2 tu = pw / 380.0;',
        'vec4 cA = mapTexelToLinear(texture2D(map, tu)), cB = mapTexelToLinear(texture2D(tB, tu * 1.1)), cM = mapTexelToLinear(texture2D(tD, tu * 0.8)), cC = mapTexelToLinear(texture2D(tC, tu * 1.3));',
        'vec4 cc = hsh < 0.55 ? cA : (hsh < 0.8 ? cB : mix(cM * vec4(0.8, 0.95, 1.0, 1.0), cC, cC.a * 0.9));',
        'cc.rgb *= 0.9 + 0.2 * hkV(pw * 0.004 + cell) + 0.06 * sin(pw.x * 0.03 + uT * 0.0016) * sin(pw.y * 0.02 - uT * 0.0013);',
        'float e = min(min(f.x, 1.0 - f.x) * 430.0, min(f.y, 1.0 - f.y) * 300.0);',
        'float bund = 1.0 - smoothstep(7.0, 15.0, e + (hkV(pw * 0.05) - 0.5) * 6.0);',
        'cc.rgb = mix(cc.rgb, vec3(0.30, 0.36, 0.17), bund * 0.85);',
        'vec2 fr = vUv; float edge = min(min(fr.x, 1.0 - fr.x), min(fr.y, 1.0 - fr.y));',
        'diffuseColor *= vec4(cc.rgb, smoothstep(0.0, 0.03, edge));'].join('\n'));
    };
    m.customProgramCacheKey = () => 'hlpaddy1';
    return m;
  }

  // ======================= TƯỜNG THÀNH: các đoạn theo cạnh hình thoi =======================
  const WALLS = [];   // { key, x, z, flip }
  { const SEG = 1380;   // một đoạn tường (ảnh hl_tuongB, s 0.9) dài ~1380 đv
    const edges = [   // [s0, t0, s1, t1, flip]: cạnh "xuống phải" (theo a) dùng ảnh gốc, cạnh "lên phải" (theo b) lật ảnh
      [-CL, -CL, CL, -CL, false],   // tây nam (có cổng ở giữa)
      [-CL, CL, CL, CL, false],     // đông bắc
      [-CL, -CL, -CL, CL, true],    // tây bắc
      [CL, -CL, CL, CL, true]];     // đông nam
    for (const [s0, t0, s1, t1, fl] of edges) {
      const n = Math.ceil(2 * CL / SEG);
      for (let i = 0; i < n; i++) {
        const u = (i + 0.5) / n, s = s0 + (s1 - s0) * u, t = t0 + (t1 - t0) * u;
        if (s0 === -CL && t0 === -CL && t1 === -CL && Math.abs(s) < 600) continue;   // chừa chỗ cổng
        const P = cityP(s, t); WALLS.push({ key: 'hl_tuongB', x: P.x, z: P.z, flip: fl, s: 2 * CL / n / SEG * 0.9 + 0.02 });
      }
    }
  }

  // lấp lánh tại điểm nhiệm vụ không có hình (luôn hiện, ngày lẫn đêm)
  function sparkle(scene, pts) {
    const P3 = [], PH = [], R9 = HK.seeded(4242);
    for (const p of pts) for (let i = 0; i < 16; i++) { const a = R9() * Math.PI * 2, d = 20 + R9() * 70; P3.push(p.x + Math.cos(a) * d, 12 + R9() * 130, p.z + Math.sin(a) * d * 0.7); PH.push(R9()); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P3, 3)); g.setAttribute('aP', new THREE.Float32BufferAttribute(PH, 1));
    const m = new THREE.ShaderMaterial({ uniforms: { uT: U.uT, uScale: { value: 500 }, map: { value: HK.art.glow() } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: 'attribute float aP; uniform float uT, uScale; varying float vF; void main(){ vec3 p = position; p.y += mod(uT * 0.02 + aP * 90.0, 90.0); vec4 mv = modelViewMatrix * vec4(p, 1.0); float f = pow(max(0.0, sin(uT * 0.004 + aP * 37.0)), 6.0); vF = f; gl_PointSize = 90.0 * (0.35 + f) * uScale / -mv.z; gl_Position = projectionMatrix * mv; }',
      fragmentShader: 'uniform sampler2D map; varying float vF; void main(){ vec4 c = texture2D(map, gl_PointCoord); float k = c.a * vF; if (k < 0.01) discard; gl_FragColor = vec4(mix(vec3(1.0, 0.8, 0.35), vec3(1.0, 1.0, 0.9), c.a * c.a) * k, 1.0); }' });
    const pt = new THREE.Points(g, m); pt.frustumCulled = false; pt.renderOrder = 7; scene.add(pt); return m;
  }
  // ruộng lúa ghép từ các thửa vẽ sẵn của Võ Lâm 2 (江南稻田: thửa lúa có bờ rơm), xếp thành từng dải theo hướng thửa;
  // dải hẹp (mạ), vừa, rộng xen nhau, một phần lúa chín vàng
  function paddies(A, has, f, rnd) {
    const M = HK.SP.man, b = M['dc_hl_ruong5']; if (!b || !b.u) return;
    const CLS = { n: [2, 3, 10, 11], m: [4, 5, 6, 12, 13], w: [0, 1, 7, 8, 9, 14, 15] }, YEL = [0, 1, 2, 3];
    const ln = v => Math.hypot(v[0], v[1]), Uu = [b.u[0] / ln(b.u), b.u[1] / ln(b.u)], Vu = [b.v[0] / ln(b.v), b.v[1] / ln(b.v)], lu = ln(b.u);
    const vlen = c => CLS[c].reduce((s, j) => s + ln((M['dc_hl_ruong' + j] || b).v), 0) / CLS[c].length;
    const cx = (f.x0 + f.x1) / 2, cz = (f.z0 + f.z1) / 2, Rr = Math.hypot(f.x1 - f.x0, f.z1 - f.z0) / 2 + 900;
    for (let t = -Rr; t < Rr;) {
      const c = rnd() < 0.18 ? 'n' : rnd() < 0.55 ? 'm' : 'w', vl = vlen(c), tc = t + vl / 2;
      for (let s = -Rr + rnd() * lu * 0.5; s < Rr; s += lu * 0.94) {
        const x = cx + Uu[0] * s + Vu[0] * tc, z = cz + Uu[1] * s + Vu[1] * tc;
        if (x < f.x0 || x > f.x1 || z < f.z0 || z > f.z1) continue;
        const key = c === 'm' && rnd() < 0.3 ? 'dc_hl_ruongy' + YEL[(rnd() * 4) | 0] : 'dc_hl_ruong' + CLS[c][(rnd() * CLS[c].length) | 0];
        A(key, x, z, { block: false, s: 1.0 });
      }
      t += vl * 0.93;
    }
    for (let k = 0; k < 3; k++) { const x = f.x0 - 120 + rnd() * (f.x1 - f.x0 + 240), z = rnd() < 0.5 ? f.z0 - 140 : f.z1 + 120; A(rnd() < 0.5 ? 'hl_rom0' : 'hl_rom1', x, z, { s: 0.9 + rnd() * 0.2, flip: rnd() < 0.5 }); }
  }
  // ======================= DỰNG =======================
  let LIFE = null, MQ = null, SPARK = null;
  async function build(WD) {
    const scene = HK.R.scene, low = HK.R.GFX.lv === 'thap', SP = HK.SP, T0 = performance.now();
    await SP.load(); SP.clear(); SP.pitch = HK.cam.pitch; WD.skipped = 0;
    if (HK.ML_ATLAS) { Object.assign(SP.man, HK.ML_ATLAS.SPR); await HK.ML_ATLAS.load(); }
    if (KIT.DT_SPR) { Object.assign(SP.man, KIT.DT_SPR); await KIT.dtAtlas(); }
    Object.assign(SP.man, HL_SPR); await hlAtlas();
    const V2 = HK.MAP_VL2 ? await HK.MAP_VL2.load() : null;
    if (V2 && V2.A) for (const k in HK.MAP_VL2.MAN.up) { const e = HK.MAP_VL2.MAN.up[k]; SP.man[k] = Object.assign({ k: e.k, w: e.w, h: e.h, ax: e.ax, ay: e.ay }, e.r ? { r: e.r } : {}); }
    const ASP = V2 && V2.B && HK.ASP ? HK.ASP : null; if (ASP) ASP.items = [];
    const has = k => !!SP.man[k];
    const ZONES = [
      { name: 'Bến Hoàng Long', x: BEN.x, z: BEN.z, r: 420 }, { name: 'Xóm Đò', x: XOMDO.x, z: XOMDO.z, r: XOMDO.r + 200 },
      { name: 'Bãi Cờ Lau', x: CO.x, z: CO.z, r: CO.rx }, { name: 'Làng Đại Hữu', x: VIL.x, z: VIL.z, r: VIL.r + 250 },
      { name: 'Doanh Trại Thập Đạo', x: CAMP.x, z: CAMP.z, r: CAMP.r + 250 }, { name: 'Chùa Nhất Trụ', x: CHUA.x, z: CHUA.z + 200, r: 700 },
      { name: 'Sân Rồng', x: C.x, z: C.z, r: 700 }, { name: 'Thành Hoa Lư', x: C.x, z: C.z, r: 2600 },
      { name: 'Núi Mã Yên', x: 9750, z: 12000, r: 1000 }, { name: 'Đồn Sứ Quân', x: DONSQ.x, z: DONSQ.z, r: DONSQ.r + 150 },
      { name: 'Trại Cung Thủ', x: TRAICUNG.x, z: TRAICUNG.z, r: TRAICUNG.r + 150 }, { name: 'Đầm Tràng An', x: LAG.x, z: LAG.z, r: LAG.r + 350 },
      { name: 'Hang Thiên Thư', x: CAVE.x, z: CAVE.z, r: 380 }, { name: 'Rừng Đá Vôi', x: RUNGDA.x, z: RUNGDA.z, r: RUNGDA.rx },
      { name: 'Thung Đá Đông', x: NUIDONG.x, z: NUIDONG.z, r: NUIDONG.r }, { name: 'Ruộng Đại Hữu', x: 1900, z: 7600, r: 1000 },
      { name: 'Ruộng Giữa Núi', x: 4600, z: 7300, r: 1100 }, { name: 'Sông Hoàng Long', x: 7000, z: rz(7000), r: 3000 }, { name: 'Suối Sào Khê', x: 3500, z: 5800, r: 900 },
      { name: 'Đất Hoa Lư', x: W / 2, z: H / 2, r: 20000 }
    ];

    // ---- mặt nạ nền ----
    const MS = low ? 512 : 1024, ma = new Uint8ClampedArray(MS * MS * 4), mb = new Uint8ClampedArray(MS * MS * 4);
    const yards = [[XOMDO.x, XOMDO.z, 520, 0.5], [VIL.x, VIL.z, 700, 0.45], [CAMP.x, CAMP.z, 820, 0.7], [CHUA.x, CHUA.z + 200, 560, 0.6], [DONSQ.x, DONSQ.z, 700, 0.6], [TRAICUNG.x, TRAICUNG.z, 520, 0.55], [CAVE.x + 100, CAVE.z + 150, 320, 0.5], [BEN.x, BEN.z, 300, 0.55]];
    const paint = () => {
      for (let j = 0; j < MS; j++) for (let i = 0; i < MS; i++) {
        const x = (i + 0.5) / MS * W, z = (j + 0.5) / MS * H, p = (j * MS + i) * 4;
        const f1 = HK.fbm(x / 1500 + 4, z / 1500 - 2, 3), f2 = HK.fbm(x / 1100 + 13, z / 1100 - 4, 3), f3 = HK.fbm(x / 520 - 3, z / 520 + 11, 2);
        let dark = sm(0.0, 0.36, f1) * 0.8;
        const td = towerD(x, z); dark += 0.6 * sm(500, 60, td);
        if (inRungda(x, z, 250)) dark += 0.45;
        dark += 0.4 * HK.softOut(PLAY, x, z);
        let dry = Math.max(sm(0.15, 0.45, f2) * 0.7, sm(0.3, 0.55, f3) * 0.5);
        if (inCo(x, z, 120)) dry = Math.max(dry, 0.55 + 0.25 * HK.noise(x / 300, z / 300));
        let dirt = sm(0.5, 0.7, f3) * 0.22;
        for (const y of yards) { const d = hyp(x - y[0], (z - y[1]) * 1.2); if (d < y[2]) dirt = Math.max(dirt, sm(y[2], y[2] * 0.4, d) * y[3] * (0.8 + 0.2 * HK.noise(x / 240, z / 240))); }
        if (inCity(x, z, -80)) { const [s, t] = cityST(x, z); dirt = Math.max(dirt, 0.42 * sm(CL + 60, CL - 260, Math.max(Math.abs(s), Math.abs(t)))); if (hyp(x - C.x, (z - C.z + 150) * 1.3) < 900) dirt = Math.max(dirt, 0.85); }
        dirt = Math.max(dirt, 0.6 * sm(260, 40, td) * (0.6 + 0.4 * HK.noise(x / 200, z / 200)));   // chân núi đá: đất đá vụn
        const rd = roadD(x, z), ld = laneD(x, z);
        const rw = 64 + 14 * HK.noise(x / 420 + 1.3, z / 420 - 7.1), lw = 36 + 9 * HK.noise(x / 300 - 4.2, z / 300 + 2.6);
        const rsR = rw - rd, rsL = lw - ld, rs = Math.max(rsR, rsL);
        let mud = 0, wet = 0;
        let wd0 = waterD(x, z); if (wd0 < 320) wd0 += 18 * HK.noise(x / 300 + 3.7, z / 300 - 1.9) + 6 * HK.noise(x / 95 - 8.1, z / 95 + 2.3);
        if (wd0 < 300) { wet = Math.max(wet, sm(300, 0, wd0) * 0.6); mud = Math.max(mud, sm(200, 0, wd0) * 0.7); }
        if (wd0 < 0) { mud = 1; wet = 0.8; }
        if (inField(x, z, 40)) { mud = Math.max(mud, 0.55); wet = Math.max(wet, 0.25); }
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
    const far = new THREE.Mesh(new THREE.PlaneGeometry(70000, 70000).rotateX(-Math.PI / 2).translate(W / 2, -6, H / 2), new THREE.MeshLambertMaterial({ color: 0x48603a, depthWrite: false }));
    far.renderOrder = -3; scene.add(far);
    WD.mask = { a: ma, b: mb, n: MS };

    // ---- nước ----
    const wm = waterMat(maskB); HK.on('night', k => wm.uniforms.uNight.value = k);
    const wplane = (x0, z0, x1, z1) => { const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0); g.rotateX(-Math.PI / 2); g.translate((x0 + x1) / 2, WATER_Y, (z0 + z1) / 2); const m = new THREE.Mesh(g, wm); m.renderOrder = -1.2; m.frustumCulled = false; scene.add(m); };
    wplane(-2000, 1300, W + 2000, 3300); wplane(2300, 3000, 4700, 9700); wplane(1100, 8900, 3900, 11800);
    WD.blockFn((x, z) => inWater(x, z, -25) && !onBridge(x, z));
    WD.blockFn((x, z) => !PLAY(x, z) && !onBridge(x, z));

    // ---- ruộng ----
    // (ruộng dựng bằng ảnh, xem paddies() — gọi sau khi có hàm A)

    // ======================= CẢNH VẬT (ảnh) =======================
    const ADJK = { build: 1.0, prop: 1, tree: 0.93, bamboo: 0.93, bush: 0.85, grass: 0.75, flat: 1 };
    const ITEMS = [];
    const TALL = /^(hl_nui|hl_da6)/, gateView = (x, z) => Math.abs(x - GATE.x) < 1300 && z > GATE.z - 200 && z < GATE.z + 3200;
    const gateCorr = (x, z) => Math.abs(x - GATE.x) < 520 && z > GATE.z + 60 && z < GATE.z + 2600;   // hành lang ngay trước cổng chính: không cây, không nhà
    // điểm quan trọng (đường, cầu, điểm nhiệm vụ, vật nhiệm vụ, bến/làng/trại): tháp đá không được che khuất
    const KEYP = []; { for (const L of ROADS) for (let i = 0; i < L.length - 1; i++) { const n = Math.max(1, Math.ceil(hyp(L[i + 1][0] - L[i][0], L[i + 1][1] - L[i][1]) / 120)); for (let j = 0; j < n; j++) KEYP.push([L[i][0] + (L[i + 1][0] - L[i][0]) * j / n, L[i][1] + (L[i + 1][1] - L[i][1]) * j / n]); }
      for (const v of Object.values(S0)) { if (typeof v[0] === 'number') KEYP.push(v); else for (const p of v) KEYP.push(p); }
      for (const b of BRIDGES) KEYP.push([b.x, b.z]);
      for (const p of [BEN, SPAWN, XOMDO, VIL, CAMP, CHUA, CO, DONSQ, TRAICUNG, CAVE, PAGE, KT, GATE_OUT, GATE_IN, THRONE, VAC, CUI, HALL]) KEYP.push([p.x, p.z]); }
    const hides = (k, x, z, s) => { const e = SP.man[k]; if (!e) return false; const w = e.w * s * 0.36, d = e.h * s * 0.88 / 0.613; return KEYP.some(p => Math.abs(p[0] - x) < w && p[1] < z - 20 && p[1] > z - d); };
    for (const T of TOWERS) { const k0 = T[3] > 1600 ? 'hl_nui0' : T[3] > 800 ? 'hl_nui4' : 'hl_nui3', e0 = SP.man[k0]; if (e0 && hides(k0, T[0], T[1], HK.clamp(T[3] / e0.h, 0.35, 2.6))) T.gone = 1; }   // núi che đường / điểm nhiệm vụ: bỏ hẳn
    const A = (k, x, z, o) => { o = o || {}; if (!has(k)) return null; const e = SP.man[k]; if ((o.tall || TALL.test(k)) && gateView(x, z)) return null; if ((e.k === 'tree' || e.k === 'bamboo' || e.k === 'build') && gateCorr(x, z) && !o.gateOk) return null; if ((o.tall || TALL.test(k)) && !o.nohide && hides(k, x, z, o.s || 1)) return null; const hl = k.startsWith('hl_') || k.startsWith('dc_hl_'), o2 = Object.assign(hl ? { raw: true } : {}, o, { s: (o.s || 1) * (hl ? 1 : ADJK[e.k] || 1) }); const it = SP.add(k, x, z, o2); if (!it) return null; const d = { key: k, x, z, s: it.s, flip: it.flip, e: it.e, o }; ITEMS.push(d); return d; };
    const FREE = new Map(), cellK = (x, z) => Math.floor(x / 160) + ',' + Math.floor(z / 160);
    const mark = (x, z, r) => { for (let i = Math.floor((x - r) / 160); i <= Math.floor((x + r) / 160); i++) for (let j = Math.floor((z - r) / 160); j <= Math.floor((z + r) / 160); j++) FREE.set(i + ',' + j, 1); };
    const free = (x, z) => !FREE.has(cellK(x, z));
    const KEEP = [[SPAWN.x, SPAWN.z, 420], [BEN.x, BEN.z, 360], [GATE_OUT.x, GATE_OUT.z, 420], [GATE_IN.x, GATE_IN.z, 380], [THRONE.x, THRONE.z, 420], [CO.x, CO.z, 520], [PAGE.x, PAGE.z, 220], [CAVE.x + 120, CAVE.z + 180, 260]];
    for (const [x, z, r] of KEEP) mark(x, z, r);
    const okSpot = (x, z, rd) => PLAY(x, z) && !inWater(x, z, 60) && pathD(x, z) > (rd || 90) && towerD(x, z) > 40 && !WD.blocked(x, z) && free(x, z) && !onBridge(x, z, 60);

    { const RP = HK.seeded(6464); for (const f of FIELDS) paddies(A, has, f, RP); }
    // ---- thành Hoa Lư: tường, cổng, điện ----
    for (const w of WALLS) A(w.key, w.x, w.z, { s: w.s, flip: w.flip, shrink: 1.02 });
    A('hl_cong', GATE.x, GATE.z, { s: 0.92, shrink: 0.98 });
    { const P = cityP(0, -CL); WD.blockCircle(P.x, P.z, 10); }
    // mở lối qua cổng: xoá vật cản trên trục cổng
    { const dx = 0.632, dz = -0.775; for (let k = -520; k <= 520; k += 25) { const x = GATE.x + dx * k, z = GATE.z + dz * k; for (let j = -110; j <= 110; j += 25) { const c = WD.cellAt(x + 0.775 * j, z + 0.632 * j); if (c >= 0) WD.grid[c] = 0; } } }
    A('hl_den', HALL.x, HALL.z, { s: 1.0 });
    A('hl_dinh', C.x - 1150, C.z - 120, { s: 0.82, flip: true });
    A('hl_dien', C.x + 1150, C.z - 160, { s: 0.78 });
    A('hl_nhaL', C.x + 700, C.z + 1150, { s: 0.85 });
    A('hl_nhaL', C.x - 700, C.z + 1150, { s: 0.85, flip: true });
    A('cot_co', C.x + 1300, C.z + 650, { s: 0.85 });
    A('lau_no', C.x - 1350, C.z + 620, { s: 0.85 });
    A('trong_cai', C.x + 420, C.z + 420, { s: 0.9 });
    for (const sx of [-1, 1]) { for (let k = 0; k < 4; k++) A('den_long', C.x + sx * 240, C.z + 380 + k * 200, { s: 0.9, flip: sx > 0 }); A('hl_den1', C.x + sx * 520, C.z + 140, { flip: sx > 0 }); }
    for (let z = C.z + 120; z <= C.z + 900; z += 130) A('lat_da', C.x + (z - C.z) * -0.0, z, { s: 0.95 });
    for (let k = 0; k < 9; k++) { const u = k / 8; A('lat_da', GATE_IN.x + (C.x - GATE_IN.x) * u, GATE_IN.z + (C.z + 300 - GATE_IN.z) * u, { s: 0.95 }); }
    for (const [x, z] of [[C.x - 380, C.z + 180], [C.x + 380, C.z + 180], [C.x - 700, C.z + 1000], [C.x + 700, C.z + 1000]]) A('den_da', x, z, { flip: x > C.x });
    for (const [x, z, f] of [[C.x - 1600, C.z - 300, 0], [C.x + 1650, C.z - 260, 1], [C.x - 300, C.z - 1300, 0], [C.x + 380, C.z - 1280, 1], [C.x - 1000, C.z + 1300, 0], [C.x + 1100, C.z + 1350, 1]]) A(pick(['hoe', 'da', 'bang']), x, z, { s: 0.95, flip: !!f });
    for (const [x, z] of [[C.x - 1800, C.z + 400], [C.x + 1750, C.z + 450], [C.x - 200, C.z - 1500]]) A(pick(['hl_nui5', 'hl_nui7', 'hl_da3']), x, z, { s: 0.6 });
    for (let k = 0; k < 10; k++) { const s = sr(-CL + 300, CL - 300), t = sr(-CL + 300, CL - 300), P = cityP(s, t); if (okSpot(P.x, P.z, 120) && hyp(P.x - C.x, P.z - C.z) > 1000) A(pick(['cho_co', 'den_long', 'chum_nuoc', 'gia_vk', 'xe_day', 'cho_chum']), P.x, P.z, { flip: R() < 0.5 }); }
    mark(C.x, C.z, 700); mark(HALL.x, HALL.z, 600);

    // ---- Doanh Trại Thập Đạo ----
    A('doanh_trai', CAMP.x, CAMP.z - 260, { s: 0.75 });
    A('cot_co', CAMP.x + 560, CAMP.z + 120, { s: 0.8 });
    A('lau_no', CAMP.x - 640, CAMP.z - 80, { s: 0.85 });
    for (const [dx, dz, k] of [[-760, 360, 'nt_dan1'], [760, 420, 'nt_dan2'], [-360, 640, 'nt_dan2'], [380, 680, 'nt_dan1']]) A(k, CAMP.x + dx, CAMP.z + dz, { s: 0.85, flip: dx > 0 });
    for (let a = 0; a < TAU; a += TAU / 22) { const x = CAMP.x + Math.cos(a) * (CAMP.r + 120), z = CAMP.z + Math.sin(a) * (CAMP.r * 0.75 + 90); if (pathD(x, z) > 120 && !inWater(x, z, 40)) A('rao_coc', x, z, { s: 0.9, flip: Math.cos(a) > 0 }); }
    for (const [dx, dz] of [[-200, 300], [220, 280], [0, 460]]) A(pick(['gia_vk', 'ml_vukhi', 'bu_nhin', 'cho_co']), CAMP.x + dx, CAMP.z + dz, { flip: dx > 0 });
    A('trong_cai', CAMP.x + 260, CAMP.z + 160, { s: 0.85 }); mark(CAMP.x, CAMP.z + 200, 420);

    // ---- Chùa Nhất Trụ ----
    A('hl_den2', CHUA.x, CHUA.z, { s: 0.85 });
    A('cong_tam_quan', CHUA.x - 90, CHUA.z + 1000, { s: 0.6 });
    for (const [dx, dz, k] of [[-620, 260, 'hoe'], [640, 300, 'da'], [-900, 700, 'tre4'], [900, 760, 'tre5']]) A(k, CHUA.x + dx, CHUA.z + dz, { s: 0.95, flip: dx > 0 });
    A('hl_bia', CHUA.x + 380, CHUA.z + 560, {}); A('den_da', CHUA.x - 250, CHUA.z + 520, {}); A('den_da', CHUA.x + 160, CHUA.z + 540, { flip: true });
    mark(CHUA.x, CHUA.z + 500, 360); mark(KT.x, KT.z, 200);

    // ---- Xóm Đò, bến ----
    for (const [dx, dz, k, f] of [[-300, -60, 'mai_tranh', 0], [260, 40, 'leu_tranh', 1], [520, 330, 'mai_tranh', 1], [-120, 360, 'leu_go', 0]]) A(k, XOMDO.x + dx, XOMDO.z + dz, { s: 0.85, flip: !!f });
    for (const [dx, dz] of [[-420, 200], [80, -160], [380, 520]]) A(pick(['luoi_ca', 'thung_chai', 'gian_bau', 'dong_rom']), XOMDO.x + dx, XOMDO.z + dz, { flip: R() < 0.5 });
    A('cong_ben', BEN.x - 160, BEN.z - 190, { s: 2.2 });
    for (const [x, k, f] of [[BEN.x - 420, 'dt_mui0', 0], [BEN.x + 380, 'dt_nan1', 1], [XOMDO.x + 200, 'dt_mui1', 1], [XOMDO.x - 520, 'thuyen_chai', 0], [6200, 'dt_nan0', 0], [8400, 'thuyen_mai', 1], [11400, 'dt_mui0', 1]])
      A(k, x, rz(x) + sr(-60, 120), { s: 0.9, flip: !!f, block: false, refl: true });

    // ---- Làng Đại Hữu ----
    const HOUSES = ['mai_tranh', 'nha_san', 'leu_tranh', 'mai_tranh', 'ml_nsan0', 'ml_nsan1', 'leu_go'];
    { let n = 0; for (let t = 0; t < 400 && n < 11; t++) { const a = sr(0, TAU), d = Math.sqrt(R()) * VIL.r, x = VIL.x + Math.cos(a) * d, z = VIL.z + Math.sin(a) * d * 0.8; if (!okSpot(x, z, 140) || hyp(x - VIL.x, z - VIL.z) < 160) continue; const it = A(pick(HOUSES), x, z, { s: sr(0.8, 0.92), flip: R() < 0.5 }); if (it) { mark(x, z, 300); n++;
      for (let k = 0; k < 3; k++) { const px = x + sr(-260, 260), pz = z + sr(120, 300); if (okSpot(px, pz, 80)) A(pick(['chum_nuoc', 'dong_rom', 'ro_tre', 'cui', 'thung_thoc', 'khung_cui', 'day_phoi', 'rao_tre']), px, pz, { flip: R() < 0.5 }); } } } }
    A('gieng_co', VIL.x + 40, VIL.z + 60, {}); A('da', VIL.x - 380, VIL.z - 380, { s: 1.05 });
    for (let k = 0; k < 18; k++) { const a = sr(0, TAU), d = VIL.r + sr(60, 380), x = VIL.x + Math.cos(a) * d, z = VIL.z + Math.sin(a) * d * 0.8; if (okSpot(x, z, 100)) A(pick(['tre1', 'tre3', 'tre5', 'chuoi1', 'dua1', 'v2_chuoi0', 'v2_tre0', 'cau' in SP.man ? 'cau' : 'tre2']), x, z, { s: sr(0.85, 1.05), flip: R() < 0.5 }); }

    // ---- Bãi Cờ Lau: lau bông trắng ven bãi, giữa bãi cỏ trống cho trẻ chăn trâu ----
    const LAU = ['dt_lauy0', 'dt_lauy1', 'dt_lauy2', 'dt_lauy3', 'lau1', 'lau2', 'v2_lau0', 'v2_lau1', 'v2_lau3'].filter(has);
    { let n = 0; for (let t = 0; t < 6000 && n < (low ? 160 : 300); t++) { const x = CO.x + sr(-CO.rx - 500, CO.rx + 500), z = CO.z + sr(-CO.rz - 400, CO.rz + 400); if (!inCo(x, z, 380) || inCo(x, z, -260) && R() < 0.85 || !okSpot(x, z, 70)) continue; A(pick(LAU), x, z, { block: false, s: sr(0.85, 1.25), flip: R() < 0.5 }); n++; } }
    for (const [dx, dz] of [[-700, -200], [650, -120], [-300, 380], [420, 420], [-900, 300], [880, 260]]) A('cho_co', CO.x + dx, CO.z + dz, { s: 1.0, flip: dx > 0 });

    // ---- Đồn Sứ Quân, Trại Cung Thủ (giặc loạn) ----
    for (const [P, list] of [[DONSQ, [[-380, -220, 'nt_dan1'], [360, -260, 'nt_dan2'], [0, 300, 'nt_thapcanh'], [-560, 260, 'leu_go']]], [TRAICUNG, [[-260, -160, 'nt_dan2'], [300, -40, 'leu_tranh'], [40, 260, 'nt_thapcanh']]]]) {
      for (const [dx, dz, k] of list) A(k, P.x + dx, P.z + dz, { s: 0.82, flip: dx > 0 });
      for (let a = 0; a < TAU; a += TAU / 16) { const x = P.x + Math.cos(a) * P.r * 0.95, z = P.z + Math.sin(a) * P.r * 0.7; if (pathD(x, z) > 110 && okSpot(x, z, 0)) A('rao_coc', x, z, { s: 0.85, flip: Math.cos(a) > 0 }); }
      for (let k = 0; k < 5; k++) { const x = P.x + sr(-P.r * 0.6, P.r * 0.6), z = P.z + sr(-P.r * 0.4, P.r * 0.5); if (okSpot(x, z, 60)) A(pick(['bd_chienky0', 'bd_coden', 'gia_vk', 'bep_lua', 'ml_vukhi2', 'cho_co']), x, z, { flip: R() < 0.5 }); }
    }

    // ---- Hang Thiên Thư: cửa hang tối dưới chân vách ----
    A('hl_hang', CAVE.x - 80, CAVE.z - 40, { s: 1.0, block: false });   // cửa hang (天师洞口, Võ Lâm 2)
    for (const [dx, dz, k] of [[-280, 40, 'hl_da6'], [260, 60, 'hl_da4'], [-420, 200, 'hl_reu0'], [380, 220, 'hl_da5']]) A(k, CAVE.x + dx, CAVE.z + dz, { s: 0.9, flip: dx > 0 });

    // ---- tháp đá (ảnh) rải trong thung: chân núi 3D, giữa ruộng, quanh đầm, rừng đá ----
    const NUI = ['hl_nui0', 'hl_nui1', 'hl_nui2', 'hl_nui4', 'hl_nui5', 'hl_nui6', 'hl_nui7', 'hl_nui3'];
    const DA = ['hl_da0', 'hl_da1', 'hl_da2', 'hl_da3', 'hl_da5', 'hl_reu0', 'hl_reu1', 'hl_reu2'];
    { let n = 0; for (let t = 0; t < 5000 && n < (low ? 40 : 70); t++) { const T = TOWERS[(R() * TOWERS.length) | 0]; if (T.gone) continue; const a = sr(0.2, Math.PI - 0.2), d = T[2] * sr(0.85, 1.15), x = T[0] + Math.cos(a) * d, z = T[1] + Math.sin(a) * d * 0.7;   // nửa phía nam chân núi (nhìn thấy)
      if (!PLAY(x, z) || !okSpot(x, z, 140)) continue; A(R() < 0.45 ? pick(NUI) : pick(DA), x, z, { s: sr(0.55, 0.95), flip: R() < 0.5 }); mark(x, z, 140); n++; } }
    for (const [x, z, k, s] of [[3900, 6600, 'hl_nui1', 0.85], [5400, 7650, 'hl_nui6', 0.9], [4950, 6250, 'hl_nui5', 0.85], [2050, 8650, 'hl_nui0', 0.75], [3550, 8300, 'hl_nui2', 0.85], [1350, 7200, 'hl_nui4', 0.95], [7650, 6600, 'hl_nui0', 0.8], [8100, 9900, 'hl_nui6', 0.85], [11550, 9500, 'hl_nui1', 0.85], [12400, 5800, 'hl_nui4', 0.85], [8250, 4700, 'hl_nui7', 0.85], [6900, 2950, 'hl_nui5', 0.8]])
      if (okSpot(x, z, 120)) { A(k, x, z, { s, flip: R() < 0.5 }); mark(x, z, 260); }
    { let n = 0; for (let t = 0; t < 3000 && n < (low ? 26 : 44); t++) { const x = RUNGDA.x + sr(-RUNGDA.rx, RUNGDA.rx), z = RUNGDA.z + sr(-RUNGDA.rz, RUNGDA.rz); if (!inRungda(x, z) || !okSpot(x, z, 130)) continue; A(R() < 0.5 ? pick(NUI) : pick(['v2_cay0', 'v2_cay1', 'xanh2', 'sw_cayto', 'v2_jn0', 'v2_jn1']), x, z, { s: sr(0.55, 0.9), flip: R() < 0.5 }); mark(x, z, 180); n++; } }
    { let n = 0; for (let t = 0; t < 3000 && n < (low ? 14 : 24); t++) { const a = sr(0, TAU), d = sr(0, NUIDONG.r), x = NUIDONG.x + Math.cos(a) * d, z = NUIDONG.z + Math.sin(a) * d * 0.8; if (!okSpot(x, z, 130)) continue; A(R() < 0.6 ? pick(NUI) : pick(DA), x, z, { s: sr(0.5, 0.85), flip: R() < 0.5 }); mark(x, z, 200); n++; } }
    // tháp đá giữa đầm, lau ven đầm, thuyền nan đưa khách
    for (const [dx, dz, k, s] of [[300, -420, 'hl_nui2', 0.75], [-380, 120, 'hl_nui7', 0.7], [620, 160, 'hl_nui5', 0.65]]) A(k, LAG.x + dx, LAG.z + dz, { s, flip: dx > 0, block: false, refl: true });
    for (const [dx, dz, k] of [[200, 520, 'dt_nan1'], [-150, -500, 'dt_mui1'], [760, -300, 'dt_nan2']]) A(k, LAG.x + dx, LAG.z + dz, { s: 0.85, flip: dx > 0, block: false, refl: true });
    { let n = 0; for (let t = 0; t < 4000 && n < (low ? 70 : 130); t++) { const x = sr(1000, 4800), z = sr(2900, 12000), d = waterD(x, z); if (d < 10 || d > 160 || !PLAY(x, z) || pathD(x, z) < 70 || onBridge(x, z, 80) || !free(x, z)) continue; A(pick(LAU.concat(['dt_lauv0', 'dt_lauv1', 'v2_lnuoc0', 'sen'].filter(has))), x, z, { block: false, s: sr(0.8, 1.15), flip: R() < 0.5 }); n++; } }
    { let n = 0; for (let t = 0; t < 4000 && n < (low ? 40 : 80); t++) { const x = sr(4500, 13300), z = rz(x) + hw(x) + sr(10, 180); if (!PLAY(x, z) || pathD(x, z) < 70 || !free(x, z) || hyp(x - CAMP.x, z - CAMP.z) < CAMP.r) continue; A(pick(LAU), x, z, { block: false, s: sr(0.85, 1.2), flip: R() < 0.5 }); n++; } }
    // sen, súng trong đầm
    for (let t = 0, n = 0; t < 600 && n < 22; t++) { const a = sr(0, TAU), d = sr(0.3, 0.9) * LAG.r, x = LAG.x + Math.cos(a) * d, z = LAG.z + Math.sin(a) * d; if (lagD(x, z) > -120) continue; A(pick(['sen', 'sung', 'dt_sen1', 'dt_sen2', 'v2_sen0', 'v2_sen1'].filter(has)), x, z, { block: false, s: sr(0.8, 1.1), flip: R() < 0.5 }); n++; }

    // ---- cây cối khắp thung ----
    const TREES = ['xanh1', 'xanh2', 'xanh3', 'bang', 'hoe', 'caynho', 'v2_cay0', 'v2_cay1', 'v2_cay2', 'sw_cayto', 'ml_du', 'ml_banglang'].filter(has);
    { let n = 0; for (let t = 0; t < 9000 && n < (low ? 110 : 190); t++) { const x = sr(800, 13200), z = sr(2800, 13000); if (!okSpot(x, z, 150) || lagD(x, z) < 320 || inCo(x, z, 300) || inField(x, z, 120) || inCity(x, z, -250) || hyp(x - CAMP.x, z - CAMP.z) < CAMP.r + 200 || hyp(x - DONSQ.x, z - DONSQ.z) < DONSQ.r) continue;
      const near = towerD(x, z) < 500 || !PLAY(x, z + 300); if (!near && R() < 0.55) continue; A(pick(TREES), x, z, { s: sr(0.85, 1.1), flip: R() < 0.5 }); mark(x, z, 120); n++; } }
    const BUSH = ['bui1', 'bui2', 'bui3', 'bui4', 'v2_bui0', 'v2_bui1', 'v2_bui2', 'v2_bv0', 'v2_bv2'].filter(has);
    const GRASS = ['co1', 'co2', 'co3', 'co4', 'v2_co0', 'v2_co1', 'v2_co2', 'sw_duongxi', 'hoacuc', 'ml_duongxi1', 'ml_covang', 'v2_hoa0', 'v2_hoa1'].filter(has);
    { let n = 0; for (let t = 0; t < 12000 && n < (low ? 180 : 340); t++) { const x = sr(800, 13200), z = sr(2700, 13000); if (!okSpot(x, z, 60) || inField(x, z, 20) || inCity(x, z, 200) && hyp(x - C.x, z - C.z) < 1200) continue; A(R() < 0.25 ? pick(BUSH) : pick(GRASS), x, z, { block: false, s: sr(0.75, 1.05), flip: R() < 0.5 }); n++; } }
    // vụn đá chân núi, mảng nền
    const D = (k, x, z, s) => A(k, x, z, { block: false, s: s || sr(0.8, 1.2), flip: R() < 0.5 });
    { let n = 0; for (let t = 0; t < 5000 && n < (low ? 50 : 90); t++) { const T = TOWERS[(R() * TOWERS.length) | 0]; if (T.gone) continue; const a = sr(0, Math.PI), d = T[2] + sr(20, 260), x = T[0] + Math.cos(a) * d, z = T[1] + Math.sin(a) * d * 0.8; if (!PLAY(x, z) || inWater(x, z, 30) || pathD(x, z) < 90) continue; D(pick(['hl_vun0', 'hl_vun1', 'hl_vun2', 'hl_vun3', 'dc_dasoi', 'dc_datda']), x, z); n++; } }
    for (const [ax0, az0, bx, bz] of segs) { const L = hyp(bx - ax0, bz - az0); if (L < 1) continue; const nx = -(bz - az0) / L, nz = (bx - ax0) / L;
      for (let t = 0; t < L; t += sr(520, 900)) { const sd = R() < 0.5 ? -1 : 1, off = sr(90, 140), x = ax0 + (bx - ax0) * t / L + nx * off * sd, z = az0 + (bz - az0) * t / L + nz * off * sd; if (PLAY(x, z) && !inWater(x, z, 40) && !inField(x, z, 20)) D(pick(['dc_ven', 'dc_soi2', 'dc_dasoi', 'dc_comanh']), x, z, sr(0.7, 1.0)); } }
    { const DG = ['dc_co', 'dc_coluc', 'dc_thamco', 'dc_coxanh', 'dc_cothua', 'dc_comanh', 'dc_colow', 'dc_v2_cb0', 'dc_v2_cb1', 'dc_v2_gx0'].filter(has); let n = 0;
      for (let t = 0; t < 6000 && n < (low ? 60 : 110); t++) { const x = sr(800, 13200), z = sr(2700, 13000); if (!PLAY(x, z) || inWater(x, z, 40) || inField(x, z, 20) || pathD(x, z) < 200 || inCity(x, z, -100)) continue; D(pick(DG), x, z); n++; } }

    // ---- cầu gỗ qua suối ----
    for (const b of BRIDGES) { const ca = Math.cos(b.a), sa = Math.sin(b.a); A('hl_cau', b.x, b.z, { block: false, s: 0.72, flip: ca * sa < 0 }); }   // cầu ván dây (浮桥, Võ Lâm 2)

    // ======================= 3D: NÚI, CỘT KINH, VẠC DẦU, CŨI HỔ =======================
    // núi đá vôi: cụm tháp đá vẽ (Võ Lâm 2) thay khối 3D — 2–4 ngọn mỗi núi, cao theo h của núi
    { const BIG = ['hl_nui0', 'hl_nui1', 'hl_nui2', 'hl_nui6'], MID = ['hl_nui4', 'hl_nui5', 'hl_nui6', 'hl_nui7', 'hl_nui2'], LOW = ['hl_nui3', 'hl_nui7', 'hl_nui4', 'hl_da0'];
      const RT = HK.seeded(7720), rr = (a, b) => a + RT() * (b - a), pk = L => L[(RT() * L.length) | 0];
      for (const T of TOWERS) { const [x, z, r, h] = T; if (T.gone) continue; WD.blockCircle(x, z, r * 0.9);
        const L = h > 1600 ? BIG : h > 800 ? MID : LOW, n = Math.max(1, Math.min(4, Math.round(r / 210)));
        for (let i = 0; i < n; i++) { const a = rr(0, TAU), d = i ? rr(0.25, 0.6) * r : rr(0, 0.15) * r, k = pk(L), e = SP.man[k]; if (!e) continue;
          const hh = h * (i ? rr(0.55, 0.85) : rr(0.9, 1.05)), sc = HK.clamp(hh / e.h, 0.35, 2.6);
          A(k, x + Math.cos(a) * d, z + Math.sin(a) * d * 0.6 - (i ? 0 : 0), { s: sc, flip: RT() < 0.5, block: false, tall: true }); }
        if (!low && hyp(x - W / 2, z - H / 2) < 8500) for (let i = 0; i < 2; i++) { const a = rr(Math.PI * 0.15, Math.PI * 0.85), d = r * rr(0.7, 1.0); A(pick(['bd_vet0', 'bui1', 'v2_bui0', 'hl_reu0', 'hl_da1'].filter(has)), x + Math.cos(a) * d, z + Math.sin(a) * d * 0.6, { block: false, s: rr(0.8, 1.1), tall: true }); } } }
    { const g = new THREE.Group(), stone = new THREE.MeshLambertMaterial({ color: 0xb8b2a2 });
      const base = new THREE.Mesh(new THREE.CylinderGeometry(70, 82, 40, 8), stone); base.position.y = 20; g.add(base);
      const lot = new THREE.Mesh(new THREE.CylinderGeometry(58, 46, 34, 8), stone); lot.position.y = 57; g.add(lot);
      const col = new THREE.Mesh(new THREE.CylinderGeometry(34, 36, 300, 8), new THREE.MeshLambertMaterial({ color: 0xc8c2b0 })); col.position.y = 224; g.add(col);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(50, 40, 26, 8), stone); cap.position.y = 387; g.add(cap);
      const top = new THREE.Mesh(new THREE.ConeGeometry(30, 50, 8), stone); top.position.y = 425; g.add(top);
      for (let k = 0; k < 8; k++) { const ln = new THREE.Mesh(new THREE.BoxGeometry(3, 240, 1), new THREE.MeshBasicMaterial({ color: 0x6a6456 })); const a = k / 8 * TAU + TAU / 16; ln.position.set(Math.cos(a) * 35, 224, Math.sin(a) * 35); ln.rotation.y = -a; g.add(ln); }
      g.position.set(KT.x, 0, KT.z); scene.add(g); WD.blockCircle(KT.x, KT.z, 90); }
    { const g = new THREE.Group(), bronze = new THREE.MeshLambertMaterial({ color: 0x6a5232 }), coal = new THREE.MeshBasicMaterial({ color: 0xff7a2a });
      const pot = new THREE.Mesh(new THREE.SphereGeometry(80, 18, 10, 0, TAU, Math.PI / 2, Math.PI / 2), bronze); pot.position.y = 110; g.add(pot);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(80, 7, 6, 20), bronze); rim.rotation.x = Math.PI / 2; rim.position.y = 110; g.add(rim);
      const oil = new THREE.Mesh(new THREE.CircleGeometry(76, 20), new THREE.MeshBasicMaterial({ color: 0x3a2a10 })); oil.rotation.x = -Math.PI / 2; oil.position.y = 104; g.add(oil);
      for (let k = 0; k < 3; k++) { const a = k / 3 * TAU, l = new THREE.Mesh(new THREE.CylinderGeometry(8, 10, 80, 6), bronze); l.position.set(Math.cos(a) * 52, 40, Math.sin(a) * 52); g.add(l); }
      const fire = new THREE.Mesh(new THREE.ConeGeometry(46, 40, 8), coal); fire.position.y = 22; g.add(fire);
      g.position.set(VAC.x, 0, VAC.z); scene.add(g); WD.blockCircle(VAC.x, VAC.z, 100); }
    { const g = new THREE.Group(), wood = new THREE.MeshLambertMaterial({ color: 0x5a3e24 }); const Lx = 240, Lz = 150, Hh = 170;
      for (const y of [6, Hh]) { const b = new THREE.Mesh(new THREE.BoxGeometry(Lx, 12, Lz), wood); b.position.y = y; g.add(b); }
      for (let u = -Lx / 2; u <= Lx / 2; u += 24) for (const sd of [-1, 1]) { const p = new THREE.Mesh(new THREE.BoxGeometry(5, Hh, 5), wood); p.position.set(u, Hh / 2, sd * Lz / 2); g.add(p); }
      for (let v = -Lz / 2; v <= Lz / 2; v += 24) for (const sd of [-1, 1]) { const p = new THREE.Mesh(new THREE.BoxGeometry(5, Hh, 5), wood); p.position.set(sd * Lx / 2, Hh / 2, v); g.add(p); }
      g.position.set(CUI.x, 0, CUI.z); scene.add(g); WD.blockRect ? WD.blockRect(CUI.x, CUI.z, Lx + 20, Lz + 20, 0) : WD.blockCircle(CUI.x, CUI.z, 130); }

    // ---- bóng soi dưới nước, dựng ảnh ----
    SP.refl = low ? null : { y: WATER_Y, glsl: KIT.WATER_GL, uniforms: { tWM: { value: maskB }, uWS: { value: 1 / W } }, near: (x, z) => inWater(x, z, 230) };


    // gợn ven bờ, ánh nước, cá, sương đầm (bộ Võ Lâm 2)
    if (ASP) {
      let nG = 0, nL = 0, nC = 0, nS = 0;
      for (let z = 1600; z < 12000; z += 150) for (let x = 300; x < 13800; x += 150) {
        const jx = x + sr(-50, 50), jz = z + sr(-50, 50), d = waterD(jx, jz); if (d > -50 || d < -1500) continue;
        if (d > -140 && R() < (low ? 0.08 : 0.14) && nG < 150) { let nx = 0, nz = 0; for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; if (waterD(jx + Math.cos(a) * 120, jz + Math.sin(a) * 120) > 0) { nx += Math.cos(a); nz += Math.sin(a); } } const L = hyp(nx, nz); if (L > 0.5) { ASP.add(Math.abs(nz / L) > 0.8 ? 'a_gon0' : Math.abs(nx / L) > 0.8 ? 'a_gon1' : 'a_gon2', jx, jz, { s: sr(0.8, 1.1), op: 0.7, flip: R() < 0.5 }); nG++; } continue; }
        const r = R();
        if (d < -200 && r < 0.03 && nL < 90) { ASP.add(R() < 0.5 ? 'a_lan0' : 'a_lan1', jx, jz, { s: sr(0.9, 1.3), op: 0.8, flip: R() < 0.5 }); nL++; }
        else if (d < -260 && r < 0.05 && nC < 18) { ASP.add('a_ca', jx, jz, { s: sr(0.8, 1.0), op: 0.7, flip: R() < 0.5 }); nC++; }
      }
      for (let i = 0; i < 400 && nS < (low ? 6 : 14); i++) { const x = sr(LAG.x - 1200, LAG.x + 1200), z = sr(LAG.z - 1000, LAG.z + 1100); if (waterD(x, z) > -150) continue; ASP.add('a_suong', x, z, { s: sr(1.8, 2.6), y: sr(20, 60), op: 0.4, drift: 140 }); nS++; }
      for (let i = 0; i < 6; i++) ASP.add('a_buom', CO.x + sr(-900, 900), CO.z + sr(-500, 500), { s: sr(0.8, 1.0) });
      for (const [x, z] of [[CAMP.x - 120, CAMP.z + 380], [DONSQ.x + 80, DONSQ.z + 60], [TRAICUNG.x - 40, TRAICUNG.z + 80], [XOMDO.x + 60, XOMDO.z + 200]]) ASP.add('a_lua', x, z, { s: 1.0 });
      ASP.build(scene, low);
      WD.asp = { nG, nL, nC, nS };
    }

    // ---- người làm việc (ảnh nhiều khung) ----
    const spot = (x, z, rad) => { for (let t = 0; t < 40; t++) { const a = R() * TAU, d = t ? R() * rad : 0, px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d; if (okSpot(px, pz, 60)) return [px, pz]; } return null; };
    const KD = 1.4;   // tờ ảnh động của Dạ Trạch nhận toạ độ đv thiết kế (× 1.4)
    { let n = 0; for (let t = 0; t < 4000 && n < 5; t++) { const x = sr(1300, 4700), z = sr(3300, 11600), d = waterD(x, z); if (d > -55 || d < -150 || pathD(x, z) < 220 || onBridge(x, z, 200)) continue; KIT.bill(scene, 'buffalo', x / KD, z / KD); n++; } }   // trâu ngâm mình dưới suối, đầm
    { const p = spot(XOMDO.x - 60, rz(XOMDO.x) + hw(XOMDO.x) + 60, 80); if (p) KIT.bill(scene, 'washer', p[0] / KD, p[1] / KD); }
    { const p = spot(CAMP.x - 200, CAMP.z + 420, 80); if (p) KIT.bill(scene, 'cook', p[0] / KD, p[1] / KD); }
    { const p = spot(VIL.x + 160, VIL.z + 220, 120); if (p) KIT.bill(scene, 'pounder', p[0] / KD, p[1] / KD); }

    // ---- đuốc, đèn đêm ----
    LIFE = { torch: null, t: 0 }; WD.life = LIFE;
    { const cp = Math.cos(SP.pitch), spi = Math.sin(SP.pitch), P3 = [], SZ = [], PH = [], R8 = HK.seeded(6801);
      const LAMP = { den_long: 0.8, den_da: 0.78, hl_den1: 0.72, den_tranh: 0.86 };
      for (const it of ITEMS) { const f = LAMP[it.key]; if (!f) continue; const Hh = it.e.h * it.s * (f - it.e.ay); P3.push(it.x, Hh * cp + 4, it.z - Hh * spi); SZ.push(150); PH.push(R8()); }
      for (const [x, z] of [[GATE_OUT.x - 140, GATE_OUT.z - 60], [GATE_OUT.x + 160, GATE_OUT.z - 120], [CAMP.x - 300, CAMP.z + 500], [CAMP.x + 320, CAMP.z + 520], [VAC.x, VAC.z]]) { const Hh = 128; P3.push(x, Hh * cp + 4, z - Hh * spi); SZ.push(170); PH.push(R8()); }
      const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(P3, 3)); gg.setAttribute('aS', new THREE.Float32BufferAttribute(SZ, 1)); gg.setAttribute('aP', new THREE.Float32BufferAttribute(PH, 1));
      const tm = new THREE.ShaderMaterial({ uniforms: { uT: U.uT, uN: { value: 0 }, uScale: { value: 500 }, map: { value: HK.art.glow() } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
        vertexShader: 'attribute float aS, aP; uniform float uT, uN, uScale; varying float vF; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); float f = 0.8 + 0.12 * sin(uT * 0.011 + aP * 6.3) + 0.08 * sin(uT * 0.033 + aP * 17.0); vF = f * uN; gl_PointSize = uN < 0.01 ? 0.0 : aS * f * uScale / -mv.z; gl_Position = projectionMatrix * mv; }',
        fragmentShader: 'uniform sampler2D map; varying float vF; void main(){ vec4 c = texture2D(map, gl_PointCoord); float k = c.a * vF; if (k < 0.004) discard; vec3 col = mix(vec3(1.0, 0.42, 0.1), vec3(1.0, 0.86, 0.55), c.a * c.a); gl_FragColor = vec4(col * k, 1.0); }' });
      const pts = new THREE.Points(gg, tm); pts.frustumCulled = false; pts.renderOrder = 6; scene.add(pts); LIFE.torch = tm; LIFE.nTorch = SZ.length; }

    // ======================= VÙNG QUÁI =======================
    const S = () => HK.game && HK.game.dbg ? HK.game.dbg.save() : null;
    const qAt = (id, st) => { const s = S(); if (!s || !s.q) return false; const i = HK.QUESTS.findIndex(q => q.id === id); return i >= 0 && s.q.i === i && (!st || s.q.st === st); };
    const circ = (P, r) => (x, z) => hyp(x - P.x, (z - P.z) * 1.25) < r;
    const REG = [
      { id: 'donsq', name: 'Đồn Sứ Quân', test: (x, z) => circ(DONSQ, DONSQ.r)(x, z) && pathD(x, z) > 50, circle: [DONSQ.x, DONSQ.z, DONSQ.r * 0.85], count: 14, mobs: [['loanbinh', 6], ['giaoloan', 3]], lv: [46, 48] },
      { id: 'traicung', name: 'Trại Cung Thủ', test: (x, z) => circ(TRAICUNG, TRAICUNG.r)(x, z) && !inWater(x, z, 40), circle: [TRAICUNG.x, TRAICUNG.z, TRAICUNG.r * 0.85], count: 12, mobs: [['cungloan', 5], ['loanbinh', 2]], lv: [48, 50] },
      { id: 'rungda', name: 'Rừng Đá Vôi', test: (x, z) => inRungda(x, z) && pathD(x, z) > 80, circle: [RUNGDA.x, RUNGDA.z, RUNGDA.rx * 0.8], count: 16, mobs: [['baonui', 4], ['voocnui', 5]], lv: [47, 50] },
      { id: 'nuidong', name: 'Thung Đá Đông', test: (x, z) => hyp(x - NUIDONG.x, (z - NUIDONG.z) * 1.2) < NUIDONG.r && pathD(x, z) > 60, circle: [NUIDONG.x, NUIDONG.z, NUIDONG.r * 0.85], count: 14, mobs: [['voocnui', 4], ['ranhang', 4]], lv: [50, 53] },
      { id: 'bodam', name: 'Bờ Đầm Tràng An', test: (x, z) => { const d = lagD(x, z); return d > 40 && d < 520 && z > LAG.z && pathD(x, z) > 50; }, circle: [LAG.x + 300, LAG.z + LAG.r + 200, 600], count: 12, mobs: [['hvthuyhon', 5], ['ranhang', 2]], lv: [51, 53] },
      { id: 'hangthu', name: 'Hang Thiên Thư', test: (x, z) => hyp(x - CAVE.x, z - CAVE.z - 200) < 230, circle: [CAVE.x, CAVE.z + 200, 160], count: 1, mobs: [['hvsutuong', 1]], lv: [55, 55], active: () => qAt('q62', 'go') },
      { id: 'cuathanh', name: 'Trước Cổng Thành', test: (x, z) => hyp(x - GATE_OUT.x - 200, z - GATE_OUT.z - 260) < 520 && !inCity(x, z, -60), circle: [GATE_OUT.x - 200, GATE_OUT.z + 260, 440], count: 10, mobs: [['loantuong', 1], ['loanbinh', 3]], lv: [53, 54], active: () => qAt('q64', 'go') }
    ];
    WD.regions = REG.map(r => Object.assign({}, r));

    // ======================= NGƯỜI =======================
    const passed = id => { const s = S(); if (!s || !s.q) return false; const i = HK.QUESTS.findIndex(q => q.id === id); return i >= 0 && i < s.q.i; };
    WD.npcs = [
      { id: 'laidohl', name: 'Bà Lái Đò Hoàng Long', x: BEN.x - 260, z: BEN.z + 80, face: 0.5, body: 'glb/bacu~h40', q: 1 },
      { id: 'thuyenvebd', name: 'Thuyền Xuôi Biển', x: BEN.x + 300, z: BEN.z - 40, face: -0.6, body: 'glb/onglai~h300',
        travel: { map: 'bachdang', entry: 'ben', ask: 'Theo sương mù về cửa sông Bạch Đằng?', sub: 'Thuyền xuôi sông Hoàng Long ra biển. Sương mù dày đặc, mặt trống rung lên; khi sương tan, đã về bến xóm chài Bạch Đằng.', yes: 'Lên thuyền',
          lines: [['Thuyền Xuôi Biển', 'Mặt trống còn sáng thì sương còn dẫn đường.']] } },
      { id: 'mucdong6', name: 'Cậu Bé Chăn Trâu', x: CO.x - 820, z: CO.z - 300, face: 0.6, body: 'glb/onglai~h130', q: 1 },
      { id: 'dinhvuong', name: 'Đinh Vương', x: CO.x + 120, z: CO.z - 80, face: 0.3, body: 'glb/tuongngua~h20', q: 1 },
      { id: 'dinhvuong2', name: 'Đinh Vương', x: C.x + 60, z: C.z + 560, face: 0, body: 'glb/tuongngua~h20', q: 1 },
      { id: 'letuong', name: 'Thập Đạo Tướng Quân', x: CAMP.x + 125, z: CAMP.z + 345, face: 0, body: 'glb/lactuong~h200', q: 1 },
      { id: 'suco', name: 'Sư Cụ Chùa Nhất Trụ', x: CHUA.x - 260, z: CHUA.z + 1180, face: 0.2, body: 'glb/thaycung~h40', q: 1 },
      { id: 'lanonghl', name: 'Lão Nông Đại Hữu', x: VIL.x + 320, z: VIL.z + 420, face: 0.4, body: 'glb/laonong~h120' },
      { id: 'thaylanghl', name: 'Thầy Lang Núi Đá', x: 5950, z: 9900, face: 0.6, body: 'glb/cugia~h120' },
      { id: 'cohaiche', name: 'Cô Hái Rau Sắng', x: XOMDO.x + 380, z: XOMDO.z + 520, face: -0.4, body: 'glb/gainon~h80' },
      { id: 'linhcong', name: 'Lính Canh Cổng Thành', x: GATE_OUT.x + 120, z: GATE_OUT.z + 60, face: -0.5, body: 'glb/linhgac~h200' },
      { id: 'thoxay', name: 'Thợ Xây Thành', x: GATE_OUT.x + 0.775 * 520, z: GATE_OUT.z + 0.632 * 520, face: -0.6, body: 'glb/thoren~h120' },
      { id: 'bahanghl', name: 'Bà Hàng Bánh Đa', x: SPAWN.x + 360, z: SPAWN.z + 260, face: -0.4, body: 'glb/banuoc~h40' }
    ];
    WD.folk = [
      { body: 'glb/onglai~h130', x: CO.x - 600, z: CO.z + 120, face: 0.8 }, { body: 'glb/onglai~h300', x: CO.x - 420, z: CO.z + 260, face: 1.2 },
      { body: 'glb/onglai~h170', x: CO.x + 560, z: CO.z + 80, face: -1.0 }, { body: 'glb/onglai~h40', x: CO.x + 720, z: CO.z + 300, face: -1.6 },
      { body: 'glb/mucdong', x: CO.x - 1000, z: CO.z + 380, face: 0.4 },
      { body: 'glb/linhgac~h200', x: GATE_IN.x - 140, z: GATE_IN.z + 40, face: 0.6 }, { body: 'glb/vebinh~h20', x: C.x - 260, z: C.z + 620, face: 0 }, { body: 'glb/vebinh~h20', x: C.x + 260, z: C.z + 620, face: 0 },
      { body: 'glb/nubinh~h200', x: C.x - 460, z: C.z - 300, face: 0.2 }, { body: 'glb/quanvan~h30', x: C.x + 820, z: C.z + 260, face: -0.6 },
      { body: 'glb/xathu~h200', x: CAMP.x - 420, z: CAMP.z + 540, face: 0.3 }, { body: 'glb/vosinh~h20', x: CAMP.x + 380, z: CAMP.z + 620, face: -0.5 }, { body: 'glb/vebinh~h200', x: CAMP.x + 120, z: CAMP.z + 760, face: 0 },
      { body: 'glb/thaycung~h120', x: CHUA.x + 260, z: CHUA.z + 760, face: -0.3 },
      { body: 'glb/gaisen~h40', x: XOMDO.x - 200, z: XOMDO.z + 260, face: 0.5 }, { body: 'glb/onglai', x: XOMDO.x + 120, z: XOMDO.z - 60, face: -0.8 },
      { body: 'glb/nongphu~h120', x: FIELDS[0].x1 - 200, z: FIELDS[0].z0 - 120, face: 0.3 }, { body: 'glb/gainon~h200', x: VIL.x - 200, z: VIL.z + 200, face: 0.6 }, { body: 'glb/ganhhang~h40', x: 3200, z: 3600, face: -0.7 },
      { body: 'glb/nongphu~h200', x: FIELDS[1].x0 + 300, z: FIELDS[1].z0 - 140, face: 0.2 }
    ];
    WD.objs = [
      { id: 'longsang', name: 'Long Sàng Đá', x: THRONE.x, z: THRONE.z, h: 200 },
      { id: 'trangthu1', name: 'Trang Sách Cháy Dở', x: PAGE.x, z: PAGE.z, h: 120 },
      { id: 'kinhtrang', name: 'Cột Kinh Đá', x: KT.x, z: KT.z + 70, h: 430 },
      { id: 'vacdau', name: 'Vạc Dầu Trước Sân', x: VAC.x, z: VAC.z + 40, h: 180 },
      { id: 'cuiho', name: 'Cũi Hổ', x: CUI.x, z: CUI.z + 40, h: 200 }
    ];
    // ======================= LẤP CHỖ TRỐNG: XÓM NHÀ, VƯỜN RAU, VƯỜN CÂY, LÙM TRE =======================
    { const RF = HK.seeded(5150), rf = (a, b) => a + RF() * (b - a), pf = L => { L = L.filter(has); return L[(RF() * L.length) | 0]; };
      const S = 520, n = Math.ceil(W / S), occ = new Uint16Array(n * n);
      for (const it of SP.items) { if (!it.e || it.e.k === 'grass' || it.e.k === 'flat') continue; const i = Math.floor(it.x / S), j = Math.floor(it.z / S); if (i >= 0 && j >= 0 && i < n && j < n) occ[j * n + i]++; }
      const inField = (x, z, p) => FIELDS.some(f => x > f.x0 - p && x < f.x1 + p && z > f.z0 - p && z < f.z1 + p);
      const PLACES = [BEN, SPAWN, XOMDO, VIL, CAMP, CHUA, CO, DONSQ, TRAICUNG, CAVE, PAGE, KT, LAG];
      const NP = WD.npcs.concat(WD.objs); for (const p of NP) KEYP.push([p.x, p.z]);
      const farPl = (x, z, d) => PLACES.every(p => hyp(p.x - x, p.z - z) > d) && NP.every(p => hyp(p.x - x, p.z - z) > 360);
      const HOUSE = ['mai_tranh', 'leu_tranh', 'nha_tu_nho', 'nha_san', 'nha_chu_L', 'nha_tu', 'kho_lua', 'mai_tranh', 'leu_tranh'];
      const FRUIT = ['chuoi1', 'chuoi2', 'sw_chuoi', 'sw_chuoi2', 'dua1', 'dua2', 'sw_cau', 'caynho', 'xanh3', 'sw_cay4'];
      const BIGT = ['xanh1', 'xanh2', 'gao', 'da', 'hoe', 'sw_cayto', 'lieu', 'bang'];
      const BAMB = ['tre1', 'tre3', 'tre4', 'tre5'], BUSH = ['bui1', 'hoagiay', 'bui_hoatrang', 'bui3', 'sw_duongxi', 'co1'];
      const tree = (k, x, z, rd) => { if (!k || !okSpot(x, z, rd || 130)) return false; if (!A(k, x, z, { flip: RF() < 0.5, s: rf(0.85, 1.1) })) return false; mark(x, z, 120); return true; };
      // vườn rau: nền đất, luống cải xen ngô, hàng rào tre phía trước
      const garden = (x, z) => {
        if (!okSpot(x, z, 220) || inField(x, z, 160) || gateCorr(x, z)) return false;
        A('dc_dat', x, z, { block: false, s: rf(1.0, 1.2) }); const L = RF() < 0.6 ? ['cai'] : ['cai', 'cai', 'ngo'];
        for (let r = -2; r <= 2; r++) for (let c = -3; c <= 3; c++) { const px = x + c * 58 + r * 18, pz = z + r * 66; if (hyp((px - x) / 1.15, pz - z) > 175) continue; A(pf(L), px + rf(-10, 10), pz + rf(-10, 10), { block: false, s: rf(0.95, 1.15), flip: RF() < 0.5 }); }
        for (let c = -2; c <= 2; c++) A(pf(['rao_tre', 'rao_tre', 'rao_go']), x + c * 100, z + 220 - Math.abs(c) * 14, { block: false, s: 0.85, flip: c < 0 });
        mark(x, z, 250); return true;
      };
      // xóm nhà: một nếp nhà, vườn rau một bên, giếng / chum / đống rơm trước sân, chuối cau tre sau nhà
      const hamlet = (x, z) => {
        const hk = pf(HOUSE); if (!hk || !okSpot(x, z, 330) || inField(x, z, 260) || hides(hk, x, z, 1)) return false;
        if (!A(hk, x, z, { flip: RF() < 0.5 })) return false; mark(x, z, 380);
        const sd = RF() < 0.5 ? -1 : 1; garden(x + sd * rf(400, 480), z + rf(140, 260));
        for (const k of [pf(['gieng_co', 'chum_nuoc', 'dong_rom', 'day_phoi', 'gian_bau', 'chong_rom']), pf(['chum_nuoc', 'dong_rom', 'xe_day', 'hl_rom0', 'hl_rom1'])]) { const dx = -sd * rf(120, 320), dz = rf(200, 300); if (okSpot(x + dx, z + dz, 110)) { A(k, x + dx, z + dz, { block: false, flip: RF() < 0.5 }); mark(x + dx, z + dz, 90); } }
        for (let i = 0; i < 5; i++) { const a = rf(Math.PI * 0.95, Math.PI * 2.05), d = rf(340, 560); tree(pf(i === 0 ? BAMB : i < 3 ? FRUIT : BIGT), x + Math.cos(a) * d, z + Math.sin(a) * d * 0.8); }
        for (let i = 0; i < 3; i++) { const bx = x + rf(-420, 420), bz = z + rf(180, 380); if (okSpot(bx, bz, 90)) A(pf(BUSH), bx, bz, { block: false, flip: RF() < 0.5 }); }
        return true;
      };
      // vườn cây ăn quả (chuối, dừa, cau) xếp hàng
      const orchard = (x, z) => { const L = [pf(FRUIT), pf(FRUIT)]; let k = 0; for (let r = -1; r <= 1; r++) for (let c = -1; c <= 1; c++) if (RF() < 0.85 && tree(L[(r + c + 2) % 2], x + c * 240 + r * 70, z + r * 210 + rf(-20, 20), 120)) k++; if (k) for (let i = 0; i < 3; i++) { const bx = x + rf(-300, 300), bz = z + rf(-200, 260); if (okSpot(bx, bz, 80)) A(pf(['co1', 'co2', 'hoacuc', 'sw_hoa', 'hoatrang']), bx, bz, { block: false }); } return k > 0; };
      // lùm cây / bụi tre
      const grove = (x, z) => { let k = 0; const big = RF() < 0.5; for (let i = 0; i < 6; i++) { const a = rf(0, TAU), d = i ? rf(150, 380) : 0; if (tree(pf(i === 0 && big ? BIGT : RF() < 0.4 ? BAMB : RF() < 0.5 ? BIGT : FRUIT), x + Math.cos(a) * d, z + Math.sin(a) * d * 0.8, 120)) k++; } for (let i = 0; i < 4; i++) { const bx = x + rf(-380, 380), bz = z + rf(-260, 300); if (okSpot(bx, bz, 80)) A(pf(BUSH), bx, bz, { block: false, flip: RF() < 0.5 }); } return k > 0; };
      // trước cổng thành: hai xóm nhỏ hai bên đường vào cổng, quán nước ven đường (hành lang trước cổng để trống)
      { let g = 0; for (let t = 0; t < 60 && g < 4; t++) { const sd = t % 2 ? 1 : -1, x = GATE.x + sd * rf(700, 1250), z = GATE.z + rf(350, 1700); if (!PLAY(x, z) || inCity(x, z, -300) || NP.some(p => hyp(p.x - x, p.z - z) < 380)) continue; if (g < 2 ? hamlet(x, z) : garden(x, z)) g++; }
        for (let t = 0; t < 40; t++) { const sd = t % 2 ? 1 : -1, x = GATE.x + sd * rf(560, 660), z = GATE.z + rf(500, 1500), k = pf(['cho_chum', 'cho_lan', 'cho_co', 'cho_den', 'chum_nuoc', 'thung_thoc']); if (k && okSpot(x, z, 140) && !gateCorr(x, z)) { A(k, x, z, { block: false, flip: sd > 0 }); mark(x, z, 120); } } }
      const cells = []; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { let sN = 0; for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { const a = i + di, b = j + dj; if (a >= 0 && b >= 0 && a < n && b < n) sN += occ[b * n + a]; } if (occ[j * n + i] <= 1 && sN <= 7) cells.push([i, j]); }
      for (let i = cells.length - 1; i > 0; i--) { const j = (RF() * (i + 1)) | 0; [cells[i], cells[j]] = [cells[j], cells[i]]; }
      let nh = 0, nf = 0; const MAXH = low ? 14 : 26, MAXF = low ? 40 : 70;
      for (const [i, j] of cells) { if (nf >= MAXF) break; const x = (i + rf(0.3, 0.7)) * S, z = (j + rf(0.3, 0.7)) * S;
        if (!PLAY(x, z) || inCity(x, z, -380) || inWater(x, z, 170) || inField(x, z, 120) || towerD(x, z) < 220 || !farPl(x, z, 650) || gateCorr(x, z)) continue;
        const pd = pathD(x, z);
        if (pd > 340 && pd < 1200 && nh < MAXH && RF() < 0.6 && hamlet(x, z)) { nh++; nf++; continue; }
        if (RF() < 0.3 ? orchard(x, z) : grove(x, z)) nf++; }
      HK.HL_FILL = { hamlets: nh, spots: nf };
    }
    SP.build(scene, { low });
    // Long Sàng: phiến đá chạm rồng (3D) trước chính điện
    { const g = new THREE.Group(), st = new THREE.MeshLambertMaterial({ color: 0xa8a090 });
      const b = new THREE.Mesh(new THREE.BoxGeometry(260, 34, 150), st); b.position.y = 17; g.add(b);
      const t = new THREE.Mesh(new THREE.BoxGeometry(240, 18, 130), new THREE.MeshLambertMaterial({ color: 0xc0b8a4 })); t.position.y = 43; g.add(t);
      for (const sx of [-1, 1]) { const d = new THREE.Mesh(new THREE.CylinderGeometry(14, 18, 70, 8), st); d.position.set(sx * 110, 70, -50); g.add(d); const hd = new THREE.Mesh(new THREE.SphereGeometry(20, 8, 6), st); hd.position.set(sx * 110, 112, -50); g.add(hd); }
      g.position.set(THRONE.x, 0, THRONE.z - 40); scene.add(g); WD.blockCircle(THRONE.x, THRONE.z - 40, 110); }

    SPARK = sparkle(scene, [PAGE]);
    WD.spawn = SPAWN; WD.entries = { ben: { x: SPAWN.x, z: SPAWN.z }, thanh: { x: GATE_IN.x + 100, z: GATE_IN.z - 160 }, thanglong: { x: C.x + 200, z: C.z + 900 } };
    WD.zones = ZONES;
    WD.dbg = Object.assign(WD.dbg || {}, { hoalu: true, items: ITEMS.length, towers: TOWERS.length, inWater, pathD, waterD,
      roads: ROADS, lanes: LANES, river: { rz, hw }, P: { BEN, SPAWN, CO, VIL, CAMP, CHUA, KT, C, GATE, GATE_OUT, GATE_IN, HALL, THRONE, DONSQ, TRAICUNG, RUNGDA, NUIDONG, CAVE, PAGE, LAG, XOMDO } });
    WD.mini = miniMap(ITEMS);
    MQ = { t: 0 };
    WD.buildMs = Math.round(performance.now() - T0);
  }

  // ======================= BẢN ĐỒ NHỎ =======================
  function miniMap(ITEMS) {
    const S = 420, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), k = S / W, img = g.createImageData(S, S);
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
      const x = (i + 0.5) / k, z = (j + 0.5) / k, p = (j * S + i) * 4; let r = 92, gg = 130, b = 66;
      if (inCo(x, z)) { r = 150; gg = 160; b = 98; }
      if (inField(x, z)) { r = 120; gg = 160; b = 80; }
      if (inRungda(x, z)) { r = 70; gg = 104; b = 56; }
      if (inCity(x, z)) { r = 156; gg = 136; b = 98; }
      if (roadD(x, z) < 70 || laneD(x, z) < 45) { r = 176; gg = 150; b = 104; }
      if (!PLAY(x, z)) { r = 74; gg = 92; b = 70; }
      const td = towerD(x, z); if (td < 0) { r = 150; gg = 150; b = 136; }
      if (waterD(x, z) < 0) { r = 70; gg = 118; b = 112; }
      img.data[p] = r; img.data[p + 1] = gg; img.data[p + 2] = b; img.data[p + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    g.fillStyle = 'rgba(120,64,34,.95)';
    for (const it of ITEMS) if (it.e.k === 'build' && it.e.fp) { const Pf = HK.SP.foot(it.key, it.x, it.z, it.s, it.flip, 0.8); g.beginPath(); Pf.forEach(([x, z], i) => i ? g.lineTo(x * k, z * k) : g.moveTo(x * k, z * k)); g.closePath(); g.fill(); }
    g.strokeStyle = '#d8b878'; g.lineWidth = 2; g.beginPath(); [[-CL, -CL], [CL, -CL], [CL, CL], [-CL, CL]].forEach(([s, t], i) => { const P = cityP(s, t); i ? g.lineTo(P.x * k, P.z * k) : g.moveTo(P.x * k, P.z * k); }); g.closePath(); g.stroke();
    g.fillStyle = '#d9a441'; for (const P of [THRONE, KT, CAVE]) { g.beginPath(); g.arc(P.x * k, P.z * k, 4, 0, TAU); g.fill(); }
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
  function update(dt) {
    U.uT.value = HK.now; if (KIT.U) KIT.U.uT.value = HK.now; KIT.billsUpdate(dt); HK.SP.update();
    const G = HK.game; if (G && G.started && MQ) mqStep(dt);
    if (SPARK) { const Rr = HK.R; SPARK.uniforms.uScale.value = Rr.renderer.domElement.height * 0.5 * Rr.camera.projectionMatrix.elements[5]; }
    if (LIFE && LIFE.torch) { const Rr = HK.R, el = Rr.renderer.domElement; LIFE.torch.uniforms.uN.value = HK.smooth(0.12, 0.55, Rr.night || 0); LIFE.torch.uniforms.uScale.value = el.height * 0.5 * Rr.camera.projectionMatrix.elements[5]; }
  }

  // ---- điểm hái lượm cho nhiệm vụ phụ (đv thế giới) ----
  const S0 = {
    lau: [[-700, -380], [-200, -620], [500, -560], [980, -240], [1100, 340], [-1050, 360], [300, 640], [-500, 600]].map(([dx, dz]) => [CO.x + dx, CO.z + dz]),
    sang: [[TOWERS.length && 0, 0]].length ? [[1250, 4700], [1500, 5150], [2900, 4400], [7200, 4850], [7700, 6000], [8000, 5700]] : [],
    thuoc: [[5700, 10500], [6100, 12000], [7300, 10600], [7500, 11850], [5900, 11250]],
    baovua: [RUNGDA.x + 1000, RUNGDA.z - 150],
    ca: [[LAG.x + 1050, LAG.z - 350], [LAG.x + 900, LAG.z + 500], [LAG.x + 300, LAG.z + 1150], [LAG.x - 500, LAG.z + 1050], [3400, 9300]]
  };
  HK.HL = { atlas: hlAtlas, W, H, P: { BEN, SPAWN, CO, VIL, CAMP, CHUA, C, GATE_OUT, CAVE, LAG, PAGE, RUNGDA, NUIDONG }, S: S0, inWater, pathD, towerD, PLAY, inCity, cityST, cityP, waterD, TOWERS, ROADS, LANES, WALLS, FIELDS, HL_SPR };
  HK.MAPS.hoalu = { id: 'hoalu', name: 'Kinh Đô Hoa Lư', chapter: 'Chương 6', sub: 'Đất Hoa Lư · Mười hai sứ quân', welcome: 'Kinh Đô Hoa Lư', music: 'den',
    W, H, height: () => 0, build, get tex() { return KIT ? KIT.TEX.slice() : []; },
    mobs: [], preload: ['glb/bacu', 'glb/onglai'], reviveText: 'Trọng thương! Dân làng Đại Hữu cõng bạn về bến sông…', update };
})(window.HK);

// ===== Nội dung chương 6 (gộp từ data/hoalu_content.js) =====
/* =====================================================================
   hoalu_content.js — NỘI DUNG CHƯƠNG 6: KINH ĐÔ HOA LƯ (944–968) — mở đầu Phần Hai · Thiên Thư
   Ngô Vương mất (944), đất nước rối ren, mười hai sứ quân cát cứ đánh nhau. Người con đất Hoa Lư thuở nhỏ chăn trâu,
   lấy bông lau làm cờ tập trận; lớn lên dựng quân, dẹp yên các sứ quân, được tôn là Vạn Thắng Vương.
   Năm 968 lên ngôi Hoàng đế, đặt quốc hiệu Đại Cồ Việt, đóng đô ở Hoa Lư.
   Phản diện: Hắc Vân Hội (hư cấu) xúi các sứ quân đánh nhau để lùng đốt các trang Thiên Thư.
   Danh xưng (data/ten_nv.js): Đinh Vương, Thập Đạo Tướng Quân, Nam Việt Vương, Trần Sứ Quân. Không ghi tên thật.
   Nối sau q53 (chương 5). Xong q65 → mở bảng chọn phe Đông Đoài (HK.DD.CFG.unlockQ = 'q65').
   ===================================================================== */
(function (HK) {
  'use strict';
  const SV = t => ['Sử Việt', t];
  // ---- quái chương 6 ----
  HK.MOBDEF = Object.assign(HK.MOBDEF || {}, {
    loanbinh: { name: 'Loạn Binh Sứ Quân', model: 'mob/linhdao@a09070', sc: 62, hp: 2.0, atk: 1.65, reach: 138, speed: 0.11, rad: 40, aggro: 400 },
    giaoloan: { name: 'Giáo Binh Sứ Quân', model: 'mob/linhthuong@a09880', sc: 61, hp: 2.3, atk: 1.7, reach: 150, speed: 0.105, rad: 42, aggro: 380 },
    cungloan: { name: 'Cung Thủ Sứ Quân', model: 'mob/giaccung@a09070', sc: 66, hp: 1.6, atk: 1.85, reach: 158, speed: 0.12, rad: 36, aggro: 440 },
    baonui: { name: 'Báo Núi Đá', model: 'q008@c8a878', sc: 62, hp: 2.2, atk: 1.7, reach: 138, speed: 0.12, rad: 56, aggro: 360 },
    voocnui: { name: 'Voọc Núi Đá', model: 'mob/khi@3a3632', sc: 66, hp: 1.6, atk: 1.55, reach: 115, speed: 0.13, rad: 38, aggro: 380 },
    ranhang: { name: 'Rắn Hang Đá', model: 'mob/hmang@8a8058', sc: 60, hp: 1.8, atk: 1.75, reach: 135, speed: 0.1, rad: 44, aggro: 340 },
    hvthuyhon: { name: 'Hắc Vân Thủy Hồn', model: 'mob/amhon@90b8c8g75', sc: 59, hp: 2.1, atk: 1.8, reach: 145, speed: 0.11, rad: 40, aggro: 420 },
    hvsutuong: { name: 'Hắc Vân Sứ Tướng', model: 'mob/ng_dodoc@4a3a5a', sc: 70, hp: 20, atk: 2.5, reach: 162, speed: 0.1, rad: 50, elite: true, aggro: 560, respawn: 45000,
      skill: { name: 'Lửa Đốt Sách', r: 360, warn: 1200, cd: 5400, k: 2.9, kind: 'demonfire', color: 0xff7a30, color2: 0x300a00 } },
    loantuong: { name: 'Tướng Loạn Quân', model: 'mob/ng_haichu@8a6a48', sc: 70, hp: 17, atk: 2.4, reach: 160, speed: 0.1, rad: 48, elite: true, aggro: 600, respawn: 40000,
      skill: { name: 'Phá Thành Thương', r: 330, warn: 1250, cd: 5800, k: 2.7, kind: 'arcane', color: 0xd8a040, color2: 0x201000 } },
    baovua: { name: 'Báo Vua Núi Đá', model: 'q008@e0c070', sc: 74, hp: 11, atk: 2.1, reach: 150, speed: 0.12, rad: 60, elite: true, aggro: 460, lazy: true,
      skill: { name: 'Vồ Mồi', r: 260, warn: 1150, cd: 6000, k: 2.4, kind: 'arcane', color: 0xffd080, color2: 0x201000 } }
  });

  // ---- chương 5 khép lại: báo mở chương 6 ----
  const q53 = HK.QUESTS.find(q => q.id === 'q53');
  if (q53) {
    q53.banner = ['Phần Một · Trống Đồng — hoàn thành', 'Đã ghép trọn Trống Đồng Lạc Hồng · Chương 6: Kinh Đô Hoa Lư đã mở'];
    q53.after = ['Phần Hai · Thiên Thư', 'Chương 6: Kinh Đô Hoa Lư đã mở — gặp Ngô Tướng Quân trên Đài Chỉ Huy.'];
  }

  // ---- chuỗi nhiệm vụ chương 6 (nối sau q53) ----
  const Q6 = [
    { id: 'q54', map: 'bachdang', name: 'Trang sách bay về phương nam', from: 'ngoquyen', to: 'ngoquyen', type: 'travel', dest: 'hoalu', entry: 'ben',
      hint: 'Ngô Tướng Quân đứng trên Đài Chỉ Huy.',
      ask: 'Theo trang Thiên Thư về phương nam?', askSub: 'Thuyền xuôi ra biển rồi ngược sông Hoàng Long. Sương mù dày đặc, mặt trống rung lên; khi sương tan, trước mặt là núi đá mọc giữa đồng.',
      intro: [['Ngô Tướng Quân', 'Đêm qua mặt trống in hình một trang sách cháy sém, bay về phương nam.'],
        ['Ngô Tướng Quân', 'Phương nam có vùng núi đá mọc giữa đồng, gọi là Hoa Lư.'],
        ['Ngô Tướng Quân', 'Bọn mây đen chắc đã tới đó trước. Người mang trống đi ngay.']],
      reward: { exp: 8000, silver: 500 } },
    { id: 'q55', map: 'hoalu', name: 'Đất loạn mười hai sứ quân', from: 'laidohl', to: 'mucdong6', type: 'talk',
      hint: 'Bà Lái Đò đứng ngay bến sông.',
      goal: 'Đi về phía đông nam tới Bãi Cờ Lau, gặp Cậu Bé Chăn Trâu',
      intro: [['Bà Lái Đò Hoàng Long', 'Khách từ trong sương ra à? Từ ngày Ngô Vương mất, chưa ai dám đi đò đêm.'],
        ['Bà Lái Đò Hoàng Long', 'Bây giờ mười hai ông sứ quân mỗi người giữ một vùng, đánh nhau quanh năm.'],
        ['Bà Lái Đò Hoàng Long', 'Muốn biết ai giữ yên được đất này thì ra Bãi Cờ Lau mà hỏi lũ trẻ.']],
      done: [['Cậu Bé Chăn Trâu', 'Khách tìm anh Đinh à? Anh ấy đang xem bọn em tập trận.'],
        SV('Năm 944 Ngô Vương mất. Triều Ngô suy yếu, các thủ lĩnh địa phương nổi lên cát cứ, sử gọi là "loạn mười hai sứ quân". Đất nước chia cắt, chiến tranh kéo dài hơn hai mươi năm.')],
      reward: { exp: 22000, silver: 900 } },
    { id: 'q56', map: 'hoalu', name: 'Ông tướng cờ lau', from: 'mucdong6', to: 'dinhvuong', type: 'talk',
      goal: 'Gặp Đinh Vương giữa Bãi Cờ Lau',
      intro: [['Cậu Bé Chăn Trâu', 'Ngày xưa anh Đinh cũng chăn trâu ở bãi này, lấy bông lau làm cờ.'],
        ['Cậu Bé Chăn Trâu', 'Bọn trẻ tôn anh làm tướng, khiêng anh trên tay như kiệu vua. Anh đứng đằng kia kìa.']],
      done: [['Đinh Vương', 'Người mang trống đồng à? Ta đã nghe tiếng trống từ đêm qua.'],
        ['Đinh Vương', 'Ta lớn lên ở bãi này. Ngày ấy cờ lau chỉ là trò chơi.'],
        SV('Tương truyền thuở nhỏ Đinh Vương chăn trâu cùng trẻ trong làng, lấy bông lau làm cờ, bày trận đánh nhau. Trẻ con khắp vùng phục tài, tôn làm anh, khoanh tay làm kiệu rước đi.'),
        ['Đinh Vương', 'Giờ thì cờ lau phải thành cờ thật, mới dẹp được mười hai sứ quân.']],
      reward: { exp: 22000, silver: 900 } },
    { id: 'q57', map: 'hoalu', name: 'Đồn sứ quân', from: 'dinhvuong', to: 'dinhvuong', type: 'kill', mob: 'loanbinh', n: 8, region: 'donsq',
      goal: 'Tới Đồn Sứ Quân phía tây nam, qua ruộng giữa núi, hạ Loạn Binh Sứ Quân',
      intro: [['Đinh Vương', 'Một toán loạn binh đóng đồn ở tây nam, đêm nào cũng xuống cướp thóc làng Đại Hữu.'],
        ['Đinh Vương', 'Người hạ tám tên cho dân làng yên lòng.']],
      done: [['Đinh Vương', 'Trong đồn có thứ này: một lệnh bài khắc mây đen.'],
        ['Đinh Vương', 'Thì ra có kẻ đứng sau xúi sứ quân đánh nhau. Người mang lệnh bài tới Thập Đạo Tướng Quân.']],
      reward: { exp: 34000, silver: 1500, item: 'Lệnh Bài Mây Đen' } },
    { id: 'q58', map: 'hoalu', name: 'Người giữ mười đạo quân', from: 'dinhvuong', to: 'letuong', type: 'talk', take: 'Lệnh Bài Mây Đen',
      goal: 'Theo đường phía bắc tới Doanh Trại Thập Đạo, gặp Thập Đạo Tướng Quân',
      intro: [['Đinh Vương', 'Doanh trại ở phía bắc, gần sông. Tướng quân nắm cả mười đạo quân của ta.']],
      done: [['Thập Đạo Tướng Quân', 'Lệnh bài Hắc Vân Hội. Bọn này đi tới đâu, sứ quân ở đó đánh nhau tới đấy.'],
        ['Thập Đạo Tướng Quân', 'Thám tử báo chúng đặt trại cung thủ bên Đầm Tràng An, chặn lối vào hang.'],
        SV('Theo sử cũ, Đinh Vương chia quân làm mười đạo, mỗi đạo có quân, lữ, tốt, ngũ. Người nắm quyền chỉ huy cả mười đạo được phong chức Thập đạo tướng quân.')],
      reward: { exp: 24000, silver: 1000 } },
    { id: 'q59', map: 'hoalu', name: 'Trại cung thủ bên đầm', from: 'letuong', to: 'letuong', type: 'kill', mob: 'cungloan', n: 8, region: 'traicung',
      goal: 'Xuống Trại Cung Thủ ở bờ đông Đầm Tràng An, hạ Cung Thủ Sứ Quân',
      intro: [['Thập Đạo Tướng Quân', 'Trại cung thủ nằm ở bờ đông đầm, tên bắn rất rát.'],
        ['Thập Đạo Tướng Quân', 'Người hạ tám tên, quân ta mới vào được đầm.']],
      done: [['Thập Đạo Tướng Quân', 'Tốt. Thám tử vừa thấy khói bốc lên ở bờ đầm, như có ai đốt giấy.']],
      reward: { exp: 38000, silver: 1600 } },
    { id: 'q60', map: 'hoalu', name: 'Trang sách cháy dở', from: 'letuong', to: 'trangthu1', type: 'touch',
      goal: 'Tìm chỗ khói bốc lên ở bờ đông bắc Đầm Tràng An',
      intro: [['Thập Đạo Tướng Quân', 'Chỗ khói ở bờ đông bắc đầm, gần chân núi.']],
      done: [['', 'Giữa đám tro còn một trang giấy cháy sém mép, chữ sáng lên khi chạm vào trống đồng.'],
        ['', 'Chỉ đọc được mấy chữ: "…nước có vua, đất có cõi…"'],
        ['', 'Phải hỏi người hiểu chữ. Sư cụ chùa Nhất Trụ ở phía đông bắc.']],
      reward: { exp: 14000, silver: 700, item: 'Trang Sách Cháy Dở' } },
    { id: 'q61', map: 'hoalu', name: 'Sư cụ chùa Nhất Trụ', from: 'trangthu1', to: 'suco', type: 'talk', take: 'Trang Sách Cháy Dở',
      goal: 'Mang trang sách tới Chùa Nhất Trụ ở góc đông bắc, gặp Sư Cụ',
      intro: [['', 'Chùa Nhất Trụ ở góc đông bắc, sau doanh trại.']],
      done: [['Sư Cụ Chùa Nhất Trụ', 'Đây là một trang Thiên Thư. Sách ghi hồn nước qua từng đời.'],
        ['Sư Cụ Chùa Nhất Trụ', 'Mất trang nào thì đời sau quên đời ấy. Bọn mây đen muốn người Việt quên mình là ai.'],
        ['Sư Cụ Chùa Nhất Trụ', 'Trang còn lại chắc nằm trong Hang Thiên Thư, phía tây nam đầm.'],
        SV('Thời Đinh, đạo Phật được coi trọng. Năm 971 nhà vua đặt chức Tăng thống đứng đầu các nhà sư. Ở Hoa Lư còn các cột đá tám cạnh khắc kinh Phật (kinh tràng) dựng năm 973.')],
      reward: { exp: 24000, silver: 1000 } },
    { id: 'q62', map: 'hoalu', name: 'Hang Thiên Thư', from: 'suco', to: 'suco', type: 'kill', mob: 'hvsutuong', n: 1, region: 'hangthu',
      goal: 'Vòng qua bờ nam Đầm Tràng An vào Hang Thiên Thư, hạ Hắc Vân Sứ Tướng',
      intro: [['Sư Cụ Chùa Nhất Trụ', 'Kẻ trong hang là Hắc Vân Sứ Tướng, đang đốt sách từng trang.'],
        ['Sư Cụ Chùa Nhất Trụ', 'Hắn gọi lửa dưới chân. Thấy vòng đỏ thì tránh ra ngay.']],
      done: [['', 'Sứ Tướng gục xuống. Trên phiến đá còn một trang sách lành lặn, sáng như ngọc.'],
        ['Sư Cụ Chùa Nhất Trụ', 'Trang thứ nhất của Thiên Thư. Trống đồng sẽ giữ nó cho người.'],
        ['Sư Cụ Chùa Nhất Trụ', 'Đinh Vương đã vào thành rồi. Người tới báo tin vui.']],
      banner: ['Trang Thiên Thư thứ nhất', 'Đã giữ được trang sách đời Hoa Lư'],
      reward: { exp: 46000, silver: 2200, item: 'Trang Thiên Thư I' } },
    { id: 'q63', map: 'hoalu', name: 'Vào thành Hoa Lư', from: 'suco', to: 'dinhvuong2', type: 'talk',
      goal: 'Vào Thành Hoa Lư qua cổng tây nam, gặp Đinh Vương ở Sân Rồng',
      intro: [['Sư Cụ Chùa Nhất Trụ', 'Thành nằm giữa núi, cổng ở phía tây nam. Người đi đi.']],
      done: [['Đinh Vương', 'Người giữ được trang sách rồi! Không ai đốt được sử của dân ta nữa.'],
        ['Đinh Vương', 'Các sứ quân đã hàng gần hết. Quân ta đắp thành giữa núi, lấy núi làm tường.'],
        SV('Hoa Lư là vùng núi đá vôi hiểm trở. Thành được đắp bằng đất nối các dãy núi với nhau, tạo thành vòng thành vững chắc. Đinh Vương chọn nơi đây làm kinh đô vì thế đất dễ giữ khó đánh.')],
      reward: { exp: 24000, silver: 1000 } },
    { id: 'q64', map: 'hoalu', name: 'Trận cuối trước cổng thành', from: 'dinhvuong2', to: 'dinhvuong2', type: 'kill', mob: 'loantuong', n: 1, region: 'cuathanh',
      goal: 'Ra trước cổng thành tây nam, hạ Tướng Loạn Quân',
      intro: [['Đinh Vương', 'Còn một tướng loạn quân không chịu hàng, kéo quân tới sát cổng thành.'],
        ['Đinh Vương', 'Hắn được bọn mây đen tiếp sức. Người ra cổng tây nam đánh lui hắn.']],
      done: [['Đinh Vương', 'Loạn quân tan rồi! Từ nay non sông về một mối.'],
        SV('Trong khoảng năm 966–967, Đinh Vương lần lượt đánh dẹp, thu phục các sứ quân, thống nhất đất nước. Do thắng liền nhiều trận, ông được tôn là Vạn Thắng Vương.')],
      reward: { exp: 50000, silver: 2400 } },
    { id: 'q65', map: 'hoalu', name: 'Nước Đại Cồ Việt', from: 'dinhvuong2', to: 'longsang', type: 'touch', glow: 'longsang',
      goal: 'Chạm vào Long Sàng Đá trước chính điện, dự lễ lên ngôi',
      intro: [['Đinh Vương', 'Người đã cùng ta dẹp loạn. Hôm nay người đứng cạnh ta trong lễ lên ngôi.']],
      done: [['', 'Trống đồng vang lên giữa Sân Rồng, tiếng chiêng trống khắp thành đáp lại.'],
        ['Đinh Vương', 'Ta lên ngôi Hoàng đế, đặt tên nước là Đại Cồ Việt, đóng đô tại Hoa Lư.'],
        SV('Năm 968, Đinh Vương lên ngôi Hoàng đế, đặt quốc hiệu là Đại Cồ Việt, đóng đô ở Hoa Lư. Năm 970 đặt niên hiệu Thái Bình. Đây là nhà nước phong kiến tập quyền đầu tiên của nước ta sau thời Bắc thuộc.'),
        ['Đinh Vương', 'Trước sân đặt vạc dầu, nuôi hổ trong cũi. Kẻ nào làm loạn phải nghĩ lại.'],
        ['', 'Ngoài bãi lau, trẻ chăn trâu chia hai bên, giơ cờ lau đánh trận giả.'],
        ['Đinh Vương', 'Cờ lau giờ chia hai phe Đông, Đoài. Hội võ mở rồi, người chọn đứng bên nào?']],
      banner: ['Chương 6 hoàn thành', 'Đại Cồ Việt ra đời · Hội Võ Đông Đoài đã mở'],
      after: ['Chương 6 đã xong', 'Đại Cồ Việt ra đời. Chương 7: Kinh thành Thăng Long sắp mở.'],
      reward: { exp: 40000, silver: 3500, item: 'Cờ Lau Đại Cồ Việt' } }
  ];
  { const i = HK.QUESTS.findIndex(q => q.id === 'q53'); if (i >= 0 && !HK.QUESTS.some(q => q.id === 'q54')) HK.QUESTS.splice(i + 1, 0, ...Q6); }
  // bảng chọn phe Đông Đoài mở khi xong lễ lên ngôi (không cần đợi nhiệm vụ "lên đường" sang chương 7)
  if (HK.DD && HK.DD.CFG) HK.DD.CFG.unlockQ = 'q65'; else HK.DD_CFG = Object.assign(HK.DD_CFG || {}, { unlockQ: 'q65' });

  // ---- lời thoại khi không có nhiệm vụ ----
  Object.assign(HK.NPC_TALK, {
    laidohl: [['Bà Lái Đò Hoàng Long', 'Sông Hoàng Long hiền, chỉ có người là dữ.']],
    thuyenvebd: [['Thuyền Xuôi Biển', 'Mặt trống còn sáng thì sương còn dẫn đường.']],
    mucdong6: [['Cậu Bé Chăn Trâu', 'Lớn lên em cũng theo anh Đinh đi đánh giặc.']],
    dinhvuong: [['Đinh Vương', 'Ngày nhỏ ta cũng chăn trâu ở bãi này.']],
    dinhvuong2: [['Đinh Vương', 'Núi Hoa Lư là tường, sông Hoàng Long là hào.']],
    letuong: [['Thập Đạo Tướng Quân', 'Mười đạo quân, đạo nào cũng thuộc đường núi như lòng bàn tay.']],
    suco: [['Sư Cụ Chùa Nhất Trụ', 'Chữ trên cột đá còn, lời dạy còn.']],
    lanonghl: [['Lão Nông Đại Hữu', 'Ruộng giữa núi, nước suối trong, lúa năm nào cũng tốt.']],
    thaylanghl: [['Thầy Lang Núi Đá', 'Cây thuốc quý mọc ở chân vách đá, chỗ có sương.']],
    cohaiche: [['Cô Hái Rau Sắng', 'Rau sắng nấu canh ngọt như nước xương.']],
    linhcong: [['Lính Canh Cổng Thành', 'Vào thành thì đi chậm, Sân Rồng không được chạy.']],
    thoxay: [['Thợ Xây Thành', 'Đất đắp thành phải nện từng lớp, mưa mấy cũng không lở.']],
    bahanghl: [['Bà Hàng Cơm Cháy', 'Cơm cháy giòn rụm đây, ăn với ruốc thịt dê núi.']],
    longsang: [['', 'Phiến đá lớn chạm rồng, đặt trước chính điện.']],
    trangthu1: [['', 'Đám tro còn ấm bên bờ đầm.']],
    kinhtrang: [['', 'Cột đá tám cạnh khắc kín chữ kinh Phật.']],
    vacdau: [['', 'Vạc đồng lớn đặt giữa sân, để răn kẻ làm loạn.']],
    cuiho: [['', 'Cũi gỗ chắc, song to bằng cổ tay.']],
    thuyenhl: [['Thuyền Về Hoa Lư', 'Muốn về Hoa Lư thì sương sẽ dẫn đường.']]
  });

  // ---- nhiệm vụ phụ chương 6 ----
  const P = (HK.HL && HK.HL.S) || {};
  if (HK.SQ && HK.HL) HK.SQ.def([
    { id: 'sq_hl_colau', map: 'hoalu', name: 'Cờ lau cho lũ trẻ', giver: 'mucdong6', need: { mainId: 'q55' },
      offer: [['Cậu Bé Chăn Trâu', 'Cờ của bọn em gãy hết rồi. Khách hái giúp sáu bông lau trắng nhé.'],
        ['Cậu Bé Chăn Trâu', 'Lau mọc quanh mép Bãi Cờ Lau.']],
      remind: [['Cậu Bé Chăn Trâu', 'Bông lau trắng mọc quanh mép bãi.']],
      steps: [{ type: 'gather', item: 'Bông lau trắng', label: 'Bông lau', n: 6, spots: P.lau || [], spr: 'dt_lauy0', color: 0xf0f0e0, fx: 'leaves', goal: 'Hái bông lau quanh Bãi Cờ Lau' }],
      done: [['Cậu Bé Chăn Trâu', 'Cờ mới đẹp quá! Khách cầm cái sáo trúc này mà thổi.']],
      reward: { exp: 20000, silver: 900, gear: { slot: 'phu', q: 2, n: 'Sáo Trúc Mục Đồng' } } },
    { id: 'sq_hl_bao', map: 'hoalu', name: 'Báo vồ trâu', giver: 'lanonghl', need: { mainId: 'q56' },
      offer: [['Lão Nông Đại Hữu', 'Báo trên núi đá xuống vồ mất con nghé nhà lão.'],
        ['Lão Nông Đại Hữu', 'Người vào Rừng Đá Vôi phía nam đuổi giúp năm con.']],
      remind: [['Lão Nông Đại Hữu', 'Báo nấp trong Rừng Đá Vôi, phía nam thung.']],
      steps: [{ type: 'kill', mob: 'baonui', n: 5, region: 'rungda', goal: 'Đuổi Báo Núi Đá trong Rừng Đá Vôi' }],
      done: [['Lão Nông Đại Hữu', 'Đàn trâu yên rồi. Đôi giày cỏ này lão đan, người đi cho êm.']],
      reward: { exp: 26000, silver: 1100, gear: { slot: 'giay', q: 2, n: 'Giày Cỏ Đại Hữu' } } },
    { id: 'sq_hl_sang', map: 'hoalu', name: 'Rau sắng núi đá', giver: 'cohaiche', need: { mainId: 'q55' },
      offer: [['Cô Hái Rau Sắng', 'Rau sắng chỉ mọc trên núi đá, mà dạo này có loạn binh qua lại.'],
        ['Cô Hái Rau Sắng', 'Người hái giúp em sáu nắm quanh chân các núi phía bắc thung.']],
      remind: [['Cô Hái Rau Sắng', 'Rau sắng mọc ở chân núi gần làng và gần bãi lau.']],
      steps: [{ type: 'gather', item: 'Nắm rau sắng', label: 'Rau sắng', n: 6, spots: P.sang || [], spr: 'cai', color: 0x9fe88a, fx: 'leaves', goal: 'Hái rau sắng ở chân núi đá' }],
      done: [['Cô Hái Rau Sắng', 'Canh rau sắng tối nay có rồi! Cái đai vải này em dệt, người cầm lấy.']],
      reward: { exp: 22000, silver: 950, gear: { slot: 'dai', q: 2, n: 'Đai Vải Hoa Lư' } } },
    { id: 'sq_hl_thuoc', map: 'hoalu', name: 'Thuốc chữa thương binh', giver: 'thaylanghl', need: { mainId: 'q57', lv: 47 },
      early: [['Thầy Lang Núi Đá', 'Rừng đá nhiều báo dữ. Lên cấp 47 rồi hẵng giúp ta.']],
      offer: [['Thầy Lang Núi Đá', 'Thương binh sau trận đồn sứ quân nhiều quá, ta hết thuốc.'],
        ['Thầy Lang Núi Đá', 'Người lấy giúp năm khóm cây thuốc trong Rừng Đá Vôi.']],
      remind: [['Thầy Lang Núi Đá', 'Cây thuốc mọc dưới chân vách đá trong Rừng Đá Vôi.']],
      steps: [{ type: 'gather', item: 'Khóm cây thuốc', label: 'Cây thuốc', n: 5, spots: P.thuoc || [], spr: 'co1', color: 0xb0f0a0, fx: 'leaves', goal: 'Hái cây thuốc trong Rừng Đá Vôi' }],
      done: [['Thầy Lang Núi Đá', 'Đủ thuốc rồi. Túi thuốc này người giữ lấy phòng thân.']],
      reward: { exp: 28000, silver: 1200, gear: { slot: 'boi', q: 2, n: 'Túi Thuốc Núi Đá' } } },
    { id: 'sq_hl_ca', map: 'hoalu', name: 'Lờ cá bên đầm', giver: 'laidohl', need: { mainId: 'q59' },
      offer: [['Bà Lái Đò Hoàng Long', 'Bà đặt năm cái lờ quanh Đầm Tràng An, mà có cung thủ nên chưa dám ra.'],
        ['Bà Lái Đò Hoàng Long', 'Người thăm lờ giúp bà.']],
      remind: [['Bà Lái Đò Hoàng Long', 'Lờ cá cắm ven bờ đông và bờ nam đầm.']],
      steps: [{ type: 'gather', item: 'Giỏ cá đầm', label: 'Lờ cá', n: 5, spots: P.ca || [], spr: 'ro_tre', color: 0xd8e8ff, goal: 'Thăm lờ cá quanh Đầm Tràng An',
        pickSay: [['', 'Trong lờ có mấy con cá rô vàng óng.']] }],
      done: [['Bà Lái Đò Hoàng Long', 'Cá đầy lờ! Cái nón lá này bà tặng người che nắng.']],
      reward: { exp: 26000, silver: 1100, gear: { slot: 'mu', q: 2, n: 'Nón Lá Hoàng Long' } } },
    { id: 'sq_hl_vooc', map: 'hoalu', name: 'Voọc trộm lương', giver: 'linhcong', need: { mainId: 'q63', lv: 50 },
      early: [['Lính Canh Cổng Thành', 'Thung Đá Đông nhiều rắn độc. Lên cấp 50 rồi giúp tôi.']],
      offer: [['Lính Canh Cổng Thành', 'Bầy voọc ở Thung Đá Đông đêm nào cũng vào kho lấy trộm gạo.'],
        ['Lính Canh Cổng Thành', 'Người đuổi giúp sáu con.']],
      remind: [['Lính Canh Cổng Thành', 'Thung Đá Đông ở phía đông nam thành.']],
      steps: [{ type: 'kill', mob: 'voocnui', n: 6, region: 'nuidong', goal: 'Đuổi Voọc Núi Đá ở Thung Đá Đông' }],
      done: [['Lính Canh Cổng Thành', 'Kho gạo yên rồi. Cây thương này tôi nhặt được, người dùng đi.']],
      reward: { exp: 32000, silver: 1400, gear: { slot: 'vk', q: 3 } } },
    { id: 'sq_hl_baovua', map: 'hoalu', name: 'Báo vua núi đá', giver: 'thaylanghl', need: { mainId: 'q62', lv: 53 },
      early: [['Thầy Lang Núi Đá', 'Con báo này dữ lắm. Lên cấp 53 rồi ta mới nhờ.']],
      offer: [['Thầy Lang Núi Đá', 'Có một con báo lớn lông vàng sẫm, cả bầy báo đều theo nó.'],
        ['Thầy Lang Núi Đá', 'Nó nằm phục ở rìa đông Rừng Đá Vôi. Người hạ nó đi.']],
      remind: [['Thầy Lang Núi Đá', 'Báo vua nằm phục ở rìa đông Rừng Đá Vôi.']],
      steps: [{ type: 'kill', mob: 'baovua', n: 1, goal: 'Hạ Báo Vua Núi Đá ở rìa đông Rừng Đá Vôi',
        spawn: { at: P.baovua || [0, 0], r: 300, count: 1, mobs: [['baovua', 1]], lv: [54, 54], name: 'Rìa Rừng Đá Vôi' } }],
      done: [['Thầy Lang Núi Đá', 'Rừng đá yên rồi. Tấm áo da báo này người mặc cho ấm.']],
      reward: { exp: 40000, silver: 1800, gear: { slot: 'ao', q: 3, n: 'Áo Da Báo Núi Đá' } } }
  ]);

  // ---- Sổ Sử Việt: trang chương 6 ----
  if (HK.SUVIET && HK.SUVIET.add) HK.SUVIET.add([
    { id: 'hl_loan12', ch: 6, q: 'q55', img: 'trai_linh', title: 'Loạn mười hai sứ quân', era: 'Lịch sử',
      story: ['Năm 944 Ngô Vương mất. Các con còn nhỏ, quyền hành rơi vào tay người khác, triều Ngô suy yếu dần.',
        'Khắp nơi các thủ lĩnh địa phương chiếm giữ đất đai, xưng hùng xưng bá, đánh lẫn nhau. Sử gọi là loạn mười hai sứ quân.',
        'Đất nước bị chia cắt hơn hai mươi năm, dân chúng khổ sở, trong khi giặc ngoại xâm phương bắc luôn rình rập.'],
      fact: 'Mười hai sứ quân giữ các vùng như Đường Lâm, Phong Châu, Bố Hải Khẩu, Siêu Loại, Tế Giang…', place: '' },
    { id: 'hl_colau', ch: 6, q: 'q56', img: 'cong_lang', title: 'Cờ lau tập trận', era: 'Dân gian',
      story: ['Đinh Vương là con một viên quan, sinh ra ở động Hoa Lư. Cha mất sớm, ông theo mẹ về quê, ngày ngày chăn trâu.',
        'Ông cùng trẻ trong làng lấy bông lau làm cờ, chia phe đánh trận giả. Trẻ con phục tài, tôn làm tướng, khoanh tay làm kiệu rước đi.',
        'Tích "cờ lau tập trận" về sau trở thành biểu tượng cho chí lớn từ thuở nhỏ của người anh hùng đất Hoa Lư.'],
      fact: 'Tương truyền có lần trẻ làng bên sang đánh, ông dẫn trẻ làng mình đánh thắng, trẻ các làng đều xin theo.',
      place: 'Đền thờ vua Đinh ở cố đô Hoa Lư (Trường Yên, Hoa Lư, Ninh Bình).' },
    { id: 'hl_thapdao', ch: 6, q: 'q58', img: 'san_trong', title: 'Mười đạo quân', era: 'Lịch sử',
      story: ['Sau khi thống nhất đất nước, nhà Đinh tổ chức quân đội thành mười đạo.',
        'Mỗi đạo có mười quân, mỗi quân mười lữ, mỗi lữ mười tốt, mỗi tốt mười ngũ, mỗi ngũ mười người.',
        'Người đứng đầu cả mười đạo được phong Thập đạo tướng quân, giữ việc binh của cả nước.'],
      fact: 'Thập đạo tướng quân về sau lên ngôi, lập ra nhà Tiền Lê và đánh thắng quân xâm lược năm 981.', place: '' },
    { id: 'hl_kinhtrang', ch: 6, q: 'q61', img: 'den_trong', title: 'Cột kinh đá Hoa Lư', era: 'Văn hóa',
      story: ['Thời Đinh, đạo Phật phát triển. Năm 971 triều đình đặt chức Tăng thống đứng đầu các nhà sư.',
        'Năm 973, Nam Việt Vương, con trưởng của vua, cho dựng nhiều cột đá tám cạnh khắc kinh Phật, gọi là kinh tràng.',
        'Những cột kinh này là một trong những văn bản chữ Hán sớm nhất còn lại ở nước ta.'],
      fact: 'Chùa Nhất Trụ ở cố đô Hoa Lư còn giữ một cột kinh đá thời Tiền Lê.', place: 'Chùa Nhất Trụ, cố đô Hoa Lư (Ninh Bình).' },
    { id: 'hl_daicoviet', ch: 6, q: 'q65', img: 'cong_lang', title: 'Nước Đại Cồ Việt', era: 'Lịch sử',
      story: ['Năm 968, sau khi dẹp yên các sứ quân, Đinh Vương lên ngôi Hoàng đế, đặt quốc hiệu Đại Cồ Việt, đóng đô ở Hoa Lư.',
        'Năm 970 nhà vua đặt niên hiệu Thái Bình, xây cung điện, đặt triều nghi, định quan chức.',
        'Để răn kẻ làm loạn, nhà vua cho đặt vạc dầu ở sân điện, nuôi hổ trong cũi, ai phạm tội nặng thì bị trị.'],
      fact: 'Đại Cồ Việt là quốc hiệu của nước ta trong 86 năm (968–1054), qua ba triều Đinh, Tiền Lê và đầu nhà Lý.',
      place: 'Khu di tích cố đô Hoa Lư thuộc Quần thể danh thắng Tràng An, di sản thế giới UNESCO (2014).' }
  ]);

  // ---- Khoa thi Sử Việt: câu hỏi cho trang chương 6 ----
  const BANK_ADD = [
    ['hl_loan12', 1, 'Loạn mười hai sứ quân bắt đầu sau khi ai mất?', 'Ngô Vương', 'Triệu Vương', 'Lý Vương', 'Thục Vương'],
    ['hl_loan12', 2, 'Loạn mười hai sứ quân kéo dài khoảng bao lâu?', 'Hơn hai mươi năm', 'Ba năm', 'Một trăm năm', 'Mười tháng'],
    ['hl_loan12', 3, 'Ngô Vương mất vào năm nào?', '944', '938', '968', '1010'],
    ['hl_colau', 1, 'Thuở nhỏ Đinh Vương lấy gì làm cờ tập trận?', 'Bông lau', 'Lá chuối', 'Cành tre', 'Vải đỏ'],
    ['hl_colau', 2, 'Đinh Vương sinh ra ở vùng đất nào?', 'Hoa Lư', 'Đường Lâm', 'Mê Linh', 'Phong Châu'],
    ['hl_colau', 3, 'Trẻ chăn trâu rước Đinh Vương bằng cách nào?', 'Khoanh tay làm kiệu', 'Cưỡi trâu đi trước', 'Thổi kèn đánh trống', 'Kéo thuyền'],
    ['hl_thapdao', 1, 'Nhà Đinh chia quân đội làm mấy đạo?', 'Mười đạo', 'Năm đạo', 'Ba đạo', 'Mười hai đạo'],
    ['hl_thapdao', 2, 'Người chỉ huy cả mười đạo quân giữ chức gì?', 'Thập đạo tướng quân', 'Tiết độ sứ', 'Thái úy', 'Đô hộ'],
    ['hl_thapdao', 3, 'Thập đạo tướng quân về sau lập ra triều nào?', 'Tiền Lê', 'Lý', 'Trần', 'Hậu Lê'],
    ['hl_kinhtrang', 1, 'Kinh tràng ở Hoa Lư là cột đá có mấy cạnh?', 'Tám cạnh', 'Bốn cạnh', 'Sáu cạnh', 'Tròn'],
    ['hl_kinhtrang', 2, 'Trên kinh tràng khắc gì?', 'Kinh Phật', 'Bản đồ', 'Luật lệ', 'Thơ ca'],
    ['hl_kinhtrang', 3, 'Năm 971, triều Đinh đặt chức gì đứng đầu các nhà sư?', 'Tăng thống', 'Quốc sư', 'Trạng nguyên', 'Thái sư'],
    ['hl_daicoviet', 1, 'Năm 968, nước ta mang quốc hiệu gì?', 'Đại Cồ Việt', 'Đại Việt', 'Vạn Xuân', 'Văn Lang'],
    ['hl_daicoviet', 2, 'Nhà Đinh đóng đô ở đâu?', 'Hoa Lư', 'Cổ Loa', 'Thăng Long', 'Phong Châu'],
    ['hl_daicoviet', 3, 'Năm 970 nhà Đinh đặt niên hiệu gì?', 'Thái Bình', 'Thuận Thiên', 'Thiên Phúc', 'Long Thụy Thái Bình']
  ];
  const addBank = () => { try { if (HK.THI && Array.isArray(HK.THI.bank) && !HK.THI.bank.some(r => r[0] === 'hl_colau')) HK.THI.bank.push(...BANK_ADD); } catch (e) { console.warn('hoalu: ngân hàng đề', e); } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', addBank); else setTimeout(addBank, 0);

  // ---- Bạch Đằng: thêm thuyền về Hoa Lư (mở sau q54), đứng ở bến xóm chài ----
  const BDM = HK.MAPS && HK.MAPS.bachdang;
  if (BDM && !BDM._hlBoat) {
    BDM._hlBoat = true; const b0 = BDM.build;
    BDM.build = async function (WD) {
      const r = await b0.apply(this, arguments);
      try {
        const L = (WD.npcs || []).find(n => n.id === 'thuyenve');
        if (L) {
          let x = L.x + 320, z = L.z + 80;
          for (let t = 0; t < 30 && WD.blocked(x, z); t++) { const a = t * 2.4, d = 60 + t * 25; x = L.x + 320 + Math.cos(a) * d; z = L.z + 80 + Math.sin(a) * d; }
          WD.npcs.push({ id: 'thuyenhl', name: 'Thuyền Về Hoa Lư', x, z, face: -Math.PI * 0.5, body: 'glb/onglai~h40',
            travel: { map: 'hoalu', entry: 'ben', need: 'q54', ask: 'Ngược sông Hoàng Long về Hoa Lư?', sub: 'Thuyền ra biển rồi ngược sông Hoàng Long. Sương mù dày đặc, mặt trống rung lên; khi sương tan, đã tới Bến Hoàng Long.', yes: 'Lên thuyền',
              lines: [['Thuyền Về Hoa Lư', 'Muốn về Hoa Lư thì sương sẽ dẫn đường.']] } });
        }
      } catch (e) { console.warn('hoalu: thuyền Bạch Đằng', e); }
      return r;
    };
  }
})(window.HK);
