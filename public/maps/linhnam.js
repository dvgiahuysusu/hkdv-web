/* =====================================================================
   maps/linhnam.js — CHƯƠNG 12: CÕI LĨNH NAM (huyền sử thời Hồng Bàng · Lĩnh Nam chích quái)
   Một tệp gồm: mẫu 3D mới, thuyền 3D, bản đồ Cõi Lĩnh Nam, thước phim "Bão Thị Nại" (chiếu trên bản đồ Đồ Bàn),
   thước phim tỉnh dậy trên bãi cát, cầu nối cuối Chương 11 (q160–q163) và mở đầu Chương 12 (q164–q165).
     Đông       : Biển Đông, bờ cát dài, rừng dừa; vịnh nhỏ nơi thuyền vỡ dạt vào (Bãi Sóng Dạt); ngoài khơi có Hòn Ngư (sào huyệt Ngư Tinh, chưa mở).
     Đông bắc   : Làng Chài Lạc Việt (nhà sàn, trống đồng, lưới, thuyền độc mộc), Mũi Đá.
     Giữa       : Làng Lạc Việt (chưa mở việc), lò rèn, nhà cộng đồng.
     Tây bắc    : Đầm Xác Cáo (đầm lầy sương mù, lau sậy) — Hồi 2.
     Tây nam    : Rừng Chiên Đàn (rừng già) — Hồi 3.
     Bắc        : Núi Nghĩa Lĩnh (dãy núi đá) — Hồi kết.
   Mẫu mới (chủ dự án dựng bằng Tripo, xương + động tác: rig2.py / rigq.py):
     glb/lacquan (Lạc Long Quân, cầm chĩa) · glb/auco (Âu Cơ) · glb/ngutinh (Ngư Tinh, chĩa ba) · glb/hotinh (Hồ Tinh dạng người, chín đuôi)
     glb/holy (Hồ Tinh dạng cáo chín đuôi) · glb/moctinh (Mộc Tinh, người cây)
   Quái dùng mẫu .glb: VL.Actor nhận luôn dữ liệu .glb (cao = cfg.h × sc / 60).
   ===================================================================== */
(function (HK) {
  'use strict';
  const TAU = Math.PI * 2, hyp = (a, b) => Math.sqrt(a * a + b * b), sm = (a, b, x) => HK.smooth(a, b, x), clamp = HK.clamp, lerp = (a, b, k) => a + (b - a) * k;
  const LN = 'Lạc Nhi', ME = '@', SV = t => ['Sử Việt', t];

  // ======================= MẪU 3D MỚI =======================
  HK.GLB = HK.GLB || {}; HK.GLB.cfg = HK.GLB.cfg || {}; HK.GLB.light = HK.GLB.light || {};
  Object.assign(HK.GLB.cfg, {
    'glb/lacquan': { h: 232, light: 0.95 }, 'glb/auco': { h: 210, light: 0.95 }, 'glb/ngutinh': { h: 250, light: 0.92 },
    'glb/hotinh': { h: 200, light: 0.95 }, 'glb/holy': { h: 300, light: 0.95 }, 'glb/moctinh': { h: 380, light: 0.9 }
  });
  // quái dùng mẫu .glb (game.js dựng quái bằng new VL.Actor(dữ liệu, { scale })): dữ liệu .glb → GLB.Actor, cao theo cfg × sc / 60
  if (HK.VL && HK.VL.Actor && !HK.VL._glbMob) {
    HK.VL._glbMob = true; const VA = HK.VL.Actor;
    const A2 = function (data, o) {
      if (data && data.geos && data.matOf && data.key && HK.GLB.Actor) {
        const c = HK.GLB.cfg[data.key] || {}, k = o && o.scale && HK.VL.S ? o.scale / HK.VL.S : 1;
        return new HK.GLB.Actor(data, { key: data.key, glb: { h: (c.h || 180) * k } });
      }
      return new VA(data, o);
    };
    A2.prototype = VA.prototype; HK.VL.Actor = A2;
  }

  // ======================= THUYỀN 3D (dùng cho thước phim bão và xác thuyền trên bãi) =======================
  // Thuyền buồm cánh dơi, mũi vẽ mắt. Toạ độ riêng: mũi về +X, lên +Y, mạn theo Z; dài ~1000 đv.
  function cvTex(w, h, draw, rep) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; } t.anisotropy = 4; return t; }
  let BOAT_TEX = null;
  function boatTex() {
    if (BOAT_TEX) return BOAT_TEX;
    const plank = cvTex(512, 256, (g, w, h) => {   // ván thân thuyền: gỗ nâu, mạch ván ngang, dải sơn đỏ trên mép
      g.fillStyle = '#4a3020'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 9; i++) { const y = i * h / 9; g.fillStyle = i % 2 ? '#553824' : '#4b3220'; g.fillRect(0, y, w, h / 9); g.fillStyle = 'rgba(20,10,4,.55)'; g.fillRect(0, y, w, 2); }
      for (let k = 0; k < 900; k++) { g.fillStyle = 'rgba(' + (60 + Math.random() * 40 | 0) + ',' + (36 + Math.random() * 24 | 0) + ',20,.18)'; g.fillRect(Math.random() * w, Math.random() * h, 20 + Math.random() * 80, 1); }
      g.fillStyle = '#7a2216'; g.fillRect(0, 0, w, h * 0.13); g.fillStyle = '#c8a050'; g.fillRect(0, h * 0.13, w, 3);
    }, true);
    const deck = cvTex(256, 256, (g, w, h) => { g.fillStyle = '#6a4a2c'; g.fillRect(0, 0, w, h); for (let i = 0; i < 12; i++) { g.fillStyle = i % 2 ? '#71502f' : '#664629'; g.fillRect(i * w / 12, 0, w / 12, h); g.fillStyle = 'rgba(25,14,6,.6)'; g.fillRect(i * w / 12, 0, 2, h); } }, true);
    const mat = cvTex(256, 256, (g, w, h) => {   // mui thuyền đan tre
      g.fillStyle = '#8a6a3a'; g.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 16) for (let x = 0; x < w; x += 16) { const o = ((x + y) / 16) % 2; g.fillStyle = o ? '#9c7a44' : '#7a5a30'; g.fillRect(x, y, 16, 16); g.fillStyle = 'rgba(40,24,8,.35)'; g.fillRect(x, y, o ? 16 : 2, o ? 2 : 16); }
    }, true);
    const sail = cvTex(256, 512, (g, w, h) => {   // buồm nâu đỏ, nẹp tre ngang
      const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, '#7a2e1a'); gr.addColorStop(0.5, '#93402a'); gr.addColorStop(1, '#6e2814'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      for (let k = 0; k < 500; k++) { g.fillStyle = 'rgba(30,8,2,' + (Math.random() * 0.12) + ')'; g.fillRect(Math.random() * w, Math.random() * h, 2 + Math.random() * 30, 2 + Math.random() * 6); }
      for (let i = 1; i < 9; i++) { const y = i * h / 9; g.fillStyle = '#3a2410'; g.fillRect(0, y - 3, w, 6); g.fillStyle = 'rgba(200,160,90,.35)'; g.fillRect(0, y - 3, w, 1); }
    });
    const eye = cvTex(128, 128, (g, w, h) => {   // mắt thuyền
      g.clearRect(0, 0, w, h); g.fillStyle = '#f0e8d0'; g.beginPath(); g.ellipse(64, 64, 58, 40, 0, 0, TAU); g.fill();
      g.strokeStyle = '#1a0a04'; g.lineWidth = 7; g.stroke(); g.fillStyle = '#120804'; g.beginPath(); g.arc(70, 64, 24, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(77, 56, 6, 0, TAU); g.fill();
      g.fillStyle = '#b8241a'; g.beginPath(); g.moveTo(4, 64); g.quadraticCurveTo(30, 10, 64, 18); g.quadraticCurveTo(30, 30, 4, 64); g.fill();
    });
    return BOAT_TEX = { plank, deck, mat, sail, eye };
  }
  function makeBoat(o) {
    o = o || {}; const T = boatTex(), g = new THREE.Group(), L = 1000, B = 270, NS = 30, M = 14;
    const lam = (opt) => new THREE.MeshLambertMaterial(Object.assign({ side: THREE.DoubleSide }, opt));
    const st = u => { const t = 2 * u - 1, a = Math.abs(t), w = B / 2 * Math.pow(Math.max(0, 1 - Math.pow(a, t > 0 ? 2.1 : 3.2)), 0.5), top = 72 + (t > 0 ? 150 : 95) * Math.pow(a, 3), bot = -78 * Math.sqrt(Math.max(0, 1 - t * t)) - 6; return { x: t * L / 2, w, top, bot }; };
    // thân: các vòng mặt cắt nối nhau
    { const pos = [], uv = [], idx = [];
      for (let i = 0; i <= NS; i++) { const s = st(i / NS); for (let j = 0; j <= M; j++) { const v = j / M, th = Math.PI * v, z = -Math.cos(th) * s.w, y = s.top - (s.top - s.bot) * Math.pow(Math.sin(th), 0.7); pos.push(s.x, y, z); uv.push(i / NS * 3, 1 - Math.abs(v - 0.5) * 2); } }
      for (let i = 0; i < NS; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, b = a + M + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
      g.add(new THREE.Mesh(geo, lam({ map: T.plank }))); }
    // sàn
    { const pos = [], uv = [], idx = [];
      for (let i = 0; i <= NS; i++) { const s = st(0.04 + i / NS * 0.92); for (const sd of [-1, 1]) { pos.push(s.x, Math.min(s.top, 90) - 16, sd * s.w * 0.93); uv.push(i / NS * 4, sd > 0 ? 1 : 0); } }
      for (let i = 0; i < NS; i++) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 2, a + 3, a + 1); }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
      g.add(new THREE.Mesh(geo, lam({ map: T.deck }))); }
    // mui đan tre (nửa ống nằm dọc thân, phía lái)
    { const geo = new THREE.CylinderGeometry(118, 118, 330, 18, 1, true, -Math.PI / 2, Math.PI); geo.rotateZ(Math.PI / 2); const m = new THREE.Mesh(geo, lam({ map: T.mat })); m.position.set(-210, 74, 0); g.add(m); g.cabin = m; }
    // cột buồm, buồm cánh dơi
    const mast = new THREE.Group(); mast.position.set(150, 74, 0); g.add(mast); g.mast = mast;
    { const mh = o.broken ? 360 : 820, c = new THREE.Mesh(new THREE.CylinderGeometry(7, 10, mh, 8), lam({ color: 0x4a3420 })); c.position.y = mh / 2; mast.add(c); if (o.broken) mast.rotation.z = 0.55; }
    if (!o.broken) {
      const sh = new THREE.Shape(); sh.moveTo(-40, 90); sh.lineTo(330, 70);
      sh.quadraticCurveTo(360, 360, 300, 700); sh.quadraticCurveTo(140, 790, -30, 760);   // mép trước + đỉnh
      for (let i = 0; i < 6; i++) { const y0 = 760 - i * 112, y1 = y0 - 112; sh.quadraticCurveTo(-110 + (i % 2) * 6, (y0 + y1) / 2 - 10, -44, Math.max(90, y1)); }   // mép sau răng cưa (cánh dơi)
      const geo = new THREE.ShapeGeometry(sh, 10); const p = geo.attributes.position, uv = geo.attributes.uv;
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); uv.setXY(i, (x + 120) / 470, (y - 60) / 740); p.setZ(i, 55 * Math.sin(clamp((x + 60) / 400, 0, 1) * Math.PI) * (0.6 + 0.4 * Math.sin(y / 760 * Math.PI))); }
      geo.computeVertexNormals(); const s = new THREE.Mesh(geo, lam({ map: T.sail })); s.position.set(-150, 20, 0); s.rotation.y = 0.32; mast.add(s); g.sail = s;
      // dây buồm
      const lp = [0, 820, 0, 360, -80, 0, 0, 820, 0, -560, -40, 0, 0, 600, 0, 300, 60, 120];
      const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(lp, 3)); mast.add(new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: 0x2a1a0c })));
    }
    // mắt thuyền hai bên mũi
    for (const sd of [-1, 1]) { const s = st(0.86), m = new THREE.Mesh(new THREE.PlaneGeometry(70, 52), new THREE.MeshLambertMaterial({ map: T.eye, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide }));
      m.position.set(s.x, s.top - 50, sd * (s.w + 3)); m.rotation.y = sd > 0 ? -0.2 : Math.PI + 0.2; if (sd < 0) m.scale.x = -1; g.add(m); }
    // bánh lái, mái chèo
    { const r = new THREE.Mesh(new THREE.BoxGeometry(16, 170, 70), lam({ color: 0x3a2616 })); r.position.set(-505, -10, 0); r.rotation.z = -0.35; g.add(r);
      const oar = new THREE.Mesh(new THREE.CylinderGeometry(5, 5, 420, 6), lam({ color: 0x5a4028 })); oar.position.set(-380, 140, 90); oar.rotation.set(0.9, 0, 0.5); g.add(oar); }
    // đèn lồng đuôi thuyền
    if (!o.broken) { const pole = new THREE.Mesh(new THREE.CylinderGeometry(4, 4, 240, 6), lam({ color: 0x3a2616 })); pole.position.set(-430, 200, 0); g.add(pole);
      const lan = new THREE.Mesh(new THREE.SphereGeometry(20, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffa040 })); lan.position.set(-430, 330, 0); g.add(lan); g.lantern = lan; }
    g.traverse(m => { if (m.isMesh) { m.castShadow = !!o.shadow; m.receiveShadow = false; } });
    return g;
  }
  HK.LINHNAM_BOAT = makeBoat;

  // ======================= BẢN ĐỒ CÕI LĨNH NAM =======================
  const W = 36000, H = 36000, KIT = HK.DTKIT, U = { uT: { value: 0 } }, WATER_Y = 2;
  const R = HK.seeded(1212), sr = (a, b) => a + R() * (b - a), pick = a => a[(R() * a.length) | 0];
  const chaikin = (L, n) => { for (let k = 0; k < n; k++) { const o = [L[0]]; for (let i = 0; i < L.length - 1; i++) { const [ax, az] = L[i], [bx, bz] = L[i + 1]; o.push([ax * 0.75 + bx * 0.25, az * 0.75 + bz * 0.25], [ax * 0.25 + bx * 0.75, az * 0.25 + bz * 0.75]); } o.push(L[L.length - 1]); L = o; } return L; };
  const segD = (x, z, ax, az, bx, bz) => { const vx = bx - ax, vz = bz - az, t = clamp(((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz || 1), 0, 1); return hyp(x - ax - vx * t, z - az - vz * t); };
  function segIndex(L, CAP) {   // khoảng cách tới đường gấp khúc, chia ô cho nhanh (tối đa CAP)
    const S = []; for (const P of L) for (let i = 0; i < P.length - 1; i++) S.push([P[i][0], P[i][1], P[i + 1][0], P[i + 1][1]]);
    const Bk = 800, map = new Map();
    for (const s of S) { const x0 = Math.min(s[0], s[2]) - CAP, x1 = Math.max(s[0], s[2]) + CAP, z0 = Math.min(s[1], s[3]) - CAP, z1 = Math.max(s[1], s[3]) + CAP;
      for (let j = Math.floor(z0 / Bk); j <= Math.floor(z1 / Bk); j++) for (let i = Math.floor(x0 / Bk); i <= Math.floor(x1 / Bk); i++) { const k = j * 1000 + i; if (!map.has(k)) map.set(k, []); map.get(k).push(s); } }
    return (x, z) => { const Ls = map.get(Math.floor(z / Bk) * 1000 + Math.floor(x / Bk)); if (!Ls) return CAP; let b = CAP; for (const s of Ls) { const d = segD(x, z, s[0], s[1], s[2], s[3]); if (d < b) b = d; } return b; };
  }
  // ---- bờ biển (phía đông), đảo, đầm ----
  const coastX = z => 29600 + 1300 * Math.sin(z / 4300 + 0.6) + 520 * Math.sin(z / 1650 + 2.1) + 240 * Math.sin(z / 610) - 1100 * Math.exp(-Math.pow((z - 26500) / 2400, 2));   // vịnh nhỏ ở Bãi Sóng Dạt
  const ISL = [{ x: 33900, z: 9600, r: 1150 }, { x: 32700, z: 31200, r: 520 }, { x: 34800, z: 21400, r: 360 }];   // Hòn Ngư (sào huyệt Ngư Tinh), hai hòn nhỏ
  const seaD = (x, z) => { let d = coastX(z) - x; for (const I of ISL) d = Math.max(d, I.r - hyp(x - I.x, z - I.z)); return d; };   // âm: trong biển
  const DAM = { x: 8400, z: 9200, rx: 3100, rz: 2300 };   // Đầm Xác Cáo
  const damB = (x, z) => { const dx = (x - DAM.x) / DAM.rx, dz = (z - DAM.z) / DAM.rz, a = Math.atan2(dz, dx); return (hyp(dx, dz) - 1 - 0.08 * Math.sin(3 * a + 1) - 0.06 * Math.sin(5 * a + 0.4)) * 2700; };
  const shoreAt = (a, off) => { for (let d = 0; d < 9000; d += 25) { const x = DAM.x + Math.cos(a) * d, z = DAM.z + Math.sin(a) * d; if (damB(x, z) > off) return { x, z }; } return { x: DAM.x, z: DAM.z }; };
  const GOCAO = shoreAt(Math.PI, 1100), LAKER = 1350;   // Gò Cáo: hang Hồ Tinh dưới gò, bờ tây đầm (Hồi 2) — sau q186 nước dâng thành hồ
  let LAKE = false;
  const lakeD = (x, z) => { const a = Math.atan2(z - GOCAO.z, x - GOCAO.x); return hyp(x - GOCAO.x, z - GOCAO.z) - LAKER - 110 * Math.sin(3 * a + 0.7) - 60 * Math.sin(7 * a); };
  const damD = (x, z) => LAKE ? Math.min(damB(x, z), lakeD(x, z) * 1.2) : damB(x, z);
  const waterD = (x, z) => Math.min(seaD(x, z), damD(x, z));
  const inWater = (x, z, pad) => waterD(x, z) < (pad || 0);
  const onIsl = (x, z) => hyp(x - ISL[0].x, z - ISL[0].z) < ISL[0].r - 150;   // Hòn Ngư: lên được bằng thuyền (Hồi 1)
  const PLAY = (x, z) => (x > 1100 && z > 3600 && z < H - 1100 && x < coastX(z) + 200) || onIsl(x, z);
  // ---- địa điểm ----
  const BAI = { x: coastX(26500) - 700, z: 26500 };                    // Bãi Sóng Dạt (thuyền vỡ, nơi tỉnh dậy)
  const SPAWN = { x: BAI.x - 420, z: BAI.z + 160 };
  const WRECK = { x: BAI.x + 260, z: BAI.z - 120 };
  const LANGCHAI = { x: coastX(19800) - 2400, z: 19800, r: 1300 };     // Làng Chài Lạc Việt
  const BENCHAI = { x: coastX(19300) - 640, z: 19300 };                // bến thuyền độc mộc
  const LANGLAC = { x: 15400, z: 17600, r: 2100 };                     // Làng Lạc Việt
  const LOREN = { x: LANGLAC.x + 1300, z: LANGLAC.z + 700 };           // lò rèn
  const MUIDA = { x: coastX(11200) - 500, z: 11200, r: 900 };          // Mũi Đá
  const RUNGCD = { x: 6800, z: 27600, r: 5200 };                       // Rừng Chiên Đàn
  const NUI = { x: 18000, z: 4300 };                                   // chân núi Nghĩa Lĩnh
  const DUA = { x: coastX(23000) - 900, z: 23000, r: 1300 };           // rừng dừa
  const ALTAR = { x: coastX(11400) - 900, z: 11400 };                   // đá thờ trên Mũi Đá (khấn gọi Lạc Long Quân)
  const WOOD = { x: 10300, z: 24700 };                                  // đống gỗ chiên đàn ở bìa rừng
  const NTSPOT = { x: ISL[0].x + 1900, z: ISL[0].z + 260 };            // chỗ Ngư Tinh chết: đầu hóa núi đá
  // ---- Hồi 2 (Đầm Xác Cáo) ----
  const GOF = { x: GOCAO.x - 100, z: GOCAO.z + 760 };                  // bãi trước cửa hang: chỗ đánh Hồ Tinh
  const DAUCHAN = shoreAt(0.72, 360), DAUVET = shoreAt(2.3, 420);       // dấu chân cáo (bờ đông nam), vết cáo (bờ tây nam)
  const LONGTRE = { x: GOCAO.x - 520, z: GOCAO.z + 520 };              // lồng tre nhốt trẻ con dưới gò
  const HAISEN = { x: LANGLAC.x + 980, z: LANGLAC.z + 300 };           // cô gái hái sen (Hồ Tinh hóa người) đứng trong làng Lạc
  // ---- Hồi 3 (Rừng Chiên Đàn) ----
  const CAMP = { x: 9500, z: 25450 };                                   // lán tiều phu ở bìa rừng (cuối đường đất)
  const CDU = (() => { const a = Math.atan2(CAMP.z - RUNGCD.z, CAMP.x - RUNGCD.x); return { x: Math.cos(a), z: Math.sin(a) }; })();
  const rgc = k => ({ x: RUNGCD.x + CDU.x * k, z: RUNGCD.z + CDU.z * k });
  const CDGOC = { x: RUNGCD.x - 600, z: RUNGCD.z + 500 };              // trảng cây chiên đàn nghìn năm (Mộc Tinh)
  // bản 353 (chủ dự án 13/11): vết rễ, giàn chiêng, cây non, cây già đứng dồn một chỗ sát lán → rải ra:
  //   vết rễ lùi sâu vào rừng (cách lán ~1450); vùng Cây Non lệch hẳn một bên trục rừng–lán, vùng Cây Già lệch bên kia và sâu hơn,
  //   hai vùng không chồng nhau, không trùm lên lán, trống đồng hay gốc Đa Ma.
  const CDP = { x: -CDU.z, z: CDU.x }, rgp = (k, q) => ({ x: RUNGCD.x + CDU.x * k + CDP.x * q, z: RUNGCD.z + CDU.z * k + CDP.z * q });   // q: lệch ngang so với trục
  const VETRE = rgc(2000), BIAR = rgp(2100, -1100), GIUAR = rgp(900, 1000), TRONGR = { x: CDGOC.x + CDU.x * 1250, z: CDGOC.z + CDU.z * 1250 };
  const DAMA = { x: RUNGCD.x - CDU.z * 2700, z: RUNGCD.z + CDU.x * 2700 };   // cây đa ma (trùm phụ)
  // ---- Hồi kết (núi Nghĩa Lĩnh) ----
  const NLTOP = { x: NUI.x, z: NUI.z + 900 }, NLBASE = { x: NUI.x + 300, z: NUI.z + 2900 }, NLSUON = { x: NUI.x + 900, z: NUI.z + 1900 };
  let MQ = null;
  const qIdx = id => HK.QUESTS.findIndex(q => q.id === id);
  const curQi = () => { const G = HK.game, s = G && G.dbg ? G.dbg.save() : null; return s && s.q ? s.q.i : -1; };
  function lnSpot(qi) {   // Lạc Nhi đứng đâu theo tiến trình: bãi cát (q164) → làng chài → Hòn Ngư (q174, q175) → làng chài (qi: xem thử ở nhiệm vụ khác)
    const i = qi == null ? curQi() : qi; if (i >= 0 && i <= qIdx('q164')) return { x: SPAWN.x + 160, z: SPAWN.z - 120 };
    if (i >= qIdx('q174') && i <= qIdx('q175')) return { x: ISL[0].x + 60, z: ISL[0].z + 720 };
    if (i >= 0 && (i === qIdx('q186') || i === qIdx('q187'))) return { x: GOCAO.x + 700, z: GOCAO.z + 1560 };
    if (qIdx('q203') >= 0 && i >= qIdx('q203')) return { x: NLTOP.x + 650, z: NLTOP.z + 420 };
    if (i >= 0 && i === qIdx('q202')) return { x: NLSUON.x + 500, z: NLSUON.z + 450 };
    if (qIdx('q198') >= 0 && i >= qIdx('q198') && i <= qIdx('q201')) return { x: NLBASE.x + 300, z: NLBASE.z + 300 };
    if (i >= 0 && (i === qIdx('q196') || i === qIdx('q197'))) return { x: CDGOC.x + 900, z: CDGOC.z + 900 };
    if (qIdx('q188') >= 0 && i >= qIdx('q188') && i < qIdx('q196')) return { x: CAMP.x + 320, z: CAMP.z + 330 };
    if (i >= qIdx('q176') && qIdx('q176') >= 0) return { x: LANGLAC.x + 320, z: LANGLAC.z + 640 };
    return { x: LANGCHAI.x + 360, z: LANGCHAI.z + 420 };
  }
  function llqSpot(qi) { const i = qi == null ? curQi() : qi; if (i >= qIdx('q174') && i <= qIdx('q174')) return { x: ISL[0].x - 300, z: ISL[0].z + 640 };
    if (i >= 0 && i === qIdx('q186')) return { x: GOCAO.x - 620, z: GOCAO.z + 1560 };
    if (i >= 0 && i === qIdx('q196')) return { x: CDGOC.x - 850, z: CDGOC.z + 950 };
    if (i >= 0 && i === qIdx('q202')) return { x: NLSUON.x - 700, z: NLSUON.z + 200 };
    if (qIdx('q203') >= 0 && i >= qIdx('q203')) return { x: NLTOP.x - 650, z: NLTOP.z + 380 };
    return { x: ALTAR.x - 420, z: ALTAR.z + 520 }; }
  // ---- đường đất ----
  const ROADS = [
    [[BAI.x - 380, BAI.z - 60], [coastX(24600) - 1500, 24600], [LANGCHAI.x + 700, LANGCHAI.z + 1100], [LANGCHAI.x + 120, LANGCHAI.z + 260]],
    [[LANGCHAI.x - 260, LANGCHAI.z - 60], [22600, 19000], [19400, 18200], [LANGLAC.x + 700, LANGLAC.z + 80]],
    [[LANGCHAI.x + 300, LANGCHAI.z - 300], [BENCHAI.x - 200, BENCHAI.z - 80]],
    [[LANGCHAI.x + 100, LANGCHAI.z - 500], [coastX(15500) - 1600, 15500], [MUIDA.x - 400, MUIDA.z + 300]],
    [[LANGLAC.x - 100, LANGLAC.z - 700], [16400, 12500], [17300, 8200], [NUI.x, NUI.z + 300]],
    [[LANGLAC.x - 700, LANGLAC.z - 300], [13200, 14600], [DAM.x + 2900, DAM.z + 2500]],
    [[LANGLAC.x - 500, LANGLAC.z + 700], [12400, 21800], [9600, 25200]]
  ].map(L => chaikin(L, 3));
  const roadD = segIndex(ROADS, 1500);
  // ---- vật cản dạng điểm (gò đá) ----
  const zoneOf = [
    { name: 'Bãi Sóng Dạt', x: BAI.x, z: BAI.z, r: 900 }, { name: 'Làng Chài Lạc Việt', x: LANGCHAI.x, z: LANGCHAI.z, r: LANGCHAI.r + 300 },
    { name: 'Bến Thuyền Độc Mộc', x: BENCHAI.x, z: BENCHAI.z, r: 600 }, { name: 'Rừng Dừa Ven Biển', x: DUA.x, z: DUA.z, r: DUA.r + 200 },
    { name: 'Mũi Đá', x: MUIDA.x, z: MUIDA.z, r: MUIDA.r + 300 }, { name: 'Làng Lạc Việt', x: LANGLAC.x, z: LANGLAC.z, r: LANGLAC.r + 300 },
    { name: 'Lò Rèn Lạc Việt', x: LOREN.x, z: LOREN.z, r: 500 }, { name: 'Đầm Xác Cáo', x: DAM.x, z: DAM.z, r: 4400 },
    { name: 'Rừng Chiên Đàn', x: RUNGCD.x, z: RUNGCD.z, r: RUNGCD.r }, { name: 'Chân Núi Nghĩa Lĩnh', x: NUI.x, z: NUI.z + 600, r: 3000 },
    { name: 'Hòn Ngư', x: ISL[0].x, z: ISL[0].z, r: 2200 }, { name: 'Biển Đông', x: 34500, z: 18000, r: 9000 }, { name: 'Cõi Lĩnh Nam', x: W / 2, z: H / 2, r: 60000 }
  ];

  function waterMat(tWM) {
    return new THREE.ShaderMaterial({
      uniforms: Object.assign({ uT: U.uT, uNight: { value: 0 }, tWM: { value: tWM }, uWS: { value: 1 / W } }, THREE.UniformsUtils.clone(THREE.UniformsLib.fog)), fog: true, depthWrite: false, side: THREE.DoubleSide,
      transparent: false, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      vertexShader: 'varying vec3 vW;\n#include <fog_pars_vertex>\nvoid main(){ vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;\n#include <fog_vertex>\n}',
      fragmentShader: ['uniform float uT, uNight; varying vec3 vW;', '#include <fog_pars_fragment>', KIT.WATER_GL, HK.WFX,
        'float rh(vec2 q, float t){ return wn(q * 0.03 + vec2(t * 0.15, t * 0.05)) * 0.6 + wn(q * 0.08 - vec2(t * 0.1, t * 0.25)) * 0.4; }',
        'void main(){ float t = uT * 0.001; vec2 p = vW.xz;',
        '  float d = hkWD(p), en = hkEdgeN(p), ds = d + (en - 0.5) * 34.0;',
        '  float a = smoothstep(-34.0, 26.0, ds); if (a < 0.01) discard;',
        '  float isS = smoothstep(18000.0, 22000.0, p.x);',   // 0 đầm (tây) → 1 biển (đông)
        '  vec2 q = p - vec2(t * 9.0, t * 6.0);',
        '  float h0 = rh(q, t), hx = rh(q + vec2(5.0, 0.0), t), hz = rh(q + vec2(0.0, 5.0), t);',
        '  float swl = sin(p.x * 0.005 - t * 0.9 + wn(p * 0.002) * 6.0) * isS;',
        '  vec3 N = normalize(vec3((h0 - hx) * 1.8 + swl * 0.09, 1.0, (h0 - hz) * 1.8)); vec3 V = normalize(cameraPosition - vW);',
        '  float fr = pow(1.0 - max(dot(N, V), 0.0), 2.0);',
        '  vec3 cS = mix(vec3(0.30, 0.33, 0.20), vec3(0.46, 0.56, 0.46), isS);',   // nông: đầm rêu / cát biển
        '  vec3 cM = mix(vec3(0.20, 0.25, 0.16), vec3(0.16, 0.38, 0.40), isS);',
        '  vec3 cD = mix(vec3(0.11, 0.15, 0.10), vec3(0.05, 0.22, 0.30), isS);',
        '  vec3 c = mix(cS, cM, smoothstep(0.0, 110.0, d)); c = mix(c, cD, smoothstep(90.0, 340.0, d));',
        '  c *= 0.92 + 0.16 * wn(p * 0.005 + 2.0);',
        '  float cl = smoothstep(0.42, 0.86, wn(p * 0.0012 + vec2(t * 0.012, t * 0.005)) * 0.7 + wn(p * 0.004 + 3.0) * 0.3);',
        '  vec3 sky = mix(vec3(0.38, 0.54, 0.60), vec3(0.72, 0.79, 0.80), cl);',
        '  c = mix(c, sky, clamp(0.06 + fr * 0.4 + (N.x * 0.6 - N.z * 0.4) * 0.25, 0.0, 0.5));',
        '  vec3 L = normalize(vec3(-0.4, 0.75, 0.35)); float sp = pow(max(dot(reflect(-L, N), V), 0.0), 80.0);',
        '  c += vec3(1.0, 0.95, 0.8) * sp * 0.55 * (1.0 - uNight) * smoothstep(10.0, 60.0, d);',
        '  float wv = smoothstep(0.8, 1.0, sin(d * 0.07 - t * (1.2 + isS * 0.9) + en * 4.0)) * (1.0 - smoothstep(24.0, 150.0 + isS * 120.0, d)) * smoothstep(4.0, 16.0, d);',
        '  float foam = (1.0 - smoothstep(0.0, 22.0 + isS * 14.0, abs(ds - 8.0 - (5.0 + isS * 9.0) * sin(t * 1.3 + en * 6.0)))) * (0.55 + 0.45 * wn(p * 0.05 + t * 0.2));',
        '  c = mix(c, vec3(0.86, 0.9, 0.88), clamp(wv * (0.1 + isS * 0.22) + foam * (0.22 + isS * 0.24), 0.0, 0.6));',
        '  c = mix(c, c * vec3(0.32, 0.4, 0.62), uNight);',
        '  { float hkA = a * mix(0.6, 0.97, smoothstep(0.0, 150.0, d)); c = hkClear(c, p, t, d, uNight, hkA); gl_FragColor = vec4(c, hkA); }', '#include <fog_fragment>', '}'].join('\n')
    });
  }

  let MAPST = null;   // trạng thái bản đồ đang chơi (khói bếp, sóng…)
  async function build(WD) {
    const scene = HK.R.scene, low = HK.R.GFX.lv === 'thap', SP = HK.SP;
    await SP.load(); SP.clear(); SP.pitch = HK.cam.pitch;
    if (KIT.DT_SPR) { Object.assign(SP.man, KIT.DT_SPR); await KIT.dtAtlas(); }
    if (HK.HL && HK.HL.atlas) { Object.assign(SP.man, HK.HL.HL_SPR); await HK.HL.atlas(); }
    const has = k => !!SP.man[k];
    WD.zones = zoneOf;
    const S = () => HK.game && HK.game.dbg ? HK.game.dbg.save() : null;
    const qi = id => HK.QUESTS.findIndex(q => q.id === id);
    const passed = id => { const s = S(), i = qi(id); return !!(s && s.q && i >= 0 && i < s.q.i); };

    // ---- mặt nạ nền ----
    const MS = low ? 640 : 1152, ma = new Uint8ClampedArray(MS * MS * 4), mb = new Uint8ClampedArray(MS * MS * 4);
    const yards = [[LANGCHAI.x, LANGCHAI.z, 1050, 0.55], [BENCHAI.x - 100, BENCHAI.z, 520, 0.35], [LANGLAC.x, LANGLAC.z, 1700, 0.5], [LOREN.x, LOREN.z, 380, 0.85], [BAI.x - 200, BAI.z, 500, 0.25]];
    const px = (i, j) => {
      const x = (i + 0.5) / MS * W, z = (j + 0.5) / MS * H, p = (j * MS + i) * 4;
      const f1 = HK.fbm(x / 1500 + 4, z / 1500 - 2, 3), f2 = HK.fbm(x / 1100 + 13, z / 1100 - 4, 3), f3 = HK.fbm(x / 520 - 3, z / 520 + 11, 2);
      let dark = sm(0.0, 0.36, f1) * 0.55;
      dark += 0.32 * sm(RUNGCD.r + 400, RUNGCD.r - 1800, hyp(x - RUNGCD.x, z - RUNGCD.z));   // rừng già
      if (z < 6500) dark += 0.3 * sm(6500, 3800, z);                                            // chân núi
      dark += 0.2 * HK.softOut(PLAY, x, z);
      let dry = Math.max(sm(0.15, 0.45, f2) * 0.5, sm(0.3, 0.55, f3) * 0.3), dirt = sm(0.5, 0.7, f3) * 0.16;
      const cx = coastX(z), sd = seaD(x, z);
      const sand = Math.max(sm(cx - 2300 - 500 * f2, cx - 1150, x) * (1 - 0.2 * sm(0.4, 0.7, f3)), sm(700, 120, sd));
      dry = HK.lerp(dry, 0.95, sand); dirt = HK.lerp(dirt, 0.6, sand); dark *= 1 - 0.85 * sand;
      for (const y of yards) { const d = hyp(x - y[0], (z - y[1]) * 1.2); if (d < y[2]) dirt = Math.max(dirt, sm(y[2], y[2] * 0.4, d) * y[3] * (0.8 + 0.2 * HK.noise(x / 240, z / 240))); }
      const rd = roadD(x, z), rw = 64 + 14 * HK.noise(x / 420 + 1.3, z / 420 - 7.1), rs = rw - rd;
      let mud = 0, wet = 0, wd0 = waterD(x, z);
      if (wd0 < 340) wd0 += 18 * HK.noise(x / 300 + 3.7, z / 300 - 1.9) + 6 * HK.noise(x / 95 - 8.1, z / 95 + 2.3);
      const swamp = damD(x, z);
      if (swamp < 900) { const k = sm(900, 0, swamp); mud = Math.max(mud, k * 0.7); wet = Math.max(wet, k * 0.6); dark = Math.max(dark, 0.35 * k); dry *= 1 - 0.6 * k; }
      if (sd < 300) wet = Math.max(wet, sm(300, 0, sd) * 0.7);   // cát ướt mép nước
      { const cd = hyp(x - CDGOC.x, (z - CDGOC.z - 300) * 1.1); if (cd < 1500) { const k = sm(1500, 300, cd) * (0.7 + 0.3 * HK.noise(x / 300, z / 300)); dark = Math.max(dark, 0.38 * k); mud = Math.max(mud, 0.3 * k); dry *= 1 - 0.4 * k; } }   // trảng chiên đàn: đất tối
      if (!LAKE) { const gd = hyp(x - GOCAO.x, (z - GOCAO.z - 250) * 1.15); if (gd < 1400) { const k = sm(1400, 350, gd) * (0.75 + 0.25 * HK.noise(x / 260, z / 260)); dark = Math.max(dark, 0.42 * k); mud = Math.max(mud, 0.45 * k); dry *= 1 - 0.5 * k; } }   // Gò Cáo: đất bùn tối
      if (wd0 < 0) { mud = swamp < 0 ? 1 : 0.4; wet = 0.8; }
      ma[p] = clamp(dark, 0, 1) * 255; ma[p + 1] = clamp(dry, 0, 1) * 255; ma[p + 2] = clamp(dirt, 0, 1) * 255; ma[p + 3] = clamp((rs + 60) / 180, 0, 1) * 255 * (1 - 0.6 * sand);
      mb[p] = mud * 255; mb[p + 1] = wet * 255; mb[p + 2] = clamp((120 - waterD(x, z)) / 480, 0, 1) * 255; mb[p + 3] = 0;
    };
    LAKE = passed('q186');
    for (let j = 0; j < MS; j++) for (let i = 0; i < MS; i++) px(i, j);
    HK.blurMask(ma, MS, W, [0, 1, 2], 110); HK.blurMask(mb, MS, W, [0, 1], 70);   // bản 391: mảng nền loang dần
    const maskA = new THREE.DataTexture(ma, MS, MS, THREE.RGBAFormat), maskB = new THREE.DataTexture(mb, MS, MS, THREE.RGBAFormat);
    for (const t of [maskA, maskB]) { t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; }
    const gpl = new THREE.PlaneGeometry(W, H); gpl.rotateX(-Math.PI / 2); gpl.translate(W / 2, 0, H / 2);
    const ground = new THREE.Mesh(gpl, KIT.groundMaterial(maskA, maskB, { k: W / 512 })); ground.receiveShadow = true; ground.renderOrder = -2; scene.add(ground); WD.ground = ground;
    const far = new THREE.Mesh(new THREE.PlaneGeometry(110000, 110000).rotateX(-Math.PI / 2).translate(W / 2, -6, H / 2), new THREE.MeshLambertMaterial({ color: 0x3e5a3a, depthWrite: false }));
    far.renderOrder = -3; scene.add(far);
    WD.mask = { a: ma, b: mb, n: MS };
    // ---- nước: biển phía đông, Đầm Xác Cáo ----
    const wm = waterMat(maskB); HK.on('night', k => wm.uniforms.uNight.value = k);
    for (const [x0, z0, x1, z1] of [[25500, -8000, W + 14000, H + 8000], [DAM.x - DAM.rx - 2800, DAM.z - DAM.rz - 1200, DAM.x + DAM.rx + 900, DAM.z + DAM.rz + 1200]]) {
      const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0); g.rotateX(-Math.PI / 2); g.translate((x0 + x1) / 2, WATER_Y, (z0 + z1) / 2); const m = new THREE.Mesh(g, wm); m.renderOrder = -1.2; m.frustumCulled = false; scene.add(m); }
    WD.blockFn((x, z) => inWater(x, z, -25));
    WD.blockFn((x, z) => !PLAY(x, z));

    // ======================= CẢNH VẬT (ảnh) =======================
    const ADJK = { build: 1.0, prop: 1, tree: 0.93, bamboo: 0.93, bush: 0.85, grass: 0.75, flat: 1 };
    const ITEMS = [], KEYP = [];
    for (const p of [BAI, SPAWN, WRECK, LANGCHAI, BENCHAI, LANGLAC, LOREN, MUIDA, GOF, DAUCHAN, DAUVET, HAISEN, CAMP, CDGOC, VETRE, TRONGR, NLTOP, NLBASE, NLSUON]) KEYP.push([p.x, p.z]);
    for (const L of ROADS) for (let i = 0; i < L.length; i += 3) KEYP.push(L[i]);
    const hides = (k, x, z, s) => { const e = SP.man[k]; if (!e) return false; const w = e.w * s * 0.36, d = e.h * s * 0.88 / 0.613; return KEYP.some(p => Math.abs(p[0] - x) < w && p[1] < z - 20 && p[1] > z - d); };
    const A = (k, x, z, o) => { o = o || {}; if (!has(k)) return null; const e = SP.man[k];
      if ((o.tall || /^hl_nui/.test(k)) && !o.nohide && hides(k, x, z, o.s || 1)) return null;
      const raw = /^(hl_|dc_hl_)/.test(k), o2 = Object.assign(raw ? { raw: true } : {}, o, { s: (o.s || 1) * (raw ? 1 : ADJK[e.k] || 1) });
      const it = SP.add(k, x, z, o2); if (!it) return null; const d = { key: k, x, z, s: it.s, flip: it.flip, e: it.e, o }; ITEMS.push(d); return d; };
    const FREE = new Map(), cellK = (x, z) => Math.floor(x / 160) + ',' + Math.floor(z / 160);
    const mark = (x, z, r) => { for (let i = Math.floor((x - r) / 160); i <= Math.floor((x + r) / 160); i++) for (let j = Math.floor((z - r) / 160); j <= Math.floor((z + r) / 160); j++) FREE.set(i + ',' + j, 1); };
    const free = (x, z) => !FREE.has(cellK(x, z));
    for (const [x, z, r] of [[SPAWN.x, SPAWN.z, 420], [WRECK.x, WRECK.z, 720], [LANGCHAI.x, LANGCHAI.z, 560], [BENCHAI.x, BENCHAI.z, 300], [LANGLAC.x, LANGLAC.z, 700], [LOREN.x, LOREN.z, 240], [WOOD.x, WOOD.z + 150, 700], [WOOD.x, WOOD.z + 900, 750], [ALTAR.x, ALTAR.z + 150, 420], [LOREN.x + 480, LOREN.z + 340, 340], [GOCAO.x, GOCAO.z + 450, 980], [GOCAO.x, GOCAO.z + 1560, 800], [DAUCHAN.x, DAUCHAN.z + 100, 380], [DAUVET.x, DAUVET.z + 100, 380], [HAISEN.x, HAISEN.z + 100, 300], [CAMP.x + 100, CAMP.z + 300, 1050], [CDGOC.x, CDGOC.z + 300, 1550], [VETRE.x, VETRE.z + 80, 320], [TRONGR.x, TRONGR.z + 80, 340], [DAMA.x, DAMA.z + 200, 600], [NLTOP.x, NLTOP.z + 150, 1100], [NLBASE.x, NLBASE.z + 100, 750], [NLSUON.x, NLSUON.z + 100, 650]]) mark(x, z, r);
    const okSpot = (x, z, rd) => PLAY(x, z) && !inWater(x, z, 60) && roadD(x, z) > (rd || 90) && !WD.blocked(x, z) && free(x, z);
    const D = (k, x, z, s) => A(k, x, z, { block: false, s: s || sr(0.8, 1.15), flip: R() < 0.5 });

    // ---- núi phía bắc (Nghĩa Lĩnh) và dải núi xa tây bắc ----
    { const NK = ['hl_nui0', 'hl_nui1', 'hl_nui2', 'hl_nui4', 'hl_nui6', 'hl_nui5', 'hl_nui7'].filter(has);
      if (NK.length) for (let x = 400; x < coastX(2000) - 600; x += sr(700, 1100)) { const z = sr(1400, 2900) + (Math.abs(x - NUI.x) < 2600 ? -500 : 0), k = Math.abs(x - NUI.x) < 1800 ? 'hl_nui1' : pick(NK); A(k, x, z, { s: sr(1.0, 1.5) * (Math.abs(x - NUI.x) < 1800 ? 1.35 : 1), flip: R() < 0.5, block: false, nohide: true }); }
      if (NK.length) for (let z = 4400; z < 15000; z += sr(900, 1300)) A(pick(NK), sr(200, 700), z, { s: sr(0.9, 1.3), flip: R() < 0.5, block: false, nohide: true }); }
    // ---- bờ biển: dừa, đá, cỏ ven cát ----
    const ROCKS = ['hl_da0', 'hl_da1', 'hl_da2', 'hl_da3', 'hl_da5', 'hl_reu0', 'hl_reu1', 'da_reu'].filter(has);
    for (let z = 4000; z < H - 1300; z += sr(260, 460)) {
      const cx = coastX(z); if (Math.abs(z - BENCHAI.z) < 420) continue;
      const x = cx - sr(520, 1900); if (!okSpot(x, z, 120)) continue;
      if (A(R() < 0.6 ? 'dua2' : 'dua1', x, z, { s: sr(0.95, 1.3), flip: R() < 0.5 })) mark(x, z, 120);
      if (R() < 0.35) { const x2 = cx - sr(1500, 2300); if (okSpot(x2, z + 80, 120) && A(pick(['chuoi1', 'chuoi2', 'dua1', 'xanh3', 'caynho']), x2, z + 80, { s: sr(0.9, 1.1), flip: R() < 0.5 })) mark(x2, z + 80, 120); }
      if (R() < 0.22 && ROCKS.length) { const x3 = cx - sr(60, 380); if (!inWater(x3, z, 20) && free(x3, z)) D(pick(ROCKS), x3, z + sr(-80, 80), sr(0.6, 1.1)); }
      if (R() < 0.5) D(pick(['co1', 'co2', 'bui2', 'lau1']), cx - sr(900, 1500), z + sr(-120, 120), sr(0.7, 1));
    }
    // rừng dừa dày cạnh bãi
    for (let i = 0; i < 46; i++) { const a = R() * TAU, d = Math.sqrt(R()) * DUA.r, x = DUA.x + Math.cos(a) * d, z = DUA.z + Math.sin(a) * d * 1.3; if (x > coastX(z) - 420 || !okSpot(x, z, 110)) continue; if (A(R() < 0.5 ? 'dua1' : 'dua2', x, z, { s: sr(0.9, 1.25), flip: R() < 0.5 })) mark(x, z, 110); }
    // Mũi Đá: đá lớn ra sát biển
    for (let i = 0; i < 26 && ROCKS.length; i++) { const a = R() * TAU, d = Math.sqrt(R()) * MUIDA.r, x = MUIDA.x + 500 + Math.cos(a) * d, z = MUIDA.z + Math.sin(a) * d; if (seaD(x, z) < -260) continue; A(pick(ROCKS.concat(['hl_da6', 'hl_da4'].filter(has))), x, z, { s: sr(0.8, 1.5), flip: R() < 0.5, block: seaD(x, z) > 30 }); }
    // đảo: Hòn Ngư (núi đá giữa biển), hai hòn nhỏ
    { const I = ISL[0]; for (const [dx, dz, k, s] of [[-200, 140, 'hl_nui3', 1.5], [260, -60, 'hl_nui4', 1.25], [-560, -200, 'hl_nui5', 1.0], [520, 260, 'hl_da6', 1.6], [-700, 300, 'hl_da0', 1.4], [660, 620, 'hl_da3', 1.3], [-480, 760, 'hl_reu0', 1.1]]) A(k, I.x + dx, I.z + dz, { s, block: false, nohide: true });
      if (passed('q174')) A('hl_nui3', NTSPOT.x, NTSPOT.z, { s: 1.6, block: false, nohide: true, flip: true }); }
    for (const I of ISL.slice(1)) for (const [dx, dz, k, s] of [[0, 0, 'hl_da6', 1.4], [-200, 120, 'hl_da0', 1.1], [180, 160, 'hl_da2', 1.2]]) A(k, I.x + dx, I.z + dz, { s, block: false });
    // đá lấm tấm dưới mép nước
    for (let i = 0; i < 70 && has('da_nuoc'); i++) { const z = sr(4500, H - 1500), x = coastX(z) + sr(-60, 160); A(pick(['da_nuoc', 'da_suoi']), x, z, { s: sr(0.8, 1.4), block: false }); }

    // ---- Bãi Sóng Dạt: xác thuyền (3D), mảnh gỗ, lưới rách, giỏ trôi dạt ----
    const wreck = makeBoat({ broken: true }); wreck.position.set(WRECK.x, 16, WRECK.z); wreck.rotation.set(0.08, -0.55, 0.32); wreck.scale.setScalar(0.62); scene.add(wreck);
    WD.blockCircle && WD.blockCircle(WRECK.x, WRECK.z, 210);
    for (const [dx, dz, k, s, f] of [[-160, -460, 'coc_go', 0.8, 0], [-300, 420, 'goc_cay', 0.9, 1], [160, 330, 'ro_tre', 0.7, 0], [-80, 640, 'luoi_ca', 0.8, 1], [420, 250, 'goc_cay', 0.7, 0], [240, 600, 'da_reu', 0.8, 1]])
      A(k, WRECK.x + dx, WRECK.z + dz, { s, flip: !!f, block: false });

    // ---- Làng Chài Lạc Việt: nhà sàn quanh sân trống đồng; lưới, giàn phơi cá, chum nước, thuyền độc mộc ----
    const HOUSE = ['nha_san', 'nt_dan1', 'nt_dan2', 'nha_san', 'nt_dan2', 'nt_dan1', 'nha_san'];
    const CHAI_H = [];
    { const C = LANGCHAI;
      A('trong_dong', C.x, C.z - 60, { rk: 0.9 }); A('bep_lua', C.x - 260, C.z + 180, { block: false }); A('bep_lua', C.x + 300, C.z + 120, { block: false });
      A('totem1', C.x - 340, C.z + 620, { s: 1.0 }); A('totem1', C.x + 340, C.z + 620, { s: 1.0, flip: true });
      const ring = [[-2.6, 900], [-2.0, 980], [-1.35, 1000], [-0.7, 960], [-3.3, 940], [0.15, 980], [2.75, 1020]];
      ring.forEach(([a, d], i) => { const x = C.x + Math.cos(a) * d, z = C.z + Math.sin(a) * d * 0.72; if (inWater(x, z, 300)) return; const k = HOUSE[i % HOUSE.length]; if (A(k, x, z, { s: k === 'nha_san' ? 0.82 : 0.95, flip: Math.cos(a) > 0 })) { mark(x, z, 380); CHAI_H.push({ x, z }); } });
      for (const h of CHAI_H) { for (const [dx, dz, k] of [[sr(-260, 260), sr(220, 300), pick(['chum_nuoc', 'ro_tre', 'day_phoi'])], [sr(-300, 300), sr(240, 330), pick(['rao_tre', 'chum_nuoc', 'goc_cay'])]]) if (okSpot(h.x + dx, h.z + dz, 60)) { D(k, h.x + dx, h.z + dz, 0.9); mark(h.x + dx, h.z + dz, 80); } }
      for (const [dx, dz] of [[-700, 420], [680, 380], [-180, 760], [960, -120]]) if (okSpot(C.x + dx, C.z + dz, 60)) { A(pick(['day_phoi', 'luoi_ca']), C.x + dx, C.z + dz, { block: false, flip: R() < 0.5 }); mark(C.x + dx, C.z + dz, 140); }
      for (let i = 0; i < 18; i++) { const a = sr(0, TAU), d = sr(1150, 1700), x = C.x + Math.cos(a) * d, z = C.z + Math.sin(a) * d * 0.8; if (okSpot(x, z, 120) && A(pick(['dua1', 'dua2', 'chuoi1', 'chuoi2', 'tre1', 'xanh3']), x, z, { s: sr(0.9, 1.15), flip: R() < 0.5 })) mark(x, z, 120); }
    }
    // bến thuyền: thuyền độc mộc kéo lên cát, cọc buộc, lưới
    for (const [dx, dz, k, f] of [[-120, -260, 'thuyen_chai', 0], [140, -60, 'thuyen_chai', 1], [-60, 180, 'thuyen_mai', 0], [260, 300, 'thuyen_chai', 1], [-360, 40, 'luoi_ca', 0], [-420, 340, 'coc_go', 1]])
      { const x = BENCHAI.x + dx, z = BENCHAI.z + dz; if (!inWater(x, z, 0)) A(k, x, z, { block: false, flip: !!f, s: k === 'thuyen_mai' ? 0.8 : 0.95 }); }

    // ---- Làng Lạc Việt (giữa đồng): nhà cộng đồng, nhà sàn, lò rèn, chòi canh ----
    const LAC_H = [];
    { const C = LANGLAC;
      A('nt_congdong', C.x, C.z - 420, { s: 1.15 }); mark(C.x, C.z - 420, 420);
      A('trong_dong', C.x + 40, C.z + 220, { rk: 0.9 }); A('totem2', C.x - 380, C.z + 260); A('totem2', C.x + 460, C.z + 260, { flip: true }); A('hac_dong', C.x - 120, C.z + 480);
      A('nt_loren', LOREN.x, LOREN.z, { s: 1.0 }); A('bep_lua', LOREN.x - 240, LOREN.z + 160, { block: false }); A('coc_go', LOREN.x + 260, LOREN.z + 200, { block: false });
      A('nt_thapcanh', C.x - 1700, C.z - 900, { s: 0.85 }); A('nt_thapcanh', C.x + 1800, C.z - 1100, { s: 0.85, flip: true });
      A('kho_lua', C.x - 1100, C.z + 900); A('gieng_co', C.x + 700, C.z + 760);
      for (let i = 0; i < 16; i++) { const a = -Math.PI + i / 16 * TAU + sr(-0.1, 0.1), d = sr(1150, 1750), x = C.x + Math.cos(a) * d, z = C.z + Math.sin(a) * d * 0.75; if (!okSpot(x, z, 260) || hides('nha_san', x, z, 0.85)) continue; const k = pick(HOUSE); if (A(k, x, z, { s: k === 'nha_san' ? 0.85 : 0.95, flip: Math.cos(a) > 0 })) { mark(x, z, 400); LAC_H.push({ x, z }); } }
      for (const h of LAC_H) for (const k of [pick(['chum_nuoc', 'ro_tre', 'dong_rom']), pick(['rao_tre', 'day_phoi', 'chum_nuoc'])]) { const x = h.x + sr(-280, 280), z = h.z + sr(220, 320); if (okSpot(x, z, 60)) { D(k, x, z, 0.9); mark(x, z, 80); } }
    }
    // ---- Đầm Xác Cáo: lau sậy, sen, cây chết ven đầm ----
    for (let i = 0; i < 260; i++) { const a = R() * TAU, k = sr(0.82, 1.18), x = DAM.x + Math.cos(a) * DAM.rx * k, z = DAM.z + Math.sin(a) * DAM.rz * k, d = damD(x, z);
      if (d < -260 || d > 520) continue; if (d < 0) A(pick(['lau_nuoc', 'sen', 'sung', 'lau_nuoc']), x, z, { block: false, s: sr(0.8, 1.2), flip: R() < 0.5 }); else if (free(x, z)) A(pick(['lau1', 'lau2', 'lau_nuoc', 'goc_cay', 'bui3']), x, z, { block: false, s: sr(0.8, 1.2), flip: R() < 0.5 }); }
    for (let i = 0; i < 24; i++) { const a = R() * TAU, x = DAM.x + Math.cos(a) * (DAM.rx + sr(500, 1300)), z = DAM.z + Math.sin(a) * (DAM.rz + sr(400, 1100)); if (okSpot(x, z, 120)) { if (A(pick(['lieu', 'gao', 'da', 'xanh2']), x, z, { s: sr(0.9, 1.2), flip: R() < 0.5 })) mark(x, z, 130); } }
    // ---- Rừng Chiên Đàn và rừng thưa khắp nơi ----
    const BIG = ['xanh1', 'xanh2', 'gao', 'da', 'hoe', 'sw_cayto', 'bang', 'xanh3'].filter(has), BAMB = ['tre1', 'tre2', 'tre3', 'tre5'].filter(has);
    for (let i = 0; i < (low ? 220 : 420); i++) { const a = R() * TAU, d = Math.sqrt(R()) * RUNGCD.r, x = RUNGCD.x + Math.cos(a) * d, z = RUNGCD.z + Math.sin(a) * d * 0.9; if (!okSpot(x, z, 140)) continue; if (A(R() < 0.18 ? pick(BAMB) : pick(BIG), x, z, { s: sr(1.0, 1.4), flip: R() < 0.5 })) mark(x, z, 150); }
    for (let i = 0; i < (low ? 160 : 320); i++) { const x = sr(1300, 26000), z = sr(4000, 6800); if (!okSpot(x, z, 140)) continue; if (A(pick(BIG.concat(BAMB)), x, z, { s: sr(0.95, 1.3), flip: R() < 0.5 })) mark(x, z, 150); }
    // ---- lấp chỗ trống: lùm cây, bụi, cỏ ----
    { const RF = HK.seeded(5150), rf = (a, b) => a + RF() * (b - a), pf = Lr => Lr[(RF() * Lr.length) | 0];
      const FRUIT = ['chuoi1', 'chuoi2', 'dua1', 'caynho', 'xanh3'].filter(has);
      for (let i = 0; i < (low ? 380 : 760); i++) { const x = rf(1300, 28500), z = rf(6800, H - 1300); if (x > coastX(z) - 1500 || !okSpot(x, z, 120)) continue;
        const near = hyp(x - LANGLAC.x, z - LANGLAC.z) < LANGLAC.r + 300 || hyp(x - LANGCHAI.x, z - LANGCHAI.z) < 1500; if (near && RF() < 0.7) continue;
        const k = RF() < 0.12 ? pf(BAMB) : RF() < 0.3 ? pf(FRUIT) : pf(BIG); if (A(k, x, z, { s: rf(0.85, 1.2), flip: RF() < 0.5 })) mark(x, z, 120); }
      for (let i = 0; i < (low ? 500 : 1100); i++) { const x = rf(1300, 30000), z = rf(4200, H - 1200); if (!PLAY(x, z) || inWater(x, z, 30) || roadD(x, z) < 70 || !free(x, z)) continue;
        const beach = x > coastX(z) - 1300; A(beach ? pf(['co1', 'bui2', 'lau1']) : pf(['co1', 'co2', 'co3', 'bui2', 'bui3', 'hoacuc', 'hoatrang', 'sw_duongxi', 'bui1']), x, z, { block: false, s: rf(0.7, 1.1), flip: RF() < 0.5 }); }
    }
    // ---- Hồi 1: đá thờ Mũi Đá, đống gỗ chiên đàn, đe rèn, thuyền lớn ở bến ----
    for (const [k, dx, dz, o] of [['hac_dong', -40, 120, {}], ['da_reu', -220, 60, { s: 1.2 }], ['bep_lua', 120, 200, { block: false }], ['hl_da4', -340, -60, { s: 0.9 }]]) A(k, ALTAR.x + dx, ALTAR.z + dz, o);
    for (const [k, dx, dz, o] of [['goc_cay', 0, -40, { s: 1.3 }], ['cui', 200, 40, { block: false }], ['cui', -220, 60, { block: false, flip: true }], ['goc_cay', 140, -200, {}]]) A(k, WOOD.x + dx, WOOD.z + dz, o);
    A('gia_vk', LOREN.x + 460, LOREN.z + 160, { s: 0.9 }); A('coc_go', LOREN.x + 560, LOREN.z + 380, { block: false, s: 0.7 });
    if (passed('q170')) { const bb = makeBoat({}); bb.position.set(BENCHAI.x + 420, 0, BENCHAI.z - 360); bb.rotation.y = 0.5; bb.scale.setScalar(0.8); scene.add(bb); }
    // ---- Hồi 2: Gò Cáo (hang Hồ Tinh), lồng tre, dấu chân; sương mù trên đầm ----
    const mist = [];
    if (!LAKE) {
      const G0 = GOCAO;
      A('hl_hang', G0.x, G0.z, { s: 1.15, nohide: true }); A('hl_reu0', G0.x - 520, G0.z - 60, { s: 1.25, nohide: true }); A('hl_da6', G0.x + 470, G0.z - 120, { s: 1.15, nohide: true });
      for (const [dx, dz, k, sc, f] of [[-300, 240, 'hl_da3', 0.8, 0], [360, 260, 'goc_cay', 1.1, 1], [-700, 200, 'lau1', 1, 0], [640, 120, 'lau2', 1, 1], [-120, 330, 'bui3', 0.8, 0], [200, -260, 'lau_nuoc', 1.1, 1], [-860, -200, 'goc_cay', 0.9, 0], [-980, 520, 'lau2', 1.1, 0], [900, 560, 'lau1', 1.0, 1], [-640, 1080, 'goc_cay', 1.0, 1], [820, 1180, 'bui3', 0.9, 0], [-1100, 900, 'lau_nuoc', 1, 1], [480, 900, 'co2', 0.8, 0], [-360, 1240, 'lau1', 0.9, 1]])
        A(k, G0.x + dx, G0.z + dz, { s: sc, flip: !!f, block: false });
      for (const [dx, dz, k, f] of [[0, 0, 'rao_coc', 0], [190, 90, 'ro_tre', 1], [-170, 100, 'ro_tre', 0]]) A(k, LONGTRE.x + dx, LONGTRE.z + dz, { block: false, flip: !!f, s: 0.85 });
      for (const [dx, dz] of [[-60, 40], [90, -30], [180, 70]]) A('co1', DAUCHAN.x + dx, DAUCHAN.z + dz, { block: false, s: 0.7 });
      const mt = cvTex(128, 64, (g, w, h) => { for (let i = 0; i < 14; i++) { const x = w * (0.2 + 0.6 * Math.random()), y = h * (0.35 + 0.3 * Math.random()), r = h * (0.25 + 0.2 * Math.random()), gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,0.32)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); } });
      const RM = HK.seeded(4411);
      for (let i = 0; i < (low ? 16 : 30); i++) {
        const a = RM() * TAU, k = 0.25 + RM() * 1.05, x = DAM.x + Math.cos(a) * DAM.rx * k - (i % 4 === 0 ? 1600 : 0), z = DAM.z + Math.sin(a) * DAM.rz * k;
        const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: mt, color: 0xdfe8e2, transparent: true, opacity: 0, depthWrite: false })); const w0 = 1300 + RM() * 1200;
        sp.scale.set(w0, w0 * 0.42, 1); sp.position.set(x, 50 + RM() * 110, z); sp.renderOrder = 3; scene.add(sp); mist.push({ sp, x, z, ph: RM() * TAU, sp0: 0.00006 + RM() * 0.00008, a0: 0.18 + RM() * 0.16 });
      }
    } else for (const [dx, dz, k, sc] of [[0, 0, 'sen', 1.1], [-300, 200, 'sung', 1], [260, -180, 'sen', 1], [-520, -260, 'lau_nuoc', 1.1], [480, 320, 'sen', 0.9]]) A(k, GOCAO.x + dx, GOCAO.z + dz, { s: sc, block: false });   // hang cáo đã chìm: sen mọc
    // ---- Hồi 3: lán tiều phu, giàn chiêng, đống nhựa thông, trống đồng giữa rừng, cây chiên đàn nghìn năm ----
    { const C0 = CAMP;
      A('nt_dan1', C0.x + 60, C0.z - 300, { s: 0.85 }); A('trong_cai', C0.x - 560, C0.z + 220, { s: 0.95, nohide: true }); A('cot_co', C0.x - 740, C0.z + 140, { block: false });
      A('bep_lua', C0.x + 800, C0.z + 410, { block: false }); A('cui', C0.x + 920, C0.z + 360, { block: false }); A('cui', C0.x + 700, C0.z + 500, { block: false, flip: true });
      A('trong_dong', TRONGR.x, TRONGR.z, { s: 0.9, nohide: true });
      for (const [dx, dz] of [[-60, 30], [80, -20], [160, 60]]) A('goc_cay', VETRE.x + dx, VETRE.z + dz, { s: 0.45, block: false, flip: dx > 0 });
      if (!passed('q196')) { A(has('sw_cayto') ? 'sw_cayto' : 'gao', CDGOC.x, CDGOC.z, { s: 2.5, nohide: true }); for (const [dx, dz, f] of [[-460, 160, 0], [420, 200, 1], [-240, 360, 1], [300, 380, 0]]) A('goc_cay', CDGOC.x + dx, CDGOC.z + dz, { s: 1.5, block: false, flip: !!f }); }
      else { A('goc_cay', CDGOC.x, CDGOC.z, { s: 2.3, nohide: true }); for (const [dx, dz, k] of [[-260, 220, 'bui3'], [240, 260, 'co2'], [60, 380, 'bui3'], [-420, -40, 'co2']]) A(k, CDGOC.x + dx, CDGOC.z + dz, { block: false }); }
      A('xanh3', DAMA.x, DAMA.z - 80, { s: 1.9, nohide: true }); }
    // ---- Hồi kết: đỉnh Nghĩa Lĩnh (đá thiêng, đèn đá), chân núi (trại Hắc Vân, chum yêu khí) ----
    { const T = NLTOP; A('da_reu', T.x, T.z, { s: 1.15, block: false, nohide: true });
      for (const [dx, dz, k, f] of [[-560, -260, 'den_da', 0], [560, -260, 'den_da', 1], [-820, 60, 'hl_da3', 0], [840, 80, 'hl_da6', 1], [-300, -480, 'bui3', 0], [320, -500, 'co2', 1]]) A(k, T.x + dx, T.z + dz, { block: k.startsWith('hl_'), flip: !!f, s: 0.95 });
      if (!passed('q203')) { for (const [dx, dz, f] of [[-160, 0, 0], [0, 40, 1], [170, 10, 0]]) A('chum_nuoc', NLBASE.x - 500 + dx, NLBASE.z + 200 + dz, { block: false, flip: !!f, s: 1.1 });
        for (const [dx, dz] of [[-700, -200], [650, -260]]) A('cot_co', NLBASE.x + dx, NLBASE.z + dz, { block: false }); } }

    // ======================= NGƯỜI =======================
    const woke = passed('q164'), LNP = lnSpot(), LQP = llqSpot();
    WD.npcs = [
      { id: 'lacnhi', name: LN, x: LNP.x, z: LNP.z, face: woke ? -0.4 : -1.1, body: 'glb/lacnhi1', q: 1, fixed: true },
      { id: 'giachai', name: 'Già Làng Chài', x: LANGCHAI.x - 150, z: LANGCHAI.z + 260, face: 0.2, body: 'glb/cugia', q: 1 },
      { id: 'bachai', name: 'Bà Vá Lưới', x: LANGCHAI.x + 720, z: LANGCHAI.z + 470, face: -0.5, body: 'glb/lacnu', q: 1 },
      { id: 'traichai', name: 'Trai Làng Chài', x: BENCHAI.x - 260, z: BENCHAI.z + 120, face: 0.6, body: 'glb/lactuong', q: 1 },
      { id: 'thorenlv', name: 'Thợ Rèn Lạc Việt', x: LOREN.x - 280, z: LOREN.z + 400, face: 0.1, body: 'glb/thoren', q: 1 },
      { id: 'tulac', name: 'Bồ Chính Làng Lạc', x: LANGLAC.x - 160, z: LANGLAC.z + 40, face: 0.2, body: 'glb/lactuong', q: 1 },
      { id: 'lacquanln', name: 'Lạc Long Quân', x: LQP.x, z: LQP.z, face: 0.4, body: 'glb/lacquan', q: 1, fixed: true },
      { id: 'thuyenhon', name: 'Thuyền Ra Hòn Ngư', x: BENCHAI.x + 120, z: BENCHAI.z - 120, face: -0.8, body: 'glb/onglai', q: 1,
        travel: { map: 'linhnam', entry: 'honngu', need: 'q173', ask: 'Chèo thuyền lớn ra Hòn Ngư?', sub: 'Thuyền gỗ chiên đàn rẽ sóng ra khơi, chừng nửa buổi là tới đảo đá.', yes: 'Ra khơi', lines: [['Thuyền Ra Hòn Ngư', 'Thuyền chắc rồi, sóng to mấy cũng không lật.']] } },
      { id: 'thuyenve', name: 'Thuyền Về Làng Chài', x: ISL[0].x + 420, z: ISL[0].z + 880, face: -0.4, body: 'glb/onglai', q: 1,
        travel: { map: 'linhnam', entry: 'benchai', need: 'q173', ask: 'Theo thuyền về bến làng chài?', sub: 'Thuyền xuôi gió về bờ.', yes: 'Về bờ', lines: [['Thuyền Về Làng Chài', 'Người muốn về bờ thì lên thuyền.']] } }
    ];
    WD.npcs.push({ id: 'melac', name: 'Mế Dệt Vải', x: LANGLAC.x + 520, z: LANGLAC.z - 40, face: -0.3, body: 'glb/bacu', q: 1 });
    WD.npcs.push({ id: 'auco', name: 'Âu Cơ', x: NLTOP.x + 150, z: NLTOP.z - 300, face: 0.2, body: 'glb/auco', q: 1, fixed: true });
    WD.npcs.push({ id: 'tieuphu', name: 'Bác Tiều Phu', x: CAMP.x + 40, z: CAMP.z + 120, face: -0.4, body: 'glb/laonong~h30', q: 1 });
    if (!passed('q182')) WD.npcs.push({ id: 'cohaisen', name: 'Cô Gái Hái Sen', x: HAISEN.x, z: HAISEN.z, face: -0.5, body: 'glb/lacnu~h300', q: 1, fixed: true });
    WD.folk = [
      { body: 'glb/lacnu', x: LANGCHAI.x - 600, z: LANGCHAI.z + 520, face: 0.4 }, { body: 'glb/mucdong', x: LANGCHAI.x + 200, z: LANGCHAI.z + 640, face: -0.2, wander: true },
      { body: 'glb/nongphu', x: LANGCHAI.x - 900, z: LANGCHAI.z + 120, face: 0.3, wander: true }, { body: 'glb/lactuong', x: BENCHAI.x + 120, z: BENCHAI.z + 280, face: -0.4 },
      { body: 'glb/lacnu', x: LANGLAC.x + 600, z: LANGLAC.z + 420, face: -0.3, wander: true }, { body: 'glb/laonong', x: LANGLAC.x - 700, z: LANGLAC.z + 520, face: 0.4 },
      { body: 'glb/mucdong', x: LANGLAC.x + 200, z: LANGLAC.z + 900, face: 0.1, wander: true }, { body: 'glb/lactuong', x: LANGLAC.x - 1500, z: LANGLAC.z - 700, face: 0.5 },
      { body: 'glb/nongphu', x: 20500, z: 18700, face: 0.2, wander: true }, { body: 'glb/lacnu', x: LANGLAC.x + 1200, z: LANGLAC.z - 300, face: -0.2, wander: true }
    ];
    WD.objs = [{ id: 'thuyenvoln', name: 'Xác Thuyền Vỡ', x: WRECK.x, z: WRECK.z + 260, h: 160 }, { id: 'dathomd', name: 'Đá Thờ Mũi Đá', x: ALTAR.x, z: ALTAR.z + 300, h: 200 },
      { id: 'gochiendan', name: 'Gỗ Chiên Đàn', x: WOOD.x, z: WOOD.z + 160, h: 160 }, { id: 'lorenln', name: 'Lò Rèn', x: LOREN.x + 60, z: LOREN.z + 220, h: 200 }, { id: 'desat', name: 'Đe Rèn', x: LOREN.x + 560, z: LOREN.z + 460, h: 150 },
      { id: 'dauchancao', name: 'Dấu Chân Cáo', x: DAUCHAN.x, z: DAUCHAN.z + 60, h: 90 }, { id: 'dauvetcao', name: 'Vết Cáo Bên Đầm', x: DAUVET.x, z: DAUVET.z + 60, h: 90 },
      ...(LAKE ? [] : [{ id: 'longtre', name: 'Lồng Tre Dưới Gò', x: LONGTRE.x, z: LONGTRE.z + 160, h: 170 }]),
      { id: 'vetre', name: 'Vết Rễ Kéo', x: VETRE.x, z: VETRE.z + 60, h: 90 }, { id: 'nhuathong', name: 'Đống Nhựa Thông', x: CAMP.x + 800, z: CAMP.z + 500, h: 120 },
      { id: 'gianchieng', name: 'Giàn Chiêng', x: CAMP.x - 560, z: CAMP.z + 320, h: 200 }, { id: 'trongrung', name: 'Trống Đồng Giữa Rừng', x: TRONGR.x, z: TRONGR.z + 110, h: 140 },
      ...(passed('q203') ? [] : [{ id: 'binhyeukhi', name: 'Chum Yêu Khí', x: NLBASE.x - 500, z: NLBASE.z + 320, h: 150 }]), { id: 'thuhv', name: 'Mật Thư Hắc Vân', x: NLBASE.x + 450, z: NLBASE.z - 300, h: 90 }];
    for (const n of WD.npcs.concat(WD.objs, WD.folk)) { if (!WD.blocked(n.x, n.z)) continue;
      for (let t = 1; t < 60; t++) { const a = t * 2.4, d = 30 + t * 18, x = n.x + Math.cos(a) * d, z = n.z + Math.abs(Math.sin(a)) * d; if (!WD.blocked(x, z) && PLAY(x, z) && !inWater(x, z, 40)) { n.x = x; n.z = z; break; } } }
    // bản 353 (chủ dự án 13/11: "Lạc Nhi và đống nhựa thông bị che dưới một tán cây rất lớn"): cây / tre nào có tán che chỗ đứng của NPC hoặc
    // vật nhiệm vụ — kể cả các chỗ Lạc Nhi, Lạc Long Quân sẽ đứng ở nhiệm vụ khác — thì không trồng (gỡ luôn vật cản của gốc cây đó).
    // Vì vậy ảnh cảnh vật giờ dựng (SP.build) SAU khi đã biết danh sách NPC và vật nhiệm vụ.
    { const QS = WD.npcs.concat(WD.objs).map(n => [n.x, n.z]);
      for (let i = qIdx('q160'); i >= 0 && i <= qIdx('q205'); i++) { const a = lnSpot(i), b = llqSpot(i); QS.push([a.x, a.z], [b.x, b.z]); }
      const cover = it => { const e = it.e; if (e.k !== 'tree' && e.k !== 'bamboo') return false; if (it.o && it.o.nohide) return false;
        const w = e.w * it.s * 0.42 + 40, d = e.h * it.s * 0.88 / 0.613 + 60; return QS.some(q => Math.abs(q[0] - it.x) < w && q[1] < it.z - 10 && q[1] > it.z - d); };
      const cut = new Set(SP.items.filter(cover));
      if (cut.size) { SP.items = SP.items.filter(it => !cut.has(it));
        for (const it of cut) { if (it.o && it.o.block === false || !it.e.r) continue; const r = it.e.r * ((it.o && it.o.s) || 1) * ((it.o && it.o.rk) || 1), C = WD.C;
          for (let j = Math.floor((it.z - r) / C); j <= Math.floor((it.z + r) / C); j++) for (let i = Math.floor((it.x - r) / C); i <= Math.floor((it.x + r) / C); i++) {
            if (i < 0 || j < 0 || i >= WD.gw || j >= WD.gh) continue; const cx = i * C + C / 2, cz = j * C + C / 2; if (hyp(cx - it.x, cz - it.z) <= r && PLAY(cx, cz) && !inWater(cx, cz, 0)) WD.grid[j * WD.gw + i] = 0; }
          const bi = WD.blockers.findIndex(b => b.x === it.x && b.z === it.z); if (bi >= 0) { const b = WD.blockers[bi]; WD.blockers.splice(bi, 1); for (const L of WD.bk.values()) { const k = L.indexOf(b); if (k >= 0) L.splice(k, 1); } } }
        WD.treeCut = cut.size; } }
    SP.build(scene, { low });
    const qAt = (id, st) => { const s = S(), i = qi(id); return !!(s && s.q && i >= 0 && s.q.i === i && (!st || s.q.st === st)); };
    const circ = (P, r) => (x, z) => hyp(x - P.x, (z - P.z) * 1.2) < r && !inWater(x, z, 40) && roadD(x, z) > 30;
    const BC = { x: coastX(23600) - 1250, z: 23600 }, BS2 = { x: coastX(30500) - 1000, z: 30500 }, HG = { x: ISL[0].x - 60, z: ISL[0].z + 300 };
    WD.regions = [
      { id: 'baichai', name: 'Bãi Cát Làng Chài', test: circ(BC, 1300), circle: [BC.x, BC.z, 900], count: 10, mobs: [['thuyquyln', 8], ['thuongluongln', 2]], lv: [88, 89], active: () => qAt('q166', 'go') },
      { id: 'benchai', name: 'Bến Thuyền Độc Mộc', test: circ({ x: BENCHAI.x - 300, z: BENCHAI.z + 700 }, 900), circle: [BENCHAI.x - 300, BENCHAI.z + 700, 650], count: 8, mobs: [['thuongluongln', 6], ['thuyquyln', 2]], lv: [89, 89], active: () => qAt('q167', 'go') },
      { id: 'hangngu', name: 'Hang Ngư Tinh', test: (x, z) => onIsl(x, z) && hyp(x - HG.x, z - HG.z) < 620, circle: [HG.x, HG.z, 360], count: 1, mobs: [['ngutinhboss', 1]], lv: [91, 91], active: () => qAt('q174', 'go') },
      { id: 'baisong', name: 'Bãi Sóng Phía Nam', test: circ(BS2, 1300), circle: [BS2.x, BS2.z, 900], count: 10, mobs: [['ngubinhln', 7], ['thuongluongln', 3]], lv: [88, 90] }
    ];
    { const BD = shoreAt(0.25, 900), BG = shoreAt(-1.75, 800), alive = id => HK.game && HK.game.mobs && HK.game.mobs.some(m => m.alive && m.id === id);
      const gf = (x, z) => hyp(x - GOF.x, z - GOF.z) < 520 && !inWater(x, z, 60);
      WD.regions.push(
        { id: 'bodam', name: 'Bờ Đầm Xác Cáo', test: circ(BD, 1150), circle: [BD.x, BD.z, 820], count: 9, mobs: [['caodamln', 1]], lv: [91, 92] },
        { id: 'bacgo', name: 'Bờ Bắc Đầm', test: circ(BG, 900), circle: [BG.x, BG.z, 600], count: 4, mobs: [['caobacln', 1], ['caodamln', 3]], lv: [92, 93] },
        { id: 'gocao', name: 'Gò Cáo', test: (x, z) => hyp(x - GOF.x, (z - GOF.z - 250) * 1.2) < 900 && !inWater(x, z, 60), circle: [GOF.x, GOF.z + 250, 640], count: 10, mobs: [['holyln', 7], ['caodamln', 3]], lv: [92, 93], active: () => !LAKE && curQi() <= qIdx('q185') },
        { id: 'hangcao', name: 'Cửa Hang Hồ Tinh', test: gf, circle: [GOF.x, GOF.z, 300], count: 1, mobs: [['hotinhboss', 1]], lv: [94, 94], active: () => qAt('q186', 'go') },
        { id: 'biarung', name: 'Bìa Rừng Chiên Đàn', test: circ(BIAR, 950), circle: [BIAR.x, BIAR.z, 800], count: 8, mobs: [['caytinhln', 1]], lv: [94, 95], active: () => !passed('q196') },
        { id: 'giuarung', name: 'Giữa Rừng Chiên Đàn', test: circ(GIUAR, 950), circle: [GIUAR.x, GIUAR.z, 800], count: 8, mobs: [['caygialn', 3], ['caytinhln', 1]], lv: [95, 96], active: () => !passed('q196') },
        { id: 'dama', name: 'Gốc Đa Ma', test: circ(DAMA, 900), circle: [DAMA.x, DAMA.z + 250, 520], count: 3, mobs: [['caydama', 1], ['caytinhln', 2]], lv: [96, 97] },
        { id: 'goccd', name: 'Trảng Chiên Đàn', test: circ({ x: CDGOC.x, z: CDGOC.z + 700 }, 650), circle: [CDGOC.x, CDGOC.z + 650, 260], count: 1, mobs: [['moctinhboss', 1]], lv: [97, 97], active: () => qAt('q196', 'go') },
        { id: 'goccdre', name: 'Trảng Chiên Đàn', test: circ({ x: CDGOC.x, z: CDGOC.z + 700 }, 850), circle: [CDGOC.x, CDGOC.z + 700, 640], count: 0, mobs: [['rechiendan', 1]], lv: [97, 97], active: () => false },   // bản 356: rễ mọc theo đợt (rootWave), vùng này không tự sinh
        { id: 'nlchan', name: 'Chân Núi Nghĩa Lĩnh', test: circ(NLBASE, 1100), circle: [NLBASE.x, NLBASE.z, 760], count: 10, mobs: [['hvdetuln', 7], ['hvphuthuyln', 3]], lv: [97, 98], active: () => !passed('q203') },
        { id: 'nlsuon', name: 'Sườn Núi Nghĩa Lĩnh', test: circ(NLSUON, 950), circle: [NLSUON.x, NLSUON.z, 620], count: 8, mobs: [['hvtinhveln', 5], ['hvphuthuyln', 3]], lv: [98, 99], active: () => !passed('q203') },
        { id: 'nldinh', name: 'Đỉnh Nghĩa Lĩnh', test: circ(NLTOP, 700), circle: [NLTOP.x, NLTOP.z + 120, 260], count: 1, mobs: [['hvgiaochu', 1]], lv: [100, 100], active: () => qAt('q203', 'go') },
        { id: 'nldinhao', name: 'Đỉnh Nghĩa Lĩnh', test: circ(NLTOP, 800), circle: [NLTOP.x, NLTOP.z + 120, 560], count: 4, mobs: [['hvaoanh', 1]], lv: [101, 101], active: () => qAt('q203', 'go') && alive('hvgiaochu') && H4.phase === 2 },
        { id: 'nldinhre', name: 'Đỉnh Nghĩa Lĩnh', test: circ(NLTOP, 850), circle: [NLTOP.x, NLTOP.z + 120, 620], count: 0, mobs: [['rechiendan', 1]], lv: [100, 100], active: () => false },   // bản 356: như trên
        { id: 'hangcaoao', name: 'Cửa Hang Hồ Tinh', test: gf, circle: [GOF.x, GOF.z, 420], count: 5, mobs: [['hoanhcao', 1]], lv: [94, 94], active: () => qAt('q186', 'go') && alive('hotinhboss') }); }
    // bản 280: không bỏ Lạc Long Quân khỏi bản đồ nữa (trước đây vào bản đồ trước q168 thì ông không bao giờ xuất hiện → kẹt q169); vòng theo dõi tự ẩn ông tới khi xong q168
    HK.NPC_TALK = HK.NPC_TALK || {};
    Object.assign(HK.NPC_TALK, {
      giachai: [['Già Làng Chài', 'Biển nuôi làng ta, mà biển cũng có thể nuốt làng ta.']],
      bachai: [['Bà Vá Lưới', 'Lưới rách cả rồi, cá to quá kéo đứt hết.']],
      traichai: [['Trai Làng Chài', 'Ta vẽ hình rồng lên mình, thuồng luồng không dám hại.']],
      thorenlv: [['Thợ Rèn Lạc Việt', 'Lửa lò này cháy ba ngày ba đêm chưa tắt.']],
      tulac: [['Bồ Chính Làng Lạc', 'Phía tây bắc là đầm lầy, trong làng không ai dám tới gần.']],
      melac: [['Mế Dệt Vải', 'Vải vỏ cây dệt khéo thì mặc mát cả mùa nắng.']],
      cohaisen: [['Cô Gái Hái Sen', 'Hi hi… người thơm mùi người lạ quá.']],
      dauchancao: [['', 'Dấu chân cáo in sâu trong bùn, to bằng bàn tay người lớn.']],
      dauvetcao: [['', 'Túm lông trắng mắc trên bụi lau, còn hôi mùi cáo.']],
      longtre: [['', 'Những chiếc lồng tre buộc chặt bằng dây mây dưới chân gò.']],
      tieuphu: [['Bác Tiều Phu', 'Gỗ chiên đàn thơm lắm, nhưng rừng này giờ ăn thịt người.']],
      vetre: [['', 'Đất cày thành rãnh sâu, như có rễ cây lớn kéo lê qua.']],
      nhuathong: [['', 'Nhựa thông vàng óng, châm lửa là cháy rừng rực.']],
      gianchieng: [['', 'Bộ chiêng đồng của Làng Lạc treo trên giàn tre.']],
      trongrung: [['', 'Trống đồng khắc chim Lạc, đặt giữa rừng sâu.']],
      auco: [['Âu Cơ', 'Núi cao gió lành, đứng đây nhìn thấy cả biển phương đông.']],
      binhyeukhi: [['', 'Ba chiếc chum bịt kín, bên trong khói đen cuộn xoáy.']],
      thuhv: [['', 'Tờ thư nhàu nát, đóng dấu đám mây đen.']]
    });
    if (HK.LACNHI && HK.LACNHI.IDLE) HK.NPC_TALK.lacnhi = HK.LACNHI.IDLE.linhnam;

    WD.spawn = SPAWN;
    // bản 339 (chủ dự án 12/11: nhiệm vụ Ngư Tinh q174 "tới đoạn này là bị đứng"): Hòn Ngư là đảo, không nối đường bộ với đất liền — WD.seal chỉ giữ vùng nối với
    // điểm xuất hiện (Bãi Sóng Dạt) nên lấp kín cả đảo thành vật cản: ra tới đảo nhân vật không bước được, tìm đường không ra, Ngư Tinh không có ô trống để sinh ra.
    // Giữ thêm vùng nối với bến Hòn Ngư (cùng cách datvl.js bản 280 làm cho bờ nam Tản Viên).
    { const seal0 = WD.seal, IE = { x: ISL[0].x + 220, z: ISL[0].z + 820 }; WD.seal = function (sx, sz) { WD.seal = seal0; const sp0 = WD.spawn, G0 = WD.grid.slice(); seal0.call(WD, IE.x, IE.z); const GN = WD.grid; WD.spawn = sp0; WD.grid = G0;
      seal0.call(WD, sx, sz); const G = WD.grid; for (let k = 0; k < G.length; k++) if (G[k] === 1 && GN[k] !== 1) G[k] = 0; }; }
    WD.entries = { baibien: { x: SPAWN.x, z: SPAWN.z }, langchai: { x: LANGCHAI.x + 300, z: LANGCHAI.z + 820 }, honngu: { x: ISL[0].x + 220, z: ISL[0].z + 820 }, benchai: { x: BENCHAI.x - 320, z: BENCHAI.z + 280 } };
    MQ = { t: 0 };
    WD.dbg = Object.assign(WD.dbg || {}, { linhnam: true, inWater, waterD, PLAY, coastX, roadD, ITEMS, P0: { BAI, SPAWN, WRECK, LANGCHAI, BENCHAI, LANGLAC, LOREN, MUIDA, DUA, RUNGCD, NUI, DAM, ISL } });
    WD.mini = miniMap(ITEMS);
    // khói bếp (làng chài, làng Lạc, lò rèn)
    MAPST = { t: 0, rock0: passed('q174'), mist, mk: { px, MS, maskA, maskB }, ITEMS, smoke: [[LANGCHAI.x - 260, LANGCHAI.z + 180], [LANGCHAI.x + 300, LANGCHAI.z + 120], [LOREN.x - 240, LOREN.z + 160], ...CHAI_H.slice(0, 3).map(h => [h.x + 60, h.z - 40]), ...LAC_H.slice(0, 4).map(h => [h.x + 60, h.z - 40])] };
  }

  function miniMap(ITEMS) {
    const S = 420, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), k = S / W, img = g.createImageData(S, S);
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
      const x = (i + 0.5) / k, z = (j + 0.5) / k, p = (j * S + i) * 4; let r = 92, gg = 126, b = 64;
      if (hyp(x - RUNGCD.x, z - RUNGCD.z) < RUNGCD.r || z < 6500) { r = 60; gg = 96; b = 50; }
      if (x > coastX(z) - 1300) { r = 206; gg = 190; b = 140; }
      if (roadD(x, z) < 70) { r = 182; gg = 156; b = 108; }
      if (!PLAY(x, z)) { r = 70; gg = 88; b = 66; }
      if (waterD(x, z) < 0) { r = 70; gg = 110; b = 128; if (damD(x, z) < 0) { r = 76; gg = 98; b = 80; } }
      if (z < 3000) { r = 110; gg = 112; b = 100; }
      img.data[p] = r; img.data[p + 1] = gg; img.data[p + 2] = b; img.data[p + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    g.fillStyle = 'rgba(150,72,40,.95)';
    for (const it of ITEMS) if (it.e.k === 'build' && it.e.fp) { const Pf = HK.SP.foot(it.key, it.x, it.z, it.s, it.flip, 0.8); g.beginPath(); Pf.forEach(([x, z], i) => i ? g.lineTo(x * k, z * k) : g.moveTo(x * k, z * k)); g.closePath(); g.fill(); }
    g.fillStyle = '#d9a441'; for (const Pp of [BAI, LANGCHAI, LANGLAC, LOREN, MUIDA]) { g.beginPath(); g.arc(Pp.x * k, Pp.z * k, 4, 0, TAU); g.fill(); }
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
      hoi2Tick(dt); hoi3Tick(dt); hoi4Tick(dt); sceneTick(dt);
      if (MQ && (MQ.t -= dt) < 0) { MQ.t = 1200; const api = HK.SQ && HK.SQ.api, WD = HK.world;
        if (api && api.spawnMob && WD.regions) for (const r of WD.regions) { if (!r.active) continue; if (!r.active()) { r._done = false; continue; }
          if (G.mobs.some(m => m.alive && m.region === r)) r._done = true; else if (!r._done) { r._done = true; for (let i = 0; i < r.count; i++) api.spawnMob(r); } } }
    }
  }
  // ---- Hồi 2 trên bản đồ: sương trôi trên đầm, bóng cáo dưới chân cô gái hái sen, bóng ảo Hồ Tinh ----
  let NIGHT = 0; if (HK.on) HK.on('night', k => NIGHT = k);
  let FOXTEX = null;
  function foxShadowTex() {
    return FOXTEX || (FOXTEX = cvTex(256, 128, (g, w, h) => {
      g.fillStyle = '#000'; g.translate(0, 0);
      g.beginPath(); g.ellipse(70, 64, 46, 22, 0, 0, TAU); g.fill();                 // thân
      g.beginPath(); g.ellipse(26, 56, 18, 13, -0.3, 0, TAU); g.fill();              // đầu
      g.beginPath(); g.moveTo(14, 48); g.lineTo(18, 30); g.lineTo(26, 46); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(26, 46); g.lineTo(34, 30); g.lineTo(36, 48); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(4, 60); g.lineTo(16, 54); g.lineTo(16, 64); g.closePath(); g.fill();   // mõm
      for (let i = 0; i < 9; i++) { const a = -0.75 + i * 0.19; g.save(); g.translate(110, 64); g.rotate(a); g.beginPath(); g.ellipse(64, 0, 62, 11 - Math.abs(i - 4) * 0.8, 0, 0, TAU); g.fill(); g.restore(); }   // chín đuôi
      for (const x of [52, 64, 86, 98]) { g.fillRect(x, 74, 7, 26); }
      const im = g.getImageData(0, 0, w, h); for (let i = 3; i < im.data.length; i += 4) im.data[i] = im.data[i] > 0 ? 255 : 0; g.putImageData(im, 0, 0);
    }));
  }
  function hoi2Tick(dt) {
    const G = HK.game, h = G.hero;
    if (MAPST.mist && MAPST.mist.length && h) { const near = sm(9000, 5000, hyp(h.x - DAM.x, h.z - DAM.z)), t = HK.now;
      for (const m of MAPST.mist) { m.sp.visible = near > 0.01; if (!m.sp.visible) continue; m.sp.position.x = m.x + Math.sin(t * m.sp0 + m.ph) * 420; m.sp.position.z = m.z + Math.cos(t * m.sp0 * 0.7 + m.ph) * 160;
        m.sp.material.opacity = m.a0 * near * (1 - (MAPST.mistFade || 0)) * (0.75 + 0.25 * Math.sin(t * 0.0004 + m.ph)) * (1 + 0.4 * NIGHT); } }
    const cs = G.npcs && G.npcs.find(n => n.id === 'cohaisen');
    if (cs && cs.model && cs.model.root) {
      if (!cs._fox) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: foxShadowTex(), color: 0x000000, transparent: true, opacity: 0.3, depthWrite: false }));
        m.rotation.x = -Math.PI / 2; m.scale.set(330, 165, 1); m.position.set(150, 3, -36); m.renderOrder = 2; cs.model.root.add(m); cs._fox = m; }
      cs._fox.material.opacity = 0.16 + 0.36 * NIGHT + 0.06 * Math.sin(HK.now * 0.002);
      if (cs.model.blob) cs.model.blob.visible = NIGHT < 0.5;   // đêm xuống: bóng người mất, chỉ còn bóng cáo
    }
    if (G.mobs && G.mobApi) { const live = new Set(); for (const m of G.mobs) if (m.alive && m.D && !m.D.illusion) live.add(m.id);
      for (const m of G.mobs) if (m.alive && m.D && m.D.illusion && !live.has(m.D.owner || 'hotinhboss')) G.mobApi.kill(m, { reward: false }); }   // chủ thật gục: bóng ảo tan hết
    if (G.mobs) for (const m of G.mobs) {
      if (!m.D || !m.D.illusion || !m.model) continue;
      if (!m._ill) { m._ill = 1; if (m.model.blob) m.model.blob.visible = false; m._mats = [];
        for (const me of m.model.meshes || []) { const mm = me.material.clone(); mm.transparent = true; mm.depthWrite = true; me.material = mm; m._mats.push(mm); } }
      if (m.alive) { const o = 0.8 + 0.14 * Math.sin(HK.now * 0.006 + m.x); for (const mm of m._mats) mm.opacity = o; }
      else if (!m._puff) { m._puff = 1; HK.fx.embers(m.x, 120, m.z, { n: 26, r0: 120, size: 90, up0: 0.1, up1: 0.4, life: 1400, color: 0xf0e8ff, color2: 0x8a70a8, force: true }); HK.later(() => { if (m.model && m.model.root) m.model.root.visible = false; }, 260); }
    }
  }
  // nước dâng nhấn chìm hang cáo (sau thước phim q186): Gò Cáo thành một vụng của hồ, vẽ lại mặt nạ nền, ẩn cảnh vật trên gò
  function lakeFlood() {
    if (LAKE || !MAPST || !MAPST.mk) return; LAKE = true;
    const { px, MS, maskA, maskB } = MAPST.mk, r = LAKER + 500;
    const i0 = Math.max(0, Math.floor((GOCAO.x - r) / W * MS)), i1 = Math.min(MS - 1, Math.ceil((GOCAO.x + r) / W * MS)), j0 = Math.max(0, Math.floor((GOCAO.z - r) / H * MS)), j1 = Math.min(MS - 1, Math.ceil((GOCAO.z + r) / H * MS));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) px(i, j);
    maskA.needsUpdate = maskB.needsUpdate = true;
    const M = new THREE.Matrix4(), P = new THREE.Vector3(), Z = new THREE.Matrix4().makeScale(0, 0, 0);
    HK.R.scene.traverse(o => { if (!o.isInstancedMesh) return; let ch = false;
      for (let k = 0; k < o.count; k++) { o.getMatrixAt(k, M); if (M.elements[0] === 0 && M.elements[5] === 0) continue; P.set(0.5, 0.05, 0).applyMatrix4(M); if (lakeD(P.x, P.z) < 60 && hyp(P.x - GOCAO.x, P.z - GOCAO.z) < LAKER + 300) { o.setMatrixAt(k, Z); ch = true; } }
      if (ch) o.instanceMatrix.needsUpdate = true; });
    for (const m of MAPST.mist || []) HK.R.scene.remove(m.sp); MAPST.mist = [];
    const WD = HK.world; if (WD && MAPST.ITEMS) WD.mini = miniMap(MAPST.ITEMS);
    if (WD && WD.objs) WD.objs = WD.objs.filter(o => o.id !== 'longtre');
  }
  HK.MAPS = HK.MAPS || {};
  HK.MAPS.linhnam = { id: 'linhnam', name: 'Cõi Lĩnh Nam', chapter: 'Chương 12', sub: 'Huyền sử Hồng Bàng · Lĩnh Nam chích quái', welcome: 'Cõi Lĩnh Nam', music: 'hongbang',
    W, H, height: () => 0, build, get tex() { return KIT ? KIT.TEX.slice() : []; },
    mobs: [], preload: ['glb/lacnhi1', 'glb/cugia', 'glb/lacnu', 'glb/lactuong'], reviveText: 'Trọng thương! Người làng chài đưa bạn về Bãi Sóng Dạt…', update };
  HK.MAPLV = Object.assign(HK.MAPLV || {}, { linhnam: 80 });
  HK.LN12 = { NLTOP, NLBASE, NLSUON, CAMP, CDGOC, VETRE, BIAR, GIUAR, TRONGR, DAMA, GOCAO, GOF, LONGTRE, HAISEN, DAUCHAN, DAUVET, lakeFlood, lakeD, get LAKE() { return LAKE; }, W, H, coastX, seaD, damD, waterD, inWater, PLAY, BAI, SPAWN, WRECK, LANGCHAI, BENCHAI, LANGLAC, LOREN, MUIDA, DUA, RUNGCD, NUI, DAM, ISL, ROADS };

  // =====================================================================
  //  THƯỚC PHIM "BÃO THỊ NẠI" (q163, chiếu trên bản đồ Đồ Bàn) — sân khấu 3D riêng ngoài khơi (x ≈ 62 000):
  //  biển sóng (shader), trời mây bão, mưa, sét, thuyền 3D chở người chơi và Lạc Nhi, bóng cá dưới nước, Ngư Tinh khổng lồ,
  //  Lạc Long Quân hiện trên sóng giữa vầng sáng vàng, rồng vàng ánh sáng, tia sáng đánh Ngư Tinh, sáu trang Thiên Thư, xoáy nước.
  //  Máy quay phối cảnh thật (cam.K = 1) trong suốt thước phim, hết phim trả lại góc nhìn chiếu thẳng.
  // =====================================================================
  const OCEAN_GL = [
    'uniform float uT, uStorm, uWhirl; uniform vec2 uWC;',
    'float hW(vec2 p, float t){',
    '  vec2 d = p - uWC; float r = length(d);',
    '  float sw = uWhirl * 5.5 * exp(-r / 2400.0), cs = cos(sw), sn = sin(sw); vec2 q = uWC + vec2(cs * d.x - sn * d.y, sn * d.x + cs * d.y);',
    '  float A = mix(10.0, 230.0, uStorm);',
    '  float h = 0.5 * sin(dot(q, vec2(0.0042, 0.0016)) - t * 1.05) + 0.3 * sin(dot(q, vec2(-0.0021, 0.0050)) - t * 1.4 + 1.3)',
    '    + 0.18 * sin(dot(q, vec2(0.0078, -0.0040)) - t * 1.9 + 2.1) + 0.1 * sin(dot(q, vec2(0.012, 0.009)) - t * 2.6 + 0.7);',
    '  h = A * (h + 0.22 * (0.5 - abs(sin(dot(q, vec2(0.0031, 0.0028)) - t * 1.2))));',
    '  h -= uWhirl * 950.0 * exp(-(r * r) / (2100.0 * 2100.0));',
    '  h += uWhirl * 70.0 * sin(atan(d.y, d.x) * 4.0 + r * 0.007 - t * 4.0) * exp(-r / 2600.0) * smoothstep(0.0, 400.0, r);',
    '  return h; }'].join('\n');
  function oceanH(U, x, z, t) {   // bản JS của hW (cho thuyền nhấp nhô đúng mặt sóng)
    const dx = x - U.uWC.value.x, dz = z - U.uWC.value.y, r = hyp(dx, dz), wh = U.uWhirl.value, st = U.uStorm.value;
    const sw = wh * 5.5 * Math.exp(-r / 2400), cs = Math.cos(sw), sn = Math.sin(sw), qx = U.uWC.value.x + cs * dx - sn * dz, qz = U.uWC.value.y + sn * dx + cs * dz;
    const A = lerp(10, 230, st);
    let h = 0.5 * Math.sin(qx * 0.0042 + qz * 0.0016 - t * 1.05) + 0.3 * Math.sin(-qx * 0.0021 + qz * 0.005 - t * 1.4 + 1.3) + 0.18 * Math.sin(qx * 0.0078 - qz * 0.004 - t * 1.9 + 2.1) + 0.1 * Math.sin(qx * 0.012 + qz * 0.009 - t * 2.6 + 0.7);
    h = A * (h + 0.22 * (0.5 - Math.abs(Math.sin(qx * 0.0031 + qz * 0.0028 - t * 1.2))));
    h -= wh * 950 * Math.exp(-(r * r) / (2100 * 2100));
    h += wh * 70 * Math.sin(Math.atan2(dz, dx) * 4 + r * 0.007 - t * 4) * Math.exp(-r / 2600) * clamp(r / 400, 0, 1);
    return h;
  }
  function oceanMat(U) {
    return new THREE.ShaderMaterial({
      uniforms: Object.assign(U, THREE.UniformsUtils.clone(THREE.UniformsLib.fog)), fog: true,
      vertexShader: [OCEAN_GL, 'varying vec3 vN, vV, vG; varying vec2 vP, vD; varying float vH; uniform float uFlat; uniform vec3 uO, uGP;', '#include <fog_pars_vertex>',
        'void main(){ vec4 w = modelMatrix * vec4(position, 1.0); float t = uT;',
        '  float h = hW(w.xz, t), hx = hW(w.xz + vec2(40.0, 0.0), t), hz = hW(w.xz + vec2(0.0, 40.0), t);',
        '  h *= 1.0 - uFlat; hx *= 1.0 - uFlat; hz *= 1.0 - uFlat;',
        '  vN = normalize(vec3(h - hx, 40.0, h - hz)); w.y += h; vP = (w.xz - uO.xz) * 0.01; vV = normalize(cameraPosition - w.xyz); vG = (uGP - w.xyz) * 0.001; vD = (w.xz - uWC) * 0.001; vH = h / mix(10.0, 230.0, uStorm);',
        '  vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;', '#include <fog_vertex>', '}'].join('\n'),
      fragmentShader: ['uniform float uT, uStorm, uWhirl, uFlash, uMoon, uGold; varying vec3 vN, vV, vG; varying vec2 vP, vD; varying float vH;', '#include <fog_pars_fragment>',
        'float h1(vec2 p){ p = mod(p, 289.0); vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }',
        'float n1(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), f.x), f.y); }',
        'void main(){ float t = uT; vec2 p = vP;',
        '  vec2 rp = vec2(n1(p * 2.0 + t * 0.6) - 0.5, n1(p * 2.0 - t * 0.5 + 7.0) - 0.5) * (0.25 + 0.5 * uStorm);',
        '  vec3 N = normalize(vN + vec3(rp.x, 0.0, rp.y)); vec3 V = normalize(vV);',
        '  vec3 deep = vec3(0.01, 0.035, 0.05), mid = vec3(0.03, 0.10, 0.12);',
        '  vec3 c = mix(deep, mid, clamp(vH * 0.5 + 0.55, 0.0, 1.0));',
        '  float fr = pow(clamp(1.0 - dot(N, V), 0.0, 1.0), 3.0);',
        '  vec3 skyC = vec3(0.05, 0.07, 0.1) * (1.0 - 0.5 * uStorm) + uMoon * vec3(0.12, 0.15, 0.22) + uFlash * vec3(0.6, 0.7, 0.95) + uGold * vec3(0.16, 0.11, 0.04);',
        '  c = mix(c, skyC, clamp(fr * 0.9, 0.0, 0.9));',
        '  vec3 Lm = normalize(vec3(0.35, 0.45, -0.82)); float sp = pow(max(dot(reflect(-Lm, N), V), 0.0), 70.0);',
        '  c += uMoon * vec3(0.9, 0.93, 1.0) * sp * 1.1;',
        '  c += uFlash * vec3(0.32, 0.4, 0.62) * (0.35 + 0.65 * max(N.y, 0.0));',
        '  float gd = length(vG); vec3 gdir = vG / max(gd, 0.001);',
        '  c += uGold * vec3(1.0, 0.7, 0.28) * (0.55 * exp(-gd / 1.3) + 0.45 * pow(max(dot(reflect(-gdir, N), V), 0.0), 24.0) * exp(-gd / 4.5));',
        '  vec2 d = vD; float r = length(d);',
        '  float fn = n1(p * 1.2 + t * 0.2) * 0.6 + n1(p * 5.0 - t * 0.4) * 0.4;',
        '  float foam = smoothstep(0.5, 0.95, vH + (fn - 0.5) * 0.5) * (0.35 + 0.65 * fn) * smoothstep(0.15, 0.6, uStorm);',
        '  foam += uWhirl * smoothstep(0.55, 1.0, sin(atan(d.y, d.x + 1e-4) * 4.0 + r * 7.0 - t * 4.0) * 0.5 + 0.5) * exp(-r / 3.2) * (0.5 + 0.5 * fn);',
        '  vec3 fc = vec3(0.62, 0.68, 0.72) * (0.3 + uMoon * 0.35 + uFlash * 1.1 + uGold * 0.3);',
        '  c = mix(c, fc, clamp(foam, 0.0, 0.85)); c = max(c, vec3(0.0)); if (!(c.r + c.g + c.b < 1000.0)) c = deep;',
        '  gl_FragColor = vec4(c, 1.0);', '#include <fog_fragment>', '}'].join('\n')
    });
  }
  // bản dự phòng (máy không chạy được bản đầy đủ): cùng sóng, tô màu đơn giản
  function oceanLite(U) {
    return new THREE.ShaderMaterial({
      uniforms: Object.assign(U, THREE.UniformsUtils.clone(THREE.UniformsLib.fog)), fog: true,
      vertexShader: [OCEAN_GL, 'varying float vH, vL; uniform float uFlat;', '#include <fog_pars_vertex>',
        'void main(){ vec4 w = modelMatrix * vec4(position, 1.0); float t = uT;',
        '  float h = hW(w.xz, t), hx = hW(w.xz + vec2(40.0, 0.0), t), hz = hW(w.xz + vec2(0.0, 40.0), t); float k = 1.0 - uFlat; h *= k; hx *= k; hz *= k;',
        '  vec3 N = normalize(vec3(h - hx, 40.0, h - hz)); vL = clamp(dot(N, normalize(vec3(0.35, 0.6, -0.7))), 0.0, 1.0); w.y += h; vH = h / mix(10.0, 230.0, uStorm);',
        '  vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;', '#include <fog_vertex>', '}'].join('\n'),
      fragmentShader: ['uniform float uStorm, uFlash, uMoon, uGold; varying float vH, vL;', '#include <fog_pars_fragment>',
        'void main(){ vec3 c = mix(vec3(0.012, 0.04, 0.055), vec3(0.04, 0.12, 0.14), clamp(vH * 0.5 + 0.55, 0.0, 1.0));',
        '  c += vL * (uMoon * vec3(0.05, 0.06, 0.08) + uFlash * vec3(0.3, 0.36, 0.5) + uGold * vec3(0.3, 0.2, 0.07));',
        '  c = mix(c, vec3(0.6, 0.65, 0.7) * (0.35 + uMoon * 0.3 + uFlash), clamp((vH - 0.6) * 1.5, 0.0, 0.6) * uStorm);',
        '  gl_FragColor = vec4(c, 1.0);', '#include <fog_fragment>', '}'].join('\n')
    });
  }
  // thử vẽ một mảnh biển vào ảnh tạm 8×8: chương trình đổ bóng hỏng hoặc ra màu đen tuyền thì báo không ổn
  function seaProbe(mat, at) {
    const r = HK.R.renderer, sc = new THREE.Scene(); sc.fog = HK.R.scene.fog;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(400, 400, 2, 2).rotateX(-Math.PI / 2), mat); m.position.set(at.x, 0, at.z); m.frustumCulled = false; sc.add(m);
    const cm = new THREE.PerspectiveCamera(30, 1, 20, 30000); cm.position.set(at.x + 60, 900, at.z + 120); cm.lookAt(at.x, 0, at.z); cm.updateMatrixWorld();
    const rt = new THREE.WebGLRenderTarget(8, 8, { depthBuffer: true }), buf = new Uint8Array(8 * 8 * 4), prev = r.getRenderTarget();
    let sum = 0, run = true;
    try {
      r.setRenderTarget(rt); r.setClearColor(0x000000, 1); r.clear(); r.render(sc, cm); r.readRenderTargetPixels(rt, 0, 0, 8, 8, buf);
      for (let i = 0; i < buf.length; i += 4) sum += buf[i] + buf[i + 1] + buf[i + 2];
      const pr = r.properties.get(mat).program; if (pr && pr.diagnostics && pr.diagnostics.runnable === false) run = false;
    } finally { r.setRenderTarget(prev); rt.dispose(); m.geometry.dispose(); }
    const ok = run && sum / 64 > 5; if (!ok) console.warn('[Bão Thị Nại] biển không vẽ được: runnable=' + run + ' màu=' + (sum / 64).toFixed(1));
    return ok;
  }
  function skyMat() {
    return new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: { uT: { value: 0 }, uStorm: { value: 0 }, uMoon: { value: 1 }, uFlash: { value: 0 }, uGold: { value: 0 }, uGD: { value: new THREE.Vector3(1, 0.3, 0).normalize() }, uFD: { value: new THREE.Vector3(0, 1, 0) }, uDawn: { value: 0 } },
      vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: ['uniform float uT, uStorm, uMoon, uFlash, uGold, uDawn; uniform vec3 uGD, uFD; varying vec3 vD;',
        'float h(vec2 p){ p = mod(p, 289.0); vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }',
        'float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }',
        'float fbm(vec2 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { s += a * n(p); p *= 2.07; a *= 0.5; } return s; }',
        'void main(){ vec3 d = normalize(vD); float y = max(d.y, 0.0);',
        '  vec3 top = mix(vec3(0.02, 0.035, 0.08), vec3(0.015, 0.02, 0.03), uStorm), hor = mix(vec3(0.07, 0.1, 0.17), vec3(0.05, 0.06, 0.07), uStorm);',
        '  vec3 c = mix(hor, top, pow(y, 0.5));',
        '  vec3 md = normalize(vec3(0.35, 0.42, -0.84)); float ms = max(dot(d, md), 0.0);',
        '  vec2 p = d.xz / (d.y + 0.12) * 1.3 + vec2(uT * 0.03, uT * 0.012) * (0.3 + uStorm);',
        '  float cl = fbm(p), cv = mix(0.6, 0.18, uStorm), cm = smoothstep(cv, cv + 0.3, cl) * smoothstep(-0.05, 0.18, d.y);',
        '  c += uMoon * (vec3(0.95, 0.95, 1.0) * smoothstep(0.9990, 0.9995, ms) + vec3(0.2, 0.25, 0.36) * pow(ms, 40.0) + vec3(0.06, 0.08, 0.12) * pow(ms, 4.0)) * (1.0 - cm * 0.92);',
        '  float st = step(0.997, h(floor(d.xz / (d.y + 0.3) * 240.0))); c += st * (1.0 - cm) * (1.0 - uStorm) * smoothstep(0.15, 0.4, d.y) * 0.8;',
        '  vec3 cc = mix(vec3(0.03, 0.04, 0.055), vec3(0.09, 0.1, 0.13), cl) + uMoon * vec3(0.05, 0.06, 0.09) * pow(ms, 3.0) * cl;',
        '  cc += uFlash * vec3(0.55, 0.62, 0.9) * (0.35 + cl) * (0.35 + 0.65 * pow(max(dot(d, uFD), 0.0), 2.0));',
        '  c = mix(c, cc, cm);',
        '  float gb = max(dot(d, uGD), 0.0); float hole = smoothstep(0.55, 0.95, pow(gb, 4.0) + (cl - 0.5) * 0.3);',
        '  c = mix(c, vec3(1.0, 0.82, 0.45) * (0.7 + 0.5 * cl), uGold * hole);',
        '  c += uGold * (vec3(1.0, 0.78, 0.4) * pow(gb, 24.0) * 1.2 + vec3(0.5, 0.32, 0.12) * pow(gb, 4.0) * 0.5);',
        '  c = mix(c, mix(vec3(0.95, 0.62, 0.38), vec3(0.55, 0.7, 0.9), pow(y, 0.4)), uDawn);',
        '  c = mix(c, vec3(0.02, 0.03, 0.04) * (1.0 + uFlash), clamp(-d.y * 5.0, 0.0, 1.0));',
        '  gl_FragColor = vec4(c, 1.0); }'].join('\n') });
  }
  function rainMesh(N) {
    const pos = new Float32Array(N * 6), seed = new Float32Array(N * 8), end = new Float32Array(N * 2);
    for (let i = 0; i < N; i++) { const a = Math.random(), b = Math.random(), c = Math.random(), d = Math.random(); for (let e = 0; e < 2; e++) { seed.set([a, b, c, d], (i * 2 + e) * 4); end[i * 2 + e] = e; } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aS', new THREE.BufferAttribute(seed, 4)); g.setAttribute('aE', new THREE.BufferAttribute(end, 1));
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false,
      uniforms: { uC: { value: new THREE.Vector3() }, uT: { value: 0 }, uA: { value: 0 }, uW: { value: new THREE.Vector2(0.55, 0.12) }, uF: { value: 0 } },
      vertexShader: ['attribute vec4 aS; attribute float aE; uniform vec3 uC; uniform float uT; uniform vec2 uW; varying float vA;',
        'float wrap(float w, float c, float B){ float o = c - 0.5 * B; return o + mod(w - o, B); }',
        'void main(){ float B = 2600.0, Hh = 2200.0, sp = 2600.0 * (0.8 + 0.4 * aS.z);',
        '  float y = mod(aS.z * Hh - uT * sp, Hh);',
        '  float x = wrap(aS.x * 9000.0 + uW.x * y, uC.x, B), z = wrap(aS.y * 9000.0 + uW.y * y, uC.z, B);',
        '  vec3 p = vec3(x, uC.y - 1100.0 + y, z); if (aE < 0.5) p += normalize(vec3(uW.x, 1.0, uW.y)) * 150.0;',
        '  vA = aE * (1.0 - smoothstep(0.3, 0.5, max(abs(x - uC.x), abs(z - uC.z)) / B));',
        '  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }'].join('\n'),
      fragmentShader: 'uniform float uA, uF; varying float vA; void main(){ float a = uA * vA; if (a < 0.004) discard; gl_FragColor = vec4(mix(vec3(0.55, 0.62, 0.7), vec3(0.9, 0.95, 1.0), uF), a); }' });
    const L = new THREE.LineSegments(g, m); L.frustumCulled = false; L.renderOrder = 9; return L;
  }
  // hạt bọt nước / tia sáng (CPU): add(x,y,z,vx,vy,vz,life,size,color?)
  function sprayPts(N, additive) {
    const P = new Float32Array(N * 3), A = new Float32Array(N), S = new Float32Array(N), C = new Float32Array(N * 3), V = new Float32Array(N * 3), L = new Float32Array(N), L0 = new Float32Array(N);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('aA', new THREE.BufferAttribute(A, 1)); g.setAttribute('aS', new THREE.BufferAttribute(S, 1)); g.setAttribute('aC', new THREE.BufferAttribute(C, 3));
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending, uniforms: { map: { value: HK.art.glow() }, uScale: { value: 500 } },
      vertexShader: 'attribute float aA, aS; attribute vec3 aC; uniform float uScale; varying float vA; varying vec3 vC; void main(){ vA = aA; vC = aC; vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_PointSize = aA < 0.003 ? 0.0 : aS * uScale / -mv.z; gl_Position = projectionMatrix * mv; }',
      fragmentShader: 'uniform sampler2D map; varying float vA; varying vec3 vC; void main(){ vec4 t = texture2D(map, gl_PointCoord); float a = t.a * vA; if (a < 0.01) discard; gl_FragColor = vec4(vC, a); }' });
    const pts = new THREE.Points(g, m); pts.frustumCulled = false; pts.renderOrder = 10;
    let k = 0;
    const api = { pts, add(x, y, z, vx, vy, vz, life, size, col) { const i = k++ % N; P[i * 3] = x; P[i * 3 + 1] = y; P[i * 3 + 2] = z; V[i * 3] = vx; V[i * 3 + 1] = vy; V[i * 3 + 2] = vz; L[i] = L0[i] = life; S[i] = size; const c = col || [0.82, 0.88, 0.94]; C[i * 3] = c[0]; C[i * 3 + 1] = c[1]; C[i * 3 + 2] = c[2]; },
      step(dt, grav) { for (let i = 0; i < N; i++) { if (L[i] <= 0) { A[i] = 0; continue; } L[i] -= dt; const s = dt / 1000; V[i * 3 + 1] -= (grav == null ? 900 : grav) * s; P[i * 3] += V[i * 3] * s; P[i * 3 + 1] += V[i * 3 + 1] * s; P[i * 3 + 2] += V[i * 3 + 2] * s; const u = L[i] / L0[i]; A[i] = Math.max(0, u) * Math.min(1, (1 - u) * 6) * (additive ? 0.9 : 0.5); }
        g.attributes.position.needsUpdate = g.attributes.aA.needsUpdate = g.attributes.aS.needsUpdate = g.attributes.aC.needsUpdate = true; m.uniforms.uScale.value = HK.R.renderer.domElement.height * 0.5 * HK.R.camera.projectionMatrix.elements[5]; } };
    return api;
  }
  // tia sét: đường gấp khúc chia đôi nhiều lần, ống sáng lõi trắng + quầng xanh
  function boltMesh(x0, y0, z0, x1, y1, z1) {
    let P = [new THREE.Vector3(x0, y0, z0), new THREE.Vector3(x1, y1, z1)];
    for (let lv = 0, amp = hyp(x1 - x0, y1 - y0) * 0.16; lv < 6; lv++, amp *= 0.52) { const Q = [P[0]]; for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1], m = a.clone().lerp(b, 0.5); m.x += (Math.random() - 0.5) * amp; m.z += (Math.random() - 0.5) * amp; m.y += (Math.random() - 0.5) * amp * 0.25; Q.push(m, b); } P = Q; }
    const grp = new THREE.Group(), mk = (pts, r, col, op) => { const c = new THREE.CatmullRomCurve3(pts); const m = new THREE.Mesh(new THREE.TubeGeometry(c, pts.length * 2, r, 5, false), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); grp.add(m); return m; };
    mk(P, 9, 0xffffff, 1); mk(P, 42, 0x7fa8ff, 0.32);
    const j = (P.length * (0.3 + Math.random() * 0.3)) | 0, s = P[j], e = s.clone().add(new THREE.Vector3((Math.random() - 0.5) * 2200, -(s.y - y1) * 0.55, (Math.random() - 0.5) * 2200)); let B = [s, e];
    for (let lv = 0, amp = 700; lv < 5; lv++, amp *= 0.5) { const Q = [B[0]]; for (let i = 0; i < B.length - 1; i++) { const a = B[i], b = B[i + 1], m = a.clone().lerp(b, 0.5); m.x += (Math.random() - 0.5) * amp; m.z += (Math.random() - 0.5) * amp; Q.push(m, b); } B = Q; }
    mk(B, 5, 0xe8f0ff, 0.85); mk(B, 24, 0x7fa8ff, 0.22);
    return grp;
  }
  function pageTex() {
    return cvTex(128, 170, (g, w, h) => {
      g.fillStyle = '#f0deac'; g.fillRect(0, 0, w, h); g.strokeStyle = '#8a2414'; g.lineWidth = 6; g.strokeRect(5, 5, w - 10, h - 10); g.lineWidth = 2; g.strokeRect(12, 12, w - 24, h - 24);
      const cx = w / 2, cy = h * 0.42; g.strokeStyle = '#a0601c'; g.fillStyle = '#c88a2a';
      for (const r of [40, 31, 22]) { g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.stroke(); }
      g.beginPath(); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, r = i % 2 ? 6 : 17; g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } g.closePath(); g.fill();
      for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.3; g.beginPath(); g.ellipse(cx + Math.cos(a) * 27, cy + Math.sin(a) * 27, 5, 2.4, a + 1.2, 0, TAU); g.fill(); }
      g.strokeStyle = '#5a2a10'; g.lineWidth = 2.5; for (let r = 0; r < 4; r++) { g.beginPath(); for (let x = 22; x < w - 22; x += 6) g.lineTo(x, h * 0.74 + r * 9 + Math.sin(x * 0.7 + r) * 2); g.stroke(); }
    });
  }
  function glowSprite(col, size, op) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: HK.art.glow(), color: col, transparent: true, opacity: op == null ? 1 : op, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); s.scale.set(size, size, 1); return s; }

  // ---- âm thanh bão (Web Audio, theo bật / tắt âm hiệu ứng) ----
  function stormAudio() {
    const A = HK.audio; if (!A || !A.ctx || !A.noise || (HK.CFG && HK.CFG.sfx === false)) return null;
    const c = A.ctx, out = A.sfx || A.master, mkLoop = (type, f, q) => { const s = c.createBufferSource(); s.buffer = A.noise; s.loop = true; const fl = c.createBiquadFilter(); fl.type = type; fl.frequency.value = f; if (q) fl.Q.value = q; const g = c.createGain(); g.gain.value = 0; s.connect(fl); fl.connect(g); g.connect(out); s.start(); return { s, fl, g }; };
    const wind = mkLoop('bandpass', 420, 0.8), rain = mkLoop('highpass', 1400), sea = mkLoop('lowpass', 260);
    return {
      set(storm, flashK, calmSea) { const t = c.currentTime;
        wind.g.gain.setTargetAtTime(0.02 + 0.2 * storm, t, 0.5); wind.fl.frequency.setTargetAtTime(300 + 500 * storm + 160 * Math.sin(t * 0.7) * storm, t, 0.3);
        rain.g.gain.setTargetAtTime(0.16 * clamp((storm - 0.25) / 0.5, 0, 1), t, 0.6); sea.g.gain.setTargetAtTime((calmSea != null ? calmSea : 0.06) + 0.22 * storm, t, 0.6); },
      thunder(far) { const t = c.currentTime + 0.15 + far * 1.4, s = c.createBufferSource(); s.buffer = A.noise; s.loop = true; s.playbackRate.value = 0.32; const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 300 - far * 140; const g = c.createGain();
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.7 * (1 - far * 0.55), t + 0.06); g.gain.exponentialRampToValueAtTime(0.22, t + 0.7); g.gain.exponentialRampToValueAtTime(0.001, t + 3.6); s.connect(lp); lp.connect(g); g.connect(out); s.start(t); s.stop(t + 3.8); },
      roar(dur) { const t = c.currentTime + 0.02, o = c.createOscillator(), o2 = c.createOscillator(), lp = c.createBiquadFilter(), g = c.createGain(); o.type = 'sawtooth'; o2.type = 'square'; o.frequency.setValueAtTime(62, t); o.frequency.linearRampToValueAtTime(48, t + dur); o2.frequency.setValueAtTime(93, t); o2.frequency.linearRampToValueAtTime(70, t + dur);
        lp.type = 'lowpass'; lp.frequency.setValueAtTime(380, t); lp.frequency.linearRampToValueAtTime(220, t + dur); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.32, t + 0.25); g.gain.setValueAtTime(0.3, t + dur - 0.6); g.gain.linearRampToValueAtTime(0, t + dur);
        o.connect(lp); o2.connect(lp); lp.connect(g); g.connect(out); o.start(t); o2.start(t); o.stop(t + dur + 0.1); o2.stop(t + dur + 0.1);
        const s = c.createBufferSource(); s.buffer = A.noise; s.loop = true; s.playbackRate.value = 0.5; const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 240; const g2 = c.createGain(); g2.gain.setValueAtTime(0, t); g2.gain.linearRampToValueAtTime(0.25, t + 0.3); g2.gain.linearRampToValueAtTime(0, t + dur); s.connect(bp); bp.connect(g2); g2.connect(out); s.start(t); s.stop(t + dur + 0.1); },
      swell(dur, f0, f1, vol) { const t = c.currentTime + 0.02, s = c.createBufferSource(); s.buffer = A.noise; s.loop = true; const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 1.2; bp.frequency.setValueAtTime(f0, t); bp.frequency.exponentialRampToValueAtTime(f1, t + dur); const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol || 0.3, t + dur * 0.6); g.gain.linearRampToValueAtTime(0, t + dur); s.connect(bp); bp.connect(g); g.connect(out); s.start(t); s.stop(t + dur + 0.05); },
      stop() { const t = c.currentTime; for (const L of [wind, rain, sea]) { L.g.gain.setTargetAtTime(0, t, 0.3); setTimeout(() => { try { L.s.stop(); L.s.disconnect(); } catch (e) {} }, 1500); } } };
  }
  // nhạc riêng chương 12 (dùng bộ soạn nhạc sẵn có của engine/audio.js)
  if (HK.audio && HK.audio.THEMES) Object.assign(HK.audio.THEMES, {
    baobien: { bpm: 88, root: 45, scale: 'oan', lead: 'bau', flute: 0.12, bau: 0.9, drum: 1, mo: 0, bell: 0.2, dens: 0.62 },   // bão biển: trống dồn, đàn bầu
    hongbang: { bpm: 66, root: 52, scale: 'nam', lead: 'flute', flute: 0.85, bau: 0.45, drum: 0.3, mo: 0.15, bell: 0.12, dens: 0.55 },   // Cõi Lĩnh Nam: sáo, trống đồng nhẹ
    binhminh: { bpm: 58, root: 57, scale: 'bac', lead: 'flute', flute: 0.9, bau: 0.35, drum: 0, mo: 0, bell: 0.25, dens: 0.5 }      // bình minh trên bãi cát
  });

  const T12 = { p1: 9500, p2: 19000, p3: 29500, p4: 39000, p5: 50000, p6: 58500, p6b: 62500, p7: 66500, p8: 73000, p9: 86000, white: 91500, end: 96000 };
  function stormScene() {
    const G = HK.game, Rr = HK.R, cam = HK.cam, scene = Rr.scene; if (!G || !G.hero || !scene) return null;
    const low = Rr.GFX && Rr.GFX.lv === 'thap';
    const SX = 62000, SZ = 20000, VB = 0.12;   // vị trí đầu, vận tốc thuyền (đv / ms)
    const grp = new THREE.Group(); grp.name = 'baoThiNai';
    const U = { uT: { value: 0 }, uStorm: { value: 0.04 }, uWhirl: { value: 0 }, uWC: { value: new THREE.Vector2(SX + 9600, SZ + 200) }, uFlash: { value: 0 }, uMoon: { value: 1 }, uGold: { value: 0 }, uGP: { value: new THREE.Vector3(SX, 0, SZ) }, uFlat: { value: 0 }, uO: { value: new THREE.Vector3(SX + 5000, 0, SZ) } };
    const om = oceanMat(U);
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(16000, 16000, low ? 150 : 240, low ? 150 : 240).rotateX(-Math.PI / 2), om); sea.frustumCulled = false; grp.add(sea);
    const Uf = Object.assign({}, U, { uFlat: { value: 0.88 } }); const om2 = oceanMat(Uf);   // biển xa (gần phẳng), dưới biển gần một chút
    const sea2 = new THREE.Mesh(new THREE.RingGeometry(7500, 46000, 72, 12).rotateX(-Math.PI / 2), om2); sea2.position.y = -14; sea2.frustumCulled = false; sea2.renderOrder = -1; grp.add(sea2);
    const sky = new THREE.Mesh(new THREE.SphereGeometry(14000, 32, 16), skyMat()); sky.frustumCulled = false; sky.renderOrder = -10; grp.add(sky);
    const rain = rainMesh(low ? 2500 : 6000); grp.add(rain);
    const spray = sprayPts(low ? 500 : 1100, false), sparks = sprayPts(low ? 300 : 600, true); grp.add(spray.pts); grp.add(sparks.pts);
    const boat = makeBoat({}); grp.add(boat);
    const lanGlow = glowSprite(0xffa040, 260, 0.9); boat.add(lanGlow); lanGlow.position.set(-430, 330, 0);
    // bóng cá khổng lồ dưới nước (vệt tối hình cá trôi sát mặt sóng)
    const fishTex = cvTex(256, 128, (g, w, h) => { const gr = g.createRadialGradient(w * 0.42, h / 2, 4, w * 0.42, h / 2, w * 0.45); gr.addColorStop(0, 'rgba(0,0,0,0.85)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.beginPath(); g.ellipse(w * 0.42, h / 2, w * 0.4, h * 0.3, 0, 0, TAU); g.fill(); g.beginPath(); g.moveTo(w * 0.8, h / 2); g.lineTo(w * 0.98, h * 0.12); g.lineTo(w * 0.92, h / 2); g.lineTo(w * 0.98, h * 0.88); g.closePath(); g.fillStyle = 'rgba(0,0,0,0.55)'; g.fill(); });
    const fish = new THREE.Mesh(new THREE.PlaneGeometry(3300, 1400), new THREE.MeshBasicMaterial({ map: fishTex, transparent: true, depthWrite: false, opacity: 0, fog: false })); fish.rotation.x = -Math.PI / 2; fish.renderOrder = 2; grp.add(fish);
    // vòng bọt quanh chỗ Ngư Tinh trồi lên
    const foamRing = new THREE.Mesh(new THREE.RingGeometry(380, 900, 48), new THREE.MeshBasicMaterial({ color: 0xcfe0ea, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide })); foamRing.rotation.x = -Math.PI / 2; grp.add(foamRing);
    // vầng sáng, cột sáng, đĩa sáng dưới chân Lạc Long Quân; rồng vàng (chuỗi điểm sáng)
    const aura = glowSprite(0xffc860, 3600, 0); grp.add(aura); const aura2 = glowSprite(0xfff0c0, 1400, 0); grp.add(aura2);
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(150, 320, 9000, 24, 1, true), new THREE.MeshBasicMaterial({ color: 0xffd080, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false })); grp.add(pillar);
    const disc = new THREE.Mesh(new THREE.RingGeometry(80, 1100, 64), new THREE.MeshBasicMaterial({ color: 0xffd890, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); disc.rotation.x = -Math.PI / 2; grp.add(disc);
    const NDR = 80, drP = new Float32Array(NDR * 3), drA = new Float32Array(NDR), drS = new Float32Array(NDR), drC = new Float32Array(NDR * 3);
    const drG = new THREE.BufferGeometry(); drG.setAttribute('position', new THREE.BufferAttribute(drP, 3)); drG.setAttribute('aA', new THREE.BufferAttribute(drA, 1)); drG.setAttribute('aS', new THREE.BufferAttribute(drS, 1)); drG.setAttribute('aC', new THREE.BufferAttribute(drC, 3));
    for (let i = 0; i < NDR; i++) { const u = i / NDR; drS[i] = (i < 3 ? 620 : 380 * Math.pow(1 - u, 0.7) + 50); drC.set([1, 0.78 + 0.2 * u, 0.4 + 0.5 * u], i * 3); }
    const drM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { map: { value: HK.art.glow() }, uScale: { value: 500 } },
      vertexShader: 'attribute float aA, aS; attribute vec3 aC; uniform float uScale; varying float vA; varying vec3 vC; void main(){ vA = aA; vC = aC; vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_PointSize = aA < 0.003 ? 0.0 : aS * uScale / -mv.z; gl_Position = projectionMatrix * mv; }',
      fragmentShader: 'uniform sampler2D map; varying float vA; varying vec3 vC; void main(){ vec4 t = texture2D(map, gl_PointCoord); float a = t.a * vA; if (a < 0.01) discard; gl_FragColor = vec4(vC * a, a); }' });
    const dragon = new THREE.Points(drG, drM); dragon.frustumCulled = false; dragon.renderOrder = 11; grp.add(dragon);
    // tia sáng từ chĩa của Lạc Long Quân
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(40, 40, 1, 12, 1, true), new THREE.MeshBasicMaterial({ color: 0xfff0b0, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); grp.add(beam);
    const beam2 = new THREE.Mesh(new THREE.CylinderGeometry(160, 160, 1, 12, 1, true), new THREE.MeshBasicMaterial({ color: 0xffc860, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); grp.add(beam2);
    // sáu trang Thiên Thư
    const ptx = pageTex(), pages = [];
    for (let i = 0; i < 6; i++) { const pg = new THREE.Group(); const m = new THREE.Mesh(new THREE.PlaneGeometry(64, 86), new THREE.MeshBasicMaterial({ map: ptx, side: THREE.DoubleSide, transparent: true, opacity: 0, fog: false })); pg.add(m); const gl = glowSprite(0xffe2a0, 110, 0); pg.add(gl); pg.visible = false; grp.add(pg); pages.push({ g: pg, m, gl }); }
    const pbeams = []; for (let i = 0; i < 6; i++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(7, 20, 1, 8, 1, true), new THREE.MeshBasicMaterial({ color: 0xffe2a0, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); grp.add(b); pbeams.push(b); }
    // mẫu 3D: Lạc Nhi trên thuyền, Ngư Tinh, Lạc Long Quân (tải trước trong lúc chuẩn bị)
    const act = { ln: null, nt: null, llq: null }, eyes = []; let DEAD = false;
    const glb = HK.GLB;
    if (glb && glb.actor) {
      glb.actor('glb/lacnhi4', { glb: { blob: false } }).then(a => { if (DEAD) return; act.ln = a; grp.add(a.root); a.play('idle', true); }).catch(e => console.warn(e));
      glb.actor('glb/ngutinh', { glb: { h: 2700, blob: false } }).then(a => { if (DEAD) return; act.nt = a; a.root.visible = false; grp.add(a.root); a.play('idle', true);
        const hb = a.model.getObjectByName('head'); if (hb) for (const sx of [-1, 1]) { const e = glowSprite(0xff4a10, 0.05, 0); e.position.set(sx * 0.022, 0.05, 0.08); hb.add(e); eyes.push(e); } }).catch(e => console.warn(e));
      glb.actor('glb/lacquan', { glb: { h: 1600, blob: false } }).then(a => { if (DEAD) return; act.llq = a; a.root.visible = false; grp.add(a.root); a.play('idle', true); }).catch(e => console.warn(e));
    }
    const hero = G.hero, hm = hero.model, H0 = { rot: hm.root.rotation.clone() };
    const AU = stormAudio();
    const fx = { flash: 0, bolts: [], nextBolt: 0, gold: 0, sh: 0 };
    const v3 = new THREE.Vector3(), v4 = new THREE.Vector3();
    // ---- trạng thái thuyền ----
    const BS = { x: SX, z: SZ, y: 0, yaw: 0, roll: 0, pitch: 0, lurch: 0 };
    const wc = () => U.uWC.value;
    function boatAt(tm, ts) {
      if (tm < T12.p8 + 600) { BS.x = SX + VB * tm; BS.z = SZ; BS.yaw = 0; }
      else {   // cuốn vào xoáy: quay vòng quanh tâm, bán kính nhỏ dần
        const u = clamp((tm - T12.p8 - 600) / (T12.p9 + 5200 - T12.p8 - 600), 0, 1), r = (BS.r0 || 1850) * Math.pow(1 - u, 1.25) + 30, ph = BS.ph0 + 0.3 * (tm - T12.p8 - 600) / 1000 + 5.5 * u * u;
        BS.x = wc().x + Math.cos(ph) * r; BS.z = wc().y + Math.sin(ph) * r; BS.yaw = -ph - Math.PI / 2 + 0.25; }
      const cy = Math.cos(BS.yaw), sy = Math.sin(BS.yaw), f = (dx, dz) => oceanH(U, BS.x + cy * dx + sy * dz, BS.z - sy * dx + cy * dz, ts);
      const hc = f(0, 0), hb = f(380, 0), hs = f(-380, 0), hp = f(0, 120), hst = f(0, -120);
      BS.y = (hc * 2 + hb + hs) / 4 + 6; BS.pitch = Math.atan2(hb - hs, 760) * 0.9; BS.roll = Math.atan2(hp - hst, 240) * 0.55 + BS.lurch;
      if (tm > T12.p8 + 600) BS.roll += 0.28 * clamp((tm - T12.p8 - 600) / 6000, 0, 1);
      boat.position.set(BS.x, BS.y, BS.z); boat.rotation.set(BS.roll, BS.yaw, BS.pitch, 'YZX'); boat.updateMatrixWorld(true);
    }
    const onBoat = (lx, ly, lz) => v3.set(lx, ly, lz).applyMatrix4(boat.matrixWorld).clone();
    function placeActor(a, lx, lz, face) { if (!a) return; const p = onBoat(lx, 74, lz); a.root.position.copy(p); a.root.rotation.set(BS.roll, 0, BS.pitch, 'YZX'); a.face(face + BS.yaw); a.yaw = a.wantYaw; }
    // ---- máy quay: đặt vị trí mắt và điểm nhìn (thế giới) → thông số camera của game ----
    const look = (cx, cy, cz, tx, ty, tz) => { const dx = cx - tx, dz = cz - tz, dy = cy - ty, h = hyp(dx, dz); return { x: tx, y: ty - 90, z: tz, dist: Math.max(60, hyp(h, dy)), pitch: Math.atan2(dy, h), yaw: Math.atan2(dx, dz) }; };
    const E = k => k * k * (3 - 2 * k), L3 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
    const lnPos = () => onBoat(330, 74, 0), ntPos = () => act.nt ? act.nt.root.position : v4.set(BS.x - 2600, 0, BS.z - 900);
    const llqP = { x: 0, y: 0, z: 0 };
    let tm = 0, ts = 0, started = false, saved = null;
    function bolt(far, dx, dz) {
      const x = BS.x + (dx != null ? dx : (Math.random() - 0.5) * 9000), z = BS.z + (dz != null ? dz : -2500 - Math.random() * 5000), y1 = oceanH(U, x, z, ts);
      const b = boltMesh(x + (Math.random() - 0.5) * 1500, 6200, z + (Math.random() - 0.5) * 1500, x, y1, z); grp.add(b); fx.bolts.push({ m: b, t: 0 }); fx.flash = 1;
      sky.material.uniforms.uFD.value.set(x - HK.R.camera.position.x, 3000, z - HK.R.camera.position.z).normalize();
      if (AU) AU.thunder(far); for (let i = 0; i < 26; i++) spray.add(x, y1 + 20, z, (Math.random() - 0.5) * 900, 300 + Math.random() * 900, (Math.random() - 0.5) * 900, 1400, 120, [0.85, 0.9, 1]);
    }
    function splashAt(x, z, n, sp, size, life) { size = (size || 150) * 0.5; n = Math.round(n * 1.6); const y = oceanH(U, x, z, ts); for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = sp * (0.4 + Math.random() * 0.6); spray.add(x + Math.cos(a) * 80, y + 10, z + Math.sin(a) * 80, Math.cos(a) * v * 0.6, v * (0.8 + Math.random() * 0.8), Math.sin(a) * v * 0.6, life || 1600, size || 150); } }
    // ---- mỗi khung hình ----
    function tick(t, dt) {
      tm = t; ts = t / 1000; U.uT.value = ts; Uf.uT.value = ts;
      // cường độ bão, trăng, xoáy theo thời gian
      const storm = t < T12.p2 ? 0.04 : t < T12.p6 ? lerp(0.04, 0.8, E(clamp((t - T12.p2) / 11000, 0, 1))) : t < T12.p8 ? lerp(0.8, 0.45, E(clamp((t - T12.p7) / 5000, 0, 1))) : lerp(0.45, 0.7, E(clamp((t - T12.p8) / 6000, 0, 1)));
      U.uStorm.value = storm; Uf.uStorm.value = storm;
      const moon = 1 - E(clamp((t - T12.p2 - 1500) / 7000, 0, 1)); U.uMoon.value = moon; Uf.uMoon.value = moon;
      const whirl = t < T12.p8 ? 0 : E(clamp((t - T12.p8) / 7000, 0, 1)); U.uWhirl.value = whirl; Uf.uWhirl.value = whirl;
      if (t < T12.p8) wc().set(SX + VB * T12.p8 + 1900, SZ + 300);
      if (BS.ph0 == null && t >= T12.p8) { const bx = SX + VB * (T12.p8 + 600); BS.ph0 = Math.atan2(SZ - wc().y, bx - wc().x); BS.r0 = hyp(SZ - wc().y, bx - wc().x); }
      fx.gold = t < T12.p6 ? 0 : t < T12.p8 + 9000 ? E(clamp((t - T12.p6) / 3000, 0, 1)) : 1 - E(clamp((t - T12.p8 - 9000) / 4000, 0, 1));
      U.uGold.value = Uf.uGold.value = fx.gold * 0.9;
      fx.flash = Math.max(0, fx.flash - dt / 260); U.uFlash.value = Uf.uFlash.value = fx.flash;
      const sk = sky.material.uniforms; sk.uT.value = ts; sk.uStorm.value = storm; sk.uMoon.value = moon; sk.uFlash.value = fx.flash; sk.uGold.value = fx.gold;
      // sét ngẫu nhiên khi bão lớn
      if (storm > 0.45 && t > fx.nextBolt && t < T12.p8 + 8000) { if (fx.nextBolt) bolt(0.3 + Math.random() * 0.6); fx.nextBolt = t + 2600 + Math.random() * 4200; }
      for (let i = fx.bolts.length - 1; i >= 0; i--) { const b = fx.bolts[i]; b.t += dt; b.m.visible = b.t < 90 || (b.t > 150 && b.t < 260) || (b.t > 300 && b.t < 420 && Math.random() < 0.7); if (b.t > 460) { grp.remove(b.m); b.m.traverse(o => { if (o.geometry) o.geometry.dispose(); }); fx.bolts.splice(i, 1); } }
      // thuyền, người trên thuyền
      BS.lurch *= Math.exp(-dt / 900);
      boatAt(t, ts);
      const bob = 1 + 0.3 * storm;
      if (hm) { const p = onBoat(-40, 74, 46); hm.root.position.copy(p); hm.root.rotation.set(BS.roll * bob, 0, BS.pitch, 'YZX'); hm.face(Math.PI / 2 + BS.yaw); hm.yaw = hm.wantYaw; }
      placeActor(act.ln, 330, 0, Math.PI / 2 + (t > T12.p5 && t < T12.p6 ? -0.9 : 0));
      if (act.ln) act.ln.update(dt, false);
      boat.lantern && (boat.lantern.material.color.setHSL(0.08, 1, 0.5 + 0.12 * Math.sin(t * 0.02)));
      lanGlow.material.opacity = 0.7 + 0.2 * Math.sin(t * 0.017);
      if (boat.sail) boat.sail.rotation.y = 0.32 + 0.12 * Math.sin(ts * 1.3) * storm;
      // bụi nước quanh mũi thuyền khi sóng lớn
      if (storm > 0.3 && Math.random() < storm * 0.5) { const p = onBoat(470, 20, (Math.random() - 0.5) * 200); spray.add(p.x, p.y, p.z, 300 + Math.random() * 400, 200 + Math.random() * 500 * storm, (Math.random() - 0.5) * 600, 1000, 90 + 80 * storm); }
      // bóng cá dưới nước (P3)
      { const u = clamp((t - T12.p3 - 800) / 8000, 0, 1), on = t > T12.p3 && t < T12.p4 + 1500; fish.material.opacity = on ? Math.min(1, Math.sin(Math.PI * u) * 1.4) * 0.95 : 0;
        fish.position.set(BS.x - 2200 + 4600 * u, oceanH(U, BS.x - 2200 + 4600 * u, BS.z + 160, ts) + 6, BS.z + 160 + 120 * Math.sin(u * 6)); fish.rotation.z = Math.PI + 0.12 * Math.sin(u * 9);
        if (on && u > 0.02 && u < 0.98 && Math.random() < 0.9) { const hx = fish.position.x + 1500, hz = fish.position.z; for (const sd of [-1, 1]) spray.add(hx - Math.random() * 300, oceanH(U, hx, hz, ts) + 4, hz + sd * (120 + Math.random() * 140), -200, 160 + Math.random() * 220, sd * 260, 900, 50 + Math.random() * 30, [0.7, 0.9, 0.95]); } }
      // Ngư Tinh (P4 → P7)
      if (act.nt) { const a = act.nt, x = BS.x - 2500, z = BS.z - 1100;
        const rise = E(clamp((t - T12.p4) / 5500, 0, 1)), sink = E(clamp((t - T12.p7 - 1600) / 4500, 0, 1));
        const y = lerp(-2900, -760, rise) - 2600 * sink + oceanH(U, x, z, ts) * 0.4;
        a.root.visible = t > T12.p4 - 200 && sink < 0.999; a.root.position.set(x, y, z); a.face(Math.atan2(BS.x - x, BS.z - z) - 0.25); a.yaw = a.wantYaw; a.update(dt, false);
        const eo = t > T12.p4 + 3800 && sink < 0.05 ? 0.55 + 0.45 * Math.sin(t * 0.009) : 0; for (const e of eyes) e.material.opacity = eo;
        if (a.root.visible && (rise > 0 && rise < 1 || (sink > 0 && sink < 1))) { for (let i = 0; i < 3; i++) { const an = Math.random() * TAU; spray.add(x + Math.cos(an) * 520, oceanH(U, x, z, ts), z + Math.sin(an) * 420, Math.cos(an) * 420, 600 + Math.random() * 1100, Math.sin(an) * 420, 1700, 110 + Math.random() * 60); }
          if (Math.random() < 0.35) spray.add(x + (Math.random() - 0.5) * 500, y + 2200 * Math.random() + 700, z + (Math.random() - 0.5) * 300, (Math.random() - 0.5) * 100, -300, 0, 1500, 70); }
        foamRing.position.set(x, oceanH(U, x, z, ts) + 8, z); foamRing.material.opacity = a.root.visible ? 0.5 * (0.6 + 0.4 * Math.sin(t * 0.005)) * (1 - sink) : 0; foamRing.scale.setScalar(1 + 0.1 * Math.sin(t * 0.003)); }
      // Lạc Long Quân, vầng sáng, rồng vàng (P6 → P8)
      { const x = BS.x + 2500, z = BS.z - 350, desc = E(clamp((t - T12.p6 - 400) / 3600, 0, 1)), up = E(clamp((t - T12.p8 - 6500) / 6000, 0, 1));
        const y = lerp(3400, 0, desc) + oceanH(U, x, z, ts) * 0.25 + 2600 * up + 60; Object.assign(llqP, { x, y, z });
        U.uGP.value.set(x, y + 900, z); Uf.uGP.value.copy(U.uGP.value);
        if (act.llq) { const a = act.llq; a.root.visible = t > T12.p6 && up < 0.97; a.root.position.set(x, y, z); a.face(Math.atan2(BS.x - x, BS.z - z) - 0.35); a.yaw = a.wantYaw; a.update(dt, false); }
        const ga = fx.gold * (1 - up * 0.6); aura.position.set(x, y + 900, z); aura.material.opacity = 0.55 * ga * (0.9 + 0.1 * Math.sin(t * 0.004)); aura2.position.set(x, y + 1000, z); aura2.material.opacity = 0.6 * ga;
        pillar.position.set(x, 4500, z); pillar.material.opacity = 0.1 * fx.gold * (1 - desc * 0.6) * clamp((hyp(HK.R.camera.position.x - x, HK.R.camera.position.z - z) - 1800) / 2500, 0, 1);
        disc.position.set(x, oceanH(U, x, z, ts) + 10, z); disc.material.opacity = 0.45 * ga * desc; disc.rotation.z = t * 0.0004;
        const dOn = clamp((t - T12.p6 - 1500) / 2500, 0, 1) * (1 - up);
        const th0 = ts * 1.15;
        for (let i = 0; i < NDR; i++) { const th = th0 - i * 0.055, Rr2 = 760 + 160 * Math.sin(th * 1.7), yy = y + 900 + 620 * Math.sin(th * 0.9) + 140 * Math.sin(th * 3.1);
          drP[i * 3] = x + Math.cos(th) * Rr2; drP[i * 3 + 1] = yy; drP[i * 3 + 2] = z + Math.sin(th) * Rr2 * 0.8; drA[i] = dOn * (i < 3 ? 1 : 0.85 * Math.pow(1 - i / NDR, 0.6)); }
        drG.attributes.position.needsUpdate = drG.attributes.aA.needsUpdate = true; drM.uniforms.uScale.value = HK.R.renderer.domElement.height * 0.5 * HK.R.camera.projectionMatrix.elements[5];
        if (dOn > 0.2 && Math.random() < 0.6) { const i = (Math.random() * 20) | 0; sparks.add(drP[i * 3], drP[i * 3 + 1], drP[i * 3 + 2], (Math.random() - 0.5) * 120, -60 - Math.random() * 120, (Math.random() - 0.5) * 120, 1400, 70 + Math.random() * 60, [1, 0.8, 0.45]); } }
      // tia sáng đánh Ngư Tinh
      { const b0 = T12.p7 + 700, on = t > b0 && t < b0 + 1500, k = on ? (t < b0 + 200 ? (t - b0) / 200 : 1 - (t - b0 - 200) / 1300) : 0;
        if (on && act.llq && act.nt) { const hb = act.llq.model.getObjectByName('R_hand'); const p0 = hb ? hb.getWorldPosition(new THREE.Vector3()) : new THREE.Vector3(llqP.x, llqP.y + 1300, llqP.z); p0.y += 500;
          const p1 = act.nt.root.position.clone(); p1.y += 2700 * 0.62;
          for (const bm of [beam, beam2]) { const mid = p0.clone().lerp(p1, 0.5), len = p0.distanceTo(p1); bm.position.copy(mid); bm.scale.set(1, len, 1); bm.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), p1.clone().sub(p0).normalize()); }
          beam.material.opacity = 0.95 * k; beam2.material.opacity = 0.35 * k;
          if (Math.random() < 0.8) sparks.add(p1.x + (Math.random() - 0.5) * 300, p1.y + (Math.random() - 0.5) * 300, p1.z + (Math.random() - 0.5) * 300, (Math.random() - 0.5) * 1600, Math.random() * 1200, (Math.random() - 0.5) * 1600, 900, 160, [1, 0.85, 0.5]); }
        else { beam.material.opacity = 0; beam2.material.opacity = 0; } }
      // sáu trang Thiên Thư
      { const pOn = clamp((t - T12.p5 - 400) / 1200, 0, 1), toRing = E(clamp((t - T12.p8 - 1500) / 4000, 0, 1)), fade = 1 - E(clamp((t - T12.p9 - 3000) / 2500, 0, 1)), L0 = lnPos();
        for (let i = 0; i < 6; i++) { const P = pages[i], a = ts * 1.6 + i / 6 * TAU, a2 = ts * 0.5 + i / 6 * TAU;
          const p1 = [L0.x + Math.cos(a) * 230, L0.y + 210 + 30 * Math.sin(ts * 3 + i), L0.z + Math.sin(a) * 230], p2 = [wc().x + Math.cos(a2) * 760, oceanH(U, wc().x, wc().y, ts) + 1300 + 60 * Math.sin(ts * 2 + i), wc().y + Math.sin(a2) * 760];
          const p = L3(p1, p2, toRing); P.g.visible = pOn > 0 && fade > 0.01; P.g.position.set(p[0], p[1], p[2]); P.g.rotation.y = -(toRing > 0.5 ? a2 : a) + Math.PI / 2; P.g.scale.setScalar(1 + toRing * 1.6);
          P.m.material.opacity = pOn * fade; P.gl.material.opacity = pOn * fade * (0.55 + 0.35 * Math.sin(t * 0.008 + i)); }
        const bk = 0.28 * E(clamp((t - T12.p8 - 4500) / 3000, 0, 1)) * fade;
        for (let i = 0; i < 6; i++) { const P = pages[i].g.position, b = pbeams[i], y0 = oceanH(U, P.x, P.z, ts), len = Math.max(10, P.y - y0); b.position.set(P.x, y0 + len / 2, P.z); b.scale.set(1, len, 1); b.material.opacity = bk * (0.7 + 0.3 * Math.sin(t * 0.006 + i)); } }
      spray.step(dt); sparks.step(dt, 60);
      // ánh sáng cảnh, sương mù, mưa
      const Rg = HK.R, fog = Rg.scene.fog;
      fog.color.setRGB(0.04 + 0.08 * moon + 0.25 * fx.flash + 0.07 * fx.gold, 0.055 + 0.09 * moon + 0.28 * fx.flash + 0.05 * fx.gold, 0.08 + 0.12 * moon + 0.36 * fx.flash + 0.02 * fx.gold);
      fog.near = lerp(4200, 1600, storm); fog.far = lerp(19000, 9500, storm) + 4000 * fx.gold;
      Rg.hemi.color.setRGB(0.42 + 0.5 * fx.flash + 0.55 * fx.gold, 0.48 + 0.5 * fx.flash + 0.4 * fx.gold, 0.66 + 0.5 * fx.flash + 0.15 * fx.gold); Rg.hemi.intensity = 0.62 - 0.26 * storm + 1.4 * fx.flash + 0.5 * fx.gold;
      Rg.sun.color.setRGB(0.6 + 0.4 * fx.gold, 0.68 + 0.2 * fx.gold, 0.95 - 0.4 * fx.gold); Rg.sun.intensity = 0.45 * moon + 0.6 * fx.flash + 0.75 * fx.gold;
      const rk = clamp((storm - 0.3) / 0.4, 0, 1) * (t < T12.p9 + 2000 ? 1 : 0.4); rain.material.uniforms.uA.value = 0.34 * rk; rain.material.uniforms.uT.value = ts; rain.material.uniforms.uC.value.copy(Rg.camera.position); rain.material.uniforms.uF.value = fx.flash;
      sky.position.copy(Rg.camera.position);
      sea.position.set(Math.round(BS.x / 62.5) * 62.5, 0, Math.round(BS.z / 62.5) * 62.5); sea2.position.x = sea.position.x; sea2.position.z = sea.position.z;
      if (AU) AU.set(storm * (t < T12.p9 + 4000 ? 1 : 0.5), fx.flash, 0.05);
      // màn trắng cuối phim
      if (WHITE) WHITE.style.opacity = String(E(clamp((t - T12.white) / 1600, 0, 1)));
    }
    let WHITE = null;
    function start() {
      started = true; tm = 0; boatAt(0, 0);
      saved = { K: cam.K, sky: Rr.sky.visible, fogN: Rr.scene.fog.near, fogF: Rr.scene.fog.far, cast: Rr.sun.castShadow, heroVis: hm ? hm.root.visible : true };
      cam.K = 1; Rr.sky.visible = false; scene.add(grp);
      try {   // máy bảng/điện thoại lạ: kiểm tra biển có vẽ ra không, hỏng thì lùi dần về bản đơn giản
        const at = { x: SX + 5000, z: SZ };
        if (!seaProbe(om, at)) { sea.material = oceanLite(U); sea2.material = oceanLite(Uf);
          if (!seaProbe(sea.material, at)) { sea.material = sea2.material = new THREE.MeshBasicMaterial({ color: 0x0d2a33 }); console.warn('[Bão Thị Nại] dùng biển màu trơn'); } }
      } catch (e) { console.warn('[Bão Thị Nại] không thử được biển', e); }
      WHITE = document.createElement('div'); WHITE.style.cssText = 'position:fixed;inset:0;z-index:38;pointer-events:none;opacity:0;background:radial-gradient(circle at 50% 55%,#fffaf0,#ffe8b8 45%,#f4d08a);';
      document.body.appendChild(WHITE);
    }
    function end(skip) {
      for (const k of ['ln', 'nt', 'llq']) if (act[k]) try { for (const e of eyes) if (e.parent) e.parent.remove(e); act[k].remove(); } catch (e) {}   // mẫu dùng chung lưới: gỡ ra trước, không huỷ
      try { scene.remove(grp); grp.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material && o.material.dispose && !o.material.map) o.material.dispose(); }); } catch (e) { console.warn(e); }
      act.ln = act.nt = act.llq = null; DEAD = true;
      if (saved) { cam.K = saved.K; Rr.sky.visible = saved.sky; Rr.scene.fog.near = saved.fogN; Rr.scene.fog.far = saved.fogF; }
      if (hm) { hm.root.rotation.copy(H0.rot); hm.face(hero.theta); hm.yaw = hm.wantYaw; }
      if (AU) AU.stop();
      if (WHITE) WHITE.remove();
      try { const Gs = HK.game.dbg.save(), cq = Gs && Gs.q ? HK.QUESTS[Gs.q.i] : null; if (cq && cq.id === 'q163') blackout(true); } catch (e) {}   // màn đen giữ tới khi sang Cõi Lĩnh Nam (chiếu thử thì không)
    }
    // ---- các cảnh quay ----
    const S = [];
    const shot = (t0, t1, f, cut) => S.push({ d: t1 - t0, cut: !!cut, fn: (k, tl) => f(k, tl, t0 + tl) });
    shot(0, T12.p1, (k) => { const e = E(k), b = [BS.x, BS.y, BS.z]; const c = L3([b[0] - 2900, 1050, b[2] + 1700], [b[0] - 1050, 430, b[2] + 1350], e); return look(c[0], c[1], c[2], b[0] + 260, 170, b[2]); });
    shot(T12.p1, T12.p2, (k) => { const L = lnPos(), a = lerp(0.75, -0.25, E(k)), r = lerp(980, 820, k); return look(L.x + Math.cos(a) * r, L.y + 300 - 60 * k, L.z + Math.sin(a) * r, L.x - 120, L.y + 120, L.z); }, true);
    shot(T12.p2, T12.p3, (k) => { const e = E(k); return look(BS.x - 1300 + 1700 * e, 2300 + 500 * e, BS.z + 3800 + 500 * e, BS.x + 200, 120, BS.z); }, true);
    shot(T12.p3, T12.p4, (k) => { const e = E(k); return look(BS.x - 900 + 1100 * e, 1900 - 300 * e, BS.z + 1500 - 200 * e, BS.x + 200 * e, 0, BS.z + 100); }, true);
    shot(T12.p4, T12.p5, (k) => { const e = E(k), N = ntPos(); return look(BS.x + 1100 - 300 * e, 300 + 120 * e, BS.z + 1150 - 150 * e, lerp(BS.x - 400, N.x + 300, 0.6), 700 + 700 * e, lerp(BS.z, N.z, 0.55)); }, true);
    shot(T12.p5, T12.p6, (k) => { const L = lnPos(), e = E(k); return look(L.x + 820 - 120 * e, L.y + 120, L.z + 520 - 80 * e, L.x - 80, L.y + 210 + 50 * e, L.z - 40); }, true);
    shot(T12.p6, T12.p6b, (k) => { const e = E(k); return look(BS.x + 300, 950 + 200 * e, BS.z + 5600 - 400 * e, BS.x + 150, 1000 + 300 * e, BS.z - 300); }, true);
    shot(T12.p6b, T12.p7, (k) => { const e = E(k); return look(llqP.x - 1900 + 300 * e, llqP.y + 260 + 120 * e, llqP.z + 1500 - 200 * e, llqP.x, llqP.y + 1000, llqP.z); }, true);
    shot(T12.p7, T12.p8, (k) => { const e = E(k), N = ntPos(); return look(llqP.x + 900 + 200 * e, llqP.y + 1900 + 300 * e, llqP.z + 1300, lerp(N.x, BS.x, 0.25 * e), 1400 - 600 * e, N.z); }, true);
    shot(T12.p8, T12.p9, (k, tl) => { const e = E(k), a = 0.6 + tl / 1000 * 0.22, r = lerp(3400, 1800, e), c = wc(); return look(c.x + Math.sin(a) * r, lerp(3600, 2600, e), c.y + Math.cos(a) * r, c.x, -300 * e, c.y); }, true);
    shot(T12.p9, T12.end, (k) => { const e = E(k), c = wc(); const tx = lerp(BS.x, c.x, e), tz = lerp(BS.z, c.y, e); return look(tx + 600 * (1 - e) + 60, BS.y + lerp(1300, 260, e), tz + 700 * (1 - e) + 60, tx, BS.y - 200 * e, tz); });
    return {
      music: 'dem', keepPose: true,
      shots: S,
      caps: [
        { at: 900, d: 6400, t: 'Đêm rời đầm Thị Nại', s: 'Con thuyền nhỏ lặng lẽ ra cửa biển khi trăng còn treo trên tháp Đôi.' },
        { at: T12.p1 + 400, d: 6400, s: 'Lạc Nhi ngồi nơi mũi thuyền, mắt không rời phía đông, nơi biển đang gọi.' },
        { at: T12.p2 + 600, d: 6600, s: 'Gió đổi chiều. Mây đen cuộn tới nuốt mất vầng trăng, sóng mỗi lúc một cao.' },
        { at: T12.p3 + 500, d: 6400, s: 'Dưới thân thuyền, một bóng đen dài hơn cả con thuyền lặng lẽ lướt qua.' },
        { at: T12.p4 + 1500, d: 7600, t: 'Ngư Tinh', s: 'Con yêu cá ngàn năm trồi lên từ lòng biển. Ấn phong đã yếu, nó tìm về sáu trang sách.' },
        { at: T12.p5 + 500, d: 6800, s: 'Sáu trang Thiên Thư bừng sáng quanh Lạc Nhi. Cô bé gọi vào biển tối: Cha ơi!', say: 'F' },
        { at: T12.p6 + 800, d: 7200, t: 'Lạc Long Quân', s: 'Mây xé đôi. Vị thần nòi Rồng hiện trên ngọn sóng, rồng vàng lượn quanh mình.' },
        { at: T12.p7 + 500, d: 6000, s: 'Một tia sáng giáng xuống. Ngư Tinh gầm lên rồi chìm sâu xuống đáy biển.' },
        { at: T12.p8 + 700, d: 7400, s: 'Biển xoáy thành một vực sâu không đáy. Sáu trang sách xếp thành vòng sáng trên mặt nước.' },
        { at: T12.p9 + 300, d: 7600, s: 'Con thuyền bị cuốn vào lòng xoáy, rơi về một thời rất xa — thời Lĩnh Nam còn mờ sương huyền sử.' }
      ],
      ev: [
        { at: 11800, fn: () => act.ln && act.ln.play('think', false) },
        { at: T12.p2, fn: () => { if (HK.audio) { HK.audio.lock = 'baobien'; HK.audio.setTheme('baobien'); } } },
        { at: T12.p2 + 4500, fn: () => bolt(0.9, -3000, -6000) }, { at: T12.p2 + 8200, fn: () => bolt(0.5, 2600, -3800) },
        { at: T12.p3 + 3800, fn: () => { BS.lurch = 0.32; splashAt(BS.x + 300, BS.z + 150, 40, 900, 160); if (AU) AU.swell(1.6, 180, 90, 0.35); } },
        { at: T12.p3 + 1200, fn: () => bolt(0.15, 1800, -2200) }, { at: T12.p3 + 6200, fn: () => bolt(0.2, -800, -2600) },
        { at: T12.p4 + 300, fn: () => { if (AU) AU.swell(5.5, 90, 200, 0.4); } },
        { at: T12.p4 + 2200, fn: () => bolt(0.1, -3400, -2600) },
        { at: T12.p4 + 5200, fn: () => { if (act.nt) act.nt.play('roar', false); if (AU) AU.roar(2.4); BS.lurch = -0.25; } },
        { at: T12.p4 + 8600, fn: () => { if (act.nt) { act.nt.play('raise', false); act.nt.cur.hold = true; } bolt(0.05, -2300, -1800); } },
        { at: T12.p5 + 300, fn: () => { const L = lnPos(); for (let i = 0; i < 40; i++) sparks.add(L.x, L.y + 150, L.z, (Math.random() - 0.5) * 500, Math.random() * 500, (Math.random() - 0.5) * 500, 1200, 90, [1, 0.88, 0.55]); fx.flash = Math.max(fx.flash, 0.4); if (HK.audio) HK.audio.play('chime'); } },
        { at: T12.p5 + 1500, fn: () => act.ln && act.ln.play('wave', false) },
        { at: T12.p5 + 4600, fn: () => act.ln && act.ln.play('cheer', false) },
        { at: T12.p6, fn: () => { if (HK.audio) { HK.audio.lock = 'sutich'; HK.audio.setTheme('sutich'); } if (AU) AU.swell(4, 120, 900, 0.22); } },
        { at: T12.p6 + 4200, fn: () => { if (act.llq) { act.llq.play('raise', false); act.llq.cur.hold = true; } if (HK.audio) HK.audio.play('gong'); } },
        { at: T12.p7 + 700, fn: () => { fx.flash = 1; if (AU) { AU.thunder(0); AU.swell(1.4, 2000, 200, 0.4); } if (act.nt) act.nt.play('hit', false); } },
        { at: T12.p7 + 1800, fn: () => { if (act.nt) act.nt.play('roar', false); if (AU) AU.roar(3.2); const N = ntPos(); splashAt(N.x, N.z, 70, 1500, 280, 2600); } },
        { at: T12.p7 + 3600, fn: () => { const N = ntPos(); splashAt(N.x, N.z, 80, 1700, 300, 2800); if (HK.audio) HK.audio.play('splash'); } },
        { at: T12.p8 + 600, fn: () => { if (act.llq) act.llq.play('cast', false); if (AU) AU.swell(8, 60, 160, 0.5); } },
        { at: T12.p8 + 1600, fn: () => { if (HK.audio) HK.audio.play('chime'); } },
        { at: T12.p9 + 3500, fn: () => { if (AU) AU.swell(5, 80, 1200, 0.45); } },
        { at: T12.white, fn: () => { if (HK.audio) HK.audio.play('gong'); } }
      ],
      start, tick, end
    };
  }
  // màn đen giữa hai bản đồ (dưới hộp thoại để vẫn đọc được lời)
  let BLACK = null;
  function blackout(on) {
    if (on && !BLACK) { BLACK = document.createElement('div'); BLACK.style.cssText = 'position:fixed;inset:0;z-index:19;background:#05070a;opacity:0;transition:opacity .4s;pointer-events:none'; document.body.appendChild(BLACK); requestAnimationFrame(() => { if (BLACK) BLACK.style.opacity = '1'; }); }
    else if (!on && BLACK) { const b = BLACK; BLACK = null; b.style.opacity = '0'; setTimeout(() => b.remove(), 500); }
  }
  if (HK.CINE) { HK.CINE.reg.q163 = () => { try { return stormScene(); } catch (e) { console.warn('bão Thị Nại', e); return null; } }; HK.CINE.NAME = Object.assign(HK.CINE.NAME || {}, { q163: 'Bão Thị Nại', q164: 'Tỉnh dậy ở Cõi Lĩnh Nam' }); }

  // =====================================================================
  //  THƯỚC PHIM TỈNH DẬY (q164, Cõi Lĩnh Nam): bình minh, xác thuyền trên bãi cát, Lạc Nhi lay người chơi dậy
  // =====================================================================
  function wakeScene() {
    const G = HK.game, Wd = HK.world; if (!G || !G.hero || !Wd || !Wd.dbg || !Wd.dbg.linhnam) return null;
    const P0 = Wd.dbg.P0, h = G.hero, ln = G.npcs.find(n => n.id === 'lacnhi'), Rr = HK.R;
    const S0 = { x: h.x, z: h.z }, V = P0.LANGCHAI;
    const E = k => k * k * (3 - 2 * k);
    let warm = 1;
    return {
      music: 'binhminh', night: 0, keepPose: true,
      start() { try { h.model.play('die', false); if (h.model.cur) h.model.cur.hold = true; } catch (e) {} if (ln && ln.model) ln.model.face(Math.atan2(h.x - ln.x, h.z - ln.z)); },
      tick(t, dt) {   // nắng sớm: sương ấm, ánh hồng nhạt dần sang trắng
        warm = 1 - E(clamp((t - 14000) / 14000, 0, 1)); const f = Rr.scene.fog;
        f.color.lerp(new THREE.Color(0.96, 0.8, 0.64), 0.6 * warm); Rr.hemi.color.lerp(new THREE.Color(1, 0.84, 0.7), 0.5 * warm); Rr.sun.color.lerp(new THREE.Color(1, 0.72, 0.5), 0.6 * warm);
        if (Math.random() < 0.08 && HK.fx.glitter) HK.fx.glitter(S0.x + 1400 + Math.random() * 2400, 8, S0.z - 1200 + Math.random() * 2000, { n: 1, color: 0xfff0c0, size: 24, life: 900, r0: 30, force: true });
      },
      shots: [
        { d: 8200, from: { x: S0.x + 2700, z: S0.z - 700, dist: 4300, pitch: 0.9, yaw: 0.05 }, to: { x: S0.x + 1000, z: S0.z - 250, dist: 2700, pitch: 0.74, yaw: -0.02 }, ease: 'lin' },
        { d: 9200, from: { x: S0.x + 120, z: S0.z + 20, dist: 1100, pitch: 0.5, yaw: -0.14 }, to: { x: S0.x + 40, z: S0.z, dist: 760, pitch: 0.42, yaw: 0.08 } },
        { d: 10400, from: { x: S0.x, z: S0.z, dist: 900, pitch: 0.46, yaw: 0.06 }, to: { x: (S0.x + V.x) / 2, z: (S0.z + V.z) / 2 + 600, dist: 6200, pitch: 0.86, yaw: -0.02 }, ease: 'io' }
      ],
      caps: [
        { at: 900, d: 6200, t: 'Cõi Lĩnh Nam', s: 'Bình minh. Sóng đưa xác thuyền dạt vào một bãi cát lạ.' },
        { at: 8900, d: 7600, s: 'Không còn tháp Chăm, không còn thành Đồ Bàn. Chỉ có rừng dừa, núi xa và khói bếp của một làng chài.' },
        { at: 18200, d: 6400, s: 'Lạc Nhi mỉm cười, như người con vừa về tới nhà.', say: 'F' }
      ],
      ev: [
        { at: 9600, fn: () => { if (ln && ln.model) ln.model.play('wave', false); } },
        { at: 16800, fn: () => { try { h.model.play('idle', true); } catch (e) {} if (HK.fx.dust) HK.fx.dust(h.x, h.z, { n: 6 }); }, must: true },
        { at: 19000, fn: () => { if (ln && ln.model) ln.model.play('cheer', false); } }
      ],
      end() { try { if (h.model.cur && h.model.cur.name === 'die') h.model.play('idle', true); } catch (e) {} }
    };
  }
  if (HK.CINE) HK.CINE.reg.q164 = () => { try { return wakeScene(); } catch (e) { console.warn('tỉnh dậy', e); return null; } };
  // vào Cõi Lĩnh Nam lần đầu (đang ở việc q164): tự chiếu thước phim rồi Lạc Nhi nói chuyện
  const ARR = { done: false, t: 0 };
  function arrivalCheck(dt) {
    const G = HK.game; if (ARR.done || !G || !G.started || !G.dbg) return;
    const S = G.dbg.save(), q = S && S.q ? HK.QUESTS[S.q.i] : null; if (!q || q.id !== 'q164' || S.q.st !== 'new') { ARR.done = true; return; }
    if ((ARR.t += dt || 16) < 1400 || (HK.hud && HK.hud.dlgOpen) || (HK.CINE && HK.CINE.on)) return;
    ARR.done = true;
    const talk = () => { try { G.dbg.interact('lacnhi'); } catch (e) { console.warn(e); } };
    const sc = HK.CINE && HK.CINE.KEEP && !HK.CINE.KEEP.has('q164') ? null : HK.CFG.cine === false ? null : wakeScene();
    if (!sc || !HK.CINE) { talk(); return; }
    HK.CINE.seen.q164 = 1;
    HK.CINE.play(sc, () => setTimeout(talk, 400));
  }

  // =====================================================================
  //  NỘI DUNG: cầu nối cuối Chương 11 (Đồ Bàn, q160–q163) và mở đầu Chương 12 (Cõi Lĩnh Nam, q164–q165)
  // =====================================================================
  HK.MOBDEF = Object.assign(HK.MOBDEF || {}, {
    thuyquytn: { name: 'Thủy Quỷ Đầm Thị Nại', model: 'mob/daxoa@6890a0', sc: 65, hp: 4.3, atk: 3.2, reach: 150, speed: 0.12, rad: 40, aggro: 470, lazy: true },
    luontn: { name: 'Thuồng Luồng Con', model: 'mob/tran@507878', sc: 54, hp: 4.0, atk: 3.1, reach: 140, speed: 0.11, rad: 46, aggro: 430, lazy: true }
  });
  const Q12 = [
    { id: 'q160', map: 'doban', name: 'Hai chữ Lĩnh Nam', from: 'lacnhi', to: 'cugiuthap', type: 'talk',
      goal: 'Vào Hoàng Thành, hỏi Cụ Giữ Tháp về hai chữ cổ trên trang Thiên Thư',
      intro: [[LN, 'Hai chữ trên trang sách cổ hơn cả tháp Chăm. Lạc Nhi đọc được… nhưng Lạc Nhi muốn nghe người khác nói trước.'],
        [LN, 'Cụ Giữ Tháp sống lâu nhất vùng này. Mình vào Hoàng Thành hỏi cụ nhé.']],
      done: [['Cụ Giữ Tháp', 'Lĩnh Nam… Lâu lắm rồi ta mới thấy lại hai chữ ấy. Ông nội ta kể từ hồi ta còn để chỏm.'],
        ['Cụ Giữ Tháp', 'Thuở Hồng Bàng, Lạc Long Quân trừ ba con yêu: Ngư Tinh ngoài biển, Hồ Tinh chín đuôi trong đầm, Mộc Tinh trong rừng già.'],
        ['Cụ Giữ Tháp', 'Yêu nghìn năm không giết hết được. Ngài phong chúng lại bằng những tấm ấn, rồi giấu ấn ở những nơi người đời sẽ gìn giữ.'],
        [ME, 'Những trang Thiên Thư ta nhặt suốt dọc đường…'],
        ['Cụ Giữ Tháp', 'Chính là ấn đấy. Ấn rời chỗ cũ thì phong ấn yếu đi. Đêm qua đầm Thị Nại sôi lên, ngư dân ra khơi chưa thấy ai về.'],
        SV('Lĩnh Nam chích quái là sách chép truyện dân gian, truyền thuyết của người Việt, hình thành vào khoảng cuối thời Trần, về sau được nhiều người hiệu đính, bổ sung. Truyện Họ Hồng Bàng trong sách kể việc Lạc Long Quân trừ Ngư Tinh, Hồ Tinh và Mộc Tinh.')],
      reward: { exp: 150000, silver: 5200 } },
    { id: 'q161', map: 'doban', name: 'Đầm Thị Nại nổi sóng', from: 'cugiuthap', to: 'longnhuongdb', type: 'kill', mob: 'thuyquytn', n: 8, region: 'bodamtn',
      goal: 'Ra bờ tây đầm Thị Nại, phía nam trại ven đầm, dẹp tám Thủy Quỷ Đầm Thị Nại',
      intro: [['Cụ Giữ Tháp', 'Người ra đầm xem sao. Long Nhương Tướng Quân đóng trại ở đó, có chuyện gì ngài cũng biết trước.'],
        [LN, 'Lạc Nhi ra bờ đầm chờ người. Đi cẩn thận nhé, nước đầm đêm nay lạ lắm.']],
      done: [['Long Nhương Tướng Quân', 'Người tới đúng lúc. Mấy đêm nay thủy quỷ bò lên bờ, thuyền đánh cá vỡ tan từng chiếc.'],
        ['Long Nhương Tướng Quân', 'Một chiếc thuyền vỡ vừa dạt vào bãi phía nam trại. Ta chưa kịp cho người xem.']],
      reward: { exp: 190000, silver: 7000 } },
    { id: 'q162', map: 'doban', name: 'Xác thuyền trên bãi', from: 'longnhuongdb', to: 'thuyenvodb', type: 'touch', glow: 'thuyenvodb',
      act: { kind: 'search', n: 3, label: 'Lục tìm', icon: 'search', dur: 2600 },
      goal: 'Lục tìm xác thuyền vỡ dạt vào bãi phía nam trại',
      intro: [['Long Nhương Tướng Quân', 'Người xem giúp ta. Ngư dân bảo thuyền bị một con cá lớn đánh vỡ.']],
      done: [['', 'Giữa đống ván vỡ có một chiếc vảy cá to bằng cái nia, ánh xanh như đồng gỉ.'],
        ['', 'Bám trên mạn thuyền là một ông lão chài còn sống, run rẩy chỉ tay ra biển.'],
        ['Ông Lão Chài', 'Con cá… to như quả núi. Mắt đỏ như hai ngọn đèn. Nó đứng dậy trên sóng như người, tay cầm chĩa ba…'],
        [LN, 'Ngư Tinh… Nó tỉnh dậy thật rồi. Người ra bến thuyền gặp Lạc Nhi nhé, Lạc Nhi có chuyện phải làm.']],
      reward: { exp: 160000, silver: 5600, item: 'Vảy Ngư Tinh' } },
    { id: 'q163', map: 'doban', name: 'Theo Lạc Nhi ra khơi', from: 'lacnhi', to: 'lacnhi', type: 'talk',
      goal: 'Ra bến thuyền cạnh trại ven đầm, gặp Lạc Nhi',
      intro: [[LN, 'Người đây rồi. Long Nhương Tướng Quân cho mình mượn chiếc thuyền buồm này.'],
        [ME, 'Lạc Nhi định ra biển lúc này? Ngư Tinh đang ở ngoài kia.'],
        [LN, 'Chính vì nó ở ngoài kia. Nó tìm sáu trang sách, sớm muộn gì cũng tới. Mình ra khơi thì làng ven đầm khỏi bị liên lụy.'],
        [LN, 'Với lại… biển là nhà của Lạc Nhi mà. Ra đó, Lạc Nhi gọi được người giúp mình. Người tin Lạc Nhi không?'],
        [ME, 'Tin. Lên thuyền thôi.']],
      done: [['', 'Gió lạnh. Tối đen. Tiếng sóng xa dần, xa dần…'], [LN, 'Nắm chặt tay Lạc Nhi! Đừng buông ra nhé!']],
      banner: ['Chương 11 · Khép lại', 'Con thuyền rơi vào lòng xoáy nước…'],
      reward: { exp: 120000, silver: 4000 } },
    { id: 'q164', map: 'linhnam', name: 'Tỉnh dậy ở Cõi Lĩnh Nam', from: 'lacnhi', to: 'lacnhi', type: 'talk',
      goal: 'Nói chuyện với Lạc Nhi trên Bãi Sóng Dạt',
      intro: [[LN, 'Người tỉnh rồi! May quá… Lạc Nhi lay mãi người mới mở mắt.'],
        [ME, 'Đây là đâu? Cơn bão… con cá khổng lồ… người đứng trên ngọn sóng…'],
        [LN, 'Đây là Lĩnh Nam. Không phải Lĩnh Nam trong sách đâu, mà là Lĩnh Nam thật, thời trăm họ còn ở nhà sàn, chưa có Văn Lang.'],
        [ME, 'Vậy ta đã đi ngược về mấy nghìn năm?'],
        [LN, 'Người đi qua bao nhiêu thời rồi mà. Mỗi lần sương lên, mặt trống đồng đưa người đi. Lần này là cha Lạc Nhi mở đường.'],
        [ME, 'Cha của Lạc Nhi… là người đứng giữa vầng sáng vàng đêm qua?'],
        [LN, 'Lạc Long Quân. Mẹ ở trên núi, cha ở dưới biển, Lạc Nhi nói với người từ hồi ở Hoa Lư rồi đấy. Chỉ là người không để ý thôi.'],
        [LN, 'Sáu trang Thiên Thư không phải sách. Đó là sáu tấm ấn cha dùng để phong ba con yêu: Ngư Tinh, Hồ Tinh, Mộc Tinh.'],
        [LN, 'Lạc Nhi được giao dẫn người đi gom ấn về… mà không ngờ, lấy ấn khỏi chỗ cũ lại làm phong ấn yếu đi. Hắc Vân Hội biết điều đó từ đầu.'],
        [ME, 'Vậy ra chúng cố ý để ta nhặt từng trang.'],
        [LN, 'Lạc Nhi xin lỗi… Nhưng ở đây, ở thời của cha, mình có thể phong ấn lại từ gốc. Người giúp Lạc Nhi nhé?']],
      done: [[ME, 'Đã tới tận đây rồi, ta đâu thể bỏ dở.'],
        [LN, 'Hihi, Lạc Nhi biết mà! Người thấy không, áo của Lạc Nhi cũng đổi về như hồi ở Văn Lang rồi. Ở đây mới là nhà.'],
        [LN, 'Còn vì sao Lạc Nhi không lớn lên… chuyện ấy dài lắm, để Lạc Nhi kể sau. Đi thôi, phía bắc có khói bếp.']],
      banner: ['Chương 12: Cõi Lĩnh Nam', 'Huyền sử Hồng Bàng · Lĩnh Nam chích quái'],
      reward: { exp: 90000, silver: 3000 } },
    { id: 'q165', map: 'linhnam', name: 'Làng chài ven biển', from: 'lacnhi', to: 'giachai', type: 'talk',
      goal: 'Theo đường cát lên phía bắc, tới Làng Chài Lạc Việt gặp Già Làng Chài',
      intro: [[LN, 'Phía bắc có khói bếp. Người Lạc Việt sống bằng chài lưới, họ sẽ giúp mình.'],
        [LN, 'À, ở đây người ta xăm mình hình rồng, đi chân đất, nói chuyện thật thà. Người cứ thật thà là được.']],
      done: [['Già Làng Chài', 'Người lạ từ biển lên… lại đi cùng một đứa bé mặc áo Lạc như con cháu trong làng.'],
        ['Già Làng Chài', 'Mấy tháng nay có con cá dữ ăn thịt người. Nó hóa thành người cao lớn, cầm chĩa ba, đêm trăng đỏ lại lên bờ bắt người.'],
        ['Già Làng Chài', 'Dân ven biển gọi nó là Ngư Tinh. Thuyền ra khơi không về, làng chài sắp bỏ biển mà đi cả rồi.'],
        [LN, 'Đừng bỏ đi ạ. Lạc Long Quân… ngài sẽ trở lại. Còn bây giờ đã có người này, và có Lạc Nhi.'],
        ['Già Làng Chài', 'Con nói như người nhà của ngài vậy. Được, ta tin. Ở lại làng, ta kể cho mà nghe về con cá ấy.'],
        SV('Theo truyện Họ Hồng Bàng trong Lĩnh Nam chích quái, Ngư Tinh là con cá dữ khổng lồ ở biển Đông, thường hại người đi biển. Lạc Long Quân nung đỏ một khối sắt, ném vào miệng nó, rồi chặt xác nó làm ba khúc.')],
      banner: ['Hồi 1 · Ngư Tinh', 'Còn tiếp: các việc sau của Chương 12 sẽ mở ở bản cập nhật tới'],
      after: ['Chương 12 · còn tiếp', 'Hồi 1 sẽ mở tiếp ở bản sau. Hãy đi khắp Cõi Lĩnh Nam: làng chài, làng Lạc Việt, lò rèn, đầm Xác Cáo, rừng Chiên Đàn…'],
      reward: { exp: 110000, silver: 3800 } }
  ];
  { const L = HK.QUESTS; if (L && !L.some(q => q.id === 'q160')) { let i = L.findIndex(q => q.id === 'ln_e11'); if (i < 0) i = L.findIndex(q => q.id === 'q159'); if (i >= 0) L.splice(i + 1, 0, ...Q12); else L.push(...Q12);
    const e11 = L.find(q => q.id === 'ln_e11'); if (e11) { e11.banner = ['Chương 11 hoàn thành', 'Lạc Nhi muốn hỏi Cụ Giữ Tháp về hai chữ "Lĩnh Nam"']; delete e11.after; } } }
  if (HK.ACT && HK.ACT.DEF) HK.ACT.DEF.q162 = { kind: 'search', n: 3, label: 'Lục tìm', icon: 'search', dur: 2600 };
  Object.assign(HK.NPC_TALK = HK.NPC_TALK || {}, { thuyenvodb: [['', 'Xác thuyền đánh cá vỡ toác, ván mạn cong vênh như bị cái gì cắn.']], thuyenvoln: [['', 'Con thuyền buồm vỡ nát, cột buồm gãy, cánh buồm nâu đỏ vùi trong cát.']] });
  if (HK.LACNHI && HK.LACNHI.IDLE) HK.LACNHI.IDLE.linhnam = [[LN, 'Gió biển ở đây mặn mà lắm. Lạc Nhi nhớ mùi này từ hồi bé xíu.'],
    [LN, 'Đầm phía tây bắc là đầm Xác Cáo. Mai sau người ta gọi nó là Hồ Tây đấy.'], [LN, 'Người Lạc Việt vẽ mình hình rồng, rắn để xuống nước thuồng luồng không hại.'],
    [LN, 'Cha hay ra biển, mẹ hay lên núi. Lạc Nhi thì chạy qua chạy lại, hihi.']];

  // ---- Sổ Sử Việt, khoa thi ----
  if (HK.SUVIET && HK.SUVIET.add) HK.SUVIET.add([
    { id: 'ln_lnck', ch: 13, q: 'q160', img: 'den_trong', title: 'Sách Lĩnh Nam chích quái', era: 'Huyền sử',
      story: ['Lĩnh Nam chích quái là sách gom chép truyện dân gian, truyền thuyết của người Việt thời xưa.',
        'Sách hình thành vào khoảng cuối thời Trần, về sau được nhiều nho sĩ hiệu đính, bổ sung.',
        'Trong sách có các truyện Họ Hồng Bàng, Đổng Thiên Vương, Chử Đồng Tử, Rùa Vàng, Sơn Tinh Thủy Tinh…'],
      fact: 'Tên sách có nghĩa là "chép nhặt chuyện lạ ở đất Lĩnh Nam".', place: '' },
    { id: 'ln_hongbang', ch: 13, q: 'q165', img: 'dong_que', title: 'Lạc Long Quân trừ Ngư Tinh', era: 'Huyền sử',
      story: ['Theo truyện Họ Hồng Bàng, Lạc Long Quân là con của Kinh Dương Vương, thuộc nòi Rồng, quen sống dưới nước.',
        'Ngư Tinh là con cá dữ lớn ở biển Đông, hay hại người. Lạc Long Quân nung đỏ khối sắt ném vào miệng nó rồi chặt xác làm ba khúc.',
        'Ngài còn trừ Hồ Tinh chín đuôi và Mộc Tinh, dạy dân trồng lúa, làm nhà.'],
      fact: 'Người Việt xưa có tục vẽ mình (xăm mình) hình thủy quái để xuống nước không bị thuồng luồng hại.', place: '' }
  ]);
  { const BANK = [
      ['ln_lnck', 1, 'Sách "Lĩnh Nam chích quái" chép loại truyện gì?', 'Truyện dân gian, truyền thuyết', 'Chiếu chỉ của vua', 'Luật lệ triều đình', 'Thơ Đường'],
      ['ln_lnck', 2, 'Sách "Lĩnh Nam chích quái" hình thành vào khoảng thời nào?', 'Cuối thời Trần', 'Thời Hùng Vương', 'Thời Nguyễn', 'Thời Ngô'],
      ['ln_lnck', 3, 'Truyện nào sau đây có trong "Lĩnh Nam chích quái"?', 'Họ Hồng Bàng', 'Truyện Kiều', 'Lục Vân Tiên', 'Chinh phụ ngâm'],
      ['ln_hongbang', 1, 'Theo truyền thuyết, Lạc Long Quân thuộc nòi gì?', 'Nòi Rồng', 'Nòi Tiên', 'Nòi Hổ', 'Nòi Hạc'],
      ['ln_hongbang', 2, 'Lạc Long Quân dùng vật gì ném vào miệng Ngư Tinh?', 'Khối sắt nung đỏ', 'Hòn đá lớn', 'Ngọn giáo đồng', 'Cây đuốc'],
      ['ln_hongbang', 3, 'Người Việt xưa vẽ mình (xăm mình) để làm gì khi xuống nước?', 'Để thủy quái không hại', 'Để đẹp khi đi hội', 'Để phân biệt làng', 'Để giữ ấm']
    ];
    const add = () => { try { if (HK.THI && Array.isArray(HK.THI.bank) && !HK.THI.bank.some(r => r[0] === 'ln_lnck')) HK.THI.bank.push(...BANK); } catch (e) { console.warn('linhnam: ngân hàng đề', e); } };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', add); else setTimeout(add, 0); }

  // =====================================================================
  //  ĐỒ BÀN: bến thuyền ven đầm (thuyền buồm 3D, Lạc Nhi chờ), xác thuyền vỡ (q162), bãi thủy quỷ (q161)
  // =====================================================================
  const DBX = { spot: null };
  const DBM = HK.MAPS && HK.MAPS.doban;
  if (DBM && !DBM._ln12) {
    DBM._ln12 = true; const b0 = DBM.build;
    DBM.build = async function (WD) {
      const r = await b0.apply(this, arguments);
      try {
        const DB = HK.DB, P = DB.P0, inW = DB.inWater, T = P.TRAIDAM, qi = id => HK.QUESTS.findIndex(q => q.id === id);
        const shore = (z, x0) => { let x = x0; for (let k = 0; k < 400 && !inW(x, z, 0); k++) x += 25; return x; };   // đi về phía đông tới mép nước
        const zb = T.z + 900, xb = shore(zb, T.x), zw = T.z + 2300, xw = shore(zw, T.x - 400), zr = T.z + 3600, xr = shore(zr, T.x - 1200);
        const free = (x, z) => { for (let k = 0; k < 40; k++) { if (!WD.blocked(x, z) && !inW(x, z, 50)) return { x, z }; x -= 30; z += (k % 2 ? 1 : -1) * 15; } return { x, z }; };
        const SP = HK.SP, sinP = Math.sin(SP.pitch || 0.66);
        const hidden = (x, z) => (SP.items || []).some(it => { const e = it.e; if (!e || e.k === 'flat' || e.k === 'grass' || e.k === 'bush' || it.z <= z - 60) return false;
          const w = e.w * it.s, h = e.h * it.s, x0 = it.x + (it.flip ? -(1 - e.ax) : -e.ax) * w, x1 = x0 + w; if (x < x0 - 80 || x > x1 + 80) return false;
          const top = (1 - e.ay) * h, dz = it.z - z; return dz * sinP < top * 0.92 && dz < 1100; });
        let wreckSpot = null; for (let z = T.z + 1300; z < T.z + 7000 && !wreckSpot; z += 120) for (const dx of [150, 320]) { const x = shore(z, T.x - 600) - dx; if (!WD.blocked(x - 150, z + 100) && !inW(x, z, 40) && !hidden(x, z) && !hidden(x - 150, z + 100)) { wreckSpot = { x, z }; break; } }
        if (!wreckSpot) wreckSpot = { x: xw - 140, z: zw };
        let lnSpot = null; for (let d = 0; d < 900 && !lnSpot; d += 60) for (const sg of [1, -1]) { const z = zb + 90 + sg * d, x = shore(z, T.x - 400) - 230; if (!WD.blocked(x, z) && !inW(x, z, 50) && !hidden(x, z)) { lnSpot = { x, z }; break; } }
        if (!lnSpot) lnSpot = free(xb - 230, zb + 90);
        DBX.spot = { ln: lnSpot, boat: { x: xb + 260, z: zb - 40 }, wreck: wreckSpot };
        // thuyền buồm 3D đậu sát bờ, đèn lồng
        const boat = makeBoat({}); boat.position.set(xb + 260, 0, zb - 40); boat.rotation.y = 0.35; boat.scale.setScalar(0.72); HK.R.scene.add(boat);
        // xác thuyền đánh cá vỡ trên bãi (vật nhiệm vụ q162)
        const wr = makeBoat({ broken: true }); wr.position.set(wreckSpot.x + 60, 4, wreckSpot.z - 40); wr.rotation.set(0.62, 2.3, -0.3); wr.scale.setScalar(0.45); HK.R.scene.add(wr);
        { const pm = new THREE.MeshLambertMaterial({ map: boatTex().plank }); for (let i = 0; i < 7; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(70 + Math.random() * 120, 6, 16 + Math.random() * 10), pm); b.position.set(wreckSpot.x - 220 + Math.random() * 380, 4, wreckSpot.z - 120 + Math.random() * 300); b.rotation.set(0, Math.random() * 3.14, (Math.random() - 0.5) * 0.3); HK.R.scene.add(b); } }
        WD.objs = (WD.objs || []).concat([{ id: 'thuyenvodb', name: 'Xác Thuyền Vỡ', x: wreckSpot.x - 140, z: wreckSpot.z + 120, h: 150 }]);
        // Lạc Nhi chờ ở bến khi đã sang việc q161 trở đi
        const S = HK.game && HK.game.dbg ? HK.game.dbg.save() : null, i161 = qi('q161');
        const ln = (WD.npcs || []).find(n => n.id === 'lacnhi'); if (ln && S && S.q && i161 >= 0 && S.q.i >= i161) { ln.x = lnSpot.x; ln.z = lnSpot.z; ln.face = 1.2; }
        // bãi thủy quỷ (q161): bờ tây đầm, phía nam bến
        const RC = { x: xr - 520, z: zr };
        const qAt = (id, st) => { const s = HK.game && HK.game.dbg ? HK.game.dbg.save() : null; if (!s || !s.q) return false; const j = qi(id); return j >= 0 && s.q.i === j && (!st || s.q.st === st); };
        WD.regions = (WD.regions || []).concat([{ id: 'bodamtn', name: 'Bờ Tây Đầm Thị Nại', test: (x, z) => hyp(x - RC.x, (z - RC.z) * 1.2) < 1050 && !inW(x, z, 40) && (!DB.pathD || DB.pathD(x, z) > 30),
          circle: [RC.x, RC.z, 700], count: 10, mobs: [['thuyquytn', 7], ['luontn', 3]], lv: [88, 89], active: () => qAt('q161', 'go') }]);
      } catch (e) { console.warn('linhnam: Đồ Bàn', e); }
      return r;
    };
  }
  // ---- theo dõi tiến trình: dời Lạc Nhi ra bến, tải trước mẫu cho thước phim, sang Cõi Lĩnh Nam sau q163 ----
  let TRAV = false, PRE = false;
  setInterval(() => {
    try {
      const G = HK.game; if (!G || !G.started || !G.dbg) return;
      const S = G.dbg.save(); if (!S || !S.q) return; const q = HK.QUESTS[S.q.i]; if (!q) return;
      const idx = id => HK.QUESTS.findIndex(x => x.id === id);
      if (S.map === 'doban') {
        const ln = G.npcs.find(n => n.id === 'lacnhi');
        if (ln && DBX.spot && S.q.i >= idx('q161') && hyp(ln.x - DBX.spot.ln.x, ln.z - DBX.spot.ln.z) > 50 && !(HK.hud && HK.hud.dlgOpen)) { ln.x = DBX.spot.ln.x; ln.z = DBX.spot.ln.z; if (ln.model) ln.model.face(1.2); }
        if (!PRE && (q.id === 'q162' || q.id === 'q163') && HK.GLB && HK.GLB.load) { PRE = true; for (const k of ['glb/lacnhi4', 'glb/ngutinh', 'glb/lacquan']) HK.GLB.load(k).catch(() => {}); }
        if (q.id === 'q164' && !TRAV && !(HK.CINE && HK.CINE.on) && !(HK.hud && (HK.hud.dlgOpen || HK.hud.askOpen))) { TRAV = true; blackout(true); setTimeout(() => G.dbg.travel('linhnam', 'baibien'), 1600); }
      }
    } catch (e) { console.warn('linhnam: theo dõi', e); }
  }, 600);
  // =====================================================================
  //  HỒI 1 · NGƯ TINH (q166 → q175): lâu la ven biển, khấn gọi Lạc Long Quân, gỗ chiên đàn, lò rèn, khối sắt nung,
  //  vượt biển ra Hòn Ngư, trùm Ngư Tinh, thước phim "Ba khúc cá", Trang Thiên Thư VII.
  // =====================================================================
  HK.MOBDEF = Object.assign(HK.MOBDEF || {}, {
    thuyquyln: { name: 'Lâu La Ngư Tinh', model: 'mob/nguquai@5888a8', sc: 62, hp: 4.4, atk: 3.3, reach: 150, speed: 0.12, rad: 40, aggro: 470, lazy: true },
    thuongluongln: { name: 'Thuồng Luồng Biển', model: 'mob/tran@487880', sc: 65, hp: 4.3, atk: 3.3, reach: 150, speed: 0.11, rad: 48, aggro: 440, lazy: true },
    ngubinhln: { name: 'Ngư Binh Lên Bờ', model: 'mob/nguquai@689888', sc: 64, hp: 4.2, atk: 3.2, reach: 150, speed: 0.12, rad: 40, aggro: 450, lazy: true },
    ngutinhboss: { name: 'Ngư Tinh', model: 'glb/ngutinh', sc: 108, hp: 60, atk: 4.0, reach: 240, speed: 0.1, rad: 95, elite: true, boss: true, aggro: 720, respawn: 60000, lazy: true,
      skill: { name: 'Hải Triều Cuồng Lan', r: 470, warn: 1300, cd: 4600, k: 3.8, kind: 'water', color: 0x60c0ff, color2: 0x0a2030 } }
  });
  const Q13 = [
    { id: 'q166', map: 'linhnam', name: 'Lâu la của Ngư Tinh', from: 'giachai', to: 'giachai', type: 'kill', mob: 'thuyquyln', n: 8, region: 'baichai',
      goal: 'Theo đường cát về phía nam làng, dẹp tám Lâu La Ngư Tinh trên bãi',
      intro: [['Già Làng Chài', 'Đêm nào bọn lâu la của con cá cũng bò lên bãi phía nam, lôi lưới, đập thuyền, bắt cả gà vịt.'],
        ['Già Làng Chài', 'Người đuổi chúng đi trước đã, rồi ta mới tin được người.']],
      done: [['Già Làng Chài', 'Bãi cát sạch rồi! Đêm nay trẻ con trong làng ngủ yên.'], ['Già Làng Chài', 'Còn bọn thuồng luồng ở bến thuyền nữa. Trai làng ta đang khổ vì chúng.']],
      reward: { exp: 160000, silver: 5600 } },
    { id: 'q167', map: 'linhnam', name: 'Thuồng luồng ở bến', from: 'giachai', to: 'traichai', type: 'kill', mob: 'thuongluongln', n: 6, region: 'benchai',
      goal: 'Xuống bến thuyền độc mộc, dẹp sáu Thuồng Luồng Biển rồi gặp Trai Làng Chài',
      intro: [['Già Làng Chài', 'Thuồng luồng nằm phục dưới nước cạn quanh bến. Người cẩn thận, chúng quấn chân kéo xuống nước đấy.']],
      done: [['Trai Làng Chài', 'Người lạ mà gan quá! Bọn ta phải vẽ mình hình rồng mới dám xuống nước.'],
        SV('Theo truyện Họ Hồng Bàng, người Việt xưa ở ven sông biển hay bị thuồng luồng hại. Lạc Long Quân dạy dân vẽ mình hình thủy quái để chúng tưởng là đồng loại mà không hại. Tục vẽ mình (xăm mình) có từ đó.'),
        ['Trai Làng Chài', 'Con bé đi cùng người cứ nhìn ra phía Mũi Đá mãi. Người hỏi nó xem.']],
      reward: { exp: 165000, silver: 5800 } },
    { id: 'q168', map: 'linhnam', name: 'Khấn gọi Lạc Long Quân', from: 'lacnhi', to: 'dathomd', type: 'touch', glow: 'dathomd',
      act: { kind: 'bow', n: 3, label: 'Thắp hương khấn', icon: 'incense', prop: 'incense', dur: 2800 },
      goal: 'Lên Mũi Đá phía bắc làng chài, thắp hương khấn trước Đá Thờ',
      intro: [[LN, 'Một mình người với lưới không đánh được Ngư Tinh đâu. Phải có cha.'],
        [ME, 'Gọi Lạc Long Quân… bằng cách nào?'],
        [LN, 'Cha dặn các con: khi nào gặp nạn thì gọi, cha sẽ về. Trên Mũi Đá có đá thờ, người thắp hương giúp Lạc Nhi nhé.']],
      done: [['Lạc Long Quân', 'Ta nghe tiếng gọi. Con đã đưa người này tới, tốt lắm.'],
        [LN, 'Cha!'],
        ['Lạc Long Quân', 'Người từ đời sau tới, mang theo sáu tấm ấn đã rời chỗ cũ. Ngư Tinh đánh hơi được ấn nên mới thức dậy sớm hơn ta tưởng.']],
      reward: { exp: 150000, silver: 5200 } },
    { id: 'q169', map: 'linhnam', name: 'Lời dạy nòi Rồng', from: 'lacquanln', to: 'thorenlv', type: 'talk',
      goal: 'Về Làng Lạc Việt giữa đồng, gặp Thợ Rèn Lạc Việt ở lò rèn',
      intro: [['Lạc Long Quân', 'Vảy Ngư Tinh cứng hơn đá, giáo đồng đâm không thủng. Chỉ có một cách: nung đỏ một khối sắt, chờ nó há miệng mà ném vào.'],
        ['Lạc Long Quân', 'Hang của nó ở Hòn Ngư ngoài khơi. Thuyền độc mộc không vượt nổi sóng ở đó, phải đóng thuyền lớn.'],
        ['Lạc Long Quân', 'Người về Làng Lạc tìm Thợ Rèn. Lửa lò của hắn nung được sắt.']],
      done: [['Thợ Rèn Lạc Việt', 'Khối sắt cho Lạc Long Quân à? Lò này nung đồng thì quen, nung sắt cần lửa to gấp đôi.'],
        ['Thợ Rèn Lạc Việt', 'Phải có gỗ chiên đàn. Gỗ ấy cháy lâu, lửa trắng, lại đủ chắc để đóng thuyền lớn nữa.']],
      reward: { exp: 140000, silver: 5000 } },
    { id: 'q170', map: 'linhnam', name: 'Gỗ chiên đàn', from: 'thorenlv', to: 'gochiendan', type: 'touch', glow: 'gochiendan',
      act: { kind: 'chop', n: 5, label: 'Chặt gỗ', icon: 'axe', snd: 'chop', dur: 2600 },
      goal: 'Theo đường về phía tây nam, chặt Gỗ Chiên Đàn ở bìa Rừng Chiên Đàn',
      intro: [['Thợ Rèn Lạc Việt', 'Bìa rừng phía tây nam có cây chiên đàn đổ. Người chặt về năm khúc, phần làm than, phần đóng thuyền.']],
      done: [['', 'Năm khúc gỗ chiên đàn thơm ngát được trai làng khiêng về. Phần đóng thuyền đưa xuống bến, phần làm than đưa vào lò.'],
        SV('Gỗ chiên đàn (đàn hương) là gỗ thơm quý. Trong truyện Mộc Tinh, Lĩnh Nam chích quái kể về một cây chiên đàn cổ thụ lâu năm hóa thành yêu.')],
      reward: { exp: 150000, silver: 5300 } },
    { id: 'q171', map: 'linhnam', name: 'Lửa lò rèn', from: 'thorenlv', to: 'lorenln', type: 'touch', glow: 'lorenln',
      act: { kind: 'kneel', n: 4, label: 'Thổi bễ', icon: 'fire', snd: 'fire', dur: 2400 },
      goal: 'Thổi bễ cho Lò Rèn cháy đủ nóng',
      intro: [['Thợ Rèn Lạc Việt', 'Than chiên đàn vào lò rồi. Người thổi bễ giúp ta, thổi đều tay, đến khi lửa trắng thì thôi.']],
      done: [['', 'Lửa trong lò từ đỏ chuyển vàng, rồi trắng xóa. Hơi nóng phả ra rát mặt.'], ['Thợ Rèn Lạc Việt', 'Được rồi! Giờ đưa sắt vào nung.']],
      reward: { exp: 140000, silver: 5000 } },
    { id: 'q172', map: 'linhnam', name: 'Khối sắt nung đỏ', from: 'thorenlv', to: 'desat', type: 'touch', glow: 'desat',
      act: { kind: 'chop', n: 3, label: 'Rèn sắt', icon: 'stone', snd: 'stone', dur: 2800 },
      goal: 'Rèn khối sắt trên Đe Rèn cạnh lò',
      intro: [['Thợ Rèn Lạc Việt', 'Sắt đỏ rồi! Đặt lên đe, người đập cho chắc, ta giữ kìm.']],
      done: [['Thợ Rèn Lạc Việt', 'Khối sắt này nhúng nước không nguội, cứ đỏ rực mãi. Lạ thật, như có thần lực của Lạc Long Quân trong đó.'],
        SV('Người Lạc Việt thời Đông Sơn đã biết luyện đồng, đúc trống đồng, rìu, giáo đồng. Đồ sắt xuất hiện muộn hơn, vào cuối thời Văn Lang – Âu Lạc.'),
        ['Thợ Rèn Lạc Việt', 'Thuyền lớn cũng xong rồi. Trai làng chài chờ người ở bến.']],
      reward: { exp: 160000, silver: 5600, item: 'Khối Sắt Nung Đỏ' } },
    { id: 'q173', map: 'linhnam', name: 'Vượt biển ra Hòn Ngư', from: 'traichai', to: 'traichai', type: 'travel', dest: 'linhnam', entry: 'honngu',
      hint: 'Trai Làng Chài đứng ở bến thuyền độc mộc.',
      ask: 'Chèo thuyền lớn ra Hòn Ngư?', askSub: 'Thuyền gỗ chiên đàn rẽ sóng ra khơi. Lạc Nhi ngồi mũi thuyền, khối sắt đỏ rực trong giỏ đồng.',
      intro: [['Trai Làng Chài', 'Thuyền lớn đóng xong rồi, gỗ chiên đàn chắc nịch. Ta chèo, người giữ khối sắt.'],
        [LN, 'Cha đã ra Hòn Ngư trước rồi. Đi thôi!']],
      reward: { exp: 60000, silver: 2000 } },
    { id: 'q174', map: 'linhnam', name: 'Ngư Tinh', from: 'lacnhi', to: 'lacquanln', type: 'kill', mob: 'ngutinhboss', n: 1, region: 'hangngu', take: 'Khối Sắt Nung Đỏ',
      goal: 'Vào giữa đảo trước Hang Ngư Tinh, đánh Ngư Tinh trọng thương rồi gặp Lạc Long Quân',
      intro: [[LN, 'Hang của nó ở ngay giữa đảo. Nó sẽ lên bờ khi ngửi thấy sáu trang sách.'],
        [LN, 'Người đánh cho nó trọng thương, cha sẽ lo phần còn lại. Cẩn thận chĩa ba của nó, sóng nước nó gọi lên đau lắm!']],
      done: [['Lạc Long Quân', 'Làm tốt lắm. Từ nay biển Đông yên rồi.'],
        SV('Truyện kể Lạc Long Quân chặt xác Ngư Tinh làm ba khúc. Đầu cá hóa thành núi, gọi là Cẩu Đầu Sơn; khúc đuôi trôi ra ngoài khơi, nơi ấy về sau gọi là Bạch Long Vĩ, nay là một huyện đảo của Hải Phòng.'),
        ['Lạc Long Quân', 'Ấn thứ nhất phải đặt về chỗ cũ. Con bé sẽ chỉ cho người.']],
      reward: { exp: 260000, silver: 9200 } },
    { id: 'q175', map: 'linhnam', name: 'Trang Thiên Thư thứ bảy', from: 'lacnhi', to: 'giachai', type: 'talk',
      goal: 'Theo thuyền về bến, mang tin thắng trận về cho Già Làng Chài',
      intro: [[LN, 'Người nhìn này! Giữa xác cá còn lại một trang sách sáng rực. Trang thứ bảy!'],
        [LN, 'Đây là ấn cha dùng phong Ngư Tinh ngày trước. Giờ con cá đã chết hẳn, ấn này chỉ còn là một trang sách bình thường… à không, một trang sách đẹp nhất.'],
        [ME, 'Sáu trang trước thì sao?'],
        [LN, 'Còn hai con yêu nữa: Hồ Tinh trong đầm và Mộc Tinh trong rừng. Phong lại xong thì sáu trang kia mới yên. Mình về báo tin cho làng chài trước nhé.']],
      done: [['Già Làng Chài', 'Ngư Tinh chết rồi? Thật sao? Đầu nó hóa núi đá ngoài khơi kia à!'],
        ['Già Làng Chài', 'Làng chài ta lại ra biển được rồi. Người ở lại ăn mừng với dân làng, đêm nay đánh trống đồng!'],
        [LN, 'Hihi, Lạc Nhi muốn ăn cá nướng! … Nhưng Lạc Nhi nghe phía tây bắc, đầm Xác Cáo, có tiếng cáo kêu. Hồi sau sẽ khó hơn đấy.']],
      banner: ['Hồi 1 hoàn thành · Ngư Tinh', 'Nhận Trang Thiên Thư VII · Hồi 2 Hồ Tinh sắp mở'],
      after: ['Chương 12 · Hồi 1 đã xong', 'Hồi 2 (Hồ Tinh chín đuôi, đầm Xác Cáo) sẽ mở ở bản sau. Cõi Lĩnh Nam còn việc phụ cho người chịu khó.'],
      reward: { exp: 200000, silver: 8000, item: 'Trang Thiên Thư VII' } }
  ];
  { const L = HK.QUESTS; if (L && !L.some(q => q.id === 'q166')) { const i = L.findIndex(q => q.id === 'q165'); if (i >= 0) L.splice(i + 1, 0, ...Q13); else L.push(...Q13);
    const q165 = L.find(q => q.id === 'q165'); if (q165) { q165.banner = ['Hồi 1 · Ngư Tinh', 'Già Làng Chài nhờ người đuổi lâu la của con cá']; delete q165.after; } } }
  if (HK.ACT && HK.ACT.DEF) Object.assign(HK.ACT.DEF, { q168: Q13[2].act, q170: Q13[4].act, q171: Q13[5].act, q172: Q13[6].act });
  if (HK.CINE) HK.CINE.Q.q172 = { focus: 'desat', title: 'Khối sắt nung đỏ', lines: ['Búa đập xuống, tia lửa bắn tung như sao sa.', 'Khối sắt đỏ rực, nhúng nước vẫn không nguội.', 'Người Lạc Việt gọi đó là sắt của thần Rồng.'] };
  Object.assign(HK.NPC_TALK, {
    lacquanln: [['Lạc Long Quân', 'Ta là giống Rồng, quen ở dưới nước. Lên cạn lâu thì nhớ biển.'], ['Lạc Long Quân', 'Dân Lạc chăm lắm. Trồng lúa nước, đánh cá, đúc đồng, chẳng thua ai.']],
    dathomd: [['', 'Hòn đá phẳng nhìn ra biển, trên có tượng chim hạc bằng đồng, khói hương còn vương.']],
    gochiendan: [['', 'Thân cây chiên đàn đổ, gỗ thơm ngát.']], lorenln: [['', 'Lò rèn đắp đất sét, lửa cháy ngày đêm.']], desat: [['', 'Chiếc đe đá đen bóng, mặt lõm vì búa đập.']],
    thuyenhon: [['Thuyền Ra Hòn Ngư', 'Thuyền chắc rồi, sóng to mấy cũng không lật.']], thuyenve: [['Thuyền Về Làng Chài', 'Người muốn về bờ thì lên thuyền.']]
  });

  // ---- vật che phần chìm dưới nước (nước bản đồ không ghi độ sâu): đĩa vô hình ghi độ sâu ngay trên mặt nước ----
  function occluder(x, z, r) { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 40), new THREE.MeshBasicMaterial({ colorWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(x, 1.5, z); m.renderOrder = -1; HK.R.scene.add(m); return m; }
  function sprMesh(key, x, z, s, flip) {   // ảnh cảnh vật dựng riêng (như makeStage của Đồ Bàn) để nâng lên / hạ xuống trong thước phim
    const SP = HK.SP, e = SP.man[key]; if (!e) return null; const geo = new THREE.PlaneGeometry(1, 1); geo.translate(0.5, 0.5, 0);
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: HK.VL.T('spr/' + key + '.webp'), alphaTest: 0.45, side: THREE.DoubleSide })), w = e.w * s, h = e.h * s;
    const base = new THREE.Matrix4().makeRotationX(-SP.pitch).multiply(new THREE.Matrix4().makeScale(flip ? -w : w, h, 1)).multiply(new THREE.Matrix4().makeTranslation(-e.ax, -e.ay, 0));
    m.matrixAutoUpdate = false; m.frustumCulled = false; HK.R.scene.add(m);
    return { m, set(y) { m.matrix.makeTranslation(x, y, z).multiply(base); } };
  }
  const DUSK = { f: new THREE.Color(0.98, 0.66, 0.42), h: new THREE.Color(1, 0.78, 0.6), s: new THREE.Color(1, 0.62, 0.38) };
  function dusk(k) { const Rr = HK.R; Rr.scene.fog.color.lerp(DUSK.f, k); Rr.hemi.color.lerp(DUSK.h, k * 0.8); Rr.sun.color.lerp(DUSK.s, k); Rr.sun.intensity *= 1 - 0.25 * k; }   // ánh chiều tà
  // ---- thước phim q168: Lạc Long Quân đứng dậy từ biển trước Mũi Đá ----
  if (HK.CINE) HK.CINE.reg.q168 = () => {
    const G = HK.game, Wd = HK.world; if (!G || !G.hero || !Wd.dbg || !Wd.dbg.linhnam) return null;
    const SPt = { x: coastX(ALTAR.z) + 950, z: ALTAR.z + 120 }, E = k => k * k * (3 - 2 * k), fx = HK.fx;
    const st = { a: null, oc: null, glow: null, dead: false, acc: 0 };
    return {
      music: 'sutich', night: 0,
      start() { st.oc = occluder(SPt.x, SPt.z, 560); st.glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: HK.art.glow(), color: 0xffc860, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
        st.glow.scale.set(2600, 2600, 1); HK.R.scene.add(st.glow);
        HK.GLB.actor('glb/lacquan', { glb: { h: 980, blob: false } }).then(a => { if (st.dead) return; st.a = a; a.root.position.set(SPt.x, -1000, SPt.z); a.face(Math.atan2(ALTAR.x - SPt.x, ALTAR.z - SPt.z)); a.yaw = a.wantYaw; HK.R.scene.add(a.root); }).catch(e => console.warn(e)); },
      tick(t, dt) {
        dusk(0.55);
        const up = E(HK.clamp((t - 6500) / 6000, 0, 1)), fade = 1 - E(HK.clamp((t - 21500) / 2500, 0, 1));
        if (st.a) { st.a.root.position.y = -1000 + 1000 * up; st.a.update(dt, false); st.a.root.visible = fade > 0.02; }
        st.glow.position.set(SPt.x, 500 + 300 * up, SPt.z); st.glow.material.opacity = 0.55 * E(HK.clamp((t - 5500) / 3000, 0, 1)) * fade;
        if ((st.acc += dt) > 200 && t > 6000 && t < 22000) { st.acc = 0; fx.embers(SPt.x + HK.rnd(-260, 260), 40, SPt.z + HK.rnd(-160, 160), { n: 3, r0: 60, size: 40, up0: 0.2, up1: 0.6, life: 1800, color: 0xffe2a0, color2: 0xd08a20, force: true }); }
      },
      shots: [
        { d: 7000, from: { x: ALTAR.x + 200, z: ALTAR.z + 260, dist: 2400, pitch: 0.78, yaw: -0.04 }, to: { x: (ALTAR.x + SPt.x) / 2, z: ALTAR.z + 160, dist: 2600, pitch: 0.7, yaw: 0.02 } },
        { d: 8000, from: { x: SPt.x, z: SPt.z, y: 300, dist: 2900, pitch: 0.42, yaw: 0.06 }, to: { x: SPt.x, z: SPt.z, y: 560, dist: 2300, pitch: 0.36, yaw: -0.04 } },
        { d: 9500, from: { x: SPt.x - 300, z: SPt.z, y: 500, dist: 2600, pitch: 0.5, yaw: -0.06 }, to: { x: (ALTAR.x + SPt.x) / 2, z: ALTAR.z + 200, y: 200, dist: 3600, pitch: 0.68, yaw: 0.04 } }
      ],
      caps: [
        { at: 800, d: 6000, t: 'Khấn gọi', s: 'Ba nén hương cháy trên đá thờ. Lạc Nhi gọi vào biển xa bằng tiếng của người Lạc.', say: 'F' },
        { at: 7600, d: 6600, s: 'Mặt biển sáng dần. Từ dưới sóng, một bóng người khổng lồ đứng dậy, áo choàng như mây chiều.' },
        { at: 15200, d: 7000, t: 'Lạc Long Quân', s: 'Vị thần nòi Rồng, con của Kinh Dương Vương, nghe tiếng con gọi mà trở về đất liền.' }
      ],
      ev: [
        { at: 6400, fn: () => { for (let i = 0; i < 3; i++) HK.later(() => fx.ring(SPt.x, SPt.z, { r: 500 + i * 200, dur: 1800, color: 0xffe2a0, color2: 0xd08a20, grow: 0.5 }), i * 400); if (HK.audio) HK.audio.play('gong'); } },
        { at: 12800, fn: () => { if (st.a) { st.a.play('raise', false); if (st.a.cur) st.a.cur.hold = true; } fx.pillar && fx.pillar(SPt.x, SPt.z, { kind: 'holy', r: 160, h: 1800, dur: 6000, color: 0xffe2a0, color2: 0xd08a20 }); fx.flash && fx.flash(SPt.x, 900, SPt.z, { size: 900, dur: 700 }); } }
      ],
      end() { st.dead = true; if (st.a) st.a.remove(); if (st.oc) HK.R.scene.remove(st.oc); if (st.glow) HK.R.scene.remove(st.glow); }
    };
  };
  // ---- thước phim q174: Ba khúc cá — khối sắt nung đỏ vào miệng Ngư Tinh, chặt ba khúc, đầu hóa núi đá ----
  if (HK.CINE) HK.CINE.reg.q174 = () => {
    const G = HK.game, Wd = HK.world; if (!G || !G.hero || !Wd.dbg || !Wd.dbg.linhnam) return null;
    const I = ISL[0], N = NTSPOT, NH = 1700, E = k => k * k * (3 - 2 * k), fx = HK.fx;
    const lq = G.npcs.find(n => n.id === 'lacquanln'), L0 = lq ? { x: lq.x, z: lq.z } : { x: I.x - 300, z: I.z + 640 };
    const st = { a: null, oc: null, iron: null, ig: null, rock: null, tail: null, slash: [], dead: false, acc: 0 };
    const mouth = () => ({ x: N.x - 40, y: (st.a ? st.a.root.position.y : -300) + NH * 0.86, z: N.z + 60 });
    return {
      music: 'sutich', night: 0,
      start() {
        st.oc = occluder(N.x, N.z, 820);
        st.iron = new THREE.Mesh(new THREE.BoxGeometry(70, 70, 70), new THREE.MeshBasicMaterial({ color: 0xff5a18 })); st.iron.visible = false; HK.R.scene.add(st.iron);
        st.ig = new THREE.Sprite(new THREE.SpriteMaterial({ map: HK.art.glow(), color: 0xff7030, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false })); st.ig.scale.set(420, 420, 1); st.ig.visible = false; HK.R.scene.add(st.ig);
        st.tail = new THREE.Sprite(new THREE.SpriteMaterial({ map: HK.art.glow(), color: 0x9fd8ff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); st.tail.scale.set(700, 700, 1); HK.R.scene.add(st.tail);
        const slT = cvTex(256, 32, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, 'rgba(255,240,190,0)'); gr.addColorStop(0.35, 'rgba(255,240,190,0.9)'); gr.addColorStop(0.7, 'rgba(255,255,240,1)'); gr.addColorStop(1, 'rgba(255,240,190,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); const v = g.createLinearGradient(0, 0, 0, h); v.addColorStop(0, 'rgba(0,0,0,1)'); v.addColorStop(0.5, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,1)'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = v; g.fillRect(0, 0, w, h); });
        for (let i = 0; i < 3; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1500, 90), new THREE.MeshBasicMaterial({ map: slT, color: 0xffe8a0, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); m.position.set(N.x, NH * (0.3 + i * 0.22), N.z + 220); m.rotation.z = 0.35 - i * 0.3; HK.R.scene.add(m); st.slash.push(m); }
        st.rock = sprMesh('hl_nui3', N.x, N.z, 1.6, true); if (st.rock) st.rock.set(-2200);
        HK.GLB.actor('glb/ngutinh', { glb: { h: NH, blob: false } }).then(a => { if (st.dead) return; st.a = a; a.root.position.set(N.x, -NH, N.z); a.face(Math.atan2(L0.x - N.x, L0.z - N.z)); a.yaw = a.wantYaw; HK.R.scene.add(a.root); a.play('roar', false); }).catch(e => console.warn(e));
        if (lq && lq.model) lq.model.face(Math.atan2(N.x - lq.x, N.z - lq.z));
      },
      tick(t, dt) {
        dusk(0.45);
        const rise = E(HK.clamp(t / 4500, 0, 1)), sink = E(HK.clamp((t - 19500) / 4000, 0, 1));
        if (st.a) { st.a.root.position.y = -NH + (NH - 380) * rise - 2300 * sink; st.a.update(dt, false); st.a.root.visible = sink < 0.99; }
        // khối sắt bay theo đường cong
        const f0 = 12300, f1 = 13900;
        if (t > f0 && t < f1) { const u = (t - f0) / (f1 - f0), m = mouth(), x = L0.x + (m.x - L0.x) * u, z = L0.z + (m.z - L0.z) * u, y = 260 + (m.y - 260) * u + 900 * Math.sin(Math.PI * u);
          st.iron.visible = st.ig.visible = true; st.iron.position.set(x, y, z); st.iron.rotation.set(t * 0.01, t * 0.013, 0); st.ig.position.set(x, y, z);
          if ((st.acc += dt) > 40) { st.acc = 0; fx.embers(x, y, z, { n: 3, r0: 20, size: 40, up0: 0.05, up1: 0.2, life: 900, color: 0xffb050, color2: 0xd03010, force: true }); } }
        else { st.iron.visible = st.ig.visible = false; }
        // ba nhát chém
        for (let i = 0; i < 3; i++) { const t0 = 16200 + i * 900, k = t > t0 && t < t0 + 700 ? 1 - (t - t0) / 700 : 0; st.slash[i].material.opacity = k; st.slash[i].position.y = (st.a ? st.a.root.position.y : 0) + NH * (0.3 + i * 0.22); }
        // đầu cá hóa núi đá, khúc đuôi trôi xa
        if (st.rock) st.rock.set(-2200 + 2200 * E(HK.clamp((t - 22500) / 4500, 0, 1)));
        const tu = HK.clamp((t - 23500) / 7000, 0, 1); st.tail.position.set(N.x + 600 + 7000 * tu, 120, N.z - 400 - 1500 * tu); st.tail.material.opacity = tu > 0 ? 0.8 * Math.sin(Math.PI * tu) : 0;
        if (t > 22500 && t < 27000 && Math.random() < 0.35) fx.embers(N.x + HK.rnd(-500, 500), 30, N.z + HK.rnd(-200, 200), { n: 2, r0: 40, size: 70, up0: 0.2, up1: 0.5, life: 1400, color: 0xe8f4ff, color2: 0x7aa0b8, force: true });
      },
      shots: [
        { d: 8000, from: { x: (I.x + N.x) / 2, z: N.z + 200, y: 500, dist: 4400, pitch: 0.52, yaw: 0.04 }, to: { x: (I.x + N.x) / 2 + 300, z: N.z + 100, y: 700, dist: 3800, pitch: 0.46, yaw: -0.03 } },
        { d: 5600, from: { x: L0.x + 100, z: L0.z, y: 120, dist: 1400, pitch: 0.42, yaw: -0.08 }, to: { x: L0.x + 220, z: L0.z - 40, y: 200, dist: 1150, pitch: 0.38, yaw: 0.05 } },
        { d: 8400, from: { x: (L0.x + N.x) / 2 + 300, z: N.z + 100, y: 800, dist: 4000, pitch: 0.44, yaw: 0.02 }, to: { x: N.x - 100, z: N.z, y: 900, dist: 3200, pitch: 0.4, yaw: -0.02 } },
        { d: 10000, from: { x: N.x, z: N.z, y: 400, dist: 3800, pitch: 0.5, yaw: 0.03 }, to: { x: N.x + 1800, z: N.z - 400, y: 200, dist: 6200, pitch: 0.66, yaw: -0.02 } }
      ],
      caps: [
        { at: 800, d: 6600, t: 'Hòn Ngư', s: 'Ngư Tinh trọng thương lặn xuống, rồi trồi lên lần cuối giữa sóng dữ, gầm vang cả biển.' },
        { at: 8300, d: 5200, s: 'Lạc Long Quân nâng khối sắt nung đỏ rực, chờ con yêu há miệng.' },
        { at: 14200, d: 6400, s: 'Khối sắt bay vào miệng Ngư Tinh. Con yêu quằn quại, sóng tung trắng xóa.' },
        { at: 21800, d: 7600, t: 'Ba khúc cá', s: 'Ngài chặt xác cá làm ba khúc. Đầu cá hóa thành núi đá giữa biển, khúc đuôi trôi ra tận khơi xa.' }
      ],
      ev: [
        { at: 600, fn: () => { fx.ring(N.x, N.z, { r: 900, dur: 2000, color: 0xcfe8ff, color2: 0x3070a0, grow: 0.6 }); if (HK.audio) HK.audio.play('splash'); } },
        { at: 9200, fn: () => { if (lq && lq.model) { lq.model.play('raise', false); if (lq.model.cur) lq.model.cur.hold = true; } } },
        { at: 11800, fn: () => { if (lq && lq.model) lq.model.play('atk', false); if (st.a) st.a.play('roar', false); } },
        { at: 13950, fn: () => { const m = mouth(); fx.flash && fx.flash(m.x, m.y, m.z, { size: 1400, dur: 800 }); fx.embers(m.x, m.y, m.z, { n: 60, r0: 200, up1: 0.8, color: 0xffb050, color2: 0xd03010, life: 1800, force: true }); if (HK.audio) { HK.audio.play('fire'); HK.audio.play('gong'); } if (st.a) st.a.play('hit', false); } },
        { at: 16200, fn: () => HK.audio && HK.audio.play('chop') }, { at: 17100, fn: () => HK.audio && HK.audio.play('chop') }, { at: 18000, fn: () => HK.audio && HK.audio.play('chop') },
        { at: 18900, fn: () => { if (st.a) st.a.play('die', false); fx.flash && fx.flash(N.x, 800, N.z, { size: 1600, dur: 900 }); } },
        { at: 20500, fn: () => { fx.ring(N.x, N.z, { r: 1200, dur: 2400, color: 0xe8f4ff, color2: 0x4a80a8, grow: 0.7 }); if (HK.audio) HK.audio.play('splash'); } },
        { at: 22600, fn: () => { if (HK.audio) HK.audio.play('stone'); } }
      ],
      end() { st.dead = true; if (st.a) st.a.remove(); for (const o of [st.oc, st.iron, st.ig, st.tail, st.rock && st.rock.m, ...st.slash]) if (o) HK.R.scene.remove(o);
        if (lq && lq.model) lq.model.play('idle', true);
        if (Wd.dbg && Wd.dbg.linhnam && HK.SP.man.hl_nui3 && !Wd._ntRock) { Wd._ntRock = sprMesh('hl_nui3', N.x, N.z, 1.6, true); if (Wd._ntRock) Wd._ntRock.set(0); } }
    };
  };
  if (HK.CINE) HK.CINE.NAME = Object.assign(HK.CINE.NAME || {}, { q168: 'Lạc Long Quân hiện về', q172: 'Khối sắt nung đỏ', q174: 'Ba khúc cá' });

  // ---- nhiệm vụ phụ Hồi 1 ----
  { const ring = (P, r0, r1, n, seed, ok) => { const Rr = HK.seeded(seed), out = []; for (let t = 0; t < 400 && out.length < n; t++) { const a = Rr() * TAU, d = r0 + Rr() * (r1 - r0), x = P.x + Math.cos(a) * d, z = P.z + Math.sin(a) * d * 0.8; if (PLAY(x, z) && !inWater(x, z, 120) && (!ok || ok(x, z)) && out.every(p => hyp(p[0] - x, p[1] - z) > 260)) out.push([x, z]); } return out; };
    const NUIS = { x: NUI.x, z: NUI.z + 1500 };
    if (HK.SQ && HK.SQ.def) HK.SQ.def([
      { id: 'sq_ln_dang', map: 'linhnam', name: 'Đan đăng bắt cá', giver: 'bachai', need: { mainId: 'q166' },
        offer: [['Bà Vá Lưới', 'Lưới rách cả, bà muốn đan cái đăng tre chắn cửa lạch mà bắt cá.'], ['Bà Vá Lưới', 'Người chặt giúp bà sáu bó nan tre quanh làng.']],
        remind: [['Bà Vá Lưới', 'Tre mọc quanh làng, phía tây và phía nam.']],
        steps: [{ type: 'gather', item: 'Bó nan tre', label: 'Nan tre', n: 6, spots: ring(LANGCHAI, 1300, 2000, 6, 71, (x) => x < coastX(LANGCHAI.z) - 1400), spr: 'tre1', color: 0xd0e0a0, fx: 'leaves', goal: 'Chặt nan tre quanh Làng Chài' }],
        done: [['Bà Vá Lưới', 'Đăng tre chắn cửa lạch, cá vào mà không ra được. Tấm áo vỏ cây này bà dệt, người mặc cho mát.'], SV('Người Việt cổ dùng đăng, đó, lờ, nơm đan bằng tre để bắt cá. Hình người bắt cá, thuyền đua còn khắc trên trống đồng Đông Sơn.')],
        reward: { exp: 120000, silver: 4300, gear: { slot: 'ao', q: 3, n: 'Áo Vỏ Cây Lạc Việt' } } },
      { id: 'sq_ln_xam', map: 'linhnam', name: 'Vẽ mình hình rồng', giver: 'traichai', need: { mainId: 'q168' },
        offer: [['Trai Làng Chài', 'Người muốn xuống biển thì nên vẽ mình như bọn ta. Mực vẽ làm từ nhựa cây chàm trộn than.'], ['Trai Làng Chài', 'Người hái giúp năm nắm lá chàm ở rừng dừa phía nam.']],
        remind: [['Trai Làng Chài', 'Cây chàm mọc lẫn trong rừng dừa ven biển.']],
        steps: [{ type: 'gather', item: 'Nắm lá chàm', label: 'Lá chàm', n: 5, spots: ring(DUA, 300, 1200, 5, 72), spr: 'bui1', color: 0x8090e0, fx: 'leaves', goal: 'Hái lá chàm trong Rừng Dừa Ven Biển' }],
        done: [['Trai Làng Chài', 'Mực đẹp lắm! Ta vẽ cho người một con giao long trên cánh tay. Đây, giữ lấy lá bùa này cho đủ bộ.']],
        reward: { exp: 124000, silver: 4400, gear: { slot: 'phu', q: 3, n: 'Bùa Giao Long' } } },
      { id: 'sq_ln_ca', map: 'linhnam', name: 'Ngư binh lên bờ', giver: 'giachai', need: { mainId: 'q170' },
        offer: [['Già Làng Chài', 'Bọn ngư binh của con cá còn quấy bãi sóng phía nam. Người dẹp tám đứa giúp làng.']],
        remind: [['Già Làng Chài', 'Bãi sóng ở phía nam, xa hơn bãi cát người tỉnh dậy.']],
        steps: [{ type: 'kill', mob: 'ngubinhln', n: 8, region: 'baisong', goal: 'Dẹp tám Ngư Binh Lên Bờ ở Bãi Sóng Phía Nam' }],
        done: [['Già Làng Chài', 'Bãi phía nam yên rồi. Đôi dép mo cau này đi cát không bỏng chân.']],
        reward: { exp: 130000, silver: 4600, gear: { slot: 'giay', q: 3, n: 'Dép Mo Cau' } } },
      { id: 'sq_ln_quang', map: 'linhnam', name: 'Quặng dưới chân núi', giver: 'thorenlv', need: { mainId: 'q172' },
        offer: [['Thợ Rèn Lạc Việt', 'Rèn khối sắt xong, ta thèm đúc một ngọn giáo. Người nhặt giúp năm hòn quặng dưới chân núi Nghĩa Lĩnh.']],
        remind: [['Thợ Rèn Lạc Việt', 'Quặng nằm lộ thiên dưới chân núi phía bắc.']],
        steps: [{ type: 'gather', item: 'Hòn quặng', label: 'Quặng', n: 5, spots: ring(NUIS, 300, 2400, 5, 73), spr: 'da_reu', color: 0xc08060, goal: 'Nhặt quặng dưới chân núi Nghĩa Lĩnh' }],
        done: [['Thợ Rèn Lạc Việt', 'Quặng tốt! Ngọn giáo đồng này mũi sắc như lá lúa, người dùng thử.']],
        reward: { exp: 136000, silver: 4800, gear: { slot: 'vk', q: 3, n: 'Giáo Đồng Lạc Việt' } } }
    ]); }
  if (HK.SUVIET && HK.SUVIET.add) HK.SUVIET.add([
    { id: 'ln_xammi', ch: 13, q: 'q167', img: 'ben_song', title: 'Tục vẽ mình của người Việt cổ', era: 'Phong tục',
      story: ['Người Việt cổ sống ven sông biển, quen nghề chài lưới, hay bị thủy quái hại khi xuống nước.',
        'Truyện kể Lạc Long Quân dạy dân vẽ mình hình thủy quái để chúng tưởng đồng loại mà không hại.',
        'Tục vẽ mình (xăm mình) được sử sách Trung Hoa xưa chép là một nét riêng của người Việt.'],
      fact: 'Hình người hóa trang lông chim, thuyền đua trên trống đồng Đông Sơn cho thấy đời sống sông nước của người Lạc Việt.', place: '' },
    { id: 'ln_bachlongvi', ch: 13, q: 'q175', img: 'thuy_dinh', title: 'Ba khúc Ngư Tinh', era: 'Huyền sử',
      story: ['Lạc Long Quân nung đỏ khối sắt, ném vào miệng Ngư Tinh rồi chặt xác nó làm ba khúc.',
        'Truyện kể đầu cá hóa thành núi gọi là Cẩu Đầu Sơn; khúc đuôi trôi ra ngoài khơi.',
        'Nơi khúc đuôi dạt tới về sau gọi là Bạch Long Vĩ, nghĩa là "đuôi rồng trắng".'],
      fact: 'Bạch Long Vĩ ngày nay là một huyện đảo của thành phố Hải Phòng, giữa vịnh Bắc Bộ.', place: 'Đảo Bạch Long Vĩ (Hải Phòng).' }
  ]);
  { const BANK = [
      ['ln_xammi', 1, 'Theo truyền thuyết, người Việt cổ vẽ mình hình gì để xuống nước không bị hại?', 'Hình thủy quái', 'Hình chim Lạc', 'Hình mặt trời', 'Hình hoa sen'],
      ['ln_xammi', 2, 'Ai dạy dân tục vẽ mình theo truyện Họ Hồng Bàng?', 'Lạc Long Quân', 'Thánh Gióng', 'Sơn Tinh', 'An Dương Vương'],
      ['ln_xammi', 3, 'Người Việt cổ dùng vật gì đan bằng tre để bắt cá?', 'Đăng, lờ, nơm', 'Lưới sắt', 'Cung nỏ', 'Thuyền rồng'],
      ['ln_bachlongvi', 1, 'Lạc Long Quân chặt xác Ngư Tinh làm mấy khúc?', 'Ba khúc', 'Hai khúc', 'Năm khúc', 'Chín khúc'],
      ['ln_bachlongvi', 2, 'Tên "Bạch Long Vĩ" có nghĩa là gì?', 'Đuôi rồng trắng', 'Đầu rồng xanh', 'Mắt rồng vàng', 'Vảy rồng đỏ'],
      ['ln_bachlongvi', 3, 'Đảo Bạch Long Vĩ ngày nay thuộc địa phương nào?', 'Hải Phòng', 'Quảng Ninh', 'Thanh Hóa', 'Nghệ An']
    ];
    const add = () => { try { if (HK.THI && Array.isArray(HK.THI.bank) && !HK.THI.bank.some(r => r[0] === 'ln_xammi')) HK.THI.bank.push(...BANK); } catch (e) { console.warn('linhnam: đề Hồi 1', e); } };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', add); else setTimeout(add, 0); }
  // =====================================================================
  //  HỒI 2 · HỒ TINH CHÍN ĐUÔI (q176 → q187): trẻ con mất tích, dấu chân cáo, cô gái hái sen có bóng cáo, gương đồng,
  //  thước phim "Gương soi yêu", chó săn tìm hang dưới Gò Cáo, phá lồng tre, trùm Hồ Tinh (chín bóng, chỉ một bóng thật),
  //  thước phim "Đầm hóa hồ" (nước dâng nhấn chìm hang, Gò Cáo thành vụng hồ vĩnh viễn), Trang Thiên Thư VIII.
  // =====================================================================
  HK.MOBDEF = Object.assign(HK.MOBDEF || {}, {
    caodamln: { name: 'Cáo Đầm', model: 'q003@c88a58', sc: 80, hp: 4.6, atk: 3.5, reach: 140, speed: 0.13, rad: 40, aggro: 480, lazy: true },
    holyln: { name: 'Hồ Ly Canh Hang', model: 'q003@6a4a78', sc: 90, hp: 5.0, atk: 3.7, reach: 150, speed: 0.13, rad: 44, aggro: 500, lazy: true },
    caobacln: { name: 'Cáo Bạc Đầu Đàn', model: 'q003@d0d4dc', sc: 122, hp: 18, atk: 4.3, reach: 170, speed: 0.13, rad: 60, elite: true, aggro: 560, respawn: 45000, lazy: true,
      skill: { name: 'Hú Trăng', r: 320, warn: 1100, cd: 6500, k: 2.6, kind: 'arcane', color: 0xdde4ff, color2: 0x3a4070 } },
    hotinhboss: { name: 'Hồ Tinh Chín Đuôi', model: 'glb/holy', sc: 96, hp: 72, atk: 4.2, reach: 230, speed: 0.12, rad: 90, elite: true, boss: true, aggro: 780, respawn: 60000, lazy: true,
      skill: { name: 'Hồ Hỏa Cửu Vĩ', r: 480, warn: 1300, cd: 4800, k: 3.9, kind: 'demonfire', color: 0xff7ad8, color2: 0x3a0830 } },
    // bóng ảo: cùng mẫu, cùng tên, cùng cấp với Hồ Tinh thật; một đòn là tan, không có bóng dưới chân, không tung chiêu
    hoanhcao: { name: '★ Hồ Tinh Chín Đuôi', model: 'glb/holy', sc: 96, hp: 0.04, atk: 2.4, reach: 220, speed: 0.12, rad: 90, boss: true, illusion: true, aggro: 780, respawn: 7000, lazy: true }
  });
  const Q14 = [
    { id: 'q176', map: 'linhnam', name: 'Tiếng cáo kêu đêm', from: 'giachai', to: 'tulac', type: 'talk',
      goal: 'Theo đường đất về phía tây, tới Làng Lạc Việt gặp Bồ Chính',
      intro: [['Già Làng Chài', 'Người Làng Lạc vừa chạy sang báo tin: đêm qua lại mất thêm hai đứa trẻ.'],
        ['Già Làng Chài', 'Người sang Làng Lạc gặp Bồ Chính xem sao.'],
        [LN, 'Đêm qua Lạc Nhi nghe tiếng cáo kêu mãi ở phía tây bắc…']],
      done: [['Bồ Chính Làng Lạc', 'Ba đêm, năm đứa trẻ. Sáng ra chỉ thấy dấu chân cáo quanh nhà sàn.'],
        ['Bồ Chính Làng Lạc', 'Trai làng theo dấu tới bờ đầm Xác Cáo thì sương mù dày quá, không ai dám vào.']],
      reward: { exp: 170000, silver: 6000 } },
    { id: 'q177', map: 'linhnam', name: 'Dấu chân cáo', from: 'tulac', to: 'dauchancao', type: 'touch', glow: 'dauchancao',
      act: { kind: 'search', n: 3, label: 'Xem dấu chân', icon: 'paw', dur: 2600 },
      goal: 'Theo đường đất về phía tây bắc tới bờ đông nam Đầm Xác Cáo, xem kỹ dấu chân cáo',
      intro: [['Bồ Chính Làng Lạc', 'Đường đất phía tây bắc dẫn thẳng tới bờ đầm. Dấu chân còn mới, người xem kỹ giúp ta.']],
      done: [['', 'Dấu chân cáo to bằng bàn tay người lớn, lẫn vết chân trần trẻ con. Tất cả dẫn vào sương mù.'],
        [LN, 'Cáo thường đâu có to thế. Con này sống lâu lắm rồi… chắc là Hồ Tinh!'],
        SV('Lĩnh Nam chích quái kể có con cáo chín đuôi sống hơn nghìn năm trong hang đá, hay hóa thành người lẫn vào làng để bắt người.')],
      reward: { exp: 160000, silver: 5600 } },
    { id: 'q178', map: 'linhnam', name: 'Bầy cáo ven đầm', from: 'dauchancao', to: 'tulac', type: 'kill', mob: 'caodamln', n: 8, region: 'bodam',
      goal: 'Dẹp tám Cáo Đầm trên bờ đông Đầm Xác Cáo rồi về báo Bồ Chính',
      intro: [['', 'Lau sậy sột soạt. Từ trong sương, từng đôi mắt xanh lè nhìn ra.'], [ME, 'Bầy cáo canh bờ đầm. Phải dẹp chúng trước đã.']],
      done: [['Bồ Chính Làng Lạc', 'Cáo thường thì giết được. Ta chỉ sợ con đầu đàn biết hóa người.'],
        ['Bồ Chính Làng Lạc', 'Mấy hôm nay có cô gái hái sen đầu làng, ngày nào cũng ra đầm mà chẳng sao. Người hỏi cô ấy đường vào đầm.']],
      reward: { exp: 175000, silver: 6200 } },
    { id: 'q179', map: 'linhnam', name: 'Cô gái hái sen', from: 'tulac', to: 'cohaisen', type: 'talk',
      goal: 'Tìm Cô Gái Hái Sen ở phía đông Làng Lạc',
      intro: [['Bồ Chính Làng Lạc', 'Cô ấy đứng phía đông làng, gần giếng. Người lạ mà hiền lắm, ai nhờ gì cũng giúp.']],
      done: [['Cô Gái Hái Sen', 'Đường vào đầm à? Hi hi… người đi một mình thì ta dẫn cho.'],
        ['Cô Gái Hái Sen', 'Trẻ con trong làng ư? Chúng ham chơi, lạc đâu đó thôi mà.'],
        [LN, '(thì thầm) Người nhìn bóng chị ấy kìa… bóng có đuôi!'], [ME, 'Nhiều đuôi nữa là đằng khác.']],
      reward: { exp: 150000, silver: 5200 } },
    { id: 'q180', map: 'linhnam', name: 'Gương soi yêu', from: 'lacnhi', to: 'thorenlv', type: 'talk',
      goal: 'Tới lò rèn Làng Lạc gặp Thợ Rèn Lạc Việt',
      intro: [[LN, 'Cha dặn: yêu tinh soi gương đồng là hiện nguyên hình. Gương phải mài thật sáng mới được.'],
        [LN, 'Thợ Rèn có đồng đấy. Người tới hỏi đi, Lạc Nhi trông chừng chị ta.']],
      done: [['Thợ Rèn Lạc Việt', 'Gương đồng? Ta có một tấm đúc dở. Mài cho sáng thì soi rõ cả sợi tóc.']],
      reward: { exp: 150000, silver: 5200 } },
    { id: 'q181', map: 'linhnam', name: 'Mài gương đồng', from: 'thorenlv', to: 'lorenln', type: 'touch', glow: 'lorenln',
      act: { kind: 'kneel', n: 3, label: 'Mài gương', icon: 'mirror', snd: 'stone', dur: 2600 },
      goal: 'Mài tấm gương đồng bên Lò Rèn cho thật sáng',
      intro: [['Thợ Rèn Lạc Việt', 'Đá mài, cát mịn đây. Người mài đều tay, ba lượt là sáng.']],
      done: [['', 'Mặt đồng sáng dần, soi rõ cả bóng người.'], ['Thợ Rèn Lạc Việt', 'Xong rồi. Yêu tinh nào nhìn vào cũng phải hiện hình.']],
      reward: { exp: 150000, silver: 5300, item: 'Gương Đồng' } },
    { id: 'q182', map: 'linhnam', name: 'Hiện nguyên hình', from: 'thorenlv', to: 'cohaisen', type: 'talk',
      goal: 'Mang Gương Đồng tới chỗ Cô Gái Hái Sen phía đông Làng Lạc',
      intro: [['Thợ Rèn Lạc Việt', 'Đi đi. Giơ gương thẳng trước mặt cô ta, đừng để cô ta quay đi.']],
      done: [[LN, 'Nó chạy về đầm rồi! Hang của nó chắc ở dưới gò phía tây.'], [ME, 'Lũ trẻ bị bắt hẳn cũng ở đó.'],
        SV('Dân gian tin gương soi được yêu ma. Nhiều nhà xưa treo gương trước cửa để trừ tà.')],
      reward: { exp: 180000, silver: 6400 } },
    { id: 'q183', map: 'linhnam', name: 'Chó săn đánh hơi', from: 'tulac', to: 'dauvetcao', type: 'touch', glow: 'dauvetcao',
      act: { kind: 'search', n: 3, label: 'Cho chó đánh hơi', icon: 'paw', dur: 2600 },
      goal: 'Dắt chó săn của làng vòng qua bờ tây nam Đầm Xác Cáo, tìm vết cáo',
      intro: [['Bồ Chính Làng Lạc', 'Cáo sợ chó săn, sợ tiếng gà gáy. Người dắt con chó săn của làng theo, nó đánh hơi giỏi lắm.'],
        ['Bồ Chính Làng Lạc', 'Vòng qua bờ tây nam đầm, chỗ cáo hay qua lại.']],
      done: [['', 'Con chó săn sủa vang, kéo người men bờ đầm về phía tây.'], ['', 'Dưới chân một gò đất có cửa hang tối om. Văng vẳng tiếng trẻ con khóc.']],
      reward: { exp: 165000, silver: 5800 } },
    { id: 'q184', map: 'linhnam', name: 'Hồ ly canh hang', from: 'dauvetcao', to: 'longtre', type: 'kill', mob: 'holyln', n: 8, region: 'gocao',
      goal: 'Dẹp tám Hồ Ly Canh Hang trước Gò Cáo, bờ tây đầm',
      intro: [['', 'Trước cửa hang, bầy hồ ly lông tím sẫm nhe nanh gầm gừ.'], [ME, 'Không qua chúng thì không cứu được lũ trẻ.']],
      done: [['', 'Bầy hồ ly bỏ chạy vào hang. Dưới chân gò, mấy chiếc lồng tre buộc chặt, bên trong là lũ trẻ.']],
      reward: { exp: 185000, silver: 6500 } },
    { id: 'q185', map: 'linhnam', name: 'Phá lồng tre', from: 'longtre', to: 'longtre', type: 'touch', glow: 'longtre',
      act: { kind: 'chop', n: 3, label: 'Chặt dây lồng', icon: 'axe', snd: 'chop', dur: 2600 },
      goal: 'Chặt dây mây, phá Lồng Tre Dưới Gò cứu lũ trẻ',
      intro: [['Đứa trẻ', 'Cứu cháu với! Bà cáo đi vắng, nhưng sắp về rồi!']],
      done: [['', 'Dây mây đứt, lũ trẻ ùa ra ôm chầm lấy người.'],
        ['Đứa trẻ', 'Bà cáo chín đuôi bảo đêm trăng tròn sẽ ăn bọn cháu!'],
        [ME, 'Về làng đi, men bờ đầm mà chạy.'], ['', 'Trong hang vang lên tiếng rít giận dữ. Mặt đất dưới gò rung chuyển.']],
      reward: { exp: 175000, silver: 6200 } },
    { id: 'q186', map: 'linhnam', name: 'Hồ Tinh chín đuôi', from: 'lacnhi', to: 'lacquanln', type: 'kill', mob: 'hotinhboss', n: 1, region: 'hangcao',
      goal: 'Tới bãi trước cửa hang dưới Gò Cáo, tìm đúng Hồ Tinh thật mà đánh, rồi gặp Lạc Long Quân',
      intro: [[LN, 'Lạc Nhi gọi cha rồi, cha đang tới! Người giữ chân nó trước cửa hang.'],
        [LN, 'Nó hóa ra nhiều cái bóng giống hệt nhau. Nhớ nhé: chỉ con thật mới có bóng dưới chân!']],
      done: [['Lạc Long Quân', 'Hang cáo đã chìm sâu dưới nước. Từ nay chỗ này là hồ.'],
        SV('Truyền thuyết kể chỗ hang Hồ Tinh bị nhấn chìm hóa thành đầm, gọi là Đầm Xác Cáo. Đời sau hồ còn có tên Lãng Bạc, Dâm Đàm, rồi Tây Hồ, tức Hồ Tây ở Hà Nội ngày nay.'),
        ['Lạc Long Quân', 'Ấn thứ hai nằm dưới đáy hồ. Con bé sẽ lấy lên cho người.']],
      reward: { exp: 280000, silver: 9800 } },
    { id: 'q187', map: 'linhnam', name: 'Trang Thiên Thư thứ tám', from: 'lacnhi', to: 'tulac', type: 'talk',
      goal: 'Về Làng Lạc báo tin cho Bồ Chính',
      intro: [[LN, 'Người nhìn này! Trang sách thứ tám nổi lên giữa hồ, khô ráo như chưa từng chạm nước.'],
        [ME, 'Còn một con yêu nữa.'], [LN, 'Mộc Tinh trong rừng chiên đàn. Nhưng mình về Làng Lạc báo tin đã.']],
      done: [['Bồ Chính Làng Lạc', 'Lũ trẻ về đủ cả rồi! Cả làng mang ơn người.'],
        ['Bồ Chính Làng Lạc', 'Đêm nay đốt lửa, đánh trống đồng mừng hồ mới.'],
        [LN, 'Hồ đẹp thật… Nhưng đêm qua Lạc Nhi thấy cây trong rừng chiên đàn tự đi được. Hồi sau còn khó hơn.']],
      banner: ['Hồi 2 hoàn thành · Hồ Tinh', 'Nhận Trang Thiên Thư VIII · Hồi 3 Mộc Tinh sắp mở'],
      after: ['Chương 12 · Hồi 2 đã xong', 'Hồi 3 (Mộc Tinh, Rừng Chiên Đàn) sẽ mở ở bản sau. Làng Lạc còn việc phụ cho người chịu khó.'],
      reward: { exp: 220000, silver: 8600, item: 'Trang Thiên Thư VIII' } }
  ];
  { const L = HK.QUESTS; if (L && !L.some(q => q.id === 'q176')) { const i = L.findIndex(q => q.id === 'q175'); if (i >= 0) L.splice(i + 1, 0, ...Q14); else L.push(...Q14);
    const q175 = L.find(q => q.id === 'q175'); if (q175) { q175.banner = ['Hồi 1 hoàn thành · Ngư Tinh', 'Nhận Trang Thiên Thư VII · Hồi 2 Hồ Tinh bắt đầu']; delete q175.after;
      const d = q175.done && q175.done[2]; if (d && d[0] === LN) d[1] = 'Hihi, Lạc Nhi muốn ăn cá nướng! … Nhưng đêm nay phía tây bắc có tiếng cáo kêu. Người nghe thấy không?'; } } }
  if (HK.ACT) {
    const ic = b => '<svg viewBox="0 0 64 64" fill="none" stroke="#ffe2a0" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">' + b + '</svg>';
    Object.assign(HK.ACT.ICON, {
      mirror: ic('<circle cx="32" cy="26" r="18" fill="#b07a20"/><circle cx="32" cy="26" r="11.5" fill="#f0d890" stroke="none"/><path d="M26 19l9 9" stroke="#fff6d8" stroke-width="2.4"/><path d="M32 44v14" stroke-width="5"/><path d="M25 58h14"/>'),
      paw: ic('<ellipse cx="32" cy="43" rx="12" ry="10" fill="#c88a50"/><ellipse cx="17" cy="29" rx="5" ry="7" fill="#c88a50"/><ellipse cx="27" cy="20" rx="5" ry="7" fill="#c88a50"/><ellipse cx="38" cy="20" rx="5" ry="7" fill="#c88a50"/><ellipse cx="48" cy="29" rx="5" ry="7" fill="#c88a50"/>')
    });
    Object.assign(HK.ACT.DEF, { q177: Q14[1].act, q181: Q14[5].act, q183: Q14[7].act, q185: Q14[9].act });
  }
  if (HK.CINE) {
    HK.CINE.Q.q183 = { focus: 'dauvetcao', title: 'Chó săn đánh hơi', lines: ['Con chó săn dí mũi xuống bùn, rồi sủa vang.', 'Nó kéo dây chạy men bờ đầm về phía tây.', 'Dưới chân gò đất, một cửa hang tối om hiện ra trong sương.'] };
    HK.CINE.Q.q185 = { focus: 'longtre', title: 'Phá lồng tre', lines: ['Nhát rìu cuối cùng chặt đứt sợi mây.', 'Lũ trẻ ùa ra, mặt lấm lem bùn đầm.', 'Trong hang tối, có tiếng rít giận dữ vọng lên.'] };
  }
  Object.assign(HK.NPC_TALK, {
    lacquanln: [['Lạc Long Quân', 'Ta là giống Rồng, lên cạn lâu thì nhớ biển.']],
    dathomd: [['', 'Hòn đá phẳng nhìn ra biển, trên có tượng chim hạc bằng đồng.']]
  });

  // ---- thước phim q182: Gương soi yêu — cô gái hái sen hiện nguyên hình Hồ Tinh rồi chạy về đầm ----
  if (HK.CINE) HK.CINE.reg.q182 = () => {
    const G = HK.game, Wd = HK.world; if (!G || !G.hero || !Wd.dbg || !Wd.dbg.linhnam) return null;
    const n = G.npcs.find(n => n.id === 'cohaisen'), P = n ? { x: n.x, z: n.z } : { x: HAISEN.x, z: HAISEN.z }, h = G.hero, fx = HK.fx, E = k => k * k * (3 - 2 * k);
    const dir = Math.atan2(DAM.x - P.x, DAM.z - P.z), dx = Math.sin(dir), dz = Math.cos(dir), R0 = 14500, R1 = 20200, RV = 0.42;
    const MI = { x: P.x + (h.x - P.x) * 0.35, z: P.z + (h.z - P.z) * 0.35 };
    const pos = t => { const k = Math.max(0, Math.min(t, R1) - R0) * RV; return { x: P.x + dx * k, z: P.z + dz * k }; };
    const st = { a: null, mir: null, glow: null, dead: false, acc: 0 };
    const END = pos(R1);
    return {
      music: 'sutich', night: 0,
      start() {
        const mt = cvTex(128, 128, (g, w) => { const gr = g.createRadialGradient(w * 0.42, w * 0.38, 4, w / 2, w / 2, w / 2); gr.addColorStop(0, '#fff8d8'); gr.addColorStop(0.45, '#e8c070'); gr.addColorStop(0.85, '#a06a1c'); gr.addColorStop(1, 'rgba(90,50,10,0)'); g.fillStyle = gr; g.beginPath(); g.arc(w / 2, w / 2, w / 2, 0, TAU); g.fill(); });
        st.mir = new THREE.Sprite(new THREE.SpriteMaterial({ map: mt, transparent: true, depthWrite: false })); st.mir.scale.set(90, 90, 1); HK.R.scene.add(st.mir);
        st.glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: HK.art.glow(), color: 0xff8ae0, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); st.glow.scale.set(900, 900, 1); HK.R.scene.add(st.glow);
        HK.GLB.actor('glb/hotinh', { glb: { h: 250 } }).then(a => { if (st.dead) return; st.a = a; a.root.visible = false; a.root.position.set(P.x, 0, P.z); a.face(Math.atan2(h.x - P.x, h.z - P.z)); a.yaw = a.wantYaw; HK.R.scene.add(a.root); }).catch(e => console.warn(e));
        if (n && n.model) n.model.face(Math.atan2(h.x - P.x, h.z - P.z));
        h.theta = Math.atan2(P.x - h.x, P.z - h.z); if (h.model) h.model.face(h.theta);
      },
      tick(t, dt) {
        dusk(0.6); const fl = t > 4400 && t < 7600 ? Math.sin(Math.PI * (t - 4400) / 3200) : 0;
        st.mir.visible = t < 9000; st.mir.position.set(MI.x, 150 + 6 * Math.sin(t * 0.004), MI.z); st.mir.scale.setScalar(90 + 160 * fl); st.mir.material.opacity = 1 - E(HK.clamp((t - 8000) / 1000, 0, 1));
        if (n && n.model) n.model.root.visible = t < 6600;
        const p = pos(t), on = t >= 6600 && t < R1 + 300;
        if (st.a) { st.a.root.visible = on; st.a.root.position.set(p.x, 0, p.z); st.a.update(dt, t > R0 && t < R1); }
        st.glow.position.set(P.x, 160, P.z); st.glow.material.opacity = 0.75 * fl + (t > 6600 && t < 13500 ? 0.16 * (1 - E(HK.clamp((t - 11000) / 2500, 0, 1))) : 0);
        if (on && (st.acc += dt) > 120) { st.acc = 0; fx.embers(p.x + HK.rnd(-90, 90), 120, p.z + HK.rnd(-60, 60), { n: 2, r0: 40, size: 34, up0: 0.08, up1: 0.3, life: 1200, color: 0xffc0f0, color2: 0x8a3a90, force: true }); }
      },
      shots: [
        { d: 6500, from: { x: (P.x + h.x) / 2, z: (P.z + h.z) / 2, y: 40, dist: 1500, pitch: 0.42, yaw: 0.02 }, to: { x: P.x, z: P.z + 60, y: 60, dist: 1000, pitch: 0.36, yaw: 0.06 } },
        { d: 8000, from: { x: P.x, z: P.z + 60, y: 70, dist: 880, pitch: 0.32, yaw: 0.06 }, to: { x: P.x, z: P.z + 60, y: 90, dist: 1120, pitch: 0.34, yaw: -0.05 } },
        { d: 6400, from: { x: P.x + dx * 300, z: P.z + dz * 300, y: 150, dist: 1600, pitch: 0.46, yaw: 0 }, to: { x: P.x + dx * 2200, z: P.z + dz * 2200, y: 100, dist: 2400, pitch: 0.54, yaw: 0 } },
        { d: 3800, from: { x: END.x, z: END.z, y: 100, dist: 2400, pitch: 0.54, yaw: 0 }, to: { x: END.x, z: END.z, y: 100, dist: 3000, pitch: 0.6, yaw: 0.03 } }
      ],
      caps: [
        { at: 600, d: 5400, t: 'Gương đồng', s: 'Người giơ tấm gương đồng mới mài về phía cô gái hái sen.' },
        { at: 7000, d: 6800, s: 'Trong gương không có cô gái nào. Chỉ có một con cáo trắng, chín cái đuôi xòe như quạt.' },
        { at: 14400, d: 5800, t: 'Hồ Tinh', s: '"Người đời sau tinh mắt lắm. Nhưng đầm Xác Cáo là của ta!"' },
        { at: 20600, d: 3400, s: 'Con yêu lao vào màn sương trên đầm rồi biến mất.' }
      ],
      ev: [
        { at: 4400, fn: () => { if (HK.audio) HK.audio.play('gong'); if (n && n.model) n.model.play('hit', false); } },
        { at: 5900, fn: () => { fx.flash && fx.flash(MI.x, 150, MI.z, { size: 700, dur: 700 }); fx.ring(P.x, P.z, { r: 420, dur: 1400, color: 0xffe8ff, color2: 0x9a4aa0, grow: 0.5 }); } },
        { at: 6600, fn: () => { fx.embers(P.x, 110, P.z, { n: 50, r0: 140, size: 90, up0: 0.1, up1: 0.5, life: 1600, color: 0xf6eaff, color2: 0x8a70a8, force: true }); if (st.a) st.a.play('roar', false); } },
        { at: 10600, fn: () => { if (st.a) st.a.play('cast', false); } },
        { at: R0, fn: () => { if (st.a) { st.a.face(dir); st.a.play('run', true); } } },
        { at: R1, fn: () => { fx.embers(END.x, 120, END.z, { n: 40, r0: 160, size: 100, up0: 0.1, up1: 0.4, life: 1600, color: 0xf0f0f4, color2: 0x8a8aa0, force: true }); } }
      ],
      end() { st.dead = true; if (st.a) st.a.remove(); for (const o of [st.mir, st.glow]) if (o) HK.R.scene.remove(o);
        if (n) { if (n.model) n.model.root.visible = false; if (n.lb) n.lb.style.display = 'none'; } }
    };
  };
  // ---- thước phim q186: Đầm hóa hồ — Hồ Tinh chui vào hang, Lạc Long Quân dâng nước nhấn chìm Gò Cáo ----
  if (HK.CINE) HK.CINE.reg.q186 = () => {
    const G = HK.game, Wd = HK.world; if (!G || !G.hero || !Wd.dbg || !Wd.dbg.linhnam) return null;
    const N = GOCAO, F = GOF, fx = HK.fx, E = k => k * k * (3 - 2 * k), FH = 600;
    const lq = G.npcs.find(n => n.id === 'lacquanln'), L0 = lq ? { x: lq.x, z: lq.z } : { x: N.x - 620, z: N.z + 1560 };
    const st = { a: null, disc: null, glow: null, dead: false, acc: 0, flood: false };
    const R0 = 6000, R1 = 8600, fp = t => { const k = E(HK.clamp((t - R0) / (R1 - R0), 0, 1)); return { x: F.x + (N.x - F.x) * k, z: F.z + (N.z + 60 - F.z) * k }; };
    const LK = { x: N.x + 200, z: N.z + 200 };
    return {
      music: 'sutich', night: 0,
      start() {
        if (MAPST) MAPST.mistFade = 0;
        st.disc = new THREE.Mesh(new THREE.CircleGeometry(1, 72).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x2a4a44, transparent: true, opacity: 0, depthWrite: false, fog: false }));
        st.disc.position.set(N.x, 5, N.z); st.disc.scale.setScalar(1); st.disc.renderOrder = -1; HK.R.scene.add(st.disc);
        st.glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: HK.art.glow(), color: 0xffd070, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); st.glow.scale.set(1400, 1400, 1); HK.R.scene.add(st.glow);
        HK.GLB.actor('glb/holy', { glb: { h: FH } }).then(a => { if (st.dead) return; st.a = a; a.root.position.set(F.x, 0, F.z); a.face(Math.atan2(L0.x - F.x, L0.z - F.z)); a.yaw = a.wantYaw; HK.R.scene.add(a.root); a.play('hit', false); }).catch(e => console.warn(e));
        if (lq && lq.model) lq.model.face(Math.atan2(N.x - lq.x, N.z - lq.z));
        for (const m of G.mobs || []) if (m.alive && m.D && (m.D.illusion || m.id === 'holyln')) G.mobApi && G.mobApi.kill(m, { reward: false });
      },
      tick(t, dt) {
        dusk(0.35 + 0.25 * E(HK.clamp((t - 22000) / 6000, 0, 1)));
        const p = fp(t), sink = E(HK.clamp((t - 8200) / 1400, 0, 1));
        if (st.a) { st.a.root.position.set(p.x, -FH * 0.9 * sink, p.z); st.a.update(dt, t > R0 && t < R1); st.a.root.visible = sink < 0.99; }
        // nước dâng: đĩa nước lan từ gò ra, rồi nhường cho mặt hồ thật
        const g = E(HK.clamp((t - 15500) / 5000, 0, 1)), out = E(HK.clamp((t - 21500) / 2500, 0, 1));
        st.disc.scale.setScalar(10 + (LAKER + 260) * g); st.disc.material.opacity = 0.92 * g * (1 - out); st.disc.position.y = 3 + 4 * g;
        if (MAPST) MAPST.mistFade = E(HK.clamp((t - 15500) / 6000, 0, 1));
        if (!st.flood && t > 20800) { st.flood = true; lakeFlood(); }
        const gl = E(HK.clamp((t - 10000) / 2000, 0, 1)) * (1 - E(HK.clamp((t - 21000) / 2500, 0, 1)));
        st.glow.position.set(L0.x, 300, L0.z - 40); st.glow.material.opacity = 0.42 * gl;
        if ((st.acc += dt) > 160 && t > 15500 && t < 22500) { st.acc = 0; const a = Math.random() * TAU, r = (LAKER + 200) * g * Math.random();
          fx.embers(N.x + Math.cos(a) * r, 20, N.z + Math.sin(a) * r, { n: 3, r0: 60, size: 80, up0: 0.2, up1: 0.6, life: 1300, color: 0xe8f4ff, color2: 0x6a90a8, force: true }); }
      },
      shots: [
        { d: 6000, from: { x: (F.x + L0.x) / 2, z: F.z + 300, y: 200, dist: 2600, pitch: 0.5, yaw: 0.04 }, to: { x: F.x, z: F.z, y: 260, dist: 2000, pitch: 0.44, yaw: -0.03 } },
        { d: 4000, from: { x: F.x, z: F.z, y: 200, dist: 2000, pitch: 0.46, yaw: -0.03 }, to: { x: N.x, z: N.z + 200, y: 160, dist: 2300, pitch: 0.5, yaw: 0.02 } },
        { d: 5500, from: { x: L0.x, z: L0.z, y: 110, dist: 1250, pitch: 0.36, yaw: 0.08 }, to: { x: L0.x + 40, z: L0.z, y: 150, dist: 1050, pitch: 0.32, yaw: -0.04 } },
        { d: 8500, from: { x: N.x, z: N.z + 300, y: 100, dist: 3300, pitch: 0.58, yaw: 0.03 }, to: { x: LK.x, z: LK.z, y: 60, dist: 3900, pitch: 0.66, yaw: -0.02 } },
        { d: 7500, from: { x: LK.x, z: LK.z, y: 60, dist: 3900, pitch: 0.66, yaw: -0.02 }, to: { x: DAM.x - 900, z: DAM.z + 400, y: 0, dist: 6200, pitch: 0.74, yaw: 0.02 } }
      ],
      caps: [
        { at: 600, d: 5200, t: 'Gò Cáo', s: 'Hồ Tinh trọng thương, những cái bóng ảo tan như khói trong sương.' },
        { at: 6200, d: 3800, s: 'Nó lao vào hang dưới gò, tưởng không ai theo được.' },
        { at: 10200, d: 5200, t: 'Lạc Long Quân', s: 'Ngài giơ chĩa lên trời, gọi nước từ sông biển về.' },
        { at: 15800, d: 7000, s: 'Nước dâng ầm ầm, tràn qua gò, nhấn chìm hang cáo. Con yêu chết dưới đáy nước sâu.' },
        { at: 24000, d: 7000, t: 'Đầm Xác Cáo', s: 'Chỗ hang cáo hóa thành vực nước mênh mông. Đời sau gọi là Hồ Tây.' }
      ],
      ev: [
        { at: 2400, fn: () => { if (st.a) st.a.play('roar', false); if (HK.audio) HK.audio.play('hurt'); } },
        { at: R0, fn: () => { if (st.a) { st.a.face(Math.atan2(N.x - F.x, N.z - F.z)); st.a.play('run', true); } } },
        { at: 8300, fn: () => { fx.embers(N.x, 60, N.z + 60, { n: 40, r0: 200, size: 110, up0: 0.1, up1: 0.4, life: 1500, color: 0xb8a888, color2: 0x5a4a38, force: true }); if (HK.audio) HK.audio.play('stone'); } },
        { at: 10400, fn: () => { if (lq && lq.model) { lq.model.play('raise', false); if (lq.model.cur) lq.model.cur.hold = true; } if (HK.audio) HK.audio.play('gong'); } },
        { at: 13000, fn: () => { fx.pillar && fx.pillar(L0.x, L0.z - 60, { kind: 'holy', r: 90, h: 1400, dur: 3200, color: 0xffe2a0, color2: 0xd08a20 }); } },
        { at: 15500, fn: () => { for (let i = 0; i < 4; i++) HK.later(() => fx.shock(N.x, N.z, { r: 700 + i * 300, color: 0xcfe8ff, color2: 0x3070a0, w: 0.06 }), i * 450); if (HK.audio) HK.audio.play('splash'); } },
        { at: 17500, fn: () => { fx.pillar && fx.pillar(N.x, N.z, { kind: 'water', r: 260, h: 1600, dur: 3200, color: 0xcfe8ff, color2: 0x3070a0 }); if (HK.audio) HK.audio.play('splash'); } },
        { at: 20600, fn: () => { fx.flash && fx.flash(N.x, 300, N.z, { size: 1600, dur: 900 }); } },
        { at: 22000, fn: () => { if (lq && lq.model) lq.model.play('idle', true); } }
      ],
      end() { st.dead = true; if (st.a) st.a.remove(); for (const o of [st.disc, st.glow]) if (o) HK.R.scene.remove(o);
        lakeFlood(); if (MAPST) MAPST.mistFade = 0;
        const h = G.hero; if (h && inWater(h.x, h.z, 60)) { h.x = N.x + 200; h.z = N.z + 1650; } }
    };
  };
  if (HK.CINE) HK.CINE.NAME = Object.assign(HK.CINE.NAME || {}, { q182: 'Gương soi yêu', q183: 'Chó săn đánh hơi', q185: 'Phá lồng tre', q186: 'Đầm hóa hồ' });

  // ---- nhiệm vụ phụ Hồi 2 ----
  { const ring = (P, r0, r1, n, seed, ok) => { const Rr = HK.seeded(seed), out = []; for (let t = 0; t < 400 && out.length < n; t++) { const a = Rr() * TAU, d = r0 + Rr() * (r1 - r0), x = P.x + Math.cos(a) * d, z = P.z + Math.sin(a) * d * 0.8; if (PLAY(x, z) && !inWater(x, z, 120) && (!ok || ok(x, z)) && out.every(p => hyp(p[0] - x, p[1] - z) > 260)) out.push([x, z]); } return out; };
    const SEN = [0.15, 0.55, 0.95, 1.35, 1.8, 2.6].map(a => { const p = shoreAt(a, 90); return [p.x, p.z]; });
    if (HK.SQ && HK.SQ.def) HK.SQ.def([
      { id: 'sq_ln_sen', map: 'linhnam', name: 'Sen trắng ven đầm', giver: 'melac', need: { mainId: 'q178' },
        offer: [['Mế Dệt Vải', 'Sen trắng ven đầm nấu nước tắm cho trẻ con thì hết rôm sảy.'], ['Mế Dệt Vải', 'Người hái giúp mế sáu bông, nhớ đừng lội sâu.']],
        remind: [['Mế Dệt Vải', 'Sen mọc sát bờ đầm, phía đông và phía nam.']],
        steps: [{ type: 'gather', item: 'Bông sen trắng', label: 'Sen', n: 6, spots: SEN, spr: 'sen', color: 0xffd8e8, fx: 'leaves', goal: 'Hái sen sát bờ Đầm Xác Cáo' }],
        done: [['Mế Dệt Vải', 'Sen thơm quá! Chiếc nón lá cọ này mế đan, người đội cho đỡ nắng.']],
        reward: { exp: 140000, silver: 5000, gear: { slot: 'mu', q: 3, n: 'Nón Lá Cọ' } } },
      { id: 'sq_ln_lua', map: 'linhnam', name: 'Cấy lúa nước', giver: 'tulac', need: { mainId: 'q180' },
        offer: [['Bồ Chính Làng Lạc', 'Lạc Long Quân dạy dân ta cấy lúa ở ruộng nước. Mùa này phải cấy cho kịp.'], ['Bồ Chính Làng Lạc', 'Người giúp ta cấy sáu bó mạ ở ruộng phía nam làng.']],
        remind: [['Bồ Chính Làng Lạc', 'Ruộng ở phía nam làng, ngay bên đường đất.']],
        steps: [{ type: 'gather', item: 'Bó mạ', label: 'Cấy mạ', n: 6, spots: ring(LANGLAC, 2100, 2900, 6, 81, (x, z) => z > LANGLAC.z + 500), spr: 'bolua', color: 0xb8e070, fx: 'leaves', goal: 'Cấy mạ ở ruộng phía nam Làng Lạc' }],
        done: [['Bồ Chính Làng Lạc', 'Ruộng xanh rồi! Chiếc đai cói này người giữ lấy.'], SV('Người Lạc Việt trồng lúa nước từ rất sớm. Truyện Họ Hồng Bàng kể Lạc Long Quân dạy dân cày cấy, ăn mặc, ở nhà.')],
        reward: { exp: 145000, silver: 5200, gear: { slot: 'dai', q: 3, n: 'Đai Cói Lạc Việt' } } },
      { id: 'sq_ln_caobac', map: 'linhnam', name: 'Cáo bạc đầu đàn', giver: 'tulac', need: { mainId: 'q184' },
        offer: [['Bồ Chính Làng Lạc', 'Bờ bắc đầm có con cáo bạc to như con bê, cầm đầu bầy cáo.'], ['Bồ Chính Làng Lạc', 'Người hạ nó thì bầy cáo tan.']],
        remind: [['Bồ Chính Làng Lạc', 'Nó hay đứng trên bờ bắc đầm, hú lên mỗi khi trăng mọc.']],
        steps: [{ type: 'kill', mob: 'caobacln', n: 1, region: 'bacgo', goal: 'Hạ Cáo Bạc Đầu Đàn ở Bờ Bắc Đầm' }],
        done: [['Bồ Chính Làng Lạc', 'Bộ lông bạc này đẹp quá! Ta tạc cho người miếng ngọc bội hình đuôi cáo.']],
        reward: { exp: 160000, silver: 5800, gear: { slot: 'boi', q: 3, n: 'Ngọc Bội Đuôi Cáo' } } }
    ]); }
  if (HK.SUVIET && HK.SUVIET.add) HK.SUVIET.add([
    { id: 'ln_hotinh', ch: 13, q: 'q177', img: 'goc_da', title: 'Hồ Tinh chín đuôi', era: 'Huyền sử',
      story: ['Lĩnh Nam chích quái kể có con cáo chín đuôi sống hơn nghìn năm trong hang đá.',
        'Nó hay hóa thành người, lẫn vào làng để bắt người ăn thịt; dân vùng ấy khổ sở.',
        'Lạc Long Quân đem thủy quân dâng nước phá hang, con cáo chết, chỗ hang thành vực sâu.'],
      fact: 'Cáo thành tinh, biết hóa người là hình tượng quen thuộc trong truyện dân gian nhiều nước Đông Á.', place: '' },
    { id: 'ln_hotay', ch: 13, q: 'q186', img: 'thuy_dinh', title: 'Hồ Tây và những tên cũ', era: 'Địa danh',
      story: ['Theo truyền thuyết, chỗ hang Hồ Tinh bị nhấn chìm hóa thành đầm, gọi là Đầm Xác Cáo.',
        'Đời sau hồ còn mang các tên Lãng Bạc, Dâm Đàm (đầm mù sương).',
        'Thời Lê, hồ được gọi là Tây Hồ, tức Hồ Tây ngày nay.'],
      fact: 'Hồ Tây rộng hơn 500 ha, là hồ tự nhiên lớn nhất trong nội thành Hà Nội.', place: 'Hồ Tây (Hà Nội).' }
  ]);
  { const BANK = [
      ['ln_hotinh', 1, 'Trong Lĩnh Nam chích quái, Hồ Tinh là con cáo có mấy đuôi?', 'Chín đuôi', 'Ba đuôi', 'Năm đuôi', 'Bảy đuôi'],
      ['ln_hotinh', 2, 'Theo truyền thuyết, ai dâng nước phá hang Hồ Tinh?', 'Lạc Long Quân', 'Sơn Tinh', 'Thánh Gióng', 'Chử Đồng Tử'],
      ['ln_hotinh', 3, 'Hồ Tinh thường làm gì để bắt người?', 'Hóa thành người lẫn vào làng', 'Hóa thành cây cổ thụ', 'Gọi sóng đánh thuyền', 'Lăn đá chặn đường'],
      ['ln_hotay', 1, 'Chỗ hang Hồ Tinh bị nhấn chìm về sau thành hồ nào?', 'Hồ Tây', 'Hồ Gươm', 'Hồ Ba Bể', 'Hồ Núi Cốc'],
      ['ln_hotay', 2, 'Tên nào KHÔNG phải tên cũ của Hồ Tây?', 'Lục Thủy', 'Đầm Xác Cáo', 'Lãng Bạc', 'Dâm Đàm'],
      ['ln_hotay', 3, 'Tên cũ "Dâm Đàm" của Hồ Tây có nghĩa là gì?', 'Đầm mù sương', 'Đầm sen trắng', 'Đầm cáo chết', 'Đầm nước mặn']
    ];
    const add = () => { try { if (HK.THI && Array.isArray(HK.THI.bank) && !HK.THI.bank.some(r => r[0] === 'ln_hotinh')) HK.THI.bank.push(...BANK); } catch (e) { console.warn('linhnam: đề Hồi 2', e); } };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', add); else setTimeout(add, 0); }
  // =====================================================================
  //  HỒI 3 · MỘC TINH (q188 → q197): tiều phu mất tích, vết rễ kéo người, cây non thành tinh, đuốc nhựa thông,
  //  chiêng đồng Làng Lạc, cây già tinh, trống đồng giữa rừng, trùm Mộc Tinh (rễ che thân: chặt rễ mới đánh được),
  //  Mộc Tinh chạy về tây nam (diễn trên bản đồ, không phải thước phim), Trang Thiên Thư IX.
  //  Trong rừng (q189 → q196): rễ cây bất chợt trồi lên dưới chân, có vòng báo trước; đứng trong vòng thì bị trói chân một lúc.
  // =====================================================================
  HK.MOBDEF = Object.assign(HK.MOBDEF || {}, {
    caytinhln: { name: 'Cây Non Thành Tinh', model: 'glb/moctinh', sc: 26, hp: 4.8, atk: 3.6, reach: 150, speed: 0.1, rad: 44, aggro: 460, lazy: true },
    caygialn: { name: 'Cây Già Tinh', model: 'glb/moctinh', sc: 36, hp: 6.2, atk: 3.9, reach: 170, speed: 0.09, rad: 58, aggro: 500, lazy: true,
      skill: { name: 'Gai Rễ', r: 260, warn: 1100, cd: 7500, k: 2.2, kind: 'dust', color: 0xc8a070, color2: 0x4a3018 } },
    caydama: { name: 'Cây Đa Ma', model: 'glb/moctinh', sc: 58, hp: 20, atk: 4.4, reach: 210, speed: 0.08, rad: 80, elite: true, aggro: 560, respawn: 45000, lazy: true,
      skill: { name: 'Phấn Độc', r: 360, warn: 1200, cd: 6500, k: 2.8, kind: 'pollen', color: 0xd8f080, color2: 0x4a6a18 } },
    rechiendan: { name: 'Rễ Chiên Đàn', model: 'mob/cayanthit@907850', sc: 56, hp: 2.2, atk: 3.0, reach: 150, speed: 0.07, rad: 40, aggro: 420, respawn: 16000, lazy: true },
    moctinhboss: { name: 'Mộc Tinh', model: 'glb/moctinh', sc: 92, hp: 60, atk: 4.5, reach: 260, speed: 0.08, rad: 110, elite: true, boss: true, aggro: 800, respawn: 60000, lazy: true,
      skill: { name: 'Rễ Ngàn Năm', r: 540, warn: 1400, cd: 5200, k: 4.0, kind: 'dust', color: 0xd8b070, color2: 0x3a2410 } }
  });
  const Q15 = [
    { id: 'q188', map: 'linhnam', name: 'Tiều phu mất tích', from: 'tulac', to: 'tieuphu', type: 'talk',
      goal: 'Theo đường đất về phía tây nam tới lán tiều phu ở bìa Rừng Chiên Đàn',
      intro: [['Bồ Chính Làng Lạc', 'Mấy anh tiều phu vào rừng chiên đàn lấy gỗ, ba hôm chưa về.'], ['Bồ Chính Làng Lạc', 'Chỉ còn Bác Tiều ở lán bìa rừng. Người ra hỏi bác xem.']],
      done: [['Bác Tiều Phu', 'Đêm ấy cây cối trong rừng đứng dậy mà đi! Rễ quấn lấy người, kéo vào bóng tối.'], ['Bác Tiều Phu', 'Già này chạy thoát, còn các anh em…']],
      reward: { exp: 190000, silver: 6800 } },
    { id: 'q189', map: 'linhnam', name: 'Vết rễ kéo người', from: 'tieuphu', to: 'vetre', type: 'touch', glow: 'vetre',
      act: { kind: 'search', n: 3, label: 'Xem vết rễ', icon: 'search', dur: 2600 },
      goal: 'Vào bìa Rừng Chiên Đàn, xem kỹ vết rễ kéo người. Coi chừng rễ trồi lên dưới chân',
      intro: [['Bác Tiều Phu', 'Đi về phía tây là thấy vết. Thấy đất nứt dưới chân thì nhảy tránh ngay!']],
      done: [['', 'Rãnh đất dài hun hút vào rừng sâu. Bên rãnh có rìu, có nón của tiều phu.'], [LN, 'Cây chiên đàn già nhất rừng thành tinh rồi. Cha gọi nó là Mộc Tinh.'],
        SV('Lĩnh Nam chích quái kể có cây chiên đàn cổ thụ sống lâu năm hóa thành yêu tinh, thường bắt người hại vật.')],
      reward: { exp: 180000, silver: 6400 } },
    { id: 'q190', map: 'linhnam', name: 'Cây non thành tinh', from: 'vetre', to: 'tieuphu', type: 'kill', mob: 'caytinhln', n: 8, region: 'biarung',
      goal: 'Chặt tám Cây Non Thành Tinh ở bìa rừng rồi về lán tiều phu',
      intro: [['', 'Mấy cây non quanh đó rùng mình, rút rễ khỏi đất rồi lừ đừ bước tới.']],
      done: [['Bác Tiều Phu', 'Người chặt được chúng thật à! Ông bà dặn: cây tinh sợ lửa, sợ tiếng chiêng trống.']],
      reward: { exp: 200000, silver: 7000 } },
    { id: 'q191', map: 'linhnam', name: 'Đuốc nhựa thông', from: 'tieuphu', to: 'nhuathong', type: 'touch', glow: 'nhuathong',
      act: { kind: 'strike', n: 3, label: 'Châm đuốc', icon: 'fire', snd: 'fire', dur: 2400 },
      goal: 'Châm đuốc nhựa thông ở đống nhựa cạnh lán',
      intro: [['Bác Tiều Phu', 'Nhựa thông kia cháy lâu lắm. Người châm ba bó đuốc mang theo.']],
      done: [['', 'Ba bó đuốc cháy rừng rực, khói thơm mùi nhựa.'], [LN, 'Có lửa rồi, giờ cần tiếng chiêng nữa.']],
      reward: { exp: 170000, silver: 6000, item: 'Đuốc Nhựa Thông' } },
    { id: 'q192', map: 'linhnam', name: 'Chiêng đồng Làng Lạc', from: 'lacnhi', to: 'tulac', type: 'talk',
      goal: 'Về Làng Lạc xin Bồ Chính bộ chiêng và trống đồng',
      intro: [[LN, 'Làng Lạc có bộ chiêng đồng và trống đồng lớn. Người về xin Bồ Chính đi!']],
      done: [['Bồ Chính Làng Lạc', 'Chiêng trống là hồn của làng. Ta cho trai làng khiêng ra bìa rừng ngay.'], ['Bồ Chính Làng Lạc', 'Trống lớn thì đặt sâu trong rừng, cho tiếng vang tới tận gốc cây yêu.']],
      reward: { exp: 160000, silver: 5800 } },
    { id: 'q193', map: 'linhnam', name: 'Tiếng chiêng bìa rừng', from: 'tulac', to: 'gianchieng', type: 'touch', glow: 'gianchieng',
      act: { kind: 'strike', n: 4, label: 'Đánh chiêng', icon: 'gong', snd: 'gong', dur: 2200 },
      goal: 'Ra bìa Rừng Chiên Đàn, đánh vang Giàn Chiêng cạnh lán tiều phu',
      intro: [['Bồ Chính Làng Lạc', 'Giàn chiêng dựng cạnh lán rồi. Người đánh thật to, cho cả rừng nghe!']],
      done: [['', 'Tiếng chiêng ngân vang. Lá rừng run rẩy, cây tinh ở bìa rừng lùi dần vào trong.'], [LN, 'Rừng mở lối rồi! Giữa rừng còn bọn cây già canh giữ.']],
      reward: { exp: 180000, silver: 6400 } },
    { id: 'q194', map: 'linhnam', name: 'Cây già giữa rừng', from: 'gianchieng', to: 'trongrung', type: 'kill', mob: 'caygialn', n: 8, region: 'giuarung',
      goal: 'Vào giữa Rừng Chiên Đàn, chặt tám Cây Già Tinh, rồi tìm Trống Đồng Giữa Rừng',
      intro: [['', 'Sâu trong rừng, những cây già cao gấp đôi người lừ lừ chắn đường.'], [ME, 'Có đuốc trong tay, ta không sợ.']],
      done: [['', 'Giữa trảng đất, trai làng đã đặt sẵn chiếc trống đồng lớn khắc chim Lạc.']],
      reward: { exp: 210000, silver: 7300 } },
    { id: 'q195', map: 'linhnam', name: 'Trống đồng giữa rừng', from: 'trongrung', to: 'trongrung', type: 'touch', glow: 'trongrung',
      act: { kind: 'strike', n: 4, label: 'Đánh trống đồng', icon: 'drum', snd: 'gong', dur: 2200 },
      goal: 'Đánh Trống Đồng Giữa Rừng cho vang tới gốc cây yêu',
      intro: [['', 'Mặt trống lạnh ngắt. Xa xa, có tiếng gỗ răng rắc như ai bẻ cành.']],
      done: [['', 'Trống đồng dội vang. Đất rung chuyển, cây chiên đàn nghìn năm giữa trảng cựa mình đứng dậy.'], [LN, 'Cha tới rồi! Lạc Nhi chạy trước đây!']],
      reward: { exp: 190000, silver: 6800 } },
    { id: 'q196', map: 'linhnam', name: 'Mộc Tinh', from: 'lacnhi', to: 'lacquanln', type: 'kill', mob: 'moctinhboss', n: 1, region: 'goccd',
      goal: 'Tới trảng cây chiên đàn giữa rừng: chặt hết Rễ Chiên Đàn quanh Mộc Tinh, rồi đánh vào thân trước khi rễ mọc lại',
      intro: [[LN, 'Rễ của nó che kín thân. Người chặt rễ trước thì mới đánh vào thân được!'], [LN, 'Chặt hết rễ thì thân nó lộ ra một lúc. Rễ mọc lại thì người chặt tiếp, mỗi lần nó mọc ít dần!']],
      done: [['Lạc Long Quân', 'Nó gãy cành, bỏ chạy về phương tây nam rồi. Từ nay rừng này yên.'],
        SV('Theo Lĩnh Nam chích quái, Lạc Long Quân dùng chiêng trống, dàn quân đánh Mộc Tinh; yêu cây thua, bỏ chạy về phía tây nam.'),
        ['Lạc Long Quân', 'Còn một ấn nữa. Ấn ấy nằm trên núi cao, nơi ta sẽ gặp một người.']],
      reward: { exp: 300000, silver: 10400 } },
    { id: 'q197', map: 'linhnam', name: 'Trang Thiên Thư thứ chín', from: 'lacnhi', to: 'tulac', type: 'talk',
      goal: 'Về Làng Lạc báo tin cho Bồ Chính',
      intro: [[LN, 'Trang thứ chín rơi ra từ gốc cây chiên đàn, còn thơm mùi gỗ.'], [LN, 'Cha nói "gặp một người" trên núi… Người ấy là ai nhỉ?']],
      done: [['Bồ Chính Làng Lạc', 'Mấy anh tiều phu lần đường về được rồi, người nào cũng mang ơn người.'], ['Bồ Chính Làng Lạc', 'Rừng chiên đàn yên, làng ta lại có gỗ làm trống, làm thuyền.']],
      banner: ['Hồi 3 hoàn thành · Mộc Tinh', 'Nhận Trang Thiên Thư IX · Hồi kết sắp mở'],
      after: ['Chương 12 · Hồi 3 đã xong', 'Hồi kết (núi Nghĩa Lĩnh) sẽ mở ở bản sau. Rừng chiên đàn còn việc phụ cho người chịu khó.'],
      reward: { exp: 240000, silver: 9200, item: 'Trang Thiên Thư IX' } }
  ];
  { const L = HK.QUESTS; if (L && !L.some(q => q.id === 'q188')) { const i = L.findIndex(q => q.id === 'q187'); if (i >= 0) L.splice(i + 1, 0, ...Q15); else L.push(...Q15);
    const q187 = L.find(q => q.id === 'q187'); if (q187) { q187.banner = ['Hồi 2 hoàn thành · Hồ Tinh', 'Nhận Trang Thiên Thư VIII · Hồi 3 Mộc Tinh bắt đầu']; delete q187.after; } } }
  if (HK.ACT) Object.assign(HK.ACT.DEF, { q189: Q15[1].act, q191: Q15[3].act, q193: Q15[5].act, q195: Q15[7].act });

  // ---- trên bản đồ: rễ trồi dưới chân, khiên rễ của Mộc Tinh, Mộc Tinh bỏ chạy về tây nam ----
  // ---- bản 356: RỄ CHE THÂN mọc theo ĐỢT (Mộc Tinh q196 · Giáo Chủ pha cây q203) ----
  //  Trước: 4 rễ rải trong vòng 640–900 đv, mỗi rễ tự mọc lại 16 giây sau khi đứt → gần như không lúc nào cả 4 rễ cùng đứt, thân trùm không mất máu.
  //  Nay: rễ mọc thành vòng sát thân trùm (RW.R). Chặt hết rễ → trùm choáng RW.STUN, thân lộ ra RW.OPEN (nhãn trùm đếm ngược)
  //       → rễ mọc lại cả đợt, đợt sau ít hơn một rễ (ít nhất RW.MIN). Trùm hồi đầy máu (người chơi gục / bỏ đi) thì tính lại từ đợt đầu.
  //  Lúc rễ còn che, trùm mang m.guard: game.js hiện chữ "Rễ che" thay số sát thương, tự đánh chuyển sang chặt rễ.
  const RW = { N: 4, MIN: 2, R: 360, OPEN: 20000, STUN: 2500, WARN: 1500 };
  function rootPts(boss, n) {
    const WD = HK.world, a0 = Math.random() * TAU, out = [];
    for (let i = 0; i < n; i++) { let p = null;
      for (let t = 0; t < 14 && !p; t++) { const a = a0 + i * TAU / n + (t ? (Math.random() - 0.5) * 0.9 : 0), r = RW.R * (t < 7 ? 1 : 0.65) + (t ? HK.rnd(-50, 50) : 0), x = boss.x + Math.cos(a) * r, z = boss.z + Math.sin(a) * r; if (!WD.blocked(x, z)) p = { x, z }; }
      out.push(p || { x: boss.x, z: boss.z }); }
    return out;
  }
  function rootBar(txt, k, open) {   // thanh báo giữa màn hình (dưới dòng thông báo): nhãn trên đầu trùm hay nằm ngoài khung hình vì trùm quá cao
    let el = RW.el; if (!txt) { if (el && el.style.display !== 'none') el.style.display = 'none'; return; }
    if (!el) { el = RW.el = document.createElement('div'); el.id = 'rwBar';
      el.style.cssText = 'position:absolute;left:50%;top:calc(22% + 46px);transform:translateX(-50%);z-index:6;pointer-events:none;padding:6px 16px 8px;border-radius:10px;background:rgba(20,10,6,.86);border:1px solid var(--gold,#c9a45a);color:var(--gold2,#f4dc9a);font:700 13px var(--f-body,sans-serif);text-align:center;white-space:nowrap;box-shadow:0 6px 18px rgba(0,0,0,.5)';
      el.innerHTML = '<span></span><i style="display:block;height:4px;margin-top:5px;border-radius:2px;background:rgba(255,255,255,.14);overflow:hidden"><b style="display:block;height:100%;width:0"></b></i>';
      (document.getElementById('toast') && document.getElementById('toast').parentNode || document.body).appendChild(el); }
    if (el.style.display === 'none') el.style.display = '';
    const sp = el.firstChild, b = el.lastChild.firstChild, w = Math.round(HK.clamp(k, 0, 1) * 100) + '%';
    if (sp.textContent !== txt) sp.textContent = txt; if (b.style.width !== w) b.style.width = w;
    const c = open ? '#ffd24a' : '#a8e070'; if (b._c !== c) { b._c = c; b.style.background = c; el.style.borderColor = open ? '#ffd24a' : ''; }
  }
  function rootClear(W) {
    const G = HK.game; if (W.bar) { W.bar = false; rootBar(null); } if (W.list) for (const m of W.list) if (m.alive && G.mobApi) G.mobApi.kill(m, { reward: false });
    if (W.boss) { W.boss.guard = null; const el = W.boss.lb && W.boss.lb.firstChild; if (el && W.lb0 != null) el.textContent = W.lb0; }
    W.list = []; W.boss = null; W.st = ''; W.lb0 = null; W.pend = 0; W.pts = null;
  }
  function rootGrow(W, boss, rid, n) {
    const G = HK.game, r = (HK.world.regions || []).find(v => v.id === rid), pts = W.pts && W.pts.length === n ? W.pts : rootPts(boss, n);
    W.pts = null; W.st = 'up'; W.list = W.list.filter(m => m.alive); if (!r) return;
    for (const p of pts) { W.pend++;
      HK.fx.embers(p.x, 30, p.z, { n: 14, r0: 90, size: 56, up0: 0.15, up1: 0.45, life: 1000, color: 0xb89060, color2: 0x4a3018, force: true });
      Promise.resolve(G.mobApi.make(r, 'rechiendan', r.lv[0], { x: p.x, z: p.z })).then(m => { W.pend--; if (!m) return;
        if (W.boss !== boss || !boss.alive) { G.mobApi.kill(m, { reward: false }); return; }
        W.list.push(m); if (boss.aggro) m.aggro = true; }).catch(() => { W.pend--; }); }
  }
  function rootWave(W, boss, rid, dt, who) {   // gọi mỗi khung hình khi trùm còn sống; trả về true khi rễ đang che thân
    const G = HK.game; if (!G.mobApi || !G.mobApi.make) return false;
    const toast = t => { if (HK.hud && HK.hud.toast) HK.hud.toast(t); };
    if (W.boss !== boss) { rootClear(W); W.boss = boss; W.st = 'new'; W.wave = 0; W.t = 0; W.hint = 0; }
    let live = 0; for (const m of W.list) if (m.alive) { live++; if (boss.aggro && !m.aggro) m.aggro = true; }   // trùm đã thấy người: rễ cùng xông tới, khỏi phải chạy vòng tìm từng rễ
    if (W.st === 'new') rootGrow(W, boss, rid, RW.N);
    else if (W.st === 'up' && !W.pend && !live) {   // chặt hết rễ: thân lộ ra
      W.st = 'open'; W.t = RW.OPEN; W.wave++; W.pts = null; boss.stun = HK.now + RW.STUN;
      toast('Rễ đã đứt hết! Đánh vào thân ' + who + ' — ' + Math.round(RW.OPEN / 1000) + ' giây trước khi rễ mọc lại');
      HK.fx.shock(boss.x, boss.z, { r: 520, color: 0xfff0b0, color2: 0x6a8a20, w: 0.07 }); if (HK.audio) HK.audio.play('gong');
      if (HK.hud && HK.hud.float && boss.T) HK.hud.float(boss.x, HK.world.height(boss.x, boss.z) + boss.T.h + 50, boss.z, 'Choáng', '#9fd8ff');
    } else if (W.st === 'open') {
      if (!boss.aggro && boss.hp >= boss.maxHp) W.wave = 0;   // trùm đã hồi đầy máu (người chơi gục / bỏ đi): đợt rễ tới mọc đủ như ban đầu
      W.t -= dt; const n = Math.max(RW.MIN, RW.N - W.wave);
      if (W.t > 0 && W.t <= RW.WARN && !W.pts) { W.pts = rootPts(boss, n); for (const p of W.pts) HK.fx.ring(p.x, p.z, { r: 120, dur: RW.WARN, color: 0xd8b070, color2: 0x5a3010, grow: 0.15 }); }
      if (W.t <= 0) { rootGrow(W, boss, rid, n); if (boss.aggro) { toast('Rễ mọc lại che thân ' + who + ' — chặt ' + n + ' rễ!'); W.hint = HK.now; } }
    }
    const up = W.st === 'up', left = live + W.pend;
    boss.guard = up ? 'Rễ che' : null;
    const el = boss.lb && boss.lb.firstChild;
    if (el) { if (W.lb0 == null) W.lb0 = el.textContent; const t = W.lb0 + (up ? ' · Rễ che: ' + left : ' · Hở thân: ' + Math.max(0, Math.ceil(W.t / 1000)) + ' giây'); if (el.textContent !== t) el.textContent = t; }
    const h = G.hero, near = h && !h.dead && (boss.aggro || hyp(h.x - boss.x, h.z - boss.z) < 1300) && !(HK.CINE && HK.CINE.on) && !(HK.hud && HK.hud.dlgOpen);
    if (near) { W.bar = true; const tot = Math.max(RW.MIN, RW.N - W.wave);
      if (up) rootBar(who + ' · Rễ che thân: còn ' + left + ' rễ — chặt hết rễ trước', 1 - left / tot, false);
      else rootBar(who + ' · Thân đã hở — đánh ngay! Rễ mọc lại sau ' + Math.max(0, Math.ceil(W.t / 1000)) + ' giây', W.t / RW.OPEN, true); }
    else if (W.bar) { W.bar = false; rootBar(null); }
    if (up && boss.aggro && HK.now - W.hint > 9000) { W.hint = HK.now; toast('Còn ' + left + ' rễ che thân ' + who + ' — chặt hết rễ rồi mới đánh được thân!'); }
    return up;
  }
  const H3 = { t: 6000, roots: [], flee: null, shield: null, hint: 0, W: { list: [] } };
  function rootSpikes(x, z) {   // cụm rễ nhọn trồi lên rồi rút xuống
    const g = new THREE.Group(), mat = new THREE.MeshLambertMaterial({ color: 0x5a3a1e });
    for (let i = 0; i < 9; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(20 + Math.random() * 14, 190 + Math.random() * 130, 5), mat); const a = Math.random() * TAU, r = 30 + Math.random() * 90;
      c.position.set(Math.cos(a) * r, 0, Math.sin(a) * r); c.rotation.set((Math.random() - 0.5) * 0.7, 0, (Math.random() - 0.5) * 0.7); g.add(c); }
    g.position.set(x, -330, z); HK.R.scene.add(g); return g;
  }
  function hoi3Tick(dt) {
    const G = HK.game, h = G.hero; if (!h) return;
    const qi = curQi(), inQ = qIdx('q189') >= 0 && qi >= qIdx('q189') && qi <= qIdx('q196'), inForest = hyp(h.x - RUNGCD.x, (h.z - RUNGCD.z) / 0.9) < RUNGCD.r - 400 && hyp(h.x - CAMP.x, h.z - CAMP.z) > 900;
    // rễ trói chân
    if (inQ && inForest && !(HK.CINE && HK.CINE.on) && !(HK.hud && HK.hud.dlgOpen) && (H3.t -= dt) < 0) {
      H3.t = 8000 + Math.random() * 6000; const x = h.x, z = h.z;
      HK.fx.ring(x, z, { r: 170, dur: 1100, color: 0xd8b070, color2: 0x5a3010, grow: 0.15 });
      HK.later(() => { const g = rootSpikes(x, z); H3.roots.push({ g, t: 0 }); HK.fx.embers(x, 40, z, { n: 18, r0: 120, size: 60, up0: 0.15, up1: 0.45, life: 1100, color: 0xb89060, color2: 0x4a3018, force: true });
        if (HK.audio) HK.audio.play('stone');
        if (G.hero && hyp(G.hero.x - x, G.hero.z - z) < 190 && G.buffs) { G.buffs.retroi = { s: { id: 'retroi', name: 'Rễ trói chân', icon: 'root', buff: { mspd: -0.88, dur: 1600 } }, until: HK.now + 1600, pulse: 0 };
          if (HK.hud && HK.hud.toast) HK.hud.toast('Rễ cây trói chân!'); } }, 1100);
    }
    for (let i = H3.roots.length - 1; i >= 0; i--) { const r = H3.roots[i]; r.t += dt; const k = r.t < 250 ? r.t / 250 : r.t < 1500 ? 1 : 1 - (r.t - 1500) / 600; r.g.position.y = -330 + 330 * Math.max(0, k);
      if (r.t > 2100) { HK.R.scene.remove(r.g); r.g.traverse(o => { if (o.geometry) o.geometry.dispose(); }); H3.roots.splice(i, 1); } }
    // khiên rễ của Mộc Tinh: còn Rễ Chiên Đàn sống thì thân không mất máu
    let boss = null; if (G.mobs) for (const m of G.mobs) if (m.alive && m.id === 'moctinhboss') { boss = m; break; }
    if (!boss && H3.W.boss) rootClear(H3.W);   // Mộc Tinh gục / rời bản đồ: rễ khô theo
    if (boss) {
      if (!H3.shield) { H3.shield = new THREE.Sprite(new THREE.SpriteMaterial({ map: HK.art.glow(), color: 0x9ad070, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); H3.shield.scale.set(900, 900, 1); HK.R.scene.add(H3.shield); }
      const up = rootWave(H3.W, boss, 'goccdre', dt, 'Mộc Tinh');   // bản 356: rễ mọc theo đợt
      if (up) { if (boss._lock == null || boss.hp > boss._lock) boss._lock = boss.hp; boss.hp = Math.max(boss.hp, boss._lock); }
      else boss._lock = null;
      H3.shield.position.set(boss.x, 300, boss.z); H3.shield.material.opacity = up ? 0.32 + 0.08 * Math.sin(HK.now * 0.005) : 0; H3.boss = boss;
    } else if (H3.shield) { HK.R.scene.remove(H3.shield); H3.shield = null; }
    // Mộc Tinh gục: không chết hẳn mà gãy cành bỏ chạy về tây nam (theo truyện), diễn ngay trên bản đồ
    if (H3.boss && !H3.boss.alive && !H3.flee) { const b = H3.boss; H3.boss = null; if (b.model && b.model.root) b.model.root.visible = false;
      H3.flee = { t: 0, x: b.x, z: b.z, a: null, dir: Math.atan2(-1, 1) };   // tây nam: −x, +z
      HK.GLB.actor('glb/moctinh', { glb: { h: 560 } }).then(a => { if (!H3.flee) return; H3.flee.a = a; a.root.position.set(b.x, 0, b.z); a.face(Math.atan2(-1, 1)); a.yaw = a.wantYaw; HK.R.scene.add(a.root); a.play('roar', false); HK.later(() => a.play('run', true), 1300); }).catch(() => {});
      HK.fx.embers(b.x, 200, b.z, { n: 50, r0: 260, size: 70, up0: 0.15, up1: 0.6, life: 1800, color: 0xa8d070, color2: 0x3a5a18, force: true }); }
    if (H3.flee) { const F = H3.flee; F.t += dt; if (F.a) { const k = Math.max(0, F.t - 1300) * 0.5; F.a.root.position.set(F.x - k * 0.707, 0, F.z + k * 0.707); F.a.update(dt, F.t > 1300);
        if (F.t > 1300 && Math.random() < 0.3) HK.fx.embers(F.a.root.position.x, 80, F.a.root.position.z, { n: 3, r0: 80, size: 50, up0: 0.05, up1: 0.2, life: 1200, color: 0x8ab060, color2: 0x3a4a18, force: true }); }
      if (F.t > 5200) { if (F.a) { HK.fx.embers(F.a.root.position.x, 200, F.a.root.position.z, { n: 40, r0: 240, size: 80, up0: 0.1, up1: 0.4, life: 1600, color: 0xb8d090, color2: 0x4a6a28, force: true }); F.a.remove(); } H3.flee = null; } }
  }
  if (HK.CINE && HK.CINE.Q) for (const id of ['q193', 'q195']) delete HK.CINE.Q[id];
  // ---- nhiệm vụ phụ Hồi 3 ----
  { const ring = (P, r0, r1, n, seed) => { const Rr = HK.seeded(seed), out = []; for (let t = 0; t < 600 && out.length < n; t++) { const a = Rr() * TAU, d = r0 + Rr() * (r1 - r0), x = P.x + Math.cos(a) * d, z = P.z + Math.sin(a) * d * 0.9; if (PLAY(x, z) && !inWater(x, z, 120) && !(HK.world && HK.world.blocked && HK.world.blocked(x, z)) && out.every(p => hyp(p[0] - x, p[1] - z) > 300)) out.push([x, z]); } return out; };
    if (HK.SQ && HK.SQ.def) HK.SQ.def([
      { id: 'sq_ln_vocay', map: 'linhnam', name: 'Vải vỏ cây', giver: 'melac', need: { mainId: 'q190' },
        offer: [['Mế Dệt Vải', 'Vỏ cây sui ở bìa rừng chiên đàn đập mềm, dệt được vải mặc mát lắm.'], ['Mế Dệt Vải', 'Người bóc giúp mế sáu tấm vỏ cây nhé.']],
        remind: [['Mế Dệt Vải', 'Cây sui mọc ở bìa rừng chiên đàn, gần lán tiều phu.']],
        steps: [{ type: 'gather', item: 'Vỏ cây sui', label: 'Bóc vỏ', n: 6, spots: ring(CAMP, 700, 1700, 6, 91), spr: 'cui', color: 0xc8a070, fx: 'leaves', goal: 'Bóc vỏ cây sui ở bìa Rừng Chiên Đàn' }],
        done: [['Mế Dệt Vải', 'Vải vỏ cây dệt xong rồi. Chiếc quần này người mặc thử xem.'], SV('Người Việt cổ biết đập vỏ cây làm vải mặc. Truyện Họ Hồng Bàng kể dân thời ấy lấy vỏ cây làm áo.')],
        reward: { exp: 160000, silver: 5600, gear: { slot: 'quan', q: 3, n: 'Quần Vải Vỏ Cây' } } },
      { id: 'sq_ln_dama', map: 'linhnam', name: 'Cây đa ma', giver: 'tieuphu', need: { mainId: 'q193' },
        offer: [['Bác Tiều Phu', 'Phía nam rừng có cây đa ma, rễ phun phấn độc. Ai ngửi phải là lăn ra ngủ mê.'], ['Bác Tiều Phu', 'Người hạ được nó thì tiều phu mới dám đi đường ấy.']],
        remind: [['Bác Tiều Phu', 'Gốc đa ma ở phía nam Rừng Chiên Đàn, lá xanh thẫm, to hơn hẳn cây khác.']],
        steps: [{ type: 'kill', mob: 'caydama', n: 1, region: 'dama', goal: 'Hạ Cây Đa Ma ở phía nam Rừng Chiên Đàn' }],
        done: [['Bác Tiều Phu', 'Đường nam thông rồi! Già tặng người chiếc nhẫn gỗ chiên đàn, thơm cả năm.']],
        reward: { exp: 180000, silver: 6400, gear: { slot: 'nhan', q: 3, n: 'Nhẫn Gỗ Chiên Đàn' } } },
      { id: 'sq_ln_trongcd', map: 'linhnam', name: 'Gỗ làm trống', giver: 'thorenlv', need: { mainId: 'q195' },
        offer: [['Thợ Rèn Lạc Việt', 'Gỗ chiên đàn rụng trong rừng làm tang trống thì tiếng vang xa.'], ['Thợ Rèn Lạc Việt', 'Người nhặt giúp ta năm khúc gỗ rụng giữa rừng.']],
        remind: [['Thợ Rèn Lạc Việt', 'Gỗ rụng nằm rải rác giữa Rừng Chiên Đàn.']],
        steps: [{ type: 'gather', item: 'Khúc gỗ chiên đàn', label: 'Nhặt gỗ', n: 5, spots: ring(GIUAR, 300, 1500, 5, 93), spr: 'goc_cay', color: 0xd8b080, fx: 'leaves', goal: 'Nhặt gỗ chiên đàn rụng giữa rừng' }],
        done: [['Thợ Rèn Lạc Việt', 'Gỗ tốt! Trống làm xong, ta tặng người tấm áo choàng lá ta tự kết.']],
        reward: { exp: 175000, silver: 6200, gear: { slot: 'choang', q: 3, n: 'Áo Choàng Lá Rừng' } } }
    ]); }
  if (HK.SUVIET && HK.SUVIET.add) HK.SUVIET.add([
    { id: 'ln_moctinh', ch: 13, q: 'q189', img: 'goc_da', title: 'Mộc Tinh rừng chiên đàn', era: 'Huyền sử',
      story: ['Lĩnh Nam chích quái kể có cây chiên đàn cổ thụ lâu năm hóa thành yêu, gọi là Mộc Tinh.',
        'Yêu cây hay biến hóa, bắt người hại vật; dân trong vùng phải lánh xa.',
        'Lạc Long Quân dùng chiêng trống, dàn quân đánh Mộc Tinh; yêu thua, bỏ chạy về phía tây nam.'],
      fact: 'Chiên đàn là tên Hán Việt của cây đàn hương, loại gỗ thơm quý.', place: '' },
    { id: 'ln_chiengtrong', ch: 13, q: 'q193', img: 'san_trong', title: 'Chiêng và trống đồng', era: 'Văn hóa',
      story: ['Người Việt cổ dùng trống đồng trong lễ hội, cầu mùa và lúc ra trận.',
        'Tiếng chiêng, tiếng trống được tin là xua đuổi tà ma, gọi sấm gọi mưa.',
        'Đến nay nhiều dân tộc vẫn đánh chiêng trong các dịp lễ lớn.'],
      fact: 'Không gian văn hóa Cồng chiêng Tây Nguyên được UNESCO công nhận năm 2005.', place: 'Tây Nguyên.' }
  ]);
  { const BANK = [
      ['ln_moctinh', 1, 'Trong Lĩnh Nam chích quái, Mộc Tinh vốn là cây gì?', 'Cây chiên đàn', 'Cây đa', 'Cây gạo', 'Cây tre'],
      ['ln_moctinh', 2, 'Theo truyện, Mộc Tinh thua trận chạy về hướng nào?', 'Tây nam', 'Đông bắc', 'Chính bắc', 'Chính đông'],
      ['ln_moctinh', 3, '"Chiên đàn" là tên gọi khác của loại cây nào?', 'Đàn hương', 'Lim', 'Trầm hương', 'Sến'],
      ['ln_chiengtrong', 1, 'Lạc Long Quân dùng gì để đánh Mộc Tinh theo truyền thuyết?', 'Chiêng trống', 'Nỏ thần', 'Gươm thần', 'Lưới sắt'],
      ['ln_chiengtrong', 2, 'Không gian văn hóa Cồng chiêng Tây Nguyên được UNESCO công nhận năm nào?', '2005', '1999', '2010', '2015'],
      ['ln_chiengtrong', 3, 'Trống đồng tiêu biểu của người Việt cổ thuộc nền văn hóa nào?', 'Đông Sơn', 'Sa Huỳnh', 'Óc Eo', 'Hòa Bình']
    ];
    const add = () => { try { if (HK.THI && Array.isArray(HK.THI.bank) && !HK.THI.bank.some(r => r[0] === 'ln_moctinh')) HK.THI.bank.push(...BANK); } catch (e) { console.warn('linhnam: đề Hồi 3', e); } };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', add); else setTimeout(add, 0); }
  // =====================================================================
  //  HỒI KẾT · NÚI NGHĨA LĨNH (q198 → q205): Hắc Vân Hội hút yêu khí ba tinh, mật thư, đường lên đỉnh,
  //  trùm Hắc Vân Giáo Chủ ba pha (cá: lặn rồi trồi lên dưới chân · cáo: bóng ảo · cây: rễ che thân),
  //  Âu Cơ trên đỉnh núi, THƯỚC PHIM DUY NHẤT của Chương 12: "Trăm trứng Hồng Bàng", Trang Thiên Thư X.
  //  Mẫu Giáo Chủ tạm dùng npc/hv_hophap (chờ mẫu riêng của chủ dự án).
  // =====================================================================
  HK.MOBDEF = Object.assign(HK.MOBDEF || {}, {
    hvdetuln: { name: 'Hắc Vân Đệ Tử', model: 'mob/ng_thichkhach@3a3048', sc: 64, hp: 5.0, atk: 3.8, reach: 150, speed: 0.12, rad: 40, aggro: 480, lazy: true },
    hvphuthuyln: { name: 'Hắc Vân Phù Thủy', model: 'mob/ng_phuthuy@3a2a4a', sc: 64, hp: 4.4, atk: 4.0, reach: 420, speed: 0.1, rad: 40, aggro: 520, lazy: true,
      skill: { name: 'Yêu Khí', r: 220, warn: 1000, cd: 7000, k: 2.2, kind: 'arcane', color: 0xc8a0ff, color2: 0x3a1a5a } },
    hvtinhveln: { name: 'Hắc Vân Tinh Vệ', model: 'mob/ng_dodoc@3a2a4a', sc: 70, hp: 6.4, atk: 4.1, reach: 170, speed: 0.11, rad: 46, aggro: 500, lazy: true },
    hvgiaochu: { name: 'Hắc Vân Giáo Chủ', model: 'npc/hv_hophap', sc: 150, hp: 110, atk: 4.6, reach: 260, speed: 0.1, rad: 100, elite: true, boss: true, aggro: 820, respawn: 60000, lazy: true,
      skill: { name: 'Hắc Vân Tam Yêu', r: 520, warn: 1300, cd: 5600, k: 4.0, kind: 'arcane', color: 0xd0a0ff, color2: 0x2a0a40 } },
    hvaoanh: { name: '★ Hắc Vân Giáo Chủ', model: 'npc/hv_hophap', sc: 150, hp: 0.04, atk: 2.4, reach: 240, speed: 0.1, rad: 100, boss: true, illusion: true, owner: 'hvgiaochu', aggro: 820, respawn: 7000, lazy: true }
  });
  const Q16 = [
    { id: 'q198', map: 'linhnam', name: 'Khói đen trên núi', from: 'tulac', to: 'lacnhi', type: 'talk',
      goal: 'Theo đường đất về phía bắc tới chân núi Nghĩa Lĩnh, gặp Lạc Nhi',
      intro: [['Bồ Chính Làng Lạc', 'Sáng nay trên đỉnh Nghĩa Lĩnh bốc lên một cột khói đen.'], ['Bồ Chính Làng Lạc', 'Lạc Nhi chạy lên đó rồi. Người theo đường phía bắc mà lên.']],
      done: [[LN, 'Người tới rồi! Cha hẹn gặp trên đỉnh núi, nhưng chân núi đầy người áo đen.'], [ME, 'Hắc Vân Hội… chúng theo tới tận đây.']],
      reward: { exp: 220000, silver: 7800 } },
    { id: 'q199', map: 'linhnam', name: 'Trại Hắc Vân dưới chân núi', from: 'lacnhi', to: 'lacnhi', type: 'kill', mob: 'hvdetuln', n: 10, region: 'nlchan',
      goal: 'Dẹp mười Hắc Vân Đệ Tử ở chân núi Nghĩa Lĩnh',
      intro: [[LN, 'Chúng dựng trại, bày mấy cái chum lạ. Người dẹp bọn canh gác trước đi!']],
      done: [[LN, 'Mấy cái chum kia… Lạc Nhi nghe thấy tiếng cá quẫy, tiếng cáo rít, tiếng cây gãy ở trong!']],
      reward: { exp: 230000, silver: 8000 } },
    { id: 'q200', map: 'linhnam', name: 'Chum yêu khí', from: 'lacnhi', to: 'binhyeukhi', type: 'touch', glow: 'binhyeukhi',
      act: { kind: 'strike', n: 3, label: 'Đập chum', icon: 'stone', snd: 'stone', dur: 2200 },
      goal: 'Đập vỡ Chum Yêu Khí trong trại Hắc Vân',
      intro: [[LN, 'Đập vỡ hết đi! Đừng để chúng giữ yêu khí của ba con yêu.']],
      done: [['', 'Chum vỡ toang. Ba luồng khói xanh, trắng, lục vọt lên, bay thẳng lên đỉnh núi.'], [LN, 'Có kẻ trên đỉnh đang hút chúng vào người!']],
      reward: { exp: 220000, silver: 7800 } },
    { id: 'q201', map: 'linhnam', name: 'Mật thư Hắc Vân', from: 'lacnhi', to: 'thuhv', type: 'touch', glow: 'thuhv',
      act: { kind: 'search', n: 2, label: 'Đọc mật thư', icon: 'scroll', dur: 2400 },
      goal: 'Tìm đọc Mật Thư Hắc Vân rơi trong trại',
      intro: [[LN, 'Tên áo đen bỏ chạy đánh rơi tờ giấy. Người đọc xem!']],
      done: [['', '"Sáu ấn đã gỡ. Thả ba yêu ra, đợi chúng bị trừ, hút lấy yêu khí. Giáo Chủ sẽ thành bất tử."'],
        [ME, 'Hóa ra từ đầu chúng cố ý để ta gỡ sáu trang sách.'], [LN, 'Cha đang ở sườn núi. Mình lên báo cha ngay!']],
      reward: { exp: 210000, silver: 7500 } },
    { id: 'q202', map: 'linhnam', name: 'Đường lên đỉnh', from: 'thuhv', to: 'lacquanln', type: 'kill', mob: 'hvtinhveln', n: 8, region: 'nlsuon',
      goal: 'Mở đường lên sườn núi: dẹp tám Hắc Vân Tinh Vệ, rồi gặp Lạc Long Quân',
      intro: [['', 'Trên sườn núi, bọn tinh vệ áo đen chặn kín lối đi.']],
      done: [['Lạc Long Quân', 'Kẻ cầm đầu đã nuốt yêu khí của cả ba tinh. Nó có tài lặn của cá, phép ảo của cáo, rễ của cây.'],
        ['Lạc Long Quân', 'Trên đỉnh còn có một người ta phải gặp. Đi thôi.']],
      reward: { exp: 240000, silver: 8400 } },
    { id: 'q203', map: 'linhnam', name: 'Hắc Vân Giáo Chủ', from: 'lacquanln', to: 'lacquanln', type: 'kill', mob: 'hvgiaochu', n: 1, region: 'nldinh',
      goal: 'Lên đỉnh Nghĩa Lĩnh đánh bại Hắc Vân Giáo Chủ',
      intro: [['Lạc Long Quân', 'Nó lặn xuống đất thì chạy khỏi vòng sáng. Nó hóa bóng thì tìm đứa có bóng dưới chân. Nó mọc rễ thì chặt rễ trước.']],
      done: [['Lạc Long Quân', 'Yêu khí đã tan, ba tinh không còn đường sống lại.'], ['Lạc Long Quân', 'Kìa… có người đứng trên đỉnh núi.']],
      reward: { exp: 360000, silver: 12000 } },
    { id: 'q204', map: 'linhnam', name: 'Rồng gặp Tiên', from: 'lacquanln', to: 'auco', type: 'talk',
      goal: 'Theo Lạc Long Quân tới gặp người con gái trên đỉnh núi',
      intro: [['Lạc Long Quân', 'Nàng đứng đó từ lúc trời còn tối. Gió núi cũng lặng đi.']],
      done: [['Âu Cơ', 'Các con đi đâu cũng nhớ: trăm người cùng một bọc mà ra.'],
        SV('Truyền thuyết Con Rồng cháu Tiên: Lạc Long Quân lấy Âu Cơ, sinh bọc trăm trứng nở trăm con; năm mươi con theo cha xuống biển, năm mươi con theo mẹ lên núi. Con trưởng làm vua, xưng Hùng Vương, đặt tên nước là Văn Lang.'),
        [LN, 'Đồng bào… là cùng một bọc. Lạc Nhi nhớ rồi!']],
      reward: { exp: 300000, silver: 10000 } },
    { id: 'q205', map: 'linhnam', name: 'Trang Thiên Thư thứ mười', from: 'auco', to: 'lacnhi', type: 'talk',
      goal: 'Từ biệt Lạc Nhi trên đỉnh Nghĩa Lĩnh',
      intro: [['Âu Cơ', 'Trang sách cuối cùng ta giữ đã lâu. Nay trao lại cho người.']],
      done: [[LN, 'Người phải về thời của người rồi à? Lạc Nhi sẽ theo cha xuống biển.'],
        [LN, 'Khi nào nghe tiếng trống đồng, người nhớ tới Lạc Nhi nhé!'], [ME, 'Ta sẽ nhớ.']],
      banner: ['Chương 12 hoàn thành · Cõi Lĩnh Nam', 'Nhận Trang Thiên Thư X · Đủ mười trang Thiên Thư'],
      after: ['Chương 12 đã xong', 'Mười trang Thiên Thư đã về đủ. Chương sau sẽ mở ở bản cập nhật tới.'],
      reward: { exp: 320000, silver: 12000, item: 'Trang Thiên Thư X' } }
  ];
  { const L = HK.QUESTS; if (L && !L.some(q => q.id === 'q198')) { const i = L.findIndex(q => q.id === 'q197'); if (i >= 0) L.splice(i + 1, 0, ...Q16); else L.push(...Q16);
    const q197 = L.find(q => q.id === 'q197'); if (q197) { q197.banner = ['Hồi 3 hoàn thành · Mộc Tinh', 'Nhận Trang Thiên Thư IX · Hồi kết bắt đầu']; delete q197.after; } } }
  if (HK.ACT) Object.assign(HK.ACT.DEF, { q200: Q16[2].act, q201: Q16[3].act });

  // ---- trên bản đồ: khói đen đỉnh núi, Giáo Chủ ba pha ----
  const H4 = { phase: 0, dive: null, nd: 6000, hint: 0, smoke: 0, shield: null, W: { list: [] } };
  if (HK.LN12) Object.assign(HK.LN12, { RW, h3: H3, h4: H4 });   // để thử / chỉnh nhanh từ bảng điều khiển
  function hoi4Tick(dt) {
    const G = HK.game, h = G.hero; if (!h) return;
    const qi = curQi(), on = qIdx('q198') >= 0 && qi >= qIdx('q198') && qi <= qIdx('q203');
    if (on && hyp(h.x - NLTOP.x, h.z - NLTOP.z) < 6000 && (H4.smoke -= dt) < 0) { H4.smoke = 420;   // cột khói đen trên đỉnh
      HK.fx.embers(NLTOP.x + HK.rnd(-120, 120), 220, NLTOP.z + HK.rnd(-80, 80), { n: 3, r0: 90, size: 140, up0: 0.25, up1: 0.6, life: 2600, color: 0x40304a, color2: 0x120a18, force: true }); }
    let boss = null; if (G.mobs) for (const m of G.mobs) if (m.alive && m.id === 'hvgiaochu') { boss = m; break; }
    const toast = t => { if (HK.hud && HK.hud.toast) HK.hud.toast(t); };
    if (!boss) { H4.phase = 0; H4.dive = null; if (H4.W.boss) rootClear(H4.W); if (H4.shield) { HK.R.scene.remove(H4.shield); H4.shield = null; } return; }
    const ph = boss.hp > boss.maxHp * 0.66 ? 1 : boss.hp > boss.maxHp * 0.33 ? 2 : 3;
    if (ph !== H4.phase && boss.aggro) { H4.phase = ph;
      const T = { 1: 'Giáo Chủ dùng yêu khí Ngư Tinh: coi chừng nó lặn xuống đất!', 2: 'Giáo Chủ dùng yêu khí Hồ Tinh: tìm kẻ có bóng dưới chân!', 3: 'Giáo Chủ dùng yêu khí Mộc Tinh: chặt rễ trước!' };
      toast(T[ph]); HK.fx.shock(boss.x, boss.z, { r: 700, color: [0, 0x9ad8ff, 0xffd0f0, 0xa8e070][ph], color2: 0x2a0a40, w: 0.08 }); if (HK.audio) HK.audio.play('gong'); H4.nd = 4000; }
    else if (!H4.phase) H4.phase = ph;
    // pha cá: lặn xuống đất, vòng báo dưới chân người chơi, trồi lên đánh
    if (ph === 1 && boss.aggro) {
      if (!H4.dive && (H4.nd -= dt) < 0) { H4.dive = { t: 0, x: h.x, z: h.z, hp: boss.hp }; if (boss.model && boss.model.root) boss.model.root.visible = false;
        HK.fx.embers(boss.x, 40, boss.z, { n: 30, r0: 160, size: 90, up0: 0.1, up1: 0.4, life: 1200, color: 0xcfe8ff, color2: 0x3070a0, force: true }); HK.fx.ring(h.x, h.z, { r: 280, dur: 1500, color: 0xcfe8ff, color2: 0x3070a0, grow: 0.12 }); }
      if (H4.dive) { const D = H4.dive; D.t += dt; boss.hp = Math.max(boss.hp, D.hp);
        if (D.t > 1500) { boss.x = D.x; boss.z = D.z; if (boss.model && boss.model.root) boss.model.root.visible = true; H4.dive = null; H4.nd = 8500 + Math.random() * 3000;
          if (HK.fx.pillar) HK.fx.pillar(D.x, D.z, { kind: 'water', r: 200, h: 900, dur: 1400, color: 0xcfe8ff, color2: 0x3070a0 }); HK.fx.shock(D.x, D.z, { r: 420, color: 0xcfe8ff, color2: 0x3070a0, w: 0.07 }); if (HK.audio) HK.audio.play('splash');
          if (hyp(h.x - D.x, h.z - D.z) < 300 && G.mobApi && G.mobApi.hurtHero) G.mobApi.hurtHero(boss, boss.atk * 2.4); } }
    } else if (H4.dive) { if (boss.model && boss.model.root) boss.model.root.visible = true; H4.dive = null; }
    // pha cây: rễ còn sống quanh thân thì không mất máu
    let up = false; if (ph === 3) up = rootWave(H4.W, boss, 'nldinhre', dt, 'Giáo Chủ'); else if (H4.W.boss) rootClear(H4.W);   // bản 356: rễ mọc theo đợt
    if (!H4.shield) { H4.shield = new THREE.Sprite(new THREE.SpriteMaterial({ map: HK.art.glow(), color: 0x9ad070, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); H4.shield.scale.set(1000, 1000, 1); HK.R.scene.add(H4.shield); }
    if (up) { if (boss._lock == null || boss.hp > boss._lock) boss._lock = boss.hp; boss.hp = Math.max(boss.hp, boss._lock); }
    else if (!H4.dive) boss._lock = null;
    H4.shield.position.set(boss.x, 320, boss.z); H4.shield.material.opacity = up ? 0.32 + 0.08 * Math.sin(HK.now * 0.005) : 0;
  }

  // ---- THƯỚC PHIM CHƯƠNG 12 (q204): Trăm trứng Hồng Bàng ----
  if (HK.CINE) HK.CINE.reg.q204 = () => {
    const G = HK.game, Wd = HK.world; if (!G || !G.hero || !Wd.dbg || !Wd.dbg.linhnam) return null;
    const T = NLTOP, fx = HK.fx, E = k => k * k * (3 - 2 * k), cl = (v, a, b) => Math.max(a, Math.min(b, v));
    const LP = { x: T.x + 200, z: T.z + 40 }, AP = { x: T.x - 200, z: T.z + 40 }, EGG = { x: T.x, z: T.z + 10 };
    const st = { dead: false, llq: null, ac: null, vh: null, kids: [], egg: null, glow: null, sun: null, acc: 0 };
    const npcs = ['lacquanln', 'auco', 'lacnhi'].map(id => G.npcs.find(n => n.id === id)).filter(Boolean);
    const KN = 10, KR = 300;
    const kidHome = i => { const a = -Math.PI / 2 + (i - (KN - 1) / 2) * 0.32; return { x: EGG.x + Math.cos(a) * KR * 1.2, z: EGG.z + 120 + Math.sin(a + Math.PI) * KR * 0.55 }; };
    const goSea = i => i % 2 === 0, SEA = { x: T.x + 3400, z: T.z + 900 }, MT = { x: T.x - 3000, z: T.z - 500 };
    const K0 = 28600, W0 = 37500, V0 = 46500;
    return {
      music: 'sutich', night: 0,
      start() {
        for (const n of npcs) if (n.model && n.model.root) n.model.root.visible = false;
        st.sv = { K: HK.cam.K, hv: G.hero.model && G.hero.model.root ? G.hero.model.root.visible : true, fn: HK.R.scene.fog.near, ff: HK.R.scene.fog.far };
        HK.cam.K = 1; if (G.hero.model && G.hero.model.root) G.hero.model.root.visible = false;   // máy quay phối cảnh thật: thấy trời, núi phía sau
        const L = (k, h, cb) => HK.GLB.actor(k, { glb: { h } }).then(a => { if (st.dead) { a.remove && a.remove(); return; } HK.R.scene.add(a.root); cb(a); }).catch(e => console.warn(e));
        L('glb/lacquan', 250, a => { st.llq = a; a.root.position.set(T.x + 1100, 0, T.z + 160); a.face(-Math.PI / 2); a.yaw = a.wantYaw; a.play('walk', true); });
        L('glb/auco', 238, a => { st.ac = a; a.root.position.set(AP.x, 0, AP.z); a.face(-Math.PI * 0.3); a.yaw = a.wantYaw; });
        L('glb/vuahung', 230, a => { st.vh = a; a.root.visible = false; a.root.position.set(EGG.x, 0, EGG.z + 60); a.face(0); a.yaw = a.wantYaw; });
        for (let i = 0; i < KN; i++) L(['glb/mucdong_a_n', 'glb/mucdong_nu', 'glb/mucdong_b'][i % 3], 112 + (i % 4) * 5, a => { a.root.visible = false; const p = kidHome(i); a.root.position.set(p.x, 0, p.z); a.face(Math.atan2(EGG.x - p.x, EGG.z - p.z)); a.yaw = a.wantYaw; st.kids[i] = a; });
        // bọc trăm trứng: chùm trứng trắng ngà trong quầng sáng
        const g = new THREE.Group(), em = new THREE.MeshLambertMaterial({ color: 0xf0dcb8, emissive: 0xffc070, emissiveIntensity: 0.2 });
        for (let i = 0; i < 36; i++) { const e = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), em); const a = Math.random() * TAU, r = Math.sqrt(Math.random()) * 58, y = 14 + Math.random() * 40;
          e.scale.set(10, 13, 10); e.position.set(Math.cos(a) * r, y - r * 0.25, Math.sin(a) * r); e.rotation.set(Math.random(), Math.random(), Math.random()); g.add(e); }
        const sack = new THREE.Mesh(new THREE.SphereGeometry(80, 24, 16), new THREE.MeshBasicMaterial({ color: 0xffe6b0, transparent: true, opacity: 0.22, depthWrite: false, blending: THREE.AdditiveBlending }));
        sack.scale.set(1, 0.72, 1); sack.position.y = 44; g.add(sack); g.position.set(EGG.x, 18, EGG.z); g.visible = false; HK.R.scene.add(g); st.egg = g; st.sack = sack; st.em = em;
        st.glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: HK.art.glow(), color: 0xffd890, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); st.glow.scale.set(900, 900, 1); st.glow.position.set(EGG.x, 90, EGG.z); HK.R.scene.add(st.glow);
        st.sun = new THREE.Sprite(new THREE.SpriteMaterial({ map: HK.art.glow(), color: 0xffc070, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); st.sun.scale.set(5200, 5200, 1); st.sun.position.set(T.x + 2600, 1500, T.z - 3200); HK.R.scene.add(st.sun);
      },
      tick(t, dt) {
        dusk(0.55 - 0.4 * E(cl(t / 30000, 0, 1)));   // rạng đông → nắng sớm
        HK.R.scene.fog.near = 3500; HK.R.scene.fog.far = 14000;
        st.sun.material.opacity = 0.35 + 0.25 * E(cl(t / 20000, 0, 1));
        const A = st.llq, B = st.ac;
        if (A) { // Lạc Long Quân bước lên đỉnh, rồi dẫn các con xuống biển
          if (t < 6500) { const k = E(cl(t / 6500, 0, 1)); A.root.position.set(T.x + 1100 - (1100 - (LP.x - T.x)) * k, 0, T.z + 160 - 120 * k); A.update(dt, true); if (t > 6300) A.play('idle', true); }
          else if (t < W0) { A.face(-Math.PI / 2); A.update(dt, false); }
          else { const k = E(cl((t - W0) / 9000, 0, 1)); A.root.position.set(LP.x + (SEA.x - LP.x) * k * 0.45, 0, LP.z + (SEA.z - LP.z) * k * 0.45); A.face(Math.atan2(SEA.x - LP.x, SEA.z - LP.z)); A.update(dt, k < 1); } }
        if (B) { if (t < W0) { B.face(t < 7000 ? -Math.PI * 0.3 : Math.PI / 2); B.update(dt, false); }
          else { const k = E(cl((t - W0) / 9000, 0, 1)); B.root.position.set(AP.x + (MT.x - AP.x) * k * 0.45, 0, AP.z + (MT.z - AP.z) * k * 0.45); B.face(Math.atan2(MT.x - AP.x, MT.z - AP.z)); B.update(dt, k < 1); } }
        // bọc trứng sáng dần rồi nở
        const eg = t > 21000 && t < K0 + 600; st.egg.visible = eg; const gl = E(cl((t - 21000) / 6000, 0, 1));
        st.em.emissiveIntensity = 0.2 + 0.55 * gl; st.sack.material.opacity = 0.06 + 0.12 * gl; st.egg.rotation.y = t * 0.0002; st.egg.position.y = 18 + 6 * Math.sin(t * 0.003);
        st.glow.material.opacity = (t > 21000 ? 0.5 * gl : 0) * (1 - E(cl((t - K0 - 800) / 3000, 0, 1)));
        if (eg && (st.acc += dt) > 140) { st.acc = 0; fx.embers(EGG.x + HK.rnd(-70, 70), 60, EGG.z + HK.rnd(-50, 50), { n: 2, r0: 40, size: 30, up0: 0.1, up1: 0.35, life: 1300, color: 0xfff0c0, color2: 0xd08a20, force: true }); }
        // trăm con: hiện quanh bọc, rồi chia hai ngả
        st.kids.forEach((a, i) => { if (!a) return; a.root.visible = t > K0 && t < 56000; const p = kidHome(i);
          if (t < W0) { a.root.position.set(p.x, 0, p.z); a.update(dt, false); }
          else { const tg = goSea(i) ? SEA : MT, k = E(cl((t - W0 - (i >> 1) * 250) / 9000, 0, 1)); a.root.position.set(p.x + (tg.x - p.x) * k * 0.5, 0, p.z + (tg.z - p.z) * k * 0.5); a.face(Math.atan2(tg.x - p.x, tg.z - p.z)); a.update(dt, k > 0 && k < 1); } });
        if (st.vh) { st.vh.root.visible = t > V0; st.vh.update(dt, false); }
      },
      shots: [
        { d: 7000, from: { x: T.x + 400, z: T.z + 100, y: 260, dist: 2600, pitch: 0.2, yaw: -0.12 }, to: { x: T.x + 200, z: T.z + 40, y: 200, dist: 1900, pitch: 0.15, yaw: 0.04 } },
        { d: 6500, from: { x: AP.x, z: AP.z, y: 70, dist: 600, pitch: 0.07, yaw: 0.3 }, to: { x: AP.x, z: AP.z, y: 85, dist: 500, pitch: 0.05, yaw: 0.12 } },
        { d: 7500, from: { x: T.x, z: T.z + 40, y: 60, dist: 980, pitch: 0.08, yaw: 0.08 }, to: { x: T.x, z: T.z + 40, y: 60, dist: 860, pitch: 0.07, yaw: -0.08 } },
        { d: 7600, from: { x: EGG.x, z: EGG.z, y: 30, dist: 760, pitch: 0.12, yaw: 0 }, to: { x: EGG.x, z: EGG.z, y: 25, dist: 560, pitch: 0.1, yaw: 0.14 } },
        { d: 9000, from: { x: EGG.x, z: EGG.z + 80, y: 30, dist: 700, pitch: 0.14, yaw: 0.14 }, to: { x: EGG.x, z: EGG.z + 80, y: 40, dist: 1250, pitch: 0.2, yaw: -0.08 } },
        { d: 9000, from: { x: T.x, z: T.z + 200, y: 100, dist: 2300, pitch: 0.36, yaw: 0 }, to: { x: T.x + 200, z: T.z + 300, y: 100, dist: 3400, pitch: 0.46, yaw: 0.06 } },
        { d: 9500, from: { x: EGG.x, z: EGG.z + 60, y: 70, dist: 760, pitch: 0.03, yaw: -0.15 }, to: { x: EGG.x, z: EGG.z + 60, y: 90, dist: 600, pitch: 0.02, yaw: 0.1 } },
        { d: 5000, from: { x: T.x, z: T.z, y: 200, dist: 2400, pitch: 0.16, yaw: 0.1 }, to: { x: T.x, z: T.z, y: 360, dist: 3600, pitch: 0.12, yaw: 0.2 } }
      ],
      caps: [
        { at: 700, d: 5800, t: 'Núi Nghĩa Lĩnh', s: 'Mây đen tan. Nắng sớm trải trên đỉnh núi.' },
        { at: 7300, d: 5800, t: 'Âu Cơ', s: 'Người con gái dòng Thần Nông, ngắm núi rừng phương Nam.' },
        { at: 14300, d: 6400, t: 'Rồng gặp Tiên', s: 'Lạc Long Quân gặp Âu Cơ, hai người nên duyên vợ chồng.' },
        { at: 21600, d: 6400, s: 'Âu Cơ sinh ra một bọc trăm trứng.' },
        { at: 29400, d: 7400, s: 'Trăm trứng nở ra trăm người con, khôi ngô khỏe mạnh.' },
        { at: 38000, d: 4200, t: 'Lạc Long Quân', s: '"Ta giống Rồng, nàng giống Tiên, khó ở cùng nhau lâu dài."' },
        { at: 42400, d: 4000, s: 'Năm mươi con theo cha xuống biển, năm mươi con theo mẹ lên núi.' },
        { at: 47200, d: 8400, t: 'Hùng Vương', s: 'Người con trưởng ở lại làm vua, đặt tên nước là Văn Lang.' },
        { at: 56300, d: 4400, t: 'Đồng bào', s: 'Người Việt gọi nhau là đồng bào: cùng một bọc mà ra.' }
      ],
      ev: [
        { at: 15200, fn: () => { if (st.llq) st.llq.play('bow', false); if (st.ac) st.ac.play('bow', false); for (let i = 0; i < 6; i++) HK.later(() => fx.embers(T.x + HK.rnd(-300, 300), 260, T.z + HK.rnd(-100, 120), { n: 6, r0: 90, size: 36, up0: -0.05, up1: 0.12, life: 2600, color: 0xffd0e0, color2: 0xe080a0, force: true }), i * 500); } },
        { at: 21000, fn: () => { if (st.ac) st.ac.play('raise', false); if (HK.audio) HK.audio.play('chime'); } },
        { at: K0 - 400, fn: () => { fx.flash && fx.flash(EGG.x, 120, EGG.z, { size: 1400, dur: 900 }); fx.shock(EGG.x, EGG.z, { r: 700, color: 0xfff0c0, color2: 0xd08a20, w: 0.06 }); if (HK.audio) HK.audio.play('gong'); } },
        { at: K0 + 800, fn: () => { st.kids.forEach((a, i) => a && HK.later(() => a.play(i % 3 ? 'idle' : 'wave', false), i * 120)); } },
        { at: W0 - 600, fn: () => { if (st.llq) st.llq.play('raise', false); if (st.ac) st.ac.play('wave', false); } },
        { at: V0, fn: () => { fx.embers(EGG.x, 120, EGG.z + 60, { n: 40, r0: 160, size: 60, up0: 0.1, up1: 0.4, life: 1800, color: 0xfff0c0, color2: 0xd08a20, force: true }); if (HK.audio) HK.audio.play('gong'); } },
        { at: V0 + 2400, fn: () => { if (st.vh) st.vh.play(st.vh.has && st.vh.has('raise') ? 'raise' : 'idle', false); } }
      ],
      end() { st.dead = true; for (const a of [st.llq, st.ac, st.vh, ...st.kids]) if (a && a.remove) a.remove();
        for (const o of [st.egg, st.glow, st.sun]) if (o) { HK.R.scene.remove(o); o.traverse && o.traverse(c => { if (c.geometry) c.geometry.dispose(); }); }
        for (const n of npcs) if (n.model && n.model.root) n.model.root.visible = true;
        if (st.sv) { HK.cam.K = st.sv.K; if (G.hero.model && G.hero.model.root) G.hero.model.root.visible = st.sv.hv; HK.R.scene.fog.near = st.sv.fn; HK.R.scene.fog.far = st.sv.ff; } }
    };
  };
  if (HK.CINE) HK.CINE.NAME = Object.assign(HK.CINE.NAME || {}, { q204: 'Trăm trứng Hồng Bàng' });
  if (HK.SUVIET && HK.SUVIET.add) HK.SUVIET.add([
    { id: 'ln_conrong', ch: 13, q: 'q204', img: 'san_trong', title: 'Con Rồng cháu Tiên', era: 'Huyền sử',
      story: ['Lạc Long Quân giống Rồng lấy Âu Cơ giống Tiên, sinh ra một bọc trăm trứng, nở thành trăm người con.',
        'Năm mươi con theo cha xuống biển, năm mươi con theo mẹ lên núi, chia nhau trị các miền.',
        'Người con trưởng làm vua, xưng là Hùng Vương, đặt tên nước là Văn Lang, đóng đô ở Phong Châu.'],
      fact: 'Từ "đồng bào" nghĩa là cùng một bọc, gợi tích trăm trứng của người Việt.', place: 'Đền Hùng, Phú Thọ.' }
  ]);
  { const BANK = [
      ['ln_conrong', 1, 'Theo truyền thuyết, Âu Cơ sinh ra gì?', 'Một bọc trăm trứng', 'Hai người con', 'Mười quả bầu', 'Một con rồng'],
      ['ln_conrong', 2, 'Bao nhiêu người con theo cha xuống biển?', 'Năm mươi', 'Một trăm', 'Mười', 'Ba mươi'],
      ['ln_conrong', 3, 'Người con trưởng của Lạc Long Quân lên ngôi, xưng là gì?', 'Hùng Vương', 'An Dương Vương', 'Lạc Hầu', 'Đế Minh'],
      ['ln_conrong', 4, 'Từ "đồng bào" gợi nhắc tích nào?', 'Cùng một bọc trăm trứng', 'Cùng uống một dòng sông', 'Cùng một làng', 'Cùng một họ']
    ];
    const add = () => { try { if (HK.THI && Array.isArray(HK.THI.bank) && !HK.THI.bank.some(r => r[0] === 'ln_conrong')) HK.THI.bank.push(...BANK); } catch (e) { console.warn('linhnam: đề Hồi kết', e); } };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', add); else setTimeout(add, 0); }
  // ---- MỖI CHƯƠNG MỘT THƯỚC PHIM (chủ dự án, 08/11/2026): chỉ chiếu đoạn cao trào nhất của mỗi chương ----
  //  Chương 1–9 vốn đã một phim; Chương 10 Hội An giữ Chùa Cầu dựng xong + Đêm hội hoa đăng (chủ dự án chọn giữ thêm); Chương 11 Đồ Bàn giữ Bão Thị Nại; Chương 12 giữ Trăm trứng Hồng Bàng (q204). Thẻ GM chỉ còn liệt kê các phim này.
  if (HK.CINE && HK.CINE.forQuest && !HK.CINE.KEEP) {
    const C = HK.CINE; C.KEEP = new Set(['q6', 'q14', 'q23', 'q37', 'q50', 'q65', 'q78', 'q84', 'q105', 'q126', 'q137', 'q163', 'q204']);
    const f0 = C.forQuest; C.forQuest = function (q) { return q && C.KEEP.has(q.id) ? f0.call(this, q) : null; };
    if (C.list) { const l0 = C.list; C.list = function () { return l0.call(this).filter(x => C.KEEP.has(x.id)); }; }
  }
  // ---- theo dõi Cõi Lĩnh Nam: Lạc Nhi / Lạc Long Quân đổi chỗ theo việc, tải trước mẫu cho thước phim ----
  let PRE2 = {};
  setInterval(() => {
    try {
      const G = HK.game; if (!G || !G.started || !G.dbg) return; const S = G.dbg.save(); if (!S || S.map !== 'linhnam' || !S.q) return;
      const q = HK.QUESTS[S.q.i], dlg = HK.hud && HK.hud.dlgOpen, cine = HK.CINE && HK.CINE.on, Wd = HK.world;
      const ln = G.npcs.find(n => n.id === 'lacnhi'), p = lnSpot(); if (ln && !dlg && !cine && hyp(ln.x - p.x, ln.z - p.z) > 60) { ln.x = p.x; ln.z = p.z; }
      const lq = G.npcs.find(n => n.id === 'lacquanln');
      if (lq) { const show = S.q.i > qIdx('q168') || cine; if (lq.model) lq.model.root.visible = show; if (lq.lb) lq.lb.style.display = show ? '' : 'none'; const pq = llqSpot(); if (!dlg && !cine && hyp(lq.x - pq.x, lq.z - pq.z) > 60) { lq.x = pq.x; lq.z = pq.z; } }
      if (q && HK.GLB && HK.GLB.load) for (const [id, k] of [['q168', 'glb/lacquan'], ['q174', 'glb/ngutinh'], ['q182', 'glb/hotinh'], ['q184', 'glb/holy'], ['q186', 'glb/holy'], ['q189', 'glb/moctinh'], ['q196', 'glb/moctinh'], ['q203', 'glb/auco'], ['q204', 'glb/vuahung'], ['q204', 'glb/mucdong_a_n'], ['q204', 'glb/mucdong_nu'], ['q204', 'glb/mucdong_b'], ['q184', 'glb/mucdong_a_n'], ['q184', 'glb/mucdong_nu'], ['q184', 'glb/mucdong_b']]) if (q.id === id && !PRE2[k]) { PRE2[k] = 1; HK.GLB.load(k).catch(() => {}); }
      // việc phim cũ làm lúc kết thúc, nay tự làm khi xong nhiệm vụ (phim q174 đã bỏ; phim q186 bị tắt / bỏ qua)
      if (qIdx('q174') >= 0 && S.q.i > qIdx('q174') && !cine && !Wd._ntRock && MAPST && !MAPST.rock0 && HK.SP.man.hl_nui3) { Wd._ntRock = sprMesh('hl_nui3', NTSPOT.x, NTSPOT.z, 1.6, true); if (Wd._ntRock) Wd._ntRock.set(0); }
      if (qIdx('q186') >= 0 && S.q.i > qIdx('q186') && !cine && !LAKE) { lakeFlood(); const h = G.hero; if (h && inWater(h.x, h.z, 60)) { h.x = GOCAO.x + 200; h.z = GOCAO.z + 1650; } }
      const au = G.npcs.find(n => n.id === 'auco'); if (au && !cine) { const sh = qIdx('q204') >= 0 && S.q.i >= qIdx('q204'); if (au.model && au.model.root) au.model.root.visible = sh; if (au.lb) au.lb.style.display = sh ? '' : 'none'; }
      const cs = G.npcs.find(n => n.id === 'cohaisen'); if (cs && S.q.i > qIdx('q182') && qIdx('q182') >= 0 && !cine) { if (cs.model) cs.model.root.visible = false; if (cs.lb) cs.lb.style.display = 'none'; }
    } catch (e) { console.warn('linhnam: Hồi 1', e); }
  }, 700);
  // ======================= CẢNH NHIỆM VỤ CHƯƠNG 12 (bản 342, chủ dự án 12/11/2026) =======================
  // Nhiệm vụ có hành động / tình huống thì phải THẤY được việc đó ngay trên bản đồ (không dùng thước phim — quy tắc một phim mỗi chương):
  // lửa cháy sau khi châm, lồng tre có trẻ con và trẻ chạy ra khi phá lồng, chó săn chạy theo, dấu chân, khúc gỗ chất dần, sắt nung đỏ trên đe…
  // Mọi trạng thái suy ra từ tiến trình nhiệm vụ (S.q.i, S.q.st, S.q.c) nên tải lại trang vẫn đúng cảnh. Tắt: localStorage 'hk.canhNV' = '0'.
  const SC = { off: false, built: false, t: 0, i0: null, c0: 0, fires: {}, parts: [], cages: [], kids: [], kidL: 0, dog: null, dogL: 0, tint: new Map(), ngu: null, smk: 0 };
  try { SC.off = localStorage.getItem('hk.canhNV') === '0'; } catch (e) { }
  const scY = (x, z) => HK.world.height(x, z);
  const scS = () => { const G = HK.game, s = G && G.dbg ? G.dbg.save() : null; return s && s.q ? s : null; };
  const scAt = (s, id) => s.q.i === qIdx(id), scPast = (s, id) => qIdx(id) >= 0 && s.q.i > qIdx(id);
  const scRep = (s, id) => scPast(s, id) ? 99 : scAt(s, id) && s.q.st !== 'new' ? (s.q.c | 0) : 0;   // số lần đã làm của nhiệm vụ hành động (xong hẳn = 99)
  // màu vật khối: mã màu là màu muốn thấy trên màn hình; đổi sang tuyến tính và hạ 0,6 vì đèn bản đồ (trời + nắng) cộng lại gần gấp đôi — để nguyên mã màu thì vật trắng bệch
  const scLam = (c, e) => new THREE.MeshLambertMaterial({ color: new THREE.Color(c).convertSRGBToLinear().multiplyScalar(0.6), emissive: e || 0x000000 });
  const scGlow = (c, s, a) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: HK.art.glow(), color: c, transparent: true, opacity: a == null ? 0.8 : a, blending: THREE.AdditiveBlending, depthWrite: false })); sp.scale.set(s, s, 1); sp.renderOrder = 6; return sp; };
  const scM = (x, y, z, rx, rz) => new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx || 0, 0, rz || 0)).setPosition(x, y, z);
  const scCyl = (r, h, x, y, z, rx, rz) => [new THREE.CylinderGeometry(r, r, h, 6), scM(x, y, z, rx, rz)];
  function scMerge(parts, mat) {   // gộp nhiều khối thành một lưới (một lần vẽ)
    let n = 0; const L = parts.map(([g, m]) => { const q = g.index ? g.toNonIndexed() : g; q.applyMatrix4(m); n += q.attributes.position.count; if (q !== g) g.dispose(); return q; });
    const P = new Float32Array(n * 3), N = new Float32Array(n * 3); let o = 0; for (const q of L) { P.set(q.attributes.position.array, o); N.set(q.attributes.normal.array, o); o += q.attributes.position.count * 3; q.dispose(); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(P, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(N, 3));
    const me = new THREE.Mesh(geo, mat); me.frustumCulled = false; return me;
  }
  const scAdd = (o, x, z, y) => { o.position.set(x, scY(x, z) + (y || 0), z); HK.R.scene.add(o); return o; };
  const scNear = (h, x, z, r) => Math.abs(h.x - x) < r && Math.abs(h.z - z) < r;
  const SCLO = { x: LOREN.x - 106, z: LOREN.z + 30, y: 110 };   // hộc than của ảnh lò rèn (nt_loren)
  // ---- lửa cháy lâu dài: quầng sáng + ngọn lửa (HK.fx.ghostFire nối nhau) + tàn lửa + khói; chỉ chạy khi người chơi ở gần ----
  function scFire(key, x, z, o) {
    let F = SC.fires[key];
    if (!F) { F = SC.fires[key] = { x, z, y: 0, lv: 0, to: 0, s: 1, t: 0, ts: 0, ph: Math.random() * 9, c1: 0xffb850, c2: 0xd03a10, g: new THREE.Group() };
      F.core = scGlow(0xffc060, 200, 0.7); F.halo = scGlow(0xff7a20, 520, 0.24); F.g.add(F.core, F.halo); F.g.visible = false; HK.R.scene.add(F.g); }
    Object.assign(F, o || {}); F.g.position.set(x, scY(x, z) + F.y, z); return F;
  }
  function scFireTick(F, dt, h) {
    F.lv += (F.to - F.lv) * Math.min(1, dt / 450);
    const near = F.lv > 0.03 && scNear(h, F.x, F.z, 2600); F.g.visible = near; if (!near) return;
    const k = F.lv * F.s, fl = 0.86 + 0.1 * Math.sin(HK.now * 0.019 + F.ph) + 0.06 * Math.sin(HK.now * 0.043 + F.ph * 2), y0 = scY(F.x, F.z) + F.y;
    F.core.material.color.setHex(F.c1); F.halo.material.color.setHex(F.c2);
    F.core.scale.setScalar(230 * k * fl); F.core.position.y = 60 * k; F.halo.scale.setScalar(640 * k * fl); F.halo.position.y = 80 * k;
    if ((F.t -= dt) < 0) { F.t = (380 + 160 * Math.random()) * (F.s < 0.5 ? 1.5 : 1) * (HK.R.GFX && HK.R.GFX.lv === 'thap' ? 1.6 : 1);   // đuốc nhỏ và máy yếu: thưa ngọn lửa hơn
      HK.fx.ghostFire(F.x + HK.rnd(-16, 16) * k, F.z + 3, { y: y0 + 4, h: (150 + 120 * Math.random()) * k, w: (95 + 40 * Math.random()) * k, dur: 1250, growT: 240, color: F.c1, color2: F.c2, add: true, force: true, emb: 520 }); }
    if ((F.ts -= dt) < 0) { F.ts = 800 + 500 * Math.random(); HK.fx.embers(F.x + HK.rnd(-10, 10), y0 + 190 * k, F.z, { n: 1, r0: 12, size: 60 + 50 * k, up0: 0.06, up1: 0.13, life: 2600, color: 0xa39c90, color2: 0x3a3632, force: true }); }
  }
  // ---- lồng tre: khung cột + nan + nắp; phá rồi thì mất nan trước và nắp, nan gãy nằm dưới đất ----
  function scCage() {
    const W = 150, Hh = 150, w2 = W / 2, mat = scLam(0xb89a56), rest = [], front = [], lying = [];
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) rest.push(scCyl(7, Hh + 16, sx * w2, Hh / 2, sz * w2));
    for (let i = 1; i < 6; i++) { const t = -w2 + i * W / 6; rest.push(scCyl(3.6, Hh, t, Hh / 2, -w2), scCyl(3.6, Hh, -w2, Hh / 2, t), scCyl(3.6, Hh, w2, Hh / 2, t)); front.push(scCyl(3.6, Hh, t, Hh / 2, w2)); }
    for (const y of [9, Hh]) { rest.push(scCyl(5, W + 10, 0, y, -w2, 0, Math.PI / 2), scCyl(5, W + 10, -w2, y, 0, Math.PI / 2), scCyl(5, W + 10, w2, y, 0, Math.PI / 2)); (y > 20 ? front : rest).push(scCyl(5, W + 10, 0, y, w2, 0, Math.PI / 2)); }
    for (let i = 0; i < 6; i++) front.push(scCyl(3.6, W + 6, -w2 + (i + 0.5) * W / 6, Hh + 5, 0, Math.PI / 2));
    const R = HK.seeded(77); for (let i = 0; i < 7; i++) lying.push(scCyl(3.6, 120 + R() * 40, -110 + R() * 220, 5, w2 + 30 + R() * 110, Math.PI / 2, R() * 3));
    const g = new THREE.Group(), a = scMerge(rest, mat), b = scMerge(front, mat), c = scMerge(lying, mat); c.visible = false; g.add(a, b, c);
    return { g, front: b, lying: c, broken: false };
  }
  function scCageBreak(C, fxOn) {
    if (C.broken) return; C.broken = true; C.front.visible = false; C.lying.visible = true;
    if (!fxOn) return; const x = C.x, z = C.z + 75;
    HK.fx.debris(x, z, { rock: { color: 0xc8a868, color2: 0x6a5230, n: 18 }, color: 0xffe8b0, color2: 0xb08040 }); HK.fx.dust(x, z + 40, { n: 16 });
    if (HK.audio) HK.audio.play('chop');
  }
  const SC_KID = [   // [mẫu, lệch x, lệch z, chiều cao] cho từng lồng
    [['glb/mucdong_a_n', -30, -14, 124], ['glb/mucdong_nu', 32, 18, 118]],
    [['glb/mucdong_b', -30, -14, 126], ['glb/mucdong_a_n', 32, 18, 120]],
    [['glb/mucdong_nu', -30, -14, 116], ['glb/mucdong_b', 32, 18, 122]]];   // bản 363: ba trẻ mục đồng chủ dự án gửi (mẫu tĩnh, không vẫy tay)
  function scKids(h) {   // trẻ con trong các lồng còn nguyên (tải mẫu khi người chơi tới gần)
    if (SC.kidL || !HK.GLB || !HK.GLB.actor) return; SC.kidL = 1;
    SC.cages.forEach((C, j) => { if (C.broken) return;
      // bản 352 (chủ dự án 13/11/2026): trong lồng phải là TRẺ CON thật — trước đây dùng mẫu người lớn (học trò, cô gái nón lá) thu nhỏ nên trông như người lớn tí hon.
      // bản 355 dùng bộ Lạc Nhi đổi màu; bản 363 thay bằng ba mẫu trẻ mục đồng chủ dự án gửi.
      SC_KID[j].forEach(([key, dx, dz, hh], i) => HK.GLB.actor(key, { glb: { h: hh } }).then(a => {
        if (!SC.cages.length) return; const k = { a, x: C.x + dx, z: C.z + dz, cage: C, run: null, th: 0.5 * (i ? -1 : 1), wv: i === (j & 1), wt: 0 };
        a.root.position.set(k.x, scY(k.x, k.z), k.z); a.face(k.th); a.yaw = a.wantYaw; HK.R.scene.add(a.root); a.play('idle', true); SC.kids.push(k);
      }).catch(e => console.warn('cảnh nhiệm vụ: trẻ con', e))); });
  }
  function scKidsTick(dt, h) {
    for (let i = SC.kids.length - 1; i >= 0; i--) { const k = SC.kids[i], a = k.a;
      if (!k.run) { if (k.cage.broken) { k.run = { t: -260 * (i % 2) - 200, th: Math.atan2(0.5 + 0.3 * Math.sin(i * 2.1), 0.86), sp: 0.34 + 0.05 * (i % 3), said: false }; } else { if (k.wv && a.has && a.has('wave') && scNear(h, k.x, k.z, 620) && (k.wt -= dt) < 0) { k.wt = 5200 + 900 * (i % 3); a.play('wave', false); }   // thấy người tới thì vẫy gọi
        a.update(dt, !scNear(h, k.x, k.z, 2400)); continue; } }
      const r = k.run; r.t += dt;
      if (r.t > 0) {
        if (!r.said) { r.said = true; a.play('run', true); a.walkSp = r.sp; if (HK.hud && HK.hud.float && i % 2 === 0) HK.hud.float(k.x, scY(k.x, k.z) + 150, k.z, 'Cảm ơn người!', '#ffe9a8'); }
        let th = r.t < 450 ? 0 : r.th, nx = k.x + Math.sin(th) * r.sp * dt, nz = k.z + Math.cos(th) * r.sp * dt;
        if (r.t >= 450 && inWater(nx, nz, 50)) { r.th += 0.5; th = r.th; nx = k.x + Math.sin(th) * r.sp * dt; nz = k.z + Math.cos(th) * r.sp * dt; }   // gặp nước thì rẽ
        k.x = nx; k.z = nz; a.face(th);
      }
      a.root.position.set(k.x, scY(k.x, k.z), k.z); a.update(dt, false);
      if (r.t > 5200) { const s = Math.max(0, 1 - (r.t - 5200) / 400); a.root.scale.setScalar(s); if (s <= 0) { a.remove(); SC.kids.splice(i, 1); } }
    }
  }
  // ---- chó săn của làng (q183): chạy theo người chơi, tới vết cáo thì đánh hơi, xong việc thì sủa rồi lao về phía Gò Cáo ----
  function scDogTick(dt, s, h) {
    const want = scAt(s, 'q183') && s.q.st === 'go';
    if (want && !SC.dog && !SC.dogL && HK.VL && HK.VL.loadModel) { SC.dogL = 1;
      HK.VL.loadModel('mob/chohoang@d8b078').then(d => { if (!d) { SC.dogL = 2; return; } const a = new HK.VL.Actor(d, { scale: HK.VL.S * 56 / 60 }), G = HK.game.hero;
        SC.dog = { a, x: G.x - 130, z: G.z + 70, st: 'theo', t: 0, mv: false }; HK.R.scene.add(a.root); a.play('idle', true); SC.dogL = 0; }).catch(() => { SC.dogL = 2; }); }
    const D = SC.dog; if (!D) return; let tx, tz, sp = 0.44;
    if (D.st === 've') { D.t += dt; tx = GOF.x; tz = GOF.z; sp = 0.62; if (D.t > 3800) { D.a.remove(); SC.dog = null; return; } }
    else if (!want) { D.st = 've'; D.t = 0; if (HK.hud && HK.hud.float) HK.hud.float(D.x, scY(D.x, D.z) + 120, D.z, 'Gâu! Gâu!', '#ffe9a8'); return; }
    else { const o = HK.ACT && HK.ACT.chan ? G_obj('dauvetcao') : null; if (o) { tx = o.x + 46; tz = o.z - 16; } else { tx = h.x - Math.sin(h.theta || 0) * 130 + 50; tz = h.z - Math.cos(h.theta || 0) * 130 + 30; } }
    const dx = tx - D.x, dz = tz - D.z, d = hyp(dx, dz);
    if (d > 1800 && D.st !== 've') { D.x = tx; D.z = tz; }
    else if (d > (D.mv ? 36 : 120)) { const st = Math.min(d, sp * (d > 520 ? 1.6 : 1) * dt); D.x += dx / d * st; D.z += dz / d * st; D.mv = true; D.a.face(Math.atan2(dx, dz)); D.a.play('run', true); }
    else if (D.mv) { D.mv = false; D.a.play('idle', true); }
    D.a.root.position.set(D.x, scY(D.x, D.z), D.z); D.a.update(dt, false);
  }
  const G_obj = id => { const G = HK.game; return G && G.npcs ? G.npcs.find(n => n.id === id) : null; };
  // ---- dấu chân / vết kéo trên mặt đất ----
  let SCPAW = null, SCFUR = null;
  const scPawTex = () => SCPAW || (SCPAW = cvTex(64, 64, (g) => { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(32, 42, 15, 12, 0, 0, TAU); g.fill(); for (const [x, y] of [[14, 24], [26, 15], [39, 15], [50, 24]]) { g.beginPath(); g.ellipse(x, y, 6, 8, 0, 0, TAU); g.fill(); } }));
  const scFurTex = () => SCFUR || (SCFUR = cvTex(256, 64, (g, w, h) => { for (let i = 0; i < 5; i++) { const y = 12 + i * 10 + Math.sin(i * 3) * 3, q = g.createLinearGradient(0, 0, w, 0); q.addColorStop(0, 'rgba(255,255,255,0)'); q.addColorStop(0.15, 'rgba(255,255,255,.9)'); q.addColorStop(0.85, 'rgba(255,255,255,.9)'); q.addColorStop(1, 'rgba(255,255,255,0)');
    g.strokeStyle = q; g.lineWidth = 3 + (i % 2) * 3; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * 0.3, y + 6, w * 0.6, y - 6, w, y + 2); g.stroke(); } }));
  function scDecal(tex, x, z, w, d, rot, col, a) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: tex, color: col, transparent: true, opacity: a, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 }));
    m.rotation.x = -Math.PI / 2; m.rotation.z = rot; m.renderOrder = 2; return scAdd(m, x, z, 2.5);
  }
  function scTrail(x0, z0, tx, tz, n, step) {   // hàng dấu chân so le đi từ (x0, z0) về phía (tx, tz)
    const th = Math.atan2(tx - x0, tz - z0), sx = Math.sin(th), sz = Math.cos(th);
    for (let i = 0; i < n; i++) { const o = (i % 2 ? 1 : -1) * 20, x = x0 + sx * step * i + sz * o, z = z0 + sz * step * i - sx * o; if (inWater(x, z, 10)) continue; scDecal(scPawTex(), x, z, 44, 44, th + Math.PI, 0x241408, 0.62); }
  }
  // ---- dựng một lần khi vào bản đồ ----
  function scBuild() {
    SC.built = true;
    // Hồi 1: nén hương trên đá thờ, đống gỗ chặt được, bếp lò rèn, đe + khối sắt, gương đồng
    SC.inc = []; for (let i = 0; i < 3; i++) { const g = new THREE.Group(), st = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 56, 4), scLam(0x8a3a2a)); st.position.y = 28; const tip = scGlow(0xff8a40, 22, 0.9); tip.position.y = 58; g.add(st, tip); g.visible = false; SC.inc.push(scAdd(g, ALTAR.x - 26 + i * 26, ALTAR.z + 236, 0)); }
    SC.logs = []; { const mat = scLam(0x7a4e2a), end = scLam(0xd8b070);
      // khúc gỗ nằm ngang, xếp cạnh nhau theo chiều sâu
      for (const [dz, y] of [[-56, 26], [0, 26], [56, 26], [-28, 72], [28, 72]]) { const g = new THREE.Group(), b = new THREE.Mesh(new THREE.CylinderGeometry(26, 26, 200, 9), mat); b.rotation.z = Math.PI / 2;
        for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.CircleGeometry(23, 9), end); e.position.x = s * 100.5; e.rotation.y = s * Math.PI / 2; g.add(e); } g.add(b); g.visible = false; SC.logs.push(scAdd(g, WOOD.x - 190 + (y > 50 ? 14 : 0), WOOD.z + 250 + dz, y)); } }
    // bản 363: đe rèn là mẫu chủ dự án gửi (glb/deren); khối sắt nung đỏ đặt trên mặt đe
    { const g = new THREE.Group(), ir = new THREE.Mesh(new THREE.BoxGeometry(34, 12, 18), new THREE.MeshBasicMaterial({ color: 0xff5a20 })), gl = scGlow(0xff6a20, 170, 0.6);
      ir.position.y = 76; gl.position.y = 80; g.add(ir, gl);
      HK.GLB.actor('glb/deren', { glb: { h: 70 } }).then(a => { a.face(0.4); a.yaw = a.wantYaw; a.update && a.update(0); g.add(a.root); }).catch(e => console.warn(e)); SC.iron = scAdd(g, LOREN.x + 560, LOREN.z + 410, 0); SC.ironM = ir.material; SC.ironG = gl; g.visible = false; }
    { const g = new THREE.Group(), leg = new THREE.Mesh(new THREE.CylinderGeometry(4, 6, 60, 5), scLam(0x5a4028)), di = new THREE.Mesh(new THREE.CylinderGeometry(34, 34, 5, 20), scLam(0xb8873a, 0x201404)), gl = scGlow(0xfff0c0, 10, 0.9);
      leg.position.y = 30; di.rotation.x = Math.PI / 2 - 0.5; di.position.y = 78; gl.position.set(0, 80, 6); g.add(leg, di, gl); SC.mir = scAdd(g, LOREN.x + 250, LOREN.z + 380, 0); SC.mirM = di.material; SC.mirG = gl; g.visible = false; }
    // Hồi 2: dấu chân cáo (q177), vết cáo (q183), ba lồng tre nhốt trẻ con (q185)
    scTrail(DAUCHAN.x - 60, DAUCHAN.z + 30, LANGLAC.x, LANGLAC.z, 9, 62); scTrail(DAUVET.x - 40, DAUVET.z + 30, GOCAO.x, GOCAO.z + 500, 9, 62);
    if (!LAKE) for (const [dx, dz] of [[-215, 10], [0, -40], [215, 10]]) { const C = scCage(); C.x = LONGTRE.x + dx; C.z = LONGTRE.z + dz; scAdd(C.g, C.x, C.z, 0); SC.cages.push(C); }
    // Hồi 3: vết rễ kéo (q189), ba cây đuốc nhựa thông quanh lán (q191)
    { const th = Math.atan2(RUNGCD.x - VETRE.x, RUNGCD.z - VETRE.z); for (let i = 0; i < 3; i++) scDecal(scFurTex(), VETRE.x + Math.sin(th) * (i * 250 - 120) + (i % 2 ? 26 : -18), VETRE.z + Math.cos(th) * (i * 250 - 120), 300, 96, th - Math.PI / 2, 0x1e1208, 0.7); }
    SC.torch = []; for (const [dx, dz] of [[560, 700], [1040, 640], [820, 780]]) { const g = new THREE.Group(), p = new THREE.Mesh(new THREE.CylinderGeometry(5, 6, 160, 5), scLam(0x5a4028)), hd = new THREE.Mesh(new THREE.CylinderGeometry(11, 8, 36, 6), scLam(0x2a1c10)); p.position.y = 80; hd.position.y = 168; g.add(p, hd); g.visible = false; SC.torch.push({ g: scAdd(g, CAMP.x + dx, CAMP.z + dz, 0), x: CAMP.x + dx, z: CAMP.z + dz }); }
  }
  // ---- đồng bộ cảnh theo tiến trình nhiệm vụ (0,3 giây một lần) ----
  function scSync(s, h) {
    const G = HK.game;
    // Cây Già Tinh: nhuộm sẫm để khác Cây Non Thành Tinh (cùng một mẫu)
    if (G.mobs) for (const m of G.mobs) { if (m.id !== 'caygialn' || m._sc || !m.model || !m.model.meshes) continue; m._sc = 1;
      for (const me of m.model.meshes) { let nm = SC.tint.get(me.material); if (!nm) { nm = me.material.clone(); nm.color.multiply(new THREE.Color(0.4, 0.24, 0.2)); SC.tint.set(me.material, nm); } me.material = nm; } }
    // q168 hương
    const inc = Math.min(3, scRep(s, 'q168')); SC.inc.forEach((g, i) => g.visible = i < inc);
    // q170 gỗ: chất dần trong lúc chặt, xong thì trai làng khiêng về
    const lg = scAt(s, 'q170') ? Math.min(5, scRep(s, 'q170')) : 0; SC.logs.forEach((g, i) => g.visible = i < lg);
    // q171 lửa lò: đỏ → vàng → trắng; q172 sắt nung đỏ trên đe; q181 gương đồng
    { const c = scRep(s, 'q171'), hot = scPast(s, 'q171') && !scPast(s, 'q172'), k = hot ? 1 : scAt(s, 'q171') ? clamp(0.42 + 0.15 * c, 0.42, 1) : 0.42, heat = hot ? 3 : scAt(s, 'q171') ? Math.min(3, c) : 0;
      scFire('lo', SCLO.x, SCLO.z, { to: k, s: 0.62, y: SCLO.y, c1: [0xff7a30, 0xffa040, 0xffd060, 0xfff2cc][heat], c2: [0xc02a0c, 0xd0401a, 0xe06a20, 0xff9a40][heat] }); }
    { const on = scAt(s, 'q172') && s.q.st === 'go', c = s.q.c | 0; SC.iron.visible = on; if (on) { SC.ironM.color.setHex([0xd03a14, 0xff5a20, 0xff8a30, 0xffc060][Math.min(3, c)]); SC.ironG.material.opacity = 0.45 + 0.12 * c + 0.06 * Math.sin(HK.now * 0.006); } }
    { const on = scAt(s, 'q181') && s.q.st === 'go', c = Math.min(3, s.q.c | 0); SC.mir.visible = on; if (on) { SC.mirM.emissive.setHex([0x201404, 0x4a3410, 0x7a5a1c, 0xb08a30][c]); SC.mirG.scale.setScalar(10 + 46 * c * (0.8 + 0.2 * Math.sin(HK.now * 0.005))); } }
    // q185 lồng tre
    if (LAKE && SC.cages.length) { for (const C of SC.cages) HK.R.scene.remove(C.g); for (const k of SC.kids) k.a.remove(); SC.cages = []; SC.kids = []; }
    if (SC.cages.length) { const br = Math.min(3, scRep(s, 'q185')); SC.cages.forEach((C, j) => { if (j < br) scCageBreak(C, SC.kidL === 1 && scNear(h, C.x, C.z, 1800)); });
      if (br < 3 && scNear(h, LONGTRE.x, LONGTRE.z, 3600)) scKids(h); }
    // q191 lửa nhựa thông + đuốc
    { const c = Math.min(3, scRep(s, 'q191')); scFire('lan', CAMP.x + 800, CAMP.z + 416, { to: c / 3, s: 1.2, y: 14 });
      SC.torch.forEach((T, i) => { T.g.visible = i < c; scFire('duoc' + i, T.x, T.z, { to: i < c ? 1 : 0, s: 0.42, y: 176 }); }); }
    // q174: Ngư Tinh gục → sóng dựng ba đợt (ba khúc cá)
    if (G.mobs) { const b = G.mobs.find(m => m.id === 'ngutinhboss'); if (b && b.alive) SC.ngu = b; else if (SC.ngu && !SC.ngu.alive) { const x = SC.ngu.x, z = SC.ngu.z; SC.ngu = null;
      for (let i = 0; i < 3; i++) HK.later(() => { HK.fx.splash(x + (i - 1) * 190, z + (i % 2) * 70, { r: 380, drops: { n: 40, size: 42 } }); if (HK.audio) HK.audio.play('splash'); }, 250 + i * 520);
      if (HK.hud && HK.hud.toast) HK.hud.toast('Ngư Tinh trọng thương — Lạc Long Quân vung chĩa!', 2600); } }
  }
  // ---- hiệu ứng ngay sau mỗi lần làm (số lần n của nhiệm vụ hành động vừa tăng) ----
  function scOnRep(id, n, h) {
    const fx = HK.fx, snd = k => { if (HK.audio) HK.audio.play(k); };
    if (id === 'q168') { const g = SC.inc[Math.min(2, n - 1)]; fx.embers(g.position.x, g.position.y + 70, g.position.z, { n: 6, r0: 8, size: 20, up0: 0.08, up1: 0.2, life: 2000, color: 0xc8c2b8, color2: 0x6a665e, force: true }); }
    else if (id === 'q170') { const g = SC.logs[Math.min(4, n - 1)]; fx.dust(g.position.x, g.position.z + 60, { n: 12 }); fx.leaves(WOOD.x, WOOD.z + 60, { n: 14, y0: 90, color: 0xc8a070, color2: 0x7a5a30, force: true }); }
    else if (id === 'q171') { fx.embers(SCLO.x, scY(SCLO.x, SCLO.z) + SCLO.y + 30, SCLO.z, { n: 36, r0: 40, size: 30, up0: 0.25, up1: 0.8, life: 1500, force: true }); }
    else if (id === 'q172') { const y = scY(LOREN.x, LOREN.z) + 66; for (let i = 0; i < 2; i++) HK.later(() => { fx.sparks(LOREN.x + 560, y, LOREN.z + 410, { n: 34, sp1: 1.1, life: 620 }); fx.embers(LOREN.x + 560, y, LOREN.z + 410, { n: 16, r0: 30, size: 22, up0: 0.3, up1: 0.9, life: 900, force: true }); }, i * 260); }
    else if (id === 'q181') { const p = SC.mir.position; fx.flash && fx.flash(p.x, p.y + 80, p.z, { size: 160 + 110 * n, dur: 420 }); if (n >= 3) fx.ring(p.x, p.z, { r: 320, dur: 1100, color: 0xfff0c0 }); }
    else if (id === 'q177' || id === 'q183') { const P = id === 'q177' ? DAUCHAN : DAUVET; fx.ring(P.x, P.z + 30, { r: 150 + 40 * n, dur: 900, color: 0xffe2a0, grow: 0.3 }); if (id === 'q183' && SC.dog && HK.hud && HK.hud.float) HK.hud.float(SC.dog.x, scY(SC.dog.x, SC.dog.z) + 120, SC.dog.z, n >= 3 ? 'Gâu! Gâu! Gâu!' : 'Khịt… khịt…', '#ffe9a8'); }
    else if (id === 'q185') { SC.t = 0; if (n >= 3 && HK.hud && HK.hud.toast) HK.later(() => HK.hud.toast('Lũ trẻ ùa ra khỏi lồng, chạy về phía làng!', 2600), 700); }
    else if (id === 'q189') { fx.dust(VETRE.x, VETRE.z + 40, { n: 14 }); const g = rootSpikes(VETRE.x + HK.rnd(-160, 160), VETRE.z - 150); H3.roots.push({ g, t: 0 }); snd('stone'); }
    else if (id === 'q191') { SC.t = 0; const y = scY(CAMP.x, CAMP.z); fx.embers(CAMP.x + 800, y + 90, CAMP.z + 416, { n: 44, r0: 70, size: 32, up0: 0.25, up1: 0.85, life: 1600, force: true });
      const T = SC.torch[Math.min(2, n - 1)]; HK.later(() => { fx.embers(T.x, y + 190, T.z, { n: 18, r0: 26, size: 26, up0: 0.2, up1: 0.6, life: 1100, force: true }); snd('fire'); }, 380);
      if (n >= 3 && HK.hud && HK.hud.toast) HK.later(() => HK.hud.toast('Đống nhựa thông bùng cháy, ba cây đuốc sáng rực quanh lán!', 2600), 600); }
    else if (id === 'q193') { for (let i = 0; i < 3; i++) HK.later(() => { const d = 620 + i * 330, a = HK.rnd(-0.5, 0.5); fx.leaves(CAMP.x - CDU.x * d + Math.cos(a) * 240, CAMP.z - CDU.z * d + Math.sin(a) * 240, { n: 26, y0: 300, force: true }); }, 200 + i * 240); snd('leaf'); }
    else if (id === 'q195') { fx.shock && fx.shock(TRONGR.x, TRONGR.z + 60, { r: 520 + 90 * n, color: 0xffe2a0, color2: 0x8a5a20 }); fx.leaves(TRONGR.x, TRONGR.z - 200, { n: 30, y0: 320, force: true });
      if (n >= 4) { const dx = CDGOC.x - TRONGR.x, dz = CDGOC.z - TRONGR.z, d = hyp(dx, dz) || 1;
        for (let i = 0; i < 5; i++) HK.later(() => { const x = TRONGR.x + dx / d * (320 + i * 230) + HK.rnd(-90, 90), z = TRONGR.z + dz / d * (320 + i * 230) + HK.rnd(-90, 90); H3.roots.push({ g: rootSpikes(x, z), t: 0 }); fx.dust(x, z, { n: 14 }); snd('stone'); }, 500 + i * 260);
        if (HK.R.shake) HK.R.shake(900, 7); if (HK.hud && HK.hud.toast) HK.later(() => HK.hud.toast('Đất rung chuyển — Mộc Tinh đã thức dậy!', 2800), 900); } }
    else if (id === 'q200') { const j = Math.min(2, n - 1), x = NLBASE.x - 500 + [-160, 0, 170][j], z = NLBASE.z + 200 + [0, 40, 10][j], y = scY(x, z);
      fx.debris(x, z + 20, { rock: { color: 0x8a7a6a, color2: 0x3a302a, n: 20 }, color: 0xd0a0ff, color2: 0x5a2a8a });
      fx.embers(x, y + 90, z, { n: 16, r0: 60, size: 70, up0: 0.12, up1: 0.45, life: 2200, color: 0x9a70d0, color2: 0x30104a, force: true });
      if (fx.wisp) HK.later(() => fx.wisp(x, y + 120, z, NLTOP.x, 1500, NLTOP.z, { dur: 2600, size: 130, color: 0xc090ff, color2: 0x30104a, arc: 700, tail: 420, force: true }), 300); }
  }
  // ---- việc xảy ra khi một nhiệm vụ vừa xong ----
  function scOnDone(id) {
    if (id === 'q182' && HK.GLB && HK.GLB.actor) {   // cô gái hái sen hiện nguyên hình: khói hồng, cáo chín đuôi vọt về phía đầm
      const x0 = HAISEN.x, z0 = HAISEN.z, th = Math.atan2(GOCAO.x - x0, GOCAO.z - z0);
      HK.fx.embers(x0, scY(x0, z0) + 120, z0, { n: 18, r0: 120, size: 60, up0: 0.1, up1: 0.45, life: 1600, color: 0xc080b0, color2: 0x5a2a6a, force: true });
      HK.GLB.actor('glb/holy', { glb: { h: 190 } }).then(a => { let t = 0, x = x0, z = z0; a.root.position.set(x, scY(x, z), z); a.face(th); a.yaw = a.wantYaw; HK.R.scene.add(a.root); a.play('roar', false); HK.later(() => a.play('run', true), 900);
        SC.parts.push(dt => { t += dt; if (t > 900) { x += Math.sin(th) * 0.7 * dt; z += Math.cos(th) * 0.7 * dt; if (Math.random() < 0.25) HK.fx.embers(x, scY(x, z) + 60, z, { n: 2, r0: 50, size: 50, up0: 0.05, up1: 0.2, life: 900, color: 0xffc0f0, color2: 0x7a3a8a, force: true }); }
          a.root.position.set(x, scY(x, z), z); a.update(dt, false); if (t > 4600) { a.remove(); return false; } return true; }); }).catch(() => { });
      if (HK.hud && HK.hud.toast) HK.hud.toast('Gương soi yêu: cô gái hiện nguyên hình cáo chín đuôi!', 2800);
    }
  }
  function sceneTick(dt) {
    if (SC.off) return; const G = HK.game, h = G.hero, s = scS(); if (!h || !s || s.map !== 'linhnam') return;
    try {
      if (!SC.built) scBuild();
      const q = HK.QUESTS[s.q.i], c = s.q.c | 0;
      if (SC.i0 == null) { SC.i0 = s.q.i; SC.c0 = c; }
      else if (s.q.i !== SC.i0) { const pq = HK.QUESTS[SC.i0]; SC.i0 = s.q.i; SC.c0 = c; SC.t = 0; if (pq && s.q.i > qIdx(pq.id)) scOnDone(pq.id); }
      else if (c !== SC.c0) { const up = c > SC.c0; SC.c0 = c; if (up && q && q.type === 'touch' && s.q.st === 'go') { scSync(s, h); scOnRep(q.id, c, h); } }
      if ((SC.t -= dt) < 0) { SC.t = 300; scSync(s, h); }
      for (const k in SC.fires) scFireTick(SC.fires[k], dt, h);
      if (SC.kids.length) scKidsTick(dt, h);
      scDogTick(dt, s, h);
      for (let i = SC.parts.length - 1; i >= 0; i--) if (!SC.parts[i](dt)) SC.parts.splice(i, 1);
      // khói hương bay nhẹ trên đá thờ
      if ((SC.smk -= dt) < 0) { SC.smk = 700; for (const g of SC.inc) if (g.visible && scNear(h, g.position.x, g.position.z, 2200)) HK.fx.embers(g.position.x, g.position.y + 62, g.position.z, { n: 1, r0: 3, size: 16, up0: 0.05, up1: 0.1, life: 2200, color: 0xb8b2a8, color2: 0x5a564e, force: true }); }
    } catch (e) { if (!SC.err) { SC.err = 1; console.warn('linhnam: cảnh nhiệm vụ', e); } }
  }
  HK.LN12.canh = SC;
})(window.HK);
