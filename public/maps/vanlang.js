/* =====================================================================
   maps/vanlang.js — CHƯƠNG 1: LÀNG VĂN LANG (2.5D kiểu VLTK2) — bản 6
   Làng nhà tranh thời Hùng Vương: nhà cộng đồng, nhà sàn, tháp canh,
   cổng làng, lũy tre + rào cọc, sân trống đồng có cây nêu, chợ làng,
   giếng, lò rèn, sân phơi, kho thóc, nhà chài bên sông.
   Nền: ô đất/cỏ VLTK2 (assets/gt) trộn chống lặp + hàng nghìn mảng nền
   mềm (cỏ, đất, sỏi) rải tay; đường đất mép tơi.
   Bố cục (bắc ở trên màn hình):
     giữa      : làng            bắc      : ruộng lúa (cáo)
     tây bắc   : Đồi Sói (sói)   tây      : Gò Đền Hùng Vương
     tây nam   : đầm sen (hổ, lợn rừng)      nam : rừng tre
     đông nam  : trại Lạc tướng            đông: sông Cái, bến đò, chùa cầu
   ===================================================================== */
(function (HK) {
  'use strict';
  const W = 14000, H = 14000, MC = 7000, PLAY_R = 6100;
  const U = { uT: { value: 0 } };
  const R = HK.seeded(1938), sr = (a, b) => a + R() * (b - a), pick = a => a[(R() * a.length) | 0];

  const VC = { x: 7000, z: 7100 }, HEDGE_R = 2700;   // bản 9.20: làng rộng thêm để lũy tre dày, vườn cau chuối không đè lên nhà
  const PLAZA = { x: 6800, z: 7350 }, DRUM = PLAZA, SPAWN = { x: 6800, z: 8000 };
  const CONGDONG = { x: 7000, z: 6420 }, SANLON = { x: 8050, z: 6250 }, DA = { x: 5900, z: 6450 }, WELL = { x: 7750, z: 7950 };
  const MARKET = { x: 8450, z: 7250 }, FORGE = { x: 5500, z: 8250 }, YARD = { x: 6050, z: 7950 }, DRY = { x: 7900, z: 5500 };
  const FIELDS = [{ x0: 4300, z0: 1500, x1: 9700, z1: 3900 }, { x0: 9300, z0: 3800, x1: 10800, z1: 5600 }];
  const POND = { x: 3500, z: 9800 };
  const pondR = a => 860 + 150 * Math.sin(3 * a + 1) + 70 * Math.sin(5 * a + 0.4);
  const HILL = { x: 3100, z: 4100 }, TEMPLE = { x: 2500, z: 6900 }, CAMP = { x: 10050, z: 10300 }, BAMBOO = { x: 7000, z: 11900 };
  const riverX = z => 11550 + 260 * Math.sin(z / 1300) + 120 * Math.sin(z / 530 + 1), RIVER_W = 250;
  const WHARF = { x: riverX(7300) - RIVER_W - 180, z: 7300 };

  const inPond = (x, z, pad) => { const dx = x - POND.x, dz = z - POND.z; return Math.hypot(dx, dz) < pondR(Math.atan2(dz, dx)) + (pad || 0); };
  const inField = (x, z, pad) => FIELDS.some(f => x > f.x0 - (pad || 0) && x < f.x1 + (pad || 0) && z > f.z0 - (pad || 0) && z < f.z1 + (pad || 0));
  const inRiver = (x, z, pad) => Math.abs(x - riverX(z)) < RIVER_W + (pad || 0);
  const inVillage = (x, z, pad) => Math.hypot(x - VC.x, z - VC.z) < HEDGE_R + (pad || 0);
  const inWater = (x, z, pad) => inPond(x, z, pad) || inRiver(x, z, pad);

  // cổng làng: nơi đường cắt lũy tre
  const G_N = { x: 6364, z: 4476 }, G_S = { x: 7092, z: 9753 }, G_E = { x: 9697, z: 7217 }, G_W = { x: 4301, z: 7159 };
  const GATES = [G_N, G_E, G_S, G_W].map(g => Math.atan2(g.z - VC.z, g.x - VC.x));
  const ROADS = [
    [[PLAZA.x, PLAZA.z], [6450, 6950], [6300, 6100], [6330, 5300], [G_N.x, G_N.z], [6550, 4300], [6600, 3900], [6650, 2700], [6600, 1300]],   // bắc: ra ruộng
    [[PLAZA.x, PLAZA.z], [7500, 7300], [8300, 7250], [G_E.x, G_E.z], [10200, 7250], [WHARF.x, WHARF.z]],                                        // đông: chợ, bến sông
    [[PLAZA.x, PLAZA.z], [6900, 8200], [7020, 8900], [G_S.x, G_S.z], [7100, 9800], [7050, 10400], [7000, 11300]],                              // nam: rừng tre
    [[7100, 9800], [7900, 9950], [8800, 9950], [9400, 9950]],                                                                                   // đông nam: trại
    [[PLAZA.x, PLAZA.z], [6000, 7300], [5300, 7200], [G_W.x, G_W.z], [3900, 7000], [3250, 7050]],                                              // tây: gò đền
    [[4100, 7060], [4180, 7900], [4150, 8700]],                                                                                                 // tây nam: đầm sen
    [[6550, 4300], [5300, 4500], [4200, 4300], [3400, 4000]],                                                                                   // tây bắc: đồi sói
    [[6600, 3900], [8000, 4100], [9300, 4600]]                                                                                                  // đông bắc
  ];
  // ngõ nhỏ trong làng (chỉ vẽ nền, hẹp hơn)
  const LANES = [
    [[PLAZA.x, PLAZA.z], [7300, 7700], [WELL.x, WELL.z]], [[PLAZA.x, PLAZA.z], [6850, 6800], [CONGDONG.x, CONGDONG.z + 250]],
    [[6000, 7300], [YARD.x, YARD.z], [FORGE.x + 200, FORGE.z - 100]], [[7500, 7300], [7700, 6700], [SANLON.x - 150, SANLON.z + 300]],
    [[6330, 5600], [7100, 5500], [DRY.x, DRY.z]], [[6300, 6100], [DA.x + 150, DA.z + 200]], [[6900, 8200], [6200, 8700], [5800, 8900]],
    [[7020, 8900], [7700, 8650], [8350, 8350]], [[8300, 7250], [8750, 6550]], [[5300, 7200], [5150, 6700]]
  ];
  // bản 9.24: đường mòn bo cong ở chỗ rẽ (cắt góc kiểu Chaikin) — người, xe đi lâu thành vệt cong chứ không gãy góc.
  // Giữ nguyên các điểm nối: cổng lũy tre và mọi đỉnh dùng chung giữa hai đường/ngõ (chỗ rẽ nhánh), nên nhánh vẫn chạm đúng đường chính.
  const chaikin = (L, n) => { for (let k = 0; k < n; k++) { const o = [L[0]]; for (let i = 0; i < L.length - 1; i++) { const [ax, az] = L[i], [bx, bz] = L[i + 1]; o.push([ax * 0.75 + bx * 0.25, az * 0.75 + bz * 0.25], [ax * 0.25 + bx * 0.75, az * 0.25 + bz * 0.75]); } o.push(L[L.length - 1]); L = o; } return L; };
  // đoạn theo nét gốc (chưa bo): các vòng rải cỏ, bụi, mảng nền ven đường dùng cái này — bo cong có gấp 4 số đoạn, rải theo đoạn sẽ dày gấp 4, phủ kín lòng đường
  const segs0 = [], lsegs0 = [];
  ROADS.forEach(r => { for (let i = 0; i < r.length - 1; i++) segs0.push([r[i][0], r[i][1], r[i + 1][0], r[i + 1][1]]); });
  LANES.forEach(r => { for (let i = 0; i < r.length - 1; i++) lsegs0.push([r[i][0], r[i][1], r[i + 1][0], r[i + 1][1]]); });
  {
    const PIN = new Set([G_N, G_S, G_E, G_W].map(g => g.x + ',' + g.z)), cnt = new Map();
    for (const L of [...ROADS, ...LANES]) for (const [x, z] of L) { const k = x + ',' + z; cnt.set(k, (cnt.get(k) || 0) + 1); }
    cnt.forEach((n, k) => { if (n > 1) PIN.add(k); });
    const sm = L => { const out = [L[0]]; let s = 0; for (let i = 1; i < L.length; i++) if (i === L.length - 1 || PIN.has(L[i][0] + ',' + L[i][1])) { out.push(...chaikin(L.slice(s, i + 1), 2).slice(1)); s = i; } return out; };
    for (let i = 0; i < ROADS.length; i++) ROADS[i] = sm(ROADS[i]);
    for (let i = 0; i < LANES.length; i++) LANES[i] = sm(LANES[i]);
  }
  const segs = [], lsegs = [];
  ROADS.forEach(r => { for (let i = 0; i < r.length - 1; i++) segs.push([r[i][0], r[i][1], r[i + 1][0], r[i + 1][1]]); });
  LANES.forEach(r => { for (let i = 0; i < r.length - 1; i++) lsegs.push([r[i][0], r[i][1], r[i + 1][0], r[i + 1][1]]); });
  // khoảng cách tới đoạn đường gần nhất, chia ô cho nhanh (đường bo cong có gấp 4 số đoạn); xa quá CAP thì trả về CAP
  const CAP = 420;
  function segIndex(S) {
    const B = 800, map = new Map();
    for (const sg of S) {
      const x0 = Math.min(sg[0], sg[2]) - CAP, x1 = Math.max(sg[0], sg[2]) + CAP, z0 = Math.min(sg[1], sg[3]) - CAP, z1 = Math.max(sg[1], sg[3]) + CAP;
      for (let j = Math.floor(z0 / B); j <= Math.floor(z1 / B); j++) for (let i = Math.floor(x0 / B); i <= Math.floor(x1 / B); i++) { const k = j * 1000 + i; if (!map.has(k)) map.set(k, []); map.get(k).push(sg); }
    }
    return (x, z) => {
      const L = map.get(Math.floor(z / B) * 1000 + Math.floor(x / B)); if (!L) return CAP; let b = CAP;
      for (const [ax, az, bx, bz] of L) { const dx = bx - ax, dz = bz - az, t = HK.clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1), 0, 1), ex = x - ax - dx * t, ez = z - az - dz * t, d = Math.sqrt(ex * ex + ez * ez); if (d < b) b = d; }
      return b;
    };
  }
  const roadD = segIndex(segs), laneD = segIndex(lsegs);
  const pathD = (x, z) => Math.min(roadD(x, z), laneD(x, z) + 30);

  function height(x, z) {
    const d = Math.hypot(x - MC, z - MC) - PLAY_R; if (d <= 0) return 0;
    const t = Math.min(1, d / 700);
    return t * t * 650 * (0.7 + 0.3 * (HK.noise(x / 300, z / 300) * 0.5 + 0.5)) + Math.max(0, d - 720) * 0.18 + HK.noise(x / 900, z / 900) * 90 * t;
  }
  const WATER_Y = 2;
  const TEX = ['gt/t_grass.webp', 'gt/t_grass2.webp', 'gt/t_dark.webp', 'gt/t_dry.webp', 'gt/t_dirt.webp', 'gt/t_road.webp', 'gt/t_mud.webp'];
  const tile = n => { const t = HK.VL.T(n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; };
  const m4 = new THREE.Matrix4(), qq = new THREE.Quaternion(), sv = new THREE.Vector3(), pv = new THREE.Vector3(), ax = new THREE.Vector3(0, 1, 0);

  // ---------------- dân làng động (ảnh nhiều khung VLTK2) ----------------
  const SHEETS = {
    buffalo: { fw: 221, fh: 217, n: 25, iv: 100, ox: 0.4977, oy: 0.6544 }, pounder: { fw: 128, fh: 153, n: 16, iv: 110, ox: 0.4844, oy: 0.732 },
    washer: { fw: 100, fh: 88, n: 10, iv: 80, ox: 0.4, oy: 0.659 }, cook: { fw: 93, fh: 117, n: 18, iv: 111, ox: 0.215, oy: 0.667 }, campfire: { fw: 40, fh: 107, n: 8, iv: 80, ox: 0.475, oy: 0.963 }
  };
  const bills = [];
  function bill(scene, name, x, z, k) {
    const S = SHEETS[name], base = HK.VL.T(name + '.webp'), tex = base.clone(); tex.needsUpdate = true; tex.magFilter = THREE.LinearFilter;
    const mat = new THREE.SpriteMaterial({ map: tex, alphaTest: 0.3 }), sp = new THREE.Sprite(mat);
    sp.center.set(S.ox, 1 - S.oy); sp.scale.set(S.fw * (k || 1), S.fh * (k || 1), 1); sp.position.set(x, 0, z); scene.add(sp);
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

  // ---------------- nước (đầm, sông) — bản 9.17 ----------------
  // khoảng cách tới bờ tính ngay trong shader (cùng công thức với pondR / riverX) để: mép bờ mềm lượn, gần bờ nông trong,
  // giữa sâu sẫm, sóng vỗ bờ, bóng bờ xa soi xuống, sông có dòng chảy. Cảnh vật ven nước soi bóng (engine/sprites.js SP.refl).
  const WATER_GL = [
    'float wh(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }',
    'float wn0(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(wh(i), wh(i + vec2(1.0, 0.0)), f.x), mix(wh(i + vec2(0.0, 1.0)), wh(i + vec2(1.0, 1.0)), f.x), f.y); } float wn(vec2 p){ return 0.5 + (wn0(p) + wn0(mat2(0.8, -0.6, 0.6, 0.8) * p + 19.1) - 1.0) * 0.72; }',
    'float hkRiverX(float z){ return 11550.0 + 260.0 * sin(z / 1300.0) + 120.0 * sin(z / 530.0 + 1.0); }',
    'float hkPondR(float a){ return 860.0 + 150.0 * sin(3.0 * a + 1.0) + 70.0 * sin(5.0 * a + 0.4); }',
    'vec2 hkWD2(vec2 p){ vec2 v = p - vec2(' + POND.x.toFixed(1) + ', ' + POND.z.toFixed(1) + '); return vec2(hkPondR(atan(v.y, v.x)) - length(v), ' + RIVER_W.toFixed(1) + ' - abs(p.x - hkRiverX(p.y))); }',
    'float hkEdgeN(vec2 p){ return wn(p * 0.02) * 0.6 + wn(p * 0.07) * 0.4; }',
    'float hkWaterA(vec2 p){ vec2 dd = hkWD2(p); float ds = max(dd.x, dd.y) + (hkEdgeN(p) - 0.5) * 34.0; return smoothstep(-34.0, 26.0, ds) * smoothstep(-20.0, 70.0, ds); }'].join('\n');
  const WATER_PAD = 64;   // lưới nước tràn ra bờ để mép mờ dần vào cỏ
  function waterMat() {
    return new THREE.ShaderMaterial({
      uniforms: Object.assign({ uT: U.uT, uNight: { value: 0 } }, THREE.UniformsUtils.clone(THREE.UniformsLib.fog)), fog: true, depthWrite: false, side: THREE.DoubleSide,
      // vẽ trong lượt đặc (trộn tay) trước cảnh vật: thuyền, chùa cầu, sen không còn bị mặt nước phủ mờ nửa dưới
      transparent: false, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      vertexShader: 'varying vec3 vW;\n#include <fog_pars_vertex>\nvoid main(){ vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;\n#include <fog_vertex>\n}',
      fragmentShader: ['uniform float uT, uNight; varying vec3 vW;', '#include <fog_pars_fragment>', WATER_GL, HK.WFX,
        'float rh(vec2 q, float t){ return wn(q * 0.032 + vec2(t * 0.16, t * 0.05)) * 0.6 + wn(q * 0.085 - vec2(t * 0.1, t * 0.27)) * 0.4; }',
        'void main(){ float t = uT * 0.001; vec2 p = vW.xz;',
        '  vec2 dd = hkWD2(p); float d = max(dd.x, dd.y), isR = step(dd.x, dd.y), en = hkEdgeN(p), ds = d + (en - 0.5) * 34.0;',
        '  float a = smoothstep(-34.0, 26.0, ds); if (a < 0.01) discard;',
        '  vec2 q = p - vec2(0.0, t * 42.0) * isR;',                                   // sông chảy theo trục z
        '  float h0 = rh(q, t), hx = rh(q + vec2(5.0, 0.0), t), hz = rh(q + vec2(0.0, 5.0), t);',
        '  vec3 N = normalize(vec3((h0 - hx) * 1.7, 1.0, (h0 - hz) * 1.7)); vec3 V = normalize(cameraPosition - vW);',
        '  float fr = pow(1.0 - max(dot(N, V), 0.0), 2.0);',
        '  vec3 c = mix(vec3(0.34, 0.42, 0.29), vec3(0.16, 0.3, 0.28), smoothstep(0.0, 120.0, d));',   // nông: lộ bùn cát, xanh rêu
        '  c = mix(c, vec3(0.08, 0.19, 0.2), smoothstep(80.0, 420.0, d));',                              // sâu: xanh thẫm
        '  float cl = smoothstep(0.42, 0.86, wn(p * 0.0012 + vec2(t * 0.012, t * 0.005)) * 0.7 + wn(p * 0.004 + 3.0) * 0.3);',
        '  vec3 sky = mix(vec3(0.36, 0.5, 0.52), vec3(0.68, 0.75, 0.74), cl);',                          // trời và mây trôi soi xuống
        '  c = mix(c, sky, clamp(0.06 + fr * 0.38 + (N.x * 0.6 - N.z * 0.4) * 0.25, 0.0, 0.48));',
        '  vec2 fb = hkWD2(p - vec2(0.0, 170.0)); float band = 1.0 - smoothstep(-70.0, 70.0, max(fb.x, fb.y));',
        '  c = mix(c, c * vec3(0.42, 0.58, 0.5), band * 0.5);',                                          // bờ xa + cây ven bờ đổ bóng xuống nước
        '  vec3 L = normalize(vec3(-0.4, 0.75, 0.35)); float sp = pow(max(dot(reflect(-L, N), V), 0.0), 80.0);',
        '  c += vec3(1.0, 0.95, 0.8) * sp * 0.5 * (1.0 - uNight) * smoothstep(10.0, 60.0, d);',          // nắng lấp lánh
        '  float wv = smoothstep(0.84, 1.0, sin(d * 0.085 - t * 1.4 + en * 4.0)) * (1.0 - smoothstep(24.0, 120.0, d)) * smoothstep(4.0, 16.0, d);',
        '  float foam = (1.0 - smoothstep(0.0, 20.0, abs(ds - 8.0 - 5.0 * sin(t * 1.3 + en * 6.0)))) * (0.55 + 0.45 * wn(p * 0.05 + t * 0.2));',
        '  c = mix(c, vec3(0.78, 0.84, 0.8), clamp(wv * 0.13 + foam * 0.26, 0.0, 0.5));',                // sóng vỗ bờ, bọt trắng mép nước
        '  c += vec3(0.05, 0.06, 0.06) * smoothstep(0.6, 0.9, wn(vec2(p.x * 0.03, (p.y - t * 70.0) * 0.006))) * isR * smoothstep(30.0, 120.0, d);',
        '  c = mix(c, c * vec3(0.32, 0.4, 0.62), uNight);',
        '  { float hkA = a * mix(0.6, 0.95, smoothstep(0.0, 150.0, d)); c = hkClear(c, p, t, d, uNight, hkA); gl_FragColor = vec4(c, hkA); }', '#include <fog_fragment>', '}'].join('\n')
    });
  }

  // ---------------- nền đất: ô VLTK2 trộn chống lặp ----------------
  const NOISE_GLSL = [
    'float hkH(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }',
    'float hkV(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hkH(i), hkH(i + vec2(1.0, 0.0)), f.x), mix(hkH(i + vec2(0.0, 1.0)), hkH(i + vec2(1.0, 1.0)), f.x), f.y); }',
    'vec4 hkT(sampler2D t, vec2 u){ vec2 u2 = mat2(0.8, -0.6, 0.6, 0.8) * u * 0.83 + vec2(0.37, 0.71); float k = smoothstep(0.32, 0.68, hkV(u * 0.45)); return mix(texture2D(t, u), texture2D(t, u2), k); }'].join('\n');
  function groundMaterial(maskA, maskB, opt) {
    const T = TEX.map(tile), mat = new THREE.MeshLambertMaterial({ map: T[0], depthWrite: false });
    mat.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, { tG2: { value: T[1] }, tDark: { value: T[2] }, tDry: { value: T[3] }, tDirt: { value: T[4] }, tRoad: { value: T[5] }, tMud: { value: T[6] }, tMA: { value: maskA }, tMB: { value: maskB }, uK: { value: opt.k } });
      sh.fragmentShader = 'uniform sampler2D tG2, tDark, tDry, tDirt, tRoad, tMud, tMA, tMB; uniform float uK;\n' + NOISE_GLSL + '\n' + sh.fragmentShader.replace('#include <map_fragment>', [
        'vec2 tu = vUv * uK; vec2 mu = vec2(vUv.x, 1.0 - vUv.y);',
        'vec4 ma = texture2D(tMA, mu), mb = texture2D(tMB, mu);',
        'float n1 = hkV(tu * 2.3), n2 = hkV(tu * 9.0 + 3.1), nn = n1 * 0.7 + n2 * 0.3 - 0.5;',
        'vec4 cc = mapTexelToLinear(hkT(map, tu));',
        'cc = mix(cc, mapTexelToLinear(hkT(tG2, tu * 0.9 + 0.2)), smoothstep(0.35, 0.75, hkV(tu * 0.31 + 7.0)) * 0.75);',
        'cc = mix(cc, mapTexelToLinear(hkT(tDark, tu * 0.97)), smoothstep(0.25, 0.75, ma.r + nn * 0.5));',
        'cc = mix(cc, mapTexelToLinear(hkT(tDry, tu * 1.03)), smoothstep(0.3, 0.7, ma.g + nn * 0.6));',
        'vec4 cDt = mapTexelToLinear(hkT(tDirt, tu));',
        'cc = mix(cc, cDt, smoothstep(0.32, 0.62, ma.b + nn * 0.55));',
        // bản 9.24: ĐƯỜNG. ma.a là khoảng cách có dấu tới mép đường (dương = trong lòng đường) nên vẽ được ở mọi độ phân giải:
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
        'diffuseColor *= cc;'].join('\n'));
    };
    mat.customProgramCacheKey = () => 'vlground8' + (opt.hill ? 'h' : '');
    return mat;
  }

  // ---------------- dựng ----------------
  async function build(WD) {
    const scene = HK.R.scene, low = HK.R.GFX.lv === 'thap', SP = HK.SP;
    await SP.load(); SP.clear(); SP.pitch = HK.cam.pitch;
    WD.zones = [
      { name: 'Nhà Cộng Đồng', x: CONGDONG.x, z: CONGDONG.z, r: 520 }, { name: 'Sân Trống Đồng', x: PLAZA.x, z: PLAZA.z, r: 480 },
      { name: 'Cây Đa Đầu Làng', x: DA.x, z: DA.z, r: 420 }, { name: 'Giếng Làng', x: WELL.x, z: WELL.z, r: 300 },
      { name: 'Chợ Làng', x: MARKET.x, z: MARKET.z, r: 650 }, { name: 'Lò Rèn', x: FORGE.x, z: FORGE.z, r: 380 }, { name: 'Sân Tập Võ', x: YARD.x, z: YARD.z, r: 300 },
      { name: 'Sân Phơi Thóc', x: DRY.x, z: DRY.z, r: 550 }, { name: 'Nhà Sàn Lạc Hầu', x: SANLON.x, z: SANLON.z, r: 420 }, { name: 'Làng Văn Lang', x: VC.x, z: VC.z, r: HEDGE_R },
      { name: 'Ruộng Lúa Bắc', x: 7000, z: 2700, r: 2700 }, { name: 'Ruộng Đông Bắc', x: 10050, z: 4700, r: 1000 },
      { name: 'Đồi Sói', x: HILL.x, z: HILL.z, r: 1400 }, { name: 'Gò Đền Hùng Vương', x: TEMPLE.x, z: TEMPLE.z, r: 1300 },
      { name: 'Đầm Sen', x: POND.x, z: POND.z, r: 1300 }, { name: 'Rừng Tre', x: BAMBOO.x, z: BAMBOO.z, r: 1300 },
      { name: 'Trại Lạc Tướng', x: CAMP.x, z: CAMP.z, r: 1500 }, { name: 'Bến Đò', x: WHARF.x, z: WHARF.z, r: 600 },
      { name: 'Sông Cái', x: riverX(5000), z: 5000, r: 500 }, { name: 'Vùng Văn Lang', x: MC, z: MC, r: 14000 }
    ];

    // ---- mặt nạ nền. A: R cỏ sẫm, G cỏ úa, B đất sân, A đường | B: R bùn ruộng, G ẩm ven nước ----
    const MS = low ? 512 : 896, ma = new Uint8ClampedArray(MS * MS * 4), mb = new Uint8ClampedArray(MS * MS * 4);
    const yards = [];   // sân đất quanh nhà (điền sau khi đặt nhà)
    const paint = () => {
      for (let j = 0; j < MS; j++) for (let i = 0; i < MS; i++) {
        const x = (i + 0.5) / MS * W, z = (j + 0.5) / MS * H, p = (j * MS + i) * 4;
        let dark = HK.smooth(0.08, 0.4, HK.fbm(x / 1500, z / 1500, 3));
        if (Math.hypot(x - HILL.x, z - HILL.z) < 1500) dark += 0.6 * HK.smooth(1500, 900, Math.hypot(x - HILL.x, z - HILL.z));
        if (Math.hypot(x - BAMBOO.x, z - BAMBOO.z) < 1400) dark += 0.5;
        if (Math.hypot(x - MC, z - MC) > PLAY_R - 400) dark += 0.4;
        let dry = HK.smooth(0.15, 0.45, HK.fbm(x / 1100 + 9, z / 1100 - 4, 3)) * 0.8;
        if (inVillage(x, z, -200)) dry *= 0.6;
        let dirt = 0;
        const dp = Math.hypot(x - PLAZA.x, z - PLAZA.z); if (dp < 640) dirt = HK.smooth(640, 420, dp);
        for (const y of yards) { const d = Math.hypot((x - y[0]) / y[2], (z - y[1]) / (y[2] * 0.8)); if (d < 1) dirt = Math.max(dirt, HK.smooth(1, 0.45, d) * y[3]); }
        if (Math.hypot(x - CAMP.x, z - CAMP.z) < 1300) dirt = Math.max(dirt, 0.8 * HK.smooth(1300, 900, Math.hypot(x - CAMP.x, z - CAMP.z)));
        if (Math.hypot(x - TEMPLE.x, z - TEMPLE.z) < 950) dirt = Math.max(dirt, 0.6 * HK.smooth(950, 600, Math.hypot(x - TEMPLE.x, z - TEMPLE.z)));
        const rd = roadD(x, z), ld = laneD(x, z);
        // bản 9.24: đường lưu khoảng cách có dấu tới mép (shader tự vẽ mép nham nhở, vệt bánh xe); bề rộng đổi dần theo nhiễu
        const rw = 72 + 14 * HK.noise(x / 420 + 1.3, z / 420 - 7.1), lw = 38 + 8 * HK.noise(x / 300 - 4.2, z / 300 + 2.6);   // giữ trong khuôn cũ (~80 / ~45): cây cỏ đặt cách tim đường từ 70–90
        const rsR = rw - rd, rsL = lw - ld, rs = Math.max(rsR, rsL);
        let mud = !HK.DONGQUE && inField(x, z, 30) ? 0.9 : 0, wet = 0;
        const pd = Math.hypot(x - POND.x, z - POND.z) - pondR(Math.atan2(z - POND.z, x - POND.x)); if (pd < 220) { wet = Math.max(wet, HK.smooth(220, 0, pd) * 0.6); mud = Math.max(mud, HK.smooth(150, 0, pd) * 0.6); }
        const rv = Math.abs(x - riverX(z)) - RIVER_W; if (rv < 240) { wet = Math.max(wet, HK.smooth(240, 0, rv) * 0.55); mud = Math.max(mud, HK.smooth(170, 0, rv) * 0.65); }
        ma[p] = HK.clamp(dark, 0, 1) * 255; ma[p + 1] = HK.clamp(dry, 0, 1) * 255; ma[p + 2] = HK.clamp(dirt, 0, 1) * 255; ma[p + 3] = HK.clamp((rs + 60) / 180, 0, 1) * 255;
        // A: độ "đường cái" (có vệt bánh xe, cỏ giữa lưng đường), ngõ trong làng thì không
        mb[p] = mud * 255; mb[p + 1] = wet * 255; mb[p + 3] = HK.clamp((rsR - rsL + 25) / 30, 0, 1) * HK.smooth(-80, -20, rsR) * (0.2 + 0.8 * HK.smooth(HEDGE_R - 350, HEDGE_R + 50, Math.hypot(x - VC.x, z - VC.z))) * 255;   // trong lũy tre: đất giẫm chặt, ít cỏ, ít vệt bánh xe
      }
    };
    HK.blurMask(ma, MS, W, [0, 1, 2], 110); HK.blurMask(mb, MS, W, [0, 1], 70);   // bản 391: mảng nền loang dần
    const maskA = new THREE.DataTexture(ma, MS, MS, THREE.RGBAFormat), maskB = new THREE.DataTexture(mb, MS, MS, THREE.RGBAFormat);
    for (const t of [maskA, maskB]) { t.magFilter = t.minFilter = THREE.LinearFilter; }
    const groundMat = groundMaterial(maskA, maskB, { k: W / 512 });
    const gp = new THREE.PlaneGeometry(W, H); gp.rotateX(-Math.PI / 2); gp.translate(W / 2, 0, H / 2);
    const ground = new THREE.Mesh(gp, groundMat); ground.receiveShadow = true; ground.renderOrder = -2; scene.add(ground); WD.ground = ground;
    // nền xa: không ghi độ sâu (bản cũ ghi độ sâu nên cắt ngang chân nhà, cây)
    const far = new THREE.Mesh(new THREE.PlaneGeometry(60000, 60000).rotateX(-Math.PI / 2).translate(MC, -6, MC), new THREE.MeshLambertMaterial({ color: 0x4f6a36, depthWrite: false }));
    far.renderOrder = -3; scene.add(far);
    {
      const g = new THREE.PlaneGeometry(24000, 24000, 170, 170); g.rotateX(-Math.PI / 2); g.translate(MC, 0, MC);
      const p = g.attributes.position, uv = g.attributes.uv, hs = new Float32Array(p.count);
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), h = height(x, z); hs[i] = h; p.setY(i, h); uv.setXY(i, x / 512, z / 512); }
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

    // ---- ruộng lúa (bản 9.15): ô so le, bờ đất cỏ mọc, nước ruộng soi trời, lúa theo mùa: mạ non / lúa xanh / lúa chín / ruộng đã gặt ----
    const PLOTS = [], BUNDS = [];
    const fieldNight = { value: 0 }; HK.on('night', k => fieldNight.value = k);
    const NOISE_GL = 'float fh(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }\nfloat fn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(fh(i), fh(i + vec2(1.0, 0.0)), f.x), mix(fh(i + vec2(0.0, 1.0)), fh(i + vec2(1.0, 1.0)), f.x), f.y); }\n';
    {
      const rnd = HK.seeded(4242), rr = (a, b) => a + rnd() * (b - a);
      for (const f of FIELDS) {
        const xs = [f.x0]; while (xs[xs.length - 1] < f.x1 - 420) xs.push(xs[xs.length - 1] + rr(300, 460)); xs.push(f.x1);
        for (let i = 0; i < xs.length - 1; i++) {
          const zs = [f.z0]; while (zs[zs.length - 1] < f.z1 - 330) zs.push(zs[zs.length - 1] + rr(230, 340)); zs.push(f.z1);
          for (let j = 0; j < zs.length - 1; j++) {
            const x0 = xs[i], x1 = xs[i + 1], z0 = zs[j], z1 = zs[j + 1], cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
            const n = HK.noise(cx * 0.0009 + 3.1, cz * 0.0012 - 1.7) * 0.7 + 0.5 + rr(-0.16, 0.16);
            const st = n < 0.24 ? 'ma' : n < 0.52 ? 'xanh' : n < 0.88 ? 'chin' : 'gat';
            PLOTS.push({ x0, x1, z0, z1, cx, cz, st, far: Math.hypot(cx - MC, cz - MC) > PLAY_R + 300 });
            if (j) BUNDS.push([x0, z0, x1, z0, 30, 13]);   // bờ ngang trong cột
          }
          BUNDS.push([xs[i], f.z0, xs[i + 1], f.z0, 46, 17], [xs[i], f.z1, xs[i + 1], f.z1, 46, 17]);
        }
        xs.forEach((x, i) => BUNDS.push([x, f.z0, x, f.z1, i === 0 || i === xs.length - 1 ? 46 : 34, i === 0 || i === xs.length - 1 ? 17 : 14]));
      }
    }
    // mặt nạ mùa ruộng (đỏ = đã gặt, xanh lục = mạ non) phủ khung chứa các thửa ruộng
    const FB = FIELDS.reduce((b, f) => [Math.min(b[0], f.x0), Math.min(b[1], f.z0), Math.max(b[2], f.x1), Math.max(b[3], f.z1)], [1e9, 1e9, -1e9, -1e9]);
    const fmask = (() => {
      const S = 25, cw = Math.ceil((FB[2] - FB[0]) / S), ch = Math.ceil((FB[3] - FB[1]) / S), cv = document.createElement('canvas'); cv.width = cw; cv.height = ch;
      const g = cv.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, cw, ch);
      for (const p of PLOTS) { g.fillStyle = p.st === 'gat' ? '#ff0000' : p.st === 'ma' ? '#00ff00' : '#000000'; g.fillRect((p.x0 - FB[0]) / S, (p.z0 - FB[1]) / S, (p.x1 - p.x0) / S, (p.z1 - p.z0) / S); }
      const t = new THREE.CanvasTexture(cv); t.minFilter = t.magFilter = THREE.LinearFilter; t.generateMipmaps = false; return t;
    })();
    // nước ruộng: bùn nâu dưới, mặt nước soi trời gợn sóng; ô đã gặt là đất khô lổ đổ rơm
    const paddyMat = new THREE.ShaderMaterial({ uniforms: Object.assign({ uT: U.uT, uNight: fieldNight, uMask: { value: fmask }, uBox: { value: new THREE.Vector4(FB[0], FB[1], FB[2] - FB[0], FB[3] - FB[1]) } }, THREE.UniformsUtils.clone(THREE.UniformsLib.fog)), fog: true, depthWrite: false,
      vertexShader: 'varying vec3 vW;\n#include <fog_pars_vertex>\nvoid main(){ vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;\n#include <fog_vertex>\n}',
      fragmentShader: 'uniform float uT; uniform float uNight; uniform sampler2D uMask; uniform vec4 uBox; varying vec3 vW;\n#include <fog_pars_fragment>\n' + NOISE_GL +
        'void main(){ vec4 m = texture2D(uMask, (vW.xz - uBox.xy) / uBox.zw); float n = fn(vW.xz * 0.012) * 0.6 + fn(vW.xz * 0.05) * 0.4;\n' +
        ' vec3 mud = mix(vec3(0.17, 0.14, 0.08), vec3(0.25, 0.2, 0.11), n);\n' +
        ' float rip = sin(vW.x * 0.055 + uT * 0.0021 + fn(vW.xz * 0.008) * 6.0) * sin(vW.z * 0.047 - uT * 0.0016);\n' +
        ' vec3 sky = mix(vec3(0.34, 0.48, 0.5), vec3(0.52, 0.65, 0.68), 0.5 + 0.5 * rip);\n' +
        ' float cl = smoothstep(0.5, 0.85, fn(vW.xz * 0.0019 + vec2(uT * 0.000012, uT * 0.000005)) * 0.7 + fn(vW.xz * 0.006) * 0.3); sky = mix(sky, vec3(0.74, 0.8, 0.8), cl * 0.55);\n' +
        ' vec3 water = mix(mud, sky, 0.5 + 0.14 * n + 0.16 * m.g);\n' +
        ' water += vec3(0.10, 0.10, 0.08) * smoothstep(0.82, 1.0, rip) * fn(vW.xz * 0.02 + uT * 0.0003);\n' +
        ' vec3 dry = mix(vec3(0.30, 0.23, 0.13), vec3(0.42, 0.34, 0.2), fn(vW.xz * 0.03));\n' +
        ' dry = mix(dry, vec3(0.62, 0.5, 0.27), smoothstep(0.62, 0.8, fn(vW.xz * vec2(0.11, 0.04))) * 0.7);\n' +
        ' vec3 c = mix(water, dry, m.r); c = mix(c, c * vec3(0.42, 0.47, 0.66), uNight); gl_FragColor = vec4(c, 1.0);\n#include <fog_fragment>\n}' });
    for (const f of FIELDS) { const plane = new THREE.Mesh(new THREE.PlaneGeometry(f.x1 - f.x0, f.z1 - f.z0), paddyMat); plane.rotation.x = -Math.PI / 2; plane.position.set((f.x0 + f.x1) / 2, 1, (f.z0 + f.z1) / 2); plane.renderOrder = -1; scene.add(plane); }

    // ---- bản 9.16: lúa vẽ tay kiểu tranh (nét cọ mềm), bỏ hẳn lá lúa 3D cứng ----
    // mỗi thửa là một tấm ảnh vẽ sẵn (assets/gt/ruong_*.webp) lặp theo toạ độ thế giới, trộn 2 lớp chống lặp,
    // sóng lúa: dải sáng chạy qua cả đồng theo gió; mép trước thửa có hông lúa (thân + ngọn) và khóm lúa đung đưa
    const TS = 380, CROP = { xanh: { y: 12, tex: 'ruong_xanh', side: 'hong_xanh' }, chin: { y: 14, tex: 'ruong_chin', side: 'hong_chin' }, ma: { y: 2.2, tex: 'ruong_ma', soft: 1 }, gat: { y: 1.6, tex: 'ruong_gat', soft: 1 } };
    const FV = 'attribute vec4 aBox; attribute vec3 aTone; varying vec4 vB; varying vec3 vTone; varying vec3 vW; varying vec2 vUv;\n#include <fog_pars_vertex>\n' +
      'void main(){ vB = aBox; vTone = aTone; vUv = uv; vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0); vW = w.xyz; vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;\n#include <fog_vertex>\n}';
    const FWIND = 'float hkWind(vec2 p, float t){ float wv = sin(dot(p, vec2(0.0036, 0.0022)) - t * 1.25 + fn(p * 0.0013) * 5.0); float g = fn(p * 0.0021 + vec2(t * 0.18, t * 0.07)); return smoothstep(0.25, 1.0, wv) * (0.35 + 0.85 * g); }\n';
    const cropMat = (c, st) => new THREE.ShaderMaterial({
      uniforms: Object.assign({ map: { value: tile('gt/' + c.tex + '.webp') }, uT: U.uT, uNight: fieldNight }, THREE.UniformsUtils.clone(THREE.UniformsLib.fog)), fog: true,
      transparent: !!c.soft, depthWrite: !c.soft,
      vertexShader: FV,
      fragmentShader: 'uniform sampler2D map; uniform float uT, uNight; varying vec4 vB; varying vec3 vTone; varying vec3 vW; varying vec2 vUv;\n#include <fog_pars_fragment>\n' + NOISE_GL + FWIND +
        'void main(){ float t = uT * 0.001; vec2 p = vW.xz;\n' +
        ' float wave = hkWind(p, t);\n' +
        ' vec2 sw = vec2(sin(t * 1.6 + p.x * 0.011 + p.y * 0.007), 0.35 * sin(t * 1.1 + p.y * 0.013)) * (1.2 + 3.0 * wave)' + (c.soft ? ' * 0.3' : '') + ';\n' +
        ' vec2 u = (p + sw) / ' + TS.toFixed(1) + ', u2 = u * 0.93 + vec2(0.37, 0.61); float k = smoothstep(0.32, 0.68, fn(p * 0.0024 + 5.0));\n' +
        ' vec4 c = mix(texture2D(map, u), texture2D(map, u2), k);\n' +
        ' float dl = min(vW.x - vB.x, vB.z - vW.x), df = vW.z - vB.y, dn = vB.w - vW.z, rag = fn(p * 0.085) * 0.65 + fn(p * 0.24) * 0.35;\n' +
        (c.soft
          ? ' float d = min(min(dl, df), dn); c.a *= smoothstep(0.0, 10.0 + 22.0 * rag, d); if (c.a < 0.01) discard;\n'
          : ' float d = min(dl, df); if (d < 10.0 * rag || dn < 0.0) discard;\n c.rgb *= 0.8 + 0.2 * smoothstep(0.0, 34.0, min(d, dn + 14.0));\n') +
        ' c.rgb *= vTone * (0.92 + 0.16 * fn(p * 0.0031 + 2.0));\n' +
        (st === 'chin' ? ' c.rgb = mix(c.rgb, c.rgb * vec3(1.12, 1.1, 1.0) + vec3(0.05, 0.045, 0.01), wave * 0.6);\n'
          : st === 'xanh' ? ' c.rgb = mix(c.rgb, c.rgb * vec3(1.12, 1.16, 1.02) + vec3(0.04, 0.06, 0.02), wave * 0.6);\n' : '') +
        ' c.rgb = mix(c.rgb, c.rgb * vec3(0.42, 0.47, 0.66), uNight); gl_FragColor = c;\n#include <fog_fragment>\n}' });
    const sideMat = c => new THREE.ShaderMaterial({
      uniforms: Object.assign({ map: { value: tile('gt/' + c.side + '.webp') }, uT: U.uT, uNight: fieldNight }, THREE.UniformsUtils.clone(THREE.UniformsLib.fog)), fog: true, transparent: true, depthWrite: false,
      vertexShader: FV,
      fragmentShader: 'uniform sampler2D map; uniform float uT, uNight; varying vec4 vB; varying vec3 vTone; varying vec3 vW; varying vec2 vUv;\n#include <fog_pars_fragment>\n' + NOISE_GL + FWIND +
        'void main(){ float t = uT * 0.001; vec2 p = vW.xz; float wave = hkWind(p, t);\n' +
        ' float sx = (sin(t * 1.6 + p.x * 0.011 + p.y * 0.007) * (1.2 + 3.0 * wave)) * vUv.y * vUv.y;\n' +
        ' vec4 c = texture2D(map, vec2((p.x + sx) / ' + TS.toFixed(1) + ', vUv.y));\n' +
        ' float dl = min(vW.x - vB.x, vB.z - vW.x); c.a *= smoothstep(0.0, 18.0, dl) * smoothstep(0.0, 0.12, vUv.y); if (c.a < 0.01) discard;\n' +
        ' c.rgb *= vTone * (0.92 + 0.16 * fn(p * 0.0031 + 2.0)) * (0.78 + 0.22 * vUv.y);\n' +
        ' c.rgb = mix(c.rgb, c.rgb * vec3(0.42, 0.47, 0.66), uNight); gl_FragColor = c;\n#include <fog_fragment>\n}' });
    {
      const frnd = HK.seeded(9160), fr = (a, b) => a + frnd() * (b - a), IN = 14;
      const flatGeo = new THREE.PlaneGeometry(1, 1); flatGeo.rotateX(-Math.PI / 2);
      const sideGeo = new THREE.PlaneGeometry(1, 1); sideGeo.translate(0, 0.5, 0);
      const mk = (geo0, mat, list, place) => {
        const geo = geo0.clone(), box = new Float32Array(list.length * 4), tone = new Float32Array(list.length * 3);
        const im = new THREE.InstancedMesh(geo, mat, list.length);
        list.forEach((p, i) => { place(p, i, im); box.set(p.cb, i * 4); tone.set(p.tone, i * 3); });
        geo.setAttribute('aBox', new THREE.InstancedBufferAttribute(box, 4)); geo.setAttribute('aTone', new THREE.InstancedBufferAttribute(tone, 3));
        im.instanceMatrix.needsUpdate = true; im.frustumCulled = false; return im;
      };
      for (const p of PLOTS) {
        const c = CROP[p.st]; p.top = c.y; p.cb = [p.x0 + IN, p.z0 + IN, p.x1 - IN, p.z1 - IN];
        const k = fr(0, 1);
        p.tone = p.st === 'chin' ? [HK.lerp(0.88, 1.06, k), HK.lerp(1.0, 0.93, k), HK.lerp(0.84, 0.88, k)] : p.st === 'xanh' ? [HK.lerp(0.84, 1.1, k), HK.lerp(0.92, 1.08, k), HK.lerp(0.92, 0.8, k)] : [1, 1, 1].map(v => v * HK.lerp(0.94, 1.06, k));
      }
      for (const st of ['xanh', 'chin', 'ma', 'gat']) {
        const c = CROP[st], list = PLOTS.filter(p => p.st === st && !p.far); if (!list.length) continue;
        const top = mk(flatGeo, cropMat(c, st), list, (p, i, im) => { m4.makeScale(p.cb[2] - p.cb[0], 1, p.cb[3] - p.cb[1]); m4.setPosition((p.cb[0] + p.cb[2]) / 2, c.y, (p.cb[1] + p.cb[3]) / 2); im.setMatrixAt(i, m4); });
        top.renderOrder = c.soft ? -1 : 0; scene.add(top);
        if (c.side) {   // hông thửa phía trước (nhìn từ camera): thân lúa sẫm, ngọn sáng nhô cao hơn mặt lúa một chút
          const sd = mk(sideGeo, sideMat(c), list, (p, i, im) => { m4.makeScale(p.cb[2] - p.cb[0], c.y + 9, 1); m4.setPosition((p.cb[0] + p.cb[2]) / 2, 0.8, p.cb[3] + 0.6); im.setMatrixAt(i, m4); });
          scene.add(sd);
        }
      }
    }

    // bờ ruộng: dải đất nện vẽ tay, cỏ mọc hai mép, mép trước sẫm như bờ đắp cao; hơi uốn lượn
    {
      const segs2 = [], brnd = HK.seeded(77);
      for (const [x0, z0, x1, z1, w] of BUNDS) {
        const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / 240)), ux = (x1 - x0) / L, uz = (z1 - z0) / L, px = -uz, pz = ux;
        const pts = []; for (let k = 0; k <= n; k++) { const t = k / n, j = (k && k < n) ? (brnd() - 0.5) * 16 : 0; pts.push([x0 + (x1 - x0) * t + px * j, z0 + (z1 - z0) * t + pz * j]); }
        for (let k = 0; k < n; k++) { const [ax0, az0] = pts[k], [bx, bz] = pts[k + 1]; segs2.push([(ax0 + bx) / 2, (az0 + bz) / 2, Math.hypot(bx - ax0, bz - az0) + 18, Math.atan2(-(bz - az0), bx - ax0), w * (1.45 + brnd() * 0.25), Math.abs(uz) < 0.5 ? 1 : 0, brnd() * 10]); }
      }
      const geo = new THREE.PlaneGeometry(1, 1); geo.rotateX(-Math.PI / 2);
      const aL = new Float32Array(segs2.length * 3);
      const bmat = new THREE.ShaderMaterial({
        uniforms: Object.assign({ map: { value: tile('gt/bo_ruong.webp') }, uNight: fieldNight }, THREE.UniformsUtils.clone(THREE.UniformsLib.fog)), fog: true, transparent: true, depthWrite: false,
        vertexShader: 'attribute vec3 aL; varying vec2 vU; varying float vH; varying vec3 vW;\n#include <fog_pars_vertex>\nvoid main(){ vU = vec2((uv.x - 0.5) * aL.x / 230.0 + aL.z, uv.y); vH = aL.y; vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0); vW = w.xyz; vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;\n#include <fog_vertex>\n}',
        fragmentShader: 'uniform sampler2D map; uniform float uNight; varying vec2 vU; varying float vH; varying vec3 vW;\n#include <fog_pars_fragment>\n' + NOISE_GL +
          'void main(){ vec4 c = texture2D(map, vU); c.rgb *= 0.9 + 0.2 * fn(vW.xz * 0.006);\n' +
          ' c.rgb *= mix(1.0, mix(0.62, 1.0, smoothstep(0.08, 0.42, vU.y)), vH); c.rgb *= 1.0 + 0.08 * vH * smoothstep(0.5, 0.85, vU.y);\n' +
          ' c.rgb = mix(c.rgb, c.rgb * vec3(0.42, 0.47, 0.66), uNight); gl_FragColor = c;\n#include <fog_fragment>\n}' });
      const bm = new THREE.InstancedMesh(geo, bmat, segs2.length);
      segs2.forEach(([x, z, L, a, w, hz, o], i) => { qq.setFromAxisAngle(ax, a); m4.compose(pv.set(x, 3, z), qq, sv.set(L, 1, w)); bm.setMatrixAt(i, m4); aL.set([L, hz, o], i * 3); });
      geo.setAttribute('aL', new THREE.InstancedBufferAttribute(aL, 3));
      bm.renderOrder = -1; bm.frustumCulled = false; scene.add(bm);
      WD.bundPts = segs2.map(s => [s[0], s[1]]);
    }
    WD.plots = PLOTS;


    // ---- đầm sen + sông ----
    const wm = waterMat(); HK.on('night', k => wm.uniforms.uNight.value = k);
    const pondShape = new THREE.Shape(); for (let i = 0; i <= 96; i++) { const a = i / 96 * 6.283, r = pondR(a) + WATER_PAD; i ? pondShape.lineTo(Math.cos(a) * r, Math.sin(a) * r) : pondShape.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
    const pond = new THREE.Mesh(new THREE.ShapeGeometry(pondShape, 96), wm); pond.rotation.x = Math.PI / 2; pond.position.set(POND.x, WATER_Y, POND.z); pond.renderOrder = -1.2; scene.add(pond);
    {
      const pos = [], idx = []; let v = 0, RW = RIVER_W + WATER_PAD;
      for (let z = -400; z <= H + 400; z += 100) { const cx = riverX(z); pos.push(cx - RW, WATER_Y, z, cx + RW, WATER_Y, z); if (v) idx.push(v - 2, v, v - 1, v - 1, v, v + 1); v += 2; }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
      const river = new THREE.Mesh(g, wm); river.renderOrder = -1.2; river.frustumCulled = false; scene.add(river);
    }
    // bóng soi: cảnh vật đứng trong nước hoặc sát bờ (trong 320 đơn vị) in ngược xuống mặt nước
    SP.refl = low ? null : { y: WATER_Y, glsl: WATER_GL, near: (x, z) => inWater(x, z, 320) };
    WD.blockFn((x, z) => inPond(x, z, -40) || inRiver(x, z, -30));

    // ======================= KIẾN TRÚC =======================
    const A = (k, x, z, o) => SP.add(k, x, z, o);
    const foot = it => it && it.e.fp ? SP.foot(it.key, it.x, it.z, it.s, it.flip, 1) : null;
    const houses = [];
    // nhà + sân: đặt nhà, ghi sân đất, chờ rải đồ đạc
    const house = (k, x, z, o) => { const it = A(k, x, z, o); if (!it) return null; const P = foot(it); houses.push({ it, P }); if (P) { const cx = (P[0][0] + P[2][0]) / 2, cz = (P[0][1] + P[2][1]) / 2, rr = Math.max(Math.abs(P[2][0] - P[0][0]), 300) * 0.75; yards.push([cx, cz + 90, rr, (o && o.dirt) || 0.75]); } return it; };

    // --- trung tâm: sân trống đồng, cây nêu, cột tô-tem ---
    A('san_ds_lon', PLAZA.x, PLAZA.z, { block: false });
    A('trong_dong', DRUM.x, DRUM.z, { rk: 0.9 });
    for (const [dx, dz] of [[-470, -300], [470, -300], [-520, 280], [520, 280]]) A('cay_neu', PLAZA.x + dx, PLAZA.z + dz, { s: 1.5 });
    A('den_da2', PLAZA.x - 300, PLAZA.z - 470); A('den_da2', PLAZA.x + 300, PLAZA.z - 470, { flip: true });
    A('den_da2', PLAZA.x - 640, PLAZA.z + 20); A('den_da2', PLAZA.x + 640, PLAZA.z + 20, { flip: true });
    // --- nhà cộng đồng (nhà rông lợp tranh) + cột tô-tem hai bên lối vào ---
    house('nt_congdong', CONGDONG.x, CONGDONG.z, { s: 1.45, dirt: 0.9 });
    A('totem1', CONGDONG.x - 330, CONGDONG.z + 580, { s: 1.05 }); A('totem1', CONGDONG.x + 330, CONGDONG.z + 580, { s: 1.05, flip: true });
    A('totem2', CONGDONG.x - 700, CONGDONG.z + 120); A('totem2', CONGDONG.x + 650, CONGDONG.z + 180, { flip: true });
    A('trong_cai', CONGDONG.x + 520, CONGDONG.z - 80, { s: 0.85 });
    A('lat_da', CONGDONG.x - 60, CONGDONG.z + 560, { s: 1.2, block: false }); A('lat_da', CONGDONG.x + 130, CONGDONG.z + 680, { s: 1.1, block: false, flip: true });
    // --- nhà sàn Lạc hầu ---
    house('nt_sanlon', SANLON.x, SANLON.z, { s: 1.1, dirt: 0.8 });
    A('totem2', SANLON.x - 520, SANLON.z + 360); A('cay_neu', SANLON.x + 420, SANLON.z + 420, { s: 1.3 });
    // --- cây đa đầu làng ---
    A('da', DA.x, DA.z, { s: 1.1, rk: 1.2 }); A('bui1', DA.x - 230, DA.z + 120, { block: false, s: 0.9 }); A('sw_duongxi', DA.x + 230, DA.z + 140, { block: false }); A('den_da2', DA.x + 330, DA.z + 330); A('da_reu', DA.x - 360, DA.z + 260, { s: 0.8 });
    // --- nhà dân (nhà tranh, nhà sàn) ---
    // bản 9.20: nhà dân xếp lại — không đè lũy tre, không chắn ngõ / đường, nhà trước không che nhà sau
    const HOUSES = [
      ['nt_dan2', 8500, 8280], ['nt_dan1', 7360, 5010, 1], ['nt_dan2', 5280, 6020], ['nt_dan1', 6680, 5350, 1], ['nt_dan1', 8580, 5680],
      ['nt_dan2', 8750, 6260, 1], ['nt_dan1', 4970, 6840], ['nt_dan2', 5250, 7800, 1], ['nt_dan2', 5870, 8680], ['nt_dan1', 6400, 8900, 1],
      ['nt_dan1', 7800, 8820, 1], ['leu_chua', 9050, 7840], ['nt_dan2', 5470, 6580, 1], ['leu_chua', 7510, 8410, 1]
    ];
    for (const [k, x, z, fl] of HOUSES) house(k, x, z, { flip: !!fl, s: k === 'nt_sanlon' ? 0.78 : k === 'leu_chua' ? 1.05 : 1 });
    // --- lò rèn, sân tập võ ---
    house('nt_loren', FORGE.x, FORGE.z, { dirt: 0.95 }); A('cui', FORGE.x + 280, FORGE.z + 170); A('gia_vk', FORGE.x - 260, FORGE.z + 140); A('vo_ruou', FORGE.x + 190, FORGE.z - 160);
    yards.push([YARD.x, YARD.z, 330, 0.9]);
    A('coc_go', YARD.x - 120, YARD.z - 90); A('hinh_nom', YARD.x + 150, YARD.z + 110, { s: 0.9 }); A('bia_tap', YARD.x + 300, YARD.z - 300); A('gia_vk', YARD.x - 280, YARD.z + 120, { flip: true });
    // --- giếng làng ---
    yards.push([WELL.x, WELL.z + 40, 320, 0.8]);
    A('gieng_da', WELL.x, WELL.z); A('xo_nuoc', WELL.x + 150, WELL.z + 90); A('chum_nuoc', WELL.x - 170, WELL.z + 80);
    A('day_phoi', WELL.x + 420, WELL.z - 60, { block: false }); A('da_giat', WELL.x - 120, WELL.z + 210, { block: false });
    // --- sân phơi, kho thóc ---
    yards.push([DRY.x, DRY.z, 520, 0.95]);
    A('rom_phoi', DRY.x - 220, DRY.z + 60, { block: false }); A('rom_phoi', DRY.x + 120, DRY.z + 180, { block: false, flip: true }); A('rom_phoi', DRY.x + 60, DRY.z - 160, { block: false });
    A('dong_rom', DRY.x - 470, DRY.z - 120); A('dong_rom', DRY.x + 420, DRY.z - 260, { flip: true }); A('chong_rom', DRY.x + 250, DRY.z + 380);
    A('kho_lua', DRY.x - 200, DRY.z - 420); A('kho_lua', DRY.x + 200, DRY.z - 470, { flip: true, s: 0.9 }); A('xe_lua', DRY.x - 480, DRY.z + 260); A('thung_thoc', DRY.x + 260, DRY.z + 30);
    // --- chợ làng (hai bên đường ra bến) ---
    yards.push([MARKET.x, MARKET.z, 700, 0.6]);
    const STALL = [['cho_lan', 7900, 6980], ['sap_qua', 8350, 6950], ['mai_tranh', 8850, 6900], ['cho_lan', 7950, 7560, 1], ['mai_tranh', 8450, 7600, 1], ['sap_qua', 8950, 7560, 1]];
    for (const [k, x, z, fl] of STALL) A(k, x, z, { flip: !!fl, s: k === 'mai_tranh' ? 0.8 : 1 });
    A('phoi_thuoc', 8650, 7100, { block: false }); A('ro_tre', 8300, 7420, { s: 0.8 }); A('chum_nuoc', 8700, 7480); A('vo_ruou', 8780, 7520); A('thung_thoc', 8200, 6830);
    A('xe_day', 8800, 6620, { flip: true });  A('den_tranh', 9250, 7650, { flip: true });
    A('gia_chu', 7620, 6830, { s: 0.85 }); A('ban_do', 7720, 6930, { s: 0.9 });   // thầy đồ cho chữ
    A('bep_lua', 8120, 7080);   // ấm nước vối của bà hàng nước
    // --- cổng làng: bắc, nam = cổng tô-tem; đông, tây = tháp canh hai bên ---
    const gateAt = (g, fl) => { const it = A('nt_cong', g.x, g.z, { block: false, flip: fl, s: 1.1 }); const P = foot(it); if (P) { WD.blockCircle(P[0][0], P[0][1], 32); WD.blockCircle(P[2][0], P[2][1], 32); } };
    gateAt(G_N, false); gateAt(G_S, true);
    house('nt_thapcanh', G_E.x - 60, G_E.z - 420, { s: 0.9, dirt: 0.4 }); house('nt_thapcanh', G_E.x - 40, G_E.z + 380, { s: 0.9, flip: true, dirt: 0.4 });
    house('nt_thapcanh', G_W.x + 60, G_W.z - 420, { s: 0.9, flip: true, dirt: 0.4 }); house('nt_thapcanh', G_W.x + 40, G_W.z + 380, { s: 0.9, dirt: 0.4 });
    A('cay_neu', G_E.x + 230, G_E.z - 170, { s: 1.3 }); A('cay_neu', G_E.x + 230, G_E.z + 190, { s: 1.3 }); 
    A('den_tranh', G_N.x - 260, G_N.z + 160); A('den_tranh', G_S.x + 260, G_S.z - 120, { flip: true });

    // --- gò đền Hùng Vương (tây) ---
    A('dien_lon', TEMPLE.x - 450, TEMPLE.z - 1500);
    A('tuong_llq', TEMPLE.x + 250, TEMPLE.z + 100);
    A('nha_bia', TEMPLE.x - 1250, TEMPLE.z + 250, { s: 0.85 });
    A('khue_van_cac', TEMPLE.x + 1050, TEMPLE.z - 650, { s: 0.85 });
    A('hac_dong', TEMPLE.x + 560, TEMPLE.z + 520); A('hac_dong', TEMPLE.x - 520, TEMPLE.z + 560, { flip: true });
    A('den_da', TEMPLE.x + 700, TEMPLE.z + 150); A('den_da', TEMPLE.x - 700, TEMPLE.z + 200); A('den_da', TEMPLE.x + 300, TEMPLE.z - 620); A('den_da', TEMPLE.x - 600, TEMPLE.z - 560);
    A('ga_da', TEMPLE.x + 900, TEMPLE.z + 600); A('kinnara', TEMPLE.x - 950, TEMPLE.z + 700);
    A('cong_nghe', TEMPLE.x + 1350, TEMPLE.z + 300, { s: 0.85 });
    A('cay_neu', TEMPLE.x - 150, TEMPLE.z - 800, { s: 1.2 }); A('cay_neu', TEMPLE.x + 350, TEMPLE.z - 790, { s: 1.2 });
    A('dinh_lang', TEMPLE.x + 1500, TEMPLE.z - 1500, { s: 0.85 });
    // --- đầm sen (tây nam) ---
    A('den_ngoc_son', POND.x - 900, POND.z - 150, { s: 0.85, block: false });
    SP.blockPoly(SP.foot('den_ngoc_son', POND.x - 900, POND.z - 150, 0.85, false, 0.55));
    A('thuy_dinh', POND.x + 900, POND.z - 700, { s: 0.9 });
    A('rua_vang', POND.x + 150, POND.z + 1150, { s: 0.85 });
    A('leu_chua', POND.x + 1350, POND.z + 250, { s: 1.0 });
    const JETTY = { x: POND.x + 420, z: POND.z - pondR(-1.45) + 40 };
    A('cau_go', JETTY.x, JETTY.z, { block: false, s: 1.05 });
    // --- trại Lạc tướng (đông nam) ---
    A('doanh_trai', CAMP.x + 350, CAMP.z + 450, { s: 0.9 });
    A('giang_vo_duong', CAMP.x - 1350, CAMP.z + 700, { s: 0.85 });
    A('lau_no', CAMP.x - 800, CAMP.z - 700); A('lau_no', CAMP.x + 1350, CAMP.z - 650, { flip: true });
    A('cot_co', CAMP.x + 200, CAMP.z - 950, { s: 0.85 });
    A('tuong_gach_1', CAMP.x - 300, CAMP.z - 1350, { s: 0.9 }); A('tuong_gach_3', CAMP.x + 950, CAMP.z - 1250, { s: 0.9 });
    A('leu_go', CAMP.x - 1500, CAMP.z - 250, { s: 0.85 }); A('bep_lua', CAMP.x - 200, CAMP.z - 430); A('bep_lua', 7330, 8300); A('trong_cai', CAMP.x - 150, CAMP.z - 520, { s: 0.9 });
    A('coc_go', CAMP.x + 650, CAMP.z - 300); A('hinh_nom', CAMP.x - 500, CAMP.z + 50); A('gia_vk', CAMP.x + 300, CAMP.z - 150); A('bia_tap', CAMP.x + 900, CAMP.z + 50); A('bia_tap', CAMP.x + 1000, CAMP.z + 150);
    A('rao_coc', CAMP.x - 1100, CAMP.z - 1050); A('rao_coc', CAMP.x + 1500, CAMP.z - 1000, { flip: true }); A('rao_coc', CAMP.x - 1750, CAMP.z + 300);
    // --- bến đò, nhà chài, chùa cầu ---
    A('leu_tranh', WHARF.x - 520, WHARF.z - 520, { s: 0.95 }); A('luoi_ca', WHARF.x - 250, WHARF.z + 380, { s: 0.9 }); A('ro_tre', WHARF.x - 560, WHARF.z + 120, { s: 0.75 });
    A('da_giat', WHARF.x + 160, WHARF.z + 240, { block: false }); A('den_tranh', WHARF.x - 100, WHARF.z - 160);
    A('thuyen_mai', riverX(WHARF.z + 60) + 20, WHARF.z + 60, { block: false, s: 0.9 }); A('thuyen_chai', riverX(5900) - 60, 5900, { block: false, flip: true }); A('thuyen_chai', riverX(9300) + 40, 9300, { block: false });
    A('chua_cau', riverX(4900), 4900, { block: false, s: 0.85 });
    // --- quán nghỉ đầu ruộng, chòi canh ruộng ---
    A('leu_chua', 5500, 4350, { s: 0.95 }); A('leu_chua', 9950, 6250, { s: 0.9, flip: true }); A('mai_tranh', 8400, 4300, { s: 0.75 });
    for (const [x, z] of [[5200, 2300], [7300, 3100], [8800, 2000], [6200, 1800], [10100, 4500]]) A('bu_nhin', x, z, { block: false, s: 1.15 });
    A('dong_rom', 4150, 3000); A('dong_rom', 9850, 3300, { flip: true }); A('chong_rom', 4100, 2500); A('rom_phoi', 6100, 4250, { block: false }); A('dong_rom', 7300, 4150);

    const CUOI = { x: 9150, z: 4750 };   // cây đa của chú Cuội (đông bắc, ngoài lũy tre, bên đường)
    // NPC: q = có trong nhiệm vụ (tải trước); còn lại tải ngầm sau khi vào game
    // bản 9.22–9.23: NPC mẫu .glb dựng bằng Tripo (engine/glb.js, assets/glb/<tên>.wasm)
    if (HK.GLB) Object.assign(HK.GLB.cfg, { 'glb/cotam': { h: 175 }, 'glb/mynuong': { h: 177 }, 'glb/haisen': { h: 172 }, 'glb/lacnu': { h: 172 }, 'glb/banhoa': { h: 174 }, 'glb/quanho': { h: 175 } });
    // NPC Tripo đợt 2: Vua Hùng, Lý Trưởng, Thầy Đồ, Bà Hàng Nước, Ông Lái Đò, Thạch Sanh, Nữ Tướng Cưỡi Voi — mỗi người một dáng đứng, dáng tay riêng (h tính cả mũ, mão, cờ)
    if (HK.GLB) Object.assign(HK.GLB.cfg, { 'glb/vuahung': { h: 204 }, 'glb/lytruong': { h: 192 }, 'glb/thaydo': { h: 186 }, 'glb/banuoc': { h: 168 }, 'glb/onglai': { h: 190 }, 'glb/thachsanh': { h: 194 }, 'glb/tuongvoi': { h: 420 } });
    WD.npcs = [
      { id: 'gialang', name: 'Già Làng', x: DA.x + 260, z: DA.z + 360, face: Math.PI * 0.85, body: 'npc/vn_gialang', q: 1 },
      { id: 'vosu', name: 'Võ Sư Họ Nguyễn', x: YARD.x + 180, z: YARD.z + 230, face: Math.PI * 0.75, body: 'npc/vn_vosu', q: 1 },
      { id: 'banuoc', name: 'Bà Hàng Nước', x: 8150, z: 7180, face: -Math.PI * 0.6, body: 'glb/banuoc', q: 1 },
      { id: 'lactuong', name: 'Lạc Tướng', x: CAMP.x - 420, z: CAMP.z - 250, face: Math.PI * 0.8, body: 'npc/vn_lactuong' },
      { id: 'onglai', name: 'Ông Lái Đò', x: WHARF.x - 120, z: WHARF.z + 120, face: -Math.PI * 0.5, body: 'glb/onglai', q: 1,
        travel: { map: 'coloa', entry: 'ben', need: 'q7', ask: 'Sang sông lên Thành Cổ Loa?', sub: 'Ông Lái Đò chèo thuyền đưa bạn qua sông Cái tới bến Hoàng Giang, dưới chân thành Cổ Loa.', yes: 'Lên đò', lines: [['Ông Lái Đò', 'Nước lên rồi, thuyền chở được. Cháu muốn qua Cổ Loa thì lên đò đi.']] } },
      // nhân vật quen thuộc trong văn hoá Việt
      { id: 'cotam', name: 'Cô Tấm', x: WELL.x + 60, z: WELL.z + 200, face: -0.3, body: 'glb/cotam' },   // bản 9.22: mẫu dựng bằng Tripo (assets/glb/cotam.glb)
      { id: 'thaydo', name: 'Thầy Đồ', x: 7720, z: 7060, face: 0.4, body: 'glb/thaydo' },
      { id: 'mucdong', name: 'Chú Mục Đồng', x: 5900, z: 4100, face: 0.3, body: 'npc/vn_cuoitrau' },
      { id: 'vuahung', name: 'Vua Hùng', x: TEMPLE.x - 330, z: TEMPLE.z - 1020, face: 0.2, body: 'glb/vuahung' },
      { id: 'mynuong', name: 'Công Chúa Mỵ Nương', x: TEMPLE.x - 660, z: TEMPLE.z - 980, face: -0.3, body: 'glb/mynuong' },
      { id: 'lytruong', name: 'Lý Trưởng', x: CONGDONG.x + 120, z: CONGDONG.z + 600, face: 0.2, body: 'glb/lytruong' },
      { id: 'haisen', name: 'Cô Hái Sen', x: JETTY.x + 40, z: JETTY.z + 60, face: 0.6, body: 'glb/haisen' },
      { id: 'lacnu', name: 'Cô Gái Lạc Việt', x: PLAZA.x + 330, z: PLAZA.z + 380, face: -0.5, body: 'glb/lacnu' },
      { id: 'banhoa', name: 'Bà Bán Hoa', x: 8760, z: 7690, face: -0.9, body: 'glb/banhoa' },
      { id: 'tuongvoi', name: 'Nữ Tướng Cưỡi Voi', x: CAMP.x + 1100, z: CAMP.z - 1000, face: 2.4, body: 'glb/tuongvoi' },
      { id: 'tuongngua', name: 'Lạc Tướng Cưỡi Ngựa', x: 9600, z: 8950, face: -0.6, body: 'npc/vn_tuongngua' },
      { id: 'quanho', name: 'Liền Chị Quan Họ', x: PLAZA.x - 380, z: PLAZA.z + 420, face: 0.6, body: 'glb/quanho' },
      { id: 'cuoi', name: 'Chú Cuội', x: CUOI.x - 160, z: CUOI.z + 230, face: 0.4, body: 'npc/vn_aulac_nam' },
      { id: 'thachsanh', name: 'Thạch Sanh', x: 7400, z: 10850, face: -0.4, body: 'glb/thachsanh' }
    ];
    // dân thường (không tên): đứng hoặc đi dạo quanh chỗ của mình
    WD.folk = [
      { body: 'npc/vn_dongson_nu', x: PLAZA.x + 120, z: PLAZA.z + 470, face: -0.4 },
      { body: 'npc/vn_dongson_nam', x: PLAZA.x - 680, z: PLAZA.z - 520, face: 0.9 },
      { body: 'npc/vn_aulac_nam', x: 8600, z: 7180, face: 3.6 },
      { body: 'npc/vn_nonla', x: 8500, z: 7300, face: 2.6, wander: 300 },
      { body: 'npc/vn_dongson_nam', x: TEMPLE.x + 250, z: TEMPLE.z + 650, face: 3.1 },
      { body: 'npc/vn_dongson_nu', x: TEMPLE.x - 250, z: TEMPLE.z + 700, face: 3.3 },
      { body: 'npc/vn_linh', x: CAMP.x - 900, z: CAMP.z - 300, face: 1.2 },
      { body: 'npc/vn_linh', x: CAMP.x - 400, z: CAMP.z - 1000, face: 0.4 },
      { body: 'npc/vn_linh', x: 9250, z: 9930, face: 2.0 },
      { body: 'npc/vn_linh', x: G_E.x + 380, z: G_E.z, face: 1.6 },
      { body: 'npc/vn_dongson_nu', x: DRY.x - 320, z: DRY.z + 330, face: 0.2 },
      { body: 'npc/vn_lacnu', x: POND.x + 1100, z: POND.z - 250, face: 2.2 }
    ];

    // ======================= CHỐNG CHE KHUẤT (bản 9.19) =======================
    // Camera nhìn từ phía nam (z lớn) chéo xuống: ảnh cao đặt PHÍA TRƯỚC (z lớn hơn) và cùng khoảng x với một NPC
    // hay một ngôi nhà sẽ che mất nó. Mọi cảnh vật rải sau đây phải qua hides(): không che NPC, dân làng, nhà,
    // công trình, sân trống đồng, giếng. Cây chỉ mọc sau nhà / hai bên, đồ đạc thấp được che chân nhà một chút.
    const SINP = Math.sin(SP.pitch || 0.66), OCC = [];
    for (const it of SP.items) {
      if (it.e.k !== 'build') continue; const w = it.e.w * it.s, h = it.e.h * it.s;
      OCC.push({ x: it.x + (0.5 - it.e.ax) * w * (it.flip ? -1 : 1), z: it.z, hw: w * 0.34, th: h * (1 - it.e.ay), hb: h * it.e.ay, lim: 0.22, key: it.key });
    }
    for (const n of WD.npcs.concat(WD.folk)) OCC.push({ x: n.x, z: n.z, hw: 85, th: 300, hb: 0, lim: 0.06, r: 170, npc: n.id || 'dan' });
    OCC.push({ x: PLAZA.x, z: PLAZA.z, hw: 420, th: 260, hb: 200, lim: 0.1, key: 'santrong' }, { x: WELL.x, z: WELL.z, hw: 150, th: 160, hb: 40, lim: 0.15, key: 'gieng' });
    const coverOf = (k, x, z, s, flip, relax) => {   // phần lớn nhất (0..1) mà ảnh k đặt ở (x, z) che khuất một mục tiêu (relax: nới cho nhà, không nới cho NPC)
      const e = SP.info(k); if (!e || e.k === 'flat') return 0;
      const g = (s || 1) * (SP.GROW[e.k] || 1), w = e.w * g, h = e.h * g * (1 - e.ay), cx = x + (0.5 - e.ax) * w * (flip ? -1 : 1), hw = w * 0.36;
      let worst = 0;
      for (const t of OCC) {
        if (t.r && Math.hypot(x - t.x, z - t.z) < t.r) return 1;   // sát NPC quá: để trống quanh người
        const dz = z - t.z; if (dz <= 0 || Math.abs(cx - t.x) > hw + t.hw) continue;
        const d = dz * SINP, f = (h - (d - t.hb)) / (t.th + t.hb); if (f <= 0) continue;
        worst = Math.max(worst, Math.min(1, f) / (t.npc ? t.lim : t.lim * (relax || 1)));
      }
      return worst;
    };
    const hides = (k, x, z, o) => coverOf(k, x, z, o && o.s, o && o.flip, o && o.relax) >= 1;
    const AS = (k, x, z, o) => hides(k, x, z, o) ? null : A(k, x, z, o);   // thêm có kiểm tra che khuất
    WD.occ = { OCC, coverOf };

    // ======================= ĐỒ ĐẠC QUANH NHÀ =======================
    const NOGROW = SP.items.filter(it => it.e.k === 'build' || (it.e.k === 'flat' && it.e.fp)).map(it => SP.foot(it.key, it.x, it.z, it.s, it.flip, 1.15));
    const free = (x, z) => !NOGROW.some(P => SP.inPoly(P, x, z));
    const okProp = (x, z, rd) => free(x, z) && !WD.blocked(x, z) && pathD(x, z) > (rd || 110) && !inWater(x, z, 120) && !inField(x, z, 40) && Math.hypot(x - PLAZA.x, z - PLAZA.z) > 620;
    const covered = (k, x, z, o) => {   // công trình mới đặt có bị cảnh vật sẵn có che quá 22% không
      const e = SP.info(k), w = e.w * (o.s || 1), h = e.h * (o.s || 1), t = { x: x + (0.5 - e.ax) * w * (o.flip ? -1 : 1), z, hw: w * 0.34, th: h * (1 - e.ay), hb: h * e.ay };
      return SP.items.some(it => { const f = it.e; if (f.k === 'flat') return false; const g = it.s, ww = f.w * g, hh = f.h * g * (1 - f.ay), cx = it.x + (0.5 - f.ax) * ww * (it.flip ? -1 : 1), dz = it.z - z;
        return dz > 0 && Math.abs(cx - t.x) <= ww * 0.36 + t.hw && (hh - (dz * SINP - t.hb)) / (t.th + t.hb) > 0.22; });
    };
    const prop = (k, x, z, o) => {
      if (!okProp(x, z, o && o.rd)) return false; o = Object.assign({ flip: R() < 0.5 }, o); if (hides(k, x, z, o)) return false;
      const e = SP.info(k); if (e.k === 'build' && covered(k, x, z, o)) return false;
      A(k, x, z, o); if (e.k === 'build') { const w = e.w * (o.s || 1), h = e.h * (o.s || 1); OCC.push({ x: x + (0.5 - e.ax) * w * (o.flip ? -1 : 1), z, hw: w * 0.34, th: h * (1 - e.ay), hb: h * e.ay, lim: 0.22, key: k }); }
      return true;
    };
    const YARDP = ['dong_rom', 'cui', 'chum_nuoc', 'vo_ruou', 'ro_tre', 'thung_thoc', 'xe_cut_kit', 'khung_cui', 'gian_bau', 'rao_tre', 'goc_cay', 'chong_rom', 'xo_nuoc', 'rao_go', 'day_phoi', 'cui', 'chum_nuoc'];
    const YTREE = ['sw_cau', 'sw_chuoi', 'chuoi1', 'sw_cau', 'chuoi2', 'sw_chuoi2', 'sw_cau', 'dua1', 'sw_chuoi'];   // bản 9.18: vườn cau, bụi chuối
    const YBUSH = ['bui1', 'bui3', 'bui4', 'sw_chuoinho', 'hoagiay', 'bui_hoatrang', 'sw_duongxi', 'bui2', 'hoahong'];
    for (const h of houses) {
      const P = h.P; if (!P || h.it.key === 'nt_thapcanh') continue;
      const cx = P.reduce((a, p) => a + p[0], 0) / 4, cz = P.reduce((a, p) => a + p[1], 0) / 4;
      const by = (f) => P.slice().sort(f)[0];
      const L = by((a, b) => a[0] - b[0]), Rr = by((a, b) => b[0] - a[0]), F = by((a, b) => b[1] - a[1]), B = by((a, b) => a[1] - b[1]);
      const out = (p, k) => [p[0] + (p[0] - cx) * k, p[1] + (p[1] - cz) * k];
      const mid = (a, b, k) => out([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], k);
      const spots = [mid(L, F, 0.55), mid(F, Rr, 0.55), out(L, 0.28), out(Rr, 0.28)];
      const n = h.it.key === 'nt_congdong' || h.it.key === 'nt_loren' ? 0 : (R() < 0.5 ? 1 : 0);
      for (let i = 0; i < spots.length && i < n + 1; i++) { const [x, z] = spots[(i + ((R() * 4) | 0)) % 4]; prop(pick(YARDP), x + sr(-40, 40), z + sr(-30, 30), { s: sr(0.85, 1.05) }); }
      // bản 9.20: vườn sau nhà — hàng cau sau lưng, bụi chuối một bên hông (đứng sau / bên cạnh nên không che mặt nhà)
      if (h.it.key !== 'nt_congdong' && h.it.key !== 'nt_loren') {
        const n2 = 2 + ((R() * 3) | 0), bx0 = mid(L, B, 0.45), bx1 = mid(Rr, B, 0.45);
        for (let j = 0; j < n2; j++) { const t = n2 === 1 ? 0.5 : j / (n2 - 1), x = bx0[0] + (bx1[0] - bx0[0]) * t, z = bx0[1] + (bx1[1] - bx0[1]) * t - sr(60, 160); prop('sw_cau', x + sr(-25, 25), z, { s: sr(0.9, 1.1), rd: 100, relax: 1.5 }); }
        const side = R() < 0.5 ? L : Rr, sp = out(side, 0.42);
        for (let j = 0, m = 1 + ((R() * 2) | 0); j < m; j++) prop(pick(['chuoi1', 'chuoi2', 'sw_chuoi', 'sw_chuoi2']), sp[0] + sr(-70, 70), sp[1] - sr(0, 120), { s: sr(0.8, 1.0), rd: 100, relax: 1.5 });
      }
      // bụi cây nhỏ hai bên sân
      for (const p of [out(L, 0.2), out(Rr, 0.2)]) if (R() < 0.55) prop(pick(YBUSH), p[0] + sr(-30, 30), p[1] + sr(-30, 10), { block: false, s: sr(0.75, 0.95), rd: 70 });
      // mảng đất trước sân
      A(pick(['dc_nau', 'dc_dat', 'dc_xam', 'dc_datvang']), F[0] + sr(-60, 60), F[1] + sr(40, 120), { block: false, s: sr(1.1, 1.6), flip: R() < 0.5 });
    }

    // ======================= CÂY CỎ (SPR VLTK2) =======================
    const okTree = (x, z, rd) => free(x, z) && !WD.blocked(x, z) && pathD(x, z) > (rd || 130) && !inField(x, z, 60) && !inWater(x, z, 110) && Math.hypot(x - MC, z - MC) < PLAY_R + 500 && Math.hypot(x - PLAZA.x, z - PLAZA.z) > 650;
    const tree = (k, x, z, o) => { if (!okTree(x, z, o && o.rd)) return false; o = Object.assign({ s: sr(0.85, 1.15), flip: R() < 0.5 }, o); if (hides(k, x, z, o)) return false; A(k, x, z, o); return true; };
    // lũy tre quanh làng (chừa 4 cổng) + rào cọc hai bên cổng
    const TRE = ['tre1', 'tre2', 'tre3', 'tre4', 'tre5', 'tre4'];
    // bản 9.20: lũy tre lớn bao kín làng — 2 hàng dày quanh vòng, thêm hàng ngoài thưa ở bắc / đông / tây.
    // Phía nam (trước mặt camera) dùng tre vừa; chỗ nào tre che nhà quá nửa thì đổi sang tre thấp hơn, không bỏ trống.
    for (let a = 0; a < Math.PI * 2; a += 0.04) {
      if (GATES.some(g => Math.abs(HK.angWrap(a - g)) < 0.15)) continue;
      const front = Math.sin(a) > 0.35;
      for (const [dr, da, p] of front ? [[0, 0, 1], [160, 0.02, 0.85]] : [[0, 0, 1], [160, 0.02, 0.9], [310, 0.01, 0.4]]) {
        if (R() > p) continue;
        const r = HEDGE_R + dr + sr(-40, 40), x = VC.x + Math.cos(a + da) * r, z = VC.z + Math.sin(a + da) * r;
        if (roadD(x, z) < 170 || !free(x, z) || inField(x, z, 60) || inWater(x, z, 80)) continue;
        const o = { s: front ? sr(0.85, 1.0) : sr(0.9, 1.15), flip: R() < 0.5, rk: 1.15, relax: 1.8 };
        let k = pick(front ? ['tre1', 'tre3', 'tre4', 'tre4', 'tre2', 'tre3'] : TRE);
        if (hides(k, x, z, o)) { k = 'tre4'; o.s = 0.8; if (hides(k, x, z, o)) { k = 'tre2'; o.s = 0.85; if (hides(k, x, z, o)) continue; } }
        A(k, x, z, o);
        if (dr === 0 && R() < 0.22) AS(pick(['bui1', 'bui3', 'sw_duongxi', 'bui4', 'sw_chuoinho']), x - Math.cos(a) * sr(110, 180), z - Math.sin(a) * sr(110, 180), { block: false, s: sr(0.75, 1.0), flip: R() < 0.5 });
      }
    }
    for (const g of GATES) for (const sgn of [-1, 1]) for (let k = 0; k < 2; k++) {
      const a = g + sgn * (0.12 + k * 0.05), r = HEDGE_R - 110, x = VC.x + Math.cos(a) * r, z = VC.z + Math.sin(a) * r;
      if (roadD(x, z) > 120 && free(x, z)) AS(k ? 'rao_go' : 'rao_coc', x, z, { flip: sgn > 0, s: 1.05 });
    }
    // trong làng: cau, chuối, dừa, đào
    const groveAt = (x, z) => {   // bụi chuối 2–4 cây / hàng cau 3–5 cây / cây lẻ, kèm bụi nhỏ dưới gốc
      const t = R(); let k = 0;
      if (t < 0.45) { for (let j = 0, m = 2 + ((R() * 3) | 0); j < m; j++) k += tree(pick(['chuoi1', 'chuoi2', 'sw_chuoi', 'sw_chuoi2']), x + sr(-90, 90), z + sr(-60, 60), { rd: 110, s: sr(0.8, 1.05), relax: 1.6 }) ? 1 : 0; }
      else if (t < 0.8) { const ang = sr(0, 3.14), m = 3 + ((R() * 3) | 0); for (let j = 0; j < m; j++) k += tree('sw_cau', x + Math.cos(ang) * j * 115 + sr(-15, 15), z + Math.sin(ang) * j * 115 + sr(-15, 15), { rd: 110, s: sr(0.9, 1.1), relax: 1.6 }) ? 1 : 0; }
      else k += tree(pick(['dua1', 'sw_co', 'sw_cau', 'chuoi2', 'sw_cau']), x, z, { rd: 130, relax: 1.6 }) ? 1 : 0;
      if (k && R() < 0.6) AS(pick(YBUSH), x + sr(-120, 120), z + sr(40, 140), { block: false, s: sr(0.75, 1.0), flip: R() < 0.5 });
      return k;
    };
    // vườn chuối, hàng cau ở vành trong lũy tre (giữa làng để thoáng cho nhà, sân, đường)
    for (let i = 0, n = 0; i < 1500 && n < 60; i++) { const a = sr(0, 6.28), r = sr(HEDGE_R - 620, HEDGE_R - 200); n += groveAt(VC.x + Math.cos(a) * r, VC.z + Math.sin(a) * r); }
    // khoảng trống giữa các xóm: thêm vườn cau, bụi chuối (bộ lọc chống che giữ mặt nhà, NPC luôn thoáng)
    for (let i = 0, n = 0; i < 1500 && n < 40; i++) { const a = sr(0, 6.28), r = sr(700, HEDGE_R - 600); n += groveAt(VC.x + Math.cos(a) * r, VC.z + Math.sin(a) * r); }
    // cây đa đầu làng ngoài mỗi cổng
    // cây đa cổ thụ: chọn chỗ đứng sau / bên cạnh cổng, đền, đầm (không đứng chắn phía trước thứ gì)
    const BANYAN = [
      [[5650, 4250], [7150, 4200], [5500, 4050]],                                        // ngoài cổng bắc
      [[3850, 6650], [3800, 7650]],                                                      // ngoài cổng tây
      [[TEMPLE.x - 1000, TEMPLE.z - 1950], [TEMPLE.x + 600, TEMPLE.z - 2000]],           // gò đền
      [[POND.x + 300, POND.z - 1250], [POND.x - 1300, POND.z - 700]]                     // bờ bắc đầm sen
    ];
    for (const g of BANYAN) for (const [x, z] of g) if (tree('da', x, z, { rd: 180, s: sr(0.85, 1.0), rk: 1.1 })) break;
    // rừng tre phía nam
    for (let i = 0; i < (low ? 45 : 70); i++) { const a = sr(0, 6.28), r = Math.sqrt(R()) * 1250; tree(pick(TRE), BAMBOO.x + Math.cos(a) * r, BAMBOO.z + Math.sin(a) * r * 0.7, { rd: 140 }); }
    // quanh đầm: liễu, cau; lau sậy, sen, bèo
    for (let i = 0; i < 11; i++) { const a = i / 11 * 6.28 + sr(-0.15, 0.15), r = pondR(a) + sr(170, 340); if (a > 3.6 && a < 5.0) continue; const k = pick(['sw_chuoi', 'sw_cau', 'chuoi2', 'da', 'sw_cau', 'tre4', 'sw_chuoi2', 'bang']); tree(k, POND.x + Math.cos(a) * r, POND.z + Math.sin(a) * r, { s: k === 'da' ? 0.75 : sr(0.8, 1.0) }); }
    for (let i = 0; i < 24; i++) { const a = sr(0, 6.28), r = pondR(a) + sr(-90, 30); AS(pick(['lau1', 'lau2', 'lau_nuoc']), POND.x + Math.cos(a) * r, POND.z + Math.sin(a) * r, { block: false, flip: R() < 0.5 }); }
    for (let i = 0; i < (low ? 30 : 55); i++) { const a = sr(0, 6.28), r = Math.sqrt(R()) * (pondR(a) - 140); AS(pick(['sen', 'sen', 'sung']), POND.x + Math.cos(a) * r, POND.z + Math.sin(a) * r, { block: false, s: sr(0.9, 1.3), flip: R() < 0.5 }); }
    for (let i = 0; i < 18; i++) { const a = sr(0, 6.28), r = Math.sqrt(R()) * (pondR(a) - 120); A('beo', POND.x + Math.cos(a) * r, POND.z + Math.sin(a) * r, { block: false, s: sr(0.9, 1.4), flip: R() < 0.5 }); }
    A('thuyen_chai', POND.x - 250, POND.z + 250, { block: false, flip: true });
    // bờ sông: liễu, dừa, cọ, cau, lau
    for (let z = 1500; z < 12800; z += sr(400, 740)) { const x = riverX(z) - RIVER_W - sr(130, 380), kk = pick(['dua1', 'dua2', 'co', 'sw_cau', 'tre4', 'sw_chuoi', 'tre2', 'dua1', 'sw_cau']); tree(kk, x, z); if (R() < 0.75) AS(pick(['lau1', 'lau2', 'lau_nuoc']), riverX(z) - RIVER_W - sr(-20, 70), z + sr(-100, 100), { block: false }); }
    for (let z = 1500; z < 12800; z += sr(460, 860)) tree(pick(['tre4', 'tre5', 'dua2', 'bang', 'sw_cau', 'tre1', 'xanh2', 'sw_chuoi2']), riverX(z) + RIVER_W + sr(150, 500), z);
    for (let z = 1800; z < 12500; z += sr(500, 900)) A(pick(['da_nuoc', 'da_suoi']), riverX(z) + sr(-RIVER_W + 30, RIVER_W - 30), z, { block: false });
    // gò đền: gạo, đa, hoè, bàng, cây cổ thụ
    for (let i = 0; i < 11; i++) { const a = sr(0, 6.28), r = sr(900, 1500); const k = pick(['gao', 'da', 'bang', 'gao', 'sw_co', 'co', 'gao']); if (tree(k, TEMPLE.x + Math.cos(a) * r, TEMPLE.z + Math.sin(a) * r) && R() < 0.5) AS(pick(YBUSH), TEMPLE.x + Math.cos(a) * r + sr(-110, 110), TEMPLE.z + Math.sin(a) * r + sr(50, 130), { block: false }); }
    // trại: vài cây lớn
    for (let i = 0; i < 10; i++) { const a = sr(0, 6.28), r = sr(1300, 1900); tree(pick(['bang', 'gao', 'co', 'tre5', 'xanh1', 'da']), CAMP.x + Math.cos(a) * r, CAMP.z + Math.sin(a) * r); }
    // đồi sói: rừng thưa, gỗ đổ, đá rêu
    for (let i = 0; i < 14; i++) { const a = sr(0, 6.28), r = sr(300, 1500); tree(pick(['co', 'sw_co', 'co', 'xanh1', 'xanh2', 'bang', 'sw_cay4', 'tre5', 'sw_co']), HILL.x + Math.cos(a) * r, HILL.z + Math.sin(a) * r, { rd: 110 }); }
    for (let i = 0; i < 8; i++) { const a = sr(0, 6.28), r = sr(300, 1100); tree(pick(['goday', 'da_reu', 'goc_cay']), HILL.x + Math.cos(a) * r, HILL.z + Math.sin(a) * r); }
    // rìa bản đồ: rừng dày
    for (let i = 0, n = 0; i < 2600 && n < (low ? 120 : 190); i++) {
      const a = sr(0, 6.28), r = PLAY_R + sr(-280, 420), x = MC + Math.cos(a) * r, z = MC + Math.sin(a) * r;
      if (tree(pick(['xanh1', 'xanh2', 'xanh3', 'bang', 'tre5', 'tre4', 'tre5', 'caynho', 'sw_cayto', 'sw_cay4', 'co', 'tre2']), x, z, { rd: 160 })) n++;
    }
    // bờ ruộng: cây gạo, dừa, cau
    for (const f of FIELDS) for (let i = 0; i < 8; i++) { const side = i % 4, x = side < 2 ? sr(f.x0, f.x1) : side === 2 ? f.x0 - 150 : f.x1 + 150, z = side === 0 ? f.z0 - 150 : side === 1 ? f.z1 + 150 : sr(f.z0, f.z1); tree(pick(['gao', 'dua1', 'sw_cau', 'tre4', 'da', 'sw_cau', 'tre2', 'sw_chuoi']), x, z); }
    // cây đa của chú Cuội (đông bắc, bên đường)
    for (const [dx, dz] of [[0, 0], [150, -100], [-150, -150]]) if (tree('da', CUOI.x + dx, CUOI.z + dz, { s: 1.1, rk: 1.1, flip: true, rd: 100 })) break;
    // bụi rậm, cỏ hoa rải khắp (đi xuyên qua được)
    const BUSH = ['bui1', 'bui2', 'bui3', 'bui4', 'bui5'];
    const GRASS = ['co1', 'co2', 'co3', 'co4', 'co1', 'co2', 'co3', 'sw_duongxi', 'hoacuc'];
    const grassOk = (x, z, rd) => Math.hypot(x - MC, z - MC) < PLAY_R - 60 && !inField(x, z, 30) && !inWater(x, z, 30) && pathD(x, z) > (rd || 70) && !WD.blocked(x, z) && free(x, z) && Math.hypot(x - PLAZA.x, z - PLAZA.z) > 560;
    // bản 9.19: cỏ hoa thưa lại, không rải giữa sân / trước nhà / quanh NPC
    for (let i = 0, n = 0; i < 6000 && n < (low ? 110 : 170); i++) {
      const x = sr(600, W - 600), z = sr(600, H - 600); if (!grassOk(x, z)) continue;
      if (AS(R() < 0.1 ? pick(BUSH) : pick(GRASS), x, z, { block: false, s: sr(0.8, 1.05), flip: R() < 0.5 })) n++;
    }
    // bản 9.18: bụi cây nhỏ thành khóm 1–3 bụi rải khắp làng quê (đi xuyên qua được)
    const SHRUB = ['bui1', 'bui3', 'bui4', 'bui2', 'bui5', 'sw_chuoinho', 'sw_duongxi', 'bui1', 'bui3', 'hoagiay', 'bui_hoatrang', 'sw_hoa', 'hoahong'];
    // khóm bụi tựa vào gốc cây lớn, chân lũy tre, góc rào: có chỗ dựa nên nhìn có chủ ý, không rải giữa bãi trống
    const BIG = SP.items.filter(it => (it.e.k === 'tree' || it.e.k === 'bamboo') && Math.hypot(it.x - MC, it.z - MC) < PLAY_R - 200);
    for (let i = 0, n = 0; i < 3000 && n < (low ? 60 : 110); i++) {
      const b = BIG[(R() * BIG.length) | 0]; if (!b) break;
      const x = b.x + sr(-170, 170), z = b.z + sr(30, 150); if (!grassOk(x, z, 90)) continue;
      const m = 1 + ((R() * 2) | 0); let ok = 0; for (let j = 0; j < m; j++) ok += AS(pick(SHRUB), x + sr(-60, 60) * j, z + sr(-30, 30) * j, { block: false, s: sr(0.7, 1.0), flip: R() < 0.5 }) ? 1 : 0; if (ok) n++;
    }
    // ven ngõ trong làng
    for (const [ax0, az0, bx, bz] of lsegs0) {
      const L = Math.hypot(bx - ax0, bz - az0), nx = -(bz - az0) / L, nz = (bx - ax0) / L;
      for (let t = sr(150, 400); t < L; t += sr(480, 800)) { const sd = R() < 0.5 ? -1 : 1, off = sr(75, 120), x = ax0 + (bx - ax0) * t / L + nx * off * sd, z = az0 + (bz - az0) * t / L + nz * off * sd; if (grassOk(x, z, 60)) AS(pick(SHRUB), x, z, { block: false, s: sr(0.7, 0.95), flip: R() < 0.5 }); }
    }
    // cỏ mọc ven đường, chân rào, quanh gốc cây
    for (const [ax0, az0, bx, bz] of segs0) {
      const L = Math.hypot(bx - ax0, bz - az0), nx = -(bz - az0) / L, nz = (bx - ax0) / L;
      for (let t = 0; t < L; t += sr(520, 900)) { const sd = R() < 0.5 ? -1 : 1, off = sr(105, 170), x = ax0 + (bx - ax0) * t / L + nx * off * sd, z = az0 + (bz - az0) * t / L + nz * off * sd; if (grassOk(x, z, 90)) AS(pick(GRASS), x, z, { block: false, s: sr(0.8, 1.1), flip: R() < 0.5 }); }
    }
    // vườn rau, ngô, bó lúa
    for (let i = 0; i < 18; i++) A(pick(['cai', 'ngo', 'cai']), 4950 + (i % 6) * 120 + sr(-20, 20), 8500 + Math.floor(i / 6) * 90, { block: false });
    for (let i = 0; i < 12; i++) A(pick(['cai', 'ngo']), 7950 + (i % 4) * 120 + sr(-20, 20), 5050 + Math.floor(i / 4) * 90, { block: false });
    // ruộng (bản 9.15): ô đã gặt có đống rơm, rơm phơi, bó lúa; lúa xanh / chín có bù nhìn; bờ ruộng mọc cỏ; mép ruộng lều canh, giàn phơi
    for (const p of PLOTS) {
      if (p.far) continue; const w = p.x1 - p.x0, d = p.z1 - p.z0, rx = () => sr(p.x0 + 50, p.x1 - 50), rz = () => sr(p.z0 + 45, p.z1 - 45);
      if (p.st === 'gat') {
        A('dong_rom', rx(), rz(), { block: false, s: sr(0.85, 1.05), flip: R() < 0.5 });
        if (R() < 0.6) A('rom_phoi', rx(), rz(), { block: false, s: sr(0.8, 1.1), flip: R() < 0.5 });
        for (let k = 0; k < 2 + (w * d > 110000 ? 1 : 0); k++) A('bolua', rx(), rz(), { block: false, s: sr(0.9, 1.2), flip: R() < 0.5 });
        A('dc_ruong', p.cx + sr(-40, 40), p.cz + sr(-30, 30), { block: false, s: sr(1.0, 1.3), flip: R() < 0.5 });
      } else if (p.st !== 'ma' && R() < 0.035) A('bu_nhin', rx(), rz(), { block: false, s: sr(0.95, 1.1), flip: R() < 0.5 });
    }
    for (const [x, z] of (WD.bundPts || [])) if (R() < 0.16) AS(pick(['co3', 'co4', 'sung', 'co3', 'co2']), x + sr(-8, 8), z + sr(-8, 8), { block: false, s: sr(0.7, 1.0), flip: R() < 0.5 });
    for (const f of FIELDS) {
      for (const [x, z] of [[f.x0 - 30, f.z0 - 30], [f.x1 + 30, f.z0 - 30], [f.x0 - 30, f.z1 + 30], [f.x1 + 30, f.z1 + 30]]) for (let k = 0; k < 3; k++) A(pick(['lau2', 'lau1', 'co2']), x + sr(-60, 60), z + sr(-40, 40), { block: false, flip: R() < 0.5 });
      for (let k = 0, n = 0; k < 40 && n < 2; k++) { const sd = R() < 0.5, x = sd ? sr(f.x0 + 200, f.x1 - 200) : (R() < 0.5 ? f.x0 - 260 : f.x1 + 260), z = sd ? (R() < 0.5 ? f.z0 - 240 : f.z1 + 240) : sr(f.z0 + 200, f.z1 - 200); if (prop(n ? 'chong_rom' : 'leu_chua', x, z, { rd: 120 })) { n++; prop('ro_tre', x + sr(-180, 180), z + sr(110, 170), { block: false }); } }
    }

    // ======================= MẢNG NỀN MỀM (VLTK2) =======================
    const D = (k, x, z, s) => A(k, x, z, { block: false, s: s || sr(0.8, 1.25), flip: R() < 0.5 });
    const dOk = (x, z) => Math.hypot(x - MC, z - MC) < PLAY_R + 200 && !inField(x, z, -20) && !inWater(x, z, 40);
    // ven đường: chấm đất, sỏi, cỏ úa
    for (const [ax0, az0, bx, bz] of segs0) {
      const L = Math.hypot(bx - ax0, bz - az0), nx = -(bz - az0) / L, nz = (bx - ax0) / L;
      for (let t = 0; t < L; t += sr(480, 820)) {
        const sd = R() < 0.5 ? -1 : 1, off = sr(88, 140), x = ax0 + (bx - ax0) * t / L + nx * off * sd, z = az0 + (bz - az0) * t / L + nz * off * sd;
        if (dOk(x, z)) D(pick(['dc_ven', 'dc_soi2', 'dc_dasoi', 'dc_ven', 'dc_soi2', 'dc_ven']), x, z, sr(0.7, 1.15));   // 9.24: bỏ hai mảng cỏ vàng chói ven đường
        if (R() < 0.08) { const x2 = ax0 + (bx - ax0) * t / L, z2 = az0 + (bz - az0) * t / L; if (dOk(x2, z2)) D(pick(['dc_soi', 'dc_soi', 'dc_soi2']), x2, z2, sr(0.45, 0.65)); }   // giữa đường chỉ lấm tấm sỏi nhỏ
      }
    }
    // khắp đồng cỏ
    const DG = ['dc_co', 'dc_coluc', 'dc_covl', 'dc_coda2', 'dc_covang', 'dc_covx', 'dc_colow', 'dc_thamco', 'dc_coluc', 'dc_co', 'dc_coxam', 'dc_coxam2', 'dc_ulo', 'dc_ugo', 'dc_colow'];
    for (let i = 0, n = 0; i < 6000 && n < (low ? 90 : 160); i++) {
      const x = sr(500, W - 500), z = sr(500, H - 500); if (!dOk(x, z) || pathD(x, z) < 230) continue;   // 9.24: mảng cỏ lớn (bán kính ~200) không đè lên đường, ngõ
      const village = inVillage(x, z, -150);
      D(village ? pick(['dc_co', 'dc_colow', 'dc_nau', 'dc_dat', 'dc_coluc', 'dc_covl', 'dc_xam', 'dc_coxam']) : pick(DG), x, z, sr(0.8, 1.35)); n++;
    }
    // rừng, đồi: rễ, lá mục, đá
    for (let i = 0; i < (low ? 25 : 50); i++) { const a = sr(0, 6.28), r = sr(0, 1450), x = HILL.x + Math.cos(a) * r, z = HILL.z + Math.sin(a) * r; if (dOk(x, z)) D(pick(['dc_re', 'dc_la', 'dc_ugo', 'dc_dak', 'dc_coda', 'dc_coda2']), x, z); }
    for (let i = 0; i < (low ? 20 : 40); i++) { const a = sr(0, 6.28), r = sr(0, 1300), x = BAMBOO.x + Math.cos(a) * r, z = BAMBOO.z + Math.sin(a) * r * 0.75; if (dOk(x, z)) D(pick(['dc_la', 'dc_re', 'dc_thamco', 'dc_coda2']), x, z); }
    // bờ nước: cỏ ven sông, bùn, vũng
    for (let i = 0; i < 24; i++) { const a = sr(0, 6.28), r = pondR(a) + sr(40, 220); D(pick(['dc_cosong', 'dc_bun', 'dc_cosong', 'dc_dam', 'dc_colow']), POND.x + Math.cos(a) * r, POND.z + Math.sin(a) * r); }
    for (let z = 1200; z < 12800; z += sr(500, 900)) { const x = riverX(z) - RIVER_W - sr(30, 200); D(pick(['dc_cosong', 'dc_bun', 'dc_bun2', 'dc_cosong']), x, z); if (R() < 0.6) D(pick(['dc_cosong', 'dc_bun']), riverX(z) + RIVER_W + sr(30, 200), z + sr(-100, 100)); }
    // sân đất trong làng, trại, gò đền
    for (let i = 0; i < (low ? 15 : 30); i++) { const a = sr(0, 6.28), r = sr(0, 1200), x = CAMP.x + Math.cos(a) * r, z = CAMP.z + Math.sin(a) * r; if (dOk(x, z)) D(pick(['dc_nau', 'dc_dat', 'dc_datda', 'dc_soi2', 'dc_bun2']), x, z); }
    for (let i = 0; i < 14; i++) { const a = sr(0, 6.28), r = sr(200, 900), x = TEMPLE.x + Math.cos(a) * r, z = TEMPLE.z + Math.sin(a) * r; if (dOk(x, z)) D(pick(['dc_xam', 'dc_dak', 'dc_soi', 'dc_coxam']), x, z); }
    for (let i = 0; i < 5; i++) { const a = sr(0, 6.28), r = sr(560, 820); D(pick(['dc_dat', 'dc_nau', 'dc_soi2']), PLAZA.x + Math.cos(a) * r, PLAZA.z + Math.sin(a) * r * 0.8); }
    // ven ruộng: rơm rạ
    for (const f of FIELDS) for (let i = 0; i < 6; i++) { const side = i % 4, x = side < 2 ? sr(f.x0, f.x1) : side === 2 ? f.x0 - 70 : f.x1 + 70, z = side === 0 ? f.z0 - 70 : side === 1 ? f.z1 + 70 : sr(f.z0, f.z1); D(pick(['dc_ruong', 'dc_covang', 'dc_datvang']), x, z); }

    paint();
    maskA.needsUpdate = true; maskB.needsUpdate = true;
    SP.build(scene, { low });

    // đường lên cầu gỗ ở đầm: mở lối đi trên cầu
    { const P = SP.foot('cau_go', JETTY.x, JETTY.z, 1.05, false, 0.62); if (P) for (let j = 0; j < WD.gh; j++) for (let i = 0; i < WD.gw; i++) { const x = i * WD.C + WD.C / 2, z = j * WD.C + WD.C / 2; if (Math.abs(x - JETTY.x) < 400 && Math.abs(z - JETTY.z) < 400 && SP.inPoly(P, x, z)) WD.grid[j * WD.gw + i] = 0; } }

    // ---- dân làng động ----
    bill(scene, 'buffalo', 5600, 2600); bill(scene, 'buffalo', 8300, 3300); bill(scene, 'buffalo', 9900, 5100);
    bill(scene, 'pounder', 5600, 6600); bill(scene, 'pounder', 8150, 8150);
    bill(scene, 'washer', POND.x + 620, POND.z - 260); bill(scene, 'washer', WHARF.x + 40, WHARF.z + 40);
    bill(scene, 'cook', 7250, 8250);
    WD.blockCircle(5600, 2600, 70); WD.blockCircle(8300, 3300, 70); WD.blockCircle(9900, 5100, 70);

    // ---- vật cản rìa ----
    WD.blockFn((x, z) => Math.hypot(x - MC, z - MC) > PLAY_R - 120 || x < 250 || z < 250 || x > W - 250 || z > H - 250);

    WD.regions = [
      { id: 'ruong', name: 'Ruộng lúa', test: (x, z) => inField(x, z, 120), rect: FIELDS, count: 36, mobs: [['cao', 10]], lv: [1, 4] },
      { id: 'doi', name: 'Đồi Sói', test: (x, z) => Math.hypot(x - HILL.x, z - HILL.z) < 1400, circle: [HILL.x, HILL.z, 1300], count: 24, mobs: [['soi', 10], ['soidau', 1]], lv: [4, 8] },
      { id: 'dam', name: 'Đầm Sen', test: (x, z) => ((inPond(x, z, 650) && !inPond(x, z, 40)) || Math.hypot(x - BAMBOO.x, z - BAMBOO.z) < 1200) && Math.hypot(x - JETTY.x, z - JETTY.z) > 750 && Math.hypot(x - 7400, z - 10850) > 500, circle: [4800, 10600, 1700], count: 20, mobs: [['ho', 3], ['gau', 6]], lv: [7, 10] }
    ];
    A('cui', 7560, 10750); A('goc_cay', 7250, 10700);   // đống củi của Thạch Sanh
    WD.dbg = { roads: ROADS, lanes: LANES, fields: FIELDS, pond: Array.from({ length: 48 }, (_, i) => { const a = i / 48 * 6.283; return [POND.x + Math.cos(a) * pondR(a), POND.z + Math.sin(a) * pondR(a)]; }), river: Array.from({ length: 60 }, (_, i) => { const z = i * 250; return [riverX(z), z]; }), riverW: RIVER_W, village: [VC.x, VC.z, HEDGE_R] };
    WD.spawn = SPAWN; WD.drumPos = DRUM;
    WD.entries = { ben: { x: WHARF.x - 330, z: WHARF.z + 60 } };   // xuống đò từ Cổ Loa về
    WD.mini = miniMap();
  }

  // ---------------- bản đồ nhỏ ----------------
  function miniMap() {
    const S = 420, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), k = S / W, img = g.createImageData(S, S);
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
      const x = (i + 0.5) / k, z = (j + 0.5) / k, p = (j * S + i) * 4, rr = Math.hypot(x - MC, z - MC); let r = 96, gg = 132, b = 64;
      if (Math.hypot(x - HILL.x, z - HILL.z) < 1400 || Math.hypot(x - BAMBOO.x, z - BAMBOO.z) < 1250) { r = 70; gg = 108; b = 52; }
      if (rr > PLAY_R) { const t = HK.clamp((rr - PLAY_R) / 900, 0, 1); r = 96 - 30 * t; gg = 132 - 40 * t; b = 64 - 14 * t; }
      if (inField(x, z)) { r = 150; gg = 168; b = 96; }
      if (inVillage(x, z)) { r = 132; gg = 140; b = 82; }
      if (Math.hypot(x - CAMP.x, z - CAMP.z) < 1300) { r = 150; gg = 132; b = 92; }
      if (roadD(x, z) < 70) { r = 176; gg = 150; b = 104; }
      if (inPond(x, z) || inRiver(x, z)) { r = 60; gg = 104; b = 116; }
      img.data[p] = r; img.data[p + 1] = gg; img.data[p + 2] = b; img.data[p + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    g.strokeStyle = 'rgba(50,90,30,.95)'; g.lineWidth = 4; g.setLineDash([4, 3]); g.beginPath(); g.arc(VC.x * k, VC.z * k, HEDGE_R * k, 0, 6.283); g.stroke(); g.setLineDash([]);
    g.fillStyle = 'rgba(120,80,34,.95)';
    for (const it of HK.SP.items) if (it.e.k === 'build' && it.e.fp) { const P = HK.SP.foot(it.key, it.x, it.z, it.s, it.flip, 0.8); g.beginPath(); P.forEach(([x, z], i) => i ? g.lineTo(x * k, z * k) : g.moveTo(x * k, z * k)); g.closePath(); g.fill(); }
    g.fillStyle = '#d9a441'; g.beginPath(); g.arc(DRUM.x * k, DRUM.z * k, 5, 0, 6.283); g.fill();
    return c;
  }

  HK.MAPS = HK.MAPS || {};
  HK.MAPS.vanlang = { id: 'vanlang', name: 'Làng Văn Lang', chapter: 'Chương 1', sub: 'Thời Hùng Vương', welcome: 'làng Văn Lang', music: 'trongcom', musicAll: true, W, H, height, build, tex: TEX,
    mobs: ['cao', 'soi', 'soidau', 'ho', 'gau'], preload: ['npc/vn_gialang', 'glb/banuoc', 'npc/vn_vosu', 'glb/onglai'], reviveText: 'Trọng thương! Được dân làng khiêng về gốc đa…', update(dt) { U.uT.value = HK.now; billsUpdate(dt); HK.SP.update(); } };
})(window.HK);
