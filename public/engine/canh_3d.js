/* =====================================================================
   bản 373: CẢNH 3D — bước đầu chuyển game sang 3D (chủ dự án 13/11/2026)
   ---------------------------------------------------------------------
   1. Mô hình 3D tĩnh thay ảnh cảnh vật:
      HK.BC.MODELS['<khoá ảnh>'] = { glb: 'glb3d/<tên>', w, h, rot, rotJit, light, tint }
      Mọi chỗ bản đồ đặt ảnh '<khoá ảnh>' (SP.add) sẽ hiện mô hình 3D thay vào (một mẫu, nhân bản bằng InstancedMesh):
        w     cạnh dài nhất của chân mẫu (đv game × tỉ lệ ảnh; mặc định k × bề ngang ảnh, k = 0,8)   h  chiều cao (bỏ trống = theo w)
        rot   góc quay gốc (rad, mặc định 0 = mặt trước nhìn về phía máy quay)   rotJit  lệch góc ngẫu nhiên (mặc định 0,25)
        light hệ số sáng (mặc định 0,62 như NPC)   tint  lệch độ sáng ngẫu nhiên giữa các bản sao (mặc định 0,08)
      Mô hình tải xong mới ẩn ảnh cũ; tải lỗi thì giữ ảnh. Vật cản đi lại vẫn theo ảnh (chân đế trong spr.json).
      Mô hình đổ bóng thật theo đèn mặt trời và nhận bóng.
   2. Máy quay xoay được (kéo một ngón / chuột, phím Q E), giới hạn góc:
      bật theo bản đồ: HK.BC.XOAY.add('<mã bản đồ>'), hoặc thử: localStorage 'hk.xoayCam' = '1'.
      Ảnh cây / cỏ còn lại tự xoay theo máy quay (engine/sprites.js, uYaw).
   3. HK.BC.exportMap(): danh sách vật đặt trên bản đồ hiện tại (JSON) — để chuyển sang Godot sau này.
   ===================================================================== */
(function (HK) {
  'use strict';
  const BC = HK.BC = { MODELS: {}, XOAY: new Set(), SAT: 0.72, yawMax: 0.8, pitchMin: 0.5, pitchMax: 0.9, groups: [], stat: {} };
  const ls = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const mapId = () => (HK.net && HK.net.mapId) || '';
  BC.xoayOn = () => ls('hk.xoayCam') === '1' || BC.XOAY.has(mapId());

  // ---------------- máy quay ----------------
  function wrapCam() {
    const R = HK.R; if (!R || !R.updateCamera || R._bc) return false; R._bc = true;
    const u0 = R.updateCamera;
    R.updateCamera = function () {
      const cam = HK.cam, on = BC.xoayOn(), film = HK.input && HK.input.enabled === false;
      if (!film) {
        cam.fixed = !on;
        if (on) { cam.yaw = HK.clamp(cam.yaw, -BC.yawMax, BC.yawMax); cam.pitch = HK.clamp(cam.pitch, BC.pitchMin, BC.pitchMax); }
        else if (cam.yaw) cam.yaw = Math.abs(cam.yaw) < 0.002 ? 0 : cam.yaw * 0.85;   // tắt xoay: trả về góc gốc
      }
      if (HK.SP && HK.SP.U && HK.SP.U.uYaw) HK.SP.U.uYaw.value = cam.yaw || 0;
      return u0.apply(this, arguments);
    };
    return true;
  }
  if (!wrapCam()) { const t = setInterval(() => { if (wrapCam()) clearInterval(t); }, 200); }

  // ---------------- mô hình tĩnh ----------------
  const hash = (x, z, k) => { const v = Math.sin(x * 12.9898 + z * 78.233 + k * 37.719) * 43758.5453; return v - Math.floor(v); };
  async function proto(cfg) {     // gộp mọi lưới của tệp về khung chuẩn: tâm đáy ở gốc, mặt trước +Z
    const P = await HK.GLB.load(cfg.glb), J = P.J, out = [];
    const W = new Map(), mat = n => { const M = new THREE.Matrix4(); if (n.matrix) M.fromArray(n.matrix); else M.compose(new THREE.Vector3().fromArray(n.translation || [0, 0, 0]), new THREE.Quaternion().fromArray(n.rotation || [0, 0, 0, 1]), new THREE.Vector3().fromArray(n.scale || [1, 1, 1])); return M; };
    const walk = (i, PM) => { const n = J.nodes[i], M = PM.clone().multiply(mat(n)); W.set(i, M); for (const c of n.children || []) walk(c, M); };
    for (const r of P.roots) walk(r, new THREE.Matrix4());
    const box = new THREE.Box3();
    for (const [ni, M] of W) {
      const n = J.nodes[ni]; if (n.mesh == null) continue;
      P.geos[n.mesh].forEach(gp => {
        if (!gp) return; const g = gp.g.clone(); g.deleteAttribute('skinIndex'); g.deleteAttribute('skinWeight'); g.applyMatrix4(M); g.computeBoundingBox(); box.union(g.boundingBox);
        const m0 = P.matOf(gp.mat, false, gp.vc), m = m0.clone(); m.color = m0.color.clone().multiplyScalar(cfg.light != null ? cfg.light : 0.62); m.vertexColors = gp.vc;
        // dịu màu cho hợp tông tranh của game (mẫu Tripo màu rất rực): pha xám theo BC.SAT (0 xám hẳn … 1 giữ nguyên)
        const sat = cfg.sat != null ? cfg.sat : BC.SAT;
        m.onBeforeCompile = sh => { sh.uniforms.uSat = { value: sat }; sh.fragmentShader = 'uniform float uSat;\n' + sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb = mix(vec3(dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114))), diffuseColor.rgb, uSat);'); };
        m.customProgramCacheKey = () => 'bc3s' + sat;
        out.push({ g, m });
      });
    }
    const c = box.getCenter(new THREE.Vector3()), sz = box.getSize(new THREE.Vector3());
    for (const o of out) { o.g.translate(-c.x, -box.min.y, -c.z); o.g.computeBoundingSphere(); }
    return { parts: out, size: sz };
  }
  async function place(scene, key, rec, cfg, token) {
    let pr; try { pr = await proto(cfg); } catch (e) { console.warn('cảnh 3D: không tải được', cfg.glb, e.message); BC.stat[key] = 'lỗi'; return; }
    if (token !== BC.token || !rec.meshes[0] || !rec.meshes[0].parent) return;   // đã đổi bản đồ
    const L = rec.list, e = rec.e, n = L.length, WD = HK.world;
    const M = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), s = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), col = new THREE.Color();
    const meshes = pr.parts.map(({ g, m }) => { const im = new THREE.InstancedMesh(g, m, n); im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; return im; });
    L.forEach((it, i) => {
      const wT = cfg.w ? cfg.w * it.s : e.w * it.s * (cfg.k || 0.8), k = wT / Math.max(pr.size.x, pr.size.z, 1), kh = cfg.h ? cfg.h * it.s / Math.max(pr.size.y, 1) : k;
      const j = 1 + (hash(it.x, it.z, 1) - 0.5) * 0.18;
      const ang = (cfg.rot || 0) + (hash(it.x, it.z, 2) - 0.5) * 2 * (cfg.rotJit != null ? cfg.rotJit : 0.25) + (it.flip ? Math.PI * (cfg.flipTurn || 0) : 0);
      q.setFromAxisAngle(up, ang); v.set(it.x, WD.height(it.x, it.z) + (it.o.y || 0), it.z); s.set(k * j * (it.flip && !cfg.flipTurn ? -1 : 1), kh * j, k * j);
      M.compose(v, q, s); const b = 1 + (hash(it.x, it.z, 3) - 0.5) * 2 * (cfg.tint != null ? cfg.tint : 0.08); col.setRGB(b, b, b);
      for (const im of meshes) { im.setMatrixAt(i, M); im.setColorAt(i, col); }
    });
    for (const im of meshes) { im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; scene.add(im); }
    for (const m of rec.meshes) m.visible = false; if (rec.shadow) rec.shadow.visible = false;   // ẩn ảnh phẳng
    rec.m3 = meshes; BC.groups.push(...meshes); BC.stat[key] = n + ' bản sao';
  }
  BC.token = {};
  BC.apply = function (scene) {     // gọi sau mỗi lần SP.build (một bản đồ có thể dựng ảnh nhiều đợt)
    BC.scene = scene; const by = HK.SP && HK.SP.byKey; if (!by) return;
    for (const key of Object.keys(BC.MODELS)) { const r = by[key]; if (r && !r.bc && r.e.k !== 'flat') { r.bc = true; place(scene, key, r, BC.MODELS[key], BC.token); } }
  };
  BC.refresh = function () {        // nạp lại sau khi đổi HK.BC.MODELS
    for (const m of BC.groups) if (m.parent) m.parent.remove(m); BC.groups = []; BC.stat = {}; BC.token = {};
    const by = HK.SP.byKey; for (const k in by) { const r = by[k]; r.bc = false; for (const m of r.meshes) m.visible = true; if (r.shadow) r.shadow.visible = HK.SP.SH.vis(); }
    BC.apply(BC.scene);
  };
  function wrapBuild() {
    const SP = HK.SP; if (!SP || !SP.build || SP._bc) return false; SP._bc = true;
    const b0 = SP.build; SP.build = function (scene) { const r = b0.apply(this, arguments); try { BC.apply(scene); } catch (e) { console.warn('cảnh 3D', e); } return r; };
    const c0 = SP.clear; SP.clear = function () { BC.token = {}; BC.groups = BC.groups.filter(m => m.parent); BC.stat = {}; return c0.apply(this, arguments); };
    return true;
  }
  if (!wrapBuild()) { const t = setInterval(() => { if (wrapBuild()) clearInterval(t); }, 200); }

  // ---------------- xuất dữ liệu bản đồ (cho Godot) ----------------
  BC.exportMap = function () {
    const SP = HK.SP, out = { map: mapId(), items: [] };
    for (const it of SP.items) { const e = SP.man[it.key]; out.items.push({ key: it.key, kind: e && e.k, x: Math.round(it.x), z: Math.round(it.z), s: +it.s.toFixed(3), flip: !!it.flip, y: it.o.y || 0 }); }
    return out;
  };
})(window.HK);
