/* =====================================================================
   map_vl2.js — TÔ ĐIỂM BẢN ĐỒ BẰNG ẢNH VLTK2 (Làng Văn Lang, Thành Cổ Loa)
   Lấy từ thư viện ảnh Võ Lâm 2 (美术图素, 地图动画) của người dùng, gói vào 2 tệp:
     spr/vl2_cay.webp : cây cỏ đứng (tre, chuối, cây xanh, bụi, lau sậy, sen, hoa) — cắt ra từng ảnh cho engine SP
                        (mờ khi che nhân vật, đung đưa, soi bóng nước như mọi ảnh cảnh vật khác)
     spr/vl2_nen.webp : mảng nền (cỏ loang, đất bùn, sỏi ven đường, vết bánh xe, rễ cây, đất nẻ, bờ ruộng)
                        đồ trên mặt nước (đá suối, đá giặt, đá chìm, bèo, cánh hoa trôi)
                        ẢNH ĐỘNG: gợn sóng ven bờ, ánh nước lấp lánh, vòng sóng, đàn cá, bướm, lá rơi,
                        lửa trại, ngọn lửa, khói bếp, sương mù, cờ đuôi nheo bay — vẽ bằng 3 lưới instanced (HK.ASP)
   Không sửa maps/*.js: bọc HK.MAPS.<id>.build, dựng xong bản đồ thì rải thêm theo dữ liệu bản đồ (WD.dbg: nước, đường, ruộng, tường)
   ===================================================================== */
(function (HK) {
  'use strict';
  const SP = HK.SP, VL = HK.VL; if (!SP || !VL) return;
  const MAN = {"size":{"A":[4096,657],"B":[4096,2048]},"up":{"v2_bui0":{"k":"bush","w":214.0,"h":135.0,"ax":0.3987,"ay":0.0074,"at":[528,451,214,135]},"v2_bui1":{"k":"bush","w":122.0,"h":115.0,"ax":0.3532,"ay":0.0174,"at":[354,490,122,115]},"v2_bui2":{"k":"bush","w":190.0,"h":118.0,"ax":0.4914,"ay":0.1186,"at":[3,490,190,118]},"v2_bui3":{"k":"bush","w":107.0,"h":125.0,"ax":0.4236,"ay":0.048,"at":[1376,409,107,125]},"v2_co0":{"k":"grass","w":165.9,"h":126.3,"ax":0.3864,"ay":0.0169,"at":[196,490,155,118]},"v2_co1":{"k":"grass","w":161.6,"h":159.4,"ax":0.5359,"ay":0.047,"at":[1978,406,151,149]},"v2_co2":{"k":"grass","w":161.6,"h":139.1,"ax":0.3302,"ay":0.0154,"at":[888,451,151,130]},"v2_lau0":{"k":"grass","w":140.2,"h":178.7,"ax":0.562,"ay":0.1198,"at":[2240,378,131,167]},"v2_lau1":{"k":"grass","w":156.2,"h":172.3,"ax":0.4874,"ay":0.118,"at":[2374,378,146,161]},"v2_lau2":{"k":"grass","w":126.3,"h":171.2,"ax":0.5129,"ay":0.0312,"at":[1494,406,118,160]},"v2_lau3":{"k":"grass","w":155.2,"h":179.8,"ax":0.5053,"ay":0.1905,"at":[2897,369,145,168]},"v2_lau4":{"k":"grass","w":66.3,"h":202.2,"ax":0.4698,"ay":0.037,"at":[4021,286,62,189]},"v2_lau5":{"k":"grass","w":137.0,"h":212.9,"ax":0.5356,"ay":0.0402,"at":[2766,369,128,199]},"v2_lnuoc0":{"k":"grass","w":139.1,"h":272.9,"ax":0.3574,"ay":0.5098,"at":[3053,350,130,255]},"v2_lnuoc1":{"k":"grass","w":100.6,"h":385.2,"ax":0.3396,"ay":0.5,"at":[2956,3,94,360]},"v2_sen0":{"k":"grass","w":190.5,"h":170.1,"ax":0.7146,"ay":0.0818,"at":[1615,406,178,159]},"v2_sen1":{"k":"grass","w":191.5,"h":166.9,"ax":0.4694,"ay":0.1026,"at":[1796,406,179,156]},"v2_sen2":{"k":"grass","w":161.6,"h":122.0,"ax":0.3879,"ay":0.0789,"at":[2897,540,151,114]},"v2_hoa0":{"k":"grass","w":177.6,"h":115.6,"ax":0.3876,"ay":0.1667,"at":[2374,542,166,108]},"v2_hoa1":{"k":"grass","w":149.8,"h":142.3,"ax":0.4383,"ay":0.1203,"at":[745,451,140,133]},"v2_bv0":{"k":"bush","w":129.0,"h":144.0,"ax":0.3895,"ay":0.0833,"at":[1101,409,129,144]},"v2_bv1":{"k":"bush","w":110.0,"h":112.0,"ax":0.4332,"ay":0.0893,"at":[1376,537,110,112]},"v2_bv2":{"k":"bush","w":140.0,"h":142.0,"ax":0.3583,"ay":0.0845,"at":[1233,409,140,142]},"v2_jn0":{"k":"bush","w":411.0,"h":380.0,"ax":0.3835,"ay":0.0658,"at":[3471,3,329,304]},"v2_jn1":{"k":"bush","w":271.0,"h":296.0,"ax":0.3219,"ay":0.0101,"at":[3186,350,217,237]},"v2_jn2":{"k":"bush","w":262.0,"h":288.0,"ax":0.4879,"ay":0.0625,"at":[2553,369,210,230]},"v2_chuoi0":{"k":"tree","w":275.4,"h":329.0,"ax":0.4736,"ay":0.06,"r":26,"at":[3826,3,234,280]},"v2_chuoi1":{"k":"tree","w":225.6,"h":316.8,"ax":0.4804,"ay":0.0772,"r":26,"at":[3826,286,192,270]},"v2_cay0":{"k":"tree","w":493.4,"h":533.8,"ax":0.5051,"ay":0.027,"r":34,"at":[1494,3,370,400]},"v2_cay1":{"k":"tree","w":412.8,"h":496.3,"ax":0.3984,"ay":0.0116,"r":34,"at":[2240,3,310,372]},"v2_cay2":{"k":"tree","w":493.4,"h":533.8,"ax":0.5051,"ay":0.027,"r":34,"at":[1867,3,370,400]},"v2_cayto0":{"k":"tree","w":759.4,"h":703.7,"ax":0.4372,"ay":0.0218,"r":45,"at":[3,3,522,484]},"v2_cayto1":{"k":"tree","w":829.4,"h":647.0,"ax":0.4304,"ay":0.0445,"r":45,"at":[528,3,570,445]},"v2_tre0":{"k":"bamboo","w":576.0,"h":478.0,"ax":0.3588,"ay":0.0146,"r":34,"at":[3053,3,415,344]},"v2_tre1":{"k":"bamboo","w":489.0,"h":414.0,"ax":0.4856,"ay":0.0121,"r":34,"at":[3471,310,352,298]},"v2_tre2":{"k":"bamboo","w":542.0,"h":560.0,"ax":0.4652,"ay":0.0125,"r":36,"at":[1101,3,390,403]},"v2_tre3":{"k":"bamboo","w":556.0,"h":504.0,"ax":0.4696,"ay":0.0119,"r":36,"at":[2553,3,400,363]}},"flat":{"dc_v2_cb0":{"l":"g","w":465.9,"h":287.0,"at":[1585,1440,269,166]},"dc_v2_cb1":{"l":"g","w":448.2,"h":267.3,"at":[3082,1463,259,154]},"dc_v2_cb2":{"l":"g","w":254.8,"h":195.5,"at":[275,1621,147,113]},"dc_v2_cb3":{"l":"g","w":269.4,"h":175.8,"at":[2349,1721,155,101]},"dc_v2_rut0":{"l":"g","w":214.2,"h":100.9,"at":[3132,1736,165,78]},"dc_v2_rut1":{"l":"g","w":204.9,"h":105.0,"at":[2681,1730,158,81]},"dc_v2_rut2":{"l":"g","w":207.0,"h":103.0,"at":[425,1735,159,79]},"dc_v2_gr0":{"l":"g","w":120.9,"h":80.2,"at":[3441,1741,113,75]},"dc_v2_gr1":{"l":"g","w":160.5,"h":80.2,"at":[1435,1741,150,75]},"dc_v2_gr2":{"l":"g","w":150.9,"h":80.2,"at":[1588,1741,141,75]},"dc_v2_gr3":{"l":"g","w":173.3,"h":49.2,"at":[587,1755,162,46]},"dc_v2_gr4":{"l":"g","w":97.4,"h":58.9,"at":[3,1744,91,55]},"dc_v2_bun0":{"l":"g","w":400.4,"h":293.3,"at":[275,1463,212,155]},"dc_v2_bun1":{"l":"g","w":312.0,"h":194.5,"at":[2181,1721,165,103]},"dc_v2_bun2":{"l":"g","w":191.4,"h":201.8,"at":[1711,1609,110,116]},"dc_v2_nut0":{"l":"g","w":266.2,"h":266.2,"at":[3883,1040,179,179]},"dc_v2_nut1":{"l":"g","w":266.2,"h":266.2,"at":[1403,1220,179,179]},"dc_v2_soi0":{"l":"g","w":266.2,"h":266.2,"at":[3883,1222,179,179]},"dc_v2_soi1":{"l":"g","w":266.2,"h":266.2,"at":[1403,1402,179,179]},"dc_v2_soi2":{"l":"g","w":266.2,"h":266.2,"at":[3883,1404,179,179]},"dc_v2_re0":{"l":"g","w":226.7,"h":142.5,"at":[1044,1639,174,110]},"dc_v2_re1":{"l":"g","w":240.2,"h":315.1,"at":[3883,3,185,242]},"dc_v2_re2":{"l":"g","w":214.2,"h":221.5,"at":[2153,1415,165,170]},"dc_v2_ul0":{"l":"g","w":465.9,"h":285.0,"at":[3,1463,269,164]},"dc_v2_ul1":{"l":"g","w":285.0,"h":181.0,"at":[2014,1721,164,104]},"dc_v2_ul2":{"l":"g","w":255.8,"h":195.5,"at":[490,1619,148,113]},"dc_v2_gx0":{"l":"g","w":356.7,"h":334.9,"at":[3883,660,206,193]},"dc_v2_gx1":{"l":"g","w":337.0,"h":314.1,"at":[3883,856,194,181]},"dc_v2_gx2":{"l":"g","w":332.8,"h":234.0,"at":[1292,1584,192,135]},"dc_v2_gx3":{"l":"g","w":285.0,"h":265.2,"at":[490,1463,164,153]},"dc_v2_mx0":{"l":"g","w":306.8,"h":207.0,"at":[2952,1620,177,119]},"dc_v2_mx1":{"l":"g","w":314.1,"h":225.7,"at":[2098,1588,181,130]},"dc_v2_mx2":{"l":"g","w":290.2,"h":287.0,"at":[2321,1415,167,166]},"dc_v2_mx3":{"l":"g","w":406.6,"h":231.9,"at":[2321,1584,235,134]},"dc_v2_vg0":{"l":"g","w":383.8,"h":384.8,"at":[3883,248,203,204]},"dc_v2_vg1":{"l":"g","w":427.4,"h":430.6,"at":[1647,1209,226,228]},"dc_v2_dg0":{"l":"g","w":422.2,"h":315.1,"at":[321,1278,244,182]},"dc_v2_dg1":{"l":"g","w":365.0,"h":175.8,"at":[1221,1722,211,101]},"dc_v2_dg2":{"l":"g","w":326.6,"h":350.5,"at":[3883,455,188,202]},"dc_v2_hc0":{"l":"g","w":193.4,"h":169.5,"at":[2800,1597,149,130]},"dc_v2_hc1":{"l":"g","w":208.0,"h":139.4,"at":[853,1643,160,107]},"dc_v2_tb0":{"l":"g","w":318.2,"h":179.9,"at":[1044,1498,245,138]},"dc_v2_tb1":{"l":"g","w":207.0,"h":173.7,"at":[3848,1586,159,134]},"dc_v2_xg0":{"l":"g","w":250.6,"h":190.3,"at":[3494,1463,193,146]},"dc_v2_xg1":{"l":"g","w":244.4,"h":185.1,"at":[853,1498,188,142]},"dc_v2_xg2":{"l":"g","w":308.9,"h":169.5,"at":[1857,1587,238,130]},"dc_v2_yg0":{"l":"g","w":250.6,"h":190.3,"at":[657,1498,193,146]},"dc_v2_yg1":{"l":"g","w":308.9,"h":169.5,"at":[2559,1597,238,130]},"w2_giat0":{"l":"w","w":209.7,"h":112.4,"at":[641,1647,196,105]},"w2_giat1":{"l":"w","w":183.0,"h":100.6,"at":[2507,1730,171,94]},"w2_suoi0":{"l":"w","w":118.8,"h":54.6,"at":[840,1753,111,51]},"w2_suoi1":{"l":"w","w":94.2,"h":48.2,"at":[1732,1800,88,45]},"w2_suoi2":{"l":"w","w":184.0,"h":170.1,"at":[3690,1463,155,143]},"w2_suoi3":{"l":"w","w":141.2,"h":68.5,"at":[3557,1741,132,64]},"w2_song0":{"l":"w","w":147.7,"h":81.3,"at":[3300,1736,138,76]},"w2_song1":{"l":"w","w":200.1,"h":112.4,"at":[1824,1720,187,105]},"w2_song2":{"l":"w","w":236.5,"h":138.0,"at":[1487,1609,221,129]},"w2_da0":{"l":"w","w":113.4,"h":63.1,"at":[3010,1742,106,59]},"w2_da1":{"l":"w","w":125.2,"h":86.7,"at":[3975,1723,117,81]},"w2_da2":{"l":"w","w":176.6,"h":76.0,"at":[2842,1742,165,71]},"w2_da3":{"l":"w","w":100.6,"h":55.6,"at":[1016,1752,94,52]},"w2_dco0":{"l":"w","w":168.0,"h":80.2,"at":[180,1737,157,75]},"w2_dco1":{"l":"w","w":85.6,"h":73.8,"at":[1732,1728,80,69]},"w2_chim0":{"l":"w","w":265.4,"h":169.1,"at":[3,1630,174,111]},"w2_chim1":{"l":"w","w":404.5,"h":173.3,"at":[3132,1620,265,113]},"w2_chim2":{"l":"w","w":426.9,"h":309.2,"at":[1876,1209,279,202]},"w2_beo0":{"l":"w","w":293.2,"h":181.9,"at":[1876,1414,274,170]},"w2_beo1":{"l":"w","w":110.2,"h":51.4,"at":[1113,1752,103,48]},"w2_beo2":{"l":"w","w":277.1,"h":100.6,"at":[3713,1723,259,94]},"w2_la0":{"l":"w","w":157.3,"h":163.7,"at":[3344,1463,147,153]},"w2_la1":{"l":"w","w":148.7,"h":169.1,"at":[568,1278,139,158]}},"anim":{"a_gon0":{"l":"w","w":90.3,"h":46.2,"ax":0.5,"ay":0.5,"n":46,"fps":16,"cw":86,"ch":44,"cols":8,"at":[3,993]},"a_gon1":{"l":"w","w":62.0,"h":54.6,"ax":0.5,"ay":0.5,"n":46,"fps":16,"cw":59,"ch":52,"cols":11,"at":[718,1220]},"a_gon2":{"l":"w","w":95.6,"h":45.2,"ax":0.5,"ay":0.5,"n":46,"fps":16,"cw":91,"ch":43,"cols":8,"at":[3128,1184]},"a_lan0":{"l":"w","w":141.8,"h":72.4,"ax":0.5,"ay":0.5,"n":51,"fps":16,"cw":135,"ch":69,"cols":9,"at":[2522,458]},"a_lan1":{"l":"w","w":126.0,"h":71.4,"ax":0.5,"ay":0.5,"n":76,"fps":18,"cw":120,"ch":68,"cols":11,"at":[1166,3]},"a_tron":{"l":"w","w":84.0,"h":59.8,"ax":0.5,"ay":0.5,"n":15,"fps":14,"cw":80,"ch":57,"cols":6,"at":[2581,1414]},"a_song0":{"l":"w","w":126.0,"h":97.6,"ax":0.5,"ay":0.5,"n":17,"fps":9,"cw":120,"ch":93,"cols":6,"at":[3128,893]},"a_song1":{"l":"w","w":131.2,"h":117.6,"ax":0.5,"ay":0.5,"n":17,"fps":9,"cw":125,"ch":112,"cols":7,"at":[748,872]},"a_ca":{"l":"w","w":150.2,"h":115.5,"ax":0.5,"ay":0.5,"n":25,"fps":6.5,"cw":143,"ch":110,"cols":8,"at":[2522,3]},"a_buom":{"l":"u","w":108.2,"h":92.4,"ax":0.5534,"ay":0.3409,"n":22,"fps":7,"cw":103,"ch":88,"cols":7,"at":[3,626]},"a_la0":{"l":"u","w":214.2,"h":286.7,"ax":0.5,"ay":0.0,"n":7,"fps":2.6,"cw":122,"ch":164,"cols":5,"at":[1647,872]},"a_la1":{"l":"u","w":291.9,"h":285.6,"ax":0.5,"ay":0.0,"n":7,"fps":2.6,"cw":167,"ch":163,"cols":5,"at":[2275,893]},"a_lua":{"l":"u","w":70.4,"h":93.4,"ax":0.5075,"ay":0.1011,"n":9,"fps":6,"cw":67,"ch":89,"emis":1,"cols":6,"at":[2158,1228]},"a_ngon":{"l":"u","w":44.1,"h":92.4,"ax":0.5714,"ay":-0.9205,"n":9,"fps":9,"cw":42,"ch":88,"emis":1,"cols":7,"at":[3,1278]},"a_ngon2":{"l":"u","w":44.1,"h":60.9,"ax":0.4762,"ay":0.2586,"n":20,"fps":10,"cw":42,"ch":58,"emis":1,"cols":9,"at":[2581,1228]},"a_khoi":{"l":"u","w":34.6,"h":129.2,"ax":0.4545,"ay":-0.0081,"n":6,"fps":3.6,"cw":33,"ch":123,"cols":6,"at":[3494,1612]},"a_suong":{"l":"u","w":357.0,"h":252.0,"ax":0.502,"ay":0.5,"n":8,"fps":3,"cw":255,"ch":180,"cols":4,"at":[1166,503]},"a_coviet":{"l":"u","w":113.0,"h":307.0,"ax":0.646,"ay":0.4756,"n":12,"fps":7,"cw":113,"ch":307,"cols":10,"at":[3,3]}}};
  const PADPX = 3;
  for (const k in MAN.up) Object.assign(MAN.up[k], {"v2_sen0": {"ax": 0.52}, "v2_sen1": {"ax": 0.5}, "v2_sen2": {"ax": 0.5}}[k] || {});
  // ---------------- tải ảnh gộp ----------------
  let ready = null, texB = null;
  const img = src => new Promise(res => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = src; });
  function load() {
    return ready || (ready = (async () => {
      const [A, B] = await Promise.all([img(VL.base + 'spr/vl2_cay.webp'), img(VL.base + 'spr/vl2_nen.webp')]);
      if (A) for (const k in MAN.up) {
        const [x, y, w, h] = MAN.up[k].at, path = 'spr/' + k + '.webp'; if (VL.tex[path] && VL.tex[path].image) continue;
        const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(A, x, y, w, h, 0, 0, w, h);
        const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; VL.tex[path] = t;
      }
      if (B) { texB = new THREE.Texture(B); texB.anisotropy = 4; texB.needsUpdate = true; }
      if (!A || !B) console.warn('map_vl2: thiếu ảnh gộp', !!A, !!B);
      return { A: !!A, B: !!B };
    })());
  }
  const spEntry = k => { const e = MAN.up[k]; const o = { k: e.k, w: e.w, h: e.h, ax: e.ax, ay: e.ay }; if (e.r) o.r = e.r; return o; };

  // ---------------- HK.ASP: mảng phẳng + ảnh động trong một tấm gộp ----------------
  // lớp g: nền đất (sau mảng nền dc_ của SP, trước nước) · w: nổi trên mặt nước · u: ảnh đứng (lửa, khói, bướm, cờ…), trong suốt, sau mọi cảnh vật
  const ASP = HK.ASP = { items: [], mats: [] };
  ASP.add = function (key, x, z, o) { const e = MAN.flat[key] || MAN.anim[key]; if (!e) { console.warn('map_vl2: thiếu', key); return null; } const it = { key, e, x, z, o: o || {} }; ASP.items.push(it); return it; };
  const night = { value: 0 }; HK.on('night', k => night.value = k);
  const VS = 'attribute vec4 aR; attribute vec4 aA; attribute vec4 aO; attribute vec3 aD; uniform float uT; varying vec2 vUv; varying vec2 vO;\n#include <fog_pars_vertex>\n' +
    'void main(){ float f = 0.0; if (aA.y > 1.5) f = floor(mod(uT * 0.001 * aA.z + aA.w * aA.y, aA.y));\n' +
    ' float col = mod(f, aA.x), row = floor(f / aA.x);\n' +
    ' vUv = vec2(aR.x + col * aO.z + uv.x * aR.z, 1.0 - (aR.y + row * aO.w + (1.0 - uv.y) * aR.w)); vO = aO.xy;\n' +
    ' vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0);\n' +
    ' if (aD.x > 0.0) { float t = uT * 0.001; w.x += sin(t * 0.37 + aD.y * 6.28) * aD.x + sin(t * 0.91 + aD.y * 2.1) * aD.x * 0.3; w.y += sin(t * 0.73 + aD.y * 3.1) * aD.x * 0.35; w.z += cos(t * 0.29 + aD.y * 5.0) * aD.x * 0.6; }\n' +
    ' if (aD.z > 0.0) { float t = uT * 0.001; w.x += sin(t * 0.11 + aD.y * 6.28) * aD.z; w.z += cos(t * 0.083 + aD.y * 4.0) * aD.z * 0.5; }\n' +
    ' vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;\n#include <fog_vertex>\n}';
  const FS = 'uniform sampler2D map; uniform float uNight; varying vec2 vUv; varying vec2 vO;\n#include <fog_pars_fragment>\n' +
    'void main(){ vec4 c = texture2D(map, vUv); c.a *= vO.x; if (c.a < 0.012) discard;\n' +
    ' vec3 l = sRGBToLinear(vec4(c.rgb, 1.0)).rgb; l *= mix(vec3(1.0), vec3(0.42, 0.47, 0.66), uNight * (1.0 - vO.y)); l *= 1.0 + vO.y * uNight * 0.35;\n' +
    ' gl_FragColor = linearToOutputTexel(vec4(l, c.a));\n#include <fog_fragment>\n}';
  function aspMat(transp) {
    const m = new THREE.ShaderMaterial({ uniforms: Object.assign({ map: { value: texB }, uT: SP.U.uT, uNight: night }, THREE.UniformsUtils.clone(THREE.UniformsLib.fog)), fog: true,
      transparent: transp, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, vertexShader: VS, fragmentShader: FS });
    ASP.mats.push(m); return m;
  }
  ASP.build = function (scene, low) {
    if (!texB || !ASP.items.length) { ASP.items = []; return; }
    const WD = HK.world, W = MAN.size.B[0], H = MAN.size.B[1], cosP = Math.cos(SP.pitch), sinP = Math.sin(SP.pitch);
    const rot = new THREE.Matrix4().makeRotationX(-SP.pitch), rotG = new THREE.Matrix4().makeRotationX(-Math.PI / 2), m = new THREE.Matrix4(), sc = new THREE.Matrix4(), off = new THREE.Matrix4(), tr = new THREE.Matrix4();
    const geo0 = new THREE.PlaneGeometry(1, 1); geo0.translate(0.5, 0.5, 0);
    const LAY = { g: { ro: -1.58, tr: false }, w: { ro: -1.05, tr: false }, u: { ro: 2, tr: true } };
    for (const l in LAY) {
      const list = ASP.items.filter(it => it.e.l === l); if (!list.length) continue;
      const n = list.length, geo = geo0.clone(), aR = new Float32Array(n * 4), aA = new Float32Array(n * 4), aO = new Float32Array(n * 4), aD = new Float32Array(n * 3);
      const im = new THREE.InstancedMesh(geo, aspMat(LAY[l].tr), n);
      list.forEach((it, i) => {
        const e = it.e, o = it.o, s = o.s || 1, w = e.w * s, h = e.h * s, flat = l !== 'u', anim = !!e.n;
        const ax = anim ? e.ax : 0.5, ay = anim ? e.ay : 0.5;
        off.makeTranslation(-ax, -ay, 0); sc.makeScale(o.flip ? -w : w, flat ? h / sinP : h, 1);
        const y = (l === 'w' ? (o.wy != null ? o.wy : 3) : WD.height(it.x, it.z) + (l === 'g' ? 0.6 : 0)) + (o.y || 0);
        tr.makeTranslation(it.x, y, it.z); m.copy(tr).multiply(flat ? rotG : rot).multiply(sc).multiply(off); im.setMatrixAt(i, m);
        if (anim) { const [x0, y0] = e.at; aR.set([x0 / W, y0 / H, e.cw / W, e.ch / H], i * 4); aA.set([e.cols, e.n, (o.fps || e.fps) * (0.85 + 0.3 * ((it.x * 7 + it.z * 13) % 100) / 100), o.ph != null ? o.ph : Math.random()], i * 4); aO.set([o.op != null ? o.op : 1, e.emis ? 1 : 0, (e.cw + PADPX) / W, (e.ch + PADPX) / H], i * 4); }
        else { const [x0, y0, ww, hh] = e.at; aR.set([x0 / W, y0 / H, ww / W, hh / H], i * 4); aA.set([1, 1, 0, 0], i * 4); aO.set([o.op != null ? o.op : 1, 0, 0, 0], i * 4); }
        aD.set([o.drift || 0, Math.random(), o.float || 0], i * 3);
      });
      geo.setAttribute('aR', new THREE.InstancedBufferAttribute(aR, 4)); geo.setAttribute('aA', new THREE.InstancedBufferAttribute(aA, 4));
      geo.setAttribute('aO', new THREE.InstancedBufferAttribute(aO, 4)); geo.setAttribute('aD', new THREE.InstancedBufferAttribute(aD, 3));
      im.renderOrder = LAY[l].ro; im.frustumCulled = false; im.instanceMatrix.needsUpdate = true; scene.add(im);
    }
    ASP.count = ASP.items.length; ASP.items = [];
  };

  // ---------------- tiện ích rải ----------------
  const hyp = (a, b) => Math.sqrt(a * a + b * b);
  function segIndex(S, CAP) {
    const B = 800, map = new Map();
    for (const s of S) {
      const x0 = Math.min(s[0], s[2]) - CAP, x1 = Math.max(s[0], s[2]) + CAP, z0 = Math.min(s[1], s[3]) - CAP, z1 = Math.max(s[1], s[3]) + CAP;
      for (let j = Math.floor(z0 / B); j <= Math.floor(z1 / B); j++) for (let i = Math.floor(x0 / B); i <= Math.floor(x1 / B); i++) { const k = j * 1000 + i; if (!map.has(k)) map.set(k, []); map.get(k).push(s); }
    }
    return (x, z) => { const L = map.get(Math.floor(z / B) * 1000 + Math.floor(x / B)); if (!L) return CAP; let b = CAP; for (const [ax, az, bx, bz] of L) { const dx = bx - ax, dz = bz - az, t = HK.clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1), 0, 1), d = hyp(x - ax - dx * t, z - az - dz * t); if (d < b) b = d; } return b; };
  }
  const segsOf = Ls => { const S = []; for (const L of Ls) for (let i = 0; i < L.length - 1; i++) S.push([L[i][0], L[i][1], L[i + 1][0], L[i + 1][1]]); return S; };
  // vòng kín cho theo các điểm cách đều góc quanh tâm: bán kính theo góc
  function radial(P) {
    let cx = 0, cz = 0; for (const [x, z] of P) { cx += x; cz += z; } cx /= P.length; cz /= P.length;
    const A = P.map(([x, z]) => Math.atan2(z - cz, x - cx)), Rr = P.map(([x, z]) => hyp(x - cx, z - cz));
    const ord = A.map((a, i) => i).sort((i, j) => A[i] - A[j]), As = ord.map(i => A[i]), Rs = ord.map(i => Rr[i]), n = As.length;
    const r = a => { let i = 0; while (i < n && As[i] < a) i++; const i1 = i % n, i0 = (i - 1 + n) % n; let a0 = As[i0], a1 = As[i1]; if (a1 < a0) a1 += Math.PI * 2; let aa = a; if (aa < a0) aa += Math.PI * 2; const t = a1 > a0 ? (aa - a0) / (a1 - a0) : 0; return Rs[i0] + (Rs[i1] - Rs[i0]) * t; };
    return { x: cx, z: cz, r, inside: (x, z, pad) => hyp(x - cx, z - cz) < r(Math.atan2(z - cz, x - cx)) + (pad || 0) };
  }
  function polyX(P) {   // đường sông cho theo z tăng dần: x(z)
    return z => { if (z <= P[0][1]) return P[0][0]; for (let i = 1; i < P.length; i++) if (P[i][1] >= z) { const t = (z - P[i - 1][1]) / (P[i][1] - P[i - 1][1] || 1); return P[i - 1][0] + (P[i][0] - P[i - 1][0]) * t; } return P[P.length - 1][0]; };
  }
  // lưới thưa đánh dấu chỗ đã đặt (giữ khoảng cách giữa các vật cùng nhóm)
  function spacer(cell) { const M = new Map(); return { ok(x, z, r) { const i0 = Math.floor((x - r) / cell), i1 = Math.floor((x + r) / cell), j0 = Math.floor((z - r) / cell), j1 = Math.floor((z + r) / cell); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) for (const p of M.get(j * 100000 + i) || []) if (hyp(p[0] - x, p[1] - z) < r) return false; return true; }, add(x, z) { const k = Math.floor(z / cell) * 100000 + Math.floor(x / cell); if (!M.has(k)) M.set(k, []); M.get(k).push([x, z]); } }; }
  // điểm ven bờ nước (trong nước, cách mép 45–115) kèm pháp tuyến hướng lên bờ
  function shore(inW, W, H, step, sp) {
    const out = [], S = spacer(200);
    for (let z = step / 2; z < H; z += step) for (let x = step / 2; x < W; x += step) {
      const jx = x + ((x * 7 + z * 3) % 23) - 11, jz = z + ((x * 5 + z * 11) % 19) - 9;
      if (!inW(jx, jz, -45) || inW(jx, jz, -115)) continue;
      let nx = 0, nz = 0; for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); if (!inW(jx + c * 170, jz + s * 170, 0)) { nx += c; nz += s; } }
      const L = hyp(nx, nz); if (L < 0.5) continue;
      if (!S.ok(jx, jz, sp)) continue; S.add(jx, jz); out.push([jx, jz, nx / L, nz / L]);
    }
    return out;
  }
  const RIPPLE = (nx, nz) => { const a = Math.abs(Math.atan2(nz, nx)); return Math.abs(nz) > 0.8 ? 'a_gon0' : Math.abs(nx) > 0.8 ? 'a_gon1' : 'a_gon2'; };

  // ---------------- rải chung cho cả hai bản đồ ----------------
  // C: { R, W, H, k: tỉ lệ (Cổ Loa 1.4), adj(kind), inWater(x,z,pad), pathD(x,z), inField(x,z,pad), extraBad(x,z,pad), inPlay(x,z,pad), low }
  function common(WD, C) {
    const R = C.R, sr = (a, b) => a + R() * (b - a), pick = a => a[(R() * a.length) | 0], low = C.low;
    const A = (k, x, z, o) => { o = Object.assign({ block: false, flip: R() < 0.5 }, o || {}); o.s = (o.s || 1) * C.adj((MAN.up[k] || SP.man[k] || {}).k); return SP.add(k, x, z, o); };
    const F = (k, x, z, o) => { o = Object.assign({ flip: R() < 0.5 }, o || {}); o.s = (o.s || 1) * C.k; return ASP.add(k, x, z, o); };
    const free = (x, z) => !WD.blocked(x, z);
    const land = (x, z, rd) => C.inPlay(x, z, -150) && !C.inWater(x, z, 70) && C.pathD(x, z) > (rd || 120) && !C.inField(x, z, 50) && !C.extraBad(x, z, 60) && free(x, z);
    const people = [...(WD.npcs || []), ...(WD.folk || []), WD.spawn, ...Object.values(WD.entries || {})].filter(Boolean);
    const nearPeople = (x, z, r) => people.some(p => hyp(p.x - x, p.z - z) < r);
    let nUp = 0, nAsp = 0;
    // ---- nước ----
    const SH = shore(C.inWater, C.W, C.H, 64, 190 * C.k);
    for (const [x, z, nx, nz] of SH) { if (!C.inPlay(x, z, 300)) continue; F(RIPPLE(nx, nz), x, z, { s: sr(0.95, 1.25), op: sr(0.42, 0.7), flip: R() < 0.5 }); nAsp++; }
    const bank = [], deep = [];
    for (let i = 0; i < (low ? 9000 : 16000); i++) {
      const x = sr(0, C.W), z = sr(0, C.H); if (!C.inPlay(x, z, 0)) continue;
      if (C.inWater(x, z, -170)) deep.push([x, z]); else if (C.inWater(x, z, -12) && !C.inWater(x, z, -70)) bank.push([x, z, 'in']); else if (!C.inWater(x, z, 10) && C.inWater(x, z, 85)) bank.push([x, z, 'out']);
    }
    const SD = spacer(300), SB = spacer(150);
    let nLan = 0, nCa = 0, nTron = 0, nSuong = 0;
    for (const [x, z] of deep) {
      if (!SD.ok(x, z, 420 * C.k)) continue; SD.add(x, z); const r = R();
      if (r < 0.42) { F(pick(['a_lan0', 'a_lan1']), x, z, { s: sr(1, 1.5), op: sr(0.45, 0.75) }); nLan++; }
      else if (r < 0.6 && nCa < 16) { F('a_ca', x, z, { s: sr(0.9, 1.15), op: 0.8, float: 90 }); nCa++; }
      else if (r < 0.82) { F('a_tron', x, z, { s: sr(1, 1.6), op: sr(0.5, 0.8), fps: sr(8, 13) }); nTron++; }
      else if (r < 0.9 && !low && nSuong < 14) { F('a_suong', x, z, { s: sr(1, 1.5), op: sr(0.16, 0.26), drift: 120, y: sr(10, 60) }); nSuong++; }
      else if (r < 0.95) F(pick(['w2_chim0', 'w2_chim1', 'w2_chim2']), x, z, { op: 0.85 });
      nAsp++;
    }
    let nReed = 0;
    for (const [x, z, side] of bank) {
      if (C.pathD(x, z) < 110 || nearPeople(x, z, 140)) continue;
      if (!SB.ok(x, z, 190 * C.k)) continue; SB.add(x, z); const r = R();
      if (side === 'in') {
        if (r < 0.34) { A(pick(['v2_lnuoc0', 'v2_lnuoc1', 'v2_lnuoc0', 'lau_nuoc']), x, z, { s: sr(0.85, 1.15), raw: true }); nReed++; }
        else if (r < 0.62) F(pick(['w2_song0', 'w2_song1', 'w2_song2', 'w2_da0', 'w2_da1', 'w2_da3', 'w2_suoi0', 'w2_suoi1', 'w2_suoi3']), x, z, { s: sr(0.85, 1.2) });
        else if (r < 0.74) F(pick(['w2_beo0', 'w2_beo1', 'w2_beo2']), x, z, { s: sr(0.8, 1.2), op: 0.95, float: 25 });
        else if (r < 0.8) F(pick(['w2_dco0', 'w2_dco1', 'w2_suoi2']), x, z, {});
      } else if (free(x, z)) {
        if (r < 0.45) { A(pick(['v2_lau0', 'v2_lau1', 'v2_lau2', 'v2_lau3', 'v2_lau4', 'v2_lau5', 'v2_lau2']), x, z, { s: sr(0.85, 1.2) }); nReed++; }
        else if (r < 0.62) A(pick(['v2_co0', 'v2_co2', 'v2_bv1', 'v2_bui1']), x, z, { s: sr(0.8, 1.1) });
        else if (r < 0.86) F(pick(['dc_v2_hc0', 'dc_v2_hc1', 'dc_v2_bun0', 'dc_v2_bun1', 'dc_v2_ul2', 'dc_v2_gx3']), x, z, { s: sr(0.8, 1.15), op: 0.95 });
      }
    }
    // ---- đất trống: cỏ loang, đất, sỏi, rễ cây; bụi cỏ, hoa, lau ----
    const SG = spacer(300), SP2 = spacer(200);
    const GD = ['dc_v2_gx0', 'dc_v2_gx1', 'dc_v2_gx2', 'dc_v2_mx0', 'dc_v2_mx1', 'dc_v2_mx2', 'dc_v2_mx3', 'dc_v2_cb0', 'dc_v2_cb1', 'dc_v2_cb2', 'dc_v2_cb3', 'dc_v2_ul0', 'dc_v2_ul1', 'dc_v2_xg0', 'dc_v2_xg1', 'dc_v2_xg2', 'dc_v2_yg0', 'dc_v2_xg1', 'dc_v2_gx2', 'dc_v2_soi0', 'dc_v2_soi1', 'dc_v2_soi2', 'dc_v2_nut0', 'dc_v2_nut1', 'dc_v2_tb0', 'dc_v2_tb1'];
    const PL = ['v2_co0', 'v2_co1', 'v2_co2', 'v2_bui0', 'v2_bui1', 'v2_bui2', 'v2_bui3', 'v2_bv0', 'v2_bv1', 'v2_bv2', 'v2_hoa0', 'v2_hoa1', 'v2_lau2', 'v2_lau3', 'v2_co0', 'v2_co2'];
    const nG = Math.round(C.area * (low ? 0.55 : 1) * 1.6e-6), nP = Math.round(C.area * (low ? 0.5 : 1) * 2.2e-6);
    let gDone = 0, pDone = 0;
    for (let t = 0; t < nG * 8 && gDone < nG; t++) { const x = sr(0, C.W), z = sr(0, C.H); if (!land(x, z, 115) || !SG.ok(x, z, 380 * C.k)) continue; SG.add(x, z); F(pick(GD), x, z, { s: sr(0.85, 1.25), op: sr(0.8, 1) }); gDone++; }
    for (let t = 0; t < nP * 8 && pDone < nP; t++) { const x = sr(0, C.W), z = sr(0, C.H); if (!land(x, z, 125) || !SP2.ok(x, z, 260 * C.k) || nearPeople(x, z, 100)) continue; SP2.add(x, z); A(pick(PL), x, z, { s: sr(0.85, 1.15) }); pDone++; }
    // ven đường: sỏi lăn, vệt bánh xe, cỏ mép đường
    const RS = segsOf(C.roads), SR = spacer(300);
    for (const [ax, az, bx, bz] of RS) {
      const L = hyp(bx - ax, bz - az); if (L < 1) continue; const ux = (bx - ax) / L, uz = (bz - az) / L, px = -uz, pz = ux;
      for (let d = sr(0, 260); d < L; d += sr(230, 380) * C.k) {
        const cx = ax + ux * d, cz = az + uz * d, side = R() < 0.5 ? -1 : 1, r = R();
        if (!C.inPlay(cx, cz, -100) || C.inWater(cx, cz, 60) || C.extraBad(cx, cz, 20)) continue;
        if (r < 0.3) { const e = C.rw * sr(0.85, 1.1), x = cx + px * side * e, z = cz + pz * side * e; if (SR.ok(x, z, 160 * C.k)) { SR.add(x, z); F(pick(['dc_v2_gr0', 'dc_v2_gr1', 'dc_v2_gr2', 'dc_v2_gr3', 'dc_v2_gr4']), x, z, { s: sr(0.8, 1.1) }); } }
        else if (r < 0.42) { const x = cx + px * side * C.rw * 0.35, z = cz + pz * side * C.rw * 0.35, diag = Math.abs(ux) > 0.25 && Math.abs(uz) > 0.25; if (SR.ok(x, z, 200 * C.k)) { SR.add(x, z); F(diag ? pick(['dc_v2_rut1', 'dc_v2_rut2']) : 'dc_v2_rut0', x, z, { s: sr(0.9, 1.15), op: 0.75, flip: diag ? ux * uz < 0 : R() < 0.5 }); } }
        else if (r < 0.66) { const e = C.rw + sr(25, 70), x = cx + px * side * e, z = cz + pz * side * e; if (free(x, z) && !C.inField(x, z, 20) && C.pathD(x, z) > C.rw + 10) A(pick(['v2_co0', 'v2_co2', 'v2_co1', 'v2_bv1', 'v2_hoa0', 'v2_lau2']), x, z, { s: sr(0.7, 0.95) }); }
        else if (r < 0.8) { const e = C.rw + sr(10, 60), x = cx + px * side * e, z = cz + pz * side * e; if (SR.ok(x, z, 200 * C.k)) { SR.add(x, z); F(pick(['dc_v2_dg0', 'dc_v2_dg1', 'dc_v2_dg2', 'dc_v2_mx0', 'dc_v2_mx1']), x, z, { s: sr(0.75, 1), op: 0.85 }); } }
      }
    }
    // gốc cây lớn: rễ nổi; lá rơi dưới tán vài cây gần lối đi
    const BIG = SP.items.filter(it => it.e && it.e.k === 'tree' && it.e.w * it.s > 450 && C.inPlay(it.x, it.z, -100));
    let nLa = 0;
    for (const it of BIG) {
      if (R() < 0.55) F(pick(['dc_v2_re0', 'dc_v2_re1', 'dc_v2_re2']), it.x + sr(-30, 30) * C.k, it.z + sr(5, 40) * C.k, { s: sr(0.9, 1.3) });
      if (nLa < (low ? 6 : 16) && C.pathD(it.x, it.z) < 600 && R() < 0.35) { F(pick(['a_la0', 'a_la1']), it.x + sr(-60, 60) * C.k, it.z + 30, { s: sr(0.9, 1.2), y: sr(60, 140) * C.k, op: 0.95 }); nLa++; }
    }
    // bướm quanh hoa, bụi hoa, ven ruộng
    const FLW = SP.items.filter(it => it.key && /hoa|bui_hoatrang|hoahong|hoagiay|v2_hoa|v2_co1/.test(it.key) && C.inPlay(it.x, it.z, -100));
    let nB = 0; for (const it of FLW) { if (nB >= (low ? 8 : 20)) break; if (R() < 0.3) { F('a_buom', it.x + sr(-40, 40), it.z + sr(-20, 30), { s: sr(0.8, 1.05), y: sr(35, 80), drift: sr(40, 75), op: 0.95 }); nB++; } }
    for (const f of C.fields) for (let i = 0; i < 3 && nB < (low ? 12 : 28); i++) { const x = R() < 0.5 ? f.x0 - 40 : f.x1 + 40, z = sr(f.z0, f.z1); F('a_buom', x, z, { s: sr(0.8, 1), y: sr(40, 90), drift: 80 }); nB++; }
    // cây xanh VLTK2 (vật cản) rải thưa nơi đất trống xa người, xa đường; chuối, cọ bụi cạnh nhà
    const TR = ['v2_cay0', 'v2_cay1', 'v2_cay2', 'v2_cayto0', 'v2_cayto1', 'v2_cay0', 'v2_chuoi0'], ST = spacer(500); let nT = 0;
    for (let t = 0; t < C.nTree * 30 && nT < C.nTree; t++) { const x = sr(0, C.W), z = sr(0, C.H); if (!land(x, z, 260) || C.inWater(x, z, 220) || nearPeople(x, z, 420) || !ST.ok(x, z, 650 * C.k)) continue;
      let ok = true; for (let a = 0; a < 6.28 && ok; a += 1.05) if (WD.blocked(x + Math.cos(a) * 140, z + Math.sin(a) * 140)) ok = false; if (!ok) continue;
      ST.add(x, z); A(pick(TR), x, z, { s: sr(0.85, 1.05), block: true }); nT++; }
    const HS = SP.items.filter(it => it.e && it.e.k === 'build' && /nt_dan|leu_tranh|mai_tranh|nha_san|leu_go/.test(it.key)); let nH = 0;
    for (const it of HS) { if (R() > 0.45) continue; const w = it.e.w * it.s, sd = R() < 0.5 ? -1 : 1, x = it.x + sd * w * sr(0.55, 0.7), z = it.z + sr(-60, 40);
      if (!land(x, z, 120) || nearPeople(x, z, 160)) continue; A(pick(['v2_chuoi0', 'v2_chuoi1', 'v2_jn1', 'v2_jn2', 'v2_jn0']), x, z, { s: sr(0.8, 1.0), block: true }); nH++; }
    // khói bếp trên mái nhà tranh, nhà sàn; lò rèn có khói thường xuyên
    const HOUSE = SP.items.filter(it => it.e && it.e.k === 'build' && /nt_dan|leu_tranh|mai_tranh|nha_san|leu_go|nt_loren/.test(it.key));
    let nK = 0; for (const it of HOUSE) { if (nK >= (low ? 5 : 12)) break; if (it.key !== 'nt_loren' && R() > 0.5) continue; const w = it.e.w * it.s, h = it.e.h * it.s, top = (1 - it.e.ay) * h; F('a_khoi', it.x + (it.e.ax - 0.5 + sr(-0.12, 0.12)) * w * 0.5, it.z - 20, { s: sr(1.1, 1.5) * C.k, y: top * sr(0.55, 0.7), op: 0.5, drift: 6 }); nK++; }
    return { nT, nH, nUp, nAsp, shore: SH.length, deep: deep.length, bank: bank.length, nLan, nCa, nTron, nSuong, nReed, gDone, pDone, nLa, nB, nK };
  }

  // ---------------- LÀNG VĂN LANG ----------------
  function decoVanlang(WD) {
    const D = WD.dbg || {}; if (!D.pond || !D.river) return null;
    const pond = radial(D.pond), rx = polyX(D.river), RW = D.riverW || 250, MC = 7000, PLAY_R = 6100;
    const inWater = (x, z, p) => pond.inside(x, z, p) || Math.abs(x - rx(z)) < RW + (p || 0);
    const pd = segIndex(segsOf(D.roads || []), 420), ld = segIndex(segsOf(D.lanes || []), 420), pathD = (x, z) => Math.min(pd(x, z), ld(x, z) + 30);
    const F0 = D.fields || [], inField = (x, z, p) => F0.some(f => x > f.x0 - (p || 0) && x < f.x1 + (p || 0) && z > f.z0 - (p || 0) && z < f.z1 + (p || 0));
    const R = HK.seeded(2027), sr = (a, b) => a + R() * (b - a);
    const st = common(WD, { R, W: 14000, H: 14000, k: 1, adj: () => 1, inWater, pathD, inField, extraBad: () => false, inPlay: (x, z, p) => hyp(x - MC, z - MC) < PLAY_R + (p || 0), low: HK.R.GFX.lv === 'thap', area: Math.PI * PLAY_R * PLAY_R, roads: D.roads || [], rw: 80, fields: F0, nTree: 16 });
    // rừng tre thêm khóm tre VLTK2 khác dáng; ven làng vài cây xanh, chuối
    const BAMBOO = { x: 7000, z: 11900 }, S = spacer(250);
    for (let t = 0, n = 0; t < 400 && n < 26; t++) { const a = sr(0, 6.283), r = Math.sqrt(R()) * 1250, x = BAMBOO.x + Math.cos(a) * r, z = BAMBOO.z + Math.sin(a) * r * 0.85; if (WD.blocked(x, z) || pathD(x, z) < 170 || inWater(x, z, 120) || !S.ok(x, z, 260) || (WD.npcs || []).some(p => hyp(p.x - x, p.z - z) < 260)) continue; S.add(x, z); SP.add(['v2_tre0', 'v2_tre1', 'v2_tre2', 'v2_tre3'][n % 4], x, z, { s: sr(0.85, 1.05), flip: R() < 0.5 }); n++; }
    // cờ đuôi nheo hoa văn trống đồng quanh sân trống đồng
    const ppl = [...(WD.npcs || []), ...(WD.folk || [])];
    const PLAZA = { x: 6800, z: 7350 };
    for (const a of [-2.4, -0.75, 0.75, 2.4]) { const x = PLAZA.x + Math.cos(a) * 560, z = PLAZA.z + Math.sin(a) * 430; if (!WD.blocked(x, z) && !ppl.some(p => hyp(p.x - x, p.z - z) < 120)) { ASP.add('a_coviet', x, z, { s: 1.05, ph: R() }); WD.blockCircle(x, z, 22); } }
    // lửa trại Lạc tướng
    const CAMP = { x: 10050, z: 10300 };
    for (const [dx, dz] of [[0, 120], [-420, -160], [380, -220]]) { const x = CAMP.x + dx, z = CAMP.z + dz; if (!WD.blocked(x, z) && !ppl.some(p => hyp(p.x - x, p.z - z) < 170)) { ASP.add('a_lua', x, z, { s: 1.15 }); WD.blockCircle(x, z, 40); } }
    return st;
  }


  // độ cao mặt tường thành: raster các tam giác của lưới tường (thuộc tính aK) vào lưới 16 đv, lấy cao nhất
  function rampHeight(scene, W, H) {
    let mesh = null; scene.traverse(o => { if (!mesh && o.isMesh && o.geometry && o.geometry.attributes && o.geometry.attributes.aK) mesh = o; });
    if (!mesh) return null;
    mesh.updateWorldMatrix(true, false); const C = 16, gw = Math.ceil(W / C), gh = Math.ceil(H / C), G = new Float32Array(gw * gh), M = mesh.matrixWorld.elements;
    const P = mesh.geometry.attributes.position.array, I = mesh.geometry.index.array, n = P.length / 3, X = new Float32Array(n), Y = new Float32Array(n), Z = new Float32Array(n);
    for (let i = 0; i < n; i++) { const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2]; X[i] = M[0] * x + M[4] * y + M[8] * z + M[12]; Y[i] = M[1] * x + M[5] * y + M[9] * z + M[13]; Z[i] = M[2] * x + M[6] * y + M[10] * z + M[14]; }
    for (let t = 0; t < I.length; t += 3) {
      const a = I[t], b = I[t + 1], c = I[t + 2]; if (Y[a] < 1 && Y[b] < 1 && Y[c] < 1) continue;
      const x0 = Math.min(X[a], X[b], X[c]), x1 = Math.max(X[a], X[b], X[c]), z0 = Math.min(Z[a], Z[b], Z[c]), z1 = Math.max(Z[a], Z[b], Z[c]);
      const d = (Z[b] - Z[c]) * (X[a] - X[c]) + (X[c] - X[b]) * (Z[a] - Z[c]); if (Math.abs(d) < 1e-6) continue;
      for (let j = Math.max(0, Math.floor(z0 / C)); j <= Math.min(gh - 1, Math.floor(z1 / C)); j++) for (let i = Math.max(0, Math.floor(x0 / C)); i <= Math.min(gw - 1, Math.floor(x1 / C)); i++) {
        const px = i * C + C / 2, pz = j * C + C / 2, l1 = ((Z[b] - Z[c]) * (px - X[c]) + (X[c] - X[b]) * (pz - Z[c])) / d, l2 = ((Z[c] - Z[a]) * (px - X[c]) + (X[a] - X[c]) * (pz - Z[c])) / d, l3 = 1 - l1 - l2;
        if (l1 < -0.02 || l2 < -0.02 || l3 < -0.02) continue; const y = l1 * Y[a] + l2 * Y[b] + l3 * Y[c], k = j * gw + i; if (y > G[k]) G[k] = y;
      }
    }
    const at = (x, z) => { const i = Math.floor(x / C), j = Math.floor(z / C); return i < 0 || j < 0 || i >= gw || j >= gh ? 0 : G[j * gw + i]; };
    return { at, grad: (x, z) => [(at(x + 24, z) - at(x - 24, z)) / 48, (at(x, z + 24) - at(x, z - 24)) / 48] };
  }
  // ruộng lúa vẽ tay (ảnh gt/ruong_*.webp, cùng kiểu Làng Văn Lang): nước ruộng soi trời, lúa xanh / chín / mạ / gặt, hông thửa, bờ đất cỏ
  const NOISE_GL = 'float fh(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }\nfloat fn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(fh(i), fh(i + vec2(1.0, 0.0)), f.x), mix(fh(i + vec2(0.0, 1.0)), fh(i + vec2(1.0, 1.0)), f.x), f.y); }\n';
  const tile = n => { const t = VL.T(n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; };
  function paddies(scene, FIELDS, k, seed) {
    const U = SP.U, fieldNight = night, PLOTS = [], BUNDS = [], m4 = new THREE.Matrix4(), qq = new THREE.Quaternion(), sv = new THREE.Vector3(), pv = new THREE.Vector3(), ax = new THREE.Vector3(0, 1, 0);
    const rnd = HK.seeded(seed), rr = (a, b) => a + rnd() * (b - a);
    for (const f of FIELDS) {
      const xs = [f.x0]; while (xs[xs.length - 1] < f.x1 - 420 * k) xs.push(xs[xs.length - 1] + rr(300, 460) * k); xs.push(f.x1);
      for (let i = 0; i < xs.length - 1; i++) {
        const zs = [f.z0]; while (zs[zs.length - 1] < f.z1 - 330 * k) zs.push(zs[zs.length - 1] + rr(230, 340) * k); zs.push(f.z1);
        for (let j = 0; j < zs.length - 1; j++) {
          const x0 = xs[i], x1 = xs[i + 1], z0 = zs[j], z1 = zs[j + 1], cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
          const n = HK.noise(cx * 0.0009 / k + 7.1, cz * 0.0012 / k + 2.3) * 0.7 + 0.5 + rr(-0.16, 0.16);
          PLOTS.push({ x0, x1, z0, z1, cx, cz, st: n < 0.2 ? 'ma' : n < 0.58 ? 'xanh' : n < 0.92 ? 'chin' : 'gat' });
          if (j) BUNDS.push([x0, z0, x1, z0, 30 * k]);
        }
        BUNDS.push([xs[i], f.z0, xs[i + 1], f.z0, 46 * k], [xs[i], f.z1, xs[i + 1], f.z1, 46 * k]);
      }
      xs.forEach((x, i) => BUNDS.push([x, f.z0, x, f.z1, (i === 0 || i === xs.length - 1 ? 46 : 34) * k]));
    }
    const FB = FIELDS.reduce((b, f) => [Math.min(b[0], f.x0), Math.min(b[1], f.z0), Math.max(b[2], f.x1), Math.max(b[3], f.z1)], [1e9, 1e9, -1e9, -1e9]);
    const fmask = (() => { const S = 25, cw = Math.ceil((FB[2] - FB[0]) / S), ch = Math.ceil((FB[3] - FB[1]) / S), cv = document.createElement('canvas'); cv.width = cw; cv.height = ch; const g = cv.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, cw, ch);
      for (const p of PLOTS) { g.fillStyle = p.st === 'gat' ? '#ff0000' : p.st === 'ma' ? '#00ff00' : '#000000'; g.fillRect((p.x0 - FB[0]) / S, (p.z0 - FB[1]) / S, (p.x1 - p.x0) / S, (p.z1 - p.z0) / S); }
      const t = new THREE.CanvasTexture(cv); t.minFilter = t.magFilter = THREE.LinearFilter; t.generateMipmaps = false; return t; })();
    const paddyMat = new THREE.ShaderMaterial({ uniforms: Object.assign({ uT: U.uT, uNight: fieldNight, uMask: { value: fmask }, uBox: { value: new THREE.Vector4(FB[0], FB[1], FB[2] - FB[0], FB[3] - FB[1]) } }, THREE.UniformsUtils.clone(THREE.UniformsLib.fog)), fog: true, depthWrite: false,
      vertexShader: 'varying vec3 vW;\n#include <fog_pars_vertex>\nvoid main(){ vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;\n#include <fog_vertex>\n}',
      fragmentShader: 'uniform float uT; uniform float uNight; uniform sampler2D uMask; uniform vec4 uBox; varying vec3 vW;\n#include <fog_pars_fragment>\n' + NOISE_GL +
        'void main(){ vec4 m = texture2D(uMask, (vW.xz - uBox.xy) / uBox.zw); float n = fn(vW.xz * 0.012) * 0.6 + fn(vW.xz * 0.05) * 0.4;\n vec3 mud = mix(vec3(0.17, 0.14, 0.08), vec3(0.25, 0.2, 0.11), n);\n' +
        ' float rip = sin(vW.x * 0.055 + uT * 0.0021 + fn(vW.xz * 0.008) * 6.0) * sin(vW.z * 0.047 - uT * 0.0016);\n vec3 sky = mix(vec3(0.34, 0.48, 0.5), vec3(0.52, 0.65, 0.68), 0.5 + 0.5 * rip);\n' +
        ' float cl = smoothstep(0.5, 0.85, fn(vW.xz * 0.0019 + vec2(uT * 0.000012, uT * 0.000005)) * 0.7 + fn(vW.xz * 0.006) * 0.3); sky = mix(sky, vec3(0.74, 0.8, 0.8), cl * 0.55);\n' +
        ' vec3 water = mix(mud, sky, 0.5 + 0.14 * n + 0.16 * m.g); water += vec3(0.10, 0.10, 0.08) * smoothstep(0.82, 1.0, rip) * fn(vW.xz * 0.02 + uT * 0.0003);\n' +
        ' vec3 dry = mix(vec3(0.30, 0.23, 0.13), vec3(0.42, 0.34, 0.2), fn(vW.xz * 0.03)); dry = mix(dry, vec3(0.62, 0.5, 0.27), smoothstep(0.62, 0.8, fn(vW.xz * vec2(0.11, 0.04))) * 0.7);\n' +
        ' vec3 c = mix(water, dry, m.r); c = mix(c, c * vec3(0.42, 0.47, 0.66), uNight); gl_FragColor = vec4(c, 1.0);\n#include <fog_fragment>\n}' });
    for (const f of FIELDS) { const plane = new THREE.Mesh(new THREE.PlaneGeometry(f.x1 - f.x0, f.z1 - f.z0), paddyMat); plane.rotation.x = -Math.PI / 2; plane.position.set((f.x0 + f.x1) / 2, 1, (f.z0 + f.z1) / 2); plane.renderOrder = -1; scene.add(plane); }
    const TS = (380 * k).toFixed(1), CROP = { xanh: { y: 12 * k, tex: 'ruong_xanh', side: 'hong_xanh' }, chin: { y: 14 * k, tex: 'ruong_chin', side: 'hong_chin' }, ma: { y: 2.2, tex: 'ruong_ma', soft: 1 }, gat: { y: 1.6, tex: 'ruong_gat', soft: 1 } };
    const FV = 'attribute vec4 aBox; attribute vec3 aTone; varying vec4 vB; varying vec3 vTone; varying vec3 vW; varying vec2 vUv;\n#include <fog_pars_vertex>\nvoid main(){ vB = aBox; vTone = aTone; vUv = uv; vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0); vW = w.xyz; vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;\n#include <fog_vertex>\n}';
    const FWIND = 'float hkWind(vec2 p, float t){ float wv = sin(dot(p, vec2(0.0036, 0.0022)) - t * 1.25 + fn(p * 0.0013) * 5.0); float g = fn(p * 0.0021 + vec2(t * 0.18, t * 0.07)); return smoothstep(0.25, 1.0, wv) * (0.35 + 0.85 * g); }\n';
    const cropMat = (c, st) => new THREE.ShaderMaterial({ uniforms: Object.assign({ map: { value: tile('gt/' + c.tex + '.webp') }, uT: U.uT, uNight: fieldNight }, THREE.UniformsUtils.clone(THREE.UniformsLib.fog)), fog: true, transparent: !!c.soft, depthWrite: !c.soft, vertexShader: FV,
      fragmentShader: 'uniform sampler2D map; uniform float uT, uNight; varying vec4 vB; varying vec3 vTone; varying vec3 vW; varying vec2 vUv;\n#include <fog_pars_fragment>\n' + NOISE_GL + FWIND +
        'void main(){ float t = uT * 0.001; vec2 p = vW.xz; float wave = hkWind(p, t);\n vec2 sw = vec2(sin(t * 1.6 + p.x * 0.011 + p.y * 0.007), 0.35 * sin(t * 1.1 + p.y * 0.013)) * (1.2 + 3.0 * wave)' + (c.soft ? ' * 0.3' : '') + ';\n' +
        ' vec2 u = (p + sw) / ' + TS + ', u2 = u * 0.93 + vec2(0.37, 0.61); float k = smoothstep(0.32, 0.68, fn(p * 0.0024 + 5.0));\n vec4 c = mix(texture2D(map, u), texture2D(map, u2), k);\n' +
        ' float dl = min(vW.x - vB.x, vB.z - vW.x), df = vW.z - vB.y, dn = vB.w - vW.z, rag = fn(p * 0.085) * 0.65 + fn(p * 0.24) * 0.35;\n' +
        (c.soft ? ' float d = min(min(dl, df), dn); c.a *= smoothstep(0.0, 10.0 + 22.0 * rag, d); if (c.a < 0.01) discard;\n' : ' float d = min(dl, df); if (d < 10.0 * rag || dn < 0.0) discard;\n c.rgb *= 0.8 + 0.2 * smoothstep(0.0, 34.0, min(d, dn + 14.0));\n') +
        ' c.rgb *= vTone * (0.92 + 0.16 * fn(p * 0.0031 + 2.0));\n' +
        (st === 'chin' ? ' c.rgb = mix(c.rgb, c.rgb * vec3(1.12, 1.1, 1.0) + vec3(0.05, 0.045, 0.01), wave * 0.6);\n' : st === 'xanh' ? ' c.rgb = mix(c.rgb, c.rgb * vec3(1.12, 1.16, 1.02) + vec3(0.04, 0.06, 0.02), wave * 0.6);\n' : '') +
        ' c.rgb = mix(c.rgb, c.rgb * vec3(0.42, 0.47, 0.66), uNight); gl_FragColor = c;\n#include <fog_fragment>\n}' });
    const sideMat = c => new THREE.ShaderMaterial({ uniforms: Object.assign({ map: { value: tile('gt/' + c.side + '.webp') }, uT: U.uT, uNight: fieldNight }, THREE.UniformsUtils.clone(THREE.UniformsLib.fog)), fog: true, transparent: true, depthWrite: false, vertexShader: FV,
      fragmentShader: 'uniform sampler2D map; uniform float uT, uNight; varying vec4 vB; varying vec3 vTone; varying vec3 vW; varying vec2 vUv;\n#include <fog_pars_fragment>\n' + NOISE_GL + FWIND +
        'void main(){ float t = uT * 0.001; vec2 p = vW.xz; float wave = hkWind(p, t);\n float sx = (sin(t * 1.6 + p.x * 0.011 + p.y * 0.007) * (1.2 + 3.0 * wave)) * vUv.y * vUv.y;\n vec4 c = texture2D(map, vec2((p.x + sx) / ' + TS + ', vUv.y));\n' +
        ' float dl = min(vW.x - vB.x, vB.z - vW.x); c.a *= smoothstep(0.0, 18.0, dl) * smoothstep(0.0, 0.12, vUv.y); if (c.a < 0.01) discard;\n c.rgb *= vTone * (0.92 + 0.16 * fn(p * 0.0031 + 2.0)) * (0.78 + 0.22 * vUv.y);\n' +
        ' c.rgb = mix(c.rgb, c.rgb * vec3(0.42, 0.47, 0.66), uNight); gl_FragColor = c;\n#include <fog_fragment>\n}' });
    const IN = 14 * k, flatGeo = new THREE.PlaneGeometry(1, 1); flatGeo.rotateX(-Math.PI / 2); const sideGeo = new THREE.PlaneGeometry(1, 1); sideGeo.translate(0, 0.5, 0);
    const mk = (geo0, mat, list, place) => { const geo = geo0.clone(), box = new Float32Array(list.length * 4), tone = new Float32Array(list.length * 3), im = new THREE.InstancedMesh(geo, mat, list.length);
      list.forEach((p, i) => { place(p, i, im); box.set(p.cb, i * 4); tone.set(p.tone, i * 3); }); geo.setAttribute('aBox', new THREE.InstancedBufferAttribute(box, 4)); geo.setAttribute('aTone', new THREE.InstancedBufferAttribute(tone, 3)); im.instanceMatrix.needsUpdate = true; im.frustumCulled = false; return im; };
    for (const p of PLOTS) { const c = CROP[p.st]; p.cb = [p.x0 + IN, p.z0 + IN, p.x1 - IN, p.z1 - IN]; const q = rr(0, 1);
      p.tone = p.st === 'chin' ? [HK.lerp(0.88, 1.06, q), HK.lerp(1.0, 0.93, q), HK.lerp(0.84, 0.88, q)] : p.st === 'xanh' ? [HK.lerp(0.84, 1.1, q), HK.lerp(0.92, 1.08, q), HK.lerp(0.92, 0.8, q)] : [1, 1, 1].map(v => v * HK.lerp(0.94, 1.06, q)); }
    for (const st of ['xanh', 'chin', 'ma', 'gat']) {
      const c = CROP[st], list = PLOTS.filter(p => p.st === st); if (!list.length) continue;
      const top = mk(flatGeo, cropMat(c, st), list, (p, i, im) => { m4.makeScale(p.cb[2] - p.cb[0], 1, p.cb[3] - p.cb[1]); m4.setPosition((p.cb[0] + p.cb[2]) / 2, c.y, (p.cb[1] + p.cb[3]) / 2); im.setMatrixAt(i, m4); }); top.renderOrder = c.soft ? -1 : 0; scene.add(top);
      if (c.side) scene.add(mk(sideGeo, sideMat(c), list, (p, i, im) => { m4.makeScale(p.cb[2] - p.cb[0], c.y + 9 * k, 1); m4.setPosition((p.cb[0] + p.cb[2]) / 2, 0.8, p.cb[3] + 0.6); im.setMatrixAt(i, m4); }));
    }
    { const segs2 = [], brnd = HK.seeded(seed + 7);
      for (const [x0, z0, x1, z1, w] of BUNDS) { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / 240)), ux = (x1 - x0) / L, uz = (z1 - z0) / L, px = -uz, pz = ux, pts = [];
        for (let q = 0; q <= n; q++) { const t = q / n, j = (q && q < n) ? (brnd() - 0.5) * 16 : 0; pts.push([x0 + (x1 - x0) * t + px * j, z0 + (z1 - z0) * t + pz * j]); }
        for (let q = 0; q < n; q++) { const [ax0, az0] = pts[q], [bx, bz] = pts[q + 1]; segs2.push([(ax0 + bx) / 2, (az0 + bz) / 2, Math.hypot(bx - ax0, bz - az0) + 18, Math.atan2(-(bz - az0), bx - ax0), w * (1.45 + brnd() * 0.25), Math.abs(uz) < 0.5 ? 1 : 0, brnd() * 10]); } }
      const geo = new THREE.PlaneGeometry(1, 1); geo.rotateX(-Math.PI / 2); const aL = new Float32Array(segs2.length * 3);
      const bmat = new THREE.ShaderMaterial({ uniforms: Object.assign({ map: { value: tile('gt/bo_ruong.webp') }, uNight: fieldNight }, THREE.UniformsUtils.clone(THREE.UniformsLib.fog)), fog: true, transparent: true, depthWrite: false,
        vertexShader: 'attribute vec3 aL; varying vec2 vU; varying float vH; varying vec3 vW;\n#include <fog_pars_vertex>\nvoid main(){ vU = vec2((uv.x - 0.5) * aL.x / ' + (230 * k).toFixed(1) + ' + aL.z, uv.y); vH = aL.y; vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0); vW = w.xyz; vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;\n#include <fog_vertex>\n}',
        fragmentShader: 'uniform sampler2D map; uniform float uNight; varying vec2 vU; varying float vH; varying vec3 vW;\n#include <fog_pars_fragment>\n' + NOISE_GL +
          'void main(){ vec4 c = texture2D(map, vU); c.rgb *= 0.9 + 0.2 * fn(vW.xz * 0.006);\n c.rgb *= mix(1.0, mix(0.62, 1.0, smoothstep(0.08, 0.42, vU.y)), vH); c.rgb *= 1.0 + 0.08 * vH * smoothstep(0.5, 0.85, vU.y);\n c.rgb = mix(c.rgb, c.rgb * vec3(0.42, 0.47, 0.66), uNight); gl_FragColor = c;\n#include <fog_fragment>\n}' });
      const bm = new THREE.InstancedMesh(geo, bmat, segs2.length);
      segs2.forEach(([x, z, L, a, w, hz, o], i) => { qq.setFromAxisAngle(ax, a); m4.compose(pv.set(x, 3, z), qq, sv.set(L, 1, w)); bm.setMatrixAt(i, m4); aL.set([L, hz, o], i * 3); });
      geo.setAttribute('aL', new THREE.InstancedBufferAttribute(aL, 3)); bm.renderOrder = -1; bm.frustumCulled = false; scene.add(bm); }
    return PLOTS.length;
  }

  // ---------------- THÀNH CỔ LOA ----------------
  function decoColoa(WD) {
    const D = WD.dbg || {}; if (!D.inWater || !D.inRamp) return null;
    const K = D.K || 1.4, MC = 9000 * K, PLAY_R = 8300 * K;
    const F0 = D.fields || [], inField = (x, z, p) => F0.some(f => x > f.x0 - (p || 0) && x < f.x1 + (p || 0) && z > f.z0 - (p || 0) && z < f.z1 + (p || 0));
    const R = HK.seeded(1988), sr = (a, b) => a + R() * (b - a), pick = a => a[(R() * a.length) | 0];
    const ADJK = { tree: 0.93, bamboo: 0.93, bush: 0.85, grass: 0.72, prop: 1, flat: 1 };
    const low = HK.R.GFX.lv === 'thap';
    const C = { R, W: 18000 * K, H: 18000 * K, k: K * 0.86, adj: kind => (ADJK[kind] || 1) * K, inWater: (x, z, p) => D.inWater(x, z, (p || 0) / K), pathD: D.pathD, inField, extraBad: (x, z, p) => D.inRamp(x, z, (p || 0) / K),
      inPlay: (x, z, p) => hyp(x - MC, z - MC) < PLAY_R + (p || 0), low, area: Math.PI * PLAY_R * PLAY_R, roads: [...(D.roads || []), ...(D.lanes || [])], rw: 70 * K, fields: F0, nTree: 30 };
    const st = common(WD, C);
    // chân tường thành (hai phía) + bờ hào: bụi cỏ, lau, cỏ loang, rễ — che đường giáp giữa lưới tường và mặt đất
    const rings = D.rings || [], S = spacer(220); let nWall = 0;
    rings.forEach((P, ri) => {
      const n = P.length; let cx = 0, cz = 0; for (const [x, z] of P) { cx += x; cz += z; } cx /= n; cz /= n;
      for (let i = 0; i < n; i++) {
        const [ax, az] = P[i], [bx, bz] = P[(i + 1) % n], L = hyp(bx - ax, bz - az); if (L < 1) continue;
        const ux = (bx - ax) / L, uz = (bz - az) / L; let nx = -uz, nz = ux; if (nx * (ax - cx) + nz * (az - cz) < 0) { nx = -nx; nz = -nz; }
        for (let d = sr(0, 120); d < L; d += sr(95, 150) * K) {
          const px = ax + ux * d, pz = az + uz * d; if (!D.inRamp(px, pz, 0)) continue;   // cổng
          for (const sg of [-1, 1]) {
            let e = 0; while (e < 900 && D.inRamp(px + nx * sg * e, pz + nz * sg * e, 0)) e += 12; if (e >= 900) continue;
            const ox = px + nx * sg * (e + sr(8, 70)), oz = pz + nz * sg * (e + sr(8, 70));
            if (D.pathD(ox, oz) < 120 || !S.ok(ox, oz, 120 * K)) continue;
            if (D.inWater(ox, oz, -8 / K)) { if (R() < 0.45) { S.add(ox, oz); SP.add(pick(['v2_lnuoc0', 'v2_lnuoc1', 'lau_nuoc']), ox, oz, { s: sr(0.8, 1.05) * K * 0.72, flip: R() < 0.5, block: false }); nWall++; } continue; }
            if (WD.blocked(ox, oz) && !D.inRamp(ox, oz, 20 / K)) continue;
            S.add(ox, oz); const r = R(); nWall++;
            if (r < 0.42) SP.add(pick(['v2_co0', 'v2_co2', 'v2_lau2', 'v2_lau3', 'v2_lau0', 'v2_co1', 'v2_bv1']), ox, oz, { s: sr(0.75, 1.05) * K * 0.72, flip: R() < 0.5, block: false });
            else if (r < 0.62) SP.add(pick(['v2_bui0', 'v2_bui2', 'v2_bv0', 'v2_bv2', 'v2_bui3']), ox, oz, { s: sr(0.8, 1.05) * K * 0.85, flip: R() < 0.5, block: false });
            else if (r < 0.9) ASP.add(pick(['dc_v2_cb0', 'dc_v2_cb1', 'dc_v2_cb2', 'dc_v2_ul0', 'dc_v2_ul1', 'dc_v2_ul2', 'dc_v2_gx1', 'dc_v2_hc0', 'dc_v2_hc1']), ox, oz, { s: sr(0.8, 1.1) * K * 0.86, flip: R() < 0.5 });
          }
        }
      }
    });
    st.nWall = nWall;
    // ruộng: ẩn ruộng 3D cũ (mặt nước phẳng, cây lúa que, bờ hộp) — dựng ruộng vẽ tay như Văn Lang
    { const scene = HK.R.scene, old = []; scene.traverse(o => { const m = o.material; if (!m || !o.isMesh) return;
        if (o.isInstancedMesh && m.customProgramCacheKey && m.customProgramCacheKey() === 'rice') old.push(o);
        else if (m.isShaderMaterial && /vec3\(0\.30,0\.38,0\.30\)/.test(m.fragmentShader || '')) old.push(o);
        else if (o.isInstancedMesh && o.geometry && o.geometry.type === 'BoxGeometry' && m.color && m.color.getHex() === 0xd8c8a0) old.push(o); });
      if (old.length >= 3 && F0.length) { old.forEach(o => o.visible = false); st.plots = paddies(scene, F0, K * 0.9, 515); } }
    // mái thành: lấm tấm bụi cỏ, lau, bụi hoa trên hai mái đất (đặt theo độ cao thật của lưới tường)
    const RH = rampHeight(HK.R.scene, C.W, C.H); let nSlope = 0;
    if (RH) rings.forEach(P => {
      const n = P.length; let cx = 0, cz = 0; for (const [x, z] of P) { cx += x; cz += z; } cx /= n; cz /= n; const SS = spacer(150);
      for (let i = 0; i < n; i++) {
        const [ax, az] = P[i], [bx, bz] = P[(i + 1) % n], L = hyp(bx - ax, bz - az); if (L < 1) continue;
        const ux = (bx - ax) / L, uz = (bz - az) / L; let nx = -uz, nz = ux; if (nx * (ax - cx) + nz * (az - cz) < 0) { nx = -nx; nz = -nz; }
        for (let d = sr(0, 60); d < L; d += sr(55, 95) * K) {
          const px = ax + ux * d, pz = az + uz * d, top = RH.at(px, pz); if (top < 60 || !D.inRamp(px, pz, 0)) continue;
          for (const sg of [-1, 1]) for (let q = 0; q < 3; q++) {
            let e = 0; while (e < 700 && RH.at(px + nx * sg * e, pz + nz * sg * e) > 4) e += 10;
            const t = sr(0.3, 0.92) * e, x = px + nx * sg * t, z = pz + nz * sg * t, y = RH.at(x, z); if (y < top * 0.12 || y > top * 0.9) continue;
            if (!SS.ok(x, z, 80 * K)) continue; SS.add(x, z);
            const [gx, gz] = RH.grad(x, z), toCam = -gz > 0.35;   // mái quay về phía camera (đi về +z thì thấp xuống)
            const r = R(), o = { flip: R() < 0.5, block: false, fade: false, y: y - 3, refl: false };
            const zz = toCam ? z + 26 : z;
            if (r < 0.5) SP.add(pick(['v2_co0', 'v2_co2', 'v2_co0', 'v2_lau2', 'v2_lau3', 'co1', 'co2', 'v2_hoa1']), x, zz, Object.assign(o, { s: sr(0.65, 0.95) * K * 0.72 }));
            else if (r < 0.75) SP.add(pick(['v2_bui1', 'v2_bui3', 'v2_bv1', 'bui2', 'bui5', 'v2_bv0']), x, zz, Object.assign(o, { s: sr(0.7, 0.95) * K * 0.8 }));
            else continue;
            nSlope++;
          }
        }
      }
    });
    st.nSlope = nSlope;
    // cờ đuôi nheo trước Đền Thượng, lửa trại Hắc Vân
    const T = (WD.zones || []).find(z => z.name === 'Đền Thượng'), CA = (WD.zones || []).find(z => z.name === 'Trại Hắc Vân');
    if (T) for (const dx of [-330, 330]) { const x = T.x + dx, z = T.z + 520; if (!WD.blocked(x, z) && !(WD.npcs || []).some(p => hyp(p.x - x, p.z - z) < 140)) { ASP.add('a_coviet', x, z, { s: 1.35, ph: R() }); WD.blockCircle(x, z, 26); } }
    const ppl = [...(WD.npcs || []), ...(WD.folk || [])];
    if (CA) for (const [dx, dz] of [[0, 0], [-520, 260], [460, 300]]) { for (let t = 0; t < 8; t++) { const x = CA.x + dx + sr(-120, 120), z = CA.z + dz + sr(-120, 120); if (!WD.blocked(x, z) && !ppl.some(p => hyp(p.x - x, p.z - z) < 200)) { ASP.add('a_lua', x, z, { s: 1.4 }); WD.blockCircle(x, z, 50); break; } } }
    return st;
  }

  const DECO = { vanlang: decoVanlang, coloa: decoColoa };
  for (const id of Object.keys(DECO)) {
    const M = HK.MAPS && HK.MAPS[id]; if (!M || M._vl2) continue;
    M._vl2 = true; const b0 = M.build;
    M.build = async function (WD) {
      const pre = load(); let cap = null; const sb = SP.build;
      SP.build = function (scene, opt) { cap = { scene, opt, refl: SP.refl }; return sb.apply(this, arguments); };
      let r; try { r = await b0.apply(this, arguments); } finally { SP.build = sb; }
      try {
        const ok = await pre; if (!cap || !ok.A) return r;
        for (const k in MAN.up) SP.man[k] = spEntry(k);
        ASP.items = []; const all = SP.items, n0 = all.length, T0 = performance.now();
        const st = DECO[id](WD);
        const mine = all.slice(n0);
        if (mine.length) { SP.items = mine; SP.refl = cap.refl; try { sb.call(SP, cap.scene, cap.opt); } finally { SP.items = all; } }
        if (ok.B) ASP.build(cap.scene, cap.opt && cap.opt.low);
        WD.vl2 = Object.assign(st || {}, { sp: mine.length, asp: ASP.count || 0, ms: Math.round(performance.now() - T0) });
      } catch (e) { console.warn('map_vl2', e); }
      return r;
    };
  }
  HK.MAP_VL2 = { MAN, load };
})(window.HK);
