/* =====================================================================
   vien_rung.js — RỪNG VIỀN BẢN ĐỒ
   Ngoài mép đi được của mỗi bản đồ là sườn đồi trống, nhìn thấy rõ đường giới hạn. Tệp này trồng kín
   một dải rừng (4–5 hàng cây so le, cây lớn ở ngoài, tre / cây vừa ở trong) quanh mép bản đồ để che đường viền.
   - Không sửa maps/*.js: bọc HK.MAPS.<id>.build như map_vl2.js — bắt lời gọi SP.build của bản đồ,
     dựng xong thì rải cây viền rồi dựng riêng nhóm ảnh mới (vẫn mờ khi che nhân vật như mọi cây khác).
   - Không trồng trên mặt nước (WD.dbg.inWater của từng bản đồ), không đè nhà / công trình, không trùng cây sẵn có.
   - Mép phía nam (gần camera): hàng trong là tre bụi, cây thấp để không che khuất người chơi đứng sát mép.
   ===================================================================== */
(function (HK) {
  'use strict';
  const SP = HK.SP; if (!SP) return;
  try { if (localStorage.getItem('hk.novr')) return; } catch (e) {}   // tắt để so sánh khi kiểm thử
  const hyp = Math.hypot, TAU = Math.PI * 2;
  // vùng đi được: hình tròn (tâm, bán kính chỗ bị chặn = PLAY_R - 120, đv thế giới) hoặc hình chữ nhật
  const CIRCLE = (mc, playR, K) => ({ kind: 'circle', cx: mc * K, cz: mc * K, r: (playR - 120) * K, K });
  const CFG = {
    vanlang: Object.assign(CIRCLE(7000, 6100, 1), { trees: ['tre5', 'xanh1', 'tre4', 'xanh2', 'bang', 'sw_cayto', 'tre5', 'xanh3'], low: ['tre2', 'tre4', 'tre1', 'bui1', 'tre3'] }),
    coloa: Object.assign(CIRCLE(9000, 8300, 1.4), { trees: ['xanh1', 'tre5', 'xanh2', 'bang', 'da', 'xanh3', 'sw_cayto'], low: ['tre2', 'tre4', 'tre1', 'bui1', 'tre3'] }),
    melinh: Object.assign(CIRCLE(8000, 7300, 1.4), { trees: ['xanh1', 'tre5', 'xanh2', 'bang', 'hoe', 'xanh3'], low: ['tre2', 'tre4', 'bui1', 'tre3'] }),
    datrach: Object.assign(CIRCLE(8000, 7300, 1.4), { trees: ['lieu', 'xanh2', 'tre5', 'xanh1', 'bang', 'xanh3'], low: ['tre2', 'tre4', 'bui1', 'lau2'] }),
    bachdang: Object.assign(CIRCLE(8000, 7300, 1.4), { trees: ['xanh1', 'xanh2', 'tre5', 'bang', 'dua1', 'xanh3'], low: ['tre2', 'tre4', 'bui1', 'dua2'] }),
    truongthi: { kind: 'rect', x0: 1300, x1: 4700, z0: 1150, z1: 4420, K: 1, trees: ['tre5', 'xanh1', 'xanh2', 'bang', 'hoe', 'tre5'], low: ['tre2', 'tre4', 'bui1', 'tre3'],
      skip: (x, z) => z > 4300 && Math.abs(x - 3000) < 1500 }   // chừa cổng tam quan và tường gạch phía nam
  };
  const ROWS = [[40, 0.78, 'low'], [190, 0.9, 'mix'], [360, 1.0, 'tree'], [560, 1.08, 'tree'], [790, 1.12, 'tree']];   // [cách mép (đv thiết kế), cỡ, loại]
  // mép nam (gần camera): tia nhìn từ camera xuống người đứng sát mép cao ~90 + 0.78·s ở khoảng cách s phía nam,
  // nên cây thấp dần về phía mép (cỏ, bụi → tre bụi → tre, cây nhỏ → cây vừa), vẫn phủ kín sườn đồi mà không che người chơi
  const ROWS_S = [[40, 0.8, ['bui2', 'bui3', 'bui4', 'lau2', 'sw_duongxi', 'bui1']], [200, 0.85, ['bui1', 'tre2', 'sw_chuoinho', 'bui3']], [380, 0.9, ['tre2', 'caynho', 'bui1']],
    [580, 0.95, ['tre4', 'tre3', 'caynho']], [800, 1.0, ['xanh3', 'tre1', 'tre3', 'hoe']], [1050, 1.05, ['xanh2', 'xanh3', 'xanh1', 'tre5']]];

  function plant(id, WD) {
    const C = CFG[id], K = C.K || 1, low = HK.R && HK.R.GFX && HK.R.GFX.lv === 'thap', R = HK.seeded(7700 + id.length * 131), sr = (a, b) => a + R() * (b - a), pick = a => a[(R() * a.length) | 0];
    const has = k => !!(SP.man && SP.man[k]), T = C.trees.filter(has), L = C.low.filter(has); if (!T.length) return 0;
    const D = WD.dbg || {}, wet = typeof D.inWater === 'function' ? (x, z, p) => { try { return D.inWater(x, z, p); } catch (e) { return false; } } : () => false;
    // ô lưới các ảnh sẵn có để tránh trùng: nhà / công trình (tránh rộng), cây (tránh hẹp)
    const G = 260, grid = new Map(), key = (i, j) => i * 100003 + j;
    for (const it of SP.items) { const k = key(Math.floor(it.x / G), Math.floor(it.z / G)); let a = grid.get(k); if (!a) grid.set(k, a = []); a.push(it); }
    const clash = (x, z) => {
      const i0 = Math.floor(x / G), j0 = Math.floor(z / G);
      for (let i = i0 - 2; i <= i0 + 2; i++) for (let j = j0 - 2; j <= j0 + 2; j++) { const a = grid.get(key(i, j)); if (!a) continue;
        for (const it of a) { const e = it.e || {}, d = hyp(it.x - x, it.z - z);
          if (e.k === 'build' && d < Math.max(260, e.w * it.s * 0.55)) return true;
          if ((e.k === 'tree' || e.k === 'bamboo') && d < 110 * K) return true; } }
      return false;
    };
    const rowsN = low ? ROWS.slice(0, 4) : ROWS, rowsS = low ? ROWS_S.slice(0, 5) : ROWS_S, add = [];
    // các chỗ người chơi có thể đứng sát mép (mỗi ~150 đv một điểm): camera đặt phía nam người ~1400 đv, cao ~1100
    const EDGE = [];
    if (C.kind === 'circle') { const n = Math.ceil(TAU * C.r / 150); for (let i = 0; i < n; i++) { const a = i / n * TAU, x = C.cx + Math.cos(a) * C.r, z = C.cz + Math.sin(a) * C.r; EDGE.push([x, z, WD.height(x, z)]); } }
    else { for (let x = C.x0; x <= C.x1; x += 150) EDGE.push([x, C.z0, 0], [x, C.z1, 0]); for (let z = C.z0; z <= C.z1; z += 150) EDGE.push([C.x0, z, 0], [C.x1, z, 0]); for (const e of EDGE) e[2] = WD.height(e[0], e[1]); }
    // ngọn cây cao nhất được phép ở (x, z): thấp hơn tia nhìn từ camera tới mọi người đứng sát mép phía bắc nó
    // (lệch ngang xa thì nới dần: cây ở rìa màn hình), để không che người và không thành tán lá khổng lồ sát camera
    const limitAt = (x, z) => {
      const y = WD.height(x, z); let lim = Infinity;
      for (const [ex, ez, ey] of EDGE) { const dx = Math.abs(x - ex), dz = z - ez; if (dx > 900 || dz <= 0 || dz > 1700 || (dz < 220 && dx > 150)) continue;   // cây ngay bên cạnh (cùng hàng ngang) thì không tính
        const l = 90 + 0.78 * dz - 40 - (y - ey) + Math.max(0, dx - 250) * 1.5; if (l < lim) lim = l; }
      return lim;
    };
    const topOf = (k, s) => { const e = SP.man[k]; return e.h * s * (SP.GROW[e.k] || 1) * (1 - e.ay); };
    const put = (k, x, z, s, alt) => { if (x < 60 || z < 60 || x > WD.W - 60 || z > WD.H - 60) return; if (wet(x, z, 140 * K) || clash(x, z) || (C.skip && C.skip(x, z))) return;
      // phía nam mép (gần camera): ngọn cây (kể cả độ cao sườn đồi) phải thấp hơn tia nhìn camera → người đứng sát mép
      const lim = limitAt(x, z);
      if (lim < Infinity) {
        if (lim < 60) return;
        const list = [k, ...(alt || [])].filter(has); let ok = null;
        for (const kk of list) { const t = topOf(kk, s); if (t <= lim) { ok = [kk, s]; break; } if (t * 0.7 <= lim) { ok = [kk, s * lim / t]; break; } }
        if (!ok) { const bush = ['bui2', 'bui3', 'bui4', 'bui5', 'lau2'].filter(b => has(b) && topOf(b, 0.9) <= lim); if (!bush.length) return; ok = [pick(bush), 0.9]; }
        k = ok[0]; s = ok[1];
      }
      const it = SP.add(k, x, z, { s, flip: R() < 0.5, block: false, raw: false }); if (it) { add.push(it); const g = key(Math.floor(x / G), Math.floor(z / G)); let a = grid.get(g); if (!a) grid.set(g, a = []); a.push(it); } };
    const kindFor = type => { if (Array.isArray(type)) { const a = type.filter(has); return a.length ? pick(a) : pick(L.length ? L : T); }
      return type === 'low' ? pick(L.length ? L : T) : type === 'mix' ? (R() < 0.5 ? pick(L.length ? L : T) : pick(T)) : pick(T); };
    if (C.kind === 'circle') {
      for (const [rows, isS] of [[rowsN, false], [rowsS, true]]) for (const [off, sc, type] of rows) {
        const rr = C.r + off * K, step = (low ? 250 : 205) * K / rr;
        for (let a = sr(0, step); a < TAU; a += step * sr(0.8, 1.2)) {
          if ((Math.sin(a) > 0.35) !== isS) continue;
          const r2 = rr + sr(-40, 40) * K, x = C.cx + Math.cos(a) * r2, z = C.cz + Math.sin(a) * r2;
          put(kindFor(type), x, z, sc * sr(0.85, 1.05) * (K > 1 ? 1.05 : 1), L);
        }
      }
    } else {
      for (const [offS, scS, typeS] of rowsS) {
        const oS = offS * K, step = (low ? 250 : 205) * K, x0 = C.x0 - 1100 * K, x1 = C.x1 + 1100 * K, n = Math.max(1, Math.round((x1 - x0) / step));
        for (let t = 0; t <= n; t++) { const u = (t + sr(-0.3, 0.3)) / n; put(kindFor(typeS), x0 + (x1 - x0) * u, C.z1 + oS + sr(-30, 30), scS * sr(0.85, 1.05), L); }
      }
      for (let ri = 0; ri < rowsN.length; ri++) {
        const [off, sc, type] = rowsN[ri];
        const o = off * K, x0 = C.x0 - o, x1 = C.x1 + o, z0 = C.z0 - o, z1 = C.z1 + o, step = (low ? 250 : 205) * K;
        const edge = (ax, az, bx, bz) => { const n = Math.max(1, Math.round(hyp(bx - ax, bz - az) / step)); for (let t = 0; t <= n; t++) { const u = (t + sr(-0.3, 0.3)) / n; put(kindFor(type), ax + (bx - ax) * u + sr(-30, 30), az + (bz - az) * u + sr(-30, 30), sc * sr(0.85, 1.05), L); } };
        edge(x0, z0, x1, z0); edge(x0, z0, x0, z1); edge(x1, z0, x1, z1);
      }
    }
    return add.length;
  }

  for (const id of Object.keys(CFG)) {
    const M = HK.MAPS && HK.MAPS[id]; if (!M || M._vienrung) continue;
    M._vienrung = true; const b0 = M.build;
    M.build = async function (WD) {
      let cap = null; const sb = SP.build;
      SP.build = function (scene, opt) { if (!cap) cap = { scene, opt, refl: SP.refl }; return sb.apply(this, arguments); };
      let r; try { r = await b0.apply(this, arguments); } finally { SP.build = sb; }
      try {
        if (!cap) return r;
        const all = SP.items, n0 = all.length, T0 = performance.now();
        const n = plant(id, WD);
        if (n) { const mine = all.slice(n0); SP.items = mine; SP.refl = cap.refl; try { sb.call(SP, cap.scene, cap.opt); } finally { SP.items = all; } }
        WD.vienRung = { n, ms: Math.round(performance.now() - T0) };
      } catch (e) { console.warn('vien_rung', id, e); }
      return r;
    };
  }
})(window.HK);
