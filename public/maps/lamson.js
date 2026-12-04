/* =====================================================================
   maps/lamson.js — CHƯƠNG 9: LAM SƠN – ẢI CHI LĂNG (1407–1428) · khởi nghĩa Lam Sơn
   Một tệp gồm cả bản đồ lẫn nội dung (trang game ở giới hạn số tệp).
   Bản đồ ghép hai vùng đất của cuộc khởi nghĩa thành một (cách điệu): Lam Sơn bên sông Chu ở phía nam, ải Chi Lăng ở phía bắc.
     Tây nam   : Bến Sông Chu (tới từ Vạn Kiếp), thành đá Tây Đô bỏ hoang (nhà Hồ, 1397).
     Nam       : làng Lam Sơn, ruộng bên sông Chu; đông nam là đồn giặc bên kia suối Lam.
     Giữa      : rừng Lam Sơn, trại nghĩa quân, bãi thề Lũng Nhai, lều của Ức Trai Tiên Sinh.
     Đông      : núi Chí Linh — vòng núi đá, trong có thung giấu quân.
     Bắc       : ải Chi Lăng — đường độc đạo kẹp giữa hai dãy vách đá vôi; đồi cờ hiệu, gờ đá phía đông.
   TRẬN CHI LĂNG (sau q117): đoàn quân giặc tiến vào ải; cờ hiệu phất lên, đá lăn từ hai vách, tên bắn ra, đoàn quân rối loạn.
   Toạ độ là đv thế giới (không nhân K).
   ===================================================================== */
(function (HK) {
  'use strict';
  const W = 16000, H = 16000;
  const KIT = HK.DTKIT;
  const U = { uT: { value: 0 } };
  const R = HK.seeded(1427), sr = (a, b) => a + R() * (b - a), pick = a => a[(R() * a.length) | 0];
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

  // ======================= SÔNG, SUỐI =======================
  const RIV = {
    chu: chaikin([[-600, 12900], [2500, 12500], [5000, 12900], [7600, 12600], [10200, 13000], [12800, 12700], [16600, 13100]], 2),   // sông Chu
    lam: chaikin([[7300, 7700], [7000, 9200], [7500, 10600], [7300, 11800], [7600, 12600]], 2)                                     // suối Lam
  };
  const RIVD = {}; for (const k in RIV) RIVD[k] = segIndexC(toSegs(RIV[k]), 900);
  const BRIDGES = [{ x0: 7050, z0: 11270, x1: 7750, z1: 11330, name: 'Cầu Suối Lam' }].map(b => Object.assign(b, { x: (b.x0 + b.x1) / 2, z: (b.z0 + b.z1) / 2, L: hyp(b.x1 - b.x0, b.z1 - b.z0), a: Math.atan2(b.z1 - b.z0, b.x1 - b.x0) }));
  const narrow = (x, z) => { let k = 1; for (const b of BRIDGES) { const d = hyp(x - b.x, z - b.z); if (d < 700) k = Math.min(k, 0.75 + 0.25 * sm(200, 700, d)); } return k; };
  const HW = { chu: (x, z) => 300 + 40 * Math.sin(x / 900), lam: (x, z) => (95 + 25 * Math.sin(z / 600)) * narrow(x, z) * sm(7500, 8400, z + 400) + 30 };
  const riverD = (x, z) => { let d = 1e9; for (const k in RIV) d = Math.min(d, RIVD[k](x, z) - HW[k](x, z)); return d; };
  const waterD = riverD;
  const inWater = (x, z, pad) => waterD(x, z) < (pad || 0);
  const onBridge = (x, z, p) => BRIDGES.some(b => segD(x, z, b.x0, b.z0, b.x1, b.z1) < 78 + (p || 0));
  const chuZ = x => { const L = RIV.chu; for (let i = 0; i < L.length - 1; i++) { const a = L[i], b = L[i + 1]; if (x >= a[0] && x <= b[0]) return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0] || 1); } return 12800; };

  // ---- các nơi chính ----
  const BEN = { x: 3300, z: 12000 };            // Bến Sông Chu (tới từ Vạn Kiếp)
  const SPAWN = { x: 3560, z: 11700 };
  const TAYDO = { x: 1750, z: 10500, r: 950 };  // thành đá Tây Đô bỏ hoang
  const VIL = { x: 5600, z: 11250, r: 800 };    // làng Lam Sơn
  const DON = { x: 11300, z: 11250, r: 850 };   // đồn giặc
  const CAMP = { x: 5200, z: 8400, r: 800 };    // trại nghĩa quân trong rừng Lam Sơn
  const LUNG = { x: 3200, z: 7650 };            // bãi thề Lũng Nhai
  const HUT = { x: 4400, z: 6300 };             // lều Ức Trai Tiên Sinh
  const LEAF = { x: 3650, z: 5750 };            // cây có lá ăn chữ
  const RUNG = { x: 6000, z: 6900, rx: 2700, rz: 1700 };   // rừng Lam Sơn
  const CL = { x: 11700, z: 7800, r: 1700 };    // núi Chí Linh
  const HIDE = { x: 11550, z: 8050 };           // thung giấu quân trong núi Chí Linh
  const AIS = { x: 8000, z: 5450 };             // cửa nam ải Chi Lăng
  const PASS = { x: 8000, z: 2800 };            // lòng ải
  const AIN = { x: 8000, z: 1150 };             // cửa bắc ải (giặc tới)
  const LEDGE = { x: 10100, z: 3000, r: 520 };  // gờ đá phía đông ải
  const FLAGH = { x: 9500, z: 4600 };           // đồi cờ hiệu
  const CMD = { x: 8650, z: 6050 };             // chỗ Lê Vương chỉ huy, phía nam ải
  const FIELDS = [{ x0: 4200, z0: 11900, x1: 6700, z1: 12300 }, { x0: 8300, z0: 11850, x1: 9900, z1: 12450 }, { x0: 2400, z0: 11200, x1: 3000, z1: 11700 }];
  const inField = (x, z, p) => FIELDS.some(f => x > f.x0 - (p || 0) && x < f.x1 + (p || 0) && z > f.z0 - (p || 0) && z < f.z1 + (p || 0));
  const inRung = (x, z, p) => { const u = (x - RUNG.x) / (RUNG.rx + (p || 0)), v = (z - RUNG.z) / (RUNG.rz + (p || 0)); return u * u + v * v < 1; };

  // ---- đường ----
  const BA = BRIDGES[0];
  const ROADS = [
    [[BEN.x, BEN.z], [4100, 11600], [VIL.x - 200, VIL.z + 50], [6400, 11250], [BA.x0, BA.z0], [BA.x1, BA.z1], [8700, 11300], [9800, 11300], [DON.x - 900, DON.z]],
    [[VIL.x, VIL.z - 300], [5500, 10200], [5300, 9300], [CAMP.x, CAMP.z + 450]],
    [[CAMP.x - 400, CAMP.z - 100], [4300, 8000], [LUNG.x + 300, LUNG.z + 50]],
    [[CAMP.x + 400, CAMP.z - 200], [6300, 7700], [7300, 7000], [8000, 6550], [AIS.x, AIS.z + 150], [8000, 4200], [8000, 2800], [8000, 1600], [AIN.x, 700]],
    [[8000, 6550], [9000, 6800], [9900, 7300], [10500, 7900], [HIDE.x - 300, HIDE.z]],
    [[BEN.x - 200, BEN.z - 100], [2600, 11300], [TAYDO.x + 500, TAYDO.z + 300]]
  ];
  const LANES = [
    [[LUNG.x + 100, LUNG.z - 250], [3700, 7000], [HUT.x - 200, HUT.z + 250], [LEAF.x + 200, LEAF.z + 150]],
    [[AIS.x + 300, AIS.z + 100], [8900, 5300], [FLAGH.x - 150, FLAGH.z + 250], [9900, 4200], [LEDGE.x - 100, LEDGE.z + 380]],
    [[CMD.x - 200, CMD.z + 150], [8150, 6450]],
    [[DON.x - 300, DON.z + 400], [10200, 12000], [9600, 11800]],
    [[VIL.x + 200, VIL.z + 300], [5600, 11850]],
    [[TAYDO.x, TAYDO.z + 400], [1300, 11300], [2200, 11500]]
  ];
  const segs = [], lsegs = [];
  ROADS.forEach(r => toSegs(chaikin(r, 2)).forEach(s => segs.push(s)));
  LANES.forEach(r => toSegs(chaikin(r, 2)).forEach(s => lsegs.push(s)));
  const roadD = KIT.segIndex(segs), laneD = KIT.segIndex(lsegs);
  const pathD = (x, z) => Math.min(roadD(x, z), laneD(x, z) + 30);
  const PLAY = (x, z) => x > 600 && x < 15400 && z > 500 && z < 13600 && !(z > chuZ(x) - 40);   // bờ bắc sông Chu

  // ---- núi đá vôi (ảnh tháp đá Võ Lâm 2): [x, z, r, h] ----
  const TOWERS = [];
  { const T = HK.seeded(1427), tr = (a, b) => a + T() * (b - a);
    for (let z = 300; z < 5300; z += tr(520, 720)) { TOWERS.push([tr(6500, 6950), z, tr(380, 560), tr(1500, 2400)]); TOWERS.push([tr(9050, 9450), z, tr(380, 560), tr(1500, 2400)]); }   // hai vách ải Chi Lăng
    for (let x = 600; x < 6200; x += tr(600, 900)) TOWERS.push([x, tr(-300, 500), tr(420, 640), tr(1200, 2000)]);
    for (let x = 10000; x < W + 600; x += tr(600, 900)) TOWERS.push([x, tr(-300, 600), tr(420, 640), tr(1200, 2000)]);
    for (let z = 1200; z < 4800; z += tr(700, 1000)) { TOWERS.push([tr(4600, 5800), z, tr(380, 560), tr(900, 1600)]); TOWERS.push([tr(11200, 15200), z, tr(380, 560), tr(900, 1700)]); }
    for (let a = 0; a < TAU; a += tr(0.38, 0.5)) { if (a > 2.2 && a < 3.2) continue; const rr = CL.r * tr(0.85, 1.05); TOWERS.push([CL.x + Math.cos(a) * rr, CL.z + Math.sin(a) * rr * 0.8, tr(360, 520), tr(1100, 1800)]); }   // vòng núi Chí Linh, chừa lối vào phía tây nam
    for (let z = 5800; z < 12000; z += tr(700, 1000)) TOWERS.push([tr(15000, 15700), z, tr(400, 600), tr(1000, 1700)]);
  }
  const towerD = (x, z) => { let d = 1e9; for (const t of TOWERS) if (!t.gone) d = Math.min(d, hyp(x - t[0], z - t[1]) - t[2]); return d; };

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
        '  float isS = 0.0;',   // 0 sông phù sa → 1 biển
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

  function mergeGeo(parts) {
    const P = [], N = [], C = [], UV = [];
    for (const { g, c } of parts) {
      const gg = g.index ? g.toNonIndexed() : g; gg.computeVertexNormals(); const p = gg.attributes.position, n = gg.attributes.normal, uv = gg.attributes.uv;
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); P.push(x, y, z); N.push(n.getX(i), n.getY(i), n.getZ(i)); const cc = typeof c === 'function' ? c(x, y, z) : c; C.push(cc[0] * LIT, cc[1] * LIT, cc[2] * LIT); UV.push(uv ? uv.getX(i) : 0, uv ? uv.getY(i) : 0); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2)); return g;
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
  let LIFE = null, MQ = null, SPARK = null, EVT = null, INIT = null, COL = null, ROCKS = null;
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
      { name: 'Bến Sông Chu', x: BEN.x, z: BEN.z, r: 500 }, { name: 'Thành Đá Tây Đô', x: TAYDO.x, z: TAYDO.z, r: TAYDO.r + 300 },
      { name: 'Làng Lam Sơn', x: VIL.x, z: VIL.z, r: VIL.r + 300 }, { name: 'Đồn Giặc Bên Suối Lam', x: DON.x, z: DON.z, r: DON.r + 300 },
      { name: 'Trại Nghĩa Quân Lam Sơn', x: CAMP.x, z: CAMP.z, r: CAMP.r + 300 }, { name: 'Bãi Thề Lũng Nhai', x: LUNG.x, z: LUNG.z, r: 650 },
      { name: 'Lều Ức Trai', x: HUT.x, z: HUT.z, r: 500 }, { name: 'Rừng Lam Sơn', x: RUNG.x, z: RUNG.z, r: RUNG.rx },
      { name: 'Núi Chí Linh', x: CL.x, z: CL.z, r: CL.r + 400 }, { name: 'Thung Giấu Quân', x: HIDE.x, z: HIDE.z, r: 700 },
      { name: 'Cửa Ải Chi Lăng', x: AIS.x, z: AIS.z, r: 700 }, { name: 'Ải Chi Lăng', x: PASS.x, z: PASS.z, r: 2300 },
      { name: 'Đồi Cờ Hiệu', x: FLAGH.x, z: FLAGH.z, r: 450 }, { name: 'Gờ Đá Phía Đông', x: LEDGE.x, z: LEDGE.z, r: LEDGE.r + 200 },
      { name: 'Sông Chu', x: 8000, z: 12800, r: 8000 }, { name: 'Lam Sơn', x: W / 2, z: H / 2, r: 20000 }
    ];

    // ---- mặt nạ nền ----
    const MS = low ? 512 : 1024, ma = new Uint8ClampedArray(MS * MS * 4), mb = new Uint8ClampedArray(MS * MS * 4);
    const yards = [[BEN.x, BEN.z, 380, 0.55], [TAYDO.x, TAYDO.z, 900, 0.62], [VIL.x, VIL.z, 760, 0.45], [DON.x, DON.z, 900, 0.72], [CAMP.x, CAMP.z, 820, 0.6], [LUNG.x, LUNG.z, 520, 0.55],
      [HUT.x, HUT.z, 320, 0.5], [HIDE.x, HIDE.z, 600, 0.55], [AIS.x, AIS.z, 520, 0.6], [CMD.x, CMD.z, 380, 0.5], [FLAGH.x, FLAGH.z, 320, 0.5], [LEDGE.x, LEDGE.z, 480, 0.55]];
    const paint = () => {
      for (let j = 0; j < MS; j++) for (let i = 0; i < MS; i++) {
        const x = (i + 0.5) / MS * W, z = (j + 0.5) / MS * H, p = (j * MS + i) * 4;
        const f1 = HK.fbm(x / 1500 + 4, z / 1500 - 2, 3), f2 = HK.fbm(x / 1100 + 13, z / 1100 - 4, 3), f3 = HK.fbm(x / 520 - 3, z / 520 + 11, 2);
        let dark = sm(0.0, 0.36, f1) * 0.7;
        const td = towerD(x, z); dark += 0.55 * sm(500, 60, td);
        if (inRung(x, z, 200)) dark += 0.42;
        dark += 0.3 * HK.softOut(PLAY, x, z);
        let dry = Math.max(sm(0.15, 0.45, f2) * 0.6, sm(0.3, 0.55, f3) * 0.4);
        if (z < 6000 && Math.abs(x - 8000) < 1500) dry = Math.max(dry, 0.5);   // lòng ải khô cỏ
        let dirt = sm(0.5, 0.7, f3) * 0.2;
        for (const y of yards) { const d = hyp(x - y[0], (z - y[1]) * 1.2); if (d < y[2]) dirt = Math.max(dirt, sm(y[2], y[2] * 0.4, d) * y[3] * (0.8 + 0.2 * HK.noise(x / 240, z / 240))); }
        dirt = Math.max(dirt, 0.6 * sm(260, 40, td) * (0.6 + 0.4 * HK.noise(x / 200, z / 200)));
        const rd = roadD(x, z), ld = laneD(x, z);
        const rw = 64 + 14 * HK.noise(x / 420 + 1.3, z / 420 - 7.1), lw = 36 + 9 * HK.noise(x / 300 - 4.2, z / 300 + 2.6);
        const rsR = rw - rd, rsL = lw - ld, rs = Math.max(rsR, rsL);
        let mud = 0, wet = 0;
        let wd0 = waterD(x, z); if (wd0 < 320) wd0 += 18 * HK.noise(x / 300 + 3.7, z / 300 - 1.9) + 6 * HK.noise(x / 95 - 8.1, z / 95 + 2.3);
        if (wd0 < 320) { wet = Math.max(wet, sm(320, 0, wd0) * 0.6); mud = Math.max(mud, sm(220, 0, wd0) * 0.72); }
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
    for (const [x0, z0, x1, z1] of [[-1000, 11400, W + 1000, H + 600], [6400, 7300, 8200, 12000]]) { const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0); g.rotateX(-Math.PI / 2); g.translate((x0 + x1) / 2, WATER_Y, (z0 + z1) / 2); const m = new THREE.Mesh(g, wm); m.renderOrder = -1.2; m.frustumCulled = false; scene.add(m); }
    WD.blockFn((x, z) => inWater(x, z, -25) && !onBridge(x, z));
    WD.blockFn((x, z) => !PLAY(x, z) && !onBridge(x, z));

    // ======================= CẢNH VẬT (ảnh) =======================
    const ADJK = { build: 1.0, prop: 1, tree: 0.93, bamboo: 0.93, bush: 0.85, grass: 0.75, flat: 1 };
    const ITEMS = [];
    const TALL = /^(hl_nui|hl_da6)/;
    const KEYP = []; { for (const L of ROADS) for (let i = 0; i < L.length - 1; i++) { const n = Math.max(1, Math.ceil(hyp(L[i + 1][0] - L[i][0], L[i + 1][1] - L[i][1]) / 120)); for (let j = 0; j < n; j++) KEYP.push([L[i][0] + (L[i + 1][0] - L[i][0]) * j / n, L[i][1] + (L[i + 1][1] - L[i][1]) * j / n]); }
      for (const v of Object.values(S0)) { if (typeof v[0] === 'number') KEYP.push(v); else for (const p of v) KEYP.push(p); }
      for (const b of BRIDGES) KEYP.push([b.x, b.z]);
      for (const p of [BEN, SPAWN, TAYDO, VIL, DON, CAMP, LUNG, HUT, LEAF, HIDE, AIS, PASS, LEDGE, FLAGH, CMD]) KEYP.push([p.x, p.z]); }
    const hides = (k, x, z, s) => { const e = SP.man[k]; if (!e) return false; const w = e.w * s * 0.36, d = e.h * s * 0.88 / 0.613; return KEYP.some(p => Math.abs(p[0] - x) < w && p[1] < z - 20 && p[1] > z - d); };
    for (const T of TOWERS) { const k0 = T[3] > 1600 ? 'hl_nui0' : T[3] > 800 ? 'hl_nui4' : 'hl_nui3', e0 = SP.man[k0]; if (e0 && hides(k0, T[0], T[1], HK.clamp(T[3] / e0.h, 0.35, 2.6))) T.gone = 1; }
    const A = (k, x, z, o) => { o = o || {}; if (!has(k)) return null; const e = SP.man[k];
      if ((o.tall || TALL.test(k)) && !o.nohide && hides(k, x, z, o.s || 1)) return null;
      const hl = k.startsWith('hl_') || k.startsWith('dc_hl_'), o2 = Object.assign(hl ? { raw: true } : {}, o, { s: (o.s || 1) * (hl ? 1 : ADJK[e.k] || 1) });
      const it = SP.add(k, x, z, o2); if (!it) return null; const d = { key: k, x, z, s: it.s, flip: it.flip, e: it.e, o }; ITEMS.push(d); return d; };
    const FREE = new Map(), cellK = (x, z) => Math.floor(x / 160) + ',' + Math.floor(z / 160);
    const mark = (x, z, r) => { for (let i = Math.floor((x - r) / 160); i <= Math.floor((x + r) / 160); i++) for (let j = Math.floor((z - r) / 160); j <= Math.floor((z + r) / 160); j++) FREE.set(i + ',' + j, 1); };
    const free = (x, z) => !FREE.has(cellK(x, z));
    const KEEP = [[SPAWN.x, SPAWN.z, 420], [BEN.x, BEN.z, 360], [CAMP.x, CAMP.z + 350, 480], [LUNG.x, LUNG.z, 420], [HUT.x, HUT.z + 150, 300], [LEAF.x, LEAF.z, 220], [HIDE.x, HIDE.z, 480], [AIS.x, AIS.z, 420], [CMD.x, CMD.z, 380], [FLAGH.x, FLAGH.z, 300], [LEDGE.x, LEDGE.z, 380]];
    for (const [x, z, r] of KEEP) mark(x, z, r);
    for (const b of BRIDGES) { mark(b.x0, b.z0, 160); mark(b.x1, b.z1, 160); }
    const okSpot = (x, z, rd) => PLAY(x, z) && !inWater(x, z, 60) && pathD(x, z) > (rd || 90) && towerD(x, z) > 40 && !WD.blocked(x, z) && free(x, z) && !onBridge(x, z, 80);

    { const RP = HK.seeded(6465); for (const f of FIELDS) paddies(A, f, RP); }

    // ---- thành đá Tây Đô bỏ hoang: cổng đá, tường đổ, đá vỡ rêu phủ ----
    A('hl_cong', TAYDO.x, TAYDO.z - 180, { s: 0.8, shrink: 0.98 });
    { const P0 = [[-900, -420, 0], [-1500, -120, 1], [800, -360, 0], [1450, 60, 1]]; for (const [dx, dz, f] of P0) A(R() < 0.5 ? 'tuong_gach_1' : 'tuong_gach_3', TAYDO.x + dx, TAYDO.z + dz, { s: 0.95, flip: !!f }); }
    for (let k = 0; k < 16; k++) { const a = sr(0, TAU), d = sr(300, TAYDO.r), x = TAYDO.x + Math.cos(a) * d, z = TAYDO.z + Math.sin(a) * d * 0.7; if (okSpot(x, z, 80)) A(pick(['hl_da0', 'hl_da1', 'hl_da2', 'hl_da5', 'hl_reu0', 'hl_reu1', 'hl_reu2', 'da_reu', 'hl_vun0', 'hl_vun2'].filter(has)), x, z, { s: sr(0.7, 1.0), flip: R() < 0.5, block: false }); }
    for (const [dx, dz] of [[-600, 300], [700, 380], [-200, -900]]) A(pick(['gao', 'da', 'xanh1']), TAYDO.x + dx, TAYDO.z + dz, { s: 1.0, flip: dx > 0 });
    // ---- bến sông Chu ----
    A('cong_ben', BEN.x + 160, BEN.z - 160, { s: 2.0 });
    for (const [dx, dz, k] of [[-460, -120, 'mai_tranh'], [480, -60, 'leu_tranh']]) A(k, BEN.x + dx, BEN.z + dz, { s: 0.85, flip: dx > 0 });
    for (const [x, k, f] of [[BEN.x - 300, 'dt_mui0', 0], [BEN.x + 420, 'dt_nan1', 1], [VIL.x + 300, 'thuyen_chai', 1], [9400, 'dt_nan0', 0]]) { const z = chuZ(x) - 140; if (inWater(x, z, -40)) A(k, x, z, { s: 0.9, flip: !!f, block: false, refl: true }); }
    // ---- làng Lam Sơn ----
    const HOUSES = ['mai_tranh', 'nha_san', 'leu_tranh', 'mai_tranh', 'ml_nsan0', 'ml_nsan1', 'leu_go', 'nt_dan1'];
    { let n = 0; for (let t = 0; t < 400 && n < 10; t++) { const a = sr(0, TAU), d = Math.sqrt(R()) * VIL.r, x = VIL.x + Math.cos(a) * d, z = VIL.z + Math.sin(a) * d * 0.8; if (!okSpot(x, z, 150) || hyp(x - VIL.x, z - VIL.z) < 200 || hides('mai_tranh', x, z, 1)) continue; A(pick(HOUSES), x, z, { s: sr(0.8, 0.92), flip: R() < 0.5 }); mark(x, z, 240); n++;
      for (let k = 0; k < 2; k++) { const px = x + sr(-260, 260), pz = z + sr(120, 300); if (okSpot(px, pz, 80)) A(pick(['chum_nuoc', 'dong_rom', 'ro_tre', 'cui', 'thung_thoc', 'day_phoi', 'rao_tre']), px, pz, { flip: R() < 0.5 }); } } }
    A('gieng_co', VIL.x + 40, VIL.z + 60, {}); A('da', VIL.x - 420, VIL.z - 360, { s: 1.05 });
    // ---- đồn giặc bên suối Lam: rào cọc, chòi canh, lán, cờ đen ----
    A('doanh_trai', DON.x + 80, DON.z - 380, { s: 0.75 });
    for (const [dx, dz, k] of [[-620, 260, 'nt_thapcanh'], [640, 280, 'nt_thapcanh'], [-300, 460, 'leu_go'], [360, 520, 'nt_dan2']]) A(k, DON.x + dx, DON.z + dz, { s: 0.82, flip: dx > 0 });
    for (let a = 0; a < TAU; a += TAU / 28) { const x = DON.x + Math.cos(a) * (DON.r + 120), z = DON.z + Math.sin(a) * (DON.r * 0.72 + 80); if (pathD(x, z) > 130 && !inWater(x, z, 40)) A('rao_coc', x, z, { s: 0.9, flip: Math.cos(a) > 0 }); }
    for (const [dx, dz] of [[-160, 380], [200, 300], [0, 640]]) A(pick(['bd_coden', 'gia_vk', 'bep_lua', 'cho_co'].filter(has)), DON.x + dx, DON.z + dz, { flip: dx > 0 });
    mark(DON.x, DON.z + 200, 520);
    // ---- trại nghĩa quân trong rừng ----
    for (const [dx, dz, k, f] of [[-620, -320, 'nt_dan1', 0], [600, -300, 'nt_dan2', 1], [-900, 200, 'leu_tranh', 0], [880, 220, 'leu_go', 1], [0, -620, 'nt_sanlon', 0], [1100, -760, 'nt_thapcanh', 1]]) A(k, CAMP.x + dx, CAMP.z + dz, { s: 0.82, flip: !!f });
    A('trong_cai', CAMP.x + 260, CAMP.z + 80, { s: 0.9 });
    for (const [dx, dz] of [[-300, 300], [300, 340], [-560, 480], [560, 520]]) A(pick(['gia_vk', 'bu_nhin', 'bia_tap', 'ml_vukhi', 'cho_co']), CAMP.x + dx, CAMP.z + dz, { flip: dx > 0 });
    for (let a = 0; a < TAU; a += TAU / 24) { const x = CAMP.x + Math.cos(a) * (CAMP.r + 160), z = CAMP.z + Math.sin(a) * (CAMP.r * 0.72 + 100); if (pathD(x, z) > 130 && okSpot(x, z, 0)) A('rao_tre', x, z, { s: 0.9, flip: Math.cos(a) > 0 }); }
    mark(CAMP.x, CAMP.z, 700);
    // ---- bãi thề Lũng Nhai: cây đa, bia đá, đuốc ----
    A('da', LUNG.x - 160, LUNG.z - 420, { s: 1.25 }); A('hl_bia', LUNG.x + 60, LUNG.z - 160, {});
    for (const [dx, dz] of [[-320, 60], [320, 60]]) A('den_da', LUNG.x + dx, LUNG.z + dz, { flip: dx > 0 });
    // ---- lều Ức Trai, cây lá ăn chữ ----
    A('leu_tranh', HUT.x + 60, HUT.z - 200, { s: 0.85 }); A('gia_chu', HUT.x + 380, HUT.z + 60, { s: 0.85 }); A('chum_nuoc', HUT.x - 260, HUT.z - 40, {});
    A('hoe', LEAF.x - 60, LEAF.z - 220, { s: 1.15 });
    // ---- thung giấu quân trong núi Chí Linh ----
    for (const [dx, dz, k, f] of [[-300, -300, 'leu_go', 0], [320, -260, 'leu_tranh', 1], [-520, 160, 'nt_dan2', 0]]) A(k, HIDE.x + dx, HIDE.z + dz, { s: 0.8, flip: !!f });
    for (const [dx, dz] of [[120, 260], [-200, 340], [420, 200]]) A(pick(['bep_lua', 'chum_nuoc', 'dong_rom', 'gia_vk']), HIDE.x + dx, HIDE.z + dz, { flip: dx > 0 });
    // ---- cửa ải, đồi cờ hiệu, gờ đá, chỗ chỉ huy ----
    A('nt_thapcanh', AIS.x - 420, AIS.z + 60, { s: 0.85 }); A('trong_cai', AIS.x + 360, AIS.z + 120, { s: 0.9 });
    for (const [dx, dz] of [[-260, 300], [260, 320]]) A('cho_co', AIS.x + dx, AIS.z + dz, { flip: dx > 0 });
    A('cot_co', FLAGH.x + 160, FLAGH.z - 120, { s: 0.75 });
    A('nt_dan1', CMD.x + 300, CMD.z - 260, { s: 0.8, flip: true }); A('gia_vk', CMD.x - 280, CMD.z + 60, {});
    for (const [dx, dz, k] of [[-260, -200, 'hl_da6'], [260, -160, 'hl_da3'], [0, 200, 'hl_reu0']]) A(k, LEDGE.x + dx, LEDGE.z + dz, { s: 0.8, flip: dx > 0, block: false });
    A('leu_go', LEDGE.x + 120, LEDGE.z - 260, { s: 0.7 });
    // phục binh nấp hai bên ải: cờ, đá chất sẵn trên chân vách
    for (let z = 1400; z < 4600; z += 560) for (const sd of [-1, 1]) { const x = 8000 + sd * sr(560, 720); if (okSpot(x, z, 140)) A(pick(['cho_co', 'hl_da1', 'hl_da2', 'hl_reu1', 'bui1']), x, z, { flip: sd > 0, block: false }); }

    // ---- rừng Lam Sơn: cây cổ thụ, tre, chuối rừng ----
    const FOREST = ['xanh1', 'xanh2', 'xanh3', 'gao', 'da', 'hoe', 'sw_cayto', 'caynho', 'v2_cay0', 'v2_cay1', 'v2_cay2', 'ml_du', 'dt_sam1', 'dt_sam2'].filter(has);
    const TRE = ['tre1', 'tre3', 'tre4', 'tre5', 'v2_tre0'].filter(has);
    { let n = 0; for (let t = 0; t < 9000 && n < (low ? 110 : 220); t++) { const x = RUNG.x + sr(-RUNG.rx, RUNG.rx), z = RUNG.z + sr(-RUNG.rz, RUNG.rz); if (!inRung(x, z) || !okSpot(x, z, 140) || hyp(x - CAMP.x, z - CAMP.z) < CAMP.r + 200) continue; A(R() < 0.25 ? pick(TRE) : pick(FOREST), x, z, { s: sr(0.9, 1.2), flip: R() < 0.5 }); mark(x, z, 100); n++; } }
    // ---- núi đá vôi: cụm tháp đá vẽ (Võ Lâm 2) ----
    { const BIG = ['hl_nui0', 'hl_nui1', 'hl_nui2', 'hl_nui6'], MID = ['hl_nui4', 'hl_nui5', 'hl_nui6', 'hl_nui7', 'hl_nui2'], LOW = ['hl_nui3', 'hl_nui7', 'hl_nui4', 'hl_da0'];
      const RT = HK.seeded(7721), rr = (a, b) => a + RT() * (b - a), pk = L => L[(RT() * L.length) | 0];
      for (const T of TOWERS) { const [x, z, r, h] = T; if (T.gone) continue; WD.blockCircle(x, z, r * 0.9);
        const L = h > 1600 ? BIG : h > 800 ? MID : LOW, n = Math.max(1, Math.min(4, Math.round(r / 210)));
        for (let i = 0; i < n; i++) { const a = rr(0, TAU), d = i ? rr(0.25, 0.6) * r : rr(0, 0.15) * r, k = pk(L), e = SP.man[k]; if (!e) continue;
          const hh = h * (i ? rr(0.55, 0.85) : rr(0.9, 1.05)), sc = HK.clamp(hh / e.h, 0.35, 2.6);
          A(k, x + Math.cos(a) * d, z + Math.sin(a) * d * 0.6, { s: sc, flip: RT() < 0.5, block: false, tall: true }); }
        if (!low) for (let i = 0; i < 2; i++) { const a = rr(Math.PI * 0.15, Math.PI * 0.85), d = r * rr(0.7, 1.0); A(pick(['bd_vet0', 'bui1', 'v2_bui0', 'hl_reu0', 'hl_da1', 'tre3'].filter(has)), x + Math.cos(a) * d, z + Math.sin(a) * d * 0.6, { block: false, s: rr(0.8, 1.1) }); } } }
    // ---- lau ven sông, cây khắp nơi ----
    const LAU = ['dt_lauy0', 'dt_lauy1', 'dt_lauy2', 'dt_lauv0', 'dt_lauv1', 'lau1', 'lau2', 'v2_lau0', 'v2_lau1'].filter(has);
    { let n = 0; for (let t = 0; t < 6000 && n < (low ? 80 : 160); t++) { const x = sr(800, 15200), z = sr(6500, 13400), d = waterD(x, z); if (d < 10 || d > 170 || !PLAY(x, z) || pathD(x, z) < 70 || onBridge(x, z, 120) || !free(x, z)) continue; A(pick(LAU), x, z, { block: false, s: sr(0.85, 1.2), flip: R() < 0.5 }); n++; } }
    const TREES = ['xanh1', 'xanh2', 'xanh3', 'bang', 'hoe', 'caynho', 'lieu', 'v2_cay0', 'v2_cay1', 'v2_cay2', 'sw_cayto', 'ml_du', 'ml_banglang'].filter(has);
    { let n = 0; for (let t = 0; t < 9000 && n < (low ? 110 : 200); t++) { const x = sr(700, 15300), z = sr(600, 13400); if (!okSpot(x, z, 150) || inField(x, z, 120) || inRung(x, z) || hyp(x - DON.x, z - DON.z) < DON.r + 300 || hyp(x - TAYDO.x, z - TAYDO.z) < TAYDO.r || (z < 6000 && Math.abs(x - 8000) < 900)) continue;
      const near = towerD(x, z) < 500; if (!near && R() < 0.5) continue; A(pick(TREES), x, z, { s: sr(0.85, 1.12), flip: R() < 0.5 }); mark(x, z, 120); n++; } }
    const BUSH = ['bui1', 'bui2', 'bui3', 'bui4', 'v2_bui0', 'v2_bui1', 'v2_bui2', 'v2_bv0', 'v2_bv2'].filter(has);
    const GRASS = ['co1', 'co2', 'co3', 'co4', 'v2_co0', 'v2_co1', 'v2_co2', 'sw_duongxi', 'hoacuc', 'hoatrang', 'ml_duongxi1', 'ml_covang', 'v2_hoa0', 'v2_hoa1'].filter(has);
    { let n = 0; for (let t = 0; t < 14000 && n < (low ? 200 : 380); t++) { const x = sr(700, 15300), z = sr(600, 13400); if (!okSpot(x, z, 60) || inField(x, z, 20)) continue; A(R() < 0.25 ? pick(BUSH) : pick(GRASS), x, z, { block: false, s: sr(0.85, 1.15), flip: R() < 0.5 }); n++; } }
    const D = (k, x, z, s) => A(k, x, z, { block: false, s: s || sr(0.8, 1.2), flip: R() < 0.5 });
    { let n = 0; for (let t = 0; t < 5000 && n < (low ? 50 : 90); t++) { const T = TOWERS[(R() * TOWERS.length) | 0]; if (T.gone) continue; const a = sr(0, Math.PI), d = T[2] + sr(20, 260), x = T[0] + Math.cos(a) * d, z = T[1] + Math.sin(a) * d * 0.8; if (!PLAY(x, z) || inWater(x, z, 30) || pathD(x, z) < 90) continue; D(pick(['hl_vun0', 'hl_vun1', 'hl_vun2', 'hl_vun3', 'dc_dasoi', 'dc_datda'].filter(has)), x, z); n++; } }
    for (const [ax0, az0, bx, bz] of segs) { const L = hyp(bx - ax0, bz - az0); if (L < 1) continue; const nx = -(bz - az0) / L, nz = (bx - ax0) / L;
      for (let t = 0; t < L; t += sr(520, 900)) { const sd = R() < 0.5 ? -1 : 1, off = sr(90, 140), x = ax0 + (bx - ax0) * t / L + nx * off * sd, z = az0 + (bz - az0) * t / L + nz * off * sd; if (PLAY(x, z) && !inWater(x, z, 40) && !inField(x, z, 20) && !onBridge(x, z, 100)) D(pick(['dc_ven', 'dc_soi2', 'dc_dasoi', 'dc_comanh', 'dc_co'].filter(has)), x, z); } }

    // ======================= 3D: CẦU SUỐI LAM =======================
    { const b = BA, parts = [], L = b.L + 60, Wd = 130;
      for (let u = -L / 2; u <= L / 2; u += 26) { const pk = new THREE.BoxGeometry(22, 6, Wd); pk.translate(u, 14, 0); const v = 0.86 + 0.14 * Math.sin(u * 0.37); parts.push({ g: pk, c: [0.74 * v, 0.6 * v, 0.44 * v] }); }
      for (const sd of [-1, 1]) { const rl = new THREE.BoxGeometry(L, 4, 4); rl.translate(0, 52, sd * Wd / 2); parts.push({ g: rl, c: [0.5, 0.38, 0.26] });
        for (let u = -L / 2; u <= L / 2; u += 90) { const p = new THREE.BoxGeometry(6, 54, 6); p.translate(u, 26, sd * Wd / 2); parts.push({ g: p, c: [0.46, 0.34, 0.22] }); const pl = new THREE.CylinderGeometry(7, 8, 70, 6); pl.translate(u, -20, sd * (Wd / 2 - 6)); parts.push({ g: pl, c: [0.4, 0.3, 0.2] }); } }
      const m = new THREE.Mesh(mergeGeo(parts), new THREE.MeshLambertMaterial({ vertexColors: true })); m.position.set(b.x, WATER_Y, b.z); m.rotation.y = -b.a; scene.add(m); }

    // ======================= TRẬN CHI LĂNG: ĐOÀN QUÂN GIẶC, ĐÁ LĂN =======================
    COL = makeColumn(scene); ROCKS = makeRocks(scene);

    // ---- bóng soi dưới nước ----
    SP.refl = low ? null : { y: WATER_Y, glsl: KIT.WATER_GL, uniforms: { tWM: { value: maskB }, uWS: { value: 1 / W } }, near: (x, z) => inWater(x, z, 230) };
    if (ASP) {
      let nG = 0, nC = 0;
      for (let z = 7000; z < H - 400; z += 160) for (let x = 400; x < W - 400; x += 160) {
        const jx = x + sr(-50, 50), jz = z + sr(-50, 50), d = waterD(jx, jz); if (d > -50 || d < -1500) continue;
        if (d > -140 && R() < (low ? 0.06 : 0.11) && nG < 140) { let nx = 0, nz = 0; for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; if (waterD(jx + Math.cos(a) * 120, jz + Math.sin(a) * 120) > 0) { nx += Math.cos(a); nz += Math.sin(a); } } const L = hyp(nx, nz); if (L > 0.5) { ASP.add(R() < 0.5 ? 'a_gon0' : 'a_gon1', jx, jz, { s: sr(0.9, 1.2), op: 0.75, rot: Math.atan2(nz, nx) }); nG++; } }
        else if (d < -200 && R() < 0.04 && nC < 14) { ASP.add('a_ca', jx, jz, { s: sr(0.8, 1.0), op: 0.7, flip: R() < 0.5 }); nC++; }
      }
      for (let i = 0; i < 6; i++) ASP.add('a_buom', VIL.x + sr(-900, 900), VIL.z + sr(-400, 600), { s: sr(0.8, 1.0) });
      for (const [x, z] of [[CAMP.x - 120, CAMP.z + 360], [HIDE.x + 60, HIDE.z + 200], [DON.x + 120, DON.z + 420], [LUNG.x, LUNG.z + 160], [AIS.x + 80, AIS.z + 380]]) ASP.add('a_lua', x, z, { s: 1.0 });
      ASP.build(scene, low); WD.asp = { nG, nC };
    }
    // ---- người làm việc (ảnh nhiều khung) ----
    const spot = (x, z, rad) => { for (let t = 0; t < 40; t++) { const a = R() * TAU, d = t ? R() * rad : 0, px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d; if (okSpot(px, pz, 60)) return [px, pz]; } return null; };
    const KD = 1.4;
    { let n = 0; for (let t = 0; t < 4000 && n < 3; t++) { const x = sr(2000, 12000), z = sr(11800, 13200), d = waterD(x, z); if (d > -55 || d < -150 || pathD(x, z) < 220) continue; KIT.bill(scene, 'buffalo', x / KD, z / KD); n++; } }
    { const p = spot(BEN.x - 120, BEN.z + 60, 80); if (p) KIT.bill(scene, 'washer', p[0] / KD, p[1] / KD); }
    { const p = spot(CAMP.x - 420, CAMP.z + 520, 80); if (p) KIT.bill(scene, 'cook', p[0] / KD, p[1] / KD); }
    { const p = spot(VIL.x + 160, VIL.z + 220, 120); if (p) KIT.bill(scene, 'pounder', p[0] / KD, p[1] / KD); }

    // ======================= VÙNG QUÁI =======================
    const S = () => HK.game && HK.game.dbg ? HK.game.dbg.save() : null;
    const qAt = (id, st) => { const s = S(); if (!s || !s.q) return false; const i = HK.QUESTS.findIndex(q => q.id === id); return i >= 0 && s.q.i === i && (!st || s.q.st === st); };
    const circ = (P, r) => (x, z) => hyp(x - P.x, (z - P.z) * 1.25) < r;
    const RUNGK = { x: 7400, z: 6400 }, CLK = { x: 10300, z: 8900 };
    const REG = [
      { id: 'donls', name: 'Đồn Giặc Bên Suối Lam', test: (x, z) => circ(DON, DON.r)(x, z) && pathD(x, z) > 40 && !inWater(x, z, 40), circle: [DON.x, DON.z, DON.r * 0.85], count: 14, mobs: [['linhgiac', 6], ['cunggiac', 3]], lv: [66, 68] },
      { id: 'runglam', name: 'Rừng Lam Sơn', test: (x, z) => circ(RUNGK, 800)(x, z) && pathD(x, z) > 60 && !inWater(x, z, 40), circle: [RUNGK.x, RUNGK.z, 700], count: 12, mobs: [['hvdothamls', 5], ['hoxamls', 2]], lv: [67, 69] },
      { id: 'vaychilinh', name: 'Chân Núi Chí Linh', test: (x, z) => circ(CLK, 750)(x, z) && pathD(x, z) > 50 && !inWater(x, z, 40), circle: [CLK.x, CLK.z, 650], count: 14, mobs: [['linhvay', 7]], lv: [69, 71] },
      { id: 'daiai', name: 'Cửa Bắc Ải Chi Lăng', test: (x, z) => hyp(x - AIN.x, (z - AIN.z - 300) * 1.2) < 700, circle: [AIN.x, AIN.z + 300, 600], count: 14, mobs: [['kybinhls', 7]], lv: [71, 73] },
      { id: 'vachda', name: 'Gờ Đá Phía Đông', test: (x, z) => hyp(x - LEDGE.x, z - LEDGE.z) < LEDGE.r, circle: [LEDGE.x, LEDGE.z, LEDGE.r * 0.7], count: 1, mobs: [['hvphuthuy9', 1]], lv: [74, 74], active: () => qAt('q116', 'go') },
      { id: 'longai', name: 'Lòng Ải Chi Lăng', test: (x, z) => Math.abs(x - PASS.x) < 450 && Math.abs(z - PASS.z) < 700, circle: [PASS.x, PASS.z, 420], count: 1, mobs: [['tuongvien', 1]], lv: [76, 76], active: () => qAt('q118', 'go') },
      { id: 'rungtc', name: 'Rừng Tre Bên Sông', test: (x, z) => hyp(x - 13200, (z - 11000) * 1.2) < 900 && !inWater(x, z, 40) && pathD(x, z) > 50, circle: [13200, 11000, 800], count: 12, mobs: [['hoxamls', 4], ['khils', 4]], lv: [66, 69] }
    ];
    WD.regions = REG.map(r => Object.assign({}, r));

    // ======================= NGƯỜI =======================
    WD.npcs = [
      { id: 'laidols', name: 'Ông Lái Đò Sông Chu', x: BEN.x - 240, z: BEN.z - 260, face: 0.5, body: 'glb/onglai~h40', q: 1 },
      { id: 'thuyenvevk', name: 'Thuyền Về Vạn Kiếp', x: BEN.x + 380, z: BEN.z - 300, face: -0.6, body: 'glb/onglai~h300',
        travel: { map: 'vankiep', entry: 'ben', ask: 'Theo thuyền về Lục Đầu Giang?', sub: 'Thuyền xuôi sông Chu ra biển rồi ngược về ngã sáu sông. Sương mù dày đặc, mặt trống rung lên; khi sương tan, đã tới Bến Lục Đầu.', yes: 'Lên thuyền',
          lines: [['Thuyền Về Vạn Kiếp', 'Mặt trống còn sáng thì sương còn dẫn đường.']] } },
      { id: 'bolaotd', name: 'Ông Lão Giữ Thành Đá', x: TAYDO.x + 260, z: TAYDO.z + 360, face: -0.3, body: 'glb/cugia~h40', q: 1 },
      { id: 'lanongls', name: 'Lão Nông Lam Sơn', x: VIL.x + 280, z: VIL.z + 380, face: 0.3, body: 'glb/laonong~h120', q: 1 },
      { id: 'levuong', name: 'Lê Vương', x: CAMP.x - 60, z: CAMP.z + 380, face: 0, body: 'glb/tuongngua~h20', q: 1 },
      { id: 'letuongls', name: 'Lê Tướng Quân', x: LUNG.x + 240, z: LUNG.z + 220, face: -0.3, body: 'glb/lactuong~h200', q: 1 },
      { id: 'uctrai', name: 'Ức Trai Tiên Sinh', x: HUT.x - 120, z: HUT.z + 260, face: 0.2, body: 'glb/quanvan~h30', q: 1 },
      { id: 'tuongcl', name: 'Tướng Giữ Núi Chí Linh', x: CLK.x - 220, z: CLK.z + 700, face: 0.4, body: 'glb/vosinh~h200', q: 1 },
      { id: 'levuongcl', name: 'Lê Vương', x: HIDE.x + 20, z: HIDE.z + 320, face: 0, body: 'glb/tuongngua~h20', q: 1 },
      { id: 'tuongai', name: 'Tướng Giữ Ải Chi Lăng', x: AIS.x + 220, z: AIS.z + 420, face: -0.3, body: 'glb/lactuong~h20', q: 1 },
      { id: 'levuong2', name: 'Lê Vương', x: CMD.x - 40, z: CMD.z + 300, face: -0.2, body: 'glb/tuongngua~h20', q: 1 },
      { id: 'baculs', name: 'Bà Cụ Làng Lam Sơn', x: VIL.x - 380, z: VIL.z + 300, face: 0.5, body: 'glb/bacu~h40' },
      { id: 'thosanls', name: 'Thợ Săn Rừng Lam', x: 12600, z: 10500, face: -0.4, body: 'glb/xathu~h200' },
      { id: 'comang', name: 'Cô Hái Măng', x: CAMP.x + 900, z: CAMP.z + 700, face: -0.5, body: 'glb/gainon~h80' },
      { id: 'thaythuocls', name: 'Thầy Thuốc Nghĩa Quân', x: CAMP.x + 620, z: CAMP.z + 420, face: -0.3, body: 'glb/thaycung~h40' }
    ];
    WD.folk = [
      { body: 'glb/vebinh~h20', x: CAMP.x - 300, z: CAMP.z + 520, face: 0.2 }, { body: 'glb/xathu~h200', x: CAMP.x + 260, z: CAMP.z + 560, face: -0.3 }, { body: 'glb/vosinh~h20', x: CAMP.x - 520, z: CAMP.z + 180, face: 0.5 },
      { body: 'glb/vosinh~h200', x: LUNG.x - 300, z: LUNG.z + 260, face: 0.4 }, { body: 'glb/vebinh~h200', x: LUNG.x + 40, z: LUNG.z + 360, face: 0 }, { body: 'glb/xathu~h20', x: LUNG.x - 80, z: LUNG.z + 120, face: 0.2 },
      { body: 'glb/vebinh~h20', x: HIDE.x - 300, z: HIDE.z + 260, face: 0.4 }, { body: 'glb/nubinh~h200', x: HIDE.x + 300, z: HIDE.z + 160, face: -0.4 },
      { body: 'glb/xathu~h200', x: AIS.x - 300, z: AIS.z + 300, face: 0.3 }, { body: 'glb/vosinh~h200', x: CMD.x + 200, z: CMD.z + 260, face: -0.4 },
      { body: 'glb/nongphu~h120', x: FIELDS[0].x0 + 300, z: FIELDS[0].z0 - 120, face: 0.3 }, { body: 'glb/gainon~h200', x: VIL.x - 200, z: VIL.z + 200, face: 0.6 }, { body: 'glb/ganhhang~h40', x: SPAWN.x + 600, z: SPAWN.z - 200, face: -0.7 }
    ];
    WD.objs = [
      { id: 'thanhda', name: 'Cổng Thành Đá', x: TAYDO.x - 40, z: TAYDO.z + 120, h: 260 },
      { id: 'bandaithe', name: 'Đàn Thề Lũng Nhai', x: LUNG.x, z: LUNG.z + 60, h: 160 },
      { id: 'lacay', name: 'Lá Cây Có Chữ', x: LEAF.x + 80, z: LEAF.z + 160, h: 140 },
      { id: 'cohieu', name: 'Cờ Hiệu Phục Binh', x: FLAGH.x - 60, z: FLAGH.z + 120, h: 260 },
      { id: 'kholuongls', name: 'Kho Lương Giấu Trong Rừng', x: CAMP.x + 260, z: CAMP.z - 260, h: 120 }
    ];
    { const NUDGE = { thuyenvevk: [80, 0], lanongls: [120, 0], thanhda: [37, 15], kholuongls: [80, 0] }; for (const n of WD.npcs.concat(WD.objs)) { const d = NUDGE[n.id]; if (d) { n.x += d[0]; n.z += d[1]; } } }
    // ======================= LẤP CHỖ TRỐNG =======================
    { const RF = HK.seeded(9128), rf = (a, b) => a + RF() * (b - a), pf = L => { L = L.filter(has); return L[(RF() * L.length) | 0]; };
      const Sc = 520, n = Math.ceil(W / Sc), occ = new Uint16Array(n * n);
      for (const it of SP.items) { if (!it.e || it.e.k === 'grass' || it.e.k === 'flat') continue; const i = Math.floor(it.x / Sc), j = Math.floor(it.z / Sc); if (i >= 0 && j >= 0 && i < n && j < n) occ[j * n + i]++; }
      const PLACES = [BEN, SPAWN, TAYDO, VIL, DON, CAMP, LUNG, HUT, LEAF, HIDE, AIS, CMD, FLAGH, LEDGE];
      const NP = WD.npcs.concat(WD.objs); for (const p of NP) KEYP.push([p.x, p.z]);
      for (const r of REG) KEYP.push([r.circle[0], r.circle[1]]);
      const farPl = (x, z, d) => PLACES.every(p => hyp(p.x - x, p.z - z) > d) && NP.every(p => hyp(p.x - x, p.z - z) > 360) && REG.every(r => hyp(r.circle[0] - x, r.circle[1] - z) > r.circle[2] + 150);
      const HOUSE = ['mai_tranh', 'leu_tranh', 'nha_san', 'kho_lua', 'mai_tranh', 'leu_tranh', 'nt_dan1', 'nt_dan2'];
      const FRUIT = ['chuoi1', 'chuoi2', 'sw_chuoi', 'sw_chuoi2', 'dua1', 'sw_cau', 'caynho', 'xanh3', 'sw_cay4'];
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
      const cells = []; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { let sN = 0; for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { const a = i + di, b = j + dj; if (a >= 0 && b >= 0 && a < n && b < n) sN += occ[b * n + a]; } if (occ[j * n + i] <= 1 && sN <= 7) cells.push([i, j]); }
      for (let i = cells.length - 1; i > 0; i--) { const j = (RF() * (i + 1)) | 0; [cells[i], cells[j]] = [cells[j], cells[i]]; }
      let nh = 0, nf = 0; const MAXH = low ? 14 : 28, MAXF = low ? 60 : 130;
      for (const [i, j] of cells) { if (nf >= MAXF) break; const x = (i + rf(0.3, 0.7)) * Sc, z = (j + rf(0.3, 0.7)) * Sc;
        if (!PLAY(x, z) || inWater(x, z, 170) || inField(x, z, 120) || !farPl(x, z, 650) || towerD(x, z) < 220 || (z < 6200 && Math.abs(x - 8000) < 1300)) continue;
        const pd = pathD(x, z), wild = z < 7000 || inRung(x, z, 300);
        if (!wild && pd > 340 && nh < MAXH && RF() < 0.55 && hamlet(x, z)) { nh++; nf++; continue; }
        if (RF() < (wild ? 0.1 : 0.3) ? orchard(x, z) : grove(x, z)) nf++; }
      // bờ nam sông Chu: xóm nhỏ, lũy tre, rừng (chỉ để nhìn, không tới được)
      let ns = 0;
      { const ok2 = (x, z) => z > chuZ(x) + 380 && z < H - 120 && x > 120 && x < W - 120 && !inWater(x, z, 100) && free(x, z) && !onBridge(x, z, 150);
        for (let t = 0, c = 0; t < 600 && c < (low ? 5 : 10); t++) { const x = rf(700, W - 700), z = chuZ(x) + rf(650, 1100), hk = pf(HOUSE); if (!hk || !ok2(x, z)) continue; if (A(hk, x, z, { block: false, flip: RF() < 0.5 })) { mark(x, z, 330); c++; ns++; const sd = RF() < 0.5 ? -1 : 1; const gx = x + sd * rf(380, 460), gz = z + rf(120, 220); if (ok2(gx, gz)) { A('dc_dat', gx, gz, { block: false }); for (let r = -1; r <= 1; r++) for (let q = -2; q <= 2; q++) A(pf(['cai', 'cai', 'ngo']), gx + q * 58 + r * 18, gz + r * 66, { block: false, flip: RF() < 0.5 }); mark(gx, gz, 220); } } }
        const st = low ? 470 : 340;
        for (let z = Math.floor(11800 / st) * st; z < H; z += st) for (let x = 0; x < W; x += st) { const px = x + rf(30, st - 30), pz = z + rf(30, st - 30); if (!ok2(px, pz)) continue; const nb = pz < chuZ(px) + 750, r = RF();
          const k = nb ? (r < 0.45 ? pf(BAMB) : r < 0.7 ? pf(FRUIT) : r < 0.82 ? pf(BUSH2) : pf(BIGT)) : (r < 0.5 ? pf(BIGT) : r < 0.72 ? pf(BAMB) : r < 0.9 ? pf(FRUIT) : pf(BUSH2));
          if (k && A(k, px, pz, { block: false, flip: RF() < 0.5, s: rf(0.85, 1.15) })) { mark(px, pz, 110); ns++; } } }
      HK.LS_FILL = { hamlets: nh, spots: nf, south: ns };
    }
    SP.build(scene, { low });

    // ---- đuốc, đèn đêm ----
    LIFE = { torch: null, t: 0 }; WD.life = LIFE;
    { const cp = Math.cos(SP.pitch), spi = Math.sin(SP.pitch), P3 = [], SZ = [], PH = [], R8 = HK.seeded(6802);
      const LAMP = { den_long: 0.8, den_da: 0.78, hl_den1: 0.72, den_tranh: 0.86 };
      for (const it of ITEMS) { const f = LAMP[it.key]; if (!f) continue; const Hh = it.e.h * it.s * (f - it.e.ay); P3.push(it.x, Hh * cp + 4, it.z - Hh * spi); SZ.push(150); PH.push(R8()); }
      for (const [x, z] of [[CAMP.x - 120, CAMP.z + 360], [HIDE.x + 60, HIDE.z + 200], [DON.x + 120, DON.z + 420], [LUNG.x - 320, LUNG.z + 260], [LUNG.x + 320, LUNG.z + 260], [AIS.x + 80, AIS.z + 380]]) { const Hh = 128; P3.push(x, Hh * cp + 4, z - Hh * spi); SZ.push(170); PH.push(R8()); }
      const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(P3, 3)); gg.setAttribute('aS', new THREE.Float32BufferAttribute(SZ, 1)); gg.setAttribute('aP', new THREE.Float32BufferAttribute(PH, 1));
      const tm = new THREE.ShaderMaterial({ uniforms: { uT: U.uT, uN: { value: 0 }, uScale: { value: 500 }, map: { value: HK.art.glow() } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
        vertexShader: 'attribute float aS, aP; uniform float uT, uN, uScale; varying float vF; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); float f = 0.8 + 0.12 * sin(uT * 0.011 + aP * 6.3) + 0.08 * sin(uT * 0.033 + aP * 17.0); vF = f * uN; gl_PointSize = uN < 0.01 ? 0.0 : aS * f * uScale / -mv.z; gl_Position = projectionMatrix * mv; }',
        fragmentShader: 'uniform sampler2D map; varying float vF; void main(){ vec4 c = texture2D(map, gl_PointCoord); float k = c.a * vF; if (k < 0.004) discard; vec3 col = mix(vec3(1.0, 0.42, 0.1), vec3(1.0, 0.86, 0.55), c.a * c.a); gl_FragColor = vec4(col * k, 1.0); }' });
      const pts = new THREE.Points(gg, tm); pts.frustumCulled = false; pts.renderOrder = 6; scene.add(pts); LIFE.torch = tm; }

    SPARK = sparkle(scene, WD.objs.filter(o => o.id === 'bandaithe' || o.id === 'lacay' || o.id === 'kholuongls' || o.id === 'thanhda'));
    WD.spawn = SPAWN;
    WD.entries = { ben: { x: SPAWN.x, z: SPAWN.z }, camp: { x: CAMP.x, z: CAMP.z + 900 }, ai: { x: CMD.x, z: CMD.z + 500 } };
    WD.zones = ZONES;
    WD.dbg = Object.assign(WD.dbg || {}, { lamson: true, items: ITEMS.length, inWater, pathD, waterD, roads: ROADS, lanes: LANES,
      P: { BEN, SPAWN, TAYDO, VIL, DON, CAMP, LUNG, HUT, LEAF, CL, HIDE, AIS, PASS, AIN, LEDGE, FLAGH, CMD }, startBattle: () => startBattle(), evt: () => EVT,
      ffBattle: ms => { for (let t = 0; t < ms && EVT && EVT.on; t += 50) battleStep(50); return EVT && { on: EVT.on, t: EVT.t }; } });
    WD.mini = miniMap(ITEMS);
    if (!HK.R._lsCam) { HK.R._lsCam = true; const uc = HK.R.updateCamera; HK.R.updateCamera = function (dt, x, y, z) { if (EVT && EVT.cam && HK.world && HK.world.dbg && HK.world.dbg.lamson) { const c = HK.cam, d0 = c.dist, p0 = c.pitch; c.dist = 2350; c.pitch = 0.7; const r = uc.call(this, dt, EVT.cam.x, 0, EVT.cam.z); c.dist = d0; c.pitch = p0; return r; } return uc.call(this, dt, x, y, z); }; }
    MQ = { t: 0 }; INIT = { done: false };
    WD.buildMs = Math.round(performance.now() - T0);
  }


  // ======================= TRẬN CHI LĂNG (cảnh quay) =======================
  const m4 = new THREE.Matrix4(), qq = new THREE.Quaternion(), sv = new THREE.Vector3(), pv = new THREE.Vector3(), eu = new THREE.Euler();
  // đoàn viện binh: mô hình quái hình người (Nguyệt Ảnh) như quái ngoài bản đồ, có động tác đi, chạy, ngã
  const COLDEF = { tusi: ['mob/ng_tusi@5a5a6a', 66], tb: ['mob/ng_thuongbinh@5a5a68', 54], tb2: ['mob/ng_thuongbinh@6a5048', 54], cung: ['mob/ng_cungthu@6a6a78', 62], tuong: ['mob/ng_dodoc@4a4a5a', 74] };
  function makeColumn(scene) {
    const C = { men: [], ready: false, done: false };
    const VL = HK.VL; if (!VL || !VL.loadModel || !VL.Actor) { C.done = true; return C; }
    const keys = Object.keys(COLDEF), R3 = HK.seeded(1428);
    Promise.all(keys.map(k => Promise.resolve().then(() => VL.loadModel(COLDEF[k][0])).catch(e => { console.warn('lamson: mô hình', k, e); return null; }))).then(ds => {
      const D = {}; keys.forEach((k, i) => D[k] = ds[i]);
      const mk = k => { const d = D[k]; if (!d) return null; const a = new VL.Actor(d, { scale: (VL.S || 1) * COLDEF[k][1] / 60 }); a.root.visible = false; scene.add(a.root); return a; };
      const g = mk('tuong'); if (g) C.men.push({ a: g, r: -1.4, c: 1.5, ph: 0, gen: true });
      for (let r = 0; r < 7; r++) for (let c = 0; c < 4; c++) {
        const k = r >= 5 ? 'cung' : (c === 1 || c === 2) ? 'tusi' : (r % 2 ? 'tb2' : 'tb'); const a = mk(k); if (!a) continue;
        C.men.push({ a, r, c, ph: R3() * 6.28 });
      }
      C.ready = C.men.length > 0; C.done = true;
    }).catch(e => { console.warn('lamson: đoàn quân', e); C.done = true; });
    return C;
  }
  function resetCol() {
    const C = COL; if (!C) return; const R3 = HK.seeded(1429);
    for (const m of C.men) { m.st = ''; m.fallT = m.gen ? 1e9 : 13500 + R3() * 10500; m.tx = null; m.x = 8000 + (m.c - 1.5) * 95; m.z = 1350 - m.r * 115; m.a.face(0); m.a.yaw = m.a.wantYaw; }
  }
  function hideCol() { if (COL) for (const m of COL.men) m.a.root.visible = false; }
  const colFront = t => Math.min(3000, 1350 + t * 0.15);
  function placeCol(t, dt) {
    const C = COL; if (!C || !C.ready) return; const front = colFront(t), halt = t > 11500;
    for (const m of C.men) {
      const a = m.a;
      if (!halt) {
        m.x = 8000 + (m.c - 1.5) * 95 + 8 * Math.sin(m.ph * 3); m.z = front - m.r * 115 + 6 * Math.sin(m.ph);
        if (m.st !== 'walk') { m.st = 'walk'; a.play('walk', true); a.face(0); }
      } else if (m.gen) {   // tướng giặc bỏ quân, chạy ngược về cửa bắc
        if (m.st !== 'flee') { m.st = 'flee'; a.play('run', true); a.face(Math.PI); }
        m.z -= 0.24 * dt; if (m.z < 1500) { a.root.visible = false; continue; }
      } else if (t < m.fallT) {   // rối loạn: chạy tán loạn trong lòng ải
        if (m.st !== 'panic') { m.st = 'panic'; m.tx = null; a.play('run', true); }
        if (m.tx === null || Math.hypot(m.tx - m.x, m.tz - m.z) < 25) { m.tx = 8000 + HK.rnd(-230, 230); m.tz = HK.clamp(m.z + HK.rnd(-260, 260), 1700, 3300); }
        const dx = m.tx - m.x, dz = m.tz - m.z, d = Math.hypot(dx, dz) || 1, st = Math.min(d, 0.2 * dt);
        m.x += dx / d * st; m.z += dz / d * st; a.face(Math.atan2(dx, dz));
      } else if (m.st !== 'die') { m.st = 'die'; a.play('die', false); }
      a.root.visible = true; a.root.position.set(m.x, 0, m.z); a.update(dt);
    }
  }
  const killNear = (x, z, r, p) => { if (!COL || !EVT) return; for (const m of COL.men) if (!m.gen && m.st !== 'die' && EVT.t < m.fallT && Math.hypot(m.x - x, m.z - z) < r && Math.random() < p) m.fallT = EVT.t; };
  function makeRocks(scene) {
    const VL = HK.VL, tex = VL && VL.tex && VL.tex['spr/da_reu.webp'], man = HK.SP && HK.SP.man && HK.SP.man.da_reu, R3 = HK.seeded(1427), list = [];
    const mat0 = tex ? null : new THREE.MeshLambertMaterial({ color: 0x8a8678 });
    for (let i = 0; i < 16; i++) {
      const r = 45 + R3() * 55; let m, hh = r * 0.7;
      if (tex && man) { const mt = new THREE.SpriteMaterial({ map: tex, transparent: true, alphaTest: 0.3 }); m = new THREE.Sprite(mt); const k = r * 2.3 / man.w; m.scale.set(man.w * k, man.h * k, 1); hh = man.h * k * 0.42; }
      else { const g = new THREE.DodecahedronGeometry(r, 0); m = new THREE.Mesh(g, mat0); }
      const sd = i % 2 ? 1 : -1, z = 1900 + (i >> 1) * 190 + R3() * 120;
      const o = { m, r, hh, x0: 8000 + sd * (640 + R3() * 120), z0: z, y0: 420 + R3() * 160, x1: 8000 + sd * (90 + R3() * 220), z1: z + (R3() - 0.5) * 140, t0: 12000 + i * 260 + R3() * 400, rot: R3() * 6, sd };
      m.position.set(o.x0, o.y0, o.z0); m.visible = false; scene.add(m); list.push(o);
    }
    return list;
  }
  function placeRocks(t, settled) {
    if (!ROCKS) return;
    for (const o of ROCKS) {
      const m = o.m, u = settled ? 1 : HK.clamp((t - o.t0) / 1300, 0, 1); m.visible = settled || t > o.t0 - 200;
      const x = o.x0 + (o.x1 - o.x0) * u, z = o.z0 + (o.z1 - o.z0) * u, y = o.hh + (o.y0 - o.hh) * (1 - u * u) + Math.sin(u * Math.PI) * 60;
      m.position.set(x, y, z);
      if (m.isSprite) m.material.rotation = (1 - u) * (o.rot + 7) * -o.sd; else m.rotation.set(o.rot + u * 9, o.rot, u * 6 * -o.sd);
      if (!settled && u >= 1 && !o.hit) { o.hit = true; if (HK.cam) { HK.cam.shake = 220; HK.cam.amp = 7; } thud(); if (HK.fx && HK.fx.dust) HK.fx.dust(x, z, { n: 14 }); killNear(x, z, 170, 0.9); }
    }
  }
  function startBattle() {
    if (!COL || !COL.done || (EVT && EVT.on)) return false;
    const G = HK.game; EVT = { on: true, t: 0, cam: { x: 8000, z: 1900 }, msg: {}, arrows: [], vol: 0 };
    if (HK.input) HK.input.enabled = false; if (G) { G.moveTo = null; G.path = []; G.target = null; }
    for (const o of ROCKS) { o.hit = false; o.m.visible = false; } resetCol();
    HK.hud && HK.hud.banner('Trận Chi Lăng · năm 1427', 'Đoàn viện binh của giặc tiến vào ải…', 4200);
    drumRoll(5, 0); return true;
  }
  function battleStep(dt) {
    const E = EVT; E.t += dt; const t = E.t;
    placeCol(t, dt); if (t > 11800) placeRocks(t, false);
    if (t > 11500 && !E.msg.a) { E.msg.a = 1; HK.hud && HK.hud.banner('Cờ hiệu phất lên', 'Phục binh hai bên vách đá cùng đổ ra', 3400); drumRoll(10, 0); }
    if (t > 13000 && t < 24000 && (E.vol -= dt) < 0) { E.vol = 240; volley(); }
    stepArrows(dt);
    const cz = t < 11500 ? Math.max(1900, colFront(t) - 350) : 2550;
    E.cam.x += (8000 - E.cam.x) * Math.min(1, dt / 900); E.cam.z += (cz - E.cam.z) * Math.min(1, dt / 900);
    if (t > 18500 && !E.msg.b) { E.msg.b = 1; HK.hud && HK.hud.banner('Giặc rối loạn trong ải', 'Đá lăn, tên bắn, đường độc đạo không lối thoát', 3200); }
    if (t > 27000) {
      E.on = false; E.cam = null; if (HK.input) HK.input.enabled = true;
      hideCol();
      HK.hud && HK.hud.banner('Tướng giặc tìm đường chạy', 'Gặp Tướng Giữ Ải Chi Lăng ở cửa ải', 4200);
    }
  }
  function volley() {
    const C = COL; const alive = C.men.filter(m => !m.gen && m.st !== 'die' && EVT.t < m.fallT); if (!alive.length) return;
    for (let i = 0; i < 4; i++) { const m = alive[(Math.random() * alive.length) | 0], sd = Math.random() < 0.5 ? -1 : 1; EVT.arrows.push({ x0: 8000 + sd * HK.rnd(620, 780), z0: m.z + HK.rnd(-300, 300), x1: m.x + HK.rnd(-40, 40), z1: m.z + HK.rnd(-40, 40), m, t: 0, d: HK.rnd(700, 1000), sp: null }); }
    whoosh();
  }
  const ARROW_SP = [];
  function stepArrows(dt) {
    const L = EVT ? EVT.arrows : null; if (!L) return;
    for (let i = L.length - 1; i >= 0; i--) {
      const a = L[i]; a.t += dt; const u = Math.min(1, a.t / a.d), x = a.x0 + (a.x1 - a.x0) * u, z = a.z0 + (a.z1 - a.z0) * u, y = 220 * (1 - u) + Math.sin(u * Math.PI) * 220 + 40 * u;
      if (!a.sp) { a.sp = ARROW_SP.pop() || (() => { const m = new THREE.SpriteMaterial({ map: HK.art.glow(), color: 0xffd090, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }); const s = new THREE.Sprite(m); s.scale.set(44, 44, 1); s.renderOrder = 7; HK.R.scene.add(s); return s; })(); a.sp.visible = true; }
      a.sp.position.set(x, y, z);
      if (u >= 1) { a.sp.visible = false; ARROW_SP.push(a.sp); L.splice(i, 1); if (a.m && Math.random() < 0.3 && EVT.t < a.m.fallT) a.m.fallT = EVT.t; }
    }
  }
  const AUD = () => { const A = HK.audio; return A && A.on && A.ctx && A.sfx && HK.CFG.sfx !== false ? A : null; };
  function drumRoll(n, delay) { const A = AUD(); if (!A) return; const ctx = A.ctx, t0 = ctx.currentTime + (delay || 0);
    for (let i = 0; i < n; i++) { const t = t0 + i * (0.42 - i * 0.012), o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(92, t); o.frequency.exponentialRampToValueAtTime(48, t + 0.32); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.34, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5); o.connect(g); g.connect(A.sfx); o.start(t); o.stop(t + 0.55); } }
  function thud() { const A = AUD(); if (!A) return; const ctx = A.ctx, t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(70, t); o.frequency.exponentialRampToValueAtTime(30, t + 0.4); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.4, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.6); o.connect(g); g.connect(A.sfx); o.start(t); o.stop(t + 0.65); }
  function whoosh() { const A = AUD(); if (!A || !A.noise) return; const ctx = A.ctx, t = ctx.currentTime, src = ctx.createBufferSource(), g = ctx.createGain(), bp = ctx.createBiquadFilter(); src.buffer = A.noise; bp.type = 'bandpass'; bp.frequency.setValueAtTime(2600, t); bp.frequency.exponentialRampToValueAtTime(700, t + 0.5); bp.Q.value = 1.2; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.06, t + 0.05); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.55); src.connect(bp); bp.connect(g); g.connect(A.sfx); src.start(t, Math.random()); src.stop(t + 0.6); }

  // ======================= BẢN ĐỒ NHỎ =======================
  function miniMap(ITEMS) {
    const S = 420, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), k = S / W, img = g.createImageData(S, S);
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
      const x = (i + 0.5) / k, z = (j + 0.5) / k, p = (j * S + i) * 4; let r = 92, gg = 130, b = 66;
      if (inRung(x, z)) { r = 62; gg = 98; b = 52; }
      if (inField(x, z)) { r = 120; gg = 160; b = 80; }
      if (roadD(x, z) < 70 || laneD(x, z) < 45) { r = 176; gg = 150; b = 104; }
      if (!PLAY(x, z)) { r = 74; gg = 92; b = 70; }
      if (towerD(x, z) < 0) { r = 150; gg = 150; b = 136; }
      if (waterD(x, z) < 0 && !onBridge(x, z)) { r = 92; gg = 110; b = 96; }
      if (onBridge(x, z)) { r = 150; gg = 112; b = 70; }
      img.data[p] = r; img.data[p + 1] = gg; img.data[p + 2] = b; img.data[p + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    g.fillStyle = 'rgba(120,64,34,.95)';
    for (const it of ITEMS) if (it.e.k === 'build' && it.e.fp) { const Pf = HK.SP.foot(it.key, it.x, it.z, it.s, it.flip, 0.8); g.beginPath(); Pf.forEach(([x, z], i) => i ? g.lineTo(x * k, z * k) : g.moveTo(x * k, z * k)); g.closePath(); g.fill(); }
    g.fillStyle = '#d9a441'; for (const P of [CAMP, LUNG, HIDE, AIS, TAYDO]) { g.beginPath(); g.arc(P.x * k, P.z * k, 4, 0, TAU); g.fill(); }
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
  function update(dt) {
    U.uT.value = HK.now; if (KIT.U) KIT.U.uT.value = HK.now; KIT.billsUpdate(dt); HK.SP.update();
    const G = HK.game;
    if (G && G.started && MQ) mqStep(dt);
    if (G && G.started && INIT && !INIT.done) { INIT.done = true; INIT.passed = qPassed('q117'); if (INIT.passed) placeRocks(0, true); }
    if (G && G.started && INIT && INIT.done && !INIT.passed && !EVT && qPassed('q117') && !(HK.hud && HK.hud.dlgOpen) && COL && COL.done) { INIT.passed = startBattle() !== false; }
    if (EVT && EVT.on) battleStep(dt);
    if (SPARK) { const Rr = HK.R; SPARK.uniforms.uScale.value = Rr.renderer.domElement.height * 0.5 * Rr.camera.projectionMatrix.elements[5]; }
    if (LIFE && LIFE.torch) { const Rr = HK.R, el = Rr.renderer.domElement; LIFE.torch.uniforms.uN.value = HK.smooth(0.12, 0.55, Rr.night || 0); LIFE.torch.uniforms.uScale.value = el.height * 0.5 * Rr.camera.projectionMatrix.elements[5]; }
  }

  // ---- điểm hái lượm cho nhiệm vụ phụ (đv thế giới) ----
  const S0 = {
    mang: [[-600, -900], [300, -1100], [900, -700], [1300, -300], [-1100, -500], [700, 300]].map(([dx, dz]) => [CAMP.x + dx, CAMP.z + dz]),   // măng tre
    rau: [[-500, -500], [500, -600], [-800, 300], [800, 200], [0, 700]].map(([dx, dz]) => [HIDE.x + dx * 0.8, HIDE.z + dz * 0.7]),        // rau rừng, củ nâu quanh thung
    thuoc: [[6800, 5900], [7300, 6200], [5800, 5600], [6200, 6400], [4900, 5300]],                                                      // lá thuốc rìa rừng
    hosoi: [13800, 10200]
  };
  HK.LS = { W, H, P: { BEN, SPAWN, TAYDO, VIL, DON, CAMP, LUNG, HUT, LEAF, CL, HIDE, AIS, PASS, AIN, LEDGE, FLAGH, CMD }, S: S0, inWater, pathD, waterD, PLAY, ROADS, LANES, FIELDS, TOWERS };
  HK.MAPS = HK.MAPS || {};
  HK.MAPS.lamson = { id: 'lamson', name: 'Lam Sơn – Ải Chi Lăng', chapter: 'Chương 9', sub: 'Năm 1418–1428 · Khởi nghĩa Lam Sơn', welcome: 'Lam Sơn – Ải Chi Lăng', music: 'den',
    W, H, height: () => 0, build, get tex() { return KIT ? KIT.TEX.slice() : []; },
    mobs: [], preload: ['glb/onglai', 'glb/tuongngua'], reviveText: 'Trọng thương! Nghĩa quân cõng bạn về trại trong rừng…', update };


  // =====================================================================
  //  NỘI DUNG CHƯƠNG 9 (cùng tệp với bản đồ)
  //  Khởi nghĩa Lam Sơn (1418–1428). Nhân vật lịch sử gọi bằng danh xưng:
  //  Lê Vương (Bình Định Vương), Lê Tướng Quân (người liều mình cứu chúa), Ức Trai Tiên Sinh.
  //  Kẻ địch chỉ gọi "giặc ngoại xâm", "viện binh giặc"; phản diện vẫn là Hắc Vân Hội (hư cấu) — Trang Thiên Thư IV.
  //  Nối sau q98 (chương 8). Chuỗi q99 → q118; trả gươm là nhiệm vụ phụ ở Thăng Long (không làm lệch mốc xong chương Thăng Long).
  // =====================================================================
  const SV = t => ['Sử Việt', t];
  HK.MOBDEF = Object.assign(HK.MOBDEF || {}, {
    linhgiac: { name: 'Lính Giặc Giữ Đồn', model: 'mob/giacthuong@787888', sc: 62, hp: 3.4, atk: 2.4, reach: 148, speed: 0.115, rad: 44, aggro: 440 },
    cunggiac: { name: 'Cung Thủ Giặc', model: 'mob/giaccung@787888', sc: 66, hp: 2.8, atk: 2.6, reach: 160, speed: 0.12, rad: 38, aggro: 480 },
    hvdothamls: { name: 'Hắc Vân Thám Rừng', model: 'mob/ng_thambao@4a5a4a', sc: 62, hp: 3.2, atk: 2.5, reach: 145, speed: 0.12, rad: 40, aggro: 460 },
    hoxamls: { name: 'Hổ Xám Rừng Lam', model: 'q008@8a8478', sc: 70, hp: 3.4, atk: 2.4, reach: 140, speed: 0.115, rad: 60, aggro: 380 },
    khils: { name: 'Khỉ Rừng Lam Sơn', model: 'mob/khi@5a4a3a', sc: 66, hp: 2.8, atk: 2.2, reach: 115, speed: 0.13, rad: 38, aggro: 380 },
    linhvay: { name: 'Lính Giặc Vây Núi', model: 'mob/giacthuong@887068', sc: 62, hp: 3.6, atk: 2.5, reach: 150, speed: 0.115, rad: 44, aggro: 470 },
    kybinhls: { name: 'Tiền Quân Viện Binh', model: 'mob/ng_tusi@5a5a6a', sc: 66, hp: 3.8, atk: 2.6, reach: 152, speed: 0.12, rad: 44, aggro: 480 },
    hvphuthuy9: { name: 'Hắc Vân Phù Thủy', model: 'mob/ng_phuthuy@3a2a4a', sc: 70, hp: 32, atk: 3.1, reach: 165, speed: 0.1, rad: 48, elite: true, aggro: 620, respawn: 45000,
      skill: { name: 'Hắc Hỏa Đốt Sách', r: 370, warn: 1200, cd: 5300, k: 3.2, kind: 'demonfire', color: 0xb060ff, color2: 0x180830 } },
    tuongvien: { name: 'Tướng Viện Binh Giặc', model: 'mob/ng_dodoc@4a4a5a', sc: 78, hp: 36, atk: 3.2, reach: 172, speed: 0.1, rad: 54, elite: true, aggro: 660, respawn: 50000,
      skill: { name: 'Thiết Kỵ Xung Trận', r: 390, warn: 1200, cd: 5200, k: 3.3, kind: 'arcane', color: 0xd8a040, color2: 0x201000 } },
    hodauls: { name: 'Hổ Xám Đầu Đàn', model: 'q008@c0b0a0', sc: 80, hp: 16, atk: 2.7, reach: 158, speed: 0.12, rad: 66, elite: true, aggro: 460, lazy: true,
      skill: { name: 'Hổ Gầm Rừng Lam', r: 290, warn: 1150, cd: 6000, k: 2.8, kind: 'arcane', color: 0xffd080, color2: 0x201000 } }
  });

  const q98 = HK.QUESTS.find(q => q.id === 'q98');
  if (q98) q98.after = ['Chương 8 đã xong', 'Chương 9: Lam Sơn – Ải Chi Lăng đã mở — gặp Trần Tướng Quân ở Đại Bản Doanh Vạn Kiếp.'];

  const Q9 = [
    { id: 'q99', map: 'vankiep', name: 'Trang sách trôi về rừng thẳm', from: 'trantuong', to: 'trantuong', type: 'travel', dest: 'lamson', entry: 'ben',
      hint: 'Trần Tướng Quân đứng ở Đại Bản Doanh Vạn Kiếp.',
      ask: 'Theo trang Thiên Thư về sông Chu?', askSub: 'Thuyền ra biển rồi ngược sông Chu. Sương mù dày đặc, mặt trống rung lên; khi sương tan, đã hơn một trăm năm trôi qua.',
      intro: [['Trần Tướng Quân', 'Đêm qua mặt trống in hình một trang sách bị lửa liếm, rơi xuống một cánh rừng phía nam.'],
        ['Trần Tướng Quân', 'Ở đó có dòng sông Chu và những ngọn núi đá. Ta e đời sau lại có giặc.'],
        ['Trần Tướng Quân', 'Người đi đi. Hào khí này phải có người giữ tiếp.']],
      reward: { exp: 20000, silver: 1000 } },
    { id: 'q100', map: 'lamson', name: 'Thành đá giữa đồng', from: 'laidols', to: 'bolaotd', type: 'talk',
      hint: 'Ông Lái Đò đứng ngay Bến Sông Chu.',
      goal: 'Đi về phía tây bắc tới thành đá Tây Đô, gặp Ông Lão Giữ Thành Đá',
      intro: [['Ông Lái Đò Sông Chu', 'Khách từ trong sương ra à? Giờ là đời giặc đô hộ, đi đâu cũng phải cẩn thận.'],
        ['Ông Lái Đò Sông Chu', 'Muốn biết vì sao nước mất thì lên thành đá phía tây mà hỏi ông lão giữ thành.']],
      done: [['Ông Lão Giữ Thành Đá', 'Thành này xây bằng những khối đá xanh to như cái nhà, ghép khít không cần vữa.'],
        SV('Năm 1397, nhà Hồ xây thành Tây Đô bằng đá khối lớn, chỉ trong khoảng ba tháng. Năm 1400 nhà Hồ thay nhà Trần. Năm 1407, giặc ngoại xâm tràn sang, nhà Hồ thất bại, nước ta lại bị đô hộ.'),
        ['Ông Lão Giữ Thành Đá', 'Thành đá còn đây mà nước vẫn mất. Người lại cổng thành mà xem.']],
      reward: { exp: 60000, silver: 2400 } },
    { id: 'q101', map: 'lamson', name: 'Đá còn, nước mất', from: 'bolaotd', to: 'thanhda', type: 'touch', glow: 'thanhda',
      goal: 'Chạm vào Cổng Thành Đá Tây Đô',
      intro: [['Ông Lão Giữ Thành Đá', 'Sờ tay vào đá mà nghe. Đá lạnh lắm.']],
      done: [['', 'Khối đá lạnh ngắt, rêu phủ kín vết đục.'],
        SV('Tương truyền khi bàn việc chống giặc, một người con nhà Hồ nói đại ý: không sợ đánh, chỉ sợ lòng dân không theo. Thành có cao, đá có dày, mà lòng dân không theo thì vẫn không giữ được nước.'),
        ['', 'Mặt trống đồng khẽ rung. Phía đông, về phía làng Lam Sơn, có khói bốc lên.']],
      reward: { exp: 60000, silver: 2400 } },
    { id: 'q102', map: 'lamson', name: 'Hai mươi năm đô hộ', from: 'bolaotd', to: 'lanongls', type: 'talk',
      goal: 'Về làng Lam Sơn bên sông Chu, gặp Lão Nông Lam Sơn',
      intro: [['Ông Lão Giữ Thành Đá', 'Khói ấy là ở làng Lam Sơn. Giặc lại về thu thuế.']],
      done: [['Lão Nông Lam Sơn', 'Giặc bắt thuế đủ thứ, đến muối ăn cũng bắt nộp.'],
        SV('Thời đô hộ (1407–1427), giặc bắt thợ giỏi đưa về nước, vơ vét sản vật quý, đặt thuế nặng. Chúng thu gom sách vở của nước ta đem đi hoặc đốt bỏ, muốn xóa nền văn hiến nước Nam.'),
        ['Lão Nông Lam Sơn', 'Đồn giặc bên kia suối Lam, có bọn áo đen chỉ chỗ giấu sách cho chúng đốt.']],
      reward: { exp: 62000, silver: 2400 } },
    { id: 'q103', map: 'lamson', name: 'Đồn giặc bên suối Lam', from: 'lanongls', to: 'lanongls', type: 'kill', mob: 'linhgiac', n: 8, region: 'donls',
      goal: 'Qua cầu Suối Lam về phía đông, hạ Lính Giặc Giữ Đồn',
      intro: [['Lão Nông Lam Sơn', 'Người qua cầu Suối Lam, đánh cho bọn giữ đồn một trận. Dân làng sẽ biết vẫn còn người dám chống giặc.']],
      done: [['Lão Nông Lam Sơn', 'Giặc phải co về giữ đồn rồi! Dân làng mừng lắm.'],
        ['Lão Nông Lam Sơn', 'Người lên trại trong rừng mà gặp ông hào trưởng Lam Sơn. Ông ấy đang tụ nghĩa sĩ.']],
      reward: { exp: 90000, silver: 3400 } },
    { id: 'q104', map: 'lamson', name: 'Hào trưởng Lam Sơn', from: 'lanongls', to: 'levuong', type: 'talk',
      goal: 'Theo đường lên phía bắc vào rừng Lam Sơn, gặp Lê Vương ở trại nghĩa quân',
      intro: [['Lão Nông Lam Sơn', 'Ông ấy giàu mà không ham giàu, chỉ ham cứu nước. Người tìm đến trại trong rừng.']],
      done: [['Lê Vương', 'Người mang trống đồng à? Ta nghe tiếng trống trong mơ đã mấy đêm.'],
        SV('Lê Vương là hào trưởng giàu có ở Lam Sơn. Không chịu làm quan cho giặc, ông đem hết của cải chiêu tập hào kiệt, ngầm chuẩn bị khởi nghĩa.'),
        ['Lê Vương', 'Anh em đang đợi ở bãi Lũng Nhai phía tây. Người theo ta tới đó.']],
      reward: { exp: 64000, silver: 2500 } },
    { id: 'q105', map: 'lamson', name: 'Hội thề Lũng Nhai', from: 'levuong', to: 'bandaithe', type: 'touch', glow: 'bandaithe',
      goal: 'Tới bãi thề Lũng Nhai phía tây trại, đặt tay lên đàn thề',
      intro: [['Lê Vương', 'Hôm nay anh em ta thề với trời đất: sống chết có nhau, quyết đuổi giặc.']],
      done: [['', 'Dưới gốc đa, mọi người cùng đặt tay lên đàn thề, đồng thanh đọc lời thề.'],
        SV('Năm 1416, ở Lũng Nhai, Lê Vương cùng mười tám người tâm phúc làm lễ thề, nguyện cùng nhau đánh giặc cứu nước. Sử gọi là Hội thề Lũng Nhai.')],
      reward: { exp: 64000, silver: 2500 } },
    { id: 'q106', map: 'lamson', name: 'Người mang kế sách', from: 'letuongls', to: 'uctrai', type: 'talk',
      hint: 'Lê Tướng Quân đứng ngay bãi thề Lũng Nhai.',
      goal: 'Theo đường mòn lên phía bắc bãi thề, tới lều của Ức Trai Tiên Sinh',
      intro: [['Lê Tướng Quân', 'Có một nho sĩ vừa tìm đến, mang theo một tập kế sách đánh giặc. Người lên lều đón ông ấy.']],
      done: [['Ức Trai Tiên Sinh', 'Ta mang tập "Bình Ngô sách" đến dâng Lê Vương.'],
        SV('Ức Trai Tiên Sinh là bậc văn tài, theo nghĩa quân Lam Sơn, dâng tập kế sách đánh giặc. Ông chủ trương đánh vào lòng người, lấy nhân nghĩa thắng hung tàn.'),
        ['Ức Trai Tiên Sinh', 'Muốn dân theo thì phải để dân tin. Ta có một cách, người giúp ta nhé.']],
      reward: { exp: 64000, silver: 2500 } },
    { id: 'q107', map: 'lamson', name: 'Lá cây có chữ', from: 'uctrai', to: 'lacay', type: 'touch', glow: 'lacay',
      goal: 'Tới gốc cây phía tây lều, xem lá cây có chữ',
      intro: [['Ức Trai Tiên Sinh', 'Ta lấy mỡ viết chữ lên lá cây, kiến tới ăn mỡ, chữ hiện ra. Người đi xem kiến ăn đến đâu rồi.']],
      done: [['', 'Trên lá cây, những vết kiến ăn hiện thành chữ, rõ từng nét.'],
        SV('Tương truyền Ức Trai Tiên Sinh lấy mỡ viết lên lá cây tám chữ, đại ý: Lê Vương làm vua, Ức Trai làm tôi. Kiến ăn mỡ, chữ hiện ra như do trời viết. Dân chúng truyền nhau, tin theo nghĩa quân.'),
        ['', 'Trong bụi cây có tiếng sột soạt. Bọn áo đen đã theo dõi từ lúc nào.']],
      reward: { exp: 64000, silver: 2500 } },
    { id: 'q108', map: 'lamson', name: 'Thám tử dò rừng', from: 'uctrai', to: 'uctrai', type: 'kill', mob: 'hvdothamls', n: 8, region: 'runglam',
      goal: 'Ra rìa đông rừng Lam Sơn, hạ Hắc Vân Thám Rừng',
      intro: [['Ức Trai Tiên Sinh', 'Bọn Hắc Vân dò đường vào trại để báo cho giặc. Người chặn chúng ở rìa đông rừng.']],
      done: [['Ức Trai Tiên Sinh', 'Chúng mang theo mồi lửa. Chúng định đốt kho sách của làng.'],
        ['Ức Trai Tiên Sinh', 'Về báo Lê Vương: đã đến lúc dựng cờ.']],
      reward: { exp: 94000, silver: 3600 } },
    { id: 'q109', map: 'lamson', name: 'Dựng cờ khởi nghĩa', from: 'uctrai', to: 'levuong', type: 'talk',
      goal: 'Về trại nghĩa quân, gặp Lê Vương',
      intro: [['Ức Trai Tiên Sinh', 'Lòng dân đã theo. Người về trại báo Lê Vương.']],
      done: [['Lê Vương', 'Từ hôm nay ta tự xưng Bình Định Vương, kêu gọi cả nước đánh giặc.'],
        SV('Đầu năm 1418, Lê Vương dựng cờ khởi nghĩa ở Lam Sơn, tự xưng Bình Định Vương, kêu gọi nhân dân cả nước đứng lên đánh giặc.'),
        ['Lê Vương', 'Giặc sẽ kéo đến vây. Kho lương phải giấu cho kỹ.']],
      reward: { exp: 66000, silver: 2600 } },
    { id: 'q110', map: 'lamson', name: 'Giấu lương trong rừng', from: 'levuong', to: 'kholuongls', type: 'touch', glow: 'kholuongls',
      goal: 'Ra sau trại, lấp kín Kho Lương Giấu Trong Rừng',
      intro: [['Lê Vương', 'Kho lương ở ngay sau trại. Người lấp lá cho kín, giặc có đến cũng không thấy.']],
      done: [['', 'Kho lương được phủ kín lá rừng.'],
        ['', 'Xa xa có tiếng tù và. Giặc đã kéo quân vào rừng.']],
      reward: { exp: 66000, silver: 2600 } },
    { id: 'q111', map: 'lamson', name: 'Rút lên núi Chí Linh', from: 'levuong', to: 'tuongcl', type: 'talk',
      goal: 'Theo đường phía đông bắc tới chân núi Chí Linh, gặp Tướng Giữ Núi Chí Linh',
      intro: [['Lê Vương', 'Giặc đông quá. Ta rút lên núi Chí Linh, giữ sức mà đánh lâu dài.']],
      done: [['Tướng Giữ Núi Chí Linh', 'Lối vào núi chỉ có một ngả phía tây nam. Giặc đang kéo đến vây chân núi.'],
        SV('Những năm đầu, nghĩa quân Lam Sơn nhiều lần bị vây, phải rút lên núi Chí Linh. Có lúc hết lương, nghĩa quân ăn rau rừng, củ nâu, phải giết cả voi, ngựa để ăn.')],
      reward: { exp: 66000, silver: 2600 } },
    { id: 'q112', map: 'lamson', name: 'Vòng vây chân núi', from: 'tuongcl', to: 'tuongcl', type: 'kill', mob: 'linhvay', n: 10, region: 'vaychilinh',
      goal: 'Hạ Lính Giặc Vây Núi ở chân núi Chí Linh',
      intro: [['Tướng Giữ Núi Chí Linh', 'Người mở một đường máu ở chân núi, để nghĩa quân trong thung còn đường tiếp lương.']],
      done: [['Tướng Giữ Núi Chí Linh', 'Vòng vây hở ra rồi. Lê Vương đang ở trong thung, người vào đi.']],
      reward: { exp: 98000, silver: 3800 } },
    { id: 'q113', map: 'lamson', name: 'Áo bào Lê Tướng Quân', from: 'tuongcl', to: 'levuongcl', type: 'talk',
      goal: 'Vào Thung Giấu Quân trong núi Chí Linh, gặp Lê Vương',
      intro: [['Tướng Giữ Núi Chí Linh', 'Lê Vương đợi trong thung. Ngài vừa mất một người anh em.']],
      done: [['Lê Vương', 'Giặc vây chặt, ai cũng tưởng không thoát. Lê Tướng Quân xin mặc áo bào của ta, cưỡi voi xông ra.'],
        ['Lê Vương', 'Giặc tưởng bắt được chủ tướng, dồn cả về một phía. Ta nhờ thế mới thoát. Còn anh ấy thì không về nữa.'],
        SV('Năm 1419, khi nghĩa quân bị vây ở núi Chí Linh, Lê Tướng Quân xin đóng giả chủ tướng, mặc áo bào xông ra phá vây. Giặc bắt được ông, tưởng đã bắt được Lê Vương. Nhờ vậy Lê Vương thoát hiểm. Dân gian có câu "hai mốt Lê Lai, hai hai Lê Lợi": giỗ người cứu chúa trước một ngày.')],
      reward: { exp: 68000, silver: 2700 } },
    { id: 'q114', map: 'lamson', name: 'Mười năm nằm gai nếm mật', from: 'levuongcl', to: 'tuongai', type: 'talk',
      goal: 'Theo đường lên phía bắc tới cửa ải Chi Lăng, gặp Tướng Giữ Ải Chi Lăng',
      intro: [['Lê Vương', 'Mười năm rồi. Ta đã vây được giặc trong kinh thành, chúng gửi mười vạn viện binh sang cứu.'],
        ['Lê Vương', 'Viện binh phải qua ải Chi Lăng. Người lên ải trước, ta theo sau.']],
      done: [['Tướng Giữ Ải Chi Lăng', 'Ải này một bên vách đá, một bên vách đá, giữa là đường độc đạo.'],
        SV('Những năm 1424–1426, nghĩa quân Lam Sơn tiến vào phía nam, giải phóng nhiều vùng, rồi ra bắc vây giặc trong thành Đông Quan. Năm 1427, giặc gửi hơn mười vạn viện binh sang cứu, theo đường Lạng Sơn qua ải Chi Lăng.')],
      reward: { exp: 70000, silver: 2800 } },
    { id: 'q115', map: 'lamson', name: 'Tiền quân viện binh', from: 'tuongai', to: 'tuongai', type: 'kill', mob: 'kybinhls', n: 10, region: 'daiai',
      goal: 'Đi hết lòng ải lên cửa bắc, hạ Tiền Quân Viện Binh',
      intro: [['Tướng Giữ Ải Chi Lăng', 'Toán tiền quân đã tới cửa bắc ải. Người ra đánh, rồi giả thua chạy về, nhử chúng vào ải.']],
      done: [['Tướng Giữ Ải Chi Lăng', 'Chúng đuổi theo hăng lắm, chẳng còn nghi gì.'],
        ['Tướng Giữ Ải Chi Lăng', 'Nhưng thám báo nói có một tên áo đen trên gờ đá phía đông, chỉ đường cho giặc tránh phục binh.']],
      reward: { exp: 104000, silver: 4000 } },
    { id: 'q116', map: 'lamson', name: 'Kẻ đốt sách trên gờ đá', from: 'tuongai', to: 'tuongai', type: 'kill', mob: 'hvphuthuy9', n: 1, region: 'vachda',
      goal: 'Theo lối mòn qua đồi cờ hiệu lên gờ đá phía đông ải, hạ Hắc Vân Phù Thủy',
      intro: [['Tướng Giữ Ải Chi Lăng', 'Lối lên gờ đá đi qua đồi cờ hiệu, phía đông cửa ải.']],
      done: [['', 'Trong lều trên gờ đá có một trang sách cháy sém một góc.'],
        ['', 'Trang Thiên Thư IV. Mặt trống đồng sáng lên một vệt.'],
        ['Tướng Giữ Ải Chi Lăng', 'Không còn kẻ chỉ đường nữa. Người lên đồi phất cờ hiệu, phục binh sẽ đổ ra.']],
      reward: { exp: 120000, silver: 4600, item: 'Trang Thiên Thư IV' } },
    { id: 'q117', map: 'lamson', name: 'Phất cờ phục binh', from: 'tuongai', to: 'cohieu', type: 'touch', glow: 'cohieu',
      goal: 'Lên đồi cờ hiệu phía đông cửa ải, phất Cờ Hiệu Phục Binh',
      intro: [['Tướng Giữ Ải Chi Lăng', 'Đoàn viện binh đã vào ải. Phất cờ đi!']],
      done: [['', 'Lá cờ hiệu phất lên trên đồi. Hai bên vách đá vang tiếng hò reo.']],
      reward: { exp: 70000, silver: 2800 } },
    { id: 'q118', map: 'lamson', name: 'Chém tướng ở Chi Lăng', from: 'tuongai', to: 'levuong2', type: 'kill', mob: 'tuongvien', n: 1, region: 'longai',
      goal: 'Xuống lòng ải Chi Lăng, hạ Tướng Viện Binh Giặc, rồi về gặp Lê Vương ở phía nam ải',
      intro: [['Tướng Giữ Ải Chi Lăng', 'Tướng viện binh đang tìm đường chạy trong lòng ải. Không để hắn thoát!']],
      done: [['Lê Vương', 'Tướng giặc đã bị chém ở Chi Lăng. Viện binh tan vỡ, giặc trong thành phải xin hòa.'],
        SV('Tháng 10 năm 1427, nghĩa quân phục kích ở ải Chi Lăng, chém tướng chỉ huy viện binh giặc. Tiếp đó nghĩa quân thắng lớn ở Xương Giang. Quân giặc trong thành Đông Quan phải xin hòa, hội thề rồi rút về nước đầu năm 1428.'),
        ['Lê Vương', 'Ức Trai đang viết một bài cáo báo cho cả nước biết.'],
        SV('Năm 1428, Ức Trai Tiên Sinh thay Lê Vương viết "Bình Ngô đại cáo", mở đầu bằng tư tưởng "Việc nhân nghĩa cốt ở yên dân". Bài cáo được coi là bản tuyên ngôn độc lập thứ hai của nước ta. Cũng năm ấy Lê Vương lên ngôi, khôi phục quốc hiệu Đại Việt.'),
        ['', 'Trên mặt trống, bốn trang sách đã sáng.']],
      banner: ['Chương 9 hoàn thành', 'Bình Ngô đại cáo · Trang Thiên Thư IV đã về mặt trống'],
      after: ['Chương 9 đã xong', 'Về Thăng Long, gặp Lê Vương bên hồ Lục Thủy để trả gươm thần (nhiệm vụ phụ). Các chương sau sẽ mở tiếp.'],
      reward: { exp: 160000, silver: 7000, item: 'Trống Đồng Thiên Thư' } }
  ];
  { const i = HK.QUESTS.findIndex(q => q.id === 'q98'); if (i >= 0 && !HK.QUESTS.some(q => q.id === 'q99')) HK.QUESTS.splice(i + 1, 0, ...Q9); }

  Object.assign(HK.NPC_TALK, {
    laidols: [['Ông Lái Đò Sông Chu', 'Sông Chu hiền, chỉ có thời buổi là dữ.']],
    thuyenvevk: [['Thuyền Về Vạn Kiếp', 'Mặt trống còn sáng thì sương còn dẫn đường.']],
    bolaotd: [['Ông Lão Giữ Thành Đá', 'Đá không giữ được nước. Người mới giữ được nước.']],
    lanongls: [['Lão Nông Lam Sơn', 'Lúa sông Chu năm nay lại xanh rồi.']],
    levuong: [['Lê Vương', 'Lấy yếu chống mạnh, lấy ít địch nhiều, phải có lòng dân.']],
    levuongcl: [['Lê Vương', 'Ta nợ anh em một mạng.']],
    levuong2: [['Lê Vương', 'Nước nhà lại yên rồi. Người đã giúp ta nhiều.']],
    letuongls: [['Lê Tướng Quân', 'Sống chết có nhau, lời thề còn đó.']],
    uctrai: [['Ức Trai Tiên Sinh', 'Đem đại nghĩa thắng hung tàn, lấy chí nhân thay cường bạo.']],
    tuongcl: [['Tướng Giữ Núi Chí Linh', 'Núi này cứu nghĩa quân không biết bao lần.']],
    tuongai: [['Tướng Giữ Ải Chi Lăng', 'Vào ải thì dễ, ra ải mới khó.']],
    baculs: [['Bà Cụ Làng Lam Sơn', 'Cơm nắm muối vừng cho nghĩa quân đây.']],
    thosanls: [['Thợ Săn Rừng Lam', 'Rừng Lam Sơn rậm lắm, đi phải nhớ lối.']],
    comang: [['Cô Hái Măng', 'Măng rừng luộc chấm muối vừng, nghĩa quân ăn mãi không chán.']],
    thaythuocls: [['Thầy Thuốc Nghĩa Quân', 'Thuốc rừng đắng mà lành.']],
    thanhda: [['', 'Khối đá xanh khổng lồ, rêu phủ kín.']],
    bandaithe: [['', 'Đàn thề dưới gốc đa, hương còn khói.']],
    lacay: [['', 'Vết kiến ăn còn hằn trên lá.']],
    cohieu: [['', 'Lá cờ hiệu cuộn trên cán tre.']],
    kholuongls: [['', 'Kho lương phủ kín lá rừng.']],
    levuongtl: [['Lê Vương', 'Hồ này rồi sẽ mang tên khác.']]
  });

  // ---- nhiệm vụ phụ chương 9 ----
  const P = (HK.LS && HK.LS.S) || {};
  const TRAGUOM = [];   // điểm bên hồ Lục Thủy (Thăng Long), điền khi dựng bản đồ Thăng Long
  if (HK.SQ && HK.LS) HK.SQ.def([
    { id: 'sq_ls_mang', map: 'lamson', name: 'Măng rừng cho nghĩa quân', giver: 'comang', need: { mainId: 'q104' },
      offer: [['Cô Hái Măng', 'Nghĩa quân đông mà lương ít. Người đào giúp em sáu búp măng quanh trại.']],
      remind: [['Cô Hái Măng', 'Măng mọc ở các bụi tre quanh trại.']],
      steps: [{ type: 'gather', item: 'Búp măng rừng', label: 'Măng', n: 6, spots: P.mang || [], spr: 'tre1', color: 0xd8e0a0, fx: 'leaves', goal: 'Đào măng quanh trại nghĩa quân' }],
      done: [['Cô Hái Măng', 'Đủ măng rồi. Cái đai vải này em dệt, người dùng nhé.']],
      reward: { exp: 70000, silver: 2600, gear: { slot: 'dai', q: 3, n: 'Đai Vải Lam Sơn' } } },
    { id: 'sq_ls_thuoc', map: 'lamson', name: 'Thuốc cho thương binh', giver: 'thaythuocls', need: { mainId: 'q108' },
      offer: [['Thầy Thuốc Nghĩa Quân', 'Người hái giúp ta năm nắm lá thuốc ở rìa bắc rừng Lam Sơn.']],
      remind: [['Thầy Thuốc Nghĩa Quân', 'Lá thuốc mọc ở rìa bắc rừng, gần núi đá.']],
      steps: [{ type: 'gather', item: 'Nắm lá thuốc', label: 'Lá thuốc', n: 5, spots: P.thuoc || [], spr: 'co1', color: 0xb0f0a0, fx: 'leaves', goal: 'Hái lá thuốc ở rìa bắc rừng Lam Sơn' }],
      done: [['Thầy Thuốc Nghĩa Quân', 'Đủ thuốc rồi. Túi thuốc này người giữ lấy.']],
      reward: { exp: 76000, silver: 2800, gear: { slot: 'boi', q: 3, n: 'Túi Thuốc Lam Sơn' } } },
    { id: 'sq_ls_rau', map: 'lamson', name: 'Rau rừng, củ nâu', giver: 'tuongcl', need: { mainId: 'q113' },
      offer: [['Tướng Giữ Núi Chí Linh', 'Lương cạn rồi. Người tìm giúp năm nắm rau rừng, củ nâu quanh thung.']],
      remind: [['Tướng Giữ Núi Chí Linh', 'Rau rừng mọc quanh Thung Giấu Quân.']],
      steps: [{ type: 'gather', item: 'Nắm rau rừng', label: 'Rau rừng', n: 5, spots: P.rau || [], spr: 'cai', color: 0x9fe88a, fx: 'leaves', goal: 'Hái rau rừng quanh Thung Giấu Quân' }],
      done: [['Tướng Giữ Núi Chí Linh', 'Anh em có bữa tối rồi. Đôi giày cỏ này người đi cho êm.']],
      reward: { exp: 80000, silver: 3000, gear: { slot: 'giay', q: 3, n: 'Giày Cỏ Chí Linh' } } },
    { id: 'sq_ls_khi', map: 'lamson', name: 'Khỉ phá nương', giver: 'baculs', need: { mainId: 'q103' },
      offer: [['Bà Cụ Làng Lam Sơn', 'Khỉ trong rừng tre bên sông xuống phá nương ngô của làng.'],
        ['Bà Cụ Làng Lam Sơn', 'Người đuổi giúp bà sáu con.']],
      remind: [['Bà Cụ Làng Lam Sơn', 'Rừng tre ở phía đông, bên kia đồn giặc.']],
      steps: [{ type: 'kill', mob: 'khils', n: 6, region: 'rungtc', goal: 'Đuổi Khỉ Rừng Lam Sơn ở rừng tre bên sông' }],
      done: [['Bà Cụ Làng Lam Sơn', 'Nương yên rồi. Cái nón này bà tặng người.']],
      reward: { exp: 76000, silver: 2800, gear: { slot: 'mu', q: 3, n: 'Nón Lá Sông Chu' } } },
    { id: 'sq_ls_ho', map: 'lamson', name: 'Hổ xám rừng tre', giver: 'thosanls', need: { mainId: 'q104', lv: 67 },
      early: [['Thợ Săn Rừng Lam', 'Hổ xám dữ lắm. Lên cấp 67 rồi đi cùng ta.']],
      offer: [['Thợ Săn Rừng Lam', 'Hổ xám vồ trâu của làng. Người đuổi giúp năm con trong rừng tre bên sông.']],
      remind: [['Thợ Săn Rừng Lam', 'Hổ xám ở rừng tre phía đông bắc chỗ ta.']],
      steps: [{ type: 'kill', mob: 'hoxamls', n: 5, region: 'rungtc', goal: 'Đuổi Hổ Xám Rừng Lam ở rừng tre bên sông' }],
      done: [['Thợ Săn Rừng Lam', 'Trâu yên rồi. Cây cung này ta làm, người dùng đi.']],
      reward: { exp: 84000, silver: 3200, gear: { slot: 'vk', q: 3 } } },
    { id: 'sq_ls_hodau', map: 'lamson', name: 'Hổ xám đầu đàn', giver: 'thosanls', need: { mainId: 'q112', lv: 71 },
      early: [['Thợ Săn Rừng Lam', 'Con đầu đàn ấy ta còn chưa dám đến gần. Lên cấp 71 rồi hãy tính.']],
      offer: [['Thợ Săn Rừng Lam', 'Cả bầy hổ đều theo một con đầu đàn lông xám bạc. Nó nằm phục ở mép rừng tre.']],
      remind: [['Thợ Săn Rừng Lam', 'Hổ đầu đàn nằm phục ở mép đông rừng tre.']],
      steps: [{ type: 'kill', mob: 'hodauls', n: 1, goal: 'Hạ Hổ Xám Đầu Đàn ở mép đông rừng tre',
        spawn: { at: P.hosoi || [0, 0], r: 300, count: 1, mobs: [['hodauls', 1]], lv: [72, 72], name: 'Mép Rừng Tre' } }],
      done: [['Thợ Săn Rừng Lam', 'Rừng yên rồi. Tấm áo da hổ này người mặc cho ấm.']],
      reward: { exp: 110000, silver: 4200, gear: { slot: 'ao', q: 3, n: 'Áo Da Hổ Lam Sơn' } } },
    { id: 'sq_ls_traguom', map: 'thanglong', name: 'Trả gươm cho Rùa Vàng', giver: 'levuongtl', need: { mainId: 'q118' },
      offer: [['Lê Vương', 'Thanh gươm này đã theo ta mười năm đánh giặc. Hôm nay ta dạo thuyền trên hồ Lục Thủy.'],
        ['Lê Vương', 'Người ra mép hồ cùng ta.']],
      remind: [['Lê Vương', 'Ra mép hồ Lục Thủy, ngay trước mặt ta.']],
      steps: [{ type: 'gather', item: 'Thanh gươm thần', label: 'Mép hồ Lục Thủy', n: 1, spots: TRAGUOM, spr: 'sen', color: 0xffe080, goal: 'Ra mép hồ Lục Thủy trả gươm',
        pickSay: [['', 'Một con rùa vàng lớn nổi lên giữa hồ, đớp lấy thanh gươm rồi lặn xuống. Mặt hồ lại phẳng lặng.']] }],
      done: [['Lê Vương', 'Rùa Vàng đã đòi lại gươm thần. Từ nay hồ này sẽ gọi là hồ Hoàn Kiếm — hồ trả gươm.'],
        SV('Tương truyền sau khi đánh đuổi giặc, Lê Vương dạo thuyền trên hồ Tả Vọng (hồ Lục Thủy). Một con rùa vàng nổi lên đòi lại thanh gươm thần đã giúp ông đánh giặc. Từ đó hồ mang tên hồ Hoàn Kiếm.')],
      reward: { exp: 120000, silver: 5000, gear: { slot: 'phu', q: 3, n: 'Ngọc Bội Hoàn Kiếm' } } }
  ]);

  // ---- Sổ Sử Việt: trang chương 9 ----
  if (HK.SUVIET && HK.SUVIET.add) HK.SUVIET.add([
    { id: 'ls_taydo', ch: 10, q: 'q101', img: 'cong_lang', title: 'Thành Tây Đô và hai mươi năm đô hộ', era: 'Lịch sử',
      story: ['Năm 1397, nhà Hồ xây thành Tây Đô bằng đá khối lớn, mỗi khối nặng hàng chục tấn, ghép khít mà không cần vữa.',
        'Năm 1400 nhà Hồ thay nhà Trần, cải cách nhiều mặt. Nhưng năm 1407 giặc ngoại xâm tràn sang, nhà Hồ thất bại.',
        'Hai mươi năm đô hộ, giặc vơ vét sản vật, bắt thợ giỏi, thu và đốt sách vở của nước ta.'],
      fact: 'Thành nhà Hồ được UNESCO ghi danh di sản văn hóa thế giới năm 2011.', place: 'Thành nhà Hồ (huyện Vĩnh Lộc cũ, Thanh Hóa).' },
    { id: 'ls_lungnhai', ch: 10, q: 'q105', img: 'san_trong', title: 'Hội thề Lũng Nhai', era: 'Lịch sử',
      story: ['Lê Vương là hào trưởng ở Lam Sơn, không chịu làm quan cho giặc, đem của cải chiêu tập hào kiệt.',
        'Năm 1416, ở Lũng Nhai, ông cùng mười tám người tâm phúc làm lễ thề, nguyện sống chết có nhau, quyết đánh giặc.',
        'Đầu năm 1418, Lê Vương dựng cờ khởi nghĩa ở Lam Sơn, tự xưng Bình Định Vương.'],
      fact: 'Lam Sơn là quê hương của Lê Vương, bên sông Chu.', place: 'Khu di tích Lam Kinh (Thanh Hóa).' },
    { id: 'ls_lacay', ch: 10, q: 'q107', img: 'nha_bia', title: 'Ức Trai và lá cây có chữ', era: 'Dân gian',
      story: ['Ức Trai Tiên Sinh là bậc văn tài, tìm đến Lam Sơn dâng kế sách đánh giặc.',
        'Tương truyền ông lấy mỡ viết chữ lên lá cây, kiến ăn mỡ làm chữ hiện ra, như lời trời định cho Lê Vương làm vua.',
        'Dân chúng truyền nhau, càng tin theo nghĩa quân. Ông còn viết thư dụ hàng giặc, đánh vào lòng người.'],
      fact: 'Ức Trai Tiên Sinh là danh nhân văn hóa của nước ta, tác giả "Bình Ngô đại cáo" và "Quốc âm thi tập".', place: 'Côn Sơn (Chí Linh) gắn với những năm cuối đời Ức Trai Tiên Sinh.' },
    { id: 'ls_chilinh', ch: 10, q: 'q113', img: 'trai_linh', title: 'Núi Chí Linh và người cứu chúa', era: 'Lịch sử',
      story: ['Những năm đầu, nghĩa quân nhiều lần bị vây, phải rút lên núi Chí Linh, ăn rau rừng, củ nâu, giết cả voi ngựa để sống.',
        'Năm 1419, khi bị vây chặt, Lê Tướng Quân xin mặc áo bào của chủ tướng, xông ra phá vây.',
        'Giặc tưởng bắt được Lê Vương, dồn cả về một phía. Lê Vương nhờ đó thoát hiểm; Lê Tướng Quân hi sinh.'],
      fact: 'Dân gian có câu "hai mốt Lê Lai, hai hai Lê Lợi": giỗ người cứu chúa trước một ngày.', place: '' },
    { id: 'ls_chilang', ch: 10, q: 'q118', img: 'den_trong', title: 'Chi Lăng và Bình Ngô đại cáo', era: 'Lịch sử',
      story: ['Năm 1427, giặc gửi hơn mười vạn viện binh sang cứu quân đang bị vây trong thành Đông Quan.',
        'Nghĩa quân phục kích ở ải Chi Lăng, nơi đường độc đạo kẹp giữa hai vách núi, chém tướng chỉ huy viện binh, rồi thắng lớn ở Xương Giang.',
        'Giặc xin hòa và rút về nước. Năm 1428, Ức Trai Tiên Sinh viết "Bình Ngô đại cáo"; Lê Vương lên ngôi, khôi phục quốc hiệu Đại Việt.'],
      fact: '"Bình Ngô đại cáo" được coi là bản tuyên ngôn độc lập thứ hai của nước ta.', place: 'Ải Chi Lăng (Lạng Sơn).' },
    { id: 'ls_hoankiem', ch: 10, sq: 'sq_ls_traguom', img: 'thuy_dinh', title: 'Trả gươm hồ Lục Thủy', era: 'Dân gian',
      story: ['Tương truyền trong những năm khởi nghĩa, Lê Vương có được thanh gươm thần: lưỡi gươm vớt dưới nước, chuôi gươm tìm thấy trên ngọn cây.',
        'Sau khi đánh đuổi giặc, ông dạo thuyền trên hồ Tả Vọng (hồ Lục Thủy). Một con rùa vàng nổi lên đòi lại gươm thần.',
        'Từ đó hồ mang tên hồ Hoàn Kiếm, nghĩa là hồ trả gươm.'],
      fact: 'Giữa hồ Hoàn Kiếm có tháp Rùa; trên hồ có đền Ngọc Sơn và cầu Thê Húc.', place: 'Hồ Hoàn Kiếm (Hà Nội).' }
  ]);

  const BANK_ADD = [
    ['ls_taydo', 1, 'Thành Tây Đô của nhà Hồ được xây bằng vật liệu chính nào?', 'Đá khối lớn', 'Gạch nung', 'Đất nện', 'Gỗ lim'],
    ['ls_taydo', 2, 'Thành Tây Đô được xây năm nào?', '1397', '1010', '1288', '1428'],
    ['ls_taydo', 3, 'Thành nhà Hồ được UNESCO ghi danh di sản thế giới năm nào?', '2011', '1993', '2003', '2014'],
    ['ls_lungnhai', 1, 'Hội thề Lũng Nhai diễn ra năm nào?', '1416', '1418', '1427', '1407'],
    ['ls_lungnhai', 2, 'Khi dựng cờ khởi nghĩa, Lê Vương tự xưng là gì?', 'Bình Định Vương', 'Vạn Thắng Vương', 'Triệu Việt Vương', 'Nam Việt Vương'],
    ['ls_lungnhai', 3, 'Cuộc khởi nghĩa Lam Sơn bắt đầu năm nào?', '1418', '1407', '1288', '1077'],
    ['ls_lacay', 1, 'Theo truyền thuyết, chữ trên lá cây hiện ra nhờ con vật gì?', 'Con kiến', 'Con ong', 'Con sâu', 'Con chim'],
    ['ls_lacay', 2, 'Ức Trai Tiên Sinh là tác giả của bài văn nào?', 'Bình Ngô đại cáo', 'Hịch tướng sĩ', 'Chiếu dời đô', 'Nam quốc sơn hà'],
    ['ls_lacay', 3, 'Ức Trai Tiên Sinh dâng Lê Vương tập kế sách tên là gì?', 'Bình Ngô sách', 'Binh thư yếu lược', 'Đại Việt sử ký', 'Lĩnh Nam chích quái'],
    ['ls_chilinh', 1, 'Khi bị vây, nghĩa quân Lam Sơn thường rút lên núi nào?', 'Núi Chí Linh', 'Núi Tản Viên', 'Núi Côn Sơn', 'Núi Mã Yên'],
    ['ls_chilinh', 2, 'Lê Tướng Quân cứu chúa bằng cách nào?', 'Mặc áo bào chủ tướng xông ra phá vây', 'Đào hầm cho chủ tướng trốn', 'Đem quân đánh vào kinh thành', 'Giả hàng giặc'],
    ['ls_chilinh', 3, 'Khi thiếu lương ở núi Chí Linh, nghĩa quân đã phải làm gì?', 'Ăn rau rừng, giết cả voi ngựa', 'Xin lương của giặc', 'Bỏ về quê', 'Đi buôn muối'],
    ['ls_chilang', 1, 'Trận Chi Lăng diễn ra năm nào?', '1427', '1418', '1288', '1789'],
    ['ls_chilang', 2, 'Ở ải Chi Lăng, nghĩa quân đánh giặc theo cách nào?', 'Phục kích ở đường hẹp giữa hai vách núi', 'Đóng cọc dưới lòng sông', 'Vây thành bằng voi', 'Đánh trên biển'],
    ['ls_chilang', 3, '"Bình Ngô đại cáo" được coi là gì?', 'Bản tuyên ngôn độc lập thứ hai', 'Bộ luật đầu tiên', 'Bộ sử đầu tiên', 'Bài thơ chữ Nôm đầu tiên'],
    ['ls_hoankiem', 1, 'Theo truyền thuyết, ai đòi lại gươm thần của Lê Vương?', 'Rùa Vàng', 'Rồng Vàng', 'Hạc Trắng', 'Cá Chép'],
    ['ls_hoankiem', 2, 'Trước khi gọi là Hoàn Kiếm, hồ có tên là gì?', 'Hồ Tả Vọng (Lục Thủy)', 'Hồ Tây', 'Hồ Trúc Bạch', 'Hồ Ba Bể'],
    ['ls_hoankiem', 3, '"Hoàn Kiếm" nghĩa là gì?', 'Trả gươm', 'Rèn gươm', 'Mài gươm', 'Cất gươm']
  ];
  const addBank = () => { try { if (HK.THI && Array.isArray(HK.THI.bank) && !HK.THI.bank.some(r => r[0] === 'ls_taydo')) HK.THI.bank.push(...BANK_ADD); } catch (e) { console.warn('lamson: ngân hàng đề', e); } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', addBank); else setTimeout(addBank, 0);

  HK.MAPLV = Object.assign(HK.MAPLV || {}, { lamson: 60 });

  // ---- Vạn Kiếp: thuyền xuôi sông Chu (mở sau q99) ----
  const VKM = HK.MAPS && HK.MAPS.vankiep;
  if (VKM && !VKM._lsBoat) {
    VKM._lsBoat = true; const b0 = VKM.build;
    VKM.build = async function (WD) {
      const r = await b0.apply(this, arguments);
      try {
        const L = (WD.npcs || []).find(n => n.id === 'thuyenvetl');
        if (L && !WD.npcs.some(n => n.id === 'thuyenls')) {
          let x = L.x + 280, z = L.z + 160;
          for (let t = 0; t < 40 && WD.blocked(x, z); t++) { const a = t * 2.4, d = 60 + t * 25; x = L.x + 280 + Math.cos(a) * d; z = L.z + 160 + Math.sin(a) * d; }
          WD.npcs.push({ id: 'thuyenls', name: 'Thuyền Về Sông Chu', x, z, face: -Math.PI * 0.4, body: 'glb/onglai~h170',
            travel: { map: 'lamson', entry: 'ben', need: 'q99', ask: 'Theo thuyền về sông Chu?', sub: 'Thuyền ra biển rồi ngược sông Chu. Sương mù dày đặc, mặt trống rung lên; khi sương tan, đã tới Bến Sông Chu.', yes: 'Lên thuyền',
              lines: [['Thuyền Về Sông Chu', 'Ngược sông Chu là tới đất Lam Sơn.']] } });
          HK.NPC_TALK.thuyenls = [['Thuyền Về Sông Chu', 'Ngược sông Chu là tới đất Lam Sơn.']];
        }
      } catch (e) { console.warn('lamson: thuyền Vạn Kiếp', e); }
      return r;
    };
  }
  // ---- Thăng Long: Lê Vương bên hồ Lục Thủy (trả gươm, mở sau q118) ----
  const TLM = HK.MAPS && HK.MAPS.thanglong;
  if (TLM && !TLM._lsSword) {
    TLM._lsSword = true; const b1 = TLM.build;
    TLM.build = async function (WD) {
      const r = await b1.apply(this, arguments);
      try {
        const lake = (HK.SP.items || []).find(it => it.key === 'tl_hoguom');
        if (lake && !WD.npcs.some(n => n.id === 'levuongtl')) {
          let x = lake.x, z = lake.z + 260;
          for (let t = 0; t < 80 && WD.blocked(x, z); t++) { const a = t * 2.4, d = 60 + t * 30; x = lake.x + Math.cos(a) * d; z = lake.z + 260 + Math.abs(Math.sin(a)) * d; }
          WD.npcs.push({ id: 'levuongtl', name: 'Lê Vương', x, z, face: Math.PI, body: 'glb/tuongngua~h20', need: 'q118' });
          TRAGUOM.length = 0; TRAGUOM.push([x, z - 160]);
        }
      } catch (e) { console.warn('lamson: trả gươm', e); }
      return r;
    };
  }
})(window.HK);
