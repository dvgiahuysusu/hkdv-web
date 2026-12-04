/* =====================================================================
   maps/thanglong.js — CHƯƠNG 7: KINH THÀNH THĂNG LONG (thời Lý, 1075–1077) — thành lớn nhất game
   Bố cục theo bản vẽ của chủ dự án (vietnam/ban_ve_thanglong.jpg), xoay theo góc vẽ của ảnh tường (hình thoi):
     Kinh thành  : tường vàng mái ngói, hào nước bao quanh, bốn cổng lớn (Cửa Nam chính ở cạnh tây nam, nơi người chơi tới).
     Trục chính  : Cửa Nam → đại lộ đèn lồng → Ngọ Môn → Sân Rồng, bậc rồng → Điện Kính Thiên (Hoàng Thành ở giữa).
     Góc tây     : Chùa Một Cột trong hồ sen, chùa tháp, vườn đá.
     Góc nam     : Phố phường, chợ, thủy đình múa rối, hội quán.
     Góc đông    : Hồ Lục Thủy (đảo, cầu son), Tháp Báo Thiên.
     Góc bắc     : Văn Miếu – Quốc Tử Giám (cổng tam quan, Khuê Văn Các, hồ, bia, giảng đường).
     Ngoài thành : tây bắc Hồ Tây (Đền Trấn Vũ), rừng ven thành; tây nam làng hoa, ruộng; đông nam đồn quân;
                   đông bắc Sông Cái, bến Đông Bộ Đầu; bên kia sông là Phòng Tuyến Như Nguyệt (đò ngang đưa sang).
   Ảnh riêng: spr/tl_atlas0.webp, tl_atlas1.webp (thư mục vietnam/ của chủ dự án: cổng thành, Ngọ Môn, điện, chùa, tháp, phố, hồ,
   đèn, chợ; đá cảnh Võ Lâm 2). Dùng thêm ảnh có sẵn (cây, đèn, cờ, Khuê Văn Các, đình, trại lính) và bộ Võ Lâm 2 (map_vl2).
   Toạ độ đv thế giới. s: trục "xuống phải" (đông nam), t: trục "lên phải" (đông bắc) của hình thoi.
   Bản 7: dựng lại bằng 20 bộ ảnh kiến trúc bốn hướng của chủ dự án (khóa tn_*: điện Kính Thiên, điện mái xanh, nhà bếp, nhà phên, lò rèn,
   tiệm thuốc, tiệm vải, nhà phố ba tầng, đền Bạch Mã, giảng đường, chùa Một Cột, lầu chuông, tháp Báo Thiên, rùa đồng, tượng quan, đèn đá),
   tường thành vân cắt từ ảnh đoạn tường, nền gạch đất nung (đường lát chéo, vỉa đá, gạch hoa rồng), cây trồng trong ô đất bó vỉa.
   Đường phố theo lưới CITY_ROADS; nhà hai bên phố quay mặt ra phố (mặt tiền hoặc mặt sau tuỳ phía, ảnh trước / sau + lật ảnh).
   Bản 11 (ngoại thành sầm uất): Chợ Cửa Nam (phố nhà ngói, sạp, đèn lồng hai bên đại lộ ngoài cổng), Phố Bến Sông (bờ nam Sông Cái, thuyền đậu),
   Phố Cửa Đông Nam; năm làng có lũy tre, cổng làng, đình, cây đa, giếng, ao sen (VILL: Kim Liên, Đông Ngạc, Nghi Tàm, Xóm Chài, Gốm Thổ Hà);
   thêm 4 cánh đồng lúa, đường đất vào làng, người chợ / làng / đồng (OUTF), người làm việc ảnh động.
   Bản 12: người đi bộ khắp kinh thành và ngoại thành (WD.folk có .walk, bước chân giả ở engine/glb.js); sân đất ombre quanh chân nhà ngoài thành;
     ruộng xếp hình bình hành theo trục thửa (bùn chỉ dưới thửa, cỏ ven bờ); vườn hoa làng hoa; ao Nghi Tàm dời khỏi cửa đình; bờ hồ Lục Thủy là bãi cỏ;
     chợ kinh thành bỏ cột đèn đá; cảnh sinh hoạt (xe kéo, xe thồ, thùng gỗ, bao tải, củi, sào phơi đồ, khung phơi vải, xa quay sợi).
   ===================================================================== */
(function (HK) {
  'use strict';
  const W = 35200, H = 35200;   // bản 2: rộng gấp 2,2 mỗi chiều (diện tích ~4,8 lần bản cũ)
  const KIT = HK.DTKIT;
  const U = { uT: { value: 0 } };
  const R = HK.seeded(1010), sr = (a, b) => a + R() * (b - a), pick = a => a[(R() * a.length) | 0];
  const TAU = Math.PI * 2, hyp = (a, b) => Math.sqrt(a * a + b * b), sm = (a, b, x) => HK.smooth(a, b, x);
  const WATER_Y = 2;

  const TL_SPR = {"tl_cong":{"k":"build","w":2500.0,"h":1968.9,"ax":0.4997,"ay":0.2956,"fp":[[-1189.0,-777.6],[985.3,943.8],[1189.0,777.6],[-985.3,-943.8]]},"tl_ngomon":{"k":"build","w":2700.0,"h":1879.7,"ax":0.4997,"ay":0.3113,"fp":[[-1284.8,-685.1],[913.5,951.5],[1284.8,685.1],[-913.5,-951.5]]},"tl_tamquan":{"k":"build","w":1250.0,"h":1227.5,"ax":0.4994,"ay":0.2207,"fp":[[-595.7,-263.1],[324.1,439.3],[595.7,263.1],[-324.1,-439.3]]},"tl_hoguom":{"k":"flat","w":3000.0,"h":1593.8,"ax":0.5,"ay":0.5},"tl_denht":{"k":"build","w":1250.0,"h":1173.2,"ax":0.4987,"ay":0.3472,"fp":[[-596.2,398.1],[-8.8,659.1],[596.2,-398.1],[8.8,-659.1]]},"tl_dien3":{"k":"build","w":1500.0,"h":1146.2,"ax":0.4989,"ay":0.6054,"fp":[[-714.8,-126.6],[194.5,1126.7],[714.8,126.6],[-194.5,-1126.7]]},"tl_vanmieu":{"k":"build","w":1800.0,"h":1115.2,"ax":0.5013,"ay":0.3867,"fp":[[-860.8,-108.3],[169.6,698.1],[860.8,108.3],[-169.6,-698.1]]},"tl_quan":{"k":"build","w":1100.0,"h":1063.2,"ax":0.4913,"ay":0.3155,"fp":[[-532.4,129.3],[-85.7,544.5],[532.4,-129.3],[85.7,-544.5]]},"tl_muaroi":{"k":"build","w":950.0,"h":956.6,"ax":0.4991,"ay":0.2267,"fp":[[-452.7,-4.0],[27.2,348.4],[452.7,4.0],[-27.2,-348.4]]},"tl_tuongngoi":{"k":"prop","w":240.0,"h":450.4,"ax":0.5131,"ay":0.0,"r":60},"tl_cuatron":{"k":"build","w":520.0,"h":552.4,"ax":0.4988,"ay":0.2217,"fp":[[-248.6,-186.1],[236.6,195.9],[248.6,186.1],[-236.6,-195.9]]},"tl_sap":{"k":"prop","w":330.0,"h":376.2,"ax":0.5958,"ay":0.0,"r":90},"tl_hosen":{"k":"flat","w":950.0,"h":523.9,"ax":0.5,"ay":0.5},"tl_den2":{"k":"prop","w":190.0,"h":317.4,"ax":0.5161,"ay":0.0,"r":35},"tl_co":{"k":"prop","w":150.0,"h":283.8,"ax":0.7885,"ay":0.0,"r":25},"tl_da0":{"k":"prop","w":400.0,"h":291.6,"ax":0.4078,"ay":0.0251,"r":110},"tl_da1":{"k":"prop","w":260.0,"h":303.3,"ax":0.3227,"ay":0.0246,"r":60},"tl_da2":{"k":"prop","w":300.0,"h":315.9,"ax":0.3784,"ay":0.0228,"r":70},"tl_da3":{"k":"prop","w":420.0,"h":505.1,"ax":0.42,"ay":0.0056,"r":90},"tl_den1":{"k":"prop","w":120.0,"h":233.5,"ax":0.4914,"ay":0.0,"r":30},"tl_long":{"k":"prop","w":170.0,"h":225.5,"ax":0.8029,"ay":0.0,"r":30},"tl_bia":{"k":"prop","w":230.0,"h":284.3,"ax":0.5607,"ay":0.0,"r":60},"tl_chum":{"k":"prop","w":170.0,"h":176.0,"ax":0.7082,"ay":0.0,"r":50},"tl_thung":{"k":"prop","w":220.0,"h":111.0,"ax":0.4866,"ay":0.0,"r":60},"tlv_ben0":{"k":"flat","w":762.7,"h":403.1,"ax":0.499,"ay":0.4892},"tlv_van":{"k":"flat","w":622.0,"h":330.6,"ax":0.4988,"ay":0.4978},"tlv_sam0":{"k":"build","w":613.4,"h":632.2,"ax":0.4657,"ay":0.5344,"fp":[[-272.6,-257.8],[-5.8,529.8],[272.6,257.8],[5.8,-529.8]]},"tlv_sam1":{"k":"build","w":510.4,"h":450.9,"ax":0.4318,"ay":0.8457,"fp":[[-214.6,35.5],[26.1,614.9],[214.6,-35.5],[-26.1,-614.9]]},"tlv_sam2":{"k":"build","w":494.4,"h":584.4,"ax":0.4164,"ay":0.7122,"fp":[[-201.5,94.6],[-108.8,671.7],[201.5,-94.6],[108.8,-671.7]]},"tlv_tuong":{"k":"build","w":493.0,"h":717.8,"ax":0.4985,"ay":0.1768,"fp":[[-245.8,-199.8],[245.8,199.8],[245.8,199.8],[-245.8,-199.8]]},"tn_dien_kt":{"k":"build","w":3322.5,"h":2680.0,"ax":0.4997,"ay":0.31,"fp":[[-1655.5,-828.7],[1016.2,1350.1],[1655.5,828.7],[-1016.2,-1350.1]]},"tn_dienx_f":{"k":"build","w":1354.7,"h":1458.2,"ax":0.5041,"ay":0.2259,"fp":[[-655.2,216.5],[-265.5,534.3],[655.2,-216.5],[265.5,-534.3]]},"tn_dienx_b":{"k":"build","w":1368.5,"h":1432.9,"ax":0.5066,"ay":0.2354,"fp":[[-671.7,200.9],[-246.3,547.8],[671.7,-200.9],[246.3,-547.8]]},"tn_bep_f":{"k":"build","w":926.5,"h":890.8,"ax":0.4963,"ay":0.2609,"fp":[[-458.3,-90.7],[111.2,373.7],[458.3,90.7],[-111.2,-373.7]]},"tn_bep_b":{"k":"build","w":952.0,"h":877.2,"ax":0.4969,"ay":0.2685,"fp":[[-471.4,134.0],[-164.3,384.5],[471.4,-134.0],[164.3,-384.5]]},"tn_phen_f":{"k":"build","w":894.3,"h":861.8,"ax":0.4999,"ay":0.2389,"fp":[[-408.7,82.0],[-100.6,333.3],[408.7,-82.0],[100.6,-333.3]]},"tn_phen_b":{"k":"build","w":882.0,"h":863.4,"ax":0.4943,"ay":0.2323,"fp":[[-398.2,77.6],[-95.1,324.7],[398.2,-77.6],[95.1,-324.7]]},"tn_ren_f":{"k":"build","w":967.3,"h":928.2,"ax":0.4989,"ay":0.2625,"fp":[[-481.0,135.7],[-166.4,392.2],[481.0,-135.7],[166.4,-392.2]]},"tn_ren_b":{"k":"build","w":979.2,"h":941.8,"ax":0.4992,"ay":0.2601,"fp":[[-487.2,-96.6],[118.4,397.3],[487.2,96.6],[-118.4,-397.3]]},"tn_thuoc_f":{"k":"build","w":937.2,"h":990.0,"ax":0.4998,"ay":0.2374,"fp":[[-463.6,110.9],[-136.0,378.1],[463.6,-110.9],[136.0,-378.1]]},"tn_thuoc_b":{"k":"build","w":927.3,"h":978.5,"ax":0.4996,"ay":0.2369,"fp":[[-458.5,111.9],[-137.3,373.9],[458.5,-111.9],[137.3,-373.9]]},"tn_vai_f":{"k":"build","w":810.2,"h":919.1,"ax":0.4802,"ay":0.2074,"fp":[[-378.1,-74.5],[91.3,308.4],[378.1,74.5],[-91.3,-308.4]]},"tn_vai_b":{"k":"build","w":810.1,"h":899.2,"ax":0.5178,"ay":0.2126,"fp":[[-377.3,66.2],[-81.1,307.7],[377.3,-66.2],[81.1,-307.7]]},"tn_pho3_f":{"k":"build","w":845.5,"h":1148.9,"ax":0.4935,"ay":0.1779,"fp":[[-400.1,-24.6],[30.2,326.3],[400.1,24.6],[-30.2,-326.3]]},"tn_pho3_b":{"k":"build","w":919.4,"h":1104.4,"ax":0.5049,"ay":0.1986,"fp":[[-436.3,54.4],[-66.7,355.8],[436.3,-54.4],[66.7,-355.8]]},"tn_bachma":{"k":"build","w":1022.0,"h":1088.0,"ax":0.5042,"ay":0.2331,"fp":[[-502.6,139.0],[-170.4,409.9],[502.6,-139.0],[170.4,-409.9]]},"tn_giang_f":{"k":"build","w":1205.4,"h":1106.7,"ax":0.5,"ay":0.2757,"fp":[[-598.7,260.9],[-319.9,488.2],[598.7,-260.9],[319.9,-488.2]]},"tn_giang_b":{"k":"build","w":1215.9,"h":1092.0,"ax":0.4988,"ay":0.2778,"fp":[[-604.5,246.7],[-302.5,493.0],[604.5,-246.7],[302.5,-493.0]]},"tn_motcot":{"k":"build","w":903.6,"h":981.0,"ax":0.4999,"ay":0.2334,"fp":[[-448.0,10.8],[-13.3,365.3],[448.0,-10.8],[13.3,-365.3]]},"tn_lauchuong":{"k":"build","w":633.6,"h":995.2,"ax":0.4947,"ay":0.135,"fp":[[-293.8,38.6],[-47.4,239.6],[293.8,-38.6],[47.4,-239.6]]},"tn_thapbt":{"k":"build","w":975.6,"h":2368.8,"ax":0.4989,"ay":0.0909,"fp":[[-483.5,59.7],[-73.2,394.3],[483.5,-59.7],[73.2,-394.3]]},"tn_ruakiem":{"k":"build","w":402.4,"h":470.4,"ax":0.4989,"ay":0.2114,"fp":[[-200.1,4.3],[-5.3,163.2],[200.1,-4.3],[5.3,-163.2]]},"tn_tuongquan":{"k":"build","w":258.4,"h":471.8,"ax":0.5,"ay":0.0955,"fp":[[-127.5,-0.1],[-5.0,72.6],[127.5,0.1],[5.0,-72.6]]},"tn_denda":{"k":"build","w":100.5,"h":261.0,"ax":0.4925,"ay":0.0899,"fp":[[-45.5,-0.6],[-4.9,37.7],[45.5,0.6],[4.9,-37.7]]}};
  const TL_ATLAS = {"tn_dien_kt":[0,0,0,1329,1072],"tn_dienx_f":[0,1331,0,589,634],"tn_dienx_b":[0,1922,0,595,623],"tn_thuoc_f":[0,2519,0,568,600],"tn_thuoc_b":[0,3089,0,562,593],"tn_ren_b":[0,1922,625,576,554],"tn_pho3_f":[0,0,2719,457,621],"tn_phen_f":[0,3089,595,577,556],"tn_phen_b":[0,2500,625,569,557],"tn_ren_f":[0,1331,636,569,546],"tn_ruakiem":[0,2977,1675,503,588],"tn_pho3_b":[0,2478,1184,497,597],"tn_bep_b":[0,3482,1675,560,516],"tn_vai_f":[0,513,3266,491,557],"tn_giang_b":[0,3071,1153,579,520],"tn_bep_f":[0,3482,2193,545,524],"tn_giang_f":[0,1902,1181,574,527],"tn_bachma":[0,0,3342,511,544],"tn_vai_b":[0,963,2719,491,545],"tn_motcot":[0,459,2719,502,545],"tn_lauchuong":[0,3668,0,396,622],"tn_thapbt":[0,3668,624,271,658],"tn_tuongquan":[0,1456,1184,304,555],"tn_denda":[0,1006,3266,201,522],"tl_ngomon":[1,0,0,1636,1139],"tl_cong":[1,1638,0,1497,1179],"tl_hoguom":[1,0,1141,1472,782],"tn_nung":[1,0,1925,1024,1024],"tn_rong":[1,0,2951,1024,1024],"tl_vanmieu":[1,1026,1925,1125,697],"tl_tamquan":[1,3137,0,833,818],"tl_dien3":[1,3137,820,937,716],"tl_denht":[1,1474,1181,781,733],"tl_quan":[1,2257,1181,687,664],"tl_muaroi":[1,2946,1538,576,580],"tlv_san":[1,3524,1538,448,448],"tl_cuatron":[1,3524,1988,433,460],"tl_hosen":[1,2257,1847,593,327],"tlv_sam0":[1,2852,2120,423,436],"tlv_tuong":[1,2153,2176,340,495],"tlv_ben0":[1,3277,2450,526,278],"tl_tuongngoi":[1,3805,2450,276,518],"tlv_sam2":[1,2495,2176,341,403],"tlv_thoang":[1,2495,2581,512,256],"tn_wall":[1,3009,2730,512,256],"tlv_sam1":[1,3523,2970,352,311],"tl_da3":[1,1026,3283,296,356],"tl_sap":[1,1026,2839,300,342],"tlv_van":[1,1026,3641,429,228],"tn_dat":[1,1324,3283,256,256],"tl_da0":[1,3523,2730,273,199],"tl_den2":[1,1328,2988,170,284],"tl_da2":[1,1026,3871,208,219],"tl_da1":[1,1026,2624,174,203],"tn_wstone":[1,3009,2558,256,128],"tl_co":[1,3959,1988,130,246],"tl_chum":[1,2946,1181,170,176],"tl_long":[1,1202,2624,150,199],"tl_bia":[1,1236,3871,144,178],"tl_thung":[1,0,3977,220,111],"tl_den1":[1,1382,3871,110,214],"tn_vien":[1,1360,2624,256,128]};   // khóa: [trang, x, y, rộng, cao]
  let atlasP = null;
  function tlAtlas() {
    if (atlasP) return atlasP;
    const ld = i => new Promise(res => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = HK.VL.base + 'spr/tl_atlas' + i + '.webp'; });
    return atlasP = Promise.all([ld(0), ld(1)]).then(pages => {
      const VL = HK.VL;
      for (const k in TL_ATLAS) {
        const [p, x, y, w, h] = TL_ATLAS[k], path = 'spr/' + k + '.webp', img = pages[p];
        if (!img) { console.warn('Không tải được spr/tl_atlas' + p + '.webp'); delete HK.SP.man[k]; continue; }
        const RAWK = { tlv_thoang: [512, 256], tlv_san: [512, 512], tn_nung: [1024, 1024], tn_rong: [1024, 1024], tn_wall: [512, 256], tn_wstone: [256, 128], tn_dat: [256, 256], tn_vien: [256, 128] };
        if (RAWK[k]) { const c = document.createElement('canvas'); c.width = RAWK[k][0]; c.height = RAWK[k][1]; c.getContext('2d').drawImage(img, x, y, w, h, 0, 0, c.width, c.height); VL.tex['cv_' + k] = c; continue; }
        if (VL.tex[path] && VL.tex[path].image) continue;
        const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(img, x, y, w, h, 0, 0, w, h);
        const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; VL.tex[path] = t;
      }
      return pages;
    });
  }

  // ======================= HÌNH HỌC KINH THÀNH =======================
  // s, t, CL… là đv thiết kế (bố cục cũ 16000²); P() nhân KS ra đv thế giới — kinh thành giãn rộng mà nhà cửa giữ cỡ thật
  const KS = 2.2, C = { x: 8000 * KS, z: 7400 * KS }, CL = 3000;
  const AX = [0.775, 0.632], BX = [0.775, -0.632], DET = AX[0] * BX[1] - AX[1] * BX[0];
  const ST = (x, z) => { const dx = (x - C.x) / KS, dz = (z - C.z) / KS; return [(dx * BX[1] - dz * BX[0]) / DET, (AX[0] * dz - AX[1] * dx) / DET]; };
  const P = (s, t) => ({ x: C.x + (AX[0] * s + BX[0] * t) * KS, z: C.z + (AX[1] * s + BX[1] * t) * KS });
  const OLD = (x, z) => ({ x: C.x + (x - 8000) * KS, z: C.z + (z - 7400) * KS });   // toạ độ thế giới của bản cũ
  const Pa = (s, t) => { const p = P(s, t); return [p.x, p.z]; };
  const mN = (x, z) => { const [s, t] = ST(x, z); return Math.max(Math.abs(s), Math.abs(t)); };
  const inCity = (x, z, p) => mN(x, z) < CL - (p || 0);
  const NA = [0.632, -0.775], NB = [0.632, 0.775];   // pháp tuyến hướng vào trong của cạnh dọc a (tây nam) và cạnh dọc b (tây bắc)
  // ---- cổng: [s, t, cạnh ('a' | 'b'), tỉ lệ ảnh, tên] ----
  const GATES = [
    { id: 'nam', s: 0, t: -CL, e: 'a', k: 'tl_cong', sc: 0.8, name: 'Cửa Nam' },
    { id: 'dong', s: 1300, t: CL, e: 'a', k: 'tl_cong', sc: 0.74, name: 'Cửa Đông Bộ Đầu' },
    { id: 'tay', s: -CL, t: -400, e: 'b', k: 'tl_cong', sc: 0.74, name: 'Cửa Tây' },
    { id: 'dongnam', s: CL, t: 300, e: 'b', k: 'tl_cong', sc: 0.74, name: 'Cửa Đông Nam' }];
  const GLEN = 2841;   // chiều dài ảnh cổng dọc theo tường (tỉ lệ 1)
  const gateIn = (g, d) => { const p = P(g.s, g.t), n = g.e === 'a' ? NA : NB, sg = (g.e === 'a' ? (g.t < 0 ? 1 : -1) : (g.s < 0 ? 1 : -1)); return { x: p.x + n[0] * d * sg, z: p.z + n[1] * d * sg }; };
  // ---- Hoàng Thành ----
  const HC = { s: 0, t: 450 }, HL = 1100;
  const inHoang = (x, z, p) => { const [s, t] = ST(x, z); return Math.max(Math.abs(s - HC.s), Math.abs(t - HC.t)) < HL - (p || 0); };
  // ---- hào nước, sông, hồ ----
  const MOAT0 = CL + 110, MOAT1 = CL + 270;   // hào rộng ~350 đv thế giới
  const GATEW = 150;   // nửa bề ngang lối đất lát gạch cắt ngang hào ở mỗi cổng (đv thiết kế)
  const gateFill = (s, t) => GATES.some(g => g.e === 'a' ? Math.abs(s - g.s) < GATEW && Math.abs(t - g.t) < 700 : Math.abs(t - g.t) < GATEW && Math.abs(s - g.s) < 700);
  const moatD = (x, z) => { const [s, t] = ST(x, z), m = Math.max(Math.abs(s), Math.abs(t)); if (gateFill(s, t)) return 999; return Math.max(MOAT0 - m, m - MOAT1); };
  const RIVT = CL + 1950, RIVW = 620;
  const riverD = (x, z) => { const [s, t] = ST(x, z); return Math.abs(t - RIVT - 160 * Math.sin(s / 1700) - 70 * Math.sin(s / 560 + 1)) - RIVW; };
  const HOTAY = Object.assign(P(-4500, -600), { r: 980 * KS });
  const hotayD = (x, z) => { const dx = x - HOTAY.x, dz = z - HOTAY.z, a = Math.atan2(dz, dx); return hyp(dx, dz) - HOTAY.r * (1 + 0.14 * Math.sin(3 * a + 0.4) + 0.07 * Math.sin(5 * a + 1.9)); };
  const LUCTHUY = P(2100, 1080);   // ảnh hồ Lục Thủy (hồ vẽ trong ảnh); vùng chặn elip
  const lucD = (x, z) => hyp((x - LUCTHUY.x) / 1060, (z - LUCTHUY.z) / 900) - 1;
  const onBridge = (x, z, p) => BRIDGES.some(b => { const dx = x - b.x, dz = z - b.z, u = dx * b.n[0] + dz * b.n[1], v = -dx * b.n[1] + dz * b.n[0]; return Math.abs(u) < b.L / 2 + (p || 0) && Math.abs(v) < b.w / 2 + (p || 0); });
  const waterD = (x, z) => Math.min(moatD(x, z), riverD(x, z), hotayD(x, z), pondD(x, z));
  const inWater = (x, z, pad) => waterD(x, z) < (pad || 0);
  // cầu qua hào ở mỗi cổng
  // cầu đá qua hào: khối 3D đặt đúng trục cổng (ảnh cầu cũ lệch tâm so với vòm cổng)
  const BRIDGES = GATES.map(g => { const c = gateIn(g, -480), q = gateIn(g, -479), n = [q.x - c.x, q.z - c.z]; return { x: c.x, z: c.z, n, L: 900, w: 360 + 240 * g.sc, W3: 400 + 260 * g.sc }; });
  // ---- vùng ngoài thành ----
  const BEYOND = (x, z) => ST(x, z)[1] > RIVT + RIVW - 40;   // bờ bắc Sông Cái: Phòng Tuyến Như Nguyệt
  const PLAY = (x, z) => x > 700 && z > 700 && x < W - 700 && z < H - 900;
  const SPAWN = P(0, -CL - 1150);
  const BEN = P(1300, CL + 1050);                         // bến Đông Bộ Đầu (bờ nam Sông Cái)
  const BENNN = P(1300, RIVT + RIVW + 380);               // bến bờ bắc
  const NN = P(1200, RIVT + RIVW + 1500);                 // Phòng Tuyến Như Nguyệt (giữa bãi)
  const DEN2 = P(-300, RIVT + RIVW + 1900);               // đền hai vị thần bên sông
  const LANG = P(-2400, -CL - 2000);                      // làng hoa ngoài cửa Nam
  const DON = P(CL + 1700, -1200);                        // đồn quân ngoài cửa Đông Nam
  const RUNG = P(-CL - 1700, 1700);                       // rừng ven thành tây bắc
  const MOTCOT = P(-1830, -1830), THAPCHUA = P(-2500, -1760);
  const BAOTHIEN = P(2550, -1000), CHUABT = P(2600, -330);   // bản 7: khu Báo Thiên quay mặt ra đường vành đai trước
  const VM = { gate: P(-2100, 800), khue: P(-2100, 1050), gieng: P(-2100, 1290), hall: P(-2100, 1550) };   // quay mặt về phố t = 600
  const MUAROI = P(1760, -2560), CHO = P(1010, -1760);
  const HALL = P(HC.s, HC.t + 110), NGOMON = P(HC.s, HC.t - HL);
  // ---- bản 11: NGOẠI THÀNH SẦM UẤT — làng quanh kinh thành (đv thiết kế), cổng làng ở đầu đường vào (inn), ao làng (pond: ds, dt, bán kính) ----
  const VILL = [
    { id: 'kimlien', name: 'Làng Kim Liên', s: 3500, t: -4600, r: 900, inn: [2650, -4620], pond: [330, 380, 300], kind: 'lua' },
    { id: 'dongngac', name: 'Làng Đông Ngạc', s: -4600, t: -3600, r: 850, inn: [-4550, -2780], pond: [-360, -260, 280], kind: 'lua' },
    { id: 'nghitam', name: 'Làng Nghi Tàm', s: -7000, t: 1900, r: 900, inn: [-6120, 1850], pond: [120, 450, 280], kind: 'hoa' },   // bản 12: ao dời sang phải đình (trước đặt ngay trước cửa đình)
    { id: 'xomchai', name: 'Xóm Chài Sông Cái', s: -2600, t: 3780, r: 620, inn: [-1990, 3790], pond: null, kind: 'chai' },
    { id: 'thoha', name: 'Làng Gốm Thổ Hà', s: 5600, t: 2700, r: 900, inn: [4980, 2080], pond: [380, -300, 290], kind: 'gom' }
  ];
  for (const v of VILL) { const c = P(v.s, v.t); v.x = c.x; v.z = c.z; if (v.pond) { const q = P(v.s + v.pond[0], v.t + v.pond[1]); v.po = { x: q.x, z: q.z, r: v.pond[2] * KS, ph: v.s * 0.0013 }; } }
  const PONDS = VILL.filter(v => v.po).map(v => v.po);
  const pondD = (x, z) => { let d = 1e5; for (const p of PONDS) { const dx = x - p.x, dz = z - p.z; if (Math.abs(dx) > p.r * 1.7 || Math.abs(dz) > p.r * 1.7) continue; const a = Math.atan2(dz, dx); d = Math.min(d, hyp(dx, dz) - p.r * (1 + 0.12 * Math.sin(3 * a + p.ph) + 0.06 * Math.sin(5 * a + 2 * p.ph))); } return d; };
  // phố ngoại thành: d = hướng chạy, c = toạ độ cố định, a..b = khoảng dựng nhà, skip = [từ, tới] bỏ trống, side = phía có nhà (−1, 1), k = kiểu phố
  const OUTST = [
    { id: 'chonam', name: 'Chợ Cửa Nam', d: 't', c: 0, a: -5850, b: -3720, skip: [[-4500, -3860]], side: [-1, 1], k: 'cho' },
    { id: 'pheben', name: 'Phố Bến Sông', d: 's', c: 3800, a: -1650, b: 3950, skip: [[620, 2050]], side: [-1, 1], k: 'ben' },
    { id: 'phodong', name: 'Phố Cửa Đông Nam', d: 's', c: 300, a: 3620, b: 4950, skip: [], side: [1], k: 'pho' },
    { id: 'phodong2', name: 'Phố Cửa Đông Nam', d: 's', c: 300, a: 4750, b: 4950, skip: [], side: [-1], k: 'pho' }
  ];

  // ---- đường phố (đv thế giới) ----
  const L2 = (...st) => st.map(([s, t]) => Pa(s, t));
  // ---- quy hoạch đường trong kinh thành (bản 7, đv thiết kế): d = hướng chạy ('s' | 't'), c = toạ độ cố định, a..b = khoảng, w = nửa bề rộng ----
  const R_ = (d, c, a, b, w, k) => ({ d, c, a, b, w, k });
  const CITY_ROADS = [
    R_('t', 0, -CL - 1300, HC.t - HL - 700, 170, 'dai'),                                            // ngự đạo: Cửa Nam → quảng trường Ngọ Môn
    R_('s', -1350, -2850, 2850, 120, 'vanh'), R_('s', 1850, -2850, 2850, 120, 'vanh'),             // vành đai trước / sau Hoàng Thành (kéo tới chân tường)
    R_('t', -1350, -2850, 1850, 120, 'vanh'), R_('t', 1350, -2850, 1850, 120, 'vanh'),             // vành đai tây / đông (kéo xuống phố nam)
    R_('s', -400, -CL - 750, -1350, 130, 'cong'), R_('s', 300, 1350, CL + 750, 130, 'cong'), R_('t', 1300, 1850, CL + 750, 130, 'cong'),   // đường Cửa Tây, Cửa Đông Nam, Cửa Đông Bộ Đầu
    R_('s', -2150, -2850, 2850, 95, 'pho'), R_('s', 2400, -2850, 2850, 95, 'pho'),                  // phố ngang nam, phố ngang bắc
    R_('t', -700, -2850, -1350, 95, 'pho'), R_('t', 700, -2850, -1350, 95, 'pho'),                  // hai phố dọc kẹp ngự đạo
    R_('t', -2150, -2850, 600, 95, 'pho'), R_('t', -2150, 1850, 2850, 95, 'pho'),                   // phố tây (chừa khu Văn Miếu)
    R_('t', 2150, -2850, 650, 95, 'pho'), R_('t', 2150, 1850, 2850, 95, 'pho'),                     // phố đông (chừa hồ Lục Thủy)
    R_('s', 600, -2850, -1350, 95, 'pho'), R_('s', -500, 1350, 2150, 95, 'pho'), R_('t', 0, 1850, 2850, 95, 'pho')
  ];
  const ROADS = CITY_ROADS.map(r => r.d === 's' ? L2([r.a, r.c], [r.b, r.c]) : L2([r.c, r.a], [r.c, r.b])).concat([
    L2([0, -CL - 2400], [0, -CL - 1300]),                                                         // đại lộ ngoài Cửa Nam
    L2([-CL - 900, -400], [-CL - 750, -400]), L2([CL + 900, 300], [CL + 750, 300]), L2([1300, CL + 750], [1300, CL + 900]),
    L2([0, -CL - 900], [-1600, -CL - 1500], [-2400, -CL - 1900]),                             // ra làng hoa
    L2([CL + 900, 300], [CL + 1500, -600], [CL + 1700, -1100]),                               // ra đồn quân
    L2([-CL - 900, -400], [-CL - 1400, 600], [-CL - 1600, 1500]),                             // ra rừng ven thành
    L2([0, -CL - 2400], [0, -CL - 2900]),                                                         // bản 11: Chợ Cửa Nam kéo dài
    L2([-1700, 3800], [4000, 3800]),                                                              // Phố Bến Sông (ven bờ nam Sông Cái)
    L2([CL + 900, 300], [5000, 300])                                                              // Phố Cửa Đông Nam
  ]);
  const LANES = [
    L2([-CL - 900, -400], [-3700, -1500], [-4200, -1700]),
    L2([1300, RIVT + RIVW + 380], [1200, RIVT + RIVW + 1300], [-300, RIVT + RIVW + 1700]), L2([1200, RIVT + RIVW + 1300], [2600, RIVT + RIVW + 1500]),
    // bản 11: đường đất vào các làng ngoại thành
    L2([0, -4700], [1300, -4720], [2650, -4620]),                                                 // Kim Liên
    L2([-4200, -1700], [-4400, -2300], [-4550, -2780]),                                           // Đông Ngạc
    L2([-CL - 1600, 1500], [-5400, 1760], [-6120, 1850]),                                         // Nghi Tàm
    L2([-1700, 3800], [-1990, 3790]),                                                             // Xóm Chài
    L2([5000, 300], [4950, 1300], [4980, 2080]),                                                  // Thổ Hà
    L2([3500, -3700], [3500, -3300], [3700, -2600], [4300, -1600], [4700, -1100])                // Kim Liên → Đồn Lý
  ];
  const chaikin = KIT.chaikin, segIndex = KIT.segIndex, segs = [], lsegs = [];
  ROADS.forEach(r => { const p = chaikin(r); for (let i = 0; i < p.length - 1; i++) segs.push([p[i][0], p[i][1], p[i + 1][0], p[i + 1][1]]); });
  LANES.forEach(r => { const p = chaikin(chaikin(r)); for (let i = 0; i < p.length - 1; i++) lsegs.push([p[i][0], p[i][1], p[i + 1][0], p[i + 1][1]]); });
  const roadD = segIndex(segs), laneD = segIndex(lsegs);
  const pathD = (x, z) => Math.min(roadD(x, z), laneD(x, z) + 30);

  // ======================= TƯỜNG THÀNH =======================
  // ngoài: tường gạch có lỗ châu mai (城墙 jn_wall01 của Võ Lâm 2, nhuộm gạch nung đỏ) ghép nối từng đoạn dọc cạnh hình thoi
  // trong: Hoàng Thành tường vàng mái ngói (tl_tuong) thu nhỏ còn 0,46
  const WALLS = [], WALLGAP = [], WSEG = [], WSEGH = [];   // WSEG: các đoạn tường gạch ngoài (dựng khối 3D, dán vân gạch Võ Lâm 2)
  const TLW = TL_SPR.tlv_tuong, TSEG = TLW.w * 0.955 / 0.775;   // chiều dài một đoạn tường gạch theo cạnh (đv thế giới)
  function edgeWalls(s0, t0, s1, t1, fl, gaps, key, sc) {   // gaps: [[u0, u1]] theo tham số 0..1 dọc cạnh
    const L = hyp(s1 - s0, t1 - t0) * KS, ivs = []; let u = 0;
    for (const [g0, g1] of gaps.slice().sort((a, b) => a[0] - b[0])) { if (g0 > u) ivs.push([u, g0]); u = Math.max(u, g1); }
    if (u < 1) ivs.push([u, 1]);
    if (key === 'wall3d' || key === 'wall3dH') { const LST = key === 'wall3d' ? WSEG : WSEGH; for (const [a, b] of ivs) if ((b - a) * L > 150) LST.push([P(s0 + (s1 - s0) * a, t0 + (t1 - t0) * a), P(s0 + (s1 - s0) * b, t0 + (t1 - t0) * b)]); return; }
    const seg = key === 'tlv_tuong' ? TSEG * sc : 1654 * sc;
    for (const [a, b] of ivs) { const len = (b - a) * L; if (len < 150) continue; const n = Math.max(1, Math.round(len / seg)), k = len / n / seg;
      for (let i = 0; i < n; i++) { const uu = a + (b - a) * (i + 0.5) / n, p = P(s0 + (s1 - s0) * uu, t0 + (t1 - t0) * uu); WALLS.push({ key, x: p.x, z: p.z, flip: fl, s: sc * (key === 'tlv_tuong' ? k : k + 0.03) }); } }
  }
  const gapOf = (g, along, len) => { const half = GLEN * g.sc * 0.47 / (len * KS); const c = (along + len / 2) / len; WALLGAP.push(g); return [c - half, c + half]; };
  edgeWalls(-CL, -CL, CL, -CL, false, [gapOf(GATES[0], 0, 2 * CL)], 'wall3d', 1);     // tây nam (cạnh dọc s: ảnh gốc nghiêng "\\")
  edgeWalls(-CL, CL, CL, CL, false, [gapOf(GATES[1], 1300, 2 * CL)], 'wall3d', 1);     // đông bắc
  edgeWalls(-CL, -CL, -CL, CL, true, [gapOf(GATES[2], -400, 2 * CL)], 'wall3d', 1);   // tây bắc (cạnh dọc t: lật ảnh thành "/")
  edgeWalls(CL, -CL, CL, CL, true, [gapOf(GATES[3], 300, 2 * CL)], 'wall3d', 1);      // đông nam
  // Hoàng Thành: cạnh tây nam là Ngọ Môn; ba cạnh còn lại tường vàng mái ngói
  edgeWalls(HC.s - HL, HC.t + HL, HC.s + HL, HC.t + HL, false, [], 'wall3dH', 1);
  edgeWalls(HC.s - HL, HC.t - HL, HC.s - HL, HC.t + HL, true, [], 'wall3dH', 1);
  edgeWalls(HC.s + HL, HC.t - HL, HC.s + HL, HC.t + HL, true, [[0.435, 0.565]], 'wall3dH', 1);
  edgeWalls(HC.s - HL, HC.t - HL, HC.s + HL, HC.t - HL, false, [[0.285, 0.743]], 'wall3dH', 1);   // cạnh trước: hai bên Ngọ Môn
  const hoangBand = (x, z) => { const [s, t] = ST(x, z), ds = s - HC.s, dt = t - HC.t; if (Math.abs(Math.max(Math.abs(ds), Math.abs(dt)) - HL) > 24) return false;
    if (dt < -HL + 40 && ds > -420 && ds < 512) return false; if (ds > HL - 40 && Math.abs(dt) < 60) return false; return true; };   // cửa ngách phía đông
  // dải tường chặn đi (không phụ thuộc nền móng ảnh): trong ±70 đv thiết kế quanh cạnh, trừ lối cổng
  const wallBand = (x, z) => { const [s, t] = ST(x, z), m = Math.max(Math.abs(s), Math.abs(t)); if (Math.abs(m - CL) > 55) return false;
    return !GATES.some(g => g.e === 'a' ? Math.abs(t - g.t) < 120 && Math.abs(s - g.s) * KS < GLEN * g.sc * 0.2 : Math.abs(s - g.s) < 120 && Math.abs(t - g.t) * KS < GLEN * g.sc * 0.2); };   // chỉ chừa lối ở đúng cạnh có cổng (bản trước hở thêm 3 chỗ ở cạnh đối diện)

  // ======================= NƯỚC =======================
  function waterMat(tWM) {
    return new THREE.ShaderMaterial({
      uniforms: Object.assign({ uT: U.uT, uNight: { value: 0 }, tWM: { value: tWM }, uWS: { value: 1 / W } }, THREE.UniformsUtils.clone(THREE.UniformsLib.fog)), fog: true, depthWrite: false, side: THREE.DoubleSide,
      transparent: false, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      vertexShader: 'varying vec3 vW;\n#include <fog_pars_vertex>\nvoid main(){ vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;\n#include <fog_vertex>\n}',
      fragmentShader: ['uniform float uT, uNight; varying vec3 vW;', '#include <fog_pars_fragment>', KIT.WATER_GL, HK.WFX,
        'float rh(vec2 q, float t){ return wn(q * 0.032 + vec2(t * 0.16, t * 0.05)) * 0.6 + wn(q * 0.085 - vec2(t * 0.1, t * 0.27)) * 0.4; }',
        'void main(){ float t = uT * 0.001; vec2 p = vW.xz;',
        '  float d = hkWD(p), en = hkEdgeN(p), ds = d + (en - 0.5) * 30.0;',
        '  float a = smoothstep(-30.0, 22.0, ds); if (a < 0.01) discard;',
        '  vec2 dl = p - vec2(' + C.x.toFixed(1) + ', ' + C.z.toFixed(1) + '); float tt = (0.775 * dl.y - 0.632 * dl.x) / ' + (DET * KS).toFixed(4) + ';',   // toạ độ t (đv thiết kế) — bản cũ lấy nhầm trục s và chưa chia KS nên sông bị chia hai màu
        '  float isR = 0.0 * smoothstep(' + (RIVT - RIVW - 300).toFixed(1) + ', ' + (RIVT - RIVW).toFixed(1) + ', tt);',   // người dùng muốn sông xanh như hào, hồ            // Sông Cái: chảy theo hướng a
        '  vec2 q = p - vec2(0.775, 0.632) * t * 46.0 * isR;',
        '  float h0 = rh(q, t), hx = rh(q + vec2(5.0, 0.0), t), hz = rh(q + vec2(0.0, 5.0), t);',
        '  vec3 N = normalize(vec3((h0 - hx) * 1.7, 1.0, (h0 - hz) * 1.7)); vec3 V = normalize(cameraPosition - vW);',
        '  float fr = pow(1.0 - max(dot(N, V), 0.0), 2.0);',
        '  vec3 cS = mix(vec3(0.30, 0.40, 0.31), vec3(0.47, 0.40, 0.28), isR);',     // hào, hồ xanh; Sông Cái đỏ phù sa
        '  vec3 cM = mix(vec3(0.15, 0.30, 0.27), vec3(0.40, 0.30, 0.20), isR);',
        '  vec3 cD = mix(vec3(0.07, 0.18, 0.18), vec3(0.30, 0.22, 0.15), isR);',
        '  vec3 c = mix(cS, cM, smoothstep(0.0, 90.0, d)); c = mix(c, cD, smoothstep(60.0, 360.0, d));',
        '  c *= 0.92 + 0.16 * wn(p * 0.0055 + 2.0);',
        '  float cl = smoothstep(0.42, 0.86, wn(p * 0.0012 + vec2(t * 0.012, t * 0.005)) * 0.7 + wn(p * 0.004 + 3.0) * 0.3);',
        '  vec3 sky = mix(vec3(0.40, 0.52, 0.55), vec3(0.72, 0.78, 0.77), cl);',
        '  c = mix(c, sky, clamp(0.06 + fr * 0.36 + (N.x * 0.6 - N.z * 0.4) * 0.25, 0.0, 0.46) * (1.0 - isR * 0.4));',
        '  float fb = hkWD(p - vec2(0.0, 150.0)); float band = 1.0 - smoothstep(-60.0, 60.0, fb);',
        '  c = mix(c, c * vec3(0.45, 0.55, 0.5), band * 0.45);',
        '  vec3 L = normalize(vec3(-0.4, 0.75, 0.35)); float sp = pow(max(dot(reflect(-L, N), V), 0.0), 80.0);',
        '  c += vec3(1.0, 0.95, 0.8) * sp * 0.45 * (1.0 - uNight) * smoothstep(10.0, 60.0, d);',
        '  float foam = (1.0 - smoothstep(0.0, 18.0, abs(ds - 7.0 - 5.0 * sin(t * 1.3 + en * 6.0)))) * (0.55 + 0.45 * wn(p * 0.05 + t * 0.2));',
        '  c = mix(c, vec3(0.80, 0.82, 0.76), clamp(foam * 0.24, 0.0, 0.5));',
        '  c = mix(c, c * vec3(0.32, 0.4, 0.62), uNight);',
        '  { float hkA = a * mix(0.62, 0.95, smoothstep(0.0, 140.0, d)); c = hkClear(c, p, t, d, uNight, hkA); gl_FragColor = vec4(c, hkA); }', '#include <fog_fragment>', '}'].join('\n')
    });
  }
  function paddyMat() {
    const tx = n => { const t = HK.VL.T(n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t; };
    const m = new THREE.MeshLambertMaterial({ map: tx('gt/ruong_xanh.webp'), depthWrite: false, transparent: true, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, { tB: { value: tx('gt/ruong_chin.webp') }, tC: { value: tx('gt/ruong_ma.webp') }, tD: { value: tx('gt/t_mud.webp') }, uT: U.uT });
      sh.vertexShader = 'varying vec3 vPW;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvPW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
      sh.fragmentShader = 'uniform sampler2D tB, tC, tD; uniform float uT; varying vec3 vPW;\n' + KIT.NOISE_GLSL + '\n' + sh.fragmentShader.replace('#include <map_fragment>', [
        'vec2 pw = vPW.xz; vec2 cell = floor(pw / vec2(430.0, 300.0)); vec2 f = fract(pw / vec2(430.0, 300.0));',
        'float hsh = hkH(cell + 7.3); vec2 tu = pw / 380.0;',
        'vec4 cA = mapTexelToLinear(texture2D(map, tu)), cB = mapTexelToLinear(texture2D(tB, tu * 1.1)), cM = mapTexelToLinear(texture2D(tD, tu * 0.8)), cC = mapTexelToLinear(texture2D(tC, tu * 1.3));',
        'vec4 cc = hsh < 0.5 ? cA : (hsh < 0.82 ? cB : mix(cM * vec4(0.8, 0.95, 1.0, 1.0), cC, cC.a * 0.9));',
        'cc.rgb *= 0.9 + 0.2 * hkV(pw * 0.004 + cell) + 0.06 * sin(pw.x * 0.03 + uT * 0.0016) * sin(pw.y * 0.02 - uT * 0.0013);',
        'float e = min(min(f.x, 1.0 - f.x) * 430.0, min(f.y, 1.0 - f.y) * 300.0);',
        'float bund = 1.0 - smoothstep(7.0, 15.0, e + (hkV(pw * 0.05) - 0.5) * 6.0);',
        'cc.rgb = mix(cc.rgb, vec3(0.30, 0.36, 0.17), bund * 0.85);',
        'vec2 fr = vUv; float edge = min(min(fr.x, 1.0 - fr.x), min(fr.y, 1.0 - fr.y));',
        'diffuseColor *= vec4(cc.rgb, smoothstep(0.0, 0.03, edge));'].join('\n'));
    };
    m.customProgramCacheKey = () => 'tlpaddy1';
    return m;
  }
  const FIELDS = [{ x0: 1100, z0: 11400, x1: 3300, z1: 13200 }, { x0: 3600, z0: 12300, x1: 5600, z1: 14200 }, { x0: 10200, z0: 12600, x1: 12600, z1: 14300 }].map(f => { const a = OLD(f.x0, f.z0), b = OLD(f.x1, f.z1); return { x0: a.x, z0: a.z, x1: b.x, z1: b.z }; })
    .concat([[-6600, -1200, 1300, 1100], [-5600, 3300, 1500, 1100], [7400, 1000, 1500, 1200], [4700, -3050, 1350, 1100]].map(([s, t, hw, hh]) => { const c = P(s, t); return { x0: c.x - hw, z0: c.z - hh, x1: c.x + hw, z1: c.z + hh }; }));   // bản 11: đồng lúa quanh các làng
  // bản 12: ruộng xếp theo trục thửa thành hình bình hành (FG, tính lúc dựng); khoảng cách tới ruộng = khoảng cách theo hai trục thửa
  let FG = null, PADDY = null;
  const fieldD = (x, z) => { let d = 1e9;
    if (!FG) { for (const f of FIELDS) d = Math.min(d, Math.max(f.x0 - x, x - f.x1, f.z0 - z, z - f.z1)); return d; }
    for (const g of FG) { const dx = x - g.cx, dz = z - g.cz; if (Math.abs(dx) > g.R + 2000 || Math.abs(dz) > g.R + 2000) continue;
      const a = (dx * g.V[1] - dz * g.V[0]) / g.det, b = (g.U[0] * dz - g.U[1] * dx) / g.det; d = Math.min(d, Math.max(Math.abs(a) - g.SA, Math.abs(b) - g.SB)); }
    return d; };
  const inField = (x, z, p) => fieldD(x, z) < (p || 0);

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
  // dải hẹp (mạ), vừa, rộng xen nhau, một phần lúa chín vàng.
  // bản 12: cả thửa ruộng là một HÌNH BÌNH HÀNH theo hai trục thửa (cột thẳng hàng, không so le, không cắt theo khung x/z vuông) → bờ ruộng
  // ngoài cùng là bờ rơm của chính thửa; chỗ đường / lối đất đi qua thì bỏ thửa (thành lối giữa đồng). Nền bùn chỉ nằm dưới thửa (vẽ sau).
  function fieldLayout(f, rnd, M) {
    const b = M['dc_hl_ruong5']; if (!b || !b.u) return null;
    const CLS = { n: [2, 3, 10, 11], m: [4, 5, 6, 12, 13], w: [0, 1, 7, 8, 9, 14, 15] }, YEL = [0, 1, 2, 3];
    const ln = v => Math.hypot(v[0], v[1]), U = [b.u[0] / ln(b.u), b.u[1] / ln(b.u)], V = [b.v[0] / ln(b.v), b.v[1] / ln(b.v)], lu = ln(b.u), st = lu * 0.94;
    const vlen = c => CLS[c].reduce((s, j) => s + ln((M['dc_hl_ruong' + j] || b).v), 0) / CLS[c].length;
    const cx = (f.x0 + f.x1) / 2, cz = (f.z0 + f.z1) / 2, hw = (f.x1 - f.x0) / 2, hh = (f.z1 - f.z0) / 2;
    const S = (hw / (Math.abs(U[0]) + Math.abs(V[0])) + hh / (Math.abs(U[1]) + Math.abs(V[1]))) * 0.55;
    const nc = Math.max(2, Math.round((S * 2.16 - lu) / st) + 1), s0 = -(nc - 1) * st / 2, SB0 = S * 0.92;
    const rows = []; for (let t = -SB0; t < SB0;) { const c = rnd() < 0.18 ? 'n' : rnd() < 0.55 ? 'm' : 'w', vl = vlen(c); rows.push([c, t + vl / 2, vl]); t += vl * 0.93; }
    const tA = -SB0, tB = rows.length ? rows[rows.length - 1][1] + rows[rows.length - 1][2] / 2 : SB0, tm = (tA + tB) / 2;
    const g = { cx: cx + V[0] * tm, cz: cz + V[1] * tm, U, V, det: U[0] * V[1] - U[1] * V[0], SA: -s0 + lu / 2, SB: (tB - tA) / 2 };
    g.R = g.SA + g.SB;
    const tiles = [];
    for (const [c, tc] of rows) for (let k = 0; k < nc; k++) {
      const sa = s0 + k * st, x = cx + U[0] * sa + V[0] * tc, z = cz + U[1] * sa + V[1] * tc;
      const key = c === 'm' && rnd() < 0.3 ? 'dc_hl_ruongy' + YEL[(rnd() * 4) | 0] : 'dc_hl_ruong' + CLS[c][(rnd() * CLS[c].length) | 0];
      if (!PLAY(x, z) || pathD(x, z) < 150 || inWater(x, z, 90)) continue;
      const e = M[key] || b; tiles.push([key, x, z, lu * 0.5, ln(e.v) * 0.5, g]);
    }
    return { g, tiles };
  }

  // ======================= DỰNG =======================
  let LIFE = null, MQ = null, SPARK = null, WALK = false;
  async function build(WD) {
    const scene = HK.R.scene, low = HK.R.GFX.lv === 'thap', SP = HK.SP, T0 = performance.now();
    await SP.load(); SP.clear(); SP.pitch = HK.cam.pitch; WD.skipped = 0;
    if (HK.ML_ATLAS) { Object.assign(SP.man, HK.ML_ATLAS.SPR); await HK.ML_ATLAS.load(); }
    if (KIT.DT_SPR) { Object.assign(SP.man, KIT.DT_SPR); await KIT.dtAtlas(); }
    Object.assign(SP.man, TL_SPR); await tlAtlas();
    if (HK.HL && HK.HL.atlas) { Object.assign(SP.man, HK.HL.HL_SPR); await HK.HL.atlas(); }   // dùng chung ruộng, cầu, đống rơm của Hoa Lư
    const V2 = HK.MAP_VL2 ? await HK.MAP_VL2.load() : null;
    if (V2 && V2.A) for (const k in HK.MAP_VL2.MAN.up) { const e = HK.MAP_VL2.MAN.up[k]; SP.man[k] = Object.assign({ k: e.k, w: e.w, h: e.h, ax: e.ax, ay: e.ay }, e.r ? { r: e.r } : {}); }
    const ASP = V2 && V2.B && HK.ASP ? HK.ASP : null; if (ASP) ASP.items = [];
    const has = k => !!SP.man[k];
    { const RP = HK.seeded(6465); FG = []; PADDY = []; for (const f of FIELDS) { const r = fieldLayout(f, RP, SP.man); if (r) { FG.push(r.g); PADDY.push(...r.tiles); } } if (!FG.length) FG = null; }
    const Z = (name, p, r) => ({ name, x: p.x, z: p.z, r: r * KS });
    const ZONES = [
      Z('Cửa Nam', P(0, -CL), 700), Z('Đại Lộ Cửa Nam', P(0, -2200), 700), Z('Ngọ Môn', NGOMON, 600), Z('Sân Rồng', P(HC.s, HC.t - 250), 600), Z('Điện Kính Thiên', HALL, 700),
      Z('Hoàng Thành', P(HC.s, HC.t), 1500), Z('Chùa Một Cột', MOTCOT, 700), Z('Vườn Chùa Tây', THAPCHUA, 700), Z('Phố Phường', P(1500, -2300), 1100), Z('Chợ Kinh Thành', CHO, 600),
      Z('Thủy Đình Múa Rối', MUAROI, 500), Z('Hồ Lục Thủy', LUCTHUY, 1300), Z('Tháp Báo Thiên', BAOTHIEN, 600), Z('Văn Miếu – Quốc Tử Giám', P(-2150, 1200), 700),
      Z('Cửa Đông Bộ Đầu', P(1300, CL), 700), Z('Bến Đông Bộ Đầu', BEN, 700), Z('Sông Cái', P(-1500, RIVT), 2500), Z('Phòng Tuyến Như Nguyệt', NN, 1700), Z('Đền Hai Vị Thần', DEN2, 500),
      Z('Hồ Tây', HOTAY, 1300), Z('Rừng Ven Thành', RUNG, 1200), Z('Làng Hoa Ngoài Thành', LANG, 1100), Z('Đồn Quân Lý', DON, 900), Z('Hào Thành', P(-CL - 300, 1500), 600),
      Z('Phố Hàng Đường Cái', P(1700, -2650), 900), Z('Khu Đền Chùa', P(-1900, -1900), 1300), Z('Phường Dân Cư', P(0, 2350), 1100), Z('Phố Văn Miếu', P(-2200, 300), 800), Z('Bến Thuyền Sông Cái', BEN, 900),
      ...VILL.map(v => Z(v.name, v, Math.min(v.r * 1.15, 880))), Z('Chợ Cửa Nam', P(0, -4900), 900), Z('Phố Bến Sông', P(-300, 3800), 900), Z('Phố Cửa Đông Nam', P(4300, 300), 700),
      Z('Kinh Thành Thăng Long', C, 3600), Z('Ngoại Thành Thăng Long', C, 30000)
    ];

    // ---- mặt nạ nền ----
    const MS = low ? 512 : 1024, ma = new Uint8ClampedArray(MS * MS * 4), mb = new Uint8ClampedArray(MS * MS * 4);
    const yards = [[DON.x, DON.z, 900, 0.65], [LANG.x, LANG.z, 900, 0.4], [NN.x, NN.z, 1300, 0.55], [BEN.x, BEN.z, 600, 0.55], [BENNN.x, BENNN.z, 500, 0.5], [DEN2.x, DEN2.z, 500, 0.5]];
    for (const v of VILL) { yards.push([v.x, v.z, v.r * KS * 0.55, 0.42]); const g = P(v.s + (v.inn[0] - v.s) * 0.55, v.t + (v.inn[1] - v.t) * 0.55); yards.push([g.x, g.z, 520, 0.35]); }   // sân đình, ngõ làng
    for (const o of OUTST) for (let u = o.a; u <= o.b; u += 260) { const p = o.d === 't' ? P(o.c, u) : P(u, o.c); yards.push([p.x, p.z, 560, 0.5]); }   // phố ngoại thành: đất nện hai bên đường
    for (let j = 0; j < MS; j++) for (let i = 0; i < MS; i++) {
      const x = (i + 0.5) / MS * W, z = (j + 0.5) / MS * H, p = (j * MS + i) * 4, m = mN(x, z);
      const f1 = HK.fbm(x / 1500 + 4, z / 1500 - 2, 3), f2 = HK.fbm(x / 1100 + 13, z / 1100 - 4, 3), f3 = HK.fbm(x / 520 - 3, z / 520 + 11, 2);
      let dark = sm(0.0, 0.36, f1) * 0.7; dark += 0.4 * HK.softOut(PLAY, x, z); if (hyp(x - RUNG.x, z - RUNG.z) < 1500) dark += 0.4;
      let dry = Math.max(sm(0.15, 0.45, f2) * 0.6, sm(0.3, 0.55, f3) * 0.45);
      let dirt = sm(0.5, 0.7, f3) * 0.2;
      if (m < CL + 100) dirt = Math.max(dirt, (0.48 + 0.12 * HK.noise(x / 260, z / 260)) * sm(CL + 100, CL - 150, m));   // trong thành: đất nện
      if (inHoang(x, z, -60)) dirt = Math.max(dirt, 0.85);
      for (const y of yards) { if (Math.abs(x - y[0]) > y[2] || Math.abs(z - y[1]) > y[2]) continue; const d = hyp(x - y[0], (z - y[1]) * 1.2); if (d < y[2]) dirt = Math.max(dirt, sm(y[2], y[2] * 0.4, d) * y[3]); }
      const rd = roadD(x, z), ld = laneD(x, z);
      const rw = (m < CL ? 150 : 80) + 12 * HK.noise(x / 420 + 1.3, z / 420 - 7.1), lw = 40 + 9 * HK.noise(x / 300 - 4.2, z / 300 + 2.6);
      const rsR = rw - rd, rsL = lw - ld, rs = Math.max(rsR, rsL);
      let mud = 0, wet = 0;
      let wd0 = waterD(x, z); if (wd0 < 300) wd0 += 14 * HK.noise(x / 300 + 3.7, z / 300 - 1.9);
      if (wd0 < 260) { wet = Math.max(wet, sm(260, 0, wd0) * 0.55); mud = Math.max(mud, sm(170, 0, wd0) * 0.6); }
      if (wd0 < 0) { mud = 1; wet = 0.8; }
      if (riverD(x, z) < 520) { mud = Math.max(mud, 0.7 * sm(520, 80, riverD(x, z))); dry = Math.max(dry, 0.3); }   // bãi phù sa Sông Cái
      { const lu = lucD(x, z); if (lu < 0.55) {   // bản 12: quanh hồ Lục Thủy là bãi cỏ xen đất nâu (không lát gạch) nối liền bờ cỏ vẽ sẵn của hồ
          const wr = sm(0.55, 0.22, lu), nb = HK.fbm(x / 340 + 2.1, z / 340 - 5.3, 2);
          dirt = dirt * (1 - wr) + wr * (0.06 + 0.5 * sm(0.5, 0.78, nb)); dark = dark * (1 - wr) + wr * (0.18 + 0.25 * sm(0.4, 0.2, nb)); dry = dry * (1 - wr) + wr * 0.35 * sm(0.3, 0.6, f3); } }
      ma[p] = HK.clamp(dark, 0, 1) * 255; ma[p + 1] = HK.clamp(dry, 0, 1) * 255; ma[p + 2] = HK.clamp(dirt, 0, 1) * 255; ma[p + 3] = HK.clamp((rs + 60) / 180, 0, 1) * 255;
      mb[p] = mud * 255; mb[p + 1] = wet * 255; mb[p + 2] = HK.clamp((120 - waterD(x, z)) / 480, 0, 1) * 255; mb[p + 3] = (m < CL ? 0 : 1) * HK.clamp((rsR - rsL + 25) / 30, 0, 1) * sm(-80, -20, rsR) * 255;
    }
    // bản 12: bùn ẩm chỉ ngay dưới các thửa ruộng (mép thửa thu vào), không còn mảng nền vuông quanh ruộng
    if (PADDY) { const cl = W / MS;
      for (const [, px, pz, hu, hv, g] of PADDY) { const r = hu + hv;
        for (let j = Math.max(0, Math.floor((pz - r) / cl)); j <= Math.min(MS - 1, Math.floor((pz + r) / cl)); j++) for (let i = Math.max(0, Math.floor((px - r) / cl)); i <= Math.min(MS - 1, Math.floor((px + r) / cl)); i++) {
          const dx = (i + 0.5) * cl - px, dz = (j + 0.5) * cl - pz, a = (dx * g.V[1] - dz * g.V[0]) / g.det, b = (g.U[0] * dz - g.U[1] * dx) / g.det, k = Math.max(Math.abs(a) / (hu * 0.93), Math.abs(b) / (hv * 0.9));
          if (k > 1) continue; const p = (j * MS + i) * 4, v = sm(1, 0.82, k); mb[p] = Math.max(mb[p], v * 0.5 * 255); mb[p + 1] = Math.max(mb[p + 1], v * 0.25 * 255); ma[p + 2] = Math.min(ma[p + 2], (1 - v) * 255); } } }
    HK.blurMask(ma, MS, W, [0, 1, 2], 110); HK.blurMask(mb, MS, W, [0, 1], 70);   // bản 391: mảng nền loang dần
    const maskA = new THREE.DataTexture(ma, MS, MS, THREE.RGBAFormat), maskB = new THREE.DataTexture(mb, MS, MS, THREE.RGBAFormat);
    for (const t of [maskA, maskB]) { t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; }
    const gpl = new THREE.PlaneGeometry(W, H); gpl.rotateX(-Math.PI / 2); gpl.translate(W / 2, 0, H / 2);
    const ground = new THREE.Mesh(gpl, KIT.groundMaterial(maskA, maskB, { k: W / 512 })); ground.receiveShadow = true; ground.renderOrder = -2; scene.add(ground); WD.ground = ground;
    const far = new THREE.Mesh(new THREE.PlaneGeometry(80000, 80000).rotateX(-Math.PI / 2).translate(W / 2, -6, H / 2), new THREE.MeshLambertMaterial({ color: 0x4c6638, depthWrite: false }));
    far.renderOrder = -3; scene.add(far);
    WD.mask = { a: ma, b: mb, n: MS };

    // ---- nước: hào, Sông Cái, Hồ Tây ----
    const wm = waterMat(maskB); HK.on('night', k => wm.uniforms.uNight.value = k);
    { const g = new THREE.PlaneGeometry(W + 6000, H + 6000); g.rotateX(-Math.PI / 2); g.translate(W / 2, WATER_Y, H / 2); const m = new THREE.Mesh(g, wm); m.renderOrder = -1.2; m.frustumCulled = false; scene.add(m); }
    WD.blockFn((x, z) => (inWater(x, z, -22) && !onBridge(x, z)) || !PLAY(x, z) || lucD(x, z) < -0.05 || wallBand(x, z) || hoangBand(x, z));
    // ---- nền kinh thành (bản 7): lát gạch đất nung vuông; đường phố lát chéo, bó vỉa đá hai mép; gốc cây ô đất bó vỉa; lối đá; gạch hoa rồng ----
    //      mặt nạ vẽ theo toạ độ thiết kế (s, t) nên mép đường, vỉa luôn sắc; dữ liệu mặt nạ điền sau khi quy hoạch xong (cuối phần phố phường)
    const FLOOR = { MN: low ? 1024 : 2048, S0: -4600, SP: 9200 };
    { const T = HK.VL.tex, ctex = (k, f) => { const c = T['cv_' + k]; if (!c) return null; const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.encoding = THREE.sRGBEncoding; t.anisotropy = 8; return t; };
      const tN = ctex('tn_nung'), tC = ctex('tn_wstone'), tS = ctex('tn_dat'), tP = ctex('tlv_san');
      const BS = low ? 256 : 512, bk = new Uint8Array(BS * BS * 4);
      for (let j = 0; j < BS; j++) for (let i = 0; i < BS; i++) {
        const x = (i + 0.5) / BS * W, z = (j + 0.5) / BS * H, q = (j * BS + i) * 4, m = mN(x, z);
        let a = sm(CL - 15, CL - 110, m);
        a = Math.max(a, sm(1100, 600, hyp(x - SPAWN.x, (z - SPAWN.z) * 1.2)) * 0.9, sm(900, 450, hyp(x - BEN.x, (z - BEN.z) * 1.2)) * 0.85);
        const f = HK.fbm(x / 900 + 7, z / 900 - 3, 3), f2 = HK.fbm(x / 260 - 2, z / 260 + 5, 2);
        for (const g of GATES) { const p0 = gateIn(g, -1500), p1 = gateIn(g, 400), ux = p1.x - p0.x, uz = p1.z - p0.z, L2 = ux * ux + uz * uz, k = HK.clamp(((x - p0.x) * ux + (z - p0.z) * uz) / L2, 0, 1), dd = hyp(x - p0.x - ux * k, z - p0.z - uz * k); a = Math.max(a, sm(GATEW * KS + 40, GATEW * KS - 20, dd)); }   // lối cổng lát gạch tới tận ngoài hào
        if (waterD(x, z) < 30 || lucD(x, z) < 0.12) a = 0;
        a *= sm(0.24, 0.52, lucD(x, z) + 0.05 * (f2 - 0.5));   // bản 12: bỏ gạch quanh hồ Lục Thủy (mép gạch mềm, lượn theo nhiễu)
        bk[q] = HK.clamp(a, 0, 1) * 255; bk[q + 1] = HK.clamp(0.5 + 0.5 * (f2 - 0.5) + 0.25 * (f - 0.5), 0, 1) * 255; bk[q + 2] = 0; bk[q + 3] = 255;
      }
      const bmT = new THREE.DataTexture(bk, BS, BS, THREE.RGBAFormat); bmT.magFilter = bmT.minFilter = THREE.LinearFilter; bmT.needsUpdate = true;
      const mk = new Uint8Array(FLOOR.MN * FLOOR.MN * 4), mkT = new THREE.DataTexture(mk, FLOOR.MN, FLOOR.MN, THREE.RGBAFormat); mkT.magFilter = THREE.LinearFilter; mkT.minFilter = THREE.LinearFilter; FLOOR.mk = mk; FLOOR.tex = mkT;
      const c0 = P(-CL - 700, -CL - 1400), c1 = P(CL + 700, -CL - 1400), c2 = P(CL + 700, CL + 700), c3 = P(-CL - 700, CL + 700);
      const xs = [c0.x, c1.x, c2.x, c3.x], zs = [c0.z, c1.z, c2.z, c3.z], x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs);
      const gg = new THREE.PlaneGeometry(x1 - x0, z1 - z0, 1, 1); gg.rotateX(-Math.PI / 2); gg.translate((x0 + x1) / 2, 1.2, (z0 + z1) / 2);
      const pos = gg.attributes.position, uv = gg.attributes.uv, TILE = 560;   // một viên gạch đất nung ≈ 93 đv; ảnh vân 6 × 6 viên
      for (let k = 0; k < pos.count; k++) { const [s, t] = ST(pos.getX(k), pos.getZ(k)); uv.setXY(k, s * KS / TILE, t * KS / TILE); }
      const bm = new THREE.MeshLambertMaterial({ map: tN, color: 0xffffff, transparent: false, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor });
      bm.onBeforeCompile = sh => {
        Object.assign(sh.uniforms, { tBM: { value: bmT }, tMk: { value: mkT }, tCurb: { value: tC || tN }, tSoil: { value: tS || tN }, tStone: { value: tP || tC || tN }, uWH: { value: new THREE.Vector2(W, H) }, uK: { value: TILE / KS }, uS0: { value: FLOOR.S0 }, uSP: { value: FLOOR.SP } });
        sh.vertexShader = 'varying vec2 vWXZ;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvWXZ = (modelMatrix * vec4(position, 1.0)).xz;');
        sh.fragmentShader = 'uniform sampler2D tBM, tMk, tCurb, tSoil, tStone; uniform vec2 uWH; uniform float uK, uS0, uSP; varying vec2 vWXZ;\n' + sh.fragmentShader.replace('#include <map_fragment>', [
          '#include <map_fragment>',
          'vec2 hkST = vUv * uK; vec4 mk = texture2D(tMk, (hkST - uS0) / uSP); vec4 bmk = texture2D(tBM, vWXZ / uWH);',
          'diffuseColor.a = max(diffuseColor.a * bmk.r, max(mk.r, mk.g));',   // đường, vỉa luôn đặc (lối cổng sắc nét)
          'vec2 ud = mat2(0.7071, 0.7071, -0.7071, 0.7071) * vUv * 1.5;',
          'vec3 cD = mapTexelToLinear(texture2D(map, ud)).rgb * vec3(0.66, 0.6, 0.56);',
          'vec3 cC = mapTexelToLinear(texture2D(tCurb, vUv * vec2(4.0, 4.0))).rgb * 1.12;',
          'vec3 cS = mapTexelToLinear(texture2D(tSoil, vUv * 2.6)).rgb;',
          'vec3 cP = mapTexelToLinear(texture2D(tStone, vUv * 1.3)).rgb * vec3(0.98, 0.96, 0.92);',
          'vec3 col = diffuseColor.rgb;',
          'col = mix(col, cD, mk.r); col = mix(col, cP, mk.a); col = mix(col, cS, mk.b);',   // viền: dải gạch hoa sen dựng riêng (WD.curbs)
          'col *= mix(0.84, 1.08, bmk.g);',
          'diffuseColor.rgb = col;'].join('\n')); };
      bm.customProgramCacheKey = () => 'tlfloor7';
      const bmesh = new THREE.Mesh(gg, bm); bmesh.renderOrder = -1.9; bmesh.receiveShadow = true; scene.add(bmesh); WD.brick = bmesh; }
    // ruộng làng hoa


    // ======================= CẢNH VẬT =======================
    const ADJK = { build: 1.0, prop: 1, tree: 0.93, bamboo: 0.93, bush: 0.85, grass: 0.75, flat: 1 };
    const ITEMS = [];
    const TLS = /^tl_(pho|kho|quan|hoquan|nhaL|dinh|denht|tamquan|vanmieu|thapchua|muaroi|motcot|baothien|cuatron|congben|dien2|dien3)/;   // nhà ảnh riêng thu nhỏ cho cân với nhà Võ Lâm 2
    const A = (k, x, z, o) => { o = o || {}; if (!has(k)) return null; const e = SP.man[k], tl = /^(tl_|tlv_|tn_|hl_|dc_hl_)/.test(k), o2 = Object.assign(tl ? { raw: true } : {}, o, { s: (o.s || 1) * (tl ? (TLS.test(k) ? 0.82 : 1) : ADJK[e.k] || 1) }); const it = SP.add(k, x, z, o2); if (!it) return null; const d = { key: k, x, z, s: it.s, flip: it.flip, e: it.e, o }; ITEMS.push(d); return d; };
    const AP = (k, s, t, o) => { const p = P(s, t); return A(k, p.x, p.z, o); };
    const FREE = new Set(), ck = (i, j) => i * 100000 + j;
    const mark = (x, z, r) => { for (let i = Math.floor((x - r) / 160); i <= Math.floor((x + r) / 160); i++) for (let j = Math.floor((z - r) / 160); j <= Math.floor((z + r) / 160); j++) FREE.add(ck(i, j)); };
    const free = (x, z) => !FREE.has(ck(Math.floor(x / 160), Math.floor(z / 160)));
    const plazaNM = (x, z) => { const [s, t] = ST(x, z); return Math.abs(s - HC.s) < 680 && t > HC.t - HL - 1050 && t < HC.t - HL + 60; };   // quảng trường trước Ngọ Môn: để trống
    const okSpot = (x, z, rd) => PLAY(x, z) && !inWater(x, z, 60) && pathD(x, z) > (rd || 90) && !WD.blocked(x, z) && free(x, z) && !onBridge(x, z, 80) && lucD(x, z) > 0.12 && !plazaNM(x, z);
    const clearLine = (x, z, n, len, half) => { for (let k = -len; k <= len; k += 25) for (let j = -half; j <= half; j += 25) { const c = WD.cellAt(x + n[0] * k - n[1] * j, z + n[1] * k + n[0] * j); if (c >= 0) WD.grid[c] = 0; } };

    if (PADDY) { const RP = HK.seeded(6466), rp = (a, b) => a + RP() * (b - a), pk = L => { L = L.filter(has); return L.length ? L[(RP() * L.length) | 0] : null; };
      for (const [k, x, z] of PADDY) A(k, x, z, { block: false, s: 1.0 });
      // bờ ngoài ruộng: cỏ, bụi, lau thưa dọc bốn cạnh (nối nền cỏ với bờ rơm của thửa); vài đống rơm
      const EDGE = ['co1', 'co2', 'co3', 'co4', 'v2_co0', 'v2_co1', 'v2_co2', 'bui2', 'bui4', 'v2_bui0', 'v2_bui1', 'co1', 'co3'];
      for (const g of FG) { const C4 = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => [g.cx + g.U[0] * g.SA * u + g.V[0] * g.SB * v, g.cz + g.U[1] * g.SA * u + g.V[1] * g.SB * v]);
        for (let e = 0; e < 4; e++) { const [ax, az] = C4[e], [bx, bz] = C4[(e + 1) % 4], L = hyp(bx - ax, bz - az), mx = (ax + bx) / 2 - g.cx, mz = (az + bz) / 2 - g.cz, ml = hyp(mx, mz) || 1;
          for (let d = rp(0, 120); d < L; d += rp(110, 200)) { const o = rp(40, 120), x = ax + (bx - ax) * d / L + mx / ml * o, z = az + (bz - az) * d / L + mz / ml * o;
            if (!PLAY(x, z) || inWater(x, z, 40) || pathD(x, z) < 70 || WD.blocked(x, z) || RP() < 0.25) continue; A(pk(EDGE), x, z, { block: false, s: rp(0.7, 1.0), flip: RP() < 0.5 }); } }
        for (let k = 0; k < 2; k++) { const u = rp(-1, 1), v = RP() < 0.5 ? -1 : 1, o = rp(150, 230), x = g.cx + g.U[0] * g.SA * u + g.V[0] * (g.SB + o) * v, z = g.cz + g.U[1] * g.SA * u + g.V[1] * (g.SB + o) * v;
          if (PLAY(x, z) && !inWater(x, z, 80) && pathD(x, z) > 120 && !WD.blocked(x, z)) A(RP() < 0.5 ? 'hl_rom0' : 'hl_rom1', x, z, { s: rp(0.85, 1.05), flip: RP() < 0.5 }); } } }
    // ---- tường, cổng, hào ----
    for (const w of WALLS) A(w.key, w.x, w.z, w.key === 'tlv_tuong' ? { s: w.s, flip: w.flip, block: false } : { s: w.s, flip: w.flip, shrink: 1.03 });
    // ---- tường thành ngoài & Hoàng Thành: khối 3D liền mạch ----
    // ngoài: vân tường cánh cổng tl_cong (gạch đỏ, phù điêu sen, chân đá) + lỗ châu mai đá kem — cao bằng cánh cổng
    // Hoàng Thành: vân tường tl_tuong (trát vàng, mái ngói đỏ, chân đá)
    { const T = HK.VL.tex, tx = (k, rep) => { const c = T['cv_' + k]; if (!c) return null; const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; t.wrapT = rep ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping; t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; return t; };
      const G = () => ({ pos: [], nor: [], uv: [] });
      const LC = h => new THREE.Color(h).convertSRGBToLinear();   // màu hex (sRGB) -> tuyến tính, không thì bị nhạt bệch
      const quad = (g, a, b, c, d, n, ua, va, ub, vb) => { for (const [p, u, v] of [[a, ua, va], [b, ub, va], [c, ub, vb], [a, ua, va], [c, ub, vb], [d, ua, vb]]) { g.pos.push(p[0], p[1], p[2]); g.nor.push(n[0], n[1], n[2]); g.uv.push(u, v); } };
      // hộp theo hướng (dx, dz): dài w, cao h, dày d, đáy y0; vân: TU đv/lần lặp ngang, TV đv cao ứng 1 lần dọc; top: [v0, v1] dải vân mặt trên
      const box = (g, cx, cz, dx, dz, w, h, d, y0, TU, TV, u0, top) => {
        const nx = -dz, nz = dx, hw = w / 2, hd = d / 2, y1 = y0 + h, V = (a, b, y) => [cx + dx * a + nx * b, y, cz + dz * a + nz * b];
        const vb = TV ? 0 : 0, vt = TV ? h / TV : 1, ua = u0 - hw / TU, ub = u0 + hw / TU, ta = hd / TU;
        quad(g, V(-hw, hd, y0), V(hw, hd, y0), V(hw, hd, y1), V(-hw, hd, y1), [nx, 0, nz], ua, vb, ub, vt);
        quad(g, V(hw, -hd, y0), V(-hw, -hd, y0), V(-hw, -hd, y1), V(hw, -hd, y1), [-nx, 0, -nz], ua, vb, ub, vt);
        quad(g, V(-hw, -hd, y0), V(-hw, hd, y0), V(-hw, hd, y1), V(-hw, -hd, y1), [-dx, 0, -dz], -ta, vb, ta, vt);
        quad(g, V(hw, hd, y0), V(hw, -hd, y0), V(hw, -hd, y1), V(hw, hd, y1), [dx, 0, dz], -ta, vb, ta, vt);
        const t0 = top ? top[0] : 0.5, t1 = top ? top[1] : 0.55; quad(g, V(-hw, hd, y1), V(hw, hd, y1), V(hw, -hd, y1), V(-hw, -hd, y1), [0, 1, 0], ua, t0, ub, t1); };
      const mesh = (g, mat, ro) => { if (!g.pos.length) return null; const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(g.pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(g.nor, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(g.uv, 2));
        const m = new THREE.Mesh(geo, mat); m.castShadow = m.receiveShadow = true; m.renderOrder = ro; scene.add(m); return m; };
      HK.TL_BOX = { G, box, mesh };
      // tường thành ngoài (bản 7): vân cắt từ ảnh đoạn tường của chủ dự án (gạch xám nâu, lỗ châu mai đứng, chân đá, gờ đá) — dựng khối 3D liền
      //   lỗ châu mai lớn chỉ ở mép ngoài; mép trong là bờ tường thấp; đỉnh tường lát đá
      const WH = 290, WT = 150, TU = 540, gW = G(), gM = G(), gC = G();
      const outN = (cx, cz, dx, dz) => ((-dz) * (cx - C.x) + dx * (cz - C.z)) > 0 ? 1 : -1;
      for (const [A0, B0] of WSEG) { const len = hyp(B0.x - A0.x, B0.z - A0.z), dx = (B0.x - A0.x) / len, dz = (B0.z - A0.z) / len, cx = (A0.x + B0.x) / 2, cz = (A0.z + B0.z) / 2, so = outN(cx, cz, dx, dz);
        box(gW, cx, cz, dx, dz, len, WH, WT, 0, TU, WH, len / 2 / TU, [0.02, 0.1]);
        box(gC, cx, cz, dx, dz, len + 6, 10, WT + 8, WH - 10, 160, 0, 0);   // gờ đá đỉnh tường
        for (const sd of [-1, 1]) { const o = sd * (WT / 2 - 14), out = sd === so; box(gM, cx - dz * o, cz + dx * o, dx, dz, len, out ? 30 : 34, 28, WH, 160, 0, 0);
          if (out) for (let a = -len / 2 + 70; a < len / 2 - 60; a += 210) box(gM, cx + dx * a - dz * o, cz + dz * a + dx * o, dx, dz, 110, 78, 30, WH + 30, 110, 0, 0); } }
      for (const k of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const c = P(k[0] * (CL + 8), k[1] * (CL + 8)); box(gW, c.x, c.z, AX[0], AX[1], 380, WH + 50, 380, 0, TU, WH + 50, 0.3, [0.02, 0.1]);
        box(gC, c.x, c.z, AX[0], AX[1], 388, 10, 388, WH + 40, 160, 0, 0);
        for (let i = 0; i < 4; i++) for (let a = -140; a <= 140; a += 140) { const d = i % 2 ? AX : BX, n = i % 2 ? BX : AX, sd = i < 2 ? 1 : -1; box(gM, c.x + n[0] * sd * 176 + d[0] * a, c.z + n[1] * sd * 176 + d[1] * a, d[0], d[1], 96, 80, 30, WH + 50, 110, 0, 0); } }
      const WH2 = 250, WT2 = 70, TU2 = 500, gH = G(), gHt = G();
      for (const [A0, B0] of WSEGH) { const len = hyp(B0.x - A0.x, B0.z - A0.z), dx = (B0.x - A0.x) / len, dz = (B0.z - A0.z) / len;
        box(gH, (A0.x + B0.x) / 2, (A0.z + B0.z) / 2, dx, dz, len + 30, WH2, WT2, 0, TU2, WH2, len / 2 / TU2, [0.97, 0.99]); }
      const tW = tx('tn_wall', true), tSt = tx('tn_wstone', true), tH = tx('tlv_thoang', false);
      WD.wall3d = [mesh(gW, new THREE.MeshLambertMaterial(tW ? { map: tW } : { color: LC(0x8a7a66) }), -1.15), mesh(gM, new THREE.MeshLambertMaterial(tSt ? { map: tSt } : { color: LC(0xa49480) }), -1.15), mesh(gC, new THREE.MeshLambertMaterial(tSt ? { map: tSt, color: LC(0xf2eee6) } : { color: LC(0xb8ab98) }), -1.15),
        mesh(gH, new THREE.MeshLambertMaterial(tH ? { map: tH } : { color: LC(0xd2ad6c) }), -1.15)];
    }
        for (const g of GATES) { const p = P(g.s, g.t), off = 111 * g.sc / 0.8, d = g.e === 'a' ? AX : [-BX[0], -BX[1]]; A(g.k, p.x + d[0] * off, p.z + d[1] * off, { s: g.sc, flip: g.e === 'b', shrink: 0.98 }); mark(p.x, p.z, 500); }
    AP('tl_ngomon', HC.s + 45, HC.t - HL, { s: 0.78, shrink: 0.97 });   // ảnh đã sửa: lầu Ngũ Phụng nằm giữa cửa chính; dời 45 để cửa chính đúng trục ngự đạo
    AP('tl_cuatron', HC.s + HL, HC.t, { s: 1.0, flip: true, shrink: 0.98 });   // Đông Hoa Môn: cửa tròn lấp chỗ hở tường phía đông
    // mở lối qua các cổng và Ngọ Môn
    for (const g of GATES) { const p = P(g.s, g.t), n = g.e === 'a' ? NA : NB; clearLine(p.x, p.z, n, 620, 120); }
    { const n = NA; clearLine(NGOMON.x, NGOMON.z, n, 560, 150); clearLine(P(HC.s + HL, HC.t).x, P(HC.s + HL, HC.t).z, NB, 400, 110); }
   // cầu đá qua hào (低级石桥, Võ Lâm 2)

    // ---- Hoàng Thành (bản 7): Điện Kính Thiên mới (ảnh chủ dự án: nền đá cao, bốn thềm rồng, mái ngói vàng hai tầng) giữa sân rồng lát đất nung;
    //      bốn điện phụ mái ngói xanh quay vào sân, hậu điện, lầu chuông – lầu trống hai góc trước, ngự đạo lát đá có gạch hoa rồng, đèn đá hai hàng ----
    const PFOLK = [], CPL = { pits: [], paths: [], meds: [] };   // gốc cây, lối đá, gạch hoa rồng (vẽ vào mặt nạ nền ở cuối)
    { const KSC = 0.85, KT = P(HC.s, HC.t + 260), t0 = HC.t + 260 - 187 * KSC;   // t0: mép trước nền điện (thềm rồng nhô ra trước ~220)
      A('tn_dien_kt', KT.x, KT.z, { s: KSC }); mark(KT.x, KT.z, 1500);
      const it2 = (k, s, t, o) => { const it = AP(k, s, t, o || {}); if (it) mark(it.x, it.z, 420); return it; };
      // điện phụ mái xanh hai bên quay vào sân: tây ảnh trước (mặt tiền hướng đông), đông ảnh sau (thấy hông và lưng)
      for (const sx of [-1, 1]) for (const t of [HC.t - 480, HC.t + 200]) it2(sx < 0 ? 'tn_dienx_f' : 'tn_dienx_b', HC.s + sx * 900, t, {});
      it2('tn_dienx_f', HC.s, HC.t + 640, { s: 0.9, flip: true });                                   // hậu điện quay mặt về sân
      for (const sx of [-1, 1]) it2('tn_lauchuong', HC.s + sx * 620, HC.t - HL + 230, { flip: sx > 0 });   // lầu chuông (tây), lầu trống (đông)
      // ngự đạo trong sân: lối đá, gạch hoa rồng, đèn đá hai hàng
      CPL.paths.push([HC.s - 95, HC.t - HL, HC.s + 95, t0 - 180]);
      for (let t = HC.t - HL + 110; t < t0 - 280; t += 165) CPL.meds.push([HC.s, t, 70]);
      for (let t = HC.t - HL + 100; t < t0 - 300; t += 130) for (const sx of [-1, 1]) AP('tn_denda', HC.s + sx * 200, t, { flip: sx > 0 });
      // cây ở các góc sân, trồng trong ô đất bó vỉa
      for (const [s, t, k] of [[-960, HC.t - HL + 150, 'hoe'], [960, HC.t - HL + 150, 'hoe'], [-960, HC.t + HL - 150, 'phuong'], [960, HC.t + HL - 150, 'phuong'], [-560, HC.t + HL - 140, 'hoe'], [560, HC.t + HL - 140, 'hoe']]) { CPL.pits.push([s, t]); AP(k, s, t, { s: 0.85, flip: s > 0 }); }
      // người trong sân: lính gác hai bên cửa, hai hàng lính dọc sân, hàng quan văn trước thềm rồng
      for (const sx of [-1, 1]) PFOLK.push(['glb/vebinh~h20', P(HC.s + sx * 320, HC.t - HL + 120), sx > 0 ? -0.9 : 0.9]);
      for (let i = 0; i < 3; i++) for (const sx of [-1, 1]) PFOLK.push([i % 2 ? 'glb/linhgac~h20' : 'glb/vebinh~h200', P(HC.s + sx * 470, HC.t - HL + 300 + i * 150), sx > 0 ? -0.9 : 0.9]);
      for (let i = 0; i < 3; i++) for (const sx of [-1, 1]) PFOLK.push([sx < 0 ? 'glb/quanvan~h30' : 'glb/quanvan', P(HC.s + sx * (170 + i * 110), t0 - 280), 0.15]);
    }

    // (bản 7: đại lộ, chùa Một Cột, phố phường, chợ, Báo Thiên, hồ Lục Thủy, Văn Miếu dựng trong phần quy hoạch kinh thành phía dưới)

    // ---- bến Đông Bộ Đầu, thuyền trên Sông Cái ----
    A('cong_ben', BEN.x - 120, BEN.z - 120, { s: 1.0 });
    for (const [s, dt, k, f] of [[600, -380, 'thuyen_mai', 0], [1900, -300, 'dt_mui0', 1], [-600, -200, 'thuyen_chai', 0], [2900, 120, 'dt_mui1', 1], [-1800, 60, 'thuyen_mai', 1], [3800, -150, 'dt_nan1', 0], [-3200, 250, 'dt_nan0', 1], [4600, 100, 'thuyen_mai', 0]]) { const p = P(s, RIVT + dt); A(k, p.x, p.z, { s: 1.0, flip: !!f, block: false, refl: true }); }
    for (const [ds, dt, k] of [[-500, -200, 'kho_lua'], [400, -120, 'thung_chai'], [-200, 200, 'luoi_ca'], [700, 120, 'gian_bau']]) { const p = P(1300 + ds, CL + 1050 + dt); if (okSpot(p.x, p.z, 50)) A(k, p.x, p.z, { flip: R() < 0.5 }); }

    // ---- Phòng Tuyến Như Nguyệt (bờ bắc): rào cọc ven sông, trại, đền ----
    for (let s = -3600; s < 4600; s += 170) { const p = P(s, RIVT + RIVW + 170 + 30 * Math.sin(s / 500)); if (PLAY(p.x, p.z) && Math.abs(s - 1300) > 260) A('rao_coc', p.x, p.z, { s: 0.95, flip: R() < 0.5 }); }
    A('doanh_trai', NN.x + 300, NN.z - 400, { s: 0.75 });
    for (const [ds, dt, k] of [[-900, 300, 'nt_dan1'], [900, 400, 'nt_dan2'], [-300, 900, 'nt_thapcanh'], [1500, -200, 'lau_no'], [-1600, -100, 'nt_dan2'], [400, 1100, 'cot_co']]) { const p = P(1200 + ds, RIVT + RIVW + 1500 + dt); A(k, p.x, p.z, { s: 0.82, flip: ds > 0 }); }
    A('tl_dien3', DEN2.x, DEN2.z, { s: 0.7 }); mark(DEN2.x, DEN2.z, 450);
    for (const [ds, dt] of [[-350, 250], [350, 300]]) { const p = P(-300 + ds, RIVT + RIVW + 1900 + dt); A('tl_den2', p.x, p.z, { flip: ds > 0 }); }
    mark(NN.x, NN.z, 500); mark(BENNN.x, BENNN.z, 350);

    // ---- Hồ Tây, Đền Trấn Vũ ----
    { const p = P(-4500, 700); A('tl_denht', p.x, p.z, { s: 0.8, flip: true }); mark(p.x, p.z, 500); }
    for (const [dx, dz, k] of [[300, -200, 'dt_nan1'], [-250, 300, 'dt_mui1']]) A(k, HOTAY.x + dx, HOTAY.z + dz, { s: 0.85, flip: dx > 0, block: false, refl: true });
    for (let t = 0, n = 0; t < 600 && n < 26; t++) { const a = sr(0, TAU), d = sr(0.35, 0.92) * HOTAY.r, x = HOTAY.x + Math.cos(a) * d, z = HOTAY.z + Math.sin(a) * d; if (hotayD(x, z) > -120) continue; A(pick(['sen', 'sung', 'dt_sen1', 'dt_sen2', 'v2_sen0', 'v2_sen1'].filter(has)), x, z, { block: false, s: sr(0.8, 1.1), flip: R() < 0.5 }); n++; }

    // ---- Làng hoa ngoài cửa Nam, đồn quân đông nam ----
    { let n = 0; for (let t = 0; t < 400 && n < 10; t++) { const a = sr(0, TAU), d = Math.sqrt(R()) * 900, x = LANG.x + Math.cos(a) * d, z = LANG.z + Math.sin(a) * d * 0.8; if (!okSpot(x, z, 140) || hyp(x - LANG.x - 260, (z - LANG.z + 330) * 1.3) < 620) continue; /* bản 12: chừa vườn hoa quanh Cô Bán Hoa */ if (A(pick(['mai_tranh', 'nha_san', 'leu_tranh', 'mai_tranh', 'leu_go']), x, z, { s: sr(0.8, 0.92), flip: R() < 0.5 })) { mark(x, z, 320); n++; } } }
    for (let k = 0; k < 40; k++) { const x = LANG.x + sr(-1300, 1300), z = LANG.z + sr(-900, 900); if (okSpot(x, z, 60)) A(pick(['hoagiay', 'hoahong', 'hoacuc', 'v2_hoa0', 'v2_hoa1', 'bui3', 'hoatrang'].filter(has)), x, z, { block: false, s: sr(0.8, 1.1), flip: R() < 0.5 }); }
    // bản 12: VƯỜN HOA làng hoa — luống hoa (3 hàng, xen hai loài, nền đất), rào tre thấp phía trước; quanh Cô Bán Hoa, tại 5 điểm cắt hoa
    //   của nhiệm vụ "cắt giúp năm bó", và giữa các nhà; thêm đào, bằng lăng, hoa giấy quanh vườn
    { const RH = HK.seeded(4242), rh = (a, b) => a + RH() * (b - a), ph = L => { L = L.filter(has); return L.length ? L[(RH() * L.length) | 0] : null; };
      const LOW = ['hoacuc', 'hoatrang', 'v2_hoa0', 'v2_hoa1', 'hoacuc', 'ml_hoatim'], TALL = ['hoahong', 'ml_hoatim', 'hoahong', 'bui_hoatrang'];
      let nBed = 0;
      const bed = (x, z, tall) => {
        if (!PLAY(x, z) || inWater(x, z, 80) || pathD(x, z) < 110 || WD.blocked(x, z) || !free(x, z) || inField(x, z, 120)) return false;
        if (has('dc_dat')) A('dc_dat', x, z + 10, { block: false, s: rh(0.82, 0.95) });
        const a = ph(tall ? TALL : LOW), b = ph(LOW); if (!a || !b) return false;
        for (let r = -1; r <= 1; r++) for (let c = -3; c <= 3; c++) { if (Math.abs(c) === 3 && r !== 0) continue; const px = x + c * 58 + r * 24 + rh(-8, 8), pz = z + r * 62 + rh(-8, 8); if (WD.blocked(px, pz)) continue;
          A(r === 0 ? a : b, px, pz, { block: false, s: rh(0.72, 0.92) * (r === 0 && tall ? 0.85 : 1), flip: RH() < 0.5 }); }
        if (has('rao_tre')) for (let c = -2; c <= 2; c++) { const fx = x + c * 92, fz = z + 150 - Math.abs(c) * 6; if (!WD.blocked(fx, fz) && pathD(fx, fz) > 60) A('rao_tre', fx, fz, { block: false, s: 0.7, flip: c < 0 }); }
        mark(x, z, 230); nBed++; return true; };
      const BAN = { x: LANG.x + 260, z: LANG.z - 200 };   // chỗ Cô Bán Hoa đứng
      for (const [dx, dz, tl] of [[-330, -260, 1], [330, -250, 1], [-20, -420, 1], [-420, 130, 0], [420, 150, 0]]) bed(BAN.x + dx, BAN.z + dz, tl);
      for (const q of S0.hoa) { if (!bed(q[0], q[1] - 120, 1)) bed(q[0] + 180, q[1] - 140, 0); bed(q[0] + rh(-260, 260), q[1] + rh(140, 220), 0); }
      for (let t = 0; t < 160 && nBed < 22; t++) bed(LANG.x + rh(-1200, 1200), LANG.z + rh(-850, 850), RH() < 0.4);
      for (let t = 0, n = 0; t < 200 && n < 14; t++) { const x = LANG.x + rh(-1300, 1300), z = LANG.z + rh(-950, 950); if (!okSpot(x, z, 140) || inField(x, z, 150)) continue; if (A(ph(['dao', 'dao', 'ml_banglang', 'hoagiay', 'dao']), x, z, { s: rh(0.85, 1.05), flip: RH() < 0.5 })) { mark(x, z, 160); n++; } }
      HK.TL_HOA = nBed; }
    A('doanh_trai', DON.x, DON.z - 250, { s: 0.75 }); A('cot_co', DON.x + 600, DON.z + 150, { s: 0.8 });
    for (const [dx, dz, k] of [[-700, 350, 'nt_dan1'], [650, 420, 'nt_dan2'], [-200, 650, 'gia_vk'], [250, 620, 'bu_nhin']]) A(k, DON.x + dx, DON.z + dz, { s: 0.85, flip: dx > 0 });
    mark(DON.x, DON.z + 250, 420);

    // ======================= NGOẠI THÀNH SẦM UẤT (bản 11): phố chợ cửa ô, phố bến sông, làng có lũy tre, đình, cây đa, ao; đồng lúa; người =======================
    const OUTF = [];
    { const RO = HK.seeded(1111), ro = (a, b) => a + RO() * (b - a), po = L => { L = L.filter(has); return L.length ? L[(RO() * L.length) | 0] : null; };
      // chỗ phải để trống / không được che: cửa vào, bến, NPC ngoài thành, lối ra bốn cổng, điểm hái lượm
      const KEEP = [[SPAWN.x, SPAWN.z, 620], [SPAWN.x - 420, SPAWN.z + 120, 300], [BEN.x, BEN.z, 650], [BENNN.x, BENNN.z, 500], [LANG.x, LANG.z, 1250], [DON.x, DON.z, 1100], [DEN2.x, DEN2.z, 650], [NN.x, NN.z, 1600], [HOTAY.x + 2050, HOTAY.z + 1650, 350]];
      { const p = P(1550, CL + 1300); KEEP.push([p.x, p.z, 300]); }
      for (const g of GATES) for (let d = 200; d <= 1400; d += 300) { const p = gateIn(g, -d); KEEP.push([p.x, p.z, 240]); }
      for (const L of Object.values(S0)) for (const q of L) KEEP.push([q[0], q[1], 200]);
      const kept = (x, z, r) => KEEP.some(k => Math.abs(k[0] - x) < k[2] + (r || 0) && hyp(k[0] - x, k[1] - z) < k[2] + (r || 0));
      const hidesK = (k, x, z, sc) => { const e = SP.man[k]; if (!e) return true; const w = e.w * sc * 0.38, dd = e.h * sc * 0.9 / 0.613; return KEEP.some(p => Math.abs(p[0] - x) < w && p[1] < z - 20 && p[1] > z - dd); };
      const okP = (x, z, pd) => PLAY(x, z) && !inWater(x, z, 70) && !inField(x, z, 60) && pathD(x, z) > (pd || 50) && !WD.blocked(x, z) && !onBridge(x, z, 80);
      const BOD = [];   // chỗ công trình ngoại thành đã chiếm (tâm, bán kính)
      const bodOK = (x, z, r) => BOD.every(b => hyp(b[0] - x, b[1] - z) > b[2] + r);
      const footOK = (k, x, z, sc, fl) => { const Q = SP.foot(k, x, z, sc, fl, 1); if (!Q) return okP(x, z); return okP(x, z) && Q.every(([qx, qz]) => okP(qx, qz, 40) && !kept(qx, qz, 0)); };
      let nH = 0, nP = 0, nT = 0;
      const prop = (k, x, z, o) => { if (!k || !okP(x, z, 40) || !free(x, z) || kept(x, z, 40)) return null; const it = A(k, x, z, Object.assign({ flip: RO() < 0.5 }, o || {})); if (it) { nP++; mark(x, z, 70); } return it; };
      const tree = (k, x, z, s) => { if (!k || !okP(x, z, 70) || !free(x, z) || kept(x, z, 60) || !bodOK(x, z, 60)) return null; const it = A(k, x, z, { flip: RO() < 0.5, s: s || ro(0.85, 1.08) }); if (it) { nT++; mark(x, z, 120); } return it; };

      // ---------- phố ngoại thành: nhà gạch ngói (ảnh tn_* bốn hướng) hai bên đường, sạp chợ, đèn lồng, cây ----------
      const MIRo = { SW: 'SE', SE: 'SW', NE: 'NW', NW: 'NE' };
      const HVo = { bep: ['tn_bep_f', 'SW', 'tn_bep_b', 'NW'], phen: ['tn_phen_f', 'SW', 'tn_phen_b', 'NW'], ren: ['tn_ren_f', 'SE', 'tn_ren_b', 'NE'], thuoc: ['tn_thuoc_f', 'SE', 'tn_thuoc_b', 'NW'], vai: ['tn_vai_f', 'SE', 'tn_vai_b', 'NE'], pho3: ['tn_pho3_f', 'SW', 'tn_pho3_b', 'NW'] };
      const viewO = (a, D) => { const [f, fd, b, bd] = HVo[a]; return D === fd ? [f, false] : D === MIRo[fd] ? [f, true] : D === bd ? [b, false] : [b, true]; };
      const EXO = {}, extO = (k, fl, sc) => { const id = k + (fl ? 1 : 0) + sc; if (EXO[id]) return EXO[id]; const o = P(0, 0), Q = SP.foot(k, o.x, o.z, sc, fl, 1); if (!Q) return null; let s0 = 1e9, s1 = -1e9, t0 = 1e9, t1 = -1e9; for (const [x, z] of Q) { const [a, b] = ST(x, z); s0 = Math.min(s0, a); s1 = Math.max(s1, a); t0 = Math.min(t0, b); t1 = Math.max(t1, b); } return EXO[id] = [s0, t0, s1, t1]; };
      const occO = [], hitO = q => occO.some(r => r[0] < q[2] && r[2] > q[0] && r[1] < q[3] && r[3] > q[1]);
      const PALO = { cho: [['pho3', 'vai', 'thuoc', 'pho3', 'bep', 'vai'], ['vai', 'phen', 'bep', 'thuoc']], ben: [['bep', 'phen', 'pho3', 'bep', 'ren'], ['phen', 'bep', 'phen']], pho: [['bep', 'pho3', 'phen', 'thuoc'], ['phen', 'bep']] };
      const STALL = { cho: ['cho_sap', 'sap_qua', 'cho_chum', 'tl_sap', 'gia_chu', 'cho_den', 'sap_qua', 'cho_sap', 'leu_go', 'ml_hopten', 'ml_bao1', 'xe_lua'], ben: ['kho_lua', 'thung_chai', 'luoi_ca', 'thung_thoc', 'xo_nuoc', 'ro_tre', 'van_go', 'xe_day', 'ml_bao1', 'ml_hopten', 'xe_lua', 'ml_cui'], pho: ['chum_nuoc', 'xe_day', 'cho_chum', 'thung_thoc', 'ml_hopten', 'ml_cui', 'day_phoi', 'xe_lua'] };
      const STREE = ['hoe', 'bang', 'xanh2', 'phuong', 'gao', 'hoe'];
      const HSC = 0.9, G0 = 150;   // tỉ lệ nhà; mép nhà cách tim đường (đv thiết kế)
      for (const o of OUTST) for (const sd of o.side) {
        const D = o.d === 's' ? (sd > 0 ? 'SW' : 'NE') : (sd < 0 ? 'SE' : 'NW'), near = D === 'NE' || D === 'NW', pal = PALO[o.k][near ? 1 : 0];
        let u = o.a, k = (o.c + sd * 7) & 7, prev = null;
        while (u < o.b) {
          if (o.skip.some(([a, b]) => u > a - 80 && u < b)) { u += 60; prev = null; continue; }
          let done = 0;
          for (let j = 0; j < pal.length && !done; j++) {
            const [key, fl] = viewO(pal[(k + j) % pal.length], D), e = has(key) ? extO(key, fl, HSC) : null; if (!e) continue;
            let sa, ta; if (o.d === 's') { sa = u - e[0]; ta = sd > 0 ? o.c + G0 - e[1] : o.c - G0 - e[3]; } else { ta = u - e[1]; sa = sd < 0 ? o.c - G0 - e[2] : o.c + G0 - e[0]; }
            const q = [sa + e[0], ta + e[1], sa + e[2], ta + e[3]], pp = P(sa, ta);
            if ((o.d === 's' ? q[2] : q[3]) > o.b + 80 || o.skip.some(([a, b]) => (o.d === 's' ? q[2] > a && q[0] < b : q[3] > a && q[1] < b))) continue;
            if (hitO(q) || !footOK(key, pp.x, pp.z, HSC, fl) || hidesK(key, pp.x, pp.z, HSC)) continue;
            if (A(key, pp.x, pp.z, { flip: fl, s: HSC })) { occO.push([q[0] - 18, q[1] - 18, q[2] + 18, q[3] + 18]); mark(pp.x, pp.z, 300); BOD.push([pp.x, pp.z, 260]); done = o.d === 's' ? e[2] - e[0] : e[3] - e[1]; nH++; }
          }
          if (done) {
            if (prev != null && u - prev > 70) { const um = (prev + u) / 2, off = o.c + sd * (G0 + 60), p = o.d === 's' ? P(um, off) : P(off, um); tree(po(STREE), p.x, p.z, ro(0.8, 0.95)); }
            prev = u + done; u += done + ro(60, 120); k++;
          } else u += 50;
        }
        // vỉa hè trước dãy nhà: sạp chợ / hàng bến, đèn lồng, cờ phướn
        let i = 0; for (let u2 = o.a + 40; u2 < o.b; u2 += ro(115, 160), i++) {
          if (o.skip.some(([a, b]) => u2 > a - 60 && u2 < b + 40)) continue;
          const off = o.c + sd * ro(78, 92), p = o.d === 's' ? P(u2, off) : P(off, u2);
          if (o.k !== 'pho' && i % 4 === 1) prop('den_long', p.x, p.z, { s: 0.9 });
          else if (o.k === 'cho' && i % 7 === 3) prop('cho_co', p.x, p.z, {});
          else if (o.k === 'pho' ? RO() < 0.35 : RO() < 0.85) prop(po(STALL[o.k]), p.x, p.z, { s: ro(0.8, 0.92) });
        }
      }
      // thuyền buồm, thuyền nan đậu dọc bờ nam Sông Cái trước Phố Bến
      for (let s = -1500; s < 4000; s += ro(380, 620)) { if (s > 450 && s < 2200) continue; const tt = RIVT - RIVW + 160 * Math.sin(s / 1700) + 70 * Math.sin(s / 560 + 1) + ro(70, 150), p = P(s, tt); if (riverD(p.x, p.z) > -60) continue; A(po(['thuyen_chai', 'dt_nan0', 'dt_nan1', 'thuyen_mai', 'dt_mui0', 'dt_nan2']), p.x, p.z, { s: ro(0.85, 1.0), flip: RO() < 0.5, block: false, refl: true }); }
      // hàng cây thưa hai bên các đường đất mới vào làng
      for (const L0 of LANES.slice(-6)) { const L = chaikin(chaikin(L0)); let sd = 1; for (let i = 0; i < L.length - 1; i++) { const [ax0, az0] = L[i], [bx, bz] = L[i + 1], Ln = hyp(bx - ax0, bz - az0); if (Ln < 1) continue; const nx = -(bz - az0) / Ln, nz = (bx - ax0) / Ln;
        for (let d = ro(0, 380); d < Ln; d += ro(340, 460)) { sd = -sd; const off = ro(170, 230); tree(po(['hoe', 'bang', 'xanh2', 'gao', 'tre4', 'xanh1']), ax0 + (bx - ax0) * d / Ln + nx * sd * off, az0 + (bz - az0) * d / Ln + nz * sd * off, ro(0.82, 1.0)); } } }
      // ---------- làng: cổng làng, lũy tre, đình, cây đa, giếng, ao sen, nhà, vườn, rơm rạ ----------
      const HOUSE = { lua: ['mai_tranh', 'mai_tranh', 'nha_tu', 'nha_tu_nho', 'leu_tranh', 'nha_chu_L', 'mai_tranh'], hoa: ['mai_tranh', 'nha_tu', 'nha_tu_nho', 'nha_chu_L', 'mai_tranh'], chai: ['leu_tranh', 'mai_tranh', 'nt_dan2', 'nha_san', 'leu_tranh', 'leu_go', 'mai_tranh'], gom: ['nha_tu', 'nha_tu_nho', 'mai_tranh', 'nha_chu_L', 'mai_tranh'] };
      const HSCV = { mai_tranh: 1.05, nha_tu: 0.92, nha_tu_nho: 0.86, nha_chu_L: 0.82, leu_tranh: 1.0, nt_dan2: 0.9, leu_go: 0.95, nha_san: 0.8 };
      const YARD = { lua: ['hl_rom0', 'hl_rom1', 'dong_rom', 'chong_rom', 'ml_phoilua', 'ml_thoc', 'thung_thoc', 'xe_day', 'chum_nuoc', 'day_phoi', 'ml_ro', 'rom_phoi', 'xe_lua', 'ml_bao1', 'ml_cui', 'ml_phoido', 'ml_xamay'], hoa: ['hoagiay', 'hoahong', 'hoacuc', 'hoatrang', 'v2_hoa0', 'v2_hoa1', 'chum_nuoc', 'day_phoi', 'bui_hoatrang', 'ml_hoatim', 'ml_phoido', 'ml_cui', 'ml_xamay'],
        chai: ['luoi_ca', 'thung_chai', 'ro_tre', 'van_go', 'xo_nuoc', 'luoi_ca', 'ml_ro', 'ml_phoido', 'ml_cui', 'ml_hopten'], gom: ['cho_chum', 'vo_ruou', 'chum_nuoc', 'tl_chum', 'cho_chum', 'tl_thung', 'ml_ro', 'vo_ruou', 'ml_cui', 'ml_bao1', 'xe_day', 'ml_hopten'] };   // bản 12: thêm xe thồ, bao tải, củi, sào phơi đồ, xa quay sợi, thùng gỗ
      const FRUIT = ['sw_cau', 'chuoi1', 'chuoi2', 'sw_chuoi', 'sw_cau', 'dua1', 'caynho', 'xanh3'], BAMB = ['tre1', 'tre3', 'tre4', 'tre5', 'tre2', 'v2_tre0', 'v2_tre1', 'v2_tre2'];
      const FOLK = { lua: ['glb/nongphu', 'glb/laonong', 'glb/gainon', 'glb/bacu'], hoa: ['glb/gaisen', 'glb/banhoa', 'glb/cotam', 'glb/laonong'], chai: ['glb/onglai', 'glb/thachsanh', 'glb/ganhhang'], gom: ['glb/thoren', 'glb/bacu', 'glb/ganhhang', 'glb/laonong'] };
      const VP = (v, a, rr) => P(v.s + Math.cos(a) * rr, v.t + Math.sin(a) * rr);   // điểm theo góc, bán kính (đv thiết kế) quanh tâm làng
      const angD = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
      const BILL = [];   // người làm việc (ảnh động): [kiểu, x, z]
      const villStat = [];
      for (const v of VILL) {
        const ga = Math.atan2(v.inn[1] - v.t, v.inn[0] - v.s), pa = v.pond ? Math.atan2(v.pond[1], v.pond[0]) : 99, KIND = v.kind;
        let nh = 0, nb = 0;
        // cổng làng: tam quan nhỏ đúng đường vào; chặn hai đầu, chừa lối giữa
        { const g = VP(v, ga, v.r * 0.97), lw = P(v.inn[0], v.inn[1]), dir = [lw.x - v.x, lw.z - v.z], dl = hyp(dir[0], dir[1]); dir[0] /= dl; dir[1] /= dl;
          const GK = has('hl_cong') ? 'hl_cong' : null, GS = 0.5;
          if (GK) { let best = null; for (const fl of [false, true]) { const Q = SP.foot(GK, g.x, g.z, GS, fl, 0.9); if (!Q) continue; const e1 = hyp(Q[1][0] - Q[0][0], Q[1][1] - Q[0][1]), e2 = hyp(Q[2][0] - Q[1][0], Q[2][1] - Q[1][1]), R4 = e1 >= e2 ? Q : [Q[1], Q[2], Q[3], Q[0]], lx = R4[1][0] - R4[0][0], lz = R4[1][1] - R4[0][1], ll = hyp(lx, lz), sc = Math.abs((lx * dir[0] + lz * dir[1]) / ll); if (!best || sc < best.sc) best = { fl, R4, sc }; }
            if (best && A(GK, g.x, g.z, { s: GS, flip: best.fl, block: false })) {
              const [c0, c1, c2, c3] = best.R4, L = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
              SP.blockPoly([c0, L(c0, c1, 0.34), L(c3, c2, 0.34), c3]); SP.blockPoly([L(c0, c1, 0.66), c1, c2, L(c3, c2, 0.66)]);
              BOD.push([g.x, g.z, 420]); mark(g.x, g.z, 360); nb++; } } }
        // lũy tre bao quanh làng (chừa cổng); tre chặn đường đi — vào làng qua cổng
        { const step = (low ? 300 : 210) / (v.r * KS); for (let a = ga + 0.3; a < ga + TAU - 0.3; a += step * ro(0.85, 1.15)) { const rr = v.r * ro(0.97, 1.07), p = VP(v, a, rr); if (!okP(p.x, p.z, 50) || kept(p.x, p.z, 40)) continue; if (A(po(BAMB), p.x, p.z, { s: ro(0.85, 1.12), flip: RO() < 0.5 })) { mark(p.x, p.z, 110); nb++; } } }
        // đình làng phía trong, đối diện cổng; sân đình, cây đa, giếng, bia, đèn đá
        { const da = ga + Math.PI, p = VP(v, da, v.r * 0.32), DK = KIND === 'chai' ? 'dinh_nho_1' : has('hl_dinh') ? 'hl_dinh' : 'dinh_lang', ds = DK === 'hl_dinh' ? 0.58 : DK === 'dinh_lang' ? 0.55 : 0.7, dfl = Math.cos(ga) < 0;
          if (footOK(DK, p.x, p.z, ds, dfl) && bodOK(p.x, p.z, 300)) { A(DK, p.x, p.z, { s: ds, flip: dfl }); BOD.push([p.x, p.z, 520]); mark(p.x, p.z, 520); nb++;
            for (const sx of [-1, 1]) { const q = VP(v, da + sx * 0.5, v.r * 0.12); prop(has('hl_den1') ? 'hl_den1' : 'den_da', q.x, q.z, { flip: sx > 0 }); }
            { const q = VP(v, da + 0.95, v.r * 0.4); prop(has('hl_bia') ? 'hl_bia' : 'tl_bia', q.x, q.z, {}); } } }
        { const a = ga + (RO() < 0.5 ? 0.55 : -0.55), p = VP(v, a, v.r * 0.7); if (okP(p.x, p.z, 80) && bodOK(p.x, p.z, 200)) { if (A(has('ml_dalon') ? 'ml_dalon' : 'da', p.x, p.z, { s: has('ml_dalon') ? 0.5 : 1.05, flip: RO() < 0.5 })) { BOD.push([p.x, p.z, 330]); mark(p.x, p.z, 360); nb++; } } }
        { const p = VP(v, ga + 0.25 * (RO() < 0.5 ? 1 : -1), v.r * 0.12); prop('gieng_co', p.x, p.z, {}); BOD.push([p.x, p.z, 120]); }
        // ao làng: sen, súng; người giặt bên bờ
        if (v.po) { for (let t = 0, n = 0; t < 60 && n < (low ? 5 : 9); t++) { const a = ro(0, TAU), d = ro(0.15, 0.8) * v.po.r, x = v.po.x + Math.cos(a) * d, z = v.po.z + Math.sin(a) * d; if (pondD(x, z) > -90) continue; A(po(['sen', 'sung', 'dt_sen1', 'dt_sen2', 'v2_sen0', 'v2_sen1']), x, z, { block: false, s: ro(0.8, 1.05), flip: RO() < 0.5 }); n++; }
          for (let t = 0; t < 30; t++) { const a = Math.atan2(v.z - v.po.z, v.x - v.po.x) + ro(-0.6, 0.6), x = v.po.x + Math.cos(a) * (v.po.r + 40), z = v.po.z + Math.sin(a) * (v.po.r + 40); const d = pondD(x, z); if (d < 15 || d > 90 || WD.blocked(x, z)) continue; BILL.push(['washer', x, z]); break; } }
        // nhà quanh làng: mỗi nhà kèm vườn cây ăn quả, rơm rạ / chum vại / lưới… theo nghề làng
        const NHM = low ? 7 : 11;
        for (let t = 0; t < 140 && nh < NHM; t++) {
          const a = ro(0, TAU); if (angD(a, ga) < 0.45 || (v.pond && angD(a, pa) < 0.5) || angD(a, ga + Math.PI) < 0.35) continue;
          const rr = v.r * ro(0.42, 0.8), p = VP(v, a, rr), hk = po(HOUSE[KIND]); if (!hk) break; const sc = HSCV[hk] || 0.8, fl = RO() < 0.5, e = SP.man[hk], rad = e.w * sc * 0.42;
          if (!bodOK(p.x, p.z, rad) || !footOK(hk, p.x, p.z, sc, fl) || hidesK(hk, p.x, p.z, sc)) continue;
          if (!A(hk, p.x, p.z, { s: sc, flip: fl })) continue; BOD.push([p.x, p.z, rad]); mark(p.x, p.z, rad + 60); nh++; nb++;
          for (let i = 0; i < 3; i++) { const sx = i === 1 ? 1 : -1, q = i < 2 ? { x: p.x + sx * (rad + ro(60, 140)), z: p.z + ro(-60, 120) } : { x: p.x + ro(-0.5, 0.5) * rad, z: p.z + rad * ro(0.75, 1.0) }; prop(po(YARD[KIND]), q.x, q.z, {}); }
          tree(po(FRUIT), p.x + ro(-1, 1) * rad, p.z - rad * ro(0.6, 0.9), ro(0.85, 1.05));
          if (KIND === 'gom' && RO() < 0.35 && has('nt_loren')) { const q = { x: p.x - (rad + 220), z: p.z - 80 }; if (okP(q.x, q.z, 60) && bodOK(q.x, q.z, 180) && A('nt_loren', q.x, q.z, { s: 0.62, flip: RO() < 0.5 })) { BOD.push([q.x, q.z, 180]); mark(q.x, q.z, 200); } }   // lò nung gốm
        }
        // khoảng trống trong làng: cây ăn quả, bụi hoa, vườn rau
        for (let t = 0, n = 0; t < 40 && n < (low ? 5 : 9); t++) { const p = VP(v, ro(0, TAU), v.r * ro(0.3, 0.9)); if (tree(po(KIND === 'hoa' ? ['dao', 'dao', 'ml_banglang', 'sw_cau', 'xanh3'] : FRUIT), p.x, p.z)) n++; }
        for (let t = 0, n = 0; t < 30 && n < 6; t++) { const p = VP(v, ro(0, TAU), v.r * ro(0.25, 0.9)); if (prop(po(KIND === 'hoa' ? ['hoagiay', 'hoahong', 'hoacuc', 'hoatrang', 'v2_hoa0', 'v2_hoa1'] : ['bui3', 'bui_hoatrang', 'sw_duongxi', 'hoacuc', 'bui1']), p.x, p.z, { block: false })) n++; }
        // dân làng; người giã gạo, đốt lửa nấu cơm
        { const L = FOLK[KIND]; for (let i = 0, t = 0; i < 3 && t < 40; t++) { const p = VP(v, ga + Math.PI + ro(-1.2, 1.2), v.r * ro(0.05, 0.45)); if (!okP(p.x, p.z, 40) || kept(p.x, p.z, 0)) continue; OUTF.push({ body: L[i % L.length], x: p.x, z: p.z, face: ro(-0.7, 0.7) }); i++; } }
        { const p = VP(v, ga + ro(-0.4, 0.4), v.r * 0.5); if (okP(p.x, p.z, 40)) BILL.push([KIND === 'chai' ? 'washer' : 'pounder', p.x, p.z]); }
        if (ASP) { const p = VP(v, ro(0, TAU), v.r * 0.55); ASP.add('a_lua', p.x, p.z, { s: 0.9 }); if (KIND === 'hoa') for (let i = 0; i < 6; i++) { const q = VP(v, ro(0, TAU), v.r * ro(0.2, 0.9)); ASP.add('a_buom', q.x, q.z, { s: ro(0.8, 1.0) }); } }
        villStat.push(v.id + ':' + nh + '/' + nb);
      }
      { const v = VILL.find(q => q.kind === 'chai'); if (v) for (let s = v.s - 1100; s < v.s + 700; s += ro(260, 420)) { const tt = RIVT - RIVW + 160 * Math.sin(s / 1700) + 70 * Math.sin(s / 560 + 1) + ro(60, 160), p = P(s, tt); if (riverD(p.x, p.z) > -50) continue; A(po(['thuyen_chai', 'dt_nan0', 'dt_nan1', 'dt_nan2', 'dt_mui1']), p.x, p.z, { s: ro(0.85, 1.0), flip: RO() < 0.5, block: false, refl: true }); }
        if (v) for (let i = 0; i < 6; i++) { const s = v.s + ro(-900, 500), tt = RIVT - RIVW + 160 * Math.sin(s / 1700) + 70 * Math.sin(s / 560 + 1) - ro(90, 220), p = P(s, tt); prop(po(['luoi_ca', 'thung_chai', 'ro_tre', 'van_go', 'luoi_ca']), p.x, p.z, {}); } }   // xóm chài: thuyền nan đậu bến, lưới phơi
      // ---------- đồng lúa mới: người làm đồng, trâu, bù nhìn ----------
      for (const f of FIELDS.slice(3)) {
        const cx = (f.x0 + f.x1) / 2, cz = (f.z0 + f.z1) / 2;
        for (let i = 0, t = 0; i < (low ? 1 : 2) && t < 30; t++) { const x = f.x0 - 160 + RO() * (f.x1 - f.x0 + 320), z = RO() < 0.5 ? f.z0 - 150 : f.z1 + 140; if (!okP(x, z, 40) || inField(x, z, 30)) continue; OUTF.push({ body: i ? 'glb/laonong' : 'glb/nongphu', x, z, face: ro(-0.5, 0.5) }); i++; }
        BILL.push(['buffalo', cx + ro(-500, 500), f.z1 + 260]);
        prop('bu_nhin', cx + ro(-300, 300), cz + ro(-300, 300), { block: false });
      }
      // ---------- chợ cửa ô, phố bến: người mua bán, gánh hàng ----------
      { const CH = ['glb/ganhhang', 'glb/gainon', 'glb/banuoc', 'glb/thusinh', 'glb/cotam', 'glb/muaroi', 'glb/bacu', 'glb/thoren', 'glb/ganhhang'];
        for (let i = 0, t = 0; i < (low ? 6 : 9) && t < 80; t++) { const tt = ro(-5800, -3800), sd = RO() < 0.5 ? -1 : 1, p = P(sd * ro(70, 110), tt); if (tt > -4500 && tt < -3860) continue; if (!okP(p.x, p.z, 30) || kept(p.x, p.z, 0)) continue; OUTF.push({ body: CH[i % CH.length], x: p.x, z: p.z, face: sd < 0 ? 0.5 : -0.5 }); i++; }
        for (let i = 0, t = 0; i < 4 && t < 60; t++) { const ss = ro(-1500, 3900), p = P(ss, 3800 + (RO() < 0.5 ? -1 : 1) * ro(70, 100)); if (ss > 450 && ss < 2200) continue; if (!okP(p.x, p.z, 30) || kept(p.x, p.z, 0)) continue; OUTF.push({ body: ['glb/onglai', 'glb/ganhhang', 'glb/thachsanh', 'glb/laonong'][i], x: p.x, z: p.z, face: ro(-0.6, 0.6) }); i++; }
        { const p = P(-95, -5200); BILL.push(['cook', p.x, p.z]); }
        { const p = P(-900, 3700); BILL.push(['cook', p.x, p.z]); } }
      for (const [k, x, z] of BILL) if (okP(x, z, 20) || k === 'washer') KIT.bill(scene, k, x / 1.4, z / 1.4);
      HK.TL_OUT = { houses: nH, props: nP, trees: nT, folk: OUTF.length, bills: BILL.length, vill: villStat.join(' ') };
    }
    // ---- cây trong thành (hoè, phượng, bàng, đa), ngoài thành (rừng, tre) ----
    { let n = 0; for (let t = 0; t < 9000 && n < (low ? 160 : 280); t++) { const x = sr(800, W - 800), z = sr(800, H - 1000), m = mN(x, z); if (m < CL + 520 || !okSpot(x, z, 140) || inField(x, z, 100) || hotayD(x, z) < 200) continue;
      const nearR = hyp(x - RUNG.x, z - RUNG.z) < 1700; if (!nearR && R() < 0.6) continue; A(nearR ? pick(['xanh1', 'xanh2', 'xanh3', 'sw_cayto', 'v2_cayto0', 'v2_cay2', 'bang'].filter(has)) : pick(['tre4', 'tre5', 'tre3', 'xanh2', 'v2_tre0', 'v2_tre1', 'hoe', 'chuoi1'].filter(has)), x, z, { s: sr(0.85, 1.1), flip: R() < 0.5 }); mark(x, z, 130); n++; } }
    const GR = ['co1', 'co2', 'co3', 'co4', 'v2_co0', 'v2_co1', 'v2_co2', 'hoacuc', 'bui2', 'bui4', 'v2_bui0', 'v2_bui1'].filter(has);
    { let n = 0; for (let t = 0; t < 12000 && n < (low ? 200 : 360); t++) { const x = sr(800, W - 800), z = sr(800, H - 1000), m = mN(x, z); if (!okSpot(x, z, 60) || inField(x, z, 20) || m < CL + 160) continue; A(pick(GR), x, z, { block: false, s: sr(0.75, 1.05), flip: R() < 0.5 }); n++; } }
    // lau sậy ven sông, ven hào
    const LAU = ['dt_lauy0', 'dt_lauy1', 'lau1', 'lau2', 'v2_lau0', 'v2_lau1', 'dt_lauv0', 'v2_lnuoc0'].filter(has);
    { let n = 0; for (let t = 0; t < 8000 && n < (low ? 90 : 170); t++) { const x = sr(800, W - 800), z = sr(800, H - 1000), d = waterD(x, z); if (d < 10 || d > 150 || !PLAY(x, z) || pathD(x, z) < 80 || onBridge(x, z, 120) || !free(x, z) || moatD(x, z) < 160) continue; A(pick(LAU), x, z, { block: false, s: sr(0.8, 1.15), flip: R() < 0.5 }); n++; } }
    // mảng nền đường phố, sân
    const D = (k, x, z, s) => A(k, x, z, { block: false, s: s || sr(0.8, 1.2), flip: R() < 0.5 });
    { const DG = ['dc_co', 'dc_coluc', 'dc_thamco', 'dc_coxanh', 'dc_cothua', 'dc_comanh', 'dc_v2_cb0', 'dc_v2_cb1'].filter(has); let n = 0;
      for (let t = 0; t < 6000 && n < (low ? 50 : 100); t++) { const x = sr(800, W - 800), z = sr(800, H - 1000); if (!PLAY(x, z) || inWater(x, z, 40) || inField(x, z, 20) || pathD(x, z) < 200 || mN(x, z) < CL + 300) continue; D(pick(DG), x, z); n++; } }
    for (const [ax0, az0, bx, bz] of segs) { const L = hyp(bx - ax0, bz - az0); if (L < 1) continue; const nx = -(bz - az0) / L, nz = (bx - ax0) / L;
      for (let t = 0; t < L; t += sr(600, 1000)) { const sd = R() < 0.5 ? -1 : 1, off = sr(130, 180), x = ax0 + (bx - ax0) * t / L + nx * off * sd, z = az0 + (bz - az0) * t / L + nz * off * sd; if (PLAY(x, z) && !inWater(x, z, 40) && !inCity(x, z, -900) && !gateFill(...ST(x, z))) D(pick(['dc_ven', 'dc_soi2', 'dc_dasoi']), x, z, sr(0.7, 1.0)); } }   // không rải mảng đá xám lên nền gạch trong thành, lối cổng

    // ---- bóng soi, dựng ảnh ----
    SP.refl = low ? null : { y: WATER_Y, glsl: KIT.WATER_GL, uniforms: { tWM: { value: maskB }, uWS: { value: 1 / W } }, near: (x, z) => inWater(x, z, 230) };
    if (ASP) {
      let nG = 0, nL = 0, nC = 0;
      for (let z = 800; z < H - 800; z += 150) for (let x = 800; x < W - 800; x += 150) {
        const jx = x + sr(-50, 50), jz = z + sr(-50, 50), d = waterD(jx, jz); if (d > -40 || d < -1200) continue;
        if (d > -120 && R() < (low ? 0.05 : 0.09) && nG < 140) { let nx = 0, nz = 0; for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; if (waterD(jx + Math.cos(a) * 110, jz + Math.sin(a) * 110) > 0) { nx += Math.cos(a); nz += Math.sin(a); } } const L = hyp(nx, nz); if (L > 0.5) { ASP.add(Math.abs(nz / L) > 0.8 ? 'a_gon0' : Math.abs(nx / L) > 0.8 ? 'a_gon1' : 'a_gon2', jx, jz, { s: sr(0.8, 1.1), op: 0.65, flip: R() < 0.5 }); nG++; } continue; }
        const r = R();
        if (d < -200 && r < 0.02 && nL < 80) { ASP.add(R() < 0.5 ? 'a_lan0' : 'a_lan1', jx, jz, { s: sr(0.9, 1.3), op: 0.8, flip: R() < 0.5 }); nL++; }
        else if (hotayD(jx, jz) < -200 && r < 0.05 && nC < 14) { ASP.add('a_ca', jx, jz, { s: sr(0.8, 1.0), op: 0.7, flip: R() < 0.5 }); nC++; }
      }
      for (const p of [P(-CL - 1200, -300), DON, P(1200, RIVT + RIVW + 1300), P(-1100, RIVT + RIVW + 1800)]) ASP.add('a_lua', p.x, p.z, { s: 1.0 });
      for (let i = 0; i < 8; i++) ASP.add('a_buom', LANG.x + sr(-900, 900), LANG.z + sr(-600, 600), { s: sr(0.8, 1.0) });
      for (let i = 0; i < 10; i++) { const p = P(sr(-3000, 4000), RIVT + sr(-300, 300)); ASP.add('a_suong', p.x, p.z, { s: sr(2.0, 2.8), y: sr(20, 60), op: 0.35, drift: 160 }); }
      ASP.build(scene, low);
      WD.asp = { nG, nL, nC };
    }

    // ---- người làm việc (ảnh động) ----
    const spot = (x, z, rad) => { for (let t = 0; t < 40; t++) { const a = R() * TAU, d = t ? R() * rad : 0, px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d; if (okSpot(px, pz, 60)) return [px, pz]; } return null; };
    const KD = 1.4;
    { let n = 0; for (let k = 0; k < 4000 && n < 5; k++) { const x = HOTAY.x + sr(-1400, 1400), z = HOTAY.z + sr(-1200, 1200), d = hotayD(x, z); if (d > -55 || d < -150) continue; KIT.bill(scene, 'buffalo', x / KD, z / KD); n++; } }   // trâu ngâm mình ven Hồ Tây
    { const p = spot(BEN.x - 300, BEN.z - 150, 150); if (p) KIT.bill(scene, 'washer', p[0] / KD, p[1] / KD); }
    { const p = spot(DON.x - 200, DON.z + 420, 100); if (p) KIT.bill(scene, 'cook', p[0] / KD, p[1] / KD); }
    { const p = spot(LANG.x + 200, LANG.z + 250, 150); if (p) KIT.bill(scene, 'pounder', p[0] / KD, p[1] / KD); }
    { const p = spot(CHO.x + 500, CHO.z + 300, 150); if (p) KIT.bill(scene, 'cook', p[0] / KD, p[1] / KD); }

    // ---- đèn lồng, đuốc ban đêm ----
    LIFE = { torch: null }; WD.life = LIFE;
    { const cp = Math.cos(SP.pitch), spi = Math.sin(SP.pitch), P3 = [], SZ = [], PH = [], R8 = HK.seeded(1077);
      const LAMP = { tn_denda: 0.8, den_long: 0.8, den_da: 0.78, tl_den1: 0.72, tl_den2: 0.75, tl_long: 0.7, den_tranh: 0.86 };
      for (const it of ITEMS) { const f = LAMP[it.key]; if (!f) continue; const Hh = it.e.h * it.s * (f - it.e.ay); P3.push(it.x, Hh * cp + 4, it.z - Hh * spi); SZ.push(it.key === 'tl_den2' || it.key === 'tl_long' ? 190 : 150); PH.push(R8()); }
      for (const g of GATES) { const p = P(g.s, g.t); for (const sd of [-1, 1]) { const n = g.e === 'a' ? [0.775, 0.632] : [0.775, -0.632], Hh = 360 * g.sc; P3.push(p.x + n[0] * sd * 420 * g.sc, Hh * cp + 4, p.z + n[1] * sd * 420 * g.sc - Hh * spi); SZ.push(220); PH.push(R8()); } }
      const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(P3, 3)); gg.setAttribute('aS', new THREE.Float32BufferAttribute(SZ, 1)); gg.setAttribute('aP', new THREE.Float32BufferAttribute(PH, 1));
      const tm = new THREE.ShaderMaterial({ uniforms: { uT: U.uT, uN: { value: 0 }, uScale: { value: 500 }, map: { value: HK.art.glow() } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
        vertexShader: 'attribute float aS, aP; uniform float uT, uN, uScale; varying float vF; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); float f = 0.8 + 0.12 * sin(uT * 0.011 + aP * 6.3) + 0.08 * sin(uT * 0.033 + aP * 17.0); vF = f * uN; gl_PointSize = uN < 0.01 ? 0.0 : aS * f * uScale / -mv.z; gl_Position = projectionMatrix * mv; }',
        fragmentShader: 'uniform sampler2D map; varying float vF; void main(){ vec4 c = texture2D(map, gl_PointCoord); float k = c.a * vF; if (k < 0.004) discard; vec3 col = mix(vec3(1.0, 0.42, 0.1), vec3(1.0, 0.86, 0.55), c.a * c.a); gl_FragColor = vec4(col * k, 1.0); }' });
      const pts = new THREE.Points(gg, tm); pts.frustumCulled = false; pts.renderOrder = 6; scene.add(pts); LIFE.torch = tm; LIFE.nTorch = SZ.length; }

    // ======================= VÙNG QUÁI =======================
    const S = () => HK.game && HK.game.dbg ? HK.game.dbg.save() : null;
    const qAt = (id, st) => { const s = S(); if (!s || !s.q) return false; const i = HK.QUESTS.findIndex(q => q.id === id); return i >= 0 && s.q.i === i && (!st || s.q.st === st); };
    const near = (p, r, k) => (x, z) => hyp(x - p.x, (z - p.z) * (k || 1.2)) < r * 1.7;
    const BAINN = P(1400, RIVT + RIVW + 2500), BAINN2 = P(2700, RIVT + RIVW + 1200);
    const REG = [
      { id: 'rungven', name: 'Rừng Ven Thành', test: (x, z) => near(RUNG, 1300)(x, z) && pathD(x, z) > 60, circle: [RUNG.x, RUNG.z, 1900], count: 16, mobs: [['hvdaotac', 5], ['soiven', 3]], lv: [56, 59] },
      { id: 'hotay', name: 'Bờ Hồ Tây', test: (x, z) => { const d = hotayD(x, z); return d > 40 && d < 1100 && pathD(x, z) > 50; }, circle: [HOTAY.x, HOTAY.z + HOTAY.r + 300, 1200], count: 14, mobs: [['hvthichkhach2', 5], ['ranhotay', 3]], lv: [58, 61] },
      { id: 'ngoaithanh', name: 'Bãi Ngoài Đồn', test: (x, z) => near(P(CL + 2600, 800), 900)(x, z) && pathD(x, z) > 60, circle: [P(CL + 2600, 800).x, P(CL + 2600, 800).z, 1400], count: 12, mobs: [['hvdaotac', 4], ['hvthichkhach2', 2]], lv: [57, 60] },
      { id: 'bainn', name: 'Bãi Như Nguyệt', test: (x, z) => near(BAINN, 1100)(x, z) && BEYOND(x, z) && pathD(x, z) > 50, circle: [BAINN.x, BAINN.z, 1600], count: 16, mobs: [['hvtienphong', 5], ['hvthuanbinh', 3]], lv: [61, 64] },
      { id: 'chotl', name: 'Chợ Kinh Thành', test: (x, z) => near(CHO, 800)(x, z) || near(P(1500, -2300), 900)(x, z), circle: [CHO.x, CHO.z + 300, 1100], count: 3, mobs: [['hvgiandiep', 1]], lv: [57, 57], active: () => qAt('q69', 'go') },
      { id: 'baothien', name: 'Chân Tháp Báo Thiên', test: (x, z) => near(P(2300, -1290), 360)(x, z), circle: [P(2300, -1290).x, P(2300, -1290).z, 260], count: 1, mobs: [['hvdaoso', 1]], lv: [62, 62], active: () => qAt('q74', 'go') },
      { id: 'bainn2', name: 'Bến Giặc Vượt Sông', test: (x, z) => near(BAINN2, 520)(x, z) && BEYOND(x, z), circle: [BAINN2.x, BAINN2.z, 420], count: 1, mobs: [['hvdaituong', 1]], lv: [66, 66], active: () => qAt('q77', 'go') }
    ];
    WD.regions = REG.map(r => Object.assign({}, r));

    // ======================= NGƯỜI =======================
    const passed = id => { const s = S(); if (!s || !s.q) return false; const i = HK.QUESTS.findIndex(q => q.id === id); return i >= 0 && i < s.q.i; };
        const N_ = (id, name, p, face, body, o) => Object.assign({ id, name, x: p.x, z: p.z, face, body }, o || {});
    const gN = gateIn(GATES[0], -880), gIn = gateIn(GATES[0], 620);   // lính canh đứng ngoài hào (hào giờ rộng hơn)
    WD.npcs = [
      N_('linhcongtl', 'Lính Canh Cửa Nam', { x: gN.x + 200, z: gN.z + 40 }, -0.4, 'glb/linhgac~h20', { q: 1 }),
      N_('lytuong', 'Lý Tướng Quân', P(HC.s, HC.t - 330), -0.89, 'glb/daituong', { q: 1 }),   // giữa ngự đạo, trên gạch hoa rồng cuối trước thềm rồng, quay mặt về Ngọ Môn
      N_('suquantl', 'Thầy Đồ Quốc Tử Giám', P(-1780, 900), 0.3, 'glb/thaydo~h30', { q: 1 }),
      N_('sutrutri', 'Sư Trụ Trì Báo Thiên', P(2420, -1190), 0.1, 'glb/thaycung~h200', { q: 1 }),
      N_('dotl', 'Đò Ngang Sông Cái', P(1550, CL + 1300), -0.6, 'glb/onglai~h170', { q: 1 }),
      N_('dotlve', 'Đò Về Kinh Thành', P(1550, RIVT + RIVW + 330), 2.6, 'glb/onglai~h170'),
      N_('lytuongnn', 'Lý Tướng Quân', P(1100, RIVT + RIVW + 1250), 0.3, 'glb/daituong', { q: 1 }),
      N_('thuyenvehl', 'Thuyền Về Hoa Lư', { x: SPAWN.x - 420, z: SPAWN.z + 120 }, 0.5, 'glb/onglai~h300', {
        travel: { map: 'hoalu', entry: 'thanglong', ask: 'Về Kinh Đô Hoa Lư?', sub: 'Thuyền xuôi Sông Cái rồi rẽ sông Hoàng Long. Sương mù dày đặc; khi sương tan, đã thấy núi đá Hoa Lư.', yes: 'Lên thuyền',
          lines: [['Thuyền Về Hoa Lư', 'Đất cũ Hoa Lư vẫn còn đó, sương dẫn đường thì đi.']] } }),
      N_('nghenhanroi', 'Nghệ Nhân Múa Rối', P(1560, -2290), -0.3, 'glb/muaroi~h20'),
      N_('thoducdong', 'Thợ Đúc Đồng', P(2150, -1900), 0.4, 'glb/thoren~h40'),
      N_('cobanhoa', 'Cô Bán Hoa', { x: LANG.x + 260, z: LANG.z - 200 }, 0.3, 'glb/banhoa~h20'),
      N_('onglaihotay', 'Ông Lái Đò Hồ Tây', { x: HOTAY.x + 2050, z: HOTAY.z + 1650 }, -0.8, 'glb/onglai~h120'),
      N_('linhtuan', 'Lính Tuần Đồn Lý', { x: DON.x - 300, z: DON.z + 500 }, 0.2, 'glb/vebinh~h200'),
      N_('bahangtl', 'Bà Hàng Bún', P(1300, -1640), 0.3, 'glb/banuoc~h120'),
      N_('hoctrotl', 'Học Trò Quốc Tử Giám', P(-2420, 900), -0.2, 'glb/hoctro~h40'),
      N_('quanvantl', 'Quan Văn Trực Điện', P(HC.s - 330, HC.t - HL + 410), 0.6, 'glb/quanvan~h20')
    ];
    const F = (body, p, face) => ({ body, x: p.x, z: p.z, face });
    WD.folk = [
      F('glb/linhgac~h200', P(-160, -CL + 350), 0.4), F('glb/linhgac~h200', P(160, -CL + 350), -0.4), 
      
      F('glb/ganhhang~h40', P(760, -1700), 0.6), F('glb/gainon~h80', P(1300, -1950), -0.5), F('glb/banhoa', P(1010, -1430), 0.2), F('glb/cotam~h120', P(700, -2400), -0.8), F('glb/laonong~h40', P(350, -1900), 0.4),
      F('glb/thusinh', P(-2100, 650), 0.3), F('glb/hoctro', P(-1950, 1180), 0.6), F('glb/thaydo', P(-2250, 1420), -0.3), F('glb/hoctro~h120', P(-2300, 950), 0.2),
      F('glb/thaycung~h40', P(-1560, -1700), 0.2), F('glb/bacu~h120', P(-1350, -1900), -0.4), F('glb/mynuong~h40', P(-1760, -1420), 0.5),
      F('glb/gaisen~h40', P(1560, 700), 0.4), F('glb/thachsanh~h120', P(2650, 500), -0.6), F('glb/quanho~h30', P(600, 2400), 0.3),
      F('glb/onglai~h40', P(600, CL + 1250), -0.6), F('glb/ganhhang', P(2000, CL + 1100), 0.6),
      F('glb/xathu~h200', P(500, RIVT + RIVW + 1300), 0.2), F('glb/vebinh~h200', P(1800, RIVT + RIVW + 1400), -0.3), F('glb/lactuong~h200', P(1300, RIVT + RIVW + 1700), 0.1), F('glb/nubinh~h200', P(800, RIVT + RIVW + 1700), 0.4),
      F('glb/nongphu~h120', OLD(2400, 11300), 0.3), F('glb/gainon~h200', { x: LANG.x - 300, z: LANG.z + 200 }, 0.6), F('glb/mucdong', OLD(4300, 12200), 0.2),
      F('glb/xathu~h20', { x: DON.x - 500, z: DON.z + 600 }, 0.2), F('glb/vosinh~h200', { x: DON.x + 350, z: DON.z + 650 }, -0.4)
    ];
    WD.folk.push(...OUTF);   // bản 11: dân ngoại thành (chợ cửa ô, làng, đồng)
    WD.objs = [
      { id: 'motcot', name: 'Chùa Một Cột', x: P(-1650, -1860).x, z: P(-1650, -1860).z, h: 620 },
      { id: 'dentruong', name: 'Đền Hai Vị Thần', x: DEN2.x + 120, z: DEN2.z + 420, h: 300 },
      { id: 'khuevan', name: 'Khuê Văn Các', x: P(-1960, 920).x, z: P(-1960, 920).z, h: 300 },
      { id: 'chuongbt', name: 'Chuông Báo Thiên', x: P(2600, -760).x, z: P(2600, -760).z, h: 200 }
    ];
    // dời nhẹ NPC / điểm nhiệm vụ ra chỗ trống — kiến trúc không mờ đi nên không được đứng khuất sau mái nhà, cổng, tường
    { const NUDGE = { lytuongnn: [106, 111], onglaihotay: [-170, 730], linhcongtl: [55, 275], dentruong: [178, 266] };
      for (const n of WD.npcs.concat(WD.objs)) { const d = NUDGE[n.id]; if (d) { n.x += d[0]; n.z += d[1]; } } }
    // ======================= PHỐ PHƯỜNG TRONG KINH THÀNH: nhà dọc phố, lấp kín các khu, chợ, đền chùa, bến thuyền, người qua lại =======================
    { const RC = HK.seeded(7707), rc = (a, b) => a + RC() * (b - a), pc = L => { L = L.filter(has); return L.length ? L[(RC() * L.length) | 0] : null; };
      const NP = WD.npcs.concat(WD.objs), KEYP = NP.map(p => [p.x, p.z]);
      // (bản 7: chỉ giữ NPC, điểm chạm làm điểm không được che; nhà hai bên phố được phép che mặt đường — nhà che nhân vật tự mờ đi)
      const hides = (k, x, z, sc) => { const e = SP.man[k]; if (!e) return true; const w = e.w * sc * 0.4, d = e.h * sc * 0.9 / 0.613; return KEYP.some(p => Math.abs(p[0] - x) < w && p[1] < z - 10 && p[1] > z - d); };
      const nearNP = (x, z, r) => NP.some(p => hyp(p.x - x, p.z - z) < r);
      let nB = 0, nT = 0, nP = 0;
      const house = (k, x, z, o) => { if (!k || hides(k, x, z, (o && o.s) || 1)) return false; return !!A(k, x, z, Object.assign({ flip: RC() < 0.5 }, o || {})); };
      // ================= QUY HOẠCH KINH THÀNH (bản 7) =================
      // lưới đường CITY_ROADS (ngự đạo, vành đai Hoàng Thành, đường ba cổng, phố ngang dọc); hai bên mỗi phố là vỉa hè rồi dãy nhà quay mặt ra phố
      // (phía xa camera thấy mặt tiền, phía gần camera thấy mặt sau — đủ bốn hướng nhờ ảnh trước / sau và lật ảnh); cây trồng trong ô đất bó vỉa
      const CW = 16, CWT = 14, CWP = 12, PIT = 35;   // bề rộng viền gạch hoa sen: đường / ô đất gốc cây / lối đá; nửa cạnh ô đất (đv thiết kế). Ô cây: cạnh ngoài 98 = 7 viên, cạnh trong 70 = 5 viên
      const hitR = (r, q) => r[0] < q[2] && r[2] > q[0] && r[1] < q[3] && r[3] > q[1];
      const roadR = CITY_ROADS.map(r => r.d === 's' ? [Math.min(r.a, r.b), r.c - r.w, Math.max(r.a, r.b), r.c + r.w] : [r.c - r.w, Math.min(r.a, r.b), r.c + r.w, Math.max(r.a, r.b)]);
      const PLAZA = [-760, HC.t - HL - 700, 760, HC.t - HL];
      const RES = { ht: [-1230, -1230, 1230, 1730], cho: [795, -2055, 1230, -1470], motcot: [-2055, -2055, -1470, -1470], vm: [-2850, 695, -1470, 1730], bt: [2245, -1230, 2850, 205], lake: [1470, 395, 2850, 1730], roi: [1470, -2850, 2055, -2245], bachma: [1720, 1960, 2060, 2310], gN: [-650, -CL, 650, -CL + 420], gT: [-CL, -1050, -CL + 420, 250], gDN: [CL - 420, -350, CL, 950], gD: [650, CL - 420, 1950, CL] };   // gN…gD: chừa quanh bốn cổng
      const RESL = Object.values(RES), occ = [];
      const inRoad = (q, pad) => roadR.some(r => hitR([r[0] - pad, r[1] - pad, r[2] + pad, r[3] + pad], q)) || hitR(PLAZA, q);
      const freeR = (q, pad) => !inRoad(q, pad == null ? 20 : pad) && !RESL.some(r => hitR(r, q)) && !occ.some(r => hitR(r, q)) && Math.max(-q[0], q[2], -q[1], q[3]) < CL - 110;
      const MIR = { SW: 'SE', SE: 'SW', NE: 'NW', NW: 'NE' };
      const HV = { bep: ['tn_bep_f', 'SW', 'tn_bep_b', 'NW'], phen: ['tn_phen_f', 'SW', 'tn_phen_b', 'NW'], ren: ['tn_ren_f', 'SE', 'tn_ren_b', 'NE'], thuoc: ['tn_thuoc_f', 'SE', 'tn_thuoc_b', 'NW'],
        vai: ['tn_vai_f', 'SE', 'tn_vai_b', 'NE'], pho3: ['tn_pho3_f', 'SW', 'tn_pho3_b', 'NW'], giang: ['tn_giang_f', 'SE', 'tn_giang_b', 'NW'], dienx: ['tn_dienx_f', 'SE', 'tn_dienx_b', 'NW'] };
      const view = (a, D) => { const [f, fd, b, bd] = HV[a]; return D === fd ? [f, false] : D === MIR[fd] ? [f, true] : D === bd ? [b, false] : [b, true]; };
      const EXT = {};   // khung chân nhà theo (s, t) quanh điểm neo
      const ext = (k, fl, sc) => { const id = k + (fl ? 1 : 0) + sc; if (EXT[id]) return EXT[id]; const o = P(0, 0), Q = SP.foot(k, o.x, o.z, sc, fl, 1); if (!Q) return null; let s0 = 1e9, s1 = -1e9, t0 = 1e9, t1 = -1e9; for (const [x, z] of Q) { const [a, b] = ST(x, z); s0 = Math.min(s0, a); s1 = Math.max(s1, a); t0 = Math.min(t0, b); t1 = Math.max(t1, b); } return EXT[id] = [s0, t0, s1, t1]; };
      const pits = CPL.pits, paths = CPL.paths, meds = CPL.meds;
      const TREES = { pho: ['bang', 'phuong', 'hoe'], dan: ['hoe', 'bang', 'phuong', 'xanh2'], chua: ['da', 'hoe', 'bang'], vm: ['hoe', 'phuong', 'da'] };
      const pitTree = (s, t, k, sc) => { const q = [s - PIT - CWT, t - PIT - CWT, s + PIT + CWT, t + PIT + CWT]; if (inRoad(q, 0) || occ.some(r => hitR(r, q)) || nearNPst(s, t, 160)) return false; const p = P(s, t); if (!has(k) || !A(k, p.x, p.z, { s: sc || rc(0.72, 0.86), flip: RC() < 0.5 })) return false; pits.push([s, t]); occ.push(q); nT++; return true; };
      const CHOst = ST(CHO.x, CHO.z);
      const lamp = (s, t, fl) => { const q = [s - 22, t - 22, s + 22, t + 22]; if (hyp(s - CHOst[0], t - CHOst[1]) < 600) return false; if (inRoad(q, 0) || occ.some(r => hitR(r, q)) || nearNPst(s, t, 110)) return false; const p = P(s, t); if (!A('tn_denda', p.x, p.z, { flip: !!fl })) return false; occ.push(q); nP++; return true; };
      const NPST = NP.map(n => ST(n.x, n.z)); function nearNPst(s, t, r) { return NPST.some(([a, b]) => Math.abs(a - s) < r && Math.abs(b - t) < r); }
      const place = (k, s, t, o) => { const p = P(s, t), it = A(k, p.x, p.z, o || {}); if (!it) return null; const e = ext(k, !!(o && o.flip), (o && o.s) || 1); if (e) occ.push([s + e[0] - 22, t + e[1] - 22, s + e[2] + 22, t + e[3] + 22]); nB++; return it; };
      const placeW = (k, x, z, o) => { const [s, t] = ST(x, z); return place(k, s, t, o); };   // công trình đặt theo toạ độ thế giới, vẫn ghi chỗ chiếm
      const district = (s, t) => s > -700 && t < -1350 ? 'pho' : s < -1350 && t < -400 ? 'chua' : s < -1350 ? 'vm' : 'dan';
      const PALH = { pho: [['pho3', 'vai', 'thuoc', 'pho3', 'bep', 'vai', 'pho3'], ['vai', 'thuoc', 'phen', 'bep']], dan: [['bep', 'pho3', 'phen', 'bep', 'thuoc'], ['phen', 'bep', 'phen', 'vai']],
        chua: [['bep', 'phen', 'thuoc', 'bep'], ['phen', 'bep']], vm: [['bep', 'pho3', 'thuoc', 'phen'], ['phen', 'bep', 'phen']], ren: [['ren', 'ren', 'bep', 'ren'], ['phen', 'bep']] };
      // -- quảng trường Ngọ Môn, ngự đạo: gạch hoa rồng, đèn đá, hàng cây --
      meds.push([0, HC.t - HL - 330, 150], [-420, HC.t - HL - 330, 95], [420, HC.t - HL - 330, 95]);
      for (const t of [-2650, -2150, -1750]) meds.push([0, t, 110]);
      for (const [s, t] of [[-1350, -1350], [1350, -1350], [-1350, 1850], [1350, 1850], [0, -2150]]) meds.push([s, t, 95]);
      for (const sx of [-1, 1]) { for (const t of [HC.t - HL - 640, HC.t - HL - 60]) { const p = P(sx * 700, t); A('tn_denda', p.x, p.z, { flip: sx > 0 }); occ.push([sx * 700 - 22, t - 22, sx * 700 + 22, t + 22]); } }
      // -- dải cây quanh tường Hoàng Thành (giữa tường và đường vành đai) --
      for (let t = HC.t - HL + 120; t <= HC.t + HL - 60; t += 280) for (const sx of [-1, 1]) pitTree(sx * 1172, t, pick(['hoe', 'phuong', 'bang']), 0.78);
      for (let s = -980; s <= 980; s += 280) pitTree(s, HC.t + HL + 122, pick(['hoe', 'phuong', 'bang']), 0.78);
      for (const sx of [-1, 1]) for (let s = 860; s <= 1140; s += 280) for (let t = HC.t - HL - 560; t <= HC.t - HL - 120; t += 220) pitTree(sx * s, t, 'hoe', 0.8);
      // -- Chùa Một Cột: giữa vườn vuông, lầu chuông, đèn đá, bia, lối đá từ phố vào --
      { const [ms, mt] = ST(MOTCOT.x, MOTCOT.z); place('tn_motcot', ms, mt, {}); place('tn_lauchuong', ms + 255, mt + 255, {});   // lầu chuông bên phải, không che chùa
        paths.push([ms + 120, mt - 60, -1470, mt + 60]); meds.push([ms + 230, mt, 45]);
        for (const [ds, dt] of [[170, 110], [170, -110]]) lamp(ms + ds + 60, mt + dt, ds > 0);
        AP('tl_bia', ms - 160, mt + 230, {}); AP('tl_bia', ms + 30, mt + 250, { flip: true });
        for (const [ds, dt, k] of [[-230, -230, 'da'], [-230, 230, 'hoe'], [230, 240, 'hoe'], [-60, -250, 'bang']]) pitTree(ms + ds, mt + dt, k, 0.85); }
      // -- Văn Miếu – Quốc Tử Giám (quay mặt về phố t = 600): tam quan → Khuê Văn Các → giếng Thiên Quang → Đại Thành; giảng đường hai bên, tượng, bia, đèn --
      { const [vs] = ST(VM.gate.x, VM.gate.z), [, tg] = ST(VM.gate.x, VM.gate.z), [, tk] = ST(VM.khue.x, VM.khue.z), [, tq] = ST(VM.gieng.x, VM.gieng.z), [, th] = ST(VM.hall.x, VM.hall.z);
        placeW('tl_tamquan', VM.gate.x, VM.gate.z, { s: 0.82 }); mark(VM.gate.x, VM.gate.z, 400);
        placeW('khue_van_cac', VM.khue.x, VM.khue.z, { s: 1.0 }); mark(VM.khue.x, VM.khue.z, 300);
        placeW('tl_hosen', VM.gieng.x, VM.gieng.z, { s: 0.8 }); WD.blockCircle(VM.gieng.x, VM.gieng.z, 250);
        placeW('tl_vanmieu', VM.hall.x, VM.hall.z, { s: 0.9 }); mark(VM.hall.x, VM.hall.z, 500);
        place('tn_giang_f', vs - 500, tq - 60, {}); place('tn_giang_b', vs + 500, tq - 60, {});
        place('tn_tuongquan', vs + 230, tk - 40, {});
        paths.push([vs - 80, 600 + 95, vs + 80, th - 120]); meds.push([vs, (tg + tk) / 2, 60]);
        for (let t = tg + 90; t < th - 270; t += 150) for (const sx of [-1, 1]) if (Math.abs(t - tq) > 170) lamp(vs + sx * 150, t, sx > 0);
        for (const sx of [-1, 1]) for (let k = 0; k < 3; k++) AP('tl_bia', vs + sx * 250, tq - 120 + k * 120, { flip: sx > 0 });
        for (const [ds, dt, k] of [[-600, 120, 'hoe'], [600, 120, 'hoe'], [-600, 880, 'da'], [600, 880, 'da'], [-330, th - tg - 60, 'phuong'], [330, th - tg - 60, 'phuong']]) pitTree(vs + ds, tg + dt, k, 0.86); }
      // -- Tháp Báo Thiên, lầu chuông (Chuông Báo Thiên), chùa Báo Thiên --
      { const [bs, bt] = ST(BAOTHIEN.x, BAOTHIEN.z), [cs, ct] = ST(CHUABT.x, CHUABT.z);
        place('tn_thapbt', bs, bt, {}); place('tn_lauchuong', bs + 190, bt + 320, { flip: true }); placeW('tl_denht', CHUABT.x, CHUABT.z, { s: 0.78 }); mark(CHUABT.x, CHUABT.z, 400);
        paths.push([bs - 70, -1230, bs + 70, bt - 150]); meds.push([bs, -1180, 55]);
        for (const sx of [-1, 1]) lamp(bs + sx * 140, bt - 230, sx > 0);
        for (const [ds, dt, k] of [[-260, -60, 'bang'], [250, 120, 'da'], [-280, 620, 'hoe'], [230, 1020, 'phuong']]) pitTree(bs + ds, bt + dt, k, 0.85); void cs; void ct; }
      // -- Hồ Lục Thủy: rùa đồng ngậm kiếm trên bờ, liễu quanh hồ --
      { const [ls, lt] = ST(LUCTHUY.x, LUCTHUY.z); A('tl_hoguom', LUCTHUY.x, LUCTHUY.z, { s: 0.78 }); mark(LUCTHUY.x, LUCTHUY.z, 1250);
        place('tn_ruakiem', ls - 120, lt - 560, {});
        // bản 12: bờ hồ là bãi cỏ (không lát gạch) → cây trồng thẳng trên cỏ (không ô đất bó vỉa); bụi cây, cỏ, hoa, lau ven bờ nối bờ cỏ vẽ sẵn của hồ
        const RL = HK.seeded(5151), rl = (a, b) => a + RL() * (b - a), pl = L => { L = L.filter(has); return L.length ? L[(RL() * L.length) | 0] : null; };
        const lkTree = (x, z, k, sc) => { const [s, t] = ST(x, z), q = [s - 50, t - 50, s + 50, t + 50]; if (Math.max(Math.abs(s), Math.abs(t)) > CL - 200 || inRoad(q, 0) || occ.some(r => hitR(r, q)) || nearNPst(s, t, 160) || !k) return false; if (!A(k, x, z, { s: sc, flip: RL() < 0.5 })) return false; occ.push(q); nT++; return true; };
        for (let a = 0; a < TAU; a += TAU / 18) lkTree(LUCTHUY.x + Math.cos(a) * 1260, LUCTHUY.z + Math.sin(a) * 1080, pl(['lieu', 'lieu', 'phuong', 'hoe']), 0.86);
        for (let a = rl(0, 0.2); a < TAU; a += rl(0.08, 0.15)) { const k = rl(1.0, 1.16), x = LUCTHUY.x + Math.cos(a) * 1060 * k, z = LUCTHUY.z + Math.sin(a) * 900 * k, [s, t] = ST(x, z);
          if (Math.max(Math.abs(s), Math.abs(t)) > CL - 150 || inRoad([s - 30, t - 30, s + 30, t + 30], 0) || nearNPst(s, t, 140) || WD.blocked(x, z)) continue;
          A(pl(RL() < 0.55 ? ['bui1', 'bui3', 'bui2', 'bui4', 'v2_bui0', 'v2_bui1', 'sw_duongxi'] : RL() < 0.6 ? ['co1', 'co2', 'co3', 'co4', 'v2_co0', 'v2_co1', 'v2_co2'] : ['hoacuc', 'hoatrang', 'v2_hoa0', 'bui_hoatrang', 'hoahong']), x, z, { block: false, s: rl(0.75, 1.0), flip: RL() < 0.5 }); }
        for (let i = 0; i < 6; i++) { const a = rl(0, TAU), x = LUCTHUY.x + Math.cos(a) * 1060 * rl(1.18, 1.32), z = LUCTHUY.z + Math.sin(a) * 900 * rl(1.18, 1.32); lkTree(x, z, pl(['xanh3', 'caynho', 'dao', 'sw_cau']), rl(0.8, 0.95)); } }
      // -- chợ kinh thành: sạp xếp hai dãy, chum vại, đèn --
      { const [cs, ct] = ST(CHO.x, CHO.z);
        for (const ds of [-140, 0, 140]) for (const dt of [-210, -40, 130, 290]) if (!(ds === 0 && dt === 130)) place('tl_sap', cs + ds, ct + dt, { flip: ds > 0, s: 0.86 });
                for (const [ds, dt, k] of [[-70, -290, 'tl_chum'], [70, -290, 'tl_thung'], [-70, 130, 'cho_chum'], [70, 130, 'ro_tre'], [0, 60, 'gian_bau'], [0, 200, 'tl_chum'], [-200, 40, 'xe_day'], [200, -120, 'thung_thoc']]) { const p = P(cs + ds, ct + dt); if (has(k)) A(k, p.x, p.z, { block: false, flip: RC() < 0.5 }); }
        void 0; }   // bản 12: chợ không dựng cột đèn đá (lamp() cũng bỏ mọi đèn trong vùng chợ)
      // -- thủy đình múa rối bên ao sen --
      { const [ms, mt] = ST(MUAROI.x, MUAROI.z); placeW('tl_muaroi', MUAROI.x, MUAROI.z, { s: 0.95 }); mark(MUAROI.x, MUAROI.z, 420);
        const ao = P(ms + 170, mt + 230); placeW('tl_hosen', ao.x, ao.z, { s: 0.7 }); WD.blockCircle(ao.x, ao.z, 220);
        for (const [ds, dt, k] of [[-230, -230, 'lieu'], [230, -200, 'phuong'], [-220, 240, 'bang']]) pitTree(ms + ds, mt + dt, k, 0.82); }
      // -- đền Bạch Mã (trấn đông) --
      { place('tn_bachma', 1890, 2140, {}); pitTree(1700, 1990, 'da', 0.82); pitTree(1700, 2290, 'hoe', 0.82); }
      // -- dãy nhà hai bên mọi phố: lượt 1 phía xa camera (thấy mặt tiền), lượt 2 phía gần (thấy mặt sau); chỗ hẹp thử nhà nhỏ hơn cho kín dãy --
      const order = CITY_ROADS.map((r, i) => i).sort((a, b) => CITY_ROADS[b].w - CITY_ROADS[a].w), HSC = 0.9;
      for (const pass of [0, 1]) for (const ri of order) { const r = CITY_ROADS[ri];
        for (const sd of [-1, 1]) {
          const D = r.d === 's' ? (sd > 0 ? 'SW' : 'NE') : (sd < 0 ? 'SE' : 'NW'), near = D === 'NE' || D === 'NW'; if (near !== !!pass) continue;
          const SWK = r.k === 'pho' ? 62 : 124, a0 = Math.max(Math.min(r.a, r.b), -CL + 120), a1 = Math.min(Math.max(r.a, r.b), CL - 120);
          let u = a0 + 20, k = ri * 3 + (sd > 0 ? 1 : 0), prevEnd = null, lampOn = false;
          while (u < a1 - 100) {
            const ps = r.d === 's' ? u : r.c + sd * 260, pt = r.d === 's' ? r.c + sd * 260 : u; let ds = district(ps, pt);
            if (r.d === 't' && r.c === 2150 && sd < 0 && pt < -1350) ds = 'ren';   // phố lò rèn
            const pal = PALH[ds][near ? 1 : 0]; let done = null;
            for (let j = 0; j < pal.length && !done; j++) {
              const asset = pal[(k + j) % pal.length], [key, fl] = view(asset, D), e = has(key) ? ext(key, fl, HSC) : null; if (!e) continue;
              let sa, ta; const g = r.w + SWK;
              if (r.d === 's') { sa = u - e[0]; ta = sd > 0 ? r.c + g - e[1] : r.c - g - e[3]; } else { ta = u - e[1]; sa = sd < 0 ? r.c - g - e[2] : r.c + g - e[0]; }
              const q = [sa + e[0], ta + e[1], sa + e[2], ta + e[3]], pp = P(sa, ta);
              if (!freeR(q, 14) || hides(key, pp.x, pp.z, HSC) || nearNP(pp.x, pp.z, 240) || waterD(pp.x, pp.z) < 160 || lucD(pp.x, pp.z) < 0.3) continue;
              if (place(key, sa, ta, { flip: fl, s: HSC })) done = r.d === 's' ? e[2] - e[0] : e[3] - e[1];
            }
            if (done) {
              // chỗ hở giữa hai nhà: cây (ô đất bó vỉa) hoặc đèn đá trên vỉa hè
              if (prevEnd != null && u - prevEnd > 70) { const um = (prevEnd + u) / 2, ns = r.c + sd * (r.w + CW + PIT + CWT + 4); const [ss, tt] = r.d === 's' ? [um, ns] : [ns, um]; if (lampOn) lamp(ss, tt, sd > 0); else pitTree(ss, tt, pick(TREES[ds === 'ren' ? 'pho' : ds])); lampOn = !lampOn; }
              prevEnd = u + done; u += done + rc(70, 110); k++; continue; }
            u += 40;
          }
        }
      }
      // -- hàng cây, đèn dọc ngự đạo và vành đai (vỉa hè hai bên) --
      for (const r of CITY_ROADS) { if (r.k !== 'dai' && r.k !== 'vanh' && r.k !== 'cong') continue;
        const a0 = Math.max(Math.min(r.a, r.b), -CL + 150), a1 = Math.min(Math.max(r.a, r.b), CL - 150);
        for (const sd of [-1, 1]) for (let u = a0 + 140, i = 0; u < a1 - 100; u += 240, i++) { const ns = r.c + sd * (r.w + CW + PIT + CWT + 4), [s, t] = r.d === 's' ? [u, ns] : [ns, u]; if (i % 2) lamp(s, t, sd > 0); else pitTree(s, t, pick(['hoe', 'phuong', 'bang'])); } }
      // -- lòng khu: vườn nhỏ (cây trong ô đất), giếng, chum nước ở chỗ còn trống --
      { let n = 0; const MAXG = low ? 80 : 170;
        for (let t = -CL + 220; t < CL - 200 && n < MAXG; t += 170) for (let s = -CL + 220; s < CL - 200 && n < MAXG; s += 170) {
          const q = [s - 85, t - 85, s + 85, t + 85]; if (!freeR(q, 30)) continue; const p = P(s, t); if (WD.blocked(p.x, p.z) || waterD(p.x, p.z) < 200 || lucD(p.x, p.z) < 0.35 || nearNP(p.x, p.z, 250)) continue;
          const ds = district(s, t), r = RC();
          if (r < 0.62) { if (pitTree(s, t, pick(TREES[ds]), rc(0.8, 0.95))) { occ.push(q); n++; } }
          else if (r < 0.8) { const k = pc(['gieng_da', 'chum_nuoc', 'tl_chum', 'day_phoi']); if (k) { A(k, p.x, p.z, { flip: RC() < 0.5, block: k === 'gieng_da' }); occ.push(q); n++; } }
          else occ.push(q); } }
      // -- vẽ mặt nạ nền: đường (lát chéo), vỉa đá, ô đất gốc cây, lối đá --
      { const MN = FLOOR.MN, k = MN / FLOOR.SP, S0 = FLOOR.S0, mkC = () => { const c = document.createElement('canvas'); c.width = c.height = MN; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, MN, MN); return g; };
        const gR = mkC(), gC = mkC(), gS = mkC(), gP = mkC(), RR = (g, q, d) => { d = d || 0; g.fillRect((q[0] - d - S0) * k, (q[1] - d - S0) * k, (q[2] - q[0] + 2 * d) * k, (q[3] - q[1] + 2 * d) * k); };
        gC.fillStyle = '#fff'; for (const q of roadR) RR(gC, q, CW); RR(gC, PLAZA, CW); for (const q of paths) RR(gC, q, CWP);
        gC.fillStyle = '#000'; for (const q of roadR) RR(gC, q); RR(gC, PLAZA); for (const q of paths) RR(gC, q);
        gR.fillStyle = '#fff'; for (const q of roadR) RR(gR, q); RR(gR, PLAZA);
        gP.fillStyle = '#fff'; for (const q of paths) RR(gP, q);
        for (const [s, t] of pits) { const q = [s - PIT, t - PIT, s + PIT, t + PIT]; gC.fillStyle = '#fff'; RR(gC, q, CWT); gC.fillStyle = '#000'; RR(gC, q); gS.fillStyle = '#fff'; RR(gS, q); gR.fillStyle = '#000'; RR(gR, q, CWT); gP.fillStyle = '#000'; RR(gP, q, CWT); }
        const dR = gR.getImageData(0, 0, MN, MN).data, dC = gC.getImageData(0, 0, MN, MN).data, dS = gS.getImageData(0, 0, MN, MN).data, dP = gP.getImageData(0, 0, MN, MN).data, mk = FLOOR.mk;
        for (let i = 0, n = MN * MN; i < n; i++) { const o = i * 4; mk[o] = dR[o]; mk[o + 1] = dC[o]; mk[o + 2] = dS[o]; mk[o + 3] = dP[o]; }
        FLOOR.tex.needsUpdate = true; WD.dbgFloor = { FLOOR, CPL }; }
      // -- viền gạch hoa sen (ảnh của chủ dự án) quanh đường, quảng trường, lối đá, ô đất gốc cây: dải phẳng, viên vuông cạnh = bề rộng viền,
      //    dọc theo cạnh (s hoặc t) nên viên gạch luôn thẳng hàng với lối đi; chỗ đường giao nhau thì cắt viền --
      { const c = HK.VL.tex.cv_tn_vien; if (c) { const tx = new THREE.CanvasTexture(c); tx.wrapS = THREE.RepeatWrapping; tx.wrapT = THREE.ClampToEdgeWrapping; tx.encoding = THREE.sRGBEncoding; tx.anisotropy = 8;
          const pos = [], uv = [], nor = [], HOLES = roadR.concat([PLAZA], paths);
          const cut = (d, lo, hi, a0, a1) => { let iv = [[a0, a1]];
            for (const [hs0, ht0, hs1, ht1] of HOLES) { const [b0, b1, c0, c1] = d === 's' ? [ht0, ht1, hs0, hs1] : [hs0, hs1, ht0, ht1]; if (b0 >= hi - 0.5 || b1 <= lo + 0.5) continue;
              iv = iv.flatMap(([x0, x1]) => c1 <= x0 || c0 >= x1 ? [[x0, x1]] : [[x0, Math.min(x1, c0)], [Math.max(x0, c1), x1]].filter(([u, v]) => v - u > 1)); }
            return iv; };
          const quad = (d, lo, hi, a0, a1, w, u0) => { const ua = (a0 - u0) / w / 2, ub = (a1 - u0) / w / 2, C = d === 's' ? [[a0, lo], [a1, lo], [a1, hi], [a0, hi]] : [[lo, a0], [hi, a0], [hi, a1], [lo, a1]], U = d === 's' ? [[ua, 0], [ub, 0], [ub, 1], [ua, 1]] : [[ua, 0], [ua, 1], [ub, 1], [ub, 0]];   // cùng chiều quấn (mặt hướng lên) cho cả hai hướng
            for (const i of [0, 1, 2, 0, 2, 3]) { const p = P(C[i][0], C[i][1]); pos.push(p.x, 1.6, p.z); uv.push(U[i][0], U[i][1]); nor.push(0, 1, 0); } };
          const ring = (q, w, holes) => { const [s0, t0, s1, t1] = q;
            for (const [lo, hi] of [[t0 - w, t0], [t1, t1 + w]]) for (const [a, b] of holes ? cut('s', lo, hi, s0 - w, s1 + w) : [[s0 - w, s1 + w]]) quad('s', lo, hi, a, b, w, s0 - w);
            for (const [lo, hi] of [[s0 - w, s0], [s1, s1 + w]]) for (const [a, b] of holes ? cut('t', lo, hi, t0, t1) : [[t0, t1]]) quad('t', lo, hi, a, b, w, t0); };
          for (const q of roadR) ring(q, CW, true); ring(PLAZA, CW, true); for (const q of paths) ring(q, CWP, true);
          for (const [s, t] of pits) ring([s - PIT, t - PIT, s + PIT, t + PIT], CWT, false);
          const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
          const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: tx, color: new THREE.Color(0.36, 0.29, 0.26), depthWrite: false, side: THREE.DoubleSide })); m.renderOrder = -1.87; m.receiveShadow = true; scene.add(m); WD.curbs = m; } }   // màu nhân (tuyến tính): viền sẫm hơn nền gạch
      // -- gạch hoa rồng đất nung (tấm phẳng nằm trên nền) --
      { const c = HK.VL.tex.cv_tn_rong; if (c) { const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 8; const pos = [], uv = [], nor = [];
          for (const [s, tt, r] of meds) { if (!r) continue; const q = [P(s - r, tt - r), P(s + r, tt - r), P(s + r, tt + r), P(s - r, tt + r)], U4 = [[0, 0], [1, 0], [1, 1], [0, 1]];
            for (const i of [0, 1, 2, 0, 2, 3]) { pos.push(q[i].x, 1.8, q[i].z); uv.push(U4[i][0], U4[i][1]); nor.push(0, 1, 0); } }
          const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
          const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: t, depthWrite: false, side: THREE.DoubleSide })); m.renderOrder = -1.85; m.receiveShadow = true; scene.add(m); WD.medallions = m; } }
      // -- bến Sông Cái: cầu tàu gỗ, nhà sàn ven sông, thuyền --
      { const [bs] = ST(BEN.x, BEN.z);
        for (let s = bs - 2600; s < bs + 2800; s += rc(380, 520)) { if (Math.abs(s - bs) < 380) continue;
          let tt = CL + 420; while (tt < RIVT && riverD(P(s, tt).x, P(s, tt).z) > 60) tt += 30;
          const e = P(s, tt - 40); if (RC() < 0.85 && has('tlv_ben0')) A(RC() < 0.5 ? 'tlv_ben0' : 'tlv_van', e.x, e.z, { block: false, s: rc(0.9, 1.1), flip: RC() < 0.5 });
          const w = P(s + rc(-80, 80), tt + rc(120, 260)); if (RC() < 0.6 && inWater(w.x, w.z, -60)) A(pc(['thuyen_mai', 'thuyen_chai']), w.x, w.z, { block: false, flip: RC() < 0.5 });
          const hh = P(s + rc(-60, 60), tt - rc(330, 420)); if (!inCity(hh.x, hh.z, -260) && okSpot(hh.x, hh.z, 160) && !nearNP(hh.x, hh.z, 450)) house(pc(['tlv_sam0', 'tlv_sam1', 'tlv_sam2', 'nha_san']), hh.x, hh.z, { s: rc(0.85, 1) });
          const pp = P(s + rc(-150, 150), tt - rc(150, 260)); if (!inCity(pp.x, pp.z, -200) && okSpot(pp.x, pp.z, 60) && !nearNP(pp.x, pp.z, 300)) A(pc(['luoi_ca', 'ro_tre', 'thung_chai', 'cho_chum', 'xe_day', 'tl_chum', 'tl_thung']), pp.x, pp.z, { block: false, flip: RC() < 0.5 }); } }
      // -- người qua lại các khu --
      const FOLK = { pho: ['glb/ganhhang', 'glb/gainon~h40', 'glb/banhoa~h80', 'glb/laonong', 'glb/cotam~h40', 'glb/bacu~h20'], dan: ['glb/nongphu', 'glb/gainon', 'glb/mucdong', 'glb/laonong~h80', 'glb/ganhhang~h120'], chua: ['glb/thaycung', 'glb/bacu', 'glb/mynuong~h80', 'glb/gaisen'], vm: ['glb/thusinh', 'glb/hoctro~h80', 'glb/thaydo~h40'] };
      let nF = 0; const MAXF = low ? 8 : 26;
      for (let k = 0; k < 400 && nF < MAXF; k++) { const s = rc(-CL + 400, CL - 400), t = rc(-CL + 400, CL - 400), p = P(s, t); if (inHoang(p.x, p.z, -200) || pathD(p.x, p.z) > 260 || WD.blocked(p.x, p.z) || nearNP(p.x, p.z, 300) || waterD(p.x, p.z) < 150) continue;
        WD.folk.push(F(pc(FOLK[district(s, t)]), p, rc(-1.2, 1.2))); nF++; }
      for (const [b, p, f] of PFOLK) WD.folk.push(F(b, p, f));
      // -- bản 12: cảnh sinh hoạt dọc vỉa hè (xen giữa cây, đèn): xe kéo hàng, xe thồ, thùng gỗ, bao tải, chum, củi, rổ rá, sào phơi đồ, khung phơi vải, xa quay sợi --
      { const RV = HK.seeded(9393), rv = (a, b) => a + RV() * (b - a);
        const GRP = { pho: [['xe_day', 'ml_bao1'], ['ml_hopten', 'ml_bao1', 'cho_chum'], ['xe_lua'], ['ml_hopten', 'ml_hopten', 'ml_bao1'], ['ml_phoilua'], ['thung_thoc', 'ml_ro'], ['xe_day', 'ml_hopten']],
          dan: [['day_phoi'], ['ml_phoido'], ['ml_cui', 'ml_ro'], ['xe_day', 'ml_cui'], ['ml_xamay', 'ml_ro'], ['chum_nuoc', 'ml_ro'], ['xe_lua'], ['day_phoi', 'chum_nuoc']],
          chua: [['ml_cui', 'ml_ro'], ['chum_nuoc'], ['day_phoi'], ['xe_day']], vm: [['ml_hopten', 'ml_bao1'], ['day_phoi'], ['xe_day', 'ml_bao1'], ['ml_cui', 'ml_ro'], ['ml_phoido']] };
        const BIG = /^(xe_lua|ml_phoilua|day_phoi|ml_phoido)/;
        const one = (k, s, t, hb) => { if (!k || !has(k)) return false; const q = [s - hb, t - hb, s + hb, t + hb];
          if (inRoad(q, 6) || occ.some(r => hitR(r, q)) || RESL.some(r => hitR(r, q)) || nearNPst(s, t, 170) || Math.max(Math.abs(s), Math.abs(t)) > CL - 140) return false;
          const p = P(s, t); if (WD.blocked(p.x, p.z) || waterD(p.x, p.z) < 120 || lucD(p.x, p.z) < 0.3) return false;
          if (!A(k, p.x, p.z, { block: /^xe_/.test(k), s: rv(0.92, 1.08), flip: RV() < 0.5 })) return false; occ.push(q); nP++; return true; };
        // chỗ trống giữa các dãy nhà, khe giữa hai nhà, góc vỉa hè rộng: thử ngẫu nhiên, gần phố (thấy được), không lấn đường / nhà / NPC
        let nL = 0;
        for (let t = 0; t < 9000 && nL < (low ? 36 : 100); t++) {
          const s = rv(-CL + 170, CL - 170), tt = rv(-CL + 170, CL - 170), p = P(s, tt); if (inHoang(p.x, p.z, -120) || pathD(p.x, p.z) > 520) continue;
          const L = GRP[district(s, tt)] || GRP.dan, g = L[(RV() * L.length) | 0];
          if (!one(g[0], s, tt, BIG.test(g[0]) ? 62 : 40)) continue; nL++;
          for (let i = 1; i < g.length; i++) { const a = rv(0, TAU), d = rv(70, 100); one(g[i], s + Math.cos(a) * d, tt + Math.sin(a) * d, 28); } }
        HK.TL_LIFE = nL; }
      HK.TL_CITY = { houses: nB, trees: nT, props: nP, folk: nF + PFOLK.length };
    }
    // ======================= LẤP CHỖ TRỐNG NGOẠI THÀNH: XÓM NHÀ, VƯỜN RAU, VƯỜN CÂY, LÙM TRE =======================
    { const RF = HK.seeded(6262), rf = (a, b) => a + RF() * (b - a), pf = L => { L = L.filter(has); return L[(RF() * L.length) | 0]; };
      const S = 520, n = Math.ceil(W / S), occ = new Uint16Array(n * n);
      for (const it of SP.items) { if (!it.e || it.e.k === 'grass' || it.e.k === 'flat') continue; const i = Math.floor(it.x / S), j = Math.floor(it.z / S); if (i >= 0 && j >= 0 && i < n && j < n) occ[j * n + i]++; }
      const NP = WD.npcs.concat(WD.objs), KEYP = NP.map(p => [p.x, p.z]);
      for (const L of ROADS) for (let i = 0; i < L.length - 1; i++) { const m = Math.max(1, Math.ceil(hyp(L[i + 1][0] - L[i][0], L[i + 1][1] - L[i][1]) / 120)); for (let j = 0; j < m; j++) KEYP.push([L[i][0] + (L[i + 1][0] - L[i][0]) * j / m, L[i][1] + (L[i + 1][1] - L[i][1]) * j / m]); }
      const GV = []; for (const g of GATES) for (let d = 200; d <= 2200; d += 250) { const p = gateIn(g, -d); GV.push(p); KEYP.push([p.x, p.z]); }
      for (const p of [BEN, BENNN, SPAWN]) KEYP.push([p.x, p.z]);
      const hides = (k, x, z, sc) => { const e = SP.man[k]; if (!e) return false; const w = e.w * sc * 0.36, d = e.h * sc * 0.88 / 0.613; return KEYP.some(p => Math.abs(p[0] - x) < w && p[1] < z - 20 && p[1] > z - d); };
      const gateCorr = (x, z) => GV.some(p => hyp(p.x - x, p.z - z) < 480);
      const farPl = (x, z) => NP.every(p => hyp(p.x - x, p.z - z) > 380) && [BEN, BENNN, SPAWN].every(p => hyp(p.x - x, p.z - z) > 600);
      const ok = (x, z, rd) => okSpot(x, z, rd) && !inCity(x, z, -420) && !gateCorr(x, z);
      const HOUSE = ['mai_tranh', 'leu_tranh', 'nha_tu_nho', 'nha_san', 'nha_chu_L', 'nha_tu', 'kho_lua', 'mai_tranh', 'leu_tranh'];
      const FRUIT = ['chuoi1', 'chuoi2', 'sw_chuoi', 'sw_chuoi2', 'dua1', 'dua2', 'sw_cau', 'caynho', 'xanh3', 'sw_cay4'];
      const BIGT = ['xanh1', 'xanh2', 'gao', 'da', 'hoe', 'sw_cayto', 'lieu', 'bang', 'phuong'];
      const BAMB = ['tre1', 'tre3', 'tre4', 'tre5'], BUSH = ['bui1', 'hoagiay', 'bui_hoatrang', 'bui3', 'sw_duongxi', 'co1'];
      const tree = (k, x, z, rd) => { if (!k || !ok(x, z, rd || 130)) return false; if (!A(k, x, z, { flip: RF() < 0.5, s: rf(0.85, 1.1) })) return false; mark(x, z, 120); return true; };
      const garden = (x, z) => {
        if (!ok(x, z, 220) || inField(x, z, 160)) return false;
        A('dc_dat', x, z, { block: false, s: rf(1.0, 1.2) }); const L = RF() < 0.6 ? ['cai'] : ['cai', 'cai', 'ngo'];
        for (let r = -2; r <= 2; r++) for (let c = -3; c <= 3; c++) { const px = x + c * 58 + r * 18, pz = z + r * 66; if (hyp((px - x) / 1.15, pz - z) > 175) continue; A(pf(L), px + rf(-10, 10), pz + rf(-10, 10), { block: false, s: rf(0.95, 1.15), flip: RF() < 0.5 }); }
        for (let c = -2; c <= 2; c++) A(pf(['rao_tre', 'rao_tre', 'rao_go']), x + c * 100, z + 220 - Math.abs(c) * 14, { block: false, s: 0.85, flip: c < 0 });
        mark(x, z, 250); return true;
      };
      const hamlet = (x, z) => {
        const hk = pf(HOUSE); if (!hk || !ok(x, z, 330) || inField(x, z, 260) || hides(hk, x, z, 1)) return false;
        if (!A(hk, x, z, { flip: RF() < 0.5 })) return false; mark(x, z, 380);
        const sd = RF() < 0.5 ? -1 : 1; garden(x + sd * rf(400, 480), z + rf(140, 260));
        for (const k of [pf(['gieng_co', 'chum_nuoc', 'dong_rom', 'day_phoi', 'gian_bau', 'chong_rom']), pf(['chum_nuoc', 'dong_rom', 'xe_day', 'hl_rom0', 'hl_rom1'])]) { const dx = -sd * rf(120, 320), dz = rf(200, 300); if (ok(x + dx, z + dz, 110)) { A(k, x + dx, z + dz, { block: false, flip: RF() < 0.5 }); mark(x + dx, z + dz, 90); } }
        for (let i = 0; i < 5; i++) { const a = rf(Math.PI * 0.95, Math.PI * 2.05), d = rf(340, 560); tree(pf(i === 0 ? BAMB : i < 3 ? FRUIT : BIGT), x + Math.cos(a) * d, z + Math.sin(a) * d * 0.8); }
        for (let i = 0; i < 3; i++) { const bx = x + rf(-420, 420), bz = z + rf(180, 380); if (ok(bx, bz, 90)) A(pf(BUSH), bx, bz, { block: false, flip: RF() < 0.5 }); }
        return true;
      };
      const orchard = (x, z) => { const L = [pf(FRUIT), pf(FRUIT)]; let k = 0; for (let r = -1; r <= 1; r++) for (let c = -1; c <= 1; c++) if (RF() < 0.85 && tree(L[(r + c + 2) % 2], x + c * 240 + r * 70, z + r * 210 + rf(-20, 20), 120)) k++; return k > 0; };
      const grove = (x, z) => { let k = 0; const big = RF() < 0.5; for (let i = 0; i < 6; i++) { const a = rf(0, TAU), d = i ? rf(150, 380) : 0; if (tree(pf(i === 0 && big ? BIGT : RF() < 0.4 ? BAMB : RF() < 0.5 ? BIGT : FRUIT), x + Math.cos(a) * d, z + Math.sin(a) * d * 0.8, 120)) k++; } for (let i = 0; i < 4; i++) { const bx = x + rf(-380, 380), bz = z + rf(-260, 300); if (ok(bx, bz, 80)) A(pf(BUSH), bx, bz, { block: false, flip: RF() < 0.5 }); } return k > 0; };
      const cells = []; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { let sN = 0; for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { const a = i + di, b = j + dj; if (a >= 0 && b >= 0 && a < n && b < n) sN += occ[b * n + a]; } if (occ[j * n + i] <= 1 && sN <= 7) cells.push([i, j]); }
      for (let i = cells.length - 1; i > 0; i--) { const j = (RF() * (i + 1)) | 0; [cells[i], cells[j]] = [cells[j], cells[i]]; }
      let nh = 0, nf = 0; const MAXH = low ? 14 : 28, MAXF = low ? 40 : 80;
      for (const [i, j] of cells) { if (nf >= MAXF) break; const x = (i + rf(0.3, 0.7)) * S, z = (j + rf(0.3, 0.7)) * S;
        if (!PLAY(x, z) || inCity(x, z, -420) || inWater(x, z, 170) || inField(x, z, 120) || !farPl(x, z) || gateCorr(x, z) || lucD(x, z) < 0.3) continue;
        const pd = pathD(x, z);
        if (pd > 340 && pd < 1200 && nh < MAXH && RF() < 0.6 && hamlet(x, z)) { nh++; nf++; continue; }
        if (RF() < 0.3 ? orchard(x, z) : grove(x, z)) nf++; }
      HK.TL_FILL = { hamlets: nh, spots: nf };
    }
    // ---- bản 12: SÂN ĐẤT quanh chân nhà ngoài thành (kênh đất của mặt nạ nền): ôm sát chân móng, sân trước nhà (phía camera) rộng hơn,
    //      mép loang (ombre) lượn theo nhiễu — nhà không còn đặt thẳng lên nền cỏ ----
    { const cl = W / MS; let nY = 0;
      const segD = (Q, x, z) => { let d = 1e9; for (let k = 0; k < Q.length; k++) { const [ax, az] = Q[k], [bx, bz] = Q[(k + 1) % Q.length], ex = bx - ax, ez = bz - az, L2 = ex * ex + ez * ez || 1, u = HK.clamp(((x - ax) * ex + (z - az) * ez) / L2, 0, 1); d = Math.min(d, hyp(x - ax - ex * u, z - az - ez * u)); } return d; };
      for (const it of ITEMS) { const e = it.e; if (!e || e.k !== 'build' || !e.fp || mN(it.x, it.z) < CL + 300 || /^(tl_|tlv_tuong|tn_wall|hl_cong|cong_|cau|thuyen|tre|ml_dalon|doanh_trai)/.test(it.key)) continue;
        const Q = SP.foot(it.key, it.x, it.z, it.s, it.flip, 1); if (!Q) continue;
        let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const [x, z] of Q) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
        const hw = (x1 - x0) / 2, hd = (z1 - z0) / 2, cx = (x0 + x1) / 2, M = HK.clamp(hw * 0.38, 100, 180);
        const yx = cx + (it.flip ? 1 : -1) * hw * 0.1, yz = z1 - hd * 0.1, yr = Math.max(hw * 0.62, 160), yrz = Math.max(hd * 0.6, 120);
        const ia = Math.max(0, Math.floor((Math.min(x0, yx - yr) - M) / cl)), ib = Math.min(MS - 1, Math.floor((Math.max(x1, yx + yr) + M) / cl));
        for (let j = Math.max(0, Math.floor((z0 - M) / cl)); j <= Math.min(MS - 1, Math.floor((yz + yrz + M) / cl)); j++) for (let i = ia; i <= ib; i++) {
          const x = (i + 0.5) * cl, z = (j + 0.5) * cl, dF = SP.inPoly(Q, x, z) ? -60 : segD(Q, x, z), dY = (hyp((x - yx) / yr, (z - yz) / yrz) - 1) * Math.min(yr, yrz);
          const d = Math.min(dF, dY) + (HK.fbm(x / 230 + 3.3, z / 230 - 1.7, 2) - 0.5) * 140; if (d > M) continue;
          const v = sm(M, M * 0.1, d) * 0.88, p = (j * MS + i) * 4; if (ma[p + 2] < v * 255) ma[p + 2] = v * 255; ma[p] = Math.min(ma[p], (1 - v * 0.8) * 255); }
        nY++; }
      maskA.needsUpdate = true; HK.TL_YARD = nY; }
    // ---- bản 12: NGƯỜI ĐI LẠI khắp kinh thành: dân đi bộ hai bên các phố trong thành, đại lộ, phố ngoại thành, đường làng — đi tới cuối đường
    //      thì đứng nghỉ rồi quay lại, thỉnh thoảng dừng giữa đường (bước chân giả của mẫu .glb: engine/glb.js) ----
    { const RW = HK.seeded(8181), rw = (a, b) => a + RW() * (b - a), runs = [];
      const addRun = (pts, wt) => { let cur = [], L = 0;
        const flush = () => { if (cur.length > 2 && L > 900) runs.push({ pts: cur, L, wt }); cur = []; L = 0; };
        for (let i = 0; i < pts.length - 1; i++) { const [ax, az] = pts[i], [bx, bz] = pts[i + 1], Ls = hyp(bx - ax, bz - az), n = Math.max(1, Math.ceil(Ls / 55));
          for (let k = 0; k <= n; k++) { if (k === n && i < pts.length - 2) continue; const x = ax + (bx - ax) * k / n, z = az + (bz - az) * k / n;
            if (!PLAY(x, z) || WD.blocked(x, z) || inWater(x, z, 30) && !onBridge(x, z)) { flush(); continue; }
            if (cur.length) L += hyp(x - cur[cur.length - 1][0], z - cur[cur.length - 1][1]); cur.push([x, z]); } }
        flush(); };
      const offs = (pts, o) => pts.map((q, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], l = hyp(dx, dz) || 1; return [q[0] - dz / l * o, q[1] + dx / l * o]; });
      for (const r of CITY_ROADS) { const a0 = Math.max(Math.min(r.a, r.b), -CL - 1400), a1 = Math.min(Math.max(r.a, r.b), CL + 900);
        for (const sd of [-1, 1]) { const c = r.c + sd * r.w * 0.55, pts = []; for (let u = a0; u <= a1; u += 120) { const p = r.d === 's' ? P(u, c) : P(c, u); pts.push([p.x, p.z]); } addRun(pts, 1.6); } }
      for (const L0 of ROADS.slice(CITY_ROADS.length).concat(LANES)) { const L = chaikin(L0); for (const o of [-38, 38]) addRun(offs(L, o), 0.8); }
      const CITYB = ['glb/gainon', 'glb/ganhhang', 'glb/bacu', 'glb/thusinh', 'glb/hoctro', 'glb/quanvan', 'glb/banuoc', 'glb/gaisen', 'glb/cotam~h40', 'glb/laonong', 'glb/muaroi', 'glb/thoren', 'glb/gainon~h80', 'glb/banhoa', 'glb/onglai', 'glb/thusinh', 'glb/ganhhang~h40', 'glb/nongphu'];
      const OUTB = ['glb/nongphu', 'glb/gainon', 'glb/ganhhang', 'glb/laonong', 'glb/bacu', 'glb/onglai', 'glb/gaisen', 'glb/thoren', 'glb/mucdong'];
      const N = low ? 12 : 34, TW = runs.reduce((a, r) => a + r.L * r.wt, 0), placed = [];
      for (let k = 0, t = 0; k < N && t < N * 20 && TW > 0; t++) {
        let x = RW() * TW, run = runs[0]; for (const r of runs) { x -= r.L * r.wt; if (x <= 0) { run = r; break; } }
        const i = 1 + ((RW() * (run.pts.length - 2)) | 0), [px, pz] = run.pts[i]; if (placed.some(q => hyp(q[0] - px, q[1] - pz) < 420)) continue;
        if (WD.npcs.some(n => hyp(n.x - px, n.z - pz) < 200)) continue;
        const city = run.wt > 1, L = city ? CITYB : OUTB, dir = RW() < 0.5 ? 1 : -1;
        WD.folk.push({ body: L[(RW() * L.length) | 0], x: px, z: pz, face: 0, fixed: true, walk: { pts: run.pts, i, dir, sp: rw(0.075, 0.095), wait: rw(0, 2500) } });
        placed.push([px, pz]); k++; }
      HK.TL_WALK = { runs: runs.length, n: placed.length };
      WALK = true; }
    SP.build(scene, { low });
    // (bỏ chuông 3D: ảnh tháp Báo Thiên đã có lầu chuông)

    WD.spawn = SPAWN;
    // bờ bắc Sông Cái (Như Nguyệt) chỉ sang bằng đò: giữ vùng trống nối với bến bờ bắc, không để WD.seal lấp kín
    { const seal0 = WD.seal; WD.seal = function (sx, sz) { WD.seal = seal0; const sp0 = WD.spawn, G0 = WD.grid.slice(); seal0.call(WD, BENNN.x, BENNN.z); const GN = WD.grid; WD.spawn = sp0; WD.grid = G0;
      seal0.call(WD, sx, sz); const G = WD.grid; for (let k = 0; k < G.length; k++) if (G[k] === 1 && GN[k] !== 1) G[k] = 0; }; }
    WD.entries = { cong: { x: SPAWN.x, z: SPAWN.z }, trong: { x: gIn.x, z: gIn.z }, ben: { x: BEN.x, z: BEN.z }, nhunguyet: { x: BENNN.x, z: BENNN.z }, hoalu: { x: SPAWN.x, z: SPAWN.z } };
    WD.zones = ZONES;
    // bản đồ giãn rộng: NPC, điểm nhiệm vụ, người qua lại, cửa vào nào lỡ rơi vào nền nhà / nước thì dời ra chỗ trống gần nhất
    { const ok0 = (x, z) => !WD.blocked(x, z) && !WD.blocked(x + 45, z) && !WD.blocked(x - 45, z) && !WD.blocked(x, z + 45) && !WD.blocked(x, z - 45);
      const fix = n => { if (ok0(n.x, n.z)) return 0; for (let r = 60; r < 1600; r += 45) for (let k = 0; k < 18; k++) { const a = k / 18 * TAU + r * 0.01, x = n.x + Math.cos(a) * r, z = n.z + Math.sin(a) * r; if (ok0(x, z)) { n.x = x; n.z = z; return 1; } } return 0; };
      let nm = 0; for (const n of WD.npcs.concat(WD.objs, WD.folk, Object.values(WD.entries), [WD.spawn])) nm += fix(n);
      for (const L of [S0.roi, S0.sach]) for (const q of L) { const o = { x: q[0], z: q[1] }; if (fix(o)) { q[0] = o.x; q[1] = o.z; nm++; } }
      HK.TL_MOVED = nm; }
    WD.dbg = Object.assign(WD.dbg || {}, { thanglong: true, items: ITEMS.length, inWater, pathD, waterD, ST, P, P2: { C, SPAWN, BEN, BENNN, NN, DEN2, LANG, DON, RUNG, MOTCOT, BAOTHIEN, CHO, MUAROI, HOTAY, LUCTHUY, HALL, NGOMON } });
    WD.mini = miniMap(ITEMS);
    MQ = { t: 0 };
    WD.buildMs = Math.round(performance.now() - T0);
  }

  function miniMap(ITEMS) {
    const S = 420, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), k = S / W, img = g.createImageData(S, S);
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
      const x = (i + 0.5) / k, z = (j + 0.5) / k, p = (j * S + i) * 4, m = mN(x, z); let r = 96, gg = 132, b = 68;
      if (m < CL) { r = 172; gg = 152; b = 110; } if (inHoang(x, z)) { r = 186; gg = 150; b = 100; }
      if (inField(x, z)) { r = 130; gg = 166; b = 80; }
      if (roadD(x, z) < 90 || laneD(x, z) < 45) { r = 200; gg = 176; b = 130; }
      if (!PLAY(x, z)) { r = 70; gg = 90; b = 64; }
      if (waterD(x, z) < 0 || lucD(x, z) < 0) { const rv = riverD(x, z) < 0; r = rv ? 150 : 70; gg = rv ? 116 : 120; b = rv ? 86 : 116; }
      img.data[p] = r; img.data[p + 1] = gg; img.data[p + 2] = b; img.data[p + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    g.fillStyle = 'rgba(140,48,26,.95)';
    for (const it of ITEMS) if (it.e.k === 'build' && it.e.fp && !/tuong/.test(it.key)) { const Pf = HK.SP.foot(it.key, it.x, it.z, it.s, it.flip, 0.8); g.beginPath(); Pf.forEach(([x, z], i) => i ? g.lineTo(x * k, z * k) : g.moveTo(x * k, z * k)); g.closePath(); g.fill(); }
    g.strokeStyle = '#e6c27a'; g.lineWidth = 2.5; g.beginPath(); [[-CL, -CL], [CL, -CL], [CL, CL], [-CL, CL]].forEach(([s, t], i) => { const q = P(s, t); i ? g.lineTo(q.x * k, q.z * k) : g.moveTo(q.x * k, q.z * k); }); g.closePath(); g.stroke();
    g.lineWidth = 1.5; g.beginPath(); [[-HL, -HL], [HL, -HL], [HL, HL], [-HL, HL]].forEach(([s, t], i) => { const q = P(HC.s + s, HC.t + t); i ? g.lineTo(q.x * k, q.z * k) : g.moveTo(q.x * k, q.z * k); }); g.closePath(); g.stroke();
    g.fillStyle = '#ffd36a'; for (const q of [HALL, MOTCOT, BAOTHIEN, DEN2]) { g.beginPath(); g.arc(q.x * k, q.z * k, 4, 0, TAU); g.fill(); }
    return c;
  }

  function mqStep(dt) {
    if ((MQ.t -= dt) > 0) return; MQ.t = 1200;
    const api = HK.SQ && HK.SQ.api, WD = HK.world; if (!api || !api.G || !api.G.started || !api.spawnMob || !WD.regions) return;
    for (const r of WD.regions) { if (!r.active) continue;
      if (!r.active()) { r._done = false; continue; }
      if (api.G.mobs.some(m => m.alive && m.region === r)) r._done = true;
      else if (!r._done) { r._done = true; for (let i = 0; i < r.count; i++) api.spawnMob(r); } }
  }
  // bản 12: người đi bộ theo tuyến (WD.folk có .walk): đi đều, tới đầu mút thì nghỉ rồi quay lại, thỉnh thoảng dừng giữa đường
  function walkStep(dt, G) {
    for (const f of G.folk) { const w = f.walk, m = f.model; if (!w || !m) continue;
      if (w.wait > 0) { w.wait -= dt; if (m.cur && m.cur.name !== 'idle') m.play('idle', true); continue; }
      const nx = w.pts[w.i + w.dir]; if (!nx) { w.dir = -w.dir; w.wait = 1500 + Math.random() * 3500; continue; }
      const dx = nx[0] - f.x, dz = nx[1] - f.z, d = Math.hypot(dx, dz), st = w.sp * dt;
      if (d > 260) { f.x = w.pts[w.i][0]; f.z = w.pts[w.i][1]; continue; }   // bị đẩy lệch xa tuyến (né NPC): về lại điểm gần nhất
      if (d <= st) { f.x = nx[0]; f.z = nx[1]; w.i += w.dir; if (Math.random() < 0.006) w.wait = 1200 + Math.random() * 3000; }
      else { f.x += dx / d * st; f.z += dz / d * st; }
      if (d > 1) { f.theta = Math.atan2(dx, dz); m.face(f.theta); } m.walkSp = w.sp; m.play('walk', true); }
  }
  function update(dt) {
    U.uT.value = HK.now; if (KIT.U) KIT.U.uT.value = HK.now; KIT.billsUpdate(dt); HK.SP.update();
    const G = HK.game; if (G && G.started && MQ) mqStep(dt);
    if (WALK && G && G.started && G.folk) walkStep(Math.min(dt, 100), G);
    if (SPARK) { const Rr = HK.R; SPARK.uniforms.uScale.value = Rr.renderer.domElement.height * 0.5 * Rr.camera.projectionMatrix.elements[5]; }
    if (LIFE && LIFE.torch) { const Rr = HK.R, el = Rr.renderer.domElement; LIFE.torch.uniforms.uN.value = HK.smooth(0.12, 0.55, Rr.night || 0); LIFE.torch.uniforms.uScale.value = el.height * 0.5 * Rr.camera.projectionMatrix.elements[5]; }
  }

  // ---- điểm hái lượm cho nhiệm vụ phụ ----
  const S0 = {
    roi: [[700, -1900], [1350, -2450], [2150, -1700], [1750, -2150], [400, -2150]].map(([s, t]) => Pa(s, t)),
    sach: [[-1900, 860], [-2320, 860], [-1880, 1160], [-2330, 1460], [-1870, 1450], [-2100, 650]].map(([s, t]) => Pa(s, t)),
    hoa: [[-1800, -CL - 1300], [-3000, -CL - 1700], [-2400, -CL - 2600], [-1700, -CL - 2300], [-3200, -CL - 2300]].map(([s, t]) => Pa(s, t))
  };
  HK.TL = { W, H, C, CL, P, ST, S: S0, inWater, pathD, waterD, inCity, GATES, WALLS, TL_SPR, RIVT, RIVW };
  HK.MAPS.thanglong = { id: 'thanglong', name: 'Kinh Thành Thăng Long', chapter: 'Chương 7', sub: 'Thăng Long · Nhà Lý', welcome: 'Kinh Thành Thăng Long', music: 'den',
    W, H, height: () => 0, build, get tex() { return KIT ? KIT.TEX.slice() : []; },
    mobs: [], preload: ['glb/linhgac', 'glb/daituong'], reviveText: 'Trọng thương! Lính tuần dìu bạn về trước Cửa Nam…', update };
})(window.HK);
