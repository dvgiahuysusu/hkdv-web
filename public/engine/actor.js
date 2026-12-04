/* =====================================================================
   actor.js — nhân vật người dựng bằng code (nhân vật tạm của bản mẫu):
   khung xương khớp (hông, sống lưng, đầu, vai, khuỷu, cổ tay, háng, gối),
   trang phục áo giao lĩnh + vạt áo + đai + khăn, vũ khí roi / song đao,
   động tác tạo bằng hàm (không cần file động tác).
   Giao diện chung (sau này thay bằng mô hình glTF chỉ cần giữ đúng):
     root, play(tên, lặp, xong, tốc độ), has(tên), dur(tên), face(góc),
     update(dt), tip(i, out), base(i, out), setFlag(bật), remove()
   ===================================================================== */
(function (HK) {
  'use strict';
  const PI = Math.PI;

  // vật liệu kiểu tranh (toon 3 nấc) dùng chung theo màu
  let grad = null; const matCache = {};
  function toonGrad() { if (grad) return grad; const d = new Uint8Array([90, 90, 90, 170, 170, 170, 255, 255, 255]); grad = new THREE.DataTexture(d, 3, 1, THREE.RGBFormat); grad.minFilter = grad.magFilter = THREE.NearestFilter; grad.needsUpdate = true; return grad; }
  HK.toon = (hex, opt) => { const k = hex + (opt ? JSON.stringify(opt) : ''); if (!matCache[k]) { matCache[k] = new THREE.MeshToonMaterial(Object.assign({ color: hex, gradientMap: toonGrad() }, opt || {})); matCache[k].__shared = true; } return matCache[k]; };
  const geoCache = {};
  const G = HK.geo = (k, f) => { if (!geoCache[k]) { geoCache[k] = f(); geoCache[k].__shared = true; } return geoCache[k]; };

  function joint(parent, x, y, z) { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; }
  function mesh(parent, geo, mat, x, y, z, cast) { const m = new THREE.Mesh(geo, mat); m.position.set(x || 0, y || 0, z || 0); m.castShadow = cast !== false; parent.add(m); return m; }

  // ---------------- vũ khí ----------------
  HK.weapons = {
    roi(hand) {   // roi mây (gậy dài Bình Định)
      const w = new THREE.Group(); hand.add(w);
      const L = 176, m = mesh(w, G('roi', () => new THREE.CylinderGeometry(1.7, 2.1, L, 8)), HK.toon(0x8a5a2b)); m.rotation.x = PI / 2; m.position.z = 34;
      for (const z of [-40, 20, 86, 112]) { const b = mesh(w, G('roiB', () => new THREE.CylinderGeometry(2.4, 2.4, 4, 8)), HK.toon(0x3a2416), 0, 0, z); b.rotation.x = PI / 2; }
      const tipC = mesh(w, G('roiT', () => new THREE.ConeGeometry(2.4, 7, 8)), HK.toon(0xb3261c), 0, 0, 34 + L / 2 + 3); tipC.rotation.x = PI / 2;
      return { g: w, tip: new THREE.Vector3(0, 0, 34 + L / 2), base: new THREE.Vector3(0, 0, 50) };
    },
    dao(hand, mirror) {   // đao cong một lưỡi
      const w = new THREE.Group(); hand.add(w);
      const geo = G('dao', () => {
        const s = new THREE.Shape(); s.moveTo(0, -2.4); s.quadraticCurveTo(40, -2.6, 72, 5.5); s.lineTo(76, 9); s.quadraticCurveTo(44, 4.4, 0, 2.4); s.closePath();
        const g = new THREE.ExtrudeGeometry(s, { depth: 0.9, bevelEnabled: false }); g.translate(0, 0, -0.45); g.rotateY(-PI / 2); g.translate(0, 0, 6); return g;
      });
      const b = mesh(w, geo, HK.toon(0xd9dde0, { side: THREE.DoubleSide }));
      mesh(w, G('daoG', () => new THREE.BoxGeometry(9, 3, 2.5)), HK.toon(0xc9a24a), 0, 0, 5);
      const h = mesh(w, G('daoH', () => new THREE.CylinderGeometry(1.6, 1.6, 15, 6)), HK.toon(0x5a1d14), 0, 0, -3); h.rotation.x = PI / 2;
      if (mirror) w.scale.x = -1;
      return { g: w, tip: new THREE.Vector3(0, 9, 82), base: new THREE.Vector3(0, 0, 16) };
    }
  };

  // ---------------- động tác (hàm tư thế) ----------------
  // khóa: pv (hông lên xuống), px/py/pz (xoay hông), sx/sy/sz (sống lưng), hx/hy (đầu),
  // rS/lS = [gập (âm = ra trước/lên), xoay, dang], rE/lE = gập khuỷu, rW/lW = cổ tay,
  // rH/lH = [gập háng (âm = ra trước), dang], rK/lK = gập gối, yaw = xoay thêm cả người, lift = bay lên
  const KEYS = ['pv', 'px', 'py', 'pz', 'sx', 'sy', 'sz', 'hx', 'hy', 'rS0', 'rS1', 'rS2', 'rE', 'rW', 'lS0', 'lS1', 'lS2', 'lE', 'lW', 'rH0', 'rH1', 'rK', 'lH0', 'lH1', 'lK', 'yaw', 'lift'];
  const KSPEC = KEYS.map(k => { const m = /^(rS|lS|rH|lH)(\d)$/.exec(k); return m ? [m[1], +m[2]] : [k, -1]; });
  const ease = t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  const seg = (p, a, b) => HK.clamp((p - a) / (b - a), 0, 1);
  const L3 = (a, b, t) => a + (b - a) * t;
  // khung tư thế theo vũ khí
  const REST = {
    none: { rS: [0.05, 0, 0.14], lS: [0.05, 0, 0.14], rE: 0.2, lE: 0.2 },
    roi: { rS: [-0.25, 0, 0.12], rE: 1.25, rW: 0.2, lS: [-0.15, 0, 0.2], lE: 0.9 },
    dao: { rS: [-0.1, 0.2, 0.22], rE: 1.0, rW: 1.6, lS: [-0.1, 0.2, 0.22], lE: 1.0, lW: 1.6 }
  };
  function base(w) { const r = REST[w] || REST.none, o = {}; for (const k in r) o[k] = Array.isArray(r[k]) ? r[k].slice() : r[k]; return o; }

  const ANIMS = {
    idle: { dur: 2600, loop: true, f(p, w) { const o = base(w), b = Math.sin(p * PI * 2); o.pv = b * 1.2; o.sx = 0.03 + b * 0.012; o.hx = -b * 0.01; o.rH = [-0.04, 0.06]; o.lH = [0.04, 0.06]; o.rK = 0.08; o.lK = 0.06; return o; } },
    walk: { dur: 1050, loop: true, f(p, w) { const o = base(w), s = Math.sin(p * PI * 2), c = Math.cos(p * PI * 2); o.pv = -Math.abs(c) * 2; o.py = s * 0.08; o.sy = -s * 0.1; o.rH = [-s * 0.45, 0.03]; o.lH = [s * 0.45, 0.03]; o.rK = Math.max(0, c) * 0.6 + 0.05; o.lK = Math.max(0, -c) * 0.6 + 0.05; if (w === 'none') { o.rS[0] = s * 0.35; o.lS[0] = -s * 0.35; } else { o.lS[0] += -s * 0.25; } return o; } },
    run: { dur: 640, loop: true, f(p, w) { const o = base(w), s = Math.sin(p * PI * 2), c = Math.cos(p * PI * 2); o.pv = -Math.abs(c) * 7 + 3; o.sx = 0.22; o.py = s * 0.12; o.sy = -s * 0.16; o.hx = -0.12; o.rH = [-s * 0.85 - 0.1, 0.04]; o.lH = [s * 0.85 - 0.1, 0.04]; o.rK = Math.max(0, c) * 1.3 + 0.15; o.lK = Math.max(0, -c) * 1.3 + 0.15; if (w === 'none') { o.rS[0] = s * 0.75; o.lS[0] = -s * 0.75; o.rE = o.lE = 1.1; } else if (w === 'dao') { o.rS = [0.55, 0.1, 0.25]; o.lS = [0.55, 0.1, 0.25]; o.rE = o.lE = 0.5; o.rW = o.lW = 2.2; } else { o.lS[0] = -s * 0.6; o.lE = 1.1; o.rS[0] = 0.15 + s * 0.15; } return o; } },
    hit: { dur: 380, f(p, w) { const o = base(w), k = Math.sin(p * PI); o.sx = -0.3 * k; o.hx = -0.25 * k; o.pv = -4 * k; o.rS[0] += 0.3 * k; o.lS[0] += 0.3 * k; return o; } },
    die: { dur: 1100, hold: true, f(p, w) { const o = base(w), k = ease(seg(p, 0, 0.75)); o.pv = -70 * k; o.px = -1.35 * k; o.sx = -0.2 * k; o.rK = 1.2 * (1 - k) * k * 4; o.lK = 0.8 * k; o.rS[0] = -0.6 * k; o.lS[0] = -0.4 * k; o.rS[2] = 0.8 * k; o.lS[2] = 1.0 * k; return o; } },
    sit: { dur: 3000, loop: true, f(p, w) { const o = base(w), b = Math.sin(p * PI * 2); o.pv = -66 + b; o.rH = [-1.5, 0.7]; o.lH = [-1.5, 0.7]; o.rK = 2.4; o.lK = 2.4; o.sx = 0.08; o.rS = [-0.4, 0, 0.2]; o.lS = [-0.4, 0, 0.2]; o.rE = o.lE = 1.4; o.hx = 0.05 + b * 0.02; return o; } },
    jump: { dur: 900, f(p, w) { const o = ANIMS.run.f(0.25, w); const k = Math.sin(p * PI); o.rH = [-1.1 * k - 0.2, 0.1]; o.lH = [0.3 * k, 0.1]; o.rK = 1.6 * k + 0.2; o.lK = 1.2 * k + 0.2; o.sx = 0.35 * k; return o; } },
    cast: { dur: 900, f(p, w) {   // chiêu trạng thái: giơ vũ khí lên trời
      const o = base(w), a = ease(seg(p, 0, 0.35)), d = ease(seg(p, 0.75, 1)), k = a * (1 - d);
      o.rS = [L3(o.rS[0], -2.9, k), 0, L3(o.rS[2], 0.25, k)]; o.rE = L3(o.rE, 0.15, k); o.rW = L3(o.rW || 0, w === 'roi' ? -0.6 : 0.4, k);
      o.lS = [L3(o.lS[0], w === 'dao' ? -2.9 : -0.4, k), 0, L3(o.lS[2], 0.3, k)]; o.lE = L3(o.lE, 0.2, k); o.lW = L3(o.lW || 0, 0.4, k);
      o.sx = -0.15 * k; o.hx = -0.25 * k; o.pv = -8 * Math.sin(seg(p, 0.3, 0.6) * PI); o.rH = [-0.1, 0.18 * k]; o.lH = [0.05, 0.18 * k]; o.rK = 0.2; o.lK = 0.2; return o;
    } },
    // --- roi ---
    roi_a: { dur: 560, f(p) {   // bổ roi chéo từ trên xuống
      const o = base('roi'), a = ease(seg(p, 0, 0.32)), b = ease(seg(p, 0.32, 0.6)), r = ease(seg(p, 0.75, 1));
      const up = a * (1 - b), dn = b * (1 - r);
      o.rS = [L3(-0.25, -3.0, up) + (-0.9 + 0.25) * dn, -0.3 * up, 0.15 + 0.4 * up]; o.rE = L3(1.25, 0.3, up + dn); o.rW = -0.5 * up + 0.3 * dn;
      o.lS = [-0.6 * (up + dn), 0, 0.3]; o.lE = 1.2;
      o.sy = -0.45 * up + 0.55 * dn; o.sx = -0.1 * up + 0.35 * dn; o.rH = [-0.5 * dn, 0.1]; o.lH = [0.35 * dn, 0.1]; o.rK = 0.5 * dn; o.lK = 0.2; o.pv = -10 * dn; return o;
    } },
    roi_spin: { dur: 720, f(p) {   // quất vòng 360°
      const o = base('roi'), a = ease(seg(p, 0, 0.18)), r = ease(seg(p, 0.85, 1)), k = a * (1 - r);
      o.rS = [L3(-0.25, -1.45, k), 0, L3(0.12, 1.2, k)]; o.rE = L3(1.25, 0.05, k); o.rW = L3(0.2, -0.2, k);
      o.lS = [L3(-0.15, -1.2, k), 0, L3(0.2, 1.1, k)]; o.lE = L3(0.9, 0.2, k);
      o.yaw = -ease(seg(p, 0.12, 0.85)) * PI * 2; o.sx = 0.15 * k; o.pv = -14 * k; o.rH = [-0.4 * k, 0.35 * k]; o.lH = [0.2 * k, 0.35 * k]; o.rK = 0.7 * k; o.lK = 0.7 * k; return o;
    } },
    roi_sweep: { dur: 620, f(p) {   // quét ngang tung sóng roi
      const o = base('roi'), a = ease(seg(p, 0, 0.3)), b = ease(seg(p, 0.3, 0.62)), r = ease(seg(p, 0.8, 1));
      const sw = -0.95 * a + 1.9 * b;
      o.rS = [L3(-0.25, -1.5, Math.max(a, b) * (1 - r)), 0, L3(0.12, 0.9, a * (1 - b * 0.7))]; o.rE = L3(1.25, 0.15, (a + b) * 0.5 * (1 - r) * 1.4);
      o.lS = [-1.0 * (1 - r), 0, 0.7 * (1 - r)]; o.lE = 0.6;
      o.sy = sw * (1 - r); o.sx = 0.2; o.rH = [-0.55, 0.25]; o.lH = [0.4, 0.25]; o.rK = 0.8; o.lK = 0.4; o.pv = -18 * (1 - r); return o;
    } },
    roi_slam: { dur: 980, f(p) {   // tung người lên, giáng roi xuống đất
      const o = base('roi'), a = ease(seg(p, 0, 0.4)), b = ease(seg(p, 0.4, 0.55)), r = ease(seg(p, 0.75, 1));
      o.lift = Math.sin(seg(p, 0, 0.55) * PI) * 150;
      const up = a * (1 - b), dn = b * (1 - r);
      o.rS = [L3(-0.25, -3.1, up) + (-1.1 + 0.25) * dn, 0, 0.2]; o.rE = L3(1.25, 0.1, up + dn); o.rW = -0.3 * up + 0.8 * dn;
      o.lS = [L3(-0.15, -3.0, up) - 1.0 * dn, 0, 0.2]; o.lE = 0.3;
      o.sx = -0.3 * up + 0.7 * dn; o.rH = [-1.2 * up - 0.7 * dn, 0.1]; o.lH = [-0.4 * up + 0.6 * dn, 0.1]; o.rK = 1.6 * up + 0.9 * dn; o.lK = 1.2 * up + 0.5 * dn; o.pv = -25 * dn; return o;
    } },
    // --- song đao ---
    dao_a: { dur: 520, f(p) {   // hai nhát chéo liên hoàn
      const o = base('dao'), a1 = ease(seg(p, 0, 0.22)), b1 = ease(seg(p, 0.22, 0.42)), a2 = ease(seg(p, 0.3, 0.5)), b2 = ease(seg(p, 0.5, 0.72)), r = ease(seg(p, 0.8, 1));
      const R1 = a1 * (1 - b1), R2 = b1 * (1 - r), L1 = a2 * (1 - b2), L2 = b2 * (1 - r);
      o.rS = [-0.1 - 2.4 * R1 - 1.0 * R2, 0, 0.22 + 0.9 * R1 - 0.5 * R2]; o.rE = 1.0 - 0.8 * (R1 + R2); o.rW = 1.6 - 1.4 * (R1 + R2);
      o.lS = [-0.1 - 2.4 * L1 - 1.0 * L2, 0, 0.22 + 0.9 * L1 - 0.5 * L2]; o.lE = 1.0 - 0.8 * (L1 + L2); o.lW = 1.6 - 1.4 * (L1 + L2);
      o.sy = 0.45 * R1 - 0.4 * R2 - 0.45 * L1 + 0.4 * L2; o.sx = 0.25 * (1 - r); o.rH = [-0.5, 0.15]; o.lH = [0.35, 0.15]; o.rK = 0.6; o.lK = 0.3; o.pv = -12 * (1 - r); return o;
    } },
    dao_dash: { dur: 560, f(p) {   // lướt tới: cúi thấp, hai đao xuôi về sau
      const o = base('dao'), a = ease(seg(p, 0, 0.15)), r = ease(seg(p, 0.8, 1)), k = a * (1 - r), s = Math.sin(p * PI * 6);
      o.sx = 0.6 * k; o.hx = -0.45 * k; o.rS = [L3(-0.1, 1.2, k), 0, 0.35]; o.lS = [L3(-0.1, 1.2, k), 0, 0.35]; o.rE = o.lE = L3(1.0, 0.1, k); o.rW = o.lW = L3(1.6, 0.2, k);
      o.rH = [-0.9 * s * k - 0.3 * k, 0.05]; o.lH = [0.9 * s * k - 0.3 * k, 0.05]; o.rK = 0.9 * k; o.lK = 0.9 * k; o.pv = -15 * k; return o;
    } },
    dao_throw: { dur: 600, f(p) {   // ném đao xoáy
      const o = base('dao'), a = ease(seg(p, 0, 0.35)), b = ease(seg(p, 0.35, 0.55)), r = ease(seg(p, 0.75, 1));
      const up = a * (1 - b), dn = b * (1 - r);
      o.rS = [-0.1 - 2.6 * up - 1.4 * dn, 0.3 * up, 0.22 + 0.5 * up]; o.rE = 1.0 - 0.6 * up - 0.9 * dn; o.rW = 1.6 - 1.6 * (up + dn);
      o.lS = [-1.0 * (up + dn), 0, 0.5]; o.lE = 1.0; o.sy = -0.6 * up + 0.7 * dn; o.sx = 0.25 * dn; o.rH = [-0.5 * dn, 0.15]; o.lH = [0.35, 0.15]; o.rK = 0.4; o.pv = -8 * dn; return o;
    } },
    dao_storm: { dur: 1150, f(p) {   // xoay hai vòng, hai đao dang ngang
      const o = base('dao'), a = ease(seg(p, 0, 0.12)), r = ease(seg(p, 0.85, 1)), k = a * (1 - r);
      o.rS = [L3(-0.1, -1.45, k), 0, L3(0.22, 1.25, k)]; o.lS = [L3(-0.1, -1.45, k), 0, L3(0.22, 1.25, k)]; o.rE = o.lE = L3(1.0, 0.1, k); o.rW = o.lW = L3(1.6, 0.3, k);
      o.yaw = ease(seg(p, 0.08, 0.85)) * PI * 4; o.lift = Math.sin(seg(p, 0.1, 0.85) * PI) * 40; o.sx = 0.1 * k; o.pv = -10 * k; o.rH = [-0.3 * k, 0.3 * k]; o.lH = [0.2 * k, 0.3 * k]; o.rK = 0.6 * k; o.lK = 0.5 * k; return o;
    } }
  };
  HK.ANIMS = ANIMS;
  // tên động tác chung -> riêng theo vũ khí
  const ALIAS = { roi: { atk: 'roi_a', spin: 'roi_spin', sweep: 'roi_sweep', slam: 'roi_slam' }, dao: { atk: 'dao_a', dash: 'dao_dash', throw: 'dao_throw', storm: 'dao_storm' } };

  // ---------------- dựng người ----------------
  class Humanoid {
    constructor(o) {
      o = o || {}; this.opt = o; this.weapon = o.weapon || 'none';
      const pal = Object.assign({ ao: 0x3b2a22, trim: 0xc9a24a, dai: 0xb3261c, quan: 0xd9cfb8, khan: 0xb3261c, skin: 0xe2b48c, hair: 0x1c1410, shoe: 0x2a1c14 }, o.pal || {});
      const female = o.sex === 'F', sc = (o.scale || 1) * (female ? 0.94 : 1);
      const root = this.root = new THREE.Group(), body = this.body = new THREE.Group(); root.add(body); body.scale.setScalar(sc);
      if (HK.blobMesh && o.blob !== false) root.add(this.blob = HK.blobMesh(118 * sc, 98 * sc));   // bản 352: bóng tròn mờ dưới chân, như VL.Actor
      const M = k => HK.toon(pal[k]), J = this.J = {};
      J.pelvis = joint(body, 0, 93, 0);
      // thân, cổ, đầu
      J.spine = joint(J.pelvis, 0, 0, 0);
      const torso = mesh(J.spine, G('torso' + female, () => new THREE.CylinderGeometry(female ? 13.5 : 15.5, female ? 12 : 13, 52, 12)), M('ao'), 0, 27, 0); torso.scale.z = 0.74;
      for (const s of [1, -1]) { const lap = mesh(J.spine, G('lap', () => new THREE.BoxGeometry(4.2, 34, 1.4)), M('trim'), s * 3.5, 36, 10.2); lap.rotation.z = s * 0.52; lap.rotation.x = -0.12; }
      mesh(J.spine, G('dai', () => new THREE.CylinderGeometry(13.6, 13.6, 7, 12)), M('dai'), 0, 3, 0).scale.z = 0.76;
      const tail = mesh(J.spine, G('daiT', () => new THREE.BoxGeometry(5, 26, 1.2)), M('dai'), 6, -10, 10.6); tail.rotation.z = 0.1;
      mesh(J.spine, G('neck', () => new THREE.CylinderGeometry(5, 5.5, 9, 8)), M('skin'), 0, 56, 0);
      J.head = joint(J.spine, 0, 58, 0);
      mesh(J.head, G('head', () => new THREE.SphereGeometry(11.5, 16, 12)), M('skin'), 0, 11, 0.5).scale.set(0.95, 1.12, 1);
      mesh(J.head, G('hair', () => new THREE.SphereGeometry(12, 14, 10, 0, PI * 2, 0, PI * 0.55)), M('hair'), 0, 12.5, -0.8);
      for (const s of [1, -1]) mesh(J.head, G('eye', () => new THREE.BoxGeometry(2.4, 1.3, 1)), HK.toon(0x1a1210), s * 4, 12.5, 11, false);
      const kh = mesh(J.head, G('khan', () => new THREE.TorusGeometry(11.6, 2.8, 6, 18)), M('khan'), 0, 17, 0); kh.rotation.x = PI / 2 - 0.12;
      if (o.beard) { const bd = mesh(J.head, G('beard', () => new THREE.ConeGeometry(6, 20, 8)), HK.toon(0xe8e2d4), 0, -2, 7); bd.rotation.x = Math.PI - 0.35; }
      if (female) { mesh(J.head, G('bun', () => new THREE.SphereGeometry(6.5, 10, 8)), M('hair'), 0, 18, -10); }
      for (const s of [1, -1]) { const t = mesh(J.head, G('khanT', () => new THREE.BoxGeometry(3.2, 15, 0.8)), M('khan'), s * 2.5, 9, -12.5); t.rotation.z = s * 0.25; t.rotation.x = 0.3; }
      // tay
      const arm = side => {
        const s = side === 'r' ? -1 : 1, sh = J[side + 'S'] = joint(J.spine, s * (female ? 15.5 : 17.5), 46, 0);
        mesh(sh, G('upA', () => new THREE.CylinderGeometry(6.2, 6.8, 27, 8)), M('ao'), 0, -12.5, 0);
        const el = J[side + 'E'] = joint(sh, 0, -26, 0);
        mesh(el, G('loA', () => new THREE.CylinderGeometry(6.4, 8.8, 22, 9, 1, true)), HK.toon(pal.ao, { side: THREE.DoubleSide }), 0, -11, 0);
        mesh(el, G('cuff', () => new THREE.TorusGeometry(8.4, 1.1, 5, 12)), M('trim'), 0, -21.5, 0).rotation.x = PI / 2;
        const wr = J[side + 'W'] = joint(el, 0, -24, 0);
        mesh(wr, G('hand', () => new THREE.SphereGeometry(4.3, 8, 6)), M('skin'), 0, -2, 0);
        J[side + 'Hand'] = wr;
      };
      arm('r'); arm('l');
      // chân + vạt áo
      const leg = side => {
        const s = side === 'r' ? -1 : 1, hp = J[side + 'H'] = joint(J.pelvis, s * 8, -2, 0);
        mesh(hp, G('thigh', () => new THREE.CylinderGeometry(7.6, 6.4, 44, 8)), M('quan'), 0, -21, 0);
        const kn = J[side + 'K'] = joint(hp, 0, -43, 0);
        mesh(kn, G('shin', () => new THREE.CylinderGeometry(6.2, 5, 42, 8)), M('quan'), 0, -20, 0);
        mesh(kn, G('wrap', () => new THREE.CylinderGeometry(5.6, 5.6, 9, 8)), M('shoe'), 0, -36, 0);
        mesh(kn, G('foot', () => new THREE.BoxGeometry(8.5, 6, 19)), M('shoe'), 0, -45, 4);
      };
      leg('r'); leg('l');
      J.flapF = joint(J.pelvis, 0, 2, 0); J.flapB = joint(J.pelvis, 0, 2, 0);
      const flapGeo = (st) => G('flap' + st + female, () => new THREE.CylinderGeometry(13.8, female ? 21 : 19, female ? 50 : 40, 10, 1, true, st, PI * 0.92));
      mesh(J.flapF, flapGeo(-PI * 0.46), HK.toon(pal.ao, { side: THREE.DoubleSide }), 0, female ? -24 : -19, 0).scale.z = 0.82;
      mesh(J.flapB, flapGeo(PI * 0.54), HK.toon(pal.ao, { side: THREE.DoubleSide }), 0, female ? -24 : -19, 0).scale.z = 0.82;
      // vũ khí
      this.W = [];
      if (this.weapon === 'roi') this.W.push(HK.weapons.roi(J.rHand));
      if (this.weapon === 'dao') { this.W.push(HK.weapons.dao(J.rHand)); this.W.push(HK.weapons.dao(J.lHand, true)); }
      // cờ lệnh sau lưng (bật khi có chiêu trạng thái)
      const fg = this.flag = new THREE.Group(); fg.position.set(-6, 40, -12); J.spine.add(fg); fg.visible = false;
      const pole = mesh(fg, G('pole', () => new THREE.CylinderGeometry(1, 1, 120, 6)), HK.toon(0x5a3a1e), 0, 40, 0);
      const cloth = this.flagCloth = new THREE.Mesh(G('flagG', () => new THREE.PlaneGeometry(42, 42, 8, 4)), HK.flagMaterial ? HK.flagMaterial() : HK.toon(0xb3261c, { side: THREE.DoubleSide }));
      cloth.position.set(0, 80, -22); cloth.rotation.y = PI / 2; fg.add(cloth);
      void pole;
      // trạng thái động tác
      this.P = {}; this.from = null; this.blend = 1; this.cur = null; this.t = 0; this.rate = 1; this.yaw = 0; this.wantYaw = 0; this.height = 178 * sc;
      this.play('idle', true);
      this.apply(this.pose());
    }
    has(n) { return !!ANIMS[this.map(n)]; }
    map(n) { const a = ALIAS[this.weapon]; return (a && a[n]) || n; }
    dur(n) { const A = ANIMS[this.map(n)]; return A ? A.dur : 0; }
    play(n, loop, done, rate) {
      const name = this.map(n), A = ANIMS[name]; if (!A) { if (done) done(); return; }
      if (this.cur && this.cur.name === name && loop && this.cur.loop) return;
      this.from = Object.assign({}, this.P); this.blend = 0;
      this.cur = { name, A, loop: loop != null ? loop : !!A.loop, done }; this.t = 0; this.rate = rate || 1;
    }
    face(th) { this.wantYaw = th; }
    pose() {
      const c = this.cur, A = c.A, p = c.loop ? (this.t / A.dur) % 1 : Math.min(1, this.t / A.dur);
      return A.f(p, this.weapon);
    }
    update(dt) {
      const c = this.cur; this.t += dt * this.rate;
      if (!c.loop && this.t >= c.A.dur && !c.ended) { c.ended = true; const d = c.done; if (!c.A.hold) { this.play('idle', true); } if (d) d(); }
      if (this.blend < 1) this.blend = Math.min(1, this.blend + dt / 110);
      this.apply(this.pose());
      // quay mặt mượt
      const d = HK.angWrap(this.wantYaw - this.yaw); this.yaw += d * Math.min(1, dt / 70);
      this.root.rotation.y = this.yaw + (this.P.yaw || 0);
      if (this.flag.visible && this.flagCloth.material.uniforms) this.flagCloth.material.uniforms.uT.value = HK.now;
    }
    apply(o) {
      const P = this.P, F = this.from, w = this.blend;
      for (let i = 0; i < KEYS.length; i++) { const k = KEYS[i], sp = KSPEC[i]; let v; if (sp[1] >= 0) { const a = o[sp[0]]; v = a ? a[sp[1]] || 0 : 0; } else v = o[k] || 0; P[k] = F && w < 1 ? HK.lerp(F[k] || 0, v, w) : v; }
      const J = this.J;
      J.pelvis.position.y = 93 + P.pv + (P.lift || 0) / this.body.scale.x; J.pelvis.rotation.set(P.px, P.py, P.pz);
      J.spine.rotation.set(P.sx + (this.opt.stoop || 0), P.sy, P.sz); J.head.rotation.set(P.hx, P.hy, 0);
      J.rS.rotation.set(P.rS0, -P.rS1, -P.rS2); J.lS.rotation.set(P.lS0, P.lS1, P.lS2);
      J.rE.rotation.x = -P.rE; J.lE.rotation.x = -P.lE; J.rW.rotation.x = P.rW; J.lW.rotation.x = P.lW;
      J.rH.rotation.set(P.rH0, 0, -P.rH1); J.lH.rotation.set(P.lH0, 0, P.lH1); J.rK.rotation.x = P.rK; J.lK.rotation.x = P.lK;
      const fwd = Math.min(P.rH0, P.lH0), back = Math.max(P.rH0, P.lH0);
      J.flapF.rotation.x = Math.min(0, fwd) * 0.75; J.flapB.rotation.x = Math.max(0, back) * 0.75;
    }
    tip(i, out) { const w = this.W[i]; if (!w) return null; return out.copy(w.tip).applyMatrix4(w.g.matrixWorld); }
    base(i, out) { const w = this.W[i]; if (!w) return null; return out.copy(w.base).applyMatrix4(w.g.matrixWorld); }
    setFlag(v) { this.flag.visible = !!v; }
    remove() { if (this.root.parent) this.root.parent.remove(this.root); }
  }
  HK.Humanoid = Humanoid;
})(window.HK);
