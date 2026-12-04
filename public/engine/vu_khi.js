/* =====================================================================
   vu_khi.js — bản 291: MẪU VŨ KHÍ RIÊNG THEO BẬC (chủ dự án tự làm mẫu, gửi .glb gộp nhiều món)
   - Mỗi phái một gói: assets/vk/<phái>.wasm (hình học từng bậc, đã căn trục dài theo +X, chỗ cầm ở gốc toạ độ,
     cỡ khớp vũ khí VLTK2 của phái) + assets/vk/<phái>.webp (ảnh màu dùng chung). Gói tạo bằng công cụ tách mẫu
     (xem claude/vu_khi_mau.md).
   - Vũ khí trên tay đổi theo BẬC của món đang mang (10 bậc Mộc Lan → Long Lân, TB.tierOf(cấp món)); gói ít mẫu hơn
     10 thì mỗi mẫu dùng cho vài bậc liền nhau. Chưa mang vũ khí: mẫu bậc 1.
   - Phẩm của món KHÔNG đổi màu vũ khí (bản 299, theo chủ dự án); hiệu ứng phát sáng theo phẩm sẽ thêm sau.
   - Cỡ: mỗi phái có sx (co dài) / sr (co bề ngang) — côn Phù Đổng 0.6 / 0.36.
   - Áp cho mọi mô hình dùng gói động tác của phái (nhân vật, màn tạo / chọn nhân vật, người chơi khác, quái mặc đồ phái).
   - Bản 302: Phù Đổng mượn dáng cầm thương Dương Gia (gói assets/ani/r17.wasm): đứng, đi, chạy, đánh thường, bị đánh.
   Tắt: localStorage 'hk.vkMau' = '0'.
   ===================================================================== */
(function (HK) {
  'use strict';
  if (!HK || HK.VKH) return;
  const VL = HK.VL; if (!VL || !VL.loadPack) return;
  const off = () => { try { return localStorage.getItem('hk.vkMau') === '0'; } catch (_) { return false; } };
  const VK = HK.VKH = {
    // phái → gói mẫu (n: số mẫu trong gói, xếp từ bậc thấp tới cao)
    FAC: {
      phudong: { file: 'vk/phudong', n: 10, sx: 0.6, sr: 0.36, pose: 17 },
      lackiem: { file: 'vk/lackiem', n: 10, sr: 0.75 },   // bản 304: kiếm, dài như kiếm VLTK2 Côn Lôn (132), cầm ở chuôi
      thanthi: { file: 'vk/thanthi', n: 10, sr: 0.85,
        // bản 339: thế đứng gốc (bút Võ Đang) giấu tay cầm bút ra sau lưng → nhìn từ trước như không cầm vũ khí. Khi đứng, đưa tay cầm bút ra trước hông (IK một tay), bút chếch lên.
        hold: { keys: ['st', 'idle'], one: true, grip: [-17, -40, 16], dir: [-0.12, 0.70, 0.70] } },   // bản 304: bút, dài như bút VLTK2 Võ Đang (101)
      tranlinh: { file: 'vk/tranlinh', n: 10, sr: 0.8 },   // bản 317: pháp trượng bùa, dài 96 như vũ khí Minh Giáo r26, đầu bùa về +X
      truclam: { file: 'vk/truclam', n: 10, sr: 0.7 },     // bản 317: thiền trượng đèn lồng, dài 210, cầm giữa thân (43%)
      thanco: { file: 'vk/thanco', n: 10, att: 32, attBone: { 3: 35 }, rot: [-1.57, 0, -1.57, 'ZYX'],
        // bản 341 (chủ dự án): bỏ thế cầm nỏ hai tay dựng bằng IK. Đứng / nghỉ / đi / chạy / bị đánh lấy của Cổ Sư (gói r21) và nỏ gắn đúng chỗ Cổ Sư mang vũ khí (xương vũ khí tay phải);
        // đánh thường, bạo kích và chiêu thức giữ động tác Đường Môn châm (gói r6), nỏ nằm dọc cẳng tay như cũ.
        pose: 21, poseK: ['st', 'idle', 'run', 'wlk', 'hit'],
        // trong các động tác của Cổ Sư, nỏ gắn cứng theo bàn tay như móng vuốt Cổ Sư: thân nỏ chĩa theo hướng cẳng tay → ngón tay, nằm trên mu bàn tay, cánh nỏ song song lòng bàn tay.
        // along: lùi / tiến dọc cẳng tay tính từ cổ tay; back: nhấc lên phía mu bàn tay (đơn vị thân nam, tự co theo chiều dài tay); K[mẫu]: đưa mẫu nỏ về hệ thân nỏ (X dọc thân, Y mặt trên, Z dọc cánh)
        // đứng thủ thế / bị đánh: nỏ nằm thẳng theo tay. Đứng nghỉ, đi, chạy (tay buông dọc người): nỏ chếch ra ngoài và nghiêng cánh để không chìm vào vạt áo, nhìn từ trước vẫn thấy.
        grip: { along: 8.1, back: 3, keys: { idle: { back: 4, pitch: 0.35, roll: 0.6 }, wlk: { back: 4, pitch: 0.35, roll: 0.6 }, run: { back: 4, pitch: 0.35, roll: 0.6 } },
          K: [[0.8967,0.3656,-0.2495,0.0,-0.351,0.9307,0.1027,0.0,0.2698,-0.0045,0.9629,0.0,1.2255,-3.3563,-0.5142,1.0],[0.9016,0.3626,-0.236,0.0,-0.3489,0.9319,0.099,0.0,0.2558,-0.0069,0.9667,0.0,1.0584,-2.2015,0.6609,1.0],[0.8997,0.3697,-0.2321,0.0,-0.3483,0.9285,0.1288,0.0,0.2631,-0.035,0.9641,0.0,-1.3797,2.3719,-1.5707,1.0],[0.8941,0.3873,-0.2249,0.0,-0.3581,0.9198,0.1606,0.0,0.269,-0.0631,0.9611,0.0,-1.2754,2.1399,-1.3852,1.0],[0.8825,0.3978,-0.251,0.0,-0.3647,0.9157,0.169,0.0,0.297,-0.0576,0.9531,0.0,2.0569,-0.4068,6.5879,1.0],[0.9128,0.3576,-0.1972,0.0,-0.3546,0.9336,0.0515,0.0,0.2025,0.0229,0.979,0.0,-1.211,2.3108,-1.4154,1.0],[0.9049,0.3661,-0.2172,0.0,-0.3629,0.9302,0.0557,0.0,0.2224,0.0285,0.9745,0.0,-1.2278,2.1114,-1.5567,1.0],[0.9076,0.3652,-0.2072,0.0,-0.3563,0.9309,0.0803,0.0,0.2223,0.0009,0.975,0.0,1.411,0.5944,7.2268,1.0],[0.9034,0.3817,-0.1954,0.0,-0.3617,0.9231,0.1307,0.0,0.2302,-0.0474,0.972,0.0,0.8442,-1.7027,0.5776,1.0],[0.8903,0.4086,-0.2009,0.0,-0.3957,0.9127,0.1023,0.0,0.2252,-0.0116,0.9743,0.0,1.0508,-0.9712,2.6819,1.0]] },
        frame: { mode: 'arm', bones: { 0: [35, 15], 1: [35, 15], 2: [35, 16], 3: [35, 4] } },   // bản 335: hướng = bàn tay − khuỷu (15 nam / 4 nữ), nỏ dọc theo cẳng tay (khi ra chiêu);   // bản 321: nỏ nằm dọc theo cổ tay (trục cẳng tay), cánh nỏ ngang — chủ dự án: "cầm nỏ phải dọc theo cổ tay"
        attRel: [0.0031, 0.0008, -4.3776, 0, 0.956, -4.2558, -0.0002, 0, 3.9488, 1.0334, 0.0037, 0, -4.8733, 6.5657, -0.2024, 1] },   // bản 317: nỏ; gói Đường Môn (r6) không có vũ khí trên tay → mượn chỗ gắn tay phải của kiếm r32
      xichquy: { file: 'vk/xichquy', n: 10, sr: 0.8 },   // bản 318: liềm, dài 150 theo cán, cầm 22% gần đuôi cán (gói r20)
      thanhphu: { file: 'vk/thanhphu', n: 10, sr: 0.8 },  // bản 318: đại đao cong, dài 200, cầm 26% (gói r25)
      bachthao: { file: 'vk/bachthao', n: 10 }   // bản 322: cầm quạt theo đúng cách cầm kiếm Nga My (gói r8): chuôi quạt trong nắm tay, quạt chĩa theo hướng lưỡi kiếm
    },   // sx: co dài, sr: co bề ngang (bản 299: côn to quá)
    GLOW: [null, null, null, null, null],   // bản 299: phẩm KHÔNG đổi màu vũ khí (hiệu ứng phát sáng theo phẩm làm sau)
    packs: {}, failT: {}, err: {}, BAN: '396'
  };
  // ---- tuyến động tác (r<vl>.wasm) → phái ----
  let R2F = null;
  const routeFac = r => {
    if (!R2F) { R2F = {}; for (const [f, F] of Object.entries(HK.FACTIONS || {})) for (const ro of Object.values(F.routes || {})) if (ro && ro.vl != null) R2F[ro.vl] = f; }
    return R2F[r];
  };
  const lp0 = VL.loadPack;
  VL.loadPack = function (route, body) { return Promise.resolve(lp0.apply(this, arguments)).then(P => { if (P && typeof P === 'object') { P._route = route; P._body = body; } return P; }); };
  // ---- bản 302: dáng cầm mượn gói lưu phái khác (Phù Đổng cầm côn như Dương Gia cầm thương — gói r17) ----
  // đứng, đi, chạy, đánh thường, bị đánh lấy từ gói dáng cầm; chiêu thức (k…) giữ động tác của phái, vũ khí đổi chỗ gắn theo động tác đang chạy
  const POSE_K = ['st', 'idle', 'run', 'wlk', 'at0', 'at1', 'crit', 'hit'];
  const attach = wp => (wp || []).map(w => ({ b: w.bone, S: new THREE.Matrix4().fromArray(w.Sm) }));
  function pose(a, P, route) {
    const tok = a._vkPoseTok = {}; a._vkA = null; a._vkB = null; a._vkUse = null;
    const waitW = (Q, n) => new Promise(r => { const t = () => (a.wpn.length || n-- <= 0) ? r(Q) : setTimeout(t, 100); t(); });   // chờ vũ khí tự dựng (attach0) xong
    Promise.resolve(lp0.call(VL, route, P._body)).then(Q => waitW(Q, 900)).then(Q => {
      if (a._vkPoseTok !== tok || !Q || Q.nb !== a.nb || off() || !a.wpn.length) return;
      const ex = Object.assign({}, a.extra || {}); const PK = (VK.FAC[(a._vk || {}).fac] || {}).poseK || POSE_K; for (const k of PK) if (Q.anims[k]) ex[k] = Q.anims[k]; if (PK.includes('idle') && !Q.anims.idle && Q.anims.st) ex.idle = Q.anims.st; if (PK.includes('wlk') && !Q.anims.wlk && Q.anims.run) ex.wlk = Q.anims.run;   // bản 338: gói mượn thiếu động tác thì dùng động tác gần nhất, khỏi lẫn dáng cũ
      a.extra = ex; a._vkA = attach(Q.wp); const PC = VK.FAC[(a._vk || {}).fac] || {}; if (PC.poseM || PC.poseRot || PC.poseOff) { const M = PC.poseM ? new THREE.Matrix4().set(...PC.poseM.slice(0, 3), 0, ...PC.poseM.slice(3, 6), 0, ...PC.poseM.slice(6, 9), 0, 0, 0, 0, 1) : new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...(PC.poseRot || [0, 0, 0]))); if (PC.poseOff) M.setPosition(PC.poseOff[0], PC.poseOff[1], PC.poseOff[2]); a._vkA.forEach(t => t.S.multiply(M)); } a._vkB = a.wpn.map(w => ({ b: w.b, S: w.S }));
      if (a.cur && a.cur.loop) { const n = a.cur.name; a.cur = null; a.play(n, true); }
    }).catch(e => console.warn('vu_khi dáng cầm', e));
  }

  // ---- đọc gói ----
  function load(fac) {
    const C = VK.FAC[fac]; if (!C) return Promise.resolve(null);
    if (VK.packs[fac]) return VK.packs[fac];
    if (VK.packs[fac] === null && Date.now() - (VK.failT[fac] || 0) < 20000) return Promise.resolve(null);
    // bản 340: mạng thật hay rớt một vài tệp — thử lại 4 lần (0,8 / 2 / 4 / 8 giây) trước khi chịu thua; chịu thua rồi thì 20 giây sau lần gọi kế vẫn thử lại
    const get = n => fetch(VL.base + C.file + '.wasm?v=5').then(r => { if (!r.ok) throw new Error('Không tải được mẫu vũ khí ' + fac + ' (' + r.status + ')'); return r.arrayBuffer(); })
      .catch(e => { if (n >= 4) throw e; return new Promise(res => setTimeout(res, [800, 2000, 4000, 8000][n])).then(() => get(n + 1)); });
    return VK.packs[fac] = get(0).then(buf => {
      const n = new DataView(buf).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), base = 4 + n;
      const tex = new THREE.TextureLoader().load(VL.base + C.file + '.webp?v=3'); tex.flipY = false; tex.encoding = THREE.sRGBEncoding; tex.anisotropy = 4;
      const items = head.items.map(it => {
        let o = base + it.o; const take = (T, k) => { const a = new T(buf, o, k); o += a.byteLength; o += (4 - o % 4) % 4; return a; };
        const p = take(Float32Array, it.nv * 3), nr = take(Float32Array, it.nv * 3), uv = take(Float32Array, it.nv * 2), ix = take(it.i32 ? Uint32Array : Uint16Array, it.ni);
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nr, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(new THREE.BufferAttribute(ix, 1));
        if (C.sx || C.sr) { const kx = C.sx || 1, kr = C.sr || 1; for (let i = 0; i < p.length; i += 3) { p[i] *= kx; p[i + 1] *= kr; p[i + 2] *= kr; let x = nr[i] / kx, y = nr[i + 1] / kr, z = nr[i + 2] / kr, l = Math.hypot(x, y, z) || 1; nr[i] = x / l; nr[i + 1] = y / l; nr[i + 2] = z / l; } }
        g.computeBoundingBox(); g.computeBoundingSphere(); return { tier: it.tier, g };
      });
      return { items, tex, mats: {} };
    }).catch(e => { console.warn('vu_khi', e); VK.packs[fac] = null; VK.failT[fac] = Date.now(); VK.err[fac] = String(e && e.message || e); return null; });
  }
  const mat = (pk, q) => pk.mats[q] || (pk.mats[q] = (() => {
    const m = new THREE.MeshLambertMaterial({ map: pk.tex, side: THREE.DoubleSide });
    const c = VK.GLOW[q]; if (c) { m.emissive = new THREE.Color(c); m.emissiveIntensity = q >= 4 ? 0.32 : 0.24; }
    return m;
  })());
  // bậc 0..9 → mẫu trong gói
  const pickItem = (pk, n, tier) => pk.items[Math.max(0, Math.min(pk.items.length - 1, Math.floor((tier || 0) * n / 10)))];

  // ---- gắn vào một mô hình (VLActor) ----
  function apply(a) {
    const W = a._vk; if (!W || off()) return;
    load(W.fac).then(pk => {
      if (!pk) { if (a._vk === W && (a._vkTry = (a._vkTry | 0) + 1) <= 5) setTimeout(() => { if (a._vk === W) apply(a); }, 21000); return; }
      if (a._vk !== W || !a.wpn || !a.wpn.length) return;
      const it = pickItem(pk, VK.FAC[W.fac].n, W.tier), m = mat(pk, W.q | 0), bb = it.g.boundingBox;
      for (const w of a.wpn) { w.o.geometry = it.g; w.o.material = m; } a._vkIt = pk.items.indexOf(it);
      if (a.W) for (const w of a.W) { w.tip = new THREE.Vector3(bb.max.x * 0.97, 0, 0); w.base = new THREE.Vector3(bb.max.x * 0.45, 0, 0); }
      a._vkOn = W;
    });
  }
  VK.set = (a, tier, q) => { if (!a || !a._vk) return; a._vk = Object.assign({}, a._vk, { tier: tier | 0, q: q | 0 }); apply(a); };
  // phái không cầm vũ khí trong gói gốc (Thần Cơ – Đường Môn ném ám khí): dựng một vật trên tay, mượn ma trận gắn tay của gói khác
  function attach0(a, P, route) {
    const W = a._vk;
    Promise.resolve(lp0.call(VL, route, P._body)).then(Q => {
      if (!a._vk || a._vk.fac !== W.fac || !Q || Q.nb !== a.nb || !Q.wp || !Q.wp.length || a.wpn.length) return;   // bản 340: so theo phái — trước so đúng đối tượng _vk nên hễ VK.set chạy trước khi gói mượn tải xong (nhân vật trong game, mạng thật) là nỏ không bao giờ được gắn
      const w = Q.wp[0], ob = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshLambertMaterial());
      ob.matrixAutoUpdate = false; ob.castShadow = true; ob.frustumCulled = false; a.mesh.add(ob);
      const C = VK.FAC[W.fac], S = new THREE.Matrix4().fromArray(w.Sm);
      if (C.attRel && C.attBone && C.attBone[P._body] != null) S.premultiply(new THREE.Matrix4().fromArray(C.attRel));   // xương 36 tính theo xương bàn tay 35 (đo ở dáng kiếm r32 thân nữ) const RT = (C.rotB && C.rotB[P._body]) || C.rot; if (RT) S.multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(RT[0], RT[1], RT[2], RT[3] || 'XYZ')));
      const bn = (C.attBone && C.attBone[P._body] != null) ? C.attBone[P._body] : w.bone;   // thân nữ (3) của gói r6 không động xương vũ khí 36 → gắn vào xương bàn tay 35
      a.wpn.push({ o: ob, b: bn, S }); a.W.push({ g: ob, tip: new THREE.Vector3(60, 0, 0), base: new THREE.Vector3(20, 0, 0) });
      apply(a);
    }).catch(e => { console.warn('vu_khi gắn tay', e); if ((a._vkTry0 = (a._vkTry0 | 0) + 1) <= 4) setTimeout(() => { if (a._vk && a._vk.fac === W.fac && !a.wpn.length) attach0(a, P, route); }, 2500 * a._vkTry0); });   // bản 340: tải hỏng thì thử lại
  }
  // cầm 2 tay (song quạt): thêm một món y hệt vào tay trái, mượn ma trận gắn tay trái (xương 32) của gói cung Dương Môn (r18)
  function addDual(a, P, D) {
    const W = a._vk;
    Promise.resolve(lp0.call(VL, D.route, P._body)).then(Q => {
      if (a._vk !== W || !Q || Q.nb !== a.nb || !Q.wp || !Q.wp.length || a._vkDual) return;
      const w = Q.wp[0], ob = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshLambertMaterial());
      ob.matrixAutoUpdate = false; ob.castShadow = true; ob.frustumCulled = false; a.mesh.add(ob);
      const S = new THREE.Matrix4().fromArray(w.Sm), RT = D.rot; if (RT) S.multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(RT[0], RT[1], RT[2], RT[3] || 'XYZ')));
      a._vkDual = { o: ob, b: w.bone, S }; a.wpn.push(a._vkDual);
      apply(a);
    }).catch(e => console.warn('vu_khi tay trái', e));
  }
  // đặt vũ khí theo cẳng tay (không theo xương vũ khí): 'arm' = nằm dọc cẳng tay, mốc cầm ở cổ tay; 'fan' = quạt dựng lên trước tay
  const _v = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()], UP = new THREE.Vector3(0, 1, 0); const _M = new THREE.Matrix4();
  function frameFix(a) {
    const F = a._vkFrame, B = a.bones, w = a.wpn[0]; if (!B[F.h] || !B[F.e]) return;
    if (!F.s) { const w0 = (a._vkB && a._vkB[0]) || w, M = new THREE.Matrix4().multiplyMatrices(B[w0.b].matrix, w0.S); F.s = new THREE.Vector3().setFromMatrixColumn(M, 0).length(); if (!(F.s > 0)) return; }
    let h, f;
    { h = _v[0].setFromMatrixPosition(B[F.h].matrix); const e = _v[1].setFromMatrixPosition(B[F.e].matrix); f = _v[2].subVectors(h, e).normalize(); }
    let X, Y, Z;
    if (F.mode === 'fan') { X = _v[3].copy(UP).addScaledVector(f, 0.6).normalize(); Z = _v[4].crossVectors(f, UP); if (Z.lengthSq() < 1e-4) Z.set(1, 0, 0); Z.normalize(); Y = new THREE.Vector3().crossVectors(Z, X).normalize(); Z.crossVectors(X, Y); }
    else { X = f; Z = _v[4].crossVectors(f, UP); if (Z.lengthSq() < 1e-4) Z.set(1, 0, 0); Z.normalize(); Y = new THREE.Vector3().crossVectors(Z, X).normalize(); }
    const s = F.s, o = w.o.matrix;
    o.makeBasis(X.clone().multiplyScalar(s), Y.clone().multiplyScalar(s), Z.clone().multiplyScalar(s));
    o.setPosition(h.x + Y.x * s * (F.up || 0), h.y + Y.y * s * (F.up || 0), h.z + Y.z * s * (F.up || 0));
  }
  // ---- bản 341: vũ khí gắn cứng theo bàn tay (kiểu móng vuốt Cổ Sư) trong các động tác mượn của gói dáng cầm ----
  // ma trận vũ khí = (ma trận xương bàn tay × nghịch đảo bind) × khung cầm ở dáng bind × co × K[mẫu]
  function gripInit(a, G) {
    const key = a.d && a.d.key, AR = VL.ARMS && VL.ARMS[key]; if (!AR) return null;
    const inv = a.mesh.skeleton.boneInverses, f = AR[0][1], h = AR[0][2], u = AR[0][0]; if (!inv[f] || !inv[h] || !inv[u]) return null;
    const P = b => new THREE.Vector3().setFromMatrixPosition(new THREE.Matrix4().copy(inv[b]).invert());
    const S = P(u), E = P(f), W = P(h), k = (S.distanceTo(E) + E.distanceTo(W)) / 50.3;
    const X = new THREE.Vector3().subVectors(W, E).normalize(), pp = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 0, 1), X); if (pp.y > 0) pp.negate(); pp.normalize();
    const Y = pp.clone().negate(), Z = new THREE.Vector3().crossVectors(X, Y).normalize(); Y.crossVectors(Z, X).normalize();
    const mk = g => { const C = new THREE.Matrix4().makeBasis(X, Y, Z).setPosition(W.clone().addScaledVector(X, (g.along || 0) * k).addScaledVector(Y, (g.back || 0) * k).addScaledVector(Z, (g.side || 0) * k));
      if (g.roll) C.multiply(new THREE.Matrix4().makeRotationX(g.roll)); if (g.pitch) C.multiply(new THREE.Matrix4().makeRotationZ(g.pitch)); if (g.yaw) C.multiply(new THREE.Matrix4().makeRotationY(g.yaw)); return C; };
    const Cs = {}; for (const [kk, o] of Object.entries(G.keys || {})) Cs[kk] = mk(Object.assign({}, G, o));   // keys: chỉnh riêng cho từng động tác
    return { h, inv: inv[h], C: mk(G), Cs, s: 0, Ki: -1, Km: null, G };
  }
  VK.gripInit = gripInit;
  function gripFix(a) {
    const g = a._vkGrip, w = a.wpn[0], B = a.bones; if (!B[g.h]) return;
    if (!g.s) { const w0 = (a._vkB && a._vkB[0]) || w, M = new THREE.Matrix4().multiplyMatrices(B[w0.b].matrix, w0.S); g.s = new THREE.Vector3().setFromMatrixColumn(M, 0).length(); if (!(g.s > 0)) { g.s = 0; return; } }
    const o = w.o.matrix; o.multiplyMatrices(B[g.h].matrix, g.inv).multiply((a.cur && g.Cs[a.cur.k]) || g.C).scale(_v[2].set(g.s, g.s, g.s));
    const it = a._vkIt | 0, KK = g.G.K && g.G.K[it]; if (KK) { if (g.Ki !== it) { g.Ki = it; g.Km = new THREE.Matrix4().fromArray(KK); } o.multiply(g.Km); }
  }
  // ---- bản 339: dáng cầm hai tay dựng bằng IK (Thần Cơ cầm nỏ) ----
  // Xương VLTK2 là ma trận tuyệt đối từng khớp → đặt lại bắp tay, cẳng tay, bàn tay (+ ngón) của hai tay mỗi khung hình:
  //   ma trận xương mới = D × ma trận bind, D = phép dời cứng đưa phần tay ở dáng bind tới chỗ mới.
  const KIDS = { body0: [[17, 18, 19, 20, 34, 35, 36, 37], [11, 12, 13, 14, 30, 31, 32, 33]], body3: [[7, 8, 9, 10, 34, 35, 36, 37], [17, 18, 19, 20, 30, 31, 32, 33]], body2: [[18, 19, 20, 21, 34, 35, 36, 37], [10, 11, 12, 13, 30, 31, 32, 33]] };
  const PV = [], PM = []; let pvi = 0, pmi = 0; const _hq = [new THREE.Quaternion(), new THREE.Quaternion()];
  const tv = () => PV[pvi] || (PV[pvi] = new THREE.Vector3()), nv = () => { const v = tv(); pvi++; return v; };
  const nm = () => { const m = PM[pmi] || (PM[pmi] = new THREE.Matrix4()); pmi++; return m; };
  const frame3 = (m, a, b) => { const c = nv().crossVectors(a, b); return m.makeBasis(a, b, c); };   // cột: a, b, a×b
  function holdInit(a, H) {
    const key = a.d && a.d.key, AR = VL.ARMS && VL.ARMS[key], KD = KIDS[key]; if (!AR || !KD) return null;
    const inv = a.mesh.skeleton.boneInverses, bind = {}, pos = {};
    const need = b => { if (!bind[b]) { bind[b] = new THREE.Matrix4().copy(inv[b]).invert(); pos[b] = new THREE.Vector3().setFromMatrixPosition(bind[b]); } return pos[b]; };
    const kz = new THREE.Vector3(0, 0, 1), fwd = new THREE.Vector3(0, 0, -1); pvi = 0; pmi = 0;
    const arms = AR.map(([u, f, h], i) => {
      const S = need(u), E = need(f), W = need(h); KD[i].forEach(need);
      const au = new THREE.Vector3().subVectors(E, S).normalize(), af = new THREE.Vector3().subVectors(W, E).normalize();
      const hb = new THREE.Vector3().crossVectors(af, fwd).normalize(), hu = hb.clone().addScaledVector(au, -hb.dot(au)).normalize();
      const pp = new THREE.Vector3().crossVectors(kz, af); if (pp.y > 0) pp.negate(); pp.normalize();
      return { u, f, h, kids: KD[i], S, E, W, L1: S.distanceTo(E), L2: E.distanceTo(W), af, pp,
        TuT: frame3(new THREE.Matrix4(), au, hu).transpose(), TfT: frame3(new THREE.Matrix4(), af, hb).transpose() };
    });
    const k = (arms[0].L1 + arms[0].L2) / 50.3, A0 = arms[0], A1 = arms[1];
    const st = { H, arms, bind, k, C: new THREE.Matrix4(), on: false, psi: 0, beta: 0, MbI: new THREE.Matrix4(), M2I: new THREE.Matrix4() };
    // nỏ trong nắm tay sau (hệ bind): gốc = tâm cán trong lòng bàn tay, trục X dọc hàng khớp ngón (ra phía ngón cái); xoay quanh trục đó một góc psi
    const Hb = key === 'body0' ? A0.W.clone().addScaledVector(A0.af, 8.1).addScaledVector(A0.pp, 1.7) : (pos[36] || A0.W).clone();
    const Xb = fwd.clone(), u0 = A0.af.clone().negate(); u0.addScaledVector(Xb, -u0.dot(Xb)).normalize(); const v0 = new THREE.Vector3().crossVectors(Xb, u0);
    st.setPsi = psi => { const Yb = u0.clone().multiplyScalar(Math.cos(psi)).addScaledVector(v0, Math.sin(psi)); st.MbI.copy(frame3(new THREE.Matrix4(), Xb, Yb).setPosition(Hb)).invert(); st.psi = psi; };
    // lòng bàn tay trước (hệ bind): điểm giữa lòng, pháp tuyến lòng pp, hướng ngón af
    const P2 = A1.W.clone().addScaledVector(A1.af, 8 * k).addScaledVector(A1.pp, (H.palm || 3) * k);
    st.M2I.copy(frame3(new THREE.Matrix4(), A1.af, A1.pp).setPosition(P2)).invert();
    // chọn góc xoay nắm tay sau (psi) và hướng ngón tay trước (beta) sao cho cổ tay ít gập nhất, ở dáng vai chuẩn
    const cost = () => { const r = holdSolve(a, st, A0.S, A1.S, true); return r; };
    let best = [1e9, 0]; for (let i = 0; i < 36; i++) { st.setPsi(i * Math.PI / 18); const c = cost()[0]; if (c < best[0]) best = [c, st.psi]; } st.setPsi(H.psi != null ? H.psi : best[1]);
    best = [1e9, 0]; for (let i = 0; i < 36; i++) { st.beta = i * Math.PI / 18; const c = cost()[1]; if (c < best[0]) best = [c, st.beta]; } st.beta = H.beta != null ? H.beta : best[1];
    return st;
  }
  // giải một tay: Sp = khớp vai hiện tại, Dh = phép dời bàn tay; trả về góc gập cổ tay (rad); dry = chỉ tính, không ghi xương
  function armIK(a, st, A, Sp, Dh, pole, dry) {
    const W = nv().copy(A.W).applyMatrix4(Dh), n = nv().subVectors(W, Sp); let d = n.length() || 1e-3; n.multiplyScalar(1 / d);
    const mx = (A.L1 + A.L2) * 0.99; let over = 0; if (d > mx) { over = d - mx; d = mx; }
    const ca = Math.min(1, Math.max(-1, (A.L1 * A.L1 + d * d - A.L2 * A.L2) / (2 * A.L1 * d))), al = A.L1 * ca, hh = A.L1 * Math.sqrt(1 - ca * ca);
    const pp = nv().copy(pole).addScaledVector(n, -pole.dot(n)); if (pp.lengthSq() < 1e-6) pp.set(0, -1, 0); pp.normalize();
    const E = nv().copy(Sp).addScaledVector(n, al).addScaledVector(pp, hh), We = nv().copy(Sp).addScaledVector(n, d);
    const au = nv().subVectors(E, Sp).normalize(), af = nv().subVectors(We, E).normalize(), h = nv().crossVectors(au, af);
    if (h.lengthSq() < 1e-8) h.crossVectors(au, pp); h.normalize();
    const hf = nv().copy(A.af).transformDirection(Dh), bend = Math.acos(Math.min(1, Math.max(-1, hf.dot(af))));
    if (dry) {   // điểm chấm dáng: gập cổ tay + xoắn cẳng tay (so với dáng bind: lòng bàn tay úp vào đùi) + với không tới
      const Rf = frame3(nm(), af, h).multiply(A.TfT), q0 = _hq[0].setFromRotationMatrix(Rf).invert(), q1 = _hq[1].setFromRotationMatrix(nm().extractRotation(Dh)); q0.multiply(q1);
      let tw = 2 * Math.atan2(q0.x * A.af.x + q0.y * A.af.y + q0.z * A.af.z, q0.w); if (tw > Math.PI) tw -= 2 * Math.PI; else if (tw < -Math.PI) tw += 2 * Math.PI;
      return bend + 0.7 * Math.abs(tw) + over * 0.5;
    }
    const B = a.bones, bd = st.bind;
    const Mu = frame3(nm(), au, h).multiply(A.TuT), p = nv().copy(A.S).applyMatrix4(Mu); Mu.setPosition(Sp.x - p.x, Sp.y - p.y, Sp.z - p.z); B[A.u].matrix.multiplyMatrices(Mu, bd[A.u]);
    const Mf = frame3(nm(), af, h).multiply(A.TfT), q = nv().copy(A.E).applyMatrix4(Mf); Mf.setPosition(E.x - q.x, E.y - q.y, E.z - q.z); B[A.f].matrix.multiplyMatrices(Mf, bd[A.f]);
    B[A.h].matrix.multiplyMatrices(Dh, bd[A.h]); for (const c of A.kids) B[c].matrix.multiplyMatrices(Dh, bd[c]);
    return bend;
  }
  function holdSolve(a, st, Sw, So, dry) {
    pvi = 0; pmi = 0; const H = st.H, k = st.k, A0 = st.arms[0], A1 = st.arms[1];
    const XT = nv().subVectors(So, Sw).normalize(), F = nv().crossVectors(UP, XT).normalize(); XT.crossVectors(F, UP).normalize();
    const O = nv().addVectors(Sw, So).multiplyScalar(0.5);
    const G = nv().copy(O).addScaledVector(XT, H.grip[0] * k).addScaledVector(UP, H.grip[1] * k).addScaledVector(F, H.grip[2] * k);
    const Xc = nv().set(0, 0, 0).addScaledVector(XT, H.dir[0]).addScaledVector(UP, H.dir[1]).addScaledVector(F, H.dir[2]).normalize();
    const Zc = nv().crossVectors(Xc, UP).normalize(), Yc = nv().crossVectors(Zc, Xc).normalize();
    if (H.cant) { const c = Math.cos(H.cant), s = Math.sin(H.cant), y = nv().copy(Yc).multiplyScalar(c).addScaledVector(Zc, s); Zc.crossVectors(Xc, y).normalize(); Yc.copy(y); }
    const Mc = nm().makeBasis(Xc, Yc, Zc).setPosition(G), Mh = nm().copy(Mc), Gh = nv().copy(G).addScaledVector(Yc, -(H.drop || 0)); Mh.setPosition(Gh);   // Mc: khung nỏ; Mh: trục nắm của tay sau (thấp hơn trục thân nỏ H.drop — bàn tay ôm mặt dưới báng)
    const Dh = nm().multiplyMatrices(Mh, st.MbI);
    // tay sau với không tới: kéo nỏ về phía vai
    const W = nv().copy(A0.W).applyMatrix4(Dh), dv = nv().subVectors(W, Sw), d = dv.length(), mx = (A0.L1 + A0.L2) * 0.97;
    if (d > mx) { dv.multiplyScalar((d - mx) / d); G.sub(dv); Gh.sub(dv); Mc.setPosition(G); Mh.setPosition(Gh); Dh.multiplyMatrices(Mh, st.MbI); }
    const poleW = nv().set(0, -1, 0).addScaledVector(XT, -0.55).addScaledVector(F, -0.25), poleO = nv().set(0, -1, 0).addScaledVector(XT, 0.55).addScaledVector(F, -0.1);
    const b0 = armIK(a, st, A0, Sw, Dh, poleW, dry);
    if (H.one) { if (!dry) st.C.copy(Mc); return [b0, 0]; }   // cầm một tay: vũ khí vẫn gắn theo xương cầm của bàn tay
    // tay trước: lòng bàn tay áp mặt dưới thân nỏ, ngón hướng t = cosβ·X + sinβ·Z; với không tới thì lùi dần về phía báng
    const tdir = nv().copy(Xc).multiplyScalar(Math.cos(st.beta)).addScaledVector(Zc, Math.sin(st.beta)), M2 = nm(), D2 = nm(), Q = nv(), W2 = nv(); let fr = H.front * k, b1 = 0;
    frame3(M2, tdir, Yc);
    for (let i = 0; i < 5; i++) { Q.copy(G).addScaledVector(Xc, fr).addScaledVector(Yc, -(H.under || 2.5)); M2.setPosition(Q); D2.multiplyMatrices(M2, st.M2I); W2.copy(A1.W).applyMatrix4(D2); if (W2.distanceTo(So) <= (A1.L1 + A1.L2) * 0.97) break; fr -= 3 * k; }
    b1 = armIK(a, st, A1, So, D2, poleO, dry);
    if (!dry) st.C.copy(Mc);
    return [b0, b1];
  }
  const HOLD_SKIP = /^(k\d+|at\d+|crit|die|down|up|sit|sitdown)$/;   // bản 340: không liệt kê tên nữa — mọi động tác đứng / đi / chạy / cưỡi / bị đánh đều cầm hai tay; chỉ đòn đánh, chiêu, ngồi, ngã mới trả về động tác gốc
  function holdIK(a) {   // VLActor.update gọi (a._ik) sau khi nội suy xương, trước khi tính xương xoắn và vũ khí
    const st = a._vkHold; if (!st) return; const c = a.cur; st.on = !!(c && (st.H.keys ? st.H.keys.includes(c.k) : !HOLD_SKIP.test(c.k || '')) && !off());
    if (!st.on) return;
    const B = a.bones, Sw = _v[0].setFromMatrixPosition(B[st.arms[0].u].matrix), So = _v[1].setFromMatrixPosition(B[st.arms[1].u].matrix);
    holdSolve(a, st, Sw, So, false);
  }

  // bản 340: tự kiểm — nhân vật của phái có mẫu vũ khí đang hiện trong cảnh mà sau 14 giây vẫn chưa có vũ khí trên tay thì báo lên khung lỗi của game (chủ dự án chụp gửi lại)
  function watch(a, P) {
    const tok = a._vkWatch = {};
    setTimeout(() => {
      try {
        if (a._vkWatch !== tok || off()) return; const fac = routeFac(P && P._route); if (!fac || !VK.FAC[fac]) return;
        let p = a.root; const sc = HK.R && HK.R.scene; while (p && p !== sc) { if (p.visible === false) return; p = p.parent; } if (!p) return;   // không ở trong cảnh
        const g = a.wpn && a.wpn[0] && a.wpn[0].o.geometry, n = g && g.attributes.position ? g.attributes.position.count : 0;
        if (a.wpn && a.wpn.length && n > 0 && a._vkOn) return;
        const why = !a.wpn || !a.wpn.length ? 'chưa gắn được vào tay' : VK.packs[fac] === null ? 'không tải được gói mẫu: ' + (VK.err[fac] || '') : !a._vkOn ? 'gói mẫu chưa tải xong' : 'mẫu rỗng';
        const msg = 'Vũ khí ' + fac + ' chưa hiện (' + why + ') · bản ' + VK.BAN; console.warn(msg); if (HK.diag) HK.diag(msg);
      } catch (e) { }
    }, 14000);
  }
  // mọi lần mặc gói động tác: phái có mẫu riêng thì thay vũ khí (bậc 1, hoặc bậc đã định trước)
  const proto = VL.Actor && VL.Actor.prototype;
  if (proto && proto.dress && !proto.dress._vk) {
    const d0 = proto.dress;
    proto.dress = function (P) {
      const r = d0.apply(this, arguments);
      try { watch(this, P); } catch (e) { }
      try { const fac = P && routeFac(P._route); if (fac && VK.FAC[fac] && this.opt) { this._vk = Object.assign({ fac, tier: 0, q: 0 }, this._vkWant || {}, { fac }); if (VK.FAC[fac].att && !this.wpn.length) attach0(this, P, VK.FAC[fac].att); else apply(this); const FR = VK.FAC[fac].frame, fb = FR && FR.bones[P._body]; this._vkFrame = fb ? { mode: FR.mode, h: fb[0], e: fb[1], up: FR.up } : null; if (VK.FAC[fac].pose) pose(this, P, VK.FAC[fac].pose); this._vkHold = null; this._ik = null; this._vkGrip = null; if (VK.FAC[fac].grip) { try { this._vkGrip = gripInit(this, VK.FAC[fac].grip); } catch (e) { console.warn('vu_khi grip', e); } } if (VK.FAC[fac].hold) { try { this._vkHold = holdInit(this, VK.FAC[fac].hold); if (this._vkHold) this._ik = holdIK; } catch (e) { console.warn('vu_khi hold', e); } } if (VK.FAC[fac].dual) { this._vkDual = null; addDual(this, P, VK.FAC[fac].dual); } } } catch (e) { console.warn('vu_khi', e); }
      return r;
    };
    proto.dress._vk = true;
    const up0 = proto.update;
    proto.update = function (dt, cheap) {
      if (this._vkA && this.cur) { const PK2 = (VK.FAC[(this._vk || {}).fac] || {}).poseK; const A = PK2 ? PK2.includes(this.cur.k) : !/^k\d+$/.test(this.cur.k || ''); if (this._vkUse !== A) { this._vkUse = A; const L = A ? this._vkA : this._vkB; this.wpn.forEach((w, i) => { const b0 = this._vkB && this._vkB[i] && this._vkB[i].b, t = L.find(x => x.b === b0) || L[i] || L[0]; if (t) { w.b = t.b; w.S = t.S; } }); } }
      const r = up0.apply(this, arguments);
      if (!cheap && this.wpn[0]) {
        const st = this._vkHold;
        if (st && st.on && st.H.one) { /* vũ khí đã theo xương bàn tay */ }
        else if (st && st.on) { const F = this._vkFrame, w = this.wpn[0]; let sc = (F && F.s) || st.s; if (!sc) { const M = new THREE.Matrix4().multiplyMatrices(this.bones[w.b].matrix, w.S); sc = st.s = new THREE.Vector3().setFromMatrixColumn(M, 0).length() || 1; } w.o.matrix.copy(st.C).scale(_v[2].set(sc, sc, sc)); const KK = st.H.K && st.H.K[this._vkIt | 0]; if (KK) w.o.matrix.multiply(st.Km && st.Ki === (this._vkIt | 0) ? st.Km : (st.Ki = this._vkIt | 0, st.Km = new THREE.Matrix4().fromArray(KK))); }
        else if (this._vkGrip && this._vkUse) gripFix(this);
        else if (this._vkFrame) frameFix(this);
      }
      return r;
    };
  }

  // ---- vũ khí đang mang → chuỗi ngoại hình (data/ngoai_hinh.js gọi NH.wvis, makeHero gọi NH.dress) ----
  (function hookNH(n) {
    const NH = HK.NH; if (!NH || !NH.dress) { if (n < 100) setTimeout(() => hookNH(n + 1), 100); return; }
    const wv0 = NH.wvis;
    NH.wvis = (it, fac) => {
      if (VK.FAC[fac] && !off()) { const t = it && it.s === 'vk' && HK.TB && HK.TB.tierOf ? HK.TB.tierOf(it.lv) : 0; return 'vk' + t + '.' + ((it && it.q) | 0); }
      return wv0 ? wv0(it, fac) : '';
    };
    const dr0 = NH.dress;
    NH.dress = async function (a, look, sex, fac) {
      const r = await dr0.apply(this, arguments);
      try { const w = (NH.parse(look) || {}).w, mm = /^vk(\d+)\.(\d+)$/.exec(w || ''); if (mm && a) { a._vkWant = { tier: +mm[1], q: +mm[2] }; if (a._vk) VK.set(a, +mm[1], +mm[2]); } } catch (e) { console.warn('vu_khi', e); }
      return r;
    };
  })(0);
})(window.HK);
/* ---- bản 340: nhãn số bản ở góc màn hình — ảnh chụp nào cũng cho biết đang chạy bản nào ---- */
(function (HK) {
  'use strict';
  try {
    const mk = () => { if (!document.body || document.getElementById('hkBan')) return; const d = document.createElement('div'); d.id = 'hkBan'; d.textContent = 'bản ' + ((HK.VKH && HK.VKH.BAN) || '?');
      d.style.cssText = 'position:fixed;left:6px;bottom:4px;z-index:99990;font:600 10px/1 system-ui,sans-serif;color:#fff;opacity:.6;text-shadow:0 0 2px #000,0 0 2px #000;pointer-events:none;letter-spacing:.03em'; document.body.appendChild(d); };
    if (document.body) mk(); else document.addEventListener('DOMContentLoaded', mk);
  } catch (e) { }
})(window.HK);
/* ---- Thẻ GM: hàng nút thử mẫu vũ khí (bậc 1–10 × phẩm) cho nhân vật đang chơi ---- */
(function (HK) {
  'use strict';
  const $ = id => document.getElementById(id);
  function build() {
    const dlg = $('gmDlg'); if (!dlg || !HK.VKH) return false; if ($('vkTest')) return true;
    const box = document.createElement('div'); box.id = 'vkTest'; box.className = 'fld';
    box.innerHTML = '<label>Thử mẫu vũ khí (chỉ đổi hình trên tay, không đổi đồ)</label><div class="vkRow" id="vkTier"></div><div class="vkRow" id="vkQ"></div><div class="note" id="vkNote"></div>';
    const st = document.createElement('style'); st.textContent = '#vkTest .vkRow{display:flex;flex-wrap:wrap;gap:5px;margin-top:4px}#vkTest .vkRow button{min-width:34px;padding:5px 8px;border-radius:6px;border:1px solid rgba(217,164,65,.5);background:rgba(10,5,4,.5);color:var(--gold2);font:700 12.5px var(--f-body)}#vkTest .vkRow button[aria-pressed=true]{background:linear-gradient(180deg,#fff0c0,#e2b24a);color:#4a1408}';
    document.head.appendChild(st);
    const row = dlg.querySelector(':scope > .row'); if (row) dlg.insertBefore(box, row); else dlg.appendChild(box);
    const cur = { t: 0, q: 0 };
    const TN = (HK.TB && HK.TB.TIERS) ? HK.TB.TIERS.map(t => t[0]) : [];
    const QN = ['Tân Thủ', 'Đồng', 'Bạc', 'Lạc Hồng', 'Truyền Thuyết'];
    const draw = () => {
      const g = HK.game, m = g && g.hero && g.hero.model, fac = m && m._vk && m._vk.fac;
      $('vkNote').textContent = fac ? 'Đang thử: ' + (TN[cur.t] || ('Bậc ' + (cur.t + 1))) + ' · ' + QN[cur.q] : 'Phái này chưa có mẫu vũ khí riêng (đủ 9 phái).';
      $('vkTier').innerHTML = ''; $('vkQ').innerHTML = '';
      for (let t = 0; t < 10; t++) { const b = document.createElement('button'); b.type = 'button'; b.textContent = t + 1; b.title = TN[t] || ''; b.setAttribute('aria-pressed', String(t === cur.t)); b.onclick = () => { cur.t = t; go(); }; $('vkTier').appendChild(b); }
      QN.forEach((n, q) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = n; b.setAttribute('aria-pressed', String(q === cur.q)); b.onclick = () => { cur.q = q; go(); }; $('vkQ').appendChild(b); });
    };
    const go = () => { const g = HK.game, m = g && g.hero && g.hero.model; if (m) HK.VKH.set(m, cur.t, cur.q); draw(); };
    new MutationObserver(() => { if (!dlg.hidden) { const m = HK.game && HK.game.hero && HK.game.hero.model; if (m && m._vk) { cur.t = m._vk.tier | 0; cur.q = m._vk.q | 0; } draw(); } }).observe(dlg, { attributes: true, attributeFilter: ['hidden'] });
    draw(); return true;
  }
  (function t(n) { if (!build() && n < 100) setTimeout(() => t(n + 1), 300); })(0);
})(window.HK);
