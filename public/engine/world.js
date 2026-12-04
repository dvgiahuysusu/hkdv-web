/* =====================================================================
   world.js — khung bản đồ dùng chung cho mọi bản đồ:
   độ cao, lưới vật cản (ô 50), vật cản tròn đẩy mềm, tìm đường A*,
   khu vực (tên vùng), vùng sinh quái. Bản đồ cụ thể nằm trong maps/*.js
   và gọi HK.world.load(định nghĩa).
   ===================================================================== */
(function (HK) {
  'use strict';
  const C = 50;   // cạnh ô lưới vật cản
  const WD = HK.world = { W: 1, H: 1, C, gw: 1, gh: 1, grid: null, zones: [], regions: [], blockers: [], bk: new Map(), ground: null, map: null, spawn: { x: 0, z: 0 } };

  WD.height = () => 0;
  WD.load = async function (def) {
    WD.map = def; WD.W = def.W; WD.H = def.H;
    WD.gw = Math.ceil(def.W / C); WD.gh = Math.ceil(def.H / C); WD.grid = new Uint8Array(WD.gw * WD.gh);
    WD.zones = []; WD.regions = []; WD.blockers = []; WD.bk.clear(); WD.fade = [];
    if (def.height) WD.height = def.height;
    await def.build(WD);     // bản đồ tự dựng cảnh + đánh dấu vật cản (có thể chờ tải tài nguyên)
    WD.seal(WD.spawn.x, WD.spawn.z);
  };
  // chỉ giữ vùng trống nối liền với điểm xuất hiện; mọi túi kín (bị cây, nhà bao quanh) lấp thành vật cản
  WD.seal = function (sx, sz) {
    const gw = WD.gw, gh = WD.gh, G = WD.grid, seen = new Uint8Array(gw * gh);
    const st = nearestFree(Math.floor(sx / C), Math.floor(sz / C)); if (!st) return;
    const q = [st[1] * gw + st[0]]; seen[q[0]] = 1;
    while (q.length) { const k = q.pop(), i = k % gw, j = (k / gw) | 0;
      for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const ni = i + di, nj = j + dj; if (ni < 0 || nj < 0 || ni >= gw || nj >= gh) continue; const nk = nj * gw + ni; if (!seen[nk] && G[nk] !== 1) { seen[nk] = 1; q.push(nk); } } }
    let n = 0; for (let k = 0; k < G.length; k++) if (!seen[k] && G[k] !== 1) { G[k] = 1; n++; }
    if (WD.blocked(sx, sz)) { const c = nearestFree(Math.floor(sx / C), Math.floor(sz / C)); WD.spawn = { x: c[0] * C + C / 2, z: c[1] * C + C / 2 }; }
    WD.sealed = n;
  };
  // đứng trong vật cản (bị đẩy, lướt, tải chỗ cũ): kéo ra ô trống gần nhất
  WD.unstick = function (u) {
    if (!WD.grid || !WD.blocked(u.x, u.z)) return false;
    const c = nearestFree(Math.floor(u.x / C), Math.floor(u.z / C)); if (!c) return false;
    u.x = c[0] * C + C / 2; u.z = c[1] * C + C / 2; return true;
  };

  // ---- vật cản ----
  WD.cellAt = (x, z) => { const i = Math.floor(x / C), j = Math.floor(z / C); return (i < 0 || j < 0 || i >= WD.gw || j >= WD.gh) ? -1 : j * WD.gw + i; };
  WD.blocked = (x, z) => { if (!WD.grid) return false; const k = WD.cellAt(x, z); return k < 0 || WD.grid[k] === 1; };
  WD.blockCircle = (x, z, r, soft) => {
    for (let j = Math.floor((z - r) / C); j <= Math.floor((z + r) / C); j++) for (let i = Math.floor((x - r) / C); i <= Math.floor((x + r) / C); i++) {
      if (i < 0 || j < 0 || i >= WD.gw || j >= WD.gh) continue;
      if (Math.hypot(i * C + C / 2 - x, j * C + C / 2 - z) <= r) WD.grid[j * WD.gw + i] = 1;
    }
    if (soft !== false) WD.addBlocker(x, z, r);
  };
  WD.blockRect = (x, z, w, d, rot) => {   // hình chữ nhật xoay quanh tâm
    const c = Math.cos(rot || 0), s = Math.sin(rot || 0), R = Math.hypot(w, d) / 2;
    for (let j = Math.floor((z - R) / C); j <= Math.floor((z + R) / C); j++) for (let i = Math.floor((x - R) / C); i <= Math.floor((x + R) / C); i++) {
      if (i < 0 || j < 0 || i >= WD.gw || j >= WD.gh) continue;
      const px = i * C + C / 2 - x, pz = j * C + C / 2 - z, lx = px * c - pz * s, lz = px * s + pz * c;
      if (Math.abs(lx) <= w / 2 && Math.abs(lz) <= d / 2) WD.grid[j * WD.gw + i] = 1;
    }
  };
  WD.blockFn = fn => { for (let j = 0; j < WD.gh; j++) for (let i = 0; i < WD.gw; i++) if (fn(i * C + C / 2, j * C + C / 2)) WD.grid[j * WD.gw + i] = 1; };
  // vật cản tròn: đẩy nhẹ người/quái ra xa thân cây, nhà (tránh kẹt góc ô lưới)
  const BK = 400, bkey = (i, j) => i * 10007 + j;
  WD.addBlocker = (x, z, r) => { const b = { x, z, r }; WD.blockers.push(b); const k = bkey(Math.floor(x / BK), Math.floor(z / BK)); if (!WD.bk.has(k)) WD.bk.set(k, []); WD.bk.get(k).push(b); };
  WD.nearBlockers = (x, z) => { const out = [], i0 = Math.floor(x / BK), j0 = Math.floor(z / BK); for (let i = i0 - 1; i <= i0 + 1; i++) for (let j = j0 - 1; j <= j0 + 1; j++) { const l = WD.bk.get(bkey(i, j)); if (l) out.push(...l); } return out; };
  WD.free = (x, z) => !WD.blocked(x, z);

  // ---- di chuyển: trượt dọc vật cản ----
  WD.tryMove = function (u, nx, nz, fly) {
    if (fly || !WD.blocked(nx, nz)) { u.x = nx; u.z = nz; return true; }
    if (!WD.blocked(nx, u.z)) { u.x = nx; return true; }
    if (!WD.blocked(u.x, nz)) { u.z = nz; return true; }
    return false;
  };
  const push = (u, dx, dz, rad) => { for (const b of WD.nearBlockers(u.x, u.z)) { const ox = u.x - b.x, oz = u.z - b.z, od = Math.hypot(ox, oz); if (od < b.r + rad && od > 0.01) { dx += ox / od * 0.9; dz += oz / od * 0.9; } } return [dx, dz]; };
  WD.moveDir = function (u, dx, dz, sp, fly) {
    if (!fly) [dx, dz] = push(u, dx, dz, u.rad || 30);
    const n = Math.hypot(dx, dz) || 1; WD.tryMove(u, u.x + dx / n * sp, u.z + dz / n * sp, fly);
    u.x = HK.clamp(u.x, 60, WD.W - 60); u.z = HK.clamp(u.z, 60, WD.H - 60);
  };
  // bản 2: lực đẩy mềm của gốc cây chỉ được đẩy ngang (bỏ phần kéo lùi) nên không còn đứng rung tại chỗ;
  // nếu bước thẳng và trượt dọc đều bị chặn thì thử rẽ ±40°, ±80°
  WD.stepToward = function (u, tx, tz, sp) {
    let dx = tx - u.x, dz = tz - u.z; const d = Math.hypot(dx, dz); if (d < 1) return d;
    const fx = dx / d, fz = dz / d; let [px, pz] = push(u, 0, 0, u.rad || 30);
    const a = px * fx + pz * fz; if (a < 0) { px -= a * fx; pz -= a * fz; }
    const pm = u._pf ? 0.3 : 0.7, pl = Math.hypot(px, pz); if (pl > pm) { px *= pm / pl; pz *= pm / pl; }   // đang theo đường A* (u._pf): đẩy rất nhẹ, vì đường đã né vật cản
    dx = fx + px; dz = fz + pz;
    const n = Math.hypot(dx, dz) || 1, s = Math.min(sp, d); dx /= n; dz /= n;
    if (!WD.tryMove(u, u.x + dx * s, u.z + dz * s)) {
      for (const r of [0.7, -0.7, 1.4, -1.4]) { const c = Math.cos(r), sn = Math.sin(r), rx = dx * c - dz * sn, rz = dx * sn + dz * c;
        if (!WD.blocked(u.x + rx * s, u.z + rz * s)) { u.x += rx * s; u.z += rz * s; break; } }
    }
    u.theta = Math.atan2(dx, dz); return d;
  };

  // ---- tìm đường A* (8 hướng, không cắt góc), làm mượt bằng nhìn thẳng ----
  const cellFree = (i, j) => i >= 0 && j >= 0 && i < WD.gw && j < WD.gh && WD.grid[j * WD.gw + i] !== 1;
  function nearestFree(i, j) {
    if (cellFree(i, j)) return [i, j];
    for (let r = 1; r < 40; r++) for (let a = -r; a <= r; a++) for (const [x, y] of [[i + a, j - r], [i + a, j + r], [i - r, j + a], [i + r, j + a]]) if (cellFree(x, y)) return [x, y];
    return null;
  }
  WD.losFree = (x0, z0, x1, z1) => { const d = Math.hypot(x1 - x0, z1 - z0), n = Math.ceil(d / 20); for (let k = 1; k <= n; k++) { const t = k / n; if (WD.blocked(x0 + (x1 - x0) * t, z0 + (z1 - z0) * t)) return false; } return true; };
  // nhìn thẳng có bề ngang (đi được cả thân người, không sượt góc vật cản)
  WD.losWide = (x0, z0, x1, z1, w) => {
    const d = Math.hypot(x1 - x0, z1 - z0); if (d < 1) return true; w = w == null ? 24 : w;
    const ox = -(z1 - z0) / d * w, oz = (x1 - x0) / d * w;
    return WD.losFree(x0, z0, x1, z1) && WD.losFree(x0 + ox, z0 + oz, x1 + ox, z1 + oz) && WD.losFree(x0 - ox, z0 - oz, x1 - ox, z1 - oz);
  };
  // khoảng cách (ô) tới vật cản gần nhất, tối đa 4 — để đường đi giữ ở giữa lối, không men sát gốc cây/tường
  let CLR = null, CLRsum = -1;
  function clearance() {
    const gw = WD.gw, gh = WD.gh, Gd = WD.grid, N = gw * gh;
    let sum = 0; for (let k = 0; k < N; k += 7) sum = (sum * 31 + Gd[k] + k) | 0;
    if (CLR && CLR.length === N && sum === CLRsum) return CLR;
    const D = new Uint8Array(N).fill(4), q = new Int32Array(N); let h = 0, tl = 0;
    for (let k = 0; k < N; k++) if (Gd[k] === 1) { D[k] = 0; q[tl++] = k; }
    while (h < tl) { const k = q[h++], dk = D[k]; if (dk >= 3) continue; const i = k % gw, j = (k / gw) | 0;
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { const ni = i + di, nj = j + dj; if (ni < 0 || nj < 0 || ni >= gw || nj >= gh) continue; const nk = nj * gw + ni; if (D[nk] > dk + 1) { D[nk] = dk + 1; q[tl++] = nk; } } }
    CLR = D; CLRsum = sum; return D;
  }
  const PEN = [0, 2.2, 0.8, 0.25, 0];   // phụ phí mỗi bước theo độ sát vật cản
  WD.findPath = function (x0, z0, x1, z1) {
    const gw = WD.gw, gh = WD.gh;
    const s = nearestFree(Math.floor(x0 / C), Math.floor(z0 / C)), g = nearestFree(Math.floor(x1 / C), Math.floor(z1 / C)); if (!s || !g) return null;
    const N = gw * gh, D = clearance(), G = new Float32Array(N).fill(1e9), from = new Int32Array(N).fill(-1), closed = new Uint8Array(N);
    let hk = new Int32Array(1024), hf = new Float32Array(1024), hn = 0;
    const hpush = (k, f) => { if (hn === hk.length) { const a = new Int32Array(hn * 2), b = new Float32Array(hn * 2); a.set(hk); b.set(hf); hk = a; hf = b; }
      let i = hn++; while (i > 0) { const p = (i - 1) >> 1; if (hf[p] <= f) break; hk[i] = hk[p]; hf[i] = hf[p]; i = p; } hk[i] = k; hf[i] = f; };
    const hpop = () => { const top = hk[0]; hn--; if (hn > 0) { const k = hk[hn], f = hf[hn]; let i = 0;
      for (;;) { const l = 2 * i + 1, r = l + 1; let m = -1, mf = f; if (l < hn && hf[l] < mf) { m = l; mf = hf[l]; } if (r < hn && hf[r] < mf) { m = r; } if (m < 0) break; hk[i] = hk[m]; hf[i] = hf[m]; i = m; }
      hk[i] = k; hf[i] = f; } return top; };
    const sk = s[1] * gw + s[0], gk = g[1] * gw + g[0], hh = (i, j) => { const dx = Math.abs(i - g[0]), dz = Math.abs(j - g[1]); return Math.max(dx, dz) + 0.414 * Math.min(dx, dz); };
    G[sk] = 0; hpush(sk, hh(s[0], s[1])); let it = 0; const MAXIT = N * 3;
    while (hn && it++ < MAXIT) {
      const k = hpop(); if (closed[k]) continue; closed[k] = 1; if (k === gk) break;
      const i = k % gw, j = (k / gw) | 0;
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
        if (!di && !dj) continue; const ni = i + di, nj = j + dj; if (!cellFree(ni, nj)) continue;
        if (di && dj && (!cellFree(i + di, j) || !cellFree(i, j + dj))) continue;
        const nk = nj * gw + ni; if (closed[nk]) continue;
        const ng = G[k] + (di && dj ? 1.414 : 1) + PEN[D[nk]];
        if (ng < G[nk]) { G[nk] = ng; from[nk] = k; hpush(nk, ng + hh(ni, nj)); }
      }
    }
    if (from[gk] < 0 && gk !== sk) return null;
    const pts = []; for (let k = gk; k >= 0; k = from[k]) pts.push([(k % gw) * C + C / 2, ((k / gw) | 0) * C + C / 2]);
    pts.reverse(); if (cellFree(Math.floor(x1 / C), Math.floor(z1 / C))) pts[pts.length - 1] = [x1, z1];
    // làm mượt: chỉ nối thẳng khi lối đủ rộng cho cả thân người
    const out = []; let a = [x0, z0];
    for (let k = 0; k < pts.length; k++) if (k === pts.length - 1 || !WD.losWide(a[0], a[1], pts[k + 1][0], pts[k + 1][1], 22)) { out.push(pts[k]); a = pts[k]; }
    return out.map(([x, z]) => ({ x, z }));
  };
  // điểm đứng nói chuyện với NPC: ô trống quanh NPC, nối được tới chỗ người chơi, ưu tiên phía trước (z+) và gần người chơi
  WD.standNear = function (nx, nz, hx, hz) {
    let best = null, bs = 1e18;
    for (const r of [120, 160, 90, 210]) for (let a = 0; a < 16; a++) {
      const t = a / 16 * Math.PI * 2, x = nx + Math.sin(t) * r, z = nz + Math.cos(t) * r;
      if (WD.blocked(x, z) || !WD.losFree(x, z, nx + Math.sin(t) * 55, nz + Math.cos(t) * 55)) continue;   // không đứng cách NPC một bức tường
      const sc = Math.hypot(x - hx, z - hz) + (1 - Math.cos(t)) * 60 + (r - 120) * 2;
      if (sc < bs) { bs = sc; best = { x, z }; }
    }
    return best;
  };

  // ---- vật che nhân vật tự mờ (như VLTK2): mỗi vật = { x, z, h, r, set(độ đục) } ----
  WD.fade = [];
  WD.FADE_TO = 0.3;   // bản 9.15: vật che nhân vật mờ đi 70% (còn 30%)
  // shader "lưới chấm": bỏ bớt điểm ảnh theo độ đục, không cần sắp xếp trong suốt
  const DITHER = 'float hkB2(vec2 a){ a = floor(a); return fract(dot(a, vec2(0.5, a.y * 0.75))); }\nfloat hkB4(vec2 a){ return hkB2(0.5 * a) * 0.25 + hkB2(a); }\n';
  // perInstance = true: độ đục theo từng bản sao (thuộc tính aFade); ngược lại dùng uniform uFade
  WD.ditherMat = function (mat, perInstance, U) {
    mat.onBeforeCompile = sh => {
      if (perInstance) sh.vertexShader = 'attribute float aFade; varying float vFade;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvFade = aFade;');
      else { sh.uniforms.uFade = U; sh.vertexShader = 'uniform float uFade; varying float vFade;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvFade = uFade;'); }
      sh.fragmentShader = 'varying float vFade;\n' + DITHER + sh.fragmentShader.replace('#include <alphatest_fragment>', '#include <alphatest_fragment>\nif (vFade < 0.999 && hkB4(gl_FragCoord.xy) > vFade) discard;');
    };
    mat.customProgramCacheKey = () => 'dither' + (perInstance ? 'I' : 'U') + (mat.alphaTest > 0 ? 'a' : '') + (mat.vertexColors ? 'v' : '');
    return mat;
  };
  WD.updateFade = function (hx, hz, hy, dt) {
    if (!WD.fade.length) return;
    const R = HK.R, hp = R.toScreen(hx, hy + 90, hz), cy = Math.sin(HK.cam.yaw), cz = Math.cos(HK.cam.yaw), k = Math.min(1, dt / 120);
    for (const o of WD.fade) {
      let tgt = 1; const dx = o.x - hx, dz = o.z - hz;
      if (Math.abs(dx) < 1400 && Math.abs(dz) < 1400 && dx * cy + dz * cz > 12) {   // vật nằm giữa nhân vật và camera (nhân vật phải ở hẳn phía sau gốc vật mới mờ)
        const b = R.toScreen(o.x, 0, o.z), t = R.toScreen(o.x, o.h, o.z), s = R.toScreen(o.x + o.r * cz, o.h * 0.5, o.z - o.r * cy);
        if (b.ok && t.ok && hp.y > t.y - 10 && hp.y < b.y + 40 && Math.abs(hp.x - b.x) < Math.abs(s.x - b.x) + 20) tgt = WD.FADE_TO;
      }
      if (o.f == null) o.f = 1;
      if (o.f !== tgt) { o.f += (tgt - o.f) * k; if (Math.abs(o.f - tgt) < 0.02) o.f = tgt; o.set(o.f); }
    }
  };

  // ---- vùng ----
  WD.zoneAt = (x, z) => { let best = null; for (const zn of WD.zones) { const d = Math.hypot(zn.x - x, zn.z - z); if (d < zn.r && (!best || zn.r < best.r)) best = zn; } return best; };
  WD.regionAt = (x, z) => WD.regions.find(r => r.test(x, z)) || null;

  // ---- chạm màn hình -> điểm trên mặt đất ----
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  WD.pickGround = (cx, cy) => { if (!WD.ground) return null; ndc.set(cx / innerWidth * 2 - 1, -(cy / innerHeight) * 2 + 1); ray.setFromCamera(ndc, HK.R.camera); const h = ray.intersectObject(WD.ground, false)[0]; return h ? h.point : null; };
})(window.HK);
