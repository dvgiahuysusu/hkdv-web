/* =====================================================================
   sprites.js — CẢNH VẬT ẢNH 2D KIỂU VÕ LÂM 2
   Mỗi ảnh (cây SPR VLTK2, nhà/đình Việt vẽ sẵn góc chéo) là một tấm phẳng
   luôn vuông góc với hướng nhìn của camera cố định, neo ở chân (cây) hoặc
   tâm nền móng (nhà). Gom theo ảnh thành InstancedMesh:
     • lượt 1: phần đặc (alphaTest 0.5) ghi độ sâu, chấm mờ khi che nhân vật
     • lượt 2: viền mềm + bóng đổ vẽ sẵn (trong suốt, không ghi độ sâu)
   Danh mục ảnh: assets/spr/spr.json  { khóa: {k, w, h, ax, ay, fp?, r?} }
     k  : tree | bamboo | bush | grass | prop | build | flat
     w,h: cỡ trong thế giới; ax, ay: điểm neo (tỉ lệ từ trái, từ đáy)
     fp : 4 góc nền móng (dx, dz) quanh điểm neo — dùng làm vật cản
   ===================================================================== */
(function (HK) {
  'use strict';
  const SP = HK.SP = { man: null, items: [], mats: [], U: { uT: { value: 0 }, uYaw: { value: 0 } }, pitch: 0.66, byKey: {} };

  SP.load = async function () {
    if (SP.man) return SP.man;
    const r = await fetch(HK.VL.base + 'spr/spr.json'); if (!r.ok) throw new Error('Không tải được danh mục cảnh vật');
    return SP.man = await r.json();
  };
  SP.has = k => !!(SP.man && SP.man[k]);
  SP.info = k => SP.man[k];

  // điểm trong tứ giác (lồi hoặc gần lồi)
  function inPoly(P, x, z) { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; }
  SP.inPoly = inPoly;
  // nền móng ra toạ độ thế giới
  SP.foot = function (key, x, z, s, flip, shrink) {
    const e = SP.man[key]; if (!e || !e.fp) return null; const k = (s || 1) * (shrink || 1), f = flip ? -1 : 1;
    return e.fp.map(([dx, dz]) => [x + dx * k * f, z + dz * k]);
  };
  function blockPoly(P) {
    const WD = HK.world, C = WD.C; let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
    for (const [x, z] of P) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
    for (let j = Math.floor(z0 / C); j <= Math.floor(z1 / C); j++) for (let i = Math.floor(x0 / C); i <= Math.floor(x1 / C); i++) {
      if (i < 0 || j < 0 || i >= WD.gw || j >= WD.gh) continue;
      if (inPoly(P, i * C + C / 2, j * C + C / 2)) WD.grid[j * WD.gw + i] = 1;
    }
  }
  SP.blockPoly = blockPoly;

  // bản 9.15: cây và tre cao hơn ~30% cho cân với nhân vật (o.raw: giữ cỡ gốc)
  SP.GROW = { tree: 1.3, bamboo: 1.25 };
  // thêm một ảnh cảnh vật. o: { s: tỉ lệ, flip, block: false để đi xuyên, shrink: thu nền móng, sway }
  SP.add = function (key, x, z, o) {
    const e = SP.man && SP.man[key]; if (!e) { console.warn('thiếu ảnh cảnh vật', key); return null; }
    o = o || {}; const s0 = o.s || 1, s = s0 * (o.raw ? 1 : (SP.GROW[e.k] || 1)), it = { key, x, z, s, flip: !!o.flip, e, o };
    const WD = HK.world;
    if (o.block !== false) {
      if (e.fp && e.k === 'build') blockPoly(SP.foot(key, x, z, s, it.flip, o.shrink || 0.86));
      else if (e.r) WD.blockCircle(x, z, e.r * s0 * (o.rk || 1));   // gốc cây giữ cỡ cũ, chỉ tán cao hơn
    }
    SP.items.push(it); return it;
  };
  SP.clear = function () { SP.items = []; SP.refl = null; SP.byKey = {}; };   // bóng soi chỉ dùng cho bản đồ đang dựng

  const VS_HEAD = 'attribute float aFade; attribute float aSway; varying float vFade; uniform float uT; uniform float uYaw;\n';
  const DITHER = 'float hkB2(vec2 a){ a = floor(a); return fract(dot(a, vec2(0.5, a.y * 0.75))); }\nfloat hkB4(vec2 a){ return hkB2(0.5 * a) * 0.25 + hkB2(a); }\n';
  function patch(mat, soft, bb) {
    mat.onBeforeCompile = sh => {
      sh.uniforms.uT = SP.U.uT; sh.uniforms.uYaw = SP.U.uYaw;
      sh.vertexShader = VS_HEAD + sh.vertexShader.replace('#include <begin_vertex>', [
        '#include <begin_vertex>', 'vFade = aFade;',
        'float hy = max(position.y - 0.18, 0.0);',
        'transformed.x += aSway * hy * hy * (sin(uT * 0.0011 + instanceMatrix[3][0] * 0.004 + instanceMatrix[3][2] * 0.003) + 0.35 * sin(uT * 0.0029 + instanceMatrix[3][0] * 0.01));'].join('\n'))
        // bản 373: ảnh đứng xoay quanh trục đứng qua chân theo góc máy quay (uYaw) để luôn quay mặt về người xem
        .replace('#include <project_vertex>', bb ? 'vec4 hkW = instanceMatrix * vec4(transformed, 1.0); vec2 hkD = hkW.xz - instanceMatrix[3].xz; float hkc = cos(uYaw), hks = sin(uYaw);\nhkW.xz = instanceMatrix[3].xz + vec2(hkc * hkD.x + hks * hkD.y, -hks * hkD.x + hkc * hkD.y);\nvec4 mvPosition = modelViewMatrix * hkW; gl_Position = projectionMatrix * mvPosition;' : '#include <project_vertex>');
      sh.fragmentShader = 'varying float vFade;\n' + DITHER + sh.fragmentShader
        .replace('#include <alphatest_fragment>', soft
          // lượt mềm: viền mịn; vật đang mờ (che nhân vật) vẽ trong suốt mượt thay vì chấm lưới
          ? 'if (vFade < 0.999) { if (diffuseColor.a < 0.025) discard; diffuseColor.a *= vFade; }\nelse if (diffuseColor.a >= 0.5 || diffuseColor.a < 0.025) discard;'
          : (mat.userData.hkSolid ? '#include <alphatest_fragment>\nif (vFade < 0.999) discard;' : '#include <alphatest_fragment>\nif (vFade < 0.999 && hkB4(gl_FragCoord.xy) > vFade) discard;'));
    };
    mat.customProgramCacheKey = () => 'hkspr' + (soft ? 's' : mat.userData.hkSolid ? 'o' : 'h') + mat.alphaTest + (bb ? 'b' : '');
    return mat;
  }
  const SWAY = { tree: 0.022, bamboo: 0.045, bush: 0.02, grass: 0.035 };
  // bản 126: chỉ cây, cỏ, hoa đung đưa; đá, núi, vách, đồ vật luôn đứng yên (kể cả khi ảnh khai báo loại cây/cỏ)
  SP.NOSWAY = /^(da$|hl_(?!ma)|tl_|ml_da|ml_vach|ml_dalon|ml_tuongda|ml_dachong|ml_dacong|da_reu|bd_da|bd_cat|bd_go|dt_go|reu_dan|ml_soi)/;
  // bản 9.17: bóng soi dưới nước. Bản đồ đặt SP.refl = { y: mặt nước, glsl: định nghĩa float hkWaterA(vec2 p) (độ phủ nước 0..1), near(x, z) }
  // ảnh lật qua mặt nước (đúng hình học tấm phẳng), lấy mẫu mờ, gợn ngang; chỉ hiện nơi tia nhìn chạm mặt nước (tính ngay trong shader)
  SP.refl = null;
  const reflNight = { value: 0 }; HK.on('night', k => reflNight.value = k);
  function reflMat(tex, R) {
    return new THREE.ShaderMaterial({
      uniforms: Object.assign({ map: { value: tex }, uT: SP.U.uT, uY: { value: R.y }, uNight: reflNight }, R.uniforms || {}, THREE.UniformsUtils.clone(THREE.UniformsLib.fog)), fog: true,   // R.uniforms: bản đồ cần thêm (vd. Cổ Loa: mặt nạ khoảng cách nước)
      transparent: false, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      vertexShader: 'attribute float aVm; varying float vVm; varying vec2 vUv; varying vec3 vW;\n#include <fog_pars_vertex>\nvoid main(){ vUv = uv; vVm = aVm; vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0); vW = w.xyz; vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;\n#include <fog_vertex>\n}',
      fragmentShader: 'uniform sampler2D map; uniform float uT, uY, uNight; varying float vVm; varying vec2 vUv; varying vec3 vW;\n#include <fog_pars_fragment>\n' + R.glsl +
        '\nvoid main(){ vec3 rd = vW - cameraPosition; vec2 P = cameraPosition.xz + rd.xz * ((cameraPosition.y - uY) / max(cameraPosition.y - vW.y, 1.0));\n' +
        ' float m = hkWaterA(P); if (m < 0.02) discard; float t = uT * 0.001;\n' +
        ' vec2 uv = vUv + vec2(sin(P.y * 0.06 - t * 1.7) * 0.007 + sin(P.y * 0.17 + t * 2.3) * 0.003, 0.0);\n' +
        ' vec4 c = texture2D(map, uv, 1.6); if (c.a < 0.04) discard;\n' +
        ' float fall = 1.0 - smoothstep(0.0, 0.95, vUv.y - vVm);\n' +
        ' c.rgb = mix(c.rgb * vec3(0.6, 0.72, 0.74), vec3(0.1, 0.22, 0.25), 0.38); c.rgb = mix(c.rgb, c.rgb * vec3(0.42, 0.47, 0.66), uNight);\n' +
        ' gl_FragColor = vec4(c.rgb, c.a * m * 0.5 * fall);\n#include <fog_fragment>\n}' });
  }
  // mảng nền nằm trên mặt nước (bèo, đá suối, cầu gỗ): vẽ sau nước
  const OVER_WATER = { beo: 1, cau_go: 1, da_nuoc: 1, da_suoi: 1 };

  // ======================= BÓNG ĐỔ CỦA CẢNH VẬT (bản 359, chủ dự án 13/11/2026) =======================
  // Cây, tre, bụi, nhà, đá, đồ vật: chiếu hình bóng của chính ảnh xuống mặt đất, đổ chéo xuống bên phải màn hình
  // (kiểu Võ Lâm 2; đổ ra sau thì bị chính ảnh che mất). Phần ảnh càng cao bóng càng xa và càng nhạt.
  // Lưới chia 10 khúc theo chiều cao để phần dưới điểm neo (nền nhà vẽ sẵn) không bị hắt ngược.
  // Tắt theo cài đặt "Bóng đổ" / đồ hoạ Thấp; ban đêm nhạt dần.
  const SH = SP.SH = { meshes: [], U: { uSun: { value: new THREE.Vector2(0.95, 0.22) }, uOp: { value: 0.5 }, uLen: { value: 1.0 } } };
  SP.SHADOW_K = { tree: 1, bamboo: 1, bush: 0.85, build: 1.5, prop: 1 };   // nhà: bóng dài hơn để ló ra ngoài phần nền vẽ sẵn trong ảnh
  // ảnh đã có bóng vẽ sẵn trong ảnh (phần lớn cây Võ Lâm 2): không vẽ thêm. Đo bằng tỉ lệ điểm ảnh xám, bán trong suốt
  // (bóng vẽ sẵn) so với phần đặc, ≥ 0,3 (bản 359); trừ gạo, mai_tranh, leu_go (cành / rơm xám bị đo nhầm).
  // Ảnh mới không có trong danh sách sẽ được vẽ bóng — thêm khoá vào đây nếu ảnh đã có bóng sẵn.
  SP.BAKED = new Set(["bang", "bep_lua", "bia_tap", "bu_nhin", "cay_neu", "caynho", "chuoi1", "chuoi2", "co", "coc_go", "da", "dao", "day_phoi", "den_da2", "dua1", "dua2", "gia_chu", "gia_vk", "gian_bau", "goday", "hinh_nom", "hoe", "khung_cui", "lieu", "luoi_ca", "nt_cong", "phuong", "rao_coc", "rao_go", "sw_cau", "sw_cay4", "sw_cayto", "sw_chuoi", "sw_chuoi2", "sw_chuoinho", "sw_co", "totem1", "tre1", "tre2", "tre3", "tre4", "tre5", "v2_bv0", "v2_bv1", "v2_bv2", "v2_cay0", "v2_cay1", "v2_cay2", "v2_cayto0", "v2_cayto1", "v2_chuoi0", "v2_chuoi1", "v2_jn0", "v2_jn1", "v2_jn2", "v2_tre0", "v2_tre1", "v2_tre2", "v2_tre3", "xanh1", "xanh2", "xanh3", "xe_cut_kit", "xe_day"]);
  const shNight = k => { SH.U.uOp.value = HK.lerp(0.5, 0.16, k); };
  HK.on('night', shNight);
  SH.vis = () => { const lv = HK.R && HK.R.GFX && HK.R.GFX.lv; return HK.CFG.shadow !== false && lv !== 'thap'; };
  HK.on('gfx', () => { const v = SH.vis(); for (const m of SH.meshes) m.visible = v; });
  function shadowMat(tex, e) {
    return new THREE.ShaderMaterial({
      uniforms: Object.assign({ map: { value: tex }, uT: SP.U.uT, uA: { value: new THREE.Vector2(e.ax, e.ay) }, uSun: SH.U.uSun, uOp: SH.U.uOp, uLen: SH.U.uLen, uCos: { value: Math.cos(SP.pitch) } }, THREE.UniformsUtils.clone(THREE.UniformsLib.fog)), fog: true,
      // vẽ ở lượt đặc (sau mặt đất, nước, mảng nền; TRƯỚC ảnh cảnh vật và nhân vật) nhưng vẫn hoà màu: ảnh nhà / cây phủ lên bóng của chính nó
      transparent: false, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
      vertexShader: 'attribute vec3 iBase; attribute vec3 iSize; varying vec2 vUv; varying float vH;\nuniform vec2 uA, uSun; uniform float uLen, uCos, uT;\n#include <fog_pars_vertex>\n' +
        'void main(){ vUv = uv; float lx = (position.x - uA.x) * iSize.x, ly = (position.y - uA.y) * iSize.y; float hy = max(ly, 0.0) * uCos * uLen; vH = clamp(ly / max(iSize.y * (1.0 - uA.y), 1.0), 0.0, 1.0);\n' +
        ' float hn = max(position.y - 0.18, 0.0); float sw = iSize.z * hn * hn * iSize.x * (sin(uT * 0.0011 + iBase.x * 0.004 + iBase.z * 0.003) + 0.35 * sin(uT * 0.0029 + iBase.x * 0.01));\n' +
        ' vec4 w = vec4(iBase.x + lx + hy * uSun.x + sw, iBase.y + 0.8, iBase.z + hy * uSun.y, 1.0);\n' +
        ' vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;\n#include <fog_vertex>\n}',
      fragmentShader: 'uniform sampler2D map; uniform float uOp; varying vec2 vUv; varying float vH;\n#include <fog_pars_fragment>\n' +
        'void main(){ if (vH <= 0.0) discard; float a = smoothstep(0.42, 0.8, texture2D(map, vUv, 1.8).a); a *= uOp * mix(1.0, 0.45, vH) * smoothstep(0.0, 0.05, vH); if (a < 0.006) discard;\n' +
        ' gl_FragColor = vec4(0.05, 0.07, 0.04, a);\n#include <fog_fragment>\n}' });
  }
  function buildShadows(scene, key, e, list, tex) {
    const kk = SP.SHADOW_K[e.k]; if (!kk || SP.BAKED.has(key)) return;
    const L = list.filter(it => it.o.shadow !== false && e.h * it.s < 1700); if (!L.length) return;
    const g = new THREE.PlaneBufferGeometry(1, 1, 1, 10); g.translate(0.5, 0.5, 0);
    const ig = new THREE.InstancedBufferGeometry(); ig.index = g.index; ig.setAttribute('position', g.attributes.position); ig.setAttribute('uv', g.attributes.uv);
    const B = new Float32Array(L.length * 3), S = new Float32Array(L.length * 3), WD = HK.world;
    L.forEach((it, i) => {
      B.set([it.x, WD.height(it.x, it.z) + (it.o.y || 0), it.z], i * 3);
      const sw = SP.NOSWAY.test(key) ? 0 : it.o.sway != null ? it.o.sway : (SWAY[e.k] || 0);
      S.set([(it.flip ? -1 : 1) * e.w * it.s, e.h * it.s * kk, sw], i * 3);
    });
    ig.setAttribute('iBase', new THREE.InstancedBufferAttribute(B, 3)); ig.setAttribute('iSize', new THREE.InstancedBufferAttribute(S, 3)); ig.instanceCount = L.length;
    const mesh = new THREE.Mesh(ig, shadowMat(tex, e)); mesh.name = 'bong:' + key; mesh.frustumCulled = false; mesh.renderOrder = -0.9; mesh.visible = SH.vis();
    scene.add(mesh); SH.meshes.push(mesh); return mesh;
  }

  // dựng toàn bộ ảnh đã thêm
  SP.build = function (scene, opt) {
    SH.meshes = SH.meshes.filter(m => m.parent);
    opt = opt || {}; const low = opt.low, WD = HK.world;
    const by = {}; for (const it of SP.items) (by[it.key] = by[it.key] || []).push(it);
    const geo0 = new THREE.PlaneGeometry(1, 1); geo0.translate(0.5, 0.5, 0);
    const m = new THREE.Matrix4(), rot = new THREE.Matrix4().makeRotationX(-SP.pitch), rotG = new THREE.Matrix4().makeRotationX(-Math.PI / 2), sc = new THREE.Matrix4(), off = new THREE.Matrix4(), tr = new THREE.Matrix4();
    const cosP = Math.cos(SP.pitch), sinP = Math.sin(SP.pitch);
    for (const [key, list] of Object.entries(by)) {
      const e = SP.man[key], tex = HK.VL.T('spr/' + key + '.webp'); tex.anisotropy = 4;
      const n = list.length, geo = geo0.clone();
      const fade = new Float32Array(n).fill(1), sway = new Float32Array(n);
      const fa = new THREE.InstancedBufferAttribute(fade, 1); fa.setUsage(THREE.DynamicDrawUsage);
      geo.setAttribute('aFade', fa); geo.setAttribute('aSway', new THREE.InstancedBufferAttribute(sway, 1));
      const flat = e.k === 'flat', soft = !flat; // cả máy yếu cũng có viền mềm (bản 8.4)
      const meshes = [];
      if (flat) {
        // mảng nền nằm hẳn trên mặt đất (kéo dài theo z = 1/sin góc nhìn): nhân vật đứng lên luôn che đúng
        const over = !!OVER_WATER[key];
        const mat = patch(new THREE.MeshBasicMaterial({ map: tex, depthWrite: false, side: THREE.DoubleSide, transparent: over, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, alphaTest: 0.01 }), false);
        const im = new THREE.InstancedMesh(geo, mat, n); im.renderOrder = over ? 0 : key.startsWith('dc_') ? -1.6 : -1; meshes.push(im); SP.mats.push(mat);
      } else {
        const matA0 = new THREE.MeshBasicMaterial({ map: tex, alphaTest: 0.5, side: THREE.DoubleSide }); matA0.userData.hkSolid = soft; const matA = patch(matA0, false, true);
        meshes.push(new THREE.InstancedMesh(geo, matA, n)); SP.mats.push(matA);
        if (soft) { const matB = patch(new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, side: THREE.DoubleSide }), true, true); const ib = new THREE.InstancedMesh(geo, matB, n); ib.renderOrder = 1; meshes.push(ib); SP.mats.push(matB); }
      }
      list.forEach((it, i) => {
        const w = e.w * it.s, h = e.h * it.s;
        off.makeTranslation(-e.ax, -e.ay, 0); sc.makeScale(it.flip ? -w : w, flat ? h / sinP : h, 1); tr.makeTranslation(it.x, WD.height(it.x, it.z) + (it.o.y || 0) + (flat ? (OVER_WATER[key] ? 3 : 0.5) : 0), it.z);
        m.copy(tr).multiply(flat ? rotG : rot).multiply(sc).multiply(off);
        meshes.forEach(im => im.setMatrixAt(i, m));
        sway[i] = SP.NOSWAY.test(key) ? 0 : it.o.sway != null ? it.o.sway : (SWAY[e.k] || 0) * (0.8 + ((it.x * 13 + it.z * 7) % 40) / 100);
        // vật cao che nhân vật -> mờ dần (chỉ cây lớn, nhà, tượng)
        const top = (1 - e.ay) * h;
        if (it.o.fade !== false && !flat && e.k !== 'grass' && e.k !== 'bush' && (e.k === 'build' ? top > 200 : top > 340)) {
          WD.fade.push({ x: it.x, z: it.z, h: top / cosP, r: Math.max(e.ax, 1 - e.ax) * w * 0.85, set: v => { fade[i] = v; fa.needsUpdate = true; } });
        }
      });
      for (const im of meshes) { im.frustumCulled = false; im.instanceMatrix.needsUpdate = true; scene.add(im); }
      SP.byKey[key] = { meshes, list, e };
      if (!flat && !low && !opt.noShadow) { const shm = buildShadows(scene, key, e, list, tex); if (shm) SP.byKey[key].shadow = shm; }
      // bóng soi dưới nước (vẽ sau mặt nước, trước mọi cảnh vật): ảnh lật theo chiều dọc màn hình quanh đường chân
      // (cây: điểm neo gốc; nhà, thuyền: mép dưới ảnh), nằm cùng mặt nghiêng với ảnh gốc nên luôn hiện ngay dưới vật
      const R = SP.refl; if (!R || flat || low) continue;
      const rl = []; list.forEach((it, i) => { if (it.o.refl !== false && R.near(it.x, it.z)) rl.push(it); });
      if (!rl.length) continue;
      const geoR = geo0.clone(), vmA = new Float32Array(rl.length), offR = new THREE.Matrix4(), flipV = new THREE.Matrix4().makeScale(1, -1, 1);
      const rim = new THREE.InstancedMesh(geoR, reflMat(tex, R), rl.length);
      rl.forEach((it, k) => {
        const w = e.w * it.s, h = e.h * it.s, vm = e.k === 'prop' ? 0.03 : e.ay; vmA[k] = vm;
        offR.makeTranslation(-e.ax, 2 * vm - e.ay, 0).multiply(flipV); sc.makeScale(it.flip ? -w : w, h, 1); tr.makeTranslation(it.x, R.y + (it.o.y || 0), it.z);
        m.copy(tr).multiply(rot).multiply(sc).multiply(offR); rim.setMatrixAt(k, m);
      });
      geoR.setAttribute('aVm', new THREE.InstancedBufferAttribute(vmA, 1));
      rim.renderOrder = -1.1; rim.frustumCulled = false; rim.instanceMatrix.needsUpdate = true; scene.add(rim);
    }
    HK.on('night', k => { for (const mt of SP.mats) mt.color.setRGB(HK.lerp(1, 0.42, k), HK.lerp(1, 0.47, k), HK.lerp(1, 0.66, k)); });
    SP.refl = null;
  };
  SP.update = function () { SP.U.uT.value = HK.now; SP.U.uYaw.value = (HK.cam && HK.cam.yaw) || 0; };
})(window.HK);
