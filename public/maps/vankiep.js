/* =====================================================================
   maps/vankiep.js — CHƯƠNG 8: VẠN KIẾP – LỤC ĐẦU GIANG (năm 1282–1288) · Hào khí Đông A
   Một tệp gồm cả bản đồ lẫn nội dung (trang game gần chạm giới hạn số tệp).
   Bản đồ riêng (mã 'vankiep'), không dùng chung mã với Bạch Đằng chương 5: người chơi hai chương ở hai phòng trực tuyến khác nhau.
   Dùng lại cách dựng thuyền 3D, bãi cọc, cảnh trận của chương 5 (chép sang, đổi thông số), ảnh của các chương trước.
     Tây bắc   : Lục Đầu Giang — sáu dòng sông gặp nhau (sông Cầu, sông Thương, Lục Nam, sông Đuống, Thái Bình, Kinh Thầy).
                 Bến Lục Đầu (tới từ Thăng Long) ở bờ nam sông Đuống. Bến Thủy Quân ở ngã sông, bờ đông.
     Bắc       : Đại bản doanh Vạn Kiếp (Trần Tướng Quân), đền trên đồi Kiếp Bạc; đông bắc là rừng thông Côn Sơn.
     Giữa      : sông Kinh Thầy chảy về đông nam; Bến Bình Than ở bờ nam (hội quân), cầu phao qua sông lên Vạn Kiếp.
     Nam       : Sân đình Diên Hồng, xóm Vạn Kiếp, ruộng, rừng tre.
     Đông nam  : hạ lưu ra cửa Bạch Đằng — bãi cọc năm 1288, Đài Chỉ Huy, Bến Cọc; ven biển là trại thủy binh (Vân Đồn),
                 ngoài khơi Hòn Đá Đen (ổ Hắc Vân) nối bờ bằng doi cát.
   TRẬN BẠCH ĐẰNG 1288 (sau q95): nước lên, thuyền giặc vào cửa sông, thuyền nhẹ của ta nhử vào bãi cọc; nước rút, thuyền mắc cọc,
     tên lửa hai bờ bắn ra. Đã đánh xong: xác thuyền nằm lại trên cọc.
   Toạ độ là đv thế giới (không nhân K).
   ===================================================================== */
(function (HK) {
  'use strict';
  const W = 16000, H = 16000;
  const KIT = HK.DTKIT;
  const U = { uT: { value: 0 } };
  const R = HK.seeded(1288), sr = (a, b) => a + R() * (b - a), pick = a => a[(R() * a.length) | 0];
  const TAU = Math.PI * 2, hyp = (a, b) => Math.sqrt(a * a + b * b), sm = (a, b, x) => HK.smooth(a, b, x);
  const LIT = 0.56, WATER_Y = 2, STAKE_TOP = 108;
  const chaikin = (L, n) => { for (let k = 0; k < n; k++) { const o = [L[0]]; for (let i = 0; i < L.length - 1; i++) { const [ax, az] = L[i], [bx, bz] = L[i + 1]; o.push([ax * 0.75 + bx * 0.25, az * 0.75 + bz * 0.25], [ax * 0.25 + bx * 0.75, az * 0.25 + bz * 0.75]); } o.push(L[L.length - 1]); L = o; } return L; };
  const segD = (x, z, ax, az, bx, bz) => { const vx = bx - ax, vz = bz - az, t = HK.clamp(((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz || 1), 0, 1); return hyp(x - ax - vx * t, z - az - vz * t); };
  const plD = (L, x, z) => { let d = 1e9; for (let i = 0; i < L.length - 1; i++) d = Math.min(d, segD(x, z, L[i][0], L[i][1], L[i + 1][0], L[i + 1][1])); return d; };
  const toSegs = L => { const S = []; for (let i = 0; i < L.length - 1; i++) S.push([L[i][0], L[i][1], L[i + 1][0], L[i + 1][1]]); return S; };

  // ======================= SÔNG, BIỂN, ĐẢO =======================
  const J = { x: 4300, z: 4600 };   // ngã sáu sông Lục Đầu
  const RIV = {
    main: chaikin([[4300, 4600], [5600, 5500], [6900, 6500], [8200, 7500], [9600, 8200], [11000, 8500], [12400, 8600], [13600, 8800], [14800, 9200], [16800, 9600]], 2),   // Kinh Thầy → cửa Bạch Đằng
    cau: chaikin([[-600, 2600], [1500, 3300], [3000, 4000], [4300, 4600]], 2),
    thuong: chaikin([[2400, -600], [3000, 1500], [3700, 3200], [4300, 4600]], 2),
    lucnam: chaikin([[7800, -600], [7000, 1500], [5700, 3300], [4300, 4600]], 2),
    duong: chaikin([[-600, 7600], [1400, 6800], [3100, 5500], [4300, 4600]], 2),
    thaibinh: chaikin([[4300, 4600], [4700, 6800], [4500, 9000], [5100, 11500], [5700, 16600]], 2)
  };
  // khoảng cách tới tim sông, chia ô cho nhanh (trả về tối đa CAP; sông hạ lưu rộng nên CAP lớn hơn bộ của chương 4)
  function segIndexC(S, CAP) {
    const B = 800, map = new Map();
    for (const s of S) { const x0 = Math.min(s[0], s[2]) - CAP, x1 = Math.max(s[0], s[2]) + CAP, z0 = Math.min(s[1], s[3]) - CAP, z1 = Math.max(s[1], s[3]) + CAP;
      for (let j = Math.floor(z0 / B); j <= Math.floor(z1 / B); j++) for (let i = Math.floor(x0 / B); i <= Math.floor(x1 / B); i++) { const k = j * 1000 + i; if (!map.has(k)) map.set(k, []); map.get(k).push(s); } }
    return (x, z) => { const L = map.get(Math.floor(z / B) * 1000 + Math.floor(x / B)); if (!L) return CAP; let b = CAP;
      for (const [ax, az, bx, bz] of L) { const dx = bx - ax, dz = bz - az, t = HK.clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1), 0, 1); const d = hyp(x - ax - dx * t, z - az - dz * t); if (d < b) b = d; }
      return b; };
  }
  const RIVD = {}; for (const k in RIV) RIVD[k] = segIndexC(toSegs(RIV[k]), 1400);
  // cầu: [x0, z0, x1, z1] — sông thắt lại chỗ bắc cầu
  const BRIDGES = [
    { x0: 4330, z0: 7300, x1: 5010, z1: 7330, name: 'Cầu Thái Bình' },
    { x0: 7180, z0: 7200, x1: 7700, z1: 6520, name: 'Cầu Phao Bình Than' }
  ].map(b => Object.assign(b, { x: (b.x0 + b.x1) / 2, z: (b.z0 + b.z1) / 2, L: hyp(b.x1 - b.x0, b.z1 - b.z0), a: Math.atan2(b.z1 - b.z0, b.x1 - b.x0) }));
  const narrow = (x, z) => { let k = 1; for (const b of BRIDGES) { const d = hyp(x - b.x, z - b.z); if (d < 900) k = Math.min(k, 0.72 + 0.28 * sm(250, 900, d)); } return k; };
  const HW = {
    main: (x, z) => (240 + 330 * Math.pow(HK.clamp((x - 9000) / 5600, 0, 1), 1.3) + 20 * Math.sin(x / 700)) * narrow(x, z),
    thaibinh: (x, z) => (205 + 35 * Math.sin(z / 900)) * narrow(x, z),
    other: (x, z) => 190 + 30 * Math.sin((x + z) / 800)
  };
  const coastX = z => 14800 + 260 * Math.sin(z / 1700 + 1);
  const ISL = { x: 15350, z: 12900, r: 560 };            // Hòn Đá Đen (ổ Hắc Vân)
  const BAR0 = { x: 14600, z: 12720 }, BAR1 = { x: 15020, z: 12860 };   // doi cát nối bờ
  const riverD = (x, z) => { let d = 1e9; for (const k in RIV) d = Math.min(d, RIVD[k](x, z) - (HW[k] || HW.other)(x, z)); return d; };
  const seaD = (x, z) => coastX(z) - x;
  const islD = (x, z) => hyp(x - ISL.x, (z - ISL.z) * 1.1) - ISL.r * (1 + 0.12 * Math.sin(Math.atan2(z - ISL.z, x - ISL.x) * 3 + 1));
  const barD = (x, z) => segD(x, z, BAR0.x, BAR0.z, BAR1.x, BAR1.z) - 150;
  const waterD = (x, z) => { let d = Math.min(riverD(x, z), seaD(x, z)); d = Math.max(d, -islD(x, z)); d = Math.max(d, -barD(x, z)); return d; };   // < 0: trong nước
  const inWater = (x, z, pad) => waterD(x, z) < (pad || 0);
  const onBridge = (x, z, p) => BRIDGES.some(b => segD(x, z, b.x0, b.z0, b.x1, b.z1) < 78 + (p || 0));
  // tim sông Kinh Thầy theo x (hạ lưu chảy tây → đông)
  const mainZ = x => { const L = RIV.main; for (let i = 0; i < L.length - 1; i++) { const a = L[i], b = L[i + 1]; if (x >= a[0] && x <= b[0]) return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0] || 1); } return x < L[0][0] ? L[0][1] : L[L.length - 1][1]; };

  // ---- các nơi chính ----
  const BEN = { x: 3420, z: 6260 };             // Bến Lục Đầu (tới từ Thăng Long)
  const SPAWN = { x: BEN.x + 260, z: BEN.z + 300 };
  const BENTQ = { x: 5950, z: 4450 };           // Bến Thủy Quân (bờ đông ngã sông)
  const CAMP = { x: 8600, z: 4300, r: 900 };    // Đại bản doanh Vạn Kiếp
  const DEN = { x: 10500, z: 2500 };            // đền trên đồi Kiếp Bạc
  const CONSON = { x: 12900, z: 3700, r: 1300 };   // rừng thông Côn Sơn
  const BINHTHAN = { x: 8250, z: 8300 };        // Bến Bình Than (hội quân)
  const DH = { x: 7300, z: 10700 };             // sân đình Vạn Kiếp (bô lão dự hội Diên Hồng về kể lại)
  const VIL = { x: 10100, z: 11050, r: 900 };   // xóm Vạn Kiếp
  const COC = { x: 10500, z: 9550 };            // Bến Cọc (xưởng vạt cọc)
  const POST = { x: 11850, z: 9420 };           // Đài Chỉ Huy trông ra bãi cọc
  const COAST = { x: 13950, z: 11650 };         // trại thủy binh ven biển (Vân Đồn)
  const BAMBOO = { x: 6500, z: 13300, rx: 1500, rz: 950 };   // rừng tre
  const NORTH = { x: 7200, z: 1700, r: 900 };   // đường bắc (kỵ binh giặc tiên phong)
  const FIELDS = [{ x0: 8300, z0: 12200, x1: 10400, z1: 13700 }, { x0: 10900, z0: 12000, x1: 12800, z1: 13600 }, { x0: 5600, z0: 8900, x1: 6700, z1: 10200 }];
  const inField = (x, z, p) => FIELDS.some(f => x > f.x0 - (p || 0) && x < f.x1 + (p || 0) && z > f.z0 - (p || 0) && z < f.z1 + (p || 0));
  const STK_X0 = 11150, STK_X1 = 12900;          // bãi cọc trong lòng sông
  const inBamboo = (x, z, p) => { const u = (x - BAMBOO.x) / (BAMBOO.rx + (p || 0)), v = (z - BAMBOO.z) / (BAMBOO.rz + (p || 0)); return u * u + v * v < 1; };

  // ---- đường ----
  const BA = BRIDGES[0], BB = BRIDGES[1];
  const ROADS = [
    [[BEN.x, BEN.z], [3700, 6700], [4000, 7150], [BA.x0, BA.z0], [BA.x1, BA.z1], [5600, 7500], [6400, 7700], [7200, 7950], [BINHTHAN.x - 200, BINHTHAN.z]],
    [[7300, 7950], [BB.x0, BB.z0], [BB.x1, BB.z1], [7950, 6000], [8250, 5300], [CAMP.x, CAMP.z + 520]],
    [[CAMP.x + 450, CAMP.z - 200], [9500, 3500], [10050, 3000], [DEN.x - 100, DEN.z + 560]],
    [[CAMP.x + 600, CAMP.z + 200], [10200, 4500], [11400, 4200], [CONSON.x - 400, CONSON.z + 300]],
    [[BINHTHAN.x + 150, BINHTHAN.z + 100], [9200, 8950], [COC.x - 200, COC.z + 120], [11000, 9800], [POST.x - 100, POST.z + 200], [12600, 10150], [13300, 10800], [COAST.x - 150, COAST.z - 100]],
    [[7700, 8100], [7700, 9300], [DH.x + 150, DH.z - 500], [DH.x + 400, DH.z + 250], [8700, 11150], [VIL.x - 300, VIL.z], [10500, 10300], [COC.x, COC.z + 250]]
  ];
  const LANES = [
    [[CAMP.x - 500, CAMP.z + 300], [7300, 4500], [6600, 4500], [BENTQ.x + 250, BENTQ.z]],
    [[CAMP.x - 200, CAMP.z - 400], [7900, 3000], [7500, 2300], [NORTH.x, NORTH.z + 300]],
    [[VIL.x, VIL.z + 200], [9800, 12000], [9400, 12900]],
    [[VIL.x + 300, VIL.z + 100], [11400, 11600], [11800, 12500]],
    [[DH.x - 200, DH.z + 300], [6900, 11800], [BAMBOO.x + 200, BAMBOO.z - 500]],
    [[COAST.x + 200, COAST.z + 300], [14300, 12300], [BAR0.x, BAR0.z]],
    [[BEN.x - 200, BEN.z + 300], [2600, 7200], [2000, 7800]]
  ];
  const segs = [], lsegs = [];
  ROADS.forEach(r => toSegs(chaikin(r, 2)).forEach(s => segs.push(s)));
  LANES.forEach(r => toSegs(chaikin(r, 2)).forEach(s => lsegs.push(s)));
  const roadD = KIT.segIndex(segs), laneD = KIT.segIndex(lsegs);
  const pathD = (x, z) => Math.min(roadD(x, z), laneD(x, z) + 30);
  const PLAY = (x, z) => x > 600 && x < 15500 && z > 600 && z < 15300;

  // ======================= NƯỚC =======================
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
        '  float isS = smoothstep(13600.0, 15200.0, p.x + (wn(p * 0.0007) - 0.5) * 1600.0);',   // 0 sông phù sa → 1 biển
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

  // ======================= 3D: GỘP HÌNH, THUYỀN, CỌC, CẦU (cách dựng của chương 5) =======================
  function mergeGeo(parts) {
    const P = [], N = [], C = [], UV = [];
    for (const { g, c } of parts) {
      const gg = g.index ? g.toNonIndexed() : g; gg.computeVertexNormals(); const p = gg.attributes.position, n = gg.attributes.normal, uv = gg.attributes.uv;
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); P.push(x, y, z); N.push(n.getX(i), n.getY(i), n.getZ(i)); const cc = typeof c === 'function' ? c(x, y, z) : c; C.push(cc[0] * LIT, cc[1] * LIT, cc[2] * LIT); UV.push(uv ? uv.getX(i) : 0, uv ? uv.getY(i) : 0); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2)); return g;
  }
  const CLIP = { uSurf: { value: WATER_Y + 1.5 } };
  function clipMat(key, opts) {
    const m = new THREE.MeshLambertMaterial(Object.assign({ vertexColors: true }, opts || {}));
    m.onBeforeCompile = sh => {
      sh.uniforms.uSurf = CLIP.uSurf;
      sh.vertexShader = 'varying float vWY; varying float vLY;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvLY = position.y;\n#ifdef USE_INSTANCING\nvWY = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).y;\n#else\nvWY = (modelMatrix * vec4(transformed, 1.0)).y;\n#endif');
      sh.fragmentShader = 'uniform float uSurf; varying float vWY; varying float vLY;\n' + sh.fragmentShader.replace('void main() {', 'void main() {\nif (vWY < uSurf) discard;')
        .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= mix(0.58, 1.0, smoothstep(uSurf, uSurf + 24.0, vWY));' + (key === 'coc' ? '\ndiffuseColor.rgb *= mix(vec3(0.52, 0.6, 0.42), vec3(1.0), smoothstep(40.0, 92.0, vLY));' : ''));
    };
    m.customProgramCacheKey = () => 'vkclip_' + key;
    return m;
  }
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
  const woodTex = (() => { let t = null; return () => { if (t) return t; const c = document.createElement('canvas'); c.width = 256; c.height = 256; const g = c.getContext('2d');
    g.fillStyle = '#b89a78'; g.fillRect(0, 0, 256, 256); const RW = HK.seeded(77);
    for (let y = 0; y < 256; y += 32) { const v = 0.82 + RW() * 0.3; g.fillStyle = 'rgba(' + ((176 * v) | 0) + ',' + ((146 * v) | 0) + ',' + ((112 * v) | 0) + ',1)'; g.fillRect(0, y, 256, 30); g.fillStyle = 'rgba(30,20,12,0.85)'; g.fillRect(0, y + 30, 256, 2);
      for (let x = (RW() * 60) | 0; x < 256; x += 60 + RW() * 60) { g.fillRect(x, y, 2, 30); g.fillStyle = 'rgba(40,30,20,0.7)'; g.fillRect(x + 5, y + 6, 3, 3); g.fillRect(x + 5, y + 21, 3, 3); g.fillStyle = 'rgba(30,20,12,0.85)'; } }
    for (let i = 0; i < 500; i++) { g.fillStyle = 'rgba(' + (RW() < 0.5 ? '60,44,30' : '210,190,160') + ',' + (RW() * 0.12) + ')'; g.fillRect(RW() * 256, RW() * 256, 8 + RW() * 40, 1 + RW() * 2); }
    t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.encoding = THREE.sRGBEncoding; return t; }; })();
  const sailTex = (() => { const cache = {}; return (c0, c1) => { const k = c0 + c1; if (cache[k]) return cache[k];
    const c = document.createElement('canvas'); c.width = 128; c.height = 192; const g = c.getContext('2d'), RW = HK.seeded(91);
    g.save(); g.beginPath(); g.moveTo(14, 6); g.lineTo(116, 18); g.quadraticCurveTo(126, 100, 114, 186); g.lineTo(10, 188); g.quadraticCurveTo(4, 96, 14, 6); g.clip();
    const gr = g.createLinearGradient(0, 0, 128, 0); gr.addColorStop(0, c0); gr.addColorStop(0.55, c0); gr.addColorStop(1, '#2a1a10'); g.fillStyle = gr; g.fillRect(0, 0, 128, 192);
    for (let i = 0; i < 260; i++) { g.fillStyle = 'rgba(' + (RW() < 0.5 ? '0,0,0' : '255,230,200') + ',' + (RW() * 0.06) + ')'; g.fillRect(RW() * 128, RW() * 192, 1 + RW() * 3, 4 + RW() * 14); }
    for (let y = 26; y < 186; y += 23) { g.fillStyle = 'rgba(0,0,0,0.22)'; g.fillRect(0, y + 3, 128, 4); g.fillStyle = c1; g.fillRect(0, y, 128, 3); }
    g.restore(); g.strokeStyle = 'rgba(30,18,10,0.6)'; g.lineWidth = 2; g.beginPath(); g.moveTo(14, 6); g.lineTo(116, 18); g.quadraticCurveTo(126, 100, 114, 186); g.lineTo(10, 188); g.quadraticCurveTo(4, 96, 14, 6); g.stroke();
    const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; return cache[k] = t; }; })();
  function makeShip(L, B, D, o) {
    o = o || {}; const gr = new THREE.Group(), body = new THREE.Group(); gr.add(body);
    body.add(new THREE.Mesh(hullGeo(L, B, D, o), clipMat('ship', { map: woodTex() })));
    const parts = [];
    if (o.cabin !== false) { const cw = L * 0.24, ch = D * 0.8, cd = B * 0.78, cx = -L * 0.3, cy = D * 0.55; const bx = new THREE.BoxGeometry(cw, ch, cd); bx.translate(cx, cy + ch / 2, 0); parts.push({ g: bx, c: [0.92, 0.8, 0.66] });
      const bx2 = new THREE.BoxGeometry(cw * 0.6, ch * 0.7, cd * 0.7); bx2.translate(cx - cw * 0.12, cy + ch + ch * 0.35, 0); parts.push({ g: bx2, c: [0.88, 0.76, 0.62] });
      for (const [w0, y0, d0] of [[cw * 1.25, cy + ch, cd * 1.18], [cw * 0.8, cy + ch * 1.7, cd * 0.86]]) { const rf = new THREE.CylinderGeometry(d0 * 0.6, d0 * 0.6, w0, 12, 1, false, 0, Math.PI); rf.rotateZ(Math.PI / 2); rf.rotateX(Math.PI / 2); rf.scale(1, 0.32, 1); rf.translate(cx, y0, 0); parts.push({ g: rf, c: o.roof || [0.42, 0.34, 0.28] }); }
      for (const sd of [-1, 1]) { const rl = new THREE.BoxGeometry(L * 0.62, D * 0.18, 2.5); rl.translate(L * 0.04, D * 0.45, sd * B * 0.47); parts.push({ g: rl, c: [0.8, 0.68, 0.54] }); } }
    const masts = o.masts || [[0.14, 3.0], [-0.1, 2.4]];
    for (const [mx, mh] of masts) { const m = new THREE.CylinderGeometry(3, 4.6, D * mh, 6); m.translate(L * mx, D * 0.4 + D * mh / 2, 0); parts.push({ g: m, c: [0.85, 0.74, 0.6] }); }
    if (parts.length) body.add(new THREE.Mesh(mergeGeo(parts), clipMat('shipb', { map: woodTex() })));
    if (o.sail !== false) for (const [mx, mh] of masts) {
      const sw = L * 0.36 * (mh / 3), shh = D * mh * 0.8, pl = new THREE.PlaneGeometry(sw, shh, 8, 6); pl.translate(-sw * 0.18, D * 0.55 + shh / 2 + D * mh * 0.16, 0);
      { const pp = pl.attributes.position; for (let k = 0; k < pp.count; k++) { const u = (pp.getX(k) + sw * 0.68) / sw, v = (pp.getY(k) - D * 0.55 - D * mh * 0.16) / shh; pp.setZ(k, Math.sin(Math.PI * HK.clamp(u, 0, 1)) * (0.6 + 0.4 * Math.sin(Math.PI * HK.clamp(v, 0, 1))) * sw * 0.12); } pl.computeVertexNormals(); }
      const s = new THREE.Mesh(pl, new THREE.MeshLambertMaterial({ map: sailTex(o.sc0 || '#9a5a38', o.sc1 || '#d8c08a'), color: 0xb0aaa4, transparent: true, alphaTest: 0.35, side: THREE.DoubleSide })); s.position.x = L * mx; body.add(s);
    }
    if (o.flag) { const fg = new THREE.PlaneGeometry(30, 20); fg.translate(15, 0, 0); const f = new THREE.Mesh(fg, new THREE.MeshLambertMaterial({ color: new THREE.Color(o.flag).multiplyScalar(0.7), side: THREE.DoubleSide })); if (masts.length) f.position.set(L * masts[0][0], D * 0.4 + D * masts[0][1] + 6, 0); else f.position.set(-L * 0.42, D * 0.4 + 46, 0); body.add(f); gr.userData.flag = f; }
    gr.userData.body = body; gr.userData.L = L; gr.userData.D = D;
    return gr;
  }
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
  // cầu gỗ (cầu phao trên thuyền) — dựng theo hướng bất kỳ
  function makeBridge(b, pontoon) {
    const parts = [], L = b.L + 60, Wd = 130;
    for (let u = -L / 2; u <= L / 2; u += 26) { const pk = new THREE.BoxGeometry(22, 6, Wd); pk.translate(u, 14, 0); const v = 0.86 + 0.14 * Math.sin(u * 0.37); parts.push({ g: pk, c: [0.74 * v, 0.6 * v, 0.44 * v] }); }
    for (const sd of [-1, 1]) {
      const rl = new THREE.BoxGeometry(L, 4, 4); rl.translate(0, 52, sd * Wd / 2); parts.push({ g: rl, c: [0.5, 0.38, 0.26] });
      for (let u = -L / 2; u <= L / 2; u += 90) { const p = new THREE.BoxGeometry(6, 54, 6); p.translate(u, 26, sd * Wd / 2); parts.push({ g: p, c: [0.46, 0.34, 0.22] }); if (!pontoon) { const pl = new THREE.CylinderGeometry(7, 8, 70, 6); pl.translate(u, -20, sd * (Wd / 2 - 6)); parts.push({ g: pl, c: [0.4, 0.3, 0.2] }); } }
    }
    const g = new THREE.Group(), m = new THREE.Mesh(mergeGeo(parts), clipMat('cau', { map: woodTex() })); g.add(m);
    if (pontoon) for (let u = -L / 2 + 70; u < L / 2 - 40; u += 150) { const s = makeCanoe({ L: 150, B: 52, D: 18 }); s.rotation.y = Math.PI / 2; s.position.set(u, 2, 0); g.add(s); }
    g.position.set(b.x, WATER_Y, b.z); g.rotation.y = -b.a; return g;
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
  // ruộng lúa ghép từ các thửa vẽ sẵn của Võ Lâm 2 (ảnh chương 6)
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
  let LIFE = null, MQ = null, SPARK = null, STK = null, FLEET = null, EVT = null, INIT = null, BOATS = [];
  async function build(WD) {
    const scene = HK.R.scene, low = HK.R.GFX.lv === 'thap', SP = HK.SP, T0 = performance.now();
    await SP.load(); SP.clear(); SP.pitch = HK.cam.pitch; WD.skipped = 0;
    if (HK.ML_ATLAS) { Object.assign(SP.man, HK.ML_ATLAS.SPR); await HK.ML_ATLAS.load(); }
    if (KIT.DT_SPR) { Object.assign(SP.man, KIT.DT_SPR); await KIT.dtAtlas(); }
    if (HK.HL && HK.HL.atlas) { Object.assign(SP.man, HK.HL.HL_SPR); await HK.HL.atlas(); }
    const V2 = HK.MAP_VL2 ? await HK.MAP_VL2.load() : null;
    if (V2 && V2.A) for (const k in HK.MAP_VL2.MAN.up) { const e = HK.MAP_VL2.MAN.up[k]; SP.man[k] = Object.assign({ k: e.k, w: e.w, h: e.h, ax: e.ax, ay: e.ay }, e.r ? { r: e.r } : {}); }
    const ASP = V2 && V2.B && HK.ASP ? HK.ASP : null; if (ASP) ASP.items = [];
    const has = k => !!SP.man[k];
    const ZONES = [
      { name: 'Bến Lục Đầu', x: BEN.x, z: BEN.z, r: 500 }, { name: 'Lục Đầu Giang', x: J.x, z: J.z, r: 1500 },
      { name: 'Bến Thủy Quân', x: BENTQ.x, z: BENTQ.z, r: 650 }, { name: 'Đại Bản Doanh Vạn Kiếp', x: CAMP.x, z: CAMP.z, r: CAMP.r + 350 },
      { name: 'Đồi Kiếp Bạc', x: DEN.x, z: DEN.z, r: 900 }, { name: 'Rừng Thông Côn Sơn', x: CONSON.x, z: CONSON.z, r: CONSON.r },
      { name: 'Đường Bắc', x: NORTH.x, z: NORTH.z, r: NORTH.r + 200 }, { name: 'Bến Bình Than', x: BINHTHAN.x, z: BINHTHAN.z, r: 700 },
      { name: 'Cầu Phao Bình Than', x: BB.x, z: BB.z, r: 450 }, { name: 'Sân Đình Vạn Kiếp', x: DH.x, z: DH.z, r: 800 },
      { name: 'Xóm Vạn Kiếp', x: VIL.x, z: VIL.z, r: VIL.r + 300 }, { name: 'Ruộng Vạn Kiếp', x: 10500, z: 12900, r: 1800 },
      { name: 'Rừng Tre', x: BAMBOO.x, z: BAMBOO.z, r: BAMBOO.rx }, { name: 'Bến Cọc', x: COC.x, z: COC.z, r: 500 },
      { name: 'Đài Chỉ Huy', x: POST.x, z: POST.z, r: 450 }, { name: 'Bãi Cọc Bạch Đằng', x: (STK_X0 + STK_X1) / 2, z: mainZ(12000), r: 1300 },
      { name: 'Trại Thủy Binh Vân Đồn', x: COAST.x, z: COAST.z, r: 800 }, { name: 'Hòn Đá Đen', x: ISL.x, z: ISL.z, r: ISL.r + 250 },
      { name: 'Cửa Biển', x: 15200, z: 9500, r: 1600 }, { name: 'Sông Kinh Thầy', x: 9600, z: mainZ(9600), r: 3000 },
      { name: 'Vạn Kiếp', x: W / 2, z: H / 2, r: 20000 }
    ];

    // ---- mặt nạ nền ----
    const MS = low ? 512 : 1024, ma = new Uint8ClampedArray(MS * MS * 4), mb = new Uint8ClampedArray(MS * MS * 4);
    const yards = [[BEN.x, BEN.z, 380, 0.55], [BENTQ.x, BENTQ.z, 520, 0.6], [CAMP.x, CAMP.z, 980, 0.72], [DEN.x, DEN.z + 250, 420, 0.6], [BINHTHAN.x, BINHTHAN.z, 520, 0.6],
      [DH.x, DH.z, 760, 0.78], [VIL.x, VIL.z, 760, 0.42], [COC.x, COC.z, 420, 0.66], [POST.x, POST.z, 360, 0.6], [COAST.x, COAST.z, 640, 0.62], [ISL.x, ISL.z, 380, 0.5], [NORTH.x, NORTH.z, 500, 0.4]];
    const paint = () => {
      for (let j = 0; j < MS; j++) for (let i = 0; i < MS; i++) {
        const x = (i + 0.5) / MS * W, z = (j + 0.5) / MS * H, p = (j * MS + i) * 4;
        const f1 = HK.fbm(x / 1500 + 4, z / 1500 - 2, 3), f2 = HK.fbm(x / 1100 + 13, z / 1100 - 4, 3), f3 = HK.fbm(x / 520 - 3, z / 520 + 11, 2);
        let dark = sm(0.0, 0.36, f1) * 0.7;
        if (hyp(x - CONSON.x, (z - CONSON.z) * 1.2) < CONSON.r + 300) dark += 0.4;
        if (inBamboo(x, z, 200)) dark += 0.3;
        dark += 0.35 * HK.softOut(PLAY, x, z);
        let dry = Math.max(sm(0.15, 0.45, f2) * 0.6, sm(0.3, 0.55, f3) * 0.4);
        let dirt = sm(0.5, 0.7, f3) * 0.2;
        for (const y of yards) { const d = hyp(x - y[0], (z - y[1]) * 1.2); if (d < y[2]) dirt = Math.max(dirt, sm(y[2], y[2] * 0.4, d) * y[3] * (0.8 + 0.2 * HK.noise(x / 240, z / 240))); }
        const rd = roadD(x, z), ld = laneD(x, z);
        const rw = 66 + 14 * HK.noise(x / 420 + 1.3, z / 420 - 7.1), lw = 36 + 9 * HK.noise(x / 300 - 4.2, z / 300 + 2.6);
        const rsR = rw - rd, rsL = lw - ld, rs = Math.max(rsR, rsL);
        let mud = 0, wet = 0;
        let wd0 = waterD(x, z); if (wd0 < 320) wd0 += 18 * HK.noise(x / 300 + 3.7, z / 300 - 1.9) + 6 * HK.noise(x / 95 - 8.1, z / 95 + 2.3);
        if (wd0 < 320) { wet = Math.max(wet, sm(320, 0, wd0) * 0.6); mud = Math.max(mud, sm(220, 0, wd0) * 0.72); }
        if (x > coastX(z) - 700 && wd0 > 0) { dry = Math.max(dry, 0.75 * sm(coastX(z) - 700, coastX(z) - 150, x)); dirt = Math.max(dirt, 0.5 * sm(coastX(z) - 500, coastX(z) - 60, x)); }   // bãi cát ven biển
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
    const far = new THREE.Mesh(new THREE.PlaneGeometry(70000, 70000).rotateX(-Math.PI / 2).translate(W / 2, -6, H / 2), new THREE.MeshLambertMaterial({ color: 0x48603a, depthWrite: false }));
    far.renderOrder = -3; scene.add(far);
    WD.mask = { a: ma, b: mb, n: MS };

    // ---- nước ----
    const wm = waterMat(maskB); HK.on('night', k => wm.uniforms.uNight.value = k);
    { const g = new THREE.PlaneGeometry(W + 600, H + 600); g.rotateX(-Math.PI / 2); g.translate(W / 2, WATER_Y, H / 2); const m = new THREE.Mesh(g, wm); m.renderOrder = -1.2; m.frustumCulled = false; scene.add(m); }
    WD.blockFn((x, z) => inWater(x, z, -25) && !onBridge(x, z));
    WD.blockFn((x, z) => !PLAY(x, z) && !onBridge(x, z));

    // ======================= CẢNH VẬT (ảnh) =======================
    const ADJK = { build: 1.0, prop: 1, tree: 0.93, bamboo: 0.93, bush: 0.85, grass: 0.75, flat: 1 };
    const ITEMS = [];
    // điểm quan trọng (đường, cầu, nơi chốn): nhà và vật cao không được che khuất
    const KEYP = []; { for (const L of ROADS) for (let i = 0; i < L.length - 1; i++) { const n = Math.max(1, Math.ceil(hyp(L[i + 1][0] - L[i][0], L[i + 1][1] - L[i][1]) / 120)); for (let j = 0; j < n; j++) KEYP.push([L[i][0] + (L[i + 1][0] - L[i][0]) * j / n, L[i][1] + (L[i + 1][1] - L[i][1]) * j / n]); }
      for (const v of Object.values(S0)) { if (typeof v[0] === 'number') KEYP.push(v); else for (const p of v) KEYP.push(p); }
      for (const b of BRIDGES) KEYP.push([b.x, b.z]);
      for (const p of [BEN, SPAWN, BENTQ, CAMP, DEN, BINHTHAN, DH, VIL, COC, POST, COAST]) KEYP.push([p.x, p.z]); }
    const hides = (k, x, z, s) => { const e = SP.man[k]; if (!e) return false; const w = e.w * s * 0.36, d = e.h * s * 0.88 / 0.613; return KEYP.some(p => Math.abs(p[0] - x) < w && p[1] < z - 20 && p[1] > z - d); };
    const A = (k, x, z, o) => { o = o || {}; if (!has(k)) return null; const e = SP.man[k];
      if (o.tall && !o.nohide && hides(k, x, z, o.s || 1)) return null;
      const hl = k.startsWith('hl_') || k.startsWith('dc_hl_'), o2 = Object.assign(hl ? { raw: true } : {}, o, { s: (o.s || 1) * (hl ? 1 : ADJK[e.k] || 1) });
      const it = SP.add(k, x, z, o2); if (!it) return null; const d = { key: k, x, z, s: it.s, flip: it.flip, e: it.e, o }; ITEMS.push(d); return d; };
    const FREE = new Map(), cellK = (x, z) => Math.floor(x / 160) + ',' + Math.floor(z / 160);
    const mark = (x, z, r) => { for (let i = Math.floor((x - r) / 160); i <= Math.floor((x + r) / 160); i++) for (let j = Math.floor((z - r) / 160); j <= Math.floor((z + r) / 160); j++) FREE.set(i + ',' + j, 1); };
    const free = (x, z) => !FREE.has(cellK(x, z));
    const KEEP = [[SPAWN.x, SPAWN.z, 420], [BEN.x, BEN.z, 360], [CAMP.x, CAMP.z + 350, 520], [BINHTHAN.x, BINHTHAN.z, 380], [DH.x, DH.z + 250, 480], [POST.x, POST.z + 150, 560], [COAST.x, COAST.z, 380], [ISL.x, ISL.z, 260]];
    for (const [x, z, r] of KEEP) mark(x, z, r);
    for (const b of BRIDGES) { mark(b.x0, b.z0, 160); mark(b.x1, b.z1, 160); }
    const okSpot = (x, z, rd) => PLAY(x, z) && !inWater(x, z, 60) && pathD(x, z) > (rd || 90) && !WD.blocked(x, z) && free(x, z) && !onBridge(x, z, 80);

    { const RP = HK.seeded(6464); for (const f of FIELDS) paddies(A, f, RP); }

    // ---- Đại bản doanh Vạn Kiếp ----
    A('doanh_trai', CAMP.x, CAMP.z - 420, { s: 0.82 });
    A('giang_vo_duong', CAMP.x - 900, CAMP.z - 160, { s: 0.7, flip: true });
    A('lau_no', CAMP.x + 880, CAMP.z - 260, { s: 0.9 });
    A('cot_co', CAMP.x + 420, CAMP.z + 160, { s: 0.9 }); A('cot_co', CAMP.x - 520, CAMP.z + 200, { s: 0.85, flip: true });
    A('trong_cai', CAMP.x + 200, CAMP.z + 60, { s: 0.95 });
    for (const [dx, dz, k] of [[-1100, 360, 'nt_dan1'], [1100, 420, 'nt_dan2'], [-640, 720, 'nt_dan2'], [700, 760, 'nt_dan1'], [-1250, -480, 'nt_dan2'], [1250, -420, 'nt_dan1']]) A(k, CAMP.x + dx, CAMP.z + dz, { s: 0.85, flip: dx > 0 });
    for (let a = 0; a < TAU; a += TAU / 30) { const x = CAMP.x + Math.cos(a) * (CAMP.r + 320), z = CAMP.z + Math.sin(a) * (CAMP.r * 0.72 + 180); if (pathD(x, z) > 130 && !inWater(x, z, 40)) A('rao_coc', x, z, { s: 0.9, flip: Math.cos(a) > 0 }); }
    for (const [dx, dz] of [[-300, 420], [320, 380], [-60, 600], [520, 560], [-560, 560]]) A(pick(['gia_vk', 'bu_nhin', 'cho_co', 'ml_vukhi', 'ml_vukhi2', 'bia_tap']), CAMP.x + dx, CAMP.z + dz, { flip: dx > 0 });
    for (const [dx, dz] of [[-240, 250], [240, 250], [-240, 470], [240, 470]]) A('den_long', CAMP.x + dx, CAMP.z + dz, { s: 0.9, flip: dx > 0 });
    A('gia_chu', CAMP.x - 260, CAMP.z + 760, { s: 1.0 });   // bảng yết hịch
    for (const [dx, dz] of [[-1500, 100], [1550, 200], [-300, -1200], [500, -1250]]) A(pick(['da', 'gao', 'hoe']), CAMP.x + dx, CAMP.z + dz, { s: 1.0, flip: dx > 0 });
    mark(CAMP.x, CAMP.z + 200, 700);

    // ---- đồi Kiếp Bạc: đền trên đồi, cây gạo cổ, thông ----
    A('hl_den2', DEN.x, DEN.z, { s: 0.8 });
    A('cong_tam_quan', DEN.x - 60, DEN.z + 700, { s: 0.55 });
    A('gao', DEN.x - 600, DEN.z + 250, { s: 1.1 }); A('da', DEN.x + 620, DEN.z + 300, { s: 1.0, flip: true });
    for (const [dx, dz] of [[-380, 520], [320, 540]]) A('den_da', DEN.x + dx, DEN.z + dz, { flip: dx > 0 });
    A('hl_bia', DEN.x + 420, DEN.z + 560, {});
    mark(DEN.x, DEN.z + 500, 360);

    // ---- Bến Thủy Quân: lán đóng thuyền, thuyền neo ----
    for (const [dx, dz, k, f] of [[-120, -260, 'leu_go', 0], [380, -160, 'mai_tranh', 1], [520, 280, 'leu_tranh', 1]]) A(k, BENTQ.x + dx, BENTQ.z + dz, { s: 0.85, flip: !!f });
    for (const [dx, dz] of [[-300, 200], [100, 360], [600, 40]]) A(pick(['coc_go', 'thung_chai', 'luoi_ca', 'gian_bau', 'dong_rom']), BENTQ.x + dx, BENTQ.z + dz, { flip: R() < 0.5 });
    // ---- Bến Lục Đầu (tới từ Thăng Long) ----
    A('cong_ben', BEN.x + 180, BEN.z - 150, { s: 2.0 });
    for (const [dx, dz, k] of [[-420, 220, 'mai_tranh'], [460, 360, 'leu_tranh']]) A(k, BEN.x + dx, BEN.z + dz, { s: 0.85, flip: dx > 0 });
    A('cho_chum', BEN.x + 520, BEN.z + 120, {}); A('chum_nuoc', BEN.x - 200, BEN.z + 380, {});
    // ---- Bến Bình Than: bến hội quân, cờ quạt ----
    for (const [dx, dz, k] of [[-520, 260, 'nt_dan1'], [480, 300, 'nt_dan2'], [900, 120, 'nt_thapcanh']]) A(k, BINHTHAN.x + dx, BINHTHAN.z + dz, { s: 0.82, flip: dx > 0 });
    A('cot_co', BINHTHAN.x - 160, BINHTHAN.z + 160, { s: 0.85 });
    for (const [dx, dz] of [[-300, 520], [300, 560], [700, 520]]) A(pick(['cho_co', 'gia_vk', 'den_long']), BINHTHAN.x + dx, BINHTHAN.z + dz, { flip: dx > 0 });
    // ---- Sân đình Vạn Kiếp ----
    A('dinh_lang', DH.x, DH.z - 380, { s: 0.85 });
    A('trong_cai', DH.x + 420, DH.z + 120, { s: 0.9 });
    for (const sx of [-1, 1]) { for (let k = 0; k < 3; k++) A('den_long', DH.x + sx * 520, DH.z + 120 + k * 240, { s: 0.9, flip: sx > 0 }); A('den_da', DH.x + sx * 260, DH.z + 60, { flip: sx > 0 }); }
    for (const [dx, dz] of [[-900, 300], [920, 260], [-700, -900], [760, -900]]) A(pick(['da', 'hoe', 'gao']), DH.x + dx, DH.z + dz, { s: 1.0, flip: dx > 0 });
    for (let z = DH.z + 40; z <= DH.z + 860; z += 120) A('lat_da', DH.x, z, { s: 0.95 });
    mark(DH.x, DH.z + 300, 560);
    // ---- Bến Cọc: lán vạt cọc, lò rèn bịt sắt, đống cọc ----
    for (const [dx, dz, k, f] of [[-300, -200, 'leu_go', 0], [320, -160, 'mai_tranh', 1]]) A(k, COC.x + dx, COC.z + dz, { s: 0.85, flip: !!f });
    for (const [dx, dz, k] of [[-80, 240, 'bep_lua'], [260, 260, 'coc_go'], [-420, 160, 'coc_go'], [120, 420, 'xe_day']]) A(k, COC.x + dx, COC.z + dz, { flip: dx > 0 });
    // ---- Đài Chỉ Huy ----
    A('nt_thapcanh', POST.x + 140, POST.z - 260, { s: 1.0 });
    A('trong_cai', POST.x - 240, POST.z - 40, { s: 0.95 }); A('cot_co', POST.x + 380, POST.z + 60, { s: 0.85 });
    // ---- Trại thủy binh ven biển (Vân Đồn) ----
    for (const [dx, dz, k] of [[-520, -260, 'nt_dan1'], [380, -320, 'nt_dan2'], [-200, 300, 'nt_thapcanh'], [620, 220, 'leu_tranh']]) A(k, COAST.x + dx, COAST.z + dz, { s: 0.82, flip: dx > 0 });
    for (let a = 0; a < TAU; a += TAU / 18) { const x = COAST.x + Math.cos(a) * 820, z = COAST.z + Math.sin(a) * 600; if (pathD(x, z) > 120 && okSpot(x, z, 0)) A('rao_coc', x, z, { s: 0.85, flip: Math.cos(a) > 0 }); }
    A('cot_co', COAST.x + 120, COAST.z + 60, { s: 0.85 });
    // ---- Hòn Đá Đen: ổ Hắc Vân ----
    for (const [dx, dz, k, s] of [[-280, -260, 'hl_da6', 0.9], [300, -300, 'hl_da4', 0.9], [-420, 80, 'hl_da3', 0.8], [380, 120, 'hl_da5', 0.8], [0, -420, 'hl_nui3', 0.6]]) A(k, ISL.x + dx, ISL.z + dz, { s, flip: dx > 0 });
    A('leu_go', ISL.x - 60, ISL.z - 120, { s: 0.75 }); A('bep_lua', ISL.x + 120, ISL.z + 120, {});

    // ---- thuyền neo ven sông (ảnh) ----
    for (const [x, z, k, f] of [[BENTQ.x - 380, BENTQ.z + 40, 'dt_mui0', 0], [BEN.x - 320, BEN.z - 260, 'dt_nan1', 1], [BINHTHAN.x - 760, BINHTHAN.z - 380, 'thuyen_mai', 1], [BINHTHAN.x + 620, BINHTHAN.z - 260, 'dt_mui1', 0], [COC.x + 300, mainZ(COC.x + 300) + 300, 'dt_nan0', 0], [COAST.x + 520, COAST.z + 520, 'thuyen_chai', 1]])
      if (inWater(x, z, -30)) A(k, x, z, { s: 0.9, flip: !!f, block: false, refl: true });

    // ---- rừng thông Côn Sơn ----
    const PINE = ['dt_sam1', 'dt_sam2', 'dt_sam3', 'v2_tung0', 'v2_tung1', 'v2_cay2'].filter(has);
    { let n = 0; for (let t = 0; t < 4000 && n < (low ? 50 : 90); t++) { const a = sr(0, TAU), d = Math.sqrt(R()) * CONSON.r, x = CONSON.x + Math.cos(a) * d, z = CONSON.z + Math.sin(a) * d * 0.8; if (!okSpot(x, z, 130)) continue; A(R() < 0.8 ? pick(PINE) : pick(['hl_da1', 'hl_da2', 'hl_reu0', 'bui1']), x, z, { s: sr(0.85, 1.15), flip: R() < 0.5 }); mark(x, z, 110); n++; } }
    // ---- rừng tre ----
    const TRE = ['tre1', 'tre3', 'tre4', 'tre5', 'v2_tre0'].filter(has);
    { let n = 0; for (let t = 0; t < 4000 && n < (low ? 50 : 100); t++) { const x = BAMBOO.x + sr(-BAMBOO.rx, BAMBOO.rx), z = BAMBOO.z + sr(-BAMBOO.rz, BAMBOO.rz); if (!inBamboo(x, z) || !okSpot(x, z, 120)) continue; A(pick(TRE), x, z, { s: sr(0.9, 1.2), flip: R() < 0.5 }); mark(x, z, 100); n++; } }
    // ---- lau sậy hai bờ hạ lưu (phục binh), lau ven sông ----
    const LAU = ['dt_lauy0', 'dt_lauy1', 'dt_lauy2', 'dt_lauy3', 'dt_lauv0', 'dt_lauv1', 'lau1', 'lau2', 'v2_lau0', 'v2_lau1'].filter(has);
    { let n = 0; for (let t = 0; t < 9000 && n < (low ? 160 : 320); t++) { const x = sr(800, 15200), z = sr(800, 15200), d = waterD(x, z); const lower = x > 9800 && x < 14600; if (d < 10 || d > (lower ? 380 : 170) || !PLAY(x, z) || pathD(x, z) < 70 || onBridge(x, z, 120) || !free(x, z)) continue; if (!lower && R() < 0.5) continue; A(pick(LAU), x, z, { block: false, s: sr(0.85, 1.2), flip: R() < 0.5 }); n++; } }
    // ---- cây cối khắp nơi ----
    const TREES = ['xanh1', 'xanh2', 'xanh3', 'bang', 'hoe', 'caynho', 'lieu', 'v2_cay0', 'v2_cay1', 'v2_cay2', 'sw_cayto', 'ml_du', 'ml_banglang'].filter(has);
    { let n = 0; for (let t = 0; t < 9000 && n < (low ? 120 : 210); t++) { const x = sr(700, 15300), z = sr(700, 15300); if (!okSpot(x, z, 150) || inField(x, z, 120) || hyp(x - CAMP.x, z - CAMP.z) < CAMP.r + 300 || hyp(x - DH.x, z - DH.z) < 900 || inBamboo(x, z) || hyp(x - CONSON.x, z - CONSON.z) < CONSON.r || x > coastX(z) - 500) continue;
      const edge = x < 1400 || x > 14200 || z < 1400 || z > 14600; if (!edge && R() < 0.5) continue; A(pick(TREES), x, z, { s: sr(0.85, 1.12), flip: R() < 0.5 }); mark(x, z, 120); n++; } }
    // ---- dừa, phi lao ven biển ----
    { let n = 0; for (let t = 0; t < 3000 && n < (low ? 20 : 40); t++) { const z = sr(5000, 15200), x = coastX(z) - sr(200, 800); if (!okSpot(x, z, 100)) continue; A(pick(['dua1', 'dua2', 'sw_cau', 'xanh3'].filter(has)), x, z, { s: sr(0.9, 1.15), flip: R() < 0.5 }); mark(x, z, 120); n++; } }
    const BUSH = ['bui1', 'bui2', 'bui3', 'bui4', 'v2_bui0', 'v2_bui1', 'v2_bui2', 'v2_bv0', 'v2_bv2'].filter(has);
    const GRASS = ['co1', 'co2', 'co3', 'co4', 'v2_co0', 'v2_co1', 'v2_co2', 'sw_duongxi', 'hoacuc', 'hoatrang', 'ml_duongxi1', 'ml_covang', 'v2_hoa0', 'v2_hoa1'].filter(has);
    { let n = 0; for (let t = 0; t < 14000 && n < (low ? 200 : 380); t++) { const x = sr(700, 15300), z = sr(700, 15300); if (!okSpot(x, z, 60) || inField(x, z, 20)) continue; A(R() < 0.25 ? pick(BUSH) : pick(GRASS), x, z, { block: false, s: sr(0.85, 1.15), flip: R() < 0.5 }); n++; } }
    const D = (k, x, z, s) => A(k, x, z, { block: false, s: s || sr(0.8, 1.2), flip: R() < 0.5 });
    for (const [ax0, az0, bx, bz] of segs) { const L = hyp(bx - ax0, bz - az0); if (L < 1) continue; const nx = -(bz - az0) / L, nz = (bx - ax0) / L;
      for (let t = 0; t < L; t += sr(520, 900)) { const sd = R() < 0.5 ? -1 : 1, off = sr(90, 140), x = ax0 + (bx - ax0) * t / L + nx * off * sd, z = az0 + (bz - az0) * t / L + nz * off * sd; if (PLAY(x, z) && !inWater(x, z, 40) && !inField(x, z, 20) && !onBridge(x, z, 100)) D(pick(['dc_ven', 'dc_soi2', 'dc_dasoi', 'dc_comanh', 'dc_co'].filter(has)), x, z); } }
    { const DG = ['dc_co', 'dc_coluc', 'dc_thamco', 'dc_coxanh', 'dc_cothua', 'dc_comanh', 'dc_colow', 'dc_v2_cb0', 'dc_v2_cb1', 'dc_v2_gx0'].filter(has); let n = 0;
      for (let t = 0; t < 6000 && n < (low ? 70 : 130); t++) { const x = sr(700, 15300), z = sr(700, 15300); if (!PLAY(x, z) || inWater(x, z, 40) || inField(x, z, 20) || pathD(x, z) < 200) continue; D(pick(DG), x, z); n++; } }
    // sen, súng ở các vũng nước ven sông Thái Bình
    for (let t = 0, n = 0; t < 900 && n < 20; t++) { const z = sr(9500, 15000), x = 4900 + sr(-200, 600) + (z - 9000) * 0.12, d = waterD(x, z); if (d > -60 || d < -150) continue; A(pick(['sen', 'sung', 'dt_sen1', 'dt_sen2', 'dt_sen3'].filter(has)), x, z, { block: false, s: sr(0.9, 1.1) }); n++; }

    // ======================= 3D: CẦU, BÃI CỌC, THUYỀN =======================
    BRIDGE_OBJ.length = 0;
    BRIDGES.forEach((b, i) => { const g = makeBridge(b, i === 1); scene.add(g); BRIDGE_OBJ.push(g); });
    const m4 = new THREE.Matrix4(), qq = new THREE.Quaternion(), sv = new THREE.Vector3(), pv = new THREE.Vector3(), eu = new THREE.Euler();
    {
      const parts = []; const sh = new THREE.CylinderGeometry(7.5, 9.5, 130, 7, 1); sh.translate(0, 65, 0); parts.push({ g: sh, c: (x, y) => y > 112 ? [0.5, 0.38, 0.25] : [0.42, 0.31, 0.2] });
      const tp = new THREE.ConeGeometry(7.8, 26, 7); tp.translate(0, 143, 0); parts.push({ g: tp, c: [0.2, 0.2, 0.22] });
      const geo = mergeGeo(parts), pos = [];
      for (let x = STK_X0; x <= STK_X1; x += sr(150, 210)) {
        const zc = mainZ(x), hw = HW.main(x, zc) - 60;
        for (let z = zc - hw; z < zc + hw; z += sr(58, 88)) { if (HK.noise(x / 260 + 7, z / 180) < -0.42) continue; const jx = x + sr(-26, 26), jz = z + sr(-14, 14); if (waterD(jx, jz) > -30) continue; pos.push([jx, jz]); if (R() < 0.35) pos.push([jx + sr(14, 30), jz + sr(-10, 10)]); }
      }
      const im = new THREE.InstancedMesh(geo, clipMat('coc'), pos.length);
      pos.forEach(([x, z], i) => { const lean = sr(0.18, 0.42), dir = Math.PI + sr(-0.7, 0.7); eu.set(Math.sin(dir) * lean, sr(0, TAU), -Math.cos(dir) * lean * 0.9); qq.setFromEuler(eu); const s = sr(0.85, 1.12); m4.compose(pv.set(x, -50 * s, z), qq, sv.set(s, s * sr(0.9, 1.06), s)); im.setMatrixAt(i, m4); });
      im.frustumCulled = false; const g = new THREE.Group(); g.add(im); g.visible = false; scene.add(g); STK = { g, n: pos.length, pos, y: -STAKE_TOP };
    }
    // thuyền chiến của ta neo ở Bến Bình Than và Bến Thủy Quân (cờ đỏ)
    BOATS = [];
    for (const [x, z, big, rot] of [[BINHTHAN.x - 300, BINHTHAN.z - 420, 1, 0.65], [BINHTHAN.x + 320, BINHTHAN.z - 360, 0, 0.62], [BENTQ.x - 420, BENTQ.z + 380, 0, 2.2], [J.x + 520, J.z - 120, 0, 1.0], [COAST.x + 880, COAST.z - 200, 1, 1.6]]) {
      if (!inWater(x, z, -60)) continue;
      const s = big ? makeShip(380, 104, 56, { flag: 0xb0281a, sc0: '#a8442a', sc1: '#e0c890', masts: [[0.18, 3.0], [-0.1, 2.4]] }) : makeCanoe({ L: 200, B: 46, D: 20, flag: 0xb0281a, rowers: 2 });
      s.position.set(x, WATER_Y + s.userData.D * 0.5, z); s.rotation.y = rot; scene.add(s); BOATS.push(s);
    }
    FLEET = makeFleet(scene);

    // ---- bóng soi dưới nước ----
    SP.refl = low ? null : { y: WATER_Y, glsl: KIT.WATER_GL, uniforms: { tWM: { value: maskB }, uWS: { value: 1 / W } }, near: (x, z) => inWater(x, z, 230) };

    // gợn ven bờ, ánh nước, cá, hải âu, bướm (bộ Võ Lâm 2)
    if (ASP) {
      let nG = 0, nL = 0, nC = 0;
      for (let z = 400; z < H - 400; z += 160) for (let x = 400; x < W - 400; x += 160) {
        const jx = x + sr(-50, 50), jz = z + sr(-50, 50), d = waterD(jx, jz); if (d > -50 || d < -1500) continue;
        if (d > -140 && R() < (low ? 0.06 : 0.11) && nG < 160) { let nx = 0, nz = 0; for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; if (waterD(jx + Math.cos(a) * 120, jz + Math.sin(a) * 120) > 0) { nx += Math.cos(a); nz += Math.sin(a); } } const L = hyp(nx, nz); if (L > 0.5) { ASP.add(R() < 0.5 ? 'a_gon0' : 'a_gon1', jx, jz, { s: sr(0.9, 1.2), op: 0.75, rot: Math.atan2(nz, nx) }); nG++; } }
        const r = R();
        if (d < -200 && r < 0.025 && nL < 90) { ASP.add(R() < 0.5 ? 'a_lan0' : 'a_lan1', jx, jz, { s: sr(0.9, 1.3), op: 0.8, flip: R() < 0.5 }); nL++; }
        else if (d < -260 && r < 0.04 && nC < 18) { ASP.add('a_ca', jx, jz, { s: sr(0.8, 1.0), op: 0.7, flip: R() < 0.5 }); nC++; }
      }
      for (let i = 0; i < 6; i++) ASP.add('a_buom', DH.x + sr(-900, 900), DH.z + sr(-300, 900), { s: sr(0.8, 1.0) });
      for (const [x, z] of [[CAMP.x - 160, CAMP.z + 620], [COAST.x - 60, COAST.z + 120], [COC.x - 80, COC.z + 240], [ISL.x + 120, ISL.z + 120], [BINHTHAN.x + 200, BINHTHAN.z + 420]]) ASP.add('a_lua', x, z, { s: 1.0 });
      ASP.build(scene, low);
      WD.asp = { nG, nL, nC };
    }

    // ---- người làm việc (ảnh nhiều khung) ----
    const spot = (x, z, rad) => { for (let t = 0; t < 40; t++) { const a = R() * TAU, d = t ? R() * rad : 0, px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d; if (okSpot(px, pz, 60)) return [px, pz]; } return null; };
    const KD = 1.4;   // tờ ảnh động của Dạ Trạch nhận toạ độ đv thiết kế (× 1.4)
    { let n = 0; for (let t = 0; t < 4000 && n < 4; t++) { const x = sr(4600, 6000), z = sr(9000, 14800), d = waterD(x, z); if (d > -55 || d < -150 || pathD(x, z) < 220) continue; KIT.bill(scene, 'buffalo', x / KD, z / KD); n++; } }
    { const p = spot(BEN.x - 120, BEN.z - 60, 80); if (p) KIT.bill(scene, 'washer', p[0] / KD, p[1] / KD); }
    { const p = spot(CAMP.x - 520, CAMP.z + 640, 80); if (p) KIT.bill(scene, 'cook', p[0] / KD, p[1] / KD); }
    { const p = spot(VIL.x + 160, VIL.z + 220, 120); if (p) KIT.bill(scene, 'pounder', p[0] / KD, p[1] / KD); }

    // ======================= VÙNG QUÁI =======================
    const S = () => HK.game && HK.game.dbg ? HK.game.dbg.save() : null;
    const qAt = (id, st) => { const s = S(); if (!s || !s.q) return false; const i = HK.QUESTS.findIndex(q => q.id === id); return i >= 0 && s.q.i === i && (!st || s.q.st === st); };
    const circ = (P, r) => (x, z) => hyp(x - P.x, (z - P.z) * 1.25) < r;
    const BTK = { x: BINHTHAN.x + 1100, z: BINHTHAN.z + 900 }, BTQ = { x: 6550, z: 3350 }, BCOC = { x: 12400, z: mainZ(12400) + HW.main(12400, 8600) + 340 }, SHIP = { x: 11700, z: mainZ(11700) + HW.main(11700, 8600) + 260 };
    const REG = [
      { id: 'binhthan', name: 'Bãi Sông Bình Than', test: (x, z) => circ(BTK, 700)(x, z) && pathD(x, z) > 50 && !inWater(x, z, 40), circle: [BTK.x, BTK.z, 600], count: 12, mobs: [['hvthamtu', 6]], lv: [56, 58] },
      { id: 'duongbac', name: 'Đường Bắc', test: (x, z) => circ(NORTH, NORTH.r)(x, z) && pathD(x, z) > 40 && !inWater(x, z, 40), circle: [NORTH.x, NORTH.z, NORTH.r * 0.85], count: 14, mobs: [['kybinh', 6], ['hvthamtu', 2]], lv: [58, 60] },
      { id: 'baithuyen', name: 'Bãi Thuyền Lục Đầu', test: (x, z) => circ(BTQ, 650)(x, z) && !inWater(x, z, 40), circle: [BTQ.x, BTQ.z, 520], count: 12, mobs: [['hvthuydo', 6]], lv: [59, 61] },
      { id: 'bobien', name: 'Bờ Biển Vân Đồn', test: (x, z) => { const c = coastX(z); return x > c - 900 && x < c - 80 && z > 9900 && z < 12000 && !inWater(x, z, 30); }, circle: [coastX(10900) - 450, 10900, 700], count: 14, mobs: [['cuopluong', 7]], lv: [61, 63] },
      { id: 'conson', name: 'Rừng Thông Côn Sơn', test: (x, z) => hyp(x - CONSON.x, (z - CONSON.z) * 1.2) < CONSON.r && pathD(x, z) > 60, circle: [CONSON.x, CONSON.z, CONSON.r * 0.8], count: 12, mobs: [['hoconson', 4], ['soithong', 4]], lv: [57, 60] },
      { id: 'rungtre', name: 'Rừng Tre', test: (x, z) => inBamboo(x, z) && pathD(x, z) > 60, circle: [BAMBOO.x, BAMBOO.z, BAMBOO.rx * 0.8], count: 12, mobs: [['soithong', 5]], lv: [56, 58] },
      { id: 'hondao', name: 'Hòn Đá Đen', test: (x, z) => islD(x, z) < -60, circle: [ISL.x, ISL.z, ISL.r * 0.6], count: 1, mobs: [['hvhoatieu8', 1]], lv: [64, 64], active: () => qAt('q94', 'go') },
      { id: 'bococ', name: 'Bờ Bãi Cọc', test: (x, z) => hyp(x - BCOC.x, (z - BCOC.z) * 1.3) < 650 && !inWater(x, z, 40), circle: [BCOC.x, BCOC.z, 520], count: 10, mobs: [['hvtusi8', 1]], lv: [63, 64], active: () => qAt('q96', 'go') },
      { id: 'thuyenmac', name: 'Bờ Sông Trước Thuyền Mắc Cọc', test: (x, z) => hyp(x - SHIP.x, (z - SHIP.z) * 1.3) < 420 && !inWater(x, z, 40), circle: [SHIP.x, SHIP.z, 320], count: 1, mobs: [['dodocgiac', 1]], lv: [66, 66], active: () => qAt('q97', 'go') }
    ];
    WD.regions = REG.map(r => Object.assign({}, r));

    // ======================= NGƯỜI =======================
    WD.npcs = [
      { id: 'laidovk', name: 'Ông Lái Đò Lục Đầu', x: BEN.x - 240, z: BEN.z + 120, face: 0.5, body: 'glb/onglai~h40', q: 1 },
      { id: 'thuyenvetl', name: 'Thuyền Về Thăng Long', x: BEN.x + 360, z: BEN.z + 20, face: -0.6, body: 'glb/onglai~h300',
        travel: { map: 'thanglong', entry: 'ben', ask: 'Ngược sông Đuống về Thăng Long?', sub: 'Thuyền ngược dòng sông Đuống về bến Đông Bộ Đầu.', yes: 'Lên thuyền',
          lines: [['Thuyền Về Thăng Long', 'Ngược sông Đuống nửa ngày là tới kinh thành.']] } },
      { id: 'trantuong', name: 'Trần Tướng Quân', x: CAMP.x - 60, z: CAMP.z + 360, face: 0, body: 'glb/tuongngua~h20', q: 1 },
      { id: 'linhthich', name: 'Lính Thích Chữ', x: CAMP.x + 560, z: CAMP.z + 520, face: -0.5, body: 'glb/vebinh~h200', q: 1 },
      { id: 'hoaivan', name: 'Hoài Văn Hầu', x: BINHTHAN.x + 120, z: BINHTHAN.z + 260, face: 0.2, body: 'glb/vosinh~h20', q: 1 },
      { id: 'bolao', name: 'Bô Lão Dự Hội Diên Hồng', x: DH.x - 80, z: DH.z + 300, face: 0, body: 'glb/cugia~h40', q: 1 },
      { id: 'diensuy', name: 'Phạm Điện Súy', x: NORTH.x + 720, z: NORTH.z + 1150, face: 0.4, body: 'glb/lactuong~h200', q: 1 },
      { id: 'lanongvk', name: 'Lão Nông Vạn Kiếp', x: VIL.x - 260, z: VIL.z + 360, face: 0.4, body: 'glb/laonong~h120', q: 1 },
      { id: 'thuytuong', name: 'Thủy Tướng Lục Đầu', x: BENTQ.x + 260, z: BENTQ.z + 260, face: -0.4, body: 'glb/onglai~h200', q: 1 },
      { id: 'nhanhue', name: 'Nhân Huệ Vương', x: COAST.x - 140, z: COAST.z + 340, face: -0.3, body: 'glb/tuongngua~h200', q: 1 },
      { id: 'thorencoc', name: 'Thợ Rèn Bến Cọc', x: COC.x + 60, z: COC.z + 420, face: 0.3, body: 'glb/thoren~h120' },
      { id: 'trantuong2', name: 'Trần Tướng Quân', x: POST.x - 60, z: POST.z + 280, face: -0.2, body: 'glb/tuongngua~h20', q: 1 },
      { id: 'cothieu', name: 'Cô Thêu Cờ', x: BINHTHAN.x - 360, z: BINHTHAN.z + 560, face: 0.5, body: 'glb/gaisen~h40' },
      { id: 'bacomnam', name: 'Bà Hàng Cơm Nắm', x: SPAWN.x + 360, z: SPAWN.z + 220, face: -0.4, body: 'glb/banuoc~h40' },
      { id: 'thosan', name: 'Thợ Săn Côn Sơn', x: CONSON.x - 1200, z: CONSON.z + 900, face: 0.5, body: 'glb/xathu~h200' },
      { id: 'thaythuoc8', name: 'Thầy Thuốc Quân Doanh', x: CAMP.x - 820, z: CAMP.z + 660, face: 0.4, body: 'glb/thaycung~h40' }
    ];
    WD.folk = [
      { body: 'glb/vebinh~h20', x: CAMP.x - 240, z: CAMP.z + 520, face: 0.2 }, { body: 'glb/vebinh~h20', x: CAMP.x + 240, z: CAMP.z + 520, face: -0.2 },
      { body: 'glb/xathu~h200', x: CAMP.x - 600, z: CAMP.z + 420, face: 0.3 }, { body: 'glb/vosinh~h20', x: CAMP.x + 700, z: CAMP.z + 300, face: -0.5 },
      { body: 'glb/nubinh~h200', x: CAMP.x + 260, z: CAMP.z + 760, face: -0.1 }, { body: 'glb/linhgac~h200', x: BB.x1 + 140, z: BB.z1 - 80, face: 0.6 },
      { body: 'glb/cugia~h120', x: DH.x - 420, z: DH.z + 520, face: 0.2 }, { body: 'glb/cugia~h200', x: DH.x + 300, z: DH.z + 560, face: -0.3 }, { body: 'glb/laonong~h40', x: DH.x - 160, z: DH.z + 680, face: 0 },
      { body: 'glb/cugia~h40', x: DH.x + 520, z: DH.z + 400, face: -0.6 }, { body: 'glb/laonong~h200', x: DH.x - 600, z: DH.z + 300, face: 0.6 },
      { body: 'glb/onglai~h170', x: BENTQ.x - 100, z: BENTQ.z + 420, face: 0.6 }, { body: 'glb/onglai', x: BENTQ.x + 480, z: BENTQ.z - 40, face: -0.8 },
      { body: 'glb/vosinh~h200', x: BINHTHAN.x + 600, z: BINHTHAN.z + 480, face: -0.4 }, { body: 'glb/xathu~h20', x: POST.x + 300, z: POST.z + 220, face: -0.6 },
      { body: 'glb/nongphu~h120', x: FIELDS[0].x1 - 200, z: FIELDS[0].z0 - 120, face: 0.3 }, { body: 'glb/gainon~h200', x: VIL.x - 200, z: VIL.z + 200, face: 0.6 },
      { body: 'glb/ganhhang~h40', x: SPAWN.x + 600, z: SPAWN.z + 400, face: -0.7 }, { body: 'glb/vebinh~h200', x: COAST.x + 260, z: COAST.z + 180, face: -0.4 }
    ];
    WD.objs = [
      { id: 'bahich', name: 'Bảng Yết Hịch', x: CAMP.x - 260, z: CAMP.z + 820, h: 240 },
      { id: 'hamthoc', name: 'Hầm Thóc Xóm Vạn Kiếp', x: VIL.x + 420, z: VIL.z + 520, h: 120 },
      { id: 'dauco', name: 'Dấu Cọc Năm Xưa', x: COC.x + 820, z: mainZ(COC.x + 820) + HW.main(COC.x + 820, 8500) + 110, h: 120 },
      { id: 'trongtran', name: 'Trống Trận Đài Chỉ Huy', x: POST.x - 240, z: POST.z + 20, h: 200 },
      { id: 'dentho', name: 'Án Thờ Đền Kiếp Bạc', x: DEN.x, z: DEN.z + 360, h: 160 }
    ];
    // dời nhẹ NPC / vật chạm ra chỗ trống (kiến trúc không mờ: không được đứng khuất sau mái nhà, cổng, hay đứng lên mặt tường)
    { const NUDGE = { trantuong: [80, 0], linhthich: [-100, 67], nhanhue: [113, 113], thaythuoc8: [-22, 33], dentho: [185, 77] };
      for (const n of WD.npcs.concat(WD.objs)) { const d = NUDGE[n.id]; if (d) { n.x += d[0]; n.z += d[1]; } } }
    // ======================= LẤP CHỖ TRỐNG: XÓM NHÀ, VƯỜN RAU, VƯỜN CÂY, LÙM TRE =======================
    { const RF = HK.seeded(8128), rf = (a, b) => a + RF() * (b - a), pf = L => { L = L.filter(has); return L[(RF() * L.length) | 0]; };
      const Sc = 520, n = Math.ceil(W / Sc), occ = new Uint16Array(n * n);
      for (const it of SP.items) { if (!it.e || it.e.k === 'grass' || it.e.k === 'flat') continue; const i = Math.floor(it.x / Sc), j = Math.floor(it.z / Sc); if (i >= 0 && j >= 0 && i < n && j < n) occ[j * n + i]++; }
      const PLACES = [BEN, SPAWN, BENTQ, CAMP, DEN, BINHTHAN, DH, COC, POST, COAST, ISL];
      const NP = WD.npcs.concat(WD.objs); for (const p of NP) KEYP.push([p.x, p.z]);
      for (const r of REG) KEYP.push([r.circle[0], r.circle[1]]);
      const farPl = (x, z, d) => PLACES.every(p => hyp(p.x - x, p.z - z) > d) && NP.every(p => hyp(p.x - x, p.z - z) > 360) && REG.every(r => hyp(r.circle[0] - x, r.circle[1] - z) > r.circle[2] + 150);
      const HOUSE = ['mai_tranh', 'leu_tranh', 'nha_tu_nho', 'nha_san', 'nha_chu_L', 'nha_tu', 'kho_lua', 'mai_tranh', 'leu_tranh'];
      const FRUIT = ['chuoi1', 'chuoi2', 'sw_chuoi', 'sw_chuoi2', 'dua1', 'dua2', 'sw_cau', 'caynho', 'xanh3', 'sw_cay4'];
      const BIGT = ['xanh1', 'xanh2', 'gao', 'da', 'hoe', 'sw_cayto', 'lieu', 'bang'];
      const BAMB = ['tre1', 'tre3', 'tre4', 'tre5'], BUSH2 = ['bui1', 'hoagiay', 'bui_hoatrang', 'bui3', 'sw_duongxi', 'co1'];
      const tree = (k, x, z, rd) => { if (!k || !okSpot(x, z, rd || 130)) return false; if (!A(k, x, z, { flip: RF() < 0.5, s: rf(0.85, 1.1) })) return false; mark(x, z, 120); return true; };
      const garden = (x, z) => {
        if (!okSpot(x, z, 220) || inField(x, z, 160)) return false;
        A('dc_dat', x, z, { block: false, s: rf(1.0, 1.2) }); const L = RF() < 0.6 ? ['cai'] : ['cai', 'cai', 'ngo'];
        for (let r = -2; r <= 2; r++) for (let c = -3; c <= 3; c++) { const px = x + c * 58 + r * 18, pz = z + r * 66; if (hyp((px - x) / 1.15, pz - z) > 175) continue; A(pf(L), px + rf(-10, 10), pz + rf(-10, 10), { block: false, s: rf(0.95, 1.15), flip: RF() < 0.5 }); }
        for (let c = -2; c <= 2; c++) A(pf(['rao_tre', 'rao_tre', 'rao_go']), x + c * 100, z + 220 - Math.abs(c) * 14, { block: false, s: 0.85, flip: c < 0 });
        mark(x, z, 250); return true;
      };
      const hamlet = (x, z) => {
        const hk = pf(HOUSE); if (!hk || !okSpot(x, z, 330) || inField(x, z, 260) || hides(hk, x, z, 1)) return false;
        if (!A(hk, x, z, { flip: RF() < 0.5 })) return false; mark(x, z, 380);
        const sd = RF() < 0.5 ? -1 : 1; garden(x + sd * rf(400, 480), z + rf(140, 260));
        for (const k of [pf(['gieng_co', 'chum_nuoc', 'dong_rom', 'day_phoi', 'gian_bau', 'chong_rom']), pf(['chum_nuoc', 'dong_rom', 'xe_day', 'hl_rom0', 'hl_rom1'])]) { const dx = -sd * rf(120, 320), dz = rf(200, 300); if (okSpot(x + dx, z + dz, 110)) { A(k, x + dx, z + dz, { block: false, flip: RF() < 0.5 }); mark(x + dx, z + dz, 90); } }
        for (let i = 0; i < 5; i++) { const a = rf(Math.PI * 0.95, Math.PI * 2.05), d = rf(340, 560); tree(pf(i === 0 ? BAMB : i < 3 ? FRUIT : BIGT), x + Math.cos(a) * d, z + Math.sin(a) * d * 0.8); }
        for (let i = 0; i < 3; i++) { const bx = x + rf(-420, 420), bz = z + rf(180, 380); if (okSpot(bx, bz, 90)) A(pf(BUSH2), bx, bz, { block: false, flip: RF() < 0.5 }); }
        return true;
      };
      const orchard = (x, z) => { const L = [pf(FRUIT), pf(FRUIT)]; let k = 0; for (let r = -1; r <= 1; r++) for (let c = -1; c <= 1; c++) if (RF() < 0.85 && tree(L[(r + c + 2) % 2], x + c * 240 + r * 70, z + r * 210 + rf(-20, 20), 120)) k++; return k > 0; };
      const grove = (x, z) => { let k = 0; const big = RF() < 0.5; for (let i = 0; i < 6; i++) { const a = rf(0, TAU), d = i ? rf(150, 380) : 0; if (tree(pf(i === 0 && big ? BIGT : RF() < 0.4 ? BAMB : RF() < 0.5 ? BIGT : FRUIT), x + Math.cos(a) * d, z + Math.sin(a) * d * 0.8, 120)) k++; } for (let i = 0; i < 4; i++) { const bx = x + rf(-380, 380), bz = z + rf(-260, 300); if (okSpot(bx, bz, 80)) A(pf(BUSH2), bx, bz, { block: false, flip: RF() < 0.5 }); } return k > 0; };
      // xóm Vạn Kiếp: nhà quây quanh giếng làng
      { let g = 0; for (let t = 0; t < 120 && g < 9; t++) { const a = rf(0, TAU), d = rf(250, VIL.r), x = VIL.x + Math.cos(a) * d, z = VIL.z + Math.sin(a) * d * 0.8; if (NP.some(p => hyp(p.x - x, p.z - z) < 380)) continue; if (hamlet(x, z)) g++; } A('gieng_co', VIL.x + 40, VIL.z + 60, {}); A('da', VIL.x - 380, VIL.z - 380, { s: 1.05 }); }
      const cells = []; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { let sN = 0; for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { const a = i + di, b = j + dj; if (a >= 0 && b >= 0 && a < n && b < n) sN += occ[b * n + a]; } if (occ[j * n + i] <= 1 && sN <= 7) cells.push([i, j]); }
      for (let i = cells.length - 1; i > 0; i--) { const j = (RF() * (i + 1)) | 0; [cells[i], cells[j]] = [cells[j], cells[i]]; }
      let nh = 0, nf = 0; const MAXH = low ? 20 : 42, MAXF = low ? 70 : 150;
      for (const [i, j] of cells) { if (nf >= MAXF) break; const x = (i + rf(0.3, 0.7)) * Sc, z = (j + rf(0.3, 0.7)) * Sc;
        if (!PLAY(x, z) || inWater(x, z, 170) || inField(x, z, 120) || !farPl(x, z, 650) || x > coastX(z) - 700 || inBamboo(x, z, 200)) continue;
        const pd = pathD(x, z);
        if (pd > 340 && nh < MAXH && RF() < 0.55 && hamlet(x, z)) { nh++; nf++; continue; }
        if (RF() < 0.3 ? orchard(x, z) : grove(x, z)) nf++; }
      HK.VK_FILL = { hamlets: nh, spots: nf };
    }
    SP.build(scene, { low });

    // ---- đuốc, đèn đêm ----
    LIFE = { torch: null, t: 0 }; WD.life = LIFE;
    { const cp = Math.cos(SP.pitch), spi = Math.sin(SP.pitch), P3 = [], SZ = [], PH = [], R8 = HK.seeded(6801);
      const LAMP = { den_long: 0.8, den_da: 0.78, hl_den1: 0.72, den_tranh: 0.86 };
      for (const it of ITEMS) { const f = LAMP[it.key]; if (!f) continue; const Hh = it.e.h * it.s * (f - it.e.ay); P3.push(it.x, Hh * cp + 4, it.z - Hh * spi); SZ.push(150); PH.push(R8()); }
      for (const [x, z] of [[CAMP.x - 160, CAMP.z + 620], [COAST.x - 60, COAST.z + 120], [POST.x - 120, POST.z + 120], [BINHTHAN.x + 200, BINHTHAN.z + 420], [ISL.x + 120, ISL.z + 120]]) { const Hh = 128; P3.push(x, Hh * cp + 4, z - Hh * spi); SZ.push(170); PH.push(R8()); }
      const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(P3, 3)); gg.setAttribute('aS', new THREE.Float32BufferAttribute(SZ, 1)); gg.setAttribute('aP', new THREE.Float32BufferAttribute(PH, 1));
      const tm = new THREE.ShaderMaterial({ uniforms: { uT: U.uT, uN: { value: 0 }, uScale: { value: 500 }, map: { value: HK.art.glow() } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
        vertexShader: 'attribute float aS, aP; uniform float uT, uN, uScale; varying float vF; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); float f = 0.8 + 0.12 * sin(uT * 0.011 + aP * 6.3) + 0.08 * sin(uT * 0.033 + aP * 17.0); vF = f * uN; gl_PointSize = uN < 0.01 ? 0.0 : aS * f * uScale / -mv.z; gl_Position = projectionMatrix * mv; }',
        fragmentShader: 'uniform sampler2D map; varying float vF; void main(){ vec4 c = texture2D(map, gl_PointCoord); float k = c.a * vF; if (k < 0.004) discard; vec3 col = mix(vec3(1.0, 0.42, 0.1), vec3(1.0, 0.86, 0.55), c.a * c.a); gl_FragColor = vec4(col * k, 1.0); }' });
      const pts = new THREE.Points(gg, tm); pts.frustumCulled = false; pts.renderOrder = 6; scene.add(pts); LIFE.torch = tm; }

    SPARK = sparkle(scene, WD.objs.filter(o => o.id === 'hamthoc' || o.id === 'dauco' || o.id === 'dentho'));
    WD.spawn = SPAWN;
    WD.entries = { ben: { x: SPAWN.x, z: SPAWN.z }, camp: { x: CAMP.x, z: CAMP.z + 900 }, post: { x: POST.x - 200, z: POST.z + 420 } };
    WD.zones = ZONES;
    WD.dbg = Object.assign(WD.dbg || {}, { vankiep: true, items: ITEMS.length, inWater, pathD, waterD, roads: ROADS, lanes: LANES, stakes: STK.n,
      P: { BEN, SPAWN, BENTQ, CAMP, DEN, CONSON, BINHTHAN, DH, VIL, COC, POST, COAST, ISL, J, NORTH }, startBattle: () => startBattle(true), evt: () => EVT,
      ffBattle: ms => { for (let t = 0; t < ms && EVT && EVT.on; t += 50) battleStep(50); return EVT && { on: EVT.on, t: EVT.t }; } });
    WD.mini = miniMap(ITEMS);
    if (!HK.R._vkCam) { HK.R._vkCam = true; const uc = HK.R.updateCamera; HK.R.updateCamera = function (dt, x, y, z) { if (EVT && EVT.cam && HK.world && HK.world.dbg && HK.world.dbg.vankiep) { const c = HK.cam, d0 = c.dist, p0 = c.pitch; c.dist = 2350; c.pitch = 0.7; const r = uc.call(this, dt, EVT.cam.x, 0, EVT.cam.z); c.dist = d0; c.pitch = p0; return r; } return uc.call(this, dt, x, y, z); }; }
    MQ = { t: 0 }; INIT = { done: false };
    WD.buildMs = Math.round(performance.now() - T0);
  }
  const BRIDGE_OBJ = [];

  // ======================= ĐOÀN THUYỀN GIẶC =======================
  function makeFleet(scene) {
    const ships = [];
    const STOP = [[12200, -170], [11880, 130], [11560, -40], [11300, 220], [12500, 200], [11050, -230], [12780, -60]];   // chỗ mắc cọc (cố định)
    const R2 = HK.seeded(1288);
    STOP.forEach(([x, dzc], i) => {
      const big = i === 0, L = big ? 470 : 340 + R2() * 70, B = big ? 124 : 96, Dd = big ? 66 : 54;
      const s = makeShip(L, B, Dd, { flag: big ? 0x2a2a3a : 0x3a3030, sc0: big ? '#5a5048' : '#6a6050', sc1: '#c8c0a8', masts: big ? [[0.2, 3.3], [-0.02, 2.8], [-0.42, 1.8]] : undefined });
      s.visible = false; scene.add(s);
      ships.push({ o: s, stop: { x, z: mainZ(x) + dzc }, x0: 16400 + i * 260 + R2() * 200, dz0: (i % 2 ? 260 : -260) + R2() * 120, x: 0, z: 0, rot: 0, roll: 0, pitch: 0, y: 0, stuck: false, fire: 0, big, ph: R2() * 6, tilt: { r: (R2() - 0.5) * 0.5, p: (R2() - 0.5) * 0.18 } });
    });
    for (let i = 0; i < 2; i++) { const s = makeCanoe({ L: 200, B: 46, D: 20, flag: 0x181418, rowers: 2 }); s.visible = false; scene.add(s); ships.push({ o: s, guide: true, stop: { x: 13200 + i * 300, z: mainZ(13200) + (i ? 300 : -200) }, x0: 15900 + i * 200, dz0: i ? 200 : -200, x: 0, z: 0, rot: 0, roll: 0, pitch: 0, y: 0, stuck: false, fire: 0, ph: i * 2 }); }
    const lure = [];
    for (let i = 0; i < 3; i++) { const s = makeCanoe({ L: 170, B: 40, D: 17, flag: 0xb0281a, rowers: 2 }); s.visible = false; scene.add(s); lure.push({ o: s, x: 14200 + i * 180, z: 0, ph: i * 1.7 }); }
    const fireMat = () => new THREE.SpriteMaterial({ map: HK.art.glow(), color: 0xff7a2a, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 });
    for (const sh of ships) { const g = new THREE.Sprite(fireMat()); g.scale.set(520, 520, 1); g.renderOrder = 6; g.visible = false; scene.add(g); sh.glow = g; }
    return { ships, lure };
  }
  function placeShip(sh) {
    const o = sh.o; o.visible = true; o.position.set(sh.x, sh.y + WATER_Y + o.userData.D * 0.5, sh.z); o.rotation.set(0, sh.rot, 0);
    o.userData.body.rotation.set(sh.roll, 0, sh.pitch);
    if (sh.glow) { sh.glow.visible = sh.fire > 0.02; if (sh.glow.visible) { const f = sh.fire * (0.8 + 0.2 * Math.sin(HK.now * 0.013 + sh.ph) + 0.1 * Math.sin(HK.now * 0.031 + sh.ph * 2)); sh.glow.material.opacity = Math.min(0.95, f * (0.5 + 0.5 * (HK.R.night || 0) + 0.25)); sh.glow.position.set(sh.x, 90 + sh.y, sh.z); sh.glow.scale.setScalar((380 + 260 * f) * (sh.big ? 1.3 : 1)); } }
  }
  function wreckState() {
    if (!FLEET) return;
    for (const sh of FLEET.ships) { if (sh.guide) { sh.o.visible = false; continue; } sh.x = sh.stop.x; sh.z = sh.stop.z; sh.rot = Math.PI + (sh.ph - 3) * 0.08; sh.stuck = true; sh.roll = sh.tilt.r; sh.pitch = sh.tilt.p; sh.fire = 0.22; sh.y = 0; placeShip(sh); }
  }
  const bankN = x => mainZ(x) - HW.main(x, mainZ(x)), bankS = x => mainZ(x) + HW.main(x, mainZ(x));

  // ======================= TRẬN BẠCH ĐẰNG 1288 (cảnh quay) =======================
  function startBattle() {
    if (!FLEET || (EVT && EVT.on)) return;
    const G = HK.game; EVT = { on: true, t: 0, cam: { x: 14000, z: mainZ(14000) }, msg: {}, arrows: [], vol: 0, crack: {} };
    if (HK.input) HK.input.enabled = false; if (G) { G.moveTo = null; G.path = []; G.target = null; }
    for (const sh of FLEET.ships) { sh.stuck = false; sh.fire = 0; sh.roll = 0; sh.pitch = 0; sh.y = 0; sh.rot = Math.PI; sh.x = sh.x0; sh.z = mainZ(Math.min(sh.x0, 16000)) + sh.dz0; }
    FLEET.lure.forEach((l, i) => { l.x = 14300 + i * 160; });
    if (STK) { STK.g.visible = true; STK.y = -STAKE_TOP; STK.g.position.y = STK.y; }
    HK.hud && HK.hud.banner('Trận Bạch Đằng · năm 1288', 'Nước triều đang lên… thuyền giặc tiến vào cửa sông', 4200);
    drumRoll(6, 0);
  }
  function battleStep(dt) {
    const E = EVT; E.t += dt; const t = E.t, F = FLEET;
    // bãi cọc: chìm dưới nước lớn, nhô lên khi nước rút
    if (STK) { const up = t < 15500 ? 0 : sm(15500, 19000, t); STK.y = -STAKE_TOP * (1 - up); STK.g.position.y = STK.y; }
    F.lure.forEach((l, i) => { const lead = F.ships[0].x - 520 - i * 140; let tx = Math.min(lead, l.x); if (t > 9000) tx = l.x - dt * 0.42; l.x += (tx - l.x) * Math.min(1, dt / 400); l.z = mainZ(l.x) + (i - 1) * 190 + 40 * Math.sin(t * 0.002 + l.ph);
      const o = l.o; o.visible = l.x > 9800; o.position.set(l.x, WATER_Y + 9, l.z); o.rotation.y = Math.PI + 0.1 * Math.sin(t * 0.003 + l.ph); o.userData.body.rotation.x = 0.06 * Math.sin(t * 0.004 + l.ph);
      for (const r of o.userData.rowers || []) r.rotation.z = 0.35 * Math.sin(t * 0.012 + l.ph); });
    for (const sh of F.ships) {
      if (!sh.stuck) {
        const delay = sh.guide ? 0 : 800 + F.ships.indexOf(sh) * 450, sp = sh.guide ? 0.5 : 0.42;
        if (t > delay) { const dx = sh.stop.x - sh.x, dz = sh.stop.z - sh.z, d = hyp(dx, dz); if (d > 6) { const v = Math.min(d, sp * dt * (d < 600 ? 0.4 + 0.6 * d / 600 : 1)); sh.x += dx / d * v; sh.z += dz / d * v; sh.rot = Math.atan2(-dz, dx); } }
        sh.roll = 0.03 * Math.sin(t * 0.0016 + sh.ph); sh.pitch = 0.02 * Math.sin(t * 0.0013 + sh.ph * 2); sh.y = -2 + 2 * Math.sin(t * 0.002 + sh.ph);
        if (!sh.guide && t > 16500 && hyp(sh.stop.x - sh.x, sh.stop.z - sh.z) < 40) { sh.stuck = true; sh.stuckT = t; }
        if (sh.guide && t > 14000) { sh.o.visible = false; continue; }
      } else {
        const k = sm(sh.stuckT, sh.stuckT + 5000, t);
        sh.roll += (sh.tilt.r * k - sh.roll) * Math.min(1, dt / 300); sh.pitch += (sh.tilt.p * k - sh.pitch) * Math.min(1, dt / 300); sh.y = 6 * k + 1.5 * Math.sin(t * 0.03 + sh.ph) * (1 - k);
        if (!E.crack[F.ships.indexOf(sh)] && k > 0.15) { E.crack[F.ships.indexOf(sh)] = 1; crack(); if (HK.cam) { HK.cam.shake = 260; HK.cam.amp = 6; } }
      }
      if (t > 19000 && !sh.guide) sh.fire = Math.min(1, sh.fire + dt * 0.00012 * (0.7 + sh.ph * 0.1));
      placeShip(sh);
      if (sh.fire > 0.15 && Math.random() < dt * 0.004 && HK.fx && HK.fx.embers) HK.fx.embers(sh.x, 60 + sh.y, sh.z, { n: 4, r0: 80, up1: 0.45 });
      if (sh.fire > 0.3 && Math.random() < dt * 0.0012 && HK.fx && HK.fx.cloud) HK.fx.cloud(sh.x, 120, sh.z - 30, { kind: 'smoke', n: 2, size: 200, life: 4800, up: 0.05, sp: 0.015, r0: 40, color: 0x3a3430, color2: 0x1a1816 });
    }
    if (t > 17500 && t < 27000 && (E.vol -= dt) < 0) { E.vol = 260; volley(); }
    stepArrows(dt);
    const lead = F.ships[0]; let cx = Math.max(lead.x - 200, 11600), cz = mainZ(cx) - 60; if (t > 12000) { cx = 11800; cz = mainZ(11800) - 120; }
    E.cam.x += (cx - E.cam.x) * Math.min(1, dt / 900); E.cam.z += (cz - E.cam.z) * Math.min(1, dt / 900);
    if (t > 15600 && !E.msg.a) { E.msg.a = 1; HK.hud && HK.hud.banner('Nước triều rút', 'Bãi cọc nhô lên, thuyền giặc mắc cọc, vỡ nát', 3600); drumRoll(10, 0); }
    if (t > 19500 && !E.msg.b) { E.msg.b = 1; HK.hud && HK.hud.banner('Phục binh hai bờ', 'Tên lửa bắn ra từ bãi lau sậy', 3000); }
    if (t > 29000) {
      E.on = false; E.cam = null; if (HK.input) HK.input.enabled = true; for (const l of F.lure) l.o.visible = false;
      HK.hud && HK.hud.banner('Tử sĩ Hắc Vân nhảy lên bờ', 'Gặp Trần Tướng Quân ở Đài Chỉ Huy', 4200);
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
    const L = EVT ? EVT.arrows : null; if (!L) return;
    for (let i = L.length - 1; i >= 0; i--) {
      const a = L[i]; a.t += dt; const u = Math.min(1, a.t / a.d), x = a.x0 + (a.x1 - a.x0) * u, z = a.z0 + (a.z1 - a.z0) * u, y = 40 + Math.sin(u * Math.PI) * 360 + 60 * u;
      if (!a.sp) { a.sp = ARROW_SP.pop() || (() => { const m = new THREE.SpriteMaterial({ map: HK.art.glow(), color: 0xffa040, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }); const s = new THREE.Sprite(m); s.scale.set(60, 60, 1); s.renderOrder = 7; HK.R.scene.add(s); return s; })(); a.sp.visible = true; }
      a.sp.position.set(x, y, z);
      if (u >= 1) { a.sp.visible = false; ARROW_SP.push(a.sp); L.splice(i, 1); if (a.s) { a.s.fire = Math.min(1, a.s.fire + 0.05); HK.fx && HK.fx.embers && HK.fx.embers(x, 70, z, { n: 6, r0: 40, up1: 0.4 }); } }
    }
  }
  const AUD = () => { const A = HK.audio; return A && A.on && A.ctx && A.sfx && HK.CFG.sfx !== false ? A : null; };
  function drumRoll(n, delay) { const A = AUD(); if (!A) return; const ctx = A.ctx, t0 = ctx.currentTime + (delay || 0);
    for (let i = 0; i < n; i++) { const t = t0 + i * (0.42 - i * 0.012), o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(92, t); o.frequency.exponentialRampToValueAtTime(48, t + 0.32); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.34, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5); o.connect(g); g.connect(A.sfx); o.start(t); o.stop(t + 0.55); } }
  function crack() { const A = AUD(); if (!A || !A.noise) return; const ctx = A.ctx, t = ctx.currentTime;
    for (let i = 0; i < 3; i++) { const src = ctx.createBufferSource(), g = ctx.createGain(), bp = ctx.createBiquadFilter(), t0 = t + i * HK.rnd(0.05, 0.12); src.buffer = A.noise; bp.type = 'bandpass'; bp.frequency.value = HK.rnd(500, 1400); bp.Q.value = 2.2; g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.22, t0 + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.18); src.connect(bp); bp.connect(g); g.connect(A.sfx); src.start(t0, Math.random()); src.stop(t0 + 0.2); } }
  function whoosh() { const A = AUD(); if (!A || !A.noise) return; const ctx = A.ctx, t = ctx.currentTime, src = ctx.createBufferSource(), g = ctx.createGain(), bp = ctx.createBiquadFilter(); src.buffer = A.noise; bp.type = 'bandpass'; bp.frequency.setValueAtTime(2600, t); bp.frequency.exponentialRampToValueAtTime(700, t + 0.5); bp.Q.value = 1.2; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.06, t + 0.05); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.55); src.connect(bp); bp.connect(g); g.connect(A.sfx); src.start(t, Math.random()); src.stop(t + 0.6); }

  // ======================= BẢN ĐỒ NHỎ =======================
  function miniMap(ITEMS) {
    const S = 420, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), k = S / W, img = g.createImageData(S, S);
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
      const x = (i + 0.5) / k, z = (j + 0.5) / k, p = (j * S + i) * 4; let r = 92, gg = 130, b = 66;
      if (hyp(x - CONSON.x, (z - CONSON.z) * 1.2) < CONSON.r || inBamboo(x, z)) { r = 64; gg = 100; b = 54; }
      if (inField(x, z)) { r = 120; gg = 160; b = 80; }
      if (x > coastX(z) - 500) { r = 176; gg = 168; b = 120; }
      if (roadD(x, z) < 70 || laneD(x, z) < 45) { r = 176; gg = 150; b = 104; }
      if (!PLAY(x, z)) { r = 74; gg = 92; b = 70; }
      if (waterD(x, z) < 0 && !onBridge(x, z)) { const sea = x > coastX(z) - 300; r = sea ? 52 : 92; gg = sea ? 104 : 110; b = sea ? 122 : 96; }
      if (onBridge(x, z)) { r = 150; gg = 112; b = 70; }
      img.data[p] = r; img.data[p + 1] = gg; img.data[p + 2] = b; img.data[p + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    g.fillStyle = 'rgba(120,64,34,.95)';
    for (const it of ITEMS) if (it.e.k === 'build' && it.e.fp) { const Pf = HK.SP.foot(it.key, it.x, it.z, it.s, it.flip, 0.8); g.beginPath(); Pf.forEach(([x, z], i) => i ? g.lineTo(x * k, z * k) : g.moveTo(x * k, z * k)); g.closePath(); g.fill(); }
    g.fillStyle = '#d9a441'; for (const P of [CAMP, DEN, DH, POST]) { g.beginPath(); g.arc(P.x * k, P.z * k, 4, 0, TAU); g.fill(); }
    return c;
  }

  // ======================= MỖI KHUNG HÌNH =======================
  const qPassed = id => { const G = HK.game, S = G && G.dbg ? G.dbg.save() : null; if (!S || !S.q) return false; const i = HK.QUESTS.findIndex(q => q.id === id); return i >= 0 && i < S.q.i; };
  function mqStep(dt) {
    if ((MQ.t -= dt) > 0) return; MQ.t = 1200;
    const api = HK.SQ && HK.SQ.api, WD = HK.world; if (!api || !api.G || !api.G.started || !api.spawnMob || !WD.regions) return;
    for (const r of WD.regions) { if (!r.active) continue;
      if (!r.active()) { r._done = false; continue; }
      if (api.G.mobs.some(m => m.alive && m.region === r)) r._done = true;
      else if (!r._done) { r._done = true; for (let i = 0; i < r.count; i++) api.spawnMob(r); } }
  }
  let stkT = 0;
  function update(dt) {
    U.uT.value = HK.now; if (KIT.U) KIT.U.uT.value = HK.now; KIT.billsUpdate(dt); HK.SP.update();
    const G = HK.game;
    if (G && G.started && MQ) mqStep(dt);
    if (G && G.started && INIT && !INIT.done) { INIT.done = true; INIT.passed = qPassed('q95'); if (INIT.passed) wreckState(); }
    if (G && G.started && INIT && INIT.done && !INIT.passed && !EVT && qPassed('q95') && !(HK.hud && HK.hud.dlgOpen)) { INIT.passed = true; startBattle(); }
    if (EVT && EVT.on) battleStep(dt);
    else {
      if ((stkT -= dt) < 0 && STK) { stkT = 1500; const on = qPassed('q93'); STK.g.visible = on; if (on) { STK.y = -STAKE_TOP * 0.25; STK.g.position.y = STK.y; } }
      if (FLEET && INIT && INIT.passed) { for (const sh of FLEET.ships) if (!sh.guide && sh.o.visible) { sh.fire = Math.max(0.18, sh.fire - dt * 0.00002); placeShip(sh); if (sh.fire > 0.15 && Math.random() < dt * 0.0008 * sh.fire && HK.cam && hyp(HK.cam.tx - sh.x, HK.cam.tz - sh.z) < 3200 && HK.fx && HK.fx.cloud) HK.fx.cloud(sh.x, 100, sh.z - 30, { kind: 'smoke', n: 1, size: 160, life: 4200, up: 0.045, sp: 0.012, r0: 30, color: 0x5a544e, color2: 0x2a2826 }); } stepArrows(dt); }
    }
    const t = HK.now; for (let i = 0; i < BOATS.length; i++) { const o = BOATS[i]; o.userData.body.rotation.x = 0.04 * Math.sin(t * 0.0014 + i * 1.3); }
    if (BRIDGE_OBJ[1]) BRIDGE_OBJ[1].position.y = WATER_Y + 1.5 * Math.sin(t * 0.0012);
    if (SPARK) { const Rr = HK.R; SPARK.uniforms.uScale.value = Rr.renderer.domElement.height * 0.5 * Rr.camera.projectionMatrix.elements[5]; }
    if (LIFE && LIFE.torch) { const Rr = HK.R, el = Rr.renderer.domElement; LIFE.torch.uniforms.uN.value = HK.smooth(0.12, 0.55, Rr.night || 0); LIFE.torch.uniforms.uScale.value = el.height * 0.5 * Rr.camera.projectionMatrix.elements[5]; }
  }

  // ---- điểm hái lượm cho nhiệm vụ phụ (đv thế giới) ----
  const S0 = {
    chi: [[-300, 700], [400, 760], [900, 520], [-800, 520], [1300, 900]].map(([dx, dz]) => [BINHTHAN.x + dx, BINHTHAN.z + dz]),           // tơ vàng, vải đỏ quanh Bình Than
    tre: [[-900, -300], [-300, -600], [500, -500], [1000, -100], [-500, 300], [600, 400]].map(([dx, dz]) => [BAMBOO.x + dx, BAMBOO.z + dz]),   // ống tre làm tên
    la: [[-700, -400], [-200, -700], [600, -560], [900, 200], [-900, 300]].map(([dx, dz]) => [CONSON.x + dx, CONSON.z + dz]),            // lá thuốc rừng thông
    den: [[BINHTHAN.x - 900, BINHTHAN.z - 220], [BINHTHAN.x + 1300, BINHTHAN.z + 260], [COC.x - 300, mainZ(COC.x - 300) + HW.main(COC.x - 300, 8400) + 90], [9300, mainZ(9300) + HW.main(9300, 8100) + 90], [6300, mainZ(6300) + 360]],   // thả đèn trên sông
    hosoi: [CONSON.x + 900, CONSON.z - 300]
  };
  HK.VK = { W, H, P: { BEN, SPAWN, BENTQ, CAMP, DEN, CONSON, BINHTHAN, DH, VIL, COC, POST, COAST, ISL, J, NORTH, BAMBOO }, S: S0, inWater, pathD, waterD, PLAY, mainZ, ROADS, LANES, FIELDS, BRIDGES };
  HK.MAPS = HK.MAPS || {};
  HK.MAPS.vankiep = { id: 'vankiep', name: 'Vạn Kiếp – Lục Đầu Giang', chapter: 'Chương 8', sub: 'Năm 1288 · Hào khí Đông A', welcome: 'Vạn Kiếp – Lục Đầu Giang', music: 'lang',
    W, H, height: () => 0, build, get tex() { return KIT ? KIT.TEX.slice() : []; },
    mobs: [], preload: ['glb/onglai', 'glb/tuongngua'], reviveText: 'Trọng thương! Thủy binh vớt bạn lên thuyền, đưa về Bến Lục Đầu…', update };

  // =====================================================================
  //  NỘI DUNG CHƯƠNG 8 (cùng tệp với bản đồ)
  //  Kháng chiến lần thứ hai (1285) và thứ ba (1287–1288). Nhân vật lịch sử gọi bằng danh xưng:
  //  Trần Tướng Quân, Thượng Hoàng, vua Trần, Hoài Văn Hầu, Nhân Huệ Vương, Bảo Nghĩa Vương, Phạm Điện Súy, Thái sư họ Trần.
  //  Kẻ địch chỉ gọi "giặc ngoại xâm", "thủy quân giặc"; phản diện vẫn là Hắc Vân Hội (hư cấu), tiếp mạch Phần Hai · Thiên Thư.
  //  Nối sau q78 (chương 7). Chuỗi q79 → q98.
  // =====================================================================
  const SV = t => ['Sử Việt', t];
  HK.MOBDEF = Object.assign(HK.MOBDEF || {}, {
    hvthamtu: { name: 'Hắc Vân Thám Tử', model: 'mob/ng_thambao@6a6a78', sc: 62, hp: 2.6, atk: 2.1, reach: 142, speed: 0.12, rad: 40, aggro: 440 },
    kybinh: { name: 'Tiên Phong Giặc', model: 'mob/giacthuong@908070', sc: 63, hp: 3.0, atk: 2.2, reach: 150, speed: 0.12, rad: 44, aggro: 460 },
    hvthuydo: { name: 'Hắc Vân Thủy Đồ', model: 'mob/ng_thuytac@4a5a6a', sc: 64, hp: 2.8, atk: 2.2, reach: 145, speed: 0.115, rad: 42, aggro: 430 },
    cuopluong: { name: 'Thủy Binh Thuyền Lương', model: 'mob/ng_thuybinh@6a6050', sc: 66, hp: 3.2, atk: 2.25, reach: 145, speed: 0.11, rad: 44, aggro: 430 },
    hoconson: { name: 'Hổ Rừng Côn Sơn', model: 'q008@b09060', sc: 70, hp: 3.0, atk: 2.2, reach: 140, speed: 0.115, rad: 60, aggro: 380 },
    soithong: { name: 'Sói Đồi Thông', model: 'mob/chohoang@6a6a60', sc: 80, hp: 2.4, atk: 2.0, reach: 120, speed: 0.13, rad: 42, aggro: 380 },
    hvtusi8: { name: 'Hắc Vân Tử Sĩ', model: 'mob/ng_tusi@5a4a5a', sc: 66, hp: 3.2, atk: 2.3, reach: 150, speed: 0.115, rad: 42, aggro: 480 },
    hvhoatieu8: { name: 'Hắc Vân Hoa Tiêu', model: 'mob/ng_hoatieu@3a3048', sc: 72, hp: 28, atk: 2.9, reach: 165, speed: 0.1, rad: 48, elite: true, aggro: 600, respawn: 45000,
      skill: { name: 'Dẫn Thuyền Lạc Lối', r: 360, warn: 1200, cd: 5400, k: 3.1, kind: 'water', color: 0x50a0ff, color2: 0x061830 } },
    dodocgiac: { name: 'Đô Đốc Thủy Quân Giặc', model: 'mob/ng_dodoc@6a2a20', sc: 76, hp: 32, atk: 3.0, reach: 170, speed: 0.1, rad: 52, elite: true, aggro: 640, respawn: 50000,
      skill: { name: 'Hỏa Thuyền Phá Trận', r: 380, warn: 1200, cd: 5200, k: 3.2, kind: 'demonfire', color: 0xff7a30, color2: 0x300a00 } },
    hovuacs: { name: 'Hổ Vương Côn Sơn', model: 'q008@e0a050', sc: 78, hp: 14, atk: 2.5, reach: 155, speed: 0.12, rad: 64, elite: true, aggro: 460, lazy: true,
      skill: { name: 'Hổ Gầm Rung Núi', r: 280, warn: 1150, cd: 6000, k: 2.6, kind: 'arcane', color: 0xffd080, color2: 0x201000 } }
  });

  // ---- chương 7 khép lại: báo mở chương 8 ----
  const q78 = HK.QUESTS.find(q => q.id === 'q78');
  if (q78) q78.after = ['Chương 7 đã xong', 'Chương 8: Vạn Kiếp – Lục Đầu Giang đã mở — gặp Lý Tướng Quân ở phòng tuyến Như Nguyệt.'];

  const Q8 = [
    { id: 'q79', map: 'thanglong', name: 'Lá thư từ Vạn Kiếp', from: 'lytuongnn', to: 'lytuongnn', type: 'travel', dest: 'vankiep', entry: 'ben',
      hint: 'Lý Tướng Quân đứng ở phòng tuyến Như Nguyệt, bờ bắc Sông Cái.',
      ask: 'Theo trang Thiên Thư tới Vạn Kiếp?', askSub: 'Thuyền xuôi sông Đuống về ngã sáu sông Lục Đầu. Sương mù dày đặc, mặt trống rung lên; khi sương tan, đã hai trăm năm trôi qua.',
      intro: [['Lý Tướng Quân', 'Đêm qua mặt trống in hình một trang sách, cháy sém một góc, trôi về phía đông.'],
        ['Lý Tướng Quân', 'Đông kinh thành có chỗ sáu dòng sông gặp nhau, gọi là Lục Đầu Giang.'],
        ['Lý Tướng Quân', 'Người theo thuyền xuôi sông Đuống mà đi. Sương sẽ dẫn đường.']],
      reward: { exp: 12000, silver: 800 } },
    { id: 'q80', map: 'vankiep', name: 'Ngã sáu sông', from: 'laidovk', to: 'trantuong', type: 'talk',
      hint: 'Ông Lái Đò đứng ngay Bến Lục Đầu.',
      goal: 'Qua cầu phao Bình Than lên phía bắc, gặp Trần Tướng Quân ở Đại Bản Doanh Vạn Kiếp',
      intro: [['Ông Lái Đò Lục Đầu', 'Khách từ trong sương ra à? Đây là Lục Đầu Giang, sáu dòng sông đổ về một chỗ.'],
        ['Ông Lái Đò Lục Đầu', 'Giặc ngoại xâm sắp sang lần nữa. Tướng quân đóng đại bản doanh ở Vạn Kiếp, phía bắc.'],
        ['Ông Lái Đò Lục Đầu', 'Khách qua cầu Thái Bình, tới Bến Bình Than rồi theo cầu phao lên bắc.']],
      done: [['Trần Tướng Quân', 'Người mang trống đồng à? Ta đợi người đã lâu.'],
        ['Trần Tướng Quân', 'Vạn Kiếp có sông bao quanh, có núi Côn Sơn che lưng. Thủy quân từ đây đi khắp các ngả sông.'],
        SV('Lục Đầu Giang là nơi sáu dòng sông gặp nhau: sông Cầu, sông Thương, sông Lục Nam, sông Đuống, sông Thái Bình và sông Kinh Thầy. Thời Trần, Vạn Kiếp bên ngã sông này là nơi Trần Tướng Quân đóng quân và luyện thủy binh.')],
      reward: { exp: 40000, silver: 1600 } },
    { id: 'q81', map: 'vankiep', name: 'Quả cam bóp nát', from: 'trantuong', to: 'hoaivan', type: 'talk',
      goal: 'Xuống Bến Bình Than, gặp Hoài Văn Hầu',
      intro: [['Trần Tướng Quân', 'Năm trước vua họp các vương hầu ở bến Bình Than bàn việc đánh giặc.'],
        ['Trần Tướng Quân', 'Có một cậu thiếu niên không được vào họp, đứng ngoài giận đến bóp nát quả cam trong tay.'],
        ['Trần Tướng Quân', 'Cậu ấy đang ở Bến Bình Than. Người ra giúp cậu một tay.']],
      done: [['Hoài Văn Hầu', 'Họ bảo ta còn nhỏ. Nhưng giặc đến thì người lớn hay trẻ con cũng mất nước như nhau.'],
        SV('Năm 1282, vua Trần họp vương hầu ở bến Bình Than bàn kế giữ nước. Hoài Văn Hầu mới mười lăm, mười sáu tuổi, không được dự, uất ức bóp nát quả cam lúc nào không biết. Về nhà, cậu tập hợp hơn nghìn gia nhân và thân thuộc, may cờ đề sáu chữ vàng "Phá cường địch, báo hoàng ân".'),
        ['Hoài Văn Hầu', 'Ta đang may cờ thì bọn thám tử áo đen cứ rình quanh bãi sông.']],
      reward: { exp: 40000, silver: 1600 } },
    { id: 'q82', map: 'vankiep', name: 'Cờ sáu chữ vàng', from: 'hoaivan', to: 'hoaivan', type: 'kill', mob: 'hvthamtu', n: 8, region: 'binhthan',
      goal: 'Ra bãi sông phía đông Bến Bình Than, hạ Hắc Vân Thám Tử',
      intro: [['Hoài Văn Hầu', 'Bọn thám tử Hắc Vân đếm thuyền, đếm quân rồi báo cho giặc.'],
        ['Hoài Văn Hầu', 'Người dẹp tám tên ở bãi sông phía đông giúp ta.']],
      done: [['Hoài Văn Hầu', 'Cờ may xong rồi! Ta tặng người một lá, để người nhớ quân Hoài Văn.']],
      reward: { exp: 60000, silver: 2400, item: 'Cờ Sáu Chữ Vàng' } },
    { id: 'q83', map: 'vankiep', name: 'Đánh!', from: 'hoaivan', to: 'bolao', type: 'talk',
      goal: 'Đi về phía nam tới Sân Đình Vạn Kiếp, gặp Bô Lão Dự Hội Diên Hồng',
      intro: [['Hoài Văn Hầu', 'Ông cụ trưởng làng vừa từ kinh thành về. Người ra sân đình mà nghe cụ kể.']],
      done: [['Bô Lão Dự Hội Diên Hồng', 'Ta vừa về từ điện Diên Hồng. Thượng Hoàng mời các bô lão khắp nơi về hỏi một câu.'],
        ['Bô Lão Dự Hội Diên Hồng', 'Giặc mạnh lắm. Nên hòa hay nên đánh?'],
        ['Cả sân đình', 'Đánh! Đánh! Đánh!'],
        ['Bô Lão Dự Hội Diên Hồng', 'Trong điện cũng thế, muôn miệng một lời như vậy.'],
        SV('Cuối năm 1284, Thượng Hoàng mời các bô lão trong nước về điện Diên Hồng ở kinh thành, hỏi nên hòa hay nên đánh. Các bô lão đồng thanh hô "Đánh!". Hội nghị Diên Hồng cho thấy cả nước một lòng giữ nước.')],
      reward: { exp: 42000, silver: 1700 } },
    { id: 'q84', map: 'vankiep', name: 'Hịch tướng sĩ', from: 'bolao', to: 'bahich', type: 'touch', glow: 'bahich',
      goal: 'Lên Đại Bản Doanh Vạn Kiếp, đọc Bảng Yết Hịch trước sân',
      intro: [['Bô Lão Dự Hội Diên Hồng', 'Tướng quân vừa cho yết bài hịch trước sân doanh trại. Người lên mà đọc.']],
      done: [['', 'Bài hịch dài, chữ viết đầy khí thế. Người đọc mà thấy lòng nóng lên.'],
        SV('Trước cuộc kháng chiến năm 1285, Trần Tướng Quân viết bài "Hịch tướng sĩ". Ông kể mình quên ăn, mất ngủ vì lo nước, chỉ giận chưa đánh tan được giặc; ông trách tướng sĩ ham vui mà quên nhục nước, rồi khuyên mọi người chăm luyện binh thư.'),
        ['', 'Cuối bảng có dòng chữ son: mọi người đến lán phía đông doanh trại.']],
      reward: { exp: 42000, silver: 1700 } },
    { id: 'q85', map: 'vankiep', name: 'Hai chữ trên cánh tay', from: 'trantuong', to: 'linhthich', type: 'talk',
      goal: 'Gặp Lính Thích Chữ ở lán phía đông doanh trại',
      intro: [['Trần Tướng Quân', 'Đọc hịch rồi chứ? Quân sĩ đang xếp hàng bên lán phía đông.'],
        ['Trần Tướng Quân', 'Người sang xem họ làm gì.']],
      done: [['Lính Thích Chữ', 'Mỗi người thích hai chữ "Sát Thát" lên cánh tay, nghĩa là quyết giết giặc.'],
        ['Lính Thích Chữ', 'Người là khách, ta không thích chữ cho người. Ta quấn cho người dải vải có thêu hai chữ ấy.'],
        SV('Năm 1285, quân sĩ nhà Trần tự thích lên cánh tay hai chữ "Sát Thát", nghĩa là giết giặc, tỏ quyết tâm đánh đến cùng. Chữ khắc vào da thịt, không thể xóa, cũng như lời thề không lùi bước.')],
      reward: { exp: 46000, silver: 1800, gear: { slot: 'boi', q: 3, n: 'Dải Vải Sát Thát' } } },
    { id: 'q86', map: 'vankiep', name: 'Người ngồi đan sọt', from: 'linhthich', to: 'diensuy', type: 'talk',
      goal: 'Theo đường mòn phía tây bắc doanh trại lên Đường Bắc, gặp Phạm Điện Súy',
      intro: [['Lính Thích Chữ', 'Đường Bắc có tin giặc. Phạm Điện Súy đang giữ ở đó.'],
        ['Lính Thích Chữ', 'Ông ấy xưa là người ngồi đan sọt bên đường đấy.']],
      done: [['Phạm Điện Súy', 'Ngày ấy ta ngồi đan sọt, mải nghĩ một câu trong binh thư.'],
        ['Phạm Điện Súy', 'Quân của tướng quân đi qua, lính lấy giáo đâm vào đùi ta, máu chảy mà ta không biết.'],
        SV('Tương truyền Phạm Điện Súy thuở trẻ ngồi đan sọt bên đường, mải nghĩ việc nước. Quân Trần Tướng Quân đi qua, lính dọn đường lấy giáo đâm vào đùi mà ông vẫn ngồi yên. Tướng quân hỏi, ông thưa đang nghĩ một câu trong binh thư. Tướng quân mến tài, đưa về dùng; về sau ông thành danh tướng.')],
      reward: { exp: 44000, silver: 1700 } },
    { id: 'q87', map: 'vankiep', name: 'Giặc tràn qua ải bắc', from: 'diensuy', to: 'diensuy', type: 'kill', mob: 'kybinh', n: 8, region: 'duongbac',
      goal: 'Hạ Tiên Phong Giặc trên Đường Bắc',
      intro: [['Phạm Điện Súy', 'Toán tiên phong của giặc đã tới, đi trước dò đường.'],
        ['Phạm Điện Súy', 'Người chặn tám tên. Ta chỉ cần biết chúng mạnh tới đâu.']],
      done: [['Phạm Điện Súy', 'Chúng đông và nhanh. Đánh thẳng mặt ngoài đồng trống thì thiệt.'],
        ['Phạm Điện Súy', 'Tướng quân đã có kế. Người xuống xóm Vạn Kiếp xem dân làng chuẩn bị.']],
      reward: { exp: 68000, silver: 2600 } },
    { id: 'q88', map: 'vankiep', name: 'Vườn không nhà trống', from: 'diensuy', to: 'hamthoc', type: 'touch', glow: 'hamthoc',
      goal: 'Xuống xóm Vạn Kiếp phía nam, giúp dân giấu thóc xuống hầm',
      intro: [['Phạm Điện Súy', 'Kế của tướng quân là vườn không nhà trống: dân dời đi, thóc giấu kỹ, giặc tới chẳng có gì ăn.']],
      done: [['', 'Bao thóc cuối cùng được lấp kín dưới hầm, rải rơm lên trên.'],
        SV('Trong các cuộc kháng chiến năm 1285 và 1288, quân dân nhà Trần thực hiện kế "vườn không nhà trống": rút khỏi kinh thành, cất giấu lương thực, để giặc vào nơi trống rỗng, thiếu ăn, mỏi mệt rồi mới đánh.'),
        SV('Năm 1285 Bảo Nghĩa Vương bị giặc bắt, được dụ hàng, ông khẳng khái: "Ta thà làm ma nước Nam chứ không thèm làm vương đất Bắc".')],
      reward: { exp: 46000, silver: 1800 } },
    { id: 'q89', map: 'vankiep', name: 'Người lặn giỏi nhất Lục Đầu', from: 'lanongvk', to: 'thuytuong', type: 'talk',
      hint: 'Lão Nông đứng ngay xóm Vạn Kiếp, gần hầm thóc.',
      goal: 'Về Bến Thủy Quân ở ngã sông, gặp Thủy Tướng Lục Đầu',
      intro: [['Lão Nông Vạn Kiếp', 'Đêm qua có thuyền lạ cắm mây đen đậu ở bãi thuyền, gần Bến Thủy Quân.'],
        ['Lão Nông Vạn Kiếp', 'Người báo cho Thủy Tướng. Ông ấy lặn dưới nước lâu như rái cá.']],
      done: [['Thủy Tướng Lục Đầu', 'Thuyền mây đen à? Hắc Vân Hội lại dẫn đường cho giặc rồi.'],
        ['Thủy Tướng Lục Đầu', 'Ta lặn xuống đục đáy thuyền, người lên bờ dẹp bọn canh thuyền.'],
        SV('Dân gian kể nhiều chuyện về gia tướng của Trần Tướng Quân giỏi bơi lặn, có thể ở dưới nước rất lâu, lặn tới đục thủng đáy thuyền giặc.')],
      reward: { exp: 44000, silver: 1700 } },
    { id: 'q90', map: 'vankiep', name: 'Đục đáy thuyền mây đen', from: 'thuytuong', to: 'thuytuong', type: 'kill', mob: 'hvthuydo', n: 8, region: 'baithuyen',
      goal: 'Ra Bãi Thuyền Lục Đầu phía bắc Bến Thủy Quân, hạ Hắc Vân Thủy Đồ',
      intro: [['Thủy Tướng Lục Đầu', 'Bãi thuyền ở bờ sông Lục Nam, ngay phía bắc. Đợi ta lặn xuống rồi hãy đánh.']],
      done: [['Thủy Tướng Lục Đầu', 'Ba chiếc thuyền mây đen chìm cả rồi!'],
        ['Thủy Tướng Lục Đầu', 'Trong khoang có bản đồ đường biển, vẽ một đoàn thuyền lương đang tới Vân Đồn. Người mang ra ven biển cho Nhân Huệ Vương.']],
      reward: { exp: 70000, silver: 2700, item: 'Bản Đồ Đường Biển' } },
    { id: 'q91', map: 'vankiep', name: 'Đoàn thuyền lương', from: 'thuytuong', to: 'nhanhue', type: 'talk', take: 'Bản Đồ Đường Biển',
      goal: 'Theo đường lớn về đông nam, tới Trại Thủy Binh Vân Đồn ven biển, gặp Nhân Huệ Vương',
      intro: [['Thủy Tướng Lục Đầu', 'Nhân Huệ Vương giữ mặt biển. Trại ông ở ven biển, cuối đường lớn phía đông nam.']],
      done: [['Nhân Huệ Vương', 'Bản đồ đường biển! Đoàn thuyền lương của giặc chở mấy chục vạn thạch gạo.'],
        ['Nhân Huệ Vương', 'Không có gạo thì quân giặc trên bộ chẳng trụ được lâu.'],
        SV('Cuối năm 1287, đầu năm 1288, Nhân Huệ Vương chặn đánh đoàn thuyền lương của giặc ở vùng biển Vân Đồn, phần lớn lương thực bị đánh chìm hoặc bị ta thu. Quân giặc trên bộ lâm vào cảnh thiếu lương.')],
      reward: { exp: 46000, silver: 1800 } },
    { id: 'q92', map: 'vankiep', name: 'Trận Vân Đồn', from: 'nhanhue', to: 'nhanhue', type: 'kill', mob: 'cuopluong', n: 10, region: 'bobien',
      goal: 'Ra Bờ Biển Vân Đồn phía bắc trại, hạ Thủy Binh Thuyền Lương',
      intro: [['Nhân Huệ Vương', 'Thuyền lương đã ghé bờ lấy nước. Người đánh lên bờ, ta đánh ngoài biển.']],
      done: [['Nhân Huệ Vương', 'Thuyền lương chìm cả rồi! Giặc đói thì phải rút theo đường sông.'],
        ['Nhân Huệ Vương', 'Đường rút ấy là sông Bạch Đằng. Người tới Bến Cọc xem thợ chuẩn bị.']],
      reward: { exp: 74000, silver: 2800 } },
    { id: 'q93', map: 'vankiep', name: 'Dấu cọc năm xưa', from: 'nhanhue', to: 'dauco', type: 'touch', glow: 'dauco',
      goal: 'Tới bờ sông phía đông Bến Cọc, tìm dấu cọc năm xưa',
      intro: [['Nhân Huệ Vương', 'Thợ già ở Bến Cọc kể: ba trăm năm trước Ngô Vương cũng đóng cọc ở cửa sông này.'],
        ['Nhân Huệ Vương', 'Bên bờ phía đông xưởng còn mấy gốc cọc cũ. Người ra xem.']],
      done: [['', 'Dưới lớp bùn là mấy gốc cọc lim đen bóng, đầu còn vết sắt.'],
        ['', 'Mặt trống đồng khẽ rung, như nhận ra tiếng sóng năm 938.'],
        SV('Rút kinh nghiệm trận năm 938, Trần Tướng Quân cho đẵn gỗ lim, gỗ táu, vạt nhọn đóng khắp lòng sông Bạch Đằng. Bãi cọc được ngụy trang, nước lên thì chìm, nước rút mới nhô lên.'),
        ['', 'Từ hôm nay, lúc nước ròng, bãi cọc mới nhô lên giữa lòng sông.']],
      reward: { exp: 48000, silver: 1900 } },
    { id: 'q94', map: 'vankiep', name: 'Kẻ dẫn đường trên Hòn Đá Đen', from: 'trantuong2', to: 'trantuong2', type: 'kill', mob: 'hvhoatieu8', n: 1, region: 'hondao',
      hint: 'Trần Tướng Quân đứng ở Đài Chỉ Huy trông ra bãi cọc.',
      goal: 'Theo doi cát ra Hòn Đá Đen ngoài cửa biển, hạ Hắc Vân Hoa Tiêu',
      intro: [['Trần Tướng Quân', 'Thuyền giặc không thuộc đường sông. Hắc Vân Hội cử hoa tiêu dẫn chúng tránh bãi cọc.'],
        ['Trần Tướng Quân', 'Tên hoa tiêu nấp trên Hòn Đá Đen, đi theo doi cát ven biển là tới.']],
      done: [['Trần Tướng Quân', 'Không có hoa tiêu, thuyền giặc sẽ đi đúng vào chỗ ta muốn.'],
        ['', 'Trong lều tên hoa tiêu có một trang sách cháy sém một góc.'],
        ['', 'Trang Thiên Thư III. Mặt trống đồng sáng lên một vệt.']],
      reward: { exp: 90000, silver: 3600, item: 'Trang Thiên Thư III' } },
    { id: 'q95', map: 'vankiep', name: 'Hồi trống trận', from: 'trantuong2', to: 'trongtran', type: 'touch', glow: 'trongtran',
      goal: 'Đánh Trống Trận trên Đài Chỉ Huy',
      intro: [['Trần Tướng Quân', 'Nước sắp lên. Thuyền nhẹ của ta sẽ ra nhử giặc vào cửa sông.'],
        ['Trần Tướng Quân', 'Người đánh trống trận đi!']],
      done: [['', 'Tiếng trống trận vang khắp hai bờ sông.']],
      reward: { exp: 50000, silver: 2000 } },
    { id: 'q96', map: 'vankiep', name: 'Chặn bờ sông', from: 'trantuong2', to: 'trantuong2', type: 'kill', mob: 'hvtusi8', n: 10, region: 'bococ',
      goal: 'Ra bờ sông phía đông Đài Chỉ Huy, hạ Hắc Vân Tử Sĩ nhảy lên bờ',
      intro: [['Trần Tướng Quân', 'Thuyền giặc mắc cọc cả rồi! Bọn tử sĩ Hắc Vân nhảy lên bờ định mở đường chạy.']],
      done: [['Trần Tướng Quân', 'Bờ sông giữ được rồi.']],
      reward: { exp: 92000, silver: 3600 } },
    { id: 'q97', map: 'vankiep', name: 'Bắt tướng thủy quân', from: 'trantuong2', to: 'trantuong2', type: 'kill', mob: 'dodocgiac', n: 1, region: 'thuyenmac',
      goal: 'Ra bờ sông trước chiếc thuyền lớn mắc cọc, hạ Đô Đốc Thủy Quân Giặc',
      intro: [['Trần Tướng Quân', 'Tướng thủy quân của giặc đang tìm đường chạy lên bờ, ngay trước chiếc thuyền lớn nhất.'],
        ['Trần Tướng Quân', 'Bắt sống hắn!']],
      done: [['Trần Tướng Quân', 'Thủy quân giặc tan rồi. Trên bộ, quân giặc thiếu lương cũng đang rút chạy.'],
        SV('Ngày 9 tháng 4 năm 1288 (mồng 8 tháng 3 năm Mậu Tý), thủy quân giặc rút qua sông Bạch Đằng vào lúc nước lên. Quân ta nhử chúng vào bãi cọc; nước rút, thuyền giặc mắc cọc, vỡ đắm. Quân Trần đánh tan đoàn thuyền, bắt sống tướng thủy quân giặc. Cuộc kháng chiến lần thứ ba toàn thắng.')],
      reward: { exp: 110000, silver: 4200 } },
    { id: 'q98', map: 'vankiep', name: 'Hào khí Đông A', from: 'trantuong2', to: 'dentho', type: 'touch', glow: 'dentho',
      goal: 'Lên đền trên đồi Kiếp Bạc phía bắc Vạn Kiếp, đặt Trang Thiên Thư III lên án thờ',
      intro: [['Trần Tướng Quân', 'Người đã giữ trang sách suốt mùa giặc. Hãy đặt nó lên án thờ trên đồi Kiếp Bạc.'],
        ['Trần Tướng Quân', 'Đất này về sau sẽ nhớ những người đã đánh giặc ở đây.']],
      done: [['', 'Trang Thiên Thư sáng lên trên án thờ, rồi nhập vào mặt trống đồng.'],
        ['', 'Trên mặt trống, ba trang sách đã sáng. Những trang còn lại vẫn trôi dạt ở các đời sau.'],
        SV('Đền Kiếp Bạc ở Vạn Kiếp thờ Trần Tướng Quân, người được dân gian tôn là Đức Thánh Trần. Lễ hội đền diễn ra vào tháng Tám âm lịch. Khu Côn Sơn – Kiếp Bạc là di tích quốc gia đặc biệt; năm 2025, quần thể Yên Tử – Vĩnh Nghiêm – Côn Sơn, Kiếp Bạc được UNESCO ghi danh di sản thế giới.'),
        ['', 'Ba lần đánh thắng giặc ngoại xâm, người đời gọi tinh thần ấy là hào khí Đông A.']],
      banner: ['Chương 8 hoàn thành', 'Hào khí Đông A · Trang Thiên Thư III đã về mặt trống'],
      after: ['Chương 8 đã xong', 'Vạn Kiếp – Lục Đầu Giang đã mở. Các chương sau sẽ mở tiếp — trong lúc chờ, hãy thử Hội Võ Đông Đoài, Vượt Ải và Khoa thi.'],
      reward: { exp: 130000, silver: 6000, item: 'Trống Đồng Thiên Thư' } }
  ];
  { const i = HK.QUESTS.findIndex(q => q.id === 'q78'); if (i >= 0 && !HK.QUESTS.some(q => q.id === 'q79')) HK.QUESTS.splice(i + 1, 0, ...Q8); }

  // ---- lời thoại khi không có nhiệm vụ ----
  Object.assign(HK.NPC_TALK, {
    laidovk: [['Ông Lái Đò Lục Đầu', 'Sáu dòng sông, dòng nào cũng có thuyền quân đi lại.']],
    thuyenvetl: [['Thuyền Về Thăng Long', 'Ngược sông Đuống nửa ngày là tới kinh thành.']],
    trantuong: [['Trần Tướng Quân', 'Giặc cậy đông, ta cậy lòng dân.']],
    trantuong2: [['Trần Tướng Quân', 'Nước lên cọc chìm, nước rút cọc nhô. Sông này nhớ cách đánh giặc.']],
    linhthich: [['Lính Thích Chữ', 'Chữ trên tay, lời thề trong lòng.']],
    hoaivan: [['Hoài Văn Hầu', 'Cờ của ta đi trước, giặc thấy là chạy.']],
    bolao: [['Bô Lão Dự Hội Diên Hồng', 'Già này đã nói một chữ "Đánh", giờ chỉ mong con cháu giữ được nước.']],
    diensuy: [['Phạm Điện Súy', 'Binh thư đọc trăm lần, vẫn chưa bằng một lần ra trận.']],
    lanongvk: [['Lão Nông Vạn Kiếp', 'Thóc giấu kỹ rồi. Giặc đi, ta lại cày cấy.']],
    thuytuong: [['Thủy Tướng Lục Đầu', 'Nước đục thì giặc không thấy ta, ta vẫn thấy giặc.']],
    nhanhue: [['Nhân Huệ Vương', 'Gió biển hôm nay thuận cho thuyền ta.']],
    thorencoc: [['Thợ Rèn Bến Cọc', 'Đầu cọc bịt sắt, thuyền nào va cũng thủng.']],
    cothieu: [['Cô Thêu Cờ', 'Sáu chữ vàng, mỗi chữ thêu một đêm.']],
    bacomnam: [['Bà Hàng Cơm Nắm', 'Cơm nắm muối vừng đây, đi đường xa không đói.']],
    thosan: [['Thợ Săn Côn Sơn', 'Rừng thông Côn Sơn đẹp nhưng nhiều thú dữ.']],
    thaythuoc8: [['Thầy Thuốc Quân Doanh', 'Quân đông thì thuốc phải nhiều.']],
    bahich: [['', 'Bài hịch dài viết trên lụa, treo trước sân doanh trại.']],
    hamthoc: [['', 'Hầm thóc lấp kín, rải rơm lên trên.']],
    dauco: [['', 'Gốc cọc lim đen bóng, đầu còn vết sắt.']],
    trongtran: [['', 'Trống trận da trâu, dùi gỗ lim.']],
    dentho: [['', 'Khói hương nghi ngút trên án thờ.']],
    thuyenlucdau: [['Thuyền Xuôi Lục Đầu', 'Xuôi sông Đuống là tới ngã sáu sông Lục Đầu.']]
  });

  // ---- nhiệm vụ phụ chương 8 ----
  const P = (HK.VK && HK.VK.S) || {};
  if (HK.SQ && HK.VK) HK.SQ.def([
    { id: 'sq_vk_chi', map: 'vankiep', name: 'Tơ vàng thêu cờ', giver: 'cothieu', need: { mainId: 'q81' },
      offer: [['Cô Thêu Cờ', 'Cờ của quân Hoài Văn thiếu tơ vàng. Người nhặt giúp năm cuộn tơ quanh Bến Bình Than.'],
        ['Cô Thêu Cờ', 'Các nhà quanh bến góp tơ, để ở đầu bãi.']],
      remind: [['Cô Thêu Cờ', 'Tơ vàng để quanh Bến Bình Than.']],
      steps: [{ type: 'gather', item: 'Cuộn tơ vàng', label: 'Tơ vàng', n: 5, spots: P.chi || [], spr: 'cho_chum', color: 0xffd860, goal: 'Nhặt tơ vàng quanh Bến Bình Than' }],
      done: [['Cô Thêu Cờ', 'Đủ tơ rồi! Cái khăn thêu này em tặng người.']],
      reward: { exp: 40000, silver: 1500, gear: { slot: 'phu', q: 3, n: 'Khăn Thêu Bình Than' } } },
    { id: 'sq_vk_tre', map: 'vankiep', name: 'Tre làm tên', giver: 'thaythuoc8', need: { mainId: 'q84' },
      offer: [['Thầy Thuốc Quân Doanh', 'Xưởng tên thiếu tre già. Ta nhờ người chặt sáu ống tre trong rừng tre phía nam.'],
        ['Thầy Thuốc Quân Doanh', 'Sói đồi hay lảng vảng ở đó, người cẩn thận.']],
      remind: [['Thầy Thuốc Quân Doanh', 'Rừng tre ở phía tây nam sân đình.']],
      steps: [{ type: 'gather', item: 'Ống tre già', label: 'Tre già', n: 6, spots: P.tre || [], spr: 'tre1', color: 0xc8e090, fx: 'leaves', goal: 'Chặt tre già trong Rừng Tre' }],
      done: [['Thầy Thuốc Quân Doanh', 'Tre này làm được cả nghìn mũi tên. Đôi giày này người đi cho bền.']],
      reward: { exp: 42000, silver: 1600, gear: { slot: 'giay', q: 3, n: 'Giày Cỏ Vạn Kiếp' } } },
    { id: 'sq_vk_soi', map: 'vankiep', name: 'Sói đồi', giver: 'lanongvk', need: { mainId: 'q88' },
      offer: [['Lão Nông Vạn Kiếp', 'Dân dời đi rồi, sói đồi kéo về rừng tre bắt gà.'],
        ['Lão Nông Vạn Kiếp', 'Người đuổi giúp sáu con.']],
      remind: [['Lão Nông Vạn Kiếp', 'Sói nấp trong Rừng Tre phía tây nam.']],
      steps: [{ type: 'kill', mob: 'soithong', n: 6, region: 'rungtre', goal: 'Đuổi Sói Đồi Thông trong Rừng Tre' }],
      done: [['Lão Nông Vạn Kiếp', 'Xóm yên rồi. Cái đai này lão đan bằng mây, người dùng tạm.']],
      reward: { exp: 46000, silver: 1700, gear: { slot: 'dai', q: 3, n: 'Đai Mây Vạn Kiếp' } } },
    { id: 'sq_vk_la', map: 'vankiep', name: 'Lá thuốc Côn Sơn', giver: 'thaythuoc8', need: { mainId: 'q87', lv: 57 },
      early: [['Thầy Thuốc Quân Doanh', 'Rừng Côn Sơn nhiều hổ. Lên cấp 57 rồi hẵng giúp ta.']],
      offer: [['Thầy Thuốc Quân Doanh', 'Thương binh trận đường bắc nhiều quá. Người hái giúp năm nắm lá thuốc trong rừng thông Côn Sơn.']],
      remind: [['Thầy Thuốc Quân Doanh', 'Lá thuốc mọc dưới gốc thông ở Côn Sơn, phía đông doanh trại.']],
      steps: [{ type: 'gather', item: 'Nắm lá thuốc', label: 'Lá thuốc', n: 5, spots: P.la || [], spr: 'co1', color: 0xb0f0a0, fx: 'leaves', goal: 'Hái lá thuốc trong Rừng Thông Côn Sơn' }],
      done: [['Thầy Thuốc Quân Doanh', 'Đủ thuốc rồi. Túi thuốc này người giữ phòng thân.']],
      reward: { exp: 52000, silver: 2000, gear: { slot: 'boi', q: 3, n: 'Túi Thuốc Côn Sơn' } } },
    { id: 'sq_vk_ho', map: 'vankiep', name: 'Hổ rừng Côn Sơn', giver: 'thosan', need: { mainId: 'q85', lv: 58 },
      early: [['Thợ Săn Côn Sơn', 'Hổ rừng này dữ lắm. Lên cấp 58 rồi đi cùng ta.']],
      offer: [['Thợ Săn Côn Sơn', 'Hổ trong rừng thông ra vồ ngựa của doanh trại.'],
        ['Thợ Săn Côn Sơn', 'Người đuổi giúp năm con.']],
      remind: [['Thợ Săn Côn Sơn', 'Hổ ở sâu trong Rừng Thông Côn Sơn.']],
      steps: [{ type: 'kill', mob: 'hoconson', n: 5, region: 'conson', goal: 'Đuổi Hổ Rừng Côn Sơn' }],
      done: [['Thợ Săn Côn Sơn', 'Ngựa yên rồi. Cây cung này ta làm bằng sừng, người dùng đi.']],
      reward: { exp: 58000, silver: 2200, gear: { slot: 'vk', q: 3 } } },
    { id: 'sq_vk_hovua', map: 'vankiep', name: 'Hổ vương Côn Sơn', giver: 'thosan', need: { mainId: 'q92', lv: 62 },
      early: [['Thợ Săn Côn Sơn', 'Con hổ vương ấy ta còn chưa dám đến gần. Lên cấp 62 rồi hãy tính.']],
      offer: [['Thợ Săn Côn Sơn', 'Cả bầy hổ đều theo một con hổ vương lông vàng sẫm.'],
        ['Thợ Săn Côn Sơn', 'Nó nằm phục ở rìa đông rừng thông. Người hạ nó đi.']],
      remind: [['Thợ Săn Côn Sơn', 'Hổ vương nằm phục ở rìa đông Rừng Thông Côn Sơn.']],
      steps: [{ type: 'kill', mob: 'hovuacs', n: 1, goal: 'Hạ Hổ Vương Côn Sơn ở rìa đông rừng thông',
        spawn: { at: P.hosoi || [0, 0], r: 300, count: 1, mobs: [['hovuacs', 1]], lv: [63, 63], name: 'Rìa Rừng Thông' } }],
      done: [['Thợ Săn Côn Sơn', 'Rừng thông yên rồi. Tấm áo da hổ này người mặc cho ấm.']],
      reward: { exp: 76000, silver: 3000, gear: { slot: 'ao', q: 3, n: 'Áo Da Hổ Côn Sơn' } } },
    { id: 'sq_vk_den', map: 'vankiep', name: 'Đèn trên sông', giver: 'bacomnam', need: { mainId: 'q97' },
      offer: [['Bà Hàng Cơm Nắm', 'Giặc tan rồi. Dân làng thả đèn trên sông nhớ những người đã ngã xuống.'],
        ['Bà Hàng Cơm Nắm', 'Người thả giúp bà năm ngọn đèn ở các bến dọc sông Kinh Thầy.']],
      remind: [['Bà Hàng Cơm Nắm', 'Thả đèn ở các bến dọc bờ sông Kinh Thầy, từ Bình Than tới Bến Cọc.']],
      steps: [{ type: 'gather', item: 'Ngọn đèn đã thả', label: 'Bến thả đèn', n: 5, spots: P.den || [], spr: 'den_long', color: 0xffc070, goal: 'Thả đèn ở các bến dọc sông Kinh Thầy',
        pickSay: [['', 'Ngọn đèn trôi chậm ra giữa dòng, lung linh trên mặt nước.']] }],
      done: [['Bà Hàng Cơm Nắm', 'Đèn trôi đầy sông rồi. Cái nón này bà tặng người.']],
      reward: { exp: 60000, silver: 2400, gear: { slot: 'mu', q: 3, n: 'Nón Lá Lục Đầu' } } }
  ]);

  // ---- Sổ Sử Việt: trang chương 8 ----
  if (HK.SUVIET && HK.SUVIET.add) HK.SUVIET.add([
    { id: 'vk_lucdau', ch: 8, q: 'q80', img: 'thuy_dinh', title: 'Lục Đầu Giang – Vạn Kiếp', era: 'Địa danh',
      story: ['Lục Đầu Giang là nơi sáu dòng sông gặp nhau: sông Cầu, sông Thương, sông Lục Nam, sông Đuống, sông Thái Bình và sông Kinh Thầy.',
        'Từ ngã sông này, thuyền có thể đi ngược về kinh thành, xuôi ra biển, hay lên các vùng núi phía bắc.',
        'Thời Trần, Vạn Kiếp bên Lục Đầu Giang là nơi Trần Tướng Quân đóng quân, luyện thủy binh, giữ đường thủy chặn giặc.'],
      fact: 'Ngã sáu sông Lục Đầu nằm ở vùng Chí Linh ngày nay.', place: 'Khu di tích Côn Sơn – Kiếp Bạc.' },
    { id: 'vk_binhthan', ch: 8, q: 'q82', img: 'cong_lang', title: 'Quả cam và lá cờ sáu chữ vàng', era: 'Lịch sử',
      story: ['Năm 1282, vua Trần họp các vương hầu ở bến Bình Than bàn kế đánh giặc.',
        'Hoài Văn Hầu mới mười lăm, mười sáu tuổi, không được dự họp. Cậu đứng ngoài uất ức, tay bóp nát quả cam lúc nào không biết.',
        'Về nhà, cậu tập hợp hơn nghìn gia nhân và thân thuộc, sắm vũ khí, may lá cờ đề sáu chữ vàng "Phá cường địch, báo hoàng ân", rồi xông pha nhiều trận.'],
      fact: 'Sáu chữ trên cờ nghĩa là: phá giặc mạnh, đền ơn vua.', place: '' },
    { id: 'vk_dienhong', ch: 8, q: 'q83', img: 'san_trong', title: 'Hội nghị Diên Hồng', era: 'Lịch sử',
      story: ['Cuối năm 1284, giặc ngoại xâm chuẩn bị đánh nước ta lần thứ hai với đạo quân rất lớn.',
        'Thượng Hoàng mời các bô lão trong cả nước về điện Diên Hồng ở kinh thành, hỏi nên hòa hay nên đánh.',
        'Các bô lão đồng thanh hô "Đánh!". Lời ấy cho thấy cả nước, từ vua quan đến dân thường, một lòng giữ nước.'],
      fact: 'Trước đó, ở hội nghị Bình Than năm 1282, vua Trần đã họp các vương hầu, tướng lĩnh bàn việc đánh giặc.', place: '' },
    { id: 'vk_hich', ch: 8, q: 'q85', img: 'nha_bia', title: 'Hịch tướng sĩ và hai chữ "Sát Thát"', era: 'Văn hóa',
      story: ['Trước cuộc kháng chiến năm 1285, Trần Tướng Quân viết bài "Hịch tướng sĩ" để khích lệ quân sĩ.',
        'Ông kể mình quên ăn, mất ngủ vì lo nước, trách tướng sĩ ham chơi mà quên nhục nước, rồi khuyên mọi người chăm luyện binh thư.',
        'Thấm lời hịch, quân sĩ tự thích lên cánh tay hai chữ "Sát Thát", nghĩa là quyết giết giặc.'],
      fact: 'Trần Tướng Quân còn soạn sách binh pháp, về sau gọi là "Binh thư yếu lược".', place: '' },
    { id: 'vk_vandon', ch: 8, q: 'q92', img: 'thuy_dinh', title: 'Vườn không nhà trống và trận Vân Đồn', era: 'Lịch sử',
      story: ['Trong kháng chiến năm 1285 và 1288, quân dân nhà Trần rút khỏi kinh thành, cất giấu lương thực, để giặc vào nơi trống rỗng.',
        'Cuối năm 1287, đầu năm 1288, Nhân Huệ Vương chặn đánh đoàn thuyền lương của giặc ở vùng biển Vân Đồn.',
        'Phần lớn lương thực của giặc bị đánh chìm hoặc bị thu. Quân giặc thiếu ăn, buộc phải tính đường rút về nước.'],
      fact: 'Năm 1285 Bảo Nghĩa Vương bị giặc bắt, nhất quyết không hàng.', place: '' },
    { id: 'vk_bachdang', ch: 8, q: 'q97', img: 'den_trong', title: 'Bạch Đằng năm 1288', era: 'Lịch sử',
      story: ['Năm 1288, thủy quân giặc rút về theo đường sông Bạch Đằng.',
        'Trần Tướng Quân cho đóng cọc gỗ đầu nhọn khắp lòng sông, như Ngô Vương năm 938. Thuyền nhẹ của ta ra nhử giặc vào lúc nước lên.',
        'Ngày 9 tháng 4 năm 1288, nước rút, thuyền giặc mắc cọc, vỡ đắm. Quân ta hai bờ đánh ra, bắt sống tướng thủy quân giặc. Cuộc kháng chiến lần thứ ba toàn thắng.'],
      fact: 'Ba lần đánh thắng giặc ngoại xâm (1258, 1285, 1288) của quân dân nhà Trần được đời sau gọi là hào khí Đông A.',
      place: 'Đền Kiếp Bạc (Chí Linh) thờ Trần Tướng Quân; quần thể Yên Tử – Vĩnh Nghiêm – Côn Sơn, Kiếp Bạc là di sản thế giới UNESCO (2025).' }
  ]);

  // ---- Khoa thi Sử Việt: câu hỏi cho trang chương 8 ----
  const BANK_ADD = [
    ['vk_lucdau', 1, 'Lục Đầu Giang là nơi gặp nhau của mấy dòng sông?', 'Sáu dòng sông', 'Ba dòng sông', 'Bốn dòng sông', 'Chín dòng sông'],
    ['vk_lucdau', 2, 'Thời Trần, Trần Tướng Quân đóng quân ở nơi nào bên Lục Đầu Giang?', 'Vạn Kiếp', 'Hoa Lư', 'Mê Linh', 'Cổ Loa'],
    ['vk_lucdau', 3, 'Sông nào KHÔNG đổ về Lục Đầu Giang?', 'Sông Hương', 'Sông Đuống', 'Sông Thương', 'Sông Lục Nam'],
    ['vk_binhthan', 1, 'Hội nghị Bình Than diễn ra năm nào?', '1282', '1077', '1428', '938'],
    ['vk_binhthan', 2, 'Không được dự hội nghị Bình Than, Hoài Văn Hầu đã làm gì?', 'Bóp nát quả cam', 'Bẻ gãy thanh kiếm', 'Đốt lá cờ', 'Bỏ về quê'],
    ['vk_binhthan', 3, 'Lá cờ của Hoài Văn Hầu đề mấy chữ vàng?', 'Sáu chữ', 'Hai chữ', 'Bốn chữ', 'Tám chữ'],
    ['vk_dienhong', 1, 'Ở hội nghị Diên Hồng, các bô lão đồng thanh hô gì?', 'Đánh!', 'Hòa!', 'Rút!', 'Hàng!'],
    ['vk_dienhong', 2, 'Ai mời các bô lão về dự hội nghị Diên Hồng?', 'Thượng Hoàng', 'Ngô Vương', 'Đinh Vương', 'Lý Vương'],
    ['vk_dienhong', 3, 'Điện Diên Hồng ở đâu?', 'Kinh thành Thăng Long', 'Vạn Kiếp', 'Hoa Lư', 'Bạch Đằng'],
    ['vk_hich', 1, 'Bài "Hịch tướng sĩ" do ai viết?', 'Trần Tướng Quân', 'Lý Tướng Quân', 'Ngô Tướng Quân', 'Thập Đạo Tướng Quân'],
    ['vk_hich', 2, 'Quân sĩ nhà Trần thích hai chữ gì lên cánh tay?', 'Sát Thát', 'Trung Hiếu', 'Bình An', 'Đại Việt'],
    ['vk_hich', 3, 'Sách binh pháp của Trần Tướng Quân về sau được gọi là gì?', 'Binh thư yếu lược', 'Đại Việt sử ký', 'Lĩnh Nam chích quái', 'Bình Ngô đại cáo'],
    ['vk_vandon', 1, 'Kế "vườn không nhà trống" nhằm làm gì?', 'Để giặc thiếu lương, không có chỗ dựa', 'Để dân đi buôn bán', 'Để xây thành mới', 'Để mở hội'],
    ['vk_vandon', 2, 'Ai chặn đánh đoàn thuyền lương của giặc ở Vân Đồn?', 'Nhân Huệ Vương', 'Hoài Văn Hầu', 'Phạm Điện Súy', 'Bảo Nghĩa Vương'],
    ['vk_vandon', 3, 'Trận Vân Đồn đánh vào thứ gì của giặc?', 'Đoàn thuyền lương', 'Kinh thành giặc', 'Đàn ngựa chiến', 'Kho vũ khí trên núi'],
    ['vk_bachdang', 1, 'Trận Bạch Đằng của nhà Trần diễn ra năm nào?', '1288', '938', '981', '1077'],
    ['vk_bachdang', 2, 'Trận Bạch Đằng năm 1288 dùng cách đánh giống trận nào trước đó?', 'Bạch Đằng năm 938', 'Như Nguyệt năm 1077', 'Chi Lăng năm 1427', 'Đống Đa năm 1789'],
    ['vk_bachdang', 3, 'Đền Kiếp Bạc thờ ai?', 'Trần Tướng Quân', 'Ngô Tướng Quân', 'Lý Tướng Quân', 'Đinh Vương']
  ];
  const addBank = () => { try { if (HK.THI && Array.isArray(HK.THI.bank) && !HK.THI.bank.some(r => r[0] === 'vk_lucdau')) HK.THI.bank.push(...BANK_ADD); } catch (e) { console.warn('vankiep: ngân hàng đề', e); } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', addBank); else setTimeout(addBank, 0);

  // ---- bản đồ thế giới: cấp vào Vạn Kiếp ----
  HK.MAPLV = Object.assign(HK.MAPLV || {}, { vankiep: 50 });

  // ---- Thăng Long: thêm thuyền xuôi Lục Đầu (mở sau q79), đứng cạnh Thuyền Về Hoa Lư ----
  const TLM = HK.MAPS && HK.MAPS.thanglong;
  if (TLM && !TLM._vkBoat) {
    TLM._vkBoat = true; const b0 = TLM.build;
    TLM.build = async function (WD) {
      const r = await b0.apply(this, arguments);
      try {
        const L = (WD.npcs || []).find(n => n.id === 'thuyenvehl') || (WD.npcs || []).find(n => n.id === 'dotl');
        if (L && !WD.npcs.some(n => n.id === 'thuyenlucdau')) {
          let x = L.x + 300, z = L.z + 60;
          for (let t = 0; t < 40 && WD.blocked(x, z); t++) { const a = t * 2.4, d = 60 + t * 25; x = L.x + 300 + Math.cos(a) * d; z = L.z + 60 + Math.sin(a) * d; }
          WD.npcs.push({ id: 'thuyenlucdau', name: 'Thuyền Xuôi Lục Đầu', x, z, face: -Math.PI * 0.4, body: 'glb/onglai~h200',
            travel: { map: 'vankiep', entry: 'ben', need: 'q79', ask: 'Xuôi sông Đuống về Lục Đầu Giang?', sub: 'Thuyền xuôi sông Đuống về ngã sáu sông. Sương mù dày đặc, mặt trống rung lên; khi sương tan, đã tới Bến Lục Đầu.', yes: 'Lên thuyền',
              lines: [['Thuyền Xuôi Lục Đầu', 'Xuôi sông Đuống là tới ngã sáu sông Lục Đầu.']] } });
        }
      } catch (e) { console.warn('vankiep: thuyền Thăng Long', e); }
      return r;
    };
  }
})(window.HK);
