/* =====================================================================
   maps/truongthi.js — TRƯỜNG THI HƯƠNG (bản đồ riêng cho khoa thi, data/khoa_thi.js điều khiển giờ thi)
   - Vào từ Thầy Đồ ở Làng Văn Lang (nút trong trường thi luyện), về làng qua Lính Canh Cổng.
   - Bố cục (camera nhìn từ nam lên bắc):
       bắc : Lầu Chủ Khảo (dien_lon), hai dãy nhà quan trường (nha_chu_L), trống cái, đèn lồng
       giữa: sân đất nện, 5 dãy A–E × 10 chỗ: án thư gỗ (giấy, nghiên, ống bút), chiếu cói hoa sen
             bàn chủ khảo phủ khăn đỏ thêu rồng; cờ đuôi nheo hai bên sân
       nam : lối lát đá, Bảng Yết Danh, cổng tam quan, tường gạch; ngoài cùng là rặng tre, cây hoè, phượng
   - Không có quái. HK.TT = { seats, CX, FRONT, SPAWN, ... } cho khoa_thi.js.
   ===================================================================== */
(function (HK) {
  'use strict';
  const W = 6000, H = 6000, CX = 3000;
  const PLAY = { x0: 1300, x1: 4700, z0: 1150, z1: 4420 };   // vùng đi lại được
  const YARD = { x0: 2000, x1: 4000, z0: 2150, z1: 3600 };   // sân đất nện
  const HALL = { x: CX, z: 1640 }, FRONT = 2420;               // mép trên dãy A; bàn chủ khảo ở FRONT - 40
  const GATE = { x: CX, z: 4920 }, SPAWN = { x: CX, z: 3960 };   // cổng vẽ cao, đặt lùi về nam để không che chỗ đứng
  const R = HK.seeded(9119), sr = (a, b) => a + R() * (b - a), pick = a => a[(R() * a.length) | 0];
  const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const rectD = (x, z, r) => Math.max(r.x0 - x, x - r.x1, r.z0 - z, z - r.z1);   // < 0: trong hình chữ nhật

  // ---- 50 chỗ ngồi cố định: dãy theo hàng (A ở trên, gần chủ khảo), số từ trái sang phải ----
  const SEATS = [];
  for (let r = 0; r < 5; r++) {
    const row = [];
    for (let c = 1; c <= 5; c++) for (const sg of [-1, 1]) row.push({ x: CX + sg * (90 + (c - 1) * 150), z: FRONT + 95 + r * 185, r, c: sg * c, row: 'ABCDE'[r] });
    row.sort((a, b) => a.x - b.x).forEach((s, i) => { s.no = i + 1; SEATS.push(s); });
  }
  SEATS.forEach((s, i) => { s.i = i; });

  // ======================= ĐỒ ĐẠC TRƯỜNG THI =======================
  // ảnh vẽ sẵn (assets/spr/tt_*.webp, nền trong): án thư sĩ tử, chiếu cói hoa sen, bàn chủ khảo khăn rồng
  const TT_SPR = { tt_ban: {"k": "prop", "w": 112, "h": 76.6, "ax": 0.5, "ay": 0.1741, "px": [512, 350]}, tt_chieu: {"k": "flat", "w": 118, "h": 59.0, "ax": 0.5, "ay": 0.5, "px": [384, 192]}, tt_chukhao: {"k": "prop", "w": 236, "h": 138.0, "ax": 0.5, "ay": 0.1434, "px": [768, 449], "r": 60} };
  function signTex(text, w, h) {
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d');
    c.fillStyle = '#7a1a0e'; c.fillRect(0, 0, w, h); c.strokeStyle = '#e8b84a'; c.lineWidth = 8; c.strokeRect(6, 6, w - 12, h - 12);
    c.fillStyle = '#ffe2a0'; c.textAlign = 'center'; c.textBaseline = 'middle';
    let fs = Math.round(h * 0.46); const fnt = () => '800 ' + fs + 'px "Noto Serif Display", Georgia, serif'; c.font = fnt();
    while (fs > 18 && c.measureText(text).width > w - 56) { fs -= 2; c.font = fnt(); }
    c.fillText(text, w / 2, h * 0.54);
    const tx = new THREE.CanvasTexture(cv); tx.encoding = THREE.sRGBEncoding; return tx;
  }
  function furniture(scene) {
    const g = new THREE.Group(); g.name = 'truongthi';
    const L = (hex, map) => new THREE.MeshLambertMaterial(map ? { color: hex, map } : { color: hex });
    // biển "TRƯỜNG THI HƯƠNG" bên lối vào sân, quay về phía người xem
    try {
      const bx = CX - 330, bz = SPAWN.z + 200;
      const bd = new THREE.Mesh(new THREE.PlaneGeometry(300, 72), new THREE.MeshBasicMaterial({ map: signTex('TRƯỜNG THI HƯƠNG', 512, 124), side: THREE.DoubleSide })); bd.position.set(bx, 250, bz); g.add(bd);
      for (const ox of [-140, 140]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(4, 5, 290, 8), L(0x5a3a1a)); p.position.set(bx + ox, 145, bz - 2); g.add(p); }
    } catch (e) {}
    scene.add(g);
    return g;
  }

  // ======================= DỰNG =======================
  async function build(WD) {
    const scene = HK.R.scene, low = HK.R.GFX.lv === 'thap', SP = HK.SP, kit = HK.DTKIT;
    await SP.load(); SP.clear(); SP.pitch = HK.cam.pitch; Object.assign(SP.man, TT_SPR);
    WD.zones = [
      { name: 'Lầu Chủ Khảo', x: HALL.x, z: HALL.z + 200, r: 520 }, { name: 'Sân Thi', x: CX, z: 2900, r: 900 },
      { name: 'Cổng Trường Thi', x: GATE.x, z: GATE.z - 450, r: 460 }, { name: 'Trường Thi Hương', x: CX, z: 3000, r: 9000 }
    ];
    // ---- nền: sân đất nện giữa, lối lát đá từ cổng vào, cỏ bốn bên, ngoài vùng đi lại sẫm dần ----
    const MS = low ? 256 : 512, ma = new Uint8ClampedArray(MS * MS * 4), mb = new Uint8ClampedArray(MS * MS * 4);
    for (let j = 0; j < MS; j++) for (let i = 0; i < MS; i++) {
      const x = (i + 0.5) / MS * W, z = (j + 0.5) / MS * H, p = (j * MS + i) * 4;
      const n1 = HK.noise(x / 500 + 3, z / 500 - 1), n2 = HK.noise(x / 170 - 7, z / 170 + 2);
      const dOut = rectD(x, z, PLAY);
      const dark = 0.2 + 0.25 * n1 + smooth(-300, 400, dOut) * 0.6, dry = 0.25 + 0.3 * n2;
      let dirt = smooth(140, -160, rectD(x, z, YARD)) * (0.85 + 0.15 * n2);
      dirt = Math.max(dirt, smooth(120, -140, rectD(x, z, { x0: HALL.x - 760, x1: HALL.x + 760, z0: HALL.z - 260, z1: FRONT })) * 0.8);
      dirt = Math.max(dirt, smooth(120, -120, rectD(x, z, { x0: CX - 520, x1: CX + 520, z0: SPAWN.z - 260, z1: GATE.z + 40 })) * 0.55);
      const rw = 74 + 10 * HK.noise(x / 300, z / 300), rs = (z > YARD.z1 - 40 && z < GATE.z + 60) ? rw - Math.abs(x - CX) : -200;
      ma[p] = HK.clamp(dark, 0, 1) * 255; ma[p + 1] = HK.clamp(dry, 0, 1) * 255; ma[p + 2] = HK.clamp(dirt, 0, 1) * 255; ma[p + 3] = HK.clamp((rs + 60) / 180, 0, 1) * 255;
      mb[p] = 0; mb[p + 1] = 0; mb[p + 2] = 0; mb[p + 3] = 0;
    }
    HK.blurMask(ma, MS, W, [0, 1, 2], 110); HK.blurMask(mb, MS, W, [0, 1], 70);   // bản 391: mảng nền loang dần
    const maskA = new THREE.DataTexture(ma, MS, MS, THREE.RGBAFormat), maskB = new THREE.DataTexture(mb, MS, MS, THREE.RGBAFormat);
    for (const t of [maskA, maskB]) { t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; }
    const gp = new THREE.PlaneGeometry(W, H); gp.rotateX(-Math.PI / 2); gp.translate(W / 2, 0, H / 2);
    let gmat;
    if (kit && kit.groundMaterial) gmat = kit.groundMaterial(maskA, maskB, { k: W / 512 });
    else { const t = HK.VL.T('gt/t_dirt.webp'); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(W / 512, H / 512); gmat = new THREE.MeshLambertMaterial({ map: t }); }
    const ground = new THREE.Mesh(gp, gmat); ground.receiveShadow = true; ground.renderOrder = -2; scene.add(ground); WD.ground = ground;
    const far = new THREE.Mesh(new THREE.PlaneGeometry(40000, 40000).rotateX(-Math.PI / 2).translate(W / 2, -6, H / 2), new THREE.MeshLambertMaterial({ color: 0x3f5a30, depthWrite: false }));
    far.renderOrder = -3; scene.add(far);
    WD.blockFn((x, z) => rectD(x, z, PLAY) > 0);

    // ======================= CẢNH VẬT =======================
    const has = k => !!(SP.man && SP.man[k]);
    const A = (k, x, z, o) => has(k) ? SP.add(k, x, z, o || {}) : null;
    // Lầu Chủ Khảo và hai dãy nhà quan trường
    A('dien_lon', HALL.x, HALL.z, { s: 0.92 });
    A('nha_chu_L', HALL.x - 1150, HALL.z + 330, { s: 0.85 });
    A('nha_chu_L', HALL.x + 1150, HALL.z + 330, { s: 0.85, flip: true });
    A('trong_cai', CX + 430, FRONT - 120, { s: 0.85 });
    for (const sx of [-1, 1]) { A('den_long', CX + sx * 250, FRONT - 70, { s: 0.85, flip: sx > 0 }); A('den_da', CX + sx * 560, FRONT - 150, { flip: sx > 0 }); }
    for (let x = HALL.x - 360; x <= HALL.x + 360; x += 130) A('lat_da', x, FRONT - 175, { s: 1 });
    // 50 chỗ thi: chiếu cói trải dưới, án thư phía trước (đi xuyên được); bàn chủ khảo trước Lầu Chủ Khảo
    for (const st of SEATS) { A('tt_chieu', st.x, st.z - 4, { block: false, s: 0.9 }); A('tt_ban', st.x, st.z - 50, { block: false }); }
    A('tt_chukhao', CX, FRONT - 40);
    // cờ đuôi nheo hai bên sân thi, đèn đá bốn góc
    for (let z = FRONT + 60; z <= YARD.z1 - 120; z += 330) { A('cho_co', YARD.x0 + 110, z, { s: 1.05 }); A('cho_co', YARD.x1 - 110, z, { s: 1.05, flip: true }); }
    for (const [x, z] of [[YARD.x0 + 60, FRONT - 60], [YARD.x1 - 60, FRONT - 60], [YARD.x0 + 60, YARD.z1 - 30], [YARD.x1 - 60, YARD.z1 - 30]]) A('den_da', x, z, { flip: x > CX });
    // rào tre ngăn sân thi với hai bên (chừa lối ở góc dưới)
    for (let z = FRONT - 120; z <= YARD.z1 - 260; z += 105) { A('rao_tre', YARD.x0 - 20, z, { s: 1 }); A('rao_tre', YARD.x1 + 20, z, { s: 1, flip: true }); }
    // chòi canh, lều sĩ tử chờ thi ở hai bên
    A('dinh_nho_4', 1720, 3300, { s: 0.8 }); A('dinh_nho_4', 4280, 3300, { s: 0.8, flip: true });
    A('leu_go', 1700, 2650, { s: 0.85 }); A('leu_go', 4300, 2650, { s: 0.85, flip: true });
    A('chum_nuoc', 1880, 2780); A('chum_nuoc', 4120, 2790, { flip: true }); A('ban_do', 1560, 2860); A('xe_day', 4430, 2880, { flip: true });
    // lối lát đá từ cổng vào sân, Bảng Yết Danh, cổng tam quan, tường gạch hai bên cổng
    for (let z = YARD.z1 + 10; z <= PLAY.z1 + 40; z += 120) A('lat_da', CX, z, { s: 0.95 });
    A('gia_chu', CX + 420, SPAWN.z - 180, { s: 0.9 });
    A('cong_tam_quan', GATE.x, GATE.z, { s: 0.82 });
    for (const sx of [-1, 1]) for (let k = 0; k < 4; k++) A('tuong_gach_1', GATE.x + sx * (620 + k * 400), GATE.z + 20, { s: 0.82, flip: sx > 0 });
    for (let x = 1500; x <= 4500; x += 420) A('tuong_gach_1', x, PLAY.z0 - 60, { s: 0.82, flip: x > CX });
    // cây hoè (cây của học trò), phượng đỏ mùa thi, đa; viền ngoài là tre và cây xanh
    for (const [k, x, z, f] of [['hoe', 1560, 2180, 0], ['hoe', 4440, 2200, 1], ['phuong', 1580, 3720, 0], ['phuong', 4420, 3700, 1], ['hoe', 1880, 3760, 0], ['hoe', 4120, 3770, 1], ['da', 1500, 1500, 0], ['da', 4500, 1480, 1]]) A(k, x, z, { s: 0.95, flip: !!f });
    for (const [x, z] of [[2120, 1380], [3880, 1380], [1900, 3980], [4100, 3980]]) A(pick(['hoagiay', 'bui1', 'hoahong']), x, z, { block: false, s: sr(0.8, 1) });
    for (let z = PLAY.z0 - 100; z <= PLAY.z1 + 200; z += sr(170, 240)) for (const side of [-1, 1]) {
      const x = side < 0 ? PLAY.x0 - sr(60, 200) : PLAY.x1 + sr(60, 200), south = z > 3900;
      A(south ? pick(['bui1', 'tre2', 'bui3']) : pick(['tre5', 'tre2', 'xanh2', 'hoe', 'xanh1']), x, z, { s: sr(0.8, 1.0), flip: R() < 0.5 });
      if (!south && R() < 0.5) A(pick(['xanh1', 'tre5', 'bang']), x + side * sr(250, 450), z + sr(-80, 80), { s: sr(0.85, 1.05), flip: R() < 0.5 });
    }
    for (let x = PLAY.x0 - 200; x <= PLAY.x1 + 200; x += sr(220, 300)) A(pick(['tre5', 'xanh1', 'bang', 'xanh2']), x, PLAY.z0 - sr(260, 420), { s: sr(0.9, 1.1), flip: R() < 0.5 });
    for (let x = PLAY.x0 - 100; x <= PLAY.x1 + 100; x += sr(240, 320)) if (Math.abs(x - CX) > 700) A(pick(['bui1', 'bui3', 'tre2']), x, PLAY.z1 + sr(140, 260), { s: sr(0.7, 0.9), flip: R() < 0.5 });
    // cỏ, hoa lác đác ngoài sân
    for (let t = 0, n = 0; t < 2000 && n < (low ? 40 : 80); t++) {
      const x = sr(PLAY.x0 + 60, PLAY.x1 - 60), z = sr(PLAY.z0 + 60, PLAY.z1 - 60);
      if (rectD(x, z, YARD) < 160 || rectD(x, z, { x0: CX - 560, x1: CX + 560, z0: YARD.z1, z1: PLAY.z1 }) < 40 || rectD(x, z, { x0: HALL.x - 800, x1: HALL.x + 800, z0: PLAY.z0, z1: FRONT }) < 60) continue;
      A(pick(['co1', 'co3', 'hoacuc', 'sw_hoa', 'reu_dan', 'bui3']), x, z, { block: false, s: sr(0.7, 1) }); n++;
    }
    SP.build(scene, { low });
    furniture(scene);

    // ======================= NGƯỜI =======================
    if (HK.GLB) Object.assign(HK.GLB.cfg, { 'glb/quanvan': HK.GLB.cfg['glb/quanvan'] || { h: 196 }, 'glb/linhgac': HK.GLB.cfg['glb/linhgac'] || { h: 196 }, 'glb/thusinh': HK.GLB.cfg['glb/thusinh'] || { h: 190 }, 'glb/hoctro': HK.GLB.cfg['glb/hoctro'] || { h: 190 } });
    WD.npcs = [
      { id: 'quantruong', name: 'Quan Chủ Khảo', x: CX, z: FRONT - 150, face: 0, body: 'glb/quanvan', q: 1 },
      { id: 'ttlinh', name: 'Lính Canh Trường Thi', x: CX + 260, z: SPAWN.z + 170, face: -0.5, body: 'glb/linhgac', q: 1,
        travel: { map: 'vanlang', entry: 'truongthi', ask: 'Ra khỏi trường thi, về Làng Văn Lang?', sub: 'Lính canh mở cổng tam quan, đưa bạn về chỗ Thầy Đồ trong làng.', yes: 'Về làng',
          lines: [['Lính Canh Trường Thi', 'Trong trường thi không mang sách, không nói chuyện. Thi xong ra cổng này về làng.']] } },
      { id: 'ttsitu', name: 'Sĩ Tử Làng Bên', x: CX - 520, z: SPAWN.z + 20, face: 0.5, body: 'glb/thusinh' },
      { id: 'tthoctro', name: 'Học Trò Nhỏ', x: CX - 660, z: SPAWN.z + 110, face: 0.8, body: 'glb/hoctro' }
    ];
    WD.folk = [
      { body: 'npc/vn_linh', x: YARD.x0 - 110, z: FRONT + 420, face: Math.PI / 2 },
      { body: 'npc/vn_linh', x: YARD.x1 + 110, z: FRONT + 640, face: -Math.PI / 2 }
    ];
    WD.objs = [{ id: 'bangyet', name: 'Bảng Yết Danh', x: CX + 420, z: SPAWN.z - 120, h: 300 }];
    WD.regions = [];
    WD.spawn = SPAWN; WD.entries = { cong: { x: SPAWN.x, z: SPAWN.z }, sanh: { x: CX, z: YARD.z1 + 80 } };
    WD.dbg = Object.assign(WD.dbg || {}, { truongthi: true, items: SP.items.length });
    WD.mini = miniMap();
  }
  // bản đồ nhỏ vẽ tay (game tự chụp ảnh thật thay vào khi mở bản đồ lớn)
  function miniMap() {
    const S = 420, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), k = S / W;
    const R2 = (r, col) => { g.fillStyle = col; g.fillRect(r.x0 * k, r.z0 * k, (r.x1 - r.x0) * k, (r.z1 - r.z0) * k); };
    g.fillStyle = '#2f4424'; g.fillRect(0, 0, S, S);
    R2(PLAY, '#56703c'); R2(YARD, '#a08a62'); R2({ x0: HALL.x - 760, x1: HALL.x + 760, z0: HALL.z - 260, z1: FRONT }, '#9a8460');
    R2({ x0: CX - 40, x1: CX + 40, z0: YARD.z1, z1: GATE.z }, '#c0b090');
    R2({ x0: HALL.x - 560, x1: HALL.x + 560, z0: HALL.z - 330, z1: HALL.z + 120 }, '#8a3a24');
    for (const sx of [-1, 1]) R2({ x0: HALL.x + sx * 1150 - 330, x1: HALL.x + sx * 1150 + 330, z0: HALL.z + 150, z1: HALL.z + 420 }, '#8a4a2a');
    R2({ x0: GATE.x - 420, x1: GATE.x + 420, z0: GATE.z - 90, z1: GATE.z + 60 }, '#b08a3a');
    g.fillStyle = '#4a2a14'; for (const s of SEATS) g.fillRect((s.x - 40) * k, (s.z - 70) * k, 80 * k, 30 * k);
    return c;
  }

  HK.NPC_TALK = Object.assign(HK.NPC_TALK || {}, {
    quantruong: [['Quan Chủ Khảo', 'Khoa thi Hương mở lúc 19 giờ thứ Ba, thứ Tư, thứ Năm.']],
    ttsitu: [['Sĩ Tử Làng Bên', 'Ba năm đèn sách chỉ chờ khoa này.']],
    tthoctro: [['Học Trò Nhỏ', 'Hoa hoè nở vàng là mùa thi tới.']]
  });

  HK.TT = { seats: SEATS, CX, FRONT, YARD, HALL, GATE, SPAWN };
  HK.MAPS.truongthi = { id: 'truongthi', name: 'Trường Thi Hương', chapter: 'Khoa cử', sub: 'Trường Thi Hương', welcome: 'Trường Thi Hương', music: 'den', musicAll: true,
    W, H, height: () => 0, build, get tex() { return (HK.DTKIT ? HK.DTKIT.TEX : []).concat(Object.keys(TT_SPR).map(k => 'spr/' + k + '.webp')); },
    instance: { map: 'vanlang', entry: 'truongthi' },   // vào lại game khi đang ở trường thi → về cạnh Thầy Đồ (vào lại qua Thầy Đồ)
    mobs: [], preload: ['glb/quanvan', 'glb/linhgac'], reviveText: 'Trọng thương! Lính canh dìu bạn ra cổng trường thi…',
    update(dt) { const kit = HK.DTKIT; if (kit && kit.U) kit.U.uT.value = HK.now; if (kit && kit.billsUpdate) kit.billsUpdate(dt); HK.SP.update(); } };
})(window.HK);
