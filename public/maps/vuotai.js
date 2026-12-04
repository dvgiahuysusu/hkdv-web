/* =====================================================================
   maps/vuotai.js — VƯỢT ẢI TRỐNG ĐỒNG (tính năng)
   Ảo cảnh do các mảnh trống đồng mở ra: sáu cửa ải nối nhau bằng hẻm núi. Vào cửa thì quái hiện, diệt hết quái
   thì kết giới ở cổng tan, cửa cuối là Chủ Ải. Năm bậc khó mở dần (qua bậc trước, đủ cấp thì mở bậc sau),
   mỗi bậc có giới hạn thời gian, ghi kỷ lục nhanh nhất, chấm 1–3 trống theo thời gian.
   Mỗi ngày 3 lượt nhận thưởng; hết lượt vẫn vào luyện tập được (không thưởng, vẫn ghi kỷ lục).
   Người mở ải: Sứ Giả Trống Đồng đứng gần chỗ hồi sinh ở mọi bản đồ (từ cấp 10).
   Dữ liệu lưu trong bản lưu nhân vật: S.va = { max: số bậc đã qua, best: {bậc: ms}, day, runs, run: lượt đang vượt, ret: chỗ quay về }.
   Dùng lại bộ dựng của Đầm Dạ Trạch (HK.DTKIT): nền đất, nước, ảnh cảnh vật chương 3–4.
   ===================================================================== */
(function (HK) {
  'use strict';
  const W = 9200, H = 9200, K = 1.4;
  const TAU = Math.PI * 2, hyp = (a, b) => Math.sqrt(a * a + b * b);
  const R = HK.seeded(5505), sr = (a, b) => a + R() * (b - a), pick = a => a[(R() * a.length) | 0];
  const DAILY = 3;

  // ======================= BẬC ẢI, CỬA ẢI =======================
  const TIERS = [
    { name: 'Sơ Ải', roman: 'I', lv: 10, mob: 11, boss: 'hvhophap', limit: 810, exp: 5000, silver: 400, gq: 1 },
    { name: 'Trung Ải', roman: 'II', lv: 18, mob: 19, boss: 'tasu', limit: 900, exp: 12000, silver: 800, gq: 2 },
    { name: 'Hiểm Ải', roman: 'III', lv: 26, mob: 27, boss: 'huusu', limit: 960, exp: 24000, silver: 1400, gq: 2 },
    { name: 'Tuyệt Ải', roman: 'IV', lv: 34, mob: 35, boss: 'thuysu', limit: 1050, exp: 40000, silver: 2200, gq: 3 },
    { name: 'Thần Ải', roman: 'V', lv: 40, mob: 42, boss: 'aichu', limit: 1140, exp: 60000, silver: 3200, gq: 3 }
  ];
  const GATES = [
    { name: 'Cửa Rừng Thiêng', theme: 'rung', mobs: [['soicoi', 2], ['gaungua', 2], ['soihoang', 2]], n: 6 },
    { name: 'Cửa Đồi Hổ', theme: 'doi', mobs: [['hocoi', 1]], n: 4, elite: 'ho' },
    { name: 'Cửa Thành Đất', theme: 'thanh', mobs: [['thichkhach', 3], ['daothu', 2]], n: 6 },
    { name: 'Cửa Đồi Sim', theme: 'sim', mobs: [['docsu', 3], ['nothu', 2]], n: 6 },
    { name: 'Cửa Đầm Lầy', theme: 'dam', mobs: [['thuytac', 3], ['matroi', 2]], n: 6 },
    { name: 'Cửa Chủ Ải', theme: 'chu', mobs: [['hvdo', 1]], n: 2 }
  ];
  HK.MOBDEF = Object.assign(HK.MOBDEF || {}, {
    aichu: { name: 'Hắc Vân Ải Chủ', outfit: 'thanthi', sex: 'M', tint: 0x3a2448, emis: 0x1a0626, sc: 76, hp: 16, atk: 2.3, reach: 160, speed: 0.1, rad: 48, elite: true, aggro: 520, respawn: 60000, trail: 0xd060ff,
      skill: { name: 'Hắc Vân Diệt Đỉnh', r: 360, warn: 1200, cd: 5600, k: 2.7, kind: 'demonfire', color: 0xc050ff, color2: 0x1a0430 } }
  });

  // ======================= BỐ CỤC (đv thiết kế) =======================
  const START = { x: 1250, z: 8050, r: 430 };
  const AR = [
    { x: 2250, z: 6600, r: 700 }, { x: 4350, z: 7150, r: 680 }, { x: 6450, z: 6300, r: 700 },
    { x: 7150, z: 4100, r: 680 }, { x: 5200, z: 2900, r: 760 }, { x: 2700, z: 2500, r: 820 }
  ];
  const CORR_W = 150;
  const CS = [[START, AR[0]], ...AR.slice(0, -1).map((a, i) => [a, AR[i + 1]])].map(([a, b]) => [a.x, a.z, b.x, b.z]);
  const segD = (x, z, s) => { const dx = s[2] - s[0], dz = s[3] - s[1], t = HK.clamp(((x - s[0]) * dx + (z - s[1]) * dz) / (dx * dx + dz * dz), 0, 1); return hyp(x - s[0] - dx * t, z - s[1] - dz * t); };
  const corrD = (x, z) => { let d = 1e9; for (const s of CS) d = Math.min(d, segD(x, z, s)); return d; };
  const arenaR = (a, ang, i) => a.r * (1 + 0.07 * Math.sin(3 * ang + i) + 0.04 * Math.sin(5 * ang + 2 * i));
  const walkD = (x, z) => {   // âm = đi được
    let d = hyp(x - START.x, z - START.z) - START.r;
    for (let i = 0; i < AR.length; i++) { const a = AR[i], dx = x - a.x, dz = z - a.z; d = Math.min(d, hyp(dx, dz) - arenaR(a, Math.atan2(dz, dx), i)); }
    return Math.min(d, corrD(x, z) - CORR_W);
  };
  const nearArena = (x, z) => { let b = 0, bd = 1e9; for (let i = 0; i < AR.length; i++) { const d = hyp(x - AR[i].x, z - AR[i].z) - AR[i].r; if (d < bd) { bd = d; b = i; } } return b; };
  const POND = { x: AR[4].x + 40, z: AR[4].z - 40, r: 300 };
  const pondD = (x, z) => { const dx = x - POND.x, dz = z - POND.z, a = Math.atan2(dz, dx); return hyp(dx, dz) - POND.r * (1 + 0.1 * Math.sin(3 * a + 0.7) + 0.06 * Math.sin(5 * a + 2.1)); };
  const inWater = (x, z, pad) => pondD(x, z) < (pad || 0);
  const WATER_Y = 2;
  // sườn quay về phía camera (đường đi nằm ở phía bắc, xa camera hơn) → 1: phải để thấp, thưa, kẻo che mất cửa ải
  const southSide = (x, z) => { const d = walkD(x, z); return HK.smooth(60, 320, d - walkD(x, z - 650)); };
  function height(x, z) {
    const d = walkD(x, z); if (d <= 50) return 0;
    const t = Math.min(1, (d - 50) / 560);
    const h = t * t * 420 * (0.72 + 0.28 * (HK.noise(x / 260, z / 260) * 0.5 + 0.5)) + Math.max(0, d - 620) * 0.14 + HK.noise(x / 700, z / 700) * 50 * t;
    return h * (1 - 0.9 * southSide(x, z));
  }
  // cổng giữa cửa i và i+1: ngay ngoài mép cửa i trên hẻm nối
  const GATE = AR.slice(0, -1).map((a, i) => { const b = AR[i + 1], L = hyp(b.x - a.x, b.z - a.z), ux = (b.x - a.x) / L, uz = (b.z - a.z) / L, d = a.r + 150;
    return { i, x: a.x + ux * d, z: a.z + uz * d, ux, uz, nx: -uz, nz: ux, half: CORR_W + 40, nextX: a.x + ux * (d + 260), nextZ: a.z + uz * (d + 260) }; });

  // ======================= DỰNG =======================
  let GFX = [], GUIDE = [], LIFE = null;
  async function build(WD) {
    const kit = HK.DTKIT; if (!kit) throw new Error('Thiếu bộ dựng (maps/datrach.js)');
    const scene0 = HK.R.scene, root = new THREE.Group(), scene = root, low = HK.R.GFX.lv === 'thap', SP = HK.SP, T0 = performance.now();
    root.scale.setScalar(K); scene0.add(root);
    const wd = { blockFn: fn => WD.blockFn((x, z) => fn(x / K, z / K)), blocked: (x, z) => WD.blocked(x * K, z * K) };
    const KX = o => Object.assign({}, o, { x: o.x * K, z: o.z * K });
    await SP.load(); SP.clear(); SP.pitch = HK.cam.pitch; WD.skipped = 0;
    if (HK.ML_ATLAS) { Object.assign(SP.man, HK.ML_ATLAS.SPR); await HK.ML_ATLAS.load(); }
    Object.assign(SP.man, kit.DT_SPR); await kit.dtAtlas();
    const V2 = HK.MAP_VL2 ? await HK.MAP_VL2.load() : null;
    if (V2 && V2.A) for (const k in HK.MAP_VL2.MAN.up) { const e = HK.MAP_VL2.MAN.up[k]; SP.man[k] = Object.assign({ k: e.k, w: e.w, h: e.h, ax: e.ax, ay: e.ay }, e.r ? { r: e.r } : {}); }
    const ASP = V2 && V2.B && HK.ASP ? HK.ASP : null; if (ASP) ASP.items = [];
    const has = k => !!SP.man[k];
    const S = HK.game && HK.game.dbg && HK.game.dbg.save ? HK.game.dbg.save() : null, run = S && S.va && S.va.run, tier = run ? HK.clamp(run.t | 0, 0, TIERS.length - 1) : 0, T = TIERS[tier];
    M.sub = 'Bậc ' + T.roman + ' · ' + T.name;

    // ---- mặt nạ nền: trong cửa ải là đất nện, ngoài là cỏ sẫm trên sườn núi; hẻm có lối mòn ----
    const MS = low ? 512 : 1024, ma = new Uint8ClampedArray(MS * MS * 4), mb = new Uint8ClampedArray(MS * MS * 4);
    const TH = { rung: [0.42, 0.2, 0.42, 0.12], doi: [0.32, 0.46, 0.48, 0.03], thanh: [0.32, 0.32, 0.6, 0.04], sim: [0.32, 0.42, 0.46, 0.06], dam: [0.38, 0.2, 0.4, 0.32], chu: [0.44, 0.3, 0.58, 0.1] };   // sẫm, úa, đất, bùn — bản 2: dịu lại cho gần nhau
    const TH_ = GATES.map(g => TH[g.theme]), th = [0, 0, 0, 0];
    for (let j = 0; j < MS; j++) for (let i = 0; i < MS; i++) {
      const x = (i + 0.5) / MS * W, z = (j + 0.5) / MS * H, p = (j * MS + i) * 4, d = walkD(x, z), n1 = HK.noise(x / 500 + 3, z / 500 - 1), n2 = HK.noise(x / 160 - 7, z / 160 + 2);
      {   // màu theo chủ đề hoà dần theo khoảng cách tới từng cửa (không đổi màu đột ngột giữa hẻm)
        let dm = 1e9; const dd = AR.map(a => { const v = Math.max(0, hyp(x - a.x, z - a.z) - a.r); dm = Math.min(dm, v); return v; });
        let ws = 0; th[0] = th[1] = th[2] = th[3] = 0;
        for (let k = 0; k < AR.length; k++) { const w = Math.exp(-(dd[k] - dm) / 420); ws += w; for (let c = 0; c < 4; c++) th[c] += TH_[k][c] * w; }
        for (let c = 0; c < 4; c++) th[c] /= ws;
      }
      const inA = HK.smooth(60, -260, d);
      let dark = HK.lerp(0.45 + 0.16 * n1, th[0], inA) + HK.smooth(0, 500, d) * 0.3, dry = HK.lerp(0.28 + 0.16 * n2, th[1], inA), dirt = th[2] * inA * (0.7 + 0.3 * n2), mud = th[3] * inA * (0.6 + 0.4 * n1);
      if (hyp(x - START.x, z - START.z) < START.r + 100) dirt = Math.max(dirt, 0.6 * HK.smooth(START.r + 100, START.r - 200, hyp(x - START.x, z - START.z)));
      const cd = corrD(x, z), lw = 84 + 12 * HK.noise(x / 300, z / 300), rs = lw - cd;
      const edge = HK.smooth(-130, -30, d) * HK.smooth(90, 10, d); dark += edge * 0.25; dirt *= 1 - edge * 0.4;   // viền sẫm ở mép chỗ đi được: nhìn ra ngay lối đi
      let wet = 0; const pd = pondD(x, z); if (pd < 260) { wet = HK.smooth(260, 0, pd) * 0.7; mud = Math.max(mud, HK.smooth(180, 0, pd) * 0.8); }
      ma[p] = HK.clamp(dark, 0, 1) * 255; ma[p + 1] = HK.clamp(dry, 0, 1) * 255; ma[p + 2] = HK.clamp(dirt, 0, 1) * 255; ma[p + 3] = HK.clamp((rs + 40) / 120, 0, 1) * 255;
      mb[p] = HK.clamp(mud, 0, 1) * 255; mb[p + 1] = wet * 255; mb[p + 2] = HK.clamp((120 - pd * K) / 480, 0, 1) * 255; mb[p + 3] = 0;
    }
    HK.blurMask(ma, MS, W, [0, 1, 2], 110); HK.blurMask(mb, MS, W, [0, 1], 70);   // bản 391: mảng nền loang dần
    const maskA = new THREE.DataTexture(ma, MS, MS, THREE.RGBAFormat), maskB = new THREE.DataTexture(mb, MS, MS, THREE.RGBAFormat);
    for (const t of [maskA, maskB]) { t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; }
    const gpl = new THREE.PlaneGeometry(W, H); gpl.rotateX(-Math.PI / 2); gpl.translate(W / 2, 0, H / 2);
    const ground = new THREE.Mesh(gpl, kit.groundMaterial(maskA, maskB, { k: W * K / 512 })); ground.renderOrder = -2; scene.add(ground); WD.ground = ground;
    const far = new THREE.Mesh(new THREE.PlaneGeometry(40000, 40000).rotateX(-Math.PI / 2).translate(W / 2, -6, H / 2), new THREE.MeshLambertMaterial({ color: 0x3f5a30, depthWrite: false }));
    far.renderOrder = -3; scene.add(far);
    {   // sườn núi bao quanh các cửa ải
      const g = new THREE.PlaneGeometry(W + 6000, H + 6000, 190, 190); g.rotateX(-Math.PI / 2); g.translate(W / 2, 0, H / 2);
      const p = g.attributes.position, uv = g.attributes.uv, hs = new Float32Array(p.count);
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), h = height(x, z); hs[i] = h; p.setY(i, h); uv.setXY(i, x * K / 512, z * K / 512); }
      { const idx = g.index.array, keep = []; for (let t = 0; t < idx.length; t += 3) if (Math.max(hs[idx[t]], hs[idx[t + 1]], hs[idx[t + 2]]) > 3) keep.push(idx[t], idx[t + 1], idx[t + 2]); g.setIndex(keep); }
      g.computeVertexNormals();
      const n = g.attributes.normal, col = new Float32Array(p.count * 3);
      for (let i = 0; i < p.count; i++) { const y = p.getY(i), rock = Math.min(1, Math.max(0, (1 - n.getY(i)) * 3.2 + (y - 260) / 380)); col[i * 3] = 1 - rock * 0.26; col[i * 3 + 1] = 1 - rock * 0.4; col[i * 3 + 2] = 1 - rock * 0.3; }
      g.setAttribute('color', new THREE.BufferAttribute(col, 3));
      const mat = new THREE.MeshLambertMaterial({ map: kit.tile(kit.TEX[2]), vertexColors: true });
      mat.onBeforeCompile = sh => { sh.uniforms.tG = { value: kit.tile(kit.TEX[0]) }; sh.fragmentShader = 'uniform sampler2D tG;\n' + kit.NOISE_GLSL + '\n' + sh.fragmentShader.replace('#include <map_fragment>', 'vec4 cK = mapTexelToLinear(hkT(map, vUv)); vec4 cG = mapTexelToLinear(hkT(tG, vUv * 1.1)); diffuseColor *= mix(cK, cG, smoothstep(0.3, 0.7, hkV(vUv * 0.5)) * 0.6);'); };
      mat.customProgramCacheKey = () => 'vlhill6';
      scene.add(HK.hillFade(new THREE.Mesh(g, mat)));
    }
    // ao giữa Cửa Đầm Lầy
    const wm = kit.waterMat(maskB); wm.uniforms.uWS.value = 1 / (W * K); HK.on('night', k => wm.uniforms.uNight.value = k);
    { const g2 = new THREE.CircleGeometry(POND.r * 1.2 + kit.WATER_PAD + 40, 56); g2.rotateX(-Math.PI / 2); g2.translate(POND.x, WATER_Y, POND.z); const m = new THREE.Mesh(g2, wm); m.renderOrder = -1.2; scene.add(m); }
    wd.blockFn((x, z) => walkD(x, z) > -20 || inWater(x, z, -25) || x < 200 || z < 200 || x > W - 200 || z > H - 200);

    // ======================= CẢNH VẬT =======================
    const ADJK = { build: 1.25, prop: 1, tree: 0.93, bamboo: 0.93, bush: 0.85, grass: 0.72, flat: 1 };
    const adj = k => ({ cho_co: 1.35, den_tranh: 1, rao_coc: 1 }[k] || ADJK[(SP.man[k] || {}).k] || 1);
    let nItems = 0;
    const A = (k, x, z, o) => { if (!has(k)) return null; o = o || {}; const o2 = Object.assign({ block: false }, o, { s: (o.s || 1) * adj(k) * K }); if (o.y) o2.y = o.y * K; const it = SP.add(k, x * K, z * K, o2); if (it) nItems++; return it; };
    const okIn = (x, z, rd) => walkD(x, z) < -(rd || 80) && !inWater(x, z, 70);
    const offPath = (x, z, pad) => corrD(x, z) > CORR_W + (pad == null ? 180 : pad);   // xa đường đi (hẻm + đường thẳng nối cửa vào – cửa ra)
    const TB = {   // viền cửa ải theo chủ đề: [cây viền sát, cây to phía sau, đồ trong cửa]
      rung: [['tre5', 'tre2', 'tre1', 'tre3', 'xanh2', 'hoe'], ['xanh1', 'xanh2', 'bang', 'tre5'], ['co1', 'co2', 'bui2', 'bui3', 'sw_duongxi', 'goc_cay']],
      doi: [['ml_da1', 'ml_da3', 'ml_vach1', 'ml_vach3', 'ml_da2', 'caynho'], ['caynho', 'ml_du', 'hoe'], ['ml_covang', 'ml_da4', 'ml_da5', 'co3', 'ml_da6']],
      thanh: [['rao_coc'], ['bang', 'hoe', 'xanh2'], ['gia_vk', 'hinh_nom', 'coc_go', 'ml_hopten', 'ml_bao1']],
      sim: [['ml_hoatim', 'ml_sim', 'ml_da4', 'caynho', 'ml_da5', 'bui4'], ['caynho', 'ml_du', 'sw_cay4'], ['ml_sim', 'ml_hoatim', 'ml_covang', 'co2']],
      dam: [['dt_sam1', 'dt_sam2', 'ml_dam', 'lieu', 'dt_caykho1', 'dt_sam3'], ['ml_dam', 'dt_sam2', 'lieu'], ['dt_lauy0', 'dt_lauy2', 'dt_laux0', 'dt_laux1', 'dt_gockho']],
      chu: [['ml_tuongda', 'ml_da1', 'ml_dachong', 'totem1', 'ml_da3'], ['xanh3', 'ml_dam', 'xanh1'], ['ml_da4', 'ml_da5', 'ml_da2']]
    };
    const LOW = { rung: ['bui1', 'bui2', 'bui3', 'bui4', 'co1', 'co3', 'sw_duongxi'], doi: ['ml_da4', 'ml_da5', 'ml_da6', 'ml_da2', 'ml_covang'], thanh: ['rao_coc'], sim: ['ml_sim', 'ml_hoatim', 'bui4', 'ml_da4'],
      dam: ['dt_lauy0', 'dt_lauy2', 'dt_laux0', 'dt_laux1', 'dt_lauv1'], chu: ['ml_da4', 'ml_da5', 'ml_da2', 'reu_dan'] };
    const openings = (i, x, z) => CS.some(s => segD(x, z, s) < CORR_W + 110 && (hyp(s[0] - AR[i].x, s[1] - AR[i].z) < 5 || hyp(s[2] - AR[i].x, s[3] - AR[i].z) < 5));
    for (let i = 0; i < AR.length; i++) {
      const a = AR[i], th = GATES[i].theme, [edge, back, inner] = TB[th];
      const step = th === 'thanh' ? 0.085 : 0.13;
      for (let ang = sr(0, 0.2); ang < TAU; ang += sr(step * 0.85, step * 1.15)) {
        const rr = arenaR(a, ang, i), x = a.x + Math.cos(ang) * (rr + (th === 'thanh' ? 25 : sr(30, 110))), z = a.z + Math.sin(ang) * (rr + (th === 'thanh' ? 25 : sr(30, 110)));
        if (openings(i, x, z)) continue;
        const south = southSide(x, z) > 0.45, k = pick(south ? LOW[th] : edge); A(k, x, z, { s: th === 'thanh' ? 1.05 : sr(0.75, 0.95), flip: R() < 0.5 });
        if (th === 'thanh' && R() < 0.22) A('den_tranh', x - Math.cos(ang) * 60, z - Math.sin(ang) * 60, { flip: Math.cos(ang) > 0 });
        if (!south && R() < 0.35) { const r2 = rr + sr(240, 520), x2 = a.x + Math.cos(ang) * r2, z2 = a.z + Math.sin(ang) * r2; if (walkD(x2, z2) > 140 && southSide(x2, z2) < 0.3) A(pick(back), x2, z2, { s: sr(0.8, 1.0), flip: R() < 0.5 }); }
      }
      for (let t = 0, n = 0; t < 80 && n < 7; t++) { const ang = sr(0, TAU), d = Math.sqrt(R()) * a.r * 0.85, x = a.x + Math.cos(ang) * d, z = a.z + Math.sin(ang) * d; if (!okIn(x, z, 120) || hyp(x - a.x, z - a.z) < 200 || !offPath(x, z, 40)) continue; A(pick(inner), x, z, { s: sr(0.8, 1.05), flip: R() < 0.5 }); n++; }
      if (th === 'thanh') {   // cờ và tường gạch hai bên phía bắc, dời khỏi miệng hẻm (trước đây một mảng tường nằm giữa lối sang Đồi Sim)
        const spot = (ang0, rad, pad) => { for (let k2 = 0; k2 < 30; k2++) { const ang = ang0 + (k2 % 2 ? 1 : -1) * Math.ceil(k2 / 2) * 0.1, x = a.x + Math.cos(ang) * rad, z = a.z + Math.sin(ang) * rad; if (offPath(x, z, pad)) return [x, z]; } return null; };
        const put = (k, ang0, rad, pad, o) => { const p = spot(ang0, rad, pad); if (p) A(k, p[0], p[1], o); };
        put('cho_co', -1.99, 640, 120, { s: 0.9 }); put('cho_co', -1.15, 640, 120, { s: 0.9, flip: true });
        put('tuong_gach_1', -2.03, 960, 300, { s: 0.8 }); put('tuong_gach_3', -1.12, 960, 300, { s: 0.8, flip: true });
      }
      if (th === 'dam') { for (let k2 = 0; k2 < 38; k2++) { const ang = sr(0, TAU), rr = POND.r + sr(-70, 40), x = POND.x + Math.cos(ang) * rr, z = POND.z + Math.sin(ang) * rr; A(pick(['lau1', 'lau2', 'lau_nuoc', 'dt_lauv0', 'dt_lauv1', 'dt_lauv3', 'ml_lau3']), x, z, { s: sr(0.8, 1.1), flip: R() < 0.5 }); }
        for (let k2 = 0; k2 < 9; k2++) { const ang = sr(0, TAU), rr = Math.sqrt(R()) * (POND.r - 90); A(pick(['sen', 'dt_sen1', 'dt_sen3', 'sung']), POND.x + Math.cos(ang) * rr, POND.z + Math.sin(ang) * rr, { s: sr(0.9, 1.15), flip: R() < 0.5, y: 2 }); } }
      if (th === 'chu') { A('san_ds_lon', a.x, a.z + 40, { s: 0.7 }); A('trong_dong', a.x, a.z - a.r + 240, { s: 1.15, block: true }); A('ml_dalon', a.x - 120, a.z - a.r - 280, { s: 0.6 });
        for (const ang of [0.5, 1.4, 2.3, 3.6, 4.6, 5.6]) A('den_da', a.x + Math.cos(ang) * (a.r - 130), a.z + Math.sin(ang) * (a.r - 130), { flip: Math.cos(ang) > 0, block: true }); }
    }
    // hai bên hẻm: cây, đá theo chủ đề cửa gần nhất
    for (const s of CS) { const L = hyp(s[2] - s[0], s[3] - s[1]), ux = (s[2] - s[0]) / L, uz = (s[3] - s[1]) / L, nx = -uz, nz = ux;
      for (let t = 80; t < L - 80; t += sr(105, 155)) for (const sd of [-1, 1]) { const off = CORR_W + sr(25, 75), x = s[0] + ux * t + nx * off * sd, z = s[1] + uz * t + nz * off * sd; if (walkD(x, z) < 15) continue; const th = GATES[nearArena(x, z)].theme, low = southSide(x, z) > 0.45; A(pick(low ? LOW[th] : th === 'thanh' ? TB.rung[0] : TB[th][0]), x, z, { s: sr(0.7, 0.9), flip: R() < 0.5 }); } }
    // bản 2: rừng dày phủ kín khoảng trống ngoài lối đi và bãi đánh (lưới rải lệch). Sườn quay về camera: sát mép chỉ bụi thấp,
    // xa hơn mới cây vừa rồi cây to, để không che cửa ải; cây to che nhân vật thì tự mờ (sprites.js)
    const TALL = { rung: ['xanh1', 'xanh2', 'xanh3', 'bang', 'hoe', 'tre5', 'tre2'], doi: ['caynho', 'ml_du', 'hoe', 'xanh2', 'bang'], thanh: ['bang', 'hoe', 'xanh2', 'xanh1', 'tre5', 'tre2'],
      sim: ['caynho', 'ml_du', 'sw_cay4', 'xanh2', 'hoe'], dam: ['lieu', 'dt_sam2', 'ml_dam', 'dt_sam1', 'xanh3'], chu: ['xanh3', 'ml_dam', 'xanh1', 'dt_sam2', 'bang'] };
    const MID = { rung: ['tre1', 'tre3', 'bui2', 'bui3', 'sw_duongxi', 'caynho'], doi: ['ml_da1', 'ml_da3', 'caynho', 'bui4', 'ml_covang'], thanh: ['tre1', 'tre3', 'bui2', 'bui3', 'caynho'],
      sim: ['ml_sim', 'ml_hoatim', 'bui4', 'caynho'], dam: ['dt_sam3', 'dt_caykho1', 'lieu', 'dt_lauv1'], chu: ['ml_da1', 'ml_dachong', 'ml_da3', 'bui3'] };
    for (const o of [TALL, MID]) for (const k in o) { const l = o[k].filter(has); o[k] = l.length ? l : TB[k][1].filter(has).concat(['bui2']); }
    { const gs = low ? 215 : 150;
      for (let gz = 260; gz < H - 260; gz += gs) for (let gx = 260; gx < W - 260; gx += gs) {
        const x = gx + sr(-0.45, 0.45) * gs, z = gz + sr(-0.45, 0.45) * gs, d = walkD(x, z);
        if (d < 70 || inWater(x, z, 140) || (d > 2000 && R() < 0.55)) continue;
        const th = GATES[nearArena(x, z)].theme, south = southSide(x, z) > 0.35;
        const k = south ? (d < 260 ? pick(th === 'thanh' ? ['bui1', 'bui2', 'bui3', 'co1'] : LOW[th]) : d < 560 ? pick(MID[th]) : pick(TALL[th])) : (d < 150 ? pick(MID[th]) : pick(TALL[th]));
        A(k, x, z, { s: sr(0.78, 1.05), flip: R() < 0.5 });
      } }
    // chỗ xuất phát: đèn đá, cờ, lát đá
    A('lat_da', START.x, START.z, { s: 1.0 }); A('cho_co', START.x - 260, START.z - 220, { s: 0.9 }); A('cho_co', START.x + 300, START.z + 150, { s: 0.9, flip: true });   // bản 2: dời khỏi đường ra hẻm
    A('den_da', START.x - 330, START.z + 60, { block: true }); A('den_da', START.x + 330, START.z + 40, { flip: true, block: true });
    for (let ang = 0; ang < TAU; ang += 0.32) { const x = START.x + Math.cos(ang) * (START.r + 60), z = START.z + Math.sin(ang) * (START.r + 60); if (corrD(x, z) < CORR_W + 100) continue; A(pick(southSide(x, z) > 0.45 ? LOW.rung : ['tre5', 'tre2', 'xanh2']), x, z, { s: sr(0.75, 0.9) }); }
    // cột đá hai bên mỗi cổng
    for (const g of GATE) for (const sd of [-1, 1]) A('tru_bieu', g.x + g.nx * (g.half + 30) * sd, g.z + g.nz * (g.half + 30) * sd, { flip: sd > 0 });
    const FL = { rung: ['co1', 'co3', 'bui1', 'sw_duongxi'], doi: ['ml_covang', 'co3', 'ml_da6'], thanh: ['co1', 'co3', 'bui2'], sim: ['ml_hoatim', 'ml_sim', 'ml_covang'], dam: ['dt_lauy0', 'dt_lauy2', 'co1'], chu: ['co3', 'ml_da5', 'ml_covang'] };
    // bản 2: bỏ các mảng nền dán (dc_*) — chúng lệch tông với nền đất, thành vệt sẫm / vệt đất loang lổ
    // cỏ hoa thấp lác đác ven bãi (không chắn lối, không che quái)
    for (let t = 0, n = 0; t < 5000 && n < (low ? 70 : 140); t++) { const x = sr(300, W - 300), z = sr(300, H - 300), d = walkD(x, z); if (d > -25 || d < -170 || inWater(x, z, 60) || !offPath(x, z, -40)) continue; const th = GATES[nearArena(x, z)].theme; A(pick(FL[th]), x, z, { s: sr(0.6, 0.8), flip: R() < 0.5 }); n++; }
    // ảnh động
    if (ASP) {
      const F = (k, x, z, o) => { o = Object.assign({ flip: R() < 0.5 }, o || {}); o.s = (o.s || 1) * K; return ASP.add(k, x * K, z * K, o); };
      for (let k2 = 0; k2 < 5; k2++) F('a_suong', AR[5].x + sr(-500, 500), AR[5].z + sr(-400, 400), { s: sr(1.6, 2.2), y: 40, op: 0.45, drift: 100 });
      for (let k2 = 0; k2 < 3; k2++) F('a_suong', POND.x + sr(-300, 300), POND.z + sr(-300, 300), { s: 1.8, y: 30, op: 0.4, drift: 80 });
      for (const [x, z] of [[AR[2].x - 300, AR[2].z + 250], [AR[2].x + 320, AR[2].z - 200]]) F('a_lua', x, z, { s: 1.2 });
      for (let k2 = 0; k2 < 6; k2++) F('a_buom', AR[3].x + sr(-400, 400), AR[3].z + sr(-400, 400), { s: 0.9, y: 60, drift: 70 });
      for (let k2 = 0; k2 < 5; k2++) F(R() < 0.5 ? 'a_la0' : 'a_la1', AR[0].x + sr(-450, 450), AR[0].z + sr(-450, 450), { s: 1, y: 100 });
      // bản 2: thêm sức sống — bướm, lá rơi dọc hẻm, khói bếp lửa, sóng lăn tăn và cá ở ao, cờ bay ở chỗ xuất phát và Cửa Thành Đất
      for (let k2 = 0; k2 < 6; k2++) F('a_buom', AR[1].x + sr(-420, 420), AR[1].z + sr(-420, 420), { s: 0.9, y: 60, drift: 70 });
      for (let k2 = 0; k2 < 5; k2++) F('a_buom', AR[3].x + sr(-400, 400), AR[3].z + sr(-400, 400), { s: 0.8, y: 50, drift: 60 });
      for (let k2 = 0; k2 < 4; k2++) F('a_buom', AR[0].x + sr(-400, 400), AR[0].z + sr(-400, 400), { s: 0.85, y: 60, drift: 70 });
      for (const s of CS) for (let k2 = 0; k2 < 3; k2++) { const t = sr(0.2, 0.8); F(R() < 0.5 ? 'a_la0' : 'a_la1', s[0] + (s[2] - s[0]) * t + sr(-120, 120), s[1] + (s[3] - s[1]) * t + sr(-120, 120), { s: 0.9, y: 110 }); }
      for (const [x, z] of [[AR[2].x - 300, AR[2].z + 250], [AR[2].x + 320, AR[2].z - 200]]) F('a_khoi', x, z - 10, { s: 1.2, y: 70, op: 0.45 });
      for (let k2 = 0; k2 < 7; k2++) { const ang = sr(0, TAU), rr = Math.sqrt(R()) * (POND.r - 80); F(R() < 0.5 ? 'a_lan0' : 'a_lan1', POND.x + Math.cos(ang) * rr, POND.z + Math.sin(ang) * rr, { s: sr(0.9, 1.3), op: sr(0.5, 0.75) }); }
      for (let k2 = 0; k2 < 3; k2++) { const ang = sr(0, TAU), rr = Math.sqrt(R()) * (POND.r - 110); F('a_ca', POND.x + Math.cos(ang) * rr, POND.z + Math.sin(ang) * rr, { s: sr(0.8, 1.0), op: 0.7 }); }
      for (let k2 = 0; k2 < 4; k2++) F('a_suong', AR[4].x + sr(-500, 500), AR[4].z + sr(-450, 450), { s: sr(1.5, 2), y: 30, op: 0.32, drift: 90 });
      const flag = (x, z, s) => { if (walkD(x, z) < 20 && offPath(x, z, 60)) { F('a_coviet', x, z, { s, ph: R() }); WD.blockCircle && WD.blockCircle(x * K, z * K, 24 * K); } };
      flag(START.x - 40, START.z - 395, 1.05); flag(START.x + 360, START.z - 90, 1.05);
      for (const ang of [-2.6, -0.5, 0.9, 2.3]) { const a = AR[2], rr = arenaR(a, ang, 2) - 70; flag(a.x + Math.cos(ang) * rr, a.z + Math.sin(ang) * rr, 1.15); }
    }
    SP.refl = low ? null : { y: WATER_Y * K, glsl: kit.WATER_GL, uniforms: { tWM: { value: maskB }, uWS: { value: 1 / (W * K) } }, near: (x, z) => inWater(x / K, z / K, 230) };
    SP.build(scene0, { low });
    if (ASP) ASP.build(scene0, low);

    // ======================= KẾT GIỚI Ở CỔNG =======================
    GFX = [];
    const glow = HK.art.glow();
    for (const g of GATE) {
      const L = g.half * 2 * K, cx = g.x * K, cz = g.z * K, ang = Math.atan2(g.nz, g.nx);
      const mat = new THREE.ShaderMaterial({ uniforms: { uT: { value: 0 }, uA: { value: 1 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
        vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader: 'uniform float uT, uA; varying vec2 vUv; void main(){ float y = vUv.y - 0.5, band = exp(-y * y * 26.0); float r = 0.5 + 0.5 * sin(vUv.x * 46.0 - uT * 0.004); float f = 0.72 + 0.28 * sin(uT * 0.011 + vUv.x * 17.0); float edge = smoothstep(0.0, 0.08, vUv.x) * smoothstep(1.0, 0.92, vUv.x); vec3 c = mix(vec3(1.0, 0.36, 0.1), vec3(1.0, 0.86, 0.45), r); gl_FragColor = vec4(c * band * f * edge * uA * 0.9, 1.0); }' });
      const strip = new THREE.Mesh(new THREE.PlaneGeometry(L, 120 * K), mat); strip.rotation.x = -Math.PI / 2; strip.rotation.z = -ang; strip.position.set(cx, 4, cz); strip.renderOrder = 5; scene0.add(strip);
      const cols = [];
      for (let k2 = 0; k2 <= 6; k2++) { const t = k2 / 6 - 0.5, sm = new THREE.SpriteMaterial({ map: glow, color: 0xffa040, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.6 });
        const s2 = new THREE.Sprite(sm); s2.scale.set(70 * K, 360 * K, 1); s2.position.set(cx + g.nx * L * t, 170 * K, cz + g.nz * L * t); s2.renderOrder = 6; scene0.add(s2); cols.push({ s: s2, ph: k2 * 1.3 }); }
      // màn kết giới đứng chắn ngang lối (dùng chung uniform với dải sáng dưới đất)
      const wmat = new THREE.ShaderMaterial({ uniforms: mat.uniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
        vertexShader: mat.vertexShader,
        fragmentShader: 'uniform float uT, uA; varying vec2 vUv; void main(){ float fade = pow(1.0 - vUv.y, 1.6); float rune = 0.55 + 0.45 * sin(vUv.x * 60.0 + vUv.y * 9.0 - uT * 0.003); float shimmer = 0.75 + 0.25 * sin(uT * 0.006 + vUv.y * 14.0); float edge = smoothstep(0.0, 0.06, vUv.x) * smoothstep(1.0, 0.94, vUv.x); vec3 c = mix(vec3(0.95, 0.22, 0.06), vec3(1.0, 0.78, 0.35), rune * fade); gl_FragColor = vec4(c * (0.18 + 0.55 * fade) * shimmer * edge * uA, 1.0); }' });
      const wall = new THREE.Mesh(new THREE.PlaneGeometry(L, 300 * K), wmat); wall.rotation.y = -ang; wall.position.set(cx, 150 * K, cz); wall.renderOrder = 6; scene0.add(wall);
      GFX.push({ g, mat, strip, wall, cols, cells: [], open: false, fade: 1 });
    }

    // ======================= MŨI TÊN DẪN ĐƯỜNG (hiện khi chưa vào cửa kế tiếp) =======================
    GUIDE = [];
    { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const c = cv.getContext('2d');
      c.lineCap = c.lineJoin = 'round'; c.strokeStyle = 'rgba(255,214,120,1)'; c.lineWidth = 22; c.shadowColor = 'rgba(255,150,40,1)'; c.shadowBlur = 16;
      c.beginPath(); c.moveTo(38, 22); c.lineTo(90, 64); c.lineTo(38, 106); c.stroke();
      const tex = new THREE.CanvasTexture(cv), geo = new THREE.PlaneGeometry(110 * K, 110 * K); geo.rotateX(-Math.PI / 2);
      const starts = [START, ...AR.slice(0, -1)];
      for (let i = 0; i < AR.length; i++) {
        const s0 = starts[i], b = AR[i], L = hyp(b.x - s0.x, b.z - s0.z), ux = (b.x - s0.x) / L, uz = (b.z - s0.z) / L, list = [];
        for (let d = s0.r * 0.55; d < L - b.r * 0.55; d += 170) {
          const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }));
          m.rotation.y = Math.atan2(-uz, ux); m.position.set((s0.x + ux * d) * K, 5, (s0.z + uz * d) * K); m.renderOrder = 4; m.visible = false; scene0.add(m); list.push(m);
        }
        GUIDE.push(list);
      }
    }

    // ======================= VÙNG QUÁI (chỉ sinh khi lượt vượt ải tới cửa ấy) =======================
    const lvOf = i => [T.mob + Math.floor(i / 2), T.mob + 1 + Math.floor(i / 2)];
    WD.regions = []; REGS = [];
    for (let i = 0; i < AR.length; i++) {
      const a = AR[i], G0 = GATES[i], n = (G0.n + Math.floor(tier / 2)) * 2;   // bản 2: quái gấp đôi
      const reg = { id: 'va' + i, name: G0.name, circle: [a.x * K, a.z * K, (a.r - 120) * K], count: n, mobs: G0.mobs, lv: lvOf(i), _go: false,
        test: (x, z) => walkD(x / K, z / K) < -110 && !inWater(x / K, z / K, 90) && hyp(x / K - a.x, z / K - a.z) < a.r - 100, active() { return this._go; } };
      const L = [reg];
      if (i === AR.length - 1) L.push({ id: 'vaboss', name: 'Chủ Ải', circle: [a.x * K, (a.z - 120) * K, 260 * K], count: 1, mobs: [[T.boss, 1]], lv: [T.mob + 3, T.mob + 3], _go: false,
        test: (x, z) => hyp(x / K - a.x, z / K - a.z + 120) < 300 && walkD(x / K, z / K) < -100, active() { return this._go; } });
      if (G0.elite) L.push({ id: 'vae' + i, name: G0.name, circle: reg.circle, count: 2, mobs: [[G0.elite, 1]], lv: [reg.lv[1], reg.lv[1]], _go: false, test: reg.test, active() { return this._go; } });
      for (const r of L) WD.regions.push(r);
      REGS.push(L);
    }
    WD.npcs = [{ id: 'vaexit', name: 'Sứ Giả Trống Đồng', x: (START.x + 150) * K, z: (START.z + 160) * K, face: -0.4, body: 'glb/thaycung~h260', q: 1 }];
    WD.objs = []; WD.folk = [];
    WD.zones = [...AR.map((a, i) => ({ name: GATES[i].name, x: a.x * K, z: a.z * K, r: (a.r + 120) * K })), { name: 'Hẻm Ải', x: W / 2 * K, z: H / 2 * K, r: 20000 }];
    WD.spawn = KX(START); WD.entries = { start: KX({ x: START.x, z: START.z + 80 }) };
    WD.dbg = { K, P: Object.assign({ START: KX(START) }, ...AR.map((a, i) => ({ ['A' + i]: KX(a) })), ...GATE.map((g, i) => ({ ['G' + i]: KX(g) }))), items: nItems, tier };
    WD.mini = miniMap();
    WD.buildMs = Math.round(performance.now() - T0);
    LIFE = { t: 0 }; RUN = { ready: false };
  }

  function miniMap() {
    const S = 420, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), k = S / W, img = g.createImageData(S, S);
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
      const x = (i + 0.5) / k, z = (j + 0.5) / k, p = (j * S + i) * 4, d = walkD(x, z); let r = 62, gg = 86, b = 48;
      if (d < 0) { r = 150; gg = 132; b = 96; } else if (d < 300) { r = 84; gg = 108; b = 60; }
      if (corrD(x, z) < 50) { r = 176; gg = 150; b = 104; }
      if (inWater(x, z)) { r = 60; gg = 100; b = 104; }
      img.data[p] = r; img.data[p + 1] = gg; img.data[p + 2] = b; img.data[p + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    g.fillStyle = '#d9a441'; g.font = 'bold 16px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    AR.forEach((a, i) => { g.beginPath(); g.arc(a.x * k, a.z * k, 11, 0, TAU); g.fill(); g.fillStyle = '#3a1408'; g.fillText(String(i + 1), a.x * k, a.z * k + 1); g.fillStyle = '#d9a441'; });
    return c;
  }

  // ======================= LƯỢT VƯỢT ẢI =======================
  let REGS = [], RUN = { ready: false };
  const api = () => HK.SQ && HK.SQ.api;
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
  const vaOf = S => { if (!S.va) S.va = { max: 0, best: {}, day: '', runs: 0 }; if (!S.va.best) S.va.best = {}; const d = today(); if (S.va.day !== d) { S.va.day = d; S.va.runs = 0; } return S.va; };
  const fmt = ms => { const s = Math.max(0, Math.round(ms / 1000)); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };
  const drums = n => '<span class="vaD">' + '◉'.repeat(n) + '<i>' + '◉'.repeat(3 - n) + '</i></span>';

  function blockGate(G) {
    const WD = HK.world, C = WD.C, g = G.g; G.cells = [];
    for (let t = -g.half - 40; t <= g.half + 40; t += 15) for (let w = -45; w <= 45; w += 15) {
      const k = WD.cellAt((g.x + g.nx * t + g.ux * w) * K, (g.z + g.nz * t + g.uz * w) * K); if (k < 0 || WD.grid[k] === 1) continue; WD.grid[k] = 1; G.cells.push(k); }
    void C;
  }
  function openGate(G) {
    const WD = HK.world; for (const k of G.cells) WD.grid[k] = 0; G.cells = []; G.open = true;
    const x = G.g.x * K, z = G.g.z * K;
    HK.fx.ring(x, z, { r: 420, dur: 1300, color: 0xffe2a0, color2: 0xc0281c, grow: 0.5 }); HK.fx.shock(x, z, { r: 520, color: 0xffd080, color2: 0xa02010, w: 0.08 });
    HK.fx.embers(x, WD.height(x, z) + 120, z, { n: 40, r0: 160, up1: 0.5 }); if (HK.audio && HK.audio.play) HK.audio.play('quest');
  }
  function initRun() {
    const a = api(), S = a.S(), va = vaOf(S), run = va.run;
    if (!run) { RUN = { ready: true, on: false }; a.HUD.log('Không có lượt vượt ải nào đang mở, Sứ Giả đưa bạn trở về.', 'dim'); setTimeout(leave, 2500); return; }
    const t = HK.clamp(run.t | 0, 0, TIERS.length - 1);
    RUN = { ready: true, on: true, t, cur: 0, phase: 'wait', t0: performance.now(), limit: TIERS[t].limit * 1000, rewarded: !!run.rewarded, wave: null };
    for (const G of GFX) blockGate(G);
    hud(true);
    a.HUD.banner('Ải Trống Đồng · Bậc ' + TIERS[t].roman, TIERS[t].name + ' · vượt sáu cửa trong ' + fmt(RUN.limit), 3400);
    a.HUD.log('Vượt Ải ' + TIERS[t].name + (RUN.rewarded ? '' : ' (luyện tập: hết lượt nhận thưởng hôm nay)') + '. Tiến vào Cửa Rừng Thiêng.', 'q');
  }
  function spawnWave(i) {
    const a = api(); RUN.phase = 'fight';
    const ps = []; for (const r of REGS[i]) { r._go = true; for (let k = 0; k < r.count; k++) ps.push(a.spawnMob(r)); r._go = false; }
    const w = RUN.wave = { i, ready: false, t: performance.now() };
    Promise.all(ps).then(() => { w.ready = true; w.t = performance.now(); }).catch(() => { w.ready = true; });
    a.HUD.banner(GATES[i].name, i === AR.length - 1 ? 'Chủ Ải: ' + (HK.MOBDEF[TIERS[RUN.t].boss] || {}).name : 'Cửa ' + (i + 1) + '/6 · diệt hết quái để phá kết giới', 2600);
  }
  function step(dt) {
    if (!RUN.ready) { const G = HK.game; if (G && G.started && api() && api().WD === HK.world) initRun(); return; }
    if (LIFE) LIFE.t += dt;
    for (const G of GFX) {   // kết giới lung linh; mở cổng thì tan dần
      if (G.open) G.fade = Math.max(0, G.fade - dt / 900);
      G.mat.uniforms.uT.value = HK.now; G.mat.uniforms.uA.value = G.fade;
      for (const c of G.cols) { c.s.material.opacity = (0.45 + 0.25 * Math.sin(HK.now * 0.004 + c.ph)) * G.fade; c.s.scale.y = 360 * K * (0.85 + 0.15 * Math.sin(HK.now * 0.003 + c.ph)) * (0.3 + 0.7 * G.fade); }
      if (G.wall) { const k = 0.15 + 0.85 * G.fade; G.wall.scale.y = k; G.wall.position.y = 150 * K * k; }
      if (G.open && G.fade <= 0 && G.strip.parent) { G.strip.parent.remove(G.strip); if (G.wall && G.wall.parent) G.wall.parent.remove(G.wall); for (const c of G.cols) c.s.parent && c.s.parent.remove(c.s); }
    }
    guideTick();
    if (!RUN.on) return;
    const a = api(), h = a.hero, now = performance.now(), left = RUN.limit - (now - RUN.t0);
    hudTick(left);
    if (left <= 0) return fail();
    const i = RUN.cur, A0 = AR[i];
    if (RUN.phase === 'wait') { if (hyp(h.x / K - A0.x, h.z / K - A0.z) < A0.r - 40) spawnWave(i); }
    else if (RUN.phase === 'fight' && RUN.wave && RUN.wave.ready && now - RUN.wave.t > 900) {
      const regs = REGS[i], alive = a.G.mobs.some(m => m.alive && regs.includes(m.region));
      if (!alive) clearGate(i);
    }
  }
  function guideTick() {   // mũi tên vàng chạy dọc hẻm tới cửa kế tiếp, tắt khi quái đã hiện
    const show = RUN.on && RUN.phase === 'wait' ? RUN.cur : -1;
    for (let i = 0; i < GUIDE.length; i++) {
      const on = i === show, L = GUIDE[i];
      for (let k = 0; k < L.length; k++) {
        const m = L[k]; if (!on) { if (m.visible) m.visible = false; continue; }
        m.visible = true; const ph = ((HK.now * 0.0012 - k * 0.22) % 1 + 1) % 1; m.material.opacity = 0.25 + 0.6 * Math.pow(1 - ph, 3);
      }
    }
  }
  function clearGate(i) {
    const a = api();
    if (i === AR.length - 1) return finish();
    const G = GFX[i]; openGate(G);
    RUN.cur = i + 1; RUN.phase = 'wait';
    HK.world.spawn = { x: G.g.nextX * K, z: G.g.nextZ * K };   // trọng thương thì về ngay sau cổng vừa mở
    a.HUD.banner('Phá kết giới ' + GATES[i].name, 'Tiến vào ' + GATES[i + 1].name, 2200);
    a.HUD.log('Cổng ' + GATES[i].name + ' đã mở (' + fmt(performance.now() - RUN.t0) + ').', 'q');
  }
  const GEAR = ['mu', 'day', 'nhan', 'dai', 'boi', 'bao', 'giay', 'ao', 'lenh', 'quan', 'vk'];
  function finish() {
    const a = api(), S = a.S(), va = vaOf(S), t = RUN.t, T = TIERS[t], ms = performance.now() - RUN.t0; RUN.on = false;
    const stars = ms < RUN.limit * 0.4 ? 3 : ms < RUN.limit * 0.65 ? 2 : 1, first = (va.max || 0) < t + 1, rec = !va.best[t] || ms < va.best[t];
    if (first) va.max = t + 1; if (rec) va.best[t] = Math.round(ms);
    const got = [];
    if (RUN.rewarded) {
      const k = 1 + 0.15 * (stars - 1), exp = Math.round(T.exp * k), silver = Math.round(T.silver * k) + (first ? T.silver : 0);
      S.silver += silver; a.gainExp(exp); got.push('+' + HK.fmt(exp) + ' kinh nghiệm', '+' + HK.fmt(silver) + ' bạc');
      const give = q => { if (S.bag.length >= a.BAG_MAX) { got.push('Hành trang đầy, mất một món trang bị'); return; } const it = a.genItem(pick(GEAR), S.lv, q); S.bag.push(it); got.push('Trang bị: ' + it.n + ' (cấp ' + it.lv + ')'); };
      give(T.gq); if (first) give(3); if (stars === 3) give(Math.min(3, T.gq + 1));
    }
    va.run = null; a.save();
    hud(false);
    const h = a.hero, y = HK.world.height(h.x, h.z);
    for (let i = 0; i < 4; i++) HK.later(() => HK.fx.ring(h.x, h.z, { r: 380 + i * 120, dur: 1500, color: 0xffe2a0, color2: 0xc0281c, grow: 0.5 }), i * 240);
    HK.fx.embers(h.x, y + 160, h.z, { n: 50, r0: 120, up1: 0.5 }); if (HK.audio && HK.audio.play) HK.audio.play('quest');
    a.HUD.banner('Vượt Ải thành công', TIERS[t].name + ' · ' + fmt(ms), 4200);
    result(true, { t, ms, stars, first, rec, got, rewarded: RUN.rewarded, next: first && t + 1 < TIERS.length ? TIERS[t + 1] : null });
  }
  function fail() {
    const a = api(), S = a.S(), va = vaOf(S); RUN.on = false; va.run = null; a.save(); hud(false);
    a.HUD.banner('Hết giờ', 'Vượt ải thất bại', 3600);
    result(false, { t: RUN.t, cur: RUN.cur });
  }
  function leave() {
    const S = (api() && api().S()) || (HK.game && HK.game.dbg.save()), ret = S && S.va && S.va.ret;
    if (S && S.va) S.va.run = null;
    HK.game.dbg.travel(ret && HK.MAPS[ret.map] && ret.map !== 'vuotai' ? ret.map : 'vanlang', 'va');
  }
  function enter(t) {
    const a = api(), S = a.S(), va = vaOf(S), h = a.hero, T = TIERS[t];
    if (S.lv < T.lv || (t > 0 && (va.max || 0) < t)) return;
    const rewarded = va.runs < DAILY; if (rewarded) va.runs++;
    va.run = { t, rewarded, at: Date.now() };
    if (S.map !== 'vuotai') va.ret = { map: S.map, x: Math.round(h.x), z: Math.round(h.z) };
    a.save(); close(); HK.game.dbg.travel('vuotai', 'start');
  }

  // ======================= GIAO DIỆN =======================
  let css = false;
  function style() {
    if (css) return; css = true;
    const st = document.createElement('style');
    st.textContent = '#vaPanel{position:fixed;inset:0;z-index:27;display:grid;place-items:center;background:rgba(10,4,2,.5)}#vaPanel[hidden]{display:none}' +
      '#vaPanel .vaBox{width:min(480px,calc(100% - 32px));max-height:calc(100% - 40px);overflow:auto;padding:18px 18px 14px;border:1px solid var(--gold,#d9a441);border-radius:12px;background:linear-gradient(180deg,rgba(78,26,16,.97),rgba(34,12,8,.97));box-shadow:0 10px 40px rgba(0,0,0,.6);color:#f0e2c4}' +
      '#vaPanel h3{margin:0 0 4px;font-family:var(--f-disp,serif);font-size:21px;color:var(--gold2,#f1d08a);text-align:center;font-weight:600}' +
      '#vaPanel .vaSub{font-size:13px;line-height:1.5;text-align:center;margin:0 0 12px;color:#e6d3ae}' +
      '#vaPanel .vaRow{display:flex;align-items:center;gap:10px;padding:9px 10px;border:1px solid rgba(217,164,65,.28);border-radius:9px;margin-bottom:7px;background:rgba(0,0,0,.18)}' +
      '#vaPanel .vaRow.lock{opacity:.5}#vaPanel .vaN{flex:1;min-width:0}#vaPanel .vaN b{display:block;color:var(--gold2,#f1d08a);font-size:15px}#vaPanel .vaN small{display:block;font-size:12px;color:#d8c49c;margin-top:2px}' +
      '#vaPanel .vaR{font-family:var(--f-disp,serif);font-size:18px;color:#f6c86a;width:30px;text-align:center}' +
      '#vaPanel .vaFoot{font-size:12.5px;color:#d8c49c;text-align:center;margin:8px 0 10px;line-height:1.5}#vaPanel .row{display:flex;gap:10px;justify-content:center}' +
      '#vaPanel .vaD{color:#ffcf5a;letter-spacing:2px}#vaPanel .vaD i{color:rgba(255,207,90,.25);font-style:normal}#vaPanel ul{margin:6px 0 12px;padding-left:20px;font-size:13.5px;line-height:1.6}' +
      '#vaHud{position:fixed;top:calc(env(safe-area-inset-top,0px) + 64px);left:50%;transform:translateX(-50%);z-index:14;padding:6px 16px;border:1px solid rgba(217,164,65,.7);border-radius:999px;background:rgba(40,12,8,.82);color:#f6e2b8;font-size:13.5px;font-weight:600;white-space:nowrap;pointer-events:auto;cursor:pointer;user-select:none;-webkit-tap-highlight-color:transparent;box-shadow:0 4px 16px rgba(0,0,0,.4);transition:border-color .15s,background .15s}' +
      '#vaHud:hover,#vaHud:focus-visible{border-color:#ffcf5a;background:rgba(66,20,12,.92);outline:none}#vaHud .vaX{margin-left:8px;color:rgba(246,226,184,.6);font-weight:400}' +
      '#vaHud[hidden]{display:none}#vaHud em{font-style:normal;color:#ffcf5a;margin-left:10px}#vaHud em.low{color:#ff7a5a}';
    document.head.appendChild(st);
  }
  const el = (id, cls) => { let e = document.getElementById(id); if (!e) { e = document.createElement('div'); e.id = id; if (cls) e.className = cls; document.body.appendChild(e); } return e; };
  const close = () => { const p = document.getElementById('vaPanel'); if (p) p.hidden = true; };
  function panel(html, wire) {
    style(); const p = el('vaPanel'); p.setAttribute('role', 'dialog'); p.setAttribute('aria-modal', 'true');
    p.innerHTML = '<div class="vaBox">' + html + '</div>'; p.hidden = false;
    p.onclick = e => { if (e.target === p) close(); };
    p.querySelectorAll('[data-x]').forEach(b => b.onclick = close);
    if (wire) wire(p);
    const f = p.querySelector('button:not([disabled])'); if (f) f.focus();
  }
  function openPanel(n) {
    const a = api(); if (!a) return;
    const S = a.S(), va = vaOf(S), inAi = S.map === 'vuotai';
    if (inAi) {
      const t = RUN && RUN.t != null ? RUN.t : 0;
      panel('<h3>Ải Trống Đồng</h3><p class="vaSub">' + (RUN && RUN.on ? 'Đang vượt ' + TIERS[t].name + ' · Cửa ' + (RUN.cur + 1) + '/6 · còn ' + fmt(RUN.limit - (performance.now() - RUN.t0)) + '.<br>Rời ải bây giờ thì lượt này bỏ dở (không hoàn lượt).' : 'Lượt vượt ải đã kết thúc.') + '</p>' +
        '<div class="row"><button class="btn pri" type="button" id="vaLeave">Rời ải</button><button class="btn ghost" type="button" data-x>Ở lại</button></div>', p => { p.querySelector('#vaLeave').onclick = () => { close(); if (RUN) RUN.on = false; hud(false); leave(); }; });
      return;
    }
    if (S.lv < TIERS[0].lv) { a.HUD.dialog([[n.name, 'Mảnh trống trong tay người còn yếu, chưa mở được ảo cảnh. Lên cấp ' + TIERS[0].lv + ' rồi hẵng tới gặp ta.']]); return; }
    const left = Math.max(0, DAILY - va.runs);
    const rows = TIERS.map((T, t) => {
      const open = S.lv >= T.lv && (t === 0 || (va.max || 0) >= t), best = va.best[t], done = (va.max || 0) > t;
      const why = S.lv < T.lv ? 'Cần cấp ' + T.lv : (t > 0 && (va.max || 0) < t) ? 'Qua ' + TIERS[t - 1].name + ' để mở' : '';
      return '<div class="vaRow' + (open ? '' : ' lock') + '"><div class="vaR">' + T.roman + '</div><div class="vaN"><b>' + T.name + '</b><small>' +
        (open ? (done ? 'Đã qua · kỷ lục ' + fmt(best) : 'Chưa qua') + ' · quái cấp ' + T.mob + ' · giới hạn ' + fmt(T.limit * 1000) : why) + ' · Chủ Ải: ' + (HK.MOBDEF[T.boss] || {}).name + '</small></div>' +
        '<button class="btn' + (open ? ' pri' : '') + '" type="button" data-t="' + t + '"' + (open ? '' : ' disabled') + '>Vào</button></div>';
    }).join('');
    panel('<h3>Vượt Ải Trống Đồng</h3><p class="vaSub">Mảnh trống mở ra ảo cảnh sáu cửa ải. Bước vào cửa thì quái hiện, diệt hết quái thì kết giới ở cổng tan. Cửa cuối là Chủ Ải. Vượt càng nhanh càng được nhiều trống.</p>' + rows +
      '<p class="vaFoot">Lượt nhận thưởng hôm nay: <b>' + left + '/' + DAILY + '</b>' + (left ? '' : ' · hết lượt vẫn vào luyện tập được (không thưởng, vẫn ghi kỷ lục)') + '<br>Qua bậc lần đầu được thêm trang bị Lạc Hồng · đạt 3 trống được thêm một món.</p>' +
      '<div class="row"><button class="btn ghost" type="button" data-x>Đóng</button></div>', p => { p.querySelectorAll('[data-t]').forEach(b => b.onclick = () => enter(+b.dataset.t)); });
  }
  function result(ok, R0) {
    const T = TIERS[R0.t];
    if (ok) panel('<h3>Vượt Ải thành công</h3><p class="vaSub">' + T.name + ' · thời gian <b>' + fmt(R0.ms) + '</b> ' + drums(R0.stars) + (R0.rec ? '<br>Kỷ lục mới!' : '') + (R0.first ? '<br>Lần đầu qua ' + T.name + '.' : '') + '</p>' +
      (R0.rewarded ? '<ul>' + R0.got.map(s => '<li>' + s + '</li>').join('') + '</ul>' : '<p class="vaSub">Lượt luyện tập: không nhận thưởng.</p>') +
      (R0.next ? '<p class="vaSub">Đã mở bậc mới: <b>' + R0.next.name + '</b> (cần cấp ' + R0.next.lv + ').</p>' : '') +
      '<div class="row"><button class="btn pri" type="button" id="vaBack">Trở về</button><button class="btn ghost" type="button" data-x>Ở lại xem</button></div>', p => { p.querySelector('#vaBack').onclick = () => { close(); leave(); }; });
    else panel('<h3>Hết giờ</h3><p class="vaSub">Hồn trống lịm dần, ảo cảnh tan. Bạn dừng ở ' + GATES[R0.cur].name + ' (cửa ' + (R0.cur + 1) + '/6).<br>Luyện thêm võ công, nâng trang bị rồi thử lại.</p>' +
      '<div class="row"><button class="btn pri" type="button" id="vaBack">Trở về</button></div>', p => { p.querySelector('#vaBack').onclick = () => { close(); leave(); }; });
  }
  function hud(on) {
    style(); const e = el('vaHud'); e.hidden = !on;
    if (!e._wired) {   // bấm vào ô Bậc ải → hỏi rời ải
      e._wired = true; e.setAttribute('role', 'button'); e.tabIndex = 0; e.title = 'Bấm để rời ải'; e.setAttribute('aria-label', 'Bấm để rời ải');
      const go = ev => { ev.preventDefault(); ev.stopPropagation(); openPanel({ name: 'Sứ Giả Trống Đồng' }); };
      e.addEventListener('click', go); e.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') go(ev); });
    }
    if (on) { lastHud = ''; hudTick(RUN.limit); }
  }
  let lastHud = '';
  function hudTick(left) {
    const e = document.getElementById('vaHud'); if (!e || e.hidden) return;
    const T = TIERS[RUN.t], s = 'Bậc ' + T.roman + ' · ' + T.name + ' · Cửa ' + (RUN.cur + 1) + '/6<em' + (left < 60000 ? ' class="low"' : '') + '>còn ' + fmt(left) + '</em><span class="vaX" aria-hidden="true">›</span>';
    if (s !== lastHud) { e.innerHTML = s; lastHud = s; }
  }

  // ======================= MỖI KHUNG HÌNH =======================
  function update(dt) {
    const kit = HK.DTKIT; if (kit) { kit.U.uT.value = HK.now; kit.billsUpdate(dt); }
    HK.SP.update();
    try { step(dt); } catch (e) { console.warn('vuotai', e); }
  }

  const M = HK.MAPS.vuotai = { id: 'vuotai', name: 'Ải Trống Đồng', chapter: 'Vượt Ải', sub: '', welcome: 'Ải Trống Đồng', music: 'lang', W: W * K, H: H * K, height: (x, z) => height(x / K, z / K) * K, build, tex: HK.DTKIT ? HK.DTKIT.TEX : [],
    mobs: ['soicoi', 'gaungua', 'soihoang', 'hocoi', 'ho', 'thichkhach', 'daothu', 'docsu', 'nothu', 'thuytac', 'matroi', 'hvdo', 'hvhophap', 'tasu', 'huusu', 'thuysu', 'aichu'], preload: ['glb/thaycung'],
    reviveText: 'Trọng thương! Hồn trống đưa bạn về sau cổng vừa mở…', update,
    // vào lại game khi đang trong ải: lượt bỏ dở (như bấm Rời ải), về đúng chỗ lúc vào
    instance: S => { const ret = S.va && S.va.ret; if (S.va) S.va.run = null; return { map: ret && ret.map !== 'vuotai' ? ret.map : 'vanlang', entry: 'va' }; } };

  // ======================= SỨ GIẢ TRỐNG ĐỒNG Ở CÁC BẢN ĐỒ =======================
  for (const id of ['vanlang', 'coloa', 'melinh', 'datrach', 'bachdang']) {
    const Mp = HK.MAPS[id]; if (!Mp || Mp._vuotai) continue;
    Mp._vuotai = true; const b0 = Mp.build;
    Mp.build = async function (WD) {
      const r = await b0.apply(this, arguments);
      try {
        const sp = WD.spawn, near = (WD.npcs || []).concat(WD.folk || []);
        let best = null;
        for (let t = 0; t < 60 && !best; t++) { const ang = 0.6 + t * 2.39996, d = 260 + t * 22, x = sp.x + Math.cos(ang) * d, z = sp.z + Math.sin(ang) * d;
          if (!WD.blocked(x, z) && !near.some(p => hyp(p.x - x, p.z - z) < 170) && [0, 1, 2, 3].every(k => !WD.blocked(x + Math.cos(k * 1.57) * 60, z + Math.sin(k * 1.57) * 60))) best = [x, z]; }
        if (best) WD.npcs.push({ id: 'sugia', name: 'Sứ Giả Trống Đồng', x: best[0], z: best[1], face: -0.5, body: 'glb/thaycung~h260' });
        // quay về từ ải: đứng lại đúng chỗ lúc vào
        const S = HK.game && HK.game.dbg && HK.game.dbg.save ? HK.game.dbg.save() : null, ret = S && S.va && S.va.ret;
        if (ret && ret.map === id) { WD.entries = Object.assign({}, WD.entries || {}, { va: { x: ret.x, z: ret.z } }); }
      } catch (e) { console.warn('vuotai: sứ giả', id, e); }
      return r;
    };
  }
  HK.NPC_TALK = Object.assign(HK.NPC_TALK || {}, { sugia: [['Sứ Giả Trống Đồng', 'Mảnh trống có thể mở ra ảo cảnh sáu cửa ải.']], vaexit: [['Sứ Giả Trống Đồng', 'Muốn rời ải thì nói với ta.']] });
  if (HK.SQ) {
    const i0 = HK.SQ.interact, m0 = HK.SQ.mark;
    HK.SQ.interact = n => { if (n && (n.id === 'sugia' || n.id === 'vaexit')) { openPanel(n); return true; } return i0(n); };
    HK.SQ.mark = n => (n && (n.id === 'sugia' || n.id === 'vaexit')) ? '' : m0(n);
  }
  HK.VA = { TIERS, GATES, open: openPanel, enter, leave, state: () => RUN };
})(window.HK);
