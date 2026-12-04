/* =====================================================================
   maps/datvl.js — CHƯƠNG 13: TRỞ VỀ VĂN LANG (Nước dâng · Gióng ra trận)
   Sau Chương 12, người chơi rời cõi Hồng Bàng, về lại đất Văn Lang thời các vua Hùng.
   Bản đồ "Đất Văn Lang" (id datvl, 36 000²) theo đường hành quân:
     Tây       : ngã ba sông Bạch Hạc (sông Lô đổ vào sông Cái), bến Bạch Hạc, kinh đô Phong Châu.
     Nam       : sông Cái (sông Hồng) chảy ngang, phù sa đỏ; đê đất bờ bắc, ruộng lúa, xóm đê.
     Tây nam   : bên kia sông là núi Tản Viên (Sơn Tinh) — sang bằng đò.
     Giữa      : Hồ Tây đời Hùng (chỗ Đầm Xác Cáo hóa hồ ở Chương 12).
     Đông      : làng Phù Đổng (lò rèn, tre đằng ngà).
     Đông bắc  : Trâu Sơn – Đồng Vệ (chiến trường, đồn giặc).
     Bắc       : núi Sóc Sơn (nơi Gióng bay về trời).
   Bản này: bản đồ, cầu nối sau q205, Hồi 1 · Trở về (q206 → q210). Hồi 2 (Sơn Tinh – Thủy Tinh), Hồi 3 (Gióng), Hồi kết (Hồ Tây, Lạc Nhi) mở ở bản sau.
   Mẫu tạm (chờ mẫu Tripo của chủ dự án): Sơn Tinh, Thủy Tinh, Gióng, ngựa sắt, tướng giặc, Hắc Vân Thủ Lĩnh.
   ===================================================================== */
(function (HK) {
  'use strict';
  const TAU = Math.PI * 2, hyp = (a, b) => Math.sqrt(a * a + b * b), sm = (a, b, x) => HK.smooth(a, b, x), clamp = HK.clamp;
  const ME = '@', SV = t => ['Sử Việt', t];
  const W = 36000, H = 36000, KIT = HK.DTKIT, U = { uT: { value: 0 } }, WATER_Y = 2;
  const R = HK.seeded(1313), sr = (a, b) => a + R() * (b - a), pick = a => a[(R() * a.length) | 0];
  const chaikin = (L, n) => { for (let k = 0; k < n; k++) { const o = [L[0]]; for (let i = 0; i < L.length - 1; i++) { const [ax, az] = L[i], [bx, bz] = L[i + 1]; o.push([ax * 0.75 + bx * 0.25, az * 0.75 + bz * 0.25], [ax * 0.25 + bx * 0.75, az * 0.25 + bz * 0.75]); } o.push(L[L.length - 1]); L = o; } return L; };
  const segD = (x, z, ax, az, bx, bz) => { const vx = bx - ax, vz = bz - az, t = clamp(((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz || 1), 0, 1); return hyp(x - ax - vx * t, z - az - vz * t); };
  function segIndex(L, CAP) {   // khoảng cách tới đường gấp khúc, chia ô cho nhanh (tối đa CAP)
    const S = []; for (const P of L) for (let i = 0; i < P.length - 1; i++) S.push([P[i][0], P[i][1], P[i + 1][0], P[i + 1][1]]);
    const Bk = 800, map = new Map();
    for (const s of S) { const x0 = Math.min(s[0], s[2]) - CAP, x1 = Math.max(s[0], s[2]) + CAP, z0 = Math.min(s[1], s[3]) - CAP, z1 = Math.max(s[1], s[3]) + CAP;
      for (let j = Math.floor(z0 / Bk); j <= Math.floor(z1 / Bk); j++) for (let i = Math.floor(x0 / Bk); i <= Math.floor(x1 / Bk); i++) { const k = j * 1000 + i; if (!map.has(k)) map.set(k, []); map.get(k).push(s); } }
    return (x, z) => { const Ls = map.get(Math.floor(z / Bk) * 1000 + Math.floor(x / Bk)); if (!Ls) return CAP; let b = CAP; for (const s of Ls) { const d = segD(x, z, s[0], s[1], s[2], s[3]); if (d < b) b = d; } return b; };
  }

  // ======================= ĐỊA HÌNH =======================
  // sông Cái chảy từ tây sang đông ở phía nam; sông Lô từ tây bắc đổ vào ở ngã ba Bạch Hạc
  const RIV = chaikin([[-2500, 23600], [3500, 23000], [8200, 21500], [11800, 22400], [15800, 23700], [20000, 24300], [24200, 23500], [28200, 24700], [32200, 26100], [39000, 27300]], 3);
  const LO = chaikin([[1800, 6500], [3600, 11000], [5600, 15200], [7300, 18800], [8200, 21500]], 3);
  const rivD = segIndex([RIV], 3000), loD = segIndex([LO], 2200);
  const rivHW = (x, z) => 640 + 180 * HK.noise(x / 2600 + 3.1, z / 2600 - 1.7) + 260 * Math.exp(-Math.pow(hyp(x - 8200, z - 21500) / 1800, 2));   // nửa bề rộng sông Cái (rộng ra ở ngã ba)
  const loHW = (x, z) => 330 + 90 * HK.noise(x / 1800 - 2.2, z / 1800 + 4.1);
  const HT = { x: 21600, z: 17200, rx: 2700, rz: 1850 };   // Hồ Tây đời Hùng
  const htD = (x, z) => { const dx = (x - HT.x) / HT.rx, dz = (z - HT.z) / HT.rz, a = Math.atan2(dz, dx); return (hyp(dx, dz) - 1 - 0.07 * Math.sin(3 * a + 0.8) - 0.05 * Math.sin(5 * a + 2.1)) * Math.min(HT.rx, HT.rz); };
  const riverD = (x, z) => Math.min(rivD(x, z) - rivHW(x, z), loD(x, z) - loHW(x, z));
  const waterD = (x, z) => Math.min(riverD(x, z), htD(x, z));
  const inWater = (x, z, pad) => waterD(x, z) < (pad || 0);
  // bờ bắc sông Cái tại hoành độ x (đi từ giữa dòng lên phía bắc tới mép nước)
  const rivMidZ = x => { let bz = 23000, bd = 1e9; for (let z = 19000; z < 29000; z += 40) { const d = rivD(x, z); if (d < bd) { bd = d; bz = z; } } return bz; };
  const northBank = (x, off) => { let z = rivMidZ(x); for (let k = 0; k < 300 && riverD(x, z) < (off || 0); k++) z -= 20; return z; };
  const southBank = (x, off) => { let z = rivMidZ(x); for (let k = 0; k < 300 && riverD(x, z) < (off || 0); k++) z += 20; return z; };
  const PLAY = (x, z) => x > 1200 && x < W - 1200 && z > 3800 && z < H - 1200;

  // ---- địa danh ----
  const BACHHAC = { x: 9800, z: northBank(9800, 120) - 60 };             // bến Bạch Hạc (bờ bắc, ngay đông ngã ba)
  const SPAWN = { x: BACHHAC.x + 160, z: BACHHAC.z - 380 };
  const PC = { x: 11800, z: 16600, r: 2300 };                              // kinh đô Phong Châu
  const PCSAN = { x: PC.x, z: PC.z + 300 };                                // sân trống đồng giữa kinh đô
  const PCCONG = { x: PC.x + 300, z: PC.z + PC.r + 120 };                  // cổng nam kinh đô (Lạc Hầu đón)
  const DE0 = 12600, DE1 = 31500;                                          // đê bờ bắc: từ x DE0 tới DE1
  let DEZT = null;   // tim đê theo x (bảng tính sẵn, nội suy) — đê cách mép nước ~500
  const deZ = x => { if (!DEZT) { DEZT = []; for (let i = 0; i <= 200; i++) { const xx = DE0 - 600 + i * (DE1 - DE0 + 1200) / 200; DEZT.push(northBank(xx, 380) - 160); } }
    const f = clamp((x - DE0 + 600) / (DE1 - DE0 + 1200) * 200, 0, 200), i = Math.min(199, Math.floor(f)), t = f - i; return DEZT[i] * (1 - t) + DEZT[i + 1] * t; };
  const XOMDE = { x: 17200, z: 0 }; XOMDE.z = deZ(XOMDE.x) - 1500;          // xóm đê (Lạc Tướng giữ đê)
  const DEGAC = { x: 17800, z: deZ(17800) };                               // điếm canh đê
  const DEHV = { x: 22600, z: deZ(22600) - 200 };                          // khúc đê bị đào ngầm (Hồi 1)
  const MOC = [24100, 25900, 27600].map(x => ({ x, z: deZ(x) + 40 }));     // ba mốc nước trên đê
  const PD = { x: 29200, z: 15800, r: 1900 };                              // làng Phù Đổng
  const PDREN = { x: PD.x + 1250, z: PD.z + 650 };                         // lò rèn Phù Đổng
  const TREG = { x: PD.x - 1700, z: PD.z + 1500 };                          // khóm tre đằng ngà
  const TS = { x: 27800, z: 8600 };                                        // Trâu Sơn – Đồng Vệ (đồn giặc)
  const SS = { x: 17600, z: 4600 };                                        // chân núi Sóc Sơn
  const TV = { x: 6200, z: 30400 };                                        // núi Tản Viên (bên kia sông)
  const TVCUNG = { x: TV.x + 900, z: TV.z - 1500 };                        // cung Sơn Tinh dưới chân núi
  const BENBAC = { x: 9300, z: 0 }; BENBAC.z = northBank(BENBAC.x, 140) - 80;   // bến đò bờ bắc (cạnh bến Bạch Hạc)
  const BENNAM = { x: 8900, z: 0 }; BENNAM.z = southBank(BENNAM.x, 140) + 120;  // bến đò bờ nam (sang Tản Viên)
  const HTBEN = { x: HT.x - HT.rx - 420, z: HT.z + 500 };                  // bờ tây Hồ Tây (Hồi kết)
  const RUNGTB = { x: 4200, z: 9600, r: 3400 };                            // rừng đồi tây bắc (bên kia sông Lô)
  const RUNGSS = { x: 13500, z: 7600, r: 3300 };                           // rừng chân núi Sóc Sơn
  const RUNGTV = { x: TV.x + 600, z: TV.z - 300, r: 3900 };                // rừng Tản Viên
  // ---- Hồi 2 · Nước dâng, Hồi 3 · Gióng, Hồi kết ----
  const TRAU0 = { x: XOMDE.x + 600, z: XOMDE.z + 850 };                    // đàn trâu ven sông (q212)
  const GOTRAU = { x: XOMDE.x - 1350, z: XOMDE.z - 650 };                  // gò cao, trâu dời lên sau q212
  const SOTDAT = { x: DEHV.x - 520, z: DEHV.z - 260 };                     // sọt đất đắp lại khúc đê (q213)
  const DBN = { x: 20400, z: 0 }; DBN.z = deZ(DBN.x) - 420;                // thủy binh theo nước lên đê (q214)
  const DAHOC = { x: TVCUNG.x + 1300, z: TVCUNG.z + 700 };                 // đá hộc chân Tản Viên (q218)
  const TRETV = { x: TVCUNG.x - 2400, z: TVCUNG.z - 900 };                 // bụi tre Tản Viên (q219) — bản 360: dời lên tây bắc, trước nằm sau dãy Ba Vì nên bị núi che kín (cả người đứng chặt tre)
  const TTB = { x: 13000, z: 0 }; TTB.z = southBank(TTB.x, 140) + 650;     // bãi sông bờ nam: Thủy Tinh dâng nước (q220)
  const COMCA = { x: PD.x + 150, z: PD.z + 650 };                          // nồi cơm cà của làng (q224)
  const LORENO = { x: PDREN.x + 60, z: PDREN.z + 230 };                    // lò rèn Phù Đổng (q226)
  const TSF = { x: TS.x, z: TS.z + 2400 };                                 // trước đồn Trâu Sơn (q228)
  const TRETS = { x: TS.x - 1900, z: TS.z + 2500 };                         // khóm tre đằng ngà ven trận (q229)
  const DONGVE = { x: TS.x + 100, z: TS.z + 450 };                         // trong đồn Đồng Vệ (q230)
  const AONGUA = { x: SS.x - 200, z: SS.z + 1100 };                        // dấu chân ngựa sắt (sau q231 thành ao)
  const GIONGP = { be: { x: PD.x + 380, z: PD.z + 520 }, pd: { x: PDREN.x - 420, z: PDREN.z + 520 }, ts: { x: TS.x - 350, z: TS.z + 2150 }, ss: { x: SS.x + 260, z: SS.z + 900 } };

  const qIdx = id => HK.QUESTS.findIndex(q => q.id === id);
  const curQi = () => { const G = HK.game, s = G && G.dbg ? G.dbg.save() : null; return s && s.q ? s.q.i : -1; };

  // Gióng đứng đâu theo tiến trình: lò rèn Phù Đổng (q225–q227) → trước đồn Trâu Sơn (q228–q230) → chân núi Sóc Sơn (q231)
  function gSpot() { const i = curQi(), k = id => qIdx(id); if (k('q228') >= 0 && i >= k('q231')) return GIONGP.ss; if (k('q228') >= 0 && i >= k('q228')) return GIONGP.ts; return GIONGP.pd; }
  const ROADS = [
    [[SPAWN.x, SPAWN.z], [10400, 19800], [PC.x - 200, PC.z + PC.r + 200], [PCSAN.x, PCSAN.z + 200]],                    // bến Bạch Hạc → Phong Châu
    [[PCCONG.x, PCCONG.z + 60], [14200, 19700], [DEGAC.x - 900, deZ(DEGAC.x) - 260], [DEGAC.x, DEGAC.z - 120]],          // Phong Châu → điếm canh đê
    [[PC.x + PC.r - 300, PC.z - 400], [16000, 15600], [HT.x - HT.rx - 500, HT.z - 900], [HT.x - 300, HT.z - HT.rz - 650], [HT.x + HT.rx + 400, HT.z - 600], [PD.x - PD.r + 200, PD.z - 300], [PD.x, PD.z]],   // Phong Châu → Hồ Tây → Phù Đổng
    [[PD.x + 300, PD.z - PD.r + 300], [28600, 12000], [TS.x + 200, TS.z + 1500], [TS.x + 100, TS.z + 350]],                                     // Phù Đổng → Trâu Sơn
    [[HT.x - 300, HT.z - HT.rz - 650], [19800, 11000], [18400, 7600], [SS.x, SS.z + 700]],                           // Hồ Tây → Sóc Sơn
    [[BENNAM.x, BENNAM.z + 100], [8000, 26800], [TVCUNG.x + 200, TVCUNG.z + 300]],                                   // bến nam → cung Sơn Tinh
    [[SPAWN.x - 200, SPAWN.z + 100], [BENBAC.x + 60, BENBAC.z - 120]]                                                // bến Bạch Hạc → bến đò
  ].map(L => chaikin(L, 3));
  const roadD = segIndex(ROADS, 1500);
  const deD = (x, z) => (x < DE0 - 400 || x > DE1 + 400) ? 9999 : Math.abs(z - deZ(clamp(x, DE0, DE1)));   // khoảng cách tới tim đê

  const zoneOf = [
    { name: 'Bến Bạch Hạc', x: BACHHAC.x, z: BACHHAC.z, r: 900 }, { name: 'Kinh Đô Phong Châu', x: PC.x, z: PC.z, r: PC.r + 400 },
    { name: 'Đê Sông Cái', x: (DE0 + DE1) / 2, z: deZ((DE0 + DE1) / 2), r: 0, test: (x, z) => deD(x, z) < 650 },
    { name: 'Xóm Đê', x: XOMDE.x, z: XOMDE.z, r: 1200 }, { name: 'Hồ Tây', x: HT.x, z: HT.z, r: HT.rx + 700 },
    { name: 'Làng Phù Đổng', x: PD.x, z: PD.z, r: PD.r + 400 }, { name: 'Trâu Sơn – Đồng Vệ', x: TS.x, z: TS.z, r: 3000 },
    { name: 'Núi Sóc Sơn', x: SS.x, z: SS.z, r: 3200 }, { name: 'Núi Tản Viên', x: TV.x, z: TV.z, r: 4800 },
    { name: 'Sông Cái', x: 20000, z: 24000, r: 0, test: (x, z) => riverD(x, z) < 200 }, { name: 'Đồng Lúa Ven Đê', x: 22000, z: 21000, r: 4500 },
    { name: 'Đất Văn Lang', x: W / 2, z: H / 2, r: 60000 }
  ];

  function waterMat(tWM) {
    return new THREE.ShaderMaterial({
      uniforms: Object.assign({ uT: U.uT, uNight: { value: 0 }, tWM: { value: tWM }, uWS: { value: 1 / W }, uHT: { value: new THREE.Vector4(HT.x, HT.z, HT.rx, HT.rz) } }, THREE.UniformsUtils.clone(THREE.UniformsLib.fog)), fog: true, depthWrite: false, side: THREE.DoubleSide,
      transparent: false, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      vertexShader: 'varying vec3 vW;\n#include <fog_pars_vertex>\nvoid main(){ vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;\n#include <fog_vertex>\n}',
      fragmentShader: ['uniform float uT, uNight; uniform vec4 uHT; varying vec3 vW;', '#include <fog_pars_fragment>', KIT.WATER_GL, HK.WFX,
        'float rh(vec2 q, float t){ return wn(q * 0.03 + vec2(t * 0.15, t * 0.05)) * 0.6 + wn(q * 0.08 - vec2(t * 0.1, t * 0.25)) * 0.4; }',
        'void main(){ float t = uT * 0.001; vec2 p = vW.xz;',
        '  float d = hkWD(p), en = hkEdgeN(p), ds = d + (en - 0.5) * 34.0;',
        '  float a = smoothstep(-34.0, 26.0, ds); if (a < 0.01) discard;',
        '  vec2 hq = (p - uHT.xy) / uHT.zw; float isL = 1.0 - smoothstep(1.15, 1.45, length(hq));',   // 1: Hồ Tây (xanh lặng) · 0: sông Cái (phù sa đỏ, chảy)
        '  vec2 q = p - mix(vec2(t * 26.0, t * 4.0), vec2(t * 5.0, t * 3.0), isL);',
        '  float h0 = rh(q, t), hx = rh(q + vec2(5.0, 0.0), t), hz = rh(q + vec2(0.0, 5.0), t);',
        '  vec3 N = normalize(vec3((h0 - hx) * 1.6, 1.0, (h0 - hz) * 1.6)); vec3 V = normalize(cameraPosition - vW);',
        '  float fr = pow(1.0 - max(dot(N, V), 0.0), 2.0);',
        '  vec3 cS = mix(vec3(0.56, 0.42, 0.30), vec3(0.40, 0.50, 0.40), isL);',
        '  vec3 cM = mix(vec3(0.50, 0.35, 0.23), vec3(0.22, 0.36, 0.34), isL);',
        '  vec3 cD = mix(vec3(0.42, 0.28, 0.18), vec3(0.10, 0.24, 0.26), isL);',
        '  vec3 c = mix(cS, cM, smoothstep(0.0, 110.0, d)); c = mix(c, cD, smoothstep(90.0, 340.0, d));',
        '  c *= 0.93 + 0.14 * wn(p * 0.004 + 2.0);',
        '  float st = smoothstep(0.55, 0.9, wn(vec2(p.x * 0.0016 - t * 0.6, p.y * 0.006)) ) * (1.0 - isL);',   // vệt nước xiết
        '  c = mix(c, c * 1.18, st * 0.5);',
        '  vec3 sky = vec3(0.62, 0.70, 0.74);',
        '  c = mix(c, sky, clamp(0.05 + fr * 0.35 + (N.x * 0.6 - N.z * 0.4) * 0.22, 0.0, 0.45));',
        '  vec3 L = normalize(vec3(-0.4, 0.75, 0.35)); float sp = pow(max(dot(reflect(-L, N), V), 0.0), 70.0);',
        '  c += vec3(1.0, 0.95, 0.82) * sp * 0.45 * (1.0 - uNight) * smoothstep(10.0, 60.0, d);',
        '  float foam = (1.0 - smoothstep(0.0, 20.0, abs(ds - 8.0 - 5.0 * sin(t * 1.3 + en * 6.0)))) * (0.55 + 0.45 * wn(p * 0.05 + t * 0.2));',
        '  c = mix(c, vec3(0.86, 0.82, 0.74), clamp(foam * 0.28, 0.0, 0.5));',
        '  c = mix(c, c * vec3(0.32, 0.4, 0.62), uNight);',
        '  { float hkA = a * mix(0.62, 0.97, smoothstep(0.0, 150.0, d)); c = hkClear(c, p, t, d, uNight, hkA); gl_FragColor = vec4(c, hkA); }', '#include <fog_fragment>', '}'].join('\n')
    });
  }

  let MAPST = null, MQ = null;
  async function build(WD) {
    const scene = HK.R.scene, low = HK.R.GFX.lv === 'thap', SP = HK.SP;
    await SP.load(); SP.clear(); SP.pitch = HK.cam.pitch;
    if (KIT.DT_SPR) { Object.assign(SP.man, KIT.DT_SPR); await KIT.dtAtlas(); }
    if (HK.HL && HK.HL.atlas) { Object.assign(SP.man, HK.HL.HL_SPR); await HK.HL.atlas(); }
    const has = k => !!SP.man[k];
    WD.zones = zoneOf;
    const S = () => HK.game && HK.game.dbg ? HK.game.dbg.save() : null;
    const passed = id => { const s = S(), i = qIdx(id); return !!(s && s.q && i >= 0 && i < s.q.i); };

    // ---- mặt nạ nền ----
    const MS = low ? 640 : 1152, ma = new Uint8ClampedArray(MS * MS * 4), mb = new Uint8ClampedArray(MS * MS * 4);
    const yards = [[PC.x, PC.z, 2000, 0.45], [PCSAN.x, PCSAN.z, 620, 0.85], [BACHHAC.x, BACHHAC.z - 200, 560, 0.4], [XOMDE.x, XOMDE.z, 950, 0.5], [PD.x, PD.z, 1500, 0.5], [PDREN.x, PDREN.z, 380, 0.85],
      [TS.x, TS.z, 1500, 0.55], [TVCUNG.x, TVCUNG.z, 900, 0.5], [BENNAM.x, BENNAM.z + 100, 420, 0.4]];
    const px = (i, j) => {
      const x = (i + 0.5) / MS * W, z = (j + 0.5) / MS * H, p = (j * MS + i) * 4;
      const f1 = HK.fbm(x / 1500 + 7, z / 1500 - 3, 3), f2 = HK.fbm(x / 1100 + 11, z / 1100 - 6, 3), f3 = HK.fbm(x / 520 - 5, z / 520 + 9, 2);
      let dark = sm(0.0, 0.36, f1) * 0.5;
      for (const F of [RUNGTB, RUNGSS, RUNGTV]) dark += 0.3 * sm(F.r + 400, F.r - 1600, hyp(x - F.x, z - F.z));
      if (z < 6500) dark += 0.28 * sm(6500, 3800, z);
      dark += 0.2 * HK.softOut(PLAY, x, z);
      let dry = Math.max(sm(0.15, 0.45, f2) * 0.45, sm(0.3, 0.55, f3) * 0.3), dirt = sm(0.5, 0.7, f3) * 0.14;
      for (const y of yards) { const d = hyp(x - y[0], (z - y[1]) * 1.2); if (d < y[2]) dirt = Math.max(dirt, sm(y[2], y[2] * 0.4, d) * y[3] * (0.8 + 0.2 * HK.noise(x / 240, z / 240))); }
      // đê: dải đất nện vàng nâu, mép cỏ
      const dd = deD(x, z), dw = 150 + 18 * HK.noise(x / 300, z / 300);
      if (dd < dw + 120) { const k = sm(dw + 120, dw - 30, dd); dirt = Math.max(dirt, 0.85 * k); dry = Math.max(dry, 0.5 * k); dark *= 1 - 0.8 * k; }
      const rd = roadD(x, z), rw = 66 + 14 * HK.noise(x / 420 + 1.3, z / 420 - 7.1), rs = rw - rd;
      let mud = 0, wet = 0, wd0 = waterD(x, z);
      if (wd0 < 340) wd0 += 18 * HK.noise(x / 300 + 3.7, z / 300 - 1.9) + 6 * HK.noise(x / 95 - 8.1, z / 95 + 2.3);
      const rv = riverD(x, z);
      if (rv < 700) { const k = sm(700, 0, rv); mud = Math.max(mud, k * 0.75); wet = Math.max(wet, k * 0.55); dry *= 1 - 0.5 * k; }   // bãi phù sa
      // ruộng nước giữa kinh đô, Hồ Tây và đê: ô ruộng xanh ướt
      if (z > 18500 && dd > 420 && x > 12800 && x < 31000 && htD(x, z) > 500 && rv > 300) { const g = Math.abs(Math.sin(x / 380) * Math.sin(z / 300)); const k = sm(0.06, 0.0, g) * 0.25 + 0.22; wet = Math.max(wet, k); dark = Math.max(dark, 0.18 + 0.1 * HK.noise(x / 700, z / 700)); dry *= 0.6; }
      if (htD(x, z) < 500) { const k = sm(500, 0, htD(x, z)); wet = Math.max(wet, k * 0.6); mud = Math.max(mud, k * 0.35); }
      if (wd0 < 0) { mud = 0.6; wet = 0.8; }
      ma[p] = clamp(dark, 0, 1) * 255; ma[p + 1] = clamp(dry, 0, 1) * 255; ma[p + 2] = clamp(dirt, 0, 1) * 255; ma[p + 3] = clamp((rs + 60) / 180, 0, 1) * 255;
      mb[p] = mud * 255; mb[p + 1] = wet * 255; mb[p + 2] = clamp((120 - waterD(x, z)) / 480, 0, 1) * 255; mb[p + 3] = 0;
    };
    for (let j = 0; j < MS; j++) for (let i = 0; i < MS; i++) px(i, j);
    HK.blurMask(ma, MS, W, [0, 1, 2], 110); HK.blurMask(mb, MS, W, [0, 1], 70);   // bản 391: mảng nền loang dần
    const maskA = new THREE.DataTexture(ma, MS, MS, THREE.RGBAFormat), maskB = new THREE.DataTexture(mb, MS, MS, THREE.RGBAFormat);
    for (const t of [maskA, maskB]) { t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; }
    const gpl = new THREE.PlaneGeometry(W, H); gpl.rotateX(-Math.PI / 2); gpl.translate(W / 2, 0, H / 2);
    const ground = new THREE.Mesh(gpl, KIT.groundMaterial(maskA, maskB, { k: W / 512 })); ground.receiveShadow = true; ground.renderOrder = -2; scene.add(ground); WD.ground = ground;
    const far = new THREE.Mesh(new THREE.PlaneGeometry(110000, 110000).rotateX(-Math.PI / 2).translate(W / 2, -6, H / 2), new THREE.MeshLambertMaterial({ color: 0x3e5a3a, depthWrite: false }));
    far.renderOrder = -3; scene.add(far);
    WD.mask = { a: ma, b: mb, n: MS };
    // ---- nước: sông Cái, sông Lô, Hồ Tây (một mặt phẳng, shader cắt theo mặt nạ) ----
    const wm = waterMat(maskB); HK.on('night', k => wm.uniforms.uNight.value = k);
    { const g = new THREE.PlaneGeometry(W + 8000, H + 8000); g.rotateX(-Math.PI / 2); g.translate(W / 2, WATER_Y, H / 2); const m = new THREE.Mesh(g, wm); m.renderOrder = -1.2; m.frustumCulled = false; scene.add(m); }
    WD.blockFn((x, z) => inWater(x, z, -25));
    WD.blockFn((x, z) => !PLAY(x, z));

    // ======================= CẢNH VẬT (ảnh) =======================
    const ADJK = { build: 1.0, prop: 1, tree: 0.93, bamboo: 0.93, bush: 0.85, grass: 0.75, flat: 1 };
    const ITEMS = [], KEYP = [];
    for (const p of [SPAWN, BACHHAC, PCSAN, PCCONG, XOMDE, DEGAC, DEHV, ...MOC, PD, PDREN, TREG, TS, SS, TVCUNG, BENBAC, BENNAM, HTBEN, TRAU0, GOTRAU, SOTDAT, DBN, DAHOC, TRETV, TTB, COMCA, LORENO, TSF, TRETS, DONGVE, AONGUA, ...Object.values(GIONGP)]) KEYP.push([p.x, p.z]);
    for (const L of ROADS) for (let i = 0; i < L.length; i += 3) KEYP.push(L[i]);
    const hides = (k, x, z, s) => { const e = SP.man[k]; if (!e) return false; const w = e.w * s * 0.36, d = e.h * s * 0.88 / 0.613; return KEYP.some(p => Math.abs(p[0] - x) < w && p[1] < z - 20 && p[1] > z - d); };
    const A = (k, x, z, o) => { o = o || {}; if (!has(k)) return null; const e = SP.man[k];
      if ((o.tall || /^hl_nui/.test(k)) && !o.nohide && hides(k, x, z, o.s || 1)) return null;
      const raw = /^(hl_|dc_hl_)/.test(k), o2 = Object.assign(raw ? { raw: true } : {}, o, { s: (o.s || 1) * (raw ? 1 : ADJK[e.k] || 1) });
      const it = SP.add(k, x, z, o2); if (!it) return null; const d = { key: k, x, z, s: it.s, flip: it.flip, e: it.e, o }; ITEMS.push(d); return d; };
    const FREE = new Map(), cellK = (x, z) => Math.floor(x / 160) + ',' + Math.floor(z / 160);
    const mark = (x, z, r) => { for (let i = Math.floor((x - r) / 160); i <= Math.floor((x + r) / 160); i++) for (let j = Math.floor((z - r) / 160); j <= Math.floor((z + r) / 160); j++) FREE.set(i + ',' + j, 1); };
    const free = (x, z) => !FREE.has(cellK(x, z));
    for (const [x, z, r] of [[SPAWN.x, SPAWN.z, 420], [BACHHAC.x, BACHHAC.z, 420], [PCSAN.x, PCSAN.z, 560], [PCCONG.x, PCCONG.z, 380], [XOMDE.x, XOMDE.z, 420], [DEGAC.x, DEGAC.z - 200, 380],
      [DEHV.x, DEHV.z, 700], ...MOC.map(m => [m.x, m.z, 260]), [PD.x, PD.z, 560], [PDREN.x, PDREN.z + 200, 360], [TREG.x, TREG.z, 520], [TS.x, TS.z, 1100], [SS.x, SS.z + 600, 900], [TVCUNG.x, TVCUNG.z + 300, 700],
      [BENBAC.x, BENBAC.z, 300], [BENNAM.x, BENNAM.z, 300], [HTBEN.x, HTBEN.z, 600],
      [TRAU0.x, TRAU0.z, 520], [GOTRAU.x, GOTRAU.z, 520], [SOTDAT.x, SOTDAT.z, 360], [DBN.x, DBN.z, 700], [DAHOC.x, DAHOC.z, 420], [TRETV.x, TRETV.z, 420], [TTB.x, TTB.z, 900], [COMCA.x, COMCA.z, 300],
      [TSF.x, TSF.z, 1100], [TRETS.x, TRETS.z, 420], [AONGUA.x, AONGUA.z, 380], ...Object.values(GIONGP).map(p => [p.x, p.z, 240])]) mark(x, z, r);
    const okSpot = (x, z, rd) => PLAY(x, z) && !inWater(x, z, 60) && roadD(x, z) > (rd || 90) && deD(x, z) > 260 && !WD.blocked(x, z) && free(x, z);
    const D = (k, x, z, s) => A(k, x, z, { block: false, s: s || sr(0.8, 1.15), flip: R() < 0.5 });
    const BIG = ['xanh1', 'xanh2', 'gao', 'da', 'hoe', 'sw_cayto', 'bang', 'xanh3'].filter(has), BAMB = ['tre1', 'tre2', 'tre3', 'tre5'].filter(has);
    const ROCKS = ['hl_da0', 'hl_da1', 'hl_da2', 'hl_da3', 'hl_da5', 'hl_reu0', 'hl_reu1', 'da_reu'].filter(has);
    const HOUSE = ['nha_san', 'nt_dan1', 'nt_dan2', 'nha_san', 'nt_dan2', 'nt_dan1', 'nha_san'];

    // ---- núi: Sóc Sơn (bắc), dải đồi tây bắc, Tản Viên (tây nam, bên kia sông), Trâu Sơn (đông bắc) ----
    { const NK = ['hl_nui0', 'hl_nui1', 'hl_nui2', 'hl_nui4', 'hl_nui6', 'hl_nui5', 'hl_nui7'].filter(has);
      if (NK.length) {
        for (let x = 400; x < W - 400; x += sr(700, 1100)) { const nearSS = Math.abs(x - SS.x) < 2400, z = sr(1400, 2900) + (nearSS ? -400 : 0); A(nearSS ? 'hl_nui1' : pick(NK), x, z, { s: sr(1.0, 1.5) * (nearSS ? 1.35 : 1), flip: R() < 0.5, block: false, nohide: true }); }
        for (let z = 4400; z < 19000; z += sr(900, 1300)) A(pick(NK), sr(200, 700), z, { s: sr(0.9, 1.3), flip: R() < 0.5, block: false, nohide: true });
        // Tản Viên: ba đỉnh lớn (núi Ba Vì) ở góc tây nam, dãy đồi chân núi
        for (const [dx, dz, k, s] of [[0, 2600, 'hl_nui1', 1.9], [-1500, 2900, 'hl_nui0', 1.5], [1500, 2800, 'hl_nui2', 1.6], [-3000, 2400, 'hl_nui6', 1.2], [3000, 2500, 'hl_nui4', 1.2], [-4200, 1500, 'hl_nui5', 1.1], [4200, 1700, 'hl_nui7', 1.0]])
          A(k, TV.x + dx, TV.z + dz, { s, flip: dx > 0, block: false, nohide: true });
        for (let x = 600; x < 15000; x += sr(800, 1200)) if (Math.abs(x - TV.x) > 4500) A(pick(NK), x, sr(H - 900, H - 300), { s: sr(0.9, 1.2), flip: R() < 0.5, block: false, nohide: true });
        // Trâu Sơn: đồi đá thấp quanh đồn
        for (const [dx, dz, k, s] of [[-2400, -900, 'hl_nui3', 1.0], [2300, -1100, 'hl_nui4', 0.95], [-3200, 600, 'hl_nui5', 0.85], [3300, 400, 'hl_nui7', 0.85]]) A(k, TS.x + dx, TS.z + dz, { s, flip: dx > 0, block: true });
      } }
    for (let i = 0; i < 40 && ROCKS.length; i++) { const a = R() * TAU, d = sr(1500, 3600), x = TS.x + Math.cos(a) * d, z = TS.z + Math.sin(a) * d * 0.8; if (okSpot(x, z, 140)) { A(pick(ROCKS), x, z, { s: sr(0.7, 1.2), flip: R() < 0.5 }); mark(x, z, 120); } }

    // ---- sông: bãi đá, lau sậy ven bờ, thuyền độc mộc ----
    for (let i = 0; i < 520; i++) { const x = sr(1400, W - 1400), z = sr(4500, H - 1500), d = riverD(x, z); if (d < -120 || d > 380 || !PLAY(x, z)) continue;
      if (d < 0) D(pick(['lau_nuoc', 'lau_nuoc', 'beo']), x, z, sr(0.8, 1.2)); else if (free(x, z) && deD(x, z) > 240) D(pick(['lau1', 'lau2', 'lau_nuoc', 'co2', 'bui3', 'dt_lauv0', 'dt_lauv1'].filter(has)), x, z, sr(0.8, 1.2)); }
    for (let i = 0; i < 26; i++) { const x = sr(3000, W - 3000), z = rivMidZ(x) + sr(-200, 200); if (riverD(x, z) < -260) A(pick(['thuyen_chai', 'thuyen_chai', 'dt_nan0', 'dt_nan1'].filter(has)), x, z, { block: false, s: sr(0.8, 1), flip: R() < 0.5 }); }

    // ---- bến Bạch Hạc: cọc buộc thuyền, thuyền độc mộc, lưới, chòi ----
    { const B = BACHHAC;
      for (const [dx, dz, k, f] of [[-300, 260, 'thuyen_chai', 0], [180, 300, 'thuyen_mai', 1], [-560, 180, 'coc_go', 0], [520, 140, 'coc_go', 1], [-180, -260, 'luoi_ca', 1], [360, -320, 'day_phoi', 0], [-640, -200, 'chum_nuoc', 0]]) {
        const x = B.x + dx, z = B.z + dz; if (k.startsWith('thuyen') ? inWater(x, z, -40) : !inWater(x, z, 30)) A(k, x, z, { block: false, flip: !!f, s: k === 'thuyen_mai' ? 0.8 : 0.95 }); }
      A('cong_ben', B.x + 20, B.z - 420, { s: 1.0 }); A('leu_tranh', B.x - 820, B.z - 520, { s: 0.9 }); mark(B.x - 820, B.z - 520, 260);
      A('leu_tranh', BENBAC.x - 360, BENBAC.z - 300, { s: 0.8, flip: true }); mark(BENBAC.x - 360, BENBAC.z - 300, 220);
      for (const [x, z, k] of [[BENNAM.x - 460, BENNAM.z + 420, 'leu_tranh'], [BENNAM.x + 260, BENNAM.z + 120, 'coc_go'], [BENNAM.x + 120, BENNAM.z - 140, 'thuyen_chai']]) if (k === 'thuyen_chai' ? inWater(x, z, -40) : !inWater(x, z, 30)) A(k, x, z, { block: k === 'leu_tranh', s: 0.85 });
    }

    // ---- kinh đô Phong Châu: sân trống đồng giữa, nhà Lang lớn, đền thờ Tổ, nhà sàn quây vòng, rào tre, cổng, chòi canh ----
    const PC_H = [];
    { const C = PC;
      A('trong_dong', PCSAN.x, PCSAN.z, { s: 1.2, rk: 0.9 }); A('hac_dong', PCSAN.x - 260, PCSAN.z + 200); A('hac_dong', PCSAN.x + 260, PCSAN.z + 200, { flip: true });
      A('totem1', PCSAN.x - 520, PCSAN.z + 420); A('totem1', PCSAN.x + 520, PCSAN.z + 420, { flip: true }); A('tru_bieu', PCSAN.x - 700, PCSAN.z - 120); A('tru_bieu', PCSAN.x + 700, PCSAN.z - 120, { flip: true });
      A('nt_sanlon', C.x, C.z - 700, { s: 1.35 }); mark(C.x, C.z - 700, 620);                        // nhà Lang (nơi vua Hùng nghị việc)
      A('tuong_llq', C.x - 1350, C.z - 1100, { s: 0.85 }); mark(C.x - 1350, C.z - 1100, 520);       // đền thờ Tổ
      A('nt_congdong', C.x + 1300, C.z - 900, { s: 1.15 }); mark(C.x + 1300, C.z - 900, 380);
      A('kho_lua', C.x + 900, C.z + 900); A('kho_lua', C.x + 1180, C.z + 760, { flip: true }); A('gieng_co', C.x - 820, C.z + 820); A('bep_lua', C.x - 1000, C.z + 480, { block: false });
      A('nt_cong', PCCONG.x, PCCONG.z - 40, { s: 1.15 }); mark(PCCONG.x, PCCONG.z, 300);
      A('nt_thapcanh', C.x - C.r + 200, C.z + C.r - 600, { s: 0.9 }); A('nt_thapcanh', C.x + C.r - 200, C.z + C.r - 700, { s: 0.9, flip: true }); A('nt_thapcanh', C.x + C.r - 300, C.z - C.r + 500, { s: 0.9, flip: true });
      for (let i = 0; i < 20; i++) { const a = -Math.PI + i / 20 * TAU + sr(-0.08, 0.08), d = sr(1250, 1750), x = C.x + Math.cos(a) * d, z = C.z + Math.sin(a) * d * 0.78; if (!okSpot(x, z, 240) || hides('nha_san', x, z, 0.9)) continue;
        const k = pick(HOUSE); if (A(k, x, z, { s: k === 'nha_san' ? 0.9 : 1.0, flip: Math.cos(a) > 0 })) { mark(x, z, 400); PC_H.push({ x, z }); } }
      for (const h of PC_H) for (const k of [pick(['chum_nuoc', 'ro_tre', 'dong_rom', 'kho_lua']), pick(['rao_tre', 'day_phoi', 'chum_nuoc'])]) { const x = h.x + sr(-280, 280), z = h.z + sr(220, 320); if (okSpot(x, z, 60)) { D(k, x, z, 0.9); mark(x, z, 80); } }
      // rào tre quanh kinh đô (để trống lối cổng nam và lối đông ra Hồ Tây)
      for (let i = 0; i < 64; i++) { const a = i / 64 * TAU, x = C.x + Math.cos(a) * C.r * 1.02, z = C.z + Math.sin(a) * C.r * 0.82;
        if (roadD(x, z) < 260 || inWater(x, z, 80) || !free(x, z)) continue; A(i % 3 ? 'rao_tre' : 'tre2', x, z, { block: true, s: i % 3 ? 0.95 : 0.85, flip: Math.cos(a) > 0 }); }
      for (let i = 0; i < 24; i++) { const a = sr(0, TAU), d = sr(C.r + 300, C.r + 1100), x = C.x + Math.cos(a) * d, z = C.z + Math.sin(a) * d * 0.8; if (okSpot(x, z, 140) && A(pick(BAMB.concat(['xanh3', 'gao', 'chuoi1'])), x, z, { s: sr(0.95, 1.2), flip: R() < 0.5 })) mark(x, z, 130); }
    }

    // ---- đê sông Cái (bờ bắc): đất nện, cọc tre chống lở, sọt đất, điếm canh; xóm đê; mốc nước ----
    { for (let x = DE0; x <= DE1; x += sr(170, 260)) { const z = deZ(x);
        if (R() < 0.5) { const zz = z + sr(170, 230); if (!inWater(zz < z ? zz : z + 210, z + 210, 40)) D('coc_go', x, z + 210, sr(0.55, 0.75)); }   // cọc chân đê phía sông
        if (R() < 0.22) D(pick(['co1', 'co2', 'co3']), x + sr(-60, 60), z - sr(170, 230), sr(0.6, 0.9)); }
      for (let x = DE0 + 300; x < DE1; x += sr(1400, 2200)) { const z = deZ(x) - 280; if (free(x, z) && !inWater(x, z, 60)) { A(pick(['ro_tre', 'dong_rom']), x, z, { block: false, s: 0.8 }); mark(x, z, 90); } }
      A('leu_tranh', DEGAC.x + 120, DEGAC.z - 330, { s: 0.85 }); mark(DEGAC.x + 120, DEGAC.z - 330, 220); A('trong_cai', DEGAC.x - 260, DEGAC.z - 300, { s: 0.75, nohide: true }); A('cot_co', DEGAC.x + 420, DEGAC.z - 240, { block: false, s: 0.7 });
      for (const m of MOC) { A('tru_bieu', m.x, m.z - 60, { s: 0.55, block: false }); A('coc_go', m.x + 90, m.z - 20, { s: 0.6, block: false }); }
      // khúc đê bị đào ngầm: đất lở, thuổng, sọt
      for (const [dx, dz, k] of [[-200, 120, 'dc_bun'], [160, 60, 'dc_bun2'], [-60, -160, 'ro_tre'], [260, -120, 'goc_cay'], [-360, -40, 'dc_dat']]) A(k, DEHV.x + dx, DEHV.z + dz, { block: false, s: 0.9 });
      // xóm đê: nhà sàn thấp, kho lúa, giàn phơi
      const XH = [];
      for (let i = 0; i < 9; i++) { const a = sr(0, TAU), d = sr(420, 1000), x = XOMDE.x + Math.cos(a) * d * 1.3, z = XOMDE.z + Math.sin(a) * d * 0.6; if (!okSpot(x, z, 220) || deD(x, z) < 520) continue; const k = pick(HOUSE); if (A(k, x, z, { s: k === 'nha_san' ? 0.82 : 0.92, flip: Math.cos(a) > 0 })) { mark(x, z, 360); XH.push({ x, z }); } }
      for (const h of XH) { const x = h.x + sr(-260, 260), z = h.z + sr(220, 300); if (okSpot(x, z, 60)) { D(pick(['rom_phoi', 'day_phoi', 'chum_nuoc', 'kho_lua']), x, z, 0.9); mark(x, z, 80); } }
      A('kho_lua', XOMDE.x + 360, XOMDE.z + 380); A('bep_lua', XOMDE.x - 300, XOMDE.z + 300, { block: false });
    }

    // ---- đồng lúa: ô ruộng, bó lúa, bù nhìn, trâu cày (ảnh), cò ----
    for (let i = 0; i < (low ? 260 : 520); i++) { const x = sr(12800, 31000), z = sr(18600, 23800); if (!okSpot(x, z, 80) || htD(x, z) < 400 || deD(x, z) < 400) continue;
      const r = R(); if (r < 0.55) A(pick(['dc_ruong', 'dc_ruong', 'dc_coxanh', 'dc_covx'].filter(has)), x, z, { block: false, s: sr(1.1, 1.6), flip: R() < 0.5 }); else if (r < 0.85) D(pick(['bolua', 'ngo', 'cai', 'co2']), x, z, sr(0.8, 1.1)); else if (r < 0.9) D('bu_nhin', x, z, 0.85); }

    // ---- Hồ Tây: sen, súng, lau, liễu ven bờ, đảo nhỏ có tre ----
    for (let i = 0; i < 300; i++) { const a = R() * TAU, k = sr(0.86, 1.2), x = HT.x + Math.cos(a) * HT.rx * k, z = HT.z + Math.sin(a) * HT.rz * k, d = htD(x, z);
      if (d < -320 || d > 480) continue; if (d < 0) A(pick(['sen', 'sung', 'lau_nuoc', 'sen', 'beo']), x, z, { block: false, s: sr(0.8, 1.2), flip: R() < 0.5 }); else if (free(x, z)) A(pick(['lau1', 'lau2', 'co2', 'bui3', 'hoacuc']), x, z, { block: false, s: sr(0.8, 1.15), flip: R() < 0.5 }); }
    for (let i = 0; i < 30; i++) { const a = R() * TAU, x = HT.x + Math.cos(a) * (HT.rx + sr(450, 1200)), z = HT.z + Math.sin(a) * (HT.rz + sr(380, 1000)); if (okSpot(x, z, 120) && A(pick(['lieu', 'lieu', 'gao', 'xanh2', 'bang']), x, z, { s: sr(0.95, 1.2), flip: R() < 0.5 })) mark(x, z, 130); }
    for (const [dx, dz, k, s] of [[300, 220, 'thuyen_chai', 0.9], [-900, 400, 'thuyen_chai', 0.85]]) A(k, HT.x + dx, HT.z + dz, { block: false, s });
    for (const [dx, dz, k] of [[0, -60, 'trong_dong'], [-320, 60, 'da_reu'], [300, 120, 'lau1'], [-120, 300, 'hac_dong']]) A(k, HTBEN.x + dx, HTBEN.z + dz, { block: false, s: 0.9 });

    // ---- làng Phù Đổng: nhà sàn, sân trống đồng, lò rèn lớn, khóm tre đằng ngà ----
    const PD_H = [];
    { const C = PD;
      A('trong_dong', C.x, C.z + 120, { rk: 0.9 }); A('totem2', C.x - 420, C.z + 300); A('totem2', C.x + 440, C.z + 300, { flip: true });
      A('nt_congdong', C.x - 100, C.z - 520, { s: 1.1 }); mark(C.x - 100, C.z - 520, 400);
      A('nt_loren', PDREN.x, PDREN.z, { s: 1.15 }); A('bep_lua', PDREN.x - 280, PDREN.z + 180, { block: false }); A('gia_vk', PDREN.x + 420, PDREN.z + 140, { s: 0.9 }); A('coc_go', PDREN.x + 300, PDREN.z + 300, { block: false, s: 0.7 }); mark(PDREN.x, PDREN.z, 300);
      A('kho_lua', C.x + 820, C.z - 640); A('gieng_co', C.x - 700, C.z + 700); A('nt_thapcanh', C.x + C.r - 200, C.z - C.r + 400, { s: 0.85, flip: true });
      for (let i = 0; i < 14; i++) { const a = -Math.PI + i / 14 * TAU + sr(-0.1, 0.1), d = sr(1050, 1600), x = C.x + Math.cos(a) * d, z = C.z + Math.sin(a) * d * 0.75; if (!okSpot(x, z, 240) || hides('nha_san', x, z, 0.85)) continue;
        const k = pick(HOUSE); if (A(k, x, z, { s: k === 'nha_san' ? 0.85 : 0.95, flip: Math.cos(a) > 0 })) { mark(x, z, 380); PD_H.push({ x, z }); } }
      for (const h of PD_H) { const x = h.x + sr(-260, 260), z = h.z + sr(220, 300); if (okSpot(x, z, 60)) { D(pick(['chum_nuoc', 'ro_tre', 'dong_rom', 'rao_tre']), x, z, 0.9); mark(x, z, 80); } }
      for (let i = 0; i < 16; i++) { const a = R() * TAU, d = Math.sqrt(R()) * 520, x = TREG.x + Math.cos(a) * d, z = TREG.z + Math.sin(a) * d * 0.7; if (!PLAY(x, z) || inWater(x, z, 60) || roadD(x, z) < 90) continue; A(pick(['tre4', 'tre3', 'tre4'].filter(has)), x, z, { s: sr(1.0, 1.3), flip: R() < 0.5 }); }
      for (let i = 0; i < 26; i++) { const a = sr(0, TAU), d = sr(C.r, C.r + 1100), x = C.x + Math.cos(a) * d, z = C.z + Math.sin(a) * d * 0.8; if (okSpot(x, z, 140) && A(pick(BAMB.concat(['chuoi1', 'chuoi2', 'xanh3'])), x, z, { s: sr(0.95, 1.2), flip: R() < 0.5 })) mark(x, z, 130); }
    }

    // ---- Trâu Sơn – Đồng Vệ: đồn giặc (rào gỗ, lều, cột cờ) ----
    { A('doanh_trai', TS.x, TS.z - 300, { s: 0.7 }); mark(TS.x, TS.z - 300, 700);
      for (const [dx, dz, k, f] of [[-900, 300, 'leu_go', 0], [900, 260, 'leu_go', 1], [-500, 700, 'cot_co', 0], [520, 720, 'cot_co', 1], [-1200, -200, 'nt_thapcanh', 0], [1200, -260, 'nt_thapcanh', 1]]) { A(k, TS.x + dx, TS.z + dz, { flip: !!f, s: 0.85 }); mark(TS.x + dx, TS.z + dz, 260); }
      for (let i = 0; i < 30; i++) { const a = i / 30 * TAU, x = TS.x + Math.cos(a) * 1500, z = TS.z + Math.sin(a) * 1100; if (roadD(x, z) < 240 || !free(x, z)) continue; A('rao_coc', x, z, { block: true, s: 0.9, flip: Math.cos(a) > 0 }); } }

    // ---- Tản Viên: cung Sơn Tinh dưới chân núi (đền đá), rừng già ----
    { if (has('hl_den')) { A('hl_den', TVCUNG.x, TVCUNG.z - 300, { s: 0.6, nohide: true }); mark(TVCUNG.x, TVCUNG.z - 300, 600); }
      for (const [dx, dz, k, f] of [[-520, 260, 'den_da', 0], [520, 260, 'den_da', 1], [-900, 100, 'hl_da3', 0], [920, 60, 'hl_da6', 1]]) A(k, TVCUNG.x + dx, TVCUNG.z + dz, { flip: !!f, s: 0.95 }); }
    // ---- rừng: tây bắc, chân Sóc Sơn, Tản Viên ----
    for (const [F, n] of [[RUNGTB, low ? 160 : 300], [RUNGSS, low ? 150 : 280], [RUNGTV, low ? 180 : 340]]) for (let i = 0; i < n; i++) { const a = R() * TAU, d = Math.sqrt(R()) * F.r, x = F.x + Math.cos(a) * d, z = F.z + Math.sin(a) * d * 0.9; if (!okSpot(x, z, 140)) continue; if (A(R() < 0.18 ? pick(BAMB) : pick(BIG), x, z, { s: sr(1.0, 1.4), flip: R() < 0.5 })) mark(x, z, 150); }
    // ---- lấp chỗ trống: lùm cây, tre, bụi, cỏ ----
    { const RF = HK.seeded(1315), rf = (a, b) => a + RF() * (b - a), pf = Lr => Lr[(RF() * Lr.length) | 0];
      const FRUIT = ['chuoi1', 'chuoi2', 'dua1', 'caynho', 'xanh3', 'gao'].filter(has);
      for (let i = 0; i < (low ? 420 : 860); i++) { const x = rf(1300, W - 1300), z = rf(4200, H - 1300); if (!okSpot(x, z, 120)) continue;
        if ((z > 18400 && z < 24000 && x > 12500 && x < 31500) && RF() < 0.85) continue;   // đồng lúa thoáng
        if (hyp(x - PC.x, z - PC.z) < PC.r + 200 || hyp(x - PD.x, z - PD.z) < PD.r) continue;
        const k = RF() < 0.2 ? pf(BAMB) : RF() < 0.35 ? pf(FRUIT) : pf(BIG); if (A(k, x, z, { s: rf(0.85, 1.2), flip: RF() < 0.5 })) mark(x, z, 120); }
      for (let i = 0; i < (low ? 600 : 1300); i++) { const x = rf(1300, W - 1300), z = rf(4200, H - 1200); if (!PLAY(x, z) || inWater(x, z, 30) || roadD(x, z) < 70 || deD(x, z) < 220 || !free(x, z)) continue;
        A(pf(['co1', 'co2', 'co3', 'bui2', 'bui3', 'hoacuc', 'hoatrang', 'sw_duongxi', 'bui1', 'lau1']), x, z, { block: false, s: rf(0.7, 1.1), flip: RF() < 0.5 }); }
    }
    // ---- Hồi 2: sọt đất, đá hộc, tre Tản Viên · Hồi 3: nồi cơm cà, tre đằng ngà ven trận · dấu chân ngựa sắt ----
    for (const [dx, dz, k] of [[-160, -60, 'ro_tre'], [120, -90, 'ro_tre'], [-40, -200, 'dong_rom'], [220, 40, 'dc_dat']]) A(k, SOTDAT.x + dx, SOTDAT.z + dz, { block: false, s: 0.85 });
    for (const [dx, dz, k, s0] of [[-220, -140, 'hl_da0', 0.7], [180, -180, 'hl_da3', 0.8], [0, -320, 'hl_da1', 0.9], [-420, 20, 'hl_da2', 0.9], [380, 40, 'hl_da5', 0.7]]) A(k, DAHOC.x + dx, DAHOC.z + dz, { block: false, s: s0 });
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, x = TRETV.x + Math.cos(a) * sr(240, 420), z = TRETV.z - 140 + Math.sin(a) * sr(120, 220); if (!inWater(x, z, 60)) A(pick(['tre2', 'tre3', 'tre1'].filter(has)), x, z, { s: sr(0.95, 1.2), flip: R() < 0.5, block: false }); }
    for (const [dx, dz, k] of [[-180, -80, 'bep_lua'], [160, -60, 'chum_nuoc'], [40, -200, 'kho_lua'], [-300, 60, 'chum_nuoc']]) A(k, COMCA.x + dx, COMCA.z + dz, { block: false, s: 0.85 });
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, x = TRETS.x + Math.cos(a) * sr(240, 420), z = TRETS.z - 140 + Math.sin(a) * sr(120, 220); A(pick(['tre4', 'tre4', 'tre3'].filter(has)), x, z, { s: sr(1.0, 1.25), flip: R() < 0.5, block: false }); }
    A('gao', SS.x - 420, SS.z + 780, { s: 1.15, block: false, nohide: true });
    if (passed('q231')) { A(has('ho_reu') ? 'ho_reu' : 'dc_bun', AONGUA.x, AONGUA.z, { block: false, s: 1.4 }); for (const [dx, dz, k] of [[-260, 120, 'sen'], [220, 80, 'lau1'], [40, 220, 'sung']]) A(k, AONGUA.x + dx, AONGUA.z + dz, { block: false }); }
    else for (const [dx, dz] of [[-80, 0], [90, 70], [-20, 150]]) A('dc_dat', AONGUA.x + dx, AONGUA.z + dz, { block: false, s: 0.5 });
    SP.build(scene, { low });
    // bản 363: đe rèn (mẫu chủ dự án gửi) cạnh lò rèn Phù Đổng — nơi rèn ngựa sắt, roi sắt cho Gióng (q225–q227)
    if (HK.GLB) HK.GLB.actor('glb/deren', { glb: { h: 70 } }).then(a => { const x = LORENO.x + 170, z = LORENO.z + 90; a.face(-0.5); a.yaw = a.wantYaw; a.update && a.update(0); a.root.position.set(x, WD.height ? WD.height(x, z) : 0, z); scene.add(a.root); }).catch(e => console.warn(e));

    // ======================= NGƯỜI =======================
    WD.npcs = [
      { id: 'laidobh', name: 'Ông Lái Đò Bạch Hạc', x: SPAWN.x + 220, z: SPAWN.z + 60, face: -1.2, body: 'glb/onglai', q: 1 },
      { id: 'lachau', name: 'Lạc Hầu', x: PCCONG.x - 260, z: PCCONG.z + 160, face: 0.3, body: 'glb/thaisu', q: 1 },
      { id: 'vuahung13', name: 'Vua Hùng', x: PCSAN.x, z: PCSAN.z - 380, face: 0, body: 'glb/vuahung', q: 1, fixed: true },
      { id: 'mynuong13', name: 'Mỵ Nương', x: PCSAN.x + 420, z: PCSAN.z - 300, face: -0.4, body: 'glb/mynuong', q: 1 },
      { id: 'lactuongde', name: 'Lạc Tướng Giữ Đê', x: DEGAC.x - 120, z: DEGAC.z - 160, face: 0.2, body: 'glb/lactuong', q: 1 },
      { id: 'baxomde', name: 'Bà Xóm Đê', x: XOMDE.x - 150, z: XOMDE.z + 260, face: 0.4, body: 'glb/bacu', q: 1 },
      { id: 'giaphudong', name: 'Già Làng Phù Đổng', x: PD.x - 200, z: PD.z + 360, face: 0.2, body: 'glb/cugia', q: 1 },
      { id: 'mephudong', name: 'Bà Mẹ Phù Đổng', x: PD.x + 520, z: PD.z + 420, face: -0.3, body: 'glb/lacnu', q: 1 },
      { id: 'thorenpd', name: 'Thợ Rèn Phù Đổng', x: PDREN.x - 60, z: PDREN.z + 300, face: 0.1, body: 'glb/thoren', q: 1 },
      { id: 'sontinh13', name: 'Sơn Tinh', x: TVCUNG.x, z: TVCUNG.z + 380, face: 0, body: 'glb/sontinh', q: 1, fixed: true },
      { id: 'dobac', name: 'Đò Sang Tản Viên', x: BENBAC.x + 120, z: BENBAC.z - 60, face: 0.8, body: 'glb/onglai', q: 1,
        travel: { map: 'datvl', entry: 'bennam', ask: 'Qua sông sang bờ Tản Viên?', sub: 'Đò độc mộc cắt ngang dòng nước đỏ phù sa.', yes: 'Qua sông', lines: [['Đò Sang Tản Viên', 'Nước xiết lắm, ngồi vững vào.']] } },
      { id: 'donam', name: 'Đò Về Bạch Hạc', x: BENNAM.x + 160, z: BENNAM.z + 40, face: -0.8, body: 'glb/onglai', q: 1,
        travel: { map: 'datvl', entry: 'benbac', ask: 'Theo đò về bến Bạch Hạc?', sub: 'Đò xuôi theo dòng về bờ bắc.', yes: 'Về bờ bắc', lines: [['Đò Về Bạch Hạc', 'Người về Phong Châu thì lên đò.']] } }
    ];
    WD.npcs.push(
      { id: 'giongbe', name: 'Cậu Bé Phù Đổng', x: GIONGP.be.x, z: GIONGP.be.z, face: -0.3, body: 'glb/mucdong_a', q: 1, fixed: true },
      { id: 'giong', name: 'Gióng', x: gSpot().x, z: gSpot().z, face: 0.2, body: 'glb/thanhgiong', q: 1, fixed: true },
      { id: 'lacnhi', name: 'Lạc Nhi', x: HTBEN.x + 260, z: HTBEN.z + 260, face: -0.6, body: 'glb/lacnhi1', q: 1, fixed: true });
    WD.folk = [
      { body: 'glb/lacnu', x: PC.x - 600, z: PC.z + 700, face: 0.4, wander: true }, { body: 'glb/lactuong', x: PCCONG.x + 260, z: PCCONG.z + 120, face: -0.2 },
      { body: 'glb/lactuong', x: PCSAN.x - 700, z: PCSAN.z - 200, face: 0.5 }, { body: 'glb/nongphu', x: PC.x + 900, z: PC.z + 400, face: -0.3, wander: true },
      { body: 'glb/laonong', x: PC.x - 1100, z: PC.z + 300, face: 0.2 }, { body: 'glb/hoctro', x: PCSAN.x + 200, z: PCSAN.z + 520, face: -0.1, wander: true },
      { body: 'glb/nongphu', x: XOMDE.x + 500, z: XOMDE.z + 200, face: 0.3, wander: true }, { body: 'glb/lacnu', x: XOMDE.x - 600, z: XOMDE.z + 100, face: 0.2 },
      { body: 'glb/laonong', x: 20500, z: 21400, face: 0.1, wander: true }, { body: 'glb/nongphu', x: 26500, z: 21900, face: -0.2, wander: true },
      { body: 'glb/lacnu', x: PD.x + 300, z: PD.z + 800, face: -0.2, wander: true }, { body: 'glb/nongphu', x: PD.x - 800, z: PD.z + 500, face: 0.4 },
      { body: 'glb/onglai', x: BACHHAC.x - 300, z: BACHHAC.z - 100, face: 0.6 }, { body: 'glb/gainon', x: HTBEN.x + 400, z: HTBEN.z + 300, face: -0.4, wander: true }
    ];
    WD.objs = [
      { id: 'mocnuoc', name: 'Mốc Nước Trên Đê', x: MOC[1].x, z: MOC[1].z + 40, h: 120 },
      { id: 'dedao', name: 'Khúc Đê Bị Đào', x: DEHV.x, z: DEHV.z + 80, h: 90 },
      { id: 'tregnga', name: 'Khóm Tre Đằng Ngà', x: TREG.x, z: TREG.z + 220, h: 200 },
      { id: 'trauxd', name: 'Đàn Trâu Ven Sông', x: TRAU0.x, z: TRAU0.z + 120, h: 150 }, { id: 'sotdat', name: 'Sọt Đất Đắp Đê', x: SOTDAT.x, z: SOTDAT.z + 80, h: 100 },
      { id: 'dahoc', name: 'Đá Hộc Chân Núi', x: DAHOC.x, z: DAHOC.z + 60, h: 120 }, { id: 'tretv', name: 'Bụi Tre Tản Viên', x: TRETV.x, z: TRETV.z + 80, h: 160 },
      { id: 'comca', name: 'Nồi Cơm Cà Của Làng', x: COMCA.x, z: COMCA.z + 60, h: 110 }, { id: 'lorenpd', name: 'Lò Rèn Phù Đổng', x: LORENO.x, z: LORENO.z, h: 180 },
      { id: 'tretrs', name: 'Tre Đằng Ngà Ven Trận', x: TRETS.x, z: TRETS.z + 80, h: 180 }, { id: 'aongua', name: 'Dấu Chân Ngựa Sắt', x: AONGUA.x, z: AONGUA.z + 60, h: 90 },
      { id: 'tronght', name: 'Trống Đồng Bên Hồ', x: HTBEN.x, z: HTBEN.z + 60, h: 150 }
    ];
    for (const n of WD.npcs.concat(WD.objs, WD.folk)) { if (!WD.blocked(n.x, n.z)) continue;
      for (let t = 1; t < 60; t++) { const a = t * 2.4, d = 30 + t * 18, x = n.x + Math.cos(a) * d, z = n.z + Math.abs(Math.sin(a)) * d; if (!WD.blocked(x, z) && PLAY(x, z) && !inWater(x, z, 40)) { n.x = x; n.z = z; break; } } }
    const qAt = (id, st) => { const s = S(), i = qIdx(id); return !!(s && s.q && i >= 0 && s.q.i === i && (!st || s.q.st === st)); };
    const circ = (P, r) => (x, z) => hyp(x - P.x, (z - P.z) * 1.2) < r && !inWater(x, z, 40) && roadD(x, z) > 30;
    const BS = { x: 26800, z: northBank(26800, 120) - 520 }, RT = { x: RUNGTB.x + 1400, z: RUNGTB.z + 1600 }, CTV = { x: TV.x + 2600, z: TV.z - 2200 };
    WD.regions = [
      { id: 'devl', name: 'Khúc Đê Bị Đào', test: (x, z) => hyp(x - DEHV.x, (z - DEHV.z + 400) * 1.2) < 1200 && !inWater(x, z, 40), circle: [DEHV.x, DEHV.z - 420, 700], count: 8, mobs: [['hvphade', 6], ['hvphuthuyvl', 2]], lv: [101, 102], active: () => qAt('q209', 'go') },
      { id: 'baisongvl', name: 'Bãi Sông Cái', test: circ(BS, 1200), circle: [BS.x, BS.z, 800], count: 9, mobs: [['thuongluongvl', 5], ['cuadavl', 4]], lv: [100, 101] },
      { id: 'rungtb', name: 'Rừng Đồi Tây Bắc', test: circ(RT, 1300), circle: [RT.x, RT.z, 900], count: 9, mobs: [['soirungvl', 6], ['heorungvl', 3]], lv: [99, 100] },
      { id: 'chantv', name: 'Chân Núi Tản Viên', test: circ(CTV, 1200), circle: [CTV.x, CTV.z, 800], count: 8, mobs: [['hoxamvl', 3], ['soirungvl', 5]], lv: [101, 102] }
    ];
    { const alive = id => HK.game && HK.game.mobs && HK.game.mobs.some(m => m.alive && m.id === id);
      WD.regions.push(
        { id: 'debien', name: 'Đê Sông Cái', test: (x, z) => hyp(x - DBN.x, (z - DBN.z) * 1.2) < 1200 && !inWater(x, z, 40), circle: [DBN.x, DBN.z, 760], count: 9, mobs: [['thuybinhvl', 6], ['thuongluongvl', 3]], lv: [102, 103], active: () => qAt('q214', 'go') },
        { id: 'dedao2', name: 'Khúc Đê Bị Đào', test: (x, z) => hyp(x - DEHV.x, (z - DEHV.z + 400) * 1.2) < 1200 && !inWater(x, z, 40), circle: [DEHV.x, DEHV.z - 420, 300], count: 1, mobs: [['hvthuysuvl', 1]], lv: [104, 104], active: () => qAt('q215', 'go') },
        { id: 'songtv', name: 'Bãi Sông Bờ Nam', test: circ(TTB, 900), circle: [TTB.x, TTB.z, 280], count: 1, mobs: [['thuytinhboss', 1]], lv: [106, 106], active: () => qAt('q220', 'go') },
        { id: 'songtvbinh', name: 'Bãi Sông Bờ Nam', test: circ(TTB, 1100), circle: [TTB.x, TTB.z, 700], count: 4, mobs: [['thuybinhtt', 1]], lv: [105, 105], active: () => qAt('q220', 'go') && alive('thuytinhboss') && H2.phase === 2 },
        { id: 'trauson', name: 'Trâu Sơn', test: circ(TSF, 1200), circle: [TSF.x, TSF.z, 820], count: 13, mobs: [['giacvl', 10], ['giaccungvl', 3]], lv: [106, 107], active: () => curQi() <= qIdx('q230') },
        { id: 'dongve', name: 'Đồn Đồng Vệ', test: (x, z) => hyp(x - DONGVE.x, (z - DONGVE.z) * 1.2) < 800 && !inWater(x, z, 40), circle: [DONGVE.x, DONGVE.z, 300], count: 3, mobs: [['hvthulinh', 1], ['tuonggiacvl', 2]], lv: [108, 108], active: () => qAt('q230', 'go') }); }
    HK.NPC_TALK = HK.NPC_TALK || {};
    Object.assign(HK.NPC_TALK, {
      giongbe: [['Cậu Bé Phù Đổng', '…']], giong: [['Gióng', 'Giặc còn trên đất này, ta chưa cởi giáp.']], lacnhi: [['Lạc Nhi', 'Hihi, mặt hồ lặng như gương ấy.']],
      trauxd: [['', 'Đàn trâu đứng sát mép nước, kêu nghé ọ.']], sotdat: [['', 'Những sọt tre đầy đất thịt, sẵn để đắp đê.']], dahoc: [['', 'Đá hộc chân núi, mỗi tảng nặng mấy người khiêng.']],
      tretv: [['', 'Tre Tản Viên thân thẳng, chắc như gỗ.']], comca: [['', 'Nồi cơm, rổ cà của cả làng góp lại.']], lorenpd: [['', 'Lò rèn đỏ rực, bễ thổi phì phò.']],
      tretrs: [['', 'Khóm tre ven trận, thân to bằng bắp chân.']], aongua: [['', 'Vết chân ngựa sắt in sâu xuống đất.']], tronght: [['', 'Chiếc trống đồng cổ đặt bên bờ hồ.']],
      laidobh: [['Ông Lái Đò Bạch Hạc', 'Ba con sông gặp nhau ở đây, nước chẳng bao giờ ngủ.']],
      lachau: [['Lạc Hầu', 'Mười lăm bộ của Văn Lang đều hướng về Phong Châu.']],
      vuahung13: [['Vua Hùng', 'Giữ được đê là giữ được lúa, giữ được dân.']],
      mynuong13: [['Mỵ Nương', 'Mỗi mùa nước lên, ta lại nhớ ngày phụ vương kén rể.']],
      lactuongde: [['Lạc Tướng Giữ Đê', 'Đê vỡ một chỗ là ngập cả trăm làng.']],
      baxomde: [['Bà Xóm Đê', 'Lúa sắp trổ đòng rồi, nước đừng lên sớm.']],
      giaphudong: [['Già Làng Phù Đổng', 'Thằng bé nhà bà góa đã ba tuổi mà chưa nói một câu.']],
      mephudong: [['Bà Mẹ Phù Đổng', 'Con tôi cứ nằm yên, đặt đâu nằm đấy.']],
      thorenpd: [['Thợ Rèn Phù Đổng', 'Đồng đỏ thì ta rèn được, còn sắt… phải lửa lớn lắm.']],
      sontinh13: [['Sơn Tinh', 'Nước lên một thước, núi ta cao một trượng.']],
      mocnuoc: [['', 'Cọc tre khắc vạch, ghi mức nước những mùa lũ trước.']],
      dedao: [['', 'Chân đê bị khoét sâu, đất ướt sũng.']],
      tregnga: [['', 'Khóm tre thân vàng óng như ngà.']]
    });

    WD.spawn = SPAWN;
    // bản 280: bờ nam (Tản Viên) không nối đường bộ với bờ bắc — WD.seal chỉ giữ vùng nối với điểm xuất hiện nên lấp kín cả bờ nam,
    // qua đò thì bị kéo ngược về bờ bắc ("không sang được bờ kia"). Giữ thêm vùng nối với bến đò bờ nam.
    { const seal0 = WD.seal; WD.seal = function (sx, sz) { WD.seal = seal0; const sp0 = WD.spawn, G0 = WD.grid.slice(); seal0.call(WD, BENNAM.x + 40, BENNAM.z + 300); const GN = WD.grid; WD.spawn = sp0; WD.grid = G0;
      seal0.call(WD, sx, sz); const G = WD.grid; for (let k = 0; k < G.length; k++) if (G[k] === 1 && GN[k] !== 1) G[k] = 0; }; }
    WD.entries = { bachhac: { x: SPAWN.x, z: SPAWN.z }, benbac: { x: BENBAC.x - 140, z: BENBAC.z - 260 }, bennam: { x: BENNAM.x + 40, z: BENNAM.z + 300 }, phongchau: { x: PCCONG.x, z: PCCONG.z + 320 }, phudong: { x: PD.x, z: PD.z + 900 } };
    MQ = { t: 0 };
    WD.dbg = Object.assign(WD.dbg || {}, { datvl: true, inWater, waterD, riverD, htD, PLAY, roadD, deD, deZ, ITEMS, P0: { SPAWN, BACHHAC, PC, PCSAN, PCCONG, XOMDE, DEGAC, DEHV, MOC, PD, PDREN, TREG, TS, SS, TV, TVCUNG, BENBAC, BENNAM, HT, HTBEN } });
    WD.mini = miniMap(ITEMS);
    // ---- đàn trâu: bản 280 — mẫu 3D trâu Võ Lâm 2 bị chê xấu → dùng ảnh trâu nước nhiều khung (assets/buffalo.webp, như Cổ Loa, Mê Linh): ven sông trước q212, trên gò sau q212 ----
    const herd = []; { const at = passed('q212') ? GOTRAU : TRAU0, FW = 221, FH = 217, NF = 25, IV = 100, base = HK.VL.T('buffalo.webp');
      for (const [dx, dz, fl, k] of [[-240, -60, 1, 1.45], [170, -130, -1, 1.35], [10, 150, 1, 1.5], [330, 110, -1, 1.3]]) {
        const tex = base.clone(); tex.needsUpdate = true; tex.magFilter = THREE.LinearFilter;
        const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, alphaTest: 0.3 })); sp.center.set(0.4977, 1 - 0.6544);
        sp.scale.set(FW * k * fl, FH * k, 1); const x = at.x + dx, z = at.z + dz; sp.position.set(x, WD.height ? WD.height(x, z) : 0, z); scene.add(sp);
        const b = { sp, tex, t: Math.random() * 3000, f: -1, update(dt) {
          b.t += dt || 16; const img = base.image; if (!img || !img.width) return; const f = Math.floor(b.t / IV) % NF; if (f === b.f) return; b.f = f;
          const cols = Math.max(1, Math.floor(img.width / FW)); if (tex.image !== img) { tex.image = img; tex.needsUpdate = true; }
          tex.repeat.set(FW / img.width, FH / img.height); tex.offset.set((f % cols) * FW / img.width, 1 - (Math.floor(f / cols) + 1) * FH / img.height); } };
        herd.push(b);
      } }
    MAPST = { t: 0, ITEMS, herd, smoke: [[PC.x - 1000, PC.z + 480], [PDREN.x - 280, PDREN.z + 180], [XOMDE.x - 300, XOMDE.z + 300], ...PC_H.slice(0, 4).map(h => [h.x + 60, h.z - 40]), ...PD_H.slice(0, 3).map(h => [h.x + 60, h.z - 40])] };
  }

  function miniMap(ITEMS) {
    const S = 420, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), k = S / W, img = g.createImageData(S, S);
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
      const x = (i + 0.5) / k, z = (j + 0.5) / k, p = (j * S + i) * 4; let r = 92, gg = 126, b = 64;
      if (hyp(x - RUNGTB.x, z - RUNGTB.z) < RUNGTB.r || hyp(x - RUNGSS.x, z - RUNGSS.z) < RUNGSS.r || hyp(x - RUNGTV.x, z - RUNGTV.z) < RUNGTV.r || z < 6500) { r = 60; gg = 96; b = 50; }
      if (z > 18500 && z < 24000 && x > 12800 && x < 31000) { r = 104; gg = 142; b = 70; }
      if (deD(x, z) < 160) { r = 176; gg = 146; b = 96; }
      if (roadD(x, z) < 70) { r = 182; gg = 156; b = 108; }
      if (!PLAY(x, z)) { r = 70; gg = 88; b = 66; }
      if (waterD(x, z) < 0) { if (htD(x, z) < 0) { r = 70; gg = 118; b = 120; } else { r = 150; gg = 104; b = 72; } }
      if (z < 3000 || hyp(x - TV.x, z - TV.z - 2400) < 2600) { r = 110; gg = 112; b = 100; }
      img.data[p] = r; img.data[p + 1] = gg; img.data[p + 2] = b; img.data[p + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    g.fillStyle = 'rgba(150,72,40,.95)';
    for (const it of ITEMS) if (it.e.k === 'build' && it.e.fp) { const Pf = HK.SP.foot(it.key, it.x, it.z, it.s, it.flip, 0.8); g.beginPath(); Pf.forEach(([x, z], i) => i ? g.lineTo(x * k, z * k) : g.moveTo(x * k, z * k)); g.closePath(); g.fill(); }
    g.fillStyle = '#d9a441'; for (const Pp of [BACHHAC, PCSAN, XOMDE, PD, TS, TVCUNG]) { g.beginPath(); g.arc(Pp.x * k, Pp.z * k, 4, 0, TAU); g.fill(); }
    return c;
  }

  function update(dt) {
    U.uT.value = HK.now; if (KIT.U) KIT.U.uT.value = HK.now; KIT.billsUpdate(dt); HK.SP.update();
    const G = HK.game;
    if (MAPST && G && G.started) {
      MAPST.t -= dt;
      if (MAPST.t < 0 && G.hero) { MAPST.t = 260; const h = G.hero;
        for (const [x, z] of MAPST.smoke) if (Math.abs(x - h.x) < 3200 && Math.abs(z - h.z) < 3200 && Math.random() < 0.55)
          HK.fx.embers(x + HK.rnd(-10, 10), 70, z, { n: 1, r0: 10, size: 46, up0: 0.05, up1: 0.12, life: 3600, color: 0xcfc8bc, color2: 0x5a564e, force: true }); }
      arrivalCheck(dt);
      if (MAPST.herd) for (const a of MAPST.herd) a.update(dt, true);
      h2Tick(dt);
      if (MQ && (MQ.t -= dt) < 0) { MQ.t = 1200; const api = HK.SQ && HK.SQ.api, WD = HK.world;
        if (api && api.spawnMob && WD.regions) for (const r of WD.regions) { if (!r.active) continue; if (!r.active()) { r._done = false; continue; }
          if (G.mobs.some(m => m.alive && m.region === r)) r._done = true; else if (!r._done) { r._done = true; for (let i = 0; i < r.count; i++) api.spawnMob(r); } } }
    }
  }

  HK.MAPS = HK.MAPS || {};
  HK.MAPS.datvl = { id: 'datvl', name: 'Đất Văn Lang', chapter: 'Chương 13', sub: 'Trở về Văn Lang · Nước dâng, Gióng ra trận', welcome: 'Đất Văn Lang', music: 'hongbang',
    W, H, height: () => 0, build, get tex() { return KIT ? KIT.TEX.slice() : []; },
    mobs: [], preload: ['glb/onglai', 'glb/vuahung', 'glb/thaisu', 'glb/lactuong', 'glb/daituong', 'glb/hoctro', 'glb/sontinh', 'glb/mucdong_a', 'glb/thanhgiong'], reviveText: 'Trọng thương! Người lái đò đưa bạn về bến Bạch Hạc…', update };
  HK.MAPLV = Object.assign(HK.MAPLV || {}, { datvl: 80 });
  HK.VL13 = { W, H, SPAWN, BACHHAC, PC, PCSAN, PCCONG, XOMDE, DEGAC, DEHV, MOC, PD, PDREN, TREG, TS, SS, TV, TVCUNG, BENBAC, BENNAM, HT, HTBEN, RIV, LO, ROADS, riverD, htD, waterD, inWater, PLAY, roadD, deD, deZ, northBank, southBank };

  // ---- vào Đất Văn Lang lần đầu (đang ở việc q206): ông lái đò gọi người chơi dậy ----
  const ARR = { done: false, t: 0 };
  function arrivalCheck(dt) {
    const G = HK.game; if (ARR.done || !G || !G.started || !G.dbg) return;
    const S = G.dbg.save(), q = S && S.q ? HK.QUESTS[S.q.i] : null; if (!q || q.id !== 'q206' || S.q.st !== 'new') { ARR.done = true; return; }
    if ((ARR.t += dt || 16) < 1600 || (HK.hud && HK.hud.dlgOpen) || (HK.CINE && HK.CINE.on)) return;
    ARR.done = true;
    try { if (G.hero && G.hero.model) { G.hero.model.play('die', false); if (G.hero.model.cur) G.hero.model.cur.hold = true; setTimeout(() => { try { G.hero.model.play('idle', true); } catch (e) {} }, 2200); } } catch (e) {}
    setTimeout(() => { try { G.dbg.interact('laidobh'); } catch (e) { console.warn(e); } }, 2600);
  }

  // =====================================================================
  //  NỘI DUNG: cầu nối sau q205 và Hồi 1 · Trở về (q206 → q210)
  // =====================================================================
  HK.MOBDEF = Object.assign(HK.MOBDEF || {}, {
    hvphade: { name: 'Hắc Vân Phá Đê', model: 'mob/ng_thichkhach@4a3a30', sc: 64, hp: 5.2, atk: 3.9, reach: 150, speed: 0.12, rad: 40, aggro: 480, lazy: true },
    hvphuthuyvl: { name: 'Hắc Vân Gọi Nước', model: 'mob/ng_phuthuy@2a3a5a', sc: 64, hp: 4.6, atk: 4.1, reach: 420, speed: 0.1, rad: 40, aggro: 520, lazy: true,
      skill: { name: 'Nước Đen', r: 220, warn: 1000, cd: 7000, k: 2.2, kind: 'water', color: 0x60a0d0, color2: 0x10202a } },
    thuongluongvl: { name: 'Thuồng Luồng Sông Cái', model: 'mob/tran@8a6a50', sc: 61, hp: 4.8, atk: 3.6, reach: 150, speed: 0.11, rad: 48, aggro: 440, lazy: true },
    cuadavl: { name: 'Cua Đá Phù Sa', model: 'mob/bocap@a09078', sc: 69, hp: 4.6, atk: 3.5, reach: 140, speed: 0.11, rad: 40, aggro: 420, lazy: true },
    soirungvl: { name: 'Sói Rừng Văn Lang', model: 'mob/q004@6e6a5e', sc: 64, hp: 4.4, atk: 3.5, reach: 140, speed: 0.13, rad: 40, aggro: 460, lazy: true },
    heorungvl: { name: 'Heo Rừng Nanh Cong', model: 'mob/lonrung@5a4434', sc: 72, hp: 5.4, atk: 3.6, reach: 140, speed: 0.12, rad: 44, aggro: 420, lazy: true },
    hoxamvl: { name: 'Hổ Xám Tản Viên', model: 'mob/q008@9a9488', sc: 82, hp: 6.0, atk: 4.0, reach: 160, speed: 0.13, rad: 50, aggro: 500, lazy: true }
  });
  const PD_ = 'Già Làng Phù Đổng';
  const Q13A = [
    { id: 'q206', map: 'datvl', name: 'Bến Bạch Hạc', from: 'laidobh', to: 'laidobh', type: 'talk',
      goal: 'Nói chuyện với ông lái đò ở bến Bạch Hạc',
      intro: [['Ông Lái Đò Bạch Hạc', 'Tỉnh rồi à? Sáng nay ta thấy người nằm trên bãi, tay ôm chồng giấy trắng.'],
        [ME, 'Đây là đâu?'],
        ['Ông Lái Đò Bạch Hạc', 'Bến Bạch Hạc, chỗ ba con sông gặp nhau. Đi lên kia là kinh đô Phong Châu của vua Hùng.'],
        [ME, 'Văn Lang… Ta về nhà thật rồi.']],
      done: [['', 'Mười trang Thiên Thư trong túi đã trắng hết chữ. Phong ấn ba yêu đã xong.'],
        ['Ông Lái Đò Bạch Hạc', 'Năm nay nước sông đỏ ngầu, lên sớm quá. Người lên kinh đô hỏi các quan xem.']],
      banner: ['Chương 13: Trở về Văn Lang', 'Nước dâng · Gióng ra trận'],
      reward: { exp: 240000, silver: 8000 } },
    { id: 'q207', map: 'datvl', name: 'Kinh đô Phong Châu', from: 'laidobh', to: 'lachau', type: 'talk',
      goal: 'Theo đường đất lên phía bắc, gặp Lạc Hầu ở cổng nam kinh đô Phong Châu',
      intro: [['Ông Lái Đò Bạch Hạc', 'Cứ theo đường đất mà lên. Lạc Hầu hay đứng ở cổng nam đón người các bộ.']],
      done: [['Lạc Hầu', 'Người từ làng Văn Lang? Mấy mùa trước có người cùng Già Làng đuổi Hắc Vân Hội đi.'],
        ['Lạc Hầu', 'Là người thật sao! Vua đang cần người như thế.'],
        SV('Theo sử cũ, nước Văn Lang đóng đô ở Phong Châu, vùng ngã ba sông Bạch Hạc (Việt Trì, Phú Thọ ngày nay). Giúp vua Hùng có các Lạc hầu, Lạc tướng.')],
      reward: { exp: 260000, silver: 8600 } },
    { id: 'q208', map: 'datvl', name: 'Yết kiến Vua Hùng', from: 'lachau', to: 'vuahung13', type: 'talk',
      goal: 'Vào sân trống đồng giữa kinh đô, yết kiến Vua Hùng',
      intro: [['Lạc Hầu', 'Vua đang ở sân trống đồng. Đi thẳng vào là thấy.']],
      done: [['Vua Hùng', 'Ta nhận ra người. Người đã giữ làng Văn Lang năm ấy.'],
        ['Vua Hùng', 'Nay hai họa cùng tới: Thủy Tinh lại dâng nước đòi Mỵ Nương, phương bắc có tin giặc kéo đến.'],
        [ME, 'Thần xin giúp một tay.'],
        ['Vua Hùng', 'Trước hết là con đê. Lạc Tướng giữ đê vừa báo có kẻ lạ đào đê ban đêm.']],
      reward: { exp: 280000, silver: 9200 } },
    { id: 'q209', map: 'datvl', name: 'Kẻ phá đê', from: 'vuahung13', to: 'lactuongde', type: 'kill', mob: 'hvphade', n: 6, region: 'devl',
      goal: 'Ra khúc đê phía đông Xóm Đê, dẹp sáu tên Hắc Vân Phá Đê, rồi gặp Lạc Tướng Giữ Đê ở điếm canh',
      intro: [['Vua Hùng', 'Đê ở phía nam kinh đô, men theo bờ sông Cái mà đi về phía đông.']],
      done: [['Lạc Tướng Giữ Đê', 'Chúng mang thuổng đồng, khoét ngầm chân đê… Lại là Hắc Vân Hội.'],
        ['Lạc Tướng Giữ Đê', 'Chúng muốn Thủy Tinh vào được tận kinh đô.']],
      reward: { exp: 340000, silver: 11000 } },
    { id: 'q210', map: 'datvl', name: 'Mốc nước trên đê', from: 'lactuongde', to: 'mocnuoc', type: 'touch', glow: 'mocnuoc',
      act: { kind: 'search', n: 3, label: 'Xem mốc nước', icon: 'search', dur: 2400 },
      goal: 'Đi dọc đê về phía đông, xem kỹ cọc mốc nước khắc vạch',
      intro: [['Lạc Tướng Giữ Đê', 'Phía đông có cọc mốc nước. Người xem giúp ta nước đã lên tới đâu.']],
      done: [['', 'Nước đã ngập quá vạch cao nhất. Dưới lòng sông, có tiếng sóng gầm như ai đang gọi.'],
        [ME, 'Thủy Tinh sắp tới rồi.'],
        SV('Người Việt đắp đê ven sông Hồng từ rất sớm. Sử chép năm 1108, triều Lý cho đắp đê Cơ Xá, đoạn đê lớn ven kinh thành Thăng Long.')],
      banner: ['Hồi 1 hoàn thành · Trở về', 'Hồi 2 · Nước dâng sẽ mở ở bản cập nhật tới'],
      after: ['Chương 13 · còn tiếp', 'Hồi 2 sẽ mở ở bản sau. Hãy đi khắp Đất Văn Lang: Phong Châu, đê sông Cái, Hồ Tây, làng Phù Đổng, Tản Viên…'],
      reward: { exp: 380000, silver: 12000 } }
  ];
  { const L = HK.QUESTS; if (L && !L.some(q => q.id === 'q206')) { const i = L.findIndex(q => q.id === 'q205'); if (i >= 0) L.splice(i + 1, 0, ...Q13A); else L.push(...Q13A);
    const q205 = L.find(q => q.id === 'q205'); if (q205) { q205.banner = ['Chương 12 hoàn thành · Cõi Lĩnh Nam', 'Nhận Trang Thiên Thư X · Đủ mười trang. Đã tới lúc về thời của người']; delete q205.after; } } }
  if (HK.ACT && HK.ACT.DEF) HK.ACT.DEF.q210 = Q13A[4].act;

  // ---- sau q205: rời Cõi Lĩnh Nam, về Đất Văn Lang ----
  let TRAV = false, BLACK = null, ASKED = false;
  function blackout(on) {
    if (on && !BLACK) { BLACK = document.createElement('div'); BLACK.style.cssText = 'position:fixed;inset:0;z-index:19;background:#f6f2e8;opacity:0;transition:opacity 1.2s;pointer-events:none'; document.body.appendChild(BLACK); requestAnimationFrame(() => { if (BLACK) BLACK.style.opacity = '1'; }); }
    else if (!on && BLACK) { const b = BLACK; BLACK = null; b.style.opacity = '0'; setTimeout(() => b.remove(), 1300); }
  }
  setInterval(() => {
    try {
      const G = HK.game; if (!G || !G.started || !G.dbg) return;
      const S = G.dbg.save(); if (!S || !S.q) return; const q = HK.QUESTS[S.q.i]; if (!q) return;
      if (S.map === 'linhnam' && q.id === 'q206' && !TRAV && !(HK.CINE && HK.CINE.on) && !(HK.hud && (HK.hud.dlgOpen || HK.hud.askOpen))) {
        if (HK.travelGate && HK.travelGate('datvl', 'bachhac') === false) return;
        TRAV = true; blackout(true); setTimeout(() => { try { G.dbg.travel('datvl', 'bachhac'); } catch (e) { console.warn(e); } setTimeout(() => { if (TRAV) { TRAV = false; blackout(false); } }, 4000); }, 2400);
      }
      // việc của Chương 13 mà đang đứng ở bản đồ khác (không phải Cõi Lĩnh Nam): hỏi một lần có về Đất Văn Lang không
      else if (q.map === 'datvl' && S.map !== 'datvl' && S.map !== 'linhnam' && !ASKED && !['vuotai', 'truongthi', 'dongdoai'].includes(S.map) && HK.hud && HK.hud.ask && !HK.hud.dlgOpen && !HK.hud.askOpen && !(HK.CINE && HK.CINE.on)) {
        ASKED = true; HK.hud.ask('Về Đất Văn Lang?', 'Việc tiếp theo của Chương 13 ở Đất Văn Lang. Mảnh trống đồng đưa bạn về bến Bạch Hạc.', 'Lên đường', 'Để sau', ok => { if (ok && (!HK.travelGate || HK.travelGate('datvl', 'bachhac') !== false)) G.dbg.travel('datvl', 'bachhac'); });
      }
    } catch (e) { console.warn('datvl: theo dõi', e); }
  }, 700);

  // ---- Sổ Sử Việt, khoa thi ----
  if (HK.SUVIET && HK.SUVIET.add) HK.SUVIET.add([
    { id: 'vl13_bachhac', ch: 14, q: 'q207', img: 'ben_song', title: 'Ngã ba Bạch Hạc, kinh đô Phong Châu', era: 'Thời Hùng Vương',
      story: ['Ngã ba Bạch Hạc là nơi sông Lô, sông Đà đổ vào sông Hồng, ở vùng Việt Trì (Phú Thọ) ngày nay.',
        'Theo sử cũ, vua Hùng đóng đô ở Phong Châu, gần ngã ba sông này. Nước Văn Lang chia làm mười lăm bộ.',
        'Giúp vua có Lạc hầu (quan văn) và Lạc tướng (quan võ). Con trai vua gọi là Quan lang, con gái gọi là Mỵ nương.'],
      fact: 'Đền Hùng trên núi Nghĩa Lĩnh (Phú Thọ) là nơi thờ các vua Hùng. Giỗ Tổ Hùng Vương ngày 10 tháng 3 âm lịch.', place: 'Khu di tích Đền Hùng, Bảo tàng Hùng Vương (Việt Trì, Phú Thọ).' },
    { id: 'vl13_de', ch: 14, q: 'q210', img: 'dong_que', title: 'Đê sông Hồng', era: 'Từ xưa tới nay',
      story: ['Sông Hồng mang nhiều phù sa nên nước có màu đỏ nâu. Mùa mưa, nước sông lên rất nhanh.',
        'Để giữ ruộng lúa và làng xóm, người Việt đắp đê dọc hai bờ sông từ rất sớm. Truyện Sơn Tinh, Thủy Tinh là cách ông cha giải thích lũ lụt hằng năm.',
        'Sử chép năm 1108, triều Lý cho đắp đê Cơ Xá ở Thăng Long. Các triều sau đặt quan coi đê, huy động dân đắp và giữ đê.'],
      fact: 'Hệ thống đê sông Hồng ngày nay dài hàng nghìn cây số, là một trong những công trình đê điều lớn của thế giới.', place: 'Đê sông Hồng đoạn qua Hà Nội; Đền Và (Sơn Tây) thờ Tản Viên Sơn Thánh.' }
  ]);
  { const BANK = [
      ['vl13_bachhac', 1, 'Ngã ba Bạch Hạc là nơi các sông nào gặp nhau?', 'Sông Lô, sông Đà và sông Hồng', 'Sông Cầu và sông Thương', 'Sông Mã và sông Chu', 'Sông Đáy và sông Hoàng Long'],
      ['vl13_bachhac', 1, 'Vua Hùng đóng đô ở đâu?', 'Phong Châu', 'Cổ Loa', 'Hoa Lư', 'Mê Linh'],
      ['vl13_bachhac', 2, 'Theo sử cũ, nước Văn Lang chia làm bao nhiêu bộ?', 'Mười lăm bộ', 'Mười hai bộ', 'Chín bộ', 'Hai mươi bộ'],
      ['vl13_bachhac', 2, 'Thời Văn Lang, quan võ giúp vua Hùng gọi là gì?', 'Lạc tướng', 'Lạc hầu', 'Quan lang', 'Bồ chính'],
      ['vl13_de', 1, 'Vì sao nước sông Hồng có màu đỏ nâu?', 'Vì sông mang nhiều phù sa', 'Vì có nhiều cá đỏ', 'Vì đáy sông là đá đỏ', 'Vì trời chiều phản chiếu'],
      ['vl13_de', 2, 'Theo sử chép, năm 1108 triều Lý đắp đoạn đê nào ở Thăng Long?', 'Đê Cơ Xá', 'Đê Yên Phụ', 'Đê La Thành', 'Đê Hữu Hồng']
    ];
    const add = () => { try { if (HK.THI && Array.isArray(HK.THI.bank) && !HK.THI.bank.some(r => r[0] === 'vl13_bachhac')) HK.THI.bank.push(...BANK); } catch (e) { console.warn('datvl: ngân hàng đề', e); } };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', add); else setTimeout(add, 0); }

  // =====================================================================
  //  HỒI 2 · NƯỚC DÂNG (q211 → q220): Sơn Tinh – Thủy Tinh
  //  HỒI 3 · GIÓNG RA TRẬN (q221 → q231): Phù Đổng → Trâu Sơn → Sóc Sơn (thước phim duy nhất của chương: q231 "Gióng về trời")
  //  HỒI KẾT (q232 → q235): Hồ Tây, Lạc Nhi hiện về; hội mừng ở Phong Châu
  // =====================================================================
  HK.MOBDEF = Object.assign(HK.MOBDEF || {}, {
    thuybinhvl: { name: 'Thủy Binh Thủy Tinh', model: 'mob/nguquai@7090a0', sc: 67, hp: 5.4, atk: 3.9, reach: 150, speed: 0.12, rad: 40, aggro: 480, lazy: true },
    thuybinhtt: { name: 'Thủy Binh Hộ Giá', model: 'mob/nguquai@6080b8', sc: 69, hp: 6.0, atk: 4.0, reach: 150, speed: 0.12, rad: 40, aggro: 560, respawn: 16000, lazy: true },
    hvthuysuvl: { name: 'Hắc Vân Thủy Sư', model: 'mob/ng_thuysu@2a3050', sc: 74, hp: 18, atk: 4.3, reach: 380, speed: 0.11, rad: 46, elite: true, aggro: 560, respawn: 30000, lazy: true,
      skill: { name: 'Gọi Nước Lên', r: 300, warn: 1100, cd: 5200, k: 2.8, kind: 'water', color: 0x60a0d0, color2: 0x10202a } },
    thuytinhboss: { name: 'Thủy Tinh', outfit: 'lackiem', skin: 'thuytinh', sex: 'M', sc: 80,   // bản 364: mẫu Tripo chủ dự án gửi gắn xương người chơi (assets/outfit/thuytinh.*), đánh bằng động tác phái Lạc Kiếm
      hp: 78, atk: 4.4, reach: 260, speed: 0.1, rad: 80, elite: true, boss: true, aggro: 760, respawn: 60000, lazy: true,
      skill: { name: 'Hô Mưa Gọi Gió', r: 480, warn: 1300, cd: 5000, k: 3.6, kind: 'water', color: 0x70c8ff, color2: 0x0a2a3a } },
    giacvl: { name: 'Lính Giặc', model: 'mob/giacthuong', sc: 63, hp: 5.8, atk: 4.1, reach: 160, speed: 0.12, rad: 40, aggro: 500, lazy: true },
    giaccungvl: { name: 'Cung Thủ Giặc', model: 'mob/giaccung', sc: 67, hp: 5.0, atk: 4.2, reach: 460, speed: 0.11, rad: 40, aggro: 560, lazy: true },
    tuonggiacvl: { name: 'Tướng Giặc', model: 'mob/ng_dodoc@4a3a28', sc: 84, hp: 16, atk: 4.6, reach: 190, speed: 0.11, rad: 50, elite: true, aggro: 560, respawn: 30000, lazy: true },
    hvthulinh: { name: 'Hắc Vân Thủ Lĩnh', model: 'mob/ng_hvtk@2a2030', sc: 96, hp: 70, atk: 4.8, reach: 220, speed: 0.11, rad: 60, elite: true, boss: true, aggro: 760, respawn: 60000, lazy: true,
      skill: { name: 'Hắc Vân Che Trời', r: 460, warn: 1300, cd: 5200, k: 3.6, kind: 'arcane', color: 0xb090ff, color2: 0x1a0a30 } }
  });
  const ST = 'Sơn Tinh', MN = 'Mỵ Nương', LTD = 'Lạc Tướng Giữ Đê', VH = 'Vua Hùng', GI = 'Gióng', LN = 'Lạc Nhi';
  const Q13B = [
    { id: 'q211', map: 'datvl', name: 'Lũ về', from: 'lactuongde', to: 'baxomde', type: 'talk',
      goal: 'Về Xóm Đê, giúp Bà Xóm Đê dời người và trâu bò',
      intro: [[LTD, 'Nước lên một đêm bằng ba ngày. Xóm Đê ở thấp nhất, người tới đó trước giúp ta.']],
      done: [['Bà Xóm Đê', 'Người đến đúng lúc! Trâu ngoài bãi chưa ai lùa về.']],
      banner: ['Hồi 2 · Nước dâng', 'Sơn Tinh – Thủy Tinh'],
      reward: { exp: 300000, silver: 9800 } },
    { id: 'q212', map: 'datvl', name: 'Dời trâu lên gò', from: 'baxomde', to: 'trauxd', type: 'touch', glow: 'trauxd',
      act: { kind: 'wave', n: 3, label: 'Lùa trâu', icon: 'hand', dur: 2400 },
      goal: 'Ra bãi ven sông, lùa đàn trâu lên gò cao phía tây xóm',
      intro: [['Bà Xóm Đê', 'Con trâu là đầu cơ nghiệp. Mất trâu thì mùa sau lấy gì cày.']],
      done: [['', 'Đàn trâu lũ lượt lên gò. Sau lưng, nước đã liếm tới chân đê.']],
      reward: { exp: 300000, silver: 9800 } },
    { id: 'q213', map: 'datvl', name: 'Đắp lại khúc đê', from: 'trauxd', to: 'sotdat', type: 'touch', glow: 'sotdat',
      act: { kind: 'strike', n: 4, label: 'Đắp đất', icon: 'sack', dur: 2400 },
      goal: 'Tới khúc đê bị đào ngầm, khiêng sọt đất đắp lại chân đê',
      intro: [['', 'Khúc đê bị Hắc Vân khoét ngầm đang rỉ nước. Phải đắp ngay.']],
      done: [['', 'Chân đê đã kín. Nước đập vào thân đê ầm ầm mà không qua được.']],
      reward: { exp: 310000, silver: 10000 } },
    { id: 'q214', map: 'datvl', name: 'Thủy binh theo nước', from: 'sotdat', to: 'lactuongde', type: 'kill', mob: 'thuybinhvl', n: 6, region: 'debien',
      goal: 'Dẹp sáu Thủy Binh Thủy Tinh đang leo lên đê phía tây, rồi báo Lạc Tướng Giữ Đê',
      intro: [['', 'Trên mặt nước đỏ ngầu, bóng thủy binh cá, ba ba lố nhố leo lên đê.']],
      done: [[LTD, 'Thủy binh lên tận đây! Thủy Tinh không chỉ dâng nước mà còn đánh thẳng vào đê.']],
      reward: { exp: 330000, silver: 10600 } },
    { id: 'q215', map: 'datvl', name: 'Kẻ gọi nước', from: 'lactuongde', to: 'lactuongde', type: 'kill', mob: 'hvthuysuvl', n: 1, region: 'dedao2',
      goal: 'Trở lại khúc đê bị đào, hạ tên Hắc Vân Thủy Sư đang làm phép gọi nước',
      intro: [[LTD, 'Lính ta thấy một kẻ áo đen đứng trên đê đọc thần chú, nước theo tay hắn mà lên.']],
      done: [[LTD, 'Hắn xúi Thủy Tinh rằng Sơn Tinh cướp vợ, nay đã đến lúc đòi lại.'], [LTD, 'Phải báo Mỵ Nương. Nàng đang về thăm vua cha ở kinh đô.']],
      reward: { exp: 360000, silver: 11600 } },
    { id: 'q216', map: 'datvl', name: 'Mỵ Nương ở kinh đô', from: 'lactuongde', to: 'mynuong13', type: 'talk',
      goal: 'Về sân trống đồng Phong Châu gặp Mỵ Nương',
      intro: [[LTD, 'Đường về kinh đô theo lối đất phía bắc đê.']],
      done: [[MN, 'Thủy Tinh vẫn chưa quên ngày kén rể. Năm nào hắn cũng dâng nước, năm nay có kẻ xúi thêm.'],
        SV('Truyện Sơn Tinh, Thủy Tinh: vua Hùng kén rể cho Mỵ Nương, Sơn Tinh đem sính lễ đến trước, rước được Mỵ Nương về núi. Thủy Tinh đến sau, nổi giận dâng nước đánh Sơn Tinh.')],
      reward: { exp: 320000, silver: 10400 } },
    { id: 'q217', map: 'datvl', name: 'Sang Tản Viên', from: 'mynuong13', to: 'sontinh13', type: 'talk',
      goal: 'Theo đò ở bến Bạch Hạc sang bờ nam, lên chân núi Tản Viên gặp Sơn Tinh',
      intro: [[MN, 'Người sang núi báo chồng ta. Ta sẽ theo sau.']],
      done: [[ST, 'Ta biết rồi. Nước lên một thước, núi ta cao một trượng.'], [ST, 'Nhưng muốn chặn nước cho dân dưới đồng, ta cần thêm tay người.']],
      reward: { exp: 330000, silver: 10800 } },
    { id: 'q218', map: 'datvl', name: 'Bốc đồi dời núi', from: 'sontinh13', to: 'dahoc', type: 'touch', glow: 'dahoc',
      act: { kind: 'strike', n: 4, label: 'Khiêng đá', icon: 'stone', dur: 2600 },
      goal: 'Khiêng đá hộc chân núi đắp thành tường chặn nước',
      intro: [[ST, 'Đá chân núi này là xương của núi. Đắp thành tường thì nước không vượt được.']],
      done: [['', 'Tường đá dựng lên dọc chân núi. Đồi đất như tự mọc cao thêm.']],
      reward: { exp: 340000, silver: 11000 } },
    { id: 'q219', map: 'datvl', name: 'Rào tre chắn sóng', from: 'dahoc', to: 'tretv', type: 'touch', glow: 'tretv',
      act: { kind: 'chop', n: 3, label: 'Chặt tre', icon: 'axe', dur: 2400 },
      goal: 'Chặt tre Tản Viên làm rào chắn sóng trước tường đá',
      intro: [['', 'Sơn Tinh chỉ bụi tre phía tây: "Tre đan thành rào, sóng đập vào thì vỡ."']],
      done: [['', 'Rào tre dựng xong. Xa xa, mặt sông bỗng cuộn lên như sôi.'], [ST, 'Hắn tới rồi.']],
      reward: { exp: 340000, silver: 11000 } },
    { id: 'q220', map: 'datvl', name: 'Thủy Tinh dâng nước', from: 'tretv', to: 'sontinh13', type: 'kill', mob: 'thuytinhboss', n: 1, region: 'songtv',
      goal: 'Ra bãi sông bờ nam đánh lui Thủy Tinh, rồi về gặp Sơn Tinh',
      intro: [[ST, 'Sóng đánh vào đâu thì người tránh chỗ ấy. Khi hắn gọi thủy binh, diệt thủy binh trước.']],
      done: [[ST, 'Hắn rút rồi. Năm nào cũng thế, đánh mãi mỏi mệt lại rút về.'], [MN, 'Người đã giữ được đồng ruộng cho dân. Cảm ơn người.'],
        SV('Truyện Sơn Tinh, Thủy Tinh là cách ông cha giải thích lũ lụt sông Hồng hằng năm, và ý chí đắp đê trị thủy của người Việt. Tản Viên Sơn Thánh được thờ ở đền Và (Sơn Tây) và nhiều nơi quanh núi Ba Vì.')],
      banner: ['Hồi 2 hoàn thành · Nước dâng', 'Thủy Tinh rút quân · Hồi 3 · Gióng ra trận bắt đầu'],
      reward: { exp: 480000, silver: 15000 } }
  ];
  const Q13C = [
    { id: 'q221', map: 'datvl', name: 'Tin giặc phương bắc', from: 'sontinh13', to: 'vuahung13', type: 'talk',
      goal: 'Theo đò về bờ bắc, lên Phong Châu báo tin với Vua Hùng',
      intro: [[ST, 'Nước rút rồi, nhưng khói lửa phương bắc thì đang lên. Người về kinh đô xem sao.']],
      done: [[VH, 'Giặc đã tràn tới Trâu Sơn. Ta đã sai sứ giả đi khắp nơi tìm người tài.'], [VH, 'Sứ giả vừa về: ở làng Phù Đổng có chuyện lạ.']],
      banner: ['Hồi 3 · Gióng ra trận', 'Phù Đổng → Trâu Sơn → Sóc Sơn'],
      reward: { exp: 340000, silver: 11000 } },
    { id: 'q222', map: 'datvl', name: 'Sứ giả về Phù Đổng', from: 'vuahung13', to: 'giaphudong', type: 'talk',
      goal: 'Qua Hồ Tây, đi về phía đông tới làng Phù Đổng gặp Già Làng',
      intro: [[VH, 'Người theo sứ giả về Phù Đổng xem có thật không.']],
      done: [['Già Làng Phù Đổng', 'Thật! Thằng bé nhà bà góa ba tuổi chưa nói, nghe tiếng sứ giả rao thì bỗng cất tiếng.']],
      reward: { exp: 340000, silver: 11000 } },
    { id: 'q223', map: 'datvl', name: 'Tiếng nói đầu tiên', from: 'giaphudong', to: 'giongbe', type: 'talk',
      goal: 'Vào nhà Bà Mẹ Phù Đổng, gặp cậu bé',
      intro: [['Già Làng Phù Đổng', 'Người vào mà xem tận mắt.']],
      done: [['Cậu Bé Phù Đổng', 'Mẹ ra mời sứ giả vào đây.'], ['Cậu Bé Phù Đổng', 'Về tâu vua: rèn cho ta một con ngựa sắt, một cái roi sắt, một áo giáp sắt. Ta sẽ phá tan lũ giặc.']],
      reward: { exp: 350000, silver: 11200 } },
    { id: 'q224', map: 'datvl', name: 'Cơm cà nuôi Gióng', from: 'giongbe', to: 'comca', type: 'touch', glow: 'comca',
      act: { kind: 'touch', n: 5, label: 'Góp cơm cà', icon: 'sack', dur: 2200 },
      goal: 'Gom cơm, cà của dân làng Phù Đổng mang tới nhà bà mẹ',
      intro: [['Bà Mẹ Phù Đổng', 'Từ hôm ấy cháu ăn bao nhiêu cũng không no. Cả làng góp gạo nuôi cháu.']],
      done: [['', 'Cậu bé ăn hết bảy nong cơm, ba nong cà, rồi vươn vai thành một tráng sĩ cao lớn.'], [GI, 'Đa tạ dân làng. Cơm áo của làng, ta xin trả bằng trận thắng.']],
      reward: { exp: 360000, silver: 11600 } },
    { id: 'q225', map: 'datvl', name: 'Ngựa sắt, roi sắt', from: 'giong', to: 'thorenpd', type: 'talk',
      goal: 'Tới lò rèn Phù Đổng, báo Thợ Rèn rèn ngựa sắt, roi sắt, giáp sắt',
      intro: [[GI, 'Sắt vua gửi về đã tới. Người giúp thợ rèn một tay.']],
      done: [['Thợ Rèn Phù Đổng', 'Sắt nhiều thế này, phải đỏ lửa ba ngày ba đêm. Người thổi bễ giúp ta.']],
      reward: { exp: 340000, silver: 11000 } },
    { id: 'q226', map: 'datvl', name: 'Lò rèn Phù Đổng', from: 'thorenpd', to: 'lorenpd', type: 'touch', glow: 'lorenpd',
      act: { kind: 'strike', n: 4, label: 'Rèn sắt', icon: 'fire', dur: 2600 },
      goal: 'Thổi bễ, nung sắt, quai búa rèn ngựa sắt, roi sắt, áo giáp sắt',
      intro: [['Thợ Rèn Phù Đổng', 'Búa xuống đều tay. Sắt đỏ thì đập, sắt sẫm thì nung lại.']],
      done: [['', 'Ngựa sắt đứng sừng sững, mắt đỏ như than. Roi sắt nặng trĩu, áo giáp sáng loáng.']],
      reward: { exp: 360000, silver: 11600, item: 'Roi Sắt Phù Đổng' } },
    { id: 'q227', map: 'datvl', name: 'Tráng sĩ lên ngựa', from: 'lorenpd', to: 'giong', type: 'talk',
      goal: 'Mang giáp sắt, roi sắt tới cho Gióng',
      intro: [['Thợ Rèn Phù Đổng', 'Mang tới cho tráng sĩ. Ngựa đã thắng yên.']],
      done: [[GI, 'Tốt lắm!'], ['', 'Gióng mặc giáp, cầm roi, nhảy lên lưng ngựa. Ngựa sắt hí vang, phun ra lửa.'], [GI, 'Theo ta ra Trâu Sơn!']],
      reward: { exp: 360000, silver: 11600 } },
    { id: 'q228', map: 'datvl', name: 'Trận Trâu Sơn', from: 'giong', to: 'giong', type: 'kill', mob: 'giacvl', n: 10, region: 'trauson',
      goal: 'Đi về phía bắc tới Trâu Sơn, cùng Gióng phá mười lính giặc trước đồn',
      intro: [[GI, 'Giặc đông như kiến. Người giữ cánh trái, ta đánh thẳng vào giữa.']],
      done: [[GI, 'Roi sắt quật mạnh quá… gãy mất rồi!']],
      reward: { exp: 420000, silver: 13400 } },
    { id: 'q229', map: 'datvl', name: 'Roi gãy, nhổ tre', from: 'giong', to: 'tretrs', type: 'touch', glow: 'tretrs',
      act: { kind: 'chop', n: 3, label: 'Nhổ tre', icon: 'axe', dur: 2400 },
      goal: 'Nhổ những bụi tre ven trận đưa cho Gióng làm vũ khí',
      intro: [[GI, 'Bụi tre kia! Nhổ cả gốc đưa ta.']],
      done: [['', 'Gióng cầm cả bụi tre quật vào giặc, giặc ngã rạp như rạ.'], [GI, 'Kẻ cầm đầu trốn vào đồn Đồng Vệ. Đánh vào!']],
      reward: { exp: 380000, silver: 12000 } },
    { id: 'q230', map: 'datvl', name: 'Đồn Đồng Vệ', from: 'tretrs', to: 'giong', type: 'kill', mob: 'hvthulinh', n: 1, region: 'dongve',
      goal: 'Vào đồn Đồng Vệ, hạ Hắc Vân Thủ Lĩnh dẫn đường cho giặc',
      intro: [['', 'Trong đồn, một kẻ áo đen đứng giữa đám tướng giặc. Lại là Hắc Vân Hội.']],
      done: [[GI, 'Giặc tan rồi. Đất này yên rồi.'], [GI, 'Người theo ta tới chân núi Sóc Sơn. Ta có việc phải làm.']],
      reward: { exp: 520000, silver: 16000 } },
    { id: 'q231', map: 'datvl', name: 'Chân núi Sóc Sơn', from: 'giong', to: 'giong', type: 'talk',
      goal: 'Theo đường phía bắc Hồ Tây lên chân núi Sóc Sơn, gặp Gióng',
      intro: [[GI, 'Người đến rồi.']],
      done: [['', 'Gióng đã về trời. Dưới chân núi chỉ còn vết chân ngựa sắt.']],
      reward: { exp: 400000, silver: 12600 } }
  ];
  const Q13D = [
    { id: 'q232', map: 'datvl', name: 'Về kinh báo tin', from: 'aongua', to: 'vuahung13', type: 'talk',
      goal: 'Về Phong Châu báo tin thắng giặc với Vua Hùng',
      intro: [['', 'Vết chân ngựa sắt in sâu, nước đã đọng thành ao. Phải về báo vua.']],
      done: [[VH, 'Tráng sĩ không cần ban thưởng, cũng chẳng để lại tên.'], [VH, 'Ta phong người là Phù Đổng Thiên Vương, lập đền thờ ở quê nhà.'],
        SV('Truyện Thánh Gióng: cậu bé làng Phù Đổng ba tuổi chưa biết nói, nghe sứ giả tìm người đánh giặc thì cất tiếng, lớn nhanh như thổi, mặc giáp sắt cưỡi ngựa sắt phá giặc, rồi bay về trời ở núi Sóc. Hội Gióng ở đền Phù Đổng và đền Sóc được UNESCO ghi danh năm 2010.')],
      banner: ['Hồi 3 hoàn thành · Gióng ra trận', 'Hồi kết · Hồ Tây'],
      reward: { exp: 420000, silver: 13400 } },
    { id: 'q233', map: 'datvl', name: 'Tiếng trống dưới hồ', from: 'vuahung13', to: 'tronght', type: 'touch', glow: 'tronght',
      act: { kind: 'strike', n: 3, label: 'Đánh trống', icon: 'drum', dur: 2600 },
      goal: 'Tới bờ tây Hồ Tây, đánh chiếc trống đồng cổ bên hồ',
      intro: [[VH, 'Mấy đêm nay dân bên hồ nghe tiếng trống đồng vọng lên từ dưới nước. Người ra xem sao.']],
      done: [['', 'Tiếng trống vang ba hồi. Dưới mặt hồ có tiếng trống đáp lại, mặt nước sáng lên.']],
      reward: { exp: 380000, silver: 12000 } },
    { id: 'q234', map: 'datvl', name: 'Lạc Nhi', from: 'tronght', to: 'lacnhi', type: 'talk',
      goal: 'Gặp Lạc Nhi bên bờ Hồ Tây',
      intro: [[LN, 'Hihi, người đánh trống to quá. Lạc Nhi ở dưới hồ cũng nghe thấy!']],
      done: [[ME, 'Lạc Nhi! Ta tưởng em đã theo cha xuống biển.'],
        [LN, 'Lạc Nhi là một trong trăm người con mà. Ở đâu có trống đồng, ở đó có Lạc Nhi.'],
        [LN, 'Lạc Nhi đến lấy lại mười trang Thiên Thư. Chữ đã trắng, nghĩa là ba yêu ngủ yên rồi.'],
        [ME, 'Cầm lấy. Cảm ơn em đã dẫn đường qua bấy nhiêu đời.'],
        [LN, 'Người cũng là con Rồng cháu Tiên, là đồng bào của Lạc Nhi. Khi nào nghe tiếng trống đồng, người nhớ tới Lạc Nhi nhé!']],
      reward: { exp: 400000, silver: 12600 } },
    { id: 'q235', map: 'datvl', name: 'Hội mừng Phong Châu', from: 'lacnhi', to: 'vuahung13', type: 'talk',
      goal: 'Về sân trống đồng Phong Châu dự hội mừng',
      intro: [[LN, 'Về đi! Kinh đô mở hội đấy. Lạc Nhi đứng đây nhìn người.']],
      done: [[VH, 'Nước đã rút, giặc đã tan. Văn Lang mở hội mừng.'], [VH, 'Người đi qua bao nhiêu đời rồi trở về. Đất này mãi là nhà của người.']],
      banner: ['Chương 13 hoàn thành · Trở về Văn Lang', 'Mười trang Thiên Thư đã về với Lạc Nhi'],
      after: ['Chương 13 đã xong', 'Hành trình qua các đời đã khép một vòng. Chương sau sẽ mở ở bản cập nhật tới.'],
      reward: { exp: 600000, silver: 20000 } }
  ];
  { const L = HK.QUESTS; if (L && !L.some(q => q.id === 'q211')) { const i = L.findIndex(q => q.id === 'q210'); if (i >= 0) L.splice(i + 1, 0, ...Q13B, ...Q13C, ...Q13D); else L.push(...Q13B, ...Q13C, ...Q13D);
    const q210 = L.find(q => q.id === 'q210'); if (q210) { q210.banner = ['Hồi 1 hoàn thành · Trở về', 'Lạc Tướng Giữ Đê có việc gấp']; delete q210.after; } } }
  if (HK.ACT && HK.ACT.DEF) for (const q of Q13B.concat(Q13C, Q13D)) if (q.act) HK.ACT.DEF[q.id] = q.act;

  // ---- trùm Thủy Tinh (q220): sóng dâng dưới chân người chơi; dưới nửa máu gọi thủy binh, còn thủy binh thì không mất máu ----
  const H2 = { phase: 0, wave: null, nw: 5000, hint: 0, shield: null };
  function h2Tick(dt) {
    const G = HK.game, h = G.hero; if (!h) return;
    let boss = null; if (G.mobs) for (const m of G.mobs) if (m.alive && m.id === 'thuytinhboss') { boss = m; break; }
    const toast = t => { if (HK.hud && HK.hud.toast) HK.hud.toast(t); };
    if (!boss) { H2.phase = 0; H2.wave = null; if (H2.shield) { HK.R.scene.remove(H2.shield); H2.shield = null; } return; }
    const ph = boss.hp > boss.maxHp * 0.5 ? 1 : 2;
    if (ph !== H2.phase && boss.aggro) { H2.phase = ph;
      if (ph === 2) { toast('Thủy Tinh gọi thủy binh! Sơn Tinh dời núi chặn nước — diệt thủy binh trước!'); HK.fx.shock(boss.x, boss.z, { r: 760, color: 0x9ad8ff, color2: 0x0a2a3a, w: 0.08 }); if (HK.audio) HK.audio.play('gong'); } }
    else if (!H2.phase) H2.phase = ph;
    if (boss.aggro) {
      if (!H2.wave && (H2.nw -= dt) < 0) { H2.wave = { t: 0, x: h.x, z: h.z }; HK.fx.ring(h.x, h.z, { r: 280, dur: 1500, color: 0xcfe8ff, color2: 0x3070a0, grow: 0.12 }); }
      if (H2.wave) { const D = H2.wave; D.t += dt;
        if (D.t > 1500) { H2.wave = null; H2.nw = (ph === 2 ? 6500 : 8500) + Math.random() * 2500;
          if (HK.fx.pillar) HK.fx.pillar(D.x, D.z, { kind: 'water', r: 200, h: 900, dur: 1400, color: 0xcfe8ff, color2: 0x3070a0 }); HK.fx.shock(D.x, D.z, { r: 420, color: 0xcfe8ff, color2: 0x3070a0, w: 0.07 }); if (HK.audio) HK.audio.play('splash');
          if (hyp(h.x - D.x, h.z - D.z) < 300 && G.mobApi && G.mobApi.hurtHero) G.mobApi.hurtHero(boss, boss.atk * 2.2); } }
    }
    let adds = 0; if (ph === 2 && G.mobs) for (const m of G.mobs) if (m.alive && m.id === 'thuybinhtt' && hyp(m.x - boss.x, m.z - boss.z) < 1800) adds++;
    if (!H2.shield) { H2.shield = new THREE.Sprite(new THREE.SpriteMaterial({ map: HK.art.glow(), color: 0x70c8ff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); H2.shield.scale.set(1000, 1000, 1); HK.R.scene.add(H2.shield); }
    if (adds > 0) { if (boss._lock == null || boss.hp > boss._lock) boss._lock = boss.hp; boss.hp = Math.max(boss.hp, boss._lock); if (HK.now - H2.hint > 9000) { H2.hint = HK.now; toast('Thủy binh còn che chắn — diệt thủy binh trước!'); } }
    else boss._lock = null;
    H2.shield.position.set(boss.x, 300, boss.z); H2.shield.material.opacity = adds > 0 ? 0.3 + 0.08 * Math.sin(HK.now * 0.005) : 0;
  }

  // ---- theo dõi Đất Văn Lang: Gióng lớn lên và đổi chỗ, Mỵ Nương sang núi, Lạc Nhi hiện bên hồ; tải trước mẫu ----
  const PRE = {};
  setInterval(() => {
    try {
      const G = HK.game; if (!G || !G.started || !G.dbg) return; const S = G.dbg.save(); if (!S || S.map !== 'datvl' || !S.q) return;
      const i = S.q.i, k = qIdx, dlg = HK.hud && HK.hud.dlgOpen, cine = HK.CINE && HK.CINE.on, q = HK.QUESTS[i];
      const show = (id, on) => { const n = G.npcs.find(x => x.id === id); if (!n) return null; if (!cine && n.model && n.model.root) n.model.root.visible = on; if (n.lb) n.lb.style.display = on ? '' : 'none'; n.hidden = !on; return n; };
      show('giongbe', k('q224') < 0 || i <= k('q224'));
      const g = show('giong', k('q224') >= 0 && i > k('q224') && i <= k('q231'));
      if (g && !dlg && !cine) { const p = gSpot(); if (hyp(g.x - p.x, g.z - p.z) > 60) { g.x = p.x; g.z = p.z; } }
      show('lacnhi', k('q233') >= 0 && i > k('q233'));
      const mn = G.npcs.find(x => x.id === 'mynuong13'); if (mn && !dlg && !cine) { const p = k('q217') >= 0 && i > k('q217') ? { x: TVCUNG.x + 380, z: TVCUNG.z + 420 } : { x: PCSAN.x + 420, z: PCSAN.z - 300 }; if (hyp(mn.x - p.x, mn.z - p.z) > 60) { mn.x = p.x; mn.z = p.z; } }
      if (q && HK.GLB && HK.GLB.load) for (const [id, key] of [['q224', 'glb/thanhgiong'], ['q226', 'glb/deren'], ['q230', 'glb/thanhgiong'], ['q230', 'glb/aogiap_giong'], ['q233', 'glb/lacnhi1']]) if (q.id === id && !PRE[key]) { PRE[key] = 1; HK.GLB.load(key).catch(() => {}); }
    } catch (e) { console.warn('datvl: Hồi 2–3', e); }
  }, 700);

  // ---- THƯỚC PHIM CHƯƠNG 13 (q231): Gióng về trời ở chân núi Sóc Sơn ----
  if (HK.CINE) {
    HK.CINE.reg.q231 = () => {
      const G = HK.game, Wd = HK.world; if (!G || !G.hero || !Wd || !Wd.dbg || !Wd.dbg.datvl) return null;
      const fx = HK.fx, E = k => k * k * (3 - 2 * k), cl = (v, a, b) => Math.max(a, Math.min(b, v));
      const P0 = { x: SS.x + 1100, z: SS.z + 2700 }, P1 = { x: GIONGP.ss.x, z: GIONGP.ss.z }, TREE = { x: SS.x - 420, z: SS.z + 780 };
      const T1 = 9000, T2 = 17000, T3 = 23000, T4 = 35500;
      const st = { dead: false, g: null, glow: null, armor: null, acc: 0, sv: null };
      return {
        music: 'sutich', night: 0,
        start() {
          const gn = G.npcs.find(n => n.id === 'giong'); if (gn) { if (gn.model && gn.model.root) gn.model.root.visible = false; if (gn.lb) gn.lb.style.display = 'none'; }
          st.sv = { K: HK.cam.K, hv: G.hero.model && G.hero.model.root ? G.hero.model.root.visible : true, fn: HK.R.scene.fog.near, ff: HK.R.scene.fog.far };
          HK.cam.K = 1; if (G.hero.model && G.hero.model.root) G.hero.model.root.visible = false;
          HK.GLB.actor('glb/thanhgiong', { glb: { h: 360 } }).then(a => { if (st.dead) { a.remove && a.remove(); return; } HK.R.scene.add(a.root); a.root.position.set(P0.x, 0, P0.z); a.face(Math.atan2(P1.x - P0.x, P1.z - P0.z)); a.yaw = a.wantYaw; st.g = a; }).catch(e => console.warn(e));
          st.glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: HK.art.glow(), color: 0xffd080, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); st.glow.scale.set(1300, 1300, 1); HK.R.scene.add(st.glow);
          // áo giáp sắt treo bên gốc cây
          // bản 363: mẫu áo giáp Gióng chủ dự án gửi (glb/aogiap_giong) thay cho khối hộp
          const g = new THREE.Group(); g.position.set(TREE.x + 120, 0, TREE.z + 40); g.visible = false; HK.R.scene.add(g); st.armor = g;
          HK.GLB.actor('glb/aogiap_giong', { glb: { h: 160 } }).then(a => { if (st.dead) { a.remove && a.remove(); return; } st.armA = a; a.face(Math.atan2(P0.x - TREE.x, P0.z - TREE.z)); a.yaw = a.wantYaw; a.update && a.update(0); a.root.position.set(0, 40, 0); g.add(a.root); }).catch(e => console.warn(e));
        },
        tick(t, dt) {
          HK.R.scene.fog.near = 3500; HK.R.scene.fog.far = 16000;
          const a = st.g;
          if (a) {
            if (t < T1) { const k = E(cl(t / T1, 0, 1)); a.root.position.set(P0.x + (P1.x - P0.x) * k, 0, P0.z + (P1.z - P0.z) * k); a.update(dt, false);
              if ((st.acc += dt) > 220) { st.acc = 0; fx.embers(a.root.position.x, 20, a.root.position.z, { n: 2, r0: 40, size: 50, up0: 0.05, up1: 0.2, life: 900, color: 0xffa040, color2: 0x802010, force: true }); } }
            else if (t < T3) { a.face(Math.atan2(TREE.x - P1.x, TREE.z - P1.z)); a.update(dt, false); }
            else { const k = E(cl((t - T3) / 12500, 0, 1)); a.face(Math.PI); a.root.position.set(P1.x - 500 * k, 2800 * k, P1.z - 900 * k); a.update(dt, false);
              if ((st.acc += dt) > 120) { st.acc = 0; fx.embers(a.root.position.x, a.root.position.y + 40, a.root.position.z, { n: 3, r0: 60, size: 70, up0: -0.15, up1: 0.05, life: 1400, color: 0xffc060, color2: 0xc04010, force: true }); }
              if (k > 0.98) a.root.visible = false; }
            st.glow.position.set(a.root.position.x, a.root.position.y + 200, a.root.position.z);
          }
          st.glow.material.opacity = t > T3 && t < T4 ? 0.55 * E(cl((t - T3) / 2500, 0, 1)) * (1 - E(cl((t - T4 + 2500) / 2500, 0, 1))) : 0;
          if (st.armor) st.armor.visible = t > T2 - 600;
        },
        shots: [
          { d: 9000, from: { x: SS.x + 600, z: SS.z + 2200, y: 220, dist: 3600, pitch: 0.32, yaw: -0.2 }, to: { x: P1.x, z: P1.z, y: 170, dist: 2300, pitch: 0.24, yaw: 0.05 } },
          { d: 8000, from: { x: P1.x, z: P1.z, y: 170, dist: 980, pitch: 0.12, yaw: 0.4 }, to: { x: P1.x, z: P1.z, y: 170, dist: 760, pitch: 0.1, yaw: 0.15 } },
          { d: 6000, from: { x: TREE.x + 60, z: TREE.z, y: 160, dist: 820, pitch: 0.12, yaw: -0.3 }, to: { x: TREE.x + 60, z: TREE.z, y: 170, dist: 680, pitch: 0.1, yaw: -0.1 } },
          { d: 12500, from: { x: P1.x, z: P1.z, y: 300, dist: 1800, pitch: 0.06, yaw: 0.1 }, to: { x: P1.x - 500, z: P1.z - 900, y: 2400, dist: 3800, pitch: 0.04, yaw: 0.25 } },
          { d: 8500, from: { x: AONGUA.x, z: AONGUA.z, y: 40, dist: 900, pitch: 0.42, yaw: 0 }, to: { x: AONGUA.x, z: AONGUA.z, y: 60, dist: 1700, pitch: 0.58, yaw: 0.12 } }
        ],
        caps: [
          { at: 600, d: 7400, t: 'Núi Sóc Sơn', s: 'Giặc tan. Tráng sĩ phi ngựa sắt về chân núi Sóc Sơn.' },
          { at: 9300, d: 6800, s: 'Gióng dừng ngựa, nhìn lại đất Văn Lang yên bình.' },
          { at: 17200, d: 5400, s: 'Tráng sĩ cởi áo giáp sắt, để lại dưới gốc cây.' },
          { at: 23500, d: 6400, t: 'Phù Đổng Thiên Vương', s: 'Cả người lẫn ngựa từ từ bay lên trời.' },
          { at: 30200, d: 5000, s: 'Không cần ban thưởng, chẳng để lại tên. Chỉ còn lòng biết ơn của dân.' },
          { at: 35800, d: 7600, s: 'Vết chân ngựa thành ao. Lửa ngựa phun cháy tre thành tre đằng ngà, làng bị cháy gọi là làng Cháy.' }
        ],
        ev: [
          { at: T1, fn: () => { if (st.g) st.g.play('idle', true); } },
          { at: T2, fn: () => { fx.flash && fx.flash(TREE.x + 120, 180, TREE.z + 40, { size: 600, dur: 600 }); if (HK.audio) HK.audio.play('chime'); } },
          { at: T3, fn: () => { if (HK.audio) HK.audio.play('gong'); fx.shock(P1.x, P1.z, { r: 900, color: 0xffe2a0, color2: 0xd08a20, w: 0.07 }); fx.pillar && fx.pillar(P1.x, P1.z, { kind: 'holy', r: 160, h: 2400, dur: 6000, color: 0xffe2a0, color2: 0xd08a20 }); } },
          { at: T4, fn: () => { for (let i = 0; i < 5; i++) HK.later(() => fx.embers(AONGUA.x + HK.rnd(-200, 200), 40, AONGUA.z + HK.rnd(-120, 120), { n: 8, r0: 60, size: 60, up0: 0.05, up1: 0.3, life: 1600, color: 0xcfe8ff, color2: 0x3070a0, force: true }), i * 300); } }
        ],
        end() { st.dead = true; if (st.g && st.g.remove) st.g.remove();
          if (st.glow) { HK.R.scene.remove(st.glow); st.glow.material.dispose(); }
          if (st.armor) HK.R.scene.remove(st.armor); if (st.armA && st.armA.remove) st.armA.remove();   // mẫu glb dùng chung bộ nhớ đệm: không huỷ lưới
          if (st.sv) { HK.cam.K = st.sv.K; if (G.hero.model && G.hero.model.root) G.hero.model.root.visible = st.sv.hv; HK.R.scene.fog.near = st.sv.fn; HK.R.scene.fog.far = st.sv.ff; } }
      };
    };
    HK.CINE.NAME = Object.assign(HK.CINE.NAME || {}, { q231: 'Gióng về trời' });
    if (HK.CINE.KEEP) HK.CINE.KEEP.add('q231');
  }

  // ---- Sổ Sử Việt, khoa thi (Hồi 2, 3, kết) ----
  if (HK.SUVIET && HK.SUVIET.add) HK.SUVIET.add([
    { id: 'vl13_sontinh', ch: 14, q: 'q220', img: 'ben_song', title: 'Sơn Tinh, Thủy Tinh', era: 'Huyền sử Hùng Vương',
      story: ['Vua Hùng thứ mười tám kén rể cho Mỵ Nương. Sơn Tinh ở núi Tản Viên và Thủy Tinh ở biển cùng đến cầu hôn.',
        'Vua ra sính lễ: voi chín ngà, gà chín cựa, ngựa chín hồng mao. Sơn Tinh đem lễ đến trước, rước được Mỵ Nương.',
        'Thủy Tinh đến sau, nổi giận dâng nước đánh Sơn Tinh. Nước dâng bao nhiêu, núi cao bấy nhiêu. Thủy Tinh thua, năm nào cũng dâng nước báo thù.'],
      fact: 'Truyện phản ánh lũ lụt sông Hồng hằng năm và việc đắp đê trị thủy của cư dân đồng bằng Bắc Bộ.', place: 'Đền Và (Sơn Tây, Hà Nội), đền Thượng – núi Ba Vì.' },
    { id: 'vl13_giong', ch: 14, q: 'q232', img: 'den_trong', title: 'Phù Đổng Thiên Vương', era: 'Huyền sử Hùng Vương',
      story: ['Đời vua Hùng thứ sáu có giặc phương bắc sang xâm lược. Vua sai sứ giả đi tìm người tài.',
        'Ở làng Phù Đổng, cậu bé ba tuổi chưa biết nói bỗng cất tiếng xin đi đánh giặc, rồi lớn nhanh như thổi.',
        'Gióng mặc giáp sắt, cưỡi ngựa sắt, roi gãy thì nhổ tre quật giặc. Giặc tan, Gióng lên núi Sóc, cởi giáp, cả người lẫn ngựa bay về trời.'],
      fact: 'Hội Gióng ở đền Phù Đổng (Gia Lâm) và đền Sóc (Sóc Sơn, Hà Nội) được UNESCO ghi danh là Di sản văn hóa phi vật thể đại diện của nhân loại năm 2010.', place: 'Đền Phù Đổng (Gia Lâm), đền Sóc (Sóc Sơn), Hà Nội.' },
    { id: 'vl13_trongdong', ch: 14, q: 'q234', img: 'san_trong', title: 'Tiếng trống đồng', era: 'Văn hóa Đông Sơn',
      story: ['Trống đồng là hiện vật tiêu biểu của văn hóa Đông Sơn thời Hùng Vương – An Dương Vương.',
        'Mặt trống có hình mặt trời ở giữa, quanh là chim Lạc bay, người giã gạo, thuyền chở chiến binh, nhà sàn.',
        'Trống được đánh trong lễ hội, khi cầu mưa, khi ra trận. Tiếng trống đồng gắn với ký ức cộng đồng của người Việt.'],
      fact: 'Trống đồng Ngọc Lũ, Hoàng Hạ, Cổ Loa là những trống đồng nổi tiếng, nay được trưng bày ở Bảo tàng Lịch sử quốc gia.', place: 'Bảo tàng Lịch sử quốc gia (Hà Nội).' }
  ]);
  { const BANK = [
      ['vl13_sontinh', 1, 'Sơn Tinh ở núi nào?', 'Núi Tản Viên', 'Núi Sóc', 'Núi Nghĩa Lĩnh', 'Núi Yên Tử'],
      ['vl13_sontinh', 2, 'Sính lễ vua Hùng đòi gồm voi chín ngà, gà chín cựa và gì nữa?', 'Ngựa chín hồng mao', 'Rùa chín mai', 'Trâu chín sừng', 'Cá chín vây'],
      ['vl13_sontinh', 2, 'Truyện Sơn Tinh, Thủy Tinh phản ánh hiện tượng gì?', 'Lũ lụt sông Hồng hằng năm', 'Hạn hán', 'Động đất', 'Bão biển'],
      ['vl13_giong', 1, 'Thánh Gióng quê ở làng nào?', 'Làng Phù Đổng', 'Làng Cổ Loa', 'Làng Đường Lâm', 'Làng Bát Tràng'],
      ['vl13_giong', 2, 'Khi roi sắt gãy, Gióng dùng gì đánh giặc?', 'Nhổ tre quật giặc', 'Ném đá', 'Dùng cung tên', 'Dùng giáo đồng'],
      ['vl13_giong', 2, 'Gióng bay về trời ở núi nào?', 'Núi Sóc', 'Núi Tản Viên', 'Núi Ba Vì', 'Núi Tam Đảo'],
      ['vl13_giong', 3, 'Hội Gióng được UNESCO ghi danh năm nào?', '2010', '2003', '2012', '2016'],
      ['vl13_trongdong', 2, 'Trống đồng là hiện vật tiêu biểu của nền văn hóa nào?', 'Văn hóa Đông Sơn', 'Văn hóa Sa Huỳnh', 'Văn hóa Óc Eo', 'Văn hóa Hòa Bình']
    ];
    const add = () => { try { if (HK.THI && Array.isArray(HK.THI.bank) && !HK.THI.bank.some(r => r[0] === 'vl13_sontinh')) HK.THI.bank.push(...BANK); } catch (e) { console.warn('datvl: đề Hồi 2–kết', e); } };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', add); else setTimeout(add, 0); }
})(window.HK);
